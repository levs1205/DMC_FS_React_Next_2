import { handleRoute } from "@/shared/api/handleRoute";
import { authController } from "@/features/auth/infrastructure/container";

// POST /api/auth/logout { refreshToken } → 204 (elimina la sesión)
export const POST = handleRoute((request) => authController.logout(request));
