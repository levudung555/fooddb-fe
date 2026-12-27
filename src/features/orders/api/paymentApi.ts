import axiosClient from "@/services/axiosClient";
import type { ApiResponse } from "@/types/api.types";
import type { MockPaymentRequest, PaymentResult } from "../types/order.types";

export const paymentApi = {
  async simulate(payload: MockPaymentRequest) {
    const response = await axiosClient.post<ApiResponse<PaymentResult>>(
      "/payment/mock",
      payload,
    );
    return response.data;
  },
};
