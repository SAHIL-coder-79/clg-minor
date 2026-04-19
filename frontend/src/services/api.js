import axios from 'axios';

/**
 * API service for communicating with the FastAPI backend.
 * Uses Axios for better error handling and request management.
 */

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const predictPlacement = async (formData) => {
  try {
    // Send all 12 features to the unified analysis endpoint
    const response = await api.post('/skill-gap-analysis', {
      cgpa: parseFloat(formData.cgpa),
      backlogs: parseInt(formData.backlogs, 10),
      internships: parseInt(formData.internships, 10),
      projects: parseInt(formData.projects, 10),
      tech_skills: parseInt(formData.tech_skills, 10),
      comm_skills: parseInt(formData.comm_skills, 10),
      apt_skills: parseInt(formData.apt_skills, 10),
      certifications: parseInt(formData.certifications, 10),
      workshops: parseInt(formData.workshops, 10),
      hackathon: formData.hackathon ? 1 : 0,
      leadership: formData.leadership ? 1 : 0,
      coding_score: parseFloat(formData.coding_score),
    });
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.detail || 'Analysis request failed';
    throw new Error(errorMessage);
  }
};

export const fetchDashboardData = async (user_id = "guest_user_alpha") => {
  try {
    const response = await api.get(`/dashboard/${user_id}`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.detail || 'Dashboard data fetch failed';
    throw new Error(errorMessage);
  }
};

export const analyzeResume = async (file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await axios.post('/api/v1/resume-analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.detail || 'Resume analysis failed';
    throw new Error(errorMessage);
  }
};

export default api;
