# Eclipse

A simple project management web app. You can sign up, create projects, add tasks
to a project and tick them off when they are done.

Built as a full stack project with a Django REST API backend and a Next.js frontend.

## Tech stack

**Backend**

- Django 6.0
- Django REST Framework
- Simple JWT (access + refresh tokens)
- SQLite

**Frontend**

- Next.js 16 (App Router)
- React 19 + TypeScript
- Tailwind CSS
- Zustand (state) + Zod (validation) + React Hook Form
- Axios

## Features

- Register with email, username and password
- Login / logout using JWT tokens
- Stay logged in after a page refresh
- Forgot password (emails a reset link) and reset password
- Change password while logged in
- Create and delete projects
- Add tasks to a project, mark them done, delete them
- A user can only ever see and edit their own projects and tasks

## How to run it

You need Python and Node installed. Run the backend and frontend in two
separate terminals.

### 1. Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # on Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

The API now runs on http://127.0.0.1:8000

To open the Django admin panel, first create an admin user:

```bash
python manage.py createsuperuser
```

Then go to http://127.0.0.1:8000/admin/

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The site now runs on http://localhost:3000

The frontend reads the API address from `frontend/.env.local`:

```
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api
```

## API endpoints

All of them start with `/api/`.

### Auth

| Method | Endpoint | What it does | Token needed |
|---|---|---|---|
| POST | `/api/auth/register/` | Create a new account | No |
| POST | `/api/auth/login/` | Log in, returns access + refresh tokens | No |
| POST | `/api/auth/logout/` | Blacklist the refresh token | No |
| GET | `/api/auth/me/` | Details of the logged in user | Yes |
| POST | `/api/auth/change-password/` | Change password | Yes |
| POST | `/api/auth/forgot-password/` | Email a reset link | No |
| POST | `/api/auth/reset-password/` | Set a new password using the link | No |
| POST | `/api/auth/token/refresh/` | Get a new access token | No |

### Projects and tasks

| Method | Endpoint | What it does |
|---|---|---|
| GET | `/api/projects/` | List my projects |
| POST | `/api/projects/` | Create a project |
| GET | `/api/projects/<id>/` | One project with its tasks |
| DELETE | `/api/projects/<id>/` | Delete a project and its tasks |
| POST | `/api/tasks/` | Add a task to a project |
| PATCH | `/api/tasks/<id>/` | Update a task (used to mark it done) |
| DELETE | `/api/tasks/<id>/` | Delete a task |

All project and task endpoints need a token.

There is also `/api/health/` which just checks the server is up.

## Database

Two models in the `core` app:

```
User (accounts app)
 └── Project          owner, name, description, created_at
      └── Task        project, title, description, status, created_at
```

A task's `status` is one of `todo`, `in_progress` or `done`.

Both relations are ForeignKeys with `on_delete=CASCADE`, so deleting a project
also deletes its tasks.

## How login works

1. Login returns an **access token** (valid 30 minutes) and a **refresh token**
   (valid 7 days).
2. The access token is sent on every request in the `Authorization: Bearer ...`
   header. This is added automatically by an axios interceptor in
   `frontend/src/lib/axios.ts`.
3. When the access token expires the API replies 401. The interceptor catches
   that, uses the refresh token to get a new access token, and retries the
   request so the user does not notice.
4. Refresh tokens rotate, so every refresh gives a new refresh token and
   blacklists the old one. This is why `restoreSession()` in
   `frontend/src/lib/session.ts` only runs once per page load.
5. Only the refresh token is saved in the browser so the user stays logged in
   after a refresh.

## Running the tests

```bash
cd backend
python manage.py test
```

25 tests covering registration, login, tokens, password changes and the
project/task permission rules.

## Project structure

```
backend/
  accounts/        custom User model and all auth endpoints
  core/            Project and Task models and endpoints
  config/          settings and main urls.py
frontend/
  src/app/         pages (route groups: (auth) and (app))
  src/components/  forms, layout, ui components
  src/services/    axios calls to the API
  src/store/       zustand auth store
  src/lib/         axios setup, validation schemas, helpers
```

## Known limitations

- Uses SQLite and `DEBUG = True`, so it is set up for development, not production.
- Tokens are kept in browser storage. A httpOnly cookie would be safer.
- `SECRET_KEY` and the email password are written in `settings.py`. These should
  be moved into environment variables before deploying anywhere.
- No team or sharing features yet, each user only works on their own projects.
