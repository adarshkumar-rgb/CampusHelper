from __future__ import annotations

import re
from typing import Any, TypedDict

from langgraph.graph import END, START, StateGraph


class PlacementState(TypedDict, total=False):
    profile: dict[str, Any]
    jobs: list[dict[str, Any]]
    profile_result: dict[str, Any]
    job_results: list[dict[str, Any]]
    trace: list[dict[str, str]]


def _clean_list(value: Any) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item.strip() for item in value if isinstance(item, str) and item.strip()]


def profile_agent(state: PlacementState) -> dict[str, Any]:
    """Validate and summarize the supplied student profile without inventing facts."""
    profile = state.get("profile") or {}
    skills = _clean_list(profile.get("technicalSkills")) + _clean_list(profile.get("nonTechnicalSkills"))
    skills = list(dict.fromkeys(skills))
    projects = profile.get("projects") if isinstance(profile.get("projects"), list) else []
    internships = profile.get("internships") if isinstance(profile.get("internships"), list) else []
    preferred_roles = _clean_list(profile.get("preferredRoles"))
    preferred_locations = _clean_list(profile.get("preferredLocations"))

    fields = {
        "name": bool(str(profile.get("name") or "").strip()),
        "education": bool(str(profile.get("degree") or "").strip() or str(profile.get("university") or "").strip()),
        "skills": bool(skills),
        "projects": bool(projects),
        "preferences": bool(preferred_roles or preferred_locations),
    }
    present = sum(fields.values())
    completeness = round((present / len(fields)) * 100)

    result = {
        "student_name": str(profile.get("name") or "").strip(),
        "skills": skills,
        "skill_count": len(skills),
        "project_count": len(projects),
        "internship_count": len(internships),
        "preferred_roles": preferred_roles,
        "preferred_locations": preferred_locations,
        "completeness_percent": completeness,
        "missing_sections": [label for label, present_value in fields.items() if not present_value],
        "validation_note": "Only values supplied in the student profile were used. Missing information was not inferred.",
    }
    trace = list(state.get("trace") or [])
    trace.append({
        "node": "Profile Agent",
        "status": "completed",
        "detail": f"Validated {len(skills)} skills, {len(projects)} projects and {len(internships)} internships."
    })
    return {"profile_result": result, "trace": trace}


def job_finder_agent(state: PlacementState) -> dict[str, Any]:
    """Rank jobs with explainable skill, evidence, role and location signals."""
    profile = state.get("profile") or {}
    profile_result = state.get("profile_result") or {}
    declared_skills = _clean_list(profile_result.get("skills", []))
    preferred_roles = [x.casefold() for x in profile_result.get("preferred_roles", [])]
    preferred_locations = [x.casefold() for x in profile_result.get("preferred_locations", [])]

    # Projects and internships are supporting evidence, not silently promoted to declared skills.
    project_text = " ".join(
        " ".join(str(v) for v in item.values() if isinstance(v, (str, int, float)))
        for item in (profile.get("projects") or []) if isinstance(item, dict)
    ).casefold()
    internship_text = " ".join(
        " ".join(str(v) for v in item.values() if isinstance(v, (str, int, float)))
        for item in (profile.get("internships") or []) if isinstance(item, dict)
    ).casefold()
    evidence_text = (project_text + " " + internship_text).strip()

    ranked: list[dict[str, Any]] = []
    for job in state.get("jobs") or []:
        if not isinstance(job, dict):
            continue
        required = _clean_list(job.get("requiredSkills"))
        description = str(job.get("description") or "").casefold()
        # If provider extraction found no skills, do not invent a requirement list.
        matched: list[str] = []
        missing: list[str] = []
        project_supported: list[str] = []
        internship_supported: list[str] = []
        for requirement in required:
            req = requirement.casefold()
            declared = any(x.casefold() == req or x.casefold() in req or req in x.casefold() for x in declared_skills)
            project = req in project_text
            internship = req in internship_text
            if declared or project or internship:
                matched.append(requirement)
                if not declared and project:
                    project_supported.append(requirement)
                if not declared and internship:
                    internship_supported.append(requirement)
            else:
                missing.append(requirement)

        skill_coverage = round((len(matched) / len(required)) * 65) if required else 32
        title = str(job.get("title") or "")
        title_low = title.casefold()
        location = str(job.get("location") or "")
        location_low = location.casefold()
        role_match = any(role and (role in title_low or title_low in role) for role in preferred_roles)
        location_match = any(loc and (loc in location_low or location_low in loc) for loc in preferred_locations)
        role_points = 15 if role_match else 0
        location_points = 10 if location_match else 0
        evidence_points = 10 if (project_supported or internship_supported) else 0
        score = min(100, skill_coverage + role_points + location_points + evidence_points)

        reasons = []
        if required:
            reasons.append(f"{len(matched)} of {len(required)} listed skills matched")
        else:
            reasons.append("Job description did not yield a reliable skill checklist")
        if role_match:
            reasons.append("matches a preferred role")
        if location_match:
            reasons.append("matches a preferred location")
        if project_supported:
            reasons.append("supported by project evidence")
        if internship_supported:
            reasons.append("supported by internship evidence")

        if score >= 75:
            priority = "High"
        elif score >= 50:
            priority = "Medium"
        else:
            priority = "Explore"

        ranked.append({
            "id": str(job.get("id") or ""),
            "title": title,
            "company": str(job.get("company") or ""),
            "location": location,
            "stipend": str(job.get("stipend") or ""),
            "match_score": score,
            "priority": priority,
            "matched_skills": matched,
            "missing_skills": missing,
            "project_supported_skills": project_supported,
            "internship_supported_skills": internship_supported,
            "required_skill_count": len(required),
            "skill_coverage_percent": round(len(matched) / len(required) * 100) if required else None,
            "role_match": role_match,
            "location_match": location_match,
            "match_reasons": reasons,
            "recommended_next_steps": [f"Build or practice {skill}" for skill in missing[:5]],
            "source": str(job.get("source") or "Unknown"),
            "source_url": str(job.get("sourceUrl") or ""),
        })

    ranked.sort(key=lambda item: (-item["match_score"], item["company"], item["title"]))
    trace = list(state.get("trace") or [])
    trace.append({
        "node": "Job Finder Agent",
        "status": "completed",
        "detail": f"Ranked {len(ranked)} supplied listings using declared skills, project/internship evidence, role and location preferences. Scores are explainable estimates, not hiring predictions."
    })
    return {"job_results": ranked, "trace": trace}


def build_placement_graph():
    graph = StateGraph(PlacementState)
    graph.add_node("profile_agent", profile_agent)
    graph.add_node("job_finder_agent", job_finder_agent)
    graph.add_edge(START, "profile_agent")
    graph.add_edge("profile_agent", "job_finder_agent")
    graph.add_edge("job_finder_agent", END)
    return graph.compile()


def run_placement_workflow(profile: dict[str, Any], jobs: list[dict[str, Any]]) -> dict[str, Any]:
    graph = build_placement_graph()
    final_state = graph.invoke({"profile": profile, "jobs": jobs, "trace": []})
    return {
        "status": "completed",
        "profile_agent": final_state.get("profile_result", {}),
        "job_finder_agent": {
            "jobs_analyzed": len(final_state.get("job_results", [])),
            "ranked_jobs": final_state.get("job_results", []),
        },
        "trace": final_state.get("trace", []),
        "workflow_engine": "LangGraph",
    }


# Resume Optimizer Agent: an LLM-backed LangGraph node with evidence references.
import os
import json
import httpx
from dotenv import load_dotenv

load_dotenv()


class ResumeOptimizationState(TypedDict, total=False):
    profile: dict[str, Any]
    job_description: str
    target_role: str
    optimization: dict[str, Any]


def _profile_evidence(profile: dict[str, Any]) -> list[dict[str, str]]:
    """Create stable evidence IDs from explicit profile fields only."""
    evidence: list[dict[str, str]] = []
    scalar_fields = [
        ("degree", "Education"), ("university", "Institution"),
        ("cgpa", "CGPA"), ("graduationYear", "Graduation year"),
        ("summary", "Profile summary"),
    ]
    for key, label in scalar_fields:
        value = profile.get(key)
        if isinstance(value, str) and value.strip():
            evidence.append({"id": f"profile_{key}", "type": label, "text": value.strip()})

    for field in ("technicalSkills", "nonTechnicalSkills", "certifications"):
        values = profile.get(field)
        if isinstance(values, list):
            for index, value in enumerate(values):
                if isinstance(value, str) and value.strip():
                    evidence.append({"id": f"{field}_{index}", "type": field, "text": value.strip()})

    for field in ("projects", "internships"):
        values = profile.get(field)
        if isinstance(values, list):
            for index, item in enumerate(values):
                if not isinstance(item, dict):
                    continue
                for key, value in item.items():
                    if isinstance(value, str) and value.strip():
                        evidence.append({
                            "id": f"{field}_{index}_{key}",
                            "type": field,
                            "text": value.strip()
                        })
    return evidence


async def resume_optimizer_agent(state: ResumeOptimizationState) -> dict[str, Any]:
    profile = state.get("profile") or {}
    job_description = (state.get("job_description") or "").strip()
    target_role = (state.get("target_role") or "Target role").strip()
    if not job_description:
        raise ValueError("A job description is required.")
    evidence = _profile_evidence(profile)
    if not evidence:
        raise ValueError("The student profile contains no usable evidence. Complete the profile or upload a resume first.")

    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    model = os.getenv("GEMINI_MODEL", "gemini-3-flash-preview").strip()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured in backend/.env. No fabricated fallback draft will be generated.")

    system_prompt = (
        "You are CampusHelper's Resume Optimizer Agent. Tailor a resume to a job description using ONLY "
        "the supplied evidence records. Every factual statement in the summary and every bullet must cite "
        "one or more evidence IDs from the supplied records. Never invent or infer employers, job titles, "
        "dates, degrees, skills, technologies, metrics, scale, achievements, responsibilities or outcomes. "
        "Do not convert a project into employment. Do not turn a tool mentioned in the job description into "
        "a student skill. If evidence is insufficient, omit the claim and add an unsupported warning. "
        "Use concise professional resume language. Return valid JSON only."
    )
    user_prompt = f"""Target role: {target_role}

JOB DESCRIPTION:
{job_description[:18000]}

STUDENT PROFILE EVIDENCE (the only permitted factual source):
{json.dumps(evidence, ensure_ascii=False)}

Return this JSON shape:
{{
  "summary": "2-3 sentence tailored summary, or empty string if evidence is insufficient",
  "summaryEvidenceRefs": ["evidence_id"],
  "tailoredBullets": [
    {{"text": "truthful resume bullet", "evidenceRefs": ["evidence_id"]}}
  ],
  "keywordCoverage": 0,
  "matchedKeywords": ["keyword supported by evidence"],
  "unsupportedWarnings": ["job requirement not evidenced in the profile"],
  "verifiedClaims": ["short factual claims supported by evidence refs"]
}}

Rules:
- Every summary/bullet evidenceRefs value must contain at least one valid ID from the evidence records.
- Do not create a bullet if you cannot cite an evidence ID.
- Keep numeric metrics exactly as present in evidence; never derive new metrics.
- keywordCoverage is an estimate from 0 to 100 of supported job-description keyword coverage, not an ATS guarantee.
- Include unsupported job requirements in unsupportedWarnings.
"""
    request_body = {
        "systemInstruction": {"parts": [{"text": system_prompt}]},
        "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.2},
    }
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    async with httpx.AsyncClient(timeout=httpx.Timeout(75.0, connect=10.0)) as client:
        response = await client.post(url, params={"key": api_key}, json=request_body)
    if response.is_error:
        try:
            detail = response.json().get("error", {}).get("message", "Gemini request failed")
        except Exception:
            detail = "Gemini request failed"
        raise RuntimeError(f"Gemini resume optimization failed: {detail}")
    try:
        raw_text = response.json()["candidates"][0]["content"]["parts"][0]["text"]
        result = json.loads(raw_text)
    except (KeyError, IndexError, TypeError, json.JSONDecodeError) as exc:
        raise RuntimeError("Gemini returned an invalid resume optimization response.") from exc

    if not isinstance(result, dict):
        raise RuntimeError("Gemini returned an invalid resume optimization object.")

    allowed_ids = {item["id"] for item in evidence}
    safe_bullets: list[str] = []
    bullet_audit: list[dict[str, Any]] = []
    for bullet in result.get("tailoredBullets", []):
        if not isinstance(bullet, dict):
            continue
        text = bullet.get("text")
        refs = bullet.get("evidenceRefs")
        if not isinstance(text, str) or not text.strip() or not isinstance(refs, list):
            continue
        valid_refs = [ref for ref in refs if isinstance(ref, str) and ref in allowed_ids]
        if not valid_refs:
            continue
        safe_bullets.append(text.strip())
        bullet_audit.append({"text": text.strip(), "evidenceRefs": valid_refs})

    summary = result.get("summary") if isinstance(result.get("summary"), str) else ""
    summary_refs = result.get("summaryEvidenceRefs")
    if summary.strip():
        if not isinstance(summary_refs, list) or not any(ref in allowed_ids for ref in summary_refs if isinstance(ref, str)):
            summary = ""
            summary_refs = []

    verified_claims = result.get("verifiedClaims")
    if not isinstance(verified_claims, list):
        verified_claims = []
    warnings = result.get("unsupportedWarnings")
    if not isinstance(warnings, list):
        warnings = []
    matched_keywords = result.get("matchedKeywords")
    if not isinstance(matched_keywords, list):
        matched_keywords = []

    optimization = {
        "summary": summary.strip(),
        "summaryEvidenceRefs": [ref for ref in (summary_refs or []) if isinstance(ref, str) and ref in allowed_ids],
        "tailoredBullets": safe_bullets,
        "bulletEvidence": bullet_audit,
        "keywordCoverage": max(0, min(100, int(result.get("keywordCoverage", 0) or 0))),
        "matchedKeywords": [str(x) for x in matched_keywords if isinstance(x, str)],
        "verifiedClaims": [str(x) for x in verified_claims if isinstance(x, str)],
        "unsupportedWarnings": [str(x) for x in warnings if isinstance(x, str)],
        "evidenceRecords": evidence,
        "model": model,
        "agent": "Resume Optimizer Agent",
    }
    if not optimization["summary"] and not optimization["tailoredBullets"]:
        raise RuntimeError("The optimizer could not produce evidence-backed resume content. Review the profile evidence and try again.")
    return {"optimization": optimization}


def build_resume_optimizer_graph():
    graph = StateGraph(ResumeOptimizationState)
    graph.add_node("resume_optimizer_agent", resume_optimizer_agent)
    graph.add_edge(START, "resume_optimizer_agent")
    graph.add_edge("resume_optimizer_agent", END)
    return graph.compile()


async def run_resume_optimizer(profile: dict[str, Any], job_description: str, target_role: str) -> dict[str, Any]:
    graph = build_resume_optimizer_graph()
    final_state = await graph.ainvoke({
        "profile": profile,
        "job_description": job_description,
        "target_role": target_role,
    })
    return {
        "status": "completed",
        "workflow_engine": "LangGraph",
        "trace": [{"node": "Resume Optimizer Agent", "status": "completed",
                   "detail": "Generated a draft with evidence-reference checks. Student approval is still required."}],
        **(final_state.get("optimization") or {}),
    }


# Learning Roadmap Agent: deterministic, evidence-grounded plan from job gaps.
class RoadmapState(TypedDict, total=False):
    profile: dict[str, Any]
    jobs: list[dict[str, Any]]
    interview_weaknesses: list[dict[str, Any]]
    weeks: int
    roadmap: dict[str, Any]
    trace: list[dict[str, str]]


def roadmap_planner_agent(state: RoadmapState) -> dict[str, Any]:
    profile = state.get("profile") or {}
    jobs = [j for j in (state.get("jobs") or []) if isinstance(j, dict)]
    weaknesses = state.get("interview_weaknesses") or []
    weeks = max(1, min(int(state.get("weeks") or 4), 8))
    declared = _clean_list(profile.get("technicalSkills"))
    declared_low = {x.casefold() for x in declared}
    counts: dict[str, int] = {}
    sources: dict[str, set[str]] = {}
    for job in jobs:
        missing = job.get("missing_skills") or job.get("missingSkills") or []
        title = str(job.get("title") or "Target roles")
        company = str(job.get("company") or "")
        for skill in _clean_list(missing):
            if skill.casefold() in declared_low:
                continue
            counts[skill] = counts.get(skill, 0) + 1
            sources.setdefault(skill, set()).add(f"{title} at {company}".strip(" at"))
    weak_topics = []
    for item in weaknesses:
        if isinstance(item, dict):
            topic = str(item.get("topic") or item.get("name") or "").strip()
        else:
            topic = str(item).strip()
        if topic:
            weak_topics.append(topic)
    for topic in weak_topics:
        counts[topic] = counts.get(topic, 0) + 1
        sources.setdefault(topic, set()).add("Interview practice weakness")
    ranked = sorted(counts, key=lambda x: (-counts[x], x.casefold()))
    # Avoid generating invented gaps: if no job gaps or interview weaknesses exist, use a transparent profile-based review task.
    if not ranked:
        ranked = ["Core data structures and algorithms"]
        sources[ranked[0]] = {"General placement preparation suggestion; no verified job gaps supplied"}
    ranked = ranked[:weeks]
    milestones = []
    for idx, skill in enumerate(ranked):
        priority = "High" if idx < max(1, (len(ranked) + 1) // 2) else "Medium"
        source_list = sorted(sources.get(skill, set()))
        source_text = "; ".join(source_list[:3]) or "Job skill-gap analysis"
        tasks = [
            f"Study the fundamentals of {skill} and write concise notes.",
            f"Complete two focused exercises involving {skill} and record the solutions.",
            f"Build or extend a small project demonstrating {skill}.",
            f"Update your learning notes and review how {skill} appears in target job descriptions."
        ]
        milestones.append({
            "id": f"roadmap-{idx+1}-{re.sub(r'[^a-z0-9]+','-',skill.casefold()).strip('-')}",
            "week": f"Week {idx+1}", "skill": skill, "source": source_text,
            "effort": "5–7 hrs", "priority": priority, "tasks": tasks,
            "completed": False, "job_frequency": counts.get(skill, 0)
        })
    result = {
        "milestones": milestones, "duration_weeks": weeks,
        "skills_used": [m["skill"] for m in milestones],
        "jobs_considered": len(jobs),
        "interview_weaknesses_considered": len(weak_topics),
        "method": "Deterministic plan from supplied job-match gaps and interview weaknesses; no credentials or completed work are assumed."
    }
    trace = list(state.get("trace") or [])
    trace.append({"node": "Learning Roadmap Agent", "status": "completed", "detail": f"Created {len(milestones)} milestones from {len(jobs)} matched jobs and {len(weak_topics)} interview weaknesses."})
    return {"roadmap": result, "trace": trace}


def build_roadmap_graph():
    graph = StateGraph(RoadmapState)
    graph.add_node("roadmap_planner_agent", roadmap_planner_agent)
    graph.add_edge(START, "roadmap_planner_agent")
    graph.add_edge("roadmap_planner_agent", END)
    return graph.compile()


def run_learning_roadmap(profile: dict[str, Any], jobs: list[dict[str, Any]], interview_weaknesses: list[dict[str, Any]] | None = None, weeks: int = 4) -> dict[str, Any]:
    graph = build_roadmap_graph()
    final_state = graph.invoke({"profile": profile, "jobs": jobs, "interview_weaknesses": interview_weaknesses or [], "weeks": weeks, "trace": []})
    return {"status": "completed", "roadmap_agent": final_state.get("roadmap", {}), "trace": final_state.get("trace", []), "workflow_engine": "LangGraph"}


# Interview Preparation Agent and Feedback Critic Agent (Gemini-backed, LangGraph).
class InterviewState(TypedDict, total=False):
    action: str
    profile: dict[str, Any]
    topic: str
    difficulty: str
    question: str
    answer: str
    weak_topics: list[str]
    result: dict[str, Any]
    trace: list[dict[str, str]]


async def _gemini_interview_json(system_prompt: str, user_prompt: str) -> dict[str, Any]:
    import json
    import os
    import httpx
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    model = os.getenv("GEMINI_MODEL", "gemini-3-flash-preview").strip()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured. Add it to backend/.env and restart the API.")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    body = {
        "systemInstruction": {"parts": [{"text": system_prompt}]},
        "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.25},
    }
    async with httpx.AsyncClient(timeout=httpx.Timeout(65.0, connect=10.0)) as client:
        response = await client.post(url, params={"key": api_key}, json=body)
    if response.is_error:
        try:
            detail = response.json().get("error", {}).get("message", "Gemini request failed")
        except Exception:
            detail = "Gemini request failed"
        raise RuntimeError(f"Interview agent provider error: {detail}")
    try:
        raw = response.json()["candidates"][0]["content"]["parts"][0]["text"]
        data = json.loads(raw)
    except Exception as exc:
        raise RuntimeError("Gemini returned an invalid interview JSON response.") from exc
    if not isinstance(data, dict):
        raise RuntimeError("Gemini returned an invalid interview response object.")
    return data


async def interview_question_agent(state: InterviewState) -> dict[str, Any]:
    profile = state.get("profile") or {}
    topic = str(state.get("topic") or "Data Structures & Algorithms")[:120]
    difficulty = str(state.get("difficulty") or "Intermediate")
    weak = [str(x) for x in (state.get("weak_topics") or [])[:12]]
    system = "You are a rigorous placement interviewer for Indian engineering students. Generate one original, realistic question. Do not assume projects or achievements not in the supplied profile. Return JSON with question, hint, evaluation_focus (array of 3-5 criteria), and follow_up (one probing follow-up)."
    user = f"Topic: {topic}\nDifficulty: {difficulty}\nProfile skills: {', '.join(_clean_list(profile.get('technicalSkills')))}\nVerified project titles: {', '.join(str(x.get('title','')) for x in profile.get('projects',[]) if isinstance(x,dict))}\nKnown weak topics: {', '.join(weak)}\nMake the question self-contained and suitable for a placement interview. For project questions, use only supplied project titles and do not invent project details."
    result = await _gemini_interview_json(system, user)
    question = result.get("question")
    if not isinstance(question, str) or len(question.strip()) < 15:
        raise RuntimeError("Interview agent did not return a usable question.")
    cleaned = {
        "question": question.strip(),
        "hint": str(result.get("hint") or "Structure your answer, explain trade-offs, and cover edge cases."),
        "evaluation_focus": [str(x) for x in result.get("evaluation_focus", []) if isinstance(x, str)][:5],
        "follow_up": str(result.get("follow_up") or "What trade-offs or edge cases would change your approach?"),
        "topic": topic, "difficulty": difficulty,
    }
    trace = list(state.get("trace") or [])
    trace.append({"node": "Interview Preparation Agent", "status": "completed", "detail": f"Generated a {difficulty} question for {topic}."})
    return {"result": cleaned, "trace": trace}


async def feedback_critic_agent(state: InterviewState) -> dict[str, Any]:
    topic = str(state.get("topic") or "Interview")
    question = str(state.get("question") or "")
    answer = str(state.get("answer") or "")
    system = "You are a fair, strict technical interview evaluator. Score only what the candidate actually wrote; do not reward length alone or assume unstated facts. Scores are integers 1-10. Return JSON: scores {technicalCorrectness, explanationClarity, conceptualDepth, relevance, communicationQuality}, feedback (specific strengths and improvements), weakTopics (0-3 concise topics genuinely evidenced by gaps), recommendedNextDifficulty (Beginner/Intermediate/Advanced), modelAnswerOutline (3-6 concise points), followUpQuestion (one probing question). If the answer is blank or evasive, score accordingly."
    user = f"Topic: {topic}\nQuestion: {question}\nCandidate answer:\n{answer}\nEvaluate correctness, reasoning, examples, complexity/edge cases where relevant, and clarity. Be specific; don't fabricate an ideal answer's facts."
    data = await _gemini_interview_json(system, user)
    raw_scores = data.get("scores") if isinstance(data.get("scores"), dict) else {}
    keys = ["technicalCorrectness", "explanationClarity", "conceptualDepth", "relevance", "communicationQuality"]
    scores = {}
    for key in keys:
        try: value = int(round(float(raw_scores.get(key, 1))))
        except (TypeError, ValueError): value = 1
        scores[key] = max(1, min(10, value))
    weak = data.get("weakTopics") if isinstance(data.get("weakTopics"), list) else []
    weak = [str(x).strip()[:100] for x in weak if isinstance(x, str) and x.strip()][:3]
    difficulty = data.get("recommendedNextDifficulty")
    if difficulty not in {"Beginner", "Intermediate", "Advanced"}:
        avg = sum(scores.values()) / 5
        difficulty = "Advanced" if avg >= 8 else "Intermediate" if avg >= 5.5 else "Beginner"
    result = {
        "scores": scores,
        "averageScore": round(sum(scores.values()) / 5, 1),
        "feedback": str(data.get("feedback") or "Review the model answer outline and try again."),
        "weakTopics": weak,
        "recommendedNextDifficulty": difficulty,
        "modelAnswerOutline": [str(x) for x in data.get("modelAnswerOutline", []) if isinstance(x, str)][:6],
        "followUpQuestion": str(data.get("followUpQuestion") or "Can you explain the trade-offs in your approach?"),
    }
    trace = list(state.get("trace") or [])
    trace.append({"node": "Feedback Critic Agent", "status": "completed", "detail": f"Evaluated five rubrics; average {result['averageScore']}/10 and identified {len(weak)} learning gaps."})
    return {"result": result, "trace": trace}


def build_interview_graph():
    graph = StateGraph(InterviewState)
    graph.add_node("interview_question_agent", interview_question_agent)
    graph.add_node("feedback_critic_agent", feedback_critic_agent)
    graph.add_conditional_edges(START, lambda state: "interview_question_agent" if state.get("action") == "question" else "feedback_critic_agent", {"interview_question_agent": "interview_question_agent", "feedback_critic_agent": "feedback_critic_agent"})
    graph.add_edge("interview_question_agent", END)
    graph.add_edge("feedback_critic_agent", END)
    return graph.compile()


async def run_interview_agent(profile: dict[str, Any], topic: str, difficulty: str, weak_topics: list[str] | None = None) -> dict[str, Any]:
    graph = build_interview_graph()
    state = await graph.ainvoke({"action": "question", "profile": profile, "topic": topic, "difficulty": difficulty, "weak_topics": weak_topics or [], "trace": []})
    return {"status": "completed", "workflow_engine": "LangGraph", "interview": state.get("result", {}), "trace": state.get("trace", [])}


async def run_interview_critic(topic: str, question: str, answer: str) -> dict[str, Any]:
    graph = build_interview_graph()
    state = await graph.ainvoke({"action": "evaluate", "topic": topic, "question": question, "answer": answer, "trace": []})
    return {"status": "completed", "workflow_engine": "LangGraph", "evaluation": state.get("result", {}), "trace": state.get("trace", [])}


class ApplicationIntelligenceState(TypedDict, total=False):
    profile: dict[str, Any]
    application: dict[str, Any]
    job: dict[str, Any]
    resume: dict[str, Any]
    interview_history: list[dict[str, Any]]
    learning_memory: dict[str, Any] | list[dict[str, Any]]
    result: dict[str, Any]
    trace: list[dict[str, str]]


def _application_readiness_node(state: ApplicationIntelligenceState) -> dict[str, Any]:
    """Build an explainable application-readiness review from supplied records only."""
    profile = state.get("profile") or {}
    application = state.get("application") or {}
    job = state.get("job") or {}
    resume = state.get("resume") or {}
    interview_history = state.get("interview_history") or []
    learning_memory = state.get("learning_memory") or []

    profile_skills = {x.casefold() for x in _clean_list(profile.get("technicalSkills"))}
    profile_skills.update(x.casefold() for x in _clean_list(profile.get("nonTechnicalSkills")))
    required = _clean_list(job.get("requiredSkills"))
    matched = [s for s in required if s.casefold() in profile_skills]
    missing = [s for s in required if s.casefold() not in profile_skills]
    skill_score = round(100 * len(matched) / len(required)) if required else None

    resume_text = " ".join(str(resume.get(k) or "") for k in ("title", "summary", "content", "text", "targetRole")).casefold()
    resume_linked = bool(resume)
    role = str(application.get("role") or job.get("title") or "").strip()
    role_evidence = bool(role and role.casefold() in resume_text)
    resume_score = 100 if role_evidence else (60 if resume_linked else 0)

    recent_scores = []
    for session in interview_history[:10]:
        raw = session.get("averageScore", session.get("score"))
        try:
            value = float(raw)
            if 0 <= value <= 10:
                recent_scores.append(value * 10)
        except (TypeError, ValueError):
            continue
    interview_score = round(sum(recent_scores) / len(recent_scores)) if recent_scores else None

    blockers = []
    if not resume_linked:
        blockers.append("No resume version is linked to this application.")
    if required and missing:
        blockers.append(f"Profile does not currently list {len(missing)} of {len(required)} detected job skills.")
    if not interview_history:
        blockers.append("No interview practice history is available yet.")

    components = [(skill_score, 0.55), (resume_score, 0.25), (interview_score, 0.20)]
    available = [(score, weight) for score, weight in components if score is not None]
    readiness = round(sum(score * weight for score, weight in available) / sum(weight for _, weight in available)) if available else 0

    actions = []
    if not resume_linked:
        actions.append("Attach a reviewed resume version to this application.")
    if missing:
        actions.append("Address these job skills through a verified project or learning milestone: " + ", ".join(missing[:8]) + ".")
    if interview_score is None:
        actions.append("Complete at least one role-relevant mock interview to establish an interview baseline.")
    elif interview_score < 70:
        actions.append("Practice the topics from recent low-scoring interview sessions before the interview.")
    if not actions:
        actions.append("Review the job description and application details, then submit only after your own final approval.")

    result = {
        "application_id": application.get("id"),
        "company": application.get("company", ""),
        "role": role,
        "readiness_score": readiness,
        "readiness_label": "Strong preparation" if readiness >= 80 else "Developing" if readiness >= 60 else "Needs preparation",
        "components": {"job_skill_coverage": skill_score, "resume_alignment": resume_score, "interview_readiness": interview_score},
        "matched_skills": matched,
        "missing_skills": missing,
        "blockers": blockers,
        "recommended_actions": actions,
        "human_review_required": True,
        "disclaimer": "This is a preparation checklist based only on supplied profile, job, resume and practice records. It does not predict hiring outcomes or submit applications.",
    }
    return {"result": result, "trace": [{"node": "Application Readiness Agent", "status": "completed", "detail": "Compared profile skills, linked resume and interview practice records."}]}


def run_application_intelligence(profile: dict[str, Any], application: dict[str, Any], job: dict[str, Any] | None = None, resume: dict[str, Any] | None = None, interview_history: list[dict[str, Any]] | None = None, learning_memory: dict[str, Any] | list[dict[str, Any]] | None = None) -> dict[str, Any]:
    graph = StateGraph(ApplicationIntelligenceState)
    graph.add_node("readiness", _application_readiness_node)
    graph.add_edge(START, "readiness")
    graph.add_edge("readiness", END)
    final = graph.compile().invoke({
        "profile": profile or {}, "application": application or {}, "job": job or {},
        "resume": resume or {}, "interview_history": interview_history or [],
        "learning_memory": learning_memory or [], "trace": []
    })
    return {**final.get("result", {}), "trace": final.get("trace", [])}
