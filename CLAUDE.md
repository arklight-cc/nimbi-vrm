# Working in this repository

- This is the VRM engine of nimbi's bodies. The project-wide handoff and design live in the kernel repository:
  read `../nimbi-kernel/docs/HANDOFF.md` first, then `../nimbi-kernel/docs/DESIGN.md`.
- When a commit changes the state of the project, update that HANDOFF in the same change.
- Depend only on `@arklight/nimbi-body` (the engine interface and the pose) and outside libraries; never on the
  kernel's code or another engine.
- Ship no models: models are the user's own.
- Never commit or display secrets or the owner's private information. Never use `--no-verify`.
- English for code, comments and docs.
