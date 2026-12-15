import type { PrismaClient } from "@/generated/prisma/client";
import type { AuthUser } from "../../domain/entities/AuthUser";
import type { UserRepository } from "../../domain/repositories/UserRepository";

const authUserFields = {
  id: true,
  email: true,
  fullName: true,
  role: true,
  passwordHash: true,
} as const;

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findByEmail(email: string): Promise<AuthUser | null> {
    return this.prisma.user.findUnique({ where: { email }, select: authUserFields });
  }

  findById(id: string): Promise<AuthUser | null> {
    return this.prisma.user.findUnique({ where: { id }, select: authUserFields });
  }
}
