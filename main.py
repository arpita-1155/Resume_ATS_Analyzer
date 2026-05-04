"""
ATS Resume Analyzer — FastAPI Backend
AI Engine: TF-IDF Vectorization + Cosine Similarity
"""

from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import PyPDF2
import io
import re
import nltk

# ── Download NLTK data on first run ──────────────────────────────────────────
try:
    nltk.data.find("corpora/stopwords")
except LookupError:
    nltk.download("stopwords", quiet=True)

from nltk.corpus import stopwords

# ── App Initialization ────────────────────────────────────────────────────────
app = FastAPI(
    title="ATS Resume Analyzer API",
    description="Content-Based Resume-JD Similarity Engine using TF-IDF & Cosine Similarity",
    version="1.0.0",
)

# ── CORS Middleware ───────────────────────────────────────────────────────────
# In production, replace "*" with your actual frontend domain
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Helper: Extract text from PDF bytes ──────────────────────────────────────
def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    """
    Reads a PDF from raw bytes using PyPDF2 and concatenates all page text.
    Returns empty string if extraction fails for any page.
    """
    try:
        reader = PyPDF2.PdfReader(io.BytesIO(pdf_bytes))
        text = ""
        for page in reader.pages:
            extracted = page.extract_text()
            if extracted:
                text += extracted + " "
        return text.strip()
    except Exception as e:
        raise HTTPException(
            status_code=422,
            detail=f"PDF parsing failed: {str(e)}. Ensure the PDF is not password-protected."
        )

# ── Helper: Text Preprocessing ───────────────────────────────────────────────
def preprocess_text(text: str) -> str:
    """
    NLP preprocessing pipeline:
    1. Lowercase normalization
    2. Remove all non-alphabetic characters (numbers, punctuation, symbols)
    3. Tokenize (split on whitespace)
    4. Remove English stop words (the, is, at, which, etc.)
    5. Remove very short tokens (length <= 2) to eliminate noise
    Returns a single cleaned string for TF-IDF vectorization.
    """
    # Step 1: Lowercase
    text = text.lower()
    # Step 2: Remove non-alphabetic characters
    text = re.sub(r"[^a-z\s]", " ", text)
    # Step 3 & 4: Tokenize and filter stop words
    stop_words = set(stopwords.words("english"))
    tokens = [
        word for word in text.split()
        if word not in stop_words and len(word) > 2
    ]
    return " ".join(tokens)

# ── Helper: Score-ranked keyword extraction ───────────────────────────────────
def extract_ranked_keywords(
    vectorizer: TfidfVectorizer,
    tfidf_matrix,
    target_words: set,
    top_n: int = 30,
) -> list[str]:
    """
    Given a set of target words, ranks them by their TF-IDF weight in the
    Job Description vector. Higher weight = more important to the JD.
    This ensures we surface the most critical keywords, not just any keyword.
    """
    feature_names = list(vectorizer.get_feature_names_out())
    # JD is the second document (index 1)
    jd_vector = tfidf_matrix[1].toarray()[0]

    ranked = []
    for word in target_words:
        if word in feature_names:
            idx = feature_names.index(word)
            ranked.append((word, float(jd_vector[idx])))

    # Sort descending by TF-IDF score in JD
    ranked.sort(key=lambda x: x[1], reverse=True)
    return [word for word, _ in ranked[:top_n]]

# ── Main Endpoint: /analyze ───────────────────────────────────────────────────
@app.post("/analyze")
async def analyze_resume(
    file: UploadFile = File(..., description="Candidate resume in PDF format"),
    job_description: str = Form(..., description="Full text of the target job description"),
):
    """
    Core AI Pipeline:
    1. Validate and extract text from uploaded PDF
    2. Preprocess both resume and JD texts
    3. Fit TF-IDF vectorizer on combined corpus
    4. Compute Cosine Similarity → ATS Match Score
    5. Extract and rank Matched and Missing keywords by TF-IDF importance
    """

    # ── Validation ────────────────────────────────────────────────────────────
    if file.content_type not in ["application/pdf", "application/octet-stream"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid file type. Please upload a PDF file."
        )
    if not job_description or len(job_description.strip()) < 50:
        raise HTTPException(
            status_code=400,
            detail="Job description is too short. Please provide the full job description."
        )

    # ── Step 1: Extract PDF Text ──────────────────────────────────────────────
    pdf_bytes = await file.read()
    resume_raw = extract_text_from_pdf(pdf_bytes)

    if not resume_raw or len(resume_raw.strip()) < 20:
        raise HTTPException(
            status_code=422,
            detail="Could not extract readable text from the PDF. It may be image-based (scanned). Try a text-based PDF."
        )

    # ── Step 2: Preprocess Both Texts ────────────────────────────────────────
    resume_clean = preprocess_text(resume_raw)
    jd_clean = preprocess_text(job_description)

    # ── Step 3: TF-IDF Vectorization ─────────────────────────────────────────
    # We fit on BOTH documents so they share the same feature vocabulary.
    # max_features=5000 caps the vocabulary to avoid memory issues on large docs.
    vectorizer = TfidfVectorizer(max_features=5000, ngram_range=(1, 1))
    tfidf_matrix = vectorizer.fit_transform([resume_clean, jd_clean])
    # tfidf_matrix shape: (2, num_features) — one row per document

    # ── Step 4: Cosine Similarity → ATS Score ────────────────────────────────
    # Slice row 0 (resume) and row 1 (JD), compare their vectors
    similarity_score = cosine_similarity(
        tfidf_matrix[0:1],   # Resume vector
        tfidf_matrix[1:2]    # JD vector
    )[0][0]
    ats_score = round(float(similarity_score) * 100, 1)

    # ── Step 5: Keyword Extraction ────────────────────────────────────────────
    resume_tokens = set(resume_clean.split())
    jd_tokens = set(jd_clean.split())

    matched_words = resume_tokens & jd_tokens    # Intersection
    missing_words = jd_tokens - resume_tokens    # In JD but NOT in resume

    # Rank both lists by their TF-IDF importance score in the JD
    matched_keywords = extract_ranked_keywords(vectorizer, tfidf_matrix, matched_words, top_n=30)
    missing_keywords = extract_ranked_keywords(vectorizer, tfidf_matrix, missing_words, top_n=25)

    # ── Response ──────────────────────────────────────────────────────────────
    return {
        "ats_score": ats_score,
        "matched_keywords": matched_keywords,
        "missing_keywords": missing_keywords,
        "resume_word_count": len(resume_raw.split()),
        "jd_word_count": len(job_description.split()),
    }

# ── Health Check ──────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {
        "status": "online",
        "service": "ATS Resume Analyzer API",
        "version": "1.0.0",
        "docs": "/docs",
    }