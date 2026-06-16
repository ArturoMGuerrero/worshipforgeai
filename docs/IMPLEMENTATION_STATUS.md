# Implementation Status

## Working prototype

- Administrative shell and navigation
- Local song and announcement creation
- Empty-state service planning and local service creation
- Browser-based synchronized projection output
- Desktop projection console with song cues, slide preview, themes, keyboard
  controls, announcements and a full-screen secondary output
- Desktop local persistence and first-run content creation
- Initial song and service-plan REST endpoints

## Foundations in progress

- Multi-tenant database baseline
- Spring Security and JWT infrastructure
- React Query and i18next application providers
- Electron desktop application foundation

## Not production-ready

- Authentication and authorization
- Tenant isolation enforcement
- API-backed web persistence
- Persistent offline desktop cache and service synchronization
- Song sections, chords and transposition
- Live announcement ticker and expiration
- XR18, OBS and AI integration

The browser projection flow is useful for product validation but does not meet
the offline reliability requirement. It will be superseded by the Electron app.
