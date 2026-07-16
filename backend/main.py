import re
import io

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import pdfplumber

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

STOPWORDS = {
    "the", "a", "an", "and", "or", "for", "to", "of", "in", "on", "with",
    "is", "are", "as", "at", "by", "be", "this", "that", "will", "you",
    "your", "we", "our", "have", "has", "must", "should", "any", "etc",
    "including", "using", "work", "years", "year", "experience", "strong",
}


def extract_text_from_pdf(file_bytes: bytes) -> str:
    text = ""
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
    return text


def extract_keywords(text: str, top_n: int = 30) -> set[str]:
    words = re.findall(r"[a-zA-Z][a-zA-Z+#.]{1,}", text.lower())
    words = [w for w in words if w not in STOPWORDS and len(w) > 2]
    return set(words)


@app.post("/api/match")
async def match_resume(
    job_description: str = Form(...),
    resume: UploadFile = File(...),
):
    if not resume.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Please upload a PDF resume")

    file_bytes = await resume.read()
    resume_text = extract_text_from_pdf(file_bytes)

    if not resume_text.strip():
        raise HTTPException(400, "Could not extract text from PDF")

    # TF-IDF cosine similarity score
    vectorizer = TfidfVectorizer(stop_words="english")
    vectors = vectorizer.fit_transform([resume_text, job_description])
    score = float(cosine_similarity(vectors[0], vectors[1])[0][0])

    # Missing keyword detection
    jd_keywords = extract_keywords(job_description)
    resume_keywords = extract_keywords(resume_text)
    missing = sorted(jd_keywords - resume_keywords)

    return {
        "match_score": round(score * 100, 1),
        "missing_keywords": missing[:20],
        "resume_word_count": len(resume_text.split()),
    }


@app.get("/api/health")
def health():
    return {"status": "ok"}
