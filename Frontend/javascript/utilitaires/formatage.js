const Formatage = (() => {
  const MAP_STATUTS = {
    refuse: 'refuse',
    refusee: 'refuse',
    refuse_final: 'refuse',
    approuvee: 'approuvee',
    approuve: 'approuvee',
    acceptee: 'approuvee',
    accepte: 'approuvee',
    validee: 'validee',
    valide: 'validee',
    rejete: 'rejete',
    rejetee: 'rejete',
    en_attente: 'en_attente',
    soumise: 'soumise',
    complement_requis: 'complement_requis',
    complement_demande: 'complement_demande',
    avis_favorable: 'avis_favorable',
    avis_defavorable: 'avis_defavorable',
    en_cours: 'en_cours',
    en_cours_examen: 'en_cours',
    examinee: 'examinee',
    brouillon: 'brouillon',
    annulee: 'annulee',
    annule: 'annulee',
    termine: 'termine',
    terminee: 'terminee',
    en_evaluation: 'en_evaluation',
    urgent: 'urgent',
    information: 'information'
  };

  const LIBELLES_STATUTS = {
    brouillon: 'Brouillon',
    soumise: 'Soumise',
    en_attente: 'Soumise',
    en_cours: "En cours d'examen",
    examinee: "En cours d'examen",
    complement_requis: 'Complément demandé',
    complement_demande: 'Complément demandé',
    avis_favorable: 'Avis favorable',
    avis_defavorable: 'Avis défavorable',
    approuvee: 'Approuvée',
    validee: 'Approuvée',
    refuse: 'Refusée',
    rejete: 'Refusée',
    annulee: 'Annulée',
    termine: 'Terminée',
    terminee: 'Terminée',
    en_evaluation: 'En évaluation',
    urgent: 'Urgent',
    information: 'Information'
  };

  const SIGNIFICATIONS_STATUTS = {
    brouillon: 'Demande non soumise',
    soumise: 'Demande envoyée',
    en_attente: 'Demande envoyée',
    en_cours: 'Responsable en train de vérifier',
    examinee: 'Responsable en train de vérifier',
    complement_requis: 'Le stagiaire doit fournir des informations',
    complement_demande: 'Le stagiaire doit fournir des informations',
    avis_favorable: 'Responsable favorable, décision du directeur attendue',
    avis_defavorable: 'Responsable défavorable, décision finale attendue',
    approuvee: 'Directeur a accepté',
    validee: 'Directeur a accepté',
    refuse: 'Directeur a refusé',
    rejete: 'Directeur a refusé',
    annulee: 'Demande annulée'
  };

  const COULEURS_STATUTS = {
    brouillon: '#64748B',
    soumise: '#F59E0B',
    en_attente: '#F59E0B',
    en_cours: '#2563EB',
    examinee: '#2563EB',
    complement_requis: '#F97316',
    complement_demande: '#F97316',
    avis_favorable: '#0284C7',
    avis_defavorable: '#E11D48',
    approuvee: '#16A34A',
    validee: '#16A34A',
    accepte: '#16A34A',
    acceptee: '#16A34A',
    refuse: '#EF4444',
    refusee: '#EF4444',
    refuse_final: '#EF4444',
    rejete: '#EF4444',
    rejetee: '#EF4444',
    annulee: '#6B7280',
    termine: '#64748B',
    terminee: '#64748B',
    en_evaluation: '#7C3AED',
    urgent: '#F97316',
    information: '#06B6D4'
  };

  function normaliserStatut(statut) {
    const cle = String(statut || '').trim().toLowerCase().replace(/\s+/g, '_');
    return MAP_STATUTS[cle] || cle || 'brouillon';
  }

  function libelleStatut(statut) {
    const norm = normaliserStatut(statut);
    return LIBELLES_STATUTS[norm] || statut || '-';
  }

  function significationStatut(statut) {
    const norm = normaliserStatut(statut);
    return SIGNIFICATIONS_STATUTS[norm] || '';
  }

  function echapper(valeur) {
    return String(valeur ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function dateCourte(valeur) {
    if (!valeur) return '-';
    return String(valeur).slice(0, 10);
  }

  function dateHeure(valeur) {
    if (!valeur) return '-';
    return String(valeur).slice(0, 19).replace('T', ' ');
  }

  function badgeStatut(statut) {
    const norm = normaliserStatut(statut);
    const col = COULEURS_STATUTS[norm] || '#06B6D4';
    const libelleAffiche = libelleStatut(norm);
    const titreAttr = significationStatut(norm);
    return `<span class="badge-statut" title="${echapper(titreAttr)}" style="background:${col}20;color:${col};border:1px solid ${col}55;">${echapper(libelleAffiche)}</span>`;
  }

  function filtrerLignes(lignes, termeRecherche, champs) {
    const q = String(termeRecherche || '').trim().toLowerCase();
    if (!q) return lignes;
    return lignes.filter((ligne) =>
      champs.some((champ) => String(ligne?.[champ] ?? '').toLowerCase().includes(q))
    );
  }

  return {
    echapper,
    dateCourte,
    dateHeure,
    normaliserStatut,
    libelleStatut,
    significationStatut,
    badgeStatut,
    filtrerLignes
  };
})();
