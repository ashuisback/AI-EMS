# Troubleshooting Vercel Deployment Not Loading

## Common Issues & Solutions

### 1. Check Vercel Deployment Status

Go to your Vercel Dashboard:
- https://vercel.com/dashboard
- Click on your project: `AI-EMS`
- Go to "Deployments" tab
- Check if deployment status is:
  - ✅ **Ready** - Deployment successful
  - ❌ **Error** - Check build logs
  - ⏳ **Building** - Wait for it to finish

### 2. Check Build Logs

If deployment failed:
1. Click on the failed deployment
2. Check "Build Logs" tab
3. Look for errors like:
   - `npm install` failures
   - Build command errors
   - Missing dependencies

### 3. Verify Root Directory

Make sure Vercel is configured correctly:
1. Go to **Settings** → **General**
2. Check **Root Directory**: Should be `frontend`
3. If wrong, update it and redeploy

### 4. Check Build Configuration

In **Settings** → **Build & Development Settings**:
- **Framework Preset:** Vite (or leave blank)
- **Build Command:** `npm run build` (or leave blank for auto-detect)
- **Output Directory:** `dist` (or leave blank for auto-detect)
- **Install Command:** `npm install` (or leave blank)

### 5. Check Environment Variables

Go to **Settings** → **Environment Variables**:
- Make sure `VITE_API_URL` is set (even if backend isn't ready yet)
- Set it to: `http://localhost:8000` temporarily, or your Railway backend URL

### 6. Common Build Errors

**Error: "Cannot find module"**
- Solution: Make sure all dependencies are in `package.json`
- Run `npm install` locally to verify

**Error: "Build command failed"**
- Solution: Check if `npm run build` works locally
- Fix any TypeScript/ESLint errors

**Error: "Output directory not found"**
- Solution: Verify `dist` folder is created after build
- Check `vite.config.js` has `outDir: 'dist'`

### 7. Test Build Locally

Before deploying, test locally:
```bash
cd frontend
npm install
npm run build
```

If this fails, fix errors before deploying.

### 8. Check Browser Console

If site loads but shows blank/error:
1. Open browser console (F12)
2. Check for errors:
   - API connection errors
   - Missing environment variables
   - JavaScript errors

### 9. Verify vercel.json

Make sure `frontend/vercel.json` exists and is correct:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### 10. Force Redeploy

If nothing works:
1. Go to **Deployments** tab
2. Click **"..."** on latest deployment
3. Click **"Redeploy"**
4. Or push a new commit to trigger auto-deploy

## Quick Fix Checklist

- [ ] Check deployment status in Vercel dashboard
- [ ] Verify root directory is `frontend`
- [ ] Check build logs for errors
- [ ] Test `npm run build` locally
- [ ] Verify `vercel.json` exists in `frontend/` folder
- [ ] Check environment variables are set
- [ ] Try redeploying

## Still Not Working?

Share:
1. What you see when visiting the URL (blank page, error message, etc.)
2. Any errors from Vercel build logs
3. Browser console errors (F12 → Console tab)
