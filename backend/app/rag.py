import re

def clean_text(text: str) -> str:
    return re.sub(r"\\s+", " ", text).strip()

def split_into_chunks(text: str, chunk_size: int = 500):
    words = clean_text(text).split()
    return [" ".join(words[i:i + chunk_size]) for i in range(0, len(words), chunk_size)]

def retrieve_relevant_chunks(question: str, chunks: list, top_k: int = 4):
    # Basic lexical retrieval fallback. LLM mode receives the full document context.
    words = set(re.findall(r"[\\w\\u0B80-\\u0BFF]+", question.lower()))
    scored = []
    for chunk in chunks:
        chunk_words = set(re.findall(r"[\\w\\u0B80-\\u0BFF]+", chunk.lower()))
        score = len(words.intersection(chunk_words))
        if score:
            scored.append((score, chunk))
    scored.sort(key=lambda item: item[0], reverse=True)
    return [chunk for score, chunk in scored[:top_k]]
