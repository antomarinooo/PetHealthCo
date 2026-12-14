// ============================================================================
// 12. VISTAS AGRUPADAS: SÍNTOMAS, CUIDADOS Y ARCHIVOS
// ============================================================================
function renderSymptomsGroupedView(pet) {
  const isEn = getPrefs().lang === 'en';
  const mods = pet.modules || {};
  const tabs = [{ id: 'all', label: isEn ? 'All symptoms' : 'Todos' }];
  if (mods.vomits) tabs.push({ id: 'v', label: t('sec_vomits') });
  if (mods.respiratory) tabs.push({ id: 't', label: t('sec_respiratory') });
  if (mods.digestive) tabs.push({ id: 'd', label: t('sec_digestive') });

  const current = tabs.some(x => x.id === ui.symSubTab) ? ui.symSubTab : 'all';
  const recs = getPetRecords(pet.id).filter(r => current === 'all' ? 'vtds'.includes(r.k) : r.k === current);

  return `
    <div class="space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p class="text-xs text-[var(--muted)]">${esc(pet.name)}</p>
          <h1 class="title-tight text-2xl font-semibold">${t('sec_symptoms')}</h1>
        </div>
        <div class="flex flex-wrap gap-2">
          ${mods.vomits ? `<button data-quick-cat="v" class="btn text-xs">${t('tplVomit')}</button>` : ''}
          ${mods.respiratory ? `<button data-quick-cat="t" class="btn text-xs">${t('tplResp')}</button>` : ''}
          ${mods.digestive ? `<button data-quick-cat="d" class="btn text-xs">${t('tplDig')}</button>` : ''}
        </div>
      </div>

      <div class="seg-group">
        ${tabs.map(tb => `<button data-sym-tab="${tb.id}" class="seg-btn" aria-pressed="${current === tb.id}">${esc(tb.label)}</button>`).join('')}
      </div>

      <div class="space-y-3">
        ${recs.map(r => renderRecordFullCard(r, false)).join('') || `<div class="ui-card p-8 text-center text-xs text-[var(--muted)]">${t('noEpisodes')}</div>`}
      </div>
    </div>
  `;
}

function renderCareGroupedView(pet) {
  const isEn = getPrefs().lang === 'en';
  const tabs = [
    { id: 'meds', label: t('sec_meds') },
    { id: 'weight', label: t('sec_weight') },
    { id: 'nutrition', label: t('sec_nutrition') },
    { id: 'vaccines', label: t('sec_vaccines') }
  ];
  const cur = tabs.some(x => x.id === ui.careSubTab) ? ui.careSubTab : 'meds';

  let bodyHtml = '';
  if (cur === 'meds') {
    const meds = store.medications.filter(m => m.petId === pet.id);
    const medRecs = getPetRecords(pet.id).filter(r => r.k === 'm');
    bodyHtml = `
      <div class="flex justify-end">
        <button data-open-med-modal="new" class="btn btn-primary text-xs">${ICONS.plus} ${isEn ? 'Add medication' : 'Registrar medicamento'}</button>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        ${meds.map(m => `
          <div class="ui-card p-4 space-y-2">
            <div class="flex items-start justify-between gap-2">
              <div>
                <h3 class="font-semibold text-sm">${esc(m.name)}</h3>
                <p class="text-xs text-[var(--muted)]">${esc(m.activeIngredient || '')} ${m.dose ? `· ${esc(m.dose)}` : ''}</p>
              </div>
              <span class="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--surface-2)] border border-[var(--border)]">
                ${m.active ? (isEn ? 'Active' : 'Activo') : (isEn ? 'Completed' : 'Finalizado')}
              </span>
            </div>
            <p class="text-xs text-[var(--ink-secondary)]">${esc(m.frequency || '')} · ${fmtDate(m.startDate)}${m.endDate ? ` → ${fmtDate(m.endDate)}` : ''}</p>
            ${m.adverseReactions && !/none|ninguna/i.test(m.adverseReactions) ? `<p class="text-xs text-red-600 font-medium">${esc(m.adverseReactions)}</p>` : ''}
            ${m.notes ? `<p class="text-xs text-[var(--muted)]">${esc(m.notes)}</p>` : ''}
            <div class="flex gap-2 pt-2 border-t border-[var(--border)]">
              <button data-open-med-modal="${esc(m.id)}" class="btn btn-ghost text-xs py-1 px-2">${t('edit')}</button>
              <button data-del-med="${esc(m.id)}" class="btn btn-ghost text-xs py-1 px-2 text-red-600">${t('delete')}</button>
            </div>
          </div>
        `).join('') || `<div class="col-span-full ui-card p-6 text-center text-xs text-[var(--muted)]">${t('noneActive')}</div>`}
      </div>
      <div class="ui-card p-5 space-y-2">
        <h3 class="text-xs font-semibold text-[var(--muted)]">${isEn ? 'Administration log' : 'Bitácora de administraciones'}</h3>
        <div class="divide-y divide-[var(--border)]">
          ${medRecs.map(r => renderRecordCompactRow(r, false)).join('') || `<p class="text-xs text-[var(--muted)] py-3">${t('noRecord')}</p>`}
        </div>
      </div>
    `;
  } else if (cur === 'weight') {
    const wList = getPetWeights(pet.id);
    const unit = getPrefs().weightUnit || 'kg';
    const last = wList.at(-1);
    const prev = wList.length > 1 ? wList.at(-2) : null;
    const diff = last && prev ? (last.kg - prev.kg).toFixed(2) : null;
    bodyHtml = `
      <div class="flex justify-end">
        <button data-quick-cat="w" class="btn btn-primary text-xs">${t('tplWeight')}</button>
      </div>
      <div class="grid grid-cols-3 gap-3">
        <div class="ui-card p-4">
          <span class="text-xs text-[var(--muted)]">${t('recentWeight')}</span>
          <div class="text-xl font-semibold mt-1">${last ? `${last.kg} ${unit}` : '—'}</div>
        </div>
        <div class="ui-card p-4">
          <span class="text-xs text-[var(--muted)]">${isEn ? 'Change vs prior' : 'Variación previa'}</span>
          <div class="text-xl font-semibold mt-1">${diff !== null ? `${Number(diff) >= 0 ? '+' : ''}${diff} ${unit}` : '—'}</div>
        </div>
        <div class="ui-card p-4">
          <span class="text-xs text-[var(--muted)]">${isEn ? 'Measurements' : 'Mediciones'}</span>
          <div class="text-xl font-semibold mt-1">${wList.length}</div>
        </div>
      </div>
      <div class="ui-card p-5">
        ${renderWeightSvgChart(wList, unit)}
      </div>
      <div class="ui-card p-5 divide-y divide-[var(--border)]">
        ${[...wList].reverse().map(w => `
          <div data-edit-rec="${esc(w.id)}" class="py-2.5 flex items-center justify-between text-xs cursor-pointer hover:bg-[var(--surface-2)]/70 rounded px-2 -mx-2">
            <span>${fmtDate(w.d)}${w.notes ? ` · <span class="text-[var(--muted)]">${esc(w.notes)}</span>` : ''}</span>
            <span class="font-semibold">${w.kg} ${unit}</span>
          </div>
        `).join('') || `<p class="text-xs text-[var(--muted)]">${t('noWeightYet')}</p>`}
      </div>
    `;
  } else if (cur === 'nutrition') {
    const diets = store.nutrition.filter(n => n.petId === pet.id);
    bodyHtml = `
      <div class="flex justify-end">
        <button data-open-nut-modal="new" class="btn btn-primary text-xs">${ICONS.plus} ${isEn ? 'Add diet / food' : 'Registrar alimento'}</button>
      </div>
      <div class="space-y-3">
        ${diets.map(n => `
          <div class="ui-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="space-y-1">
              <div class="font-semibold text-sm">${esc(n.brand)} ${esc(n.product || '')}</div>
              <p class="text-xs text-[var(--muted)]">${esc(n.foodType || '')}${n.protein ? ` · ${esc(n.protein)}` : ''} · ${fmtDate(n.startDate)}</p>
              ${n.reactions ? `<p class="text-xs text-[var(--ink-secondary)]">${esc(n.reactions)}</p>` : ''}
            </div>
            <button data-del-nut="${esc(n.id)}" class="btn btn-ghost text-xs text-red-600 self-end sm:self-center">${t('delete')}</button>
          </div>
        `).join('') || `<div class="ui-card p-6 text-center text-xs text-[var(--muted)]">${t('noRecord')}</div>`}
      </div>
    `;
  } else if (cur === 'vaccines') {
    const vacs = store.vaccines.filter(v => v.petId === pet.id);
    const rems = store.reminders.filter(r => r.petId === pet.id);
    bodyHtml = `
      <div class="flex flex-wrap justify-end gap-2">
        <button data-open-rem-modal="new" class="btn text-xs">${ICONS.plus} ${isEn ? 'Add reminder' : 'Agregar recordatorio'}</button>
        <button data-open-vac-modal="new" class="btn btn-primary text-xs">${ICONS.plus} ${isEn ? 'Add vaccine / antiparasitic' : 'Registrar vacuna / antiparasitario'}</button>
      </div>
      <div class="ui-card p-5 space-y-2">
        <h3 class="text-xs font-semibold text-[var(--muted)]">${t('sec_vaccines')}</h3>
        <div class="divide-y divide-[var(--border)]">
          ${vacs.map(v => `
            <div class="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <div class="font-semibold">${esc(v.name)} <span class="text-[var(--muted)] font-normal">(${esc(v.kind)}${v.brand ? ` · ${esc(v.brand)}` : ''})</span></div>
                <div class="text-[var(--muted)]">${fmtDate(v.date)}${v.nextDate ? ` · Next: ${fmtDate(v.nextDate)}` : ''}</div>
              </div>
              <button data-del-vac="${esc(v.id)}" class="btn btn-ghost text-xs text-red-600 self-end sm:self-center">${t('delete')}</button>
            </div>
          `).join('') || `<p class="text-xs text-[var(--muted)] py-3">${t('noRecord')}</p>`}
        </div>
      </div>
      <div class="ui-card p-5 space-y-2">
        <h3 class="text-xs font-semibold text-[var(--muted)]">${t('upcomingReminders')}</h3>
        <div class="divide-y divide-[var(--border)]">
          ${rems.map(r => `
            <div class="py-3 flex items-center justify-between gap-2 text-xs">
              <div>
                <div class="font-medium">${esc(r.title)}</div>
                <div class="text-[var(--muted)]">${fmtDate(r.date)}${r.notes ? ` · ${esc(r.notes)}` : ''}</div>
              </div>
              <button data-del-rem="${esc(r.id)}" class="btn btn-ghost text-xs text-red-600">${t('delete')}</button>
            </div>
          `).join('') || `<p class="text-xs text-[var(--muted)] py-3">${t('unscheduled')}</p>`}
        </div>
      </div>
    `;
  }

  return `
    <div class="space-y-5">
      <div>
        <p class="text-xs text-[var(--muted)]">${esc(pet.name)}</p>
        <h1 class="title-tight text-2xl font-semibold">${t('sec_care')}</h1>
      </div>
      <div class="seg-group flex-wrap">
        ${tabs.map(tb => `<button data-care-tab="${tb.id}" class="seg-btn" aria-pressed="${cur === tb.id}">${esc(tb.label)}</button>`).join('')}
      </div>
      ${bodyHtml}
    </div>
  `;
}

function renderFilesGalleryView(pet) {
  const petFiles = store.attachmentsMeta.filter(a => a.petId === pet.id && a.id !== pet.photoId);
  const filtered = petFiles.filter(f => {
    const tp = f.type || '';
    if (ui.fileFilter === 'images') return tp.startsWith('image/');
    if (ui.fileFilter === 'videos') return tp.startsWith('video/');
    if (ui.fileFilter === 'pdfs') return tp.includes('pdf');
    return true;
  });

  return `
    <div class="space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p class="text-xs text-[var(--muted)]">${esc(pet.name)}</p>
          <h1 class="title-tight text-2xl font-semibold">${t('sec_files')}</h1>
        </div>
        <button data-quick-cat="e" class="btn btn-primary text-xs">${ICONS.plus} ${t('newRecord')}</button>
      </div>

      <div class="seg-group">
        <button data-file-filter="all" class="seg-btn" aria-pressed="${ui.fileFilter === 'all'}">${t('allFilesFilter')} (${petFiles.length})</button>
        <button data-file-filter="images" class="seg-btn" aria-pressed="${ui.fileFilter === 'images'}">${t('imagesFilter')}</button>
        <button data-file-filter="videos" class="seg-btn" aria-pressed="${ui.fileFilter === 'videos'}">${t('videosFilter')}</button>
        <button data-file-filter="pdfs" class="seg-btn" aria-pressed="${ui.fileFilter === 'pdfs'}">${t('pdfsFilter')}</button>
      </div>

      ${filtered.length ? `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          ${filtered.map(file => {
            const url = attachmentUrlCache.get(file.id) || '';
            const isImg = (file.type || '').startsWith('image/');
            const linkedRec = store.records.find(r => r.id === file.recordId);
            return `
              <div class="ui-card overflow-hidden flex flex-col justify-between">
                <div data-open-lightbox="${esc(file.id)}" class="h-44 bg-[var(--surface-2)] border-b border-[var(--border)] flex items-center justify-center cursor-pointer overflow-hidden">
                  ${isImg && url
                    ? `<img src="${url}" alt="${esc(file.name)}" class="w-full h-full object-cover">`
                    : `<div class="flex flex-col items-center gap-2 text-[var(--muted)] p-4 text-center">${ICONS.fileText}<span class="text-xs truncate max-w-[200px]">${esc(file.name)}</span></div>`}
                </div>
                <div class="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div class="font-semibold text-xs truncate">${esc(file.name)}</div>
                    <div class="text-[11px] text-[var(--muted)] mt-0.5">${fmtDate(file.date)}</div>
                    ${linkedRec ? `<p class="text-xs text-[var(--ink-secondary)] mt-2 line-clamp-2">${esc(buildRecordSummaryText(linkedRec))}</p>` : ''}
                  </div>
                  <div class="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
                    <button data-open-lightbox="${esc(file.id)}" class="btn text-xs py-1 px-2.5">${t('previewFile')}</button>
                    ${linkedRec ? `<button data-edit-rec="${esc(linkedRec.id)}" class="btn btn-ghost text-xs py-1 px-2">${t('openLinkedRecord')}</button>` : ''}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `<div class="ui-card p-8 text-center text-xs text-[var(--muted)]">${t('noFilesYet')}</div>`}
    </div>
  `;
}
