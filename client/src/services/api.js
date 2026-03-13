import axios from "axios";

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:5001/api"
});

export const getJobs = (params) => API.get("/jobs", { params });
export const getJobById = (id) => API.get(`/jobs/${id}`);
export const createJob = (data) => API.post("/jobs", data);
export const deleteJob = (id) => API.delete(`/jobs/${id}`);

export const getApplications = (params) => API.get("/applications", { params });
export const applyJob = (data) => API.post("/applications", data);
export const updateApplication = (id, status) => API.put(`/applications/${id}`, { status });

