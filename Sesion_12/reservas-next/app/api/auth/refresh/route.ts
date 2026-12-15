import { handleRoute } from "@/shared/api/handleRoute";
import { authController } from "@/features/auth/infrastructure/container";

// POST /api/auth/refresh { refreshToken } → nuevo par de tokens (el refresh token usado se elimina)
export const POST = handleRoute((request) => authController.refresh(request));
