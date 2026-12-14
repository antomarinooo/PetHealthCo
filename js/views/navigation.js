// ============================================================================
// 8. RENDERIZADO DE NAVEGACIÓN Y LAYOUT
// ============================================================================
function getPetNavSections(pet) {
  if (!pet) return [];
  return [
    { id: 'dashboard', label: t('sec_dashboard'), icon: ICONS.home },
    { id: 'historial', label: t('sec_historial'), icon: ICONS.history },
    { id: 'symptoms', label: t('sec_symptoms'), icon: ICONS.activity },
    { id: 'care', label: t('sec_care'), icon: ICONS.pill },
    { id: 'files', label: t('sec_files'), icon: ICONS.fileText },
    { id: 'analysis', label: t('sec_analysis'), icon: ICONS.barChart },
    { id: 'reports', label: t('sec_reports'), icon: ICONS.stethoscope },
    { id: 'profile', label: t('sec_profile'), icon: ICONS.user }
  ];
}

function renderChrome() {
  const activePet = getActivePet();
  const activePets = store.pets.filter(p => !p.archived);
  const sidebar = document.getElementById('sidebar');
  const topbar = document.getElementById('desktop-topbar');
  const mobHeader = document.getElementById('mobile-header');
  const mobNav = document.getElementById('mobile-nav');
  const lang = getPrefs().lang || 'en';

  const globalLinks = [
    { id: 'pets', label: t('myPets'), icon: ICONS.pets },
    { id: 'globalHistory', label: t('globalHistory'), icon: ICONS.history },
    { id: 'globalCalendar', label: t('globalCalendar'), icon: ICONS.calendar },
    { id: 'settings', label: t('settings'), icon: ICONS.settings }
  ];

  // --- SIDEBAR ESCRITORIO ---
  sidebar.innerHTML = `
    <div class="p-3.5">
      <button data-go-global="pets" class="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-[var(--surface-hover)] text-left transition-colors">
        <div class="w-8 h-8 rounded-lg bg-[var(--ink)] text-[var(--bg)] flex items-center justify-center shrink-0">
          ${ICONS.brandMark}
        </div>
        <div class="min-w-0">
          <div class="font-semibold text-[13px] tracking-tight truncate">PetHealth & Co</div>
          <div class="text-[11px] text-[var(--muted)] truncate">${t('brandSub')}</div>
        </div>
      </button>

      <div class="mt-3">
        <button id="sidebar-quick-search" class="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[var(--surface-hover)]/70 border border-[var(--border)] text-[var(--muted)] text-xs hover:text-[var(--ink)]">
          <span class="flex items-center gap-2">${ICONS.search}<span>${t('searchPlaceholder')}</span></span>
          <span class="flex items-center gap-1"><span class="kbd-badge">⌘K</span></span>
        </button>
      </div>
    </div>

    <div class="px-3 pb-3 flex-1 overflow-y-auto space-y-5">
      <div>
        <div class="px-2.5 pb-1.5 text-[11px] font-medium text-[var(--muted)]">${t('mainMenu')}</div>
        <div class="space-y-0.5">
          ${globalLinks.map(item => `
            <button data-go-global="${item.id}" class="nav-pill ${ui.scope === 'global' && ui.globalTab === item.id ? 'active' : ''}">
              <span class="flex items-center gap-2.5">${item.icon}<span>${item.label}</span></span>
            </button>
          `).join('')}
        </div>
      </div>

      ${activePet ? `
        <div>
          <div class="px-2.5 pb-1.5 flex items-center justify-between">
            <span class="text-[11px] font-medium text-[var(--muted)]">${t('patientMenu')} · ${esc(activePet.name)}</span>
          </div>
          <div class="space-y-0.5">
            ${getPetNavSections(activePet).map(s => `
              <button data-pet-tab="${s.id}" class="nav-pill ${ui.scope === 'pet' && ui.petTab === s.id ? 'active' : ''}">
                <span class="flex items-center gap-2.5">${s.icon}<span>${s.label}</span></span>
              </button>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div>
        <div class="px-2.5 pb-1.5 flex items-center justify-between">
          <span class="text-[11px] font-medium text-[var(--muted)]">${t('pinnedPets')}</span>
          <button data-open-pet-modal="new" class="p-1 rounded-md text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)]" title="${t('addPet')}">
            ${ICONS.plus}
          </button>
        </div>
        <div class="space-y-0.5">
          ${activePets.length ? activePets.map(p => {
            const isSel = activePet && activePet.id === p.id;
            return `
              <button data-select-pet="${esc(p.id)}" class="nav-pill ${isSel && ui.scope === 'pet' ? 'active' : ''}">
                <span class="flex items-center gap-2.5 min-w-0">
                  ${petAvatarHtml(p, 'sm')}
                  <span class="truncate">${esc(p.name)}</span>
                </span>
                ${isSel ? `<span class="w-1.5 h-1.5 rounded-full bg-[var(--ink)] shrink-0"></span>` : ''}
              </button>
            `;
          }).join('') : `<div class="px-2.5 py-2 text-[11px] text-[var(--muted)]">${lang === 'en' ? 'No pets added yet' : 'Sin mascotas aún'}</div>`}
        </div>
      </div>
    </div>
  `;

  // --- TOPBAR ESCRITORIO ---
  topbar.innerHTML = `
    <div class="flex items-center gap-2 text-xs text-[var(--muted)]">
      <span>PetHealth & Co</span>
      <span>/</span>
      <span class="font-medium text-[var(--ink)]">
        ${ui.scope === 'pet' && activePet
          ? `${esc(activePet.name)} · ${getPetNavSections(activePet).find(x => x.id === ui.petTab)?.label || ''}`
          : (globalLinks.find(x => x.id === ui.globalTab)?.label || '')}
      </span>
    </div>

    <div class="flex items-center gap-2">
      <div class="seg-group" role="group" aria-label="Language">
        <button data-set-lang="en" class="seg-btn py-1 px-2 text-[11px]" aria-pressed="${lang === 'en'}">EN</button>
        <button data-set-lang="es" class="seg-btn py-1 px-2 text-[11px]" aria-pressed="${lang === 'es'}">ES</button>
      </div>

      <button data-toggle-theme="1" class="btn text-xs py-1.5 px-2.5">
        ${getPrefs().theme === 'dark' ? t('lightMode') : t('darkMode')}
      </button>

      <button data-open-record-modal="new" class="btn btn-primary text-xs py-1.5 px-3">
        ${ICONS.plus}
        <span>${t('newRecord')}</span>
      </button>
    </div>
  `;

  // --- CABECERA MÓVIL ---
  mobHeader.innerHTML = `
    <div class="flex items-center gap-2 min-w-0">
      <button data-go-global="pets" class="w-7 h-7 rounded-lg bg-[var(--ink)] text-[var(--bg)] flex items-center justify-center shrink-0">
        ${ICONS.brandMark}
      </button>
      ${activePet ? `
        <button id="mob-pet-switch" class="flex items-center gap-1.5 min-w-0 text-left">
          <span class="font-semibold text-sm truncate">${esc(activePet.name)}</span>
          ${ICONS.chevronDown}
        </button>
      ` : `<span class="font-semibold text-sm">PetHealth & Co</span>`}
    </div>
    <div class="flex items-center gap-1.5">
      <div class="seg-group">
        <button data-set-lang="en" class="seg-btn py-0.5 px-1.5 text-[10px]" aria-pressed="${lang === 'en'}">EN</button>
        <button data-set-lang="es" class="seg-btn py-0.5 px-1.5 text-[10px]" aria-pressed="${lang === 'es'}">ES</button>
      </div>
      <button data-open-record-modal="new" class="btn btn-primary text-xs py-1.5 px-2.5">
        ${ICONS.plus}
        <span>${t('registerShort')}</span>
      </button>
    </div>
  `;

  // --- BARRA INFERIOR MÓVIL ---
  mobNav.innerHTML = `
    <div class="grid grid-cols-4 gap-1">
      <button data-go-global="pets" class="flex flex-col items-center justify-center py-1 rounded-lg text-[11px] ${ui.scope === 'global' && ui.globalTab === 'pets' ? 'font-semibold text-[var(--ink)] bg-[var(--surface-2)]' : 'text-[var(--muted)]'}">
        ${ICONS.pets}
        <span class="mt-0.5 truncate">${t('myPets')}</span>
      </button>
      <button data-pet-tab="dashboard" ${!activePet ? 'disabled' : ''} class="flex flex-col items-center justify-center py-1 rounded-lg text-[11px] ${ui.scope === 'pet' && ui.petTab === 'dashboard' ? 'font-semibold text-[var(--ink)] bg-[var(--surface-2)]' : 'text-[var(--muted)]'}">
        ${ICONS.home}
        <span class="mt-0.5 truncate">${activePet ? esc(activePet.name) : 'Pet'}</span>
      </button>
      <button data-pet-tab="historial" ${!activePet ? 'disabled' : ''} class="flex flex-col items-center justify-center py-1 rounded-lg text-[11px] ${ui.scope === 'pet' && ui.petTab === 'historial' ? 'font-semibold text-[var(--ink)] bg-[var(--surface-2)]' : 'text-[var(--muted)]'}">
        ${ICONS.history}
        <span class="mt-0.5 truncate">${getPrefs().lang === 'es' ? 'Historial' : 'History'}</span>
      </button>
      <button id="mob-open-drawer" class="flex flex-col items-center justify-center py-1 rounded-lg text-[11px] text-[var(--muted)]">
        ${ICONS.menu}
        <span class="mt-0.5">${t('menu')}</span>
      </button>
    </div>
  `;

  const drawerCloseBtn = document.getElementById('drawer-close');
  if (drawerCloseBtn) drawerCloseBtn.textContent = t('close');

  const drawerContent = document.getElementById('drawer-content');
  if (drawerContent) {
    drawerContent.innerHTML = `
      <div class="space-y-4">
        <div>
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-medium text-[var(--muted)]">${t('pinnedPets')}</span>
            <button data-open-pet-modal="new" class="btn text-xs py-1 px-2">${ICONS.plus} ${t('addPet')}</button>
          </div>
          <div class="grid grid-cols-1 gap-1.5">
            ${activePets.map(p => `
              <button data-select-pet="${esc(p.id)}" class="flex items-center justify-between p-2 rounded-xl border ${activePet?.id === p.id ? 'border-[var(--ink)] bg-[var(--surface-2)]' : 'border-[var(--border)]'}">
                <span class="flex items-center gap-2.5">${petAvatarHtml(p, 'sm')}<span class="font-medium text-sm">${esc(p.name)}</span></span>
                <span class="text-xs text-[var(--muted)]">${esc(getSpeciesLabel(p))}</span>
              </button>
            `).join('')}
          </div>
        </div>
        ${activePet ? `
          <div>
            <div class="text-xs font-medium text-[var(--muted)] mb-2">${t('patientMenu')} · ${esc(activePet.name)}</div>
            <div class="grid grid-cols-2 gap-1.5">
              ${getPetNavSections(activePet).map(s => `
                <button data-pet-tab="${s.id}" class="flex items-center gap-2 p-2.5 rounded-xl border text-left text-xs ${ui.scope === 'pet' && ui.petTab === s.id ? 'border-[var(--ink)] bg-[var(--surface-2)] font-semibold' : 'border-[var(--border)]'}">
                  ${s.icon}<span>${s.label}</span>
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}
        <div>
          <div class="text-xs font-medium text-[var(--muted)] mb-2">${t('mainMenu')}</div>
          <div class="grid grid-cols-2 gap-1.5">
            ${globalLinks.map(item => `
              <button data-go-global="${item.id}" class="flex items-center gap-2 p-2.5 rounded-xl border text-left text-xs ${ui.scope === 'global' && ui.globalTab === item.id ? 'border-[var(--ink)] bg-[var(--surface-2)] font-semibold' : 'border-[var(--border)]'}">
                ${item.icon}<span>${item.label}</span>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }
}
