# ClassChat – Real-Time Chat with Persistent History (Assignment 17)

Node.js · Express · Socket.IO · MongoDB Atlas (Mongoose) · HTML/CSS/JS

## Run it

1. **Atlas setup** (once)
   - Create a free cluster → *Database Access*: add a database user (username + password).
   - *Network Access*: add your current IP address (or `0.0.0.0/0` while testing).
   - *Database → Connect → Drivers*: copy the connection string.
2. In this folder:
   ```bash
   npm install
   copy .env.example .env      # Mac/Linux: cp .env.example .env
   ```
   Open `.env` and paste your string into `MONGODB_URI` (replace `<password>`; URL-encode special characters such as `@` → `%40`).
3. `npm start` → open http://localhost:3000 (use two tabs/browsers to see real-time chat).

The database `chat_app` and the `messages` collection are created automatically on the first message.

## Checking the data

**MongoDB Compass** – connect with the same `MONGODB_URI`, open `chat_app` → `messages`. Every chat message is a document:

```json
{ "_id": "…", "username": "Ayesha", "message": "Hello class", "room": "Class A", "createdAt": "2026-12-19T11:20:41.512Z" }
```
Handy filters: `{ "room": "Class A" }` and sort `{ "createdAt": 1 }`.

**Postman** – import `postman_collection.json` (Import → file). Server must be running.

| Request | What it does |
|---|---|
| `GET /api/health` | server + database status |
| `GET /api/messages?room=Class A&limit=50` | saved history of one class (omit `room` for both) |
| `POST /api/messages` body `{"username","room","message"}` | saves a message **and** shows it live in the browser |
| `GET /api/online` | who is online per class |
| `DELETE /api/messages?room=Class A` | clears that class's history |

## Requirements checklist

| # | Requirement | Where |
|---|-------------|-------|
| 1 | Username + Class A / Class B | join screen, validated in `server.js` |
| 2 | Real-time messaging | Socket.IO `chatMessage` |
| 3 | Database connection | `db.js` (Mongoose → Atlas) |
| 4 | Store username, message, room, date/time | `models/Message.js` (schema), `saveMessage()` |
| 5 | History in chronological order on join | `getHistory()` → `history` event |
| 6 | Rooms isolated | every query filters `room`; Socket.IO rooms |
| 7 | Survives refresh / restart | data lives in Atlas; session restored on refresh |
| 8 | Online users + join/leave notices | `roomUsers`, `notification` events |
| 9 | Clean UI | `public/` |

**Database schema** (`models/Message.js`): collection `messages` with fields `username` (String ≤30), `message` (String ≤500), `room` (`"Class A"` | `"Class B"`), `createdAt` (Date). Index: `{ room: 1, createdAt: -1, _id: -1 }`.

## Fixes made to the original project

- **No database existed** – messages were never saved. Added MongoDB storage and history loading.
- **Clear button was broken** – it was a submit button, the client called server-only `io.to(currentRoom)` and a missing `#chatMessages` element, and the server had no `clearChat` handler. Rebuilt end-to-end: deletes that room's documents and clears the screen for everyone in the room, behind a confirmation dialog.
- **Online users mixed both rooms** – each room now lists only its own users, with live counts for both rooms.
- **Duplicate usernames** in one room are rejected; blank names and invalid rooms show an error on the page instead of `alert()`.
- **Reconnects** re-join the room without a duplicate "joined" notice or a false "name taken" error.
- Messages render with `textContent` (no HTML injection); length limits enforced on the server.
- Added `start` script, `.env` config, readable Atlas connection errors, graceful shutdown.

## Extras

Typing indicator · "Load earlier messages" (50 at a time) · switch classes without reloading · date dividers · responsive mobile layout · page theme changes colour per class · REST API + Postman collection.

## Screenshots to take for submission

1. Two browser windows chatting in the same class (real-time).
2. Compass showing the `messages` collection documents.
3. Refresh the page (or stop and restart `npm start`) and show history still loads.
4. Class B open, showing only Class B messages.
5. Postman: `GET /api/messages?room=Class A` response, and a `POST` appearing live in the browser.
