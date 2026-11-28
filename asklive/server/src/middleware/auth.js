import User from "../models/User.js";
import { verifyAccessToken } from "../utils/tokens.js";

export async function requireAuth(request, response, next) {
  try {
    const authorization = request.headers.authorization;
    if (!authorization || !authorization.startsWith("Bearer ")) {
      return response.status(401).json({ error: "Authentication required" });
    }

    const payload = verifyAccessToken(authorization.slice(7));
    const user = await User.findById(payload.sub);

    if (!user) {
      return response.status(401).json({ error: "User not found" });
    }

    request.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return response.status(401).json({ error: "Invalid or expired access token" });
    }
    next(error);
  }
}

