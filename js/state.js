// ============================================================================
// 7. ESTADO DE INTERFAZ Y NAVEGACIÓN
// ============================================================================
const ui = {
  scope: 'global',
  globalTab: 'pets',
  petTab: 'dashboard',
  petSearch: '',
  showArchived: false,
  globalPetFilter: '',

  histSearch: '',
  histCat: '',
  histYear: '',
  histMonth: '',
  histFrom: '',
  histTo: '',
  histMed: '',
  histOnlyMedia: false,
  histAsc: false,
  histMode: 'timeline',
  calMonth: todayISO().slice(0, 7),

  symSubTab: 'all',
  careSubTab: 'meds',
  fileFilter: 'all',
  anPeriod: '365',
  anFrom: '',
  anTo: '',
  anHeatCat: 'v',
  anDetail: null,

  repType: 'general',
  repFrom: '',
  repTo: '',
  repNotes: '',

  modal: null,
  statusMsg: ''
};

function getActivePet() {
  const id = getPrefs().activePetId;
  return store.pets.find(p => p.id === id) || store.pets.find(p => !p.archived) || store.pets[0] || null;
}

function getPetRecords(petId) {
  return store.records.filter(r => r.petId === petId);
}

function getPetWeights(petId) {
  const list = getPetRecords(petId)
    .filter(r => Number(r.kg) > 0)
    .map(r => ({ id: r.id, d: r.d, kg: Number(r.kg), notes: r.x || r.obs || '' }))
    .sort((a, b) => a.d.localeCompare(b.d));
  return list;
}

function petAvatarHtml(pet, size = 'md') {
  const dims = size === 'lg' ? 'w-14 h-14 text-lg' : size === 'sm' ? 'w-7 h-7 text-xs' : 'w-10 h-10 text-sm';
  const url = pet?.photoId ? attachmentUrlCache.get(pet.photoId) : '';
  if (url) {
    return `<img src="${url}" alt="${esc(pet.name)}" class="${dims} rounded-xl object-cover border border-[var(--border)] shrink-0">`;
  }
  const palette = [
    'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    'bg-blue-500/15 text-blue-700 dark:text-blue-300',
    'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    'bg-purple-500/15 text-purple-700 dark:text-purple-300'
  ];
  const idx = (pet?.name || 'P').charCodeAt(0) % palette.length;
  const initials = (pet?.name || 'P').slice(0, 2).toUpperCase();
  return `<div class="${dims} ${palette[idx]} rounded-xl flex items-center justify-center font-semibold shrink-0">${esc(initials)}</div>`;
}
