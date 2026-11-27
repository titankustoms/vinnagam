# Vinnagam — Thiruvengadampalayam Sudukadu Meetpu Arakattalai (`Vinnagam.org`)

## Folder Structure
- `index.html` — Entry HTML with Tamil (`Noto Sans Tamil`) & English (`Plus Jakarta Sans`) fonts
- `src/VinnagamApp.jsx` — Complete React application (Bilingual EN/TA, 500-Family Onboarding, 30-Day Obituary Slider & Archive, Adaptive Gallery, 20MB Certificate Vault, Role Hierarchy, Team Query Router, Developer Handover)
- `src/main.jsx` & `src/index.css` — React root & Tailwind CSS setup
- `public/.htaccess` — Apache SPA rewrite rules for Hostinger Shared Web Hosting
- `public/assets/logo.jpeg` — Official Vinnagam Trust Emblem
- `backend/sql/vinnagam_schema.sql` — Ready-to-import SQL database schema & Admin seed (`9655929498`)

## Quick Build & Hostinger Deployment
1. Run `npm install`
2. Run `npm run build`
3. Upload everything inside the generated `dist/` folder directly into Hostinger `public_html/`.
4. Import `backend/sql/vinnagam_schema.sql` into Hostinger phpMyAdmin when connecting your PHP/Node backend.
