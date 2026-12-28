# Assignment 16

# **Secure User Account & Password Recovery System**

Practical mini project  \|  Individual assignment  \|  Total marks: 100

# **1\. Project scenario**

An educational portal requires users to register with a profile picture, verify their email address and securely recover their account if they forget their password. Extend your Assignment 15 backend or build an equivalent REST API. No frontend is required.

# **2\. Required technologies**

Node.js, Express.js, MongoDB Atlas, Mongoose, Multer, Cloudinary, Nodemailer, dotenv, Node.js crypto, bcryptjs (or bcrypt), and Postman.

# **3\. Application workflow**

Register → Upload profile picture → Save unverified user → Send verification email → Verify account → Login. If the password is forgotten: request reset → receive token by email → submit new password → update password.

# **4\. Practical tasks**

## **Task 1 — Registration and image storage (20 marks)**

* Accept name, email, password and profile image using multipart/form-data. Validate required fields, unique email and minimum 8-character password. Hash the password before saving.  
* Use Multer memory storage. Accept JPG, JPEG and PNG only, with a maximum size of 2 MB. Upload to Cloudinary and save the secure image URL in MongoDB.  
* Set isVerified to false initially. Keep configuration and credentials in environment variables.

## **Task 2 — Email verification (25 marks)**

* Generate a random verification token using Node.js crypto. Store its SHA-256 hash and a 15-minute expiry in MongoDB.  
* Send an HTML verification email using Nodemailer with a clickable link.  
* On verification, validate the token and expiry, set isVerified to true and clear the token fields. Reject invalid, expired or already-used tokens.

# **Practical tasks (continued)**

## **Task 3 — Login and forgot password (20 marks)**

* Reuse the login API from Assignment 15\. Reject login until the email is verified.  
* Create a forgot-password API that accepts the registered email. Generate a random reset token and store its SHA-256 hash with a 15-minute expiry.  
* Send the reset token through Nodemailer to the registered address. Return the same generic response for registered and unregistered email addresses.

## **Task 4 — Reset password (20 marks)**

* Accept the reset token and newPassword. Validate the token, expiry and minimum password length of 8 characters.  
* Hash the new password using bcrypt or bcryptjs, update MongoDB and clear the reset token and expiry fields.  
* Demonstrate that the old password no longer works and the new password works. Reject reuse of the reset token.

## **Task 5 — Postman testing and submission (15 marks)**

* Test every endpoint, including successful and unsuccessful requests. Show MongoDB records before and after email verification, and confirm that the password is stored as a hash.  
* Submit the source code as a ZIP or GitHub repository, a Postman collection, screenshots of API results, Cloudinary upload and test emails, and a short README with setup instructions.  
* Use dummy data and instructor-approved test email accounts. Do not submit node\_modules, actual .env files, passwords, API secrets or visible tokens. Include .env.example with placeholders only.

# **5\. Required API endpoints**

| Method | Endpoint | Purpose |
| :---- | :---- | :---- |
| POST | /api/auth/register | Register and upload image |
| GET | /api/auth/verify/:token | Verify email |
| POST | /api/auth/login | Login after verification |
| POST | /api/auth/forgot-password | Request reset token |
| POST | /api/auth/reset-password/:token | Set new password |

# **6\. Suggested folder structure and testing**

Organize the backend using the same MVC approach as the lecture.

account-recovery-api/

    config/ — db.js, cloudinary.js, mailer.js

    models/ — User.js

    controllers/ — authController.js

    middleware/ — uploadMiddleware.js

    routes/ — authRoutes.js

    server.js, package.json, .gitignore

    .env.example, README.md

## **Expected Postman results**

| Test case | Expected result |
| :---- | :---- |
| Valid registration with image | 201 — Registration successful |
| Duplicate email | 409 — Email already registered |
| Unsupported image / oversized image | 400 / 413 — Upload rejected |
| Login before verification | 403 — Email not verified |
| Valid email verification | 200 — Email verified successfully |
| Expired or reused verification token | 400 — Invalid or expired token |
| Forgot password (existing or unknown email) | 200 — Generic confirmation |
| Valid password reset | 200 — Password reset successfully |
| Short new password / invalid reset token | 400 — Request rejected |
| Reuse reset token | 400 — Invalid or expired token |
| Login with old / new password | 401 / 200 after successful reset |

## **Important instructions**

Write your own implementation. Complete all required tasks and be prepared to demonstrate the full workflow during the viva. Keep the server local for testing; do not expose test email or account recovery endpoints publicly.