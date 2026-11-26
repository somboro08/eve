-- CreateTable
CREATE TABLE "PaymentBeneficiary" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phoneNumber" TEXT,
    "paymentMethod" TEXT NOT NULL DEFAULT 'mobile_money',
    "operator" TEXT,
    "accountNumber" TEXT,
    "bankName" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "relationship" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaymentBeneficiary_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PaymentBeneficiary_userId_idx" ON "PaymentBeneficiary"("userId");

-- AddForeignKey
ALTER TABLE "PaymentBeneficiary" ADD CONSTRAINT "PaymentBeneficiary_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
