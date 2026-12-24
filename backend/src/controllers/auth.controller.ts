import { NextRequest } from "next/server";
import { Role } from "@prisma/client";
import { authService } from "@/services/auth.service";
import { userRepository } from "@/repositories/user.repository";
import { registerSchema } from "@/validations/auth.schema";
import { requireRoles } from "@/middleware/role.middleware";
import { created, handleApiError, ok } from "@/utils/response";

export const authController = {
  async register(req: NextRequest) {
    try {
      const body = await req.json();
      const parsed = registerSchema.parse(body);
      const user = await authService.registerCustomer(parsed);
      return created(user, "Account registered successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async listUsers(req: NextRequest) {
    try {
      await requireRoles(Role.ADMIN);
      const roleParam = req.nextUrl.searchParams.get("role") as Role | null;
      const users = await userRepository.findAll(roleParam || undefined);
      return ok(users, "Users retrieved successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },
};
