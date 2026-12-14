// ============================================================================
// 17. RENDERIZADO PRINCIPAL, TEMA Y EVENTOS
// ============================================================================
function applyTheme() {
  const prefs = getPrefs();
  const theme = prefs.theme || 'light';
  const root = document.documentElement;
  root.lang = prefs.lang || 'en';
  if (theme === 'dark') root.dataset.theme = 'dark';
  else if (theme === 'light') root.dataset.theme = 'light';
  else {
    const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = sysDark ? 'dark' : 'light';
  }
}

function renderApp() {
  applyTheme();
  renderChrome();
  const container = document.getElementById('view-container');
  const activePet = getActivePet();

  if (ui.scope === 'pet' && !activePet) {
    ui.scope = 'global';
    ui.globalTab = 'pets';
  }

  if (ui.scope === 'global') {
    if (ui.globalTab === 'pets') container.innerHTML = renderPetsOverview();
    else if (ui.globalTab === 'globalHistory') container.innerHTML = renderHistoryView(null);
    else if (ui.globalTab === 'globalCalendar') container.innerHTML = renderGlobalCalendarView();
    else if (ui.globalTab === 'settings') container.innerHTML = renderGlobalSettingsView();
  } else {
    if (ui.petTab === 'dashboard') container.innerHTML = renderPetDashboard(activePet);
    else if (ui.petTab === 'historial') container.innerHTML = renderHistoryView(activePet);
    else if (ui.petTab === 'symptoms') container.innerHTML = renderSymptomsGroupedView(activePet);
    else if (ui.petTab === 'care') container.innerHTML = renderCareGroupedView(activePet);
    else if (ui.petTab === 'files') container.innerHTML = renderFilesGalleryView(activePet);
    else if (ui.petTab === 'analysis') container.innerHTML = renderPetAnalysisView(activePet);
    else if (ui.petTab === 'reports') container.innerHTML = renderReportsView(activePet);
    else if (ui.petTab === 'profile') container.innerHTML = renderPetProfileAndModules(activePet);
  }

  renderModals();
}

function toggleMobileDrawer(show) {
  const drawer = document.getElementById('mobile-drawer');
  if (!drawer) return;
  if (show) drawer.classList.remove('hidden');
  else drawer.classList.add('hidden');
}

// Tooltips flotantes
const tooltipEl = document.getElementById('floating-tooltip');
document.addEventListener('pointerover', e => {
  const target = e.target.closest('[data-tip]');
  if (!target) return;
  tooltipEl.textContent = target.dataset.tip;
  tooltipEl.classList.add('visible');
});
document.addEventListener('pointermove', e => {
  if (!tooltipEl.classList.contains('visible')) return;
  const x = Math.min(window.innerWidth - 290, e.clientX + 12);
  const y = Math.max(12, e.clientY - 36);
  tooltipEl.style.left = `${x}px`;
  tooltipEl.style.top = `${y}px`;
});
document.addEventListener('pointerout', e => {
  if (e.target.closest('[data-tip]')) tooltipEl.classList.remove('visible');
});

// Atajos de teclado (Escape, Cmd+K, N)
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (ui.modal) {
      ui.modal = null;
      renderModals();
      return;
    }
    const drawer = document.getElementById('mobile-drawer');
    if (drawer && !drawer.classList.contains('hidden')) {
      toggleMobileDrawer(false);
      return;
    }
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    ui.modal = { type: 'commandPalette', query: '', selectedIndex: 0 };
    renderModals();
    setTimeout(() => document.getElementById('cmd-palette-input')?.focus(), 20);
    return;
  }
  if (ui.modal?.type === 'commandPalette') {
    const items = [...document.querySelectorAll('#cmd-palette-list [data-cmd-exec]')];
    if (!items.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      ui.modal.selectedIndex = ((ui.modal.selectedIndex || 0) + 1) % items.length;
      renderModals();
      document.getElementById('cmd-palette-input')?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      ui.modal.selectedIndex = ((ui.modal.selectedIndex || 0) - 1 + items.length) % items.length;
      renderModals();
      document.getElementById('cmd-palette-input')?.focus();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = items[Math.min(ui.modal.selectedIndex || 0, items.length - 1)];
      chosen?.click();
    }
    return;
  }
  const tag = (e.target.tagName || '').toLowerCase();
  if (!e.metaKey && !e.ctrlKey && !e.altKey && !['input', 'textarea', 'select'].includes(tag) && e.key.toLowerCase() === 'n') {
    if (!ui.modal && store.pets.length > 0) {
      e.preventDefault();
      ui.modal = { type: 'recordForm', petId: getActivePet()?.id || store.pets[0].id, defaultCat: 's' };
      renderModals();
    }
  }
});

// Delegación global de clics
document.addEventListener('click', async e => {
  if (e.target.dataset.modalBackdrop || e.target.id === 'drawer-backdrop') {
    ui.modal = null;
    toggleMobileDrawer(false);
    renderModals();
    return;
  }
  if (e.target.id === 'drawer-close') {
    toggleMobileDrawer(false);
    return;
  }

  const btn = e.target.closest('button, [data-open-lightbox], [data-edit-rec], [data-select-pet], [data-cmd-exec]');
  if (!btn) return;

  if (btn.id === 'sidebar-quick-search') {
    ui.modal = { type: 'commandPalette', query: '', selectedIndex: 0 };
    renderModals();
    setTimeout(() => document.getElementById('cmd-palette-input')?.focus(), 20);
    return;
  }

  if (btn.dataset.cmdExec) {
    const [kind, id] = btn.dataset.cmdExec.split(':');
    ui.modal = null;
    if (kind === 'action' && id === 'new_rec') {
      ui.modal = { type: 'recordForm', petId: getActivePet()?.id || store.pets[0]?.id, defaultCat: 's' };
      renderModals();
      return;
    }
    if (kind === 'action' && id === 'new_pet') {
      ui.modal = { type: 'petForm', pet: null };
      renderModals();
      return;
    }
    if (kind === 'pet') {
      savePrefs({ activePetId: id });
      ui.scope = 'pet';
      ui.petTab = 'dashboard';
      renderApp();
      return;
    }
    if (kind === 'rec') {
      const rec = store.records.find(r => r.id === id);
      if (rec) {
        ui.modal = { type: 'recordForm', record: { ...rec } };
        renderModals();
      }
      return;
    }
    if (kind === 'file') {
      const item = await getAttachmentFull(id);
      ui.modal = { type: 'lightbox', item };
      renderModals();
      return;
    }
  }

  if (btn.id === 'mob-open-drawer' || btn.id === 'mob-pet-switch') { toggleMobileDrawer(true); return; }
  if (btn.dataset.closeModal) { ui.modal = null; renderModals(); return; }
  if (btn.dataset.clearMsg) { ui.statusMsg = ''; renderApp(); return; }

  if (btn.dataset.setLang) {
    savePrefs({ lang: btn.dataset.setLang });
    renderApp();
    return;
  }

  if (btn.dataset.toggleTheme) {
    const cur = getPrefs().theme;
    savePrefs({ theme: cur === 'dark' ? 'light' : 'dark' });
    renderApp();
    return;
  }

  if (btn.dataset.goGlobal) {
    ui.scope = 'global';
    ui.globalTab = btn.dataset.goGlobal;
    toggleMobileDrawer(false);
    renderApp();
    return;
  }

  if (btn.dataset.selectPet) {
    savePrefs({ activePetId: btn.dataset.selectPet });
    ui.scope = 'pet';
    ui.petTab = 'dashboard';
    toggleMobileDrawer(false);
    renderApp();
    return;
  }

  if (btn.dataset.petTab) {
    ui.scope = 'pet';
    ui.petTab = btn.dataset.petTab;
    toggleMobileDrawer(false);
    renderApp();
    return;
  }

  if (btn.dataset.toggleArchived !== undefined) {
    ui.showArchived = btn.dataset.toggleArchived === '1';
    renderApp();
    return;
  }

  if (btn.dataset.openPetModal) {
    const id = btn.dataset.openPetModal;
    const pet = id === 'new' ? null : store.pets.find(p => p.id === id);
    ui.modal = { type: 'petForm', pet };
    toggleMobileDrawer(false);
    renderModals();
    return;
  }

  if (btn.dataset.favPet) {
    const pet = store.pets.find(p => p.id === btn.dataset.favPet);
    if (pet) {
      pet.favorite = !pet.favorite;
      await dbPut('pets', pet);
      await reloadStoreFromDB();
      syncStoreToLocalStorage();
      renderApp();
    }
    return;
  }

  if (btn.dataset.archivePet) {
    const pet = store.pets.find(p => p.id === btn.dataset.archivePet);
    if (pet) {
      pet.archived = !pet.archived;
      await dbPut('pets', pet);
      await reloadStoreFromDB();
      syncStoreToLocalStorage();
      renderApp();
    }
    return;
  }

  if (btn.dataset.delPet) {
    if (!btn.dataset.sure) {
      btn.dataset.sure = '1';
      btn.textContent = t('confirmDelete');
      return;
    }
    const id = btn.dataset.delPet;
    for (const name of ['records', 'medications', 'nutrition', 'vaccines', 'reminders', 'attachments']) {
      for (const item of await dbGetAll(name)) {
        if (item.petId === id) await dbDelete(name, item.id);
      }
    }
    await dbDelete('pets', id);
    await reloadStoreFromDB();
    syncStoreToLocalStorage();
    ui.scope = 'global';
    ui.globalTab = 'pets';
    renderApp();
    return;
  }

  if (btn.dataset.openRecordModal || btn.dataset.quickCat) {
    if (store.pets.length === 0) {
      ui.modal = { type: 'petForm', pet: null };
      renderModals();
      return;
    }
    ui.modal = { type: 'recordForm', petId: getActivePet()?.id || store.pets[0].id, defaultCat: btn.dataset.quickCat || 's' };
    renderModals();
    return;
  }

  if (btn.dataset.editRec) {
    const rec = store.records.find(r => r.id === btn.dataset.editRec);
    if (rec) {
      ui.modal = { type: 'recordForm', record: { ...rec } };
      renderModals();
    }
    return;
  }

  if (btn.dataset.dupRec) {
    const rec = store.records.find(r => r.id === btn.dataset.dupRec);
    if (rec) {
      const copy = { ...rec, id: uid('rec'), d: todayISO(), createdAt: new Date().toISOString() };
      ui.modal = { type: 'recordForm', record: copy };
      renderModals();
    }
    return;
  }

  if (btn.dataset.linkRec) {
    const rec = store.records.find(r => r.id === btn.dataset.linkRec);
    if (rec) {
      const linked = { petId: rec.petId, d: rec.d, k: rec.k, ep: episodeKey(rec), h: new Date().toTimeString().slice(0, 5) };
      ui.modal = { type: 'recordForm', record: linked };
      renderModals();
    }
    return;
  }

  if (btn.dataset.delRec) {
    if (!btn.dataset.sure) {
      btn.dataset.sure = '1';
      btn.textContent = t('confirmDelete');
      return;
    }
    await dbDelete('records', btn.dataset.delRec);
    await reloadStoreFromDB();
    syncStoreToLocalStorage();
    renderApp();
    return;
  }

  if (btn.dataset.histMode) { ui.histMode = btn.dataset.histMode; renderApp(); return; }
  if (btn.dataset.histOrder) { ui.histAsc = !ui.histAsc; renderApp(); return; }
  if (btn.dataset.histClear) { ui.histSearch = ui.histCat = ui.histYear = ui.histMonth = ui.histFrom = ui.histTo = ui.histMed = ''; ui.histOnlyMedia = false; renderApp(); return; }
  if (btn.dataset.calNav) {
    const [y, m] = ui.calMonth.split('-').map(Number);
    ui.calMonth = new Date(y, m - 1 + Number(btn.dataset.calNav), 15).toISOString().slice(0, 7);
    renderApp();
    return;
  }
  if (btn.dataset.calPickDay) {
    ui.histFrom = ui.histTo = btn.dataset.calPickDay;
    ui.histMode = 'timeline';
    renderApp();
    return;
  }

  if (btn.dataset.symTab) { ui.symSubTab = btn.dataset.symTab; renderApp(); return; }
  if (btn.dataset.careTab) { ui.careSubTab = btn.dataset.careTab; renderApp(); return; }
  if (btn.dataset.fileFilter) { ui.fileFilter = btn.dataset.fileFilter; renderApp(); return; }
  if (btn.dataset.anHeat) { ui.anHeatCat = btn.dataset.anHeat; renderApp(); return; }
  if (btn.dataset.heatYm) {
    ui.petTab = 'historial';
    ui.histCat = ui.anHeatCat;
    ui.histYear = btn.dataset.heatYm.slice(0, 4);
    ui.histMonth = btn.dataset.heatYm.slice(5, 7);
    renderApp();
    return;
  }

  if (btn.dataset.openMedModal) {
    const id = btn.dataset.openMedModal;
    const med = id === 'new' ? null : store.medications.find(x => x.id === id);
    ui.modal = { type: 'medForm', med };
    renderModals();
    return;
  }
  if (btn.dataset.delMed) {
    await dbDelete('medications', btn.dataset.delMed);
    await reloadStoreFromDB();
    syncStoreToLocalStorage();
    renderApp();
    return;
  }
  if (btn.dataset.openNutModal) { ui.modal = { type: 'nutForm' }; renderModals(); return; }
  if (btn.dataset.delNut) { await dbDelete('nutrition', btn.dataset.delNut); await reloadStoreFromDB(); syncStoreToLocalStorage(); renderApp(); return; }
  if (btn.dataset.openVacModal) { ui.modal = { type: 'vacForm' }; renderModals(); return; }
  if (btn.dataset.delVac) { await dbDelete('vaccines', btn.dataset.delVac); await reloadStoreFromDB(); syncStoreToLocalStorage(); renderApp(); return; }
  if (btn.dataset.openRemModal) { ui.modal = { type: 'remForm' }; renderModals(); return; }
  if (btn.dataset.delRem) { await dbDelete('reminders', btn.dataset.delRem); await reloadStoreFromDB(); syncStoreToLocalStorage(); renderApp(); return; }

  if (btn.dataset.openLightbox) {
    const item = await getAttachmentFull(btn.dataset.openLightbox);
    if (item) {
      ui.modal = { type: 'lightbox', item };
      renderModals();
    }
    return;
  }

  if (btn.dataset.printCleanPdf) {
    const pet = getActivePet();
    if (pet) generateFormattedVeterinaryPDF(pet);
    return;
  }

  if (btn.dataset.exportPetCsv || btn.dataset.exportAllCsv) {
    const pet = btn.dataset.exportPetCsv ? getActivePet() : null;
    const list = pet ? getPetRecords(pet.id) : store.records;
    const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const rows = [['Pet', 'Date', 'Time', 'Category', 'Title', 'Summary'].map(q).join(',')];
    list.forEach(r => {
      const pName = store.pets.find(x => x.id === r.petId)?.name || '';
      rows.push([pName, r.d, r.h || '', getCatLabel(r.k), r.ti || '', buildRecordSummaryText(r)].map(q).join(','));
    });
    const blob = new Blob(['\ufeff' + rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = pet ? `${pet.name.toLowerCase()}-records.csv` : 'pethealth-all-records.csv';
    a.click();
    return;
  }

  if (btn.dataset.exportJson) {
    const snapshot = {
      platform: 'PetHealth & Co',
      version: 1,
      exportedAt: new Date().toISOString(),
      pets: store.pets,
      records: store.records,
      medications: store.medications,
      nutrition: store.nutrition,
      vaccines: store.vaccines,
      reminders: store.reminders
    };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `pethealth-backup-${todayISO()}.json`;
    a.click();
    return;
  }

  if (btn.dataset.loadDemoEn) {
    const demo = buildEnglishSampleDataset();
    await hydrateDatabaseFromSnapshot(demo);
    for (const a of demo.attachments) await getAttachmentUrl(a.id);
    savePrefs({ activePetId: demo.pets[0].id });
    ui.statusMsg = t('demoLoadedMsg');
    renderApp();
    return;
  }
});

// Inputs y filtros en vivo
document.addEventListener('input', e => {
  const id = e.target.id;
  const val = e.target.value;
  if (id === 'cmd-palette-input' && ui.modal?.type === 'commandPalette') {
    ui.modal.query = val;
    ui.modal.selectedIndex = 0;
    renderModals();
    const el = document.getElementById('cmd-palette-input');
    if (el) { el.focus(); el.setSelectionRange(val.length, val.length); }
    return;
  }
  if (id === 'inp-pet-search') { ui.petSearch = val; renderApp(); const el = document.getElementById('inp-pet-search'); if (el) { el.focus(); el.setSelectionRange(val.length, val.length); } return; }
  if (id === 'inp-hist-search') { ui.histSearch = val; renderApp(); const el = document.getElementById('inp-hist-search'); if (el) { el.focus(); el.setSelectionRange(val.length, val.length); } return; }
  if (id === 'inp-hist-med') { ui.histMed = val; renderApp(); const el = document.getElementById('inp-hist-med'); if (el) { el.focus(); el.setSelectionRange(val.length, val.length); } return; }
  if (id === 'inp-rep-notes') { ui.repNotes = val; }
});

document.addEventListener('change', async e => {
  const el = e.target;
  if (el.id === 'sel-rec-cat-dynamic' && ui.modal?.type === 'recordForm') {
    const fd = new FormData(document.getElementById('form-record'));
    ui.modal.record = { ...(ui.modal.record || {}), ...Object.fromEntries(fd.entries()), k: el.value };
    renderModals();
    return;
  }
  if (el.id === 'sel-global-pet-filter' || el.id === 'sel-hist-pet') { ui.globalPetFilter = el.value; renderApp(); return; }
  if (el.id === 'sel-hist-cat') { ui.histCat = el.value; renderApp(); return; }
  if (el.id === 'sel-hist-year') { ui.histYear = el.value; renderApp(); return; }
  if (el.id === 'sel-hist-month') { ui.histMonth = el.value; renderApp(); return; }
  if (el.id === 'inp-hist-from') { ui.histFrom = el.value; renderApp(); return; }
  if (el.id === 'inp-hist-to') { ui.histTo = el.value; renderApp(); return; }
  if (el.id === 'chk-hist-media') { ui.histOnlyMedia = el.checked; renderApp(); return; }
  if (el.id === 'sel-rep-type') { ui.repType = el.value; renderApp(); return; }
  if (el.id === 'inp-rep-from') { ui.repFrom = el.value; renderApp(); return; }
  if (el.id === 'inp-rep-to') { ui.repTo = el.value; renderApp(); return; }
  if (el.id === 'sel-pref-lang') { savePrefs({ lang: el.value }); renderApp(); return; }
  if (el.id === 'sel-pref-theme') { savePrefs({ theme: el.value }); renderApp(); return; }
  if (el.id === 'sel-pref-unit') { savePrefs({ weightUnit: el.value }); renderApp(); return; }

  if (el.dataset.togglePetMod) {
    const pet = getActivePet();
    if (pet) {
      pet.modules = { ...(pet.modules || {}), [el.dataset.togglePetMod]: el.checked };
      await dbPut('pets', pet);
      await reloadStoreFromDB();
      syncStoreToLocalStorage();
      renderApp();
    }
    return;
  }

  if ((el.id === 'inp-import-json' || el.id === 'inp-import-json-welcome') && el.files?.[0]) {
    try {
      const text = await el.files[0].text();
      const parsed = JSON.parse(text);
      if (!parsed || !Array.isArray(parsed.pets)) throw new Error('Invalid JSON');
      await hydrateDatabaseFromSnapshot(parsed);
      if (store.pets.length > 0) savePrefs({ activePetId: store.pets[0].id });
      ui.statusMsg = getPrefs().lang === 'en' ? 'Backup restored and saved locally.' : 'Respaldo restaurado y guardado localmente.';
      renderApp();
    } catch {
      ui.statusMsg = getPrefs().lang === 'en' ? 'Could not read the JSON backup file.' : 'No se pudo leer el archivo JSON.';
      renderApp();
    }
  }
});

// Envío de formularios
document.addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target;

  if (form.id === 'form-pet') {
    const fd = new FormData(form);
    const existing = ui.modal?.pet;
    const species = fd.get('species') || 'gato';
    const pet = {
      ...(existing || { id: uid('pet'), modules: { ...(SPECIES_PRESETS[species]?.modules || SPECIES_PRESETS.gato.modules) }, createdAt: new Date().toISOString() }),
      name: fd.get('name').trim(),
      species,
      breed: fd.get('breed').trim(),
      sex: fd.get('sex'),
      birthDate: fd.get('birthDate'),
      neutered: fd.get('neutered').trim(),
      microchip: fd.get('microchip').trim(),
      vetDoctor: fd.get('vetDoctor').trim(),
      vetClinic: fd.get('vetClinic').trim(),
      allergies: fd.get('allergies').trim(),
      conditions: fd.get('conditions').trim(),
      updatedAt: new Date().toISOString()
    };
    const photoFile = fd.get('photo');
    if (photoFile && photoFile.size > 0) {
      const saved = await saveAttachmentBlob(photoFile, { petId: pet.id, category: 'o' });
      pet.photoId = saved.id;
    }
    await dbPut('pets', pet);
    await reloadStoreFromDB();
    syncStoreToLocalStorage();
    savePrefs({ activePetId: pet.id });
    ui.modal = null;
    renderApp();
    return;
  }

  if (form.id === 'form-record') {
    const fd = new FormData(form);
    const existing = ui.modal?.record;
    const recId = existing?.id || uid('rec');
    const petId = fd.get('petId');
    const k = fd.get('k');
    const d = fd.get('d');
    const attachments = [...(existing?.attachments || [])];

    for (const file of fd.getAll('files')) {
      if (file && file.size > 0) {
        const saved = await saveAttachmentBlob(file, { petId, recordId: recId, category: k, date: d });
        attachments.push(saved);
      }
    }

    const rec = {
      ...(existing || { createdAt: new Date().toISOString() }),
      id: recId,
      petId,
      k,
      d,
      h: fd.get('h') || '',
      ti: (fd.get('ti') || '').trim(),
      x: (fd.get('x') || '').trim(),
      cont: fd.get('cont') || '',
      meal: fd.get('meal') || '',
      respContext: fd.get('respContext') || '',
      dur: fd.get('dur') || '',
      int: fd.get('int') || '',
      med: fd.get('med') || '',
      digConsistency: fd.get('digConsistency') || '',
      kg: fd.get('kg') ? Number(fd.get('kg')) : '',
      attachments,
      updatedAt: new Date().toISOString()
    };

    await dbPut('records', rec);
    await reloadStoreFromDB();
    syncStoreToLocalStorage();
    ui.modal = null;
    renderApp();
    return;
  }

  if (form.id === 'form-med') {
    const pet = getActivePet();
    if (!pet) return;
    const fd = new FormData(form);
    const med = {
      ...(ui.modal?.med || { id: uid('med'), petId: pet.id }),
      name: fd.get('name').trim(),
      dose: fd.get('dose').trim(),
      frequency: fd.get('frequency').trim(),
      startDate: fd.get('startDate'),
      endDate: fd.get('endDate'),
      active: Boolean(fd.get('active')),
      notes: fd.get('notes').trim()
    };
    await dbPut('medications', med);
    await reloadStoreFromDB();
    syncStoreToLocalStorage();
    ui.modal = null;
    renderApp();
    return;
  }

  if (form.id === 'form-nut') {
    const pet = getActivePet();
    if (!pet) return;
    const fd = new FormData(form);
    await dbPut('nutrition', {
      id: uid('nut'),
      petId: pet.id,
      brand: fd.get('brand').trim(),
      product: fd.get('product').trim(),
      startDate: fd.get('startDate'),
      reactions: fd.get('reactions').trim()
    });
    await reloadStoreFromDB();
    syncStoreToLocalStorage();
    ui.modal = null;
    renderApp();
    return;
  }

  if (form.id === 'form-vac') {
    const pet = getActivePet();
    if (!pet) return;
    const fd = new FormData(form);
    await dbPut('vaccines', {
      id: uid('vac'),
      petId: pet.id,
      kind: fd.get('kind'),
      name: fd.get('name').trim(),
      date: fd.get('date'),
      nextDate: fd.get('nextDate')
    });
    await reloadStoreFromDB();
    syncStoreToLocalStorage();
    ui.modal = null;
    renderApp();
    return;
  }

  if (form.id === 'form-rem') {
    const pet = getActivePet();
    if (!pet) return;
    const fd = new FormData(form);
    await dbPut('reminders', {
      id: uid('rem'),
      petId: pet.id,
      title: fd.get('title').trim(),
      date: fd.get('date'),
      notes: fd.get('notes').trim()
    });
    await reloadStoreFromDB();
    syncStoreToLocalStorage();
    ui.modal = null;
    renderApp();
  }
});

// Inicialización
(async function boot() {
  applyTheme();
  await initDatabase();
  renderApp();
})();
