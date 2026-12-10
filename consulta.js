const form = document.querySelector('#cotizador');
const resultado = document.querySelector('#resultado');
const mapa = document.querySelector('#mapa');
const referencia = document.querySelector('#referencia');
const pedido = document.querySelector('#pedido');
const distancia = document.querySelector('#distancia');
const gps = document.querySelector('#usar-ubicacion');
const verMapa = document.querySelector('#ver-mapa');
const mensaje = document.querySelector('#mensaje');
const vista = document.querySelector('#vista-consulta');
const whatsapp = document.querySelector('#abrir-whatsapp');
const estado = document.querySelector('#estado-ubicacion');
const estadoCopia = document.querySelector('#estado-copia');
const soles = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' });

function enlaceMaps(valor) {
  try {
    const url = new URL(valor.trim());
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    const { hostname, pathname } = url;
    if ((hostname === 'maps.app.goo.gl' && pathname.length > 1) ||
        (hostname === 'goo.gl' && pathname.startsWith('/maps/')) ||
        (['www.google.com','google.com','maps.google.com','www.google.com.pe','maps.google.com.pe'].includes(hostname) &&
          (hostname.startsWith('maps.') || pathname === '/maps' || pathname.startsWith('/maps/')))) return url.href;
  } catch {
    return null;
  }
  return null;
}

function actualizarMapa() {
  const enlace = enlaceMaps(mapa.value);
  mapa.setCustomValidity(mapa.value.trim() && !enlace ? 'Pega un enlace válido de Google Maps que empiece con https://.' : '');
  verMapa.hidden = !enlace;
  if (enlace) verMapa.href = enlace;
  else verMapa.removeAttribute('href');
  return enlace;
}

function limpiarConsulta() {
  vista.hidden = true;
  whatsapp.removeAttribute('href');
  mensaje.value = '';
  estadoCopia.textContent = '';
}

mapa.addEventListener('input', () => {
  estado.textContent = '';
  actualizarMapa();
});
form.addEventListener('input', () => {
  resultado.textContent = '';
  limpiarConsulta();
});

gps.addEventListener('click', () => {
  if (!window.isSecureContext || !navigator.geolocation) {
    estado.textContent = 'Pega un enlace de Google Maps para agregar tu ubicación.';
    return;
  }
  gps.disabled = true;
  estado.textContent = 'Solicitando permiso para usar tu ubicación…';
  const enlaceAnterior = mapa.value;
  navigator.geolocation.getCurrentPosition(({ coords }) => {
    gps.disabled = false;
    if (mapa.value !== enlaceAnterior) {
      estado.textContent = 'Se conservó el enlace que escribiste.';
      return;
    }
    const url = new URL('https://www.google.com/maps/search/');
    url.searchParams.set('api', '1');
    url.searchParams.set('query', coords.latitude.toFixed(6) + ',' + coords.longitude.toFixed(6));
    mapa.value = url.href;
    actualizarMapa();
    limpiarConsulta();
    estado.textContent = 'Ubicación agregada. Abre el mapa para verificar el punto.';
  }, () => {
    gps.disabled = false;
    estado.textContent = 'No pudimos obtener tu ubicación. Puedes pegar un enlace de Google Maps.';
  }, { timeout: 10000, maximumAge: 30000 });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const precio = document.querySelector('#precio').valueAsNumber;
  const tramo = distancia.value;
  const enlace = actualizarMapa();
  if (!mapa.reportValidity()) return;
  if (tramo === 'fuera') {
    resultado.textContent = 'Esta ruta estimada supera el límite propuesto de 3 km para el piloto.';
  } else if (tramo === 'por-verificar') {
    resultado.textContent = 'La tarifa se confirma al revisar la ruta entre el comercio y el destino.';
  } else {
    const tarifa = Number(tramo);
    resultado.textContent = 'Total referencial: ' + soles.format(precio + tarifa) +
      ' (' + soles.format(precio) + ' de producto y ' + soles.format(tarifa) + ' de delivery).';
  }

  if (event.submitter?.value !== 'preparar') return;
  if (!enlace) {
    limpiarConsulta();
    estado.textContent = 'Agrega tu ubicación o pega un enlace de Google Maps para preparar la consulta.';
    mapa.focus();
    return;
  }
  mensaje.value = [
    'Hola, Juliaca al Toque. Quisiera consultar disponibilidad, cobertura y tiempo de entrega.',
    dia ? 'Día consultado: ' + dia + '.' : '',
    pedido.value.trim() ? 'Pedido: ' + pedido.value.trim() : '',
    'Precio referencial del producto: ' + soles.format(precio) + '.',
    resultado.textContent,
    'Ubicación de entrega: ' + enlace,
    referencia.value.trim() ? 'Referencia: ' + referencia.value.trim() : ''
  ].filter(Boolean).join(String.fromCharCode(10));
  const enlaceWhatsapp = new URL('https://wa.me/51984313830');
  enlaceWhatsapp.searchParams.set('text', mensaje.value);
  whatsapp.href = enlaceWhatsapp.href;
  vista.hidden = false;
  mensaje.focus();
});

document.querySelector('#copiar-consulta').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(mensaje.value);
    estadoCopia.textContent = 'Mensaje copiado.';
  } catch {
    mensaje.focus();
    mensaje.select();
    estadoCopia.textContent = 'Seleccionamos el mensaje para que puedas copiarlo.';
  }
});

const parametros = new URLSearchParams(location.search);
const servicio = parametros.get('servicio');
const plato = parametros.get('plato')?.trim();
const precioCarta = parametros.get('precio');
const diaParametro = parametros.get('dia');
const diasMenu = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const dia = plato && diasMenu.includes(diaParametro) ? diaParametro : '';
if (plato && plato.length <= pedido.maxLength) {
  pedido.value = plato;
  if (/^\d{1,3}(?:\.\d{1,2})?$/.test(precioCarta ?? '')) {
    const monto = Number(precioCarta);
    if (monto > 0 && monto <= 500) document.querySelector('#precio').value = monto;
  }
}
if (servicio === 'almuerzo') pedido.value = 'Un almuerzo';
if (servicio === 'compra') pedido.placeholder = 'Ej. Una compra en el mercado';
