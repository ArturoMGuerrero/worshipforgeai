# WorshipForge AI - Product Direction

This document is the source of truth for product and engineering decisions.

## Vision

WorshipForge AI is a professional multi-tenant SaaS platform for churches,
worship teams, musicians, sound engineers and multimedia operators.

The platform combines worship planning, song management, lyrics projection,
musician tools, live announcements, audio-console integration, AI-assisted
mixing, reporting and analytics.

## Runtime applications

### Administrative web

- React, TypeScript and Vite
- Material UI for administrative components
- Tailwind CSS for layout and the existing visual system
- React Query for server state
- React Router
- i18next with Spanish and English

### Backend

- Java 21 and Spring Boot 3
- Modular monolith with domain-oriented packages
- Spring Security and JWT
- PostgreSQL, Flyway and JPA/Hibernate

Modules:

- church
- user
- role
- permissions
- songs
- services
- planning
- projection
- announcements
- musicians
- multimedia
- audio
- reports

### Desktop projection

- Electron, React and TypeScript
- Local cache and offline operation
- Full-screen and multi-monitor output
- OBS integration

Live projection must not depend on an internet connection. The current web
display is a prototype; production projection belongs to this desktop app.

### Audio AI engine

- Python and FastAPI
- NumPy, Librosa and PyTorch
- Separate deployable service

The engine consumes explicit audio-analysis jobs. It must not become a second
general-purpose backend.

## Core domains

### Songs

Songs store title, artist, key, BPM and time signature. Ordered sections may be
Intro, Verse, Chorus, Bridge or Outro. Each section stores lyrics, chords and
notes. Lyrics projection excludes chords. Musician views include them.

Automatic key transposition is required.

### Worship planning

A service contains date, location, worship leader, songs, musicians and notes.
It tracks estimated and actual duration.

### Projection

Projection supports previous/next slide, themes, image and video backgrounds,
fade transitions and lyrics-only output.

### Live announcements

Announcements appear at the bottom of the projection output and support fixed
messages, scrolling tickers, priority and expiration.

### Musician view

Shows lyrics, chords, key, BPM and notes with auto-scroll, transposition and
dark mode.

### Audio integration

The first console target is Behringer XR18 over OSC. Initial read capabilities:
channels, faders, EQ, compressor and gates. Future targets include X32, M32 and
Wing.

### AI audio assistant

1. Rule-based clipping, feedback, excessive-bass and vocal-masking detection.
2. Machine-learning recommendations.
3. Automatic mixing assistance.

## Multi-tenancy

Church is the tenant boundary. Users receive roles and permissions within a
church. Every business entity contains `church_id`; repositories and services
must scope all reads and writes to the authenticated church.

Client-provided tenant identifiers are never sufficient authorization. During
the migration period, any development tenant header is explicitly temporary.

## Roadmap

### Phase 1 - MVP

- Authentication
- Churches, users, roles and permissions
- Songs
- Service planning
- Projection desktop foundation
- Live announcements

### Phase 2

- Musician view
- Multimedia and OBS integration
- Mobile control

### Phase 3

- XR18 integration over OSC
- Audio monitoring

### Phase 4

- AI audio assistant
- Smart mixing
- Predictive recommendations

## Quality bar

- Unit and integration tests
- Flyway-only production schema evolution
- SonarQube-ready backend
- Vitest and React Testing Library
- GitHub Actions CI
- Maintainability, modularity, testability and scalability take priority over
  short-term feature volume.
