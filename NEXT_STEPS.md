# Next Steps: Connect Vercel Frontend to Backend

## ✅ Frontend Already Deployed on Vercel

Great! Your frontend is already on Vercel. Now you need to:

### Step 1: Deploy Backend (Railway - Recommended)

1. **Go to Railway:** https://railway.app
2. **Sign up/Login** with GitHub
3. **Click "New Project"** → **"Deploy from GitHub repo"**
4. **Select your repository:** `ashuisback/AI-EMS`
5. **Configure:**
   - **Root Directory:** `backend` (click "Edit" and set to `backend`)
   - Railway will auto-detect Python 3.11 from `runtime.txt`
6. **Wait for deployment** - Railway will:
   - Install dependencies
   - Build the app
   - Start the server
7. **Get your backend URL:**
   - Railway will give you a URL like: `https://ai-ems-production.up.railway.app`
   - Copy this URL!

### Step 2: Update Vercel Environment Variables

1. **Go to Vercel Dashboard:** https://vercel.com/dashboard
2. **Select your project** (AI-EMS frontend)
3. **Go to Settings** → **Environment Variables**
4. **Add/Update:**
   - **Name:** `VITE_API_URL`
   - **Value:** Your Railway backend URL (from Step 1)
   - **Environments:** Select all (Production, Preview, Development)
5. **Click "Save"**

### Step 3: Update Backend CORS

1. **In Railway Dashboard:**
   - Go to your backend project
   - Click on **"Variables"** tab
   - Add environment variable:
     - **Name:** `ALLOWED_ORIGINS`
     - **Value:** Your Vercel frontend URL (e.g., `https://ai-ems.vercel.app`)
   - Railway will automatically restart your backend

### Step 4: Redeploy Frontend

1. **In Vercel Dashboard:**
   - Go to **"Deployments"** tab
   - Click **"Redeploy"** on the latest deployment
   - Or push a new commit to trigger auto-deploy

### Step 5: Test Your Application

1. Visit your Vercel URL
2. Open browser console (F12)
3. Check for API calls to your Railway backend
4. Test all features:
   - Dashboard loads data
   - Manual mode works
   - AI decisions display
   - WebSocket connects (check console)

## 🔧 Troubleshooting

**CORS Errors:**
- Make sure `ALLOWED_ORIGINS` in Railway includes your Vercel URL
- Check Railway logs for CORS errors

**API Not Found:**
- Verify `VITE_API_URL` is set correctly in Vercel
- Check that backend is running in Railway
- Look at Railway logs for errors

**WebSocket Not Working:**
- WebSocket requires WSS (secure) in production
- Check Railway logs for WebSocket connection errors
- Verify WebSocket URL is using `wss://` not `ws://`

## 📝 Quick Reference

- **Frontend URL:** Your Vercel URL (you already have this)
- **Backend URL:** Railway will give you this after deployment
- **Environment Variables:**
  - Vercel: `VITE_API_URL` = Railway backend URL
  - Railway: `ALLOWED_ORIGINS` = Vercel frontend URL

## 🚀 Alternative: Render Backend

If you prefer Render instead of Railway:

1. Go to https://render.com
2. Create new "Web Service"
3. Connect GitHub repo: `ashuisback/AI-EMS`
4. Settings:
   - **Root Directory:** `backend`
   - **Python Version:** 3.11
   - **Build Command:** `pip install --upgrade pip setuptools wheel && pip install -r requirements.txt`
   - **Start Command:** `python app.py`
5. Add Environment Variable:
   - **Name:** `ALLOWED_ORIGINS`
   - **Value:** Your Vercel frontend URL
6. Get Render URL and use it as `VITE_API_URL` in Vercel
