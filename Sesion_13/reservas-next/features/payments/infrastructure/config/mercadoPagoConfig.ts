/**
 * Configuración de Mercado Pago. Las variables se leen al primer uso y no al importar,
 * así `next build` no las exige. Si faltan, falla en vez de llamar a la API sin credenciales.
 */
function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} no está definida`);
  }
  return value;
}

/** Access token de la aplicación (APP_USR-...): el de "Prueba" o el de "Producción" del panel. */
export const getAccessToken = () => requiredEnv("MERCADOPAGO_ACCESS_TOKEN");

/** Clave secreta del webhook (Tus integraciones → Webhooks). Firma cada notificación. */
export const getWebhookSecret = () => requiredEnv("MERCADOPAGO_WEBHOOK_SECRET");

/** URL pública de la app: a ella vuelve el comprador al terminar el checkout. */
export const getAppUrl = () => requiredEnv("APP_URL").replace(/\/+$/, "");
