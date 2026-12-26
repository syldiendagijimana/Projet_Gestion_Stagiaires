USE gestion_stagiaires;

CREATE TABLE IF NOT EXISTS `activites_suivi` (
  `id_activite` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_stage` int(10) UNSIGNED NOT NULL,
  `id_stagiaire` int(10) UNSIGNED NOT NULL,
  `id_encadreur` int(10) UNSIGNED DEFAULT NULL,
  `type_activite` varchar(80) NOT NULL DEFAULT 'tache',
  `titre` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `date_activite` date NOT NULL,
  `duree_heures` decimal(6,2) DEFAULT NULL,
  `priorite` varchar(40) NOT NULL DEFAULT 'normale',
  `progression` tinyint(3) UNSIGNED NOT NULL DEFAULT 0,
  `rapport_contenu` longtext DEFAULT NULL,
  `statut` varchar(50) NOT NULL DEFAULT 'en_cours',
  `date_creation` datetime NOT NULL DEFAULT current_timestamp(),
  `date_modification` datetime DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id_activite`),
  KEY `idx_activites_stage` (`id_stage`),
  KEY `idx_activites_stagiaire` (`id_stagiaire`),
  KEY `idx_activites_encadreur` (`id_encadreur`),
  CONSTRAINT `fk_activites_stage` FOREIGN KEY (`id_stage`) REFERENCES `stages` (`id_stage`) ON DELETE CASCADE,
  CONSTRAINT `fk_activites_stagiaire` FOREIGN KEY (`id_stagiaire`) REFERENCES `utilisateurs` (`id_utilisateur`) ON DELETE CASCADE,
  CONSTRAINT `fk_activites_encadreur` FOREIGN KEY (`id_encadreur`) REFERENCES `utilisateurs` (`id_utilisateur`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
