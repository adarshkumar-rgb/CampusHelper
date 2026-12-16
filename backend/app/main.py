import json
import os
from typing import Any

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, UploadFile, File, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from .database import Base, engine, get_db, StudentState
from sqlalchemy.orm import Session
from io import BytesIO

load_dotenv()

APP_NAME = "CampusHelper API"
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3-flash-preview").strip()
FRONTEND_ORIGINS = os.getenv("FRONTEND_ORIGINS", "http://localhost:5173").split(",")

app = FastAPI(title=APP_NAME, version="0.4.0")

@app.on_event("startup")
def initialize_database():
    # Creates the starter schema. Use Alembic migrations before production deployment.
    Base.metadata.create_all(bind=engine)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in FRONTEND_ORIGINS if origin.strip()],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


class LiveJobSearchRequest(BaseModel):
    query: str = Field(min_length=2, max_length=120)
    location: str = Field(default="India", max_length=120)
    limit: int = Field(default=25, ge=1, le=75)


@app.post("/api/jobs/search")
async def search_jobs(request: LiveJobSearchRequest):
    try:
        from .live_jobs import search_live_jobs
        return await search_live_jobs(request.query, request.location, request.limit)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Live job search failed: {type(exc).__name__}: {str(exc)[:240]}") from exc


class GenerateJSONRequest(BaseModel):
    system_prompt: str = Field(min_length=1, max_length=20000)
    user_prompt: str = Field(min_length=1, max_length=50000)
    response_schema: dict[str, Any] | None = None

class PlacementWorkflowRequest(BaseModel):
    profile: dict[str, Any]
    jobs: list[dict[str, Any]] = Field(default_factory=list, max_length=100)


class LearningRoadmapRequest(BaseModel):
    profile: dict[str, Any]
    jobs: list[dict[str, Any]] = Field(default_factory=list, max_length=100)
    interview_weaknesses: list[dict[str, Any]] = Field(default_factory=list, max_length=50)
    weeks: int = Field(default=4, ge=1, le=8)


@app.post("/api/agents/learning-roadmap")
def execute_learning_roadmap(request: LearningRoadmapRequest):
    try:
        from .agents import run_learning_roadmap
        return run_learning_roadmap(request.profile, request.jobs, request.interview_weaknesses, request.weeks)
    except ImportError as exc:
        raise HTTPException(status_code=503, detail="LangGraph is not installed. Run pip install -r requirements.txt and restart the backend.") from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Learning roadmap generation failed: {exc}") from exc




class InterviewQuestionRequest(BaseModel):
    profile: dict[str, Any] = Field(default_factory=dict)
    topic: str = Field(min_length=2, max_length=120)
    difficulty: str = Field(default="Intermediate", pattern="^(Beginner|Intermediate|Advanced)$")
    weak_topics: list[str] = Field(default_factory=list, max_length=20)


class InterviewEvaluationRequest(BaseModel):
    topic: str = Field(min_length=2, max_length=120)
    question: str = Field(min_length=10, max_length=5000)
    answer: str = Field(min_length=5, max_length=12000)


@app.post("/api/agents/interview-question")
async def generate_interview_question(request: InterviewQuestionRequest):
    try:
        from .agents import run_interview_agent
        return await run_interview_agent(request.profile, request.topic, request.difficulty, request.weak_topics)
    except ImportError as exc:
        raise HTTPException(status_code=503, detail="LangGraph is not installed. Install backend requirements and restart.") from exc
    except RuntimeError as exc:
        status = 503 if "GEMINI_API_KEY is not configured" in str(exc) else 502
        raise HTTPException(status_code=status, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Interview question generation failed: {exc}") from exc


@app.post("/api/agents/interview-evaluate")
async def evaluate_interview_answer(request: InterviewEvaluationRequest):
    try:
        from .agents import run_interview_critic
        return await run_interview_critic(request.topic, request.question, request.answer)
    except ImportError as exc:
        raise HTTPException(status_code=503, detail="LangGraph is not installed. Install backend requirements and restart.") from exc
    except RuntimeError as exc:
        status = 503 if "GEMINI_API_KEY is not configured" in str(exc) else 502
        raise HTTPException(status_code=status, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Interview evaluation failed: {exc}") from exc



class ApplicationIntelligenceRequest(BaseModel):
    profile: dict[str, Any] = Field(default_factory=dict)
    application: dict[str, Any]
    job: dict[str, Any] = Field(default_factory=dict)
    resume: dict[str, Any] = Field(default_factory=dict)
    interview_history: list[dict[str, Any]] = Field(default_factory=list, max_length=50)
    learning_memory: dict[str, Any] | list[dict[str, Any]] = Field(default_factory=dict)


@app.post("/api/agents/application-intelligence")
def application_intelligence(request: ApplicationIntelligenceRequest):
    try:
        from .agents import run_application_intelligence
        return run_application_intelligence(
            request.profile, request.application, request.job, request.resume,
            request.interview_history, request.learning_memory
        )
    except ImportError as exc:
        raise HTTPException(status_code=503, detail="LangGraph is not installed. Install backend requirements and restart.") from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Application intelligence failed: {exc}") from exc


class FullPrepOrchestrationRequest(BaseModel):
    profile: dict[str, Any] = Field(default_factory=dict)
    jobs: list[dict[str, Any]] = Field(default_factory=list, max_length=100)
    applications: list[dict[str, Any]] = Field(default_factory=list, max_length=50)
    interview_history: list[dict[str, Any]] = Field(default_factory=list, max_length=100)
    learning_memory: dict[str, Any] | list[dict[str, Any]] = Field(default_factory=dict)
    weeks: int = Field(default=4, ge=1, le=12)


@app.post("/api/agents/full-prep-orchestration")
def full_prep_orchestration(request: FullPrepOrchestrationRequest):
    """Coordinate existing deterministic agents; never submits applications or edits resumes."""
    try:
        from .agents import run_placement_workflow, run_application_intelligence, run_learning_roadmap

        placement = run_placement_workflow(request.profile, request.jobs)
        ranked = (placement.get("job_finder_agent") or {}).get("ranked_jobs", [])
        readiness_results = []
        for application in request.applications:
            linked_job = next(
                (job for job in request.jobs
                 if str(job.get("id")) == str(application.get("jobId"))),
                {}
            )
            readiness = run_application_intelligence(
                request.profile, application, linked_job, {},
                request.interview_history, request.learning_memory
            )
            readiness_results.append({
                "application_id": application.get("id"),
                "company": application.get("company"),
                "result": readiness
            })

        weaknesses = []
        memory = request.learning_memory
        if isinstance(memory, dict):
            weaknesses = memory.get("weakTopics", []) or []
        elif isinstance(memory, list):
            weaknesses = memory

        roadmap = run_learning_roadmap(
            request.profile, request.jobs, weaknesses, request.weeks
        )

        return {
            "status": "completed",
            "profile_agent": placement.get("profile_agent", {}),
            "job_finder_agent": placement.get("job_finder_agent", {}),
            "application_readiness": readiness_results,
            "learning_roadmap": roadmap,
            "trace": [
                {"node": "profile_agent", "status": "completed"},
                {"node": "job_finder_agent", "status": "completed"},
                {"node": "application_readiness", "status": "completed", "items": len(readiness_results)},
                {"node": "learning_roadmap", "status": "completed"}
            ],
            "human_approval_required": True,
            "message": "Preparation analysis completed. Review recommendations before taking external actions."
        }
    except ImportError as exc:
        raise HTTPException(status_code=503, detail="LangGraph is not installed in the backend environment.") from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Full preparation orchestration failed: {type(exc).__name__}: {str(exc)[:240]}") from exc


class ResumeOptimizationRequest(BaseModel):
    profile: dict[str, Any]
    job_description: str = Field(min_length=20, max_length=18000)
    target_role: str = Field(min_length=1, max_length=300)


@app.post("/api/agents/resume-optimizer")
async def execute_resume_optimizer(request: ResumeOptimizationRequest):
    try:
        from .agents import run_resume_optimizer
        return await run_resume_optimizer(request.profile, request.job_description, request.target_role)
    except ImportError as exc:
        raise HTTPException(status_code=503, detail="LangGraph is not installed. Run pip install -r requirements.txt and restart the backend.") from exc
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except RuntimeError as exc:
        message = str(exc)
        status = 503 if "GEMINI_API_KEY is not configured" in message else 502
        raise HTTPException(status_code=status, detail=message) from exc


@app.post("/api/agents/placement-workflow")
def execute_placement_workflow(request: PlacementWorkflowRequest):
    try:
        from .agents import run_placement_workflow
        return run_placement_workflow(request.profile, request.jobs)
    except ImportError as exc:
        raise HTTPException(
            status_code=503,
            detail="LangGraph is not installed. Run: pip install -r requirements.txt, then restart the backend.",
        ) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Placement workflow failed: {exc}") from exc



MAX_RESUME_BYTES = 8 * 1024 * 1024
ALLOWED_RESUME_EXTENSIONS = {".pdf", ".docx", ".txt", ".md"}


def extract_resume_text(filename: str, raw: bytes) -> str:
    from pathlib import Path
    extension = Path(filename).suffix.lower()
    if extension not in ALLOWED_RESUME_EXTENSIONS:
        raise HTTPException(status_code=415, detail="Unsupported file type. Upload PDF, DOCX, TXT, or MD.")
    try:
        if extension == ".pdf":
            from pypdf import PdfReader
            reader = PdfReader(BytesIO(raw))
            text = "\n".join(page.extract_text() or "" for page in reader.pages)
        elif extension == ".docx":
            from docx import Document
            document = Document(BytesIO(raw))
            paragraphs = [p.text for p in document.paragraphs if p.text.strip()]
            table_text = [" | ".join(c.text.strip() for c in row.cells) for table in document.tables for row in table.rows]
            text = "\n".join(paragraphs + table_text)
        else:
            text = raw.decode("utf-8-sig", errors="replace")
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Could not read this resume: {exc}") from exc
    text = text.strip()
    if len(text) < 40:
        if extension == ".pdf":
            raise HTTPException(status_code=422, detail="No selectable text was found in this PDF. It may be scanned; OCR is not enabled yet. Try a text-based PDF or DOCX.")
        raise HTTPException(status_code=422, detail="The file appears to be empty or contains too little readable text.")
    return text[:60000]


async def analyze_resume_with_gemini(resume_text: str) -> dict[str, Any] | None:
    if not GEMINI_API_KEY:
        return None
    system_prompt = (
        "You are a careful resume information extraction engine. Extract only facts explicitly present. "
        "Never infer, embellish, calculate, or invent personal details, skills, metrics, dates, employers, "
        "projects, qualifications, or achievements. Use empty strings for unknown scalar values and empty "
        "arrays for unknown lists. Keep descriptions faithful to the source. Return one JSON object only."
    )
    user_prompt = f"""Extract this resume into exactly this JSON shape:
{{
  "name":"", "email":"", "phone":"", "university":"", "degree":"", "graduationYear":"", "cgpa":"",
  "github":"", "linkedin":"", "technicalSkills":[], "nonTechnicalSkills":[],
  "projects":[{{"title":"","techStack":"","duration":"","description":""}}],
  "internships":[{{"company":"","role":"","duration":"","description":""}}],
  "certifications":[], "summary":""
}}
Rules: only explicitly stated facts; do not infer missing details; preserve dates and numbers; omit unidentified projects/employers; ignore sample/template notices.
RESUME TEXT:
{resume_text}"""
    body = {
        "systemInstruction": {"parts": [{"text": system_prompt}]},
        "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
        "generationConfig": {"responseMimeType": "application/json"},
    }
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent"
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(60.0, connect=10.0)) as client:
            response = await client.post(url, params={"key": GEMINI_API_KEY}, json=body, headers={"Content-Type": "application/json"})
        if response.is_error:
            try:
                message = response.json().get("error", {}).get("message", "Gemini request failed")
            except Exception:
                message = "Gemini request failed"
            raise HTTPException(status_code=502, detail=f"Resume analysis failed: {message}")
        model_text = response.json()["candidates"][0]["content"]["parts"][0]["text"]
        parsed = json.loads(model_text)
        if not isinstance(parsed, dict):
            raise ValueError("Gemini did not return a JSON object")
        return parsed
    except HTTPException:
        raise
    except (KeyError, IndexError, ValueError, json.JSONDecodeError) as exc:
        raise HTTPException(status_code=502, detail=f"Could not interpret Gemini's resume analysis: {exc}") from exc
    except httpx.TimeoutException as exc:
        raise HTTPException(status_code=504, detail="Resume analysis timed out. Please retry.") from exc
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="Could not connect to Gemini for resume analysis.") from exc


@app.post("/api/resume/parse")
async def parse_resume(file: UploadFile = File(...)):
    filename = file.filename or "resume"
    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(raw) > MAX_RESUME_BYTES:
        raise HTTPException(status_code=413, detail="Resume is too large. Maximum supported size is 8 MB.")
    extracted_text = extract_resume_text(filename, raw)
    structured_profile = await analyze_resume_with_gemini(extracted_text)
    return {
        "filename": filename,
        "extracted_text": extracted_text,
        "character_count": len(extracted_text),
        "analysis_status": "completed" if structured_profile is not None else "extracted_only",
        "profile": structured_profile,
        "message": "Resume text extracted and analyzed. Review every field before saving." if structured_profile is not None else "Resume text extracted. Add GEMINI_API_KEY to backend/.env to enable AI profile analysis."
    }



class StudentStatePayload(BaseModel):
    state: dict[str, Any]


def validate_student_id(student_id: str) -> str:
    import re
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,80}", student_id):
        raise HTTPException(status_code=400, detail="Invalid student ID.")
    return student_id


@app.get("/api/state/{student_id}")
def get_student_state(student_id: str, db: Session = Depends(get_db)):
    student_id = validate_student_id(student_id)
    record = db.query(StudentState).filter(StudentState.student_id == student_id).first()
    if record is None:
        return {"student_id": student_id, "state": None, "updated_at": None}
    return {"student_id": student_id, "state": record.state, "updated_at": record.updated_at.isoformat()}


@app.put("/api/state/{student_id}")
def save_student_state(student_id: str, payload: StudentStatePayload, db: Session = Depends(get_db)):
    student_id = validate_student_id(student_id)
    record = db.query(StudentState).filter(StudentState.student_id == student_id).first()
    if record is None:
        record = StudentState(student_id=student_id, state=payload.state)
        db.add(record)
    else:
        record.state = payload.state
    db.commit()
    db.refresh(record)
    return {
        "student_id": student_id,
        "saved": True,
        "updated_at": record.updated_at.isoformat(),
    }


@app.get("/")
async def root():
    return {"name": APP_NAME, "status": "ok", "docs": "/docs"}


@app.get("/api/health")
async def health():
    return {
        "status": "ok",
        "service": APP_NAME,
        "gemini_configured": bool(GEMINI_API_KEY),
        "database_configured": True,
        "model": GEMINI_MODEL,
    }


@app.post("/api/ai/generate-json")
async def generate_json(request: GenerateJSONRequest):
    if not GEMINI_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="Gemini is not configured. Add GEMINI_API_KEY to backend/.env and restart the API.",
        )

    generation_config: dict[str, Any] = {"responseMimeType": "application/json"}
    if request.response_schema:
        generation_config["responseSchema"] = request.response_schema

    body = {
        "systemInstruction": {"parts": [{"text": request.system_prompt}]},
        "contents": [{"role": "user", "parts": [{"text": request.user_prompt}]}],
        "generationConfig": generation_config,
    }
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent"

    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(60.0, connect=10.0)) as client:
            response = await client.post(
                url,
                params={"key": GEMINI_API_KEY},
                json=body,
                headers={"Content-Type": "application/json"},
            )
        if response.is_error:
            try:
                provider_error = response.json().get("error", {}).get("message", "Gemini request failed")
            except Exception:
                provider_error = "Gemini request failed"
            raise HTTPException(status_code=502, detail=f"Gemini API error: {provider_error}")

        data = response.json()
        text = data["candidates"][0]["content"]["parts"][0]["text"]
        parsed = json.loads(text)
        if not isinstance(parsed, dict):
            raise ValueError("Expected a JSON object from the model")
        return {"result": parsed, "model": GEMINI_MODEL}
    except HTTPException:
        raise
    except (KeyError, IndexError, ValueError, json.JSONDecodeError) as exc:
        raise HTTPException(status_code=502, detail=f"Could not parse Gemini's JSON response: {exc}") from exc
    except httpx.TimeoutException as exc:
        raise HTTPException(status_code=504, detail="Gemini request timed out. Please retry.") from exc
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="Could not connect to Gemini API.") from exc
