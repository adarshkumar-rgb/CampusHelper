import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  User,
  Briefcase,
  FileText,
  MessageSquare,
  Map as MapIcon,
  ClipboardList,
  Activity,
  Settings,
  ChevronLeft,
  ChevronRight,
  Play,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  Search,
  Bookmark,
  BookmarkCheck,
  ShieldCheck,
  Clock,
  RefreshCw,
  Plus,
  Trash2,
  Download,
  RotateCcw,
  ExternalLink,
  Copy,
  Check,
  Brain,
  Database,
  Cpu,
  GitBranch,
  Award,
  Target,
  Calendar,
  FileUp,
  Table,
  Kanban,
  Menu,
  X,
  ArrowRight,
  Info,
  Lock,
  Bot,
  Send,
  MessageCircle
} from 'lucide-react';

// ============================================================================
// 1. CONSTANTS & INITIAL DEMO DATA (B.Tech CS Final-Year Student)
// ============================================================================

const STORAGE_KEY = 'campushelper_v1_state';

// Prevent React from receiving raw objects from API traces or older saved runs.
function formatDisplayValue(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

const APPLICATION_STATUSES = [
  'Saved',
  'Preparing',
  'Applied',
  'Assessment',
  'Interview',
  'Offer',
  'Rejected'
];

const INTERVIEW_TOPICS = [
  'Data Structures & Algorithms',
  'Database Management Systems',
  'Operating Systems',
  'Computer Networks',
  'Object-Oriented Programming',
  'Projects & Technical Experience',
  'HR & Behavioral',
  'Role-Specific (Full-Stack / Backend)'
];

const INITIAL_PROFILE = {
  name: 'Aarav Sharma',
  email: 'aarav.sharma@nitb.edu.in',
  phone: '+91 98765 43210',
  university: 'National Institute of Technology, Bengaluru',
  degree: 'B.Tech in Computer Science & Engineering',
  graduationYear: '2027',
  cgpa: '8.74 / 10.0',
  github: 'https://github.com/aaravsharma-dev',
  linkedin: 'https://linkedin.com/in/aaravsharma-cs',
  preferredRoles: ['Software Engineer Intern', 'Full-Stack Developer', 'Backend Engineer'],
  preferredLocations: ['Bengaluru', 'Hyderabad', 'Remote'],
  technicalSkills: [
    'Python', 'JavaScript', 'TypeScript', 'React', 'Node.js',
    'Express.js', 'PostgreSQL', 'MongoDB', 'Git', 'REST APIs',
    'Data Structures', 'Algorithms', 'Tailwind CSS', 'SQL'
  ],
  nonTechnicalSkills: [
    'Problem Solving', 'Technical Communication', 'Agile Teamwork', 'System Debugging'
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'FinTrack — Real-Time Expense & Budget Analytics',
      techStack: 'React, Node.js, PostgreSQL, Express, Tailwind CSS',
      duration: 'Jan 2026 - Apr 2026',
      description: 'Built a full-stack personal finance dashboard with JWT authentication, interactive spending charts, and automated CSV bank statement parsing. Reduced query latency by 38% using PostgreSQL indexing.'
    },
    {
      id: 'proj-2',
      title: 'CodeCollab — Distributed Pair Programming Editor',
      techStack: 'TypeScript, WebSockets, React, MongoDB',
      duration: 'Aug 2025 - Nov 2025',
      description: 'Engineered a real-time collaborative code editor supporting 15+ concurrent users per room with operational transformation and syntax highlighting.'
    }
  ],
  internships: [
    {
      id: 'int-1',
      company: 'CloudScale Systems',
      role: 'Software Engineering Intern',
      duration: 'May 2026 - Jul 2026',
      description: 'Developed 6 RESTful microservices in Node.js and Express for internal telemetry. Wrote unit tests achieving 84% code coverage and collaborated with senior engineers in bi-weekly Agile sprints.'
    }
  ],
  certifications: [
    'Meta Front-End Developer Professional Certificate (Coursera)',
    'SQL & Relational Databases 101 (IBM)'
  ],
  baseResumeFilename: 'Aarav_Sharma_Base_Resume_2026.pdf',
  baseResumeText: `AARAV SHARMA
B.Tech Computer Science & Engineering | NIT Bengaluru | CGPA: 8.74/10.0
GitHub: github.com/aaravsharma-dev | LinkedIn: linkedin.com/in/aaravsharma-cs

SKILLS
Languages: Python, JavaScript, TypeScript, SQL
Frameworks & Tools: React, Node.js, Express.js, Tailwind CSS, PostgreSQL, MongoDB, Git, REST APIs

EXPERIENCE
Software Engineering Intern — CloudScale Systems (May 2026 - Jul 2026)
- Built 6 RESTful microservices in Node.js and Express for internal telemetry pipelines.
- Improved test reliability by writing unit tests achieving 84% code coverage.

PROJECTS
FinTrack — Real-Time Expense & Budget Analytics (React, Node.js, PostgreSQL)
- Designed JWT-authenticated full-stack dashboard with automated CSV parsing.
- Reduced database query latency by 38% through composite PostgreSQL indexing.

CodeCollab — Distributed Pair Programming Editor (TypeScript, WebSockets, React, MongoDB)
- Engineered real-time collaborative editor supporting 15+ concurrent users per session.`
};

const INITIAL_RESUMES = [
  {
    id: 'res-v1',
    version: 'v1',
    title: 'Base Verified Profile Resume',
    targetJobId: null,
    targetRole: 'General Software Engineering',
    approvedAt: '2026-12-08T10:15:00Z',
    keywordCoverage: 76,
    summary: 'Final-year B.Tech CS student at NIT Bengaluru (8.74 CGPA) with hands-on internship experience building Node.js microservices and full-stack React/PostgreSQL applications.',
    tailoredBullets: [
      'Built 6 RESTful microservices in Node.js and Express during internship at CloudScale Systems, achieving 84% unit test coverage.',
      'Reduced PostgreSQL query latency by 38% in FinTrack by designing composite indexes for transaction analytics.',
      'Engineered CodeCollab, a TypeScript/WebSockets collaborative editor supporting 15+ concurrent users.'
    ],
    verifiedClaims: [
      'NIT Bengaluru B.Tech CS, CGPA 8.74/10.0',
      '6 RESTful microservices at CloudScale Systems (84% test coverage)',
      'FinTrack 38% PostgreSQL latency reduction'
    ],
    unsupportedWarnings: []
  }
];

const INITIAL_APPLICATIONS = [
  {
    id: 'app-1',
    jobId: 'job-1',
    company: 'Razorpay',
    role: 'Software Engineer Intern (Backend)',
    location: 'Bengaluru',
    status: 'Interview',
    resumeVersionId: 'res-v1',
    appliedDate: '2026-12-09',
    interviewDate: '2026-12-15 11:00 AM',
    followUpDate: '2026-12-16',
    notes: 'Cleared online DSA assessment (3/3). Technical Round 1 focuses on DBMS indexing, Node.js async internals, and system design.',
    history: [
      { date: '2026-12-08', event: 'Drafted application via Job Finder Agent' },
      { date: '2026-12-09', event: 'HITL Approved: Marked as Applied (Manual portal submission)' },
      { date: '2026-12-11', event: 'Moved to Interview after clearing Online Assessment' }
    ]
  },
  {
    id: 'app-2',
    jobId: 'job-2',
    company: 'Atlassian',
    role: 'Full-Stack Developer (Entry Level)',
    location: 'Bengaluru',
    status: 'Preparing',
    resumeVersionId: 'res-v1',
    appliedDate: '',
    interviewDate: '',
    followUpDate: '2026-12-14',
    notes: 'Need to tailor resume for TypeScript & GraphQL keywords before submitting.',
    history: [
      { date: '2026-12-10', event: 'Created draft from Job Discovery' }
    ]
  },
  {
    id: 'app-3',
    jobId: 'job-3',
    company: 'Swiggy',
    role: 'Frontend Engineer Intern',
    location: 'Bengaluru',
    status: 'Saved',
    resumeVersionId: 'res-v1',
    appliedDate: '',
    interviewDate: '',
    followUpDate: '2026-12-18',
    notes: 'High match score. Review Next.js SSR concepts before applying.',
    history: [
      { date: '2026-12-11', event: 'Bookmarked and saved to tracker' }
    ]
  }
];

const INITIAL_ROADMAP = [
  {
    id: 'rm-1',
    week: 'Week 1 (High Priority)',
    skill: 'Docker & Containerization',
    source: 'Job Gap (Razorpay, CRED, Postman)',
    effort: '6 hrs',
    priority: 'High',
    completed: false,
    tasks: [
      'Write a multi-stage Dockerfile for your FinTrack Node.js + React app',
      'Set up docker-compose with PostgreSQL and Redis locally',
      'Practice common container networking & volume interview questions'
    ]
  },
  {
    id: 'rm-2',
    week: 'Week 1 (High Priority)',
    skill: 'DBMS Indexing & Query Optimization',
    source: 'Interview Critic Weakness',
    effort: '5 hrs',
    priority: 'High',
    completed: true,
    tasks: [
      'Review B+ Tree vs Hash index trade-offs and composite index leftmost prefix rule',
      'Run EXPLAIN ANALYZE on 5 complex SQL joins in PostgreSQL',
      'Revise ACID isolation levels (Read Committed vs Serializable)'
    ]
  },
  {
    id: 'rm-3',
    week: 'Week 2 (Medium Priority)',
    skill: 'Redis Caching & System Design Basics',
    source: 'Job Gap (Razorpay)',
    effort: '5 hrs',
    priority: 'Medium',
    completed: false,
    tasks: [
      'Implement cache-aside pattern with TTL in Node.js',
      'Study cache invalidation, eviction policies (LRU/LFU), and rate limiting'
    ]
  },
  {
    id: 'rm-4',
    week: 'Week 3 (Medium Priority)',
    skill: 'GraphQL & Next.js Fundamentals',
    source: 'Job Gap (Atlassian, Swiggy)',
    effort: '4 hrs',
    priority: 'Medium',
    completed: false,
    tasks: [
      'Build a small GraphQL schema with queries and mutations over Express',
      'Compare SSR, SSG, and CSR rendering strategies in Next.js'
    ]
  }
];

const INITIAL_INTERVIEW_HISTORY = [
  {
    id: 'int-sess-1',
    date: '2026-12-10',
    topic: 'Database Management Systems',
    difficulty: 'Intermediate',
    question: 'Explain how a composite B+ Tree index works in PostgreSQL and when a query might fail to use it.',
    answer: 'A composite index orders rows by the first column, then the second. If you filter only on the second column, PostgreSQL usually does a sequential scan instead of using the index.',
    scores: {
      technicalCorrectness: 8,
      explanationClarity: 8,
      conceptualDepth: 6,
      relevance: 9,
      communicationQuality: 8
    },
    averageScore: 7.8,
    feedback: 'Good grasp of the leftmost prefix rule. To reach a 9+, discuss index-only scans, selectivity, and how range predicates on the leading column restrict index usage on subsequent columns.',
    weakTopics: ['DBMS Index Selectivity', 'B+ Tree Internal Structure']
  }
];

const INITIAL_AGENT_RUNS = [
  {
    id: 'run-104',
    timestamp: '2026-12-12 09:42:10',
    agent: 'Job Finder Agent',
    action: 'Scanned 7 opportunities & deduplicated Razorpay repost',
    status: 'Completed',
    latency: '1.2s',
    details: 'Calculated explainable match scores against verified Profile Memory. Flagged job-7 as duplicate of job-1.'
  },
  {
    id: 'run-103',
    timestamp: '2026-12-11 18:15:22',
    agent: 'Feedback Critic Agent',
    action: 'Evaluated DBMS Mock Interview Response',
    status: 'Completed',
    latency: '2.1s',
    details: 'Scored 7.8/10 across 5 rubrics. Added "DBMS Index Selectivity" to Learning Memory.'
  },
  {
    id: 'run-102',
    timestamp: '2026-12-09 14:20:05',
    agent: 'Application Manager (HITL)',
    action: 'Human Approval Recorded: Mark Razorpay as Applied',
    status: 'Completed',
    latency: '0.1s',
    details: 'User explicitly approved status transition to Applied. External auto-submit disabled per MVP policy.'
  },
  {
    id: 'run-101',
    timestamp: '2026-12-08 10:15:00',
    agent: 'Resume Optimizer Agent',
    action: 'Validated & Saved Base Resume v1',
    status: 'Completed',
    latency: '1.8s',
    details: 'Zero fabricated claims detected. Human approved and saved as res-v1.'
  }
];

const INITIAL_APPROVAL_LOGS = [
  {
    id: 'hitl-1',
    timestamp: '2026-12-08 10:15:00',
    action: 'Save Approved Resume Version',
    target: 'Base Verified Profile Resume (v1)',
    decision: 'Approved',
    note: 'Verified all claims against student profile.'
  },
  {
    id: 'hitl-2',
    timestamp: '2026-12-09 14:20:05',
    action: 'Mark Application as Submitted',
    target: 'Razorpay — Software Engineer Intern (Backend)',
    decision: 'Approved',
    note: 'Student confirmed manual submission on company careers portal.'
  }
];

const INITIAL_LEARNING_MEMORY = {
  weakTopics: [
    { topic: 'DBMS Index Selectivity', count: 2, lastSeen: '2026-12-10', source: 'Interview Critic' },
    { topic: 'Docker & Container Networking', count: 3, lastSeen: '2026-12-11', source: 'Job Skill Gap' },
    { topic: 'Redis Caching Strategies', count: 1, lastSeen: '2026-12-12', source: 'Job Skill Gap' }
  ],
  scoreTrends: [
    { date: 'Dec 06', score: 6.4 },
    { date: 'Dec 08', score: 7.1 },
    { date: 'Dec 10', score: 7.8 }
  ]
};

// ============================================================================
// 2. GEMINI API HELPER (WITH EXPONENTIAL BACKOFF & GRACEFUL FALLBACK)
// ============================================================================

async function callGeminiJSON({ systemPrompt, userPrompt, schema, onRetry }) {
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
  const delays = [1000, 2000];
  let lastError = null;

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      const response = await fetch(`${apiBase}/api/ai/generate-json`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ system_prompt: systemPrompt, user_prompt: userPrompt, response_schema: schema || null })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.detail || `AI service returned HTTP ${response.status}`);
      }
      if (!payload.result || typeof payload.result !== 'object') {
        throw new Error('AI service returned an invalid JSON result');
      }
      return payload.result;
    } catch (err) {
      lastError = err;
      if (attempt < delays.length) {
        if (onRetry) onRetry(attempt + 1, err.message);
        await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
      }
    }
  }
  throw lastError || new Error('AI service request failed');
}

// ============================================================================
// 3. UTILITY FUNCTIONS (MATCHING SCORE, PROFILE COMPLETENESS, READINESS)
// ============================================================================

function calculateJobMatch(job, profile) {
  const studentSkillsLower = new Set([
    ...profile.technicalSkills.map((s) => s.toLowerCase()),
    ...profile.nonTechnicalSkills.map((s) => s.toLowerCase())
  ]);

  const matchedSkills = [];
  const missingSkills = [];

  job.requiredSkills.forEach((req) => {
    const reqLower = req.toLowerCase();
    const isMatch =
      studentSkillsLower.has(reqLower) ||
      Array.from(studentSkillsLower).some(
        (s) => s.includes(reqLower) || reqLower.includes(s)
      );
    if (isMatch) matchedSkills.push(req);
    else missingSkills.push(req);
  });

  const skillRatio =
    job.requiredSkills.length > 0
      ? matchedSkills.length / job.requiredSkills.length
      : 0.5;

  const locationBonus = profile.preferredLocations.some((loc) =>
    job.location.toLowerCase().includes(loc.toLowerCase())
  )
    ? 8
    : 0;

  const roleBonus = profile.preferredRoles.some((r) =>
    job.title.toLowerCase().includes(r.toLowerCase().split(' ')[0])
  )
    ? 7
    : 0;

  const rawScore = Math.round(skillRatio * 85 + locationBonus + roleBonus);
  const score = Math.min(99, Math.max(25, rawScore));

  const explanation = `Matches ${matchedSkills.length}/${job.requiredSkills.length} core skills${
    locationBonus ? `, aligns with preferred location (${job.location})` : ''
  }${roleBonus ? ', and fits your target role' : ''}.`;

  return { score, matchedSkills, missingSkills, explanation };
}

function calculateProfileCompleteness(profile) {
  const checks = [
    { label: 'Personal & Education Details', passed: Boolean(profile.name && profile.university && profile.cgpa) },
    { label: 'Technical Skills (5+)', passed: profile.technicalSkills.length >= 5 },
    { label: 'Projects Documented (1+)', passed: profile.projects.length >= 1 },
    { label: 'Internship / Experience', passed: profile.internships.length >= 1 },
    { label: 'GitHub & LinkedIn Profiles', passed: Boolean(profile.github && profile.linkedin) },
    { label: 'Base Resume Uploaded / Text', passed: Boolean(profile.baseResumeText && profile.baseResumeText.length > 50) }
  ];
  const passedCount = checks.filter((c) => c.passed).length;
  const percentage = Math.round((passedCount / checks.length) * 100);
  return { percentage, checks };
}

function nowTimestamp() {
  const d = new Date();
  return d.toISOString().replace('T', ' ').slice(0, 19);
}

// ============================================================================
// 4. REUSABLE UI COMPONENTS
// ============================================================================

function RadialGauge({ score, size = 132, strokeWidth = 11 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const colorClass =
    score >= 80
      ? 'stroke-emerald-500'
      : score >= 60
      ? 'stroke-indigo-600'
      : 'stroke-amber-500';

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="-rotate-90" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          strokeWidth={strokeWidth}
          className="stroke-slate-100"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`${colorClass} transition-all duration-700`}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-bold text-slate-900">{score}%</span>
        <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Ready</span>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Waiting Approval': 'bg-amber-50 text-amber-700 border-amber-200',
    Retried: 'bg-amber-50 text-amber-700 border-amber-200',
    Failed: 'bg-rose-50 text-rose-700 border-rose-200',
    Saved: 'bg-slate-100 text-slate-700 border-slate-200',
    Preparing: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Applied: 'bg-blue-50 text-blue-700 border-blue-200',
    Assessment: 'bg-purple-50 text-purple-700 border-purple-200',
    Interview: 'bg-amber-50 text-amber-700 border-amber-200',
    Offer: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Rejected: 'bg-rose-50 text-rose-700 border-rose-200'
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${map[status] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
      {status}
    </span>
  );
}

// ============================================================================
// 5. MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // Load persisted state from localStorage
  const loadState = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      // Fallback to defaults
    }
    return null;
  };

  const saved = useMemo(() => loadState(), []);

  // Navigation & Layout State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantInput, setAssistantInput] = useState('');
  const [assistantMessages, setAssistantMessages] = useState([{ id: 'welcome', role: 'assistant', text: 'Hey! I’m your CampusHelper guide. I can answer questions about your placement workspace, find application information, and take you directly to any section. Try “show my applications” or “open interview practice”.' }]);

  // Core Persistent Data State
  const [profile, setProfile] = useState(saved?.profile || INITIAL_PROFILE);
  const [jobs, setJobs] = useState((saved?.jobs || []).filter((job) => job && job.sourceUrl && job.source));
  const [resumes, setResumes] = useState(saved?.resumes || INITIAL_RESUMES);
  const [applications, setApplications] = useState(saved?.applications || INITIAL_APPLICATIONS);
  const [roadmap, setRoadmap] = useState(saved?.roadmap || INITIAL_ROADMAP);
  const [interviewHistory, setInterviewHistory] = useState(saved?.interviewHistory || INITIAL_INTERVIEW_HISTORY);
  const [learningMemory, setLearningMemory] = useState(saved?.learningMemory || INITIAL_LEARNING_MEMORY);
  const [agentRuns, setAgentRuns] = useState(saved?.agentRuns || INITIAL_AGENT_RUNS);
  const [approvalLogs, setApprovalLogs] = useState(saved?.approvalLogs || INITIAL_APPROVAL_LOGS);

  const [dbReady, setDbReady] = useState(false);
  const [dbStatus, setDbStatus] = useState('Connecting to database…');
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
  const studentId = 'demo-student'; // Single-user local demo identity; replace with authenticated user ID before multi-user deployment.

  // Cross-section contextual state
  const [selectedJobIdForResume, setSelectedJobIdForResume] = useState('');
  const [toast, setToast] = useState(null);

  // Persist to localStorage on any state change
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          profile,
          jobs,
          resumes,
          applications,
          roadmap,
          interviewHistory,
          learningMemory,
          agentRuns,
          approvalLogs
        })
      );
    } catch (e) {
      // Ignore storage quota errors
    }
  }, [profile, jobs, resumes, applications, roadmap, interviewHistory, learningMemory, agentRuns, approvalLogs]);

  // Hydrate from the API on startup. Existing localStorage data seeds a new database record once.
  useEffect(() => {
    let cancelled = false;
    const localSnapshot = {
      profile, jobs, resumes, applications, roadmap, interviewHistory,
      learningMemory, agentRuns, approvalLogs
    };
    (async () => {
      try {
        const response = await fetch(`${apiBase}/api/state/${studentId}`);
        if (!response.ok) throw new Error(`Database read failed (${response.status})`);
        const result = await response.json();
        if (cancelled) return;
        if (result.state && typeof result.state === 'object') {
          const state = result.state;
          if (state.profile) setProfile(state.profile);
          if (state.jobs) setJobs(state.jobs.filter((job) => job && job.sourceUrl && job.source));
          if (state.resumes) setResumes(state.resumes);
          if (state.applications) setApplications(state.applications);
          if (state.roadmap) setRoadmap(state.roadmap);
          if (state.interviewHistory) setInterviewHistory(state.interviewHistory);
          if (state.learningMemory) setLearningMemory(state.learningMemory);
          if (state.agentRuns) setAgentRuns(state.agentRuns);
          if (state.approvalLogs) setApprovalLogs(state.approvalLogs);
          setDbStatus('Connected · data loaded');
        } else {
          const seedResponse = await fetch(`${apiBase}/api/state/${studentId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ state: localSnapshot })
          });
          if (!seedResponse.ok) throw new Error(`Database initialization failed (${seedResponse.status})`);
          if (!cancelled) setDbStatus('Connected · local data backed up');
        }
        if (!cancelled) setDbReady(true);
      } catch (error) {
        if (!cancelled) {
          setDbStatus('Offline · using browser storage');
          console.error('CampusHelper database connection:', error);
        }
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Save all persistent app state to the backend after edits (debounced).
  useEffect(() => {
    if (!dbReady) return;
    const snapshot = {
      profile, jobs, resumes, applications, roadmap, interviewHistory,
      learningMemory, agentRuns, approvalLogs
    };
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`${apiBase}/api/state/${studentId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ state: snapshot })
        });
        if (!response.ok) throw new Error(`Database save failed (${response.status})`);
        setDbStatus('Connected · all changes saved');
      } catch (error) {
        setDbStatus('Save failed · browser copy retained');
        console.error('CampusHelper database save:', error);
      }
    }, 700);
    return () => clearTimeout(timer);
  }, [dbReady, profile, jobs, resumes, applications, roadmap, interviewHistory, learningMemory, agentRuns, approvalLogs]);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const logAgentRun = (agent, action, status = 'Completed', latency = '1.1s', details = '') => {
    const newRun = {
      id: `run-${Math.floor(100 + Math.random() * 900)}`,
      timestamp: nowTimestamp(),
      agent,
      action,
      status,
      latency,
      details
    };
    setAgentRuns((prev) => [newRun, ...prev]);
    return newRun;
  };

  const logApproval = (action, target, decision = 'Approved', note = '') => {
    const entry = {
      id: `hitl-${Date.now()}`,
      timestamp: nowTimestamp(),
      action,
      target,
      decision,
      note
    };
    setApprovalLogs((prev) => [entry, ...prev]);
  };

  // Derived Metrics
  const profileCheck = useMemo(() => calculateProfileCompleteness(profile), [profile]);

  const enrichedJobs = useMemo(
    () =>
      jobs.map((job) => ({
        ...job,
        match: calculateJobMatch(job, profile)
      })),
    [jobs, profile]
  );

  const readinessBreakdown = useMemo(() => {
    const profileScore = profileCheck.percentage;
    const resumeScore = Math.min(100, 50 + resumes.length * 18);
    const avgInterview =
      interviewHistory.length > 0
        ? Math.round(
            (interviewHistory.reduce((acc, s) => acc + s.averageScore, 0) /
              interviewHistory.length) *
              10
          )
        : 60;
    const completedRoadmap = roadmap.filter((r) => r.completed).length;
    const skillScore =
      roadmap.length > 0
        ? Math.round(45 + (completedRoadmap / roadmap.length) * 55)
        : 70;
    const overall = Math.round(
      profileScore * 0.25 + resumeScore * 0.25 + avgInterview * 0.25 + skillScore * 0.25
    );
    return { overall, profileScore, resumeScore, interviewScore: avgInterview, skillScore };
  }, [profileCheck, resumes, interviewHistory, roadmap]);

  const navItems = [
    { id: 'dashboard', label: 'Overview Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'Student Profile', icon: User },
    { id: 'jobs', label: 'Job Discovery', icon: Briefcase },
    { id: 'resume', label: 'Resume Studio', icon: FileText },
    { id: 'interview', label: 'Interview Practice', icon: MessageSquare },
    { id: 'roadmap', label: 'Skill Roadmap', icon: MapIcon },
    { id: 'applications', label: 'Application Tracker', icon: ClipboardList },
    { id: 'agents', label: 'Agent Activity', icon: Activity },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  // Quick workflow trigger from top bar
  const handleQuickWorkflow = () => {
    setActiveTab('agents');
    showToast('Opened LangGraph Orchestrator — click "Run Profile + Job Finder" to execute.', 'info');
  };

  const handleAssistantSubmit = (event) => {
    event?.preventDefault?.();
    const raw = assistantInput.trim();
    if (!raw) return;
    const q = raw.toLowerCase();
    const userMessage = { id: `u-${Date.now()}`, role: 'user', text: raw };
    let reply = '';
    let actionTab = null;

    const routes = [
      { keys: ['dashboard', 'overview', 'home'], tab: 'dashboard', label: 'Overview Dashboard' },
      { keys: ['profile', 'student details', 'my details'], tab: 'profile', label: 'Student Profile' },
      { keys: ['job', 'jobs', 'job discovery', 'opportunities', 'find job'], tab: 'jobs', label: 'Job Discovery' },
      { keys: ['resume', 'cv'], tab: 'resume', label: 'Resume Studio' },
      { keys: ['interview', 'mock interview', 'practice'], tab: 'interview', label: 'Interview Practice' },
      { keys: ['roadmap', 'learning', 'skill plan', 'skills'], tab: 'roadmap', label: 'Skill Roadmap' },
      { keys: ['application', 'applications', 'tracker', 'applied'], tab: 'applications', label: 'Application Tracker' },
      { keys: ['agent', 'workflow', 'orchestration'], tab: 'agents', label: 'Agent Activity' },
      { keys: ['setting', 'preferences'], tab: 'settings', label: 'Settings' }
    ];
    const route = routes.find((r) => r.keys.some((key) => q.includes(key)));

    if (/how many|count|number of/.test(q) && /application/.test(q)) {
      const counts = applications.reduce((acc, item) => { acc[item.status] = (acc[item.status] || 0) + 1; return acc; }, {});
      reply = `You currently have ${applications.length} tracked application${applications.length === 1 ? '' : 's'}. ${Object.entries(counts).map(([status, count]) => `${status}: ${count}`).join(' · ') || 'No status entries yet.'}`;
      actionTab = 'applications';
    } else if (/show|list|which|status|details/.test(q) && /application|applied|interview/.test(q)) {
      const filtered = applications.filter((item) => {
        if (q.includes('interview')) return item.status === 'Interview' || Boolean(item.interviewDate);
        if (q.includes('applied')) return item.status === 'Applied';
        if (q.includes('offer')) return item.status === 'Offer';
        return true;
      });
      reply = filtered.length ? `Here are ${filtered.length} matching application${filtered.length === 1 ? '' : 's'}: ${filtered.slice(0, 6).map((item) => `${item.company} — ${item.role} (${item.status})`).join('; ')}${filtered.length > 6 ? '; and more' : ''}.` : 'I couldn’t find any applications matching that filter yet. You can add or review entries in the Application Tracker.';
      actionTab = 'applications';
    } else if (/how many|count|number of/.test(q) && /job|opportunit/.test(q)) {
      reply = `There are ${jobs.length} live job listing${jobs.length === 1 ? '' : 's'} in your workspace, including ${jobs.filter((j) => j.match?.score >= 70).length} strong matches (70%+).`;
      actionTab = 'jobs';
    } else if (/readiness|ready for placement|placement score/.test(q)) {
      reply = `Your current placement-readiness estimate is ${readinessBreakdown.overall}%. It combines profile completeness (${readinessBreakdown.profileScore}%), resume activity (${readinessBreakdown.resumeScore}%), interview performance (${readinessBreakdown.interviewScore}%), and learning progress (${readinessBreakdown.skillScore}%).`;
      actionTab = 'dashboard';
    } else if (/roadmap|learning progress|completed task/.test(q)) {
      const done = roadmap.filter((task) => task.completed).length;
      reply = `Your roadmap has ${roadmap.length} task${roadmap.length === 1 ? '' : 's'}, with ${done} completed. Open the Skill Roadmap to review priorities and continue your plan.`;
      actionTab = 'roadmap';
    } else if (/what should i do|next step|what next|recommend/.test(q)) {
      if (!profileCheck.percentage || profileCheck.percentage < 100) { reply = `A good next step is to complete your student profile (${profileCheck.percentage}% complete). A stronger profile improves job matching and resume tailoring.`; actionTab = 'profile'; }
      else if (!jobs.length) { reply = 'Next, discover live opportunities that match your target roles and skills.'; actionTab = 'jobs'; }
      else if (!roadmap.length) { reply = 'Generate a learning roadmap from your job skill gaps and interview weak topics.'; actionTab = 'roadmap'; }
      else { reply = 'Review your strongest job matches, tailor a resume for one role, and practice an interview based on its requirements.'; actionTab = 'jobs'; }
    } else if (route) {
      actionTab = route.tab;
      reply = `I can take you to ${route.label}. Use the button below to open it. ${route.tab === 'resume' ? 'Resume Studio helps tailor and review your resume.' : route.tab === 'interview' ? 'Interview Practice generates questions and evaluates your answers.' : route.tab === 'jobs' ? 'Job Discovery finds opportunities and compares them with your skills.' : route.tab === 'applications' ? 'Application Tracker stores your application stages and notes.' : 'This section contains the tools and information for that part of your placement journey.'}`;
    } else if (/help|what can you do|commands/.test(q)) {
      reply = 'I can navigate to Dashboard, Profile, Job Discovery, Resume Studio, Interview Practice, Skill Roadmap, Application Tracker, Agent Activity and Settings. I can also summarize your application counts, list interviews, count live jobs, report readiness and suggest a next step.';
    } else {
      reply = 'I can help with CampusHelper navigation and information already in your workspace. Try asking “how many applications do I have?”, “show interview applications”, “what is my readiness score?”, “what should I do next?”, or name a section to open it. For open-ended career or technical questions, use the relevant AI agent module.';
    }

    setAssistantMessages((prev) => [...prev, userMessage, { id: `a-${Date.now()}`, role: 'assistant', text: reply, actionTab }]);
    setAssistantInput('');
  };

  const openAssistantRoute = (tab) => {
    setActiveTab(tab);
    setAssistantOpen(false);
    setMobileMenuOpen(false);
  };

  const handleResetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setProfile(INITIAL_PROFILE);
    setJobs([]);
    setResumes(INITIAL_RESUMES);
    setApplications(INITIAL_APPLICATIONS);
    setRoadmap(INITIAL_ROADMAP);
    setInterviewHistory(INITIAL_INTERVIEW_HISTORY);
    setLearningMemory(INITIAL_LEARNING_MEMORY);
    setAgentRuns(INITIAL_AGENT_RUNS);
    setApprovalLogs(INITIAL_APPROVAL_LOGS);
    showToast('Demo data has been reset to initial state.', 'success');
  };

  return (
    <div className="app-shell min-h-screen bg-slate-50 text-slate-900 flex flex-col md:flex-row font-sans">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`app-sidebar fixed md:sticky top-0 left-0 z-50 h-screen bg-white border-r border-slate-200 flex flex-col transition-all duration-200 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shrink-0 shadow-sm">
              <Brain className="w-5 h-5" />
            </div>
            {!sidebarCollapsed && (
              <div className="truncate">
                <h1 className="font-bold text-slate-900 text-base leading-tight">CampusHelper</h1>
                <p className="text-[11px] text-indigo-600 font-medium">Multi-Agent Career AI</p>
                <p className={`text-[10px] mt-1 ${dbStatus.includes('Offline') || dbStatus.includes('failed') ? 'text-rose-600' : 'text-emerald-600'}`}>
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-current mr-1" />
                  {dbStatus}
                </p>
              </div>
            )}
          </div>
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden md:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            title="Toggle Sidebar"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Bottom LangGraph Status Indicator */}
        {!sidebarCollapsed && (
          <div className="p-3 m-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              LangGraph Active
            </div>
            <p className="text-[11px] text-slate-500 mt-1">3 Agents • Approval Gate ON</p>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Status Bar */}
        <header className="app-topbar sticky top-0 z-30 h-16 bg-white/90 backdrop-blur border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center">
                {profile.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-slate-900 leading-none">{profile.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{profile.degree.split(' in ')[0]} • {profile.graduationYear}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Placement Readiness Badge */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-semibold text-emerald-800">
                Readiness: {readinessBreakdown.overall}%
              </span>
            </div>

            {/* Quick Run Agent Workflow Button */}
            <button
              onClick={handleQuickWorkflow}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-medium shadow-sm transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Run Agent Workflow</span>
            </button>
          </div>
        </header>

        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-sm animate-fade-in">
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : toast.type === 'warning' ? (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        )}

        {/* Active Section View */}
        <main className="app-main flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              readiness={readinessBreakdown}
              jobs={enrichedJobs}
              applications={applications}
              roadmap={roadmap}
              agentRuns={agentRuns}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              profile={profile}
              setProfile={setProfile}
              profileCheck={profileCheck}
              logAgentRun={logAgentRun}
              showToast={showToast}
            />
          )}

          {activeTab === 'jobs' && (
            <JobDiscoveryView
              profile={profile}
              jobs={enrichedJobs}
              setJobs={setJobs}
              applications={applications}
              setApplications={setApplications}
              resumes={resumes}
              onOptimizeResume={(jobId) => {
                setSelectedJobIdForResume(jobId);
                setActiveTab('resume');
              }}
              logAgentRun={logAgentRun}
              showToast={showToast}
              apiBase={apiBase}
            />
          )}

          {activeTab === 'resume' && (
            <ResumeStudioView
              profile={profile}
              jobs={enrichedJobs}
              selectedJobId={selectedJobIdForResume}
              setSelectedJobId={setSelectedJobIdForResume}
              resumes={resumes}
              setResumes={setResumes}
              logAgentRun={logAgentRun}
              logApproval={logApproval}
              showToast={showToast}
              apiBase={apiBase}
            />
          )}

          {activeTab === 'interview' && (
            <InterviewPracticeView
              profile={profile}
              apiBase={apiBase}
              interviewHistory={interviewHistory}
              setInterviewHistory={setInterviewHistory}
              learningMemory={learningMemory}
              setLearningMemory={setLearningMemory}
              roadmap={roadmap}
              setRoadmap={setRoadmap}
              logAgentRun={logAgentRun}
              showToast={showToast}
            />
          )}

          {activeTab === 'roadmap' && (
            <SkillRoadmapView
              profile={profile}
              jobs={enrichedJobs}
              roadmap={roadmap}
              setRoadmap={setRoadmap}
              learningMemory={learningMemory}
              interviewHistory={interviewHistory}
              logAgentRun={logAgentRun}
              showToast={showToast}
              apiBase={apiBase}
            />
          )}

          {activeTab === 'applications' && (
            <ApplicationTrackerView
              applications={applications}
              setApplications={setApplications}
              resumes={resumes}
              profile={profile}
              jobs={enrichedJobs}
              interviewHistory={interviewHistory}
              learningMemory={learningMemory}
              apiBase={apiBase}
              logAgentRun={logAgentRun}
              logApproval={logApproval}
              showToast={showToast}
            />
          )}

          {activeTab === 'agents' && (
            <AgentActivityView
              profile={profile}
              jobs={enrichedJobs}
              applications={applications}
              interviewHistory={interviewHistory}
              learningMemory={learningMemory}
              agentRuns={agentRuns}
              logAgentRun={logAgentRun}
              logApproval={logApproval}
              showToast={showToast}
              apiBase={apiBase}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              profile={profile}
              learningMemory={learningMemory}
              applications={applications}
              resumes={resumes}
              approvalLogs={approvalLogs}
              onReset={handleResetDemoData}
              showToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Floating CampusHelper assistant: app-aware Q&A and navigation */}
      {assistantOpen && (
        <section className="fixed bottom-24 right-4 sm:right-6 z-[70] w-[min(92vw,390px)] h-[min(72vh,600px)] bg-white rounded-2xl border border-indigo-100 shadow-2xl flex flex-col overflow-hidden" aria-label="CampusHelper chat assistant">
          <div className="px-4 py-3 bg-gradient-to-r from-indigo-700 to-violet-600 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center"><Bot className="w-5 h-5" /></div>
              <div><p className="font-semibold text-sm">CampusHelper Guide</p><p className="text-[11px] text-indigo-100">Navigation · Applications · Progress</p></div>
            </div>
            <button type="button" onClick={() => setAssistantOpen(false)} className="p-2 rounded-lg hover:bg-white/15" aria-label="Close assistant"><X className="w-4 h-4" /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-slate-50">
            {assistantMessages.map((message) => (
              <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${message.role === 'user' ? 'bg-indigo-600 text-white rounded-br-md' : 'bg-white text-slate-700 border border-slate-200 rounded-bl-md shadow-sm'}`}>
                  <p className="whitespace-pre-wrap">{message.text}</p>
                  {message.actionTab && (
                    <button type="button" onClick={() => openAssistantRoute(message.actionTab)} className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-3 py-1.5 text-xs font-semibold">Open section <ArrowRight className="w-3.5 h-3.5" /></button>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="px-3 pt-2 pb-1 bg-white border-t border-slate-100">
            <div className="flex gap-1.5 overflow-x-auto pb-2">
              {['Show my applications', 'My readiness score', 'What should I do next?'].map((suggestion) => (
                <button key={suggestion} type="button" onClick={() => { setAssistantInput(suggestion); }} className="shrink-0 text-[11px] px-2.5 py-1.5 rounded-full border border-indigo-100 text-indigo-700 hover:bg-indigo-50">{suggestion}</button>
              ))}
            </div>
            <form onSubmit={handleAssistantSubmit} className="flex items-center gap-2 pb-2">
              <input value={assistantInput} onChange={(e) => setAssistantInput(e.target.value)} placeholder="Ask or navigate…" className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" aria-label="Message CampusHelper" />
              <button type="submit" disabled={!assistantInput.trim()} className="shrink-0 w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 disabled:opacity-40" aria-label="Send message"><Send className="w-4 h-4" /></button>
            </form>
          </div>
        </section>
      )}
      <button type="button" onClick={() => setAssistantOpen((open) => !open)} className="fixed bottom-5 right-5 sm:right-6 z-[71] group flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-700 to-violet-600 text-white px-4 py-3 shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all" aria-label="Open CampusHelper assistant">
        {assistantOpen ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
        <span className="text-sm font-semibold">{assistantOpen ? 'Close' : 'Ask CampusHelper'}</span>
        {!assistantOpen && <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white animate-pulse" />}
      </button>
    </div>
  );
}

// ============================================================================
// 6. SECTION 1: OVERVIEW DASHBOARD
// ============================================================================

function DashboardView({ readiness, jobs, applications, roadmap, agentRuns, setActiveTab }) {
  const highMatchJobs = jobs.filter((j) => !j.isDuplicate && j.match.score >= 70).length;
  const activeApps = applications.filter((a) => !['Rejected', 'Offer'].includes(a.status)).length;
  const upcomingInterviews = applications.filter((a) => a.interviewDate).length;
  const completedTasks = roadmap.filter((r) => r.completed).length;
  const roadmapPct = roadmap.length ? Math.round((completedTasks / roadmap.length) * 100) : 0;
  // Gamification is derived from existing tracked activity; no synthetic streaks or stored scores.
  const careerXp = completedTasks * 100 + applications.length * 60 + highMatchJobs * 40 + agentRuns.length * 15;
  const careerLevel = Math.floor(careerXp / 500) + 1;
  const levelProgress = Math.round((careerXp % 500) / 5);
  const quests = [
    { title: 'Discover opportunities', detail: 'Find roles that fit your skills', done: jobs.length > 0, tab: 'jobs', reward: '40 XP', icon: Briefcase },
    { title: 'Build your learning path', detail: 'Generate a focused skill roadmap', done: roadmap.length > 0, tab: 'roadmap', reward: '60 XP', icon: Target },
    { title: 'Complete a skill milestone', detail: 'Turn preparation into progress', done: completedTasks > 0, tab: 'roadmap', reward: '100 XP', icon: CheckCircle2 },
    { title: 'Activate your AI team', detail: 'Run an agent workflow', done: agentRuns.length > 0, tab: 'agents', reward: '15 XP', icon: Sparkles }
  ];
  const completedQuests = quests.filter((quest) => quest.done).length;

  return (
    <div className="dashboard-view space-y-6">
      <div className="career-hero relative overflow-hidden rounded-3xl p-6 sm:p-8 text-white">
        <div className="career-hero-orb career-hero-orb-one" />
        <div className="career-hero-orb career-hero-orb-two" />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.35fr_.65fr] gap-7 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-amber-200" /> YOUR CAREER QUEST
            </div>
            <h2 className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Level up your placement journey.</h2>
            <p className="mt-2 max-w-xl text-sm text-indigo-100">Every completed milestone, tracked application and agent run moves your preparation forward.</p>
            <div className="mt-6 max-w-lg">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-indigo-100">
                <span>LEVEL {careerLevel} · CAREER BUILDER</span>
                <span>{careerXp % 500} / 500 XP to next level</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-white/15 ring-1 ring-white/15">
                <div className="xp-progress-fill h-full rounded-full bg-gradient-to-r from-amber-300 via-yellow-200 to-white" style={{ width: `${levelProgress}%` }} />
              </div>
              <p className="mt-2 text-[11px] text-indigo-200">{careerXp.toLocaleString()} Career XP · calculated from your existing activity</p>
            </div>
          </div>
          <div className="flex items-center justify-center lg:justify-end">
            <div className="level-emblem relative flex h-36 w-36 items-center justify-center rounded-full border border-white/25 bg-white/10 shadow-2xl backdrop-blur-md">
              <div className="absolute inset-2 rounded-full border border-dashed border-amber-200/60" />
              <div className="text-center">
                <Award className="mx-auto h-9 w-9 text-amber-200" />
                <div className="mt-1 text-4xl font-black">{careerLevel}</div>
                <div className="text-[10px] font-bold uppercase tracking-[.2em] text-indigo-100">Your Level</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="quest-panel rounded-2xl border border-indigo-100 bg-white p-5 sm:p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="section-eyebrow">PROGRESS THAT FEELS GOOD</p>
            <h3 className="text-lg font-extrabold text-slate-900">Daily questboard</h3>
            <p className="mt-1 text-xs text-slate-500">Small actions build placement momentum. Complete a quest by using the feature.</p>
          </div>
          <div className="rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700">{completedQuests}/{quests.length} quests active</div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {quests.map((quest, index) => {
            const QuestIcon = quest.icon;
            return (
              <button key={quest.title} onClick={() => setActiveTab(quest.tab)} className={`quest-card group rounded-xl border p-4 text-left ${quest.done ? 'quest-done border-emerald-200 bg-emerald-50/60' : 'border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50/50'}`}>
                <div className="flex items-start justify-between gap-2">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${quest.done ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-indigo-600 shadow-sm'}`}><QuestIcon className="h-4 w-4" /></span>
                  <span className={`text-[10px] font-extrabold ${quest.done ? 'text-emerald-700' : 'text-indigo-600'}`}>{quest.done ? 'COMPLETED' : `+${quest.reward}`}</span>
                </div>
                <p className="mt-3 text-sm font-bold text-slate-900">{quest.title}</p>
                <p className="mt-1 min-h-8 text-xs text-slate-500">{quest.detail}</p>
                <div className="mt-3 flex items-center justify-between text-[11px] font-semibold">
                  <span className={quest.done ? 'text-emerald-700' : 'text-slate-500'}>{quest.done ? 'Quest cleared' : 'Continue quest'}</span>
                  {quest.done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <ArrowRight className="h-4 w-4 text-indigo-500 transition-transform group-hover:translate-x-1" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="dashboard-heading">
        <p className="section-eyebrow">YOUR CAREER COMMAND CENTER</p>
        <h2 className="text-2xl font-bold text-slate-900">Placement Readiness Overview</h2>
        <p className="text-sm text-slate-500 mt-1">
          Coordinated by 6 specialized LangGraph agents with persistent memory and human-in-the-loop controls.
        </p>
      </div>

      {/* Top Grid: Readiness Gauge + KPI Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Readiness Score Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row items-center gap-6">
          <RadialGauge score={readiness.overall} />
          <div className="flex-1 w-full space-y-3">
            <h3 className="font-semibold text-slate-900 text-sm">Readiness Breakdown</h3>
            {[
              { label: 'Profile Verified', val: readiness.profileScore, color: 'bg-indigo-600' },
              { label: 'Resume Tailoring', val: readiness.resumeScore, color: 'bg-emerald-500' },
              { label: 'Interview Avg', val: readiness.interviewScore, color: 'bg-amber-500' },
              { label: 'Skill Roadmap', val: readiness.skillScore, color: 'bg-blue-500' }
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600">{item.label}</span>
                  <span className="font-semibold text-slate-800">{item.val}%</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.val}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div
            onClick={() => setActiveTab('jobs')}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-indigo-300 cursor-pointer transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Matched Opportunities</span>
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600"><Briefcase className="w-4 h-4" /></div>
            </div>
            <p className="text-3xl font-bold text-slate-900 mt-3">{highMatchJobs}</p>
            <p className="text-xs text-emerald-600 font-medium mt-1">70%+ match score (deduplicated)</p>
          </div>

          <div
            onClick={() => setActiveTab('applications')}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-indigo-300 cursor-pointer transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Applications</span>
              <div className="p-2 rounded-xl bg-blue-50 text-blue-600"><ClipboardList className="w-4 h-4" /></div>
            </div>
            <p className="text-3xl font-bold text-slate-900 mt-3">{activeApps}</p>
            <p className="text-xs text-slate-500 mt-1">{applications.length} total tracked across 7 stages</p>
          </div>

          <div
            onClick={() => setActiveTab('interview')}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-indigo-300 cursor-pointer transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Upcoming Interviews</span>
              <div className="p-2 rounded-xl bg-amber-50 text-amber-600"><Calendar className="w-4 h-4" /></div>
            </div>
            <p className="text-3xl font-bold text-slate-900 mt-3">{upcomingInterviews}</p>
            <p className="text-xs text-amber-600 font-medium mt-1">Next: Razorpay Tech Round 1</p>
          </div>

          <div
            onClick={() => setActiveTab('roadmap')}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-indigo-300 cursor-pointer transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Skill Roadmap Progress</span>
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600"><Target className="w-4 h-4" /></div>
            </div>
            <p className="text-3xl font-bold text-slate-900 mt-3">{roadmapPct}%</p>
            <p className="text-xs text-slate-500 mt-1">{completedTasks} of {roadmap.length} milestones completed</p>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Agent Runs + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-600" />
              Recent Agent Execution History
            </h3>
            <button
              onClick={() => setActiveTab('agents')}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              View Orchestrator →
            </button>
          </div>
          <div className="space-y-3">
            {agentRuns.slice(0, 5).map((run) => (
              <div key={run.id} className="flex items-start justify-between gap-4 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-indigo-700">{run.agent}</span>
                    <span className="text-[11px] text-slate-400">• {run.timestamp}</span>
                  </div>
                  <p className="text-sm font-medium text-slate-800 mt-0.5">{run.action}</p>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">{formatDisplayValue(run.details)}</p>
                </div>
                <div className="shrink-0 flex flex-col items-end gap-1">
                  <StatusBadge status={run.status} />
                  <span className="text-[11px] text-slate-400">{run.latency}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              Quick Agent Actions
            </h3>
            <div className="space-y-2.5">
              {[
                { label: 'Optimize Resume for Razorpay', desc: 'Zero-fabrication Gemini draft + HITL', tab: 'resume' },
                { label: 'Start Adaptive Mock Interview', desc: 'DSA, DBMS, OS & Critic evaluation', tab: 'interview' },
                { label: 'Explore Matched Internships', desc: 'Explainable skill-gap scoring', tab: 'jobs' },
                { label: 'Update Learning Roadmap', desc: 'Sync weak topics into weekly plan', tab: 'roadmap' }
              ].map((act) => (
                <button
                  key={act.label}
                  onClick={() => setActiveTab(act.tab)}
                  className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all flex items-center justify-between group"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800 group-hover:text-indigo-700">{act.label}</p>
                    <p className="text-xs text-slate-500">{act.desc}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600" />
                </button>
              ))}
            </div>
          </div>
          <div className="mt-5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
            <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>Human-in-the-Loop active: Resumes and application submissions always require your explicit approval.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 7. SECTION 2: STUDENT PROFILE (PROFILE AGENT)
// ============================================================================

function ProfileView({ profile, setProfile, profileCheck, logAgentRun, showToast }) {
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
  const [newTechSkill, setNewTechSkill] = useState('');
  const [newSoftSkill, setNewSoftSkill] = useState('');
  const [newProject, setNewProject] = useState({ title: '', techStack: '', duration: '', description: '' });
  const [showAddProject, setShowAddProject] = useState(false);
  const [resumeStatus, setResumeStatus] = useState('');
  const [resumeError, setResumeError] = useState('');
  const [isParsingResume, setIsParsingResume] = useState(false);
  const [resumeAnalysisStatus, setResumeAnalysisStatus] = useState('');

  const handleFieldChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const addSkill = (type, value, clearFn) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (profile[type].some((s) => s.toLowerCase() === trimmed.toLowerCase())) return;
    setProfile((prev) => ({ ...prev, [type]: [...prev[type], trimmed] }));
    clearFn('');
    logAgentRun('Profile Agent', `Added verified skill: ${trimmed}`, 'Completed', '0.2s', 'Updated Profile Memory.');
  };

  const removeSkill = (type, skill) => {
    setProfile((prev) => ({ ...prev, [type]: prev[type].filter((s) => s !== skill) }));
  };

  const handleAddProject = () => {
    if (!newProject.title.trim()) return;
    setProfile((prev) => ({
      ...prev,
      projects: [{ id: `proj-${Date.now()}`, ...newProject }, ...prev.projects]
    }));
    setNewProject({ title: '', techStack: '', duration: '', description: '' });
    setShowAddProject(false);
    logAgentRun('Profile Agent', `Added verified project: ${newProject.title}`, 'Completed', '0.3s', 'Project indexed in Profile Memory.');
    showToast('Project added to verified profile.', 'success');
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const allowed = /\.(pdf|docx|txt|md)$/i.test(file.name);
    if (!allowed) { setResumeError('Please upload a PDF, DOCX, TXT, or MD file.'); return; }
    if (file.size > 8 * 1024 * 1024) { setResumeError('File is larger than 8 MB.'); return; }

    setIsParsingResume(true);
    setResumeError('');
    setResumeStatus('Uploading resume…');
    setResumeAnalysisStatus('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      setResumeStatus('Extracting text from your document…');
      const response = await fetch(`${apiBase}/api/resume/parse`, { method: 'POST', body: formData });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || 'Resume extraction failed.');

      setProfile((prev) => ({ ...prev, baseResumeFilename: result.filename, baseResumeText: result.extracted_text }));
      setResumeAnalysisStatus(result.analysis_status);
      if (result.profile) {
        const parsed = result.profile;
        const scalarFields = ['name', 'email', 'phone', 'university', 'degree', 'graduationYear', 'cgpa', 'github', 'linkedin'];
        setProfile((prev) => {
          const next = { ...prev, baseResumeFilename: result.filename, baseResumeText: result.extracted_text };
          // Replace demo factual data with extracted facts. Missing facts stay blank, never inherited from the fictional seed profile.
          scalarFields.forEach((key) => { next[key] = typeof parsed[key] === 'string' ? parsed[key].trim() : ''; });
          ['technicalSkills', 'nonTechnicalSkills', 'certifications'].forEach((key) => {
            next[key] = Array.isArray(parsed[key]) ? [...new Set(parsed[key].filter((v) => typeof v === 'string' && v.trim()))] : [];
          });
          next.projects = Array.isArray(parsed.projects) ? parsed.projects.map((p, i) => ({ id: `resume-project-${Date.now()}-${i}`, title: p.title || '', techStack: p.techStack || '', duration: p.duration || '', description: p.description || '' })).filter((p) => p.title) : [];
          next.internships = Array.isArray(parsed.internships) ? parsed.internships.map((item, i) => ({ id: `resume-internship-${Date.now()}-${i}`, company: item.company || '', role: item.role || '', duration: item.duration || '', description: item.description || '' })).filter((item) => item.company || item.role) : [];
          return next;
        });
        setResumeStatus(`Extracted ${result.character_count.toLocaleString()} characters and analyzed the resume. Review the populated fields before relying on them.`);
        logAgentRun('Profile Agent', `Extracted and analyzed resume: ${file.name}`, 'Completed', 'API', 'Document text extracted; candidate fields populated for manual verification.');
        showToast('Resume extracted and analyzed. Please review the profile fields.', 'success');
      } else {
        setResumeStatus(`Extracted ${result.character_count.toLocaleString()} characters. ${result.message}`);
        logAgentRun('Profile Agent', `Extracted resume text: ${file.name}`, 'Completed', 'API', 'Text extracted; AI analysis is not configured.');
        showToast('Resume text extracted. AI analysis needs a Gemini API key.', 'info');
      }
    } catch (error) {
      setResumeError(error.message || 'Could not process this resume.');
      setResumeStatus('');
      showToast(error.message || 'Resume processing failed.', 'error');
    } finally {
      setIsParsingResume(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Student Profile (Verified Source of Truth)</h2>
          <p className="text-sm text-slate-500 mt-1">
            All downstream agents (Job Finder, Resume Optimizer, Interviewer) strictly reference this verified profile.
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 shadow-sm">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <div>
            <p className="text-xs text-slate-500">Profile Completeness</p>
            <p className="text-sm font-bold text-slate-900">{profileCheck.percentage}% Verified</p>
          </div>
        </div>
      </div>

      {/* Profile Agent Validation Checklist */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-indigo-600" />
          Profile Agent Validation Checklist
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {profileCheck.checks.map((c) => (
            <div
              key={c.label}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border ${
                c.passed
                  ? 'bg-emerald-50/70 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              {c.passed ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />}
              <span>{c.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal & Education */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="font-semibold text-slate-900">Personal & Education Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: 'Full Name', key: 'name' },
              { label: 'Email', key: 'email' },
              { label: 'University', key: 'university' },
              { label: 'Degree', key: 'degree' },
              { label: 'Graduation Year', key: 'graduationYear' },
              { label: 'CGPA', key: 'cgpa' },
              { label: 'GitHub URL', key: 'github' },
              { label: 'LinkedIn URL', key: 'linkedin' }
            ].map((f) => (
              <div key={f.key}>
                <label className="block text-xs font-medium text-slate-500 mb-1">{f.label}</label>
                <input
                  type="text"
                  value={profile[f.key]}
                  onChange={(e) => handleFieldChange(f.key, e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Skills */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div>
            <h3 className="font-semibold text-slate-900 mb-2">Technical Skills</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              {profile.technicalSkills.map((skill) => (
                <span key={skill} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
                  {skill}
                  <button onClick={() => removeSkill('technicalSkills', skill)} className="hover:text-rose-600">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add technical skill (e.g., Docker, Redis)..."
                value={newTechSkill}
                onChange={(e) => setNewTechSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addSkill('technicalSkills', newTechSkill, setNewTechSkill)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={() => addSkill('technicalSkills', newTechSkill, setNewTechSkill)}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
              >
                Add
              </button>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-slate-900 mb-2">Non-Technical Skills</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              {profile.nonTechnicalSkills.map((skill) => (
                <span key={skill} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                  {skill}
                  <button onClick={() => removeSkill('nonTechnicalSkills', skill)} className="hover:text-rose-600">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add soft skill..."
                value={newSoftSkill}
                onChange={(e) => setNewSoftSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addSkill('nonTechnicalSkills', newSoftSkill, setNewSoftSkill)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={() => addSkill('nonTechnicalSkills', newSoftSkill, setNewSoftSkill)}
                className="px-3.5 py-2 rounded-xl bg-slate-800 text-white text-sm font-medium hover:bg-slate-900"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Projects & Internships */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Verified Projects</h3>
            <button
              onClick={() => setShowAddProject(!showAddProject)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              <Plus className="w-4 h-4" /> Add Project
            </button>
          </div>

          {showAddProject && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <input
                type="text"
                placeholder="Project Title"
                value={newProject.title}
                onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Tech Stack"
                  value={newProject.techStack}
                  onChange={(e) => setNewProject({ ...newProject, techStack: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  placeholder="Duration"
                  value={newProject.duration}
                  onChange={(e) => setNewProject({ ...newProject, duration: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Impact & description..."
                value={newProject.description}
                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
              <button
                onClick={handleAddProject}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
              >
                Save Project
              </button>
            </div>
          )}

          <div className="space-y-3">
            {profile.projects.map((p) => (
              <div key={p.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-semibold text-sm text-slate-900">{p.title}</h4>
                    <p className="text-xs text-indigo-600 font-medium">{p.techStack} • {p.duration}</p>
                  </div>
                  <button
                    onClick={() => setProfile((prev) => ({ ...prev, projects: prev.projects.filter((x) => x.id !== p.id) }))}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{p.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Base Resume Document */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-900">Base Resume Document</h3>
              <p className="text-xs text-slate-500">Current file: {profile.baseResumeFilename}</p>
            </div>
            <label className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold ${isParsingResume ? 'bg-slate-100 text-slate-400 cursor-wait' : 'bg-indigo-50 text-indigo-700 cursor-pointer hover:bg-indigo-100'}`}>
              {isParsingResume ? <RefreshCw className="w-4 h-4 animate-spin" /> : <FileUp className="w-4 h-4" />}
              {isParsingResume ? 'Processing…' : 'Upload Resume'}
              <input type="file" accept=".pdf,.docx,.txt,.md" onChange={handleFileUpload} disabled={isParsingResume} className="hidden" />
            </label>
          </div>
          <p className="text-[11px] text-slate-500">Supported: PDF, DOCX, TXT, MD · Maximum 8 MB. Scanned PDFs need OCR, which is not enabled yet.</p>
          {isParsingResume && (
            <div className="flex items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-sm text-indigo-800">
              <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
              <div><p className="font-semibold">Reading your resume</p><p className="text-xs">{resumeStatus || 'Sending document to the parser…'}</p></div>
            </div>
          )}
          {!isParsingResume && resumeStatus && (
            <div className={`rounded-xl border p-3 text-xs ${resumeAnalysisStatus === 'completed' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-amber-200 bg-amber-50 text-amber-800'}`}>{resumeStatus}</div>
          )}
          {resumeError && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{resumeError}</div>}
          <textarea
            rows={10}
            value={profile.baseResumeText}
            onChange={(e) => handleFieldChange('baseResumeText', e.target.value)}
            className="w-full p-3 rounded-xl border border-slate-200 text-xs font-mono text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 8. SECTION 3: JOB DISCOVERY (JOB FINDER AGENT)
// ============================================================================

function JobDiscoveryView({
  profile,
  jobs,
  setJobs,
  applications,
  setApplications,
  resumes,
  onOptimizeResume,
  logAgentRun,
  showToast,
  apiBase
}) {
  const [search, setSearch] = useState('software engineer intern');
  const [locationFilter, setLocationFilter] = useState('India');
  const [isSearchingLive, setIsSearchingLive] = useState(false);
  const [liveSearchMessage, setLiveSearchMessage] = useState('');
  const [liveSearchError, setLiveSearchError] = useState('');
  const [liveSources, setLiveSources] = useState([]);
  const [minMatch, setMinMatch] = useState(0);
  const [hideDuplicates, setHideDuplicates] = useState(false);

  const filteredJobs = useMemo(() => {
    return jobs
      .filter((j) => {
        if (hideDuplicates && j.isDuplicate) return false;
        if (locationFilter !== 'All' && !j.location.toLowerCase().includes(locationFilter.toLowerCase())) return false;
        if (j.match.score < minMatch) return false;
        const q = search.toLowerCase().trim();
        if (!q) return true;
        const haystack = `${j.title} ${j.company} ${j.description || ''} ${(j.requiredSkills || []).join(' ')}`.toLowerCase();
        return q.split(/\s+/).some((term) => term.length > 1 && haystack.includes(term));
      })
      .sort((a, b) => b.match.score - a.match.score);
  }, [jobs, search, locationFilter, minMatch, hideDuplicates]);

  const searchLiveJobs = async () => {
    if (search.trim().length < 2) {
      setLiveSearchError('Enter at least two characters to search.');
      return;
    }
    setIsSearchingLive(true);
    setLiveSearchError('');
    setLiveSearchMessage('');
    try {
      const response = await fetch(`${apiBase}/api/jobs/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: search.trim(),
          location: locationFilter === 'All' ? 'India' : locationFilter,
          limit: 30
        })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.detail || `Live job search failed (${response.status})`);
      if (payload.configuration_required) {
        setJobs([]);
        setLiveSearchError(payload.message || 'Configure a live job source in backend/.env.');
        setLiveSources([]);
        return;
      }
      const liveJobs = payload.jobs || [];
      setLiveSources(payload.sources_used || []);
      if ((payload.source_errors || []).length) {
        setLiveSearchError(payload.source_errors.join(' | '));
      }
      if (!liveJobs.length) {
        setJobs([]);
        setLiveSearchMessage(payload.message || 'No matching live jobs found.');
        showToast('No matching live jobs found. Try another keyword or location.', 'warning');
      } else {
        setLiveSearchMessage(`${liveJobs.length} live listings retrieved. Analyzing fit against your profile…`);
        const matchResponse = await fetch(`${apiBase}/api/agents/placement-workflow`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profile, jobs: liveJobs })
        });
        const matchPayload = await matchResponse.json().catch(() => ({}));
        if (!matchResponse.ok) throw new Error(matchPayload.detail || `Job matching failed (${matchResponse.status})`);
        const ranked = matchPayload.job_finder_agent?.ranked_jobs || [];
        const byId = new Map(ranked.map((item) => [item.id, item]));
        const enriched = liveJobs.map((job) => {
          const match = byId.get(String(job.id));
          return {
            ...job,
            match: match ? {
              score: match.match_score,
              agentMatch: true,
              matchedSkills: match.matched_skills || [],
              missingSkills: match.missing_skills || [],
              projectSupportedSkills: match.project_supported_skills || [],
              internshipSupportedSkills: match.internship_supported_skills || [],
              priority: match.priority,
              explanation: (match.match_reasons || []).join(' · ') || 'Limited profile evidence available.'
            } : {
              score: 0, matchedSkills: [], missingSkills: job.requiredSkills || [],
              projectSupportedSkills: [], internshipSupportedSkills: [],
              priority: 'Explore', explanation: 'Could not calculate a match for this listing.'
            }
          };
        });
        setJobs(enriched);
        setLiveSearchMessage(`${liveJobs.length} live listings retrieved and ranked against your profile.`);
        showToast(`Retrieved and matched ${liveJobs.length} live jobs.`, 'success');
      }
    } catch (error) {
      setLiveSearchError(error.message || 'Could not retrieve live jobs.');
      setJobs([]);
    } finally {
      setIsSearchingLive(false);
    }
  };

  const toggleBookmark = (jobId) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, bookmarked: !j.bookmarked } : j))
    );
  };

  const handleDraftApplication = (job) => {
    const exists = applications.some((a) => a.jobId === job.id);
    if (exists) {
      showToast(`Application draft for ${job.company} already exists in Tracker.`, 'warning');
      return;
    }
    const newApp = {
      id: `app-${Date.now()}`,
      jobId: job.id,
      company: job.company,
      role: job.title,
      location: job.location,
      status: 'Preparing',
      resumeVersionId: resumes[0]?.id || '',
      appliedDate: '',
      interviewDate: '',
      followUpDate: '',
      notes: `Auto-drafted by Job Finder Agent. Match Score: ${job.match.score}%. Missing skills: ${job.match.missingSkills.join(', ') || 'None'}.`,
      history: [{ date: nowTimestamp().slice(0, 10), event: 'Application draft created from Job Discovery' }]
    };
    setApplications((prev) => [newApp, ...prev]);
    logAgentRun('Job Finder Agent', `Created application draft for ${job.company}`, 'Completed', '0.4s', `Role: ${job.title}`);
    showToast(`Drafted application for ${job.company} in Application Tracker!`, 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Intelligent Job Discovery</h2>
        <p className="text-sm text-slate-500 mt-1">
          Search live Jooble India vacancies. Each listing is ranked against your declared skills, projects, internships and job preferences; scores are explainable estimates, not hiring predictions.
        </p>
      </div>

      {/* Search & Filters Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search role, company, or skill (e.g. React, Python)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
        >
          <option value="India">All India</option>
          <option value="Bengaluru">Bengaluru</option>
          <option value="Hyderabad">Hyderabad</option>
          <option value="Pune">Pune</option>
          <option value="Mumbai">Mumbai</option>
          <option value="Delhi">Delhi NCR</option>
          <option value="Chennai">Chennai</option>
          <option value="Remote">Remote</option>
          <option value="All">All Locations</option>
        </select>
        <select
          value={minMatch}
          onChange={(e) => setMinMatch(Number(e.target.value))}
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
        >
          <option value={0}>Any Match Score</option>
          <option value={60}>60%+ Match</option>
          <option value={75}>75%+ Match</option>
        </select>
        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer px-2">
          <input
            type="checkbox"
            checked={hideDuplicates}
            onChange={(e) => setHideDuplicates(e.target.checked)}
            className="rounded text-indigo-600"
          />
          Hide Duplicates
        </label>
        <button
          onClick={searchLiveJobs}
          disabled={isSearchingLive}
          className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
        >
          {isSearchingLive ? 'Fetching live jobs…' : 'Fetch Live Jobs'}
        </button>
      </div>

      {(liveSearchMessage || liveSearchError || liveSources.length > 0) && (
        <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs space-y-1">
          {liveSearchMessage && <p className="text-emerald-700 font-medium">{liveSearchMessage}</p>}
          {liveSources.length > 0 && <p className="text-slate-600">Sources: {liveSources.join(', ')}</p>}
          {liveSearchError && <p className="text-amber-700">{liveSearchError}</p>}
        </div>
      )}

      {/* Job Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredJobs.length === 0 ? (
          <div className="lg:col-span-2 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Briefcase className="w-9 h-9 text-slate-300 mx-auto mb-3" />
            <h3 className="font-semibold text-slate-800">No live job listings loaded</h3>
            <p className="text-sm text-slate-500 mt-1">Configure a live source in backend/.env, then search for a role and location.</p>
          </div>
        ) : filteredJobs.map((job) => (
          <div
            key={job.id}
            className={`bg-white rounded-2xl border p-5 shadow-sm flex flex-col justify-between ${
              job.isDuplicate ? 'border-amber-300 bg-amber-50/20' : 'border-slate-200'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-slate-900 text-base">{job.title}</h3>
                    {job.isDuplicate && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-300">
                        Duplicate Detected
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-indigo-600 mt-0.5">
                    {job.company} • {job.location} • {job.stipend}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">{job.experience} • Posted {job.posted}</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Source: {job.source || 'Unknown'} {job.retrievedAt ? `• Retrieved ${new Date(job.retrievedAt).toLocaleString()}` : ''}
                  </p>
                  {job.sourceUrl && (
                    <a href={job.sourceUrl} target="_blank" rel="noreferrer" className="inline-block text-xs text-indigo-600 hover:underline mt-1">
                      View original listing ↗
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div
                    className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${
                      job.match.score >= 75
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : job.match.score >= 55
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {job.match.score}% Match
                  </div>
                  <button
                    onClick={() => toggleBookmark(job.id)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
                    title="Bookmark"
                  >
                    {job.bookmarked ? (
                      <BookmarkCheck className="w-5 h-5 text-indigo-600" />
                    ) : (
                      <Bookmark className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-600 mt-3 leading-relaxed">{job.description}</p>

              {/* Explainable Match Breakdown */}
              <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-slate-600 font-medium">{job.match.explanation}</p>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${job.match.priority === 'High' ? 'bg-emerald-100 text-emerald-700' : job.match.priority === 'Medium' ? 'bg-indigo-100 text-indigo-700' : 'bg-amber-100 text-amber-700'}`}>{job.match.priority || 'Explore'} Priority</span>
                  </div>
                  {(job.match.projectSupportedSkills?.length > 0 || job.match.internshipSupportedSkills?.length > 0) && (
                    <p className="text-[11px] text-slate-500">Evidence also found in {[
                      job.match.projectSupportedSkills?.length ? 'projects' : '',
                      job.match.internshipSupportedSkills?.length ? 'internships' : ''
                    ].filter(Boolean).join(' and ')}.</p>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                  {job.match.matchedSkills.map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-100 text-emerald-800">
                      ✓ {s}
                    </span>
                  ))}
                  {job.match.missingSkills.map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-100 text-amber-800">
                      + Missing: {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2.5">
              <button
                onClick={() => onOptimizeResume(job.id)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Optimize Resume
              </button>
              <button
                onClick={() => handleDraftApplication(job)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Draft Application
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 9. SECTION 4: RESUME STUDIO (RESUME OPTIMIZER AGENT + GEMINI + HITL)
// ============================================================================

function ResumeStudioView({
  profile,
  jobs,
  selectedJobId,
  setSelectedJobId,
  resumes,
  setResumes,
  logAgentRun,
  logApproval,
  showToast,
  apiBase
}) {
  const [customJD, setCustomJD] = useState('');
  const [useCustomJD, setUseCustomJD] = useState(false);
  const [subTab, setSubTab] = useState('draft');
  const [isGenerating, setIsGenerating] = useState(false);
  const [draft, setDraft] = useState(null);
  const [apiError, setApiError] = useState(null);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [approvalTitle, setApprovalTitle] = useState('');

  const selectedJob = jobs.find((j) => j.id === selectedJobId) || jobs[0];

  const handleGenerateDraft = async () => {
    setIsGenerating(true);
    setApiError(null);
    setDraft(null);
    const startTime = Date.now();

    if (!useCustomJD && !selectedJob) {
      setIsGenerating(false);
      setApiError('No live job selected. Choose a live listing or switch to Custom Job Description.');
      return;
    }
    const targetRole = useCustomJD ? 'Custom Job Description' : `${selectedJob.company} — ${selectedJob.title}`;
    const jdText = useCustomJD
      ? customJD
      : `${selectedJob.title} at ${selectedJob.company}. Required Skills: ${(selectedJob.requiredSkills || []).join(', ')}. ${selectedJob.description || ''}`;

    try {
      const response = await fetch(`${apiBase}/api/agents/resume-optimizer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile: {
            name: profile.name,
            degree: profile.degree,
            university: profile.university,
            cgpa: profile.cgpa,
            graduationYear: profile.graduationYear,
            technicalSkills: profile.technicalSkills,
            nonTechnicalSkills: profile.nonTechnicalSkills,
            projects: profile.projects,
            internships: profile.internships,
            certifications: profile.certifications,
            summary: profile.summary
          },
          job_description: jdText,
          target_role: targetRole
        })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.detail || `Resume Optimizer failed (${response.status})`);

      const result = {
        ...payload,
        targetRole,
        targetJobId: useCustomJD ? null : selectedJob.id,
        keywordCoverage: payload.keywordCoverage || 0,
        tailoredBullets: Array.isArray(payload.tailoredBullets) ? payload.tailoredBullets : [],
        verifiedClaims: Array.isArray(payload.verifiedClaims) ? payload.verifiedClaims : [],
        unsupportedWarnings: Array.isArray(payload.unsupportedWarnings) ? payload.unsupportedWarnings : []
      };
      setDraft(result);
      setApprovalTitle(`${targetRole} — Tailored Resume`);
      const latency = `${((Date.now() - startTime) / 1000).toFixed(1)}s`;
      logAgentRun(
        'Resume Optimizer Agent',
        `LangGraph generated evidence-backed draft for ${targetRole}`,
        'Waiting Approval',
        latency,
        `Evidence-linked bullets: ${result.tailoredBullets.length}. Keyword coverage estimate: ${result.keywordCoverage}%.`
      );
      showToast('Draft generated. Review evidence and approve before saving.', 'success');
    } catch (err) {
      setApiError(err.message || 'Resume optimization failed. No draft was saved.');
      logAgentRun('Resume Optimizer Agent', 'Resume optimization request failed', 'Failed', `${((Date.now() - startTime) / 1000).toFixed(1)}s`, err.message || 'Unknown error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleApproveAndSave = () => {
    if (!draft) return;
    const nextVersion = `v${resumes.length + 1}`;
    const savedResume = {
      id: `res-${nextVersion}-${Date.now()}`,
      version: nextVersion,
      title: approvalTitle || `${draft.targetRole} (${nextVersion})`,
      targetJobId: draft.targetJobId,
      targetRole: draft.targetRole,
      approvedAt: nowTimestamp(),
      keywordCoverage: draft.keywordCoverage,
      summary: draft.summary,
      tailoredBullets: draft.tailoredBullets,
      verifiedClaims: draft.verifiedClaims,
      unsupportedWarnings: draft.unsupportedWarnings,
      matchedKeywords: draft.matchedKeywords || [],
      summaryEvidenceRefs: draft.summaryEvidenceRefs || [],
      bulletEvidence: draft.bulletEvidence || [],
      evidenceRecords: draft.evidenceRecords || []
    };
    setResumes((prev) => [savedResume, ...prev]);
    logApproval('Save Approved Resume Version', `${savedResume.title} (${nextVersion})`, 'Approved', 'Student verified zero-fabrication audit.');
    logAgentRun('Resume Optimizer Agent', `Saved Approved Resume ${nextVersion}`, 'Completed', '0.1s', `Linked to ${draft.targetRole}.`);
    setShowApprovalModal(false);
    setSubTab('versions');
    showToast(`Approved and saved as ${nextVersion}!`, 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Resume Studio (Zero-Fabrication Optimizer)</h2>
        <p className="text-sm text-slate-500 mt-1">
          Tailors your resume to any job description using ONLY verified profile evidence, with mandatory HITL approval before saving.
        </p>
      </div>

      {/* Job Selector & Trigger */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setUseCustomJD(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${!useCustomJD ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Select Discovered Job
            </button>
            <button
              onClick={() => setUseCustomJD(true)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${useCustomJD ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Paste Custom JD
            </button>
          </div>

          <button
            onClick={handleGenerateDraft}
            disabled={isGenerating || (useCustomJD && !customJD.trim())}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold shadow-sm"
          >
            {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {isGenerating ? 'Optimizing via Gemini...' : 'Generate Tailored Draft'}
          </button>
        </div>

        {!useCustomJD ? (
          <select
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
          >
            {jobs.filter((j) => !j.isDuplicate).map((j) => (
              <option key={j.id} value={j.id}>
                {j.company} — {j.title} ({j.match.score}% Match)
              </option>
            ))}
          </select>
        ) : (
          <textarea
            rows={4}
            placeholder="Paste any job description here..."
            value={customJD}
            onChange={(e) => setCustomJD(e.target.value)}
            className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50"
          />
        )}

        {apiError && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center justify-between">
            <span>{apiError}</span>
            <button onClick={handleGenerateDraft} className="font-semibold underline">Retry Live API</button>
          </div>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        {[
          { id: 'draft', label: 'Tailored Draft' },
          { id: 'audit', label: 'Factuality & Keyword Audit' },
          { id: 'versions', label: `Saved Approved Versions (${resumes.length})` }
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
              subTab === t.id
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {subTab === 'draft' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          {!draft ? (
            <div className="text-center py-12 text-slate-400">
              <FileText className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm font-medium text-slate-600">No active draft yet</p>
              <p className="text-xs mt-1">Select a job above and click "Generate Tailored Draft" to run the Resume Optimizer Agent.</p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Unapproved Draft</span>
                  <h3 className="text-lg font-bold text-slate-900">{draft.targetRole}</h3>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                    Keyword Coverage: {draft.keywordCoverage}%
                  </span>
                  <button
                    onClick={() => setShowApprovalModal(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Approve & Save Version (HITL)
                  </button>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Tailored Professional Summary</h4>
                <p className="text-sm text-slate-800 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">{draft.summary || 'No evidence-backed summary could be generated.'}</p>
                {draft.summaryEvidenceRefs?.length > 0 && (
                  <p className="text-[10px] text-slate-500 mt-1">Evidence: {draft.summaryEvidenceRefs.join(', ')}</p>
                )}
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Tailored Impact Bullets</h4>
                <ul className="space-y-2">
                  {draft.tailoredBullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-800 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="flex-1">
                        {b}
                        {draft.bulletEvidence?.[i]?.evidenceRefs?.length > 0 && (
                          <span className="block text-[10px] text-slate-500 mt-1">
                            Evidence: {draft.bulletEvidence[i].evidenceRefs.join(', ')}
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === 'audit' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          {!draft ? (
            <p className="text-sm text-slate-500 text-center py-8">Generate a draft first to inspect the Factual Claim Validation audit.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-2">
                <h4 className="text-sm font-bold text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Verified Claims (Matched to Profile)
                </h4>
                <ul className="space-y-1.5 text-xs text-emerald-800">
                  {draft.verifiedClaims.map((c, i) => (
                    <li key={i}>• {c}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 md:col-span-2">
                <h4 className="text-sm font-bold text-slate-900">Evidence reference audit</h4>
                <p className="text-xs text-slate-600">Each generated bullet must cite at least one profile evidence ID. Bullets without valid evidence references are discarded by the backend.</p>
                <p className="text-xs text-slate-700">Supported keywords: {(draft.matchedKeywords || []).join(', ') || 'None returned'}</p>
                <p className="text-[10px] text-slate-500">Model: {draft.model || 'Not reported'} · Engine: LangGraph</p>
              </div>
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
                <h4 className="text-sm font-bold text-amber-900 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Missing JD Requirements (Not Fabricated)
                </h4>
                {draft.unsupportedWarnings.length === 0 ? (
                  <p className="text-xs text-amber-800">All major JD requirements are supported by your verified profile!</p>
                ) : (
                  <ul className="space-y-1.5 text-xs text-amber-800">
                    {draft.unsupportedWarnings.map((w, i) => (
                      <li key={i}>• {w}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === 'versions' && (
        <div className="space-y-3">
          {resumes.map((res) => (
            <div key={res.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700 text-xs font-bold">{res.version}</span>
                  <h4 className="font-bold text-slate-900 text-sm">{res.title}</h4>
                  <StatusBadge status="Approved" />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Target: {res.targetRole} • Approved: {res.approvedAt} • Coverage: {res.keywordCoverage}%
                </p>
                <p className="text-xs text-slate-600 mt-2 line-clamp-2">{res.summary}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* HITL Approval Modal */}
      {showApprovalModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-2.5 text-amber-700">
              <ShieldCheck className="w-6 h-6 text-amber-600" />
              <h3 className="font-bold text-lg text-slate-900">Human-in-the-Loop Approval</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Please confirm that you have reviewed the tailored summary and bullet points for factual accuracy. Saving this version records an auditable approval timestamp.
            </p>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Version Label</label>
              <input
                type="text"
                value={approvalTitle}
                onChange={(e) => setApprovalTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowApprovalModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleApproveAndSave}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                Confirm & Save Version
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 10. SECTION 5: INTERVIEW PRACTICE (INTERVIEW AGENT + FEEDBACK CRITIC)
// ============================================================================

function InterviewPracticeView({
  profile,
  apiBase,
  interviewHistory,
  setInterviewHistory,
  learningMemory,
  setLearningMemory,
  roadmap,
  setRoadmap,
  logAgentRun,
  showToast
}) {
  const [topic, setTopic] = useState(INTERVIEW_TOPICS[0]);
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [currentQuestion, setCurrentQuestion] = useState(
    'Given an array of integers and a target sum, how would you find two numbers that add up to the target in O(n) time? Explain edge cases and space complexity.'
  );
  const [answer, setAnswer] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [latestEval, setLatestEval] = useState(null);

  const generateNextQuestion = async (selectedTopic = topic, nextDiff = difficulty) => {
    setIsLoading(true);
    setLatestEval(null);
    setAnswer('');
    try {
      const response = await fetch(`${apiBase}/api/agents/interview-question`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile, topic: selectedTopic, difficulty: nextDiff,
          weak_topics: (learningMemory.weakTopics || []).map((w) => w.topic).filter(Boolean)
        })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.detail || `Interview question failed (${response.status})`);
      const q = payload.interview || {};
      setCurrentQuestion(q.question);
      logAgentRun('Interview Preparation Agent', `Generated ${nextDiff} question (${selectedTopic})`, 'Completed', 'Backend', (q.hint || 'Adapted using learning memory.') + (q.follow_up ? ` Follow-up: ${q.follow_up}` : ''));
    } catch (e) {
      showToast(e.message || 'Could not generate an interview question. Check backend and Gemini configuration.', 'error');
      logAgentRun('Interview Preparation Agent', 'Question generation failed', 'Failed', 'Backend', e.message || 'Request failed');
    } finally { setIsLoading(false); }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) return;
    setIsLoading(true);
    const startTime = Date.now();
    try {
      const response = await fetch(`${apiBase}/api/agents/interview-evaluate`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, question: currentQuestion, answer })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.detail || `Interview evaluation failed (${response.status})`);
      const res = payload.evaluation || {};
      const session = {
        id: `int-sess-${Date.now()}`, date: nowTimestamp().slice(0, 10), topic, difficulty,
        question: currentQuestion, answer, scores: res.scores || {},
        averageScore: Number(res.averageScore || 0), feedback: res.feedback || '',
        weakTopics: res.weakTopics || [], modelAnswerOutline: res.modelAnswerOutline || [],
        followUpQuestion: res.followUpQuestion || ''
      };
      setLatestEval(session);
      setInterviewHistory((prev) => [session, ...prev]);
      if (res.recommendedNextDifficulty) setDifficulty(res.recommendedNextDifficulty);
      if (session.weakTopics.length > 0) {
        setLearningMemory((prev) => {
          const updatedWeak = [...(prev.weakTopics || [])];
          session.weakTopics.forEach((wt) => {
            const idx = updatedWeak.findIndex((x) => x.topic.toLowerCase() === wt.toLowerCase());
            if (idx >= 0) updatedWeak[idx] = { ...updatedWeak[idx], count: updatedWeak[idx].count + 1, lastSeen: session.date };
            else updatedWeak.unshift({ topic: wt, count: 1, lastSeen: session.date, source: 'Feedback Critic Agent' });
          });
          return { ...prev, weakTopics: updatedWeak, scoreTrends: [...(prev.scoreTrends || []), { date: session.date.slice(5), score: session.averageScore }].slice(-8) };
        });
      }
      logAgentRun('Feedback Critic Agent', `Evaluated ${topic} answer (${session.averageScore}/10)`, 'Completed', `${((Date.now()-startTime)/1000).toFixed(1)}s`, session.weakTopics.length ? `Detected: ${session.weakTopics.join(', ')}` : 'No recurring weakness identified.');
      showToast(`Interview answer evaluated: ${session.averageScore}/10. Learning Memory updated.`, 'success');
    } catch (err) {
      showToast(err.message || 'Evaluation failed. Check backend and Gemini configuration.', 'error');
      logAgentRun('Feedback Critic Agent', 'Answer evaluation failed', 'Failed', `${((Date.now()-startTime)/1000).toFixed(1)}s`, err.message || 'Request failed');
    } finally { setIsLoading(false); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Adaptive Mock Interview & Critic</h2>
        <p className="text-sm text-slate-500 mt-1">
          The Interview Agent adapts difficulty based on your answers, while the Feedback Critic scores 5 rubrics and updates Learning Memory.
        </p>
      </div>

      {/* Topic & Difficulty Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              generateNextQuestion(e.target.value, difficulty);
            }}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-medium bg-slate-50"
          >
            {INTERVIEW_TOPICS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <span className="px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200">
            Difficulty: {difficulty}
          </span>
        </div>
        <button
          onClick={() => generateNextQuestion(topic, difficulty)}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          New Adaptive Question
        </button>
      </div>

      {/* Active Interview Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-100">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">Interview Agent asks:</span>
            <p className="text-base font-semibold text-slate-900 mt-1 leading-relaxed">{currentQuestion}</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Your Answer</label>
            <textarea
              rows={5}
              placeholder="Explain your approach, complexity, and edge cases clearly..."
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleSubmitAnswer}
              disabled={isLoading || !answer.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold shadow-sm"
            >
              {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Submit for Critic Evaluation
            </button>
          </div>

          {/* Structured Critic Evaluation */}
          {latestEval && (
            <div className="mt-4 pt-5 border-t border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-900 flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-600" />
                  Feedback Critic Evaluation
                </h4>
                <span className="px-3 py-1 rounded-full bg-indigo-600 text-white text-sm font-bold">
                  {latestEval.averageScore} / 10
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {[
                  { label: 'Correctness', val: latestEval.scores.technicalCorrectness },
                  { label: 'Clarity', val: latestEval.scores.explanationClarity },
                  { label: 'Depth', val: latestEval.scores.conceptualDepth },
                  { label: 'Relevance', val: latestEval.scores.relevance },
                  { label: 'Comm.', val: latestEval.scores.communicationQuality }
                ].map((r) => (
                  <div key={r.label} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
                    <p className="text-[11px] text-slate-500">{r.label}</p>
                    <p className="text-lg font-bold text-slate-900">{r.val}</p>
                  </div>
                ))}
              </div>

              <p className="text-sm text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                {latestEval.feedback}
              </p>
              {latestEval.modelAnswerOutline?.length > 0 && (
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5">
                  <h5 className="text-xs font-bold text-indigo-800 mb-2">Strong answer checklist</h5>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">{latestEval.modelAnswerOutline.map((point, i) => <li key={i}>{point}</li>)}</ul>
                </div>
              )}
              {latestEval.followUpQuestion && <p className="text-sm text-slate-700"><strong>Follow-up:</strong> {latestEval.followUpQuestion}</p>}

              {latestEval.weakTopics.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-amber-700">Added to Learning Memory:</span>
                  {latestEval.weakTopics.map((wt) => (
                    <span key={wt} className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                      {wt}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Past Interview Sessions */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="font-semibold text-slate-900 text-sm">Episodic Interview History</h3>
          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {interviewHistory.map((sess) => (
              <div key={sess.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-700 truncate">{sess.topic}</span>
                  <span className="text-xs font-bold text-emerald-700">{sess.averageScore}/10</span>
                </div>
                <p className="text-xs text-slate-600 line-clamp-2">{sess.question}</p>
                <p className="text-[11px] text-slate-400">{sess.date} • {sess.difficulty}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 11. SECTION 6: SKILL ROADMAP (ROADMAP AGENT + GEMINI)
// ============================================================================

function SkillRoadmapView({
  profile,
  jobs,
  roadmap,
  setRoadmap,
  learningMemory,
  interviewHistory,
  logAgentRun,
  showToast,
  apiBase
}) {
  const [isGenerating, setIsGenerating] = useState(false);

  // Aggregate skill gaps from target jobs
  const aggregatedGaps = useMemo(() => {
    const counts = {};
    jobs.filter((j) => !j.isDuplicate).forEach((j) => {
      j.match.missingSkills.forEach((s) => {
        counts[s] = (counts[s] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [jobs]);

  const toggleMilestone = (id) => {
    setRoadmap((prev) =>
      prev.map((m) => (m.id === id ? { ...m, completed: !m.completed } : m))
    );
  };

  const handleRegenerate = async () => {
    setIsGenerating(true);
    const startTime = Date.now();
    try {
      const response = await fetch(`${apiBase}/api/agents/learning-roadmap`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          jobs: jobs.filter((job) => !job.isDuplicate).map((job) => ({
            id: job.id, title: job.title, company: job.company,
            missing_skills: job.match?.missingSkills || job.match?.missing_skills || []
          })),
          interview_weaknesses: learningMemory.weakTopics || [],
          weeks: 4
        })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.detail || `Roadmap generation failed (${response.status})`);
      const milestones = payload.roadmap_agent?.milestones || [];
      if (!milestones.length) throw new Error('The roadmap agent returned no milestones.');
      setRoadmap(milestones);
      const latency = `${((Date.now() - startTime) / 1000).toFixed(1)}s`;
      logAgentRun('Learning Roadmap Agent', 'Generated a four-week skill development plan', 'Completed', latency, payload.roadmap_agent?.method || 'Generated from supplied job gaps and interview weaknesses.');
      showToast('Personalized learning roadmap generated from your job gaps!', 'success');
    } catch (e) {
      logAgentRun('Learning Roadmap Agent', 'Roadmap generation failed', 'Failed', `${((Date.now() - startTime) / 1000).toFixed(1)}s`, e.message);
      showToast(e.message || 'Could not generate the learning roadmap.', 'warning');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Personalized Skill Roadmap</h2>
          <p className="text-sm text-slate-500 mt-1">
            Generated by the backend Learning Roadmap Agent from live job-match gaps and your recorded interview weaknesses.
          </p>
        </div>
        <button
          onClick={handleRegenerate}
          disabled={isGenerating}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold shadow-sm"
        >
          {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          Regenerate Adaptive Roadmap
        </button>
      </div>

      {/* Aggregated Skill Gaps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Top Missing Skills (From Target Jobs)</h3>
          <div className="flex flex-wrap gap-2">
            {aggregatedGaps.map(([skill, count]) => (
              <span key={skill} className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                {skill} ({count} jobs)
              </span>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Recurring Weaknesses (Learning Memory)</h3>
          <div className="flex flex-wrap gap-2">
            {learningMemory.weakTopics.map((w) => (
              <span key={w.topic} className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                {w.topic} • {w.source}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Milestones List */}
      <div className="space-y-4">
        {roadmap.map((item) => (
          <div
            key={item.id}
            className={`bg-white rounded-2xl border p-5 shadow-sm transition-all ${
              item.completed ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <button
                  onClick={() => toggleMilestone(item.id)}
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                    item.completed
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-slate-300 hover:border-indigo-500'
                  }`}
                >
                  {item.completed && <Check className="w-3.5 h-3.5" />}
                </button>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-indigo-600">{item.week}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      item.priority === 'High' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {item.priority} Priority
                    </span>
                    <span className="text-xs text-slate-400">• Est. {item.effort}</span>
                  </div>
                  <h4 className={`font-bold text-base mt-1 ${item.completed ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                    {item.skill}
                  </h4>
                  <p className="text-xs text-slate-500">Source: {item.source}</p>
                  <ul className="mt-3 space-y-1.5">
                    {item.tasks.map((t, idx) => (
                      <li key={idx} className="text-xs text-slate-700 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 12. SECTION 7: APPLICATION TRACKER (KANBAN + TABLE + HITL GATE)
// ============================================================================

function ApplicationTrackerView({
  applications,
  setApplications,
  resumes,
  profile,
  jobs,
  interviewHistory,
  learningMemory,
  apiBase,
  logAgentRun,
  logApproval,
  showToast
}) {
  const [viewMode, setViewMode] = useState('kanban');
  const [pendingAppliedApp, setPendingAppliedApp] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAppForm, setNewAppForm] = useState({ company: '', role: '', location: 'Bengaluru', notes: '' });
  const [analyzingId, setAnalyzingId] = useState(null);

  const analyzeApplication = async (app) => {
    setAnalyzingId(app.id);
    try {
      const job = jobs.find((item) => item.id === app.jobId) || {};
      const resume = resumes.find((item) => item.id === app.resumeVersionId) || {};
      const response = await fetch(`${apiBase}/api/agents/application-intelligence`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, application: app, job, resume, interview_history: interviewHistory, learning_memory: learningMemory })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        const detail = payload?.detail;
        const readableDetail = typeof detail === 'string'
          ? detail
          : Array.isArray(detail)
            ? detail.map((item) => {
                const field = Array.isArray(item?.loc) ? item.loc.join('.') : '';
                return `${field ? `${field}: ` : ''}${item?.msg || JSON.stringify(item)}`;
              }).join(' | ')
            : detail && typeof detail === 'object'
              ? JSON.stringify(detail)
              : `Analysis failed (${response.status})`;
        throw new Error(readableDetail || `Analysis failed (${response.status})`);
      }
      setApplications((prev) => prev.map((item) => item.id === app.id ? { ...item, intelligence: payload } : item));
      logAgentRun('Application Readiness Agent', `Analyzed ${app.company} — ${app.role}`, 'Completed', 'Backend', `Readiness ${payload.readiness_score}/100`);
      showToast(`Application readiness analyzed: ${payload.readiness_score}/100.`, 'success');
    } catch (error) {
      showToast(error.message || 'Application analysis failed.', 'error');
      logAgentRun('Application Readiness Agent', `Analysis failed for ${app.company}`, 'Failed', 'Backend', error.message || 'Request failed');
    } finally {
      setAnalyzingId(null);
    }
  };

  const requestStatusChange = (app, newStatus) => {
    if (newStatus === 'Applied' && app.status !== 'Applied') {
      // Trigger mandatory HITL Confirmation Dialog
      setPendingAppliedApp(app);
      return;
    }
    applyStatusChange(app.id, newStatus);
  };

  const applyStatusChange = (appId, newStatus, isHitlApproved = false) => {
    setApplications((prev) =>
      prev.map((a) => {
        if (a.id !== appId) return a;
        return {
          ...a,
          status: newStatus,
          appliedDate: newStatus === 'Applied' ? nowTimestamp().slice(0, 10) : a.appliedDate,
          history: [
            {
              date: nowTimestamp().slice(0, 10),
              event: isHitlApproved
                ? 'HITL Approved: Marked as Applied (Manual submission confirmed)'
                : `Status updated to ${newStatus}`
            },
            ...a.history
          ]
        };
      })
    );
  };

  const confirmAppliedHITL = () => {
    if (!pendingAppliedApp) return;
    applyStatusChange(pendingAppliedApp.id, 'Applied', true);
    logApproval(
      'Mark Application as Submitted',
      `${pendingAppliedApp.company} — ${pendingAppliedApp.role}`,
      'Approved',
      'User confirmed manual submission; external auto-submit disabled in MVP.'
    );
    logAgentRun('Application Manager (HITL)', `Approved Applied status for ${pendingAppliedApp.company}`, 'Completed', '0.1s', 'Recorded in Audit Log.');
    setPendingAppliedApp(null);
    showToast('Application marked as Applied with HITL approval logged.', 'success');
  };

  const handleAddApplication = () => {
    if (!newAppForm.company.trim() || !newAppForm.role.trim()) return;
    const item = {
      id: `app-${Date.now()}`,
      jobId: null,
      company: newAppForm.company,
      role: newAppForm.role,
      location: newAppForm.location,
      status: 'Saved',
      resumeVersionId: resumes[0]?.id || '',
      appliedDate: '',
      interviewDate: '',
      followUpDate: '',
      notes: newAppForm.notes,
      history: [{ date: nowTimestamp().slice(0, 10), event: 'Added manually to Application Tracker' }]
    };
    setApplications((prev) => [item, ...prev]);
    setNewAppForm({ company: '', role: '', location: 'Bengaluru', notes: '' });
    setShowAddModal(false);
    showToast('New application added.', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Application Tracker</h2>
          <p className="text-sm text-slate-500 mt-1">
            Manage all 7 stages. Moving an application to "Applied" requires explicit Human-in-the-Loop confirmation.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${viewMode === 'kanban' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}
            >
              <Kanban className="w-3.5 h-3.5" /> Kanban
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${viewMode === 'table' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}
            >
              <Table className="w-3.5 h-3.5" /> Table
            </button>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Add Application
          </button>
        </div>
      </div>

      {viewMode === 'kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {APPLICATION_STATUSES.map((status) => {
            const colApps = applications.filter((a) => a.status === status);
            return (
              <div key={status} className="w-72 shrink-0 bg-slate-100/80 rounded-2xl p-3 border border-slate-200 flex flex-col gap-3">
                <div className="flex items-center justify-between px-1">
                  <StatusBadge status={status} />
                  <span className="text-xs font-bold text-slate-500">{colApps.length}</span>
                </div>
                <div className="space-y-2.5">
                  {colApps.map((app) => {
                    const linkedRes = resumes.find((r) => r.id === app.resumeVersionId);
                    return (
                      <div key={app.id} className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-sm space-y-2">
                        <div>
                          <h4 className="font-bold text-sm text-slate-900">{app.company}</h4>
                          <p className="text-xs text-indigo-600 font-medium">{app.role}</p>
                        </div>
                        <div className="text-[11px] text-slate-500 space-y-0.5">
                          <p>Resume: <span className="font-semibold text-slate-700">{linkedRes ? linkedRes.version : 'None'}</span></p>
                          {app.interviewDate && <p className="text-amber-700 font-medium">Interview: {app.interviewDate}</p>}
                        </div>
                        <select
                          value={app.status}
                          onChange={(e) => requestStatusChange(app, e.target.value)}
                          className="w-full text-xs px-2 py-1.5 rounded-lg border border-slate-200 bg-slate-50 font-medium"
                        >
                          {APPLICATION_STATUSES.map((st) => (
                            <option key={st} value={st}>Move to: {st}</option>
                          ))}
                        </select>
                        <button
                          onClick={() => analyzeApplication(app)}
                          disabled={analyzingId === app.id}
                          className="w-full rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                        >
                          {analyzingId === app.id ? 'Analyzing…' : app.intelligence ? 'Refresh Readiness Analysis' : 'Analyze Application Readiness'}
                        </button>
                        {app.intelligence && (
                          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-slate-700">Readiness</span>
                              <span className="text-sm font-bold text-indigo-700">{app.intelligence.readiness_score}/100</span>
                            </div>
                            <p className="text-[11px] text-slate-600">{app.intelligence.readiness_label}</p>
                            <p className="text-[11px] text-slate-600">Matched: {(app.intelligence.matched_skills || []).join(', ') || 'Not established'}</p>
                            <p className="text-[11px] text-amber-700">Gaps: {(app.intelligence.missing_skills || []).join(', ') || 'No detected skill gaps'}</p>
                            <ul className="list-disc pl-4 text-[11px] text-slate-600 space-y-1">
                              {(app.intelligence.recommended_actions || []).slice(0, 3).map((action, index) => <li key={index}>{action}</li>)}
                            </ul>
                            <p className="text-[10px] text-slate-400">Preparation guidance only; no application is submitted automatically.</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {colApps.length === 0 && (
                    <p className="text-xs text-slate-400 text-center py-6">No applications</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                <th className="p-4">Company & Role</th>
                <th className="p-4">Status</th>
                <th className="p-4">Resume Version</th>
                <th className="p-4">Applied / Interview</th>
                <th className="p-4">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {applications.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50/70">
                  <td className="p-4">
                    <p className="font-bold text-slate-900">{app.company}</p>
                    <p className="text-xs text-slate-500">{app.role}</p>
                  </td>
                  <td className="p-4">
                    <select
                      value={app.status}
                      onChange={(e) => requestStatusChange(app, e.target.value)}
                      className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold"
                    >
                      {APPLICATION_STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4">
                    <select
                      value={app.resumeVersionId}
                      onChange={(e) =>
                        setApplications((prev) =>
                          prev.map((a) => (a.id === app.id ? { ...a, resumeVersionId: e.target.value } : a))
                        )
                      }
                      className="text-xs px-2 py-1 rounded-lg border border-slate-200 bg-slate-50"
                    >
                      {resumes.map((r) => (
                        <option key={r.id} value={r.id}>{r.version} — {r.title.slice(0, 22)}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4 text-xs text-slate-600">
                    <div>Applied: {app.appliedDate || '—'}</div>
                    {app.interviewDate && <div className="text-amber-700 font-medium">Int: {app.interviewDate}</div>}
                  </td>
                  <td className="p-4 text-xs text-slate-600 max-w-xs truncate">{app.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* HITL Confirmation Modal for Moving to Applied */}
      {pendingAppliedApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-6 h-6 text-amber-500" />
              <h3 className="font-bold text-lg text-slate-900">Confirm Application Submission</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              You are marking <strong>{pendingAppliedApp.company} — {pendingAppliedApp.role}</strong> as <strong>Applied</strong>.
            </p>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
              <strong>MVP Policy Notice:</strong> Automatic external job submission is disabled in CampusHelper MVP. Please confirm you have submitted your approved resume on the company's official portal.
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setPendingAppliedApp(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                onClick={confirmAppliedHITL}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
              >
                Approve & Mark Applied
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Application Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-3">
            <h3 className="font-bold text-lg text-slate-900">Add Application</h3>
            <input
              type="text"
              placeholder="Company Name"
              value={newAppForm.company}
              onChange={(e) => setNewAppForm({ ...newAppForm, company: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              placeholder="Role Title"
              value={newAppForm.role}
              onChange={(e) => setNewAppForm({ ...newAppForm, role: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <textarea
              rows={3}
              placeholder="Notes..."
              value={newAppForm.notes}
              onChange={(e) => setNewAppForm({ ...newAppForm, notes: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold">Cancel</button>
              <button onClick={handleAddApplication} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold">Add</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 13. SECTION 8: AGENT ACTIVITY (LANGGRAPH ORCHESTRATION & MEMORY INSPECTOR)
// ============================================================================

function AgentActivityView({
  profile,
  jobs,
  applications,
  interviewHistory,
  learningMemory,
  agentRuns,
  logAgentRun,
  logApproval,
  showToast,
  apiBase
}) {
  const [activeNode, setActiveNode] = useState(null);
  const [workflowState, setWorkflowState] = useState('idle'); // idle | running | done | failed
  const [workflowResult, setWorkflowResult] = useState(null);
  const [workflowError, setWorkflowError] = useState('');
  const [memoryTab, setMemoryTab] = useState('profile');
  const [fullRunState, setFullRunState] = useState('idle');
  const [fullRunResult, setFullRunResult] = useState(null);
  const [fullRunError, setFullRunError] = useState('');


  const nodes = [
    { id: 'profile', name: 'Profile Agent', role: 'Validates student context' },
    { id: 'finder', name: 'Job Finder Agent', role: 'Ranks supplied job listings' },
    { id: 'readiness', name: 'Readiness Agent', role: 'Assesses applications' },
    { id: 'roadmap', name: 'Roadmap Agent', role: 'Plans skill development' }
  ];

  const runFullPrepOrchestration = async () => {
    setFullRunState('running');
    setFullRunError('');
    setFullRunResult(null);
    try {
      const response = await fetch(`${apiBase}/api/agents/full-prep-orchestration`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, jobs, applications, interview_history: interviewHistory, learning_memory: learningMemory, weeks: 4 })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        const detail = payload?.detail;
        const message = typeof detail === 'string' ? detail : Array.isArray(detail)
          ? detail.map((item) => item?.msg || JSON.stringify(item)).join(' | ')
          : JSON.stringify(detail || payload);
        throw new Error(message || `Orchestration failed (${response.status})`);
      }
      setFullRunResult(payload);
      setFullRunState('done');
      (payload.trace || []).forEach((step) => logAgentRun(
        step.node, 'Full preparation orchestration completed', 'Completed', 'Backend', formatDisplayValue(step.detail ?? step)
      ));
      showToast('Full preparation workflow completed. Review recommendations before acting.', 'success');
    } catch (error) {
      setFullRunState('failed');
      setFullRunError(error.message || 'Full preparation orchestration failed.');
      showToast(error.message || 'Full preparation orchestration failed.', 'warning');
    }
  };

  const runCoordinatedWorkflow = async () => {
    setWorkflowState('running');
    setWorkflowResult(null);
    setWorkflowError('');
    setActiveNode('profile');
    const startedAt = Date.now();
    try {
      const response = await fetch(`${apiBase}/api/agents/placement-workflow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, jobs })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.detail || `Agent workflow failed (${response.status})`);

      setActiveNode('finder');
      setWorkflowResult(payload);
      (payload.trace || []).forEach((step) => {
        logAgentRun(
          step.node,
          `LangGraph node completed: ${step.node}`,
          'Completed',
          `${((Date.now() - startedAt) / 1000).toFixed(2)}s`,
          formatDisplayValue(step.detail ?? step)
        );
      });
      setWorkflowState('done');
      setActiveNode(null);
      showToast('Profile Agent and Job Finder Agent completed successfully.', 'success');
    } catch (error) {
      setWorkflowState('failed');
      setActiveNode(null);
      setWorkflowError(error.message || 'Could not execute the LangGraph workflow.');
      showToast(error.message || 'Agent workflow failed.', 'warning');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">LangGraph Orchestration & Memory</h2>
          <p className="text-sm text-slate-500 mt-1">
            Coordinate profile validation, job ranking, application readiness and adaptive learning roadmap using the current student context.
          </p>
        </div>
        <button
          onClick={runFullPrepOrchestration}
          disabled={fullRunState === 'running'}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-semibold shadow-sm"
        >
          <GitBranch className="w-4 h-4" />
          {fullRunState === 'running' ? 'Orchestrating…' : 'Run Full Placement Journey'}
        </button>
        <button
          onClick={runCoordinatedWorkflow}
          disabled={workflowState === 'running'}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold shadow-sm"
        >
          <Play className="w-4 h-4 fill-current" />
          Run Coordinated Prep Workflow
        </button>
      </div>

      {/* Visual 6-Agent LangGraph Diagram */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-indigo-600" />
            Active LangGraph Nodes
          </h3>
          <span className="text-xs font-medium text-slate-500">
            Status: <strong className="text-indigo-700 uppercase">{workflowState}</strong> · Engine: LangGraph
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {nodes.map((n) => {
            const isActive = activeNode === n.id;
            return (
              <div
                key={n.id}
                className={`p-3.5 rounded-xl border text-center transition-all ${
                  isActive
                    ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-300 scale-[1.02]'
                    : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className={`w-8 h-8 mx-auto rounded-lg flex items-center justify-center mb-2 ${
                  isActive ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
                }`}>
                  <Cpu className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-slate-900">{n.name}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{n.role}</p>
              </div>
            );
          })}
        </div>

        {/* Actual LangGraph execution results */}
        {workflowState === 'failed' && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
            <strong>Workflow failed:</strong> {workflowError}
            <p className="text-xs mt-1">Check that LangGraph is installed in the backend environment and restart FastAPI.</p>
          </div>
        )}
        {workflowResult && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
              <p className="text-sm font-bold text-emerald-900">Real LangGraph execution completed</p>
              <p className="text-xs text-emerald-800 mt-1">
                {workflowResult.job_finder_agent?.jobs_analyzed || 0} supplied listings analyzed. No external job source was queried.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-4 rounded-xl border border-slate-200 bg-white">
                <p className="text-sm font-bold text-slate-900">Profile Agent result</p>
                <p className="text-2xl font-bold text-indigo-700 mt-2">{workflowResult.profile_agent?.completeness_percent ?? 0}%</p>
                <p className="text-xs text-slate-500">Profile section completeness</p>
                <p className="text-xs text-slate-700 mt-2">{workflowResult.profile_agent?.skill_count ?? 0} skills · {workflowResult.profile_agent?.project_count ?? 0} projects · {workflowResult.profile_agent?.internship_count ?? 0} internships</p>
                {(workflowResult.profile_agent?.missing_sections || []).length > 0 && (
                  <p className="text-xs text-amber-700 mt-2">Missing: {workflowResult.profile_agent.missing_sections.join(', ')}</p>
                )}
              </div>
              <div className="p-4 rounded-xl border border-slate-200 bg-white">
                <p className="text-sm font-bold text-slate-900">Job Finder Agent result</p>
                <p className="text-2xl font-bold text-indigo-700 mt-2">{workflowResult.job_finder_agent?.jobs_analyzed ?? 0}</p>
                <p className="text-xs text-slate-500">Listings compared against this profile</p>
                <p className="text-xs text-slate-700 mt-2">Ranked by skill overlap, preferred role and preferred location.</p>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 font-semibold text-sm">Ranked opportunities</div>
              {(workflowResult.job_finder_agent?.ranked_jobs || []).length === 0 ? (
                <p className="p-4 text-xs text-slate-500">No job listings were supplied to the workflow.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {(workflowResult.job_finder_agent.ranked_jobs || []).slice(0, 10).map((job, index) => (
                    <div key={`${job.id}-${index}`} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900">{index + 1}. {job.title} · {job.company}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{job.location}{job.stipend ? ` · ${job.stipend}` : ''}</p>
                        <p className="text-xs text-emerald-700 mt-2">Matched: {job.matched_skills.join(', ') || 'None identified'}</p>
                        <p className="text-xs text-rose-700 mt-1">Missing: {job.missing_skills.join(', ') || 'No missing listed skills'}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-xl font-bold text-indigo-700">{job.match_score}%</p>
                        <p className="text-[10px] uppercase tracking-wide text-slate-500">Match score</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="rounded-xl bg-slate-900 p-4">
              <p className="text-xs font-semibold text-white mb-2">LangGraph execution trace</p>
              {(workflowResult.trace || []).map((step, index) => (
                <p key={`${step.node}-${index}`} className="text-xs text-emerald-300">✓ {step.node}: {formatDisplayValue(step.detail ?? step)}</p>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Persistent Memory Inspector */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <Database className="w-4 h-4 text-indigo-600" />
            Persistent Memory Inspector
          </h3>
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
            {[
              { id: 'profile', label: 'Profile Memory' },
              { id: 'episodic', label: 'Episodic Memory' },
              { id: 'learning', label: 'Learning Memory' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setMemoryTab(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  memoryTab === t.id ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <pre className="p-4 rounded-xl bg-slate-900 text-emerald-300 text-xs overflow-x-auto max-h-60">
          {memoryTab === 'profile' && JSON.stringify({ name: profile.name, cgpa: profile.cgpa, skills: profile.technicalSkills, preferredRoles: profile.preferredRoles }, null, 2)}
          {memoryTab === 'episodic' && JSON.stringify({ totalInterviews: interviewHistory.length, applicationsTracked: applications.map((a) => ({ company: a.company, status: a.status })) }, null, 2)}
          {memoryTab === 'learning' && JSON.stringify(learningMemory, null, 2)}
        </pre>
      </div>

      {/* AgentRuns Log Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <div className="p-4 border-b border-slate-200 font-semibold text-sm text-slate-900">
          AgentRuns Execution Log ({agentRuns.length})
        </div>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
              <th className="p-3">Run ID</th>
              <th className="p-3">Agent</th>
              <th className="p-3">Action</th>
              <th className="p-3">Status</th>
              <th className="p-3">Latency</th>
              <th className="p-3">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {agentRuns.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50">
                <td className="p-3 font-mono text-slate-500">{r.id}</td>
                <td className="p-3 font-bold text-indigo-700">{r.agent}</td>
                <td className="p-3 text-slate-800">{r.action}</td>
                <td className="p-3"><StatusBadge status={r.status} /></td>
                <td className="p-3 text-slate-500">{r.latency}</td>
                <td className="p-3 text-slate-400">{r.timestamp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================================================
// 14. SECTION 9: SETTINGS (HITL POLICY, AUDIT LOG & DATA CONTROLS)
// ============================================================================

function SettingsView({ profile, learningMemory, applications, resumes, approvalLogs, onReset, showToast }) {
  const [showResetModal, setShowResetModal] = useState(false);

  const handleExportJSON = () => {
    const data = { profile, learningMemory, applications, resumes, approvalLogs };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campushelper_memory_${nowTimestamp().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported Profile & Persistent Memory JSON.', 'success');
  };

  const policies = [
    { action: 'Generate resume draft', req: 'Automated', badge: 'bg-slate-100 text-slate-700' },
    { action: 'Save approved resume version', req: 'Explicit HITL Approval Required', badge: 'bg-amber-100 text-amber-800' },
    { action: 'Bookmark job / Create draft', req: 'Automated', badge: 'bg-slate-100 text-slate-700' },
    { action: 'Mark application as submitted', req: 'Explicit HITL Approval Required', badge: 'bg-amber-100 text-amber-800' },
    { action: 'Submit external application automatically', req: 'Disabled in MVP', badge: 'bg-rose-100 text-rose-700' }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Settings & Governance</h2>
        <p className="text-sm text-slate-500 mt-1">
          Human-in-the-Loop approval policies, auditable decision history, and local persistent memory controls.
        </p>
      </div>

      {/* HITL Policy Matrix */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-indigo-600" />
          Human-in-the-Loop Approval Policy Matrix
        </h3>
        <div className="divide-y divide-slate-100">
          {policies.map((p) => (
            <div key={p.action} className="py-3 flex items-center justify-between gap-4 text-sm">
              <span className="font-medium text-slate-800">{p.action}</span>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${p.badge}`}>{p.req}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Approval Audit Log */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-semibold text-slate-900 mb-4">Human Approval Audit Log ({approvalLogs.length})</h3>
        <div className="space-y-2.5">
          {approvalLogs.map((log) => (
            <div key={log.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">{log.action} — <span className="text-indigo-700">{log.target}</span></p>
                <p className="text-xs text-slate-500">{log.timestamp} • {log.note}</p>
              </div>
              <StatusBadge status={log.decision} />
            </div>
          ))}
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-slate-900">Persistent Memory Data Management</h3>
          <p className="text-xs text-slate-500 mt-0.5">All profile, interview, and application state is persisted locally in your browser.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportJSON}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <Download className="w-4 h-4" /> Export Memory JSON
          </button>
          <button
            onClick={() => setShowResetModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-semibold text-rose-700"
          >
            <RotateCcw className="w-4 h-4" /> Reset Demo Data
          </button>
        </div>
      </div>

      {/* Custom Reset Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-lg text-slate-900">Reset Demo Data?</h3>
            <p className="text-xs text-slate-600">
              This will clear all local changes, saved resume versions, and interview history, restoring the default B.Tech CS student demo profile.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowResetModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold">Cancel</button>
              <button
                onClick={() => {
                  onReset();
                  setShowResetModal(false);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}