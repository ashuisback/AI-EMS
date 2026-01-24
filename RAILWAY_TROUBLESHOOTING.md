# Railway Backend 502 Error - Troubleshooting Guide

## Problem: 502 "Application failed to respond"

This means Railway can reach your domain, but your Python app isn't running or crashed.

## Common Causes & Fixes

### 1. Check Railway Logs

**Most Important Step:**
1. Go to Railway Dashboard
2. Click on your service
3. Go to **"Logs"** tab
4. Look for errors like:
   - Import errors
   - Port binding errors
   - Missing dependencies
   - Python syntax errors

### 2. Verify Port Configuration

Railway sets `PORT` environment variable automatically. Make sure your code uses it:

```python
# In app.py, the last lines should be:
if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
```

✅ This is already fixed in your code!

### 3. Check Python Version

Make sure Railway is using Python 3.11:
- Check `runtime.txt` exists: `python-3.11.9`
- Or set in Railway: Settings → Variables → `PYTHON_VERSION=3.11`

### 4. Verify Dependencies

Check if all dependencies installed:
- Railway logs should show: `Successfully installed fastapi uvicorn...`
- If errors, check `requirements.txt` format

### 5. Check Startup Command

In Railway:
- Settings → **Start Command**
- Should be: `python app.py`
- Or leave blank (Railway uses Procfile)

### 6. Verify Procfile

Make sure `backend/Procfile` exists:
```
web: python app.py
```

### 7. Common Errors in Logs

**"Module not found"**
- Solution: Check `requirements.txt` has all dependencies
- Make sure `setuptools` is included

**"Address already in use"**
- Solution: Make sure using `PORT` env var, not hardcoded port

**"Python version mismatch"**
- Solution: Set `runtime.txt` to `python-3.11.9`

**"Import error"**
- Solution: Check all imports in `app.py` are correct
- Verify all files exist (ai/, services/ folders)

### 8. Test Locally First

Before deploying, test locally:
```bash
cd backend
pip install -r requirements.txt
python app.py
```

If this fails, fix errors before deploying.

### 9. Railway-Specific Issues

**Root Directory:**
- Make sure Railway root directory is set to `backend`
- Settings → Root Directory: `backend`

**Build Command:**
- Should be: `pip install --upgrade pip setuptools wheel && pip install -r requirements.txt`
- Or leave blank for auto-detect

**Start Command:**
- Should be: `python app.py`
- Or leave blank (uses Procfile)

### 10. Force Redeploy

After fixing issues:
1. Go to Railway → Deployments
2. Click "Redeploy"
3. Watch logs for errors

## Quick Checklist

- [ ] Check Railway logs for specific errors
- [ ] Verify `runtime.txt` exists with `python-3.11.9`
- [ ] Check root directory is `backend`
- [ ] Verify `Procfile` exists: `web: python app.py`
- [ ] Test `python app.py` works locally
- [ ] Check all dependencies in `requirements.txt`
- [ ] Verify `app.py` uses `PORT` env var
- [ ] Redeploy after fixes

## Next Steps

1. **Check Railway Logs** - This will tell you exactly what's wrong
2. Share the error message from logs
3. I'll help you fix it!

The most common issue is usually visible in the Railway logs. Check them first!
