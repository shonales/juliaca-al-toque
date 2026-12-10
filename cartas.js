const dias = document.querySelector('#dia-menu');
const paneles = [...document.querySelectorAll('[data-dia]')];
function mostrarDia() {
  for (const panel of paneles) panel.hidden = panel.dataset.dia !== dias.value;
}
const hoy = new Intl.DateTimeFormat('es-PE', { weekday: 'long', timeZone: 'America/Lima' }).format(new Date());
if ([...dias.options].some(option => option.value === hoy)) dias.value = hoy;
dias.closest('label').hidden = false;
dias.addEventListener('change', mostrarDia);
mostrarDia();
