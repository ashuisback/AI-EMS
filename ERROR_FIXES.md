# Common Railway Errors & Fixes

## Error Types & Solutions

### 1. Import Errors
**Error:** `ModuleNotFoundError: No module named 'X'`
**Fix:** 
- Check `requirements.txt` has all dependencies
- Make sure Railway installed dependencies correctly
- Check build logs for missing packages

### 2. NumPy/SciPy Errors
**Error:** `numpy` or `scikit-learn` related errors
**Fix:**
- Ensure Python 3.11 (not 3.13)
- Make sure `setuptools` is installed first
- Check `requirements.txt` has correct versions

### 3. CORS Configuration Errors
**Error:** CORS-related errors in logs
**Fix:**
- Check `allow_origin_regex` syntax is correct
- Verify environment variables are set properly

### 4. WebSocket Errors
**Error:** WebSocket connection errors
**Fix:**
- WebSocket should work on Railway
- Check if port is correct
- Verify WebSocket endpoint is `/ws`

### 5. Port Binding Errors
**Error:** `Address already in use` or port errors
**Fix:**
- Make sure using `PORT` env var (already fixed)
- Railway sets PORT automatically

## Quick Debug Steps

1. **Check Full Error Message:**
   - Copy the complete error from Railway logs
   - Look for the line that says "ERROR" or "Exception"

2. **Check Build Logs:**
   - Railway → Deployments → Click deployment → Build Logs
   - Look for installation errors

3. **Check Runtime Logs:**
   - Railway → Service → Logs tab
   - Look for errors after "Application startup complete"

4. **Test Locally:**
   ```bash
   cd backend
   pip install -r requirements.txt
   python app.py
   ```
   If it works locally but not on Railway, it's a deployment config issue.

## Most Common Issues

1. **Missing Dependencies** - Check requirements.txt
2. **Python Version** - Must be 3.11 (not 3.13)
3. **Import Errors** - Check all modules exist
4. **Environment Variables** - Check if any are missing
