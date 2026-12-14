// ============================================================================
// 16. MODALES (COMMAND PALETTE, PET FORM, RECORD FORM, CARE MODALS, LIGHTBOX)
// ============================================================================
function renderModals() {
  const root = document.getElementById('modal-root');
  if (!ui.modal) { root.innerHTML = ''; return; }
  const m = ui.modal;
  const isEn = getPrefs().lang === 'en';

  if (m.type === 'commandPalette') {
    const q = (m.query || '').toLowerCase().trim();
    const results = [];

    if (!q || 'new record registrar'.includes(q)) {
      results.push({ kind: 'action', id: 'new_rec', title: t('newRecord'), sub: isEn ? 'Log a clinical event or measurement' : 'Registrar un evento clínico o medición' });
    }
    if (!q || 'add pet mascota'.includes(q)) {
      results.push({ kind: 'action', id: 'new_pet', title: t('addPet'), sub: isEn ? 'Create an independent pet profile' : 'Crear un perfil independiente de mascota' });
    }

    store.pets.filter(p => !p.archived).forEach(p => {
      if (!q || `${p.name} ${p.breed} ${getSpeciesLabel(p)}`.toLowerCase().includes(q)) {
        results.push({ kind: 'pet', id: p.id, title: p.name, sub: `${getSpeciesLabel(p)}${p.breed ? ` · ${p.breed}` : ''} · ${calculatePetAge(p.birthDate)}` });
      }
    });

    store.records
      .filter(r => !q || `${r.ti || ''} ${r.x || ''} ${getCatLabel(r.k)} ${r.med || ''} ${r.d}`.toLowerCase().includes(q))
      .slice(0, 8)
      .forEach(r => {
        const p = store.pets.find(x => x.id === r.petId);
        results.push({ kind: 'rec', id: r.id, title: `${p?.name || ''} · ${getCatLabel(r.k)} (${fmtDate(r)})`, sub: buildRecordSummaryText(r) });
      });

    store.attachmentsMeta
      .filter(a => !q || `${a.name} ${a.date}`.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach(a => {
        const p = store.pets.find(x => x.id === a.petId);
        results.push({ kind: 'file', id: a.id, title: a.name, sub: `${p?.name || ''} · ${fmtDate(a.date)}` });
      });

    const selIdx = Math.min(m.selectedIndex || 0, Math.max(0, results.length - 1));

    root.innerHTML = `
      <div data-modal-backdrop="1" class="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-black/40">
        <div class="ui-card max-w-xl w-full overflow-hidden">
          <div class="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--border)]">
            <span class="text-[var(--muted)]">${ICONS.search}</span>
            <input id="cmd-palette-input" type="text" class="w-full bg-transparent text-sm focus:outline-none" placeholder="${isEn ? 'Jump to pet, clinical log, file, or action...' : 'Ir a mascota, registro clínico, archivo o acción...'}" value="${esc(m.query || '')}">
            <span class="kbd-badge">ESC</span>
          </div>
          <div id="cmd-palette-list" class="max-h-80 overflow-y-auto p-2 space-y-1">
            ${results.length ? results.map((item, idx) => `
              <button data-cmd-exec="${item.kind}:${esc(item.id)}" class="cmd-item w-full text-left px-3 py-2 rounded-lg border border-transparent hover:bg-[var(--surface-2)] flex items-center justify-between gap-3 ${idx === selIdx ? 'selected' : ''}">
                <div class="min-w-0">
                  <div class="text-xs font-semibold truncate">${esc(item.title)}</div>
                  <div class="text-[11px] text-[var(--muted)] truncate mt-0.5">${esc(item.sub)}</div>
                </div>
                <span class="text-[10px] uppercase px-1.5 py-0.5 rounded bg-[var(--surface-2)] border border-[var(--border)] text-[var(--muted)] shrink-0">${esc(item.kind)}</span>
              </button>
            `).join('') : `<div class="py-8 text-center text-xs text-[var(--muted)]">${isEn ? 'No matching results.' : 'Sin coincidencias.'}</div>`}
          </div>
        </div>
      </div>
    `;
    return;
  }

  if (m.type === 'petForm') {
    const p = m.pet || { species: 'gato', sex: 'Macho', neutered: 'Neutered' };
    root.innerHTML = `
      <div data-modal-backdrop="1" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 overflow-y-auto">
        <form id="form-pet" class="ui-card max-w-lg w-full p-6 space-y-4 my-auto">
          <div class="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <h2 class="text-base font-semibold">${m.pet ? (isEn ? 'Edit pet profile' : 'Editar mascota') : t('addPet')}</h2>
            <button type="button" data-close-modal="1" class="btn btn-ghost text-xs py-1 px-2">ESC</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label class="block text-[var(--muted)] mb-1">${isEn ? 'Name *' : 'Nombre *'}</label>
              <input name="name" required value="${esc(p.name || '')}" class="input-field">
            </div>
            <div>
              <label class="block text-[var(--muted)] mb-1">${isEn ? 'Species' : 'Especie'}</label>
              <select name="species" class="input-field">
                <option value="gato" ${p.species === 'gato' ? 'selected' : ''}>${t('sp_gato')}</option>
                <option value="perro" ${p.species === 'perro' ? 'selected' : ''}>${t('sp_perro')}</option>
                <option value="ave" ${p.species === 'ave' ? 'selected' : ''}>${t('sp_ave')}</option>
                <option value="otro" ${p.species === 'otro' ? 'selected' : ''}>${t('sp_otro')}</option>
              </select>
            </div>
            <div>
              <label class="block text-[var(--muted)] mb-1">${isEn ? 'Breed' : 'Raza'}</label>
              <input name="breed" value="${esc(p.breed || '')}" class="input-field">
            </div>
            <div>
              <label class="block text-[var(--muted)] mb-1">${isEn ? 'Sex' : 'Sexo'}</label>
              <select name="sex" class="input-field">
                <option value="Macho" ${p.sex === 'Macho' ? 'selected' : ''}>${isEn ? 'Male' : 'Macho'}</option>
                <option value="Hembra" ${p.sex === 'Hembra' ? 'selected' : ''}>${isEn ? 'Female' : 'Hembra'}</option>
              </select>
            </div>
            <div>
              <label class="block text-[var(--muted)] mb-1">${isEn ? 'Birth date' : 'Fecha nacimiento'}</label>
              <input type="date" name="birthDate" value="${esc(p.birthDate || '')}" class="input-field">
            </div>
            <div>
              <label class="block text-[var(--muted)] mb-1">${isEn ? 'Status' : 'Estado'}</label>
              <input name="neutered" value="${esc(p.neutered || '')}" placeholder="Neutered / Spayed / Intact" class="input-field">
            </div>
            <div>
              <label class="block text-[var(--muted)] mb-1">Microchip</label>
              <input name="microchip" value="${esc(p.microchip || '')}" class="input-field">
            </div>
            <div>
              <label class="block text-[var(--muted)] mb-1">${isEn ? 'Photo' : 'Fotografía'}</label>
              <input type="file" name="photo" accept="image/*" class="input-field text-[11px]">
            </div>
            <div>
              <label class="block text-[var(--muted)] mb-1">${isEn ? 'Veterinarian' : 'Veterinario'}</label>
              <input name="vetDoctor" value="${esc(p.vetDoctor || '')}" class="input-field">
            </div>
            <div>
              <label class="block text-[var(--muted)] mb-1">${isEn ? 'Clinic' : 'Clínica'}</label>
              <input name="vetClinic" value="${esc(p.vetClinic || '')}" class="input-field">
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[var(--muted)] mb-1">${t('allergiesLabel')}</label>
              <input name="allergies" value="${esc(p.allergies || '')}" class="input-field">
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[var(--muted)] mb-1">${t('conditionsLabel')}</label>
              <textarea name="conditions" rows="2" class="input-field">${esc(p.conditions || '')}</textarea>
            </div>
          </div>
          <div class="flex justify-end gap-2 pt-2 border-t border-[var(--border)]">
            <button type="button" data-close-modal="1" class="btn text-xs">${t('cancel')}</button>
            <button type="submit" class="btn btn-primary text-xs">${t('save')}</button>
          </div>
        </form>
      </div>
    `;
    return;
  }

  if (m.type === 'recordForm') {
    const rec = m.record || { petId: m.petId || getActivePet()?.id || store.pets[0]?.id, d: todayISO(), h: new Date().toTimeString().slice(0, 5), k: m.defaultCat || 's' };
    const k = rec.k || 's';

    // Category-specific dynamic fields
    let dynamicFields = '';
    if (k === 'v') {
      dynamicFields = `
        <div>
          <label class="block text-[var(--muted)] mb-1">${isEn ? 'Content type' : 'Contenido'}</label>
          <select name="cont" class="input-field">
            <option value="">—</option>
            ${['Hairball / Bola de pelo', 'Kibble / Pellet', 'Clear fluid / Líquido transparente', 'Yellowish bile / Líquido amarillento', 'Foam / Espuma', 'Dark content / Oscuro', 'Mixed / Mixto'].map(o => `<option value="${esc(o)}" ${rec.cont === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-[var(--muted)] mb-1">${isEn ? 'Minutes after meal' : 'Minutos tras comer'}</label>
          <input type="number" name="meal" value="${esc(rec.meal || '')}" class="input-field">
        </div>
      `;
    } else if (k === 't') {
      dynamicFields = `
        <div>
          <label class="block text-[var(--muted)] mb-1">${isEn ? 'Context / Trigger' : 'Contexto / Desencadenante'}</label>
          <select name="respContext" class="input-field">
            <option value="">—</option>
            ${['During nap / Durante la siesta', 'While sleeping / Durmiendo', 'Upon waking / Al despertar', 'Dust / Aerosol exposure', 'After play / Tras actividad'].map(o => `<option value="${esc(o)}" ${rec.respContext === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-[var(--muted)] mb-1">${isEn ? 'Duration' : 'Duración'}</label>
          <input name="dur" value="${esc(rec.dur || '')}" placeholder="e.g. ~20 s" class="input-field">
        </div>
        <div>
          <label class="block text-[var(--muted)] mb-1">${isEn ? 'Intensity' : 'Intensidad'}</label>
          <select name="int" class="input-field">
            <option value="">—</option>
            ${['Mild / Leve', 'Moderate / Moderada', 'Severe / Intensa'].map(o => `<option value="${esc(o)}" ${rec.int === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-[var(--muted)] mb-1">${isEn ? 'Medication / Inhaler given' : 'Medicamento / Inhalador'}</label>
          <input name="med" value="${esc(rec.med || '')}" class="input-field">
        </div>
      `;
    } else if (k === 'd') {
      dynamicFields = `
        <div>
          <label class="block text-[var(--muted)] mb-1">${isEn ? 'Stool consistency' : 'Consistencia fecal'}</label>
          <select name="digConsistency" class="input-field">
            <option value="">—</option>
            ${['Normal / Firm', 'Soft / Blanda', 'Very soft / Muy blanda', 'Liquid diarrhea / Diarrea líquida'].map(o => `<option value="${esc(o)}" ${rec.digConsistency === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
          </select>
        </div>
      `;
    } else if (k === 'w' || k === 'q') {
      dynamicFields = `
        <div>
          <label class="block text-[var(--muted)] mb-1">${isEn ? `Weight (${getPrefs().weightUnit || 'kg'})` : `Peso (${getPrefs().weightUnit || 'kg'})`}</label>
          <input type="number" step="0.01" name="kg" value="${esc(rec.kg || '')}" class="input-field">
        </div>
      `;
    } else if (k === 'm') {
      dynamicFields = `
        <div>
          <label class="block text-[var(--muted)] mb-1">${isEn ? 'Medication administered' : 'Medicamento administrado'}</label>
          <input name="med" value="${esc(rec.med || '')}" class="input-field">
        </div>
      `;
    }

    root.innerHTML = `
      <div data-modal-backdrop="1" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 overflow-y-auto">
        <form id="form-record" class="ui-card max-w-lg w-full p-6 space-y-4 my-auto">
          <div class="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <h2 class="text-base font-semibold">${rec.id ? t('edit') : t('newRecord')}</h2>
            <button type="button" data-close-modal="1" class="btn btn-ghost text-xs py-1 px-2">ESC</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label class="block text-[var(--muted)] mb-1">${t('petLabel')}</label>
              <select name="petId" class="input-field">
                ${store.pets.filter(p => !p.archived).map(p => `<option value="${esc(p.id)}" ${rec.petId === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-[var(--muted)] mb-1">${t('categoryLabel')}</label>
              <select id="sel-rec-cat-dynamic" name="k" class="input-field">
                ${Object.keys(CATEGORIES).map(ck => `<option value="${ck}" ${k === ck ? 'selected' : ''}>${esc(getCatLabel(ck))}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-[var(--muted)] mb-1">${isEn ? 'Date' : 'Fecha'}</label>
              <input type="date" name="d" required value="${esc(rec.d || todayISO())}" class="input-field">
            </div>
            <div>
              <label class="block text-[var(--muted)] mb-1">${isEn ? 'Time' : 'Hora'}</label>
              <input type="time" name="h" value="${esc(rec.h || '')}" class="input-field">
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[var(--muted)] mb-1">${isEn ? 'Short title' : 'Título breve'}</label>
              <input name="ti" value="${esc(rec.ti || '')}" class="input-field">
            </div>
            ${dynamicFields}
            <div class="sm:col-span-2">
              <label class="block text-[var(--muted)] mb-1">${isEn ? 'Clinical description & notes' : 'Descripción clínica y observaciones'}</label>
              <textarea name="x" rows="3" class="input-field">${esc(rec.x || '')}</textarea>
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[var(--muted)] mb-1">${isEn ? 'Attach images, videos, or PDFs' : 'Adjuntar imágenes, videos o PDFs'}</label>
              <input type="file" name="files" multiple accept="image/*,video/*,application/pdf" class="input-field text-[11px]">
            </div>
          </div>
          <div class="flex justify-end gap-2 pt-2 border-t border-[var(--border)]">
            <button type="button" data-close-modal="1" class="btn text-xs">${t('cancel')}</button>
            <button type="submit" class="btn btn-primary text-xs">${t('save')}</button>
          </div>
        </form>
      </div>
    `;
    return;
  }

  if (m.type === 'medForm') {
    const med = m.med || { active: true, startDate: todayISO() };
    root.innerHTML = `
      <div data-modal-backdrop="1" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
        <form id="form-med" class="ui-card max-w-md w-full p-6 space-y-3 text-xs">
          <div class="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <h2 class="text-base font-semibold">${t('sec_meds')}</h2>
            <button type="button" data-close-modal="1" class="btn btn-ghost py-1 px-2">ESC</button>
          </div>
          <div><label class="block text-[var(--muted)] mb-1">Name *</label><input name="name" required value="${esc(med.name || '')}" class="input-field"></div>
          <div class="grid grid-cols-2 gap-2">
            <div><label class="block text-[var(--muted)] mb-1">Dose</label><input name="dose" value="${esc(med.dose || '')}" class="input-field"></div>
            <div><label class="block text-[var(--muted)] mb-1">Frequency</label><input name="frequency" value="${esc(med.frequency || '')}" class="input-field"></div>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div><label class="block text-[var(--muted)] mb-1">Start date</label><input type="date" name="startDate" value="${esc(med.startDate || todayISO())}" class="input-field"></div>
            <div><label class="block text-[var(--muted)] mb-1">End date</label><input type="date" name="endDate" value="${esc(med.endDate || '')}" class="input-field"></div>
          </div>
          <label class="inline-flex items-center gap-2"><input type="checkbox" name="active" ${med.active ? 'checked' : ''}> Active treatment</label>
          <div><label class="block text-[var(--muted)] mb-1">Notes</label><textarea name="notes" rows="2" class="input-field">${esc(med.notes || '')}</textarea></div>
          <div class="flex justify-end gap-2 pt-2 border-t border-[var(--border)]">
            <button type="button" data-close-modal="1" class="btn">${t('cancel')}</button>
            <button type="submit" class="btn btn-primary">${t('save')}</button>
          </div>
        </form>
      </div>
    `;
    return;
  }

  if (m.type === 'nutForm') {
    root.innerHTML = `
      <div data-modal-backdrop="1" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
        <form id="form-nut" class="ui-card max-w-md w-full p-6 space-y-3 text-xs">
          <div class="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <h2 class="text-base font-semibold">${t('sec_nutrition')}</h2>
            <button type="button" data-close-modal="1" class="btn btn-ghost py-1 px-2">ESC</button>
          </div>
          <div><label class="block text-[var(--muted)] mb-1">Brand *</label><input name="brand" required class="input-field"></div>
          <div><label class="block text-[var(--muted)] mb-1">Product</label><input name="product" class="input-field"></div>
          <div><label class="block text-[var(--muted)] mb-1">Start date</label><input type="date" name="startDate" value="${todayISO()}" class="input-field"></div>
          <div><label class="block text-[var(--muted)] mb-1">Observations</label><textarea name="reactions" rows="2" class="input-field"></textarea></div>
          <div class="flex justify-end gap-2 pt-2 border-t border-[var(--border)]">
            <button type="button" data-close-modal="1" class="btn">${t('cancel')}</button>
            <button type="submit" class="btn btn-primary">${t('save')}</button>
          </div>
        </form>
      </div>
    `;
    return;
  }

  if (m.type === 'vacForm') {
    root.innerHTML = `
      <div data-modal-backdrop="1" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
        <form id="form-vac" class="ui-card max-w-md w-full p-6 space-y-3 text-xs">
          <div class="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <h2 class="text-base font-semibold">${t('sec_vaccines')}</h2>
            <button type="button" data-close-modal="1" class="btn btn-ghost py-1 px-2">ESC</button>
          </div>
          <div><label class="block text-[var(--muted)] mb-1">Type</label><select name="kind" class="input-field"><option value="Vacuna">Vaccine</option><option value="Antiparasitario">Antiparasitic</option></select></div>
          <div><label class="block text-[var(--muted)] mb-1">Name *</label><input name="name" required class="input-field"></div>
          <div class="grid grid-cols-2 gap-2">
            <div><label class="block text-[var(--muted)] mb-1">Date</label><input type="date" name="date" value="${todayISO()}" class="input-field"></div>
            <div><label class="block text-[var(--muted)] mb-1">Next due date</label><input type="date" name="nextDate" class="input-field"></div>
          </div>
          <div class="flex justify-end gap-2 pt-2 border-t border-[var(--border)]">
            <button type="button" data-close-modal="1" class="btn">${t('cancel')}</button>
            <button type="submit" class="btn btn-primary">${t('save')}</button>
          </div>
        </form>
      </div>
    `;
    return;
  }

  if (m.type === 'remForm') {
    root.innerHTML = `
      <div data-modal-backdrop="1" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
        <form id="form-rem" class="ui-card max-w-md w-full p-6 space-y-3 text-xs">
          <div class="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <h2 class="text-base font-semibold">${t('upcomingReminders')}</h2>
            <button type="button" data-close-modal="1" class="btn btn-ghost py-1 px-2">ESC</button>
          </div>
          <div><label class="block text-[var(--muted)] mb-1">Title *</label><input name="title" required class="input-field"></div>
          <div><label class="block text-[var(--muted)] mb-1">Date *</label><input type="date" name="date" required value="${todayISO()}" class="input-field"></div>
          <div><label class="block text-[var(--muted)] mb-1">Notes</label><input name="notes" class="input-field"></div>
          <div class="flex justify-end gap-2 pt-2 border-t border-[var(--border)]">
            <button type="button" data-close-modal="1" class="btn">${t('cancel')}</button>
            <button type="submit" class="btn btn-primary">${t('save')}</button>
          </div>
        </form>
      </div>
    `;
    return;
  }

  if (m.type === 'lightbox' && m.item) {
    const item = m.item;
    const url = attachmentUrlCache.get(item.id) || (item.blob ? URL.createObjectURL(item.blob) : '');
    const isImg = (item.type || '').startsWith('image/');
    const isVid = (item.type || '').startsWith('video/');
    root.innerHTML = `
      <div data-modal-backdrop="1" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
        <div class="ui-card max-w-3xl w-full p-4 space-y-3">
          <div class="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
            <div class="text-xs font-semibold truncate">${esc(item.name)}</div>
            <div class="flex items-center gap-2">
              ${url ? `<a href="${url}" download="${esc(item.name)}" class="btn text-xs py-1 px-2.5">${ICONS.download} Download</a>` : ''}
              <button data-close-modal="1" class="btn text-xs py-1 px-2.5">${t('close')}</button>
            </div>
          </div>
          <div class="max-h-[75vh] overflow-auto flex items-center justify-center bg-[var(--surface-2)] rounded-xl p-2">
            ${isImg ? `<img src="${url}" alt="${esc(item.name)}" class="max-h-[70vh] w-auto rounded">`
              : isVid ? `<video src="${url}" controls class="max-h-[70vh] w-auto rounded"></video>`
              : `<iframe src="${url}" class="w-full h-[68vh] rounded border-0"></iframe>`}
          </div>
        </div>
      </div>
    `;
  }
}
