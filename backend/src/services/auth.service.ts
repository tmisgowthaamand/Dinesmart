import { Role } from "@prisma/client";
import { userRepository } from "@/repositories/user.repository";
import { hashPassword } from "@/utils/password";
import { ConflictError } from "@/utils/errors";

export const authService = {
  async registerCustomer(input: {
    name: string;
    email: string;
    phone?: string;
    password: string;
  }) {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) {
      throw new ConflictError("An account with this email already exists");
    }

    const passwordHash = await hashPassword(input.password);
    // Public registration always creates a CUSTOMER account
    return userRepository.create({
      name: input.name,
      email: input.email,
      phone: input.phone || null,
      passwordHash,
      role: Role.CUSTOMER,
    });
  },
};
