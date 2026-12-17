
const Message = require("../models/Message");
const User = require("../models/User");

// Send a private message
exports.sendMessage = async (req, res) => {
  try {
    const { receiverId, text } = req.body;
    const senderId = req.user.id;

    if (!receiverId || !text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Receiver and message text are required.",
      });
    }

    if (String(senderId) === String(receiverId)) {
      return res.status(400).json({
        success: false,
        message: "You cannot send a message to yourself.",
      });
    }

    const receiver = await User.findById(receiverId);

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: "Receiver not found.",
      });
    }

    const message = await Message.create({
      sender: senderId,
      receiver: receiverId,
      text: text.trim(),
    });

    await message.populate("sender receiver", "name username profileImage");

    res.status(201).json({
      success: true,
      message: "Message sent successfully.",
      data: message,
    });
  } catch (error) {
    console.error("Send message error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send message.",
    });
  }
};

// Get conversation between two users
exports.getConversation = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const { userId } = req.params;

    const otherUser = await User.findById(userId).select(
      "name username profileImage"
    );

    if (!otherUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const messages = await Message.find({
      $or: [
        { sender: currentUserId, receiver: userId },
        { sender: userId, receiver: currentUserId },
      ],
      deletedForEveryone: { $ne: true },
      deletedFor: { $ne: currentUserId },
    })
      .populate("sender receiver", "name username profileImage")
      .sort({ createdAt: 1 });

    await Message.updateMany(
      {
        sender: userId,
        receiver: currentUserId,
        isRead: false,
        deletedForEveryone: { $ne: true },
        deletedFor: { $ne: currentUserId },
      },
      { $set: { isRead: true } }
    );

    res.status(200).json({
      success: true,
      user: otherUser,
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error("Get conversation error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch conversation.",
    });
  }
};

// Get all conversations for logged-in user
exports.getConversations = async (req, res) => {
  try {
    const currentUserId = req.user.id;

    const messages = await Message.find({
      $or: [
        { sender: currentUserId },
        { receiver: currentUserId },
      ],
      deletedForEveryone: { $ne: true },
      deletedFor: { $ne: currentUserId },
    })
      .populate("sender receiver", "name username profileImage")
      .sort({ createdAt: -1 });

    const conversationMap = new Map();

    messages.forEach((message) => {
      if (!message.sender || !message.receiver) return;

      const senderId = String(message.sender._id);
      const receiverId = String(message.receiver._id);

      const otherUser =
        senderId === String(currentUserId)
          ? message.receiver
          : message.sender;

      const otherUserId = String(otherUser._id);

      if (!conversationMap.has(otherUserId)) {
        conversationMap.set(otherUserId, {
          user: otherUser,
          lastMessage: message,
          unreadCount: 0,
        });
      }

      if (
        receiverId === String(currentUserId) &&
        !message.isRead
      ) {
        conversationMap.get(otherUserId).unreadCount += 1;
      }
    });

    res.status(200).json({
      success: true,
      conversations: Array.from(conversationMap.values()),
    });
  } catch (error) {
    console.error("Get conversations error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch conversations.",
    });
  }
};

// Delete a message for the logged-in user
exports.deleteMessageForMe = async (req, res) => {
  try {
    const { messageId } = req.params;
    const currentUserId = req.user.id;

    const message = await Message.findOne({
      _id: messageId,
      $or: [
        { sender: currentUserId },
        { receiver: currentUserId },
      ],
    });

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found.",
      });
    }

    if (!message.deletedFor.some(
      (id) => String(id) === String(currentUserId)
    )) {
      message.deletedFor.push(currentUserId);
      await message.save();
    }

    res.status(200).json({
      success: true,
      message: "Message deleted for you.",
    });
  } catch (error) {
    console.error("Delete message error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete message.",
    });
  }
};

// Delete a message for everyone (sender only)
exports.deleteMessageForEveryone = async (req, res) => {
  try {
    const { messageId } = req.params;
    const currentUserId = req.user.id;

    const message = await Message.findOne({
      _id: messageId,
      sender: currentUserId,
    });

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found or you are not its sender.",
      });
    }

    message.deletedForEveryone = true;
    message.text = "This message was deleted.";
    await message.save();

    res.status(200).json({
      success: true,
      message: "Message deleted for everyone.",
    });
  } catch (error) {
    console.error("Delete for everyone error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete message for everyone.",
    });
  }
};

// Delete entire conversation for the logged-in user
exports.deleteConversation = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const { userId } = req.params;

    const otherUser = await User.findById(userId);

    if (!otherUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    await Message.updateMany(
      {
        $or: [
          { sender: currentUserId, receiver: userId },
          { sender: userId, receiver: currentUserId },
        ],
        deletedForEveryone: { $ne: true },
        deletedFor: { $ne: currentUserId },
      },
      {
        $addToSet: { deletedFor: currentUserId },
      }
    );

    res.status(200).json({
      success: true,
      message: "Conversation deleted for you.",
    });
  } catch (error) {
    console.error("Delete conversation error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete conversation.",
    });
  }
};
