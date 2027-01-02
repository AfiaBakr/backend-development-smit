const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("Hello from our Dockerized Node.js app!");
});

app.get("/students", (req, res) => {
  res.json([
    { id: 1, name: "Ali" },
    { id: 2, name: "Sara" }
  ]);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
