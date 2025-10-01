import React, { useEffect, useState } from "react";
import { getTranslation } from "../utils/translations";

const ClinicalInfoStep = ({ wizardData, setWizardData, language = "fr" }) => {
  const [subStep, setSubStep] = useState(0);
  const totalSubSteps = 7;

  // --- Helpers ---
  const rc = wizardData?.renseignementClinique || {};

  const safeSetRC = (patch) =>
    setWizardData((prev) => ({
      ...prev,
      renseignementClinique: { ...(prev.renseignementClinique || {}), ...patch },
    }));

  // Initialisation des tableaux et champs par défaut
  useEffect(() => {
    setWizardData((prev) => {
      const current = prev?.renseignementClinique || {};
      return {
        ...prev,
        renseignementClinique: {
          ...current,
          profils: current.profils?.length
            ? current.profils
            : [{ profil1: false, profil2: false, profil12: false, indetermine: false, dateConfirmation: "" }],
          stades: current.stades?.length
            ? current.stades
            : [{ stade1: false, stade2: false, stade3: false, stade4: false }],
          protocoles1s: current.protocoles1s?.length
            ? current.protocoles1s
            : [{ protocole1ereLigne: "", dateProtocole1: "" }],
          protocoles2s: current.protocoles2s?.length
            ? current.protocoles2s
            : [{ protocole2emeLigne: "", dateProtocole2: "" }],
          protocolesTheraps: current.protocolesTheraps?.length
            ? current.protocolesTheraps
            : [{ therapie: "", dateTherapie: "" }],
          traitementARV: current.traitementARV ?? false,
          traitementTB: current.traitementTB ?? false,
          autreAnalyse: current.autreAnalyse ?? false,
          autreTraitement: current.autreTraitement ?? false,
        },
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const next = () => setSubStep((s) => Math.min(s + 1, totalSubSteps - 1));
  const prev = () => setSubStep((s) => Math.max(s - 1, 0));

  const SectionTitle = ({ children }) => (
    <h2 className="text-2xl font-bold text-gray-900">{children}</h2>
  );

  const Card = ({ children }) => (
    <div className="mt-6 p-4 border rounded-lg bg-gray-50">{children}</div>
  );

  // --- Sections ---
  const Section1 = () => (
    <>
      <SectionTitle>
        {getTranslation("clinicalInfoTitle", language) || "Renseignements cliniques"}
      </SectionTitle>
      <p className="text-gray-600">
        {getTranslation("clinicalInfoDesc", language) || "Complétez les informations cliniques de base."}
      </p>

      {/* Poids */}
      <Card>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {getTranslation("weight", language) || "Poids (kg)"}
        </label>
        <input
          type="number"
          value={rc.poidsKg ?? ""}
          onChange={(e) =>
            safeSetRC({ poidsKg: e.target.value ? parseFloat(e.target.value) : "" })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          step="0.1"
          min="0"
        />
      </Card>

      {/* Stades OMS */}
      <Card>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {getTranslation("whoStage", language) || "Stade OMS"}
        </label>
        {(rc.stades || []).map((s, index) => (
          <div key={index} className="flex flex-wrap items-center gap-4">
            {["stade1", "stade2", "stade3", "stade4"].map((field) => (
              <label key={field} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={!!s[field]}
                  onChange={(e) => {
                    const updated = [...(rc.stades || [])];
                    updated[index][field] = e.target.checked;
                    safeSetRC({ stades: updated });
                  }}
                  className="h-4 w-4 text-blue-600 border-gray-300"
                />
                <span>{field.toUpperCase()}</span>
              </label>
            ))}
          </div>
        ))}
      </Card>

      {/* Profils VIH */}
      <Card>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {getTranslation("hivProfile", language) || "Profil VIH"}
        </label>
        {(rc.profils || []).map((p, index) => (
          <div key={index} className="space-y-2">
            <div className="flex flex-wrap items-center gap-4">
              {["profil1", "profil2", "profil12", "indetermine"].map((field) => (
                <label key={field} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={!!p[field]}
                    onChange={(e) => {
                      const updated = [...(rc.profils || [])];
                      updated[index][field] = e.target.checked;
                      safeSetRC({ profils: updated });
                    }}
                    className="h-4 w-4 text-blue-600 border-gray-300"
                  />
                  <span>{field}</span>
                </label>
              ))}
            </div>
            <div>
              <span className="block text-xs text-gray-600 mb-1">
                {getTranslation("confirmationDate", language) || "Date de confirmation"}
              </span>
              <input
                type="date"
                value={p.dateConfirmation || ""}
                onChange={(e) => {
                  const updated = [...(rc.profils || [])];
                  updated[index].dateConfirmation = e.target.value;
                  safeSetRC({ profils: updated });
                }}
                className="border p-2 rounded"
              />
            </div>
          </div>
        ))}
      </Card>
    </>
  );

  const Section2 = () => (
    <>
      <SectionTitle>
        {getTranslation("treatmentARV", language) || "Traitement ARV"}
      </SectionTitle>

      <Card>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={!!rc.traitementARV}
            onChange={(e) => safeSetRC({ traitementARV: e.target.checked })}
          />
          <span>{getTranslation("treatmentARV", language) || "Sous ARV"}</span>
        </label>

        {/* Protocoles 1ère ligne */}
        {rc.traitementARV &&
          (rc.protocoles1s || []).map((p, i) => (
            <div key={`p1-${i}`} className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {getTranslation("firstLineProtocol", language) || "Protocole 1ère ligne"}
              </label>
              <input
                type="text"
                value={p.protocole1ereLigne || ""}
                onChange={(e) => {
                  const updated = [...(rc.protocoles1s || [])];
                  updated[i].protocole1ereLigne = e.target.value;
                  safeSetRC({ protocoles1s: updated });
                }}
                className="border p-2 rounded w-full"
              />
              <input
                type="date"
                value={p.dateProtocole1 || ""}
                onChange={(e) => {
                  const updated = [...(rc.protocoles1s || [])];
                  updated[i].dateProtocole1 = e.target.value;
                  safeSetRC({ protocoles1s: updated });
                }}
                className="border p-2 rounded w-full mt-2"
              />
            </div>
          ))}

        {/* Protocoles 2ème ligne */}
        {rc.traitementARV &&
          (rc.protocoles2s || []).map((p, i) => (
            <div key={`p2-${i}`} className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {getTranslation("secondLineProtocol", language) || "Protocole 2ème ligne"}
              </label>
              <input
                type="text"
                value={p.protocole2emeLigne || ""}
                onChange={(e) => {
                  const updated = [...(rc.protocoles2s || [])];
                  updated[i].protocole2emeLigne = e.target.value;
                  safeSetRC({ protocoles2s: updated });
                }}
                className="border p-2 rounded w-full"
              />
              <input
                type="date"
                value={p.dateProtocole2 || ""}
                onChange={(e) => {
                  const updated = [...(rc.protocoles2s || [])];
                  updated[i].dateProtocole2 = e.target.value;
                  safeSetRC({ protocoles2s: updated });
                }}
                className="border p-2 rounded w-full mt-2"
              />
            </div>
          ))}
      </Card>
    </>
  );

  const Section3 = () => (
    <>
      <SectionTitle>CD4</SectionTitle>

      {[
        ["cd4DebutTraitement", "dateCd4DebutTraitement"],
        ["cd4Dernier", "dateCd4Dernier"],
        ["cd4Inclusion", "dateCd4Inclusion"],
      ].map(([field, dateField]) => (
        <Card key={field}>
          <label className="block font-medium mb-2">
            {getTranslation(field, language) || field}
          </label>
          <input
            type="number"
            value={rc[field] ?? ""}
            onChange={(e) =>
              safeSetRC({ [field]: e.target.value ? parseFloat(e.target.value) : "" })
            }
            className="border p-2 rounded w-full"
          />
          <input
            type="date"
            value={rc[dateField] || ""}
            onChange={(e) => safeSetRC({ [dateField]: e.target.value })}
            className="border p-2 rounded w-full mt-2"
          />
        </Card>
      ))}
    </>
  );

  const Section4 = () => (
    <>
      <SectionTitle>
        {getTranslation("bioSection", language) || "Charge virale, Lymphocytes totaux, Hémoglobine"}
      </SectionTitle>

      {/* Charge virale */}
      <Card>
        <label className="block font-medium mb-2">
          {getTranslation("viralLoad", language) || "Charge virale"}
        </label>
        <input
          type="number"
          value={rc.chargeViraleNiveau ?? ""}
          onChange={(e) =>
            safeSetRC({ chargeViraleNiveau: e.target.value ? parseFloat(e.target.value) : "" })
          }
          className="border p-2 rounded w-full"
        />
        <input
          type="date"
          value={rc.dateChargeViraleNiveau || ""}
          onChange={(e) => safeSetRC({ dateChargeViraleNiveau: e.target.value })}
          className="border p-2 rounded w-full mt-2"
        />
      </Card>

      {/* Lymphocytes totaux */}
      <Card>
        <label className="block font-medium mb-2">
          {getTranslation("lymphocytesTotaux", language) || "Lymphocytes totaux"}
        </label>
        <input
          type="number"
          value={rc.lymphocytesTotaux ?? ""}
          onChange={(e) =>
            safeSetRC({ lymphocytesTotaux: e.target.value ? parseFloat(e.target.value) : "" })
          }
          className="border p-2 rounded w-full"
        />
        <input
          type="date"
          value={rc.dateLymphocytesTotaux || ""}
          onChange={(e) => safeSetRC({ dateLymphocytesTotaux: e.target.value })}
          className="border p-2 rounded w-full mt-2"
        />
      </Card>

      {/* Hémoglobine */}
      <Card>
        <label className="block font-medium mb-2">
          {getTranslation("hbNiveau", language) || "Hémoglobine (Hb)"}
        </label>
        <input
          type="number"
          value={rc.hbNiveau ?? ""}
          onChange={(e) =>
            safeSetRC({ hbNiveau: e.target.value ? parseFloat(e.target.value) : "" })
          }
          className="border p-2 rounded w-full"
        />
        <input
          type="date"
          value={rc.dateHbNiveau || ""}
          onChange={(e) => safeSetRC({ dateHbNiveau: e.target.value })}
          className="border p-2 rounded w-full mt-2"
        />
      </Card>
    </>
  );

  const Section5 = () => (
    <>
      <SectionTitle>
        {getTranslation("microbioSection", language) || "Crachat BAAR, AgHBs, Transaminases, Autre analyse"}
      </SectionTitle>

      {/* Crachat BAAR */}
      <Card>
        <label className="block font-medium mb-2">
          {getTranslation("cracheBaar", language) || "Crachat BAAR"}
        </label>
        <input
          type="text"
          value={rc.cracheBaar || ""}
          onChange={(e) => safeSetRC({ cracheBaar: e.target.value })}
          className="border p-2 rounded w-full"
        />
        <input
          type="date"
          value={rc.dateCracheBaar || ""}
          onChange={(e) => safeSetRC({ dateCracheBaar: e.target.value })}
          className="border p-2 rounded w-full mt-2"
        />
      </Card>

      {/* AgHBs */}
      <Card>
        <label className="block font-medium mb-2">AgHBs</label>
        <input
          type="text"
          value={rc.aghbs || ""}
          onChange={(e) => safeSetRC({ aghbs: e.target.value })}
          className="border p-2 rounded w-full"
        />
        <input
          type="date"
          value={rc.dateAghbs || ""}
          onChange={(e) => safeSetRC({ dateAghbs: e.target.value })}
          className="border p-2 rounded w-full mt-2"
        />
      </Card>

      {/* Transaminases */}
      <Card>
        <label className="block font-medium mb-2">
          {getTranslation("transaminase", language) || "Transaminases"}
        </label>
        <input
          type="text"
          value={rc.transaminase || ""}
          onChange={(e) => safeSetRC({ transaminase: e.target.value })}
          className="border p-2 rounded w-full mb-2"
        />
        <label className="block text-sm text-gray-700">ASAT</label>
        <input
          type="text"
          value={rc.transaminaseAsat || ""}
          onChange={(e) => safeSetRC({ transaminaseAsat: e.target.value })}
          className="border p-2 rounded w-full mb-2"
        />
        <label className="block text-sm text-gray-700">ALAT</label>
        <input
          type="text"
          value={rc.transaminaseAlat || ""}
          onChange={(e) => safeSetRC({ transaminaseAlat: e.target.value })}
          className="border p-2 rounded w-full"
        />
        <input
          type="date"
          value={rc.dateTransaminase || ""}
          onChange={(e) => safeSetRC({ dateTransaminase: e.target.value })}
          className="border p-2 rounded w-full mt-2"
        />
      </Card>

      {/* Autre analyse */}
      <Card>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={!!rc.autreAnalyse}
            onChange={(e) => safeSetRC({ autreAnalyse: e.target.checked })}
          />
          <span>{getTranslation("otherAnalysis", language) || "Autre analyse"}</span>
        </label>
        <input
          type="date"
          value={rc.dateAutreAnalyse || ""}
          onChange={(e) => safeSetRC({ dateAutreAnalyse: e.target.value })}
          className="border p-2 rounded w-full mt-2"
        />
      </Card>
    </>
  );

  const Section6 = () => (
    <>
      <SectionTitle>
        {getTranslation("tbTreatment", language) || "Traitement TB & Protocole thérapeutique"}
      </SectionTitle>

      <Card>
        {/* Traitement TB */}
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={!!rc.traitementTB}
            onChange={(e) => safeSetRC({ traitementTB: e.target.checked })}
          />
          <span>{getTranslation("tbTreatment", language) || "Traitement TB"}</span>
        </label>

        {/* Protocole thérapeutique */}
        {rc.traitementTB &&
          (rc.protocolesTheraps || []).map((t, i) => (
            <div key={`t-${i}`} className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {getTranslation("therapyProtocol", language) || "Protocole thérapeutique"}
              </label>
              <input
                type="text"
                value={t.therapie || ""}
                onChange={(e) => {
                  const updated = [...(rc.protocolesTheraps || [])];
                  updated[i].therapie = e.target.value;
                  safeSetRC({ protocolesTheraps: updated });
                }}
                className="border p-2 rounded w-full"
              />
              <input
                type="date"
                value={t.dateTherapie || ""}
                onChange={(e) => {
                  const updated = [...(rc.protocolesTheraps || [])];
                  updated[i].dateTherapie = e.target.value;
                  safeSetRC({ protocolesTheraps: updated });
                }}
                className="border p-2 rounded w-full mt-2"
              />
            </div>
          ))}
      </Card>
    </>
  );

  const Section7 = () => (
    <>
      <SectionTitle>{getTranslation("otherTreatment", language) || "Autre traitement"}</SectionTitle>
      <Card>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={!!rc.autreTraitement}
            onChange={(e) => safeSetRC({ autreTraitement: e.target.checked })}
          />
          <span>{getTranslation("otherTreatment", language) || "Autre traitement"}</span>
        </label>
        <input
          type="date"
          value={rc.dateAutreTraitement || ""}
          onChange={(e) => safeSetRC({ dateAutreTraitement: e.target.value })}
          className="border p-2 rounded w-full mt-2"
        />
      </Card>
    </>
  );

  const sections = [
    <Section1 key={0} />,
    <Section2 key={1} />,
    <Section3 key={2} />,
    <Section4 key={3} />,
    <Section5 key={4} />,
    <Section6 key={5} />,
    <Section7 key={6} />,
  ];

  return (
    <div className="space-y-6">
      {/* Header & Progress */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          Étape {subStep + 1} / {totalSubSteps}
        </div>
        <div className="flex-1 mx-4 h-2 bg-gray-200 rounded">
          <div
            className="h-2 bg-green-600 rounded transition-all"
            style={{ width: `${((subStep + 1) / totalSubSteps) * 100}%` }}
          />
        </div>
      </div>

      {/* Section courante */}
      {sections[subStep]}


      {/* Navigation sticky */}
      <div className="sticky bottom-0 bg-white py-4 px-4 flex items-center justify-between border-t">
        <button
          type="button"
          onClick={prev}
          disabled={subStep === 0}
          className={`px-4 py-2 rounded-md border ${
            subStep === 0 ? "opacity-40 cursor-not-allowed" : "hover:bg-gray-100"
          }`}
        >
          {getTranslation("previous", language) || "Précédent"}
        </button>

        <button
          type="button"
          onClick={next}
          disabled={subStep === totalSubSteps - 1}
          className={`px-4 py-2 rounded-md text-white ${
            subStep === totalSubSteps - 1
              ? "bg-gray-400 opacity-70 cursor-not-allowed"
              : "bg-green-700 hover:bg-green-800"
          }`}
        >
          {getTranslation("next", language) || "Suivant"}
        </button>
      </div>
    </div>
  );
};

export default ClinicalInfoStep;
