const campanaNavidad = {
  inicio: Date.parse('2026-12-11T00:00:00-05:00'),
  fin: Date.parse('2027-01-01T00:00:00-05:00'),
  ofertas: {
    primera: { descuento: 1, nombre: 'Primera compra: delivery gratis' },
    navidad: { descuento: 0.5, nombre: 'Navidad: 50% en delivery' }
  },
  vigente(ahora = Date.now()) {
    return ahora >= this.inicio && ahora < this.fin;
  }
};

for (const aviso of document.querySelectorAll('[data-vigencia]')) {
  aviso.textContent = campanaNavidad.vigente() ? 'Confirma el cupo y la cobertura por WhatsApp.' :
    Date.now() < campanaNavidad.inicio ? 'La campaña empieza el 11 de diciembre de 2026.' :
      'Esta campaña finalizó. Puedes consultar con la tarifa regular.';
}

const controlNieve = document.querySelector('.navidad-nieve-control');
const capaNieve = document.querySelector('.navidad-nieve');

if (controlNieve && capaNieve) {
  const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)');

  function mostrarNieve(activa) {
    capaNieve.hidden = !activa;
    controlNieve.setAttribute('aria-pressed', String(activa));
  }

  function aplicarPreferencia() {
    controlNieve.hidden = movimientoReducido.matches;
    mostrarNieve(!movimientoReducido.matches);
  }

  aplicarPreferencia();
  movimientoReducido.addEventListener('change', aplicarPreferencia);
  controlNieve.addEventListener('click', () => mostrarNieve(capaNieve.hidden));
}
