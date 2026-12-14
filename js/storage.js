// ============================================================================
// 6. PERSISTENCIA EN INDEXEDDB + LOCALSTORAGE
// ============================================================================
const DB_NAME = 'pethealth_co_db_v1';
const DB_VERSION = 1;
const STORES = ['pets', 'records', 'medications', 'nutrition', 'vaccines', 'reminders', 'attachments', 'meta'];
const LOCAL_DATA_KEY = 'pethealth_co_data_v1';
const PREFS_KEY = 'pethealth_co_prefs_v1';

const store = {
  pets: [],
  records: [],
  medications: [],
  nutrition: [],
  vaccines: [],
  reminders: [],
  attachmentsMeta: []
};

let dbInstance = null;
const attachmentUrlCache = new Map();

function getPrefs() {
  try {
    return {
      lang: 'en',
      theme: 'light',
      weightUnit: 'kg',
      activePetId: '',
      customTags: [],
      ...JSON.parse(localStorage.getItem(PREFS_KEY) || '{}')
    };
  } catch {
    return { lang: 'en', theme: 'light', weightUnit: 'kg', activePetId: '', customTags: [] };
  }
}

function savePrefs(patch) {
  const next = { ...getPrefs(), ...patch };
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  } catch (e) {
    console.warn('Could not save preferences:', e);
  }
  return next;
}

function openDB() {
  if (dbInstance) return Promise.resolve(dbInstance);
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const name of STORES) {
        if (!db.objectStoreNames.contains(name)) {
          db.createObjectStore(name, { keyPath: 'id' });
        }
      }
    };
    req.onsuccess = () => {
      dbInstance = req.result;
      resolve(dbInstance);
    };
    req.onerror = () => reject(req.error);
  });
}

async function dbGetAll(storeName) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const req = tx.objectStore(storeName).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

async function dbPut(storeName, item) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(item);
    tx.oncomplete = () => resolve(item);
    tx.onerror = () => reject(tx.error);
  });
}

async function dbDelete(storeName, id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function dbClearStore(storeName) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function syncStoreToLocalStorage() {
  try {
    const snapshot = {
      platform: 'PetHealth & Co',
      version: 1,
      updatedAt: new Date().toISOString(),
      pets: store.pets,
      records: store.records,
      medications: store.medications,
      nutrition: store.nutrition,
      vaccines: store.vaccines,
      reminders: store.reminders
    };
    localStorage.setItem(LOCAL_DATA_KEY, JSON.stringify(snapshot));
  } catch (e) {
    console.warn('Could not sync data snapshot to localStorage:', e);
  }
}

function readSnapshotFromLocalStorage() {
  try {
    const raw = localStorage.getItem(LOCAL_DATA_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.pets)) return parsed;
    return null;
  } catch {
    return null;
  }
}

async function hydrateDatabaseFromSnapshot(snapshot) {
  await dbClearStore('pets');
  await dbClearStore('records');
  await dbClearStore('medications');
  await dbClearStore('nutrition');
  await dbClearStore('vaccines');
  await dbClearStore('reminders');
  if (Array.isArray(snapshot.attachments)) {
    await dbClearStore('attachments');
    attachmentUrlCache.clear();
  }

  for (const p of (snapshot.pets || [])) await dbPut('pets', p);
  for (const r of (snapshot.records || [])) await dbPut('records', r);
  for (const m of (snapshot.medications || [])) await dbPut('medications', m);
  for (const n of (snapshot.nutrition || [])) await dbPut('nutrition', n);
  for (const v of (snapshot.vaccines || [])) await dbPut('vaccines', v);
  for (const rem of (snapshot.reminders || [])) await dbPut('reminders', rem);
  for (const att of (snapshot.attachments || [])) await dbPut('attachments', att);

  await reloadStoreFromDB();
  syncStoreToLocalStorage();
}

async function saveAttachmentBlob(file, meta = {}) {
  const id = uid('att');
  const item = {
    id,
    petId: meta.petId || '',
    recordId: meta.recordId || '',
    name: file.name || 'file',
    type: file.type || 'application/octet-stream',
    size: file.size || 0,
    category: meta.category || 'e',
    date: meta.date || todayISO(),
    blob: file,
    createdAt: new Date().toISOString()
  };
  await dbPut('attachments', item);
  store.attachmentsMeta.push({ id: item.id, petId: item.petId, recordId: item.recordId, name: item.name, type: item.type, size: item.size, category: item.category, date: item.date, createdAt: item.createdAt });
  const url = URL.createObjectURL(file);
  attachmentUrlCache.set(id, url);
  return { id, name: item.name, type: item.type };
}

async function getAttachmentUrl(id) {
  if (!id) return '';
  if (attachmentUrlCache.has(id)) return attachmentUrlCache.get(id);
  const db = await openDB();
  return new Promise(resolve => {
    const tx = db.transaction('attachments', 'readonly');
    const req = tx.objectStore('attachments').get(id);
    req.onsuccess = () => {
      const res = req.result;
      if (res && res.blob) {
        const url = URL.createObjectURL(res.blob);
        attachmentUrlCache.set(id, url);
        resolve(url);
      } else {
        resolve('');
      }
    };
    req.onerror = () => resolve('');
  });
}

async function getAttachmentFull(id) {
  const db = await openDB();
  return new Promise(resolve => {
    const tx = db.transaction('attachments', 'readonly');
    const req = tx.objectStore('attachments').get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => resolve(null);
  });
}

async function reloadStoreFromDB() {
  const [pets, records, medications, nutrition, vaccines, reminders, atts] = await Promise.all([
    dbGetAll('pets'),
    dbGetAll('records'),
    dbGetAll('medications'),
    dbGetAll('nutrition'),
    dbGetAll('vaccines'),
    dbGetAll('reminders'),
    dbGetAll('attachments')
  ]);
  store.pets = pets.sort((a, b) => (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0) || a.name.localeCompare(b.name));
  store.records = records.sort((a, b) => (b.d + (b.h || '')).localeCompare(a.d + (a.h || '')));
  store.medications = medications.sort((a, b) => (b.startDate || '').localeCompare(a.startDate || ''));
  store.nutrition = nutrition.sort((a, b) => (b.startDate || '').localeCompare(a.startDate || ''));
  store.vaccines = vaccines.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  store.reminders = reminders.sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  store.attachmentsMeta = atts.map(a => ({ id: a.id, petId: a.petId, recordId: a.recordId, name: a.name, type: a.type, size: a.size, category: a.category, date: a.date, createdAt: a.createdAt }));
}

async function initDatabase() {
  await openDB();
  await reloadStoreFromDB();

  // If IndexedDB is empty, check if user already has a snapshot saved in localStorage
  if (store.pets.length === 0) {
    const saved = readSnapshotFromLocalStorage();
    if (saved && saved.pets && saved.pets.length > 0) {
      await hydrateDatabaseFromSnapshot(saved);
    }
  } else {
    syncStoreToLocalStorage();
  }

  for (const p of store.pets) {
    if (p.photoId) await getAttachmentUrl(p.photoId);
  }
  for (const a of store.attachmentsMeta) {
    await getAttachmentUrl(a.id);
  }

  const prefs = getPrefs();
  if (store.pets.length > 0 && (!prefs.activePetId || !store.pets.some(p => p.id === prefs.activePetId))) {
    savePrefs({ activePetId: store.pets[0].id });
  }
}
