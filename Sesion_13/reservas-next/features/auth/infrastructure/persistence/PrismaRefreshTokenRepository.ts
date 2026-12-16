import type { PrismaClient } from "@/generated/prisma/client";
import { RefreshToken } from "../../domain/entities/RefreshToken";
import type { NewRefreshToken, RefreshTokenRepository } from "../../domain/repositories/RefreshTokenRepository";

const sessionFields = { id: true, userId: true, tokenHash: true, expiresAt: true } as const;

export class PrismaRefreshTokenRepository implements RefreshTokenRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(token: NewRefreshToken): Promise<RefreshToken> {
    const record = await this.prisma.refreshToken.create({ data: token, select: sessionFields });
    return RefreshToken.restore(record);
  }

  async findByHash(tokenHash: string): Promise<RefreshToken | null> {
    const record = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      select: sessionFields,
    });
    return record ? RefreshToken.restore(record) : null;
  }

  async rotate(current: RefreshToken, newTokenHash: string, newExpiresAt: Date): Promise<boolean> {
    // El UPDATE condicionado al hash actual es la operación atómica: con dos peticiones
    // simultáneas solo una encuentra el hash viejo (count = 1); la otra recibe count = 0.
    const { count } = await this.prisma.refreshToken.updateMany({
      where: { id: current.id, tokenHash: current.tokenHash, expiresAt: { gt: new Date() } },
      data: { tokenHash: newTokenHash, expiresAt: newExpiresAt },
    });
    return count === 1;
  }

  async isActive(sessionId: string, userId: string): Promise<boolean> {
    const session = await this.prisma.refreshToken.findFirst({
      where: { id: sessionId, userId, expiresAt: { gt: new Date() } },
      select: { id: true },
    });
    return session !== null;
  }

  async delete(tokenHash: string): Promise<void> {
    await this.prisma.refreshToken.deleteMany({ where: { tokenHash } });
  }

  async deleteExpiredByUser(userId: string, now = new Date()): Promise<void> {
    await this.prisma.refreshToken.deleteMany({ where: { userId, expiresAt: { lte: now } } });
  }
}
