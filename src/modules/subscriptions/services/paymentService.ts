import { apiClient } from '@/lib/apiClient';
import { PAYMENT_ENDPOINTS } from '../constants/endpoints';
import type { ApiResponse } from '@/types/api.types';
import type {
  CreateOrderInput,
  CreateOrderResponse,
  VerifyPaymentInput,
  VerifyPaymentResponse,
  MarkPaymentFailedInput,
  MarkPaymentFailedResponse,
} from '../types/payment.types';

export const paymentService = {
  // --- Payment & Order Execution ---
  createOrder: async (
    input: CreateOrderInput,
  ): Promise<ApiResponse<CreateOrderResponse>> => {
    const res = await apiClient.post<ApiResponse<CreateOrderResponse>>(
      PAYMENT_ENDPOINTS.CREATE_ORDER,
      input,
    );
    return res.data;
  },

  verifyPayment: async (
    input: VerifyPaymentInput,
  ): Promise<ApiResponse<VerifyPaymentResponse>> => {
    const res = await apiClient.post<ApiResponse<VerifyPaymentResponse>>(
      PAYMENT_ENDPOINTS.VERIFY_PAYMENT,
      input,
    );
    return res.data;
  },

  markPaymentFailed: async (
    input: MarkPaymentFailedInput,
  ): Promise<ApiResponse<MarkPaymentFailedResponse>> => {
    const res = await apiClient.post<ApiResponse<MarkPaymentFailedResponse>>(
      PAYMENT_ENDPOINTS.MARK_PAYMENT_FAILED,
      input,
    );
    return res.data;
  },
};