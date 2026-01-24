# Vercel "Site Can't Be Reached" Troubleshooting

## Common Causes & Fixes

### 1. Deployment Not Complete
**Symptom:** "This site can't be reached" immediately after deploying

**Fix:**
- Wait 2-3 minutes for deployment to complete
- Check Vercel Dashboard → Deployments → Status
- Should show "Ready" (green checkmark)

### 2. Build Failed
**Symptom:** Deployment shows error status

**Fix:**
- Go to Vercel Dashboard → Deployments
- Click on the failed deployment
- Check "Build Logs" tab
- Look for build errors
- Fix errors and redeploy

### 3. DNS Propagation Delay
**Symptom:** Domain not resolving

**Fix:**
- Wait 5-10 minutes for DNS to propagate
- Try accessing the site again
- Or use the main domain: `ai-ems-rho.vercel.app`

### 4. Wrong Domain Format
**Symptom:** Typo in URL

**Fix:**
- Check the exact URL in Vercel Dashboard
- Copy the URL directly from Vercel (don't type it)
- Use the main domain instead of preview domain

### 5. Deployment Settings Issue
**Symptom:** Build succeeds but site doesn't load

**Fix:**
- Check Root Directory is `frontend`
- Verify Build Command: `npm run build`
- Verify Output Directory: `dist`
- Check vercel.json exists in `frontend/` folder

## Quick Fixes to Try

1. **Check Deployment Status:**
   - Vercel Dashboard → Deployments
   - Is status "Ready" or "Building" or "Error"?

2. **Use Main Domain:**
   - Instead of preview domain, try: `ai-ems-rho.vercel.app`
   - Or check "Domains" section in deployment

3. **Check Build Logs:**
   - Click on deployment → "Build Logs" tab
   - Look for errors or warnings

4. **Redeploy:**
   - If build failed, fix errors and redeploy
   - Or manually trigger redeploy

5. **Wait a Few Minutes:**
   - New deployments can take time to propagate
   - DNS changes can take 5-10 minutes

## What to Check Right Now

1. **Vercel Dashboard → Deployments:**
   - What is the status? (Ready/Building/Error)
   - Click on the deployment
   - Check "Build Logs" - any errors?

2. **Try Main Domain:**
   - Go to Vercel Dashboard → Your Project → Settings → Domains
   - Use the main production domain
   - Usually: `ai-ems-rho.vercel.app` or similar

3. **Check Build Output:**
   - Build Logs should show successful build
   - Should see "Build completed" message

## Most Likely Issues

1. **Deployment still building** - Wait for it to finish
2. **Build failed** - Check build logs for errors
3. **Wrong URL** - Use the main domain from Vercel dashboard
4. **DNS delay** - Wait a few minutes

## Next Steps

1. Go to Vercel Dashboard
2. Check deployment status
3. Share what you see:
   - Status (Ready/Building/Error)
   - Any errors in Build Logs
   - The exact domain you're trying to access

This will help me diagnose the exact issue!
