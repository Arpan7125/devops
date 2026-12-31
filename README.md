# Full CI/CD Web App Starter

[![CI/CD Pipeline](https://github.com/Arpan7125/devops/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/Arpan7125/devops/actions/workflows/ci-cd.yml)

A small web app with a complete delivery pipeline around it. The app only shows its own status; the point of the project is how it is tested, packaged and published.

![The app reporting a healthy API and the version stored in PostgreSQL](docs/app.png)

GitHub Actions took this screenshot while it tested the whole stack.

## Architecture

`Browser -> Nginx (React build) -> Express API -> PostgreSQL`

## Run it locally

You need Docker.

```bash
cp .env.example .env
docker compose up --build
```

- App: http://localhost
- API health: http://localhost/api/health

## The pipeline

Every pull request and every push to `main`:

1. **test** runs the backend tests against a real PostgreSQL server, and builds the frontend.
2. **stack** builds both images and starts them with `docker-compose.prod.yml`. It checks the page and the API through Nginx, takes the screenshot, then stops the database and checks that the app recovers when it returns.

Pushes to `main` also run:

3. **publish** pushes both images to GitHub Container Registry.
4. **deploy** updates a Linux server over SSH. It is skipped until a server is set up.

## Testing

With PostgreSQL running on `localhost:5432` (user and password `postgres`):

```bash
cd backend
npm ci
npm test
```

Set `TEST_DATABASE_URL` to use another server. The user must be allowed to create databases: the tests make their own and delete it afterwards.

## Deploying

There is no live server, so the deploy job has not been tested on one. To use it:

1. Prepare a Linux server with Docker and Docker Compose, and clone this repository there.
2. Let the server read the images: make the packages public, or run `docker login ghcr.io` on it.
3. Add the repository secrets `SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY`, `APP_DIR` (the clone's folder) and `POSTGRES_PASSWORD`. The password becomes part of a URL, so use only letters and digits.
4. Add the repository variable `DEPLOY_ENABLED` with the value `true`.

## Known limitations

- The site is served over plain HTTP. A real server needs HTTPS in front of it.
- The frontend has no tests of its own; the stack test only checks that its page is served.
- There are no database backups or migrations.
