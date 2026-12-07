# IT Support Desk — Ticket Management System

A full-stack internal IT Support Ticket Management System built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS**, and **MongoDB (Mongoose)**. It provides separate role-based workflows for **employees** submitting technical requests and **support staff** triaging, assigning, and resolving tickets—along with a dynamic tag configuration system.

---

## Key Features

- **Authentication & Role-Based Access**
  - Email/password registration and sign-in with `bcryptjs` password hashing.
  - Stateless JWT sessions stored in HTTP-only cookies via `jose`.
  - Role-gated UI routes and API endpoints for `employee` and `support` roles.
- **Employee Portal**
  - Personal dashboard with ticket status and priority breakdowns.
  - Create, view, edit, search, and filter personal tickets (`/tickets`).
  - Live comment thread on each ticket (`/tickets/[id]`).
- **Support Staff Portal**
  - Organization-wide ticket queue (`/support/tickets`) with filters by status, priority, category, assignee, and search.
  - Ticket triage modal and detail view (`/support/tickets/[id]`) to assign support staff, update status (`open`, `in_progress`, `resolved`), and adjust priority.
  - Support analytics dashboard (`/support`).
- **Dynamic Tag & Lookup Management (`/support/settings`)**
  - Support-only CRUD for `MultipurposeTagType` and `MultipurposeTag` (`TICKET_CATEGORY`, `TICKET_PRIORITY`, `TICKET_STATUS`).
  - Supports activating/deactivating tags, setting default tags per type, custom sort ordering, and deletion protection when a tag is referenced by existing tickets.
- **UI & Experience**
  - Responsive sidebar navigation with light/dark theme toggle (`next-themes`).
  - Client & server validation using `react-hook-form` and `zod`, with toast notifications via `sonner`.

---

## Tech Stack

- **Framework**: Next.js `16.5.0` (App Router, Turbopack)
- **Language**: TypeScript `5`, React `19.3.1`
- **Styling & UI**: Tailwind CSS `v4`, `@base-ui/react`, `shadcn`, `lucide-react`, `sonner`, `next-themes`
- **Forms & Validation**: `react-hook-form`, `@hookform/resolvers`, `zod`
- **Database**: MongoDB with `mongoose`
- **Auth & Security**: `jose` (HS256 JWT in HTTP-only cookies), `bcryptjs`

---

## Project Structure

```text
app/
├── (auth)/                 # Public auth pages (/login, /register)
├── (app)/                  # Authenticated app shell
│   ├── dashboard/          # Employee dashboard
│   ├── tickets/            # Employee ticket list & details (/tickets, /tickets/[id])
│   ├── profile/            # User profile & theme preferences
│   └── support/            # Support-only routes (/support, /support/tickets, /support/settings)
└── api/                    # Route handlers (auth, tickets, support, tags, dashboard, health)
components/                 # UI primitives, auth guards, layout shell, ticket & settings views
hooks/                      # Client hooks for dynamic ticket categories, priorities, and statuses
lib/                        # DB connection, JWT session helpers, API clients, serializers, Zod schemas
models/                     # Mongoose schemas (User, Ticket, Comment, Counter, MultipurposeTagType, MultipurposeTag)
types/                      # Shared TypeScript interfaces
```

---

## API Overview

| Area | Endpoints |
| --- | --- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| **Tickets** | `POST /api/tickets`, `GET /api/tickets/my`, `GET /api/tickets/[id]`, `PATCH /api/tickets/[id]`, `GET/POST /api/tickets/[id]/comments` |
| **Support Triage** | `GET /api/support/tickets`, `GET /api/support/assignees`, `PATCH /api/support/tickets/[id]/assign`, `PATCH /api/support/tickets/[id]/status`, `PATCH /api/support/tickets/[id]/priority` |
| **Tags & Settings** | `GET/POST /api/tags`, `GET/POST /api/support/tag-types`, `PATCH/DELETE /api/support/tag-types/[id]`, `GET/POST /api/support/tags`, `PATCH/DELETE /api/support/tags/[id]` |
| **Dashboard & Health** | `GET /api/dashboard/employee`, `GET /api/dashboard/support`, `GET /api/health` |

---

## Getting Started

### Prerequisites

- **Node.js** `20+`
- **MongoDB** (local instance or MongoDB Atlas)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/it_support_tickets
JWT_SECRET=replace_with_a_long_random_secret_at_least_32_characters
NEXT_PUBLIC_API_URL=/api
```

### 3. Initial Database Setup

1. Register an account on `/register` (creates an `employee` user by default).
2. To access `/support` and `/support/settings`, update that user's `role` to `"support"` in the `users` collection in MongoDB.
3. Sign in as the `support` user and open **`/support/settings`** to create your initial `MultipurposeTagType` and `MultipurposeTag` entries:
   - `TICKET_CATEGORY` (e.g., `hardware`, `software`, `network`, `account_access`, `email`, `other`)
   - `TICKET_PRIORITY` (e.g., `low`, `medium` as default, `high`)
   - `TICKET_STATUS` (e.g., `open` as default, `in_progress`, `resolved`)

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint across the project |
