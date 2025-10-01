// src/components/DossierView.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { getTranslation } from '../utils/translations';

const Section = ({ title, children }) => (
  <div className="mt-6 p-4 border rounded-lg shadow-sm bg-white">
    <h3 className="text-lg font-semibold mb-2">{title}</h3>
    {children}
  </div>
);

const DossierView = ({ patient, onBack ,language}) => {
  const [dossier, setDossier] = useState(null);

  useEffect(() => {
    const fetchDossier = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!patient || !patient.codePatient) return;

        const response = await axios.get(
          `http://localhost:9091/api/dossiers/${patient.codePatient}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        setDossier(response.data);
      } catch (err) {
        console.error("❌ Erreur chargement dossier :", err);
      }
    };

    fetchDossier();
  }, [patient]);

  if (!dossier) return <p>⏳ Chargement du dossier...</p>;

  const page = dossier.pages?.[0]; // ⚡ on prend la première page pour l’exemple

  return (
    <div className="p-6 space-y-6">
      {/* Infos générales */}
      <div className="border-b pb-4">
        <h2 className="text-2xl font-bold">
          📁 {getTranslation("dossierPatient", language)}
        </h2>


        <p>
          <strong>{getTranslation("codeDossier", language)}:</strong>{" "}
          {dossier.codeDossier}
        </p>
        <p>
          <strong>{getTranslation("codePatient", language)}:</strong>{" "}
          {dossier.codePatient}
        </p>
        <p>
          <strong>{getTranslation("nomComplet", language)}:</strong>{" "}
          {dossier.nomComplet || getTranslation("nonRenseigne", language)}
        </p>
        <p>
          <strong>{getTranslation("medecinCreateur", language)}:</strong>{" "}
          {dossier.doctorCreateNom || getTranslation("inconnu", language)}
        </p>
      </div>

      {/* Section Parents */}
      <Section title={`👨‍👩‍👧 ${getTranslation("infosParentales", language)}`}>
        <p>
          <strong>{getTranslation("pere", language)}:</strong>{" "}
          {page?.pereNomPrenoms} ({page?.pereStatut})
        </p>
        <p>
          <strong>{getTranslation("mere", language)}:</strong>{" "}
          {page?.mereNomPrenoms} ({page?.mereStatut})
        </p>
      </Section>

      {/* Naissance */}
      <Section title={`👶 ${getTranslation("naissance", language)}`}>
        <p>
          <strong>{getTranslation("structure", language)}:</strong>{" "}
          {page?.naissanceStructure}
        </p>
        <p>
          <strong>{getTranslation("poids", language)}:</strong>{" "}
          {page?.poidsNaissance} kg
        </p>
        <p>
          <strong>{getTranslation("taille", language)}:</strong>{" "}
          {page?.tailleNaissance} cm
        </p>
        <p>
          <strong>{getTranslation("apgar", language)}:</strong> {page?.apgar}
        </p>
      </Section>


     <Section title={`👁️ ${getTranslation("iris", language)}`}>
       {dossier.identificationBiom ? (
         <img
           src={`data:image/png;base64,${dossier.identificationBiom}`}
           alt="Iris du patient"
           className="w-32 h-32 rounded-full border"
         />
       ) : (
         <p>{getTranslation("irisNonDisponible", language)}</p>
       )}
     </Section>


      {/* Dépistage */}
      <Section title={`🧪 ${getTranslation("depistage", language)}`}>
        <p>
          <strong>{getTranslation("dateTest", language)}:</strong>{" "}
          {page?.dateTest}
        </p>
        <p>
          <strong>{getTranslation("resultat", language)}:</strong>{" "}
          {page?.resultat}
        </p>
      </Section>

      {/* Bilans */}
      <Section title={`📊 ${getTranslation("bilans", language)}`}>
        {page?.bilans?.length > 0 ? (
          <ul className="list-disc ml-6">
            {page.bilans.map((b, i) => (
              <li key={i}>
                Hb: {b.hb}, GB: {b.gb}, {getTranslation("creatinine", language)}:{" "}
                {b.creat}
              </li>
            ))}
          </ul>
        ) : (
          <p>{getTranslation("aucunBilan", language)}</p>
        )}
      </Section>

      {/* PTME */}
      <Section title={`🤰 ${getTranslation("ptme", language)}`}>
        {page?.ptmes?.length > 0 ? (
          <ul className="list-disc ml-6">
            {page.ptmes.map((g, i) => (
              <li key={i}>
                {getTranslation("diagnostic", language)}: {g.dateDiagnostic},{" "}
                {getTranslation("issue", language)}: {g.issue}
              </li>
            ))}
          </ul>
        ) : (
          <p>{getTranslation("aucuneGrossesse", language)}</p>
        )}
      </Section>

      {/* Suivis ARV */}
      <Section title={`💊 ${getTranslation("suiviArv", language)}`}>
        {page?.suiviARVs?.length > 0 ? (
          <ul className="list-disc ml-6">
            {page.suiviARVs.map((s, i) => (
              <li key={i}>
                {getTranslation("protocole", language)}: {s.protocole},{" "}
                {getTranslation("date", language)}: {s.dateDebut}
              </li>
            ))}
          </ul>
        ) : (
          <p>{getTranslation("aucunSuiviArv", language)}</p>
        )}
      </Section>

      {/* Bouton retour */}
      <button
        onClick={onBack}
        className="mt-6 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
      >
        🔙 {getTranslation("retour", language)}
      </button>
    </div>
  );

};

export default DossierView;
