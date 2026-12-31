const API_URL = "https://cognifyai-backend-vfy1.onrender.com";

async function readResponse(response, fallback) {
  let data = {};
  try {
    data = await response.json();
  } catch {}

  if (!response.ok) {
    throw new Error(data.detail || fallback);
  }
  return data;
}

export async function loginUser(email, password) {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  const data = await readResponse(response, "Login failed");
  sessionStorage.setItem("user_id", String(data.user_id));
  sessionStorage.setItem("access_token", data.access_token || "");
  return data;
}

export async function registerUser(name, email, password) {
  const response = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password })
  });
  return readResponse(response, "Registration failed");
}

export async function uploadDocument(userId, file) {
  const form = new FormData();
  form.append("file", file);
  const response = await fetch(`${API_URL}/upload/${userId}`, {
    method: "POST",
    body: form
  });
  return readResponse(response, "Upload failed");
}

export async function getDocuments(userId) {
  const response = await fetch(`${API_URL}/documents/${userId}`);
  return readResponse(response, "Unable to load documents");
}

export async function askQuestion(userId, documentId, question) {
  const response = await fetch(`${API_URL}/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: Number(userId),
      document_id: Number(documentId),
      question
    })
  });
  return readResponse(response, "Unable to get answer");
}

export async function sendChatMessage(message) {
  const response = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message })
  });
  return readResponse(response, "Unable to send message");
}

// Image upload for Normal Chat
export async function sendImageChat(message, file) {
  const form = new FormData();
  form.append("message", message);
  form.append("file", file);

  const response = await fetch(`${API_URL}/image-chat`, {
    method: "POST",
    body: form
  });

  return readResponse(response, "Unable to analyse image");
}

// Image upload for Document Assistant
export async function askImageQuestion(question, file) {
  const form = new FormData();
  form.append("question", question);
  form.append("file", file);

  const response = await fetch(`${API_URL}/image-ask`, {
    method: "POST",
    body: form
  });

  return readResponse(response, "Unable to analyse document image");
}
export async function generateSummary(userId, documentId) {
  const response = await fetch(`${API_URL}/summary`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: Number(userId),
      document_id: Number(documentId)
    })
  });
  return readResponse(response, "Unable to generate summary");
}

export async function generateQuiz(userId, documentId) {
  const response = await fetch(`${API_URL}/generate-quiz`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: Number(userId),
      document_id: Number(documentId)
    })
  });
  return readResponse(response, "Unable to generate quiz");
}
