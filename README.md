# Leave Management System (Node.js + MySQL + Docker)

A clean, production-ready starter for a Leave Management System with:
- Express REST API
- MySQL (mysql2/promise)
- JWT authentication w/ ADMIN and EMPLOYEE roles
- Dockerfile and docker-compose for one-command setup
- Safe MySQL initialization script (tables + view). Admin user is seeded on first app boot.

## Features
- Register/Login
- Apply for leave (prevents overlap while pending/approved)
- View my leaves
- Admin: list pending, approve/reject
- Admin: list users

## Quick Start (Docker)
```bash
docker compose up --build
```
Wait until the `db` service is healthy and the API prints:
`API listening on http://0.0.0.0:3000`

The app will create an admin user on first boot using env vars:
- `ADMIN_EMAIL=admin@example.com`
- `ADMIN_PASSWORD=admin123`

### Test with curl
```bash
# Login as admin
curl -s -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" \      -d '{"email":"admin@example.com","password":"admin123"}'

# Register a normal user
curl -s -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" \      -d '{"name":"Alice","email":"alice@example.com","password":"alice123"}'

# Login as Alice and save token
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" \      -d '{"email":"alice@example.com","password":"alice123"}' | jq -r .token)

# Apply for leave
curl -s -X POST http://localhost:3000/api/leaves -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \      -d '{"type":"CASUAL","start_date":"2025-08-20","end_date":"2025-08-22","reason":"family"}'

# As admin: list pending
ADMIN_TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" \      -d '{"email":"admin@example.com","password":"admin123"}' | jq -r .token)
curl -s http://localhost:3000/api/leaves/pending -H "Authorization: Bearer $ADMIN_TOKEN"

# Approve a leave (replace ID)
curl -s -X PATCH http://localhost:3000/api/leaves/1 -H "Authorization: Bearer $ADMIN_TOKEN" -H "Content-Type: application/json" \      -d '{"action":"APPROVE","manager_comment":"enjoy"}'
```

## Local (without Docker)
1. Install MySQL and create a database `leave_ms`, then run the SQL in `db/init.sql`.
2. Copy `.env.example` to `.env` and adjust credentials.
3. Install and run:
```bash
npm install
npm run dev
```

## Environment Variables
- `PORT` (default 3000)
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `JWT_SECRET`
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` (seeded on first boot if missing)

## Notes
- Uses MySQL native auth for compatibility.
- The API is intentionally minimal; extend with balances/holidays, etc.
- Make sure port 3306 is free if you also run a local MySQL.
