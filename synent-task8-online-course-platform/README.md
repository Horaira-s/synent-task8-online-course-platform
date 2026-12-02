# Synent Task 8 — Online Course Platform (Full Stack)

A full-stack course platform built to match Task 8 in the Synent Technologies Web Development Internship brief.

## Stack
- React + Vite
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication
- SSLCOMMERZ hosted checkout for Bangladeshi Taka
- Nodemailer (optional SMTP email notifications)

## Included features
- Registration and login with hashed passwords and JWT
- Email verification and forgot/reset password token flows (SMTP is optional; tokens are logged by the API in development if SMTP is not configured)
- Course listing, search, filtering and course detail pages
- SSLCOMMERZ hosted checkout with server-side transaction validation and IPN notifications
- Enrollment records and learner dashboard
- Course modules and lessons, lesson completion tracking and progress percentage
- Admin dashboard: create, edit and delete courses; view users and enrollments
- Admin-managed teacher accounts and course assignments
- Teacher-managed assignment/quiz resources and public course projects
- Private student challenges with course-teacher-only access
- Project submissions unlocked after course completion (file, link or description)
- Automatic completion certificates with PDF downloads
- Private course file storage (10 MB per upload)
- Responsive UI and protected routes

## Requirements
- Node.js 18+
- MongoDB local or MongoDB Atlas
- SSLCOMMERZ sandbox or live merchant credentials for paid course checkout (sandbox test credentials are supplied)

## 1. Configure the backend
```bash
cd server
copy .env.example .env
npm install
```
Edit `server/.env`:
- `MONGODB_URI`: your MongoDB connection string
- `JWT_SECRET`: long random secret
- `CLIENT_URL`: frontend URL, default `http://localhost:5174`
- `SSLCOMMERZ_STORE_ID` and `SSLCOMMERZ_STORE_PASSWORD`: defaults to SSLCOMMERZ's public sandbox credentials; replace with your merchant credentials for live payments
- `SSLCOMMERZ_SANDBOX`: keep `true` while testing; set to `false` only after configuring live credentials
- `SERVER_URL`: publicly reachable backend base URL for SSLCOMMERZ success, failure, cancellation and IPN callbacks
- SMTP variables: configure these to send real verification/reset/enrollment emails. Without SMTP, development tokens are printed in the server terminal.

Create an admin user:
```bash
npm run seed:admin
```
Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` before running this command.

After signing in as admin, open **Manage course teachers** to create teacher accounts and assign teachers to courses. Teachers sign in with their assigned credentials and use the Teacher workspace to publish assessments/projects and view challenges and project submissions for their assigned courses. Uploaded files are stored under `server/uploads/private` and are not served publicly.

The course catalog seeds 15 free and 10 paid CSE/software courses on backend startup, and safely adds only missing catalog entries to an existing database. Prices and checkout amounts are in BDT. The hosted payment page displays the channels enabled for the SSLCOMMERZ account (such as supported mobile banking, cards and bank channels). The public sandbox credentials work for local testing; live payments require your own merchant credentials. For IPN delivery during local testing, `SERVER_URL` must be reachable by SSLCOMMERZ, for example through a secure development tunnel.

Start the API:
```bash
npm run dev
```
API runs at `http://localhost:8080`.

## 2. Configure the frontend
Open a second terminal:
```bash
cd client
copy .env.example .env
npm install
npm run dev
```
Open `http://localhost:5174`.

For Google sign-in, set the same web client ID in `client/.env` (`VITE_GOOGLE_CLIENT_ID`) and `server/.env` (`GOOGLE_CLIENT_ID`). Add `http://localhost:5174` to the OAuth client’s **Authorized JavaScript origins** in Google Cloud Console. Use this localhost URL rather than the machine’s network IP.

## 3. Test payment
1. Keep `SSLCOMMERZ_SANDBOX=true` and use the provided sandbox credentials, or enter your own SSLCOMMERZ sandbox account credentials in `server/.env`.
2. Sign in as a normal user and open a paid course.
3. Enter a Bangladesh mobile number and continue to the SSLCOMMERZ hosted checkout.
4. Complete a sandbox payment using the test details supplied by SSLCOMMERZ.
5. The backend validates the transaction with SSLCOMMERZ before activating enrollment; an IPN callback also handles missed browser redirects.
6. If credentials are not configured, free-course enrollment and course browsing still work; paid checkout reports a configuration error.

## 4. Learning workspace
- Students can find assessments and downloadable quiz/assignment files under their dashboard.
- Students can send a private message or attachment to an enrolled course's assigned teacher.
- Published projects are visible to visitors. A student must enroll in and complete every lesson in the project course before submitting a file, URL, or description.
- A PDF certificate is issued after the final course lesson is completed.
- Backend checks: `cd server && npm test`

Never use live payment keys for local development. Never commit `.env` files.

## API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/auth/verify-email?token=...`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `GET /api/courses`
- `GET /api/courses/:id`
- `POST /api/payments/create-order`
- `POST /api/payments/verify`
- `GET /api/enrollments/me`
- `GET /api/enrollments/course/:courseId`
- `POST /api/enrollments/:id/lessons/:lessonId/complete`
- `GET /api/learning/projects`
- `GET /api/learning/assessments`
- `GET /api/learning/challenges`
- `POST /api/learning/challenges`
- `GET /api/learning/certificates`
- `GET /api/learning/my-project-submissions`
- `POST /api/learning/projects/:projectId/submissions`
- `GET /api/teacher/courses`
- `POST /api/teacher/assessments`
- `GET /api/teacher/challenges`
- `POST /api/teacher/projects`
- `GET /api/teacher/submissions`
- `GET /api/admin/teachers`
- `POST /api/admin/teachers`
- `PATCH /api/admin/courses/:id/teacher`
- `GET /api/admin/users`
- `GET /api/admin/enrollments`
- `POST /api/admin/courses`
- `PATCH /api/admin/courses/:id`
- `DELETE /api/admin/courses/:id`

## Notes
- Paid course prices use BDT. SSLCOMMERZ determines which mobile banking and bank channels are available for the configured merchant account.
- Email sending is operational when SMTP credentials are configured. In development without SMTP, one-time tokens are logged to the API terminal for local testing.
- Seeded courses are added automatically when the database has no courses.
- This is an internship/demo foundation. Before production deployment, add rate limiting, audit logging, stronger operational monitoring, a production email provider, backups, and a formal security review.
