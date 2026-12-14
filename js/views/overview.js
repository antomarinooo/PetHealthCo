// ============================================================================
// 9. DASHBOARD GENERAL: «MIS MASCOTAS»
// ============================================================================
function renderPetsOverview() {
  const isEn = getPrefs().lang === 'en';
  const q = ui.petSearch.toLowerCase().trim();
  const filteredPets = store.pets.filter(p => {
    if (ui.showArchived ? !p.archived : p.archived) return false;
    if (!q) return true;
    return `${p.name} ${p.breed} ${getSpeciesLabel(p)}`.toLowerCase().includes(q);
  });

  const recentGlobal = store.records
    .filter(r => !ui.globalPetFilter || r.petId === ui.globalPetFilter)
    .slice(0, 10);

  return `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p class="text-xs text-[var(--muted)] mb-1">${t('controlCenter')}</p>
          <h1 class="title-tight text-2xl sm:text-3xl font-semibold">${t('myPets')}</h1>
          <p class="text-xs sm:text-sm text-[var(--muted)] mt-1">${t('myPetsSubtitle')}</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button data-open-pet-modal="new" class="btn btn-primary">${ICONS.plus} ${t('addPet')}</button>
        </div>
      </div>

      ${ui.statusMsg ? `<div class="ui-card-subtle px-4 py-2.5 text-xs flex items-center justify-between"><span>${ui.statusMsg}</span><button data-clear-msg="1" class="text-[var(--muted)] hover:text-[var(--ink)]">${t('close')}</button></div>` : ''}

      ${store.pets.length === 0 ? `
        <div class="ui-card p-8 sm:p-10 text-center space-y-4">
          <div class="w-11 h-11 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center mx-auto text-[var(--ink)]">
            ${ICONS.pets}
          </div>
          <div class="max-w-md mx-auto space-y-1.5">
            <h2 class="text-lg font-semibold">${t('emptyWorkspaceTitle')}</h2>
            <p class="text-xs sm:text-sm text-[var(--muted)]">${t('emptyWorkspaceSub')}</p>
          </div>
          <div class="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button data-open-pet-modal="new" class="btn btn-primary">${ICONS.plus} ${t('addPet')}</button>
            <label class="btn cursor-pointer">
              ${ICONS.upload} ${t('restoreJsonBtn')}
              <input id="inp-import-json-welcome" type="file" accept="application/json,.json" class="hidden">
            </label>
            <button data-load-demo-en="1" class="btn">${t('loadDemoEnBtn')}</button>
          </div>
        </div>
      ` : `
        <div class="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div class="relative flex-1 max-w-sm">
            <input id="inp-pet-search" type="search" value="${esc(ui.petSearch)}" placeholder="${t('searchPetsPlaceholder')}" class="input-field pl-8">
            <span class="w-3.5 h-3.5 text-[var(--muted)] absolute left-2.5 top-2.5 pointer-events-none">${ICONS.search}</span>
          </div>
          <div class="seg-group">
            <button data-toggle-archived="0" class="seg-btn" aria-pressed="${!ui.showArchived}">
              ${t('activeTab')} (${store.pets.filter(p => !p.archived).length})
            </button>
            <button data-toggle-archived="1" class="seg-btn" aria-pressed="${ui.showArchived}">
              ${t('archivedTab')} (${store.pets.filter(p => p.archived).length})
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${filteredPets.map(pet => {
            const recs = getPetRecords(pet.id);
            const weights = getPetWeights(pet.id);
            const lastW = weights.at(-1);
            const lastRec = recs[0];
            const activeMeds = store.medications.filter(m => m.petId === pet.id && m.active);
            const nextRem = store.reminders.filter(r => r.petId === pet.id && daysBetween(r.date) <= 30)[0];
            return `
              <div class="ui-card p-5 flex flex-col justify-between gap-4 hover:border-[var(--border-strong)] transition-colors">
                <div>
                  <div class="flex items-start justify-between gap-3">
                    <div data-select-pet="${esc(pet.id)}" class="flex items-center gap-3.5 min-w-0 cursor-pointer">
                      ${petAvatarHtml(pet, 'lg')}
                      <div class="min-w-0">
                        <div class="flex items-center gap-2">
                          <h2 class="text-base font-semibold truncate">${esc(pet.name)}</h2>
                          ${pet.favorite ? `<span class="text-amber-500">${ICONS.starFill}</span>` : ''}
                        </div>
                        <p class="text-xs text-[var(--muted)] truncate">${esc(getSpeciesLabel(pet))}${pet.breed ? ` · ${esc(pet.breed)}` : ''}</p>
                        <p class="text-xs text-[var(--muted)] mt-0.5">${calculatePetAge(pet.birthDate)}</p>
                      </div>
                    </div>
                    <div class="flex items-center gap-1 shrink-0">
                      <button data-fav-pet="${esc(pet.id)}" class="p-1.5 rounded-lg hover:bg-[var(--surface-2)] text-[var(--muted)]">
                        ${pet.favorite ? `<span class="text-amber-500">${ICONS.starFill}</span>` : ICONS.star}
                      </button>
                      <button data-open-pet-modal="${esc(pet.id)}" class="btn text-xs py-1 px-2">${t('edit')}</button>
                    </div>
                  </div>

                  <div class="grid grid-cols-2 gap-2.5 mt-4 pt-4 border-t border-[var(--border)] text-xs">
                    <div class="ui-card-subtle p-2.5">
                      <span class="text-[var(--muted)] block text-[11px]">${t('recentWeight')}</span>
                      <span class="font-semibold text-sm mt-0.5 block">${lastW ? `${lastW.kg} ${getPrefs().weightUnit || 'kg'}` : t('noRecord')}</span>
                    </div>
                    <div class="ui-card-subtle p-2.5">
                      <span class="text-[var(--muted)] block text-[11px]">${t('clinicalRecords')}</span>
                      <span class="font-semibold text-sm mt-0.5 block">${recs.length} ${t('eventsCount')}</span>
                    </div>
                    <div class="ui-card-subtle p-2.5">
                      <span class="text-[var(--muted)] block text-[11px]">${t('activeTreatments')}</span>
                      <span class="font-medium truncate block mt-0.5">${activeMeds.length ? esc(activeMeds.map(m => m.name).join(', ')) : t('noneActive')}</span>
                    </div>
                    <div class="ui-card-subtle p-2.5">
                      <span class="text-[var(--muted)] block text-[11px]">${t('nextCheckup')}</span>
                      <span class="font-medium truncate block mt-0.5">${nextRem ? `${esc(nextRem.title)} (${fmtDate(nextRem.date)})` : t('unscheduled')}</span>
                    </div>
                  </div>
                </div>

                <div class="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border)]">
                  <span class="text-[11px] text-[var(--muted)] truncate">
                    ${lastRec ? `${t('lastActivity')}: ${fmtDate(lastRec)}` : t('noRecord')}
                  </span>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button data-archive-pet="${esc(pet.id)}" class="btn btn-ghost text-xs py-1 px-2 text-[var(--muted)]" title="${pet.archived ? 'Restore' : 'Archive'}">
                      ${ICONS.archive}
                    </button>
                    <button data-select-pet="${esc(pet.id)}" class="btn btn-primary text-xs py-1.5 px-3">
                      ${t('openRecord')}
                    </button>
                  </div>
                </div>
              </div>
            `;
          }).join('') || `<div class="col-span-full ui-card p-8 text-center text-xs text-[var(--muted)]">${isEn ? 'No pets match this search.' : 'Ninguna mascota coincide con la búsqueda.'}</div>`}
        </div>

        <section class="ui-card p-5 space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 class="text-sm font-semibold">${t('recentPlatformActivity')}</h2>
              <p class="text-xs text-[var(--muted)]">${t('recentPlatformSub')}</p>
            </div>
            <select id="sel-global-pet-filter" class="input-field sm:w-52 text-xs">
              <option value="">${t('allPets')}</option>
              ${store.pets.map(p => `<option value="${esc(p.id)}" ${ui.globalPetFilter === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
            </select>
          </div>

          <div class="divide-y divide-[var(--border)]">
            ${recentGlobal.map(rec => {
              const p = store.pets.find(x => x.id === rec.petId);
              return `
                <div data-edit-rec="${esc(rec.id)}" class="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs cursor-pointer hover:bg-[var(--surface-2)]/70 rounded-lg px-2 -mx-2 transition-colors">
                  <div class="flex items-start sm:items-center gap-2.5 min-w-0">
                    ${p ? petAvatarHtml(p, 'sm') : ''}
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="font-semibold">${esc(p?.name || 'Pet')}</span>
                        ${catBadgeHtml(rec.k)}
                        <span class="text-[var(--muted)]">${fmtDate(rec)}${rec.h ? ` · ${esc(rec.h)}` : ''}</span>
                      </div>
                      <p class="text-[var(--ink-secondary)] mt-0.5 truncate">${esc(buildRecordSummaryText(rec))}</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                    <span class="text-[11px] text-[var(--muted)]">${t('edit')}</span>
                    <button data-select-pet="${esc(rec.petId)}" class="btn text-xs py-1 px-2.5">${t('viewRecord')}</button>
                  </div>
                </div>
              `;
            }).join('') || `<p class="py-4 text-xs text-[var(--muted)]">${t('noActivityFilter')}</p>`}
          </div>
        </section>
      `}
    </div>
  `;
}
