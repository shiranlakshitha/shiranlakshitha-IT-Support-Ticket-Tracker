# IT Support Ticket Management System

## 1. Project Overview

The **IT Support Ticket Management System** is a full-stack web
application that allows employees to report technical issues and enables
IT support staff to track, manage, and resolve those issues.

The application will provide a central place to create support requests,
assign them to support staff, communicate through ticket comments, and
monitor support activity through a dashboard.

The frontend will be developed with **Next.js, TypeScript, and
shadcn/ui**. The backend will use **Node.js and Express.js**, with
**MongoDB** as the database.

## 2. Project Objectives

-   Provide employees with a simple way to submit IT support requests.
-   Allow support staff to view, assign, and manage incoming tickets.
-   Track the progress and resolution of each ticket.
-   Keep ticket-related communication in one place.
-   Provide dashboard statistics to help monitor the support workload.
-   Practise full-stack development, REST API design, authentication,
    authorization, and database modelling.

## 3. Technology Stack

  Area                   Technology
  ---------------------- --------------------------
  Frontend framework     Next.js (App Router)
  Programming language   TypeScript
  UI components          shadcn/ui
  Styling                Tailwind CSS
  Icons                  Lucide React
  Backend                Node.js
  API framework          Express.js
  Database               MongoDB
  ODM                    Mongoose
  Authentication         JWT-based authentication
  Password security      bcrypt
  API communication      Fetch API
  Form handling          React Hook Form
  Validation             Zod
  Notifications          Sonner / shadcn toast
  Version control        Git and GitHub

## 4. User Roles

The system will initially support two roles.

### 4.1 Employee

An employee can:

-   Register and log in.
-   Create a support ticket.
-   View tickets they have submitted.
-   View the details and current status of their tickets.
-   Add comments to their tickets.
-   Search and filter their tickets.
-   View their own ticket history.

### 4.2 IT Support Staff

IT support staff can:

-   Log in to the support dashboard.
-   View all tickets.
-   View ticket details and comments.
-   Assign tickets to themselves or another support staff member.
-   Update ticket status and priority.
-   Add comments or progress updates.
-   Search and filter tickets.
-   View ticket statistics.

**Role restriction:** Employees must not be able to access
administrative support functions or view other employees' private
tickets. The backend must enforce these permissions; hiding frontend
controls alone is not sufficient.

## 5. Main Features

### 5.1 Authentication

-   User registration.
-   User login and logout.
-   Password hashing before saving user records.
-   JWT-based authentication.
-   Protected frontend routes.
-   Role-based authorization in backend API endpoints.
-   Display the logged-in user's basic profile information.

For the initial version, users can register as employees. Support staff
accounts should be created or promoted through a controlled process
rather than allowing anyone to select the support role during public
registration.

### 5.2 Ticket Management

Employees can create tickets with:

-   Ticket title.
-   Issue description.
-   Category.
-   Priority.
-   Optional attachment support (can be added later).

Each ticket should have a unique ticket number or identifier.

Support staff can:

-   View ticket details.
-   Assign a ticket to a support staff member.
-   Change the ticket status.
-   Change the ticket priority.
-   Add progress updates through comments.

### 5.3 Ticket Status

Use the following statuses:

  Status        Meaning
  ------------- ------------------------------------------------
  Open          A new ticket that has not yet been handled
  In Progress   A support staff member is working on the issue
  Resolved      The issue has been resolved

A ticket should start with the **Open** status when it is created.

### 5.4 Ticket Priority

Use three priority levels:

  Priority   Meaning
  ---------- -------------------------------------------------
  Low        A minor issue with limited impact
  Medium     A normal issue affecting the user's work
  High       An urgent issue that significantly affects work

### 5.5 Comments and Updates

-   Employees can add comments to their own tickets.
-   Support staff can add comments to tickets they are managing.
-   Comments should show the author's name and creation date.
-   Comments should be displayed in chronological order.
-   Comments should be linked to the relevant ticket.

For the first version, comments are plain text. Real-time chat and email
notifications are outside the initial scope.

### 5.6 Search and Filtering

Users should be able to search tickets using the ticket title or ticket
number.

Available filters should include:

-   Status.
-   Priority.
-   Category.
-   Assigned support staff (support staff view).
-   Creation date (optional enhancement).

Filtering and searching should be handled by the API so that the
application can support larger ticket collections.

### 5.7 Dashboard and Statistics

The support dashboard should display summary cards for:

-   Total tickets.
-   Open tickets.
-   In-progress tickets.
-   Resolved tickets.

The dashboard can also include:

-   Recent tickets.
-   Tickets grouped by status.
-   Tickets grouped by priority.
-   A list of tickets assigned to the logged-in support staff member.

Employee dashboards should show only that employee's ticket statistics
and recent tickets.

## 6. Frontend Pages

Build the frontend using the Next.js App Router and shadcn/ui
components.

  -------------------------------------------------------------------------
  Page                    Route                     Access
  ----------------------- ------------------------- -----------------------
  Login                   `/login`                  Public

  Register                `/register`               Public

  Employee dashboard      `/dashboard`              Employee

  Create ticket           `/tickets/new`            Employee

  My tickets              `/tickets`                Employee

  Ticket details          `/tickets/[id]`           Authorized employee or
                                                    support staff

  Support dashboard       `/support`                Support staff

  All tickets             `/support/tickets`        Support staff

  Support ticket details  `/support/tickets/[id]`   Support staff

  Profile                 `/profile`                Authenticated users
  -------------------------------------------------------------------------

The route list is a suggested structure. It can be adjusted during
implementation, provided role-based access is maintained.

## 7. UI and Design Requirements

Use **shadcn/ui** as the primary component library. The interface should
be clean, consistent, responsive, and suitable for an internal business
application.

Recommended shadcn/ui components:

  Component       Usage
  --------------- ------------------------------------------
  Button          Form actions and page actions
  Input           Text fields and search
  Textarea        Ticket descriptions and comments
  Select          Status, priority, and category selection
  Card            Dashboard statistic cards
  Table           Ticket listing
  Badge           Ticket status and priority indicators
  Dialog          Confirmation and quick actions
  Dropdown Menu   User menu and row actions
  Sheet           Mobile navigation or ticket filters
  Tabs            Dashboard or ticket detail sections
  Avatar          User profile and comment authors
  Skeleton        Loading states
  Alert Dialog    Destructive action confirmation
  Form            Consistent form layouts

### UI guidelines

-   Use a shared application layout with consistent navigation.
-   Use a sidebar for authenticated application sections.
-   Use tables for ticket lists on desktop.
-   Ensure ticket lists remain usable on smaller screens.
-   Use badges to distinguish ticket statuses and priorities.
-   Support both light mode and dark mode with a theme toggle.
-   Include loading, empty, validation-error, and API-error states.
-   Use confirmation dialogs for important actions.
-   Keep forms simple and avoid unnecessary fields.

### Color Palette & Theme (Slate & Cobalt)

The interface will support both **Light Mode** and **Dark Mode** using the
**Slate & Cobalt** palette mapped to CSS variables in Tailwind CSS /
`shadcn/ui`.

#### Surface & Brand Tokens

  Token                Light Mode   Dark Mode    Usage
  -------------------- ------------ ------------ ----------------------------------
  Background           `#F8FAFC`    `#0B1120`    Page canvas
  Card / Surface       `#FFFFFF`    `#111827`    Cards, tables, modals, panels
  Muted / Sidebar      `#F1F5F9`    `#1E293B`    Sidebar, table headers, subtle fills
  Border               `#E2E8F0`    `#263244`    Dividers, card and input borders
  Foreground           `#0F172A`    `#F8FAFC`    Primary text and headings
  Muted Foreground     `#64748B`    `#94A3B8`    Secondary labels, timestamps, metadata
  Primary              `#2563EB`    `#3B82F6`    Primary buttons, active links, focus
  Primary Foreground   `#FFFFFF`    `#FFFFFF`    Text/icons on primary buttons

#### Semantic Status & Priority Badge Tokens

  Meaning               Light Mode (Text / Bg)     Dark Mode (Text / Bg)
  --------------------- -------------------------- --------------------------
  Status: Open          `#1D4ED8` / `#DBEAFE`      `#93C5FD` / `#1E3A8A`
  Status: In Progress   `#B45309` / `#FEF3C7`      `#FCD34D` / `#451A03`
  Status: Resolved      `#047857` / `#D1FAE5`      `#6EE7B7` / `#064E3B`
  Priority: High        `#B91C1C` / `#FEE2E2`      `#FCA5A5` / `#450A0A`
  Priority: Medium      `#C2410C` / `#FFEDD5`      `#FB923C` / `#431407`
  Priority: Low         `#475569` / `#F1F5F9`      `#94A3B8` / `#1E293B`

## 8. Backend and API Requirements

The Express.js backend will expose REST API endpoints. All protected
endpoints must validate the user's authentication and permissions.

Suggested API routes:

### Authentication

  Method   Endpoint               Purpose
  -------- ---------------------- --------------------------------------
  POST     `/api/auth/register`   Register an employee
  POST     `/api/auth/login`      Log in
  GET      `/api/auth/me`         Get the authenticated user's profile

### Tickets

  -------------------------------------------------------------------------------------
  Method                  Endpoint                              Purpose
  ----------------------- ------------------------------------- -----------------------
  POST                    `/api/tickets`                        Create a ticket

  GET                     `/api/tickets/my`                     Get the current
                                                                employee's tickets

  GET                     `/api/tickets/:id`                    Get a ticket the user
                                                                is allowed to access

  GET                     `/api/support/tickets`                Get tickets for the
                                                                support dashboard

  PATCH                   `/api/support/tickets/:id/status`     Update ticket status

  PATCH                   `/api/support/tickets/:id/priority`   Update ticket priority

  PATCH                   `/api/support/tickets/:id/assign`     Assign a support staff
                                                                member
  -------------------------------------------------------------------------------------

### Comments

  -----------------------------------------------------------------------------
  Method                  Endpoint                      Purpose
  ----------------------- ----------------------------- -----------------------
  GET                     `/api/tickets/:id/comments`   Get comments for an
                                                        accessible ticket

  POST                    `/api/tickets/:id/comments`   Add a comment to an
                                                        accessible ticket
  -----------------------------------------------------------------------------

### Dashboard

  Method   Endpoint                    Purpose
  -------- --------------------------- -----------------------------------
  GET      `/api/dashboard/employee`   Get employee dashboard statistics
  GET      `/api/dashboard/support`    Get support dashboard statistics

The backend should return consistent JSON responses and appropriate HTTP
status codes. Validate request bodies, query parameters, and route
parameters before accessing the database.

## 9. MongoDB Data Models

Use MongoDB with Mongoose. The initial database will contain three main
collections.

### 9.1 Users

Suggested fields:

  Field            Type       Description
  ---------------- ---------- -------------------------
  `_id`            ObjectId   User identifier
  `name`           String     Full name
  `email`          String     Unique email address
  `passwordHash`   String     Hashed password
  `role`           String     `employee` or `support`
  `createdAt`      Date       Account creation date
  `updatedAt`      Date       Last update date

### 9.2 Tickets

Suggested fields:

  -----------------------------------------------------------------------
  Field                   Type                    Description
  ----------------------- ----------------------- -----------------------
  `_id`                   ObjectId                Ticket identifier

  `ticketNumber`          String                  Human-readable unique
                                                  ticket number

  `title`                 String                  Short issue title

  `description`           String                  Detailed issue
                                                  description

  `category`              String                  Issue category

  `priority`              String                  `low`, `medium`, or
                                                  `high`

  `status`                String                  `open`, `in_progress`,
                                                  or `resolved`

  `createdBy`             ObjectId                Reference to the
                                                  employee

  `assignedTo`            ObjectId or null        Reference to the
                                                  support staff member

  `createdAt`             Date                    Ticket creation date

  `updatedAt`             Date                    Last update date

  `resolvedAt`            Date or null            Resolution date, if
                                                  resolved
  -----------------------------------------------------------------------

### 9.3 Comments

Suggested fields:

  Field         Type       Description
  ------------- ---------- ---------------------------------------------
  `_id`         ObjectId   Comment identifier
  `ticket`      ObjectId   Reference to the ticket
  `author`      ObjectId   Reference to the user who wrote the comment
  `message`     String     Comment content
  `createdAt`   Date       Comment creation date
  `updatedAt`   Date       Last update date

### Data modelling notes

-   Use Mongoose references between users, tickets, and comments.
-   Add a unique index to the email and ticket number fields.
-   Add indexes to commonly filtered ticket fields such as `status`,
    `priority`, `createdBy`, and `assignedTo`.
-   Use timestamps for created and updated dates.
-   Validate enum fields such as role, status, and priority.
-   Do not store plain-text passwords.
-   Ensure the API checks ticket ownership and role permissions before
    returning or modifying records.

## 10. Suggested Ticket Categories

Start with a small set of categories:

-   Hardware
-   Software
-   Network
-   Account Access
-   Email
-   Other

These can be stored as predefined values in the backend initially. A
category-management feature is not required for the first version.

## 11. Security Requirements

-   Hash passwords with bcrypt.
-   Protect private API endpoints with authentication middleware.
-   Enforce role-based authorization on the backend.
-   Validate and sanitize incoming data.
-   Do not expose password hashes in API responses.
-   Keep secrets and database credentials in environment variables.
-   Configure CORS for the frontend origin.
-   Use secure token handling. Prefer secure, HTTP-only cookies for
    browser authentication rather than storing long-lived authentication
    tokens in local storage.
-   Apply ownership checks so employees can access only their own
    tickets.
-   Restrict support-only operations to support staff.
-   Avoid returning internal error details to clients in production.

## 12. Environment Variables

Example backend `.env` variables:

``` env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/it_support_tickets
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:3000
```

Example frontend `.env.local`:

``` env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Do not commit real `.env` files or secrets to GitHub. Provide an
`.env.example` file with placeholder values.

## 13. Suggested Folder Structure

A simple monorepo structure is recommended:

``` text
it-support-ticket-system/
│
├── frontend/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (employee)/
│   │   │   ├── dashboard/
│   │   │   └── tickets/
│   │   ├── (support)/
│   │   │   └── support/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── tickets/
│   │   └── dashboard/
│   ├── lib/
│   ├── hooks/
│   ├── types/
│   └── public/
│
├── backend/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       ├── validators/
│       ├── utils/
│       └── server.ts
│
├── project.md
├── frontend.md
├── database.md
├── .gitignore
└── README.md
```

This is a suggested starting structure. Keep the implementation
straightforward and avoid adding abstractions until they are useful.

## 14. Development Phases

Build the application in small, testable stages.

### Phase 1 --- Project Setup

-   Create the frontend Next.js TypeScript project.
-   Install and configure Tailwind CSS and shadcn/ui.
-   Create the Express.js backend.
-   Connect the backend to MongoDB.
-   Configure environment variables.
-   Create a basic health-check endpoint.

### Phase 2 --- Authentication and Roles

-   Create the User model.
-   Implement employee registration and login.
-   Hash passwords.
-   Implement authentication middleware.
-   Implement role-based authorization.
-   Build login and registration pages.

### Phase 3 --- Employee Ticket Features

-   Create the Ticket model.
-   Implement ticket creation.
-   Build the create-ticket form.
-   Build the employee ticket list.
-   Build the ticket details page.
-   Allow employees to comment on their own tickets.

### Phase 4 --- Support Staff Features

-   Build the support dashboard.
-   Display all tickets.
-   Implement ticket assignment.
-   Implement status and priority updates.
-   Allow support staff to comment on tickets.
-   Add search and filters.

### Phase 5 --- Dashboard and UI Improvements

-   Add dashboard statistics.
-   Add loading and empty states.
-   Add form validation and useful error messages.
-   Improve responsive layouts.
-   Test role-based access and ticket ownership.

### Phase 6 --- Testing and Documentation

-   Test authentication and authorization.
-   Test ticket creation and updates.
-   Test comments and filtering.
-   Test invalid input and API errors.
-   Document setup instructions and API endpoints.
-   Prepare screenshots for the project portfolio.

## 15. Testing Checklist

### Authentication

-   [ ] Employee can register.
-   [ ] User can log in with valid credentials.
-   [ ] Invalid credentials are rejected.
-   [ ] Passwords are stored as hashes.
-   [ ] Unauthenticated users cannot access protected APIs.
-   [ ] Employees cannot access support-only endpoints.

### Tickets

-   [ ] Employee can create a ticket.
-   [ ] New tickets receive the Open status.
-   [ ] Employee can view their own tickets.
-   [ ] Employee cannot view another employee's ticket.
-   [ ] Support staff can view tickets.
-   [ ] Support staff can assign tickets.
-   [ ] Support staff can update status and priority.
-   [ ] Search and filters return the expected results.

### Comments

-   [ ] Authorized users can add comments.
-   [ ] Comments appear under the correct ticket.
-   [ ] Comment author and timestamp are displayed.
-   [ ] Users cannot comment on tickets they cannot access.

### Interface

-   [ ] Forms show validation messages.
-   [ ] Loading states are displayed while data is being fetched.
-   [ ] Empty states are displayed when there are no tickets.
-   [ ] API errors are presented clearly.
-   [ ] Main pages work on desktop and mobile screen sizes.

## 16. Out of Scope for the First Version

To keep the project beginner--intermediate in difficulty, do not
implement these features initially:

-   Real-time chat or WebSockets.
-   Email and SMS notifications.
-   Complex SLA and escalation workflows.
-   Multi-company or multi-tenant support.
-   Advanced analytics and reporting.
-   File attachment storage.
-   Knowledge base and FAQ management.
-   Automated ticket classification.
-   Docker and cloud deployment.

These can be added later as separate enhancements.

## 17. Definition of Done

The first version is complete when:

1.  Employees can register and log in.
2.  Employees can create and track their own support tickets.
3.  Support staff can view and manage tickets.
4.  Support staff can assign tickets and update their status and
    priority.
5.  Authorized users can add comments.
6.  Search and filtering work.
7.  Dashboards display accurate ticket statistics.
8.  Backend authorization prevents unauthorized access.
9.  The frontend uses a consistent, responsive shadcn/ui design.
10. The application can be run locally using documented setup
    instructions.

## 18. Portfolio Description

**IT Support Ticket Management System** is a full-stack web application
built to streamline internal IT support operations. Employees can submit
and track technical issues, while IT support staff can manage ticket
assignments, priorities, statuses, and communication. The application
uses Next.js, TypeScript, shadcn/ui, Node.js, Express.js, and MongoDB.

The project demonstrates practical experience with REST API development,
authentication, role-based authorization, MongoDB data modelling,
frontend and backend integration, and responsive user interface
development.
