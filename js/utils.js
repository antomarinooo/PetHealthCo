// ============================================================================
// 4. UTILIDADES DE FECHA, FORMATO Y TEXTO
// ============================================================================
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const uid = (prefix = 'id') => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

function todayISO() {
  const n = new Date();
  return new Date(n - n.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function dateNum(iso) {
  return Date.parse(iso + 'T12:00:00Z') / 86400000;
}

function numToISO(n) {
  return new Date(n * 86400000).toISOString().slice(0, 10);
}

function daysBetween(d1, d2 = todayISO()) {
  return Math.round(dateNum(d2) - dateNum(d1));
}

function fmtDate(recOrIso) {
  if (!recOrIso) return '—';
  const isObj = typeof recOrIso === 'object';
  if (isObj && recOrIso.f) return recOrIso.f;
  const d = isObj ? recOrIso.d : recOrIso;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return d || '—';
  const locale = getPrefs().lang === 'en' ? 'en-US' : 'es-CL';
  return new Date(d + 'T12:00:00').toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
}

function calculatePetAge(birthDate) {
  const isEn = getPrefs().lang === 'en';
  if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return isEn ? 'Age not recorded' : 'Edad no registrada';
  const b = new Date(birthDate + 'T12:00:00');
  const now = new Date();
  let months = (now.getFullYear() - b.getFullYear()) * 12 + (now.getMonth() - b.getMonth());
  if (now.getDate() < b.getDate()) months--;
  if (months < 0) return isEn ? 'Upcoming' : 'Próximo nacimiento';
  const years = Math.floor(months / 12);
  const rem = months % 12;
  if (isEn) {
    if (years === 0) return `${rem} mo`;
    return rem ? `${years} yr${years > 1 ? 's' : ''}, ${rem} mo` : `${years} yr${years > 1 ? 's' : ''}`;
  }
  if (years === 0) return `${rem} ${rem === 1 ? 'mes' : 'meses'}`;
  return rem ? `${years} ${years === 1 ? 'año' : 'años'}, ${rem} ${rem === 1 ? 'mes' : 'meses'}` : `${years} ${years === 1 ? 'año' : 'años'}`;
}

function getSpeciesLabel(pet) {
  if (!pet) return '';
  if (pet.species === 'otro' && pet.speciesCustom) return pet.speciesCustom;
  return t(`sp_${pet.species}`) || pet.species || '';
}

function episodeKey(rec) {
  if (rec.ep) return rec.ep;
  if ('vtd'.includes(rec.k)) return `${rec.petId}_${rec.d}_${rec.k}`;
  return rec.id;
}

function countUniqueEpisodes(list) {
  return new Set(list.map(episodeKey)).size;
}

function buildRecordSummaryText(rec) {
  const parts = [];
  if (rec.cont) parts.push(rec.cont);
  if (rec.color) parts.push(`color ${rec.color}`);
  if (rec.meal) parts.push(`${rec.meal} min after meal`);
  if (rec.respContext) parts.push(rec.respContext);
  if (rec.digConsistency) parts.push(rec.digConsistency);
  if (rec.kg) parts.push(`${rec.kg} ${getPrefs().weightUnit || 'kg'}`);
  if (rec.x) parts.push(rec.x);
  if (rec.sym) parts.push(`Symptoms: ${rec.sym}`);
  if (rec.med) parts.push(`Med: ${rec.med}`);
  if (rec.food) parts.push(`Diet: ${rec.food}`);
  if (rec.obs) parts.push(rec.obs);
  return parts.filter(Boolean).join(' · ') || getCatLabel(rec.k);
}

function catBadgeHtml(k) {
  const col = CATEGORIES[k]?.color || 'var(--c-o)';
  return `<span class="cat-tag" style="--cat-color:${col}"><span class="cat-dot"></span>${esc(getCatLabel(k))}</span>`;
}

// Los valores guardados no cambian; solo se traduce lo que se muestra.
function sexLabel(v) {
  if (getPrefs().lang === 'es') return v || '';
  return { Macho: 'Male', Hembra: 'Female' }[v] || v || '';
}

function neuteredLabel(v) {
  if (getPrefs().lang !== 'es') return v || '';
  return { Neutered: 'Esterilizado', Spayed: 'Esterilizada', Intact: 'Sin esterilizar', Unknown: 'No se sabe' }[v] || v || '';
}
