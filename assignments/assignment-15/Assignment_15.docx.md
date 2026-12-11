**ASSIGNMENT 15**

# Student Profile & Secure Account Management System

Individual project  \|  Total marks: 100  \|  Suggested duration: 7 days

# **1\. Project scenario**

An educational institute requires a secure backend application where students can register, log in, upload profile pictures, receive emails and access their personal profiles. Administrators can view all registered students. Develop a REST API using Node.js, Express.js and MongoDB Atlas. Frontend development is not required.

# **2\. Required technologies**

Node.js, Express.js, MongoDB Atlas, Mongoose, bcrypt, JSON Web Token (JWT), Multer, Cloudinary, Nodemailer, Helmet, CORS, Express Rate Limit, Express Validator and Postman.

# **3\. Application workflow**

Student registration → Input validation and password hashing → Profile picture upload to Cloudinary → Save student in MongoDB Atlas → Send welcome email → Login and generate JWT → Student views own profile / Admin views all students.

# **4\. Practical tasks**

## **Task 1 — Student registration (15 marks)**

* Create a Mongoose Student schema with name (minimum 2 characters), unique valid email, password (minimum 8 characters), required course, profile image (JPG, JPEG or PNG) and role (default: student).  
* Connect MongoDB Atlas, hash passwords using bcrypt, prevent duplicate emails and validate inputs. Never return passwords or password hashes.

## **Task 2 — Login and JWT authentication (15 marks)**

* Verify email and password using bcrypt.compare(). Generate a JWT access token with a 15-minute expiry.  
* Create authentication middleware, reject missing or invalid tokens, and store JWT secrets in environment variables.

## **Task 3 — Profile picture upload (15 marks)**

* Use multipart/form-data and Multer memory storage. Allow JPG, JPEG and PNG only, with a maximum size of 2 MB.  
* Upload to Cloudinary, save the image URL in MongoDB, and allow authenticated users to update their own picture.

## **Task 4 — Email integration (10 marks)**

* Create a reusable Nodemailer function to send a welcome email automatically after registration.  
* Keep email credentials in .env. Use a test email account or instructor-approved test mail service.

Expected email: Subject: Welcome to Student Portal. Include the student name, course, account creation confirmation and a closing from the Student Portal Team.

## **Task 5 — Role-based access control (15 marks)**

* Implement student and admin roles with authorization middleware. New registrations must always receive the student role; create admin separately using an instructor-approved seed script.  
* Return 403 when a student accesses an admin-only route.

| Permission | Student | Admin |
| :---- | :---- | :---- |
| **Login** | Yes | Yes |
| **View own profile** | Yes | Yes |
| **Update own picture** | Yes | Yes |
| **View all students** | No | Yes |
| **Delete student** | No | Yes |

## **Task 6 — API security (15 marks)**

* Enable Helmet security headers and configure CORS for http\://localhost:3000.  
* Limit login requests to 5 per 15 minutes. Validate registration fields, protect credentials with environment variables and handle errors appropriately.

## **Task 7 — Postman testing (10 marks)**

* Test all APIs using Postman. Capture screenshots of successful and unsuccessful requests.

## **Task 8 — Code structure and documentation (5 marks)**

* Use MVC structure, meaningful comments, reusable functions and a README with setup instructions.

## **Expected Postman test results**

| Test case | HTTP status |
| :---- | :---- |
| **Successful registration** | 201 |
| **Successful login** | 200 |
| **Invalid email format** | 400 |
| **Incorrect password** | 401 |
| **Missing JWT token** | 401 |
| **Student accessing admin route** | 403 |
| **Duplicate registration** | 409 |
| **Image larger than 2 MB** | 413 |
| **Unsupported file type** | 400 |
| **Sixth login request within 15 minutes** | 429 |

# **5\. Required API endpoints**

| Method | Endpoint | Access |
| :---- | :---- | :---- |
| **POST** | /api/auth/register | Public |
| **POST** | /api/auth/login | Public |
| **GET** | /api/student/profile | Authenticated |
| **PATCH** | /api/student/profile-image | Authenticated |
| **GET** | /api/admin/students | Admin |
| **DELETE** | /api/admin/students/:id | Admin |

# **6\. Suggested folder structure**

student-management-api/  
  config/       db.js, cloudinary.js, mailer.js  
  controllers/  authController.js, studentController.js, adminController.js  
  models/       Student.js  
  middleware/   authMiddleware.js, roleMiddleware.js,  
                uploadMiddleware.js, validationMiddleware.js  
  routes/       authRoutes.js, studentRoutes.js, adminRoutes.js  
  .env.example  \|  .gitignore  \|  package.json  
  server.js     \|  README.md