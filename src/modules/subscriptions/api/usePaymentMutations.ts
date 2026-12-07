import { useMutation, useQueryClient } from '@tanstack/react-query';
import { paymentService } from '../services/paymentService';
import { planKeys } from './plan.keys';
import { transactionKeys } from './transaction.keys';
import type { ApiResponse } from '@/types/api.types';
import { useActiveOrgId } from '@/hooks/useActiveOrgId';
import type {
  CreateOrderInput,
  CreateOrderResponse,
  VerifyPaymentInput,
  VerifyPaymentResponse,
  MarkPaymentFailedInput,
  MarkPaymentFailedResponse,
} from '../types/payment.types';

export function useCreateOrder() {
 const { orgId } = useActiveOrgId();
 const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<CreateOrderResponse>,
    Error,
    CreateOrderInput
  >({
    mutationFn: (payload: CreateOrderInput) =>
      paymentService.createOrder({
        ...payload,
        orgId: payload.orgId ?? orgId ?? undefined,
      }),
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: transactionKeys.all,
        });
      },
  });
}

export function useVerifyPayment() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<VerifyPaymentResponse>,
    Error,
    VerifyPaymentInput
  >({
    mutationFn: (payload: VerifyPaymentInput) =>
      paymentService.verifyPayment(payload),
    onSuccess: () => {
      // Refresh plan & active subscription caches once payment is verified
      queryClient.invalidateQueries({
        queryKey: planKeys.all,
      });
      queryClient.invalidateQueries({
        queryKey: transactionKeys.all,
      });
    },
  });
}

export function useMarkPaymentFailed() {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<MarkPaymentFailedResponse>,
    Error,
    MarkPaymentFailedInput
  >({
    mutationFn: (payload: MarkPaymentFailedInput) =>
      paymentService.markPaymentFailed(payload),
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: transactionKeys.all,
        });
      },
  });
}