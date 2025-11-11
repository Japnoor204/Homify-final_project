# Backend API

## Setup
1. Create a `.env` file in `Backend/` with:
```
MONGODB_URI=your_mongodb_uri
PORT=5000
JWT_SECRET=change_me
COOKIE_NAME=token
CORS_ORIGIN=http://localhost:3000
```

2. Install deps (already added):
```
cd Backend
npm install
```

3. Start dev server:
```
npm run dev
```

## Endpoints
- GET `/health` – health check
- POST `/api/auth/register` – { name, email, password }
- POST `/api/auth/login` – { email, password }
- GET `/api/auth/me` – Auth required (cookie or Bearer token)
- POST `/api/auth/logout` – clears cookie


















