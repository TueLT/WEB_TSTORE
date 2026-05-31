# Deploy Checklist

## MongoDB Atlas

The Atlas database is `tstore`. Keep the connection string in environment variables only.

## Backend on Render

- Root directory: `Server`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables:
  - `MONGODB_URI`
  - `CORS_ORIGIN`
  - `LLM_API_KEY` if AI recommendations are used
  - `LLM_MODEL` if AI recommendations are used
  - `PASSWORD_RESET_CLIENT_URL=https://your-frontend-url`
  - `EMAIL_PROVIDER=resend`
  - `EMAIL_FROM=TSTORE <your_verified_sender@your-domain.com>`
  - `RESEND_API_KEY` if password reset email is used

After deployment, verify:

```txt
https://your-backend-url/api/products
```

## Frontend on Vercel

- Root directory: `ten-thu-muc-cua-ban`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables:
  - `VITE_API_BASE_URL=https://your-backend-url`

After frontend deployment, update backend `CORS_ORIGIN` with the frontend URL and redeploy backend.
