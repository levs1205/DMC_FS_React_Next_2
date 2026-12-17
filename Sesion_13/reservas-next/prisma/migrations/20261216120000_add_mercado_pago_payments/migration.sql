-- AlterEnum
ALTER TYPE "PaymentMethod" ADD VALUE 'MERCADO_PAGO';

-- AlterTable
ALTER TABLE "payments" ADD COLUMN     "checkout_url" TEXT,
ADD COLUMN     "status_detail" TEXT;
