const sidebar = document.getElementById('appSidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
const sidebarBackdrop = document.getElementById('sidebarBackdrop');
const footerYear = document.getElementById('footerYear');

function syncSidebarState() {
  const isOpen = document.body.classList.contains('sidebar-open');
  sidebar.inert = window.innerWidth <= 768 && !isOpen;
  sidebarToggle.setAttribute('aria-expanded', String(isOpen));
  sidebarToggle.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
}

function closeSidebar(restoreFocus = false) {
  document.body.classList.remove('sidebar-open');
  syncSidebarState();
  if (restoreFocus) sidebarToggle.focus();
}

sidebarToggle.addEventListener('click', () => {
  document.body.classList.toggle('sidebar-open');
  syncSidebarState();
});

sidebarBackdrop.addEventListener('click', () => closeSidebar(true));

document.querySelectorAll('.sidebar-link').forEach(link => {
  link.addEventListener('click', () => closeSidebar());
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 768) document.body.classList.remove('sidebar-open');
  syncSidebarState();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && document.body.classList.contains('sidebar-open')) {
    closeSidebar(true);
  }
});

footerYear.textContent = new Date().getFullYear();
syncSidebarState();