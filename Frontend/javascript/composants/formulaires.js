const Formulaires = (() => {
  function construireChamps(champs, valeurs = {}) {
    return champs.map((ch) => {
      const val = valeurs[ch.name] ?? ch.valeurParDefaut ?? '';
      const reqAttr = ch.obligatoire ? 'required' : '';
      const labelHtml = `<label for="champ-${Formatage.echapper(ch.name)}">${Formatage.echapper(ch.label)}${ch.obligatoire ? ' *' : ''}</label>`;

      if (ch.type === 'select') {
        const opts = (ch.options || []).map((o) => {
          const v = typeof o === 'object' ? o.value : o;
          const lbl = typeof o === 'object' ? o.label : o;
          const sel = String(v) === String(val) ? 'selected' : '';
          return `<option value="${Formatage.echapper(v)}" ${sel}>${Formatage.echapper(lbl)}</option>`;
        }).join('');
        return `<div class="champ">${labelHtml}<select id="champ-${Formatage.echapper(ch.name)}" name="${Formatage.echapper(ch.name)}" ${reqAttr}>${opts}</select></div>`;
      }

      if (ch.type === 'textarea') {
        return `<div class="champ">${labelHtml}<textarea id="champ-${Formatage.echapper(ch.name)}" name="${Formatage.echapper(ch.name)}" rows="3" placeholder="${Formatage.echapper(ch.placeholder || '')}" ${reqAttr}>${Formatage.echapper(val)}</textarea></div>`;
      }

      const extra = [];
      if (ch.min !== undefined) extra.push(`min="${ch.min}"`);
      if (ch.max !== undefined) extra.push(`max="${ch.max}"`);
      if (ch.step !== undefined) extra.push(`step="${ch.step}"`);
      if (ch.accept) extra.push(`accept="${Formatage.echapper(ch.accept)}"`);

      return `<div class="champ">${labelHtml}<input id="champ-${Formatage.echapper(ch.name)}" name="${Formatage.echapper(ch.name)}" type="${Formatage.echapper(ch.type || 'text')}" value="${Formatage.echapper(val)}" placeholder="${Formatage.echapper(ch.placeholder || '')}" ${extra.join(' ')} ${reqAttr} /></div>`;
    }).join('');
  }

  function extraireValeurs(formulaire) {
    const fd = new FormData(formulaire);
    const resultat = {};
    for (const [k, v] of fd.entries()) {
      resultat[k] = typeof v === 'string' ? v.trim() : v;
    }
    return resultat;
  }

  return { construireChamps, extraireValeurs };
})();
