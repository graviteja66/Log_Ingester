import { env } from "../config/env.js";
import { ApiError } from "../utils/apiError.js";

const rolePermissions = {
  admin: ["ingest", "query"],
  ingestor: ["ingest"],
  viewer: ["query"]
};

export function requirePermission(permission) {
  return (req, res, next) => {
    if (!env.enableRbac) {
      next();
      return;
    }

    const role = req.header("x-role");
    const permissions = rolePermissions[role] || [];

    if (!permissions.includes(permission)) {
      throw new ApiError(403, "Forbidden: insufficient role permissions", {
        requiredPermission: permission,
        allowedRoles: Object.entries(rolePermissions)
          .filter(([, values]) => values.includes(permission))
          .map(([key]) => key)
      });
    }

    next();
  };
}
