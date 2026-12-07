const auditStaging = window.MGSAuditFormStaging;
const storageKey = auditStaging.enabled ? 'mgs-audit-form-qa-v1' : 'mgs-prototype-v3';

const SYSTEM_CATALOG = [
  { id: 'oxygen', label: 'Oxygen', note: 'Pressure gas', module: 'oxygen-manifold.html' },
  { id: 'medicalAir', label: 'Medical Air', note: 'Pressure gas', module: 'medical-air.html' },
  { id: 'medicalVacuum', label: 'Medical-Surgical Vacuum', note: 'Vacuum system', module: 'vacuum-source.html' },
  { id: 'wagd', label: 'WAGD', note: 'Waste anesthetic gas disposal', module: 'wagd-source.html' },
  { id: 'nitrousOxide', label: 'Nitrous Oxide', note: 'Pressure gas', module: 'nitrous-manifold.html' },
  { id: 'nitrogen', label: 'Nitrogen NF', note: 'Medical support gas', module: 'support-gases.html#nitrogen' },
  { id: 'instrumentAir', label: 'Instrument Air', note: 'Medical support gas', module: 'support-gases.html#instrument-air' },
  { id: 'carbonDioxide', label: 'Carbon Dioxide', note: 'Pressure gas' }
];

const systemIds = new Set(SYSTEM_CATALOG.map(system => system.id));

const CODE_EDITION_CHOICES = [
  { value: 'unconfirmed', label: 'Not confirmed' },
  { value: '2018', label: '2018 edition' },
  { value: '2024', label: '2024 edition' },
  { value: 'other', label: 'Other edition (record in notes)' }
];

function normalizeCodeBasis(raw) {
  const basis = raw && typeof raw === 'object' ? raw : {};
  const edition = CODE_EDITION_CHOICES.some(choice => choice.value === basis.edition)
    ? basis.edition : 'unconfirmed';
  return {
    edition,
    jurisdiction: String(basis.jurisdiction || '').trim().slice(0,160),
    ahj: String(basis.ahj || '').trim().slice(0,160),
    notes: String(basis.notes || '').trim().slice(0,400),
    updatedAt: basis.updatedAt || null
  };
}

function codeEditionLabel(edition) {
  return CODE_EDITION_CHOICES.find(choice => choice.value === edition)?.label || 'Not confirmed';
}

function codeEditionOptions(selected) {
  return CODE_EDITION_CHOICES.map(choice =>
    `<option value="${choice.value}" ${selected === choice.value ? 'selected' : ''}>${escapeHtml(choice.label)}</option>`
  ).join('');
}

const seedTasks = () => [
  { id: crypto.randomUUID(), text: 'Confirm project scope and applicable requirements', done: false },
  { id: crypto.randomUUID(), text: 'Record alarm panel and device locations', done: false },
  { id: crypto.randomUUID(), text: 'Record outlet / terminal locations and services', done: false },
  { id: crypto.randomUUID(), text: 'Collect verification, inspection, and closeout records', done: false }
];

function normalizeProject(project) {
  return {
    ...project,
    tasks: Array.isArray(project.tasks) ? project.tasks : seedTasks(),
    alarms: Array.isArray(project.alarms) ? project.alarms : [],
    outlets: Array.isArray(project.outlets) ? project.outlets : [],
    tests: Array.isArray(project.tests) ? project.tests : [],
    auditLog: Array.isArray(project.auditLog) ? project.auditLog : [],
    photos: Array.isArray(project.photos) ? project.photos : [],
    fieldNotes: project.fieldNotes || '',
    codeBasis: normalizeCodeBasis(project.codeBasis),
    systemScope: Array.isArray(project.systemScope) ? project.systemScope.filter(id => systemIds.has(id)) : [],
    systemScopeOther: project.systemScopeOther || '',
    systemScopeUpdatedAt: project.systemScopeUpdatedAt || null
  };
}

function loadState() {
  try {
    for (const key of auditStaging.enabled ? [storageKey] : [storageKey, 'mgs-prototype-v2', 'mgs-prototype-v1']) {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && Array.isArray(saved.projects)) {
        saved.projects = saved.projects.map((p, index) => normalizeProject({
          ...p,
          tasks: Array.isArray(p.tasks) ? p.tasks : (key === 'mgs-prototype-v1' && index === 0 ? saved.tasks : undefined)
        }));
        return saved;
      }
    }
  } catch {}
  return { projects: [], selectedProjectId: null };
}

let state = loadState();
let pendingPhotoData = null;
// Session-only display preference; never persisted as a clinical or approval status.
let areaAlarmReviewFilter = 'all';
const $ = selector => document.querySelector(selector);
const projectList = $('#projectList');
const selectedTitle = $('#selectedTitle');
const projectDetail = $('#projectDetail');
const checklist = $('#checklist');
const systemScopeEditor = $('#systemScopeEditor');
const alarmList = $('#alarmList');
const outletList = $('#outletList');
const testList = $('#testList');
const photoList = $('#photoList');
const fieldNotes = $('#fieldNotes');

const projectDialog = $('#projectDialog');
const taskDialog = $('#taskDialog');
const alarmDialog = $('#alarmDialog');
const outletDialog = $('#outletDialog');
const testDialog = $('#testDialog');
const photoDialog = $('#photoDialog');

function selectedProject() {
  return state.projects.find(p => p.id === state.selectedProjectId) || null;
}

function save() {
  let persisted = false;
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    persisted = true;
  } catch (error) {
    alert('This device has reached its browser storage limit. Delete one or more project photos, or use smaller images.');
    console.error(error);
  }
  render();
  return persisted;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#039;');
}

function statusClass(status) {
  if (status === 'Pass') return 'pass';
  if (status === 'Needs attention') return 'attention';
  return 'unchecked';
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}

function formatDateTime(value) {
  if (!value) return 'Not saved yet';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function systemForId(id) {
  return SYSTEM_CATALOG.find(system => system.id === id) || null;
}

function systemScopeCount(project) {
  return project.systemScope.length + (String(project.systemScopeOther || '').trim() ? 1 : 0);
}

function systemOptionMarkup(selected = [], mode = 'editor') {
  const selectedIds = new Set(selected);
  return SYSTEM_CATALOG.map(system => {
    const inputAttrs = mode === 'form'
      ? `name="systems" value="${system.id}"`
      : `data-system-scope="${system.id}" value="${system.id}"`;
    return `
      <label class="scope-option">
        <input type="checkbox" ${inputAttrs} ${selectedIds.has(system.id) ? 'checked' : ''}>
        <span>${escapeHtml(system.label)}<small>${escapeHtml(system.note)}</small></span>
      </label>`;
  }).join('');
}

function systemChipMarkup(project) {
  const chips = project.systemScope
    .map(systemForId)
    .filter(Boolean)
    .map(system => `<span class="system-chip">${escapeHtml(system.label)}</span>`);
  const other = String(project.systemScopeOther || '').trim();
  if (other) chips.push(`<span class="system-chip other">${escapeHtml(other)}</span>`);
  return chips.length
    ? `<div class="system-chip-list">${chips.join('')}</div>`
    : '<div class="scope-empty">System scope has not been set for this project.</div>';
}

function renderProjects() {
  if (!state.projects.length) {
    projectList.innerHTML = '<div class="empty">No projects yet. Create the first Med Gas project.</div>';
    selectedTitle.textContent = 'No project selected';
    projectDetail.innerHTML = '<div class="detail-empty">Create or select a project to begin.</div>';
    return;
  }

  if (!selectedProject()) state.selectedProjectId = state.projects[0].id;
  projectList.innerHTML = state.projects.map(p => {
    const count = systemScopeCount(p);
    return `
      <button class="project-row ${p.id === state.selectedProjectId ? 'active' : ''}" data-project-id="${p.id}">
        <strong>${escapeHtml(p.name)}</strong>
        <span>${escapeHtml(p.facility || p.location || 'No facility entered')}</span>
        <span class="project-scope-count">${count ? `${count} system${count === 1 ? '' : 's'} in scope` : 'System scope not set'}</span>
      </button>`;
  }).join('');

  const p = selectedProject();
  selectedTitle.textContent = p.name;
  projectDetail.innerHTML = `
    <div class="detail-grid">
      <div><span>Facility</span><strong>${escapeHtml(p.facility || '—')}</strong></div>
      <div><span>Location</span><strong>${escapeHtml(p.location || '—')}</strong></div>
      <div><span>Alarm records</span><strong>${p.alarms.length}</strong></div>
      <div><span>Outlet records</span><strong>${p.outlets.length}</strong></div>
      <div><span>Test records</span><strong>${p.tests.length}</strong></div>
      <div><span>Photos</span><strong>${p.photos.length}</strong></div>
    </div>
    <div class="code-basis-summary">
      <strong>NFPA 99 project basis: ${escapeHtml(codeEditionLabel(p.codeBasis.edition))}</strong>
      <span>Jurisdiction: ${escapeHtml(p.codeBasis.jurisdiction || 'Not recorded')} · AHJ: ${escapeHtml(p.codeBasis.ahj || 'Not recorded')}</span>
      <small>Record only — an edition selection does not verify adoption or establish compliance.</small>
    </div>
    <details class="code-basis-panel">
      <summary>Review / edit project code basis</summary>
      <form id="codeBasisEditor">
        <label>NFPA 99 edition
          <select name="edition">${codeEditionOptions(p.codeBasis.edition)}</select>
        </label>
        <label>Jurisdiction
          <input name="jurisdiction" maxlength="160" value="${escapeHtml(p.codeBasis.jurisdiction)}" placeholder="State / locality / facility">
        </label>
        <label>Authority having jurisdiction
          <input name="ahj" maxlength="160" value="${escapeHtml(p.codeBasis.ahj)}" placeholder="Agency or official, if known">
        </label>
        <label>Adoption / project notes
          <textarea name="notes" rows="2" maxlength="400" placeholder="Other edition, amendments, plan-review basis...">${escapeHtml(p.codeBasis.notes)}</textarea>
        </label>
        <button class="primary" type="submit">Save code basis</button>
      </form>
    </details>
    <div class="system-scope-summary"><span>Systems in scope</span>${systemChipMarkup(p)}</div>
    <div class="detail-notes">${escapeHtml(p.notes || 'No project notes yet.')}</div>`;
}

function renderChecklist() {
  const p = selectedProject();
  if (!p) return checklist.innerHTML = '<div class="empty">Select a project first.</div>';
  if (!p.tasks.length) return checklist.innerHTML = '<div class="empty">No checklist items.</div>';
  checklist.innerHTML = p.tasks.map(t => `
    <label class="task ${t.done ? 'done' : ''}">
      <input type="checkbox" data-task-toggle="${t.id}" ${t.done ? 'checked' : ''}>
      <span>${escapeHtml(t.text)}</span>
      <button type="button" data-task-delete="${t.id}">Delete</button>
    </label>`).join('');
}

function renderSystemScope() {
  const p = selectedProject();
  const saveButton = $('#saveSystemScopeBtn');
  if (!systemScopeEditor || !saveButton) return;
  saveButton.disabled = !p;
  if (!p) {
    systemScopeEditor.innerHTML = '<div class="empty">Select a project first.</div>';
    return;
  }

  systemScopeEditor.innerHTML = `
    <div class="scope-editor">
      <div class="scope-grid">${systemOptionMarkup(p.systemScope)}</div>
      <label class="scope-other">Other / specialty system
        <input id="systemScopeOtherEditor" value="${escapeHtml(p.systemScopeOther || '')}" placeholder="Example: Helium or facility-specific service">
      </label>
      <p class="scope-save-note">Last updated: ${escapeHtml(formatDateTime(p.systemScopeUpdatedAt))}. Project scope is an MGS organization field; applicable code requirements still depend on the actual facility, adopted edition and authority having jurisdiction.</p>
    </div>`;
}

function renderAlarms() {
  const p = selectedProject();
  $('#alarmReviewSummary').innerHTML = p
    ? MGSAreaAlarmReview.summaryMarkup(p.alarms, p.tests, areaAlarmReviewFilter) +
      MGSAreaAlarmReview.resolvedMarkup(p.alarms, p.tests) +
      MGSProjectAudit.historyMarkup(p) + auditStaging.markup(p)
    : '<div class="empty">Select a project to review area alarms.</div>';
  if (!p) return alarmList.innerHTML = '<div class="empty">Select a project first.</div>';
  if (!p.alarms.length) return alarmList.innerHTML = '<div class="empty">No alarm records yet.</div>';
  alarmList.innerHTML = p.alarms.map(a => `
    <article class="record-card" data-alarm-id="${escapeHtml(String(a.id || ''))}" tabindex="-1">
      <div class="record-main"><strong>${escapeHtml(a.type)}</strong><span>${escapeHtml(a.location)}</span><small>${escapeHtml(a.serves || 'No service description')}</small>${MGSAreaAlarmReview.badgeMarkup(a, p.tests)}</div>
      <span class="status ${statusClass(a.status)}">${escapeHtml(a.status)}</span>
      <button class="delete-link" data-alarm-delete="${a.id}">Delete</button>
      ${a.notes ? `<p>${escapeHtml(a.notes)}</p>` : ''}
      ${MGSAreaAlarmEquipment.cardMarkup(a, p.photos, p.tests)}
    </article>`).join('');
}

function renderOutlets() {
  const p = selectedProject();
  if (!p) return outletList.innerHTML = '<div class="empty">Select a project first.</div>';
  if (!p.outlets.length) return outletList.innerHTML = '<div class="empty">No outlet records yet.</div>';
  outletList.innerHTML = p.outlets.map(o => `
    <article class="record-card">
      <div class="record-main"><strong>${escapeHtml(o.gas)}</strong><span>${escapeHtml(o.location)}</span><small>${escapeHtml(o.identifier || 'No identifier entered')}</small></div>
      <span class="status ${statusClass(o.status)}">${escapeHtml(o.status)}</span>
      <button class="delete-link" data-outlet-delete="${o.id}">Delete</button>
      ${o.notes ? `<p>${escapeHtml(o.notes)}</p>` : ''}
    </article>`).join('');
}

function renderTests() {
  const p = selectedProject();
  if (!p) return testList.innerHTML = '<div class="empty">Select a project first.</div>';
  if (!p.tests.length) return testList.innerHTML = '<div class="empty">No inspection or test records yet.</div>';
  testList.innerHTML = p.tests.map(t => `
    <article class="record-card">
      <div class="record-main">
        <strong>${escapeHtml(t.type)}</strong>
        <span>${escapeHtml(t.system || 'System not entered')} · ${escapeHtml(t.location || 'Location not entered')}</span>
        <small>${escapeHtml(formatDate(t.date))}${t.person ? ` · ${escapeHtml(t.person)}` : ''}${t.reading ? ` · ${escapeHtml(t.reading)}` : ''}</small>
      </div>
      <span class="status ${statusClass(t.status)}">${escapeHtml(t.status)}</span>
      <button class="delete-link" data-test-delete="${t.id}">Delete</button>
      ${t.notes ? `<p>${escapeHtml(t.notes)}</p>` : ''}
    </article>`).join('');
}

function renderPhotos() {
  const p = selectedProject();
  if (!p) return photoList.innerHTML = '<div class="empty">Select a project first.</div>';
  if (!p.photos.length) return photoList.innerHTML = '<div class="empty">No project photos yet.</div>';
  photoList.innerHTML = p.photos.map(photo => `
    <figure class="photo-card">
      <img src="${photo.dataUrl}" alt="${escapeHtml(photo.caption || 'Project photo')}">
      <figcaption><strong>${escapeHtml(photo.caption || 'Project photo')}</strong><span>${escapeHtml(photo.location || '')}</span>${photo.notes ? `<small>${escapeHtml(photo.notes)}</small>` : ''}</figcaption>
      <button type="button" class="delete-link" data-photo-delete="${photo.id}">Delete</button>
    </figure>`).join('');
}

function renderNotes() {
  fieldNotes.value = selectedProject()?.fieldNotes || '';
  fieldNotes.disabled = !selectedProject();
  $('#saveNotesBtn').disabled = !selectedProject();
}

function renderStats() {
  const allTasks = state.projects.flatMap(p => p.tasks);
  $('#projectCount').textContent = state.projects.length;
  $('#openCount').textContent = allTasks.filter(t => !t.done).length;
  $('#deviceCount').textContent = state.projects.reduce((n,p) => n + p.alarms.length + p.outlets.length + p.tests.length + p.photos.length, 0);
}

function reportRows(items, cells) {
  if (!items.length) return '<p class="report-empty">No records.</p>';
  return `<table><tbody>${items.map(item => `<tr>${cells(item).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function reportSystemMarkup(project) {
  const labels = project.systemScope.map(systemForId).filter(Boolean).map(system => system.label);
  const other = String(project.systemScopeOther || '').trim();
  if (other) labels.push(other);
  return labels.length
    ? `<div class="report-systems">${labels.map(label => `<span class="report-system">${escapeHtml(label)}</span>`).join('')}</div>`
    : '<p class="report-empty">System scope not recorded.</p>';
}

function renderReport() {
  const p = selectedProject();
  const report = $('#report');
  window.MGSReportPrint?.update(p);
  if (!p) return report.innerHTML = '<h1>Med Gas Project Report</h1><p>No project selected.</p>';
  const done = p.tasks.filter(t => t.done).length;
  report.innerHTML = `
    <div class="report-head"><div><p class="eyebrow">MGS</p><h1>Med Gas Project Report</h1></div><div class="report-date">Generated ${escapeHtml(new Date().toLocaleString())}</div></div>
    <section class="report-summary">${auditStaging.enabled ? '<p><strong>SYNTHETIC QA — NOT A PROJECT RECORD</strong></p>' : ''}<h2>${escapeHtml(p.name)}</h2><p><strong>Facility:</strong> ${escapeHtml(p.facility || '—')}<br><strong>Location:</strong> ${escapeHtml(p.location || '—')}<br><strong>Created:</strong> ${escapeHtml(p.createdAt || '—')}<br><strong>NFPA 99 basis:</strong> ${escapeHtml(codeEditionLabel(p.codeBasis.edition))}<br><strong>Jurisdiction:</strong> ${escapeHtml(p.codeBasis.jurisdiction || 'Not recorded')}<br><strong>AHJ:</strong> ${escapeHtml(p.codeBasis.ahj || 'Not recorded')}${p.codeBasis.notes ? `<br><strong>Code basis notes:</strong> ${escapeHtml(p.codeBasis.notes)}` : ''}<br><em>Code basis is user-recorded, not verified adoption.</em></p><strong>Systems in scope:</strong>${reportSystemMarkup(p)}${p.notes ? `<p>${escapeHtml(p.notes)}</p>` : ''}</section>
    <section><h3>Checklist (${done}/${p.tasks.length} complete)</h3>${reportRows(p.tasks, t => [`${t.done ? '✓' : '○'} ${escapeHtml(t.text)}`])}</section>
    ${MGSAreaAlarmReview.reportMarkup(p.alarms, p.tests)}
    ${MGSAreaAlarmReview.resolvedReportMarkup(p.alarms, p.tests)}
    ${MGSProjectAudit.reportMarkup(p)}
    <section><h3>Alarm records</h3>${reportRows(p.alarms, a => [`<strong>${escapeHtml(a.type)}</strong><br>${escapeHtml(a.location)}<br><small>${escapeHtml(a.serves || '')}</small>`, `<strong>${escapeHtml(a.status)}</strong>${a.notes ? `<br>${escapeHtml(a.notes)}` : ''}${MGSAreaAlarmEquipment.reportMarkup(a, p.photos, p.tests)}`])}</section>
    <section><h3>Outlet / terminal records</h3>${reportRows(p.outlets, o => [`<strong>${escapeHtml(o.gas)}</strong><br>${escapeHtml(o.location)}<br><small>${escapeHtml(o.identifier || '')}</small>`, `<strong>${escapeHtml(o.status)}</strong>${o.notes ? `<br>${escapeHtml(o.notes)}` : ''}`])}</section>
    <section><h3>Inspection & test records</h3>${reportRows(p.tests, t => [`<strong>${escapeHtml(t.type)}</strong><br>${escapeHtml(t.system || '')}<br>${escapeHtml(t.location || '')}`, `<strong>${escapeHtml(t.status)}</strong><br>${escapeHtml(formatDate(t.date))}${t.person ? `<br>${escapeHtml(t.person)}` : ''}${t.reading ? `<br>${escapeHtml(t.reading)}` : ''}${t.notes ? `<br>${escapeHtml(t.notes)}` : ''}`])}</section>
    <section><h3>Field notes</h3><div class="report-notes">${escapeHtml(p.fieldNotes || 'No field notes.')}</div></section>
    <section><h3>Project photos</h3>${p.photos.length ? `<div class="report-photos">${p.photos.map(photo => `<figure><img src="${photo.dataUrl}" alt="${escapeHtml(photo.caption || 'Project photo')}"><figcaption><strong>${escapeHtml(photo.caption || 'Project photo')}</strong>${photo.location ? `<br>${escapeHtml(photo.location)}` : ''}${photo.notes ? `<br>${escapeHtml(photo.notes)}` : ''}</figcaption></figure>`).join('')}</div>` : '<p class="report-empty">No photos.</p>'}</section>
    <p class="report-disclaimer">Field organization record only. This report does not replace required code compliance, inspection, certification, verification, manufacturer instructions, or qualified professional judgment.</p>`;
}

function render() {
  renderProjects(); renderChecklist(); renderSystemScope(); renderAlarms(); renderOutlets(); renderTests(); renderPhotos(); renderNotes(); renderStats(); renderReport();
}

$('#newProjectBtn').onclick = () => {
  $('#newProjectSystemScope').innerHTML = systemOptionMarkup([], 'form');
  projectDialog.showModal();
};
$('#addTaskBtn').onclick = () => selectedProject() ? taskDialog.showModal() : alert('Create or select a project first.');
$('#addAlarmBtn').onclick = () => selectedProject() ? alarmDialog.showModal() : alert('Create or select a project first.');
$('#addOutletBtn').onclick = () => selectedProject() ? outletDialog.showModal() : alert('Create or select a project first.');
$('#addTestBtn').onclick = () => selectedProject() ? testDialog.showModal() : alert('Create or select a project first.');
$('#printReportBtn').onclick = () => {
  if (!selectedProject()) return alert('Create or select a project first.');
  renderReport(); window.print();
};

document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());

document.querySelectorAll('.tab').forEach(tab => tab.onclick = () => {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tab.dataset.tab}`));
});

$('#projectForm').addEventListener('submit', e => {
  e.preventDefault(); const f = new FormData(e.currentTarget);
  const selectedSystems = f.getAll('systems').map(String).filter(id => systemIds.has(id));
  const otherSystem = String(f.get('systemScopeOther') || '').trim();
  const p = normalizeProject({
    id: crypto.randomUUID(), name: f.get('name').trim(), facility: f.get('facility').trim(),
    location: f.get('location').trim(), notes: f.get('notes').trim(), createdAt: new Date().toLocaleDateString(),
    systemScope: selectedSystems, systemScopeOther: otherSystem,
    systemScopeUpdatedAt: selectedSystems.length || otherSystem ? new Date().toISOString() : null,
    codeBasis: { edition: String(f.get('codeEdition') || 'unconfirmed'),
      jurisdiction: String(f.get('codeJurisdiction') || ''),
      ahj: String(f.get('codeAhj') || ''), notes: String(f.get('codeNotes') || ''),
      updatedAt: new Date().toISOString() }
  });
  if (!p.name) return;
  state.projects.unshift(p); state.selectedProjectId = p.id;
  e.currentTarget.reset(); projectDialog.close(); save();
});


projectDetail.addEventListener('submit', event => {
  if (event.target.id !== 'codeBasisEditor') return;
  event.preventDefault();
  const project = selectedProject();
  if (!project) return;
  const fields = new FormData(event.target);
  project.codeBasis = normalizeCodeBasis({
    edition: String(fields.get('edition') || 'unconfirmed'),
    jurisdiction: String(fields.get('jurisdiction') || ''),
    ahj: String(fields.get('ahj') || ''),
    notes: String(fields.get('notes') || ''),
    updatedAt: new Date().toISOString()
  });
  save();
});

$('#saveSystemScopeBtn').addEventListener('click', () => {
  const p = selectedProject();
  if (!p || !systemScopeEditor) return;
  p.systemScope = [...systemScopeEditor.querySelectorAll('[data-system-scope]:checked')]
    .map(input => input.value)
    .filter(id => systemIds.has(id));
  p.systemScopeOther = String($('#systemScopeOtherEditor')?.value || '').trim();
  p.systemScopeUpdatedAt = new Date().toISOString();
  save();
});

$('#taskForm').addEventListener('submit', e => {
  e.preventDefault(); const p = selectedProject(); if (!p) return;
  const text = new FormData(e.currentTarget).get('task').trim(); if (!text) return;
  p.tasks.push({ id: crypto.randomUUID(), text, done: false });
  e.currentTarget.reset(); taskDialog.close(); save();
});

$('#alarmForm').addEventListener('submit', e => {
  e.preventDefault(); const p = selectedProject(); if (!p) return;
  const f = new FormData(e.currentTarget);
  p.alarms.unshift({ id: crypto.randomUUID(), type:f.get('type'), location:f.get('location').trim(), serves:f.get('serves').trim(), status:f.get('status'), notes:f.get('notes').trim() });
  e.currentTarget.reset(); alarmDialog.close(); save();
});

// Show service mismatches as soon as a channel service or linked test changes.
// Warnings do not alter field-test results or assert independent verification.
const areaEquipmentForm=$('#areaAlarmEquipmentForm');
$('#firstChannelServicePicker').innerHTML=MGSAreaAlarmEquipment.servicePickerMarkup('','first');
$('#testServicePicker').innerHTML=MGSAreaAlarmEquipment.servicePickerMarkup('','test');
document.addEventListener('change',event=>{
  if (event.target.matches('[data-gas-service-choice]'))
    MGSAreaAlarmEquipment.updateServicePicker(event.target);
});
function refreshAlarmGasServiceWarnings() {
  MGSAreaAlarmEquipment.refreshServiceWarnings(areaEquipmentForm,selectedProject()?.tests||[]);
}
['input','change'].forEach(type=>areaEquipmentForm.addEventListener(type,event=>{
  if(event.target.matches('[name="sensorService"], [data-channel-field="sensorService"], [data-channel-test-id]'))
    refreshAlarmGasServiceWarnings();
}));
areaEquipmentForm.addEventListener('submit', event => {
  event.preventDefault();
  const p = selectedProject();
  if (!p) return;
  const formData = new FormData(event.currentTarget);
  const alarm = p.alarms.find(a => a.id === formData.get('alarmId') && a.type === 'Area alarm');
  if (!alarm) return;
  const photoId = String(formData.get('photoId') || '');
  if (photoId && !p.photos.some(photo => photo.id === photoId)) {
    alert('Selected installation photo is missing. Choose an existing project photo or no photo.');
    return;
  }
  const channels = MGSAreaAlarmEquipment.collectChannels(event.currentTarget);
  if (channels.some(channel => channel.photoId &&
      !p.photos.some(photo => photo.id === channel.photoId))) {
    alert('One or more channel installation photos are missing. Select an existing project photo or clear the channel link.');
    return;
  }
  const equipment = {};
  MGSAreaAlarmEquipment.fields.forEach(field => { equipment[field] = formData.get(field); });
  equipment.sensorChannels = channels;
  equipment.updatedAt = new Date().toISOString();
  alarm.equipment = MGSAreaAlarmEquipment.normalize(equipment);
  event.currentTarget.reset();
  $('#areaAlarmEquipmentDialog').close();
  save();
});

$('#addSensorChannelBtn').addEventListener('click', () => {
  const host = $('#extraSensorChannels');
  const count = 1 + host.querySelectorAll('.sensor-extra-channel').length;
  if (count >= MGSAreaAlarmEquipment.maxChannels) return;
  host.insertAdjacentHTML('beforeend',
    MGSAreaAlarmEquipment.extraChannelMarkup({id: crypto.randomUUID()},count,selectedProject()?.photos,selectedProject()?.tests));
  $('#addSensorChannelBtn').disabled = count + 1 >= MGSAreaAlarmEquipment.maxChannels;
});

$('#extraSensorChannels').addEventListener('click', event => {
  const button = event.target.closest('[data-remove-sensor-channel]');
  if (!button) return;
  button.closest('.sensor-extra-channel').remove();
  $('#extraSensorChannels').querySelectorAll('.sensor-extra-channel').forEach((group,index) => {
    group.querySelector('legend').textContent = 'Channel ' + (index+2);
  });
  $('#addSensorChannelBtn').disabled = false;
});

$('#outletForm').addEventListener('submit', e => {
  e.preventDefault(); const p = selectedProject(); if (!p) return;
  const f = new FormData(e.currentTarget);
  p.outlets.unshift({ id: crypto.randomUUID(), gas:f.get('gas'), location:f.get('location').trim(), identifier:f.get('identifier').trim(), status:f.get('status'), notes:f.get('notes').trim() });
  e.currentTarget.reset(); outletDialog.close(); save();
});

$('#testForm').addEventListener('submit', e => {
  e.preventDefault(); const p = selectedProject(); if (!p) return;
  const f = new FormData(e.currentTarget);
  p.tests.unshift({
    id: crypto.randomUUID(), type:f.get('type').trim(), system:f.get('system').trim(), location:f.get('location').trim(),
    date:f.get('date'), status:f.get('status'), person:f.get('person').trim(), reading:f.get('reading').trim(), notes:f.get('notes').trim()
  });
  e.currentTarget.reset();
  MGSAreaAlarmEquipment.configureServicePicker(e.currentTarget.elements.system,'');
  testDialog.close(); save();
});

$('#photoInput').addEventListener('change', e => {
  const p = selectedProject();
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!p || !file) return;
  if (file.size > 1500000) return alert('Please choose a photo under 1.5 MB. Smaller photos are more reliable in browser storage.');
  const reader = new FileReader();
  reader.onload = () => {
    pendingPhotoData = reader.result;
    $('#photoPreview').src = pendingPhotoData;
    photoDialog.showModal();
  };
  reader.readAsDataURL(file);
});

$('#photoForm').addEventListener('submit', e => {
  e.preventDefault(); const p = selectedProject(); if (!p || !pendingPhotoData) return;
  const f = new FormData(e.currentTarget);
  p.photos.unshift({ id: crypto.randomUUID(), dataUrl: pendingPhotoData, caption:f.get('caption').trim(), location:f.get('location').trim(), notes:f.get('notes').trim(), addedAt:new Date().toLocaleString() });
  pendingPhotoData = null; e.currentTarget.reset(); $('#photoPreview').removeAttribute('src'); photoDialog.close(); save();
});

projectList.addEventListener('click', e => {
  const b = e.target.closest('[data-project-id]'); if (!b) return;
  state.selectedProjectId = b.dataset.projectId; save();
});

checklist.addEventListener('change', e => {
  const input = e.target.closest('[data-task-toggle]'); if (!input) return;
  const task = selectedProject()?.tasks.find(t => t.id === input.dataset.taskToggle);
  if (task) { task.done = input.checked; save(); }
});

checklist.addEventListener('click', e => {
  const b = e.target.closest('[data-task-delete]'); if (!b) return;
  const p = selectedProject(); p.tasks = p.tasks.filter(t => t.id !== b.dataset.taskDelete); save();
});

$('#alarmReviewSummary').addEventListener('change', e => {
  if (!e.target.matches('#alarmReviewFilter')) return;
  areaAlarmReviewFilter = MGSAreaAlarmReview.normalizeFilter(e.target.value);
  renderAlarms();
  // A re-render replaces the select: restore keyboard focus for mobile use.
  $('#alarmReviewFilter')?.focus({ preventScroll: true });
});

$('#alarmReviewSummary').addEventListener('click', e => {
  if (e.target.closest('[data-audit-stage-retry]') && auditStaging.enabled) {
    auditStaging.queueProject(selectedProject());
    renderAlarms();
    return;
  }
  const correctionButton = e.target.closest('[data-review-panel][data-review-key]');
  if (correctionButton) {
    const p = selectedProject();
    const alarm = p?.alarms.find(a => String(a.id) === correctionButton.dataset.reviewPanel);
    const panel = alarm && MGSAreaAlarmReview.reviewPanel(alarm, p.tests);
    const flag = panel?.flags.find(item => item.key === correctionButton.dataset.reviewKey);
    if (!flag) return alert('This review issue has changed. Refresh the panel before recording a correction.');
    const form = $('#areaAlarmCorrectionForm');
    form.reset();
    form.elements.alarmId.value = alarm.id;
    form.elements.flagKey.value = flag.key;
    const history = MGSAreaAlarmReview.correctionFor(alarm, flag.key);
    if (history.length) form.elements.foreman.value = history[history.length - 1].foreman || '';
    $('#areaAlarmCorrectionIssue').textContent = flag.detail;
    $('#areaAlarmCorrectionHistory').textContent = history.length
      ? history.length + ' previous dated note(s). A new note will be appended, not replace the history.'
      : 'No prior correction or recheck notes for this issue.';
    $('#areaAlarmCorrectionDialog').showModal();
    return;
  }
  const button = e.target.closest('[data-review-target]');
  if (!button) return;
  const card = Array.from(alarmList.querySelectorAll('[data-alarm-id]'))
    .find(item => item.dataset.alarmId === button.dataset.reviewTarget);
  if (!card) return;
  card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  card.focus({ preventScroll: true });
});

$('#areaAlarmCorrectionForm').addEventListener('submit', e => {
  e.preventDefault();
  const p = selectedProject();
  if (!p) return;
  const form = e.currentTarget, values = new FormData(form);
  const alarm = p.alarms.find(a => String(a.id) === String(values.get('alarmId')));
  const key = String(values.get('flagKey') || '');
  const currentIssue = alarm && MGSAreaAlarmReview.reviewPanel(alarm, p.tests)
    ?.flags.find(flag => flag.key === key);
  if (!currentIssue) return alert('This issue is no longer flagged. Reopen the dashboard to review the updated records.');
  try {
    // Add a dated field note; never change the linked test status or clear flags.
    const nextCorrections = MGSAreaAlarmReview.saveCorrection(alarm, key, {
      foreman: values.get('foreman'), note: values.get('note'),
      status: values.get('status'), issue: currentIssue.detail
    });
    const newEntry = nextCorrections[key][nextCorrections[key].length - 1];
    const nextAudit = MGSProjectAudit.recordCorrection(p, alarm, key, newEntry);
    if (auditStaging.enabled) auditStaging.tag(nextAudit[nextAudit.length - 1]);
    alarm.reviewCorrections = nextCorrections;
    p.auditLog = nextAudit;
  } catch (error) { return alert(error.message); }
  if (auditStaging.enabled) {
    // Persist the field note first. A failed queue write can then be retried
    // with the same event ID, without adding another correction to the log.
    if (!save()) {
      state = loadState();
      render();
      return;
    }
    auditStaging.queueProject(selectedProject());
    renderAlarms();
  }
  $('#areaAlarmCorrectionDialog').close();
  form.reset();
  if (!auditStaging.enabled) save();
});

alarmList.addEventListener('click', e => {
  const equipmentButton = e.target.closest('[data-alarm-equipment]');
  if (equipmentButton) {
    const p = selectedProject();
    const alarm = p?.alarms.find(a => a.id === equipmentButton.dataset.alarmEquipment && a.type === 'Area alarm');
    if (!alarm) return;
    const form = $('#areaAlarmEquipmentForm');
    form.reset();
    form.elements.alarmId.value = alarm.id;
    const equipment = MGSAreaAlarmEquipment.normalize(alarm.equipment || {});
    MGSAreaAlarmEquipment.fields.filter(field => field !== 'photoId').forEach(field => {
      form.elements[field].value = equipment[field] || '';
    });
    const photos = Array.isArray(p.photos) ? p.photos : [];
    const first = equipment.sensorChannels[0] || {};
    MGSAreaAlarmEquipment.configureServicePicker(form.elements.sensorService,first.sensorService||'');
    form.elements.channelLabel.value = first.channelLabel || '';
    form.elements.sensorLocation.value = first.sensorLocation || '';
    form.elements.pointScheduleRef.value = first.pointScheduleRef || '';
    form.elements.pointScheduleRevision.value = first.pointScheduleRevision || '';
    form.elements.channelPhotoId.innerHTML = MGSAreaAlarmEquipment.photoOptionsMarkup(photos,first.photoId);
    form.elements.channelPhotoId.value = first.photoId || '';
    $('#firstChannelTestLinks').innerHTML = MGSAreaAlarmEquipment.testChoicesMarkup(p.tests,first.testIds,first.sensorService);
    form.dataset.firstChannelId = first.id || 'channel-1';
    $('#extraSensorChannels').innerHTML = equipment.sensorChannels.slice(1)
      .map((channel,index) => MGSAreaAlarmEquipment.extraChannelMarkup(channel,index+1,photos,p.tests)).join('');
    $('#extraSensorChannels').querySelectorAll('.sensor-extra-channel').forEach((group,index) => {
      const linked=equipment.sensorChannels[index+1]?.photoId||'';
      group.querySelector('[data-channel-field="photoId"]').value=linked;
    });
    $('#addSensorChannelBtn').disabled = equipment.sensorChannels.length >= MGSAreaAlarmEquipment.maxChannels;
    const oldPhotoId = alarm.equipment?.photoId || '';
    const missingPhoto = oldPhotoId && !photos.some(photo => photo.id === oldPhotoId)
      ? '<option value="' + escapeHtml(oldPhotoId) + '">Previously linked photo missing (choose another)</option>'
      : '';
    form.elements.photoId.innerHTML = '<option value="">No photo linked</option>' + missingPhoto
      + photos.map(photo => '<option value="' + escapeHtml(photo.id) + '">'
        + escapeHtml(photo.caption || photo.location || 'Project photo') + '</option>').join('');
    form.elements.photoId.value = oldPhotoId;
    refreshAlarmGasServiceWarnings();
    $('#areaAlarmEquipmentDialog').showModal();
    return;
  }
  const b = e.target.closest('[data-alarm-delete]'); if (!b) return;
  const p = selectedProject();
  const alarm = p?.alarms.find(a => a.id === b.dataset.alarmDelete);
  if (!alarm) return;
  // Archive both older alarm-attached notes and an explicit deletion event.
  // Do not represent deletion as correction, passing, or verification.
  p.auditLog = MGSProjectAudit.archiveAlarmDeletion(p, alarm, p.tests);
  p.alarms = p.alarms.filter(a => a.id !== alarm.id);
  save();
});

outletList.addEventListener('click', e => {
  const b = e.target.closest('[data-outlet-delete]'); if (!b) return;
  const p = selectedProject(); p.outlets = p.outlets.filter(o => o.id !== b.dataset.outletDelete); save();
});

testList.addEventListener('click', e => {
  const b = e.target.closest('[data-test-delete]'); if (!b) return;
  const p = selectedProject(); p.tests = p.tests.filter(t => t.id !== b.dataset.testDelete); save();
});

photoList.addEventListener('click', e => {
  const b = e.target.closest('[data-photo-delete]'); if (!b) return;
  const p = selectedProject(); p.photos = p.photos.filter(photo => photo.id !== b.dataset.photoDelete); save();
});

$('#saveNotesBtn').onclick = () => {
  const p = selectedProject(); if (!p) return;
  p.fieldNotes = fieldNotes.value; save();
};

render();