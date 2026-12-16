from __future__ import annotations

import html
import os
import re
from datetime import datetime, timezone
from typing import Any
from urllib.parse import urlparse

import httpx
from dotenv import load_dotenv

load_dotenv()

ADZUNA_APP_ID = os.getenv("ADZUNA_APP_ID", "").strip()
ADZUNA_APP_KEY = os.getenv("ADZUNA_APP_KEY", "").strip()
ADZUNA_COUNTRY = os.getenv("ADZUNA_COUNTRY", "in").strip().lower()
JOOBLE_API_KEY = os.getenv("JOOBLE_API_KEY", "").strip()
GREENHOUSE_BOARD_TOKENS = [x.strip() for x in os.getenv("GREENHOUSE_BOARD_TOKENS", "").split(",") if x.strip()]
LEVER_SITES = [x.strip() for x in os.getenv("LEVER_SITES", "").split(",") if x.strip()]

SKILL_TERMS = [
    "python", "java", "javascript", "typescript", "c++", "react", "next.js",
    "node.js", "fastapi", "django", "flask", "spring boot", "html", "css",
    "tailwind", "sql", "mysql", "postgresql", "sqlite", "mongodb", "redis",
    "rest api", "graphql", "docker", "kubernetes", "aws", "azure", "gcp",
    "git", "linux", "machine learning", "deep learning", "pytorch", "tensorflow",
    "pandas", "numpy", "data structures", "algorithms", "system design",
    "communication", "problem solving"
]


def _plain_text(value: Any) -> str:
    if not isinstance(value, str):
        return ""
    value = re.sub(r"(?is)<(script|style).*?>.*?</\1>", " ", value)
    value = re.sub(r"(?s)<[^>]+>", " ", value)
    return re.sub(r"\s+", " ", html.unescape(value)).strip()


def _skills(description: str) -> list[str]:
    low = description.casefold()
    found: list[str] = []
    for skill in SKILL_TERMS:
        needle = skill.casefold()
        if len(needle) <= 2:
            matched = re.search(r"(?<![a-z0-9])" + re.escape(needle) + r"(?![a-z0-9])", low)
        else:
            matched = needle in low
        if matched:
            found.append(skill)
    return found


def _posted(created: Any) -> str:
    if not created:
        return "Date not supplied"
    try:
        if isinstance(created, (int, float)):
            dt = datetime.fromtimestamp(created / 1000 if created > 10**11 else created, tz=timezone.utc)
        else:
            dt = datetime.fromisoformat(str(created).replace("Z", "+00:00"))
        return dt.strftime("%Y-%m-%d")
    except Exception:
        return str(created)[:32]


def _normalize(
    *,
    source: str,
    external_id: Any,
    title: Any,
    company: Any,
    location: Any,
    description: Any,
    url: Any,
    created: Any = None,
    salary_min: Any = None,
    salary_max: Any = None,
    contract: Any = None,
) -> dict[str, Any] | None:
    title_text = _plain_text(str(title or ""))
    company_text = _plain_text(str(company or ""))
    location_text = _plain_text(str(location or "Not specified"))
    description_text = _plain_text(str(description or ""))
    url_text = str(url or "").strip()
    parsed = urlparse(url_text)
    if not title_text or not company_text or parsed.scheme not in {"http", "https"} or not parsed.netloc:
        return None

    salary = ""
    if salary_min is not None or salary_max is not None:
        try:
            lo = round(float(salary_min)) if salary_min is not None else None
            hi = round(float(salary_max)) if salary_max is not None else None
            if lo is not None and hi is not None:
                salary = f"₹{lo:,}–₹{hi:,} / year (API estimate)"
            elif lo is not None:
                salary = f"From ₹{lo:,} / year (API estimate)"
            elif hi is not None:
                salary = f"Up to ₹{hi:,} / year (API estimate)"
        except (TypeError, ValueError):
            salary = ""

    return {
        "id": f"{source.lower()}-{external_id}",
        "externalId": str(external_id),
        "source": source,
        "sourceUrl": url_text,
        "retrievedAt": datetime.now(timezone.utc).isoformat(),
        "title": title_text,
        "company": company_text,
        "location": location_text,
        "experience": str(contract or "See original listing"),
        "stipend": salary or "Not disclosed",
        "posted": _posted(created),
        "isDuplicate": False,
        "bookmarked": False,
        "requiredSkills": _skills(description_text),
        "description": description_text[:12000],
    }


async def _adzuna(client: httpx.AsyncClient, query: str, location: str, limit: int) -> tuple[list[dict], str | None]:
    if not (ADZUNA_APP_ID and ADZUNA_APP_KEY):
        return [], "Adzuna skipped: configure ADZUNA_APP_ID and ADZUNA_APP_KEY."
    url = f"https://api.adzuna.com/v1/api/jobs/{ADZUNA_COUNTRY}/search/1"
    params = {
        "app_id": ADZUNA_APP_ID,
        "app_key": ADZUNA_APP_KEY,
        "what": query,
        "where": location,
        "results_per_page": min(max(limit, 1), 50),
        "content-type": "application/json",
    }
    response = await client.get(url, params=params)
    response.raise_for_status()
    data = response.json()
    jobs = []
    for item in data.get("results", []):
        loc = (item.get("location") or {}).get("display_name") or location
        company = (item.get("company") or {}).get("display_name") or ""
        job = _normalize(
            source="Adzuna",
            external_id=item.get("id"),
            title=item.get("title"),
            company=company,
            location=loc,
            description=item.get("description"),
            url=item.get("redirect_url"),
            created=item.get("created"),
            salary_min=item.get("salary_min"),
            salary_max=item.get("salary_max"),
            contract=item.get("contract_type") or item.get("contract_time"),
        )
        if job:
            jobs.append(job)
    return jobs, None


async def _jooble(client: httpx.AsyncClient, query: str, location: str, limit: int) -> tuple[list[dict], str | None]:
    """Search Jooble's India publisher API (API key issued from in.jooble.org)."""
    if not JOOBLE_API_KEY:
        return [], "Jooble skipped: configure JOOBLE_API_KEY from https://in.jooble.org/api/about."
    response = await client.post(
        f"https://in.jooble.org/api/{JOOBLE_API_KEY}",
        json={
            "keywords": query,
            "location": location or "India",
            "page": "1",
            "ResultOnPage": min(max(limit, 1), 50),
        },
        headers={"Content-Type": "application/json"},
    )
    response.raise_for_status()
    data = response.json()
    jobs: list[dict] = []
    for item in data.get("jobs", []):
        job = _normalize(
            source=f"Jooble ({item.get('source') or 'India'})",
            external_id=item.get("id") or item.get("link"),
            title=item.get("title"),
            company=item.get("company") or item.get("source") or "Not specified",
            location=item.get("location") or location or "India",
            description=item.get("snippet") or "",
            url=item.get("link"),
            created=item.get("updated"),
            contract=item.get("type") or "",
        )
        if job:
            salary_text = _plain_text(str(item.get("salary") or ""))
            if salary_text:
                job["stipend"] = salary_text
            jobs.append(job)
    return jobs, None


async def _greenhouse(client: httpx.AsyncClient, query: str, location: str, limit: int) -> tuple[list[dict], list[str]]:
    jobs: list[dict] = []
    errors: list[str] = []
    for token in GREENHOUSE_BOARD_TOKENS[:20]:
        try:
            response = await client.get(
                f"https://boards-api.greenhouse.io/v1/boards/{token}/jobs",
                params={"content": "true"},
            )
            response.raise_for_status()
            data = response.json()
            board_response = await client.get(f"https://boards-api.greenhouse.io/v1/boards/{token}")
            board_response.raise_for_status()
            board_company = board_response.json().get("name") or token
            for item in data.get("jobs", []):
                loc = (item.get("location") or {}).get("name") or ""
                text = f"{item.get('title', '')} {item.get('content', '')} {loc}".casefold()
                if query.casefold() not in text and not any(part in text for part in query.casefold().split() if len(part) > 2):
                    continue
                if location and location.casefold() not in {"india", "all"} and location.casefold() not in loc.casefold() and location.casefold() != "remote":
                    continue
                job = _normalize(
                    source="Greenhouse",
                    external_id=item.get("id"),
                    title=item.get("title"),
                    company=board_company,
                    location=loc or "Not specified",
                    description=item.get("content"),
                    url=item.get("absolute_url"),
                    created=item.get("updated_at") or item.get("first_published"),
                )
                if job:
                    jobs.append(job)
                    if len(jobs) >= limit:
                        break
        except Exception as exc:
            errors.append(f"Greenhouse board '{token}': {type(exc).__name__}")
    return jobs, errors


async def _lever(client: httpx.AsyncClient, query: str, location: str, limit: int) -> tuple[list[dict], list[str]]:
    jobs: list[dict] = []
    errors: list[str] = []
    for site_config in LEVER_SITES[:20]:
        site, _, company_label = site_config.partition(":")
        company_label = company_label.strip() or site
        try:
            response = await client.get(f"https://api.lever.co/v0/postings/{site}", params={"mode": "json"})
            response.raise_for_status()
            data = response.json()
            for item in data if isinstance(data, list) else []:
                categories = item.get("categories") or {}
                loc = categories.get("location") or "Not specified"
                text = f"{item.get('text', '')} {item.get('descriptionPlain', '')} {loc}".casefold()
                if query.casefold() not in text and not any(part in text for part in query.casefold().split() if len(part) > 2):
                    continue
                if location and location.casefold() not in {"india", "all"} and location.casefold() not in loc.casefold() and location.casefold() != "remote":
                    continue
                job = _normalize(
                    source="Lever",
                    external_id=item.get("id"),
                    title=item.get("text"),
                    company=company_label,
                    location=loc,
                    description=item.get("descriptionPlain") or item.get("description"),
                    url=item.get("hostedUrl") or item.get("applyUrl"),
                    created=item.get("createdAt"),
                    contract=(categories.get("commitment") or ""),
                )
                if job:
                    jobs.append(job)
                    if len(jobs) >= limit:
                        break
        except Exception as exc:
            errors.append(f"Lever site '{site}': {type(exc).__name__}")
    return jobs, errors


async def search_live_jobs(query: str, location: str = "India", limit: int = 25) -> dict[str, Any]:
    query = (query or "").strip()
    location = (location or "").strip()
    if len(query) < 2:
        raise ValueError("Enter at least two characters for the job search.")
    if len(query) > 120 or len(location) > 120:
        raise ValueError("Search query or location is too long.")

    sources_configured = bool(ADZUNA_APP_ID and ADZUNA_APP_KEY) or bool(JOOBLE_API_KEY) or bool(GREENHOUSE_BOARD_TOKENS) or bool(LEVER_SITES)
    if not sources_configured:
        return {
            "jobs": [],
            "count": 0,
            "sources_used": [],
            "source_errors": [],
            "configuration_required": True,
            "message": "No live job source is configured. Add Jooble India or Adzuna India API credentials, or Greenhouse/Lever company board identifiers, to backend/.env. No demo jobs were returned.",
        }

    errors: list[str] = []
    jobs: list[dict] = []
    async with httpx.AsyncClient(timeout=httpx.Timeout(25.0, connect=8.0), follow_redirects=True) as client:
        if ADZUNA_APP_ID and ADZUNA_APP_KEY:
            try:
                found, error = await _adzuna(client, query, location, limit)
                jobs.extend(found)
                if error:
                    errors.append(error)
            except Exception as exc:
                errors.append(f"Adzuna: {type(exc).__name__}: {str(exc)[:240]}")
        if JOOBLE_API_KEY:
            try:
                found, error = await _jooble(client, query, location, limit)
                jobs.extend(found)
                if error:
                    errors.append(error)
            except Exception as exc:
                errors.append(f"Jooble India: {type(exc).__name__}: {str(exc)[:240]}")
        if GREENHOUSE_BOARD_TOKENS:
            found, source_errors = await _greenhouse(client, query, location, limit)
            jobs.extend(found)
            errors.extend(source_errors)
        if LEVER_SITES:
            found, source_errors = await _lever(client, query, location, limit)
            jobs.extend(found)
            errors.extend(source_errors)

    unique: dict[str, dict] = {}
    for job in jobs:
        key = job["sourceUrl"].split("?")[0].rstrip("/").casefold()
        if key not in unique:
            unique[key] = job
    final_jobs = list(unique.values())[:max(1, min(limit, 75))]
    sources = sorted({job["source"] for job in final_jobs})
    return {
        "jobs": final_jobs,
        "count": len(final_jobs),
        "sources_used": sources,
        "source_errors": errors,
        "configuration_required": False,
        "message": f"Retrieved {len(final_jobs)} live listings." if final_jobs else "No matching live listings were returned by the configured sources.",
    }
