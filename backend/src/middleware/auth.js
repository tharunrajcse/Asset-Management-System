import { verifyToken } from "../utils/auth.js";
import { User } from "../models/User.js";

export function requireAuth() {
  return async (req, res, next) => {
    try {
      const auth = req.headers.authorization || "";
      const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
      if (!token) return res.status(401).json({ message: "Missing token" });

      const decoded = verifyToken(token);
      const user = await User.findById(decoded.sub).lean();
      if (!user) return res.status(401).json({ message: "Invalid token" });

      req.user = {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
      };
      next();
    } catch (err) {
      return res.status(401).json({ message: "Invalid token" });
    }
  };
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    if (!roles.includes(req.user.role)) return res.status(403).json({ message: "Forbidden" });
    next();
  };
}

