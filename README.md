# Apex Hosting (free-host ready)

One backend file (`app.js`). Data lives in a free Turso database, so it works on Vercel / Render free / any host.

## 1. Free database (Turso)
    curl -sSfL https://get.tur.so/install.sh | bash      # or use the website dashboard
    turso auth signup
    turso db create apex
    turso db show apex --url          # -> TURSO_DATABASE_URL
    turso db tokens create apex       # -> TURSO_AUTH_TOKEN

## 2. Deploy on Vercel
Import the GitHub repo. Add env vars from `.env.example`. Deploy.

## Local
    npm install && ADMIN_PASSWORD=ChangeMe123 npm start     # uses a local file DB if TURSO_* not set
