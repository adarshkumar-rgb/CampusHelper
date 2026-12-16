# CampusHelper — Full-stack starter

This starter preserves the supplied CampusHelper React interface and introduces a FastAPI backend. The existing React interface is retained. The backend now stores the complete application state in a database (SQLite by default, PostgreSQL when configured); browser localStorage remains as a fallback.

## Requirements
- Node.js 20.19+ or 22.12+
- Python 3.11+

## 1. Run the frontend (Windows PowerShell)
```powershell
cd frontend
npm install
npm run dev
```
Open http://localhost:5173.

## 2. Run the backend (a second PowerShell window)
```powershell
cd backend
py -3 -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```
Open `backend/.env` and add your Gemini API key to `GEMINI_API_KEY`. Then run:
```powershell
uvicorn app.main:app --reload --port 8000
```
API docs: http://localhost:8000/docs
Health check: http://localhost:8000/api/health

If PowerShell blocks activation, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` in that terminal, then activate again.

## Database persistence

- By default, the backend creates `backend/campushelper.db` using SQLite. No separate database server is required for local testing.
- To use PostgreSQL, create a database named `campushelper` and set `DATABASE_URL` in `backend/.env`, for example:
  ```env
  DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/campushelper
  ```
- On startup, SQLAlchemy creates the starter table automatically. This is suitable for local development; use Alembic migrations before production.
- `GET /api/state/{student_id}` loads saved state and `PUT /api/state/{student_id}` saves it.
- The frontend uses the local demo identity `demo-student`. This is intentionally single-user only: do not expose this API publicly or use it for multiple real students until authentication, authorization, per-user isolation, and migrations are implemented.
- Existing browser localStorage is copied into the database on first launch when the database has no record for `demo-student`.

## Configuration
The frontend calls `http://localhost:8000` by default. To change it, create `frontend/.env.local` with:
```env
VITE_API_BASE_URL=http://localhost:8000
```

## Current status and limitations
- Gemini requests now go through FastAPI; the key is not placed in browser code.
- Resume and interview screens retain their existing local fallback behavior if the API is unavailable.
- Resume upload now sends PDF, DOCX, TXT, and MD files to FastAPI for text extraction (8 MB limit). Gemini can structure the extracted content into profile fields when `GEMINI_API_KEY` is configured. Scanned PDFs are not OCR-processed yet. Review extracted fields before using them.
- Student application state is persisted by the FastAPI backend in SQLite by default; PostgreSQL is supported through `DATABASE_URL`. Browser localStorage remains a fallback.
- The first real LangGraph workflow is implemented: Profile Agent -> Job Finder Agent. The Profile Agent validates supplied profile fields without inferring missing facts; the Job Finder Agent ranks the supplied job catalogue by skill overlap and explicit role/location preferences. The remaining agents shown in the product roadmap are not implemented yet.
- Job listings are seeded demo data, not live vacancies.
- Do not treat the prefilled sample student profile, companies, internships, scores, or application history as real data. Replace them before using the app with personal information.


## First LangGraph workflow

The Agent Activity page's **Run Profile + Job Finder** button calls:
`POST /api/agents/placement-workflow`

The request includes the current profile and the current job catalogue from the browser. The backend executes a LangGraph StateGraph with two nodes:
1. `profile_agent`: summarizes explicit profile data and flags missing sections.
2. `job_finder_agent`: ranks only the supplied listings and explains matched/missing required skills.

The workflow does not fetch live jobs, apply to jobs, or use Gemini. Ranking is deterministic and explainable. The job catalogue is still seeded demo data until a verified job-source integration is added. LangGraph is installed with `pip install -r requirements.txt`.


## Resume Optimizer Agent (Milestone 2)

The Resume Studio's **Generate Tailored Draft** action now calls:
`POST /api/agents/resume-optimizer`

This is a separate LangGraph workflow with an LLM-backed Resume Optimizer node. It sends the selected job description (or custom JD) and the current student profile to Gemini from the backend. The prompt restricts factual claims to profile evidence records with IDs. The backend removes generated bullets and summaries that do not cite valid evidence IDs. The result includes evidence references, supported keywords, an estimated keyword coverage score, and unsupported job requirements.

Requirements:
- `GEMINI_API_KEY` must be set in `backend/.env`.
- LangGraph must be installed using `pip install -r requirements.txt`.
- The student must review the draft and explicitly approve before it is saved as a resume version.
- This is an evidence-reference guardrail, not a mathematical guarantee against all model errors. Students must verify the content before approval.
- If Gemini is unavailable or the API key is missing, the app shows an error and does not create a fabricated fallback resume.


## Live Job Discovery (replaces seeded demo listings)

The Job Discovery screen no longer uses the hardcoded demo vacancies. It calls:
`POST /api/jobs/search` with a role keyword and location.

Supported connectors:
- **Adzuna API**: broad country/location keyword search. Register at https://developer.adzuna.com/ and add `ADZUNA_APP_ID`, `ADZUNA_APP_KEY`, and optionally `ADZUNA_COUNTRY=in` to `backend/.env`.
- **Greenhouse public Job Board API**: add comma-separated board tokens to `GREENHOUSE_BOARD_TOKENS`. A token is the path segment in a company's public `boards.greenhouse.io/<token>` URL.
- **Lever public postings API**: add comma-separated `site-slug:Company Name` entries to `LEVER_SITES` (the company name after the colon is optional). A slug is the path segment in `jobs.lever.co/<site>`.

Greenhouse and Lever connectors search only the company boards you explicitly configure; they are not global job search engines. Adzuna is the broad search connector and requires credentials. Never commit API credentials to Git or expose them in frontend code.

Each normalized listing includes the source, original source URL, retrieval timestamp, posted date when supplied, description, and skills detected from the description. The app deduplicates by canonical source URL. If no source is configured, the API returns an explicit configuration message and an empty list; it does not fall back to fake/demo jobs.

The Job Finder Agent continues to rank only the real listings returned by the connectors. The initial required-skill tags are extracted using a transparent keyword vocabulary; Gemini is not used to invent jobs or URLs. The Resume Optimizer can use Gemini on a selected live job description as before.

To enable broad India searches, configure Adzuna in `backend/.env`, restart FastAPI, then open Job Discovery and click **Fetch Live Jobs**. Example:
```env
ADZUNA_APP_ID=your_app_id
ADZUNA_APP_KEY=your_app_key
ADZUNA_COUNTRY=in
```

For a quick test using a specific employer's ATS board, configure its Greenhouse board token or Lever site slug. The source URL shown on each result opens the original listing. Verify availability and eligibility on the employer's page before applying.


## India-specific live job search

CampusHelper now includes the **Jooble India REST API** connector in addition to Adzuna configured for country `in`.

1. Open the India-specific Jooble API registration page: https://in.jooble.org/api/about
2. Submit the API access form and obtain the key.
3. Add this to `backend/.env` (do not paste the key into ChatGPT or frontend code):

```env
JOOBLE_API_KEY=your_india_jooble_api_key
ADZUNA_COUNTRY=in
```

4. Restart FastAPI, open Job Discovery, search for a role, and choose `India` for a country-wide search or a city such as `Bengaluru`, `Hyderabad`, `Pune`, `Mumbai`, `Delhi`, or `Chennai`.

Jooble's India API accepts a keyword and location and returns job title, company, location, snippet, salary, source, job type, update date and a job link. It requires an API key obtained through its India API portal. Adzuna is also configured for its India country endpoint and requires its own app ID/key. The application shows the provider's link and does not claim a listing is independently verified by CampusHelper.

**Important:** This connector searches Jooble's India index; it does not provide a direct Naukri/LinkedIn/Indeed integration. Those platforms should only be added through an authorized API, licensed feed or employer-approved connection. Do not scrape sites against their terms.


## Milestone 4 — Intelligent Job Matching

After Jooble returns live listings, the frontend submits the student's current profile and those listings to the existing LangGraph placement workflow. The Job Finder Agent now ranks listings using declared skill overlap, project and internship evidence, preferred role, and preferred location. It returns matched/missing skills, evidence signals, priority, and suggested practice areas. Scores are transparent heuristic estimates, not predictions of hiring outcomes.

No profile facts are generated or added. Project and internship descriptions are treated as supporting evidence and are labelled separately from declared skills.


## Milestone 5 — Learning Roadmap Agent

- `POST /api/agents/learning-roadmap` generates a four-week plan from the supplied student profile, job-match missing skills, and interview weaknesses.
- The planner is a deterministic LangGraph node. It does not claim a student has completed a task or holds a credential.
- The frontend Skill Roadmap action calls this backend endpoint; generated milestones are saved through the existing app persistence flow.
- If no verified job gaps or interview weaknesses are supplied, the agent clearly labels its fallback as a general placement-preparation suggestion.


## Milestone 7 — Application Intelligence

The Application Tracker now includes an **Analyze Application Readiness** action on each Kanban card. It calls `POST /api/agents/application-intelligence`, a LangGraph workflow that compares supplied profile skills, linked job requirements, selected resume record and interview practice history. The result is stored with that application in the existing frontend state and includes an explainable readiness score, matched/missing skills, blockers and recommended actions. It is preparation guidance only: it does not predict hiring outcomes or submit applications.
