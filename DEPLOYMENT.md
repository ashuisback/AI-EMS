# Vercel Deployment Guide

## 🚀 Quick Deploy to Vercel

Your frontend is now configured for Vercel deployment!

### Step 1: Deploy Frontend to Vercel

**Option A: Using Vercel Dashboard (Recommended)**
1. Go to https://vercel.com/new
2. Sign in with GitHub
3. Click "Import Project"
4. Select your repository: `ashuisback/AI-EMS`
5. Configure:
   - **Framework Preset:** Vite
   - **Root Directory:** `frontend` (click "Edit" and set to `frontend`)
   - **Build Command:** `npm run build` (auto-detected)
   - **Output Directory:** `dist` (auto-detected)
6. Click "Deploy"

**Option B: Using Vercel CLI**
```bash
npm install -g vercel
cd frontend
vercel
```

### Step 2: Deploy Backend (Required!)

Vercel only hosts frontend. Deploy backend separately:

#### Option A: Railway (Easiest) ⭐ Recommended
1. Go to https://railway.app
2. Sign up with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Select `ashuisback/AI-EMS`
5. Settings:
   - **Root Directory:** `backend`
   - Railway auto-detects Python
6. Add Environment Variable:
   - **Name:** `ALLOWED_ORIGINS`
   - **Value:** `https://your-vercel-app.vercel.app` (get this after Step 1)
7. Railway gives you a URL like: `https://your-app.railway.app`
8. Copy this URL

#### Option B: Render
1. Go to https://render.com
2. Create new "Web Service"
3. Connect GitHub repo: `ashuisback/AI-EMS`
4. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `python app.py`
5. Add Environment Variable:
   - **Name:** `ALLOWED_ORIGINS`
   - **Value:** `https://your-vercel-app.vercel.app`
6. Get URL and copy it

### Step 3: Connect Frontend to Backend

1. Go to your Vercel project dashboard
2. Go to "Settings" → "Environment Variables"
3. Add:
   - **Name:** `VITE_API_URL`
   - **Value:** Your backend URL (from Railway/Render)
   - **Environment:** Production, Preview, Development (select all)
4. Click "Save"
5. Go to "Deployments" → Click "Redeploy" (or push a new commit)

### Step 4: Update Backend CORS

After deploying frontend, update backend environment variable:
- **Name:** `ALLOWED_ORIGINS`
- **Value:** `https://your-vercel-app.vercel.app`

Then restart your backend service.

## ✅ Verification

1. Visit your Vercel URL: `https://your-app.vercel.app`
2. Open browser console (F12)
3. Check for API calls to your backend
4. Test the application features

## 🔧 Troubleshooting

**CORS Errors:**
- Make sure `ALLOWED_ORIGINS` in backend includes your Vercel URL
- Check backend logs for CORS errors

**API Not Found:**
- Verify `VITE_API_URL` is set correctly in Vercel
- Check that backend is running and accessible

**WebSocket Not Working:**
- WebSocket requires WSS (secure) in production
- Make sure backend supports WSS connections
- Check backend logs for WebSocket errors

## 📝 Notes

- Frontend: Hosted on Vercel (free tier available)
- Backend: Must be hosted separately (Railway/Render/Fly.io)
- Environment variables are set per environment (Production/Preview/Development)
- Each Vercel deployment gets a unique URL

## 🎯 Next Steps

1. Deploy frontend to Vercel
2. Deploy backend to Railway/Render
3. Set environment variables
4. Test your live application!
