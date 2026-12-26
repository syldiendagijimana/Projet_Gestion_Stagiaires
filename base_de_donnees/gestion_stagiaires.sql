-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : mer. 25 nov. 2026 à 15:08
-- Version du serveur : 10.4.32-MariaDB
-- Version de PHP : 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `gestion_stagiaires`
--

-- --------------------------------------------------------

--
-- Structure de la table `activites`
--

CREATE TABLE `activites` (
  `id_activite` int(10) UNSIGNED NOT NULL,
  `id_stage` int(10) UNSIGNED NOT NULL,
  `id_stagiaire` int(10) UNSIGNED NOT NULL,
  `id_encadreur` int(10) UNSIGNED DEFAULT NULL,
  `type_enregistrement` enum('tache','activite','rapport') NOT NULL,
  `titre` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `objectifs` text DEFAULT NULL,
  `instructions` text DEFAULT NULL,
  `priorite` enum('basse','moyenne','haute','urgente') DEFAULT NULL,
  `avancement` tinyint(3) UNSIGNED NOT NULL DEFAULT 0,
  `date_debut` date DEFAULT NULL,
  `date_limite` date DEFAULT NULL,
  `date_realisation` date DEFAULT NULL,
  `periode` enum('quotidienne','hebdomadaire','mensuelle','finale') DEFAULT NULL,
  `resultats` text DEFAULT NULL,
  `difficultes` text DEFAULT NULL,
  `competences_acquises` text DEFAULT NULL,
  `statut` enum('a_faire','en_cours','en_attente','soumise','terminee','a_corriger','validee','annulee') NOT NULL DEFAULT 'a_faire',
  `observation_encadreur` text DEFAULT NULL,
  `valide_par` int(10) UNSIGNED DEFAULT NULL,
  `date_validation` datetime DEFAULT NULL,
  `date_creation` datetime NOT NULL DEFAULT current_timestamp(),
  `date_modification` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- Déchargement des données de la table `activites`
--

INSERT INTO `activites` (`id_activite`, `id_stage`, `id_stagiaire`, `id_encadreur`, `type_enregistrement`, `titre`, `description`, `objectifs`, `instructions`, `priorite`, `avancement`, `date_debut`, `date_limite`, `date_realisation`, `periode`, `resultats`, `difficultes`, `competences_acquises`, `statut`, `observation_encadreur`, `valide_par`, `date_validation`, `date_creation`, `date_modification`) VALUES
(1, 1, 5, 4, 'tache', 'Maquettage des écrans de suivi', 'Concevoir les maquettes HTML/CSS du tableau de bord stagiaire.', 'Produire une interface claire et responsive.', 'Respecter la charte graphique de l\'institution.', 'haute', 100, '2026-09-03', '2026-09-12', '2026-09-11', NULL, 'Maquettes validées sur ordinateur et mobile.', 'Ajustement des marges sur petit écran.', 'Mise en page responsive CSS3', 'validee', 'Très bon travail, conforme aux attentes.', 4, '2026-09-12 16:00:00', '2026-11-25 08:36:27', '2026-11-25 08:36:27'),
(2, 1, 5, 4, 'activite', 'Intégration des appels Fetch API', 'Raccorder les formulaires aux routes REST d\'authentification et de suivi.', 'Assurer le chargement des données réelles.', 'Gérer les messages d\'erreur proprement.', 'moyenne', 60, '2026-09-14', '2026-09-25', NULL, 'hebdomadaire', 'Connexion et affichage des notifications opérationnels.', 'Gestion des délais réseau en test local.', 'Consommation d\'API REST en JavaScript vanilla', 'en_cours', NULL, NULL, NULL, '2026-11-25 08:36:27', '2026-11-25 08:36:27'),
(3, 1, 5, 4, 'rapport', 'Rapport mensuel de septembre 2026', 'Synthèse des travaux réalisés durant le premier mois de stage.', 'Documenter les progrès et apprentissages.', 'Inclure les difficultés rencontrées et les perspectives.', '', 100, '2026-09-01', '2026-09-30', '2026-09-30', 'mensuelle', 'Module d\'accueil et suivi initial finalisés.', 'Aucune difficulté majeure.', 'Rédaction technique et organisation du travail', 'validee', 'Rapport clair et structuré.', 4, '2026-10-02 10:30:00', '2026-11-25 08:36:27', '2026-11-25 08:36:27'),
(4, 1, 5, 4, 'rapport', 'Rapport semaine 1 - Int�gration API', NULL, NULL, NULL, 'moyenne', 40, '2026-11-19', NULL, '2026-11-25', 'hebdomadaire', 'Mise en place des appels API et tests d\'int�gration.', NULL, NULL, 'soumise', NULL, NULL, NULL, '2026-11-25 09:38:43', '2026-11-25 09:38:43');

-- --------------------------------------------------------

--
-- Structure de la table `affectations`
--

CREATE TABLE `affectations` (
  `id_affectation` int(10) UNSIGNED NOT NULL,
  `reference_affectation` varchar(30) NOT NULL,
  `id_stage` int(10) UNSIGNED NOT NULL,
  `id_stagiaire` int(10) UNSIGNED NOT NULL,
  `id_service` int(10) UNSIGNED NOT NULL,
  `id_encadreur` int(10) UNSIGNED NOT NULL,
  `date_debut` date NOT NULL,
  `date_fin` date NOT NULL,
  `objectifs` text DEFAULT NULL,
  `responsabilites` text DEFAULT NULL,
  `propose_par` int(10) UNSIGNED NOT NULL,
  `date_proposition` datetime NOT NULL DEFAULT current_timestamp(),
  `valide_par` int(10) UNSIGNED DEFAULT NULL,
  `date_validation` datetime DEFAULT NULL,
  `statut` enum('brouillon','en_attente_validation','validee','refusee','modifiee','terminee','annulee') NOT NULL DEFAULT 'brouillon',
  `observation` text DEFAULT NULL,
  `date_creation` datetime NOT NULL DEFAULT current_timestamp()
) ;

--
-- Déchargement des données de la table `affectations`
--

INSERT INTO `affectations` (`id_affectation`, `reference_affectation`, `id_stage`, `id_stagiaire`, `id_service`, `id_encadreur`, `date_debut`, `date_fin`, `objectifs`, `responsabilites`, `propose_par`, `date_proposition`, `valide_par`, `date_validation`, `statut`, `observation`, `date_creation`) VALUES
(1, 'AFF-2026-0001', 1, 5, 1, 4, '2026-09-01', '2026-11-30', 'Participer au développement des applications internes.', 'Coder, tester et documenter.', 3, '2026-08-20 09:00:00', 2, '2026-08-22 11:00:00', 'modifiee', NULL, '2026-11-25 08:36:27'),
(2, 'AFF-2026-0002', 1, 5, 2, 4, '2026-09-01', '2026-11-30', 'Suivi du projet web', NULL, 3, '2026-11-25 09:22:37', 2, '2026-11-25 09:22:37', 'validee', 'Affectation valid�e', '2026-11-25 09:22:37');

-- --------------------------------------------------------

--
-- Structure de la table `demandes_stage`
--

CREATE TABLE `demandes_stage` (
  `id_demande` int(10) UNSIGNED NOT NULL,
  `id_utilisateur` int(10) UNSIGNED NOT NULL,
  `reference_demande` varchar(30) NOT NULL,
  `institution_origine` varchar(200) NOT NULL,
  `faculte` varchar(150) DEFAULT NULL,
  `departement` varchar(150) DEFAULT NULL,
  `filiere` varchar(150) DEFAULT NULL,
  `niveau_etude` varchar(50) NOT NULL,
  `annee_academique` varchar(20) NOT NULL,
  `diplome_prepare` varchar(150) DEFAULT NULL,
  `type_stage` varchar(80) NOT NULL,
  `domaine` varchar(150) NOT NULL,
  `objectifs` text DEFAULT NULL,
  `motivation` text DEFAULT NULL,
  `service_souhaite` int(10) UNSIGNED DEFAULT NULL,
  `date_debut_souhaitee` date NOT NULL,
  `date_fin_souhaitee` date NOT NULL,
  `duree_souhaitee` int(10) UNSIGNED DEFAULT NULL,
  `date_soumission` datetime DEFAULT NULL,
  `statut` enum('brouillon','soumise','incomplete','en_cours_examen','complement_demande','avis_favorable','avis_defavorable','approuvee','refusee','annulee') NOT NULL DEFAULT 'brouillon',
  `avis_responsable` enum('favorable','defavorable') DEFAULT NULL,
  `observation_responsable` text DEFAULT NULL,
  `id_responsable` int(10) UNSIGNED DEFAULT NULL,
  `date_avis` datetime DEFAULT NULL,
  `decision_directeur` enum('approuvee','refusee') DEFAULT NULL,
  `id_directeur` int(10) UNSIGNED DEFAULT NULL,
  `date_decision` datetime DEFAULT NULL,
  `observation` text DEFAULT NULL,
  `date_creation` datetime NOT NULL DEFAULT current_timestamp(),
  `date_modification` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- Déchargement des données de la table `demandes_stage`
--

INSERT INTO `demandes_stage` (`id_demande`, `id_utilisateur`, `reference_demande`, `institution_origine`, `faculte`, `departement`, `filiere`, `niveau_etude`, `annee_academique`, `diplome_prepare`, `type_stage`, `domaine`, `objectifs`, `motivation`, `service_souhaite`, `date_debut_souhaitee`, `date_fin_souhaitee`, `duree_souhaitee`, `date_soumission`, `statut`, `avis_responsable`, `observation_responsable`, `id_responsable`, `date_avis`, `decision_directeur`, `id_directeur`, `date_decision`, `observation`, `date_creation`, `date_modification`) VALUES
(1, 5, 'DEM-2026-0001', 'Université du Lac Tanganyika', 'Sciences et Technologies', 'Informatique', 'Génie logiciel', 'Licence 3', '2025-2026', 'Licence en informatique', 'Stage académique', 'Développement web', 'Appliquer mes connaissances en développement web.', 'Je souhaite acquérir une expérience professionnelle.', 1, '2026-09-01', '2026-11-30', 90, '2026-07-10 09:00:00', 'approuvee', 'favorable', 'Dossier complet, profil adapté.', 3, '2026-07-12 10:00:00', 'approuvee', 2, '2026-07-14 15:30:00', 'Demande acceptée.', '2026-11-25 08:36:26', '2026-11-25 08:36:26'),
(2, 6, 'DEM-2026-0002', 'Université de Bujumbura', 'Économie et Gestion', 'Comptabilité', 'Finance', 'Master 1', '2025-2026', 'Master en finance', 'Stage académique', 'Comptabilité', 'Découvrir la comptabilité institutionnelle.', 'Intérêt pour la gestion financière.', 3, '2026-10-01', '2026-12-15', 75, '2026-11-20 14:00:00', 'soumise', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-25 08:36:26', '2026-11-25 08:36:26'),
(3, 6, 'DEM-2026-0003', 'Universit� du Burundi', NULL, NULL, NULL, 'Licence 3', '2026-2027', NULL, 'Stage acad�mique', 'R�seaux et Syst�mes', NULL, NULL, 1, '2027-01-10', '2027-03-10', 60, '2026-11-25 09:12:37', 'approuvee', 'favorable', 'Dossier conforme', 3, '2026-11-25 09:12:37', 'approuvee', 2, '2026-11-25 09:12:37', 'Approuv� pour cr�ation de stage', '2026-11-25 09:12:37', '2026-11-25 09:12:37');

-- --------------------------------------------------------

--
-- Structure de la table `documents`
--

CREATE TABLE `documents` (
  `id_document` int(10) UNSIGNED NOT NULL,
  `id_utilisateur` int(10) UNSIGNED NOT NULL,
  `id_demande` int(10) UNSIGNED DEFAULT NULL,
  `id_stage` int(10) UNSIGNED DEFAULT NULL,
  `id_mouvement` int(10) UNSIGNED DEFAULT NULL,
  `id_activite` int(10) UNSIGNED DEFAULT NULL,
  `type_document` enum('cv','lettre_demande','lettre_recommandation','carte_etudiant','attestation_frequentation','document_administratif','rapport_quotidien','rapport_hebdomadaire','rapport_mensuel','rapport_final','document_mouvement','document_evaluation','autre') NOT NULL,
  `nom_fichier` varchar(255) NOT NULL,
  `chemin_fichier` varchar(500) NOT NULL,
  `extension` varchar(10) NOT NULL,
  `taille` int(10) UNSIGNED NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `date_depot` datetime NOT NULL DEFAULT current_timestamp(),
  `statut` enum('depose','valide','refuse','remplace') NOT NULL DEFAULT 'depose'
) ;

--
-- Déchargement des données de la table `documents`
--

INSERT INTO `documents` (`id_document`, `id_utilisateur`, `id_demande`, `id_stage`, `id_mouvement`, `id_activite`, `type_document`, `nom_fichier`, `chemin_fichier`, `extension`, `taille`, `description`, `date_depot`, `statut`) VALUES
(1, 5, 1, 1, NULL, NULL, 'cv', 'cv_aline_uwimana.pdf', 'serveur/fichiers_televerses/demandes/cv_aline_uwimana.pdf', 'pdf', 245760, 'Curriculum vitae de la candidate', '2026-11-25 08:36:27', 'valide'),
(2, 5, 1, 1, NULL, 3, 'rapport_mensuel', 'rapport_septembre_aline.pdf', 'serveur/fichiers_televerses/rapports/rapport_septembre_aline.pdf', 'pdf', 512000, 'Rapport mensuel de septembre 2026', '2026-11-25 08:36:27', 'valide');

-- --------------------------------------------------------

--
-- Structure de la table `historique_actions`
--

CREATE TABLE `historique_actions` (
  `id_historique` bigint(20) UNSIGNED NOT NULL,
  `id_utilisateur` int(10) UNSIGNED DEFAULT NULL,
  `type_action` varchar(60) NOT NULL,
  `table_concernee` varchar(60) DEFAULT NULL,
  `id_enregistrement` int(10) UNSIGNED DEFAULT NULL,
  `description` varchar(500) DEFAULT NULL,
  `anciennes_valeurs` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`anciennes_valeurs`)),
  `nouvelles_valeurs` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`nouvelles_valeurs`)),
  `adresse_ip` varchar(45) DEFAULT NULL,
  `date_action` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `historique_actions`
--

INSERT INTO `historique_actions` (`id_historique`, `id_utilisateur`, `type_action`, `table_concernee`, `id_enregistrement`, `description`, `anciennes_valeurs`, `nouvelles_valeurs`, `adresse_ip`, `date_action`) VALUES
(1, 2, 'DECISION_DEMANDE', 'demandes_stage', 1, 'Approbation de la demande DEM-2026-0001 par le directeur', '{\"statut\": \"avis_favorable\"}', '{\"statut\": \"approuvee\", \"decision_directeur\": \"approuvee\"}', '127.0.0.1', '2026-11-25 08:36:27'),
(2, 2, 'VALIDATION_AFFECTATION', 'affectations', 1, 'Validation de l\'affectation AFF-2026-0001', '{\"statut\": \"en_attente_validation\"}', '{\"statut\": \"validee\"}', '127.0.0.1', '2026-11-25 08:36:27'),
(3, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 08:59:10'),
(4, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 09:04:38'),
(5, 1, 'CREATION_SERVICE', 'services', 4, 'Création du service AUDIT - Audit Interne', NULL, '{\"id_service\":4,\"code_service\":\"AUDIT\",\"nom_service\":\"Audit Interne\",\"description\":null,\"localisation\":\"B�timent C\",\"responsable_service\":null,\"statut\":\"actif\",\"date_creation\":\"2026-11-25T07:04:38.000Z\"}', '::1', '2026-11-25 09:04:38'),
(6, 1, 'SUPPRESSION_SERVICE', 'services', 4, 'Suppression du service AUDIT - Audit Interne', '{\"id_service\":4,\"code_service\":\"AUDIT\",\"nom_service\":\"Audit Interne\",\"description\":null,\"localisation\":\"B�timent C\",\"responsable_service\":null,\"statut\":\"actif\",\"date_creation\":\"2026-11-25T07:04:38.000Z\"}', NULL, '::1', '2026-11-25 09:04:38'),
(7, 5, 'CONNEXION_REUSSIE', 'utilisateurs', 5, 'Connexion de stagiaire@institution.test (rôle: stagiaire)', NULL, NULL, '::1', '2026-11-25 09:04:39'),
(8, 6, 'CONNEXION_REUSSIE', 'utilisateurs', 6, 'Connexion de candidat@institution.test (rôle: stagiaire)', NULL, NULL, '::1', '2026-11-25 09:12:36'),
(9, 3, 'CONNEXION_REUSSIE', 'utilisateurs', 3, 'Connexion de responsable@institution.test (rôle: responsable_stage)', NULL, NULL, '::1', '2026-11-25 09:12:36'),
(10, 2, 'CONNEXION_REUSSIE', 'utilisateurs', 2, 'Connexion de directeur@institution.test (rôle: directeur)', NULL, NULL, '::1', '2026-11-25 09:12:37'),
(11, 6, 'CREATION_DEMANDE', 'demandes_stage', 3, 'Création du brouillon de demande DEM-2026-0003', NULL, '{\"reference_demande\":\"DEM-2026-0003\",\"statut\":\"brouillon\"}', '::1', '2026-11-25 09:12:37'),
(12, 6, 'SOUMISSION_DEMANDE', 'demandes_stage', 3, 'Soumission de la demande DEM-2026-0003', '{\"statut\":\"brouillon\"}', '{\"statut\":\"soumise\"}', '::1', '2026-11-25 09:12:37'),
(13, 3, 'AVIS_RESPONSABLE_DEMANDE', 'demandes_stage', 3, 'Examen/avis (avis_favorable) sur la demande DEM-2026-0003', '{\"statut\":\"soumise\"}', '{\"statut\":\"avis_favorable\",\"avis_responsable\":\"favorable\",\"observation_responsable\":\"Dossier conforme\"}', '::1', '2026-11-25 09:12:37'),
(14, 2, 'DECISION_DEMANDE', 'demandes_stage', 3, 'Décision du directeur (approuvee) sur la demande DEM-2026-0003', '{\"statut\":\"avis_favorable\"}', '{\"statut\":\"approuvee\",\"decision_directeur\":\"approuvee\",\"observation\":\"Approuv� pour cr�ation de stage\"}', '::1', '2026-11-25 09:12:37'),
(15, 3, 'CONNEXION_REUSSIE', 'utilisateurs', 3, 'Connexion de responsable@institution.test (rôle: responsable_stage)', NULL, NULL, '::1', '2026-11-25 09:22:36'),
(16, 2, 'CONNEXION_REUSSIE', 'utilisateurs', 2, 'Connexion de directeur@institution.test (rôle: directeur)', NULL, NULL, '::1', '2026-11-25 09:22:37'),
(17, 3, 'PROPOSITION_AFFECTATION', 'affectations', 2, 'Création de l\'affectation AFF-2026-0002 pour le stage STG-2026-0001', NULL, '{\"reference_affectation\":\"AFF-2026-0002\",\"statut\":\"en_attente_validation\",\"id_service\":1,\"id_encadreur\":4}', '::1', '2026-11-25 09:22:37'),
(18, 2, 'VALIDATION_AFFECTATION', 'affectations', 2, 'Validation de l\'affectation AFF-2026-0002 par le directeur', '{\"statut\":\"en_attente_validation\"}', '{\"statut\":\"validee\",\"observation\":\"Affectation valid�e\"}', '::1', '2026-11-25 09:22:37'),
(19, 3, 'PROPOSITION_MOUVEMENT', 'mouvements', 2, 'Proposition du mouvement MVT-2026-0002 (changement_service)', NULL, '{\"reference_mouvement\":\"MVT-2026-0002\",\"type_mouvement\":\"changement_service\",\"statut\":\"en_attente_validation\"}', '::1', '2026-11-25 09:22:37'),
(20, 2, 'VALIDATION_MOUVEMENT', 'mouvements', 2, 'Validation du mouvement MVT-2026-0002 (changement_service)', '{\"statut\":\"en_attente_validation\"}', '{\"statut\":\"valide\",\"observation\":\"Valid�\"}', '::1', '2026-11-25 09:22:37'),
(21, 5, 'CONNEXION_REUSSIE', 'utilisateurs', 5, 'Connexion de stagiaire@institution.test (rôle: stagiaire)', NULL, NULL, '::1', '2026-11-25 09:34:23'),
(22, 2, 'CONNEXION_REUSSIE', 'utilisateurs', 2, 'Connexion de directeur@institution.test (rôle: directeur)', NULL, NULL, '::1', '2026-11-25 09:34:23'),
(23, 5, 'CONNEXION_REUSSIE', 'utilisateurs', 5, 'Connexion de stagiaire@institution.test (rôle: stagiaire)', NULL, NULL, '::1', '2026-11-25 09:38:43'),
(24, 5, 'CREATION_ACTIVITE', 'activites', 4, 'Création de l\'enregistrement \"Rapport semaine 1 - Int�gration API\"', NULL, '{\"titre\":\"Rapport semaine 1 - Int�gration API\",\"type_enregistrement\":\"rapport\"}', NULL, '2026-11-25 09:38:43'),
(25, NULL, 'CONNEXION_ECHOUEE', 'utilisateurs', NULL, 'Tentative de connexion avec un email inconnu : syldiusinfo@gmail.com', NULL, '{\"email\":\"syldiusinfo@gmail.com\"}', '::1', '2026-11-25 09:49:06'),
(26, 2, 'CONNEXION_REUSSIE', 'utilisateurs', 2, 'Connexion de directeur@institution.test (rôle: directeur)', NULL, NULL, '::1', '2026-11-25 09:51:14'),
(27, 4, 'CONNEXION_REUSSIE', 'utilisateurs', 4, 'Connexion de encadreur@institution.test (rôle: encadreur)', NULL, NULL, '::1', '2026-11-25 09:53:12'),
(28, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 09:53:29'),
(29, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 09:55:06'),
(30, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 09:57:46'),
(31, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 09:59:29'),
(32, 5, 'CONNEXION_REUSSIE', 'utilisateurs', 5, 'Connexion de stagiaire@institution.test (rôle: stagiaire)', NULL, NULL, '::1', '2026-11-25 10:02:12'),
(33, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 10:04:20'),
(34, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 10:14:43'),
(35, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 10:16:30'),
(36, 5, 'CONNEXION_REUSSIE', 'utilisateurs', 5, 'Connexion de stagiaire@institution.test (rôle: stagiaire)', NULL, NULL, '::1', '2026-11-25 10:19:23'),
(37, 2, 'CONNEXION_REUSSIE', 'utilisateurs', 2, 'Connexion de directeur@institution.test (rôle: directeur)', NULL, NULL, '::1', '2026-11-25 10:20:16'),
(38, 5, 'CONNEXION_REUSSIE', 'utilisateurs', 5, 'Connexion de stagiaire@institution.test (rôle: stagiaire)', NULL, NULL, '::1', '2026-11-25 10:26:48'),
(39, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 10:27:03'),
(40, 2, 'CONNEXION_REUSSIE', 'utilisateurs', 2, 'Connexion de directeur@institution.test (rôle: directeur)', NULL, NULL, '::1', '2026-11-25 10:28:34'),
(41, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 10:32:39'),
(42, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 11:32:01'),
(43, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 11:32:04'),
(44, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 11:32:05'),
(45, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 11:32:06'),
(46, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 11:32:08'),
(47, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 11:32:09'),
(48, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 11:32:10'),
(49, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 11:34:55'),
(50, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 11:34:56'),
(51, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 11:34:57'),
(52, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 11:34:58'),
(53, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 11:34:59'),
(54, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 11:34:59'),
(55, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 11:35:00'),
(56, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 11:35:01'),
(57, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 11:35:02'),
(58, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 11:40:05'),
(59, 5, 'CONNEXION_REUSSIE', 'utilisateurs', 5, 'Connexion de stagiaire@institution.test (rôle: stagiaire)', NULL, NULL, '::1', '2026-11-25 11:44:19'),
(60, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 11:54:36'),
(61, 5, 'CONNEXION_REUSSIE', 'utilisateurs', 5, 'Connexion de stagiaire@institution.test (rôle: stagiaire)', NULL, NULL, '::1', '2026-11-25 12:06:07'),
(62, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 12:18:43'),
(63, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 14:20:00'),
(64, 5, 'CONNEXION_REUSSIE', 'utilisateurs', 5, 'Connexion de stagiaire@institution.test (rôle: stagiaire)', NULL, NULL, '::1', '2026-11-25 14:33:12'),
(65, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 14:40:30'),
(66, 1, 'CONNEXION_REUSSIE', 'utilisateurs', 1, 'Connexion de admin@institution.test (rôle: admin)', NULL, NULL, '::1', '2026-11-25 14:47:47');

-- --------------------------------------------------------

--
-- Structure de la table `mouvements`
--

CREATE TABLE `mouvements` (
  `id_mouvement` int(10) UNSIGNED NOT NULL,
  `reference_mouvement` varchar(30) NOT NULL,
  `id_stage` int(10) UNSIGNED NOT NULL,
  `id_stagiaire` int(10) UNSIGNED NOT NULL,
  `id_affectation` int(10) UNSIGNED DEFAULT NULL,
  `type_mouvement` enum('affectation_initiale','changement_service','changement_encadreur','transfert_temporaire','transfert_definitif','deplacement_temporaire','suspension','reprise','prolongation','fin_anticipee','fin_normale','annulation_affectation') NOT NULL,
  `ancien_service` int(10) UNSIGNED DEFAULT NULL,
  `nouveau_service` int(10) UNSIGNED DEFAULT NULL,
  `ancien_encadreur` int(10) UNSIGNED DEFAULT NULL,
  `nouvel_encadreur` int(10) UNSIGNED DEFAULT NULL,
  `date_mouvement` date NOT NULL,
  `date_effet` date NOT NULL,
  `nouvelle_date_fin` date DEFAULT NULL,
  `motif` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `demande_par` int(10) UNSIGNED NOT NULL,
  `valide_par` int(10) UNSIGNED DEFAULT NULL,
  `date_validation` datetime DEFAULT NULL,
  `statut` enum('propose','en_attente_validation','valide','refuse','annule') NOT NULL DEFAULT 'propose',
  `observation` text DEFAULT NULL,
  `date_creation` datetime NOT NULL DEFAULT current_timestamp()
) ;

--
-- Déchargement des données de la table `mouvements`
--

INSERT INTO `mouvements` (`id_mouvement`, `reference_mouvement`, `id_stage`, `id_stagiaire`, `id_affectation`, `type_mouvement`, `ancien_service`, `nouveau_service`, `ancien_encadreur`, `nouvel_encadreur`, `date_mouvement`, `date_effet`, `nouvelle_date_fin`, `motif`, `description`, `demande_par`, `valide_par`, `date_validation`, `statut`, `observation`, `date_creation`) VALUES
(1, 'MVT-2026-0001', 1, 5, 1, 'affectation_initiale', NULL, 1, NULL, 4, '2026-09-01', '2026-09-01', NULL, 'Affectation initiale du stagiaire', 'Premier mouvement après validation de l\'affectation.', 3, 2, '2026-08-22 11:00:00', 'valide', NULL, '2026-11-25 08:36:27'),
(2, 'MVT-2026-0002', 1, 5, 2, 'changement_service', 1, 2, 4, NULL, '2026-10-01', '2026-10-05', NULL, 'Renfort temporaire RH', NULL, 3, 2, '2026-11-25 09:22:37', 'valide', 'Valid�', '2026-11-25 09:22:37');

-- --------------------------------------------------------

--
-- Structure de la table `notifications`
--

CREATE TABLE `notifications` (
  `id_notification` int(10) UNSIGNED NOT NULL,
  `id_destinataire` int(10) UNSIGNED NOT NULL,
  `titre` varchar(200) NOT NULL,
  `message` text NOT NULL,
  `type_notification` varchar(50) NOT NULL,
  `reference_type` varchar(50) DEFAULT NULL,
  `reference_id` int(10) UNSIGNED DEFAULT NULL,
  `lu` tinyint(1) NOT NULL DEFAULT 0,
  `date_creation` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `notifications`
--

INSERT INTO `notifications` (`id_notification`, `id_destinataire`, `titre`, `message`, `type_notification`, `reference_type`, `reference_id`, `lu`, `date_creation`) VALUES
(1, 3, 'Nouvelle demande de stage soumise', 'La demande DEM-2026-0002 a été soumise par Jean Ndayisenga.', 'soumission_demande', 'demande', 2, 0, '2026-11-25 08:36:27'),
(2, 5, 'Affectation validée', 'Votre affectation AFF-2026-0001 au Service Informatique est validée.', 'affectation_validee', 'affectation', 1, 1, '2026-11-25 08:36:27'),
(3, 5, 'Évaluation périodique publiée', 'Votre évaluation périodique du 2026-09-30 est disponible.', 'publication_evaluation', 'suivi', 3, 0, '2026-11-25 08:36:27'),
(4, 3, 'Nouvelle demande de stage soumise', 'La demande DEM-2026-0003 de Jean Ndayisenga a été soumise pour examen.', 'soumission_demande', 'demande', 3, 0, '2026-11-25 09:12:37'),
(5, 6, 'Mise à jour de votre demande de stage', 'Votre demande DEM-2026-0003 est passée au statut : avis_favorable.', 'avis_responsable', 'demande', 3, 0, '2026-11-25 09:12:37'),
(6, 2, 'Demande de stage transmise pour décision', 'La demande DEM-2026-0003 a reçu un avis_favorable et attend votre décision.', 'avis_responsable', 'demande', 3, 1, '2026-11-25 09:12:37'),
(7, 6, 'Demande de stage approuvée', 'Félicitations ! Votre demande DEM-2026-0003 a été approuvée par la direction.', 'decision_directeur', 'demande', 3, 0, '2026-11-25 09:12:37'),
(8, 3, 'Décision du directeur : approuvee', 'La demande DEM-2026-0003 a été approuvee par le directeur.', 'decision_directeur', 'demande', 3, 0, '2026-11-25 09:12:37'),
(9, 2, 'Nouvelle proposition d\'affectation à valider', 'L\'affectation AFF-2026-0002 pour le stage STG-2026-0001 est en attente de validation.', 'affectation_proposee', 'affectation', 2, 1, '2026-11-25 09:22:37'),
(10, 5, 'Affectation validée', 'Votre affectation AFF-2026-0002 au service \"Service Informatique\" avec Patrick Hakizimana est active.', 'affectation_validee', 'affectation', 2, 0, '2026-11-25 09:22:37'),
(11, 4, 'Nouveau stagiaire affecté', 'Le stagiaire Aline Uwimana (STG-2026-0001) vous a été affecté (AFF-2026-0002).', 'affectation_validee', 'affectation', 2, 0, '2026-11-25 09:22:37'),
(12, 2, 'Nouveau mouvement à valider', 'Le mouvement MVT-2026-0002 (changement_service) pour le stage STG-2026-0001 nécessite votre validation.', 'mouvement', 'mouvement', 2, 1, '2026-11-25 09:22:37'),
(13, 5, 'Mouvement validé', 'Le mouvement MVT-2026-0002 (changement_service) a été validé avec effet le Mon Oct 05 2026 00:00:00 GMT+0200 (heure normale d’Afrique méridionale).', 'mouvement', 'mouvement', 2, 0, '2026-11-25 09:22:37'),
(14, 3, 'Mouvement validé', 'Le mouvement MVT-2026-0002 (changement_service) a été validé avec effet le Mon Oct 05 2026 00:00:00 GMT+0200 (heure normale d’Afrique méridionale).', 'mouvement', 'mouvement', 2, 0, '2026-11-25 09:22:37'),
(15, 4, 'Mouvement validé', 'Le mouvement MVT-2026-0002 (changement_service) a été validé avec effet le Mon Oct 05 2026 00:00:00 GMT+0200 (heure normale d’Afrique méridionale).', 'mouvement', 'mouvement', 2, 0, '2026-11-25 09:22:37'),
(16, 4, 'Nouvelle activité / rapport soumis', 'Aline Uwimana a enregistré : \"Rapport semaine 1 - Int�gration API\".', 'rapport_soumis', 'activite', 4, 0, '2026-11-25 09:38:43');

-- --------------------------------------------------------

--
-- Structure de la table `parametres`
--

CREATE TABLE `parametres` (
  `id_parametre` int(10) UNSIGNED NOT NULL,
  `id_utilisateur` int(10) UNSIGNED DEFAULT NULL,
  `categorie` varchar(50) NOT NULL,
  `cle_parametre` varchar(100) NOT NULL,
  `valeur_parametre` text DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `date_modification` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `portee` int(10) UNSIGNED GENERATED ALWAYS AS (ifnull(`id_utilisateur`,0)) STORED
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `parametres`
--

INSERT INTO `parametres` (`id_parametre`, `id_utilisateur`, `categorie`, `cle_parametre`, `valeur_parametre`, `description`, `date_modification`) VALUES
(1, NULL, 'institution', 'nom_institution', 'Institution Publique Exemple', 'Nom officiel de l\'institution', '2026-11-25 08:36:27'),
(2, NULL, 'general', 'langue_defaut', 'fr', 'Langue par défaut (fr, en, sw)', '2026-11-25 08:36:27'),
(3, NULL, 'general', 'theme_defaut', 'bleu_professionnel', 'Thème par défaut', '2026-11-25 08:36:27'),
(4, NULL, 'general', 'mode_defaut', 'clair', 'Mode par défaut (clair, sombre, auto)', '2026-11-25 08:36:27'),
(5, NULL, 'fichiers', 'taille_max_fichier_mo', '10', 'Taille maximale des fichiers en Mo', '2026-11-25 08:36:27'),
(6, NULL, 'fichiers', 'extensions_autorisees', 'pdf,doc,docx,jpg,jpeg,png', 'Extensions autorisées', '2026-11-25 08:36:27'),
(7, NULL, 'stages', 'duree_stage_defaut_jours', '90', 'Durée par défaut d\'un stage en jours', '2026-11-25 08:36:27'),
(8, 5, 'preferences', 'langue_preferee', 'fr', 'Langue préférée du stagiaire #5', '2026-11-25 08:36:27'),
(9, 5, 'preferences', 'theme_prefere', 'bleu_professionnel', 'Thème préféré du stagiaire #5', '2026-11-25 08:36:27');

-- --------------------------------------------------------

--
-- Structure de la table `presences_evaluations`
--

CREATE TABLE `presences_evaluations` (
  `id_suivi` int(10) UNSIGNED NOT NULL,
  `id_stage` int(10) UNSIGNED NOT NULL,
  `id_stagiaire` int(10) UNSIGNED NOT NULL,
  `id_encadreur` int(10) UNSIGNED DEFAULT NULL,
  `type_enregistrement` enum('presence','evaluation') NOT NULL,
  `date_suivi` date NOT NULL,
  `heure_arrivee` time DEFAULT NULL,
  `heure_depart` time DEFAULT NULL,
  `statut_presence` enum('present','absent','retard','absence_justifiee') DEFAULT NULL,
  `motif_absence` varchar(255) DEFAULT NULL,
  `type_evaluation` enum('periodique','finale') DEFAULT NULL,
  `ponctualite` decimal(4,2) DEFAULT NULL,
  `assiduite` decimal(4,2) DEFAULT NULL,
  `discipline` decimal(4,2) DEFAULT NULL,
  `adaptation` decimal(4,2) DEFAULT NULL,
  `qualite_travail` decimal(4,2) DEFAULT NULL,
  `participation` decimal(4,2) DEFAULT NULL,
  `competences_techniques` decimal(4,2) DEFAULT NULL,
  `communication` decimal(4,2) DEFAULT NULL,
  `esprit_equipe` decimal(4,2) DEFAULT NULL,
  `autonomie` decimal(4,2) DEFAULT NULL,
  `respect_consignes` decimal(4,2) DEFAULT NULL,
  `note_globale` decimal(4,2) DEFAULT NULL,
  `appreciation` varchar(100) DEFAULT NULL,
  `points_forts` text DEFAULT NULL,
  `points_amelioration` text DEFAULT NULL,
  `recommandations` text DEFAULT NULL,
  `publie` tinyint(1) NOT NULL DEFAULT 0,
  `date_publication` datetime DEFAULT NULL,
  `observation` text DEFAULT NULL,
  `enregistre_par` int(10) UNSIGNED NOT NULL,
  `date_creation` datetime NOT NULL DEFAULT current_timestamp(),
  `cle_presence` varchar(40) GENERATED ALWAYS AS (case when `type_enregistrement` = 'presence' then concat(`id_stage`,'#',`date_suivi`) else NULL end) STORED
) ;

--
-- Déchargement des données de la table `presences_evaluations`
--

INSERT INTO `presences_evaluations` (`id_suivi`, `id_stage`, `id_stagiaire`, `id_encadreur`, `type_enregistrement`, `date_suivi`, `heure_arrivee`, `heure_depart`, `statut_presence`, `motif_absence`, `type_evaluation`, `ponctualite`, `assiduite`, `discipline`, `adaptation`, `qualite_travail`, `participation`, `competences_techniques`, `communication`, `esprit_equipe`, `autonomie`, `respect_consignes`, `note_globale`, `appreciation`, `points_forts`, `points_amelioration`, `recommandations`, `publie`, `date_publication`, `observation`, `enregistre_par`, `date_creation`) VALUES
(1, 1, 5, 4, 'presence', '2026-09-01', '08:02:00', '17:00:00', 'present', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, 'Arrivée à l\'heure pour le démarrage du stage.', 4, '2026-11-25 08:36:27'),
(2, 1, 5, 4, 'presence', '2026-09-02', '08:20:00', '17:05:00', 'retard', 'Embouteillage matinal', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, 'Léger retard signalé.', 4, '2026-11-25 08:36:27'),
(3, 1, 5, 4, 'evaluation', '2026-09-30', NULL, NULL, NULL, NULL, 'periodique', 17.50, 18.00, 18.50, 17.50, 17.00, 17.00, 16.50, 17.50, 18.00, 16.50, 18.00, 17.40, 'Très satisfaisant', 'Sérieux, écoute et régularité dans le travail.', 'Approfondir la gestion des cas limites.', 'Poursuivre sur ce rythme pour le deuxième mois.', 1, '2026-10-02 11:00:00', 'Évaluation périodique publiée.', 4, '2026-11-25 08:36:27');

-- --------------------------------------------------------

--
-- Structure de la table `services`
--

CREATE TABLE `services` (
  `id_service` int(10) UNSIGNED NOT NULL,
  `code_service` varchar(30) NOT NULL,
  `nom_service` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `localisation` varchar(150) DEFAULT NULL,
  `responsable_service` varchar(150) DEFAULT NULL,
  `statut` enum('actif','inactif') NOT NULL DEFAULT 'actif',
  `date_creation` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `services`
--

INSERT INTO `services` (`id_service`, `code_service`, `nom_service`, `description`, `localisation`, `responsable_service`, `statut`, `date_creation`) VALUES
(1, 'INFO', 'Service Informatique', 'Gestion du système d\'information et du réseau', 'Bâtiment A, 2e étage', NULL, 'actif', '2026-11-25 08:36:26'),
(2, 'RH', 'Ressources Humaines', 'Gestion du personnel et des carrières', 'Bâtiment B, RDC', NULL, 'actif', '2026-11-25 08:36:26'),
(3, 'COMPT', 'Comptabilité et Finances', 'Gestion budgétaire et comptable', 'Bâtiment B, 1er étage', NULL, 'actif', '2026-11-25 08:36:26');

-- --------------------------------------------------------

--
-- Structure de la table `stages`
--

CREATE TABLE `stages` (
  `id_stage` int(10) UNSIGNED NOT NULL,
  `id_demande` int(10) UNSIGNED NOT NULL,
  `id_stagiaire` int(10) UNSIGNED NOT NULL,
  `reference_stage` varchar(30) NOT NULL,
  `type_stage` varchar(80) NOT NULL,
  `domaine` varchar(150) NOT NULL,
  `objectifs` text DEFAULT NULL,
  `date_debut` date NOT NULL,
  `date_fin_prevue` date NOT NULL,
  `date_fin_reelle` date DEFAULT NULL,
  `duree` int(10) UNSIGNED DEFAULT NULL,
  `statut` enum('en_attente_affectation','accepte','en_cours','suspendu','termine','prolonge','annule') NOT NULL DEFAULT 'en_attente_affectation',
  `observations` text DEFAULT NULL,
  `date_creation` datetime NOT NULL DEFAULT current_timestamp()
) ;

--
-- Déchargement des données de la table `stages`
--

INSERT INTO `stages` (`id_stage`, `id_demande`, `id_stagiaire`, `reference_stage`, `type_stage`, `domaine`, `objectifs`, `date_debut`, `date_fin_prevue`, `date_fin_reelle`, `duree`, `statut`, `observations`, `date_creation`) VALUES
(1, 1, 5, 'STG-2026-0001', 'Stage académique', 'Développement web', 'Développer un module web pour l\'institution.', '2026-09-01', '2026-11-30', NULL, 90, 'en_cours', NULL, '2026-11-25 08:36:27');

-- --------------------------------------------------------

--
-- Structure de la table `utilisateurs`
--

CREATE TABLE `utilisateurs` (
  `id_utilisateur` int(10) UNSIGNED NOT NULL,
  `nom` varchar(100) NOT NULL,
  `prenom` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `telephone` varchar(30) DEFAULT NULL,
  `mot_de_passe` varchar(255) NOT NULL,
  `role` enum('admin','directeur','responsable_stage','encadreur','stagiaire') NOT NULL DEFAULT 'stagiaire',
  `photo` varchar(255) DEFAULT NULL,
  `adresse` varchar(255) DEFAULT NULL,
  `ville_province` varchar(100) DEFAULT NULL,
  `sexe` enum('M','F') DEFAULT NULL,
  `date_naissance` date DEFAULT NULL,
  `statut_compte` enum('actif','inactif') NOT NULL DEFAULT 'actif',
  `jeton_reinitialisation` varchar(255) DEFAULT NULL,
  `expiration_jeton` datetime DEFAULT NULL,
  `derniere_connexion` datetime DEFAULT NULL,
  `date_creation` datetime NOT NULL DEFAULT current_timestamp()
) ;

--
-- Déchargement des données de la table `utilisateurs`
--

INSERT INTO `utilisateurs` (`id_utilisateur`, `nom`, `prenom`, `email`, `telephone`, `mot_de_passe`, `role`, `photo`, `adresse`, `ville_province`, `sexe`, `date_naissance`, `statut_compte`, `jeton_reinitialisation`, `expiration_jeton`, `derniere_connexion`, `date_creation`) VALUES
(1, 'Administrateur', 'Système', 'admin@institution.test', '+25779000001', '$2b$10$MS7kDkvpFX.5hUp.9gy95uy5I88UbTsUDDOxGLup7a6F3mhi/155S', 'admin', NULL, 'Avenue de l\'Université', 'Bujumbura', 'M', NULL, 'actif', NULL, NULL, '2026-11-25 14:47:47', '2026-11-25 08:36:26'),
(2, 'Niyonzima', 'Claude', 'directeur@institution.test', '+25779000002', '$2b$10$MS7kDkvpFX.5hUp.9gy95uy5I88UbTsUDDOxGLup7a6F3mhi/155S', 'directeur', NULL, 'Boulevard du 28 Novembre', 'Bujumbura', 'M', NULL, 'actif', NULL, NULL, '2026-11-25 10:28:34', '2026-11-25 08:36:26'),
(3, 'Irakoze', 'Sandrine', 'responsable@institution.test', '+25779000003', '$2b$10$MS7kDkvpFX.5hUp.9gy95uy5I88UbTsUDDOxGLup7a6F3mhi/155S', 'responsable_stage', NULL, 'Quartier Rohero', 'Bujumbura', 'F', NULL, 'actif', NULL, NULL, '2026-11-25 09:22:36', '2026-11-25 08:36:26'),
(4, 'Hakizimana', 'Patrick', 'encadreur@institution.test', '+25779000004', '$2b$10$MS7kDkvpFX.5hUp.9gy95uy5I88UbTsUDDOxGLup7a6F3mhi/155S', 'encadreur', NULL, 'Quartier Kinindo', 'Bujumbura', 'M', NULL, 'actif', NULL, NULL, '2026-11-25 09:53:12', '2026-11-25 08:36:26'),
(5, 'Uwimana', 'Aline', 'stagiaire@institution.test', '+25779000005', '$2b$10$MS7kDkvpFX.5hUp.9gy95uy5I88UbTsUDDOxGLup7a6F3mhi/155S', 'stagiaire', NULL, 'Quartier Musaga', 'Bujumbura', 'F', NULL, 'actif', NULL, NULL, '2026-11-25 14:33:12', '2026-11-25 08:36:26'),
(6, 'Ndayisenga', 'Jean', 'candidat@institution.test', '+25779000006', '$2b$10$MS7kDkvpFX.5hUp.9gy95uy5I88UbTsUDDOxGLup7a6F3mhi/155S', 'stagiaire', NULL, 'Quartier Ngagara', 'Bujumbura', 'M', NULL, 'actif', NULL, NULL, '2026-11-25 09:12:36', '2026-11-25 08:36:26');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `activites`
--
ALTER TABLE `activites`
  ADD PRIMARY KEY (`id_activite`),
  ADD KEY `idx_activites_stage` (`id_stage`),
  ADD KEY `idx_activites_stagiaire` (`id_stagiaire`),
  ADD KEY `idx_activites_encadreur` (`id_encadreur`),
  ADD KEY `idx_activites_type` (`type_enregistrement`),
  ADD KEY `idx_activites_statut` (`statut`),
  ADD KEY `idx_activites_limite` (`date_limite`),
  ADD KEY `fk_act_valide` (`valide_par`);

--
-- Index pour la table `affectations`
--
ALTER TABLE `affectations`
  ADD PRIMARY KEY (`id_affectation`),
  ADD UNIQUE KEY `uq_affectations_reference` (`reference_affectation`),
  ADD KEY `idx_affectations_stage` (`id_stage`),
  ADD KEY `idx_affectations_stagiaire` (`id_stagiaire`),
  ADD KEY `idx_affectations_service` (`id_service`),
  ADD KEY `idx_affectations_encadreur` (`id_encadreur`),
  ADD KEY `idx_affectations_statut` (`statut`),
  ADD KEY `fk_aff_propose` (`propose_par`),
  ADD KEY `fk_aff_valide` (`valide_par`);

--
-- Index pour la table `demandes_stage`
--
ALTER TABLE `demandes_stage`
  ADD PRIMARY KEY (`id_demande`),
  ADD UNIQUE KEY `uq_demandes_reference` (`reference_demande`),
  ADD KEY `idx_demandes_utilisateur` (`id_utilisateur`),
  ADD KEY `idx_demandes_statut` (`statut`),
  ADD KEY `idx_demandes_soumission` (`date_soumission`),
  ADD KEY `fk_demandes_service` (`service_souhaite`),
  ADD KEY `fk_demandes_responsable` (`id_responsable`),
  ADD KEY `fk_demandes_directeur` (`id_directeur`);

--
-- Index pour la table `documents`
--
ALTER TABLE `documents`
  ADD PRIMARY KEY (`id_document`),
  ADD KEY `idx_documents_utilisateur` (`id_utilisateur`),
  ADD KEY `idx_documents_demande` (`id_demande`),
  ADD KEY `idx_documents_stage` (`id_stage`),
  ADD KEY `idx_documents_mouvement` (`id_mouvement`),
  ADD KEY `idx_documents_activite` (`id_activite`),
  ADD KEY `idx_documents_type` (`type_document`);

--
-- Index pour la table `historique_actions`
--
ALTER TABLE `historique_actions`
  ADD PRIMARY KEY (`id_historique`),
  ADD KEY `idx_hist_utilisateur` (`id_utilisateur`),
  ADD KEY `idx_hist_table` (`table_concernee`,`id_enregistrement`),
  ADD KEY `idx_hist_type` (`type_action`),
  ADD KEY `idx_hist_date` (`date_action`);

--
-- Index pour la table `mouvements`
--
ALTER TABLE `mouvements`
  ADD PRIMARY KEY (`id_mouvement`),
  ADD UNIQUE KEY `uq_mouvements_reference` (`reference_mouvement`),
  ADD KEY `idx_mouvements_stage` (`id_stage`),
  ADD KEY `idx_mouvements_stagiaire` (`id_stagiaire`),
  ADD KEY `idx_mouvements_affectation` (`id_affectation`),
  ADD KEY `idx_mouvements_type` (`type_mouvement`),
  ADD KEY `idx_mouvements_statut` (`statut`),
  ADD KEY `idx_mouvements_effet` (`date_effet`),
  ADD KEY `fk_mvt_anc_service` (`ancien_service`),
  ADD KEY `fk_mvt_nv_service` (`nouveau_service`),
  ADD KEY `fk_mvt_anc_enc` (`ancien_encadreur`),
  ADD KEY `fk_mvt_nv_enc` (`nouvel_encadreur`),
  ADD KEY `fk_mvt_demande_par` (`demande_par`),
  ADD KEY `fk_mvt_valide_par` (`valide_par`);

--
-- Index pour la table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id_notification`),
  ADD KEY `idx_notif_destinataire_lu` (`id_destinataire`,`lu`),
  ADD KEY `idx_notif_date` (`date_creation`);

--
-- Index pour la table `parametres`
--
ALTER TABLE `parametres`
  ADD PRIMARY KEY (`id_parametre`),
  ADD UNIQUE KEY `uq_parametres_cle` (`portee`,`categorie`,`cle_parametre`),
  ADD KEY `idx_parametres_utilisateur` (`id_utilisateur`);

--
-- Index pour la table `presences_evaluations`
--
ALTER TABLE `presences_evaluations`
  ADD PRIMARY KEY (`id_suivi`),
  ADD UNIQUE KEY `uq_suivi_presence_jour` (`cle_presence`),
  ADD KEY `idx_suivi_stage` (`id_stage`),
  ADD KEY `idx_suivi_stagiaire` (`id_stagiaire`),
  ADD KEY `idx_suivi_encadreur` (`id_encadreur`),
  ADD KEY `idx_suivi_type` (`type_enregistrement`),
  ADD KEY `idx_suivi_date` (`date_suivi`),
  ADD KEY `fk_suivi_auteur` (`enregistre_par`);

--
-- Index pour la table `services`
--
ALTER TABLE `services`
  ADD PRIMARY KEY (`id_service`),
  ADD UNIQUE KEY `uq_services_code` (`code_service`),
  ADD UNIQUE KEY `uq_services_nom` (`nom_service`),
  ADD KEY `idx_services_statut` (`statut`);

--
-- Index pour la table `stages`
--
ALTER TABLE `stages`
  ADD PRIMARY KEY (`id_stage`),
  ADD UNIQUE KEY `uq_stages_reference` (`reference_stage`),
  ADD UNIQUE KEY `uq_stages_demande` (`id_demande`),
  ADD KEY `idx_stages_stagiaire` (`id_stagiaire`),
  ADD KEY `idx_stages_statut` (`statut`),
  ADD KEY `idx_stages_fin` (`date_fin_prevue`);

--
-- Index pour la table `utilisateurs`
--
ALTER TABLE `utilisateurs`
  ADD PRIMARY KEY (`id_utilisateur`),
  ADD UNIQUE KEY `uq_utilisateurs_email` (`email`),
  ADD KEY `idx_utilisateurs_role` (`role`),
  ADD KEY `idx_utilisateurs_statut` (`statut_compte`),
  ADD KEY `idx_utilisateurs_nom` (`nom`,`prenom`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `activites`
--
ALTER TABLE `activites`
  MODIFY `id_activite` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `affectations`
--
ALTER TABLE `affectations`
  MODIFY `id_affectation` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `demandes_stage`
--
ALTER TABLE `demandes_stage`
  MODIFY `id_demande` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `documents`
--
ALTER TABLE `documents`
  MODIFY `id_document` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `historique_actions`
--
ALTER TABLE `historique_actions`
  MODIFY `id_historique` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=67;

--
-- AUTO_INCREMENT pour la table `mouvements`
--
ALTER TABLE `mouvements`
  MODIFY `id_mouvement` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id_notification` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT pour la table `parametres`
--
ALTER TABLE `parametres`
  MODIFY `id_parametre` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT pour la table `presences_evaluations`
--
ALTER TABLE `presences_evaluations`
  MODIFY `id_suivi` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `services`
--
ALTER TABLE `services`
  MODIFY `id_service` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT pour la table `stages`
--
ALTER TABLE `stages`
  MODIFY `id_stage` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `utilisateurs`
--
ALTER TABLE `utilisateurs`
  MODIFY `id_utilisateur` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `activites`
--
ALTER TABLE `activites`
  ADD CONSTRAINT `fk_act_encadreur` FOREIGN KEY (`id_encadreur`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_act_stage` FOREIGN KEY (`id_stage`) REFERENCES `stages` (`id_stage`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_act_stagiaire` FOREIGN KEY (`id_stagiaire`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_act_valide` FOREIGN KEY (`valide_par`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE;

--
-- Contraintes pour la table `affectations`
--
ALTER TABLE `affectations`
  ADD CONSTRAINT `fk_aff_encadreur` FOREIGN KEY (`id_encadreur`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_aff_propose` FOREIGN KEY (`propose_par`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_aff_service` FOREIGN KEY (`id_service`) REFERENCES `services` (`id_service`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_aff_stage` FOREIGN KEY (`id_stage`) REFERENCES `stages` (`id_stage`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_aff_stagiaire` FOREIGN KEY (`id_stagiaire`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_aff_valide` FOREIGN KEY (`valide_par`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE;

--
-- Contraintes pour la table `demandes_stage`
--
ALTER TABLE `demandes_stage`
  ADD CONSTRAINT `fk_demandes_directeur` FOREIGN KEY (`id_directeur`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_demandes_responsable` FOREIGN KEY (`id_responsable`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_demandes_service` FOREIGN KEY (`service_souhaite`) REFERENCES `services` (`id_service`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_demandes_utilisateur` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE;

--
-- Contraintes pour la table `documents`
--
ALTER TABLE `documents`
  ADD CONSTRAINT `fk_documents_activite` FOREIGN KEY (`id_activite`) REFERENCES `activites` (`id_activite`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_documents_demande` FOREIGN KEY (`id_demande`) REFERENCES `demandes_stage` (`id_demande`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_documents_mouvement` FOREIGN KEY (`id_mouvement`) REFERENCES `mouvements` (`id_mouvement`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_documents_stage` FOREIGN KEY (`id_stage`) REFERENCES `stages` (`id_stage`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_documents_utilisateur` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE;

--
-- Contraintes pour la table `historique_actions`
--
ALTER TABLE `historique_actions`
  ADD CONSTRAINT `fk_hist_utilisateur` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE;

--
-- Contraintes pour la table `mouvements`
--
ALTER TABLE `mouvements`
  ADD CONSTRAINT `fk_mvt_affectation` FOREIGN KEY (`id_affectation`) REFERENCES `affectations` (`id_affectation`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_mvt_anc_enc` FOREIGN KEY (`ancien_encadreur`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_mvt_anc_service` FOREIGN KEY (`ancien_service`) REFERENCES `services` (`id_service`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_mvt_demande_par` FOREIGN KEY (`demande_par`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_mvt_nv_enc` FOREIGN KEY (`nouvel_encadreur`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_mvt_nv_service` FOREIGN KEY (`nouveau_service`) REFERENCES `services` (`id_service`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_mvt_stage` FOREIGN KEY (`id_stage`) REFERENCES `stages` (`id_stage`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_mvt_stagiaire` FOREIGN KEY (`id_stagiaire`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_mvt_valide_par` FOREIGN KEY (`valide_par`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE;

--
-- Contraintes pour la table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `fk_notif_destinataire` FOREIGN KEY (`id_destinataire`) REFERENCES `utilisateurs` (`id_utilisateur`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Contraintes pour la table `parametres`
--
ALTER TABLE `parametres`
  ADD CONSTRAINT `fk_parametres_utilisateur` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateurs` (`id_utilisateur`) ON DELETE CASCADE;

--
-- Contraintes pour la table `presences_evaluations`
--
ALTER TABLE `presences_evaluations`
  ADD CONSTRAINT `fk_suivi_auteur` FOREIGN KEY (`enregistre_par`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_suivi_encadreur` FOREIGN KEY (`id_encadreur`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_suivi_stage` FOREIGN KEY (`id_stage`) REFERENCES `stages` (`id_stage`),
  ADD CONSTRAINT `fk_suivi_stagiaire` FOREIGN KEY (`id_stagiaire`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE;

--
-- Contraintes pour la table `stages`
--
ALTER TABLE `stages`
  ADD CONSTRAINT `fk_stages_demande` FOREIGN KEY (`id_demande`) REFERENCES `demandes_stage` (`id_demande`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_stages_stagiaire` FOREIGN KEY (`id_stagiaire`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
