import axios from "axios";

const API_URL = "http://localhost:9090/api/patients";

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

// Créer un patient
export const createPatient = async (patientData) => {
  return await axios.post(API_URL, patientData, getAuthHeader());
};

// services/patientService.js
// services/patientService.js
export const checkPatientHasDossier = async (codePatient) => {
  try {
    const response = await axios.get(
      `${API_URL}/${codePatient}/has-dossier`,
      getAuthHeader()
    );
    return response.data;
  } catch (error) {
    console.error("❌ Erreur vérification dossier:", error);
    return false;
  }
};

// Récupérer tous les patients
export const getAllPatients = async () => {
  return await axios.get(API_URL, getAuthHeader());
};

// Mettre à jour un patient
export const updatePatient = async (codePatient, patientData) => {
  return await axios.put(`${API_URL}/${codePatient}`, patientData, getAuthHeader());
};

export const deletePatient = async (codePatient) => {
  return await axios.delete(`${API_URL}/${codePatient}`, getAuthHeader());
};

