const { body, validationResult } = require("express-validator");
 
const registerValidation = [
  body("name").trim().isLength({ min: 2, max: 60 }),
  body("email").trim().isEmail(),
  body("password").isLength({ min: 8, max: 72 })
];
 
const loginValidation = [
  body("email").trim().isEmail(),
  body("password").isLength({ min: 1, max: 72 })
];
 
function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array()
    });
  }
  next();
}
 
module.exports = {
  registerValidation,
  loginValidation,
  handleValidation
};
