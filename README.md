# EventFlow – Event Management & Registration Platform

EventFlow is a full-stack event management platform that allows organizations to create, publish, and manage events through a centralized dashboard. Organizations can customize public event pages, configure ticket categories, collect attendee registrations, and manage participants.

The platform also supports UPI-based payments with manual payment verification, allowing organizers to review submitted transaction references before confirming paid registrations.

---

## 1. Project Overview

EventFlow simplifies event management by providing organizations with the tools to manage the complete event lifecycle.

From creating an event to collecting registrations and managing attendees, everything is available through a single dashboard.

**Key objectives:**

- Simplify event creation and management.
- Provide customizable public event pages.
- Allow organizers to configure registration forms.
- Support free and paid ticket categories.
- Collect and manage attendee information.
- Provide a manual UPI payment submission and verification workflow.
- Display registration and event-related information in an organizer dashboard.

---

## 2. Features

### Organization Authentication
- Organization registration and login.
- Secure password handling.
- JWT-based authentication.
- Protected dashboard routes.
- Organization-specific event management.

### Event Management
- Create and manage events.
- Update event details.
- Configure event title, description, category, date, and time.
- Add venue and location information.
- Support online and offline events.
- Upload event banner and logo.
- Publish and manage event visibility.

### Public Event Landing Pages
- Generate public event pages using unique event slugs.
- Display event information to visitors.
- Show event banner, description, venue, and schedule.
- Provide ticket selection and registration options.
- Customize event page presentation through the page builder.

### Dynamic Registration Forms
- Create customized registration forms.
- Support different field types:
  - Text
  - Email
  - Number
  - Textarea
  - Dropdown
  - Checkbox
- Configure required and optional fields.
- Collect and store attendee responses.

### Ticket Management
- Create multiple ticket categories.
- Configure ticket names and descriptions.
- Set ticket prices.
- Configure ticket capacity.
- Track sold tickets and remaining availability.
- Support free and paid registrations.

### Registration Management
- Collect attendee details.
- Associate registrations with events and ticket categories.
- Store additional registration responses.
- View and manage registrations from the dashboard.
- Search and filter attendee records.
- View registration details.
- Export registration information to CSV.

### UPI Payment Management
- Configure an event-specific UPI ID.
- Upload an event-specific UPI QR code.
- Store QR images using Supabase Storage.
- Display payment details to participants.
- Collect UTR or transaction reference numbers.
- Maintain payment statuses:
  - PENDING
  - SUBMITTED
  - VERIFIED
  - REJECTED
- Allow organizers to manually review submitted payments before confirming registrations.

**Note:** Payment verification is manual. The platform does not automatically verify transactions with banks or UPI providers.

### Dashboard and Analytics
- Centralized organization dashboard.
- Event management overview.
- Registration statistics.
- Attendee management.
- Event-related information and insights.

---

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack React framework |
| React | User interface |
| TypeScript | Type safety |
| Tailwind CSS | Styling and responsive design |
| PostgreSQL | Relational database |
| Prisma ORM | Database access and migrations |
| JWT (Jose) | Authentication |
| Supabase Storage | QR image storage |
| Supabase | Storage infrastructure |
| Lucide React | Icons |

---

## 4. Project Architecture

The application follows a modular Next.js App Router architecture.

```text
eventflow/
│
├── app/
│   ├── api/
│   │   ├── auth/
│   │   ├── events/
│   │   ├── public/
│   │   └── registrations/
│   │
│   ├── dashboard/
│   │   ├── events/
│   │   ├── registrations/
│   │   └── ...
│   │
│   ├── events/
│   │   └── [slug]/
│   │
│   ├── login/
│   ├── signup/
│   └── ...
│
├── components/
│
├── lib/
│   ├── auth.ts
│   ├── prisma.ts
│   ├── supabase-admin.ts
│   └── ...
│
├── prisma/
│   ├── migrations/
│   └── schema.prisma
│
├── public/
│
├── prisma7.config.ts
├── package.json
├── package-lock.json
├── tsconfig.json
├── next.config.ts
└── README.md
```

*Note: This is a high-level architecture overview; individual files may vary as the project evolves.*

---

## 5. Database Design

The application uses PostgreSQL with Prisma ORM.

The primary database entities include:

| Model | Description |
|---|---|
| Organization | Stores organization account information |
| Event | Stores event details and configuration |
| EventPage | Stores event landing page configuration |
| FormField | Stores dynamic registration form fields |
| TicketCategory | Stores ticket types, prices, and capacity |
| Registration | Stores attendee registration details |
| RegistrationAnswer | Stores additional form responses |
| Payment | Stores payment details and verification status |

### Main Relationships

- An organization can create multiple events.
- An event can have one event page.
- An event can have multiple form fields.
- An event can have multiple ticket categories.
- An event can have multiple registrations.
- A registration can contain multiple additional answers.
- A registration can have associated payment records.

Database schema and migration files are maintained inside the `prisma/` directory.

---

## 6. Registration and Payment Workflow

### Free Ticket Registration

1. Participant opens the public event page.
2. Selects a free ticket.
3. Enters personal details.
4. Completes the registration form.
5. Registration is saved in the database.
6. Registration status becomes `CONFIRMED`.
7. Participant reaches the registration success page.

### Paid Ticket Registration

1. Participant opens the public event page.
2. Selects a paid ticket.
3. Enters personal details.
4. Submits the registration form.
5. A registration and associated payment record are created.
6. Registration status remains `PENDING_PAYMENT`.
7. Participant is redirected to the payment page.
8. The payment page displays the event's UPI ID, QR code, and amount.
9. Participant completes payment using a UPI application.
10. Participant enters the UTR or transaction reference number.
11. Payment status changes to `SUBMITTED`.
12. Organizer checks the actual transaction in their bank or UPI account.
13. Organizer verifies or rejects the payment.
14. On successful verification, payment becomes `VERIFIED` and registration becomes `CONFIRMED`.

**Important:** A submitted UTR or screenshot alone is not proof of payment. The organizer must verify the actual credited transaction.

---

## 7. Getting Started

Follow these instructions to run EventFlow locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- PostgreSQL database or a Supabase PostgreSQL project
- Git

### Step 1: Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

Navigate into the project:

```bash
cd eventflow
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the project root.

Add the following environment variables:

```env
DATABASE_URL="your_postgresql_connection_string"

JWT_SECRET="your_secure_jwt_secret"

SUPABASE_URL="your_supabase_project_url"

SUPABASE_SECRET_KEY="your_supabase_secret_key"
```

**Environment variable descriptions:**

| Variable | Description |
|---|---|
| DATABASE_URL | PostgreSQL connection string |
| JWT_SECRET | Secret used for signing and verifying authentication tokens |
| SUPABASE_URL | Supabase project URL |
| SUPABASE_SECRET_KEY | Server-side Supabase secret key for storage operations |

Never commit your `.env` file or expose secret keys in frontend code.

### Step 4: Configure Supabase Storage

1. Open your Supabase project.
2. Navigate to Storage.
3. Create a bucket named `event-payment-qr`.
4. Configure the bucket according to your application's storage requirements.
5. Keep the bucket private if the application uses signed URLs.
6. Configure the Supabase server-side credentials in `.env`.

QR image uploads are handled through the application's server-side API.

### Step 5: Configure the Database

Generate the Prisma client:

```bash
npx prisma generate
```

Apply existing migrations:

```bash
npx prisma migrate deploy
```

For local development where you need to create a new migration, use:

```bash
npx prisma migrate dev --name migration_name
```

### Step 6: Run the Development Server

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

---

## 8. Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates a production build |
| `npm run start` | Starts the production server |
| `npm run lint` | Runs the configured linting script, if available |
| `npx prisma generate` | Generates the Prisma client |
| `npx prisma migrate dev` | Creates and applies development migrations |
| `npx prisma migrate deploy` | Applies existing migrations |
| `npx prisma studio` | Opens Prisma Studio |

---

## 9. Security Considerations

- Passwords are stored using secure password hashing.
- JWT-based authentication is used for authenticated sessions.
- Protected APIs verify the authenticated organization.
- Event ownership is checked when accessing organization-specific resources.
- Supabase secret keys are used only on the server.
- Environment variables are excluded from version control.
- Registration and payment data are stored in PostgreSQL.
- Payment verification requires organizer review.

Before production deployment, public payment endpoints should also use participant-specific authorization, and all sensitive actions should enforce server-side ownership checks.

---

## 10. Future Improvements

Potential future enhancements include:

- Automated payment verification through payment gateway integration.
- Email confirmations and registration receipts.
- QR-code-based attendee check-in.
- Event reminders and notifications.
- Advanced analytics and reporting.
- Role-based access control for organization teams.
- Improved event discovery and filtering.
- Automated refund management.

---

## 11. Project Information

**Project Name:** EventFlow  
**Project Type:** Full-Stack Web Application  
**Category:** Event Management & Registration Platform  
**Frontend:** Next.js, React, TypeScript, Tailwind CSS  
**Backend:** Next.js API Routes  
**Database:** PostgreSQL  
**ORM:** Prisma  
**Storage:** Supabase Storage  

---

## 12. License

This project was developed as a technical assignment for evaluation purposes.
