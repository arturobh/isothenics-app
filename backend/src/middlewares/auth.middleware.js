const env = require("../config/env");
const jwt = require("jsonwebtoken");
const AppError = require("../errors/AppError");

const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split("Bearer ")[1];
  if (!token) return next(new AppError(401, "No hay token"));

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    req.user = decoded; // ← acá queda disponible para el controller
    next();
  } catch (err) {
    res.status(401).json({ message: "Token inválido" });
  }
};

module.exports = { authenticate };
