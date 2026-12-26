USE gestion_stagiaires;

ALTER TABLE `presences_evaluations`
  ADD PRIMARY KEY (`id_suivi`),
  ADD UNIQUE KEY `uq_suivi_presence_jour` (`cle_presence`),
  ADD KEY `idx_suivi_stage` (`id_stage`),
  ADD KEY `idx_suivi_stagiaire` (`id_stagiaire`),
  ADD KEY `idx_suivi_encadreur` (`id_encadreur`),
  ADD KEY `idx_suivi_type` (`type_enregistrement`),
  ADD KEY `idx_suivi_date` (`date_suivi`),
  ADD KEY `fk_suivi_auteur` (`enregistre_par`);

ALTER TABLE `presences_evaluations`
  MODIFY `id_suivi` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `presences_evaluations`
  ADD CONSTRAINT `fk_suivi_auteur` FOREIGN KEY (`enregistre_par`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_suivi_encadreur` FOREIGN KEY (`id_encadreur`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_suivi_stage` FOREIGN KEY (`id_stage`) REFERENCES `stages` (`id_stage`),
  ADD CONSTRAINT `fk_suivi_stagiaire` FOREIGN KEY (`id_stagiaire`) REFERENCES `utilisateurs` (`id_utilisateur`) ON UPDATE CASCADE;
