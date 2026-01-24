# How to Check/Set Environment Variables in Vercel

## Step-by-Step Guide

### Step 1: Go to Project Settings
1. In Vercel Dashboard, click on your project name: **"ai-ems"**
2. Click **"Settings"** (in the top navigation bar)
3. Click **"Environment Variables"** (in the left sidebar)

### Step 2: Check Current Environment Variables
Look for:
- **Name:** `VITE_API_URL`
- **Value:** Should be `https://joyful-courtesy-production.up.railway.app`
- **Environments:** Should have checkmarks for Production, Preview, Development

### Step 3: Add Environment Variable (if missing)
1. Click **"Add New"** button
2. Fill in:
   - **Key:** `VITE_API_URL`
   - **Value:** `https://joyful-courtesy-production.up.railway.app`
   - **Environments:** Select all three:
     - ☑ Production
     - ☑ Preview  
     - ☑ Development
3. Click **"Save"**

### Step 4: Redeploy After Adding
**IMPORTANT:** After adding/updating environment variables:
1. Go to **"Deployments"** tab
2. Click **"..."** (three dots) on the latest deployment
3. Click **"Redeploy"**
4. Or push a new commit to trigger auto-deploy

## Quick Access Path
```
Vercel Dashboard → ai-ems project → Settings → Environment Variables
```

## What to Look For
- ✅ `VITE_API_URL` exists
- ✅ Value is your Railway backend URL
- ✅ All environments are selected
- ✅ Redeployed after adding

## If Environment Variable is Missing
That's why you see "Loading..." - the app is trying to connect to `http://localhost:8000` which doesn't exist in production!

Fix: Add `VITE_API_URL` and redeploy.
