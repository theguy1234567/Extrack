# Extrack

Extrack is a personal finance tracking web application for recording income and expenses, organizing expenses by category, setting budgets, and reviewing financial summaries in a dashboard.

## Tech stack

| Area | Technologies and role |
| --- | --- |
| Application | JavaScript, Next.js 16 App Router, and React 19 for pages, components, and API route handlers |
| HTTP client | Axios for browser requests to the application's API |
| Database | MongoDB and Mongoose for schemas, queries, and aggregation pipelines |
| Authentication | bcryptjs for password hashing; jsonwebtoken for signing and verifying JWTs stored in an HTTP-only cookie |
| Visualization | Chart.js and react-chartjs-2 for the dashboard's bar and doughnut charts |
| UI | Tailwind CSS, Radix UI primitives, shadcn UI styles, and lucide-react icons |
| Tooling | npm scripts and ESLint |

## Architecture

The frontend and API are part of the same Next.js application. Client components call route handlers using Axios; handlers use Mongoose to query MongoDB. Authenticated handlers read the JWT from the request cookie to identify the user.

```mermaid
flowchart LR
    subgraph Browser
        UI["React pages and forms"]
        Dashboard["Dashboard"]
        Charts["react-chartjs-2 / Chart.js"]
        UI -->|"Navigate"| Dashboard
        Dashboard --> Charts
    end

    subgraph NextApp["Next.js application"]
        Auth["Signup and login routes"]
        API["User data and dashboard API routes"]
        Verify["JWT verification helper"]
        Models["Mongoose models"]
        Auth --> Models
        API --> Verify
        API --> Models
    end

    DB[("MongoDB")]
    UI -->|"Axios requests"| Auth
    UI -->|"Axios requests with token cookie"| API
    Dashboard -->|"GET /api/users/getdetails"| API
    Auth -->|"Set HTTP-only token cookie on login"| UI
    Models -->|"Queries and aggregations"| DB
    API -->|"JSON responses"| UI
    API -->|"Dashboard totals and grouped data"| Dashboard
```

### Login and dashboard data flow

```mermaid
sequenceDiagram
    participant Browser
    participant Login as Login route
    participant Dashboard as Dashboard API
    participant DB as MongoDB via Mongoose

    Browser->>Login: POST email and password
    Login->>DB: Find user by email
    DB-->>Login: User and password hash
    Note over Login: Compare bcrypt hash and sign JWT
    Login-->>Browser: Set HTTP-only token cookie
    Browser->>Dashboard: GET /api/users/getdetails with cookie
    Note over Dashboard: Verify JWT and obtain user ID
    Dashboard->>DB: Run five user-scoped aggregations
    DB-->>Dashboard: Totals and grouped results
    Dashboard-->>Browser: JSON dashboard data
    Note over Browser: Render cards and Chart.js charts
```

## Features and data model

- **Accounts:** Sign up with a username, email, and password, then log in to receive an authenticated session cookie.
- **Expenses:** Store a name, amount, description, category, creator, and timestamps. Expense records also include recurrence-related fields (`isRecurring`, `recurrencePeriod`, and `nextBillingDate`).
- **Income:** Store a source, amount, optional description, creator, and timestamps.
- **Categories:** Categories are associated with a user. When an expense is created, its category is found or created for that user.
- **Budgets:** Store an amount, category, period type, start and end dates, owner, and status. The API rejects overlapping budgets for the same user and category; the schema also defines a unique index over owner, category, and date range.
- **Dashboard:** Shows lifetime income, expenses, and savings, plus expense totals grouped by category and monthly income/expense totals.

Recurrence fields are currently data-model metadata; the application does not implement recurring-expense scheduling or billing automation.

The dashboard API groups monthly totals by both year and month. The current chart displays twelve month labels and places results by month number, rather than rendering a separate series for each year. When multiple years contain the same month, the last result processed overwrites the earlier value in that chart slot.

## Authentication and request flow

1. `POST /api/users/signup` hashes the submitted password with bcryptjs (10 salt rounds) and saves a user record.
2. `POST /api/users/login` finds the user by email and compares the submitted password with its bcrypt hash. It signs a JWT containing the user's ID, username, and email, with a one-day expiry, and sets it in an HTTP-only cookie named `token`.
3. Protected API handlers read the cookie and call `verifyAndGetUserid` (`src/helpers/verifyandgetUserid.js`). That helper verifies the token with `ACC_TOKEN_SEC` and returns the user ID.
4. User-owned records are queried or created with that ID in their `createdBy` field. A `UserContext` is defined to fetch `/api/users/me`, but its provider is not currently mounted in the application layouts.
5. `GET /api/users/logout` expires the cookie.

## Dashboard aggregation

`GET /api/users/getdetails` verifies the session, converts the user ID to a MongoDB ObjectId, and runs five Mongoose aggregation pipelines in parallel:

1. Sum the user's expense amounts.
2. Sum the user's income amounts.
3. Join expenses with category documents, group by category name, and sum amounts.
4. Group expenses by the `createdAt` year and month, summing amounts per group.
5. Group income by the `createdAt` year and month, summing amounts per group.

Savings are calculated as total income minus total expenses. The dashboard maps monthly results into twelve calendar-month slots and passes them to the Chart.js bar chart; category totals are transformed into labels and values for the doughnut chart.

## API routes

All routes are served by the Next.js application. Routes that access user-specific records expect the JWT cookie described above.

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/healthcheck` | Checks the application API and attempts a MongoDB connection. |
| `POST` | `/api/users/signup` | Create an account and hash its password. |
| `POST` | `/api/users/login` | Verify credentials and set the JWT cookie. |
| `GET` | `/api/users/logout` | Expire the JWT cookie. |
| `GET` | `/api/users/me` | Return the identity decoded from the current JWT. |
| `GET`, `POST` | `/api/users/addexpense` | List the authenticated user's expenses or create an expense. |
| `GET`, `POST` | `/api/users/addincome` | List the authenticated user's income records or create one. |
| `GET`, `POST` | `/api/users/addbudget` | List the authenticated user's budgets or create a budget. |
| `GET` | `/api/users/getcategories` | List the authenticated user's categories. |
| `GET` | `/api/users/getdetails` | Return dashboard totals and aggregation results. |

## Project structure

```text
src/
  app/
    api/                 Next.js API route handlers
    profile/             Dashboard, expense, income, and budget pages
    login/ signup/        Authentication pages
  components/
    charts/              Chart.js components and chart-data builders
    PopUpModels/         Income and budget forms
  context/               Client-side user context
  dbconfig/              Mongoose connection helper
  helpers/               JWT verification helper
  models/                Mongoose schemas
```

## Local development

### Requirements

- Node.js compatible with the project's Next.js version
- A MongoDB deployment accessible from the application

### Configure environment

Create a `.env.local` file in the project root:

```dotenv
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
ACC_TOKEN_SEC=<long-random-secret>
```

`MONGO_URI` is the variable read by the database connection helper. `ACC_TOKEN_SEC` is used to sign and verify JWTs. Keep both values private and do not commit `.env.local`.

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Available project scripts:

```bash
npm run lint    # Run ESLint
npm run build   # Create a production build
npm start       # Serve a production build
```

## Implementation notes

- Amounts are stored as JavaScript numbers in MongoDB.
- Expense and income totals in the dashboard are lifetime totals; the monthly breakdown is based on each record's Mongoose `createdAt` timestamp.
- Expense and budget category fields reference category documents. Expense categories are created on demand by the expense creation endpoint.
- User records include verification-related fields, but an account verification flow is not currently exposed by the API.
