import { prisma } from "@/shared/infrastructure/db/prisma";
import { PrismaUserRepository } from "./persistence/PrismaUserRepository";
import { PrismaRefreshTokenRepository } from "./persistence/PrismaRefreshTokenRepository";
import { ScryptPasswordHasher } from "./security/ScryptPasswordHasher";
import { JoseAccessTokenService } from "./security/JoseAccessTokenService";
import { CryptoRefreshTokenGenerator } from "./security/CryptoRefreshTokenGenerator";
import {
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_TOKEN_TTL_SECONDS,
  TOKEN_AUDIENCE,
  TOKEN_ISSUER,
  getAccessTokenSecret,
} from "./config/authConfig";
import { rolesOf } from "../domain/value-objects/Portal";
import { SessionIssuer } from "../application/services/SessionIssuer";
import { Login } from "../application/use-cases/Login";
import { RefreshSession } from "../application/use-cases/RefreshSession";
import { Logout } from "../application/use-cases/Logout";
import { AuthenticateUser } from "../application/use-cases/AuthenticateUser";
import { GetUserProfile } from "../application/use-cases/GetUserProfile";
import { AuthController } from "../api/auth.controller";
import { createRequireUser, type RequireUser } from "../api/requireUser";
import { createRequireRole } from "../api/requireRole";
import { createSessionRenewal } from "../api/sessionRenewal";

// Composición: único lugar donde se eligen las implementaciones (Prisma, jose, scrypt).
const userRepository = new PrismaUserRepository(prisma);
const refreshTokenRepository = new PrismaRefreshTokenRepository(prisma);
const passwordHasher = new ScryptPasswordHasher();
const refreshTokenGenerator = new CryptoRefreshTokenGenerator();
const accessTokenService = new JoseAccessTokenService({
  secret: getAccessTokenSecret,
  ttlSeconds: ACCESS_TOKEN_TTL_SECONDS,
  issuer: TOKEN_ISSUER,
  audience: TOKEN_AUDIENCE,
});

const sessionIssuer = new SessionIssuer(
  accessTokenService,
  refreshTokenGenerator,
  refreshTokenRepository,
  REFRESH_TOKEN_TTL_SECONDS,
);

const refreshSession = new RefreshSession(
  userRepository,
  refreshTokenRepository,
  refreshTokenGenerator,
  sessionIssuer,
);

export const requireUser = createRequireUser(
  new AuthenticateUser(accessTokenService, refreshTokenRepository),
);

export const requireRole = createRequireRole(requireUser);

/** Atajos por portal: los controllers reciben un RequireUser y no saben de roles. */
export const requireGuest: RequireUser = () => requireRole(...rolesOf("intranet"));
export const requireStaff: RequireUser = () => requireRole(...rolesOf("backoffice"));

export const getUserProfile = new GetUserProfile(userRepository);

/** Lo usa proxy.ts para renovar el access token vencido. */
export const renewSession = createSessionRenewal(refreshSession);

export const authController = new AuthController({
  login: new Login(userRepository, refreshTokenRepository, passwordHasher, sessionIssuer),
  refresh: refreshSession,
  logout: new Logout(refreshTokenRepository, refreshTokenGenerator),
});
