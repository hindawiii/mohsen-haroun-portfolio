# Mohsen Haroun Portfolio

اريد بناء موقع بورتفوليو احترافي لي كمهندس ذكاء اصطناعي وتطبيقات ويب متكاملة (Mohsen Haroun - AI & Full-Stack Engineer) بتصميم داكن وعصري، يدعم اللغتين العربية والإنجليزية مع RTL/LTR بالكامل، ويعرض مشاريعي وتطبيقاتي الحالية حتى التي لا تزال قيد التطوير بطريقة هندسية احترافية وذكية توضح المعمارية والتحديات البرمجية، مع لوحة تحكم مخصصة ومحمية في مسار منفصل تماماً `/admin` تتيح لي التحكم وتعديل محتوى الموقع بالكامل من الهيدر إلى الفوتر وحفظ التعديلات فوراً.

### Locked
- **Personal Identity & Contact:**
  - Name: Mohsen Haroun (محسن هارون)
  - Role: AI & Full-Stack Engineer
  - Email: mohsentiben@gmail.com
  - GitHub: https://github.com/hindawiii
- **Theme & Visual Direction:**
  - Ultra-sleek engineering dark mode (Deep Obsidian/Slate background `#090d16` / `#0b0f19`, subtle border highlights `#1e293b`, cyan/emerald electric accents `#06b6d4`, `#10b981`).
  - Tech glow and subtle spotlight hover effects on project cards.
  - Smooth animated tech ticker marquee (Python, TypeScript, React, Next.js, FastAPI, PyTorch, Gemini API, Supabase, PostgreSQL, Docker, Tailwind CSS).
- **Bilingual & Directional Support (i18n):**
  - Seamless toggle between Arabic (العربية - RTL) and English (LTR).
  - All headlines, descriptions, labels, navigation, and modal details translated smoothly with native typography (e.g. Cairo/Tajawal font for Arabic, Inter/Geist for English).
- **Public Structure & Navigation:**
  - Header: Monogram/Logo "MH" (Mohsen Haroun), Nav links (Projects, AI Lab & Architecture, Skills, About, Contact), Language switcher (AR/EN), GitHub direct link, Download/View Resume action.
  - Note: The `/admin` route is deliberately unlisted from public visitor navigation.
- **Featured Projects (Initial Curated Data in `src/data/projects.ts`):**
  1. **Al-Foras (Opportunity AI):**
     - Category: AI Engineering
     - Tech: Gemini API, Python, Web Scraping & Ingestion, PostgreSQL/Supabase, TypeScript/React
     - Problem & Solution: Automated pipeline discovering scholarships, jobs, and grants across fragmented sources; uses Gemini AI for semantic parsing, relevance scoring, and matching.
     - Status: "Under Active Development" (قيد التطوير النشط)
     - Repo: https://github.com/hindawiii/Al-Foras-l-Opportunity
  2. **Harfi (Learn & Play):**
     - Category: AI Engineering / Speech
     - Tech: Python, Arabic Phonetics Processing, Audio Analysis, Speech Recognition, React/Vite
     - Problem & Solution: Educational speech assistant tailored for Arabic phonology, diacritics (تشكيل), and vocal pronunciation accuracy with interactive feedback loops.
     - Status: "Under Active Development" (قيد التطوير النشط)
     - Repo: https://github.com/hindawiii/Harfi-Learn-Play
  3. **Zool Kaarb (Rasma AI):**
     - Category: AI Engineering / Multimodal
     - Tech: WASM, FFmpeg, Supabase Edge Functions, Local Media Processing, Multimodal LLM
     - Problem & Solution: Sudanese dialect-aware conversational AI and multimodal assistant supporting real-time audio/voice pipelines and client-side WASM processing.
     - Status: "Under Active Development" (قيد التطوير النشط)
     - Repo: https://github.com/hindawiii/zoolkaarb-sudanese-ai-assistant
  4. **Nadi Market:**
     - Category: Full-Stack / E-Commerce
     - Tech: React, TypeScript, State Management, Automated Testing Suite (20+ tests), Tailwind CSS
     - Problem & Solution: E-commerce platform built with robust test coverage, scalable state architecture, product catalog filtering, and resilient checkout flows.
     - Status: "MVP / In Testing" (نسخة أولية / قيد الاختبار)
     - Repo: https://github.com/hindawiii/Nadi
  5. **So-Beauty:**
     - Category: Full-Stack / E-Commerce
     - Tech: React, Vite, Tailwind CSS, Responsive UI Design
     - Problem & Solution: High-performance modern beauty storefront with responsive design, dynamic cart drawer, and optimized media delivery.
     - Status: "Under Development" (قيد التطوير)
     - Repo: https://github.com/hindawiii/So-Beauty
  6. **Portfolio Pro:**
     - Category: Web & Systems
     - Tech: React, Modern CSS, Micro-interactions
     - Problem & Solution: Clean engineering showcase highlighting interactive components and performance-oriented layouts.
     - Status: "Live Showcase" (معرض حي)
     - Repo: https://github.com/hindawiii/Portfolio-pro
- **Project Cards & Architecture Modals:**
  - Filterable by Category: "All", "AI Engineering", "Full-Stack & E-Commerce".
  - Each card displays status tag with colored pulse indicator, key tech badges, concise 2-sentence summary, GitHub link, and "Architecture & Technical Deep-Dive" button.
  - Deep-dive modal shows architecture overview diagram/steps, current engineering challenges & data pipeline solutions, and planned next milestones.
- **Dedicated Admin Control Panel (`/admin`):**
  - Route: `/admin`
  - Protected by a developer passkey (PIN, with default provided e.g. `2026` or quick passkey setup, stored in secure local state).
  - Complete CMS functionality to edit live content:
    - Personal info (Name, Title, Bio, Email, GitHub, Status).
    - Hero section text (Arabic & English).
    - Projects manager: Add new project, edit existing projects, toggle visibility, reorder, update status tag, edit links & tech stacks.
    - Skills & Tech stacks editor.
    - Contact & Footer settings.
  - Data Persistence: Reactive Content Store using `localStorage` with live fallback to default data, complete with "Export JSON", "Import JSON", and "Reset to Defaults" buttons so the developer has total control and edits reflect immediately in the live UI.

### Open
- Exact layout spacing, typography scales, smooth scroll behaviors, and responsive drawer menus for mobile devices.
- Interactive contact form with client-side validation, instant feedback toasts, and mailto fallback.
- Engineering Lab / Interactive Pipeline visualizer showing data flow (User Voice/Data -> Preprocessing/WASM -> LLM/API -> Realtime Output).

build a real working app, not a clickable prototype; the screen and kit files show layout, content and look (a wireframe's, structure only) and are never code to copy. The screens are the moments the user designed, not the whole product. Before building, walk through each flow as its user would and design what the pictures leave out, as a product designer would for this product: the steps a flow needs to finish and how the app responds to what the user does, including the moments its users will actually run into, like waiting on something or finding nothing yet. Add nothing a user of this product would never meet, and keep an app the user wants simple, simple. Never leave a step the product's core flows need as "coming soon", unless the brief says the user chose to. Where such a step needs an outside service, build every part up to it and say in your reply what's left to connect. Fill product gaps only, never a look the design set: an added step reuses the UI kit's tokens, chrome and parts and the nearest designed screen's layout, with no new visual direction. Look at every screen's picture before writing code; design.md says which picture or sheet holds each screen. Open the UI kit's shells and parts HTML for the header, tab bar, composer and components, not only its tokens. Use each finished screen's copy exactly as design.md lists it; never invent copy for one. A wireframe under design.md's Wireframes gives structure only: build it in the design's look, as design.md says. The screens' photos are placeholders for the mockups only: replace every photo design.md lists with the user's own upload for it, else as design.md says (a photo without people re-composed with imagegen--edit_image from it as a reference, a photo of people generated from its brief and never from the photo), and ship no set photo or its URL. For a design that came with no design.md, every photo on assets.lovable.dev or images.unsplash.com is a set photo: replace it with the user's own upload for it, else a new image generated for its slot, any person in it one who doesn't exist, never from the photo or a picture showing it. Build and check each screen at the canvas it was drawn at: phone 393×764, tablet landscape 1133×744, tablet portrait 744×1133, desktop 1280×832. After building, screenshot the app at those sizes and states, compare each finished screen with its picture, and fix every visual difference you didn't choose; check a wireframe's screen against its structure, never its grey look. End your reply with "Changed from the mockups": each deliberate change and why, and "Added beyond the mockups": each step, state or interaction you built that no screen shows.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/99df33b3-bc35-4920-b434-52a6ff39d013).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
