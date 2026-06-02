import AuditLog from "../models/audit.model";

const roleMiddleware = (...roles) => {

  return async (req, res, next) => {

    try {

      if (!req.user) {

        await AuditLog.create({
          action: "ROLE_UNAUTHORIZED",
          description: "Unauthorized role access attempt",
          ip_address: req.ip,
          user_agent: req.headers["user-agent"],
        });

        return res.status(401).json({
          message: "unauthorized access",
        });
      }

      if (!roles.includes(req.user.role)) {

        await AuditLog.create({
          user_id: req.user.id,
          action: "ROLE_ACCESS_DENIED",
          description: `User role ${req.user.role} denied access`,
          ip_address: req.ip,
          user_agent: req.headers["user-agent"],
        });

        return res.status(403).json({
          message: "access denied",
        });
      }

      // successful role verification
      await AuditLog.create({
        user_id: req.user.id,
        action: "ROLE_VERIFIED",
        description: `Role ${req.user.role} verified successfully`,
        ip_address: req.ip,
        user_agent: req.headers["user-agent"],
      });

      next();

    } catch (error) {

      await AuditLog.create({
        action: "ROLE_MIDDLEWARE_ERROR",
        description: error.message,
        ip_address: req.ip,
        user_agent: req.headers["user-agent"],
      });

      return res.status(500).json({
        message: "internal server error",
      });
    }
  };
};

export default roleMiddleware;