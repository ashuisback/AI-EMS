# Vercel Deployment Guide for AI-EMS

## Frontend Deployment on Vercel

### Prerequisites
1. Vercel account (sign up at https://vercel.com)
2. GitHub repository connected (already done: https://github.com/ashuisback/AI-EMS)

### Step 1: Deploy Frontend to Vercel

**Option A: Using Vercel CLI**
```bash
cd frontend
npm install -g vercel
vercel login
vercel
```

**Option B: Using Vercel Dashboard**
1. Go to https://vercel.com/new
2. Import your GitHub repository: `ashuisback/AI-EMS`
3. Configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add Environment Variable:
   - **Name:** `VITE_API_URL`
   - **Value:** Your backend URL (see Step 2)
5. Click "Deploy"

### Step 2: Deploy Backend (Required!)

Vercel is for frontend only. You need to deploy the backend separately:

**Recommended: Railway (Easiest)**
1. Go to https://railway.app
2. Sign up with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Select `ashuisback/AI-EMS`
5. Set root directory to `backend`
6. Railway will auto-detect Python and install dependencies
7. Add start command: `python app.py`
8. Railway will give you a URL like: `https://your-app.railway.app`
9. Copy this URL and add it to Vercel as `VITE_API_URL`

**Alternative: Render**
1. Go to https://render.com
2. Create new "Web Service"
3. Connect GitHub repo
4. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `python app.py`
5. Get the URL and add to Vercel

**Alternative: Fly.io**
1. Install flyctl: `curl -L https://fly.io/install.sh | sh`
2. `cd backend`
3. `fly launch`
4. Follow prompts
5. Get URL and add to Vercel

### Step 3: Update Environment Variables

After deploying backend, update Vercel:
1. Go to your Vercel project settings
2. Environment Variables
3. Add/Update:
   - `VITE_API_URL` = `https://your-backend-url.railway.app` (or Render/Fly.io URL)
4. Redeploy

### Step 4: Update WebSocket URL

The WebSocket will automatically use the correct URL based on `VITE_API_URL`.

## Quick Deploy Commands

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy frontend
cd frontend
vercel

# Follow prompts:
# - Link to existing project? No
# - Project name: ai-ems (or your choice)
# - Directory: ./
# - Override settings? No
```

## Post-Deployment

1. Your frontend will be live at: `https://your-app.vercel.app`
2. Update backend CORS to allow your Vercel domain
3. Test the application

## Troubleshooting

- **CORS errors:** Update backend `app.py` to include your Vercel domain
- **WebSocket not working:** Ensure backend supports WSS (secure WebSocket)
- **API not found:** Check `VITE_API_URL` environment variable
