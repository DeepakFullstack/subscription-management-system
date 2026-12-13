import api from "./api";

export const getPlans = async () => {
  const response = await api.get("/plans");
  return response.data.data.plans;
};
