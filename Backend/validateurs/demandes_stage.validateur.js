const { body, param } = require('express-validator');

const validerIdDemande = [
  param('id').isInt({ min: 1 }).withMessage('Identifiant de demande invalide.')
];

const validerCreationDemande = [
  body('institution_origine').trim().notEmpty().withMessage("L'établissement d'origine est obligatoire.").isLength({ max: 200 }),
  body('faculte').optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 150 }),
  body('departement').optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 150 }),
  body('filiere').optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 150 }),
  body('niveau_etude').trim().notEmpty().withMessage("Le niveau d'études est obligatoire.").isLength({ max: 50 }),
  body('annee_academique').trim().notEmpty().withMessage("L'année académique est obligatoire.").isLength({ max: 20 }),
  body('diplome_prepare').optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 150 }),
  body('type_stage').trim().notEmpty().withMessage('Le type de stage est obligatoire.').isLength({ max: 80 }),
  body('domaine').trim().notEmpty().withMessage('Le domaine est obligatoire.').isLength({ max: 150 }),
  body('objectifs').optional({ nullable: true, checkFalsy: true }).trim(),
  body('motivation').optional({ nullable: true, checkFalsy: true }).trim(),
  body('service_souhaite').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1 }).withMessage('Service souhaité invalide.'),
  body('date_debut_souhaitee').isISO8601().withMessage('La date de début souhaitée est invalide (YYYY-MM-DD).'),
  body('date_fin_souhaitee')
    .isISO8601()
    .withMessage('La date de fin souhaitée est invalide (YYYY-MM-DD).')
    .custom((valeur, { req }) => {
      if (new Date(valeur) < new Date(req.body.date_debut_souhaitee)) {
        throw new Error('La date de fin souhaitée doit être postérieure ou égale à la date de début.');
      }
      return true;
    })
];

const validerModificationDemande = [
  ...validerIdDemande,
  body('institution_origine').optional().trim().notEmpty().isLength({ max: 200 }),
  body('faculte').optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 150 }),
  body('departement').optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 150 }),
  body('filiere').optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 150 }),
  body('niveau_etude').optional().trim().notEmpty().isLength({ max: 50 }),
  body('annee_academique').optional().trim().notEmpty().isLength({ max: 20 }),
  body('diplome_prepare').optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 150 }),
  body('type_stage').optional().trim().notEmpty().isLength({ max: 80 }),
  body('domaine').optional().trim().notEmpty().isLength({ max: 150 }),
  body('objectifs').optional({ nullable: true, checkFalsy: true }).trim(),
  body('motivation').optional({ nullable: true, checkFalsy: true }).trim(),
  body('service_souhaite').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1 }),
  body('date_debut_souhaitee').optional().isISO8601(),
  body('date_fin_souhaitee').optional().isISO8601()
];

const validerAvisResponsable = [
  ...validerIdDemande,
  body('statut')
    .isIn(['incomplete', 'en_cours', 'en_cours_examen', 'complement_requis', 'complement_demande', 'avis_favorable', 'avis_defavorable'])
    .withMessage('Statut d\'examen invalide.'),
  body('avis_responsable')
    .optional({ nullable: true, checkFalsy: true })
    .isIn(['favorable', 'defavorable'])
    .withMessage("L'avis doit être favorable ou defavorable."),
  body('observation_responsable').optional({ nullable: true, checkFalsy: true }).trim()
];

const validerDecisionDirecteur = [
  ...validerIdDemande,
  body('decision_directeur')
    .isIn(['approuvee', 'refusee'])
    .withMessage('La décision doit être approuvee ou refusee.'),
  body('observation').optional({ nullable: true, checkFalsy: true }).trim()
];

module.exports = {
  validerIdDemande,
  validerCreationDemande,
  validerModificationDemande,
  validerAvisResponsable,
  validerDecisionDirecteur
};