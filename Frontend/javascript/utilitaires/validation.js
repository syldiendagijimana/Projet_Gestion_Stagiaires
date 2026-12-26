const Validation = (() => {
  function verifierChampsObligatoires(valeurs, champsRequis) {
    const manquants = [];
    for (const champ of champsRequis) {
      const val = valeurs[champ.cle];
      if (val === undefined || val === null || String(val).trim() === '') {
        manquants.push(champ.libelle || champ.cle);
      }
    }
    if (manquants.length > 0) {
      throw new Error(`Champs obligatoires manquants : ${manquants.join(', ')}`);
    }
    return true;
  }

  return { verifierChampsObligatoires };
})();
