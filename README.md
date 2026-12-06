# CampusSpark — Frontend

React single-page app for **CampusSpark**, a university networking and campus-life platform: study buddies, project partners, language exchange, hangouts, friends and dating, privately and safely.
Backend repo: `campus-connect-backend` (Spring Boot + MySQL).

## Highlights
- Google **and** email sign-up with email verification and forgot/reset password, 3-step onboarding wizard, route guards (public / logged-in / onboarded)
- Peer Discovery with vibe/course/university/city filters, "in common" score, pagination; profile view with gallery, block & report
- Multi-select **vibes** (study buddies, project partners, language exchange, coffee, friends, activities, dating)
- Icebreaker requests (optional vibe + campus spot + note); requests dashboard (received / sent), Connections page where WhatsApp numbers appear **only after both sides accepted**
- Notifications with live badges, settings & privacy controls, fully responsive (mobile bottom-nav)

## Tech stack
React 18 · Vite · React Router 6 · Tailwind CSS 3 · Axios · @react-oauth/google · react-hot-toast · lucide-react

## Architecture
```text
src/
  main.jsx            providers: GoogleOAuthProvider > BrowserRouter > AuthProvider > App
  App.jsx             the route table (nested routes + guards)
  routes/Guards.jsx   RequireAuth, RequireOnboarded, OnboardingOnly, PublicOnly
  context/            AuthContext: token + current user (global state)
  api/client.js       single axios instance: attaches JWT, handles 401 globally
  api/services.js     one function per backend endpoint (UI never writes URLs)
  components/         reusable UI (Layout, ProfileCard, ConnectButton, Modal, ...)
  pages/              one file per screen/route
  constants.js        dropdown values, country codes, env flags

Run locally

Bash
cp .env.example .env     # set VITE_GOOGLE_CLIENT_ID (and VITE_API_URL if not default)
npm install
npm run dev              # http://localhost:5173

Docker

Bash
cp .env.example .env
docker compose up --build        # http://localhost:3000


Deploy to Vercel

Import the repo in Vercel (framework: Vite, build npm run build, output dist).

Add env vars before building: VITE_API_URL=https://<your-backend>/api, VITE_GOOGLE_CLIENT_ID=...

vercel.json already rewrites all paths to index.html so deep links (e.g. /requests) work on refresh.

Add the Vercel URL to Google Authorized JavaScript origins and to the backend CORS_ORIGINS / FRONTEND_URL.

Security notes

JWT is stored in localStorage (simple, but readable by injected JS → XSS matters). React escapes output by default and the app never uses dangerouslySetInnerHTML. A hardened alternative is an HttpOnly cookie + CSRF protection.

Hiding a button is not security: every rule (who can see a WhatsApp number, who can accept a request) is enforced by the backend.

