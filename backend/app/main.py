import base64
from io import BytesIO
from pathlib import Path
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session
from pypdf import PdfReader
from docx import Document as DocxDocument

from .database import Base, engine, get_db
from .models import User, Document
from .security import hash_password, verify_password, create_access_token
from .rag import split_into_chunks, retrieve_relevant_chunks
from .ai_service import ask_model

Base.metadata.create_all(bind=engine)
app = FastAPI(title="Cognify AI", version="2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[     "http://localhost:5173",     "http://127.0.0.1:5173",     "https://cognifyai-0g1w.onrender.com" ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class RegisterRequest(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=6)

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class QuestionRequest(BaseModel):
    question: str = Field(min_length=1, max_length=5000)
    document_id: int
    user_id: int

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=5000)

@app.get("/")
def home():
    return {"message": "Cognify AI backend is running"}

@app.post("/register")
def register(data: RegisterRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(name=data.name, email=data.email, password=hash_password(data.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"message": "Registration successful", "user_id": user.id}

@app.post("/login")
def login(data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()
    if not user or not verify_password(data.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token({"sub": str(user.id)})
    return {"message": "Login successful", "access_token": token, "token_type": "bearer", "user_id": user.id}

def extract_text(file: UploadFile):
    raw = file.file.read()
    filename = (file.filename or "").lower()
    try:
        if filename.endswith(".pdf"):
            reader = PdfReader(BytesIO(raw))
            return "\\n".join(page.extract_text() or "" for page in reader.pages)
        if filename.endswith(".docx"):
            doc = DocxDocument(BytesIO(raw))
            return "\\n".join(p.text for p in doc.paragraphs)
        if filename.endswith(".txt"):
            return raw.decode("utf-8-sig", errors="replace")
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Could not read document: {exc}")
    raise HTTPException(status_code=400, detail="Only PDF, DOCX and TXT files are supported")

@app.post("/upload/{user_id}")
def upload_document(user_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    content = extract_text(file)
    if not content.strip():
        raise HTTPException(status_code=400, detail="No readable text found in this document")
    doc = Document(filename=file.filename, content=content, user_id=user_id)
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return {"message": "Document uploaded successfully", "document_id": doc.id, "filename": doc.filename}

@app.get("/documents/{user_id}")
def get_documents(user_id: int, db: Session = Depends(get_db)):
    return [
        {"id": doc.id, "filename": doc.filename, "uploaded_at": doc.uploaded_at}
        for doc in db.query(Document).filter(Document.user_id == user_id).order_by(Document.id.desc()).all()
    ]

@app.post("/ask")
def ask_question(data: QuestionRequest, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(
        Document.id == data.document_id, Document.user_id == data.user_id
    ).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found for this user")
    chunks = split_into_chunks(doc.content)
    relevant = retrieve_relevant_chunks(data.question, chunks, top_k=5)
    context_chunks = relevant if relevant else chunks[:5]
    context = "\\n\\n".join(context_chunks)[:18000]
    prompt = (
        f"User question: {data.question}\\n\\n"
        f"Document filename: {doc.filename}\\n"
        f"Document context:\\n{context}\\n\\n"
        "Answer the question using this document context. Follow the language and style of the user's question. "
        "If the document does not contain the answer, say so. Keep the answer focused."
    )
    try:
        ai_answer = ask_model([{"role": "user", "content": prompt}])
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))
    if ai_answer:
        return {"question": data.question, "answer": ai_answer, "sources": context_chunks, "mode": "ai"}
    if relevant:
        return {
            "question": data.question,
            "answer": "AI model connect pannala. I found these matching parts in your document:\\n\\n" + "\\n\\n".join(relevant),
            "sources": relevant,
            "mode": "basic"
        }
    return {
        "question": data.question,
        "answer": "AI model connect pannala; keyword search-la matching text kidaikkala. AI answers-ku OpenRouter API key configure pannunga.",
        "sources": [],
        "mode": "basic"
    }

@app.post("/chat")
def chat(data: ChatRequest):
    try:
        answer = ask_model([{"role": "user", "content": data.message}])
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))
    if not answer:
        return {
            "answer": "Normal chat and Tamil/Tanglish understanding-ku AI provider key configure pannanum. Backend .env file-la OPENROUTER_API_KEY set pannunga.",
            "mode": "setup_required"
        }
    return {"answer": answer, "mode": "ai"}
def prepare_image(file: UploadFile):
    allowed_types = ["image/jpeg", "image/png", "image/webp"]

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are supported"
        )

    raw = file.file.read()

    if len(raw) > 8 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Image size must be below 8 MB"
        )

    encoded = base64.b64encode(raw).decode("utf-8")

    return f"data:{file.content_type};base64,{encoded}"


@app.post("/image-chat")
def image_chat(
    message: str = Form(...),
    file: UploadFile = File(...)
):
    image_url = prepare_image(file)

    messages = [{
        "role": "user",
        "content": [
            {"type": "text", "text": message},
            {
                "type": "image_url",
                "image_url": {"url": image_url}
            }
        ]
    }]

    try:
        answer = ask_model(messages)
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))

    if not answer:
        raise HTTPException(
            status_code=503,
            detail="AI provider API key is not configured"
        )

    return {"answer": answer, "mode": "ai"}


@app.post("/image-ask")
def image_ask(
    question: str = Form(...),
    file: UploadFile = File(...)
):
    image_url = prepare_image(file)

    messages = [{
        "role": "user",
        "content": [
            {
                "type": "text",
                "text": (
                    "You are Cognify AI Document Assistant. "
                    "Understand the uploaded image and answer "
                    "the user's question using its contents. "
                    "If information is unclear, mention that.\n\n"
                    f"Question: {question}"
                )
            },
            {
                "type": "image_url",
                "image_url": {"url": image_url}
            }
        ]
    }]

    try:
        answer = ask_model(messages)
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))

    if not answer:
        raise HTTPException(
            status_code=503,
            detail="AI provider API key is not configured"
        )

    return {"answer": answer, "mode": "ai"}
    
class DocumentActionRequest(BaseModel):
    user_id: int
    document_id: int


@app.post("/summary")
def generate_summary(data: DocumentActionRequest, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(
        Document.id == data.document_id,
        Document.user_id == data.user_id
    ).first()

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    prompt = (
        "Summarize this document clearly. Include an overview, "
        "important points and conclusion. Use simple language.\n\n"
        f"Document:\n{doc.content[:18000]}"
    )

    try:
        answer = ask_model([{"role": "user", "content": prompt}])
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))

    if not answer:
        raise HTTPException(status_code=503, detail="AI provider API key is not configured")

    return {"summary": answer}


@app.post("/generate-quiz")
def generate_quiz(data: DocumentActionRequest, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(
        Document.id == data.document_id,
        Document.user_id == data.user_id
    ).first()

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    prompt = (
        "Create 5 multiple-choice quiz questions based only on this document. "
        "For each question provide 4 options and the correct answer. "
        "Use this format: Question, A, B, C, D, Answer. "
        "Keep the language simple.\n\n"
        f"Document:\n{doc.content[:18000]}"
    )

    try:
        answer = ask_model([{"role": "user", "content": prompt}])
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))

    if not answer:
        raise HTTPException(status_code=503, detail="AI provider API key is not configured")

    return {"quiz": answer}

