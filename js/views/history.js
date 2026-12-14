// ============================================================================
// 11. HISTORIAL CLÍNICO COMPLETO (INDIVIDUAL Y GLOBAL)
// ============================================================================
function renderRecordCompactRow(rec, showPetName = false) {
  const pet = showPetName ? store.pets.find(p => p.id === rec.petId) : null;
  const attCount = (rec.attachments || []).length;
  return `
    <div data-edit-rec="${esc(rec.id)}" class="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs cursor-pointer hover:bg-[var(--surface-2)]/70 rounded-lg px-2 -mx-2 transition-colors">
      <div class="min-w-0 space-y-1">
        <div class="flex flex-wrap items-center gap-1.5">
          ${pet ? `<span class="font-semibold">${esc(pet.name)}</span>` : ''}
          ${catBadgeHtml(rec.k)}
          <span class="text-[var(--muted)]">${fmtDate(rec)}${rec.h ? ` · ${esc(rec.h)}` : ''}</span>
          ${rec.isApprox ? `<span class="px-1.5 py-0.5 rounded bg-[var(--surface-2)] text-[var(--muted)] text-[10px]">~approx</span>` : ''}
          ${attCount ? `<span class="inline-flex items-center gap-0.5 text-[var(--muted)]">${ICONS.paperclip}${attCount}</span>` : ''}
        </div>
        <p class="text-[var(--ink)]">${esc(buildRecordSummaryText(rec))}</p>
      </div>
      <div class="flex items-center gap-1 shrink-0 self-end sm:self-center">
        <span class="text-[11px] text-[var(--muted)] px-1.5">${t('edit')}</span>
      </div>
    </div>
  `;
}

function renderRecordFullCard(rec, showPetName = false) {
  const pet = store.pets.find(p => p.id === rec.petId);
  const atts = rec.attachments || [];
  return `
    <article data-edit-rec="${esc(rec.id)}" class="ui-card p-4 space-y-2.5 cursor-pointer hover:border-[var(--border-strong)] transition-colors">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-1.5 text-xs">
            ${showPetName && pet ? `<span class="font-semibold">${esc(pet.name)}</span>` : ''}
            ${catBadgeHtml(rec.k)}
            <span class="text-[var(--muted)]">${fmtDate(rec)}${rec.h ? ` · ${esc(rec.h)}` : ''}</span>
          </div>
          ${rec.ti ? `<h3 class="text-sm font-semibold">${esc(rec.ti)}</h3>` : ''}
        </div>
        <div class="flex items-center gap-1 text-xs" onclick="event.stopPropagation()">
          <button data-edit-rec="${esc(rec.id)}" class="btn btn-ghost text-xs py-1 px-2">${t('edit')}</button>
          <button data-dup-rec="${esc(rec.id)}" class="btn btn-ghost text-xs py-1 px-2">${t('duplicate')}</button>
          <button data-link-rec="${esc(rec.id)}" class="btn btn-ghost text-xs py-1 px-2">${t('linkEpisode')}</button>
          <button data-del-rec="${esc(rec.id)}" class="btn btn-ghost text-xs py-1 px-2 text-red-600">${t('delete')}</button>
        </div>
      </div>

      <p class="text-xs sm:text-sm text-[var(--ink)] leading-relaxed">${esc(buildRecordSummaryText(rec))}</p>

      ${atts.length ? `
        <div class="flex flex-wrap gap-2 pt-1" onclick="event.stopPropagation()">
          ${atts.map(a => {
            const url = attachmentUrlCache.get(a.id) || '';
            const isImg = (a.type || '').startsWith('image/');
            return `
              <button data-open-lightbox="${esc(a.id)}" class="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-xs hover:border-[var(--ink)]">
                ${isImg && url ? `<img src="${url}" class="w-6 h-6 rounded object-cover" alt="">` : ICONS.paperclip}
                <span class="truncate max-w-[160px]">${esc(a.name)}</span>
              </button>
            `;
          }).join('')}
        </div>
      ` : ''}

      <details class="pt-1 border-t border-[var(--border)] text-xs" onclick="event.stopPropagation()">
        <summary class="text-[var(--muted)] hover:text-[var(--ink)] py-1">${t('auditMeta')}</summary>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-2 text-[11px] text-[var(--muted)]">
          <div><span class="font-medium text-[var(--ink)]">${t('petLabel')}:</span> ${esc(pet?.name || '')}</div>
          <div><span class="font-medium text-[var(--ink)]">ID:</span> ${esc(rec.id)}</div>
          ${rec.dur ? `<div><span class="font-medium text-[var(--ink)]">Duration:</span> ${esc(rec.dur)}</div>` : ''}
          ${rec.int ? `<div><span class="font-medium text-[var(--ink)]">Intensity:</span> ${esc(rec.int)}</div>` : ''}
          ${rec.createdAt ? `<div><span class="font-medium text-[var(--ink)]">Created:</span> ${new Date(rec.createdAt).toLocaleString()}</div>` : ''}
        </div>
      </details>
    </article>
  `;
}

function renderHistoryView(pet = null) {
  const isGlobal = !pet;
  const baseList = isGlobal ? store.records : getPetRecords(pet.id);
  const years = [...new Set(baseList.map(r => r.d.slice(0, 4)))].sort().reverse();

  const filtered = baseList.filter(r => {
    if (isGlobal && ui.globalPetFilter && r.petId !== ui.globalPetFilter) return false;
    if (ui.histCat && r.k !== ui.histCat) return false;
    if (ui.histYear && !r.d.startsWith(ui.histYear)) return false;
    if (ui.histMonth && r.d.slice(5, 7) !== ui.histMonth) return false;
    if (ui.histFrom && r.d < ui.histFrom) return false;
    if (ui.histTo && r.d > ui.histTo) return false;
    if (ui.histOnlyMedia && !(r.attachments && r.attachments.length)) return false;
    if (ui.histMed && !(r.med || r.x || '').toLowerCase().includes(ui.histMed.toLowerCase())) return false;
    if (ui.histSearch) {
      const hay = `${r.ti || ''} ${r.x || ''} ${r.sym || ''} ${r.obs || ''} ${r.cont || ''} ${r.respContext || ''} ${getCatLabel(r.k)} ${fmtDate(r)}`.toLowerCase();
      if (!hay.includes(ui.histSearch.toLowerCase())) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (ui.histAsc) sorted.reverse();

  const groups = new Map();
  sorted.forEach(r => {
    const k = episodeKey(r);
    groups.set(k, (groups.get(k) || []).concat(r));
  });

  const monthNames = getPrefs().lang === 'en'
    ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    : ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

  return `
    <div class="space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p class="text-xs text-[var(--muted)]">${isGlobal ? t('globalLog') : esc(pet.name)}</p>
          <h1 class="title-tight text-2xl font-semibold">${isGlobal ? t('globalHistory') : t('sec_historial')}</h1>
        </div>
        <button data-open-record-modal="new" class="btn btn-primary text-xs">${ICONS.plus} ${t('newRecord')}</button>
      </div>

      ${ui.statusMsg ? `<div class="ui-card-subtle px-4 py-2.5 text-xs flex items-center justify-between"><span>${ui.statusMsg}</span><button data-clear-msg="1" class="text-[var(--muted)]">${t('close')}</button></div>` : ''}

      <div class="ui-card p-4 space-y-3">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <input id="inp-hist-search" type="search" value="${esc(ui.histSearch)}" placeholder="${t('searchSymptomPlaceholder')}" class="input-field col-span-2 sm:col-span-1">
          ${isGlobal ? `
            <select id="sel-hist-pet" class="input-field">
              <option value="">${t('allPets')}</option>
              ${store.pets.map(p => `<option value="${esc(p.id)}" ${ui.globalPetFilter === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
            </select>
          ` : ''}
          <select id="sel-hist-cat" class="input-field">
            <option value="">${t('allCategories')}</option>
            ${Object.keys(CATEGORIES).map(k => `<option value="${k}" ${ui.histCat === k ? 'selected' : ''}>${esc(getCatLabel(k))}</option>`).join('')}
          </select>
          <select id="sel-hist-year" class="input-field">
            <option value="">${t('allYears')}</option>
            ${years.map(y => `<option value="${y}" ${ui.histYear === y ? 'selected' : ''}>${y}</option>`).join('')}
          </select>
          <select id="sel-hist-month" class="input-field">
            <option value="">${t('allMonths')}</option>
            ${monthNames.map((m, i) => {
              const val = String(i + 1).padStart(2, '0');
              return `<option value="${val}" ${ui.histMonth === val ? 'selected' : ''}>${m}</option>`;
            }).join('')}
          </select>
          <label class="text-[11px] text-[var(--muted)]">${t('fromDate')}<input id="inp-hist-from" type="date" value="${esc(ui.histFrom)}" class="input-field" title="${t('fromDate')}"></label>
          <label class="text-[11px] text-[var(--muted)]">${t('toDate')}<input id="inp-hist-to" type="date" value="${esc(ui.histTo)}" class="input-field" title="${t('toDate')}"></label>
          <input id="inp-hist-med" type="text" value="${esc(ui.histMed)}" placeholder="${t('relatedMed')}..." class="input-field">
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
          <div class="flex flex-wrap items-center gap-2">
            <div class="seg-group">
              <button data-hist-mode="timeline" class="seg-btn" aria-pressed="${ui.histMode === 'timeline'}">${t('timelineView')}</button>
              <button data-hist-mode="calendar" class="seg-btn" aria-pressed="${ui.histMode === 'calendar'}">${t('calendarView')}</button>
            </div>
            <label class="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] cursor-pointer px-2">
              <input id="chk-hist-media" type="checkbox" ${ui.histOnlyMedia ? 'checked' : ''}>
              <span>${t('onlyAttachments')}</span>
            </label>
          </div>
          <div class="flex items-center gap-2 text-xs">
            <span class="text-[var(--muted)]">${countUniqueEpisodes(sorted)} ${t('episodesLabel')} · ${sorted.length} ${t('recordsLabel')}</span>
            <button data-hist-order="1" class="btn text-xs py-1 px-2.5">${ui.histAsc ? t('oldestFirst') : t('newestFirst')}</button>
            <button data-hist-clear="1" class="btn btn-ghost text-xs py-1 px-2">${t('clearFilters')}</button>
          </div>
        </div>
      </div>

      ${ui.histMode === 'calendar' ? renderMonthlyCalendar(sorted) : `
        <div class="space-y-3">
          ${[...groups.values()].map(group => {
            if (group.length > 1) {
              return `
                <div class="ui-card-subtle p-3.5 space-y-2.5">
                  <div class="flex items-center justify-between text-xs font-medium text-[var(--muted)] px-1">
                    <span>${t('linkedEpisode', { n: group.length })}</span>
                    <span>${fmtDate(group[0])}</span>
                  </div>
                  ${group.map(r => renderRecordFullCard(r, isGlobal)).join('')}
                </div>
              `;
            }
            return renderRecordFullCard(group[0], isGlobal);
          }).join('') || `<div class="ui-card p-8 text-center text-xs text-[var(--muted)]">${t('noMatchingRecords')}</div>`}
        </div>
      `}
    </div>
  `;
}

function renderMonthlyCalendar(records) {
  const [y, m] = ui.calMonth.split('-').map(Number);
  const firstDayOffset = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(y, m, 0).getDate();
  const locale = getPrefs().lang === 'en' ? 'en-US' : 'es-CL';
  const monthLabel = new Date(y, m - 1, 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' });
  const daysHeader = getPrefs().lang === 'en' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  return `
    <div class="ui-card p-4 space-y-3">
      <div class="flex items-center justify-between">
        <button data-cal-nav="-1" class="btn text-xs py-1 px-3">‹</button>
        <span class="font-semibold text-sm capitalize">${monthLabel}</span>
        <button data-cal-nav="1" class="btn text-xs py-1 px-3">›</button>
      </div>
      <div class="cal-grid text-[11px] font-medium text-[var(--muted)] text-center pb-1">
        ${daysHeader.map(d => `<div>${d}</div>`).join('')}
      </div>
      <div class="cal-grid">
        ${'<div></div>'.repeat(firstDayOffset)}
        ${Array.from({ length: daysInMonth }, (_, i) => {
          const dayStr = `${ui.calMonth}-${String(i + 1).padStart(2, '0')}`;
          const dayRecs = records.filter(r => r.d === dayStr);
          const dayRems = store.reminders.filter(rem => rem.date === dayStr);
          return `
            <button data-cal-pick-day="${dayStr}" class="cal-day">
              <span class="text-xs font-medium ${dayStr === todayISO() ? 'underline font-bold' : ''}">${i + 1}</span>
              <div class="flex flex-wrap gap-1 mt-1">
                ${dayRecs.slice(0, 4).map(r => `<span class="w-2 h-2 rounded-full" style="background:${CATEGORIES[r.k]?.color || 'var(--c-o)'}"></span>`).join('')}
                ${dayRems.map(() => `<span class="w-2 h-2 rounded-sm border border-[var(--ink)]"></span>`).join('')}
              </div>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;
}
