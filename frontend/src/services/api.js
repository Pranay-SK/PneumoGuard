import axios from "axios";

let requestCount = 0;

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api/",
  headers: {
    Accept: "application/json",
  },
});

let getClerkToken = null;

export const setClerkTokenGetter = (getter) => {
  getClerkToken = getter;
};

api.interceptors.request.use(async (config) => {
  console.log("API REQUEST:", config.url);
  console.log("TOKEN GETTER:", typeof getClerkToken);

requestCount += 1;

console.log(
  `API REQUEST #${requestCount}:`,
  config.url,
  new Date().toLocaleTimeString()
);

  if (typeof getClerkToken !== "function") {
    console.error("ERROR: Clerk token getter is missing.");
    throw new Error("Clerk token getter is not initialized.");
  }

  const token = await getClerkToken();

  console.log("TOKEN RECEIVED:", Boolean(token));

  if (!token) {
    throw new Error("Clerk returned an empty token.");
  }

  config.headers = config.headers || {};
  config.headers.Authorization = `Bearer ${token}`;

  console.log("AUTHORIZATION ATTACHED:", true);

  return config;
});

// Doctor APIs
export const doctorAPI = {
  register: (data) => api.post("doctors/register/", data),
  linkClerk: () => api.post("doctors/link-clerk/", {}),
};

// Patient APIs
export const patientAPI = {
  getAll: () => api.get("patients/"),
  getById: (id) => api.get(`patients/${id}/`),
  create: (data) => api.post("patients/", data),
  update: (id, data) => api.put(`patients/${id}/`, data),
  delete: (id) => api.delete(`patients/${id}/`),

  // Get all X-rays and predictions for a patient
  getXRayHistory: (patientId) =>
    api.get(`patients/${patientId}/xray-history/`),
};
// Clinical assessment APIs
export const assessmentAPI = {
  getAll: () => api.get("assessments/"),
  getById: (id) => api.get(`assessments/${id}/`),
  create: (data) => api.post("assessments/", data),
  update: (id, data) => api.put(`assessments/${id}/`, data),
  delete: (id) => api.delete(`assessments/${id}/`),

  confirmDiagnosis: (id, data) =>
    api.post(`assessments/${id}/confirm-diagnosis/`, data),
};

// Prediction APIs
export const predictionAPI = {
  clinical: (assessmentId) =>
    api.post("predict/clinical/", {
      assessment_id: assessmentId,
    }),

  getClinicalPredictions: () =>
    api.get("clinical-predictions/"),
};


// X-ray APIs
export const xrayAPI = {
  upload: (formData) =>
    api.post("xray-images/", formData),

  predict: (xrayImageId) =>
    api.post("predict/xray/", {
      xray_image_id: xrayImageId,
    }),

  getAll: () => api.get("xray-images/"),

  // Retrieve original X-ray image bytes from MySQL
  getOriginalImage: (xrayImageId) =>
    api.get(`xray-images/${xrayImageId}/image/`, {
      responseType: "blob",
    }),

  // Retrieve Grad-CAM overlay bytes from MySQL
  getGradCAM: (predictionId) =>
    api.get(`predictions/${predictionId}/gradcam/`, {
      responseType: "blob",
    }),
    // Retrieve dotted activation-region localization image from MySQL
getLocalization: (predictionId) =>
  api.get(`predictions/${predictionId}/localization/`, {
    responseType: "blob",
  }),
};


export default api;