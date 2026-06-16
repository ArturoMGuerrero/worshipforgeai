# WorshipForge AI

Multi-tenant worship management platform for churches, worship teams,
musicians, sound engineers and multimedia operators.

WorshipForge AI is being shaped as an operational system for worship ministry:
planning services, organizing songs and teams, preparing projection material,
supporting rehearsal workflows and eventually assisting audio/multimedia work
with AI. The current direction favors a practical church-first product over a
generic event tool: fast preparation during the week, reliable projection during
services and clear handoff between pastors, worship leaders, musicians and
media volunteers.

Repository: `https://github.com/ArturoMGuerrero/worshipforgeai.git`

## Applications

- `frontend`: React administrative web with TypeScript, Vite, Material UI,
  Tailwind CSS, React Query, React Router and i18next.
- `backend`: Java 21 modular-monolith foundation with Spring Boot, Security,
  JWT resource-server support, JPA, Flyway and PostgreSQL.
- `desktop`: Electron, React and TypeScript projection application for offline
  use, full-screen output and multiple monitors.
- `audio-ai-engine`: Python service reserved for audio analysis and future
  AI-assisted mixing.

Read [Product Direction](docs/CODEX_DIRECTION.md),
[Architecture](docs/ARCHITECTURE.md) and
[Implementation Status](docs/IMPLEMENTATION_STATUS.md) before making broad
changes.

## Product direction

The system is moving toward four connected work areas:

- Planning: services, setlists, songs, arrangements, keys, team assignments and
  rehearsal preparation.
- Projection: desktop-first live output with preview/live separation, keyboard
  operation, themes, announcements and offline resilience.
- Church operations: multi-tenant data boundaries, role-aware workflows,
  auditability and future onboarding for churches and teams.
- AI assistance: audio analysis, mix guidance, arrangement support and smart
  preparation tools that assist volunteers without replacing their judgment.

Near-term priorities:

1. Complete the worship planning workflow end to end.
2. Harden the desktop projection app for offline service use.
3. Finish authentication, onboarding and tenant management.
4. Add synchronization between the web platform and desktop projection.
5. Introduce the audio AI engine behind explicit, testable use cases.

## Run the web prototype

Requirements: Node.js 22+, Java 21 and Maven 3.9+.

```powershell
cd backend
mvn spring-boot:run
```

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5175`. The local API runs on `http://localhost:8088`.

## Run desktop projection

```powershell
cd desktop
npm install
npm run dev
```

The desktop app includes a projection console with preview/live separation,
slide navigation, themes, text sizing, keyboard controls, announcements and a
full-screen output on a secondary monitor. Persistent offline service caching
and synchronization are the next desktop milestone.

## PostgreSQL

The API uses H2 for local bootstrap and tests. To use PostgreSQL:

```powershell
docker compose up -d
$env:DATABASE_URL="jdbc:postgresql://localhost:5432/worshipforge"
$env:DATABASE_USER="worshipforge"
$env:DATABASE_PASSWORD="worshipforge"
cd backend
mvn spring-boot:run
```

Flyway owns schema evolution and Hibernate validates the resulting schema.

## Development tenant

Until church onboarding and JWT authentication are complete, API calls require
an existing church identifier in the `X-Church-Id` header. Fresh databases no
longer create a demo church or any sample business data.

## Security mode

Development remains open by default so the prototype can run. JWT resource
server enforcement can be enabled with:

```powershell
$env:SECURITY_ENABLED="true"
```

An issuer or JWK configuration must also be supplied before enabling it.

## Verification

```powershell
cd backend
mvn test

cd ../frontend
npm run build

cd ../desktop
npm run build
```

## Git workflow

Use focused commits that describe the product or technical change:

```powershell
git status
git add .
git commit -m "docs: describe project direction"
git push origin main
```

Keep generated dependencies, local databases, logs and build outputs out of
version control. Commit source code, configuration templates, documentation,
database migrations and package lockfiles.
