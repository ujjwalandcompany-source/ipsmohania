# IPS Mohania School Website - Technical Repository & Audit Documentation

An authoritative current-state documentation and architecture reference for the **Indian Public School (IPS) Mohania** website platform.

---

## 1. Project Overview & Lifecycle Status

This repository is a custom-designed portal built for **IPS Mohania (Kaimur, Bihar)** to serve two primary audiences:
1.  **Public Stakeholders (Parents, Students, Visitors)**: A dynamic informational website detailing admissions rules, academic pillars, dynamic notifications/circulars, photo galleries, upcoming events, and online admission form integrations.
2.  **School Administrators**: A secure administrative panel (`/admin`) for manage user accounts, publishing school notices, updating upcoming events, adding gallery images, embedding registration forms, and updating website configuration data.

### 1.1 Implementation Lifecycle Stage
*   **Lifecycle Phase**: Early Development / Transitioning to Handover
*   **Primary Focus**: Content Management System (CMS) capability for notices, gallery items, forms, and dynamic parameters.
*   **Production Readiness Rating**: **Partially Ready**. The administrative control plane, notice board, dynamic website data, and form embedding work fully. However, critical features like Cloudinary uploads are blocked due to missing config, event banners and notice attachments are non-functional (fields missing on forms), and the public contact form is entirely mocked. Testing and observability systems are completely absent.

---

## 2. System Architecture

The platform is designed as a **Next.js 15 App Router Monolith** using NextAuth for route/action-level security, Prisma ORM for relational queries, and server actions for state mutations.

### 2.1 Request & State Mutation Lifecycle
```mermaid
sequenceDiagram
    actor User as Parent/Student/Admin
    participant FW as Next.js Middleware
    participant PG as Page/Server Component
    participant SA as Server Action
    participant SVC as Service Layer
    participant DB as Prisma (PostgreSQL)

    User->>FW: Request Route (e.g. /admin/notices)
    alt is Protected Admin Route
        FW->>FW: Validate Session (NextAuth.js v5 JWT)
        alt Session Invalid/Expired
            FW-->>User: Redirect to /admin/login
        end
    end
    FW->>PG: Render Page
    PG->>SVC: Fetch Data (e.g. getAllNotices())
    SVC->>DB: SQL Query
    DB-->>SVC: Rows Data
    SVC-->>PG: Models / Records
    PG-->>User: HTML + React Client Component

    User->>SA: Submit Form / Action (e.g. deleteNoticeAction(id))
    SA->>SA: auth() Session Validation
    alt Session Unauthorized
        SA-->>User: Return { success: false, error: 'Unauthorized' }
    end
    SA->>SVC: Call Service (e.g. deleteNotice(id))
    SVC->>DB: SQL Delete
    DB-->>SVC: Result
    SVC-->>SA: Complete
    SA->>SA: revalidatePath() cache update
    SA-->>User: Return { success: true }
```

---

## 3. Technology Stack

*   **Runtime & Framework**: Node.js, Next.js 15 (App Router), React 19, TypeScript
*   **Database & Persistence**: PostgreSQL, Prisma ORM v7, `@prisma/adapter-pg` for custom connection pooling
*   **Authentication & Security**: NextAuth v5 (Beta), `bcryptjs` (for password hashing), `dompurify` (client-side iframe sanitization)
*   **Styling**: TailwindCSS 4, `@tailwindcss/postcss`
*   **Form Validation**: React Hook Form, Zod schema validation
*   **UI Components**: Lucide Icons (`lucide-react`), React Hot Toast (`react-hot-toast`), custom UI primitives

---

## 4. Feature Readiness Inventory

The following table documents the actual implementation status of major modules:

| Feature | Frontend | Backend | Database | Auth/Permissions | Tests | Overall Status | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Admin Management** | Implemented | Implemented | Implemented | `SUPERADMIN` Role Guarded | None | **Production-Ready** | Full CRUD, self-deletion and last-superadmin deletion checks. |
| **School Notices** | Implemented | Implemented | Implemented | Checked | None | **Production-Ready** | Supports pinning, pub/draft status. Pinned items sort first. |
| **Website Configs** | Implemented | Implemented | Implemented | Checked | None | **Production-Ready** | Dynamic updates of principal details, contact info, and metrics. |
| **Online Forms** | Implemented | Implemented | Implemented | Checked | None | **Production-Ready** | Embeds Google Forms safely via `dompurify` sanitization inside iframe. |
| **Media Gallery** | Implemented | Implemented | Implemented | Checked | None | **Partially Implemented** | **Blocked in Dev**: Cloudinary variable `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is missing. |
| **Events Banners** | Absent | hardcoded | Implemented | Checked | None | **Partially Implemented** | Forms do not support banner upload; server action hardcodes `imageUrl` to `undefined`. |
| **Notice Attachments** | Implemented | Absent | Implemented | None | None | **Partially Implemented** | Public cards support rendering attachments, but admin forms cannot upload or link them. |
| **Contact Form** | Mocked | Absent | Absent | None | None | **Mocked / UI Only** | Submission is simulated using a client-side `setTimeout` (no data is stored). |
| **Video Spotlight** | Mocked | Absent | Absent | None | None | **Mocked / UI Only** | Play button redirects to Rickroll YouTube URL (`dQw4w9WgXcQ`) in a new tab. |

---

## 5. Engineering Area Readiness Assessments

### 5.1 Frontend Readiness
*   **Responsive layouts**: Excellent mobile compatibility using Tailwind. Header navigation collapses into a responsive side-drawer.
*   **Validation**: Robust validation on all forms using client-side Zod resolvers.
*   **Loading & Error States**: Admin dashboards display spinner indicators during database write operations.
*   **Authentication UX**: Portal login checks and validation errors are handled correctly, although navigating to `/admin/login` when already logged in doesn't automatically redirect back to `/admin/dashboard`.

### 5.2 Backend Readiness
*   **Architecture**: Good separation of concerns. Server actions in folder routes call isolated database queries from `src/services/`.
*   **Pagination/Filtering**: Not implemented. All database records (events, notices) are loaded into memory and filtered locally (e.g. past vs. upcoming events in `events/page.tsx`).
*   **Rate Limiting / Idempotency**: None. The platform has no safeguards against request spam or duplicate submissions.

### 5.3 Database Readiness
*   **Schema Consistency**: `prisma/schema.prisma` defines the database layout correctly.
*   **Dead Schema**: `Testimonial` and `AuditLog` tables exist in migrations but are completely orphaned in the codebase.
*   **Constraints**: Foreign keys between user and notice/gallery/form/event items are correctly set up with cascading rules.

### 5.4 Authentication & Authorization Readiness
*   **Session Management**: JWT session strategy. Route guard matches `/admin/*` via Next.js Middleware.
*   **Disconnected Logic**: `User.sessionExpiry` is editable in admin accounts, but NextAuth configuration statically relies on `SESSION_EXPIRY_SECONDS` from the environment, ignoring the user-level database value.
*   **MFA/2FA**: None.

### 5.5 Testing Readiness
*   **Coverage**: **0%**. There are no unit, integration, or E2E testing frameworks installed, and no test suite files exist.

### 5.6 Observability Readiness
*   **Logging**: Standard `console.error` blocks catch database actions, but there is no structured file logging, audit logging, or third-party APM/telemetry integration.

---

## 6. Directory Structure Reference

```
├── prisma/                          # Database configurations & migrations
│   ├── migrations/                  # SQL migration history
│   └── schema.prisma                # Relational database models (PostgreSQL)
├── scripts/                         # Command-line administrative scripts
│   └── fix-superadmin.ts            # Forced superadmin credentials sync
├── src/
│   ├── app/                         # Routing pages and client layouts
│   ├── components/                  # Shared modular components
│   │   ├── layout/                  # Navigation bars, safe form embeds, footers
│   │   ├── sections/                # Home sections (Hero, banners, metrics)
│   │   └── ui/                      # Atom design elements (Badges, Buttons)
│   ├── config/                      # Static metadata presets & mocks
│   ├── lib/                         # NextAuth security configurations
│   └── services/                    # Database Prisma query services
```

---

## 7. Environment Variables Reference

Create a `.env` file in the root directory matching this schema:

| Variable | Description | Requirement | Example |
| :--- | :--- | :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string | **Required** | `postgresql://user:password@localhost:5432/db` |
| `AUTH_SECRET` | NextAuth encryption secret | **Required** | `any-secure-random-64-character-string` |
| `AUTH_URL` | Application root domain | **Required** | `http://localhost:3000` |
| `AUTH_TRUST_HOST` | Proxy host Trust flag | Optional (Required on VPS) | `true` |
| `ADMIN_USERNAME` | Default superadmin name | **Required** | `superadmin` |
| `ADMIN_PASSWORD` | Default superadmin password | **Required** | `Admin@IPS2024` |
| `SESSION_EXPIRY_SECONDS` | JWT login validity limit | Optional (Defaults to `86400`) | `86400` |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary Name (missing in preset) | **Required (for Gallery)** | `your_cloud_name` |

---

## 8. Available Scripts & Commands

Run these tasks using `npm run <command>`:

*   `dev`: Starts the local Next.js development server on `http://localhost:3000`.
*   `build`: Compiles the optimized production Next.js output bundle.
*   `start`: **Warning**: Launches development mode via `npm run dev`. To run the compiled build, use `start:prod`.
*   `start:prod`: Runs the Next.js production build server.
*   `db:seed`: Wipes the database and populates dynamic settings values + creates the superadmin user.
*   `db:seed:reset`: Drops tables and resets table structures.
*   `fix:admin`: Overrides or updates the superadmin password in the database to match `.env`.
*   `lint`: Executes ESLint code quality tests.
*   `postinstall`: Re-generates the local Prisma Client library.

---

## 9. Local Development Setup

### 9.1 Prerequisites
*   Node.js (v18.x or v20.x recommended)
*   PostgreSQL instance running locally or hosted

### 9.2 Setup Workflow
1.  **Clone & Install Dependencies**:
    ```bash
    git clone <repository-url>
    cd ipsmohania
    npm install
    ```
2.  **Environment Setup**:
    *   Copy `.env.example` to `.env` (NOT `.env.local` or NextAuth v5 will fail to detect variables in development):
    ```bash
    cp .env.example .env
    ```
    *   Configure database URL and secrets.
3.  **Synchronize Prisma Schema**:
    ```bash
    npx prisma generate
    npx prisma migrate dev
    ```
4.  **Database Seeding**:
    *   Populate initial configurations and create the default admin account:
    ```bash
    npm run db:seed
    ```
5.  **Configure Media Gallery (Optional)**:
    *   Log in to Cloudinary and create an **unsigned upload preset** named `ips_mohania_gallery`.
    *   Define `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` in `.env`.
6.  **Run Development Server**:
    ```bash
    npm run dev
    ```

---

## 10. Known Issues & Technical Debt

### 1. Cloudinary upload widget configuration is missing (Priority: **Critical**)
*   **Subsystem**: Gallery (`src/app/admin/gallery/GalleryUploader.tsx`)
*   **Problem**: `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is missing from configuration guidelines, causing the uploader to silently fail to initialize in development.
*   **Action**: Document env variable requirements, populate preset names, and add configuration guards.

### 2. Event Banner images cannot be uploaded (Priority: **High**)
*   **Subsystem**: Events CMS (`src/app/admin/events/EventForm.tsx`)
*   **Problem**: Database expects `imageUrl`, but event form lacks a file selection widget, and server action hardcodes `imageUrl: undefined`.
*   **Action**: Integrate Cloudinary upload widget inside `EventForm.tsx` to save actual banner image URLs.

### 3. Notice Attachments cannot be configured (Priority: **High**)
*   **Subsystem**: Notices CMS (`src/app/admin/notices/NoticeForm.tsx`)
*   **Problem**: Frontend Notice card renders attachments, but admin Notice form lacks fields for uploading attachments.
*   **Action**: Create attachment URL/file inputs inside Notice form.

### 4. Public Contact form is mocked (Priority: **Medium**)
*   **Subsystem**: Public Pages (`src/app/contact/ContactForm.tsx`)
*   **Problem**: Clicking submit simulates actions via a timer and returns success, but the query is discarded.
*   **Action**: Create a database table `ContactEnquiry` and write a Server Action to log inquiries, or integrate an email sender service.

### 5. Dead Database Schemas (Priority: **Medium**)
*   **Subsystem**: Database Layout (`prisma/schema.prisma`)
*   **Problem**: Unused models `Testimonial` and `AuditLog` clutter the database model space.
*   **Action**: Prune the tables or write services utilizing them.

---

## 11. Production Readiness Checklist

### Application Core
*   [x] Secure admin dashboards complete
*   [x] dynamic website metadata configurations functioning
*   [x] Online forms rendering safely
*   [ ] Event banner image upload working
*   [ ] Notice attachment configuration working
*   [ ] Real contact form submissions working

### Security & Access Control
*   [x] Middleware route protection active
*   [x] Server actions session auth check complete
*   [x] Strong password hashing implemented
*   [ ] Multi-Factor Authentication (MFA) available

### Database
*   [x] PostgreSQL migrations configured
*   [x] Initial metadata records seeded
*   [ ] Database automatic backups verified

### DevOps & QA
*   [ ] Unit and integration test suites passing
*   [ ] Automated error monitoring configured
*   [ ] Structured file logging/observability active
