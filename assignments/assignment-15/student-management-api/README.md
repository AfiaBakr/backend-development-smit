# Student Profile & Secure Account Management System (Assignment 15)

REST API built with **Node.js, Express, MongoDB Atlas, Mongoose, bcrypt, JWT, Multer, Cloudinary, Nodemailer, Helmet, CORS, Express Rate Limit, Express Validator**.

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and fill in your own values:
   - `MONGO_URI` (MongoDB Atlas), `JWT_SECRET`
   - `CLOUDINARY_*` (Cloudinary dashboard)
   - `EMAIL_USER` / `EMAIL_PASS` (Gmail App Password: Google Account -> Security -> 2-Step Verification -> App Passwords)
3. Create the admin (instructor-approved seed script): `npm run seed:admin`
4. Start: `npm run dev` (or `npm start`) -> http://localhost:5000

## Folder structure (MVC)
```
config/       db.js, cloudinary.js, mailer.js
controllers/  authController.js, studentController.js, adminController.js
models/       Student.js
middleware/   authMiddleware.js, roleMiddleware.js, uploadMiddleware.js,
              validationMiddleware.js, errorMiddleware.js
routes/       authRoutes.js, studentRoutes.js, adminRoutes.js
scripts/      seedAdmin.js
postman/      Student_Portal.postman_collection.json
app.js  server.js  .env.example  .gitignore
```

## Endpoints
| Method | Endpoint | Access | Notes |
|---|---|---|---|
| POST | /api/auth/register | Public | form-data: name, email, password, course, profileImage (optional) |
| POST | /api/auth/login | Public | JSON: email, password. 5 requests / 15 min |
| GET | /api/student/profile | Authenticated | `Authorization: Bearer <token>` |
| PATCH | /api/student/profile-image | Authenticated | form-data: profileImage |
| GET | /api/admin/students | Admin | |
| DELETE | /api/admin/students/:id | Admin | |

## Expected status codes
| Test case | Status |
|---|---|
| Successful registration | 201 |
| Successful login | 200 |
| Invalid email format | 400 |
| Incorrect password | 401 |
| Missing JWT token | 401 |
| Student accessing admin route | 403 |
| Duplicate registration | 409 |
| Image larger than 2 MB | 413 |
| Unsupported file type | 400 |
| Sixth login within 15 minutes | 429 |

## Security features
- Passwords hashed with bcrypt; password/hash never returned (`select: false` + `toJSON` transform)
- JWT access token, 15-minute expiry, secret in `.env`
- New registrations always get role `student`; admin only via seed script
- Helmet headers, CORS limited to `http://localhost:3000`, login rate limiting
- Multer memory storage, JPG/JPEG/PNG only, max 2 MB, then Cloudinary
- Welcome email ("Welcome to Student Portal") sent after registration; mail failure does not block registration

## Postman testing
Import `postman/Student_Portal.postman_collection.json`. Run Login first (token is saved automatically), then take screenshots of each success and failure case.
