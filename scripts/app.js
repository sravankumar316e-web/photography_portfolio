/* ═══════════════════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════════════════ */
/* Gallery seed data is maintained in scripts/data.js. */
const DEFAULT_PHOTOS = window.DEFAULT_PHOTOS;

/* ═══════════════════════════════════════════════════════════
   STATE
═══════════════════════════════════════════════════════════ */
let editMode = false;
let currentFilter = 'all';
let currentAlbum = 'all';
let albums = [];
let albumSaving = false;
let photos = [];       // working set
let lbPhotos = [];
let lbIndex  = 0;
let pendingImgDataUrl = null;
let photoReadVersion = 0;
let photoSaving = false;
let editingPhotoId    = null;
let pendingReplacement = null;
let replacementReadVersion = 0;
let replacementSaving = false;
let nextId = 1000;
let dialogOpener = null;
let draggedPhotoId = null;

function showDialog(id, focusSelector) {
  const dialog = document.getElementById(id);
  dialogOpener = document.activeElement;
  dialog.hidden = false;
  dialog.classList.add('open');
  dialog.querySelector(focusSelector).focus();
}

function hideDialog(id) {
  const dialog = document.getElementById(id);
  dialog.classList.remove('open');
  dialog.hidden = true;
  if (dialogOpener && dialogOpener.isConnected) dialogOpener.focus();
  dialogOpener = null;
}

/* ═══════════════════════════════════════════════════════════
   STORAGE
═══════════════════════════════════════════════════════════ */
const STORAGE_KEY  = 'vs_portfolio_v2';
const IMAGES_KEY   = 'vs_images_v2';
const ABOUT_KEY    = 'vs_about_photo';
const DATABASE_NAME = 'visual_stories_portfolio';
let saveQueue = Promise.resolve();
let storageAvailable = true;
let textRevision = 0;
let savedTextRevision = 0;
let pendingSaves = 0;
let resettingPortfolio = false;

function hasUnsavedText() { return textRevision !== savedTextRevision; }

function updateSaveIndicator() {
  const indicator = document.getElementById('save-indicator');
  indicator.classList.toggle('unsaved', hasUnsavedText());
  if (hasUnsavedText()) {
    indicator.textContent = 'Unsaved text changes';
    indicator.classList.add('show');
  } else if (pendingSaves > 0) {
    indicator.textContent = 'Saving…';
    indicator.classList.add('show');
  } else {
    indicator.classList.remove('show');
  }
}

// Preserve the portfolio's simple formatting without restoring arbitrary HTML.
function restoreTextContent(textMap) {
  if (!textMap || typeof textMap !== 'object') return;
  const allowedIds = new Set([...EDITABLE_IDS, 'stat-0', 'stat-1', 'stat-2', 'stat-3']);
  const allowedTags = new Set(['BR', 'EM', 'STRONG', 'B', 'I', 'SPAN', 'DIV', 'P']);
  for (const [id, html] of Object.entries(textMap)) {
    if (!allowedIds.has(id) || typeof html !== 'string') continue;
    const target = document.getElementById(id);
    if (!target) continue;
    const template = document.createElement('template');
    template.innerHTML = html;
    function clean(node) {
      if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent);
      if (node.nodeType !== Node.ELEMENT_NODE) return document.createDocumentFragment();
      if (!allowedTags.has(node.tagName)) return document.createTextNode(node.textContent);
      const element = document.createElement(node.tagName.toLowerCase());
      if (id === 'about-skills' && node.tagName === 'SPAN' && node.classList.contains('skill-tag')) element.className = 'skill-tag';
      node.childNodes.forEach(child => element.appendChild(clean(child)));
      return element;
    }
    const fragment = document.createDocumentFragment();
    template.content.childNodes.forEach(node => fragment.appendChild(clean(node)));
    target.replaceChildren(fragment);
  }
}

function openPortfolioDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('portfolio');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function portfolioTransaction(mode, action) {
  const db = await openPortfolioDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction('portfolio', mode);
      const request = action(transaction.objectStore('portfolio'));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error || new Error('Storage transaction aborted'));
    });
  } finally { db.close(); }
}

function saveAll() {
  if (!storageAvailable) {
    alert('Browser storage could not be opened. Changes have not been saved; reload and check storage access.');
    return Promise.resolve(false);
  }
  // Save text content
  const textIds = [
    'hero-eyebrow','hero-title','hero-sub',
    'stat-label-0','stat-label-1','stat-label-2','stat-label-3',
    'stat-0','stat-1','stat-2','stat-3',
    'portfolio-label','portfolio-title',
    'about-tag','about-title','about-bio1','about-bio2','about-skills',
    'services-label','services-title',
    'svc-name-0','svc-desc-0','svc-name-1','svc-desc-1',
    'svc-name-2','svc-desc-2','svc-name-3','svc-desc-3',
    'svc-name-4','svc-desc-4','svc-name-5','svc-desc-5',
    'testimonials-label','testimonials-title',
    'testi-text-0','testi-name-0','testi-role-0','testi-initials-0',
    'testi-text-1','testi-name-1','testi-role-1','testi-initials-1',
    'testi-text-2','testi-name-2','testi-role-2','testi-initials-2',
    'contact-label','contact-title','contact-sub',
    'contact-email','contact-phone','contact-instagram',
    'footer-copy',
  ];
  const textMap = {};
  textIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) textMap[id] = el.innerHTML;
  });

  // Save metadata and image data together so they cannot get out of sync.
  const snapshot = { textMap, photos: photos.map(p => ({...p})), albums: albums.map(album => ({...album})), nextId };
  const snapshotRevision = textRevision;
  pendingSaves++;
  updateSaveIndicator();
  saveQueue = saveQueue.catch(() => {}).then(() => portfolioTransaction('readwrite', store => store.put(snapshot, 'current')));
  return saveQueue.then(() => {
    savedTextRevision = Math.max(savedTextRevision, snapshotRevision);
    pendingSaves--;
    if (!hasUnsavedText() && pendingSaves === 0) flashSaved();
    else updateSaveIndicator();
    return true;
  }).catch(() => {
    pendingSaves--;
    updateSaveIndicator();
    alert('Changes could not be saved in this browser. Check available storage and try again.');
    return false;
  });
}

async function loadFromStorage() {
  try {
    const saved = await portfolioTransaction('readonly', store => store.get('current'));
    if (saved) {
      photos = saved.photos;
      albums = Array.isArray(saved.albums) ? saved.albums : [];
      nextId = saved.nextId || nextId;
      restoreTextContent(saved.textMap);
      const aboutSrc = localStorage.getItem(ABOUT_KEY);
      if (aboutSrc) restoreAboutPhoto(aboutSrc);
      return;
    }
  } catch (error) {
    storageAvailable = false;
    console.error('Could not read portfolio storage:', error);
    alert('Could not open browser photo storage. Changes may not be saved.');
  }
  const raw = localStorage.getItem(STORAGE_KEY);
  const imgRaw = localStorage.getItem(IMAGES_KEY);
  const imgStore = imgRaw ? JSON.parse(imgRaw) : {};
  const aboutSrc = localStorage.getItem(ABOUT_KEY);

  // Restore about photo
  if (aboutSrc) restoreAboutPhoto(aboutSrc);

  if (!raw) {
    photos = DEFAULT_PHOTOS.map(p => ({...p}));
    return;
  }
  const data = JSON.parse(raw);
  if (data.nextId) nextId = data.nextId;

  // Restore photos
  if (data.meta) {
    photos = data.meta.map(p => {
      const src = p.custom ? imgStore[p.id] : null;
      return {...p, src};
    });
  } else {
    photos = DEFAULT_PHOTOS.map(p => ({...p}));
  }

  // Restore text
  if (data.textMap) {
    restoreTextContent(data.textMap);
    // Re-observe stat counters after restore
    document.querySelectorAll('[data-target]').forEach(el => counterObserver.observe(el));
  }
}

async function resetAll() {
  if (!confirm('Reset everything to defaults? This cannot be undone.')) return;
  try {
    await saveQueue.catch(() => {});
    await portfolioTransaction('readwrite', store => store.delete('current'));
  } catch (error) {
    alert('Could not reset browser photo storage. Nothing was reset.');
    return;
  }
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(IMAGES_KEY);
  localStorage.removeItem(ABOUT_KEY);
  resettingPortfolio = true;
  location.reload();
}

function flashSaved() {
  const el = document.getElementById('save-indicator');
  el.classList.remove('unsaved');
  el.textContent = 'Saved!';
  el.classList.add('show');
  setTimeout(() => { if (!hasUnsavedText() && pendingSaves === 0) el.classList.remove('show'); }, 2500);
}

/* ═══════════════════════════════════════════════════════════
   EDIT MODE
═══════════════════════════════════════════════════════════ */
const EDITABLE_IDS = [
  'hero-eyebrow','hero-title','hero-sub',
  'stat-label-0','stat-label-1','stat-label-2','stat-label-3',
  'portfolio-label','portfolio-title',
  'about-tag','about-title','about-bio1','about-bio2','about-skills',
  'services-label','services-title',
  'svc-name-0','svc-desc-0','svc-name-1','svc-desc-1',
  'svc-name-2','svc-desc-2','svc-name-3','svc-desc-3',
  'svc-name-4','svc-desc-4','svc-name-5','svc-desc-5',
  'testimonials-label','testimonials-title',
  'testi-text-0','testi-name-0','testi-role-0','testi-initials-0',
  'testi-text-1','testi-name-1','testi-role-1','testi-initials-1',
  'testi-text-2','testi-name-2','testi-role-2','testi-initials-2',
  'contact-label','contact-title','contact-sub',
  'contact-email','contact-phone','contact-instagram',
  'footer-copy',
];

function toggleEditMode() {
  if (editMode && hasUnsavedText() && !confirm('Text changes have not been saved. Exit Edit Mode anyway? The changes will remain on this page until you refresh or close it.')) return;
  editMode = !editMode;
  document.body.classList.toggle('edit-mode', editMode);
  document.getElementById('edit-toggle').classList.toggle('active', editMode);
  document.getElementById('edit-bar').classList.toggle('visible', editMode);

  EDITABLE_IDS.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (editMode) {
      el.setAttribute('contenteditable', 'true');
      el.setAttribute('spellcheck', 'true');
    } else {
      el.removeAttribute('contenteditable');
      el.removeAttribute('spellcheck');
    }
  });

  buildGrid(currentFilter);
}

document.addEventListener('input', event => {
  const editable = event.target.closest('[contenteditable="true"]');
  if (!editable || !EDITABLE_IDS.includes(editable.id)) return;
  textRevision++;
  updateSaveIndicator();
});

window.addEventListener('beforeunload', event => {
  if (resettingPortfolio || (!hasUnsavedText() && pendingSaves === 0)) return;
  event.preventDefault();
  event.returnValue = '';
});

// Paste text only: browsers must not insert executable markup into editable areas.
document.addEventListener('paste', event => {
  if (!editMode || !event.target.closest('[contenteditable="true"]')) return;
  event.preventDefault();
  document.execCommand('insertText', false, event.clipboardData.getData('text/plain'));
});

/* ═══════════════════════════════════════════════════════════
   PHOTO GRID
═══════════════════════════════════════════════════════════ */
function generateSrc(photo) {
  if (photo.src) return photo.src;
  const [h, s, l] = photo.hue.split(',');
  const l2 = Math.max(parseInt(l) - 12, 8);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="${photo.w*80}" height="${photo.h*80}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="hsl(${h},${s},${parseInt(l)+8}%)"/>
      <stop offset="100%" stop-color="hsl(${h},${s},${l2}%)"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle"
        font-family="Georgia,serif" font-size="14" fill="rgba(255,255,255,0.2)"
        font-style="italic">${String(photo.title).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]))}</text>
</svg>`)}`;
}

function focusGalleryItem(item) {
  document.querySelectorAll('#photo-grid .grid-item[role="button"]').forEach(photo => { photo.tabIndex = -1; });
  item.tabIndex = 0;
  item.focus();
}

function moveGalleryFocus(item, key) {
  const rect = item.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const horizontal = key === 'ArrowLeft' || key === 'ArrowRight';
  const direction = key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 1;
  let best = null;
  let bestScore = Infinity;
  document.querySelectorAll('#photo-grid .grid-item[role="button"]').forEach(candidate => {
    if (candidate === item) return;
    const box = candidate.getBoundingClientRect();
    const dx = box.left + box.width / 2 - x;
    const dy = box.top + box.height / 2 - y;
    const primary = horizontal ? dx : dy;
    const secondary = horizontal ? dy : dx;
    if (primary * direction <= 1) return;
    const score = Math.abs(primary) + Math.abs(secondary) * 2;
    if (score < bestScore) { best = candidate; bestScore = score; }
  });
  if (best) focusGalleryItem(best);
}

const descriptionFonts = {
  italic: { family: 'Georgia, serif', style: 'italic' },
  serif: { family: 'Georgia, serif', style: 'normal' },
  sans: { family: 'system-ui, sans-serif', style: 'normal' },
  cursive: { family: 'cursive', style: 'normal' },
};
const descriptionSizes = { small: '.78rem', medium: '.95rem', large: '1.1rem' };

function normalizeDescriptionStyle(value = {}) {
  value = value && typeof value === 'object' ? value : {};
  return {
    font: Object.hasOwn(descriptionFonts, value.font) ? value.font : 'italic',
    size: Object.hasOwn(descriptionSizes, value.size) ? value.size : 'small',
    color: /^#[0-9a-f]{6}$/i.test(value.color || '') ? value.color : '#ffffff',
  };
}

function applyDescriptionStyle(element, value) {
  const style = normalizeDescriptionStyle(value);
  element.style.fontFamily = descriptionFonts[style.font].family;
  element.style.fontStyle = descriptionFonts[style.font].style;
  element.style.fontWeight = '400';
  element.style.fontSize = descriptionSizes[style.size];
  element.style.color = style.color;
}

function readDescriptionStyle(prefix) {
  return normalizeDescriptionStyle({
    font: document.getElementById(`${prefix}-style`).value,
    size: document.getElementById(`${prefix}-size`).value,
    color: document.getElementById(`${prefix}-color`).value,
  });
}

function updateDescriptionPreview(prefix) {
  const preview = document.getElementById(`${prefix}-style-preview`);
  preview.textContent = document.getElementById(`${prefix}-alt-input`).value || 'Your photo description';
  applyDescriptionStyle(preview, readDescriptionStyle(prefix));
}

function setDescriptionControls(prefix, value, imageSrc) {
  const style = normalizeDescriptionStyle(value);
  document.getElementById(`${prefix}-style`).value = style.font;
  document.getElementById(`${prefix}-size`).value = style.size;
  document.getElementById(`${prefix}-color`).value = style.color;
  const image = document.getElementById(`${prefix}-style-image`);
  if (imageSrc) image.src = imageSrc;
  else image.removeAttribute('src');
  updateDescriptionPreview(prefix);
}

['photo', 'meta'].forEach(prefix => {
  ['alt-input', 'style', 'size', 'color'].forEach(suffix => {
    document.getElementById(`${prefix}-${suffix}`).addEventListener('input', () => updateDescriptionPreview(prefix));
  });
});

function photoMatchesFilters(photo) {
  return (currentFilter === 'all' || photo.cat === currentFilter) &&
    (currentAlbum === 'all' || photo.albumId === currentAlbum);
}

function populateAlbumSelect(select, selected, firstValue, firstLabel) {
  select.replaceChildren(new Option(firstLabel, firstValue));
  albums.forEach(album => select.add(new Option(album.name, album.id)));
  select.value = albums.some(album => album.id === selected) ? selected : firstValue;
}

function refreshAlbums() {
  const filter = document.getElementById('album-filter');
  populateAlbumSelect(filter, currentAlbum, 'all', 'All albums');
  currentAlbum = filter.value;
  document.getElementById('album-rename').disabled = currentAlbum === 'all' || albumSaving;
  document.getElementById('album-delete').disabled = currentAlbum === 'all' || albumSaving;
  document.getElementById('album-create').disabled = albumSaving;
}

async function saveAlbumChange(change) {
  if (albumSaving) return;
  const previousAlbums = albums.map(album => ({...album}));
  const previousPhotoAlbums = photos.map(photo => photo.albumId);
  const previousSelection = currentAlbum;
  change();
  albumSaving = true;
  refreshAlbums();
  const saved = await saveAll();
  if (!saved) {
    albums = previousAlbums;
    photos.forEach((photo, index) => { photo.albumId = previousPhotoAlbums[index]; });
    currentAlbum = previousSelection;
  }
  albumSaving = false;
  refreshAlbums();
  buildGrid(currentFilter);
}

function promptAlbumName(defaultName = '') {
  const value = prompt('Album name (up to 60 characters):', defaultName);
  if (value === null) return null;
  const name = value.trim();
  if (!name || name.length > 60) { alert('Please enter an album name between 1 and 60 characters.'); return null; }
  if (albums.some(album => album.name.toLowerCase() === name.toLowerCase() && album.name !== defaultName)) {
    alert('An album with that name already exists.'); return null;
  }
  return name;
}

document.getElementById('album-filter').addEventListener('change', event => {
  currentAlbum = event.target.value;
  refreshAlbums();
  buildGrid(currentFilter);
});
document.getElementById('album-create').addEventListener('click', () => {
  if (!editMode || albumSaving) return;
  const name = promptAlbumName();
  if (!name) return;
  const id = `album-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  saveAlbumChange(() => { albums.push({ id, name }); currentAlbum = id; });
});
document.getElementById('album-rename').addEventListener('click', () => {
  if (!editMode || albumSaving) return;
  const album = albums.find(entry => entry.id === currentAlbum);
  if (!album) return;
  const name = promptAlbumName(album.name);
  if (name && name !== album.name) saveAlbumChange(() => { album.name = name; });
});
document.getElementById('album-delete').addEventListener('click', () => {
  if (!editMode || albumSaving) return;
  const album = albums.find(entry => entry.id === currentAlbum);
  if (!album || !confirm(`Delete the album “${album.name}”? Its photos will remain in the portfolio without an album.`)) return;
  saveAlbumChange(() => {
    albums = albums.filter(entry => entry.id !== album.id);
    photos.forEach(photo => { if (photo.albumId === album.id) photo.albumId = ''; });
    currentAlbum = 'all';
  });
});

// Reorder only visible slots, keeping photos outside the current filters in place.
function reorderPhoto(sourceId, targetId, placeAfter = false, focusControl = null) {
  const visible = photos.filter(photoMatchesFilters);
  const sourceIndex = visible.findIndex(photo => photo.id === sourceId);
  const targetIndex = visible.findIndex(photo => photo.id === targetId);
  if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) return;
  const [moving] = visible.splice(sourceIndex, 1);
  const insertIndex = visible.findIndex(photo => photo.id === targetId) + (placeAfter ? 1 : 0);
  visible.splice(insertIndex, 0, moving);
  let next = 0;
  photos = photos.map(photo => photoMatchesFilters(photo) ? visible[next++] : photo);
  buildGrid(currentFilter);
  if (focusControl) {
    const tile = [...document.querySelectorAll('#photo-grid .grid-item')].find(el => el.dataset.id === String(sourceId));
    const control = tile && tile.querySelector(focusControl);
    if (control && !control.disabled) control.focus();
    else if (tile) (tile.querySelector('.eic-earlier:not(:disabled), .eic-later:not(:disabled)') || tile.querySelector('.eic-edit')).focus();
  }
  saveAll();
}

function buildGrid(filter) {
  currentFilter = filter;
  const grid = document.getElementById('photo-grid');
  grid.innerHTML = '';

  const visible = photos.filter(photoMatchesFilters);
  document.getElementById('photo-count').textContent = `${visible.length} photograph${visible.length !== 1 ? 's' : ''}`;
  document.getElementById('gallery-empty').hidden = visible.length !== 0;

  visible.forEach((photo, idx) => {
    const item = document.createElement('div');
    item.className = 'grid-item';
    item.dataset.id = photo.id;
    item.innerHTML = `
      <img loading="lazy" />
      <div class="grid-item-overlay">
        <div class="grid-item-title"></div>
        <div class="grid-item-cat"></div>
        <div class="grid-item-description" aria-hidden="true" hidden></div>
      </div>
      <div class="grid-item-zoom">
        <svg viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      </div>
      <div class="grid-item-edit-controls">
        <button class="eic-btn eic-delete" title="Delete photo">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
        </button>
        <button class="eic-btn eic-edit" title="Edit info">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z"/></svg>
        </button>
        <button type="button" class="eic-btn eic-move eic-earlier" title="Move earlier">↑</button>
        <button type="button" class="eic-btn eic-move eic-later" title="Move later">↓</button>
      </div>`;
    const image = item.querySelector('img');
    image.src = generateSrc(photo);
    image.alt = photo.alt || photo.title;
    item.querySelector('.grid-item-title').textContent = photo.title;
    item.querySelector('.grid-item-cat').textContent = photo.cat;
    const description = item.querySelector('.grid-item-description');
    if (photo.alt && photo.alt.trim()) {
      description.textContent = photo.alt;
      applyDescriptionStyle(description, photo.descriptionStyle);
      description.hidden = false;
    }
    item.querySelector('.eic-delete').addEventListener('click', event => deletePhoto(photo.id, event));
    item.querySelector('.eic-edit').addEventListener('click', event => openMetaModal(photo.id, event));
    const earlier = item.querySelector('.eic-earlier');
    const later = item.querySelector('.eic-later');
    earlier.setAttribute('aria-label', `Move ${photo.title} earlier`);
    later.setAttribute('aria-label', `Move ${photo.title} later`);
    earlier.disabled = idx === 0;
    later.disabled = idx === visible.length - 1;
    earlier.addEventListener('click', event => { event.stopPropagation(); reorderPhoto(photo.id, visible[idx - 1].id, false, '.eic-earlier'); });
    later.addEventListener('click', event => { event.stopPropagation(); reorderPhoto(photo.id, visible[idx + 1].id, true, '.eic-later'); });
    if (editMode) {
      item.draggable = true;
      image.draggable = false;
      item.addEventListener('dragstart', event => {
        if (event.target.closest('button')) { event.preventDefault(); return; }
        draggedPhotoId = photo.id;
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', String(photo.id));
        item.classList.add('dragging');
      });
      item.addEventListener('dragover', event => {
        if (draggedPhotoId === null || draggedPhotoId === photo.id) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        item.classList.add('drop-target');
      });
      item.addEventListener('dragleave', event => { if (!item.contains(event.relatedTarget)) item.classList.remove('drop-target'); });
      item.addEventListener('drop', event => {
        if (draggedPhotoId === null) return;
        event.preventDefault();
        const sourceId = draggedPhotoId;
        draggedPhotoId = null;
        reorderPhoto(sourceId, photo.id);
      });
      item.addEventListener('dragend', () => {
        draggedPhotoId = null;
        document.querySelectorAll('.grid-item.dragging, .grid-item.drop-target').forEach(el => el.classList.remove('dragging', 'drop-target'));
      });
    }
    if (!editMode) {
      item.tabIndex = idx === 0 ? 0 : -1;
      item.setAttribute('role', 'button');
      item.setAttribute('aria-label', `View photo: ${photo.title}${photo.alt ? `. ${photo.alt}` : ''}`);
      item.addEventListener('click', () => openLightbox(idx, visible));
      item.addEventListener('focus', () => {
        document.querySelectorAll('#photo-grid .grid-item[role="button"]').forEach(photo => { photo.tabIndex = photo === item ? 0 : -1; });
      });
      item.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openLightbox(idx, visible); }
        else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
          event.preventDefault();
          moveGalleryFocus(item, event.key);
        }
      });
    }
    grid.appendChild(item);
  });

  // Add tile (only in edit mode)
  const addTile = document.createElement('div');
  addTile.className = 'grid-add-tile';
  addTile.tabIndex = editMode ? 0 : -1;
  addTile.setAttribute('role', 'button');
  addTile.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
    <span>Add Photo</span>`;
  addTile.addEventListener('click', openAddModal);
  addTile.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openAddModal(); }
  });
  grid.appendChild(addTile);

  // Stagger reveal
  requestAnimationFrame(() => {
    document.querySelectorAll('.grid-item').forEach((el, i) => {
      el.style.opacity = 0;
      el.style.transform = 'translateY(16px)';
      el.style.transition = `opacity .45s ${i * 0.035}s ease, transform .45s ${i * 0.035}s ease`;
      requestAnimationFrame(() => { el.style.opacity = 1; el.style.transform = 'none'; });
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   PHOTO CRUD
═══════════════════════════════════════════════════════════ */
function deletePhoto(id, e) {
  e.stopPropagation();
  if (!confirm('Remove this photo from your portfolio?')) return;
  photos = photos.filter(p => p.id !== id);
  buildGrid(currentFilter);
  saveAll();
}

function openMetaModal(id, e) {
  e.stopPropagation();
  editingPhotoId = id;
  const p = photos.find(ph => ph.id === id);
  pendingReplacement = null;
  replacementReadVersion++;
  document.getElementById('replacement-photo-input').value = '';
  document.getElementById('replacement-preview').classList.remove('visible');
  document.getElementById('meta-save-btn').disabled = false;
  document.getElementById('meta-title-input').value = p.title;
  document.getElementById('meta-alt-input').value = p.alt || '';
  setDescriptionControls('meta', p.descriptionStyle, generateSrc(p));
  document.getElementById('meta-cat-input').value = p.cat;
  populateAlbumSelect(document.getElementById('meta-album-input'), p.albumId || '', '', 'No album');
  showDialog('edit-meta-modal', '#meta-title-input');
}

function closeMetaModal() {
  if (replacementSaving) return;
  replacementReadVersion++;
  pendingReplacement = null;
  hideDialog('edit-meta-modal');
  editingPhotoId = null;
}

function handleReplacementSelect(input) {
  const version = ++replacementReadVersion;
  pendingReplacement = null;
  const preview = document.getElementById('replacement-preview');
  const saveButton = document.getElementById('meta-save-btn');
  preview.classList.remove('visible');
  const file = input.files[0];
  if (!file) { saveButton.disabled = false; return; }
  if (file.size > 15 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    input.value = '';
    const original = photos.find(photo => photo.id === editingPhotoId);
    if (original) document.getElementById('meta-style-image').src = generateSrc(original);
    saveButton.disabled = false;
    alert('Please choose a JPEG, PNG, or WebP image no larger than 15 MB.');
    return;
  }
  saveButton.disabled = true;
  const reader = new FileReader();
  reader.onload = event => {
    if (version !== replacementReadVersion) return;
    const image = new Image();
    image.onload = () => {
      if (version !== replacementReadVersion) return;
      pendingReplacement = event.target.result;
      document.getElementById('meta-style-image').src = pendingReplacement;
      preview.src = pendingReplacement;
      preview.classList.add('visible');
      saveButton.disabled = false;
    };
    image.onerror = () => {
      if (version !== replacementReadVersion) return;
      input.value = '';
      saveButton.disabled = false;
      alert('This file could not be opened as an image. Please select another photo.');
    };
    image.src = event.target.result;
  };
  reader.onerror = () => {
    if (version !== replacementReadVersion) return;
    input.value = '';
    saveButton.disabled = false;
    alert('The photo could not be read. Please try again.');
  };
  reader.readAsDataURL(file);
}

async function saveMetaEdit() {
  const p = photos.find(ph => ph.id === editingPhotoId);
  if (!p || replacementSaving) return;
  const previous = {...p};
  p.title = document.getElementById('meta-title-input').value.trim() || p.title;
  p.alt = document.getElementById('meta-alt-input').value.trim();
  p.descriptionStyle = readDescriptionStyle('meta');
  p.cat = document.getElementById('meta-cat-input').value;
  p.albumId = document.getElementById('meta-album-input').value;
  if (pendingReplacement) { p.src = pendingReplacement; p.custom = true; }
  replacementSaving = true;
  const dialog = document.getElementById('edit-meta-modal');
  dialog.querySelectorAll('button, input, select, textarea').forEach(el => { el.disabled = true; });
  const saved = await saveAll();
  dialog.querySelectorAll('button, input, select, textarea').forEach(el => { el.disabled = false; });
  replacementSaving = false;
  if (!saved) { Object.assign(p, previous); return; }
  closeMetaModal();
  buildGrid(currentFilter);
}

/* ═══════════════════════════════════════════════════════════
   ADD PHOTO MODAL
═══════════════════════════════════════════════════════════ */
function openAddModal() {
  photoReadVersion++;
  pendingImgDataUrl = null;
  document.getElementById('photo-file-input').value = '';
  document.getElementById('photo-title-input').value = '';
  document.getElementById('photo-alt-input').value = '';
  setDescriptionControls('photo', null, null);
  document.getElementById('photo-cat-input').value = 'portrait';
  populateAlbumSelect(document.getElementById('photo-album-input'), currentAlbum === 'all' ? '' : currentAlbum, '', 'No album');
  document.getElementById('drop-preview').classList.remove('visible');
  document.getElementById('drop-replace').classList.remove('visible');
  document.getElementById('modal-save-btn').disabled = true;
  const dz = document.getElementById('drop-zone');
  dz.querySelector('.drop-zone-text').style.display = '';
  dz.querySelector('.drop-zone-sub').style.display = '';
  dz.querySelector('.drop-zone-icon').style.display = '';
  showDialog('add-modal', '.modal-close-btn');
}

function closeAddModal() {
  if (photoSaving) return;
  photoReadVersion++;
  hideDialog('add-modal');
  pendingImgDataUrl = null;
}

function handleFileSelect(input) {
  const file = input.files[0];
  if (!file) return;
  const version = ++photoReadVersion;
  pendingImgDataUrl = null;
  document.getElementById('modal-save-btn').disabled = true;
  document.getElementById('drop-preview').classList.remove('visible');
  document.getElementById('photo-style-image').removeAttribute('src');
  document.getElementById('drop-replace').classList.remove('visible');
  const dz = document.getElementById('drop-zone');
  dz.querySelector('.drop-zone-text').style.display = '';
  dz.querySelector('.drop-zone-sub').style.display = '';
  dz.querySelector('.drop-zone-icon').style.display = '';
  if (file.size > 15 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    input.value = '';
    alert('Please choose a JPEG, PNG, or WebP image no larger than 15 MB.');
    return;
  }
  const reader = new FileReader();
  reader.onload = e => {
    if (version !== photoReadVersion) return;
    const image = new Image();
    image.onload = () => {
      if (version !== photoReadVersion) return;
      pendingImgDataUrl = e.target.result;
      document.getElementById('photo-style-image').src = pendingImgDataUrl;
      const preview = document.getElementById('drop-preview');
      preview.src = pendingImgDataUrl;
      preview.classList.add('visible');
      document.getElementById('drop-replace').classList.add('visible');
      dz.querySelector('.drop-zone-text').style.display = 'none';
      dz.querySelector('.drop-zone-sub').style.display = 'none';
      dz.querySelector('.drop-zone-icon').style.display = 'none';
      document.getElementById('modal-save-btn').disabled = false;
      if (!document.getElementById('photo-title-input').value) {
        document.getElementById('photo-title-input').value =
          file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g,' ').replace(/\b\w/g, c => c.toUpperCase());
      }
    };
    image.onerror = () => {
      if (version !== photoReadVersion) return;
      input.value = '';
      alert('This file could not be opened as an image. Please select another photo.');
    };
    image.src = e.target.result;
  };
  reader.onerror = () => {
    if (version !== photoReadVersion) return;
    input.value = '';
    alert('The photo could not be read. Please try again.');
  };
  reader.readAsDataURL(file);
}

async function savePhoto() {
  if (!pendingImgDataUrl || photoSaving) return;
  const title = document.getElementById('photo-title-input').value.trim() || 'Untitled';
  const alt = document.getElementById('photo-alt-input').value.trim();
  const descriptionStyle = readDescriptionStyle('photo');
  const cat   = document.getElementById('photo-cat-input').value;
  const albumId = document.getElementById('photo-album-input').value;
  const id    = nextId++;
  photos.push({ id, cat, albumId, title, alt, descriptionStyle, w:4, h:3, hue:'0,0%,20%', custom:true, src: pendingImgDataUrl });
  photoSaving = true;
  const dialog = document.getElementById('add-modal');
  dialog.querySelectorAll('button, input, select, textarea').forEach(el => { el.disabled = true; });
  const saved = await saveAll();
  dialog.querySelectorAll('button, input, select, textarea').forEach(el => { el.disabled = false; });
  photoSaving = false;
  if (!saved) { photos = photos.filter(photo => photo.id !== id); return; }
  closeAddModal();
  buildGrid(currentFilter);
}

// Drag & Drop on drop zone
const dropZone = document.getElementById('drop-zone');
dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('dragover'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
dropZone.addEventListener('drop', e => {
  e.preventDefault();
  dropZone.classList.remove('dragover');
  const file = e.dataTransfer.files[0];
  if (file) {
    const dt = new DataTransfer();
    dt.items.add(file);
    const input = document.getElementById('photo-file-input');
    input.files = dt.files;
    handleFileSelect(input);
  }
});

/* ═══════════════════════════════════════════════════════════
   ABOUT PHOTO
═══════════════════════════════════════════════════════════ */
function triggerAboutPhotoUpload() {
  document.getElementById('about-photo-input').click();
}

function handleAboutPhoto(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    restoreAboutPhoto(e.target.result);
    try { localStorage.setItem(ABOUT_KEY, e.target.result); }
    catch(err) { alert('Photo too large to save. Try a smaller image.'); }
  };
  reader.readAsDataURL(file);
}

function restoreAboutPhoto(src) {
  const container = document.getElementById('about-photo-container');
  const image = document.createElement('img');
  image.className = 'about-photo-img';
  image.src = src;
  image.alt = 'About photo';
  container.replaceChildren(image);
}

/* ═══════════════════════════════════════════════════════════
   LIGHTBOX
═══════════════════════════════════════════════════════════ */
function openLightbox(index, photoArr) {
  lbPhotos = photoArr;
  lbIndex  = index;
  showLbPhoto();
  showDialog('lightbox', '#lb-close');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  hideDialog('lightbox');
  document.body.style.overflow = '';
}

function showLbPhoto() {
  const p = lbPhotos[lbIndex];
  document.getElementById('lb-img').src = generateSrc(p);
  document.getElementById('lb-img').alt = p.alt || p.title;
  document.getElementById('lb-title').textContent = p.title;
  document.getElementById('lb-cat').textContent = p.cat;
  document.getElementById('lb-position').textContent = `Photo ${lbIndex + 1} of ${lbPhotos.length}`;
  const description = document.getElementById('lb-description');
  description.textContent = p.alt || '';
  description.hidden = !p.alt || !p.alt.trim();
  document.getElementById('lightbox').classList.toggle('has-description', !description.hidden);
}

function navigateLightbox(step) {
  if (!lbPhotos.length) return;
  lbIndex = (lbIndex + step + lbPhotos.length) % lbPhotos.length;
  showLbPhoto();
}

document.getElementById('lb-close').addEventListener('click', closeLightbox);
document.getElementById('lb-prev').addEventListener('click', () => navigateLightbox(-1));
document.getElementById('lb-next').addEventListener('click', () => navigateLightbox(1));
document.getElementById('lightbox').addEventListener('click', e => { if (e.target === document.getElementById('lightbox')) closeLightbox(); });
// Limit swipe handling to the photo itself so caption scrolling and buttons remain usable.
let swipeStart = null;
const lightboxImageArea = document.querySelector('.lightbox-img-wrap');
lightboxImageArea.addEventListener('touchstart', event => {
  swipeStart = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
}, { passive: true });
lightboxImageArea.addEventListener('touchmove', event => {
  if (event.touches.length !== 1) swipeStart = null;
}, { passive: true });
lightboxImageArea.addEventListener('touchend', event => {
  if (!swipeStart || event.touches.length || event.changedTouches.length !== 1) { swipeStart = null; return; }
  const dx = event.changedTouches[0].clientX - swipeStart.x;
  const dy = event.changedTouches[0].clientY - swipeStart.y;
  swipeStart = null;
  if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.3) navigateLightbox(dx < 0 ? 1 : -1);
}, { passive: true });
lightboxImageArea.addEventListener('touchcancel', () => { swipeStart = null; }, { passive: true });
document.addEventListener('keydown', e => {
  const activeDialog = document.querySelector('.lightbox.open, .modal-overlay.open');
  if (activeDialog && e.key === 'Tab') {
    const controls = [...activeDialog.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')];
    if (controls.length) {
      const first = controls[0], last = controls[controls.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
  if (document.getElementById('lightbox').classList.contains('open')) {
    if (e.key==='Escape') closeLightbox();
    if (e.key==='ArrowLeft') navigateLightbox(-1);
    if (e.key==='ArrowRight') navigateLightbox(1);
  }
  if (document.getElementById('add-modal').classList.contains('open') && e.key==='Escape') closeAddModal();
  if (document.getElementById('edit-meta-modal').classList.contains('open') && e.key==='Escape') closeMetaModal();
});

/* ═══════════════════════════════════════════════════════════
   FILTERS
═══════════════════════════════════════════════════════════ */
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown' || editMode) return;
    const firstPhoto = document.querySelector('#photo-grid .grid-item[role="button"]');
    if (firstPhoto) { event.preventDefault(); focusGalleryItem(firstPhoto); }
  });
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    buildGrid(btn.dataset.filter);
  });
});

/* ═══════════════════════════════════════════════════════════
   NAV SCROLL
═══════════════════════════════════════════════════════════ */
const nav = document.getElementById('navbar');
const navToggle = document.getElementById('nav-toggle');

function closeNavigation() {
  nav.classList.remove('menu-open');
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.setAttribute('aria-label', 'Open navigation menu');
}

navToggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('menu-open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
});

document.querySelectorAll('#nav-links a, .nav-cta').forEach(link => link.addEventListener('click', closeNavigation));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeNavigation(); });

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

/* ═══════════════════════════════════════════════════════════
   SCROLL REVEAL
═══════════════════════════════════════════════════════════ */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); revealObserver.unobserve(e.target); }});
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ═══════════════════════════════════════════════════════════
   COUNTER ANIMATION
═══════════════════════════════════════════════════════════ */
function animateCounter(el, target, duration) {
  const start = performance.now();
  const update = now => {
    const p = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(ease * target);
    if (p < 1) requestAnimationFrame(update);
    else el.textContent = target + (target >= 100 ? '+' : '');
  };
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const target = parseInt(e.target.dataset.target);
      if (!isNaN(target)) animateCounter(e.target, target, 1600);
      counterObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('[data-target]').forEach(el => counterObserver.observe(el));

/* ═══════════════════════════════════════════════════════════
   CONTACT FORM
═══════════════════════════════════════════════════════════ */
function handleSubmit(e) {
  e.preventDefault();
  document.getElementById('contact-status').textContent = 'Your message was not sent. Online enquiries are not connected yet.';
}

/* ═══════════════════════════════════════════════════════════
   INIT
═══════════════════════════════════════════════════════════ */
loadFromStorage().then(() => { refreshAlbums(); buildGrid('all'); }).catch(error => {
  console.error('Could not load portfolio:', error);
  alert('Could not load saved portfolio data.');
});
