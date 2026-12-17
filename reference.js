const library = window.MGS_REFERENCE;
const listEl = document.querySelector('#referenceList');
const detailEl = document.querySelector('#referenceDetail');
const searchEl = document.querySelector('#referenceSearch');
const filtersEl = document.querySelector('#groupFilters');
const countEl = document.querySelector('#resultCount');

let activeGroup = 'All';
let selectedId = library.components[0]?.id || null;

const editionTools = window.MGSReferenceEditionContext;
let editionStatus = editionTools.compare(editionTools.selectedProject(window.localStorage), library.edition);

// All section lookup goes through the edition-specific, fail-closed map.
const editionMap = window.MGSReferenceEditionMap;
function sectionIndex(component) {
  return editionMap.indexFor(component, editionStatus, library.edition);
}

// Desk review (2026-12-16) recorded findings, not qualified acceptance.
function technicalReview(component) {
  return ['zone-valve', 'area-alarm'].includes(component.id)
    ? { label: 'Desk review only — technical approval pending',
        explanation: 'Preliminary findings are documented. Edition-specific requirements, sensing arrangements and diagrams still need qualified review.' }
    : { label: 'Technical review pending',
        explanation: 'This component is listed in the first-release audit register; its technical claims and section locations have not been independently approved.' };
}

function showEditionStatus() {
  const { project, status } = editionStatus;
  const banner = document.querySelector('#projectEditionStatus');
  const heading = document.querySelector('#projectEditionHeading');
  const description = document.querySelector('#projectEditionMessage');
  banner.className = 'project-edition-notice panel is-' + status;
  if (!project) {
    heading.textContent = 'No active project — showing the 2024 reference library';
    description.textContent = 'These are 2024 section locations, not a project-specific code map. Select a project and record the applicable edition.';
  } else if (status === 'match') {
    heading.textContent = 'Recorded project edition matches 2024 reference';
    description.textContent = '“' + project.name + '” lists NFPA 99-2024. User selection does not confirm adoption or amendments; verify with the licensed code and AHJ.';
  } else if (status === 'mismatch') {
    heading.textContent = 'Project edition differs — showing corroborated 2018 headings where available';
    description.textContent = '“' + project.name + '” lists NFPA 99-' + project.edition + '. Only individually corroborated 2018 section headings appear; all other 2024 references remain hidden. Compare the actual code text and AHJ amendments.';
  } else if (status === 'other') {
    heading.textContent = 'Different project edition — section mapping unavailable';
    description.textContent = '“' + project.name + '” lists another edition. Project-specific section numbers and placement diagrams are hidden. Confirm the adopted edition and its amendments.';
  } else {
    heading.textContent = 'Project edition not confirmed — section mapping unavailable';
    description.textContent = '“' + project.name + '” has no confirmed code edition. Project-specific section numbers and placement diagrams are hidden until the applicable edition is recorded.';
  }
}

function referenceCaution(index) {
  if (index.state === 'corroborated-heading') {
    return '2018 heading locator only. A matching section number does NOT mean the 2018 and 2024 requirements are identical. Confirm the adopted licensed code and AHJ amendments.';
  }
  if (editionStatus.status === 'match') {
    return 'The project records 2024, but adopted requirements and amendments have not been independently verified.';
  }
  if (editionStatus.status === 'none') {
    return 'No active project: these 2024 section numbers are for general reference only.';
  }
  return 'Section mapping for this component and project edition is still pending. Other-edition references are hidden.';
}

function refreshEditionStatus() {
  editionStatus = editionTools.compare(editionTools.selectedProject(window.localStorage), library.edition);
  render();
}

const escapeHtml = value => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;');

function componentHaystack(component) {
  return [
    component.name,
    component.group,
    ...component.systems,
    ...sectionIndex(component).sections,
    component.summary,
    component.fieldFocus,
    ...component.roles,
    ...component.search
  ].join(' ').toLowerCase();
}

function filteredComponents() {
  const query = searchEl.value.trim().toLowerCase();
  return library.components.filter(component => {
    const groupMatch = activeGroup === 'All' || component.group === activeGroup;
    const searchMatch = !query || componentHaystack(component).includes(query);
    return groupMatch && searchMatch;
  });
}

function renderFilters() {
  const groups = ['All', ...new Set(library.components.map(component => component.group))];
  filtersEl.innerHTML = groups.map(group => `
    <button type="button" class="filter-chip ${group === activeGroup ? 'active' : ''}" data-group="${escapeHtml(group)}">${escapeHtml(group)}</button>
  `).join('');

  filtersEl.querySelectorAll('[data-group]').forEach(button => {
    button.addEventListener('click', () => {
      activeGroup = button.dataset.group;
      const visible = filteredComponents();
      if (!visible.some(component => component.id === selectedId)) selectedId = visible[0]?.id || null;
      render();
    });
  });
}

function renderList() {
  const visible = filteredComponents();
  countEl.textContent = `${visible.length} component${visible.length === 1 ? '' : 's'}`;

  if (!visible.length) {
    listEl.innerHTML = '<div class="empty">No reference records match that search.</div>';
    return;
  }

  listEl.innerHTML = visible.map(component => {
    const index = sectionIndex(component);
    return `
      <button type="button" class="reference-row ${component.id === selectedId ? 'active' : ''}" data-reference-id="${component.id}">
        <span class="reference-row-top"><strong>${escapeHtml(component.name)}</strong><small>${escapeHtml(component.group)}</small></span>
        <span>${index.sections.length
          ? escapeHtml(index.sections.map(section => `NFPA 99-${index.edition} §${section}`).join(' · '))
          : 'Section mapping pending for this project edition'} · Technical review pending</span>
      </button>
    `;
  }).join('');

  listEl.querySelectorAll('[data-reference-id]').forEach(button => {
    button.addEventListener('click', () => {
      selectedId = button.dataset.referenceId;
      renderList();
      renderDetail();
      if (window.matchMedia('(max-width: 760px)').matches) detailEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

function renderSensorPlacement(componentId) {
  if (!['zone-valve', 'area-alarm'].includes(componentId)) return '';
  const guide = window.MGSSensorPlacement.forProject(editionStatus);
  if (guide.state === 'unavailable') {
    return `
      <section class="reference-section sensor-guide">
        <h3>Area alarm sensor placement</h3>
        <p class="sensor-caution">Teaching diagrams are hidden until the project records a supported NFPA 99 edition (2018 or 2024). Confirm the code basis and AHJ before using this topic.</p>
      </section>`;
  }
  const routes = guide.spaces.map(space => `
    <div class="sensor-space">
      <h4>${escapeHtml(space.title)}</h4>
      <div class="sensor-options">${space.options.map(option => `
        <div class="sensor-option">
          <strong>${escapeHtml(option.title)}</strong>
          <div class="sensor-route" aria-label="${escapeHtml(option.steps.join(' then '))}">
            ${option.steps.map((step, index) => `
              ${index ? '<span class="sensor-arrow" aria-hidden="true">→</span>' : ''}
              <span class="sensor-step ${step.includes('sensor') ? 'is-sensor' : ''}">${escapeHtml(step)}</span>
            `).join('')}
          </div>
          <p>${escapeHtml(option.explanation)}</p>
        </div>
      `).join('')}</div>
    </div>`).join('');
  return `
    <section class="reference-section sensor-guide">
      <h3>Area alarm sensor placement — NFPA 99-${escapeHtml(guide.edition)} concept</h3>
      <p class="sensor-caution">Educational source-to-patient sequence only — technical review pending. Not a design drawing or acceptance checklist. Source-side sensing in anesthetizing locations is edition-specific. Follow approved plans, the adopted licensed edition and AHJ.</p>
      ${guide.generalOnly ? '<p class="sensor-general">No active project — general 2024 learning only.</p>' : ''}
      ${routes}
      <div class="topology-host" data-topology-host></div>
      <p class="sensor-contrast"><strong>Edition difference:</strong> ${escapeHtml(guide.comparison)}</p>
      <p class="sensor-provenance">Public supporting training/source material: <a href="${escapeHtml(guide.source)}" target="_blank" rel="noopener noreferrer">review source</a>. Licensed-edition cross-check remains pending.</p>
    </section>`;
}

function renderDetail() {
  const component = library.components.find(item => item.id === selectedId);
  if (!component) {
    detailEl.innerHTML = '<div class="detail-empty">Select a component to open its field-reference page.</div>';
    return;
  }
  const index = sectionIndex(component);
  const review = technicalReview(component);

  detailEl.innerHTML = `
    <div class="reference-detail-head">
      <div><p class="eyebrow">${escapeHtml(component.group)}</p><h2>${escapeHtml(component.name)}</h2></div>
      <span class="tag reference-locator-status">${escapeHtml(index.state === 'corroborated-heading' ? '2018 heading locator' : index.sections.length ? '2024 section index only' : 'Mapping pending')}</span>
    </div>

    <section class="reference-section" data-technical-review>
      <h3>${escapeHtml(review.label)}</h3>
      <p>${escapeHtml(review.explanation)} Educational reference only; not installation approval, a verified code interpretation, or authorization to operate a system.</p>
      <p><a href="https://www.nfpa.org/codes-and-standards/nfpa-99-standard-development/99" target="_blank" rel="noopener noreferrer">Open official NFPA 99 edition selector</a> — choose the adopted edition and check applicable amendments.</p>
    </section>

    <section class="reference-section">
      <h3>What it is</h3>
      <p>${escapeHtml(component.summary)}</p>
    </section>

    <section class="reference-section field-focus">
      <h3>Field focus</h3>
      <p>${escapeHtml(component.fieldFocus)}</p>
    </section>

    ${renderSensorPlacement(component.id)}

    ${component.id === 'area-alarm' ? '<div data-alarm-interface-host></div>' : ''}

    <section class="reference-section">
      <h3>Systems</h3>
      <div class="tag-row">${component.systems.map(system => `<span class="tag">${escapeHtml(system)}</span>`).join('')}</div>
    </section>

    <section class="reference-section">
      <h3>NFPA 99 section references</h3>
      <p class="reference-edition-warning">${escapeHtml(referenceCaution(index))}</p>
      <div class="code-links">${index.sections.length
        ? index.sections.map(section => `<div><strong>§ ${escapeHtml(section)}</strong><span>${escapeHtml(index.edition)} section locator only — consult the adopted licensed edition for requirements.</span></div>`).join('')
        : '<div><strong>Section mapping unavailable</strong><span>No reviewed locator exists for this component and project edition. Consult the adopted edition and AHJ.</span></div>'}</div>
      ${index.state === 'corroborated-heading'
        ? `<p class="reference-provenance">2018 section heading independently corroborated; full code text and technical equivalence have not been reviewed. <a href="${escapeHtml(index.sourceUrl)}" target="_blank" rel="noopener noreferrer">Review locator source</a>.</p>`
        : ''}
    </section>

    <section class="reference-section">
      <h3>Useful for</h3>
      <div class="tag-row">${component.roles.map(role => `<span class="role-tag">${escapeHtml(role === 'New' ? 'New to med gas' : `ASSE ${role}`)}</span>`).join('')}</div>
    </section>
  `;
  const topologyHost = detailEl.querySelector("[data-topology-host]");
  if (topologyHost) window.MGSTopologyDiagrams.mount(topologyHost, window.MGSSensorPlacement.forProject(editionStatus));
  const alarmHost = detailEl.querySelector("[data-alarm-interface-host]");
  if (alarmHost) window.MGSAlarmInterface.mount(alarmHost);
}

function render() {
  showEditionStatus();
  renderFilters();
  renderList();
  renderDetail();
}

document.querySelector('#editionLabel').textContent = library.edition;
document.querySelector('#sourceNote').textContent = library.source.note;
searchEl.addEventListener('input', () => {
  const visible = filteredComponents();
  if (!visible.some(component => component.id === selectedId)) selectedId = visible[0]?.id || null;
  renderList();
  renderDetail();
});

window.addEventListener('pageshow', refreshEditionStatus);
window.addEventListener('storage', event => {
  if (!event.key || ['mgs-prototype-v3','mgs-prototype-v2','mgs-prototype-v1'].includes(event.key)) refreshEditionStatus();
});

render();
