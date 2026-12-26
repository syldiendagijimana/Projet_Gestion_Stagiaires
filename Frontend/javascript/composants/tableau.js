const Tableau = (() => {
  function rendre({ colonnes, lignes, videMessage = 'Aucune donnée disponible.' }) {
    if (!Array.isArray(lignes) || lignes.length === 0) {
      return `<p class="texte-vide">${Formatage.echapper(videMessage)}</p>`;
    }

    const ths = colonnes.map((c) => `<th>${Formatage.echapper(c.label)}</th>`).join('');
    const trs = lignes.map((ligne, indexLigne) => {
      const tds = colonnes.map((c) => {
        const contenu = typeof c.rendu === 'function'
          ? c.rendu(ligne, indexLigne)
          : Formatage.echapper(ligne?.[c.cle] ?? '-');
        return `<td>${contenu}</td>`;
      }).join('');
      return `<tr>${tds}</tr>`;
    }).join('');

    return `
      <div class="table-responsive">
        <table>
          <thead><tr>${ths}</tr></thead>
          <tbody>${trs}</tbody>
        </table>
      </div>
    `;
  }

  return { rendre };
})();
