// const bcrypt = require("bcrypt"); 
// // bcrypt library import ki.

// async function createPasswordHash(password) {
//   // Password ko hash karne ke liye function.

//   const saltRounds = 12;
//   // Hashing ki security strength set ki.

//   const passwordHash = await bcrypt.hash(password, saltRounds);
//   // Password ka secure hash generate kiya.

//   return passwordHash;
//   // Generated hash return kiya.
// }

// createPasswordHash("MyStrongPassword123!")
//   .then(hash => console.log(hash));
const express = require("express");

const app = express();

app.use(express.json());

// Dummy users
const users = [
    { id: 1, name: "Ali", role: "user" },
    { id: 2, name: "Ahmed", role: "admin" }
];

// Simple authentication middleware
function authenticate(req, res, next) {

    const userId = Number(req.headers.userid);

    const user = users.find(u => u.id === userId);

    if (!user) {
        return res.status(401).json({
            message: "Please login first"
        });
    }

    req.user = user;

    next();
}

// Role-based authorization middleware
function allowAdmin(req, res, next) {

    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Only admin can access this route"
        });
    }

    next();
}

// Public route
app.get("/", (req, res) => {
    res.send("Welcome to RBAC Practice API");
});

// User profile route
app.get("/profile", authenticate, (req, res) => {

    res.json({
        message: "Your Profile",
        user: req.user
    });

});

// Admin-only route
app.get("/admin", authenticate, allowAdmin, (req, res) => {

    res.json({
        message: "Welcome Admin! You have full access."
    });

});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});
