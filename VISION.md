# VISION.md

<!--
VISION.md records the durable product intent behind the repository. Describe why the project
exists, what it should become, and the boundaries that should continue to guide it. Current
repository mechanics, commands, and implementation rules belong in PROJECT_RULES.md.

Keep the top-level sections below in this order. If important vision material does not fit any
canonical section, add a descriptive third-level heading under "Additional Vision Notes" rather
than creating another second-level section. Do not hard-code tool, dependency, platform, or
release versions; point to their authoritative manifests or configuration when relevant.

Follow the "Vision and Project Rules" section of conventions/nova.md: write no counts, leave
history and shipped roadmap items to git and the changelog, and keep this guide comment under any
section that has no content yet instead of writing filler.
-->

## Purpose

### Origin

Small employers often track hours on a paper sheet, or pay a monthly fee per person for a cloud time clock that keeps staff photos and locations on someone else's servers. Clockatoo exists so a small team can run its own time clock on hardware it already has.

### Problem Statement

A paper sheet or an honor-system app lets anyone write any time, and a cloud service moves staff data out of the employer's hands, often with face recognition built in. Small teams need punches they can trust, records that hold up in a wage dispute, and short-lived evidence that really gets deleted.

### Target Audience

- **Audience** — Small teams that work from an office and can run one Docker container on a NAS or a small server. They want trustworthy hours without a per-person subscription.
- **Non-audience** — Employers that need payroll or a full HR system inside the same product. A workforce suite serves them better.

### Value Proposition

The server sets every punch time. Administrators can require a live photo or a location reading and configure geofences for clocking in and out. Managers fix mistakes with a written reason, and the employer keeps time records on its own server.

## Product Direction

### Principles

- **The server owns the clock.** The phone never sends a punch time.
- **Every policy choice is a setting.** Each one has a documented default and range. A short list of fixed rules stays fixed for legal, safety, or browser reasons.
- **Evidence is short-lived.** Photos, exact locations, and network addresses are deleted on schedule; hours and the change history stay.
- **Nothing is silently changed.** Punches are never edited or deleted, and every fix is a new entry with a reason in a history nobody can edit.
- **Small and self-contained.** One container stores time records and evidence locally. The map and address-search tools use configured external providers.

### Scope

- Clocking in and out from a phone's browser, or from a shared office device with a PIN.
- Office-network and location checks, live punch photos, and a versioned staff notice.
- Manager review, edits with reasons, approval, and pay period locking.
- Timesheet PDFs and payroll files: standard CSV and Excel files, plus presets for common payroll services.
- Retention periods, legal holds, and the deletion of short-lived evidence.

### Explicit Non-Goals

- **Face recognition or any biometric matching** — Face matching, liveness checks, and fingerprint scanners would fall under biometric privacy laws, and the photo exists only for a person to review.
- **Background location tracking** — Location is read once, at the punch, and never between punches.
- **Running payroll or storing pay data** — Pay rates, Social Security numbers, birth dates, and home addresses belong in the payroll service.
- **Speech-to-text, voice notes, dictation, or transcription** — They are outside what a time clock does.

## Product Design

### Core Capabilities

<!-- Describe the major user-facing capabilities and how they work together. -->

### User Experience

<!-- Describe the intended user journey, important interaction expectations, and the experience the project should create. -->

### Domain Model

<!-- Define the durable entities, relationships, states, or concepts that shape the product. Use a diagram or table when it improves clarity. -->

## Positioning

### Alternatives

<!-- Identify realistic alternatives, including doing nothing or using a manual workflow. State what each alternative does well. -->

### Differentiators

<!-- Explain the durable qualities that distinguish this project without dismissing reasonable alternatives. -->

## Risks and Future

### Risks

- **Photo re-encoding speed.** The pure JavaScript JPEG codec may be slow on low-power NAS CPUs; the self-test measures it on the target machine.
- **Changing office addresses.** Behind a tunnel, the office-network check depends on the office's public internet address, which some providers change.
- **Payroll import formats.** A payroll service can change its import layout; the standard CSV and Excel files remain the fallback.
- **Varying labor rules.** States differ on overtime, breaks, rounding, and record keeping, so defaults stay conservative and each rule is a setting.

### Open Questions

<!-- Record unresolved product decisions. Remove an entry after its answer is incorporated into the appropriate canonical section. -->

### Roadmap

1. **Punching** — Staff check-in, office geofences, camera and location modes, and the staff notice.
2. **Manager basics** — Today, Review, timesheets, edits with reasons, and the change history.
3. **Time rules and pay periods** — Workweeks, weekly overtime, breaks, rounding, approval, and locking.
4. **Exports** — CSV and Excel files, PDF timesheets, and payroll service presets.
5. **Privacy and upkeep** — Evidence cleanup, legal holds, nightly backups, and the System page.
6. **Settings** — Every policy choice editable, with ranges, defaults, and "Back to default".
7. **Optional features** — The shared office device and clocking in away from the office on approved days.

### Success Criteria

- A team replaces its paper sheet for a full pay period with no lost punches.
- Payroll services accept the exported files without manual edits.
- The self-test passes on the low-power x86-64 and arm64 machines the app targets.

## Marketing Copy

### Tagline

<!-- One sentence that captures the project's purpose without unsupported claims. -->

### Elevator Pitch

<!-- A short paragraph explaining what the project does, who it serves, and why it matters. -->

### Key Features

<!--
List the headline capabilities a prospective user should understand first.

- **Feature** — What it does and why it matters.
-->

### Voice

- Call the punch photo a "live photo" or "punch photo". Never describe it as face ID, a face scan, facial verification, a liveness check, AI verification, or biometric. Disclaimers that say "no biometrics" are fine. Legal notices, such as the README's line on California's CCPA, stay as written.
- Use plain words a manager or an employee understands on first read.

## Glossary

| Term           | Definition                                                                                                                     |
|----------------|--------------------------------------------------------------------------------------------------------------------------------|
| Punch          | One clock-in or clock-out, stamped with the server's time. Punches are never edited or deleted.                                |
| Time entry     | Payable time built from punches or added by a manager. A fix voids or replaces an entry and records the reason.                |
| Office geofence | A configured circle or custom area used when the office requires a location check at clock-in or clock-out. |
| Evidence       | A punch's photo, exact location, and network address, kept in its own database and deleted on schedule.                        |
| Legal hold     | A pause on every cleanup for one person or everyone while a dispute is expected.                                               |
| Staff notice   | The versioned notice that staff acknowledge. It always matches the current settings.                                           |
| Workweek       | The seven-day span used for weekly overtime.                                                                                   |
| Pay period     | The span of time a payroll run covers. Approved periods are locked.                                                            |
| Self-test      | The `selftest` command, which checks the database, photo, PDF, spreadsheet, and QR code libraries on the machine that runs it. |

## Additional Vision Notes

<!--
Place genuinely project-specific vision material here under descriptive third-level headings.
Do not create additional second-level sections. Prefer a canonical section above whenever one
fits, and do not use this section as a duplicate backlog or implementation log.
-->
