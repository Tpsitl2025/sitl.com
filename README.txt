
Surgical Instrument (Thailand) Co., Ltd. - Static Website Demo
Files: HTML/CSS/JS demo for GitHub Pages deployment.

How it works (demo):
- Registration saves requests in browser localStorage.
- Admin page (demo) protected via prompt 'admin123' and can approve/reject.
- Approving will generate an access code (displayed in alert) -- in production, the company should send this code via email.
- Products page requires login with email+code (stored in localStorage) to view products.
Security: This demo uses client-side storage only for demonstration; not for production.

To deploy:
- Upload the files to a GitHub repository and enable GitHub Pages (branch main, root).
- Or upload to any static hosting (Netlify, Vercel, etc.).

Date: 2025-09-20T14:03:50.281215
