// ============================================================================
// 15. PERFIL DE MASCOTA, CALENDARIO GLOBAL Y CONFIGURACIÓN
// ============================================================================
function renderPetProfileAndModules(pet) {
  const isEn = getPrefs().lang === 'en';
  const mods = pet.modules || {};
  return `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p class="text-xs text-[var(--muted)]">${esc(pet.name)}</p>
          <h1 class="title-tight text-2xl font-semibold">${t('sec_profile')}</h1>
        </div>
        <div class="flex gap-2">
          <button data-open-pet-modal="${esc(pet.id)}" class="btn btn-primary text-xs">${t('edit')}</button>
          <button data-del-pet="${esc(pet.id)}" class="btn text-xs text-red-600">${t('delete')}</button>
        </div>
      </div>

      <div class="ui-card p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div><span class="text-[var(--muted)] block">${t('speciesBreed')}</span><span class="font-medium">${esc(getSpeciesLabel(pet))} ${pet.breed ? `· ${esc(pet.breed)}` : ''}</span></div>
        <div><span class="text-[var(--muted)] block">${t('sexStatus')}</span><span class="font-medium">${esc(sexLabel(pet.sex) || '—')} · ${esc(neuteredLabel(pet.neutered) || '—')}</span></div>
        <div><span class="text-[var(--muted)] block">${t('ageBirth')}</span><span class="font-medium">${calculatePetAge(pet.birthDate)} (${fmtDate(pet.birthDate)})</span></div>
        <div><span class="text-[var(--muted)] block">Microchip</span><span class="font-medium">${esc(pet.microchip || '—')}</span></div>
        <div><span class="text-[var(--muted)] block">Veterinarian</span><span class="font-medium">${esc(pet.vetDoctor || '—')} ${pet.vetClinic ? `· ${esc(pet.vetClinic)}` : ''}</span></div>
        <div><span class="text-[var(--muted)] block">Contact</span><span class="font-medium">${esc(pet.vetContact || '—')}</span></div>
        <div class="sm:col-span-2"><span class="text-[var(--muted)] block">${t('allergiesLabel')}</span><span class="font-medium">${esc(pet.allergies || '—')}</span></div>
        <div class="sm:col-span-2"><span class="text-[var(--muted)] block">${t('conditionsLabel')}</span><span class="font-medium">${esc(pet.conditions || '—')}</span></div>
      </div>

      <div class="ui-card p-5 space-y-3">
        <div>
          <h2 class="text-sm font-semibold">${isEn ? 'Species-specific tracking modules' : 'Módulos de seguimiento por especie'}</h2>
          <p class="text-xs text-[var(--muted)]">${isEn ? 'Enable or disable clinical sections tailored to this pet.' : 'Activa o desactiva secciones clínicas adaptadas a esta mascota.'}</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          ${Object.entries(MODULE_META).map(([k, meta]) => `
            <label class="ui-card-subtle p-3 flex items-start gap-3 cursor-pointer">
              <input type="checkbox" data-toggle-pet-mod="${k}" ${mods[k] ? 'checked' : ''} class="mt-0.5">
              <div class="text-xs">
                <div class="font-semibold">${esc(isEn ? meta.labelEn : meta.labelEs)}</div>
                <div class="text-[var(--muted)] mt-0.5">${esc(isEn ? meta.descEn : meta.descEs)}</div>
              </div>
            </label>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderGlobalCalendarView() {
  const filtered = store.records.filter(r => !ui.globalPetFilter || r.petId === ui.globalPetFilter);
  return `
    <div class="space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p class="text-xs text-[var(--muted)]">PetHealth & Co</p>
          <h1 class="title-tight text-2xl font-semibold">${t('globalCalendar')}</h1>
        </div>
        <select id="sel-global-pet-filter" class="input-field sm:w-52 text-xs">
          <option value="">${t('allPets')}</option>
          ${store.pets.map(p => `<option value="${esc(p.id)}" ${ui.globalPetFilter === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
        </select>
      </div>
      ${renderMonthlyCalendar(filtered)}
    </div>
  `;
}

function renderGlobalSettingsView() {
  const prefs = getPrefs();
  return `
    <div class="space-y-6">
      <div>
        <p class="text-xs text-[var(--muted)]">${t('platformPrefs')}</p>
        <h1 class="title-tight text-2xl font-semibold">${t('settingsTitle')}</h1>
      </div>

      ${ui.statusMsg ? `<div class="ui-card-subtle px-4 py-2.5 text-xs flex items-center justify-between"><span>${ui.statusMsg}</span><button data-clear-msg="1" class="text-[var(--muted)]">${t('close')}</button></div>` : ''}

      <div class="ui-card p-5 space-y-4">
        <h2 class="text-sm font-semibold">${t('appearanceUnits')}</h2>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label class="block text-[var(--muted)] mb-1">${t('languageLabel')}</label>
            <select id="sel-pref-lang" class="input-field">
              <option value="en" ${prefs.lang === 'en' ? 'selected' : ''}>English</option>
              <option value="es" ${prefs.lang === 'es' ? 'selected' : ''}>Español</option>
            </select>
          </div>
          <div>
            <label class="block text-[var(--muted)] mb-1">${t('themeLabel')}</label>
            <select id="sel-pref-theme" class="input-field">
              <option value="light" ${prefs.theme === 'light' ? 'selected' : ''}>${t('themeLight')}</option>
              <option value="dark" ${prefs.theme === 'dark' ? 'selected' : ''}>${t('themeDark')}</option>
              <option value="auto" ${prefs.theme === 'auto' ? 'selected' : ''}>${t('themeAuto')}</option>
            </select>
          </div>
          <div>
            <label class="block text-[var(--muted)] mb-1">${t('weightUnitLabel')}</label>
            <select id="sel-pref-unit" class="input-field">
              <option value="kg" ${prefs.weightUnit === 'kg' ? 'selected' : ''}>Kilograms (kg)</option>
              <option value="lb" ${prefs.weightUnit === 'lb' ? 'selected' : ''}>Pounds (lb)</option>
            </select>
          </div>
        </div>
      </div>

      <div class="ui-card p-5 space-y-3">
        <div>
          <h2 class="text-sm font-semibold">${t('backupTitle')}</h2>
          <p class="text-xs text-[var(--muted)]">${t('backupSub')}</p>
        </div>
        <div class="flex flex-wrap gap-2.5 pt-1">
          <button data-export-json="1" class="btn btn-primary text-xs">${ICONS.download} ${t('exportJsonBtn')}</button>
          <label class="btn text-xs cursor-pointer">
            ${ICONS.upload} ${t('restoreJsonBtn')}
            <input id="inp-import-json" type="file" accept="application/json,.json" class="hidden">
          </label>
          <button data-export-all-csv="1" class="btn text-xs">${ICONS.download} ${t('exportCsvBtn')}</button>
          <button data-load-demo-en="1" class="btn text-xs">${t('loadDemoEnBtn')}</button>
        </div>
      </div>
    </div>
  `;
}
