# PrepAI — AI-Powered Placement Preparation & Career Management SaaS Platform

PrepAI is an enterprise-style, full-stack career acceleration and placement management platform built for college students. The platform turns a student's current skills, resume, DSA progress, academic profile, and target career goals into a deterministic, personalized preparation system.

---

## 🌟 Key Features

1. **Deterministic Placement Readiness Engine (0-100)**: Transparent 7-factor mathematical scoring model (DSA 25%, Technical Skills 20%, Resume ATS 15%, Projects 15%, Mock Interview 15%, Consistency 5%, Job Match 5%) with configurable weights.
2. **AI Resume Analyzer**: 8-dimension ATS breakdown (ATS score, Technical Stack, Project Depth, Experience Impact, Formatting, Keywords, Completeness) with actionable before-and-after rewrite suggestions and automated Resume-to-Job Matching.
3. **DSA Progress Tracker & AI Progressive Coach**: 15+ topic categories (Arrays, Trees, Graphs, DP, etc.) with a 5-tier progressive hint revelation system (Hint 1 -> Hint 2 -> Approach -> Detailed Explanation -> TypeScript Solution), time/space complexity notes, and edge cases.
4. **Interactive AI Mock Interview Studio**: Real-time multi-turn simulation across Technical, HR, Behavioral (STAR framework), and Company-Specific tracks. Includes speech-to-text input, live evaluation feedback, dynamic follow-up questioning, and a 7-metric final evaluation report.
5. **Personalized Adaptive Study Roadmap**: AI-generated week-by-week curriculum balancing DSA problem solving, practical full-stack projects, core CS fundamentals (DBMS/OS/Networks/System Design), and mock interviews.
6. **Skill Gap Priority Matrix**: Automated gap ranking formula (`Importance + Current Weakness + Job Frequency + Learning Effort`) with visual radar charts.
7. **Job Board & JD Analyzer**: Match estimation against live jobs, and paste custom job postings for instant skill extraction and gap analysis.
8. **Kanban Application Tracker & Funnel Analytics**: Drag-and-drop pipeline across 7 stages (Saved, Applied, OA, Tech Round, HR Round, Offer, Rejected) with conversion rates and AI pipeline insights.
9. **Company Preparation Hub**: Curated blueprints for top employers (Google, Amazon, Microsoft, TCS, Infosys, Accenture) with one-click AI study plan generation.
10. **Context-Aware AI Career Mentor**: Real-time floating assistant grounded in the student's actual database records and metrics.
11. **Admin Portal**: User role management, platform analytics, and curriculum content publishing.

---

## 🏗️ Architecture Diagram

```mermaid
graph TD
    UserClient[Next.js Modern Web App / Tailwind / Recharts] --> APIRoutes[Next.js REST API Layer / Controllers & Validators]
    APIRoutes --> AuthModule[JWT Auth & RBAC Middleware]
    APIRoutes --> AIServiceLayer[Centralized AI Orchestrator]
    APIRoutes --> BusinessLogic[Deterministic Scoring & Job Match Engines]
    
    AIServiceLayer --> ZodValidation[Zod Schema Validators & Structured Output]
    ZodValidation --> OpenAIProvider[OpenAI Provider / gpt-4o]
    ZodValidation --> GeminiProvider[Google Gemini Provider / 2.0-flash]
    ZodValidation --> MockEngine[Deterministic Heuristic Fallback Engine]
    
    BusinessLogic --> PrismaORM[Prisma ORM Client]
    PrismaORM --> Database[(PostgreSQL / SQLite Storage)]
```

---

## 💻 Tech Stack

- **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide Icons, Recharts, Canvas Confetti.
- **Backend**: Next.js API Routes, TypeScript, RESTful architecture.
- **Database & ORM**: PostgreSQL / SQLite, Prisma ORM.
- **Authentication**: JWT (JSON Web Tokens), `bcryptjs` password hashing, Role-Based Access Control (`STUDENT`, `ADMIN`).
- **AI Integration**: Pluggable AI Service supporting OpenAI API, Google Gemini, and high-fidelity Deterministic Heuristic Mock Engine.

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js >= 18.0.0
- npm >= 9.0.0

### 2. Clone and Install Dependencies
```bash
git clone https://github.com/Prav199/PrepForge.git
cd skillswap
npm install
```

### 3. Environment Setup
Create a `.env` file from `.env.example`:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secure-jwt-secret-key"
AI_PROVIDER="mock" # Options: "mock", "openai", "gemini"
OPENAI_API_KEY=""
GEMINI_API_KEY=""
PORT=3000
```

### 4. Database Setup & Seed
```bash
# Push schema to SQLite database
npx prisma db push

# Seed with 50+ DSA questions, 8 company profiles, jobs, and demo accounts
npm run seed
```

### 5. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `student@prepai.dev` | `Student123!` |
| **Administrator** | `admin@prepai.dev` | `Admin123!` |

*(Both accounts are also accessible via 1-click Fast Login buttons on the sign-in page).*

---

## 📡 API Endpoints Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new student user |
| `POST` | `/api/auth/login` | Login and issue JWT cookie/token |
| `GET` | `/api/auth/me` | Current authenticated user profile |
| `POST` | `/api/onboarding` | Complete 5-step onboarding wizard |
| `GET` | `/api/dashboard` | Placement readiness score & aggregated stats |
| `GET/POST` | `/api/resumes` | List and upload resumes for 8-factor AI scan |
| `GET/POST` | `/api/jobs` | Job search & custom JD parser |
| `GET` | `/api/dsa/problems` | List problems with progress status |
| `POST` | `/api/dsa/coach` | 5-tier progressive hint revelation |
| `POST` | `/api/interviews` | Start multi-turn mock interview |
| `POST` | `/api/interviews/:id/message` | Submit answer & receive live evaluation |
| `POST` | `/api/interviews/:id/evaluate` | Finalize interview & generate 7-metric report |
| `GET/POST` | `/api/study-plan/generate` | Generate customized week-by-week roadmap |
| `POST` | `/api/ai/chat` | Context-aware AI Career Assistant chat |
| `GET/POST` | `/api/applications` | Kanban application CRUD and analytics |
| `GET/POST` | `/api/companies/:id/prep-plan`| AI Company preparation plan generator |

---

## 🧪 Testing & Validation

```bash
# Run TypeScript compilation check
npx tsc --noEmit

# Run Next.js production build check
npm run build
```

---

## 📄 License
MIT License. Built for production-quality college placement preparation.
