// Allow only the listed roles, e.g. authorize("admin")
const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ message: "Forbidden. You do not have permission to access this route" });
    }
    next();
  };

module.exports = { authorize };
