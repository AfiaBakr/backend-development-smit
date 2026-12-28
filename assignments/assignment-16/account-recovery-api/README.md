# Assignment 16: Secure User Account and Password Recovery

Node.js, Express, MongoDB Atlas, Multer, Cloudinary and Nodemailer.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and fill in your own values.
   - `MONGO_URI`: from MongoDB Atlas (allow your IP under Network Access).
   - `EMAIL_PASS`: a Gmail App Password, not your normal password.
   - Cloudinary values: from the Cloudinary dashboard.
3. `npm run dev`
4. Look for `MongoDB Connected Successfully` and `Email Server Ready`.

## Endpoints

| Method | Endpoint | Body |
|---|---|---|
| POST | /api/auth/register | form-data: name, email, password, profileImage (file) |
| GET | /api/auth/verify/:token | none |
| POST | /api/auth/login | JSON: email, password |
| POST | /api/auth/forgot-password | JSON: email |
| POST | /api/auth/reset-password/:token | JSON: newPassword |

## Testing in Postman

1. Import `postman/Assignment16.postman_collection.json`.
2. In the collection's Variables, set `email` to your approved test inbox.
3. Choose files for the `profileImage` fields where the request name asks.
4. Run the requests one by one, from top to bottom.
5. After registering, copy the token from the end of the verification link into `verifyToken`. Do not click the link first, or the "Valid verification" request will return 400.
6. After "Forgot password - registered email", copy the emailed token into `resetToken`.

**Expired token test:** register a second user, set `verificationTokenExpiry` to a past date in Atlas, then open that user's link. It should return 400.

If a verification link expires before use, delete that user in Atlas and register again.

## Screenshot checklist

- [ ] Each Postman request with its status and response
- [ ] MongoDB record before verification (`isVerified: false`, hashed password and token)
- [ ] MongoDB record after verification (`isVerified: true`, token fields gone)
- [ ] MongoDB record before and after the password reset (the hash changes)
- [ ] Uploaded image in the Cloudinary media library
- [ ] Verification email and reset email

Hide tokens, passwords and secrets in all screenshots, including the `accessToken` in login responses. Never submit `.env` or `node_modules`.

## Security points (useful for the viva)

- Passwords are hashed with bcrypt, which is deliberately slow.
- Email tokens are long random values, so a fast SHA-256 hash is enough. Only the hash is stored.
- Tokens expire after 15 minutes and are cleared after one use.
- Forgot password gives the same reply for known and unknown emails.
- Uploads are limited to 2 MB, and the file's first bytes are checked.
- Auth routes are rate limited and the server listens only on localhost.
