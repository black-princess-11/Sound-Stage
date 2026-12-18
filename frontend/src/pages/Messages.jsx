
import React, {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";
import axios from "axios";
import {
  FaPaperPlane,
  FaSearch,
  FaComments,
  FaArrowLeft,
  FaEllipsisV,
  FaTrash,
  FaTimes,
} from "react-icons/fa";
import "../css/messages.css";

const API_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const getId = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  return String(value._id || value.id || "");
};

const getUserName = (user) =>
  user?.name || user?.username || "Unknown User";

function Messages() {
  const [conversations, setConversations] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [chatLoading, setChatLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const [activeMenu, setActiveMenu] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const token = localStorage.getItem("token");

  const messageRequestId = useRef(0);

  let currentUser = {};

  try {
    currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    currentUser = {};
  }

  const currentUserId = getId(currentUser);

  const headers = useMemo(
    () => ({
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  // Convert profile image path into a usable URL
  const getAvatar = (user) => {
    const image = user?.profileImage;

    if (!image) {
      return getUserName(user).charAt(0).toUpperCase();
    }

    if (/^https?:\/\//i.test(image)) {
      return image;
    }

    return `${API_URL}/${image.replace(/^\/+/, "")}`;
  };

  // Format message time
  const getTime = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Fetch conversations
  const fetchConversations = useCallback(async () => {
    try {
      const response = await axios.get(
        `${API_URL}/api/messages/conversations`,
        { headers }
      );

      const conversationList = Array.isArray(response.data)
        ? response.data
        : response.data?.conversations;

      setConversations(
        Array.isArray(conversationList) ? conversationList : []
      );
    } catch (err) {
      console.error("Fetch conversations error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load conversations."
      );
    }
  }, [headers]);

  // Fetch available users
  const fetchUsers = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/api/users`);

      const userList = Array.isArray(response.data)
        ? response.data
        : response.data?.users;

      setUsers(Array.isArray(userList) ? userList : []);
    } catch (err) {
      console.error("Fetch users error:", err);
    }
  }, []);

  // Fetch messages for selected user
  const fetchMessages = useCallback(
    async (userId) => {
      const requestId = ++messageRequestId.current;

      try {
        setChatLoading(true);
        setError("");

        const response = await axios.get(
          `${API_URL}/api/messages/${userId}`,
          { headers }
        );

        // Ignore responses belonging to a previously selected chat
        if (requestId !== messageRequestId.current) return;

        const messageList = Array.isArray(response.data)
          ? response.data
          : response.data?.messages;

        setMessages(
          Array.isArray(messageList) ? messageList : []
        );

        await fetchConversations();
      } catch (err) {
        if (requestId !== messageRequestId.current) return;

        console.error("Fetch messages error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load messages."
        );
      } finally {
        if (requestId === messageRequestId.current) {
          setChatLoading(false);
        }
      }
    },
    [headers, fetchConversations]
  );

  // Initial loading
  useEffect(() => {
    const initialize = async () => {
      if (!token) {
        setError("Please log in to use messages.");
        setLoading(false);
        return;
      }

      await Promise.all([
        fetchConversations(),
        fetchUsers(),
      ]);

      setLoading(false);
    };

    initialize();
  }, [token, fetchConversations, fetchUsers]);

  // Open chat
  const openChat = (user) => {
    const userId = getId(user);

    if (!userId) {
      setError("Unable to open this conversation.");
      return;
    }

    setSelectedUser(user);
    setMessages([]);
    setText("");
    setActiveMenu(null);
    setError("");

    fetchMessages(userId);
  };

  // Return to conversation list
  const closeChat = () => {
    messageRequestId.current += 1;

    setSelectedUser(null);
    setMessages([]);
    setText("");
    setActiveMenu(null);
    setChatLoading(false);
    setError("");
  };

  // Send message
  const handleSendMessage = async (e) => {
    e.preventDefault();

    const messageText = text.trim();
    const receiverId = getId(selectedUser);

    if (!messageText || !receiverId || sending) return;

    if (!token) {
      setError("Please log in to send messages.");
      return;
    }

    try {
      setSending(true);
      setError("");

      const response = await axios.post(
        `${API_URL}/api/messages`,
        {
          receiverId,
          text: messageText,
        },
        { headers }
      );

      const newMessage =
        response.data?.data || response.data?.message;

      if (newMessage) {
        setMessages((previous) => [
          ...previous,
          newMessage,
        ]);
      }

      setText("");

      await fetchConversations();
    } catch (err) {
      console.error("Send message error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to send message."
      );
    } finally {
      setSending(false);
    }
  };

  // Delete message for me
  const deleteMessageForMe = async (messageId) => {
    const confirmed = window.confirm(
      "Delete this message from your chat?"
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      await axios.delete(
        `${API_URL}/api/messages/${messageId}`,
        { headers }
      );

      setMessages((previous) =>
        previous.filter(
          (msg) => getId(msg) !== String(messageId)
        )
      );

      setActiveMenu(null);

      await fetchConversations();
    } catch (err) {
      console.error("Delete message error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to delete message."
      );
    } finally {
      setDeleting(false);
    }
  };

  // Delete message for everyone
  const deleteMessageForEveryone = async (messageId) => {
    const confirmed = window.confirm(
      "Delete this message for everyone? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      await axios.delete(
        `${API_URL}/api/messages/${messageId}/everyone`,
        { headers }
      );

      setMessages((previous) =>
        previous.filter(
          (msg) => getId(msg) !== String(messageId)
        )
      );

      setActiveMenu(null);

      await fetchConversations();
    } catch (err) {
      console.error("Delete message for everyone error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to delete message for everyone."
      );
    } finally {
      setDeleting(false);
    }
  };

  // Delete entire conversation
  const deleteChat = async (user) => {
    const userId = getId(user);

    if (!userId) return;

    const confirmed = window.confirm(
      `Delete your entire conversation with ${getUserName(user)}?`
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      await axios.delete(
        `${API_URL}/api/messages/conversation/${userId}`,
        { headers }
      );

      setConversations((previous) =>
        previous.filter(
          (item) => getId(item.user) !== userId
        )
      );

      if (getId(selectedUser) === userId) {
        closeChat();
      }

      setActiveMenu(null);
    } catch (err) {
      console.error("Delete conversation error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to delete conversation."
      );
    } finally {
      setDeleting(false);
    }
  };

  // Search conversations and users
  const searchText = search.trim().toLowerCase();

  const filteredConversations = useMemo(() => {
    return conversations.filter((item) => {
      const user = item.user;

      if (!user || typeof user !== "object") return false;

      return (
        getUserName(user).toLowerCase().includes(searchText) ||
        (user.username || "").toLowerCase().includes(searchText)
      );
    });
  }, [conversations, searchText]);

  const existingConversationIds = conversations.map(
    (item) => getId(item.user)
  );

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const userId = getId(user);

      if (!userId || userId === currentUserId) return false;

      return (
        getUserName(user).toLowerCase().includes(searchText) ||
        (user.username || "").toLowerCase().includes(searchText) ||
        (user.role || "").toLowerCase().includes(searchText)
      );
    });
  }, [users, searchText, currentUserId]);

  const newChatUsers = filteredUsers.filter(
    (user) => !existingConversationIds.includes(getId(user))
  );

  return (
    <section className="messages-page">

      {/* HEADER */}
      <div className="messages-header">
        <span>CONNECT • COLLABORATE • CREATE</span>

        <h1>
          Your <strong>Messages</strong>
        </h1>

        <p>
          Connect with artists and bring your musical ideas to life.
        </p>
      </div>

      <div className="messages-container">

        {/* SIDEBAR */}
        <aside
          className={`messages-sidebar ${
            selectedUser ? "mobile-hidden" : ""
          }`}
        >
          <div className="messages-sidebar-heading">
            <h3>
              <FaComments /> Chats
            </h3>

            <span>{conversations.length}</span>
          </div>

          <div className="messages-search">
            <FaSearch />

            <input
              type="search"
              placeholder="Search musicians..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search conversations"
            />
          </div>

          <div className="messages-contact-list">

            {loading ? (
              <p className="messages-placeholder">
                Loading contacts...
              </p>
            ) : (
              <>
                {/* EXISTING CONVERSATIONS */}
                {filteredConversations.map((item) => {
                  const user = item.user;
                  const userId = getId(user);

                  return (
                    <div
                      className="message-contact-wrapper"
                      key={userId}
                    >
                      <button
                        type="button"
                        className={`message-contact ${
                          getId(selectedUser) === userId
                            ? "selected"
                            : ""
                        }`}
                        onClick={() => openChat(user)}
                      >
                        {user.profileImage ? (
                          <img
                            className="message-avatar"
                            src={getAvatar(user)}
                            alt={getUserName(user)}
                          />
                        ) : (
                          <span className="message-avatar">
                            {getAvatar(user)}
                          </span>
                        )}

                        <span className="message-contact-info">
                          <strong>{getUserName(user)}</strong>

                          <small>
                            {item.lastMessage?.text ||
                              "Start a conversation"}
                          </small>
                        </span>

                        {item.unreadCount > 0 && (
                          <span className="message-unread">
                            {item.unreadCount}
                          </span>
                        )}
                      </button>

                      <div className="chat-menu-wrapper">
                        <button
                          type="button"
                          className="chat-menu-trigger"
                          title="Chat options"
                          onClick={() =>
                            setActiveMenu(
                              activeMenu?.type === "chat" &&
                                activeMenu.id === userId
                                ? null
                                : {
                                    type: "chat",
                                    id: userId,
                                  }
                            )
                          }
                        >
                          <FaEllipsisV />
                        </button>

                        {activeMenu?.type === "chat" &&
                          String(activeMenu.id) === userId && (
                            <div className="chat-dropdown">
                              <button
                                type="button"
                                disabled={deleting}
                                onClick={() => deleteChat(user)}
                              >
                                <FaTrash /> Delete chat
                              </button>
                            </div>
                          )}
                      </div>
                    </div>
                  );
                })}

                {/* NEW CHAT USERS */}
                <div className="messages-new-heading">
                  <span>START NEW CHAT</span>
                </div>

                {newChatUsers.map((user) => (
                  <button
                    type="button"
                    className="message-contact"
                    key={getId(user)}
                    onClick={() => openChat(user)}
                  >
                    {user.profileImage ? (
                      <img
                        className="message-avatar"
                        src={getAvatar(user)}
                        alt={getUserName(user)}
                      />
                    ) : (
                      <span className="message-avatar">
                        {getAvatar(user)}
                      </span>
                    )}

                    <span className="message-contact-info">
                      <strong>{getUserName(user)}</strong>
                      <small>{user.role || "Musician"}</small>
                    </span>
                  </button>
                ))}

                {!filteredConversations.length &&
                  !newChatUsers.length && (
                    <p className="messages-placeholder">
                      No musicians found.
                    </p>
                  )}
              </>
            )}
          </div>
        </aside>

        {/* CHAT AREA */}
        <main
          className={`messages-chat ${
            !selectedUser ? "mobile-hidden" : ""
          }`}
        >
          {selectedUser ? (
            <>
              {/* CHAT HEADER */}
              <div className="chat-header">
                <button
                  type="button"
                  className="chat-back-btn"
                  onClick={closeChat}
                  aria-label="Back to chats"
                >
                  <FaArrowLeft />
                </button>

                {selectedUser.profileImage ? (
                  <img
                    src={getAvatar(selectedUser)}
                    alt={getUserName(selectedUser)}
                    className="message-avatar"
                  />
                ) : (
                  <span className="message-avatar">
                    {getAvatar(selectedUser)}
                  </span>
                )}

                <div>
                  <h3>{getUserName(selectedUser)}</h3>

                  <small>
                    {selectedUser.role || "Sound Stage Member"}
                  </small>
                </div>
              </div>

              {/* CHAT MESSAGES */}
              <div className="chat-messages">
                {chatLoading ? (
                  <p className="messages-placeholder">
                    Loading messages...
                  </p>
                ) : messages.length === 0 ? (
                  <div className="chat-empty">
                    <FaComments />

                    <h3>Start a conversation</h3>

                    <p>
                      Send your first message and connect with this musician.
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const senderId = getId(msg.sender);

                    const isMine =
                      senderId === currentUserId;

                    return (
                      <div
                        className={`chat-message-row ${
                          isMine ? "mine" : ""
                        }`}
                        key={getId(msg)}
                      >
                        <div className="chat-message">
                          <div className="chat-message-top">
                            <p>{msg.text}</p>

                            <div className="message-options">
                              <button
                                type="button"
                                className="message-options-trigger"
                                title="Message options"
                                onClick={() =>
                                  setActiveMenu(
                                    activeMenu?.type === "message" &&
                                      activeMenu.id === getId(msg)
                                      ? null
                                      : {
                                          type: "message",
                                          id: getId(msg),
                                        }
                                  )
                                }
                              >
                                <FaEllipsisV />
                              </button>

                              {activeMenu?.type === "message" &&
                                activeMenu.id === getId(msg) && (
                                  <div className="message-dropdown">
                                    {isMine && (
                                      <button
                                        type="button"
                                        disabled={deleting}
                                        onClick={() =>
                                          deleteMessageForEveryone(
                                            getId(msg)
                                          )
                                        }
                                      >
                                        <FaTrash />
                                        Delete for everyone
                                      </button>
                                    )}

                                    <button
                                      type="button"
                                      disabled={deleting}
                                      onClick={() =>
                                        deleteMessageForMe(getId(msg))
                                      }
                                    >
                                      <FaTrash />
                                      Delete for me
                                    </button>
                                  </div>
                                )}
                            </div>
                          </div>

                          <small>{getTime(msg.createdAt)}</small>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* MESSAGE INPUT */}
              <form
                className="chat-input-area"
                onSubmit={handleSendMessage}
              >
                <input
                  type="text"
                  placeholder="Write your message..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={2000}
                  disabled={sending}
                />

                <button
                  type="submit"
                  disabled={!text.trim() || sending}
                  aria-label="Send message"
                >
                  <FaPaperPlane />
                </button>
              </form>
            </>
          ) : (
            <div className="chat-welcome">
              <FaComments />

              <h2>Your creative conversations</h2>

              <p>Select a musician to start chatting.</p>
            </div>
          )}
        </main>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="messages-error" role="alert">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Close error"
          >
            <FaTimes />
          </button>
        </div>
      )}

      {/* DELETING INDICATOR */}
      {deleting && (
        <div className="messages-deleting">
          <span>Deleting...</span>
        </div>
      )}

      {/* CLOSE ACTIVE MENUS */}
      {activeMenu && (
        <button
          type="button"
          className="close-chat-menus"
          aria-label="Close menu"
          onClick={() => setActiveMenu(null)}
        >
          <FaTimes />
        </button>
      )}
    </section>
  );
}

export default Messages;
