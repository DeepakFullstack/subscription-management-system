import api from "./api";

export const getMySubscriptions = async () => {
  const response = await api.get("/subscriptions/my");

  return response.data.data.subscriptions;
};
