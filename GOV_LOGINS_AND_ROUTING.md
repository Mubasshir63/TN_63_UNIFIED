# Government logins and how a complaint reaches them

A citizen files a complaint once. Nobody forwards it. Every official whose desk covers it sees it, and all of them read the same complaint and the same timeline.

| Login | Sees | Can do |
|---|---|---|
| Minister | every complaint of their department, statewide | track it, add a remark (cannot change status, assign or escalate) |
| MLA | every complaint from their constituency | update status, priority and notes |
| Officer (VAO, RTO, district officer...) | complaints of their department inside their area (village, taluk or district) | update status, priority and notes |
| State admin | everything | everything, and creates the other logins |

When the VAO updates a complaint, the citizen, the MLA and the minister see it on their next refresh (every few seconds). Each update shows who made it, for example "Adyar VAO (Village Administrative Officer)".

## How a complaint is matched
- Department comes from the category the citizen picked (Public Works, Sanitation, Water Supply, Electricity...). Rules are in `unified_backend-main/.../src/utils/routing.ts`.
- Area comes from the optional "Village / area" and "Constituency" fields on the complaint form, and the citizen's district.
- An MLA with no constituency match falls back to complaints in their district that have no constituency.

## Creating logins (state admin)
`POST /api/users/officials` with the admin's token:
```json
{ "role": "OFFICER", "full_name": "VAO Adyar", "email": "vao.adyar@tn.gov.in", "password": "at-least-8-chars",
  "district": "Chennai", "department": "public-works", "govLevel": "VILLAGE", "village": "Adyar",
  "designation": "Village Administrative Officer" }
```
- MINISTER needs `department`. MLA needs `constituency`. OFFICER needs `department`, and `taluk` or `village` for those levels.
- Departments: public-works, sanitation, electricity, water, transport, safety, health, education, housing, general.
- `GET /api/users/officials` lists them. For quick demo accounts: `OFFICIAL_PASSWORD=... npx tsx scripts/seed-officials.ts`.

## Endpoints
- `GET /api/issues` any government login, only their own desk.
- `PATCH /api/issues/:id/status` MLA, officer, admin. A minister gets 403.
- `POST /api/issues/:id/remark` any government login on that complaint.

## Database
- Render and Railway start with `prisma db push`, which adds the new columns by itself.
- `prisma/migrations/20261203000000_gov_roles_routing` is the same change as SQL, for a database that is managed with migrations.
- `prisma/full-schema.sql` creates every table on an empty Postgres (used for the real-database test).

## Tested on a real Postgres 16
Minister, MLA, VAO and a water officer were created. A pothole complaint reached the minister, the MLA and the VAO, and not the water officer or an MLA of another constituency. The minister's status change was refused, his remark appeared for everyone, and the VAO's update showed for citizen, MLA and minister. The neighbourhood board and "me too" support were also exercised.

## Before public launch
- Replace the grievance e-mail in `data/legalText.ts` and get the Privacy Policy and Terms reviewed by a lawyer.
- Change every password that was ever in a `.env` file, and move the Gemini key to the server.

## Google Maps
Every map in the app goes through `utils/baseMap.ts`. With a Google Maps key it shows Google Maps; without one it shows free CARTO/OpenStreetMap tiles, so it is never blank.
- Real build: set `VITE_GOOGLE_MAPS_KEY` (GitHub variable for the APK workflow, or in `.env`).
- Quick demo on any device: open the app address with `?gmaps=YOUR_KEY` once. It is remembered on that device. `?gmaps=off` turns it off.
- Get a key in Google Cloud Console: enable "Maps JavaScript API", create an API key, and restrict it to your app address. Google needs a billing account but gives a monthly free credit.
- Smoothness: pulsing animations and per-marker shadows were removed, and markers are rebuilt only when a complaint really changes.

## Also added
- Admin screen "Government Logins" (state admin) to create minister, MLA and officer logins.
- Suggestion lists for village/area and constituency (all 16 Chennai constituencies; load the full list for other districts).
- Overdue (3+ days) count shown on every official's banner.
- Sign-in lockout (5 wrong tries, 15 minutes). Aadhaar is masked in every API response.
- 18 automated tests for routing and sign-in protection: `npx jest src/tests/routing.test.ts`.
- Demo citizen login: 9876543210 / demo1234.
