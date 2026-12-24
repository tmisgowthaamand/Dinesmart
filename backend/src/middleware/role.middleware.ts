import { Role } from "@prisma/client";
import { ForbiddenError } from "@/utils/errors";
import { AuthenticatedUser, requireAuth } from "./auth.middleware";

export async function requireRoles(...allowedRoles: Role[]): Promise<AuthenticatedUser> {
  const user = await requireAuth();
  if (!allowedRoles.includes(user.role)) {
    throw new ForbiddenError("Insufficient permissions for this resource");
  }
  return user;
}
