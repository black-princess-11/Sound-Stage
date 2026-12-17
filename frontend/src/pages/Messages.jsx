
import React, { useEffect, useState, useCallback, useMemo } from "react";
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

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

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

  let currentUser = {};
  try {
    currentUser = JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    currentUser = {};
  }

  const currentUserId = currentUser._id || currentUser.id;

  const headers = useMemo(
    () => ({
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  // Fetch conversations
  const fetchConversations = useCallback(async () => {
    try {
      const response = await axios.get(
        `${API_URL}/api/messages/conversations`,
        { headers }
      );

      setConversations(response.data.conversations || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load conversations."
      );
    }
  }, [headers]);

  // Fetch users
  const fetchUsers = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/api/users`);
      setUsers(response.data.users || []);
    } catch (err) {
      console.error("Fetch users error:", err);
    }
  }, []);

  // Fetch messages
  const fetchMessages = useCallback(
    async (userId) => {
      try {
        setChatLoading(true);

        const response = await axios.get(
          `${API_URL}/api/messages/${userId}`,
          { headers }
        );

        setMessages(response.data.messages || []);
        await fetchConversations();
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load messages."
        );
      } finally {
        setChatLoading(false);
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
    setSelectedUser(user);
    setMessages([]);
    setActiveMenu(null);
    setError("");
    fetchMessages(user._id || user.id);
  };

  // Send message
  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!text.trim() || !selectedUser || sending) return;

    try {
      setSending(true);
      setError("");

      const response = await axios.post(
        `${API_URL}/api/messages`,
        {
          receiverId: selectedUser._id || selectedUser.id,
          text: text.trim(),
        },
        { headers }
      );

      setMessages((prev) => [...prev, response.data.data]);
      setText("");

      await fetchConversations();
    } catch (err) {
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

      setMessages((prev) =>
        prev.filter((msg) => msg._id !== messageId)
      );

      setActiveMenu(null);
      await fetchConversations();
    } catch (err) {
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

      setMessages((prev) =>
        prev.filter((msg) => msg._id !== messageId)
      );

      setActiveMenu(null);
      await fetchConversations();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete message for everyone."
      );
    } finally {
      setDeleting(false);
    }
  };

  // Delete entire conversation for me
  const deleteChat = async (user) => {
    const userId = user._id || user.id;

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

      setConversations((prev) =>
        prev.filter(
          (item) =>
            String(item.user?._id || item.user?.id) !==
            String(userId)
        )
      );

      if (
        String(selectedUser?._id || selectedUser?.id) ===
        String(userId)
      ) {
        setSelectedUser(null);
        setMessages([]);
      }

      setActiveMenu(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete conversation."
      );
    } finally {
      setDeleting(false);
    }
  };

  // User helpers
  const getUserName = (user) =>
    user?.name || user?.username || "Unknown User";

  const getAvatar = (user) => {
    if (!user?.profileImage) {
      return getUserName(user).charAt(0).toUpperCase();
    }

    return user.profileImage.startsWith("http")
      ? user.profileImage
      : `${API_URL}${user.profileImage}`;
  };

  const existingConversationIds = conversations.map(
    (item) => String(item.user?._id || item.user?.id)
  );

  const filteredUsers = users.filter((user) => {
    const userId = String(user._id || user.id);

    if (userId === String(currentUserId)) return false;

    return (
      getUserName(user)
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      user.username?.toLowerCase().includes(search.toLowerCase())
    );
  });

  const getTime = (date) =>
    new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <section className="messages-page">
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
        {/* Sidebar */}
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
              type="text"
              placeholder="Search musicians..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="messages-contact-list">
            {loading ? (
              <p className="messages-placeholder">
                Loading contacts...
              </p>
            ) : (
              <>
                {conversations.map((item) => (
                  <div
                    className="message-contact-wrapper"
                    key={item.user._id}
                  >
                    <button
                      type="button"
                      className={`message-contact ${
                        String(
                          selectedUser?._id || selectedUser?.id
                        ) ===
                        String(item.user?._id || item.user?.id)
                          ? "selected"
                          : ""
                      }`}
                      onClick={() => openChat(item.user)}
                    >
                      {item.user.profileImage ? (
                        <img
                          className="message-avatar"
                          src={getAvatar(item.user)}
                          alt={getUserName(item.user)}
                        />
                      ) : (
                        <span className="message-avatar">
                          {getAvatar(item.user)}
                        </span>
                      )}

                      <span className="message-contact-info">
                        <strong>{getUserName(item.user)}</strong>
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
                              activeMenu.id ===
                                (item.user._id || item.user.id)
                              ? null
                              : {
                                  type: "chat",
                                  id: item.user._id || item.user.id,
                                }
                          )
                        }
                      >
                        <FaEllipsisV />
                      </button>

                      {activeMenu?.type === "chat" &&
                        String(activeMenu.id) ===
                          String(item.user._id || item.user.id) && (
                          <div className="chat-dropdown">
                            <button
                              type="button"
                              disabled={deleting}
                              onClick={() => deleteChat(item.user)}
                            >
                              <FaTrash /> Delete chat
                            </button>
                          </div>
                        )}
                    </div>
                  </div>
                ))}

                <div className="messages-new-heading">
                  <span>START NEW CHAT</span>
                </div>

                {filteredUsers
                  .filter(
                    (user) =>
                      !existingConversationIds.includes(
                        String(user._id || user.id)
                      )
                  )
                  .map((user) => (
                    <button
                      type="button"
                      className="message-contact"
                      key={user._id || user.id}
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
              </>
            )}
          </div>
        </aside>

        {/* Chat Area */}
        <main
          className={`messages-chat ${
            !selectedUser ? "mobile-hidden" : ""
          }`}
        >
          {selectedUser ? (
            <>
              <div className="chat-header">
                <button
                  type="button"
                  className="chat-back-btn"
                  onClick={() => {
                    setSelectedUser(null);
                    setActiveMenu(null);
                  }}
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
                    const senderId =
                      msg.sender?._id || msg.sender?.id;

                    const isMine =
                      String(senderId) === String(currentUserId);

                    return (
                      <div
                        className={`chat-message-row ${
                          isMine ? "mine" : ""
                        }`}
                        key={msg._id}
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
                                      activeMenu.id === msg._id
                                      ? null
                                      : {
                                          type: "message",
                                          id: msg._id,
                                        }
                                  )
                                }
                              >
                                <FaEllipsisV />
                              </button>

                              {activeMenu?.type === "message" &&
                                activeMenu.id === msg._id && (
                                  <div className="message-dropdown">
                                    {isMine && (
                                      <button
                                        type="button"
                                        disabled={deleting}
                                        onClick={() =>
                                          deleteMessageForEveryone(msg._id)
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
                                        deleteMessageForMe(msg._id)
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
                />

                <button
                  type="submit"
                  disabled={!text.trim() || sending}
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

      {error && (
        <p className="messages-error">{error}</p>
      )}

      {deleting && (
        <div className="messages-deleting">
          <span>Deleting...</span>
        </div>
      )}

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
