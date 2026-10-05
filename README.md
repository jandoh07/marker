# Marker — Multi-Tenant Learning Management System (LMS)

Marker is a modern, high-performance, multi-tenant Learning Management System built for higher education institutions. Each institution operates within its own dedicated subdomain with isolated academic management, student & lecturer rosters, course offerings, assignments, timed quizzes, and full administrative configuration.

---

## 🌟 Key Features

### 🏢 Multi-Tenant Architecture & Subdomains
- **Subdomain Routing**: Dedicated portal for each tenant (e.g. `https://demo.marker.test:3000`).
- **White-Labeling & Branding**: Custom institution logo upload and display.
- **Tenant Isolation**: Secure data isolation by institution across courses, users, and terms.
- **Data Export & Portability**: Stream and download full institution data in JSON or CSV zip archives.
- **Danger Zone**: Change institution subdomain or permanently delete an institution (with automatic cascade deletions).

### 👥 Role-Based Access Control (RBAC)
- **Institution Admin**: Configure term dates, courses, school ID generation patterns, default passwords, manage student/lecturer directories, and oversee academic offerings.
- **Lecturers**: Manage course offerings, publish course resources, build timed quizzes with automatic grading, and grade assignment submissions.
- **Students**: View registered courses, take timed multi-format quizzes, submit assignments with file attachments, and track grades.

### 📚 Academic & Course Management
- **Terms & Offerings**: Flexible academic calendars (semesters/trimesters) linked to dynamic course offerings.
- **Bulk CSV Ingestion**: Import student and lecturer rosters directly via CSV with custom headers and auto-generated credentials.
- **Resource Repository**: Secure cloud storage for lecture notes, slides, and syllabus files powered by S3 / Cloudflare R2 / MinIO.

### 📝 Assessments & Quizzes
- **Multi-Type Quizzes**: Multiple choice, fill-in-the-blank, and theory questions.
- **Timed Attempts**: Quiz time limits, progress auto-saving, and automated grading for objective questions.
- **Assignments**: Rich description editor (TipTap), file attachments, deadline tracking, and grading with instructor feedback.

### 🔒 Enterprise-Grade Security & Performance
- **Refresh Token Rotation & Family Tracking**: Secure cookie-based authentication with automatic reuse detection and revocation.
- **Strict Multi-Tenant CORS & Origin Verification**: Custom regex and port-matching rules to prevent subdomain takeover, suffix attacks, and open-redirect vulnerabilities.
- **Rate Limiting**: Tiered IP and route-based rate limiters to protect authentication endpoints against brute force attacks.
- **Interactive OpenAPI / Swagger Documentation**: Full interactive API sandbox available at `/api-docs`.

---

## 🏗️ Architecture & Tech Stack

```mermaid
graph TD
    Client["Client (Browser)"] --> Next["Frontend (Next.js 16 / React 19)"]
    Next --> Express["Backend API (Express 5 / Node.js 22)"]
    Express --> DB[(PostgreSQL 16 via Prisma ORM)]
    Express --> S3[("Object Storage (S3 / Cloudflare R2 / MinIO)")]
```

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | [Next.js 16](https://nextjs.org/) (App Router), [React 19](https://react.dev/), [Tailwind CSS v4](https://tailwindcss.com/), [TanStack Query v5](https://tanstack.com/query/latest), [TipTap](https://tiptap.dev/), [Shadcn UI](https://ui.shadcn.com/) / Base UI |
| **Backend** | [Node.js 22](https://nodejs.org/), [Express 5](https://expressjs.com/), [TypeScript](https://www.typescriptlang.org/), [Pino Logger](https://getpino.io/) |
| **Database & ORM** | [PostgreSQL 16](https://www.postgresql.org/), [Prisma ORM 7](https://www.prisma.io/) with multi-file schema models |
| **Object Storage** | [AWS S3 SDK](https://aws.amazon.com/sdk-for-javascript/) compatible (MinIO for local dev, Cloudflare R2 in production) |
| **Validation & Docs** | [Zod 4](https://zod.dev/), [@asteasolutions/zod-to-openapi](https://github.com/asteasolutions/zod-to-openapi), [Swagger UI](https://swagger.io/tools/swagger-ui/) |

---

## 📂 Project Structure

Marker is organized as an npm workspace monorepo:

```
278-learning-management-system/
├── backend/                  # Express 5 REST API
│   ├── prisma/               # Prisma migrations & schema models
│   │   └── models/           # Modular schemas (user, academics, quizzes, etc.)
│   ├── src/
│   │   ├── modules/          # Feature modules (auth, institutions, courses, etc.)
│   │   ├── middleware/       # Security, authentication, CORS & rate limiters
│   │   └── lib/              # S3 client, logger, swagger generator, prisma client
│   └── Dockerfile.dev        # Containerized development backend
├── frontend/                 # Next.js 16 App Router application
│   ├── app/                  # Multi-tenant route groups: (root), tenant/[subdomain]
│   ├── components/           # Reusable UI components & dialogs
│   ├── hooks/                # TanStack Query custom hooks
│   └── lib/                  # Axios tenant interceptors & client utilities
├── packages/
│   └── shared/               # Shared TypeScript types, Zod schemas, & DTOs
├── docker-compose.yml        # Local PostgreSQL & MinIO orchestrator
├── Dockerfile                # Production multi-stage Docker build
└── heroku.yml                # Heroku container deployment manifest
```

---

## 🚀 Getting Started (Local Development)

### 1. Prerequisites
- [Node.js 22+](https://nodejs.org/)
- [Docker & Docker Compose](https://www.docker.com/)
- [Local Domain Resolution Setup](#local-domain-setup) (recommended for subdomain testing)

---

### 2. Local Domain Setup (`/etc/hosts`)

Because Marker is a multi-tenant platform with subdomain routing, add the following test domains to your `/etc/hosts` file (or use wildcard tools like `dnsmasq` or `*.sslip.io`):

```bash
# /etc/hosts
127.0.0.1 marker.test
127.0.0.1 api.marker.test
127.0.0.1 demo.marker.test
```

---

### 3. Installation & Environment Configuration

Clone the repository and install all workspace dependencies:

```bash
git clone https://github.com/<your-username>/278-learning-management-system.git
cd 278-learning-management-system
npm install
```

#### Backend Environment
Create `backend/.env` (or copy from `backend/.env.example`):

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:password@localhost:5432/marker
JWT_ACCESS_SECRET=dev_super_secret_jwt_key_12345
ROOT_DOMAIN=marker.test
API_URL=http://api.marker.test:5000
LOG_LEVEL=debug

# Storage (Local MinIO credentials from docker-compose)
R2_ACCOUNT_ID=local_minio
R2_ACCESS_KEY_ID=minio
R2_SECRET_ACCESS_KEY=password
R2_BUCKET_NAME=marker-resources
R2_PUBLIC_URL=http://localhost:9000/marker-resources
S3_ENDPOINT=http://localhost:9000
```

#### Frontend Environment
Create `frontend/.env.local`:

```env
NEXT_PUBLIC_ROOT_DOMAIN=marker.test:3000
NEXT_PUBLIC_API_URL=http://api.marker.test:5000/api
```

---

### 4. Running with Docker Compose

Start the database, MinIO object store, and backend service:

```bash
docker compose up
```

This starts:
- **PostgreSQL**: `localhost:5432`
- **MinIO S3 & Console**: `http://localhost:9000` (API) & `http://localhost:9001` (Dashboard: user `minio` / password `password`)
- **Backend API**: `http://api.marker.test:5000`

Run database migrations:

```bash
npm run prisma:migrate:deploy --workspace backend
```

---

### 5. Running the Frontend

In a separate terminal, launch the Next.js dev server:

```bash
npm run dev --workspace frontend
```

Visit:
- **Landing Page & Institution Registration**: [http://marker.test:3000](http://marker.test:3000)
- **Tenant Portal (e.g. Demo)**: [http://demo.marker.test:3000](http://demo.marker.test:3000)
- **API Swagger Documentation**: [http://api.marker.test:5000/api-docs](http://api.marker.test:5000/api-docs)

---

## 🧪 Testing & Code Quality

Run backend unit and integration tests (Vitest):

```bash
npm run test --workspace backend
```

Run TypeScript compilation check across all packages:

```bash
npm run build --workspace backend
```

---

## 🚢 Deployment

The repository includes a production-ready, multi-stage `Dockerfile` and `heroku.yml` configured to automatically run database migrations during deployment release:

- **Heroku Deployment**:
  ```bash
  git push heroku main
  ```
- **Custom Production Domains**:
  Set `ROOT_DOMAIN=yourdomain.com`, `API_URL=https://api.yourdomain.com`, and provide your production Cloudflare R2 / AWS S3 bucket credentials.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
