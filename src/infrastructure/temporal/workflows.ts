import { proxyActivities } from '@temporalio/workflow';
import type * as activities from './activities';
import { ProcessCreditCardPaymentInput } from './interfaces/process-credit-card-payment-input.interface';

const {
  createPaymentInDatabase,
  createMercadoPagoPreference,
  updatePaymentStatus,
  getMercadoPagoPaymentStatus,
} = proxyActivities<typeof activities>({
  startToCloseTimeout: '5 minutes',
});

export async function processCreditCardPaymentWorkflow(
  input: ProcessCreditCardPaymentInput,
): Promise<void> {
  await createPaymentInDatabase(input);

  try {
    const preferenceId = await createMercadoPagoPreference({
      paymentId: input.paymentId,
      description: input.description,
      amount: input.amount,
      cpf: input.cpf,
    });

    await updatePaymentStatus({
      paymentId: input.paymentId,
      status: 'PENDING',
      mercadoPagoPreferenceId: preferenceId,
    });

    let attempts = 0;
    const maxAttempts = 60;

    while (attempts < maxAttempts) {
      try {
        const paymentStatus = await getMercadoPagoPaymentStatus(preferenceId);

        if (paymentStatus === 'approved') {
          await updatePaymentStatus({
            paymentId: input.paymentId,
            status: 'PAID',
          });
          return;
        } else if (
          paymentStatus === 'rejected' ||
          paymentStatus === 'cancelled'
        ) {
          await updatePaymentStatus({
            paymentId: input.paymentId,
            status: 'FAIL',
          });
          return;
        }
      } catch {}

      await new Promise((resolve) => setTimeout(resolve, 5000));
      attempts++;
    }

    await updatePaymentStatus({
      paymentId: input.paymentId,
      status: 'FAIL',
    });
  } catch (error) {
    await updatePaymentStatus({
      paymentId: input.paymentId,
      status: 'FAIL',
    });
    throw error;
  }
}
