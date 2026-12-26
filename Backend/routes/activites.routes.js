const express = require('express');
const { body, param } = require('express-validator');
const activitesControleur = require('../controleurs/activites.controleur');
const verifierAuthentification = require('../intergiciels/authentification.intergiciel');
const validerRequete = require('../intergiciels/validation.intergiciel');

const routeur = express.Router();
const TYPES_ACTIVITE = ['tache', 'activite', 'rapport', 'rapport_quotidien', 'rapport_hebdomadaire', 'rapport_mensuel', 'rapport_final'];
const STATUTS_ACTIVITE = ['a_faire', 'planifiee', 'en_cours', 'en_attente', 'soumise', 'terminee', 'a_corriger', 'validee', 'annulee'];

const validerIdActivite = [param('id').isInt({ min: 1 }).withMessage("Identifiant d'activité invalide.")];

const validerCreationActivite = [
  body('id_stage').isInt({ min: 1 }).withMessage('Le stage est obligatoire.'),
  body('type_activite').isIn(TYPES_ACTIVITE).withMessage("Type d'activité ou rapport invalide."),
  body('titre').trim().notEmpty().withMessage('Le titre est obligatoire.').isLength({ max: 200 }),
  body('description').optional({ nullable: true, checkFalsy: true }).trim(),
  body('date_activite').isISO8601().withMessage("La date d'activité est invalide."),
  body('duree_heures').optional({ nullable: true, checkFalsy: true }).isFloat({ min: 0.5, max: 500 }),
  body('priorite').optional().isIn(['basse', 'normale', 'moyenne', 'haute', 'urgente']),
  body('progression').optional({ nullable: true, checkFalsy: true }).isInt({ min: 0, max: 100 }),
  body('rapport_contenu').optional({ nullable: true, checkFalsy: true }).trim(),
  body('statut').optional().isIn(STATUTS_ACTIVITE)
];

routeur.use(verifierAuthentification);

routeur.get('/', activitesControleur.lister);
routeur.get('/:id', validerIdActivite, validerRequete, activitesControleur.obtenirParId);
routeur.post('/', validerCreationActivite, validerRequete, activitesControleur.creer);
routeur.put('/:id', validerIdActivite, validerRequete, activitesControleur.modifier);
routeur.patch('/:id/valider', validerIdActivite, validerRequete, activitesControleur.valider);
routeur.delete('/:id', validerIdActivite, validerRequete, activitesControleur.supprimer);

module.exports = routeur;