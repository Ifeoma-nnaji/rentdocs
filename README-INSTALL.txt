RENTDOCS DATA RIGHTS REQUEST UPDATE
===================================

This update adds:
- Authenticated user submission and listing of personal data rights requests.
- Request categories: access, correction, portability, erasure, restriction, objection.
- Administrator-only request queue and review/response endpoint.
- Settings links for users and administrators.
- Sequelize model and migration.

INSTALLATION (macOS)
--------------------
1. Close any running RentDocs development servers.
2. In Finder, make a backup copy of your existing RentDocs folder before replacing files.
   (The Terminal backup command is provided separately in the ChatGPT instructions.)
3. Extract this ZIP into your existing ~/RentDocs folder, preserving the backend/ and frontend/ folders.
4. From ~/RentDocs/backend, run the migration command only after confirming the database connection and reviewing the migration:
      npm run db:migrate
   Do not run this against production until explicitly approved.
5. Start the backend and frontend and test with an ordinary user and an administrator.

IMPORTANT
---------
- This update does not run the migration automatically.
- The API requires an authenticated user. The admin endpoints require the existing "admin" role.
- Submitting an erasure request does NOT automatically erase account or third-party records.
- The administrator review records a status and response; it does not perform deletion, correction or export operations automatically.
- The frontend production build was not run in this preparation environment because frontend/node_modules was not present in the uploaded project archive.
- No deployment or live database changes have been made.
