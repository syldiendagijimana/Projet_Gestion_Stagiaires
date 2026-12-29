const GenerateurDocuments = (() => {
  function lireDonneesDemande(donneesExtra = {}) {
    const val = (id, fallback = '') => {
      const el = document.getElementById(id);
      const v = el ? String(el.value || '').trim() : '';
      return v || fallback;
    };

        const nomCompletExtra = String(donneesExtra.nom_complet || donneesExtra.stagiaire_nom || donneesExtra.candidat_nom || "").trim();
    const partsNom = nomCompletExtra ? nomCompletExtra.split(/\s+/) : [];
    const prenom = val('p-prenom', donneesExtra.prenom || donneesExtra.candidat_prenom || partsNom.slice(1).join(" ") || 'Alice');
    const nom = val('p-nom', donneesExtra.nom || donneesExtra.candidat_nom_famille || partsNom[0] || 'NDAYISHIMIYE');
const sexe = val('p-sexe', donneesExtra.sexe || 'F');
    const dateNaissance = val('p-date-naissance', donneesExtra.date_naissance || '2002-05-14');
    const telephone = val('p-telephone', donneesExtra.telephone || '+257 79 000 000');
    const email = val('p-email', donneesExtra.email || 'stagiaire@institution.test');
    const adresse = val('p-adresse', donneesExtra.adresse || 'Quartier Asiatique, Av. de l’Université');
    const ville = val('p-ville', donneesExtra.ville || 'Bujumbura');

    const institution = val('a-institution', donneesExtra.etablissement || 'Université du Lac Tanganyika');
    const faculte = val('a-faculte', donneesExtra.faculte || 'Faculté des Sciences');
    const departement = val('a-departement', donneesExtra.departement || 'Département d’Informatique');
    const filiere = val('a-filiere', donneesExtra.filiere || 'Génie Logiciel');
    const niveau = val('a-niveau', donneesExtra.niveau_etude || 'Licence 3');
    const annee = val('a-annee', donneesExtra.annee_academique || '2025-2026');
    const diplome = val('a-diplome', donneesExtra.diplome_prepare || `Licence en ${filiere}`);

    const typeStage = val('s-type', donneesExtra.type_stage || 'academique');
    const domaine = val('s-domaine', donneesExtra.domaine_souhaite || 'Développement & Systèmes d’Information');
    const serviceSel = document.getElementById('s-service');
    const serviceNom = (serviceSel && serviceSel.selectedOptions && serviceSel.selectedOptions[0] && serviceSel.value)
      ? serviceSel.selectedOptions[0].textContent.trim()
      : (donneesExtra.nom_service || 'Direction des Services & Encadrement');
    const dateDebut = val('s-date-debut', donneesExtra.date_debut_souhaitee || new Date().toISOString().slice(0, 10));
    const dateFin = val('s-date-fin', donneesExtra.date_fin_souhaitee || new Date().toISOString().slice(0, 10));
    const objectifs = val('s-objectifs', donneesExtra.objectifs || 'Acquérir une expérience pratique, maîtriser les procédures et contribuer aux projets du service.');
    const motivation = val('s-motivation', donneesExtra.objet_demande || 'Mettre mes acquis académiques au service de GLOBAL TECHNOLOGY dans un cadre professionnel rigoureux.');

    const dateJour = new Date().toISOString().slice(0, 10);
    const nomComplet = nomCompletExtra || `${prenom} ${nom}`.trim();
    const civilite = sexe === 'F' ? 'Madame / Mademoiselle' : 'Monsieur';
    const titreEtudiant = sexe === 'F' ? 'Étudiante' : 'Étudiant';

    return {
      reference_demande: donneesExtra.reference_demande || donneesExtra.reference || (donneesExtra.id_demande ? "DEM-" + donneesExtra.id_demande : ""),
      motif: donneesExtra.motif || donneesExtra.motif_refus || donneesExtra.observation_responsable || donneesExtra.observation || donneesExtra.avis || "",
      motif_refus: donneesExtra.motif_refus || donneesExtra.motif || donneesExtra.observation_responsable || donneesExtra.observation || "",
      observation: donneesExtra.observation || donneesExtra.observation_responsable || donneesExtra.motif || donneesExtra.motif_refus || "",
      nom, prenom, nomComplet, sexe, civilite, titreEtudiant,
      dateNaissance, telephone, email, adresse, ville,
      institution, faculte, departement, filiere, niveau, annee, diplome,
      typeStage, domaine, serviceNom, dateDebut, dateFin,
      objectifs, motivation, dateJour
    };
  }

  function enteteLettre(d, objet) {
  return [
    `${d.institution} — ${d.serviceNom || "Direction de GLOBAL TECHNOLOGY"}`,
    `Adresse : ${d.adresse || "-"}, ${d.ville || "Bujumbura, Burundi"}`,
    `Référence : ${d.reference_demande || d.reference || "REF-STAGE"}`,
    objet ? `Objet : ${objet}` : ""
  ].filter(Boolean).join("\n");
}

function piedLettre(d, signataire = "Le Directeur", mentionSign = "Nom, signature et cachet") {
  return [
    `Fait à ${d.ville || "Bujumbura"}, le ${d.dateJour}`,
    "",
    signataire,
    mentionSign
  ].join("\n");
}

const MODELES = [
  {
    id: "demande_stage",
    titre: "1. Demande de stage professionnel",
    docTarget: "lettre",
    construire: (d) => [
      `${d.nomComplet}`,
      `${d.adresse || "[Adresse]"}`,
      `${d.telephone || "[Téléphone]"}`,
      `${d.email || "[Adresse e-mail]"}`,
      "",
      "À",
      `Monsieur le Directeur de ${d.institution}`,
      `${d.ville || "Bujumbura, Burundi"}`,
      "",
      "Objet : Demande de stage professionnel",
      "",
      "Monsieur le Directeur,",
      "",
      "J'ai l'honneur de venir très respectueusement auprès de votre haute autorité solliciter une place de stage au sein de GLOBAL TECHNOLOGY.",
      "",
      `En effet, je suis ${d.titreEtudiant.toLowerCase()} en ${d.filiere || d.domaine} à ${d.institution}. Dans le cadre de ma formation académique, je suis appelé(e) à effectuer un stage professionnel afin de compléter mes connaissances théoriques par une expérience pratique dans le monde professionnel.`,
      "",
      `C'est dans cette perspective que je sollicite votre bienveillance pour m'accorder la possibilité d'effectuer un stage d'une durée de ${d.duree || "[durée]"}, à partir du ${d.dateDebut} jusqu'au ${d.dateFin}, au sein de GLOBAL TECHNOLOGY.`,
      "",
      "Je reste disponible pour fournir tout document complémentaire nécessaire à l'étude de mon dossier.",
      "",
      "Dans l'espoir d'une suite favorable à ma demande, je vous prie d'agréer, Monsieur le Directeur, l'expression de ma très haute considération.",
      "",
      piedLettre(d, "Signature du demandeur", d.nomComplet)
    ].join("\n")
  },
  {
    id: "complement_dossier",
    titre: "2. Demande de complément de dossier de stage",
    docTarget: "lettre",
    construire: (d) => [
      `${d.institution}`,
      "Service chargé de la gestion des stages",
      "",
      "À",
      `Monsieur/Madame ${d.nomComplet}`,
      "Objet : Demande de complément de dossier de stage",
      `Référence : ${d.reference_demande || d.reference || "[Référence de la demande]"}`,
      "",
      "Monsieur/Madame,",
      "",
      "Après examen de votre dossier de demande de stage introduit auprès de GLOBAL TECHNOLOGY, nous avons constaté que certains documents ou renseignements nécessaires à son traitement sont manquants.",
      "",
      "À cet effet, nous vous prions de bien vouloir compléter votre dossier en fournissant les éléments suivants :",
      `1. ${d.complement_1 || d.observation || "[Document ou renseignement manquant 1]"} ;`,
      `2. ${d.complement_2 || "[Document ou renseignement manquant 2]"} ;`,
      `3. ${d.complement_3 || "[Document ou renseignement manquant 3]"}.`,
      "",
      "Nous vous invitons à transmettre les éléments demandés au service chargé de la gestion des stages dans les meilleurs délais.",
      "L'examen définitif de votre demande pourra se poursuivre après réception des compléments requis.",
      "",
      "Veuillez agréer, Monsieur/Madame, l'expression de nos salutations distinguées.",
      "",
      piedLettre(d, "Le Responsable du service chargé des stages", "Nom et signature")
    ].join("\n")
  },
  {
    id: "accuse_reception",
    titre: "3. Accusé de réception de demande de stage",
    docTarget: "lettre",
    construire: (d) => [
      `${d.institution}`,
      "Service chargé de la gestion des stages",
      "",
      "À",
      `Monsieur/Madame ${d.nomComplet}`,
      "",
      "Objet : Accusé de réception de votre demande de stage",
      `Référence : ${d.reference_demande || d.reference || "[Référence de la demande]"}`,
      "",
      "Monsieur/Madame,",
      "",
      `Nous accusons réception de votre lettre de demande de stage datée du ${d.date_demande || d.dateJour}, reçue au sein de GLOBAL TECHNOLOGY le ${d.date_reception || d.dateJour}.`,
      "",
      `Votre dossier a été enregistré sous la référence ${d.reference_demande || d.reference || "[référence]"} et sera soumis à un examen administratif conformément aux procédures en vigueur au sein de GLOBAL TECHNOLOGY.`,
      "",
      "Nous vous informerons de la suite réservée à votre demande après examen de votre dossier.",
      "Nous vous remercions de l'intérêt que vous portez à GLOBAL TECHNOLOGY.",
      "",
      "Veuillez agréer, Monsieur/Madame, l'expression de nos salutations distinguées.",
      "",
      piedLettre(d, "Le Responsable du service chargé des stages", "Nom et signature")
    ].join("\n")
  },
  {
    id: "avis_favorable",
    titre: "4. Avis favorable concernant une demande de stage",
    docTarget: "lettre",
    construire: (d) => [
      `${d.institution}`,
      "Service chargé de la gestion des stages",
      "",
      "À",
      `Monsieur le Directeur de ${d.institution}`,
      "",
      "Objet : Avis favorable concernant une demande de stage",
      `Référence : ${d.reference_demande || d.reference || "[Référence de la demande]"}`,
      "",
      "Monsieur le Directeur,",
      "",
      `Après examen du dossier de demande de stage introduit par Monsieur/Madame ${d.nomComplet}, étudiant(e) en ${d.filiere || d.domaine} à ${d.faculte || d.institution}, nous avons procédé à la vérification des documents fournis ainsi qu'à l'analyse de sa demande.`,
      "",
      "Au regard des éléments présentés et de la conformité du dossier aux exigences administratives, nous émettons un avis favorable à sa demande de stage au sein de GLOBAL TECHNOLOGY.",
      "",
      "Nous soumettons ce dossier à votre haute appréciation pour décision finale concernant son acceptation et les éventuelles modalités d'affectation.",
      "",
      "Veuillez agréer, Monsieur le Directeur, l'expression de notre haute considération.",
      "",
      piedLettre(d, "Le Responsable du service chargé des stages", "Nom et signature")
    ].join("\n")
  },
  {
    id: "avis_defavorable",
    titre: "5. Avis défavorable concernant une demande de stage",
    docTarget: "lettre",
    construire: (d) => [
      `${d.institution}`,
      "Service chargé de la gestion des stages",
      "",
      "À",
      `Monsieur le Directeur de ${d.institution}`,
      "",
      "Objet : Avis défavorable concernant une demande de stage",
      `Référence : ${d.reference_demande || d.reference || "[Référence de la demande]"}`,
      "",
      "Monsieur le Directeur,",
      "",
      `Après analyse du dossier de demande de stage introduit par Monsieur/Madame ${d.nomComplet}, étudiant(e) en ${d.filiere || d.domaine} à ${d.faculte || d.institution}, nous avons relevé certains éléments qui ne permettent pas de recommander favorablement cette demande.`,
      "",
      "Les motifs de notre avis défavorable sont les suivants :",
      `- ${d.motif_1 || d.observation || "[Premier motif]"} ;`,
      `- ${d.motif_2 || "[Deuxième motif]"} ;`,
      `- ${d.observations_complementaires || "[Observations complémentaires]"}.`,
      "",
      "Compte tenu de ces éléments, nous émettons un avis défavorable à cette demande et vous transmettons le dossier pour décision finale.",
      "",
      "Veuillez agréer, Monsieur le Directeur, l'expression de notre haute considération.",
      "",
      piedLettre(d, "Le Responsable du service chargé des stages", "Nom et signature")
    ].join("\n")
  },
  {
    id: "notification_acceptation",
    titre: "6. Notification d'acceptation de demande de stage",
    docTarget: "lettre",
    construire: (d) => [
      `${d.institution}`,
      "Direction de GLOBAL TECHNOLOGY",
      "",
      "À",
      `Monsieur/Madame ${d.nomComplet}`,
      "",
      "Objet : Notification d'acceptation de votre demande de stage",
      `Référence : ${d.reference_demande || d.reference || "[Référence de la demande]"}`,
      "",
      "Monsieur/Madame,",
      "",
      "Nous avons le plaisir de vous informer que, suite à l'examen de votre dossier de demande de stage, votre demande a reçu un avis favorable et a été approuvée par la Direction de GLOBAL TECHNOLOGY.",
      "",
      "Par conséquent, nous vous confirmons l'acceptation de votre demande pour effectuer un stage professionnel au sein de GLOBAL TECHNOLOGY, sous réserve de la formalisation de votre affectation.",
      "",
      "Les modalités pratiques relatives à votre service d'accueil, à votre encadreur ainsi qu'à la période effective de stage vous seront communiquées ultérieurement.",
      "",
      "Nous vous souhaitons plein succès dans votre parcours de formation et espérons que cette expérience contribuera au développement de vos compétences professionnelles.",
      "",
      "Veuillez agréer, Monsieur/Madame, l'expression de nos salutations distinguées.",
      "",
      piedLettre(d, "Le Directeur", "Nom, signature et cachet")
    ].join("\n")
  },
  {
    id: "notification_refus",
    titre: "7. Notification de refus de demande de stage",
    docTarget: "lettre",
    construire: (d) => [
      `${d.institution}`,
      "Direction de GLOBAL TECHNOLOGY",
      "",
      "À",
      `Monsieur/Madame ${d.nomComplet}`,
      "",
      "Objet : Notification de refus de votre demande de stage",
      `Référence : ${d.reference_demande || d.reference || "[Référence de la demande]"}`,
      "",
      "Monsieur/Madame,",
      "",
      `Nous accusons réception de votre demande de stage introduite auprès de GLOBAL TECHNOLOGY en date du ${d.date_demande || d.dateJour}.`,
      "",
      "Après examen attentif de votre dossier et considérant les éléments administratifs et organisationnels relatifs à l'accueil des stagiaires, nous avons le regret de vous informer que votre demande n'a pas reçu une suite favorable.",
      "",
      "Cette décision est motivée par les éléments suivants :",
      "",
      `${d.motif_refus || d.observation || "[Motif détaillé du refus]"}.`,
      "",
      "Nous vous remercions néanmoins de l'intérêt que vous avez manifesté à l'égard de GLOBAL TECHNOLOGY et vous encourageons à poursuivre vos démarches auprès d'autres structures susceptibles de répondre à vos attentes.",
      "",
      "Veuillez agréer, Monsieur/Madame, l'expression de nos salutations distinguées.",
      "",
      piedLettre(d, "Le Directeur", "Nom, signature et cachet")
    ].join("\n")
  },
  {
    id: "notification_affectation",
    titre: "8. Notification d'affectation de stage",
    docTarget: "lettre",
    construire: (d) => [
      `${d.institution}`,
      "Direction de GLOBAL TECHNOLOGY",
      "Objet : Notification d'affectation de stage",
      `Référence : ${d.reference_affectation || d.reference_demande || "[Référence de l'affectation]"}`,
      "À",
      `Monsieur/Madame ${d.nomComplet}`,
      "Monsieur/Madame,",
      "Dans le cadre de votre demande de stage approuvée par GLOBAL TECHNOLOGY, nous avons le plaisir de vous informer de votre affectation au sein du service suivant :",
      `- Nom du stagiaire : ${d.nomComplet} ;`,
      `- Service d'affectation : ${d.serviceNom || "[Nom du service]"} ;`,
      `- Encadreur désigné : ${d.encadreur_nom || d.encadreur || "[Nom de l'encadreur]"} ;`,
      `- Date de début : ${d.dateDebut || "[Date]"} ;`,
      `- Date de fin prévue : ${d.dateFin || "[Date]"} ;`,
      `- Durée du stage : ${d.duree || "[Durée]"} ;`,
      `- Objectifs du stage : ${d.objectifs || "[Objectifs]"}.`,
      "Vous êtes invité(e) à vous présenter auprès du responsable du service concerné à la date indiquée afin de prendre connaissance des modalités de déroulement de votre stage.",
      "Nous vous souhaitons un excellent séjour professionnel au sein de GLOBAL TECHNOLOGY.",
      "",
      piedLettre(d, "Le Directeur", "Nom, signature et cachet")
    ].join("\n")
  },
  {
    id: "notification_fin_stage",
    titre: "9. Notification de fin de stage",
    docTarget: "lettre",
    construire: (d) => [
      `${d.institution}`,
      "Service chargé de la gestion des stages",
      "",
      "Objet : Notification de fin de stage",
      "",
      "À",
      `Monsieur/Madame ${d.nomComplet}`,
      "",
      "Monsieur/Madame,",
      "",
      `Nous vous informons que votre période de stage au sein de GLOBAL TECHNOLOGY, effectuée du ${d.dateDebut || "[date de début]"} au ${d.dateFin || "[date de fin]"}, arrive à son terme.`,
      "",
      `Durant cette période, vous avez été affecté(e) au service ${d.serviceNom || "[nom du service]"}, sous l'encadrement de ${d.encadreur_nom || d.encadreur || "[nom de l'encadreur]"}.`,
      "",
      "Nous vous remercions pour votre participation aux activités du service et pour les efforts fournis tout au long de votre période de formation pratique.",
      "",
      "Nous vous invitons à prendre contact avec le service chargé des stages pour les formalités administratives de clôture de votre dossier.",
      "",
      "Nous vous souhaitons plein succès dans la poursuite de votre parcours académique et professionnel.",
      "",
      "Veuillez agréer, Monsieur/Madame, l'expression de nos salutations distinguées.",
      "",
      piedLettre(d, "Le Responsable du service chargé des stages", "Nom et signature")
    ].join("\n")
  },
  {
    id: "demande_prolongation",
    titre: "10. Demande de prolongation de stage",
    docTarget: "lettre",
    construire: (d) => [
      `${d.nomComplet}`,
      `${d.serviceNom || "[Service d'affectation]"}`,
      `${d.telephone || d.email || "[Coordonnées]"}`,
      "",
      "À",
      `Monsieur le Directeur de ${d.institution}`,
      "",
      "Objet : Demande de prolongation de stage",
      "",
      "Monsieur le Directeur,",
      "",
      "J'ai l'honneur de solliciter auprès de votre haute autorité une prolongation de la période de mon stage effectué au sein de GLOBAL TECHNOLOGY.",
      "",
      `En effet, mon stage initialement prévu du ${d.dateDebut || "[date de début]"} au ${d.dateFin || "[date de fin]"} m'a permis d'acquérir des connaissances pratiques et de développer des compétences professionnelles dans mon domaine de formation.`,
      "",
      `Toutefois, compte tenu de ${d.motif_prolongation || d.observation || "[motif de la prolongation]"}, je souhaiterais bénéficier d'une prolongation de ${d.duree_supplementaire || "[durée supplémentaire]"}, soit jusqu'au ${d.nouvelle_date_fin || "[nouvelle date de fin]"}.`,
      "",
      "Je reste disponible pour toute information complémentaire relative à cette demande.",
      "",
      "Dans l'espoir d'une suite favorable, je vous prie d'agréer, Monsieur le Directeur, l'expression de ma haute considération.",
      "",
      piedLettre(d, "Signature du stagiaire", d.nomComplet)
    ].join("\n")
  },
  {
    id: "changement_affectation",
    titre: "11. Notification de changement d'affectation",
    docTarget: "lettre",
    construire: (d) => [
      `${d.institution}`,
      "Direction de GLOBAL TECHNOLOGY",
      "Objet : Notification de changement d'affectation",
      "À",
      `Monsieur/Madame ${d.nomComplet}`,
      "Monsieur/Madame,",
      "Dans le cadre du suivi de votre stage au sein de GLOBAL TECHNOLOGY, nous vous informons qu'une modification de votre affectation a été décidée pour des raisons liées à l'organisation et au bon déroulement des activités.",
      `À compter du ${d.date_effet || d.dateJour}, votre nouvelle affectation sera la suivante :`,
      `- Ancien service : ${d.ancien_service || "[Ancien service]"} ;`,
      `- Nouveau service : ${d.nouveau_service || d.serviceNom || "[Nouveau service]"} ;`,
      `- Ancien encadreur : ${d.ancien_encadreur || "[Ancien encadreur]"} ;`,
      `- Nouvel encadreur : ${d.nouvel_encadreur || d.encadreur_nom || "[Nouvel encadreur]"} ;`,
      `- Motif du changement : ${d.motif_changement || d.observation || "[Motif]"}.`,
      "Nous vous invitons à prendre contact avec le responsable de votre nouveau service afin d'assurer la continuité de votre stage.",
      "Veuillez agréer, Monsieur/Madame, l'expression de nos salutations distinguées.",
      "",
      piedLettre(d, "Le Directeur", "Nom, signature et cachet")
    ].join("\n")
  },
  {
    id: "suspension_reprise_stage",
    titre: "12. Notification de suspension / reprise de stage",
    docTarget: "lettre",
    construire: (d) => [
      `${d.institution}`,
      "Direction de GLOBAL TECHNOLOGY",
      "Objet : Notification de suspension / reprise de stage",
      "À",
      `Monsieur/Madame ${d.nomComplet}`,
      "Monsieur/Madame,",
      "Nous vous informons par la présente qu'une décision relative à votre situation de stage a été prise par la Direction de GLOBAL TECHNOLOGY.",
      `Nature de la décision : ${d.nature_decision || "[Suspension / Reprise]"}.`,
      `- Nom du stagiaire : ${d.nomComplet} ;`,
      `- Service : ${d.serviceNom || "[Service d'affectation]"} ;`,
      `- Encadreur : ${d.encadreur_nom || d.encadreur || "[Nom de l'encadreur]"} ;`,
      `- Date d'effet : ${d.date_effet || d.dateJour} ;`,
      `- Motif : ${d.motif_decision || d.observation || "[Motif de la décision]"}.`,
      "En cas de suspension, votre stage sera temporairement interrompu à compter de la date indiquée.",
      "En cas de reprise, vous êtes invité(e) à reprendre vos activités conformément aux modalités communiquées par votre responsable de service.",
      "Nous vous prions de prendre toutes les dispositions nécessaires pour respecter cette décision.",
      "",
      piedLettre(d, "Le Directeur", "Nom, signature et cachet")
    ].join("\n")
  }
];

function obtenirModeles() {
    return MODELES;
  }

  function genererDocument(index, donneesExtra = {}) {
    const m = MODELES[index] || MODELES[0];
    const d = lireDonneesDemande(donneesExtra);
    return {
      modele: m,
      texte: typeof m.construire === 'function' ? m.construire(d) : (typeof m.generer === 'function' ? m.generer(d) : ''),
      donnees: d
    };
  }

  return { obtenirModeles, genererDocument, lireDonneesDemande };
})();