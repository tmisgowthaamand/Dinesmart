import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { UnauthorizedError } from "@/utils/errors";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export async function requireAuth(): Promise<AuthenticatedUser> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new UnauthorizedError("Please sign in to continue");
  }
  return session.user;
}

export async function getOptionalAuth(): Promise<AuthenticatedUser | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  return session.user;
}
