
import { useEffect, useState } from "react";
import {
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
  const [summary, setSummary] = useState("");
const [quiz, setQuiz] = useState("");
const [actionLoading, setActionLoading] = useState(false);
  const [userId, setUserId] = useState(sessionStorage.getItem("user_id"));
  const [page, setPage] = useState(sessionStorage.getItem("user_id") ? "dashboard" : "login");
const [selectedGame, setSelectedGame] = useState("");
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

  const [chatInput, setChatInput] = useState("");
  const [chatImage, setChatImage] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
const [ticBoard, setTicBoard] = useState(Array(9).fill(""));
const [ticTurn, setTicTurn] = useState("X");
const [ticWinner, setTicWinner] = useState("");

const [quizIndex, setQuizIndex] = useState(0);
const [quizScore, setQuizScore] = useState(0);
const [quizSelected, setQuizSelected] = useState("");
const [quizDifficulty, setQuizDifficulty] = useState("");
const [guessedLetters, setGuessedLetters] = useState([]);

const [puzzleAnswer, setPuzzleAnswer] = useState("");
const [puzzleResult, setPuzzleResult] = useState("");
const winningLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

function playTicCell(index) {
  if (ticBoard[index] || ticWinner) return;

  const updatedBoard = [...ticBoard];
  updatedBoard[index] = ticTurn;

  setTicBoard(updatedBoard);

  const won = winningLines.some(line =>
    line.every(cell => updatedBoard[cell] === ticTurn)
  );

  if (won) {
    setTicWinner(ticTurn);
  } else if (updatedBoard.every(cell => cell !== "")) {
    setTicWinner("Draw");
  } else {
    setTicTurn(ticTurn === "X" ? "O" : "X");
  }
}

function resetTicGame() {
  setTicBoard(Array(9).fill(""));
  setTicTurn("X");
  setTicWinner("");
}

const quizQuestions = {
  Easy: [
    {
      question: "Which language is used for web page structure?",
      options: ["Python", "HTML", "Java", "C"],
      answer: "HTML"
    },
    {
      question: "Which language is used for styling web pages?",
      options: ["CSS", "Python", "SQL", "C++"],
      answer: "CSS"
    },
        {
      question: "What does CPU stand for?",
      options: ["Central Processing Unit", "Computer Personal Unit", "Central Program Utility", "Control Processing User"],
      answer: "Central Processing Unit"
    },
    {
      question: "Which one is an input device?",
      options: ["Monitor", "Printer", "Keyboard", "Speaker"],
      answer: "Keyboard"
    },
    {
      question: "Which one is an output device?",
      options: ["Mouse", "Monitor", "Keyboard", "Scanner"],
      answer: "Monitor"
    },
    {
      question: "Which company developed Windows?",
      options: ["Google", "Microsoft", "Apple", "IBM"],
      answer: "Microsoft"
    },
    {
      question: "What does RAM stand for?",
      options: ["Read Access Memory", "Random Access Memory", "Run Active Memory", "Real Application Memory"],
      answer: "Random Access Memory"
    },
    {
      question: "Which symbol is used to start a comment in Python?",
      options: ["//", "#", "/*", "<!--"],
      answer: "#"
    },
    {
      question: "Which language is used to query databases?",
      options: ["SQL", "HTML", "CSS", "XML"],
      answer: "SQL"
    },
    {
      question: "What does URL stand for?",
      options: ["Uniform Resource Locator", "Universal Record Link", "User Resource Language", "Uniform Read Link"],
      answer: "Uniform Resource Locator"
    },
    {
      question: "Which one is a web browser?",
      options: ["MySQL", "Chrome", "Python", "Windows"],
      answer: "Chrome"
    },
    {
      question: "Which file extension is used for Python files?",
      options: [".html", ".css", ".py", ".java"],
      answer: ".py"
    },
    {
      question: "Which device is used to move the pointer?",
      options: ["Printer", "Mouse", "Speaker", "Monitor"],
      answer: "Mouse"
    },
    {
      question: "What does HTML stand for?",
      options: ["HyperText Markup Language", "HighText Machine Language", "Hyper Transfer Main Link", "Home Tool Markup Language"],
      answer: "HyperText Markup Language"
    },
    {
      question: "Which one is an operating system?",
      options: ["Linux", "HTML", "JavaScript", "MySQL"],
      answer: "Linux"
    },
    {
      question: "Which key is commonly used to create a new line?",
      options: ["Shift", "Enter", "Ctrl", "Alt"],
      answer: "Enter"
    },
    {
      question: "What does USB stand for?",
      options: ["Universal Serial Bus", "United System Board", "Universal System Backup", "User Serial Base"],
      answer: "Universal Serial Bus"
    },
    {
      question: "Which one is used to store data permanently?",
      options: ["RAM", "Cache", "Hard Drive", "Register"],
      answer: "Hard Drive"
    },
    {
      question: "Which language adds interactivity to web pages?",
      options: ["JavaScript", "HTML", "CSS", "SQL"],
      answer: "JavaScript"
    },
    {
      question: "What does Wi-Fi help devices do?",
      options: ["Print only", "Connect wirelessly to a network", "Increase screen size", "Store files"],
      answer: "Connect wirelessly to a network"
    }
  ],
  Medium: [
  {
    question: "Which data structure follows LIFO?",
    options: ["Queue", "Stack", "Array", "Tree"],
    answer: "Stack"
  },
  {
    question: "Which SQL command retrieves data?",
    options: ["INSERT", "UPDATE", "SELECT", "DELETE"],
    answer: "SELECT"
  },
  {
    question: "What is the correct extension for a Java file?",
    options: [".js", ".java", ".py", ".html"],
    answer: ".java"
  },
  {
    question: "Which HTML tag creates a hyperlink?",
    options: ["<link>", "<a>", "<href>", "<url>"],
    answer: "<a>"
  },
  {
    question: "Which CSS property changes text color?",
    options: ["font-style", "background", "color", "text-align"],
    answer: "color"
  },
  {
    question: "Which Python keyword defines a function?",
    options: ["function", "define", "def", "fun"],
    answer: "def"
  },
  {
    question: "Which protocol is used to transfer web pages?",
    options: ["HTTP", "FTP", "SMTP", "USB"],
    answer: "HTTP"
  },
  {
    question: "What does DBMS stand for?",
    options: ["Database Management System", "Data Backup Management Software", "Digital Base Memory System", "Database Machine Service"],
    answer: "Database Management System"
  },
  {
    question: "Which operator checks equality in JavaScript?",
    options: ["=", "===", "+", "!="],
    answer: "===" 
  },
  {
    question: "Which SQL clause filters records?",
    options: ["ORDER BY", "WHERE", "GROUP BY", "JOIN"],
    answer: "WHERE"
  },
  {
    question: "Which loop runs while a condition is true?",
    options: ["if", "while", "switch", "break"],
    answer: "while"
  },
  {
    question: "What is the main purpose of an array?",
    options: ["Store multiple values", "Create a website", "Connect to Wi-Fi", "Style text"],
    answer: "Store multiple values"
  },
  {
    question: "Which Git command downloads a repository?",
    options: ["git push", "git clone", "git commit", "git status"],
    answer: "git clone"
  },
  {
    question: "Which language is mainly used for Android development?",
    options: ["Kotlin", "HTML", "CSS", "SQL"],
    answer: "Kotlin"
  },
  {
    question: "What does API stand for?",
    options: ["Application Programming Interface", "Advanced Program Internet", "Applied Python Instruction", "Application Process Input"],
    answer: "Application Programming Interface"
  },
  {
    question: "Which of these is a NoSQL database?",
    options: ["MySQL", "MongoDB", "SQLite", "Oracle"],
    answer: "MongoDB"
  },
  {
    question: "Which keyword creates a class in Python?",
    options: ["object", "class", "struct", "new"],
    answer: "class"
  },
  {
    question: "What does CSS stand for?",
    options: ["Computer Style System", "Cascading Style Sheets", "Creative Sheet Syntax", "Colorful Style Software"],
    answer: "Cascading Style Sheets"
  },
  {
    question: "Which HTTP method is commonly used to send new data?",
    options: ["GET", "POST", "READ", "FETCH"],
    answer: "POST"
  },
  {
    question: "Which testing checks individual units of code?",
    options: ["System testing", "Unit testing", "Acceptance testing", "Load testing"],
    answer: "Unit testing"
  }
],
Hard: [
  {
    question: "What is the time complexity of binary search?",
    options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
    answer: "O(log n)"
  },
  {
    question: "Which data structure is used in BFS?",
    options: ["Stack", "Queue", "Tree", "Array"],
    answer: "Queue"
  },
  {
    question: "What does OOP stand for?",
    options: ["Object Oriented Programming", "Open Operating Process", "Object Order Protocol", "Online Output Programming"],
    answer: "Object Oriented Programming"
  },
  {
    question: "Which SQL command removes a table completely?",
    options: ["DELETE", "REMOVE", "DROP", "CLEAR"],
    answer: "DROP"
  },
  {
    question: "Which algorithm uses divide and conquer?",
    options: ["Bubble Sort", "Merge Sort", "Linear Search", "Selection Sort"],
    answer: "Merge Sort"
  },
  {
    question: "Which Python structure stores key-value pairs?",
    options: ["List", "Tuple", "Dictionary", "Set"],
    answer: "Dictionary"
  },
  {
    question: "What is the worst-case time complexity of Quick Sort?",
    options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
    answer: "O(n²)"
  },
  {
    question: "Which concept allows a class to inherit another class?",
    options: ["Encapsulation", "Inheritance", "Polymorphism", "Abstraction"],
    answer: "Inheritance"
  },
  {
    question: "Which memory is volatile?",
    options: ["ROM", "Hard Disk", "RAM", "SSD"],
    answer: "RAM"
  },
  {
    question: "Which normal form removes partial dependency?",
    options: ["1NF", "2NF", "3NF", "BCNF"],
    answer: "2NF"
  },
  {
    question: "Which traversal visits the root node first?",
    options: ["Inorder", "Postorder", "Preorder", "Level order"],
    answer: "Preorder"
  },
  {
    question: "What is the purpose of a database index?",
    options: ["Encrypt data", "Speed up data retrieval", "Delete records", "Create backups"],
    answer: "Speed up data retrieval"
  },
  {
    question: "Which protocol provides secure web communication?",
    options: ["HTTP", "HTTPS", "FTP", "SMTP"],
    answer: "HTTPS"
  },
  {
    question: "Which Java keyword prevents method overriding?",
    options: ["static", "final", "public", "void"],
    answer: "final"
  },
  {
    question: "What is recursion?",
    options: ["A function calling itself", "A database query", "A CSS property", "A loop condition"],
    answer: "A function calling itself"
  },
  {
    question: "Which data structure is used for function call management?",
    options: ["Queue", "Stack", "Graph", "Heap"],
    answer: "Stack"
  },
  {
    question: "Which algorithm finds the shortest path in a weighted graph with non-negative edges?",
    options: ["DFS", "BFS", "Dijkstra's Algorithm", "Bubble Sort"],
    answer: "Dijkstra's Algorithm"
  },
  {
    question: "What does ACID stand for in database transactions?",
    options: ["Atomicity, Consistency, Isolation, Durability", "Access, Control, Input, Data", "Array, Class, Inheritance, Design", "Automatic Code Integration Data"],
    answer: "Atomicity, Consistency, Isolation, Durability"
  },
  {
    question: "Which technique helps prevent SQL injection?",
    options: ["Plain text queries", "Parameterized queries", "Removing indexes", "Using larger tables"],
    answer: "Parameterized queries"
  },
  {
    question: "Which principle hides internal implementation details?",
    options: ["Inheritance", "Encapsulation", "Compilation", "Iteration"],
    answer: "Encapsulation"
  }
]
};
function chooseQuizAnswer(option) {
  if (quizSelected !== "") return;

  setQuizSelected(option);

  if (option === quizQuestions[quizDifficulty][quizIndex].answer) {
    setQuizScore(prev => prev + 1);
  }
}

function nextQuizQuestion() {
  setQuizIndex(prev => prev + 1);
  setQuizSelected("");
}

function resetQuiz() {
  setQuizIndex(0);
  setQuizScore(0);
  setQuizSelected("");
  setQuizDifficulty("");
}

const wordList = [
  "PYTHON",
  "COMPUTER",
  "JAVASCRIPT",
  "DATABASE",
  "ALGORITHM",
  "HTML",
  "PROGRAMMING",
  "FUNCTION",
  "VARIABLE",
  "INTERNET",
  "KEYBOARD",
  "SOFTWARE",
  "HARDWARE",
  "DEVELOPER",
  "COGNIFY"
];

const [secretWord, setSecretWord] = useState(
  wordList[Math.floor(Math.random() * wordList.length)]
);

function guessLetter(letter) {
  if (!guessedLetters.includes(letter)) {
    setGuessedLetters(prev => [...prev, letter]);
  }
}

function resetWordGame() {
  setGuessedLetters([]);
  setSecretWord(
    wordList[Math.floor(Math.random() * wordList.length)]
  );
}

const puzzleWords = [
  "PYTHON", "JAVA", "HTML", "CSS", "JAVASCRIPT",
  "REACT", "MYSQL", "DATABASE", "COMPUTER", "KEYBOARD",
  "MOUSE", "MONITOR", "INTERNET", "SOFTWARE", "HARDWARE",
  "PROGRAM", "CODING", "DEBUGGING", "FUNCTION", "VARIABLE",
  "ARRAY", "STRING", "OBJECT", "BROWSER", "WEBSITE",
  "FRONTEND", "BACKEND", "FULLSTACK", "SERVER", "CLIENT",
  "NETWORK", "SECURITY", "PASSWORD", "ALGORITHM", "LOGIC",
  "ANDROID", "WINDOWS", "LINUX", "GITHUB", "VSCODE",
  "BOOTSTRAP", "TAILWIND", "NODEJS", "EXPRESS", "DJANGO",
  "FLASK", "ANGULAR", "VUEJS", "TYPESCRIPT", "PHP",
  "RUBY", "SWIFT", "KOTLIN", "CPLUSPLUS", "DATABASES",
  "TABLE", "QUERY", "SCHEMA", "BACKUP", "CLOUD",
  "ARTIFICIAL", "INTELLIGENCE", "MACHINE", "LEARNING",
  "CHATBOT", "ROBOT", "PROMPT", "MODEL", "TRAINING",
  "NEURAL", "VISION", "LANGUAGE", "DOCUMENT", "UPLOAD",
  "DOWNLOAD", "SEARCH", "FILTER", "LOGIN", "REGISTER",
  "PROFILE", "DASHBOARD", "PROJECT", "STUDENT", "TEACHER",
  "COLLEGE", "EDUCATION", "SCIENCE", "TECHNOLOGY", "DIGITAL",
  "MOBILE", "APPLICATION", "DEVELOPER", "EDITOR", "COMPILER",
  "VARIABLES", "CONDITION", "LOOP", "OBJECTS", "METHOD",
  "FRAMEWORK", "LIBRARY", "REPOSITORY", "API", "CIPHER"
];

const [puzzleIndex, setPuzzleIndex] = useState(0);
const [puzzleScore, setPuzzleScore] = useState(0);
const [puzzleSolved, setPuzzleSolved] = useState(false);

function checkPuzzle() {
  const answer = puzzleWords[puzzleIndex];

  if (puzzleAnswer.trim().toUpperCase() === answer) {
    setPuzzleResult("Correct! Excellent work! 🎉");
    setPuzzleScore(prev => prev + 1);
    setPuzzleSolved(true);
  } else {
    setPuzzleResult("Not correct. Try again!");
  }
}

function nextPuzzle() {
  if (puzzleIndex < puzzleWords.length - 1) {
    setPuzzleIndex(prev => prev + 1);
    setPuzzleAnswer("");
    setPuzzleResult("");
    setPuzzleSolved(false);
  } else {
    setPuzzleResult("Congratulations! All 100 puzzles completed!");
  }
}

function resetPuzzle() {
  setPuzzleIndex(0);
  setPuzzleScore(0);
  setPuzzleAnswer("");
  setPuzzleResult("");
  setPuzzleSolved(false);
}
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
    setMessage("You have logged out.");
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
      setMessage(result.message || "Document uploaded.");
      setFile(null);
      await loadDocuments();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function openDocuments() {
    setPage("documents");
    setMessage("");
    await loadDocuments();
  }

  async function openAsk() {
    setPage("ask");
    setMessage("");
    await loadDocuments();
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
      let result;

      if (askImage) {
        result = await askImageQuestion(question.trim(), askImage);
      } else {
        result = await askQuestion(
          userId,
          selectedDocument,
          question.trim()
        );
      }

      setAnswer(result.answer);
      setSources(result.sources || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }
async function handleImageSuggestions() {
  if (!chatImage) {
    setMessage("Please upload an image first.");
    return;
  }

  setChatInput(
    "Analyse this image and give me detailed suggestions to improve its design, colours, background and overall appearance."
  );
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
    setMessage("");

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

  if (page === "login" || page === "register") {
    return (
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

          <div style={{ position: "relative", width: "100%" }}>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password (minimum 6 characters)"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={6}
              style={{ width: "100%", paddingRight: "50px" }}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: "absolute",
                right: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                border: "none",
                background: "transparent",
                cursor: "pointer"
              }}
            >
              {showPassword ? "🙈" : "👁️"}
            </button>
          </div>

          <button className="primary full" disabled={loading}>
            {loading
              ? "Please wait..."
              : page === "login"
              ? "Login"
              : "Create account"}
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
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="side-brand">
          <span className="brand-mark small">C</span>
          <span>Cognify AI</span>
        </div>

        <p className="side-label">WORKSPACE</p>

        <button
          className={page === "dashboard" ? "nav active" : "nav"}
          onClick={() => setPage("dashboard")}
        >
          ⌂ <span>Dashboard</span>
        </button>

        <button
          className={page === "documents" ? "nav active" : "nav"}
          onClick={openDocuments}
        >
          ▤ <span>My Documents</span>
        </button>

        <button
          className={page === "ask" ? "nav active" : "nav"}
          onClick={openAsk}
        >
          ✦ <span>Ask from Documents</span>
        </button>

        <button
          className={page === "chat" ? "nav active" : "nav"}
          onClick={() => {
            setPage("chat");
            setMessage("");
          }}
        >
          ☏ <span>Normal Chat</span>
        </button>
<button
  className={page === "games" ? "nav active" : "nav"}
  onClick={() => {
    setPage("games");
    setSelectedGame("");
    setMessage("");
  }}
>
  🎮 <span>Games</span>
</button>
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
              Understand your documents and chat naturally in one place.
            </p>

            <div className="feature-grid">
              <article className="feature-card">
                <div className="feature-icon">▤</div>
                <h2>My Documents</h2>
                <p>Upload and manage PDF, Word and text documents.</p>
                <button className="primary" onClick={openDocuments}>
                  Open documents
                </button>
              </article>

              <article className="feature-card">
                <div className="feature-icon">✦</div>
                <h2>Ask from Documents</h2>
                <p>Ask questions about documents and images.</p>
                <button className="primary" onClick={openAsk}>
                  Ask a question
                </button>
              </article>

              <article className="feature-card">
                <div className="feature-icon">☏</div>
                <h2>Normal Chat</h2>
                <p>Chat naturally and upload images for explanation.</p>
                <button
                  className="primary"
                  onClick={() => setPage("chat")}
                >
                  Start chatting
                </button>
              </article>
            </div>
          </section>
        )}

        {page === "documents" && (
          <section>
            <p className="eyebrow">DOCUMENT LIBRARY</p>
            <h1>My Documents</h1>
            <p className="page-subtitle">
              Upload PDF, DOCX or TXT files.
            </p>

            <article className="panel upload-panel">
              <h2>Upload a document</h2>

              <input
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={e =>
                  setFile(e.target.files?.[0] || null)
                }
              />

              {file && (
                <p className="muted">
                  Selected: {file.name}
                </p>
              )}

              <button
                className="primary"
                onClick={handleUpload}
                disabled={loading}
              >
                {loading ? "Uploading..." : "Upload document"}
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
                    <span className="file-icon">PDF</span>
                    <div>
                      <strong>{doc.filename}</strong>
                      <small>Document ID: {doc.id}</small>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {page === "ask" && (
          <section>
            <p className="eyebrow">DOCUMENT ASSISTANT</p>
            <h1>Ask Cognify AI</h1>
            <p className="page-subtitle">
              Ask questions about your documents or upload an image.
            </p>

            <article className="panel">
              <label>Select document</label>

              <select
                value={selectedDocument}
                onChange={e => setSelectedDocument(e.target.value)}
              >
                <option value="">Choose a document</option>
                {documents.map(doc => (
                  <option key={doc.id} value={doc.id}>
                    {doc.filename}
                  </option>
                ))}
              </select>

              <label>Or upload an image</label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={e => {
                  setAskImage(e.target.files?.[0] || null);
                  setAnswer("");
                  setMessage("");
                }}
              />

              {askImage && (
                <p className="muted">
                  Selected image: {askImage.name}
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => setAskImage(null)}
                  >
                    Remove
                  </button>
                </p>
              )}

              <label>Your question</label>

              <textarea
                rows="4"
                placeholder="Example: Intha image/document la enna irukku?"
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
                  <p className="answer-text">{answer}</p>

                  {sources.length > 0 && (
                    <>
                      <h3>Source excerpts</h3>
                      {sources.map((source, i) => (
                        <blockquote key={i}>{source}</blockquote>
                      ))}
                    </>
                  )}
                </div>
              )}
            </article>
          </section>
        )}
{page === "games" && (
  <section>
    <p className="eyebrow">FUN ZONE</p>
    <h1>Cognify AI Games 🎮</h1>
    <p className="page-subtitle">
      Play, learn and improve your thinking skills.
    </p>

    <div className="feature-grid">
      {[
        { id: "quiz", title: "AI Quiz", description: "Test your knowledge with questions." },
        { id: "word", title: "Word Guess", description: "Guess the hidden word." },
        { id: "tic", title: "Tic Tac Toe", description: "Play the classic X and O game." },
        { id: "puzzle", title: "Word Puzzle", description: "Solve fun word challenges." }
      ].map(game => (
        <article className="feature-card" key={game.id}>
          <div className="feature-icon">🎮</div>
          <h2>{game.title}</h2>
          <p>{game.description}</p>
          <button
            className="primary"
            onClick={() => setSelectedGame(game.id)}
          >
            Play Game
          </button>
        </article>
      ))}
    </div>

  {selectedGame === "tic" && (
  <article className="panel">
    <h2>Tic Tac Toe</h2>

    <p>
      {ticWinner
        ? ticWinner === "Draw"
          ? "It's a draw!"
          : `${ticWinner} wins!`
        : `Turn: ${ticTurn}`}
    </p>

    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 80px)",
        gap: "8px",
        justifyContent: "center",
        margin: "20px 0"
      }}
    >
      {ticBoard.map((cell, index) => (
        <button
          key={index}
          type="button"
          onClick={() => playTicCell(index)}
          disabled={Boolean(cell) || Boolean(ticWinner)}
          style={{
            width: "80px",
            height: "80px",
            fontSize: "30px",
            fontWeight: "bold"
          }}
        >
          {cell}
        </button>
      ))}
    </div>

    <button className="primary" onClick={resetTicGame}>
      Restart Game
    </button>

    <button
      className="primary"
      onClick={() => setSelectedGame("")}
    >
      Back to Games
    </button>
  </article>
)}
{selectedGame === "quiz" && (
  <article className="panel">
    <h2>AI Quiz 🧠</h2>
    <p>Test your knowledge!</p>
{!quizDifficulty && (
  <div>
    <h3>Select Difficulty</h3>

    {["Easy", "Medium", "Hard"].map(level => (
      <button
        key={level}
        className="primary"
        onClick={() => {
          setQuizDifficulty(level);
          setQuizIndex(0);
          setQuizScore(0);
          setQuizSelected("");
        }}
      >
        {level}
      </button>
    ))}
  </div>
)}
{quizDifficulty && quizIndex < quizQuestions[quizDifficulty].length ? (      <>
    <h3>
  Question {quizIndex + 1} of {quizQuestions[quizDifficulty].length}
</h3>    
<h3>{quizQuestions[quizDifficulty][quizIndex].question}</h3>
      {quizQuestions[quizDifficulty][quizIndex].options.map(option => (
          <button
            key={option}
            className="primary"
            style={{ display: "block", margin: "10px 0" }}
            disabled={quizSelected !== ""}
            onClick={() => chooseQuizAnswer(option)}
          >
            {option}
          </button>
        ))}

        {quizSelected && (
          <>
            <p>
              {quizSelected === quizQuestions[quizDifficulty][quizIndex].answer
                ? "Correct answer! 🎉"
                : "Wrong answer. Try again next question!"}
            </p>
            <button className="primary" onClick={nextQuizQuestion}>
              Next Question
            </button>
          </>
        )}
      </>
    ) : (
      <>
        <h2>Quiz Completed!</h2>
      <h3>Score: {quizScore}/{quizQuestions[quizDifficulty]?.length || 0}</h3>
        <button className="primary" onClick={resetQuiz}>
          Play Again
        </button>
      </>
    )}

    <button className="primary" onClick={() => setSelectedGame("")}>
      Back to Games
    </button>
  </article>
)}
{selectedGame === "word" && (
  <article className="panel">
    <h2>Word Guess 🎯</h2>
    <p>Hidden word enna nu guess pannu!</p>

    <h3>
      {secretWord.split("").map(letter =>
        guessedLetters.includes(letter) ? letter : "_"
      ).join(" ")}
    </h3>

    <p>Choose a letter:</p>

    <div style={{
      display: "flex",
      flexWrap: "wrap",
      gap: "8px"
    }}>
      {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(letter => (
        <button
          key={letter}
          className="primary"
          disabled={guessedLetters.includes(letter)}
          onClick={() => guessLetter(letter)}
        >
          {letter}
        </button>
      ))}
    </div>

    {secretWord.split("").every(letter =>
      guessedLetters.includes(letter)
    ) && (
      <h3>Congratulations! You won! 🎉</h3>
    )}

    <button className="primary" onClick={resetWordGame}>
      Restart Game
    </button>

    <button
      className="primary"
      onClick={() => setSelectedGame("")}
    >
      Back to Games
    </button>
  </article>
)}
  </section>
)}
{selectedGame === "puzzle" && (
  <article className="panel">
    <h2>Word Puzzle 🧩</h2>

    <p>Guess the programming language!</p>

<h3>
  {puzzleWords[puzzleIndex].split("").map((letter, index) =>
    letter === " " ? " " : "_ "
  )}
</h3>

    <input
      type="text"
      placeholder="Enter your answer"
      value={puzzleAnswer}
      onChange={(e) => setPuzzleAnswer(e.target.value)}
    />

    <button
      className="primary"
      onClick={checkPuzzle}
    >
      Check Answer
    </button>

    {puzzleResult && (
      <h3>{puzzleResult}</h3>
    )}
    <p>
  Puzzle: {puzzleIndex + 1} / 100
</p>

<p>
  Score: {puzzleScore}
</p>

<button
  className="primary"
  onClick={nextPuzzle}
  disabled={!puzzleSolved}
>
  Next Puzzle
</button>

    <button
      className="primary"
      onClick={resetPuzzle}
    >
      Restart
    </button>

    <button
      className="primary"
      onClick={() => setSelectedGame("")}
    >
      Back to Games
    </button>
  </article>
)}
        {page === "chat" && (
          <section>
            <p className="eyebrow">CONVERSATION</p>
            <h1>Normal Chat</h1>
            <p className="page-subtitle">
              Multilingual chat with image understanding.
            </p>

            <article className="panel chat-panel">
              <div className="chat-history">
                {chatMessages.length === 0 && (
                  <div className="empty-chat">
                    <div className="feature-icon">✦</div>
                    <h2>Start a conversation</h2>
                    <p>
                      Type naturally or upload an image to ask a question.
                    </p>
                  </div>
                )}

                {chatMessages.map((item, i) => (
                  <div
                    className={
                      item.role === "user"
                        ? "chat-bubble user"
                        : "chat-bubble assistant"
                    }
                    key={i}
                  >
                    <small>
                      {item.role === "user" ? "You" : "Cognify AI"}
                    </small>

                    <p>{item.content}</p>

                    {item.imageName && (
                      <small>Attached image: {item.imageName}</small>
                    )}
                  </div>
                ))}
              </div>

              <div className="chat-compose">
                <textarea
                  rows="2"
                  placeholder="Type your message here..."
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleChat();
                    }
                  }}
                />

                <label>
                  <span>📎 Upload Image</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    onChange={e => {
                      setChatImage(e.target.files?.[0] || null);
                    }}
                  />
                </label>

                {chatImage && (
                  <p className="muted">
                    Selected: {chatImage.name}
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => setChatImage(null)}
                    >
                      Remove
                    </button>
                  </p>
                )}
<button
  type="button"
  className="primary"
  onClick={handleImageSuggestions}
  disabled={loading || !chatImage}
>
  Get Image Suggestions
</button>
                <button
                  className="primary"
                  onClick={handleChat}
                  disabled={loading}
                >
                  {loading ? "Sending..." : "Send"}
                </button>
              </div>

              {message && <p className="notice">{message}</p>}
            </article>
          </section>
        )}
      </main>
    </div>
  );
}
