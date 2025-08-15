# IT Ticketing and Complaint Management System

This is a comprehensive IT ticketing and complaint management system inspired by Zammad. It allows users to submit tickets, and for support agents and admins to manage them effectively.

## Features

- **User Authentication:** Secure login/logout for users, agents, and admins.
- **Role-Based Access Control:** Differentiated permissions for `user`, `agent`, and `admin` roles.
- **Ticket Management:** Create, view, and comment on tickets.
- **Admin Panel:** A full-featured dashboard for managing tickets, users, and system settings.
- **Statistics & Reporting:** View key metrics on the admin dashboard.
- **Integrations:**
  - Daily email summaries for admins.
  - Microsoft Teams notifications for new and resolved tickets.

## Technology Stack

- **Backend:** Node.js with Express.js
- **Frontend:** EJS (Embedded JavaScript templates) with plain CSS.
- **Database:** SQLite for development, PostgreSQL for production.
- **Database Migrations:** Knex.js
- **Containerization:** Docker and Docker Compose

---

## Getting Started

### Prerequisites

- [Docker](https://www.docker.com/get-started)
- [Docker Compose](https://docs.docker.com/compose/install/)
- A code editor like [VS Code](https://code.visualstudio.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/asifsomee/Google-Jules.git
cd Google-Jules
```

### 2. Configure Environment Variables

Create a `.env` file by copying the example file.

```bash
cp .env.example .env
```

Now, open the `.env` file and customize the variables as needed. At a minimum, you should set a secure `SESSION_SECRET`.

- `SESSION_SECRET`: A long, random string for securing user sessions.
- `ADMIN_EMAIL`: The email address where daily summaries will be sent.
- `M365_*`: Credentials for your Microsoft 365 account to send emails.
- `MS_TEAMS_WEBHOOK_URL`: (Optional) The webhook URL from your Teams channel for notifications.

### 3. Build and Run the Application with Docker

The application is containerized for easy setup.

```bash
docker-compose up --build
```

The `--build` flag ensures the Docker image is built from the latest source code. The application will be available at `http://localhost:3000`.

---

## Database Management

The project uses [Knex.js](https://knexjs.org/) to manage database schemas and migrations.

### Running Migrations

When you first start the app, or after any changes to the database schema, you may need to run migrations. To do this, open a **new terminal window** and run:

```bash
docker-compose exec app npm run migrate
```

This command executes the migration files located in the `/db/migrations` directory. For development, this will create and update a `dev.sqlite3` file in the project root.

### Creating a New Migration

To create a new migration file, use the `migrate:make` script:

```bash
docker-compose exec app npm run migrate:make -- my_new_migration_name
```

---

## How to Create the First Admin User

Currently, user registration is open to everyone, and new users are assigned the `user` role by default. To create an admin user, follow these steps:

1. **Register a new user** through the web interface at `http://localhost:3000/auth/register`.
2. **Connect to the database.** For the development SQLite database, you can use a tool like [DB Browser for SQLite](https://sqlitebrowser.org/) and open the `dev.sqlite3` file.
3. **Update the user's role.** Find the user you just created in the `users` table and change their `role` from `user` to `admin`.

---

## Production Setup (PostgreSQL)

To run the application in a production environment with PostgreSQL:

1. **Set `NODE_ENV`**: In your `.env` file (or your production environment's configuration), set `NODE_ENV=production`.
2. **Configure DB Variables**: Fill in the `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` variables in your `.env` file with your PostgreSQL instance details.
3. **Re-enable the DB Service**: You will need to add a PostgreSQL service back to the `docker-compose.yml` file. You can use the version from the project's git history as a template.
4. **Run the app**: Start the application with `docker-compose up`. The `knexfile.js` will automatically use the production configuration and connect to your PostgreSQL database.
5. **Run migrations** against the production database.
