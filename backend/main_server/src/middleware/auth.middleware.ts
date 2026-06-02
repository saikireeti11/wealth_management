import jwt from "jsonwebtoken";
import AuditLog from "../models/audit.model";

const authMiddleware = async (req, res, next) => {
  try {

    /*==================== GET AUTH HEADER ====================*/

    const authHeader = req.headers.authorization;

    if (!authHeader) {

      // AUDIT LOG -> Token missing
      await AuditLog.create({
        action: "TOKEN_MISSING",
        description: "Authorization header missing",
        ip_address: req.ip,
        user_agent: req.headers["user-agent"],
      });

      return res.status(401).json({
        message: "token missing",
      });
    }

    /*==================== EXTRACT TOKEN ====================*/

    const token = authHeader.split(" ")[1];

    if (!token) {

      // AUDIT LOG -> Invalid token format
      await AuditLog.create({
        action: "INVALID_TOKEN_FORMAT",
        description: "Bearer token format invalid",
        ip_address: req.ip,
        user_agent: req.headers["user-agent"],
      });

      return res.status(401).json({
        message: "invalid token format",
      });
    }

    /*==================== VERIFY TOKEN ====================*/

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    ) as jwt.JwtPayload;

    /*==================== SUCCESS AUDIT ====================*/

    await AuditLog.create({
      user_id: decoded.id,
      action: "TOKEN_VERIFIED",
      description: "JWT token verified successfully",
      ip_address: req.ip,
      user_agent: req.headers["user-agent"],
    });

    /*==================== STORE USER DATA ====================*/

    req.user = decoded;

    next();

  } catch (error) {

    // AUDIT LOG -> Unauthorized access
    await AuditLog.create({
      action: "UNAUTHORIZED_ACCESS",
      description: error.message,
      ip_address: req.ip,
      user_agent: req.headers["user-agent"],
    });

    return res.status(401).json({
      message: "unauthorized access",
    });
  }
};

export default authMiddleware;