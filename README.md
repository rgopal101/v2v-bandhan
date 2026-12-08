# V2V Bandhan — unified React + Node.js application

A single project containing the V2V Bandhan React/Vite website and the Node.js/Express + MySQL API. In production, Express serves the compiled React app and exposes the API under `/api`.

## Stack
- Frontend: React 19, TypeScript, Vite, React Router, Tailwind CSS
- Backend: Node.js, Express, JWT authentication
- Database: MySQL / MariaDB

## 1. Requirements
- Node.js 20 LTS or newer (Node 22 LTS recommended)
- MySQL 8 / MariaDB 10.6+

## 2. Database setup
1. Create a database, for example `v2vbandhan`.
2. Import `database.sql` using phpMyAdmin or the MySQL command line.
3. Create a dedicated database user and grant access to this database.
4. The supplied SQL dump originated from the the supplied original project project; review its database name and import into your new V2V Bandhan database. Do not overwrite an existing production database.

## 3. Configure backend
```bash
cd backend
cp .env.example .env
```
Edit `.env` with database credentials and a unique JWT secret (generate with `openssl rand -hex 64`). Set `FRONTEND_URL` to the exact site origins, comma separated. Never commit `.env`.

## 4. Install and run locally
From project root:
```bash
npm install
npm run dev
```
In a second terminal:
```bash
cd backend
npm install
npm run dev
```
Website: `http://localhost:5173`  
API health: `http://localhost:5000/api/health`  
Admin login: `http://localhost:5173/admin/login`

For local development, `.env.development` routes `/api` through the Vite proxy to the local Node.js backend. Production builds use `.env.production` and call `https://api.v2vbandhan.com/api` directly.

## 5. Production build and run
From project root:
```bash
npm install
npm run build
cd backend
npm install --omit=dev
npm start
```
Express serves the `dist/` folder and API on the same origin. Point your domain's reverse proxy to the Node process (default port 5000), or use PM2:
```bash
cd backend
pm2 start src/server.js --name v2vbandhan
pm2 save
pm2 startup
```

## 6. Domain and SSL
- Point `v2vbandhan.com` and `www.v2vbandhan.com` to your hosting server.
- Configure the web server/reverse proxy to forward the website traffic to the Node app port.
- Enable SSL for both domains.
- Set `FRONTEND_URL=https://v2vbandhan.com,https://www.v2vbandhan.com`.
- The frontend API base is configured as `https://api.v2vbandhan.com/api` in `.env.example`. Set `VITE_API_BASE_URL=https://api.v2vbandhan.com/api` before building. The API subdomain must proxy requests to the Node.js/Express process on port 5000. Set backend `FRONTEND_URL=https://v2vbandhan.com,https://www.v2vbandhan.com` and allow those website origins in CORS.

## 7. Admin access
Use the **Admin Login** link in the public header or visit `/admin/login`. The website is hosted at `v2vbandhan.com` and the frontend sends API requests to `https://api.v2vbandhan.com/api`. Configure DNS and your reverse proxy so `api.v2vbandhan.com` forwards to the Node.js/Express app on port 5000. Admin login authenticates against `POST /api/auth/login` using the existing `tbl_user` admin records and permission IDs. Accounts must have admin or master-admin permissions (114 or 115). The dashboard requests live counts from `/api/admin/dashboard`. Admin routes are protected in the React app and API routes validate the JWT server-side.

## API endpoints included
- `GET /api/health`
- `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- `GET /api/public/countries`, `/states`, `/cities`, `/tags/:type`
- `POST /api/public/register`, `/member-login`
- Admin dashboard, registration status, and allow-listed database table read/create/update/delete endpoints under `/api/admin`. The React Admin Database Manager at `/admin/data` uses these endpoints.

## Important notes before launch
- The SQL file and Node API are the supplied the supplied original project backend renamed for V2V Bandhan. Review table/column compatibility against your actual production database before importing.
- The frontend API base URL now points to `https://api.v2vbandhan.com/api`. Important: some legacy public/member API functions still use PHP-style endpoint names (for example `get_featured_profiles.php` and `edit_register.php`). Those endpoints are not implemented by the current Node API and must be migrated/mapped before those specific public/member flows will work. Admin login and admin dashboard use the Node API routes.
- Change all demo contact details and sample profile/story content before launch.
- Use HTTPS, strong DB credentials, a unique JWT secret, and regular database backups.


## Public/member Node API migration
All frontend public/member calls now use `/api/public/*` routes: `/register`, `/member-login`, `/countries`, `/tags?idtp=...`, `/filters`, `/locations?type=state|city`, `/profiles/featured`, `/profiles/latest`, `/profiles/search`, `/profiles/detail?id=...`, `/members/profile?id=...`, `/memberships`, `/testimonials`, `/pages?page_slug=...`, and `/contact`. The old PHP URL constants have been removed. Build with `npm run build` after configuring `.env.production`.
