# Full CI/CD Web App Starter

This project is a simple production-style starter that demonstrates:

- React frontend
- Node.js + Express backend
- PostgreSQL database
- Dockerized services
- Nginx reverse proxy
- GitHub Actions CI/CD

## Architecture

`React -> Nginx -> Express API -> PostgreSQL`

## Local Run

1. Copy `.env.example` to `.env`
2. Start everything:

```bash
docker compose up --build
```

3. Open:

- Frontend: `http://localhost`
- API health: `http://localhost/api/health`

## CI/CD Flow

On pushes to `main` and pull requests:

- install dependencies
- run frontend build
- run backend smoke checks
- build Docker images

On pushes to `main`:

- publish images to GitHub Container Registry
- optionally deploy to a Linux VM over SSH

## GitHub Secrets Needed For Deployment

- `SSH_HOST`
- `SSH_USER`
- `SSH_PRIVATE_KEY`
- `APP_DIR`
- `POSTGRES_PASSWORD`
- `JWT_SECRET`

## Suggested Cloud Targets

- AWS EC2
- Azure VM
- any Linux host with Docker and Docker Compose

## Production Deployment Notes

Update `docker-compose.prod.yml` image names if you are not using the same GitHub repository path.
