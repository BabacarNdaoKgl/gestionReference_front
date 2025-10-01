// src/services/referenceService.js
import axios from "axios";

const API_URL = "http://localhost:9090/api/references";

// Récupère le token depuis localStorage
const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };
};


// Obtenir les références envoyées
export const getSentReferences = async () => {
  const response = await axios.get(`${API_URL}/sent`, getAuthHeader());
  return response.data;
};

// Obtenir les références reçues
export const getReceivedReferences = async () => {
  const response = await axios.get(`${API_URL}/received`, getAuthHeader());
  return response.data;
};
// Créer une nouvelle référence
export const createReference = async (referenceData) => {
  return await axios.post(`${API_URL}/New_ref`, referenceData, getAuthHeader());
};

// Récupérer toutes les références
export const getAllReferences = async () => {
  return await axios.get(API_URL, getAuthHeader());
};

// Récupérer une référence par ID
export const getReferenceById = async (id) => {
  return await axios.get(`${API_URL}/${id}`, getAuthHeader());
};


// Validation d'une référence
export const validateReference = async (id) => {
  const response = await axios.put(`${API_URL}/${id}/validation`, {}, getAuthHeader());
  return response.data;
};

// Contre-référence (feedback)
export const feedbackReference = async (id) => {
  const response = await axios.put(`${API_URL}/contreReference/${id}`, {}, getAuthHeader());
  return response.data;
};




export const countRecuesNonLues = async () => {
  const response = await axios.get(`${API_URL}/count/recues-non-lues`, getAuthHeader());
  return response.data; // renvoie un nombre
};
//assistant send
export const getCountReferencesEnvoyeesParAssistant = async () => {
  const response = await axios.get(`${API_URL}/count-envoyees-assistant`, getAuthHeader());
  return response.data; // renvoie un nombre
};

export const countEnvoyees = async () => {
  const response = await axios.get(`${API_URL}/count/envoyees`, getAuthHeader());
  return response.data; // renvoie un nombre
};

// Mettre à jour une référence
export const updateReference = async (id, referenceData) => {
  const response = await axios.put(`${API_URL}/${id}`, referenceData, getAuthHeader());
  return response.data;
};

// Supprimer une référence
export const deleteReference = async (id) => {
  return await axios.delete(`${API_URL}/${id}`, getAuthHeader());
};