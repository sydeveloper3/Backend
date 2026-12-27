const jwt = require("jsonwebtoken");

// Called after a successful login or register.
const createToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

// Throws if the token is missing, changed or expired.
const getUserIdFromToken = (token) =>
  jwt.verify(token, process.env.JWT_SECRET).id;

// Protects REST routes. Expects the header "Authorization: Bearer <token>".
const requireAuth = (req, res, next) => {
  const [type, token] = (req.headers.authorization || "").split(" ");
  if (type !== "Bearer" || !token) {
    return res.status(401).json({ msg: "Please login first", status: false });
  }
  try {
    req.userId = getUserIdFromToken(token);
  } catch (err) {
    return res
      .status(401)
      .json({ msg: "Invalid or expired token", status: false });
  }
  next();
};

// Protects socket connections. The client sends the token in the handshake.
const requireSocketAuth = (socket, next) => {
  try {
    socket.userId = getUserIdFromToken(socket.handshake.auth.token);
  } catch (err) {
    return next(new Error("Unauthorized"));
  }
  next();
};

module.exports = { createToken, requireAuth, requireSocketAuth };
