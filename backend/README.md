# LexAI API

The backend owns all secrets, authentication, user roles, document extraction, AI review, question routing, and audit logging. The React app must never receive the MongoDB URI or OpenAI key.

## Local setup

The backend requires Node.js 22.13 or newer.

1. Copy `.env.example` to `.env` and set `MONGODB_URI`, `OPENAI_API_KEY`, and a random `JWT_SECRET` of at least 32 characters. `MONGODB_DATABASE` defaults to `lexai`. Keep `.env` private and untracked.
2. From this directory run `npm install`, then `npm run dev`.
3. In `frontend`, run `npm run dev`. The frontend calls `http://localhost:4000` by default; set `VITE_API_URL` if the API uses a different address.

## Roles

Public registration creates `user` accounts. To bootstrap the first admin, locate the account in MongoDB Compass's `users` collection and set its `role` field to the exact string `admin`. Sign out and back in; the admin can then assign `legal_professional` or `admin` roles in the dashboard. API permissions are checked server-side on each request.

## Product scope and safety

- Uploads accept PDF, JPG/JPEG, PNG, DOC/DOCX, TXT, XLS/XLSX, and PPT/PPTX files up to 10 MB. English OCR extracts text from images and scanned PDFs up to 30 pages per upload.
- Extracted text, analysis, conversations, questions, users, and audit events are stored in MongoDB.
- OpenAI analysis provides summaries, clause categories, possible wording-based risk flags, and term definitions. A local BM25 retrieval step selects relevant passages from `data/legal-knowledge.json` and supplies them as general issue-spotting context; matching is lexical, not semantic embeddings. Retrieved background sources are shown with scope notes. This is not a complete legal corpus, does not identify the governing jurisdiction, and cannot certify a document's authenticity, legality, or enforceability.
- The bundled knowledge base is jurisdiction-neutral and informational. Its official source links include UNIDROIT commercial-contract principles and UNCITRAL instruments with limited scope; model laws and international instruments do not automatically apply to every contract. No documents are embedded or uploaded to a vector database.
- If AI analysis is unavailable, uploads are still saved with a clearly labeled general text review. It uses local knowledge retrieval to show matched excerpts, review questions, and glossary terms; it does not generate AI risk scores or claim to determine legal effect. Unsupported non-English documents still receive an explicit language-support error.
- Users can submit a question for the legal-professional inbox. The professional's response is returned in the user's question history.
- Sign-up collects a full name, email address, and phone number. Users can update their full name from the signed-in profile menu; older accounts can add it there. Passwords are stored as bcrypt hashes. Sessions use an HTTP-only cookie. Admin account changes and authentication/document events are recorded in the audit log.
- Production deployment must use HTTPS, production-grade secret rotation, appropriate MongoDB access controls, and a frontend/API origin configuration that matches the deployment.
