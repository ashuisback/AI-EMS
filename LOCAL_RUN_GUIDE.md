# Local Development - Troubleshooting Guide

## Servers Are Running ✅

Both servers are active:
- **Backend:** http://localhost:8000
- **Frontend:** http://localhost:3000

## How to Access

1. **Open your web browser** (Chrome, Firefox, Safari, etc.)
2. **Type in address bar:** `http://localhost:3000`
3. **Press Enter**

## If You See "Can't Connect" or "Refused"

### Check 1: Are servers actually running?
Open Terminal and run:
```bash
# Check backend
curl http://localhost:8000/

# Check frontend  
curl http://localhost:3000
```

### Check 2: Port conflicts
If ports are in use, you'll see errors. Check:
```bash
lsof -i :8000  # Backend port
lsof -i :3000  # Frontend port
```

### Check 3: Browser cache
- Try **incognito/private window**
- Clear browser cache
- Try different browser

### Check 4: Firewall
- Make sure firewall isn't blocking localhost
- Check if antivirus is blocking connections

## Manual Start Instructions

If servers aren't running, start them manually:

### Start Backend:
```bash
cd /Users/ashu/Desktop/EMS/backend
source venv/bin/activate
python app.py
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
```

### Start Frontend (in a NEW terminal):
```bash
cd /Users/ashu/Desktop/EMS/frontend
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:3000/
```

## Common Issues

**"Connection refused"**
- Server not started
- Wrong port
- Port already in use

**"This site can't be reached"**
- Server crashed
- Port conflict
- Firewall blocking

**Blank page**
- Check browser console (F12)
- Look for JavaScript errors
- Check if API is accessible

## Quick Test

1. Open browser
2. Go to: `http://localhost:3000`
3. Press F12 (open console)
4. Check for errors
5. Try: `http://localhost:8000` (should show API response)

## What You Should See

When you open `http://localhost:3000`:
- AI-EMS header/navigation
- Dashboard with system metrics
- No errors in browser console

If you see something different, share:
- What you see (blank page, error message, etc.)
- Browser console errors (F12 → Console tab)
- Any error messages in terminal
