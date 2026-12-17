import { prisma } from "@/shared/infrastructure/db/prisma";
import { requireGuest } from "@/features/auth/infrastructure/container";
import { reservationRepository } from "@/features/reservations/infrastructure/container";
import { PrismaPaymentRepository } from "./persistence/PrismaPaymentRepository";
import { MercadoPagoPaymentGateway } from "./mercadopago/MercadoPagoPaymentGateway";
import { MercadoPagoSignatureVerifier } from "./mercadopago/MercadoPagoSignatureVerifier";
import { getAccessToken, getAppUrl, getWebhookSecret } from "./config/mercadoPagoConfig";
import { StartCheckout } from "../application/use-cases/StartCheckout";
import { GetReservationPayment } from "../application/use-cases/GetReservationPayment";
import { SyncPaymentStatus } from "../application/use-cases/SyncPaymentStatus";
import { PaymentsController } from "../api/payments.controller";
import { MercadoPagoWebhookController } from "../api/mercadoPagoWebhook.controller";

// Composición: único lugar donde se eligen las implementaciones (Prisma, SDK de Mercado Pago).
const paymentRepository = new PrismaPaymentRepository(prisma);
const paymentGateway = new MercadoPagoPaymentGateway(getAccessToken);

/** Página de la intranet a la que vuelve el comprador desde Checkout Pro. */
const paymentReturnUrl = (reservationCode: string) =>
  `${getAppUrl()}/intranet/reservas/pago?${new URLSearchParams({ reserva: reservationCode })}`;

// La usan el webhook y la página de retorno: los dos aplican el estado de la order.
const syncPaymentStatus = new SyncPaymentStatus(paymentGateway, paymentRepository, reservationRepository);

export const paymentsController = new PaymentsController(
  {
    startCheckout: new StartCheckout(
      reservationRepository,
      paymentRepository,
      paymentGateway,
      paymentReturnUrl,
    ),
    getLatest: new GetReservationPayment(reservationRepository, paymentRepository, syncPaymentStatus),
  },
  requireGuest,
);

export const mercadoPagoWebhookController = new MercadoPagoWebhookController(
  new MercadoPagoSignatureVerifier(getWebhookSecret),
  syncPaymentStatus,
);
