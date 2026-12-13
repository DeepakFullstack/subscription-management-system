import api from "./api";

export const createCheckout = async (planId) => {
  const response = await api.post("/subscriptions/checkout", {
    planId: Number(planId),
  });

  return response.data;
};
