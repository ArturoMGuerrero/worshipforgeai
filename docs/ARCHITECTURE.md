# Architecture

## System context

WorshipForge AI has four deployable applications:

```text
Administrative Web ──HTTPS/JWT──> Spring Boot API ──> PostgreSQL
                                      │
Desktop Projection <──sync/cache──────┤
                                      │
Audio AI Engine <────analysis jobs────┘
```

The Spring Boot application is the system of record. Desktop projection keeps
a local copy of the material needed for a service and remains usable offline.

## Backend modular monolith

Production code is organized by domain, not by technical layer:

```text
ai.worshipforge
  church/
  identity/
    user/
    role/
    permission/
  song/
  planning/
  projection/
  announcement/
  musician/
  multimedia/
  audio/
  report/
  shared/
```

Each module owns its entities, application services, repositories and HTTP
adapters. Modules communicate through application interfaces or domain events;
they do not reach into another module's repositories.

## Tenant isolation

- `church_id` is required on every business table.
- The authenticated JWT identifies the user and active church.
- Tenant context is established once per request.
- Repository methods include tenant scope.
- Unique constraints include `church_id` where uniqueness is tenant-local.
- Integration tests prove that one church cannot access another church's data.

Row-level security may be added as defense in depth, but it does not replace
application-level authorization.

## Authentication and authorization

Spring Security runs statelessly. Access tokens are JWTs. Roles group granular
permissions such as `songs:read`, `songs:write`, `planning:write` and
`projection:operate`.

The implementation sequence is:

1. Church, user, role and permission schema.
2. Password authentication and short-lived access tokens.
3. Refresh-token rotation.
4. Permission checks at application and endpoint boundaries.

## Data and migrations

PostgreSQL is the production database. Flyway migrations are immutable after
release. Hibernate validates the schema and never updates it in production.
H2 may be used only for fast tests; PostgreSQL Testcontainers cover persistence
behavior that depends on the production database.

## Web frontend

The administrative web uses:

- React, TypeScript and Vite
- React Query for API/server state
- React Router for navigation
- i18next for Spanish and English
- Material UI for accessible administrative widgets
- Tailwind CSS for layout and the established visual language

Local storage is currently prototype persistence and must be replaced by API
queries as Phase 1 domain endpoints become available.

## Desktop projection

Electron packages its own renderer and local data store. It downloads a service
package while online and projects it without network access.

The desktop process owns:

- Monitor discovery and window placement
- Full-screen output windows
- Local cache and synchronization queue
- OBS adapter
- Projection keyboard and remote-control events

The renderer owns themes, transitions, lyrics and announcement presentation.
Secrets and filesystem access stay behind a narrow preload API.

## Audio boundaries

The backend owns XR18 device configuration and orchestration. An isolated audio
adapter speaks OSC. The Python engine receives bounded analysis requests and
returns recommendations with evidence and confidence.

Automatic changes to a live console require explicit safety constraints,
auditing and operator confirmation.

## Immediate implementation order

1. Add Flyway baseline and tenant columns.
2. Implement church and identity modules with JWT authentication.
3. Replace web local storage with React Query API calls.
4. Expand songs into ordered sections with chords and transposition.
5. Build the Electron cache and projection runtime.
6. Add service planning and announcement APIs.
7. Establish CI, integration tests and tenant-isolation tests.
