# Railway/Render Deployment Configuration

## For Railway Deployment

Create a `Procfile` or use Railway's auto-detection:
```
web: python app.py
```

## For Render Deployment

Create `render.yaml`:
```yaml
services:
  - type: web
    name: ai-ems-backend
    env: python
    buildCommand: pip install -r requirements.txt
    startCommand: python app.py
    envVars:
      - key: PORT
        value: 8000
```

## Environment Variables Needed

- `PORT` (usually auto-set by platform)
- No other required env vars for basic deployment

## Build & Run

```bash
cd backend
pip install -r requirements.txt
python app.py
```

The app will run on the port specified by the platform (usually via PORT env var).
