# Vercel Blank Page Troubleshooting

## Common Causes & Fixes

### 1. Check Environment Variable

**Most Common Issue:** `VITE_API_URL` not set in Vercel

**Fix:**
1. Vercel Dashboard → Your Project → Settings → Environment Variables
2. Add: `VITE_API_URL` = `https://joyful-courtesy-production.up.railway.app`
3. Make sure it's set for **Production, Preview, and Development**
4. **Redeploy** after adding

### 2. Check Browser Console

Open browser console (F12) and look for:
- **CORS errors** - Backend not allowing Vercel domain
- **Network errors** - API calls failing
- **JavaScript errors** - Component crashes
- **404 errors** - Missing files

### 3. Check Vercel Function Logs

1. Vercel Dashboard → Your Project → Functions tab
2. Look for runtime errors
3. Check if functions are executing

### 4. Verify Build Output

1. Vercel Dashboard → Deployments → Click deployment
2. Check "Build Logs" - should show successful build
3. Check "Function Logs" - look for runtime errors

### 5. Check Root Directory

Make sure Vercel root directory is set:
- Settings → General → Root Directory: `frontend`

### 6. Test API Connection

Open browser console and run:
```javascript
fetch('https://joyful-courtesy-production.up.railway.app/')
  .then(r => r.json())
  .then(console.log)
```

If this fails, backend CORS might be blocking Vercel domain.

### 7. Check for JavaScript Errors

Common errors:
- **"Cannot read property of undefined"** - Component error
- **"Failed to fetch"** - API connection issue
- **"Module not found"** - Build issue

### 8. Verify vercel.json

Make sure `frontend/vercel.json` exists with:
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

## Quick Fix Checklist

- [ ] `VITE_API_URL` environment variable is set in Vercel
- [ ] Environment variable is set for all environments (Production/Preview/Development)
- [ ] Root directory is set to `frontend`
- [ ] Check browser console for errors (F12)
- [ ] Check Vercel Function Logs for runtime errors
- [ ] Backend CORS allows Vercel domain
- [ ] Redeploy after making changes

## Most Likely Issue

**Environment variable not set or not redeployed:**
1. Add `VITE_API_URL` in Vercel
2. **Redeploy** (important!)
3. Check browser console for errors
