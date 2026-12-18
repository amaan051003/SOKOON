import api from "./api";

export const getPublicMusic = async (params = {}) => {
  try {
    const response = await api.get("/music/public", {
      params: {
        page: params.page || 1,
        limit: params.limit || 20,
      },
    });

    return response.data;
  } catch (error) {
    console.error(
      "[Music Service] Failed to fetch music:",
      error.response?.data || error.message,
    );

    throw error;
  }
};
