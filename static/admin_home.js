const toggle = document.getElementById('menuToggle');
const menu = document.getElementById('dropdownMenu');
const icon = document.getElementById('menuIcon');
toggle.addEventListener('click', () => {
  const isOpen = menu.style.display === 'flex';
  menu.style.display = isOpen ? 'none' : 'flex';
  icon.className = isOpen ? 'fas fa-bars' : 'fas fa-times';
});
window.addEventListener('click', function(e) {
  if (!toggle.contains(e.target) && !menu.contains(e.target)) {
    menu.style.display = 'none';
    icon.className = 'fas fa-bars';
  }
});
