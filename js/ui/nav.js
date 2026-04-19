const TABS = [
  {
    id: 'timer',
    label: '타이머',
    svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a09880" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`
  },
  {
    id: 'todo',
    label: '할일',
    svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a09880" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`
  },
  {
    id: 'stats',
    label: '통계',
    svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a09880" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`
  },
  {
    id: 'settings',
    label: '설정',
    svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a09880" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`
  },
];

// Switch to a tab by id, updating both nav items and tab content visibility
function switchTab(id) {
  // Update nav active state
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === id);
  });
  // Update tab content visibility
  document.querySelectorAll('.tab-content').forEach(div => {
    div.classList.toggle('active', div.id === `tab-${id}`);
  });
  // Dispatch custom event so tab modules can initialize
  document.dispatchEvent(new CustomEvent('tabchange', { detail: { tab: id } }));
}

// Render the nav and set up click handlers
function initNav() {
  const nav = document.getElementById('bottom-nav');
  nav.innerHTML = TABS.map(t => `
    <button class="nav-item${t.id === 'timer' ? ' active' : ''}" data-tab="${t.id}">
      ${t.svg}
      <span class="nav-label">${t.label}</span>
    </button>
  `).join('');

  nav.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initNav);

export { switchTab };
