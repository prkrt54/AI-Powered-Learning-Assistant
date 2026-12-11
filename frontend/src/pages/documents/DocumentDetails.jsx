import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github.css";
import {
  ArrowLeft,
  FileText,
  LoaderCircle,
  CheckCircle2,
  Trash2,
} from "lucide-react";

import api from "../../services/api";
import "./DocumentDetails.css";

const DocumentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("content");

  // AI Chat States
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatMessage, setChatMessage] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [deletingChat, setDeletingChat] = useState(null);
  const [chatToDelete, setChatToDelete] = useState(null);

  // AI Summary States
  const [summary, setSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState("");

  // Topic Explanation States
  const [topic, setTopic] = useState("");
  const [explanation, setExplanation] = useState("");
  const [explanationLoading, setExplanationLoading] = useState(false);
  const [explanationError, setExplanationError] = useState("");

  // Fetch Document
  useEffect(() => {
    const fetchDocument = async () => {
      try {
        const response = await api.get(`/documents/${id}`);
        setDocument(response.data.document);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load document");
      } finally {
        setLoading(false);
      }
    };

    fetchDocument();
  }, [id]);

  // Fetch Chat History
  const fetchChatHistory = useCallback(async () => {
    try {
      setChatLoading(true);

      const response = await api.get(`/ai/documents/${id}/chats`);

      setChats(response.data.chats || []);
    } catch (err) {
      console.error(
        "Failed to fetch chat history:",
        err.response?.data?.message || err.message,
      );
    } finally {
      setChatLoading(false);
    }
  }, [id]);

  // Load History When Chat Tab Opens
  useEffect(() => {
    if (activeTab === "chat") {
      fetchChatHistory();
    }
  }, [activeTab, fetchChatHistory]);

  // Create New Chat
  const createNewChat = async () => {
    try {
      setChatLoading(true);

      const response = await api.post(`/ai/documents/${id}/chats`);

      const newChat = response.data.chat;

      setActiveChat(newChat.id);
      setMessages(newChat.messages || []);

      await fetchChatHistory();
    } catch (err) {
      console.error(
        "Failed to create chat:",
        err.response?.data?.message || err.message,
      );
    } finally {
      setChatLoading(false);
    }
  };

  // Open Existing Chat
  const openChat = async (chatId) => {
    try {
      setChatLoading(true);

      const response = await api.get(`/ai/chats/${chatId}`);

      const chat = response.data.chat;

      setActiveChat(chat._id);
      setMessages(chat.messages || []);
    } catch (err) {
      console.error(
        "Failed to open chat:",
        err.response?.data?.message || err.message,
      );
    } finally {
      setChatLoading(false);
    }
  };

  // Open Delete Confirmation Modal
  const handleDeleteChat = (chat) => {
    setChatToDelete(chat);
  };

  // Confirm Chat Delete
  const confirmDeleteChat = async () => {
    if (!chatToDelete) return;

    const chatId = chatToDelete._id;

    try {
      setDeletingChat(chatId);

      await api.delete(`/ai/chats/${chatId}`);

      setChats((prev) => prev.filter((chat) => chat._id !== chatId));

      if (activeChat === chatId) {
        setActiveChat(null);
        setMessages([]);
        setChatMessage("");
      }

      setChatToDelete(null);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete conversation.");
    } finally {
      setDeletingChat(null);
    }
  };

  // Generate AI Summary
  const generateSummary = async () => {
    try {
      setSummaryLoading(true);
      setSummaryError("");

      const response = await api.post(`/ai/documents/${id}/summary`);

      setSummary(response.data.summary.content);
    } catch (err) {
      setSummaryError(
        err.response?.data?.message || "Failed to generate summary.",
      );
    } finally {
      setSummaryLoading(false);
    }
  };

  // Generate Topic Explanation
  const generateExplanation = async (e) => {
    e.preventDefault();

    if (!topic.trim()) {
      setExplanationError("Please enter a topic.");
      return;
    }

    try {
      setExplanationLoading(true);
      setExplanationError("");
      setExplanation("");

      const response = await api.post(`/ai/documents/${id}/explain`, {
        topic: topic.trim(),
      });

      setExplanation(response.data.explanation.content);
    } catch (err) {
      setExplanationError(
        err.response?.data?.message || "Failed to explain this topic.",
      );
    } finally {
      setExplanationLoading(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!chatMessage.trim() || !activeChat || sendingMessage) {
      return;
    }

    const messageText = chatMessage.trim();

    try {
      setSendingMessage(true);
      setChatMessage("");

      const response = await api.post(
        `/ai/documents/${id}/chats/${activeChat}/messages`,
        {
          message: messageText,
        },
      );

      setMessages((prev) => [...prev, ...response.data.chat.messages]);

      await fetchChatHistory();
    } catch (err) {
      setChatMessage(messageText);

      console.error(
        "Failed to send message:",
        err.response?.data?.message || err.message,
      );
    } finally {
      setSendingMessage(false);
    }
  };

  if (loading) {
    return (
      <div className="document-loading">
        <LoaderCircle size={28} className="loading-spinner" />
        <p>Loading your document...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="document-error">
        <p>{error}</p>

        <button onClick={() => navigate("/documents")}>
          Back to Documents
        </button>
      </div>
    );
  }

  if (!document) {
    return <p>Document not found.</p>;
  }

  return (
    <div className="document-details-page">
      {/* Document Header */}
      <div className="document-workspace-header">
        <button
          className="back-documents-btn"
          onClick={() => navigate("/documents")}
        >
          <ArrowLeft size={16} />
          <span>Back to Documents</span>
        </button>

        <div className="document-heading">
          <div className="document-title-icon">
            <FileText size={25} />
          </div>

          <div className="document-title-content">
            <h1>{document.title}</h1>
            <p>Read and learn from your document</p>
          </div>
        </div>

        {/* Document Information */}
        <div className="document-info">
          <div className="document-info-item">
            <FileText size={17} />
            <span title={document.originalName}>{document.originalName}</span>
          </div>

          <div className="document-info-item">
            <span>{document.pageCount} Pages</span>
          </div>

          <div className="document-status">
            <CheckCircle2 size={16} />
            <span>{document.processingStatus}</span>
          </div>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="document-tabs">
        <button
          className={activeTab === "content" ? "active" : ""}
          onClick={() => setActiveTab("content")}
        >
          <FileText size={15} />
          Content
        </button>

        <button
          className={activeTab === "chat" ? "active" : ""}
          onClick={() => setActiveTab("chat")}
        >
          AI Chat
        </button>

        <button
          className={activeTab === "summary" ? "active" : ""}
          onClick={() => setActiveTab("summary")}
        >
          AI Summary
        </button>

        <button
          className={activeTab === "explanation" ? "active" : ""}
          onClick={() => setActiveTab("explanation")}
        >
          Topic Explanation
        </button>
      </div>

      {/* Content Tab */}
      {activeTab === "content" && (
        <div className="pdf-reader">
          <iframe
            src={`${document.fileUrl}#toolbar=1&navpanes=0`}
            title={document.title}
            width="100%"
            height="700px"
          />
        </div>
      )}

      {/* AI Summary Tab */}
      {activeTab === "summary" && (
        <div className="ai-summary-section">
          <div className="summary-header">
            <div>
              <h2>AI Document Summary</h2>
              <p>Get a clear and concise summary of your document.</p>
            </div>

            <button
              className="generate-summary-btn"
              onClick={generateSummary}
              disabled={summaryLoading}
            >
              {summaryLoading ? (
                <>
                  <LoaderCircle size={16} className="loading-spinner" />
                  Generating...
                </>
              ) : (
                "Generate Summary"
              )}
            </button>
          </div>

          {summaryError && <div className="summary-error">{summaryError}</div>}

          {summaryLoading ? (
            <div className="summary-loading">
              <LoaderCircle size={28} className="loading-spinner" />
              <p>AI is analyzing your document...</p>
            </div>
          ) : summary ? (
            <div className="summary-content">
              <h3>Document Summary</h3>
              <div className="summary-text markdown-content">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeHighlight]}
                >
                  {summary || ""}
                </ReactMarkdown>
              </div>
            </div>
          ) : (
            <div className="summary-empty">
              <FileText size={38} />
              <h3>No Summary Generated Yet</h3>
              <p>Click Generate Summary to get an AI-powered summary.</p>
            </div>
          )}
        </div>
      )}

      {/* AI Chat Tab */}
      {activeTab === "chat" && (
        <div className="ai-chat-workspace">
          {/* Chat Sidebar */}
          <div className="chat-sidebar">
            <button
              className="new-chat-btn"
              onClick={createNewChat}
              disabled={chatLoading}
            >
              + New Chat
            </button>

            <h3>Chat History</h3>

            {chatLoading && chats.length === 0 ? (
              <p>Loading chats...</p>
            ) : chats.length === 0 ? (
              <p>No conversations yet.</p>
            ) : (
              chats.map((chat) => (
                <div className="chat-history-row" key={chat._id}>
                  <button
                    className={`chat-history-item ${
                      activeChat === chat._id ? "selected" : ""
                    }`}
                    onClick={() => openChat(chat._id)}
                    disabled={chatLoading || deletingChat === chat._id}
                  >
                    {chat.title}
                  </button>

                  <button
                    className="delete-chat-btn"
                    title="Delete conversation"
                    onClick={() => handleDeleteChat(chat)}
                    disabled={deletingChat === chat._id}
                  >
                    {deletingChat === chat._id ? (
                      <LoaderCircle size={15} className="loading-spinner" />
                    ) : (
                      <Trash2 size={15} />
                    )}
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Chat Main */}
          <div className="chat-main">
            {messages.length === 0 ? (
              <div className="chat-welcome">
                <FileText size={35} />
                <h2>Chat with your Document</h2>
                <p>Ask questions and understand your document with AI.</p>
              </div>
            ) : (
              <div className="chat-messages">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`chat-message ${
                      message.role === "user" ? "user-message" : "ai-message"
                    }`}
                  >
                    <div className="message-content markdown-content">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeHighlight]}
                      >
                        {message.content || ""}
                      </ReactMarkdown>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeChat && (
              <form className="chat-input-form" onSubmit={sendMessage}>
                <input
                  type="text"
                  placeholder="Ask anything about your document..."
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  disabled={sendingMessage}
                  maxLength={2000}
                />

                <button
                  type="submit"
                  disabled={!chatMessage.trim() || sendingMessage}
                >
                  {sendingMessage ? "Sending..." : "Send"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Topic Explanation Tab */}
      {activeTab === "explanation" && (
        <div className="topic-explanation-section">
          <div className="explanation-header">
            <h2>AI Topic Explanation</h2>
            <p>
              Enter any topic from your document and let AI explain it in simple
              words.
            </p>
          </div>

          <form className="explanation-form" onSubmit={generateExplanation}>
            <input
              type="text"
              placeholder="Enter a topic to explain..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={explanationLoading}
            />

            <button
              type="submit"
              disabled={!topic.trim() || explanationLoading}
            >
              {explanationLoading ? (
                <>
                  <LoaderCircle size={16} className="loading-spinner" />
                  Explaining...
                </>
              ) : (
                "Explain Topic"
              )}
            </button>
          </form>

          {explanationError && (
            <div className="explanation-error">{explanationError}</div>
          )}

          {explanationLoading ? (
            <div className="explanation-loading">
              <LoaderCircle size={28} className="loading-spinner" />
              <p>AI is preparing your explanation...</p>
            </div>
          ) : explanation ? (
            <div className="explanation-content">
              <h3>{topic}</h3>
              <div className="explanation-text markdown-content">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeHighlight]}
                >
                  {explanation || ""}
                </ReactMarkdown>
              </div>
            </div>
          ) : (
            <div className="explanation-empty">
              <FileText size={38} />
              <h3>No Explanation Yet</h3>
              <p>Enter a topic above to get an AI-powered explanation.</p>
            </div>
          )}
        </div>
      )}

      {/* Delete Chat Confirmation Modal */}
      {chatToDelete && (
        <div className="delete-modal-overlay">
          <div className="delete-modal">
            <div className="delete-modal-icon">
              <Trash2 size={24} />
            </div>

            <h2>Delete Conversation?</h2>

            <p>
              Are you sure you want to delete this conversation? This action
              cannot be undone.
            </p>

            <div className="delete-modal-actions">
              <button
                className="delete-cancel-btn"
                onClick={() => setChatToDelete(null)}
                disabled={deletingChat !== null}
              >
                Cancel
              </button>

              <button
                className="delete-confirm-btn"
                onClick={confirmDeleteChat}
                disabled={deletingChat !== null}
              >
                {deletingChat ? "Deleting..." : "Delete Chat"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentDetails;
