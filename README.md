**Employee Management System**


A simple Employee Management System built with CodeIgniter 4 (backend) and React + Vite + TypeScript (frontend). Designed for managing applicants, employees, departments, positions, and user permissions.

Table of Contents
Project: Overview and purpose
Tech Stack: Frameworks and major libraries
Repository Structure: Key folders
Features: What the app does
Getting Started: Prerequisites and quick setup
Backend (CodeIgniter 4): Install, config, run
Frontend (React + Vite + TS): Install, config, run
Environment & Configuration: .env, database, API base URL
Testing & Development: Notes
Contributing: How to help
License: Project license
Project:
A full-stack example application for managing employees and applicants. The backend exposes REST endpoints using CodeIgniter 4, while the frontend is a modern single-page app built with React, TypeScript and Vite.

Tech Stack:

Backend: PHP 7.4, CodeIgniter 4
Frontend: React, TypeScript, Vite
Database: MySQL / MariaDB (via CodeIgniter Database config)
Other: Composer for PHP dependencies, npm/yarn for frontend
Repository Structure:

ci4-backend : CodeIgniter 4 backend app (controllers, models, views, config)
reactvitets-frontend : React + Vite + TypeScript frontend source
sql command.sql : Database schema / seed commands (if provided)
README.md : (this file)
Features:

Applicant CRUD and listing
Employee CRUD and profile management
Department & Position management
User permission management and role checks
Authentication endpoints (login/logout)
Frontend UI with forms, pagination, table controls, and permission-aware components
Getting Started — Prerequisites

PHP 7.4 and extensions required by CodeIgniter
Composer
Node.js (16+ recommended) and npm or yarn
MySQL or compatible database
Git (optional)
Backend (CodeIgniter 4) — Quick Start

Open a terminal in ci4-backend.
Install PHP dependencies:
Configure environment:
Copy .env sample if necessary and set database credentials and other env vars.
Update app/Config/Database.php or set DB values in .env.
Set writable folders (on Windows with XAMPP ensure writable/ is writeable).
Run migrations / seeds if provided:
Start the built-in PHP server for development (optional):
Or use your Apache/Nginx virtual host pointing to the public/ folder.
API endpoints are defined in the backend Routes config and controllers (see app/Controllers/), including ApplicantController, EmployeeController, DepartmentController, PositionController, and AuthController.

Frontend (React + Vite + TypeScript) — Quick Start

Open a terminal in reactvitets-frontend.
Install dependencies:
Configure API base URL:
Edit src/api.ts or set .env variables per vite conventions (e.g., VITE_API_BASE_URL) so the frontend calls the backend API.
Start dev server:
Build for production:
Preview production build:
Environment & Configuration

Backend: Use .env for environment-specific configuration; ensure DB credentials and app.baseURL are correct.
Frontend: Configure API base URL in api.ts or .env (e.g., VITE_API_BASE_URL=http://localhost:8080).
File uploads: Confirm writable/uploads/ exists and is writeable by the webserver for file handling.
Common Troubleshooting

500 errors: Check PHP version, extensions, and writable/logs for stack traces.
CORS issues: Ensure backend allows requests from the frontend origin (configure headers or middleware).
DB connection errors: Verify host/port/credentials and that MySQL is accepting connections.
Testing & Development

Backend: Use built-in CodeIgniter testing utilities or PHPUnit if configured.
Frontend: Use Vite dev server with hot reload for iterative development. Add unit and integration tests (Jest/React Testing Library) if desired.
Contributing

Fork the repo and create a feature branch.
Keep changes focused and submit pull requests with clear descriptions.
Run linters and tests before opening PRs.
Security

Do not commit sensitive credentials to version control; use .env ignored by git.
Sanitize and validate inputs on both frontend and backend.
Use secure password hashing and proper session handling (CodeIgniter’s auth routines or a maintained package).
License

See the LICENSE file at the repo root for license terms.
