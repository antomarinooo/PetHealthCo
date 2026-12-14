// ============================================================================
// 10. DASHBOARD INDIVIDUAL DE MASCOTA
// ============================================================================
function renderPetDashboard(pet) {
  const isEn = getPrefs().lang === 'en';
  const recs = getPetRecords(pet.id);
  const weights = getPetWeights(pet.id);
  const lastW = weights.at(-1);
  const mods = pet.modules || {};

  const kpiCards = [];
  if (mods.vomits) {
    const vAll = recs.filter(r => r.k === 'v');
    const lastV = vAll[0];
    const v90 = countUniqueEpisodes(vAll.filter(r => daysBetween(r.d) >= 0 && daysBetween(r.d) < 90));
    kpiCards.push({
      label: t('vomitEpisodes'),
      val: countUniqueEpisodes(vAll),
      sub: lastV ? `${t('lastAgoDays', { d: daysBetween(lastV.d) })} · ${t('in90d', { n: v90 })}` : t('noEpisodes'),
      color: 'var(--c-v)'
    });
  }
  if (mods.respiratory) {
    const tAll = recs.filter(r => r.k === 't');
    const lastT = tAll[0];
    const t90 = countUniqueEpisodes(tAll.filter(r => daysBetween(r.d) >= 0 && daysBetween(r.d) < 90));
    kpiCards.push({
      label: t('respEpisodes'),
      val: countUniqueEpisodes(tAll),
      sub: lastT ? `${t('lastAgoDays', { d: daysBetween(lastT.d) })} · ${t('in90d', { n: t90 })}` : t('noEpisodes'),
      color: 'var(--c-t)'
    });
  }
  if (mods.digestive) {
    const dAll = recs.filter(r => r.k === 'd');
    const lastD = dAll[0];
    kpiCards.push({
      label: t('digEpisodes'),
      val: countUniqueEpisodes(dAll),
      sub: lastD ? t('lastAgoDays', { d: daysBetween(lastD.d) }) : t('noEpisodes'),
      color: 'var(--c-d)'
    });
  }
  kpiCards.push({
    label: t('recentWeight'),
    val: lastW ? `${lastW.kg} ${getPrefs().weightUnit || 'kg'}` : '—',
    sub: lastW ? `${t('recordedOn')} ${fmtDate(lastW.d)}` : t('noWeightYet'),
    color: 'var(--c-w)'
  });

  const lastAnti = store.vaccines.filter(v => v.petId === pet.id && v.kind === 'Antiparasitario')[0]
    || recs.find(r => /antiparasit|revolution|nexgard|simparica|bravecto/i.test(r.x || ''));
  kpiCards.push({
    label: t('lastAntiparasitic'),
    val: lastAnti ? fmtDate(lastAnti.date || lastAnti.d) : t('noRecord'),
    sub: lastAnti ? (lastAnti.brand || lastAnti.name || (isEn ? 'Recorded' : 'Registrado')) : '',
    color: 'var(--c-c)'
  });

  kpiCards.push({
    label: t('totalEvents'),
    val: recs.length,
    sub: `${countUniqueEpisodes(recs)} ${t('episodesLabel')}`,
    color: 'var(--ink)'
  });

  const alerts = [];
  if (pet.allergies && !/ninguna|no documentada|none/i.test(pet.allergies)) {
    alerts.push({ title: t('allergiesLabel'), body: pet.allergies });
  }
  const activeMeds = store.medications.filter(m => m.petId === pet.id && m.active);
  if (activeMeds.length) {
    alerts.push({ title: t('activeTreatments'), body: activeMeds.map(m => `${m.name}${m.dose ? ` (${m.dose})` : ''}`).join(' · ') });
  }
  if (mods.vomits) {
    const v30 = countUniqueEpisodes(recs.filter(r => r.k === 'v' && daysBetween(r.d) >= 0 && daysBetween(r.d) < 30));
    const v90 = countUniqueEpisodes(recs.filter(r => r.k === 'v' && daysBetween(r.d) >= 0 && daysBetween(r.d) < 90));
    if (v30 >= 2) {
      alerts.push({
        title: isEn ? 'Recent vomiting frequency' : 'Frecuencia reciente de vómitos',
        body: isEn ? `${v30} episodes in the last 30 days (${v90} in 90 days).` : `${v30} episodios en los últimos 30 días (${v90} en 90 días).`
      });
    }
  }
  const upcomingRems = store.reminders.filter(r => r.petId === pet.id && daysBetween(r.date) >= -14);

  const quickTemplates = [];
  if (mods.vomits) quickTemplates.push({ k: 'v', label: t('tplVomit') });
  if (mods.respiratory) quickTemplates.push({ k: 't', label: t('tplResp') });
  if (mods.digestive) quickTemplates.push({ k: 'd', label: t('tplDig') });
  quickTemplates.push({ k: 'm', label: t('tplMed') });
  quickTemplates.push({ k: 'w', label: t('tplWeight') });
  if (mods.activity) quickTemplates.push({ k: 'b', label: t('tplAct') });

  return `
    <div class="space-y-6">
      <div class="ui-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          ${petAvatarHtml(pet, 'lg')}
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="title-tight text-2xl sm:text-3xl font-semibold">${esc(pet.name)}</h1>
              <span class="px-2 py-0.5 rounded-md text-xs font-medium bg-[var(--surface-2)] border border-[var(--border)]">
                ${esc(getSpeciesLabel(pet))}${pet.breed ? ` · ${esc(pet.breed)}` : ''}
              </span>
            </div>
            <p class="text-xs sm:text-sm text-[var(--muted)] mt-1">
              ${calculatePetAge(pet.birthDate)} · ${esc(sexLabel(pet.sex) || '')} · ${esc(neuteredLabel(pet.neutered) || '')}
            </p>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button data-pet-tab="profile" class="btn text-xs">${t('edit')}</button>
          <button data-pet-tab="reports" class="btn text-xs">${ICONS.printer} ${t('sec_reports')}</button>
          <button data-open-record-modal="new" class="btn btn-primary text-xs">${ICONS.plus} ${t('newRecord')}</button>
        </div>
      </div>

      ${ui.statusMsg ? `<div class="ui-card-subtle px-4 py-2.5 text-xs flex items-center justify-between"><span>${ui.statusMsg}</span><button data-clear-msg="1" class="text-[var(--muted)]">${t('close')}</button></div>` : ''}

      <div class="ui-card-subtle p-3.5 flex flex-wrap items-center gap-2">
        <span class="text-xs font-medium text-[var(--muted)] mr-1">${t('quickTemplatesFor')} ${esc(pet.name)}:</span>
        ${quickTemplates.map(q => `
          <button data-quick-cat="${q.k}" class="btn text-xs py-1.5 px-2.5">${esc(q.label)}</button>
        `).join('')}
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
        ${kpiCards.map(c => `
          <div class="ui-card p-4">
            <div class="flex items-center gap-1.5 text-xs text-[var(--muted)]">
              <span class="w-1.5 h-1.5 rounded-full" style="background:${c.color}"></span>
              <span>${esc(c.label)}</span>
            </div>
            <div class="text-xl sm:text-2xl font-semibold mt-1.5 tracking-tight">${esc(c.val)}</div>
            <div class="text-[11px] text-[var(--muted)] mt-1 truncate">${esc(c.sub)}</div>
          </div>
        `).join('')}
      </div>

      ${upcomingRems.length ? `
        <div class="ui-card p-4 space-y-2.5">
          <h2 class="text-xs font-semibold text-[var(--muted)]">${t('upcomingReminders')}</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${upcomingRems.map(r => {
              const diff = daysBetween(r.date);
              const badge = diff > 0 ? t('overdueDays', { d: diff }) : diff === 0 ? t('today') : t('inDays', { d: -diff });
              return `
                <div class="ui-card-subtle px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div class="font-medium">${esc(r.title)}</div>
                    <div class="text-[var(--muted)]">${fmtDate(r.date)}</div>
                  </div>
                  <span class="px-2 py-0.5 rounded-md font-medium bg-[var(--surface)] border border-[var(--border)]">${badge}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      ${alerts.length ? `
        <div class="space-y-2">
          <h2 class="text-xs font-semibold text-[var(--muted)]">${t('documentedAlerts')}</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${alerts.map(a => `
              <div class="ui-card p-4">
                <div class="font-semibold text-xs">${esc(a.title)}</div>
                <p class="text-xs text-[var(--ink-secondary)] mt-1">${esc(a.body)}</p>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="ui-card p-5 space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-semibold">${t('recentPetRecords')} ${esc(pet.name)}</h2>
          <button data-pet-tab="historial" class="btn btn-ghost text-xs text-[var(--muted)]">${t('viewFullHistory')} →</button>
        </div>
        <div class="divide-y divide-[var(--border)]">
          ${recs.slice(0, 8).map(rec => renderRecordCompactRow(rec, false)).join('') || `<p class="text-xs text-[var(--muted)] py-4">${t('noRecord')}</p>`}
        </div>
      </div>
    </div>
  `;
}
