# Support Ticket Management System — Frontend

React Single Page Application (SPA) for the Support Ticket Management System (Mini Helpdesk), built with Vite, React Router, Axios, and Tailwind CSS.

---

## Tech Stack

- **Framework**: React 18 with Vite 5
- **Routing**: `react-router-dom` v6
- **HTTP Client**: Axios (with JWT request & 401 response interceptors)
- **Styling**: Tailwind CSS + PostCSS + Autoprefixer
- **Icons**: `lucide-react`

---

## Project Structure

```text
src/
├── main.jsx                   # React root mount with BrowserRouter & AuthProvider
├── App.jsx                    # Route definitions and role-based ProtectedRoute
├── index.css                  # Tailwind directives and base typography
├── context/
│   └── AuthContext.jsx        # Auth state, token persistence, login/register/logout
├── services/
│   └── api.js                 # Configured Axios instance and interceptors
├── components/
│   ├── Badge.jsx              # Status and priority badge component
│   └── Navbar.jsx             # Navigation bar, user role badge, & notifications bell
└── pages/
    ├── Login.jsx              # Sign-in page
    ├── Register.jsx           # Customer registration page
    ├── UserDashboard.jsx      # Customer overview, status metrics, & personal tickets
    ├── AdminDashboard.jsx     # Admin console with stats, search, filters, & pagination
    ├── TicketCreate.jsx       # New ticket submission form
    └── TicketDetail.jsx       # Ticket details, edit/delete (open only), comments, & audit log
```

---

## Environment Variables

By default, the Axios client in `src/services/api.js` connects to `http://localhost:5000/api/v1`.

To point to a custom or deployed backend URL, create a `.env` file in `frontend/`:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

---

## Setup & Running Locally

Ensure the backend API server is running on port `5000` (or configured via `VITE_API_URL`).

```bash
# 1. Install dependencies
npm install

# 2. Start Vite development server
npm run dev
# App will be available at http://localhost:5173
```

---

## Available Scripts

- `npm run dev`: Starts Vite dev server on `http://localhost:5173`.
- `npm run build`: Builds optimized production static files into `dist/`.
- `npm run preview`: Previews the production build locally.

---

## Application Routes

| Path | Access | Description |
|---|---|---|
| `/login` | Public | User & admin sign-in form |
| `/register` | Public | Standard user registration form |
| `/` | Authenticated | Renders `AdminDashboard` for admins or `UserDashboard` for regular users |
| `/admin/tickets` | Admin Only | Dedicated admin ticket management console |
| `/tickets/new` | Authenticated | Create a new support ticket |
| `/tickets/:id` | Authenticated | View ticket details, replies, admin status controls, and activity audit trail |

---

## Docker (Nginx Production Build)

The `Dockerfile` builds the Vite bundle and serves it via Nginx (`nginx.conf` handles SPA fallback routing to `index.html`):

```bash
docker build -t support-ticket-frontend .
docker run -p 80:80 support-ticket-frontend
```
