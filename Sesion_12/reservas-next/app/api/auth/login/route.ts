import { handleRoute } from "@/shared/api/handleRoute";
import { authController } from "@/features/auth/infrastructure/container";

// POST /api/auth/login { email, password } → { accessToken, refreshToken, ... }
export const POST = handleRoute((request) => authController.login(request));
