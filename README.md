# WorkSphere — Assessment 01: Frontend Architecture & Role-Based Access

A responsive Next.js App Router application built with deliberate Server and Client Component boundaries, server-enforced role-based route protection, accessible navigation, validated reusable forms, and automated test coverage.

---

## 1. Tech Stack

- **Framework:** Next.js (App Router), React, TypeScript
- **Styling:** Tailwind CSS
- **Forms & Validation:** React Hook Form, Zod
- **Testing:** Vitest, React Testing Library (`jsdom`)

---

## 2. Prerequisites & Setup

### Prerequisites
- Node.js 18+ and `npm`

### Installation & Local Development
1. Clone the repository and enter the project directory:
   ```bash
   git clone <YOUR_GITHUB_REPO_URL>
   cd worksphere-frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser. You will be redirected to `/login`, where you can sign in using any of the five built-in test roles:
   - **Platform Admin** (`/admin`, `/org`, `/projects`, `/audit`)
   - **Organization Owner** (`/org`, `/projects`, `/audit`)
   - **Project Manager** (`/projects`)
   - **Member** (`/projects`)
   - **Auditor** (`/audit`)

### Production Build & Tests
- **Verify production build:**
  ```bash
  npm run build
  ```
- **Run automated test suite:**
  ```bash
  npx vitest run
  ```
  A captured output of the passing test suite is included in `test-results.txt`.

---

## 3. Application Screenshots

### Role-Based Login (`/login`)
Displays the authentication entry point allowing users to sign in as any of the five system roles.
![WorkSphere Login](docs/screenshots/01-login-role-selection.png)

### Platform Admin View (`/org`)
Shows the full administrative sidebar (`Platform Admin`, `Organizations & Teams`, `Audit Logs`) alongside the user invitation form.
![Platform Admin View](docs/screenshots/02-platform-admin-org.png)

### Invitation Submission Feedback (`/org`)
Confirms successful form validation and server submission with an accessible status banner.
![Invitation Success](docs/screenshots/03-invite-success-feedback.png)

### Organization Owner View & Role Selector (`/org`)
Demonstrates role-scoped navigation (`Organizations & Teams`, `Projects & Tasks`) and the role assignment dropdown.
![Org Owner View](docs/screenshots/04-org-owner-role-dropdown.png)

### Project Manager View (`/projects`)
Restricts navigation exclusively to the `Projects & Tasks` workspace for Project Managers.
![Project Manager View](docs/screenshots/05-project-manager-view.png)

### Member View (`/projects`)
Enforces least-privilege UI access by displaying only the `Projects & Tasks` section for standard Members.
![Member View](docs/screenshots/06-member-view.png)

### Auditor View (`/audit`)
Isolates Auditor access strictly to the `Audit Logs & Activity Timeline` workspace.
![Auditor View](docs/screenshots/07-auditor-view.png)

---

## 4. Project Structure

```text
docs/
└── screenshots/             # Captured UI evidence across all 5 roles
src/
├── app/
│   ├── admin/               # Platform Admin dashboard (protected)
│   ├── org/                 # Organization & Teams workspace + InviteForm (protected)
│   ├── projects/            # Projects workspace (protected)
│   ├── audit/               # Audit logs view (protected)
│   ├── login/               # Role-selection login page (Client Component)
│   ├── unauthorized/        # 403 Access Denied fallback page
│   ├── layout.tsx           # Root application layout
│   ├── page.tsx             # Root redirect to /login
│   └── api/
│       ├── auth/            # Session login & logout route handlers
│       └── invitations/     # Server-enforced invitation creation endpoint
├── components/
│   ├── Sidebar.tsx          # Responsive, accessible role-aware navigation (Client Component)
│   └── InviteForm.tsx       # Reusable validated user invitation form (Client Component)
├── lib/
│   ├── auth.ts              # Server-only session cookie parsing & requireRole() guard
│   ├── roles.ts             # Shared role types, labels, and route permission matrix
│   └── service.ts           # Backend validation, authorization checks, and safe errors
└── __tests__/
    └── app.test.tsx         # Vitest + React Testing Library automated test suite
```

---

## 5. Architecture & Design Decisions

### Deliberate Server / Client Component Split
- **Server Components & Guards (`src/lib/auth.ts`, route `page.tsx` files):** Session verification using `next/headers` runs exclusively on the server. Each protected route calls `requireRole()` before rendering—redirecting unauthenticated visitors to `/login` and unauthorized roles to `/unauthorized`.
- **Shared Client-Safe Metadata (`src/lib/roles.ts`):** Role definitions and navigation rules are isolated from server-only imports so Client Components (`Sidebar.tsx`, `login/page.tsx`) can consume them without bundling server APIs.
- **Interactive Client Islands (`Sidebar.tsx`, `InviteForm.tsx`):** Only components requiring browser state, mobile drawer toggles, or form submission interactivity opt into `'use client'`.

### Backend Enforcement & Safe Error Handling
- UI navigation hides links a role cannot access, while `src/lib/service.ts` and `POST /api/invitations` enforce all business rules on the server:
  - **Authorization (`403`):** Rejects invitation requests from roles other than `platform_admin` and `org_owner`.
  - **Input Validation (`400`):** Validates payloads with Zod (`inviteSchema`) before processing.
  - **Conflict Handling (`409`):** Prevents duplicate invitations (e.g., `taken@worksphere.io`).
  - **Safe Responses:** Catches unexpected exceptions and returns clean, user-friendly JSON messages without leaking stack traces, credentials, or internal server details.

### Accessibility & Responsive Navigation
- **Keyboard & Screen Reader Support:** Includes a skip-to-content link (`#main`), semantic `<nav aria-label="Primary navigation">`, `aria-current="page"` on active routes, and responsive mobile drawer controls (`aria-expanded`).
- **Accessible Form Feedback:** Form inputs bind validation messages via `aria-invalid`, `aria-describedby`, and `role="alert"` / `role="status"` live regions.

---

## 6. Automated Testing Coverage

`src/__tests__/app.test.tsx` verifies four core scenarios:
1. **Authorization Boundary:** Confirms a `member` role is denied access to admin routes and rejected with `403` when attempting to create an invitation.
2. **Invalid Input Handling:** Verifies client-side Zod validation blocks malformed emails and displays accessible error messages without triggering a network request.
3. **Success Path:** Confirms valid invitation submissions call `POST /api/invitations` and render confirmation feedback.
4. **Failure Path:** Simulates a `500 Internal Server Error` and verifies the UI surfaces a safe error alert without exposing stack traces.