# AI-EMS Vercel Deployment

This project is configured for Vercel deployment.

## Frontend (Vercel)

The frontend is ready to deploy on Vercel. See `DEPLOYMENT.md` for detailed instructions.

## Backend (Railway/Render/Fly.io)

The backend needs to be deployed separately. See `backend/DEPLOYMENT.md` for options.

## Quick Start

1. **Deploy Backend First:**
   - Use Railway, Render, or Fly.io
   - Get your backend URL

2. **Deploy Frontend to Vercel:**
   - Import GitHub repo
   - Set root directory to `frontend`
   - Add environment variable: `VITE_API_URL` = your backend URL
   - Deploy!

## Environment Variables

### Frontend (Vercel)
- `VITE_API_URL` - Your backend API URL

### Backend (Railway/Render)
- `PORT` - Usually auto-set by platform
