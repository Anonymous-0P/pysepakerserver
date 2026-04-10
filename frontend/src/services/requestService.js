import api from "./api";

/**
 * Create speaker booking request
 * POST /api/requests/create/
 */
export const createSpeakerRequest = async (data) => {
  try {
    const response = await api.post("/requests/create/", data);
    return response.data;
  } catch (error) {
    console.error(
      "Error creating speaker request:",
      error.response?.data || error
    );
    throw error;
  }
};
