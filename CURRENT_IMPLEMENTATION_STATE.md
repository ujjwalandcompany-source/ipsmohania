# IPS Mohania School Website - Forensic Audit Report
**Baseline Current-State Implementation Baseline**

---

## 1. Architectural Status & Codebase Map

### 1.1 Verified Technology Stack
*   **Core Framework**: Next.js 15 (App Router) & React 19
*   **Database & ORM**: PostgreSQL database with Prisma ORM v7
*   **Authentication**: `next-auth` v5 (Beta) using a JSON Web Token (JWT) session strategy
*   **Styling**: Vanilla CSS with TailwindCSS 4 integration
*   **Form Management**: React Hook Form, Zod schema resolvers (`@hookform/resolvers/zod`), and Zod validation
*   **Key Utilities**: `bcryptjs` (password hashing), `date-fns` (date formatting), `dompurify` (embed code HTML sanitization), and `react-hot-toast` (notifications)

### 1.2 Module Directory Mapping
```
├── prisma/                          # Database configurations
│   ├── schema.prisma                # Core database schema
│   ├── seed.ts                      # Seeder for defaults & superadmin credentials
│   └── seed-reset.js                # Utility to clean database tables
├── scripts/                         # Operational helper scripts
│   └── fix-superadmin.ts            # Command line helper to recover/reset admin credentials
├── src/
│   ├── app/                         # App Router page components
│   │   ├── admin/                   # Secure administrative control plane
│   │   │   ├── admins/              # User management screen (Restricted to SUPERADMIN)
│   │   │   ├── dashboard/           # Summary analytics & stats board
│   │   │   ├── events/              # School news & events dashboard
│   │   │   ├── gallery/             # Campus media gallery dashboard
│   │   │   ├── login/               # Portal sign-in credentials form
│   │   │   ├── notices/             # Notices management dashboard
│   │   │   └── website-data/        # Dynamic configurations (about details, contact info)
│   │   ├── about/                   # Public Story, Mission & Vision page
│   │   ├── academics/               # Public CBSE Curricula features page
│   │   ├── admissions/              # Public admissions instructions & form links
│   │   ├── contact/                 # Public school location map & enquiry form
│   │   ├── events/                  # Public calendar of upcoming & past events
│   │   ├── forms/                   # Public listing of active registration forms
│   │   ├── gallery/                 # Public media photo grid & lightbox viewer
│   │   └── notices/                 # Public notices board
│   ├── components/                  # Shared modular components
│   │   ├── layout/                  # Navigation bar, footer, admin sidebar, custom safe iframe embeds
│   │   ├── public/                  # Public UI modules (notices ticker)
│   │   ├── sections/                # Modular landing page components (Hero, banners, metrics grid)
│   │   └── ui/                      # Reusable atom design components (Button, input, table, dialog, badges)
│   ├── config/                      # Static configurations & mock presets
│   │   └── home-static.ts           # Hardcoded metrics, toppers list, and video settings
│   ├── lib/                         # Base system configurations
│   │   ├── auth.ts                  # NextAuth credentials provider setup
│   │   └── auth.config.ts           # Route middleware matching & session policies
│   └── services/                    # Database interface Layer (Prisma Queries)
│       ├── auth.service.ts          # Authentication queries & password verification helpers
│       ├── event.service.ts         # Event queries & mutations
│       ├── form.service.ts          # Online form queries & range-based filters
│       ├── gallery.service.ts       # Media item queries & categorization helpers
│       ├── notice.service.ts        # Notices board queries & mutations
│       ├── prisma.ts                # PostgreSQL adapter client instantiator
│       ├── user.service.ts          # System user accounts CRUD operations
│       └── websitedata.service.ts   # Dynamic website configuration values queries
```

---

## 2. Feature Completeness Review

Features have been audited and categorized below by their implementation maturity:

### 2.1 Production-Ready (Fully Functional)
1.  **Administrative Portal Security & Control Plane**:
    *   Secure routes and middleware redirect matching.
    *   Admin account CRUD operations (`src/app/admin/admins`) with role-based restriction (`SUPERADMIN` only).
    *   Self-deletion and last-superadmin deletion checks.
2.  **School Notices System**:
    *   Full publishing pipeline (`src/app/admin/notices` & `src/app/notices`) supporting: creation, deletion, pins, and public visibility toggle.
    *   Sorts pinned notices to the top and filters by "Pinned Only" on the public notice board.
3.  **Dynamic Configurations (WebsiteData)**:
    *   Dynamic website data settings page (`src/app/admin/website-data`) allowing admin to edit values (e.g. `about_mission`, `principal_message`, `contact_address`).
    *   Edits propagate across client sections instantly.
4.  **Online Registrations / Admission Forms Embeds**:
    *   Form embedding service (`src/app/admin/forms` & `src/app/forms`) allowing creation of registration forms utilizing raw Google Forms iframe code.
    *   Supports date-range validity checks (`openDate` and `closeDate`).
    *   Safe rendering uses `dompurify` on the client side to sanitize code while rendering the iframe safely.

### 2.2 Partially Implemented (Missing Backend/Frontend integrations)
1.  **Campus Media Gallery Uploader**:
    *   Requires Cloudinary to upload images via an unsigned preset `ips_mohania_gallery`.
    *   **Blocker**: The required environment variable `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is missing from the development `.env.example` file and `.env` config. The upload widget fails to open in local development because initialization is skipped if this variable is blank.
2.  **Event Banner Image Support**:
    *   Database schema includes `imageUrl` for `Event` and public pages check for this field to render the banner.
    *   **Blocker**: The admin creation form (`src/app/admin/events/EventForm.tsx`) has no file input or image field, and the server action (`createEventAction`) hardcodes `imageUrl` to `undefined`, making it impossible to add banner images via the UI.
3.  **Notice Attachments**:
    *   Database schema defines `attachments` Json, and public notice card handles formatting of attachment URL anchors.
    *   **Blocker**: There is no file upload field or attachments input inside `NoticeForm.tsx` or handled in notice server actions.

### 2.3 UI/Mock-Only (Frontend placeholders)
1.  **Contact Message Form**:
    *   The contact form on the public page (`src/app/contact/ContactForm.tsx`) validates user inputs and simulates form submission using a `setTimeout` of 700ms.
    *   **Limitation**: Clicking submit triggers a mock success toast but does not call any API route, database service, or mail handler to save or forward the user message.
2.  **Home Video Spotlight Banner**:
    *   Features a play button linking out to a YouTube link.
    *   **Limitation**: Opens the Rickroll YouTube URL (`dQw4w9WgXcQ`) in a new tab instead of loading an embedded video block.

### 2.4 Dead & Orphaned Database Schema Elements
1.  **`Testimonial` Database Model**:
    *   Defined in `schema.prisma` but completely unused. The homepage testimonial uses the website configuration table instead (`principal_message`, `principal_name`).
2.  **`AuditLog` Database Model**:
    *   Defined in `schema.prisma` but no logger service or queries write to this table.
3.  **`User.sessionExpiry` Database Column**:
    *   Inputted and updated inside the Admin Management form, but NextAuth configuration uses a static environment variable `SESSION_EXPIRY_SECONDS` to set JWT expiry, ignoring the database value.

---

## 3. Security & Authentication Audit

*   **Middleware Route Safeguards**: Enforced via NextAuth `middleware.ts`. All `/admin` subpaths (excluding `/admin/login`) are protected. Non-authenticated users redirect to `/admin/login`.
*   **Password Hashing**: Implemented using `bcryptjs` with a work factor of `12`.
*   **Server Actions Validation**: All mutations inside `actions.ts` retrieve the active session via `auth()` and check user authorization before running database operations.
*   **Administrative Access Guard**: The admin management panel strictly checks if the authenticated user has the `SUPERADMIN` role. Regular `ADMIN` accounts are redirected back to the dashboard.

---

## 4. Environment & Configurations

### 4.1 Essential Environment Variables (`.env`)
*   `DATABASE_URL`: Connection string for PostgreSQL database.
*   `AUTH_SECRET`: Used by NextAuth to sign session tokens.
*   `AUTH_URL`: Canonical URL of the application.
*   `AUTH_TRUST_HOST`: Required for hosting behind reverse proxies.
*   `ADMIN_USERNAME` & `ADMIN_PASSWORD`: Default superadmin login credentials.
*   `SESSION_EXPIRY_SECONDS`: JWT session lifespan.

### 4.2 Database Initialization Workflow
*   `npm run db:seed`: Cleans the database, inserts default website metadata rows, and creates the default superadmin user matching the login credentials specified in the `.env` file.
*   `npm run fix:admin`: Utility script that recreates or updates the default superadmin user's password based on the current `.env` value.

---

## 5. Summary of Technical Debt & Action Items

| Category | Component / File | Issue Description | Recommendation |
| :--- | :--- | :--- | :--- |
| **Missing Config** | `.env.example` | Missing `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` environment variable, breaking the gallery uploader out-of-the-box. | Add the variable to `.env.example` and document the unsigned preset requirement. |
| **Partial Feature** | `EventForm.tsx` & actions | `imageUrl` is hardcoded as `undefined`; events are unable to render custom banners. | Add a Cloudinary media upload widget component to `EventForm.tsx` and pass the returned URL to the server actions. |
| **Partial Feature** | `NoticeForm.tsx` & actions | `attachments` is ignored during creation/update. | Implement attachment link input field on notice creation form. |
| **Mock Logic** | `ContactForm.tsx` | Message submission is mocked with a timeout; messages are lost. | Create an API route that stores contact inquiries in the database or sends an email via SMTP. |
| **Dead Schema** | `schema.prisma` | `Testimonial`, `AuditLog`, and `User.sessionExpiry` represent dead code/database overhead. | Clean schema or implement intended audit logging and testimonial features. |
