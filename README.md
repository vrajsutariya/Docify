# 📄 Docify  -  SmartDataAbstract AI

<p align="center">
  <img src="https://img.shields.io/badge/Docify  - SmartDataAbstract%20AI  - 06B6D4?style=for  - the  - badge&logo=readthedocs&logoColor=white" alt="Docify Logo" />
</p>

<p align="center">
  <a href="#  - key  - features"><img src="https://img.shields.io/badge/React  - 18.3  - 61DAFB?style=flat  - square&logo=react&logoColor=black" alt="React 18" /></a>
  <a href="#  - key  - features"><img src="https://img.shields.io/badge/Vite  - 6.x  - 646CFF?style=flat  - square&logo=vite&logoColor=white" alt="Vite 6" /></a>
  <a href="#  - key  - features"><img src="https://img.shields.io/badge/Express  - 4.21  - 000000?style=flat  - square&logo=express&logoColor=white" alt="Express 4" /></a>
  <a href="#  - key  - features"><img src="https://img.shields.io/badge/MongoDB  - Mongoose%208  - 47A248?style=flat  - square&logo=mongodb&logoColor=white" alt="MongoDB" /></a>
  <a href="#  - key  - features"><img src="https://img.shields.io/badge/AI  - Google%20Gemini  - 8E75B2?style=flat  - square&logo=google&logoColor=white" alt="Google Gemini" /></a>
  <a href="#  - key  - features"><img src="https://img.shields.io/badge/OCR  - Tesseract.js%207  - 3B82F6?style=flat  - square" alt="Tesseract OCR" /></a>
  <a href="#  - key  - features"><img src="https://img.shields.io/badge/i18n  - EN%20%7C%20GU%20%7C%20HI  - F97316?style=flat  - square" alt="Multilingual EN GU HI" /></a>
  <a href="#  - security  -   - resilience"><img src="https://img.shields.io/badge/Auth  - JWT%20%2B%20RBAC  - 22C55E?style=flat  - square" alt="JWT Auth" /></a>
</p>

  -   -   - 

## 📖 Table of Contents

  -  [What is Docify?](#  - what  - is  - docify)
  -  [The Problem vs. The Docify Solution](#  - the  - problem  - vs  - the  - docify  - solution)
  -  [Key Features](#  - key  - features)
    -  [1. DocuMind  -  Document Intelligence & RAG](#1  - documind  -   - document  - intelligence  -   - rag)
    -  [2. DataInsight  -  Tabular Data & Analytics](#2  - datainsight  -   - tabular  - data  -   - analytics)
    -  [3. SmartTools  -  26  - Tool PDF, Media & AI Suite](#3  - smarttools  -   - 26  - tool  - pdf  - media  -   - ai  - suite)
    -  [4. Multilingual Experience & Theme System](#4  - multilingual  - experience  -   - theme  - system)
    -  [5. Auth, Guest Mode, History & Admin Governance](#5  - auth  - guest  - mode  - history  -   - admin  - governance)
  -  [System Architecture](#  - system  - architecture)
  -  [Technology Stack](#  - technology  - stack)
  -  [Project Directory Structure](#  - project  - directory  - structure)
  -  [Quick Start Guide](#  - quick  - start  - guide)
  -  [API Reference](#  - api  - reference)
  -  [Verification & Maintenance](#  - verification  -   - maintenance)
  -  [Security & Resilience](#  - security  -   - resilience)
  -  [License](#  - license)

  -   -   - 

## 💡 What is Docify?

**Docify (SmartDataAbstract AI)** is a full  - stack MERN platform for **document intelligence, tabular data analytics, and high  - frequency file utilities**.

Instead of switching between separate PDF editors, spreadsheet profilers, OCR extractors, and generic AI chat windows, **Docify unifies ingestion, extraction, visual analytics, study synthesis, and document manipulation into a single workspace**.

Docify pairs **deterministic parsing and statistical engines** (`pdf  - parse`, `mammoth`, `tesseract.js`, `xlsx`, `papaparse`, `pdf  - lib`, `sharp`) with **Google Gemini AI reasoning** (`@google/generative  - ai`)  -  and includes built  - in **heuristic offline fallbacks** so core summarization, quiz generation, and analytics continue working even without an external API key.

  -   -   - 

## ⚡ The Problem vs. The Docify Solution

| The Traditional Struggle | The Docify Advantage |
| :  -   -   -  | :  -   -   -  |
| **Information overload in long PDFs:** Reading dozens of pages to extract key takeaways, entities, or study material. | **3  - Level Abstraction & Study Suite:** Generates 60  - second executive briefs, bullet takeaways, deep dives, mind maps, notes, flashcards, and quizzes. |
| **Unverified AI answers:** Generic chatbots lose track of where a claim came from in multi  - page files. | **Page  - Grounded RAG Chat:** Chunks documents (~1,200 chars with 150  - char overlap) and cites source pages across single or multiple documents. |
| **Messy spreadsheets & manual charts:** Spending hours cleaning nulls, spotting outliers, and writing formulas. | **DataInsight Auto  - Profiler:** Infers column types, cleans data in one click, detects anomalies, builds Recharts visuals, and answers Q&A with formulas. |
| **Fragmented file utilities:** Uploading sensitive PDFs and images to dozens of ad  - heavy third  - party sites. | **Unified SmartTools Suite:** 26 integrated tools across PDF editing, conversion, `sharp` image compression, multilingual OCR, QR codes, and AI utilities. |
| **English  - only tooling:** Poor rendering or lack of support for regional Indian languages. | **First  - Class i18n:** Full UI, OCR (`eng`, `guj`, `hin`), and AI summary/translation support for **English**, **Gujarati (ગુજરાતી)**, and **Hindi (हिन्दी)**. |

  -   -   - 

## ✨ Key Features

### 1. DocuMind  -  Document Intelligence & RAG
  -  **Multi  - Format Ingestion & Cached OCR:** Parses `.pdf` (`pdf  - parse`), `.docx`/`.doc` (`mammoth`), `.txt`, `.csv`, and images (`.png`, `.jpg`, `.jpeg`, `.webp`, `.tiff`) using a cached `tesseract.js` worker pool for fast English, Gujarati, and Hindi text extraction.
  -  **3  - Level Abstraction Summaries:**
    -  *Short*: 60  - second executive summary.
    -  *Medium*: Structured key takeaways and bullet points.
    -  *Detailed*: Exhaustive technical breakdown.
  -  **Page  - Cited RAG Chat:** Splits extracted pages into ~1,200  - character overlapping chunks (`150`  - character overlap) for single  - document and multi  - document conversational Q&A.
  -  **Research & Study Synthesis:**
    -  **Key Info & Signals:** Extracts people, organizations, dates, metrics, and keywords.
    -  **Sentiment & Category Detection:** Classifies document tone (`positive`, `neutral`, `negative`) and domain category.
    -  **Visual Mind Maps (`@xyflow/react`):** Interactive node  - edge concept maps with image export.
    -  **Study Notes, Highlights & Citations:** Exam  - ready bullet notes, salient sentence highlighting, and extracted references.
    -  **Side  - by  - Side Document Comparison:** Compares two documents using `diff` and AI structural analysis.
    -  **Interactive Quizzes & Flashcards:** Generates `mcq`, `true_false`, `fill_in_the_blank`, and `short_answer` quizzes plus Leitner  - style flashcard decks with public share links (`/quiz/share/:shareId`) and export.

### 2. DataInsight  -  Tabular Data & Analytics
  -  **Multi  - Source Ingestion:** Upload `.csv`, `.xlsx`, `.xls`, `.json` files or import directly from a Google Sheets URL.
  -  **Automated Schema & Statistical Profiling:** Infers column types (`numeric`, `string`, `date`, `boolean`) and computes null counts, unique counts, `min`, `max`, `mean`, `median`, and `stdDev`.
  -  **Interactive Visualizations (`Recharts`):** `AutoChart` recommendations plus a `CustomChartBuilder` with chart pinning.
  -  **One  - Click Auto  - Clean Pipeline:** Standardizes formats, handles missing values, removes duplicates, tracks `cleaningHistory`, and exports cleaned CSV/Excel files.
  -  **Natural Language Data Q&A & Anomaly Detection:** Ask plain  - language questions with formula transparency, inspect statistical outliers, and generate multilingual executive insight reports.

### 3. SmartTools  -  26  - Tool PDF, Media & AI Suite
Organized across **5 categories** in the workspace:
  -  **PDF Tools (9):** Interactive Edit PDF (text, highlights, whiteout, shapes, freehand, stamps), Merge, Split, Extract/Delete/Rearrange Pages, Rotate, Watermark, Page Numbers/Headers/Footers, Crop, Sign, Edit Metadata, Redact, Compress, Protect/Unlock (`@pdfsmaller/pdf  - encrypt` / `pdf  - decrypt`), and Compare PDFs.
  -  **Convert Tools (6):** PDF ↔ Word (`docx`/`mammoth`), PDF ↔ Excel (`xlsx`), Images to PDF, PDF ↔ Text, HTML to PDF, and CSV/Excel/JSON data conversion.
  -  **Image & OCR (3):** Image Resize/Process, Image Compress (`sharp`), and Multilingual OCR (`eng`, `guj`, `hin`).
  -  **AI Tools (4):** Quick AI Summarizer, AI Translator (text or uploaded Word/PDF/TXT), Grammar & Paraphrase Checker, Title & Keyword Generator, and Resume & Notes Formatter.
  -  **Utilities (4):** QR Code Generator (`qrcode`), Batch File Renamer & Bulk ZIP Download (`archiver`), and Word & Character Counter Analytics.

### 4. Multilingual Experience & Theme System
  -  **3 Languages:** Seamless switching across **English (`en`)**, **Gujarati (`gu`)**, and **Hindi (`hi`)** via `LanguageContext` and `client/src/locales/{en,gu,hi}.json`.
  -  **Typography & Indic Legibility:** `Poppins` headings, `Inter` body text, `JetBrains Mono` for code/formulas, and `Noto Sans Gujarati` / `Noto Sans Devanagari` with `line  - height: 1.7` (`leading  - indic`) to prevent glyph clipping.
  -  **Pitch  - Black Dark & Clean Light Themes:** Dark mode (`#000000` background, `#111111` surface, `#262626` border) and Light mode (`#FFFFFF` background, `#F4F4F5` surface, `#E4E4E7` border) paired with Cyan (`#06B6D4`) and Red/Orange (`#DC2626` / `#F97316`) accents.

### 5. Auth, Guest Mode, History & Admin Governance
  -  **JWT Authentication & Guest Access:** Supports user registration, login, profile/password updates, and instant **Guest Login** (`POST /api/auth/guest`) with scoped access to selected SmartTools and a `GuestLockScreen` prompt for full  - account modules.
  -  **History & Favorites:** Tracks document, dataset, and tool actions with one  - click favorite toggling and history clearing.
  -  **Admin Dashboard (`/admin`):** Role  - protected (`requireAdmin`) system telemetry, user role management, audit logs (`ActivityLog`), storage analytics, and manual/scheduled storage cleanup.

  -   -   - 

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Client["Frontend SPA (React 18 + Vite 6 + Tailwind CSS)"]
        UI["Landing • Dashboard • AppLayout"]
        DocUI["DocuMind (Summary, RAG Chat, MindMap, Quiz)"]
        DataUI["DataInsight (Charts, Health Profile, Ask Data)"]
        ToolsUI["SmartTools (26 PDF, Convert, OCR, AI & Utility Tools)"]
        AdminUI["Admin & History (Logs, Users, Favorites)"]
    end

    subgraph API["Backend REST API (Express 4 + Node.js ESM)"]
        Auth["Auth & RBAC Middleware (JWT + bcryptjs)"]
        Upload["Multer Upload Pipeline (200MB ceiling)"]
        Controllers["Module Controllers (/api/documents, /data, /tools, /quizzes, /admin)"]
        Cleanup["Hourly Cleanup Job (24h TTL on uploads/)"]
    end

    subgraph Engines["Processing & AI Engines"]
        Parsers["pdf  - parse • mammoth • pdf  - lib • sharp • xlsx • papaparse"]
        OCR["Tesseract.js 7 (Cached Worker: eng, guj, hin)"]
        RAG["Chunking (~1200 chars) & RAG Retrieval"]
        Gemini["Google Gemini (@google/generative  - ai + Fallback Chain)"]
    end

    subgraph Storage["Persistence Layer"]
        Mongo[("MongoDB + Mongoose 8\n(User, Document, Summary, Dataset, Quiz, History, ActivityLog)")]
        Disk[("Local Upload Storage\nserver/uploads/")]
    end

    Client   -   - >|Axios + Bearer JWT| Auth
    Auth   -   - > Controllers
    Upload   -   - > Disk
    Controllers   -   - > Parsers
    Controllers   -   - > OCR
    Controllers   -   - > RAG
    RAG   -   - > Gemini
    Controllers   -   - > Mongo
    Cleanup   -   - >|Purge > 24h Temp Files| Disk
```

  -   -   - 

## 💻 Technology Stack

| Layer | Technologies |
| :  -   -   -  | :  -   -   -  |
| **Frontend Core** | React `18.3.1`, Vite `6.0.1`, React Router DOM `7.18.7`, Axios `1.7.9` |
| **UI, Styling & Motion** | Tailwind CSS `3.4.16`, PostCSS, Motion (`motion/react` `11.13.1`), Lucide React, `clsx`, `tailwind  - merge` |
| **Charts & Graphs** | Recharts `3.11.2`, React Flow (`@xyflow/react` `13.0.3`), `html  - to  - image` |
| **Client File Utilities** | `react  - dropzone`, `pdf  - lib`, `xlsx`, `papaparse`, `qrcode`, `diff` |
| **Backend API** | Node.js (ESM), Express `4.21.2`, Multer `1.4.5`, CORS, Dotenv, Nodemon |
| **Database & Auth** | MongoDB with Mongoose `8.8.4`, JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Document, OCR & Media** | `pdf  - parse`, `pdf  - lib`, `@pdfsmaller/pdf  - encrypt`, `@pdfsmaller/pdf  - decrypt`, `mammoth`, `docx`, `tesseract.js` `7.0.0`, `sharp`, `xlsx`, `papaparse`, `archiver`, `qrcode`, `diff` |
| **AI Reasoning** | Google Gemini via `@google/generative  - ai` `0.24.1` (default `gemini  - flash  - lite  - latest` with multi  - model fallback & heuristic offline fallback) |

  -   -   - 

## 📂 Project Directory Structure

```text
Docify/
├── agent.md                                  # Architecture & coding conventions
├── README.md                                 # Project documentation
├── client/                                   # Frontend React + Vite SPA
│   ├── public/                               # Static assets (docify  - logo.svg, favicon.svg, manifest.json)
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/                         # CosmicOrbitalBackground
│   │   │   ├── charts/                       # AutoChart (Recharts)
│   │   │   ├── chat/                         # DocumentChat (RAG UI)
│   │   │   ├── common/                       # Button, Card, Modal, Badge, GuestLockScreen, Loaders
│   │   │   ├── datainsight/                  # AskDataChat, CustomChartBuilder, DataHealthProfile, DataPreviewTable
│   │   │   ├── documind/                     # CitationsTable, DocumentComparison, MindMapViewer, SalientHighlighter, StudyNotesViewer
│   │   │   ├── flashcards/                   # FlashcardDeck, FlipCard
│   │   │   ├── layout/                       # AppLayout, Navbar, Sidebar, Footer
│   │   │   ├── quiz/                         # QuizCard, QuizConfigModal, ScoreBoard
│   │   │   ├── smarttools/                   # PdfEditorTool, PdfMergeTool, PdfSplitTool, PdfWatermarkTool, FormatConverterTool, ImageOptimizerTool, QrCodeTool, WordCounterTool, AiQuickTools, GenericToolWorkspace
│   │   │   └── upload/                       # DropZone, FilePreview
│   │   ├── context/                          # AuthContext, LanguageContext, NotificationContext, ThemeContext
│   │   ├── hooks/                            # useAuth, useDebounce, useLanguage, useTheme, useUpload
│   │   ├── locales/                          # en.json, gu.json, hi.json
│   │   ├── pages/                            # Landing, Login, Register, Dashboard, HomePage, HistoryPage, FavoritesPage, SettingsPage
│   │   │   ├── admin/                        # AdminPage, AdminDashboard, UsersManager, ActivityLogs
│   │   │   ├── datainsight/                  # DataInsightPage
│   │   │   ├── documind/                     # DocuMindPage
│   │   │   ├── quiz/                         # SharedQuizPage
│   │   │   └── smarttools/                   # SmartToolsPage
│   │   ├── routes/                           # AppRoutes, ProtectedRoute, AdminRoute
│   │   ├── services/                         # api.js, authService, documentService, documindService, chatService, dataService, quizService, toolsService, historyService, adminService
│   │   └── styles/index.css                  # Tailwind base, theme variables & custom utilities
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
└── server/                                   # Backend Express API
    ├── eng.traineddata                       # Local Tesseract English traineddata
    ├── uploads/                              # Managed temporary file storage (.gitkeep)
    ├── test  - prompt12.js                      # Admin middleware, schema & logger verification script
    ├── .env.example
    ├── package.json
    └── src/
        ├── config/db.js                      # MongoDB connection with Atlas/local fallback
        ├── controllers/                      # auth, document, documentAi, chat, quiz, data, tools, history, admin
        ├── jobs/cleanupJob.js                # Hourly cleanup for files > 24h in uploads/
        ├── middleware/                       # authMiddleware, adminMiddleware, uploadMiddleware, errorHandler
        ├── models/                           # User, Document, Summary, Dataset, Quiz, History, ActivityLog
        ├── routes/                           # index.js + modular route files
        ├── services/                         # aiService, ragService, documentParserService, ocrService, dataAnalysisService, quizService, pdfService, convertService, imageService, qrService, loggerService
        ├── utils/responseWrapper.js          # Standardized JSON response helpers
        ├── app.js                            # Express app, CORS, static /uploads & error handlers
        └── server.js                         # HTTP server bootstrap, 5  - min timeouts & graceful shutdown
```

  -   -   - 

## 🚀 Quick Start Guide

### Prerequisites
  -  **Node.js:** v18.x or higher (v20+/v24 supported)
  -  **npm:** v9.x or higher
  -  **MongoDB:** Local instance (`mongodb://127.0.0.1:27017/docify`) or MongoDB Atlas URI
  -  **Google Gemini API Key:** *(Optional  -  required for live Gemini AI synthesis; heuristic offline fallbacks operate if omitted)*. Get a key at [Google AI Studio](https://aistudio.google.com/).

### Step 1: Configure & Start the Backend

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

**`server/.env` Configuration:**
```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/docify
JWT_SECRET=your_jwt_secret_key_here
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key_here
AI_MODEL=gemini  - flash  - lite  - latest
```

Backend runs on `http://localhost:5000` (Health Check: `http://localhost:5000/api/health`).

### Step 2: Configure & Start the Frontend

Open a second terminal:

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

**`client/.env` Configuration:**
```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
```

Frontend runs on `http://localhost:5173`.

  -   -   - 

## 📡 API Reference

All endpoints are mounted under `/api`.

### System Health
| Method | Endpoint | Description |
| :  -   -   -  | :  -   -   -  | :  -   -   -  |
| `GET` | `/api/health` | Returns server health status, timestamp, uptime, and active modules |

### Authentication & Profile
| Method | Endpoint | Description |
| :  -   -   -  | :  -   -   -  | :  -   -   -  |
| `POST` | `/api/auth/register` | Register a new user account |
| `POST` | `/api/auth/login` | Authenticate user and issue JWT |
| `POST` | `/api/auth/guest` | Start a scoped guest session |
| `GET` | `/api/auth/me` | Fetch authenticated user profile |
| `PUT` | `/api/auth/preferences` | Update preferred language (`en`, `gu`, `hi`) and theme (`dark`, `light`) |
| `PUT` | `/api/auth/profile` | Update user profile details |
| `PUT` | `/api/auth/password` | Change account password |

### DocuMind (Documents, AI & RAG)
| Method | Endpoint | Description |
| :  -   -   -  | :  -   -   -  | :  -   -   -  |
| `POST` | `/api/documents/upload` | Upload & parse PDF, DOCX, TXT, CSV, or image (multipart `file`) |
| `GET` | `/api/documents` | List current user's documents (alias: `GET /api/documents/user`) |
| `GET` | `/api/documents/:id` | Retrieve document details and extracted pages |
| `DELETE` | `/api/documents/:id` | Delete a document |
| `POST` | `/api/documents/chat` | RAG chat with page citations across one or multiple documents |
| `POST` | `/api/documents/compare` | Side  - by  - side comparison of two documents |
| `POST` | `/api/documents/:id/summarize` | Generate 3  - level abstraction summary (`short`, `medium`, `detailed`) |
| `GET` | `/api/documents/:id/key  - info` | Extract people, organizations, dates, metrics, and keywords |
| `GET` | `/api/documents/:id/sentiment` | Detect sentiment tone and document category |
| `POST` | `/api/documents/:id/translate` | Translate summary into `en`, `gu`, or `hi` |
| `GET` | `/api/documents/:id/mindmap` | Generate visual mind map graph data |
| `GET` | `/api/documents/:id/notes` | Generate exam  - ready study notes |
| `GET` | `/api/documents/:id/citations` | Extract citations and references |
| `GET` | `/api/documents/:id/highlights` | Highlight salient sentences |

### Quizzes & Flashcards
| Method | Endpoint | Description |
| :  -   -   -  | :  -   -   -  | :  -   -   -  |
| `POST` | `/api/quizzes/generate` | Generate quiz & flashcard deck from a document |
| `GET` | `/api/quizzes/document/:docId` | List quizzes associated with a document |
| `GET` | `/api/quizzes/share/:shareId` | Publicly access a shared quiz |
| `GET` | `/api/quizzes/:id` | Retrieve quiz by ID |
| `GET` | `/api/quizzes/:id/export` | Export quiz sheet |
| `POST` | `/api/quizzes/:id/attempt` | Submit quiz attempt (supports authenticated and public takers) |
| `POST` | `/api/quizzes/:id/flashcards/progress` | Update flashcard mastery box progress |

### DataInsight (Tabular Analytics)
| Method | Endpoint | Description |
| :  -   -   -  | :  -   -   -  | :  -   -   -  |
| `POST` | `/api/data/upload` | Ingest CSV, Excel, JSON file or Google Sheets URL |
| `GET` | `/api/data` | List user datasets |
| `GET` | `/api/data/:id` | Retrieve dataset schema, stats, and preview rows |
| `POST` | `/api/data/:id/clean` | Run one  - click auto  - clean pipeline |
| `POST` | `/api/data/:id/ask` | Ask natural language questions with formula transparency |
| `GET` | `/api/data/:id/anomalies` | Detect anomalies and statistical outliers |
| `GET` | `/api/data/:id/report` | Generate AI executive insight report |
| `GET` | `/api/data/:id/export` | Export cleaned CSV or Excel file |
| `DELETE` | `/api/data/:id` | Delete a dataset |

### SmartTools
| Category | Endpoints |
| :  -   -   -  | :  -   -   -  |
| **PDF Tools** | `POST /api/tools/merge`, `split`, `reorder`, `rotate`, `delete  - pages`, `watermark`, `page  - numbers`, `crop`, `sign`, `edit  - metadata`, `redact`, `compress`, `protect`, `unlock`, `compare`, `edit  - pdf` |
| **Convert Tools** | `POST /api/tools/pdf  - to  - word`, `word  - to  - pdf`, `pdf  - to  - excel`, `excel  - to  - pdf`, `images  - to  - pdf`, `pdf  - to  - text`, `text  - to  - pdf`, `html  - to  - pdf`, `convert  - data` |
| **Image & OCR** | `POST /api/tools/image/process`, `image/compress`, `ocr` |
| **AI Utilities** | `POST /api/tools/ai/summary`, `ai/translate`, `ai/grammar`, `ai/title  - keywords`, `ai/format  - resume` |
| **General Utilities** | `POST /api/tools/qr/generate`, `batch  - rename  - zip`, `word  - counter` |

### History & Admin
| Method | Endpoint | Description |
| :  -   -   -  | :  -   -   -  | :  -   -   -  |
| `GET` | `/api/history` | Retrieve user activity history |
| `GET` | `/api/history/favorites` | List favorited items |
| `POST` | `/api/history/favorite/:id` | Toggle favorite status |
| `DELETE` | `/api/history/clear` | Clear user history |
| `GET` | `/api/admin/stats` | System telemetry & metrics *(Admin only)* |
| `GET` | `/api/admin/users` | List all users *(Admin only)* |
| `PATCH` | `/api/admin/users/:id/role` | Update user role *(Admin only)* |
| `DELETE` | `/api/admin/users/:id` | Delete user account *(Admin only)* |
| `GET` | `/api/admin/logs` | View system audit logs *(Admin only)* |
| `GET` | `/api/admin/storage` | Storage analytics *(Admin only)* |
| `POST` | `/api/admin/cleanup  - storage` | Trigger manual upload storage cleanup *(Admin only)* |

  -   -   - 

## 🧪 Verification & Maintenance

### Backend Verification Script
Run the included verification script to validate admin RBAC middleware, `ActivityLog` and `History` Mongoose schemas, and `loggerService` resilience:

```bash
cd server
node test  - prompt12.js
```

### Production Build Check
```bash
cd client
npm run build
```

### Automated Storage Cleanup
`server/src/jobs/cleanupJob.js` automatically runs on server startup and every **60 minutes** to remove temporary files older than **24 hours** from `server/uploads/`.

  -   -   - 

## 🛡️ Security & Resilience

  -  **JWT & Role  - Based Access Control:** Protected endpoints enforce `requireAuth` (7  - day signed JWTs) and admin routes enforce `requireAdmin` (`403 Forbidden` for non  - admin roles).
  -  **Password Hashing:** User passwords are salted and hashed with `bcryptjs` (`10` salt rounds) via Mongoose pre  - save hooks and stripped from JSON serialization.
  -  **Upload Validation & Limits:** `uploadMiddleware.js` validates MIME types and extensions (`.pdf`, `.docx`, `.doc`, `.txt`, `.csv`, `.xlsx`, `.xls`, `.json`, `.png`, `.jpg`, `.jpeg`, `.webp`, `.tiff`) with randomized UUID filenames and a `200 MB` Multer ceiling.
  -  **Resilient AI & DB Fallbacks:** `aiService.js` automatically retries across a Gemini model fallback chain on `429`/`404` responses and degrades gracefully to deterministic heuristic outputs if `GEMINI_API_KEY` is unconfigured; `db.js` automatically falls back to local MongoDB if a primary/Atlas URI is unreachable.
  -  **Long  - Running Request Support:** HTTP server timeouts are tuned to `300000 ms` (5 minutes) for large PDF uploads, OCR, and AI generation.

  -   -   - 

## 📄 License

Licensed under the [MIT License](LICENSE).

  -   -   - 

<p align="center">
  <b>Docify</b>  -  SmartDataAbstract AI for Every Document, Dataset & Workflow.
</p>
