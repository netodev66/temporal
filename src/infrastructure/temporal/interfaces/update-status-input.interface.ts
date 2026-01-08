export interface UpdateStatusInput {
  paymentId: string;
  status: string;
  mercadoPagoPreferenceId?: string;
  mercadoPagoPaymentId?: string;
}
