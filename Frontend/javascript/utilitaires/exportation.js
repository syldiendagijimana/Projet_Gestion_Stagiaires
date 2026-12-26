const Exportation = (() => {
  function exporterCsvDepuisObjet(nomFichier, colonnes, lignes) {
    const sep = ';';
    const entete = colonnes.map((c) => `"${String(c.label).replace(/"/g, '""')}"`).join(sep);
    const corps = lignes.map((row) =>
      colonnes.map((c) => {
        const brut = typeof c.valeur === 'function' ? c.valeur(row) : row?.[c.cle];
        return `"${String(brut ?? '').replace(/"/g, '""')}"`;
      }).join(sep)
    ).join('\n');
    const csv = `\uFEFF${entete}\n${corps}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nomFichier.endsWith('.csv') ? nomFichier : `${nomFichier}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return { exporterCsvDepuisObjet };
})();
