from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from transformers import pipeline

# Load the pipeline (text classification)
emotion_classifier = pipeline(
    "text-classification",
    model="j-hartmann/emotion-english-distilroberta-base",
    return_all_scores=True
)

app = FastAPI(title="VerseMood-Lite")

# ✅ Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # or ["http://localhost:5173"] for stricter security
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request body
class Quote(BaseModel):
    text: str

@app.post("/predict")
def predict_emotion(quote: Quote):
    results = emotion_classifier(quote.text)[0]
    results.sort(key=lambda x: x['score'], reverse=True)
    top_emotion = results[0]
    return {
        "emotion": top_emotion['label'],
        "confidence": round(top_emotion['score'], 3),
        "all_emotions": [{r['label']: round(r['score'], 3)} for r in results]
    }

@app.get("/health")
def health():
    return {"status": "OK"}
