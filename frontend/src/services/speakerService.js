import api from "./api";

/**
 * Get all speakers
 * GET /api/speakers/
 */
export const getSpeakers = async () => {
  const response = await api.get("/speakers/");
  return response.data;
};

/**
 * Get single speaker by ID
 * GET /api/speakers/:id/
 */
export const getSpeakerById = async (id) => {
  const response = await api.get(`/speakers/${id}/`);
  return response.data;
};

/**
 * Create speaker profile
 * POST /api/speakers/create/
 */
export const createSpeaker = async (data) => {
  const response = await api.post("/speakers/create/", data);
  return response.data;
};

/**
 * Update speaker profile
 * PUT /api/speakers/:id/
 */
export const updateSpeaker = async (id, data) => {
  const response = await api.put(`/speakers/${id}/`, data);
  return response.data;
};

/**
 * Delete speaker profile
 * DELETE /api/speakers/:id/
 */
export const deleteSpeaker = async (id) => {
  const response = await api.delete(`/speakers/${id}/`);
  return response.data;
};
