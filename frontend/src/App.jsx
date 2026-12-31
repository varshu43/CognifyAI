import { useEffect, useState } from "react";
import {
  loginUser,
  registerUser,
  uploadDocument,
  getDocuments,
  askQuestion,
  sendChatMessage,
  sendImageChat,
  askImageQuestion,
  generateSummary,
  generateQuiz
} from "./api";
import "./App.css";

export default function App() {
  const [userId, setUserId] = useState(
    sessionStorage.getItem("user_id")
  );

  const [page, setPage] = useState(
    sessionStorage.getItem("user_id") ? "dashboard" : "login"
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [file, setFile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState("");

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [askImage, setAskImage] = useState(null);

  const [summary, setSummary] = useState("");
  const [quiz, setQuiz] = useState("");

  const [chatInput, setChatInput] = useState("");
  const [chatImage, setChatImage] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  async function loadDocuments() {
    if (!userId) return;

    try {
      const data = await getDocuments(userId);
      setDocuments(data);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    if (userId) loadDocuments();
  }, [userId]);

  async function handleLogin() {
    setLoading(true);
    setMessage("");

    try {
      const result = await loginUser(email, password);
      setUserId(String(result.user_id));
      sessionStorage.setItem("user_id", String(result.user_id));

      if (result.access_token) {
        sessionStorage.setItem("access_token", result.access_token);
      }

      setPage("dashboard");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister() {
    setLoading(true);
    setMessage("");

    try {
      await registerUser(name, email, password);
      setMessage("Registration successful. Please login.");
      setPage("login");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem("user_id");
    sessionStorage.removeItem("access_token");
    setUserId(null);
    setPage("login");
    setPassword("");
  }

  async function handleUpload() {
    if (!file) {
      setMessage("Please select a document first.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const result = await uploadDocument(userId, file);
      setMessage(result.message || "Document uploaded successfully.");
      setFile(null);
      await loadDocuments();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateSummary(docId) {
    setActionLoading(true);
    setSummary("");
    setQuiz("");
    setMessage("");

    try {
      const result = await generateSummary(userId, docId);
      setSummary(result.summary);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleGenerateQuiz(docId) {
    setActionLoading(true);
    setQuiz("");
    setSummary("");
    setMessage("");

    try {
      const result = await generateQuiz(userId, docId);
      setQuiz(result.quiz);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleAsk() {
    if (!question.trim()) {
      setMessage("Please enter your question.");
      return;
    }

    if (!askImage && !selectedDocument) {
      setMessage("Please select a document or image.");
      return;
    }

    setLoading(true);
    setMessage("");
    setAnswer("");
    setSources([]);

    try {
      const result = askImage
        ? await askImageQuestion(question.trim(), askImage)
        : await askQuestion(userId, selectedDocument, question.trim());

      setAnswer(result.answer);
      setSources(result.sources || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleChat() {
    if (!chatInput.trim() && !chatImage) return;

    const current = chatInput.trim();
    const selectedImage = chatImage;

    setChatMessages(prev => [
      ...prev,
      {
        role: "user",
        content: current || "Please explain this image.",
        imageName: selectedImage?.name || null
      }
    ]);

    setChatInput("");
    setChatImage(null);
    setLoading(true);

    try {
      const result = selectedImage
        ? await sendImageChat(
            current || "Please explain this image.",
            selectedImage
          )
        : await sendChatMessage(current);

      setChatMessages(prev => [
        ...prev,
        { role: "assistant", content: result.answer }
      ]);
    } catch (error) {
      setChatMessages(prev => [
        ...prev,
        { role: "assistant", content: error.message }
      ]);
    } finally {
      setLoading(false);
    }
  }

  function openDocuments() {
    setPage("documents");
    setMessage("");
    loadDocuments();
  }

  function openAsk() {
    setPage("ask");
    setMessage("");
    loadDocuments();
  }
    return (
    <>
      {(page === "login" || page === "register") ? (
        <div className="auth-page">
          <form
            className="auth-card"
            onSubmit={e => {
              e.preventDefault();
              page === "login" ? handleLogin() : handleRegister();
            }}
          >
            <div className="brand-mark">C</div>
            <h1>Cognify AI</h1>
            <p className="muted">
              Your intelligent document and chat assistant
            </p>

            {page === "register" && (
              <input
                placeholder="Full name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            )}

            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={6}
            />

            <button
              type="button"
              className="text-button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide password" : "Show password"}
            </button>

            <button className="primary full" disabled={loading}>
              {loading ? "Please wait..." :
                page === "login" ? "Login" : "Create account"}
            </button>

            {message && <p className="notice">{message}</p>}

            <p className="switch-text">
              {page === "login"
                ? "New to Cognify AI?"
                : "Already have an account?"}
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setMessage("");
                  setPage(page === "login" ? "register" : "login");
                }}
              >
                {page === "login" ? "Register" : "Login"}
              </button>
            </p>
          </form>
        </div>
      ) : (
        <div className="app-shell">
          <aside className="sidebar">
            <div className="side-brand">
              <span className="brand-mark small">C</span>
              <span>Cognify AI</span>
            </div>

            <p className="side-label">WORKSPACE</p>

            {[
              ["dashboard", "⌂", "Dashboard"],
              ["documents", "▤", "My Documents"],
              ["ask", "✦", "Ask Documents"],
              ["chat", "☏", "Normal Chat"],
              ["games", "🎮", "Games"]
            ].map(item => (
              <button
                key={item[0]}
                className={page === item[0] ? "nav active" : "nav"}
                onClick={() => {
                  setPage(item[0]);
                  setMessage("");
                  if (item[0] === "documents" || item[0] === "ask") {
                    loadDocuments();
                  }
                }}
              >
                {item[1]} <span>{item[2]}</span>
              </button>
            ))}

            <div className="sidebar-bottom">
              <button className="nav" onClick={handleLogout}>
                ↪ <span>Logout</span>
              </button>
            </div>
          </aside>

          <main className="main-area">

            {page === "dashboard" && (
              <section>
                <p className="eyebrow">YOUR AI WORKSPACE</p>
                <h1>Welcome to Cognify AI</h1>
                <p className="page-subtitle">
                  Understand documents and chat naturally in one place.
                </p>

                <div className="feature-grid">
                  {[
                    ["▤", "My Documents", "Upload and manage documents.", "documents"],
                    ["✦", "Ask Documents", "Ask questions about your files.", "ask"],
                    ["☏", "Normal Chat", "Chat with the AI assistant.", "chat"],
                    ["🎮", "Games", "Learn through fun activities.", "games"]
                  ].map(card => (
                    <article className="feature-card" key={card[1]}>
                      <div className="feature-icon">{card[0]}</div>
                      <h2>{card[1]}</h2>
                      <p>{card[2]}</p>
                      <button
                        className="primary"
                        onClick={() => setPage(card[3])}
                      >
                        Open
                      </button>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {page === "documents" && (
              <section>
                <p className="eyebrow">DOCUMENT LIBRARY</p>
                <h1>My Documents</h1>
                <p className="page-subtitle">
                  Upload PDF, Word or text documents.
                </p>

                <article className="panel">
                  <h2>Upload Document</h2>
                  <input
                    type="file"
                    accept=".pdf,.docx,.txt"
                    onChange={e => setFile(e.target.files?.[0] || null)}
                  />

                  {file && <p>Selected: {file.name}</p>}

                  <button
                    className="primary"
                    onClick={handleUpload}
                    disabled={loading}
                  >
                    {loading ? "Uploading..." : "Upload Document"}
                  </button>

                  {message && <p className="notice">{message}</p>}
                </article>

                <h2 className="section-heading">Uploaded Documents</h2>

                {documents.length === 0 ? (
                  <p className="muted">No documents uploaded yet.</p>
                ) : (
                  <div className="document-list">
                    {documents.map(doc => (
                      <article className="document-row" key={doc.id}>
                        <span className="file-icon">DOC</span>
                        <div>
                          <strong>{doc.filename}</strong>
                          <small>Document ID: {doc.id}</small>
                        </div>

                        <div>
                          <button
                            className="primary"
                            disabled={actionLoading}
                            onClick={() => handleGenerateSummary(doc.id)}
                          >
                            Generate Summary
                          </button>

                          <button
                            className="primary"
                            disabled={actionLoading}
                            onClick={() => handleGenerateQuiz(doc.id)}
                          >
                            Generate AI Quiz
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {actionLoading && <p>Generating with AI...</p>}

                {summary && (
                  <article className="panel">
                    <h2>Document Summary</h2>
                    <p>{summary}</p>
                  </article>
                )}

                {quiz && (
                  <article className="panel">
                    <h2>AI Generated Quiz</h2>
                    <pre style={{ whiteSpace: "pre-wrap" }}>{quiz}</pre>
                  </article>
                )}
              </section>
            )}

            {page === "ask" && (
              <section>
                <p className="eyebrow">DOCUMENT ASSISTANT</p>
                <h1>Ask Cognify AI</h1>
                <article className="panel">
                  <label>Select Document</label>
                  <select
                    value={selectedDocument}
                    onChange={e => setSelectedDocument(e.target.value)}
                  >
                    <option value="">Choose document</option>
                    {documents.map(doc => (
                      <option key={doc.id} value={doc.id}>
                        {doc.filename}
                      </option>
                    ))}
                  </select>

                  <label>Or upload an image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => setAskImage(e.target.files?.[0] || null)}
                  />

                  <label>Your Question</label>
                  <textarea
                    rows="4"
                    placeholder="Ask in English or Tanglish..."
                    value={question}
                    onChange={e => setQuestion(e.target.value)}
                  />

                  <button
                    className="primary"
                    onClick={handleAsk}
                    disabled={loading}
                  >
                    {loading ? "Thinking..." : "Ask AI"}
                  </button>

                  {message && <p className="notice">{message}</p>}

                  {answer && (
                    <div className="answer-box">
                      <h2>Answer</h2>
                      <p>{answer}</p>
                      {sources.map((source, index) => (
                        <blockquote key={index}>{source}</blockquote>
                      ))}
                    </div>
                  )}
                </article>
              </section>
            )}

            {page === "chat" && (
              <section>
                <p className="eyebrow">CONVERSATION</p>
                <h1>Normal Chat</h1>

                <article className="panel chat-panel">
                  <div className="chat-history">
                    {chatMessages.map((item, index) => (
                      <div
                        key={index}
                        className={`chat-bubble ${item.role}`}
                      >
                        <small>
                          {item.role === "user" ? "You" : "Cognify AI"}
                        </small>
                        <p>{item.content}</p>
                        {item.imageName && (
                          <small>Image: {item.imageName}</small>
                        )}
                      </div>
                    ))}
                  </div>

                  <textarea
                    rows="3"
                    placeholder="Type your message in English or Tanglish..."
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                  />

                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => setChatImage(e.target.files?.[0] || null)}
                  />

                  {chatImage && <p>Selected: {chatImage.name}</p>}

                  <button
                    className="primary"
                    onClick={handleChat}
                    disabled={loading}
                  >
                    {loading ? "Sending..." : "Send"}
                  </button>

                  {message && <p className="notice">{message}</p>}
                </article>
              </section>
            )}

            {page === "games" && (
              <section>
                <p className="eyebrow">FUN ZONE</p>
                <h1>Cognify Games 🎮</h1>
                <p className="page-subtitle">
                  Learn and improve your knowledge.
                </p>
                <article className="panel">
                  <h2>Quick Computer Quiz</h2>
                  <p>Which language is used to structure web pages?</p>
                  {["Python", "HTML", "Java", "SQL"].map(option => (
                    <button
                      key={option}
                      className="primary"
                      onClick={() =>
                        setMessage(
                          option === "HTML"
                            ? "Correct! HTML structures web pages."
                            : "Try again! Think about web page structure."
                        )
                      }
                    >
                      {option}
                    </button>
                  ))}
                  {message && <p className="notice">{message}</p>}
                </article>
              </section>
            )}

          </main>
        </div>
      )}
    </>
  );
}
