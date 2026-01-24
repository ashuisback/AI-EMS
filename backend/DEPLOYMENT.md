# Railway/Render Deployment Configuration

## Python Version

**Important:** This project requires Python 3.9-3.11. Python 3.13 is not yet supported by all dependencies.

### For Railway Deployment

Railway will auto-detect Python version from:
- `runtime.txt` (contains `python-3.11.9`)
- `.python-version` (contains `3.11`)
- Or specify in Railway dashboard: Python 3.11

### For Render Deployment

Create `render.yaml`:
```yaml
services:
  - type: web
    name: ai-ems-backend
    env: python
    pythonVersion: "3.11"
    buildCommand: pip install --upgrade pip setuptools wheel && pip install -r requirements.txt
    startCommand: python app.py
    envVars:
      - key: PORT
        value: 8000
```

## Environment Variables Needed

- `PORT` (usually auto-set by platform)
- `ALLOWED_ORIGINS` (comma-separated list of frontend URLs, e.g., your Vercel URL)
- No other required env vars for basic deployment

## Build & Run

```bash
cd backend
pip install --upgrade pip setuptools wheel
pip install -r requirements.txt
python app.py
```

The app will run on the port specified by the platform (usually via PORT env var).

## Troubleshooting

**Build fails with "Cannot import 'setuptools.build_meta'":**
- Ensure Python 3.11 or earlier is used (not 3.13)
- Add `setuptools>=65.0.0` to requirements.txt (already included)
- Upgrade pip: `pip install --upgrade pip setuptools wheel`

**numpy build fails:**
- Use Python 3.11 or earlier
- Ensure setuptools is installed before numpy
