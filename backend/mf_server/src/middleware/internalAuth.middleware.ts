import dotenv from "dotenv";
 
dotenv.config();

const internalAuthMiddleware = (req, res, next) => {

  try {

    const apiKey = req.headers["x-internal-api-key"];

    if (!apiKey) {

      return res.status(401).json({
        message: "internal api key missing",
      });
    }

    if (apiKey !== process.env.INTERNAL_API_KEY) {

      return res.status(403).json({
        message: "invalid internal api key",
      });
    }

    next();

  } catch (error) {

    return res.status(500).json({
      message: "internal server error",
    });
  }
};

export default internalAuthMiddleware;