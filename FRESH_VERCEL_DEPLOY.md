# Fresh Vercel Deployment Guide

## Step 1: Deploy Frontend to Vercel

### Option A: Using Vercel Dashboard (Recommended)

1. **Go to Vercel:** https://vercel.com/new
2. **Sign in** with GitHub
3. **Import Project:**
   - Click "Import Project"
   - Select your repository: `ashuisback/AI-EMS`
   - Click "Import"

4. **Configure Project:**
   - **Project Name:** `ai-ems` (or your choice)
   - **Root Directory:** Click "Edit" → Set to `frontend`
   - **Framework Preset:** Vite (should auto-detect)
   - **Build Command:** `npm run build` (should auto-detect)
   - **Output Directory:** `dist` (should auto-detect)
   - **Install Command:** `npm install` (should auto-detect)

5. **Environment Variables (IMPORTANT!):**
   - Click "Environment Variables" section
   - Click "Add New"
   - **Key:** `VITE_API_URL`
   - **Value:** `https://joyful-courtesy-production.up.railway.app`
   - **Environments:** Select all three:
     - ☑ Production
     - ☑ Preview
     - ☑ Development
   - Click "Add"

6. **Deploy:**
   - Click "Deploy" button
   - Wait for build to complete (usually 1-2 minutes)

### Option B: Using Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Navigate to frontend directory
cd frontend

# Login to Vercel
vercel login

# Deploy
vercel

# Follow prompts:
# - Link to existing project? No
# - Project name: ai-ems
# - Directory: ./
# - Override settings? No
# - Add environment variable? Yes
#   - Key: VITE_API_URL
#   - Value: https://joyful-courtesy-production.up.railway.app
#   - Environments: Production, Preview, Development
```

## Step 2: Verify Deployment

After deployment completes:

1. **Check Deployment Status:**
   - Should show "Ready" with green checkmark
   - Status: "Production"

2. **Visit Your Site:**
   - Click "Visit" button or go to: `https://ai-ems-[random].vercel.app`
   - Should see the dashboard (not "Loading...")

3. **Check Browser Console:**
   - Press F12 → Console tab
   - Should see no errors
   - Should see API calls to Railway backend

## Step 3: Update Railway CORS (Important!)

After deploying frontend:

1. **Get Your Vercel URL:**
   - Copy your Vercel deployment URL (e.g., `https://ai-ems-xyz.vercel.app`)

2. **Update Railway:**
   - Go to Railway Dashboard
   - Select your backend service
   - Go to "Variables" tab
   - Add/Update:
     - **Name:** `ALLOWED_ORIGINS`
     - **Value:** Your Vercel URL (e.g., `https://ai-ems-xyz.vercel.app`)
   - Railway will auto-restart

## Step 4: Test Everything

1. **Visit Vercel URL**
2. **Test Features:**
   - Dashboard loads data ✅
   - Switch to Manual Mode ✅
   - Enter manual values ✅
   - View AI Decisions ✅
   - Check Forecast View ✅

## Troubleshooting

**Still seeing "Loading..."?**
- Check Environment Variables are set correctly
- Make sure you redeployed after adding env vars
- Check browser console (F12) for errors

**CORS Errors?**
- Make sure `ALLOWED_ORIGINS` in Railway includes your Vercel URL
- Check Railway logs for CORS errors

**API Not Found?**
- Verify `VITE_API_URL` is correct in Vercel
- Test backend directly: `https://joyful-courtesy-production.up.railway.app/`

## Quick Checklist

- [ ] Deployed to Vercel
- [ ] Root Directory set to `frontend`
- [ ] `VITE_API_URL` environment variable added
- [ ] All environments selected (Production/Preview/Development)
- [ ] Deployment completed successfully
- [ ] Updated Railway `ALLOWED_ORIGINS` with Vercel URL
- [ ] Tested the application

## Your Backend URL (Already Working)
```
https://joyful-courtesy-production.up.railway.app
```

Use this as your `VITE_API_URL` value!
