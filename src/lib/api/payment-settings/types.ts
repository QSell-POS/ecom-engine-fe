export type PaymentGateway = "esewa" | "khalti";
export type GatewayEnvironment = "sandbox" | "production";

export type StorePaymentConfigView = {
  id: string;
  gateway: PaymentGateway;
  isActive: boolean;
  secretKeyHint: string;
  merchantCode: string | null;
  environment: GatewayEnvironment;
  lastVerifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreatePaymentConfigPayload = {
  gateway: PaymentGateway;
  secretKey: string;
  merchantCode?: string;
  environment?: GatewayEnvironment;
};

export type UpdatePaymentConfigPayload = {
  secretKey?: string;
  merchantCode?: string;
  environment?: GatewayEnvironment;
  isActive?: boolean;
};
