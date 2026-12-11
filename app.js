// ================= LÓGICA PRINCIPAL - PEDIDOS FLASH NIRGUA =================

// ================= TOAST FLOTANTE =================
let toastTimeout = null;
function mostrarToast(mensaje, titulo = 'Notificación', tipo = 'info') {
  const toast = document.getElementById('toast-notificacion');
  const tituloEl = document.getElementById('toast-titulo');
  const msgEl = document.getElementById('toast-mensaje');
  const iconBg = document.getElementById('toast-icono-bg');
  const iconEl = document.getElementById('toast-icono');

  if (!toast || !tituloEl || !msgEl) {
    console.log(`[${titulo}] ${mensaje}`);
    return;
  }

  tituloEl.textContent = titulo;
  msgEl.textContent = mensaje;

  if (iconBg) {
    iconBg.className = 'w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ';
    if (tipo === 'success') {
      iconBg.className += 'bg-emerald-500/20 text-emerald-400';
      if (iconEl) iconEl.setAttribute('data-lucide', 'check-circle');
    } else if (tipo === 'error') {
      iconBg.className += 'bg-rose-500/20 text-rose-400';
      if (iconEl) iconEl.setAttribute('data-lucide', 'alert-circle');
    } else {
      iconBg.className += 'bg-accent-cyan/20 text-accent-cyan';
      if (iconEl) iconEl.setAttribute('data-lucide', 'info');
    }
  }
  if (window.lucide) lucide.createIcons();

  toast.classList.remove('opacity-0', 'pointer-events-none', '-translate-y-4');
  toast.classList.add('opacity-100', 'translate-y-0');

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('opacity-100', 'translate-y-0');
    toast.classList.add('opacity-0', 'pointer-events-none', '-translate-y-4');
  }, 3200);
}
window.mostrarToast = mostrarToast;

// ================= POLÍTICAS DE PRIVACIDAD MODAL =================
function abrirModalPoliticasPrivacidad() {
  const modal = document.getElementById('modal-politicas-privacidad-cliente');
  if (modal) {
    modal.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
  }
}
window.abrirModalPoliticasPrivacidad = abrirModalPoliticasPrivacidad;

function cerrarModalPoliticasPrivacidad() {
  const modal = document.getElementById('modal-politicas-privacidad-cliente');
  if (modal) modal.classList.add('hidden');
}
window.cerrarModalPoliticasPrivacidad = cerrarModalPoliticasPrivacidad;

// ================= FUNCIONES GLOBALES DE TELÉFONO =================
function normalizarTelefono(tel) {
  if (!tel) return '';
  let clean = tel.toString().replace(/\D/g, '');
  if (clean.startsWith('58')) return clean;
  if (clean.startsWith('0')) return '58' + clean.substring(1);
  return '58' + clean;
}
window.normalizarTelefono = normalizarTelefono;

function limpiarTelefonoId(tel) {
  if (!tel) return '';
  let d = tel.toString().replace(/\D/g, '');
  if (d.startsWith('58') && d.length === 12) d = '0' + d.substring(2);
  if (!d.startsWith('0') && d.length === 10) d = '0' + d;
  return d;
}
window.limpiarTelefonoId = limpiarTelefonoId;

// ================= CONFIGURACIÓN EXCLUSIVA DE POCKETBASE (PUENTE FIJO WORKER) =================
const PB_URL = "https://tiny-math-29ef.27nirgua.workers.dev/pb";
let pb = null;
let pbActivo = false;
let firebaseActivo = false;
let db = null;

try {
  if (typeof PocketBase !== 'undefined') {
    pb = new PocketBase(PB_URL);
    pb.autoCancellation(false);
    pbActivo = true;
  }
} catch (e) {
  console.warn("PocketBase SDK no inicializado:", e);
}

// Helper universal para resolver registros en PocketBase por id o campo alterno
async function resolverRegistroPB(coleccion, idOClave, campoAlterno = null) {
  if (!pbActivo || !pb || !idOClave) return null;
  try {
    return await pb.collection(coleccion).getOne(idOClave);
  } catch (e) {
    if (campoAlterno) {
      try {
        return await pb.collection(coleccion).getFirstListItem(`${campoAlterno}="${String(idOClave).replace(/"/g, '\\"')}"`);
      } catch (e2) {}
    }
    return null;
  }
}

// Guardar pedido completo en PocketBase (colección: pedidos)
async function guardarPedidoEnPocketBase(datosPedido) {
  if (!pbActivo || !pb) return null;
  try {
    const payloadPB = {
      orden: datosPedido.orden || '',
      tipoServicio: datosPedido.tipoServicio || 'delivery',
      vehiculoRequerido: datosPedido.vehiculoRequerido || 'Cualquiera',
      claseCarrera: datosPedido.claseCarrera || '',
      notaChofer: datosPedido.notaChofer || '',
      cupon: datosPedido.cupon || '',
      cliente: datosPedido.cliente || '',
      telefono: limpiarTelefonoId(datosPedido.telefono || ''),
      telefonoOriginal: datosPedido.telefono || '',
      direccion: datosPedido.direccion || '',
      ubicacionGPS: datosPedido.ubicacionGPS || '',
      lat: Number(datosPedido.lat) || 10.1525,
      lng: Number(datosPedido.lng) || -68.5649,
      destinoLat: Number(datosPedido.destinoLat) || 10.1525,
      destinoLng: Number(datosPedido.destinoLng) || -68.5649,
      origenLat: Number(datosPedido.origenLat) || 10.1525,
      origenLng: Number(datosPedido.origenLng) || -68.5649,
      metodoPago: datosPedido.metodoPago || '',
      pagoContraEntrega: true,
      pagaCon: datosPedido.pagaCon || '',
      subtotal: Number(datosPedido.subtotal) || 0,
      costoDelivery: Number(datosPedido.costoDelivery) || 0,
      deliveryGratis: !!datosPedido.deliveryGratis,
      cantProductos: Number(datosPedido.cantProductos) || 0,
      total: Number(datosPedido.total) || 0,
      estado: datosPedido.estado || 'pendiente',
      chofer: datosPedido.chofer || 'Sin Asignar',
      choferTelefono: datosPedido.choferTelefono || '',
      tiendaId: datosPedido.tiendaId || 'supermercado_flash',
      tiendaNombre: datosPedido.tiendaNombre || 'Supermercado Flash',
      tiendaPublicaCliente: datosPedido.tiendaPublicaCliente || 'Supermercado Flash',
      esSupermercadoFlash: !!datosPedido.esSupermercadoFlash,
      porcentajeComision: Number(datosPedido.porcentajeComision) || 0,
      comisionFlash: Number(datosPedido.comisionFlash) || 0,
      netoTienda: Number(datosPedido.netoTienda) || 0,
      items: JSON.stringify(datosPedido.items || []),
      fecha: datosPedido.fecha || new Date().toISOString()
    };
    const record = await pb.collection('pedidos').create(payloadPB);
    if (record && record.id && datosPedido.orden) {
      localStorage.setItem(`pb_id_orden_${datosPedido.orden}`, record.id);
    }
    return record;
  } catch (err) {
    console.warn("Error guardando pedido en PocketBase:", err);
    return null;
  }
}

// Actualizar estado/calificación/cancelación de pedido en PocketBase
async function actualizarPedidoEnPocketBase(idOOrden, datosUpdate) {
  if (!pbActivo || !pb || !idOOrden) return null;
  try {
    const idCache = localStorage.getItem(`pb_id_orden_${idOOrden}`) || idOOrden;
    const reg = await resolverRegistroPB('pedidos', idCache, 'orden');
    if (!reg) return null;
    return await pb.collection('pedidos').update(reg.id, datosUpdate);
  } catch (err) {
    console.warn("Error actualizando pedido en PocketBase:", err);
    return null;
  }
}

// ================= ESTADO GLOBAL DE LA APP =================
const NUMERO_WHATSAPP = "584262566854";
let carrito = {};
let esPagoTransporteDirecto = false;
let usuarioActivo = null;
let tasaBCVActual = parseFloat(localStorage.getItem('pedidosflash_tasa_bcv')) || 0;
let seccionActual = 'inicio';
let tiendaAbiertaActualId = null;
let filtroHomeActual = 'todo';
let filtroViveresActual = 'todos';
let filtroCarnesActual = 'todos';
let filtroPanaderiaActual = 'todo';
let filtroBebidasActual = 'todo';
let filtroFarmaciaActual = 'todo';
let filtroFerreteriaActual = 'todo';
let filtroComidaActual = 'todo';
let verTodosLocalesComida = false;
let pedidoActivoClienteId = localStorage.getItem('pedidosflash_pedido_activo') || null;
let tabHistorialActual = 'todos';
let estrellasCalificacionActual = 5;
let itemPersonalizandoActual = null;
let fotoCustomBase64 = '';

// Garantizar contenedores globales de catálogo si no existen
if (typeof window.productos === 'undefined') window.productos = {};
if (typeof window.mapaProductos === 'undefined') window.mapaProductos = {};
if (typeof window.infoLocales === 'undefined') window.infoLocales = {};
if (typeof window.productosDinamicosTiendas === 'undefined') window.productosDinamicosTiendas = {};

// Respaldo de locales base por si PocketBase tarda o no tiene registros
const LOCALES_DEFAULT = {
  moravos: {
    id: 'moravos',
    nombre: 'Moravos Café',
    categoria: 'comida',
    sub: 'Café, Postres & Especialidades',
    direccion: 'Centro de Nirgua, Yaracuy',
    logo: 'img/moravos.jpg',
    activa: true,
    tiempo: '15-25 min',
    tarifa: '$1.00',
    horario: 'Hasta 10:00 PM'
  }
};

function reconstruirMapaProductos() {
  Object.keys(window.productos || {}).forEach(cat => {
    const arr = window.productos[cat];
    if (Array.isArray(arr)) {
      arr.forEach(p => {
        if (p && p.id) {
          p.categoria = p.categoria || cat;
          window.mapaProductos[p.id] = p;
        }
      });
    }
  });
  Object.keys(window.productosDinamicosTiendas || {}).forEach(tid => {
    const prods = window.productosDinamicosTiendas[tid] || {};
    Object.values(prods).forEach(pt => {
      if (pt && pt.id) {
        window.mapaProductos[pt.id] = {
          ...pt,
          precioBase: parseFloat(pt.precioBase || pt.precio || 0),
          categoria: 'comida',
          tiendaId: tid
        };
      }
    });
  });
}
window.reconstruirMapaProductos = reconstruirMapaProductos;

// Sincronización en tiempo real de Tiendas y Productos de Tiendas desde PocketBase
async function sincronizarTiendasDesdePocketBase() {
  if (!pbActivo || !pb) return;
  try {
    const aplicarTiendaPB = (t) => {
      if (!t) return;
      const tid = t.firebase_id || t.slug || t.clave || t.id;
      window.infoLocales[tid] = { ...(window.infoLocales[tid] || {}), ...t, id: tid };
    };
    const listaTiendas = await pb.collection('tiendas').getFullList();
    listaTiendas.forEach(aplicarTiendaPB);
    if (typeof renderizarLocalesComerciales === 'function') renderizarLocalesComerciales();

    pb.collection('tiendas').subscribe('*', (e) => {
      if (e.action === 'delete') {
        const tid = e.record.firebase_id || e.record.slug || e.record.clave || e.record.id;
        delete window.infoLocales[tid];
      } else {
        aplicarTiendaPB(e.record);
      }
      if (typeof renderizarLocalesComerciales === 'function') renderizarLocalesComerciales();
      if (tiendaAbiertaActualId && window.infoLocales[tiendaAbiertaActualId]) {
        renderizarCategoriasLocal(tiendaAbiertaActualId);
        renderizarMenuLocalActual();
      }
    });
  } catch (err) {
    console.warn("PocketBase tiendas sync:", err.message);
  }

  try {
    const aplicarProdTiendaPB = (pt) => {
      if (!pt || !pt.tiendaId) return;
      const tid = pt.tiendaId;
      const pid = pt.codigo_id || pt.id;
      if (!window.productosDinamicosTiendas[tid]) window.productosDinamicosTiendas[tid] = {};
      window.productosDinamicosTiendas[tid][pid] = {
        ...pt,
        id: pid,
        tiendaId: tid,
        precioBase: parseFloat(pt.precioBase || pt.precio || 0)
      };
    };
    const listaPT = await pb.collection('productos_tiendas').getFullList();
    listaPT.forEach(aplicarProdTiendaPB);
    reconstruirMapaProductos();
    renderizarPlatosComida();

    pb.collection('productos_tiendas').subscribe('*', (e) => {
      if (e.action === 'delete' && e.record && e.record.tiendaId) {
        const pid = e.record.codigo_id || e.record.id;
        if (window.productosDinamicosTiendas[e.record.tiendaId]) {
          delete window.productosDinamicosTiendas[e.record.tiendaId][pid];
        }
      } else {
        aplicarProdTiendaPB(e.record);
      }
      reconstruirMapaProductos();
      if (tiendaAbiertaActualId) {
        renderizarCategoriasLocal(tiendaAbiertaActualId);
        renderizarMenuLocalActual();
      } else if (seccionActual === 'comida') {
        renderizarLocalesComerciales();
        renderizarPlatosComida();
      }
    });
  } catch (err) {
    console.warn("PocketBase productos_tiendas sync:", err.message);
  }
}

// Sincronización en tiempo real del Catálogo Flash desde PocketBase
async function sincronizarCatalogoFlashDesdePocketBase() {
  if (!pbActivo || !pb) return;
  const aplicarItemCatalogoPB = (itemFB, esDelete = false) => {
    if (!itemFB) return false;
    const id = itemFB.codigo_id || itemFB.id;
    const nuevoPrecio = parseFloat(itemFB.precioBase);
    const esEliminado = esDelete || itemFB.eliminado === true;

    if (window.mapaProductos[id]) {
      const itemExistente = window.mapaProductos[id];
      if (esEliminado) {
        delete window.mapaProductos[id];
        const cat = itemExistente.categoria;
        if (window.productos[cat]) {
          window.productos[cat] = window.productos[cat].filter(p => p.id !== id);
        }
        return true;
      }
      const catDestino = itemFB.categoria || itemExistente.categoria;
      const precioEfectivo = (catDestino === 'farmacia' || catDestino === 'ferreteria') ? 0 : (!isNaN(nuevoPrecio) ? nuevoPrecio : 0);
      if (!isNaN(precioEfectivo)) itemExistente.precioBase = precioEfectivo;
      if (itemFB.nombre) itemExistente.nombre = itemFB.nombre;
      if (itemFB.badge !== undefined) itemExistente.badge = itemFB.badge;
      if (itemFB.imagen) itemExistente.imagen = itemFB.imagen;
      if (itemFB.sub !== undefined) itemExistente.sub = itemFB.sub;
      if (itemFB.esGranel !== undefined) itemExistente.esGranel = !!itemFB.esGranel;
      if (itemFB.disponible !== undefined) itemExistente.disponible = itemFB.disponible !== false;
      if (itemFB.categoria && itemExistente.categoria !== itemFB.categoria) {
        const catVieja = itemExistente.categoria;
        if (window.productos[catVieja]) window.productos[catVieja] = window.productos[catVieja].filter(p => p.id !== id);
        if (!window.productos[catDestino]) window.productos[catDestino] = [];
        itemExistente.categoria = catDestino;
        window.productos[catDestino].push(itemExistente);
      }
      return true;
    } else if (!esEliminado) {
      const cat = (itemFB.categoria || 'viveres').toString().toLowerCase().trim();
      if (!window.productos[cat]) window.productos[cat] = [];
      const precioNuevoEfectivo = (cat === 'farmacia' || cat === 'ferreteria') ? 0 : (!isNaN(nuevoPrecio) ? nuevoPrecio : 0);
      const nuevoItem = {
        id,
        nombre: itemFB.nombre || 'Nuevo Producto',
        precioBase: precioNuevoEfectivo,
        categoria: cat,
        sub: itemFB.sub || '',
        badge: itemFB.badge || '',
        imagen: itemFB.imagen || 'img/logo.jfif',
        esGranel: !!itemFB.esGranel,
        disponible: itemFB.disponible !== false
      };
      window.productos[cat].push(nuevoItem);
      window.mapaProductos[id] = nuevoItem;
      return true;
    }
    return false;
  };

  try {
    const items = await pb.collection('catalogo_flash').getFullList();
    let huboCambio = false;
    items.forEach(it => { if (aplicarItemCatalogoPB(it)) huboCambio = true; });
    if (huboCambio) renderizarCatalogo(false);

    pb.collection('catalogo_flash').subscribe('*', (e) => {
      if (aplicarItemCatalogoPB(e.record, e.action === 'delete')) {
        renderizarCatalogo(false);
      }
    });
  } catch (err) {
    console.warn("PocketBase catalogo_flash sync:", err.message);
  }
}

// Sincronización en tiempo real de Tarifas de Transporte y Tasa BCV desde PocketBase
async function sincronizarConfigYTarifasDesdePocketBase() {
  if (!pbActivo || !pb) return;
  const aplicarConfigPB = (cfg) => {
    if (!cfg) return;
    if (cfg.moto_corta !== undefined) tarifasTransporte.moto_corta = parseFloat(cfg.moto_corta) || 0.70;
    if (cfg.moto_media !== undefined) tarifasTransporte.moto_media = parseFloat(cfg.moto_media) || 0.95;
    if (cfg.moto_salon_dia !== undefined) tarifasTransporte.moto_salon_dia = parseFloat(cfg.moto_salon_dia) || 4.00;
    if (cfg.moto_salon_noche !== undefined) tarifasTransporte.moto_salon_noche = parseFloat(cfg.moto_salon_noche) || 8.00;
    if (cfg.moto_salon !== undefined) tarifasTransporte.moto_salon_dia = parseFloat(cfg.moto_salon) || tarifasTransporte.moto_salon_dia;
    if (cfg.comision_carrera !== undefined) tarifasTransporte.comision_carrera = parseFloat(cfg.comision_carrera) || 0.05;
    if (cfg.hora_nocturna_inicio !== undefined) tarifasTransporte.hora_nocturna_inicio = parseInt(cfg.hora_nocturna_inicio, 10) || 22;
    if (cfg.carro_activo !== undefined) tarifasTransporte.carro_activo = !!cfg.carro_activo;
    if (cfg.carro_mensaje !== undefined) tarifasTransporte.carro_mensaje = cfg.carro_mensaje;
    if (cfg.carro_corto !== undefined) tarifasTransporte.carro_corto = parseFloat(cfg.carro_corto) || 0;
    if (cfg.carro_salon !== undefined) tarifasTransporte.carro_salon = parseFloat(cfg.carro_salon) || 0;

    if (cfg.tarifa_nirgua_metros) {
      let tMetros = cfg.tarifa_nirgua_metros;
      if (typeof tMetros === 'string') {
        try { tMetros = JSON.parse(tMetros); } catch (e) { tMetros = null; }
      }
      if (tMetros && typeof tMetros === 'object') {
        tarifasTransporte.tarifa_nirgua_metros = {
          baseMetros: Number(tMetros.baseMetros) || 500,
          pasoMetros: Number(tMetros.pasoMetros) || 500,
          precioBase: Number(tMetros.precioBase) || 0.70,
          incrementoPorPaso: Number(tMetros.incrementoPorPaso) || 0.15,
          topeMaximo: Number(tMetros.topeMaximo) || 0.95
        };
        tarifasTransporte.moto_corta = tarifasTransporte.tarifa_nirgua_metros.precioBase;
        tarifasTransporte.moto_media = tarifasTransporte.tarifa_nirgua_metros.topeMaximo;
      }
    }

    if (cfg.tasaBCV !== undefined) {
      const valBcv = parseFloat(cfg.tasaBCV);
      if (!isNaN(valBcv) && valBcv > 0) {
        tasaBCVActual = valBcv;
        localStorage.setItem('pedidosflash_tasa_bcv', valBcv.toString());
      }
    }

    if (viajeActual.vehiculo === 'moto' && !viajeActual.destinoTexto) {
      viajeActual.precio = tarifasTransporte.moto_corta;
    }

    actualizarUIPreciosTransporte();
    actualizarTotales();
  };

  try {
    const configs = await pb.collection('configuracion').getFullList();
    if (configs && configs.length > 0) {
      const regGeneral = configs.find(c => c.key === 'general') || configs[0];
      aplicarConfigPB(regGeneral);
    }
    pb.collection('configuracion').subscribe('*', (e) => {
      if (e.action !== 'delete' && (!e.record.key || e.record.key === 'general')) {
        aplicarConfigPB(e.record);
      }
    });
  } catch (err) {
    console.warn("PocketBase configuracion sync:", err.message);
  }
}

// Rastreo en vivo del pedido desde PocketBase (suscripción SSE)
function suscribirRastreoPedidoPocketBase(pedidoIdOOrden) {
  if (!pbActivo || !pb || !pedidoIdOOrden) return;
  resolverRegistroPB('pedidos', pedidoIdOOrden, 'orden').then(reg => {
    if (!reg) return;
    const normalizarRegistroPedido = (r) => {
      let itemsParsed = [];
      try {
        itemsParsed = typeof r.items === 'string' ? JSON.parse(r.items) : (r.items || []);
      } catch (e) {}
      return { ...r, items: itemsParsed };
    };
    actualizarVistaRastreoCliente(normalizarRegistroPedido(reg));
    pb.collection('pedidos').subscribe(reg.id, (e) => {
      if (e.record) {
        actualizarVistaRastreoCliente(normalizarRegistroPedido(e.record));
      }
    });
  }).catch(() => {});
}

// Sincronizar historial del cliente con PocketBase
async function sincronizarHistorialDesdePocketBase() {
  if (!pbActivo || !pb) return;
  const telUsuario = usuarioActivo ? (usuarioActivo.telefonoOriginal || usuarioActivo.telefono) : null;
  if (!telUsuario) return;
  try {
    const telLimpio = limpiarTelefonoId(telUsuario);
    const registros = await pb.collection('pedidos').getFullList({
      filter: `telefono="${telLimpio}"`,
      sort: '-created'
    });
    if (!registros || registros.length === 0) return;

    let localActual = [];
    try {
      localActual = JSON.parse(localStorage.getItem('pedidosflash_historial') || '[]');
    } catch (e) {}

    const mapa = {};
    localActual.forEach(h => { if (h.orden) mapa[h.orden] = h; });

    registros.forEach(p => {
      let itemsParsed = [];
      try {
        itemsParsed = typeof p.items === 'string' ? JSON.parse(p.items) : (p.items || []);
      } catch (e) {}
      mapa[p.orden] = {
        ...(mapa[p.orden] || {}),
        id: (mapa[p.orden] && mapa[p.orden].id) || p.id,
        pbId: p.id,
        orden: p.orden,
        tipoServicio: p.tipoServicio || 'delivery',
        fecha: p.fecha || p.created,
        total: p.total || 0,
        direccion: p.direccion || '',
        estado: p.estado || 'pendiente',
        tiendaNombre: p.tiendaPublicaCliente || p.tiendaNombre || 'Supermercado Flash',
        chofer: p.chofer || '',
        choferTelefono: p.choferTelefono || '',
        metodoPago: p.metodoPago || 'Pago al recibir',
        items: itemsParsed
      };
    });

    const listaFinal = Object.values(mapa).sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    localStorage.setItem('pedidosflash_historial', JSON.stringify(listaFinal));
    renderizarTarjetasHistorial(listaFinal);
  } catch (err) {
    console.warn("PocketBase historial sync:", err.message);
  }
}

// ================= AUTENTICACIÓN Y GESTIÓN DE SESIÓN CLIENTE =================
function iniciarFlujoAuth() {
  const authScreen = document.getElementById('pantalla-auth');
  if (authScreen) {
    authScreen.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
    authScreen.classList.add('opacity-100', 'pointer-events-auto');
  }
}
window.iniciarFlujoAuth = iniciarFlujoAuth;

function moveToNextPin(current, nextFieldId) {
  current.value = (current.value || '').replace(/\D/g, '').slice(0, 1);
  if (current.value.length >= 1 && nextFieldId) {
    const nextInput = document.getElementById(nextFieldId);
    if (nextInput) nextInput.focus();
  }
}
window.moveToNextPin = moveToNextPin;

function handlePinBack(event, current, prevFieldId) {
  if (event.key === 'Backspace' && !current.value && prevFieldId) {
    const prevInput = document.getElementById(prevFieldId);
    if (prevInput) {
      prevInput.focus();
      prevInput.value = '';
    }
  }
}
window.handlePinBack = handlePinBack;

function handlePinPaste(event, prefix) {
  const txt = (event.clipboardData || window.clipboardData).getData('text') || '';
  const digits = txt.replace(/\D/g, '').slice(0, 4);
  if (!digits) return;
  event.preventDefault();
  for (let i = 0; i < 4; i++) {
    const inp = document.getElementById(`${prefix}${i + 1}`);
    if (inp) inp.value = digits[i] || '';
  }
  const last = document.getElementById(`${prefix}${Math.min(4, digits.length)}`);
  if (last) last.focus();
}
window.handlePinPaste = handlePinPaste;

function toggleAuthPins(mode) {
  const selector = mode === 'reg' ? '.reg-pin-digit' : '.login-pin-digit';
  const eyeIcon = document.getElementById(mode === 'reg' ? 'reg-pin-eye-icon' : 'login-pin-eye-icon');
  const pinInputs = document.querySelectorAll(selector);
  if (!pinInputs.length || !eyeIcon) return;

  const isHidden = pinInputs[0].type === 'password';
  pinInputs.forEach(input => {
    input.type = isHidden ? 'text' : 'password';
  });
  eyeIcon.textContent = isHidden ? 'visibility_off' : 'visibility';
}
window.toggleAuthPins = toggleAuthPins;

function obtenerPinDesdeCajas(prefix) {
  let pin = '';
  for (let i = 1; i <= 4; i++) {
    const el = document.getElementById(`${prefix}${i}`);
    pin += el ? (el.value || '').replace(/\D/g, '') : '';
  }
  return pin;
}

function obtenerTelefonoAuth(operadoraId, inputId) {
  const opEl = document.getElementById(operadoraId);
  const telEl = document.getElementById(inputId);
  const op = opEl ? opEl.value.trim() : '';
  const raw = telEl ? telEl.value.trim() : '';
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length >= 10 && (digits.startsWith('04') || digits.startsWith('58'))) {
    return digits;
  }
  return op + digits;
}

function cambiarTabAuth(tab) {
  const tabLogin = document.getElementById('tab-auth-login');
  const tabReg = document.getElementById('tab-auth-registro');
  const formLogin = document.getElementById('form-auth-login');
  const formReg = document.getElementById('form-auth-registro');
  const heroTitle = document.getElementById('auth-hero-title');
  const heroSub = document.getElementById('auth-hero-subtitle');
  const footerSwitch = document.getElementById('auth-footer-switch');

  const clsAct = "btn-tactil flex-1 py-2.5 rounded-[14px] text-[13px] font-bold flex items-center justify-center gap-2 transition-all duration-300 bg-white text-[#081226] shadow-pill-active";
  const clsInact = "btn-tactil flex-1 py-2.5 rounded-[14px] text-[13px] font-semibold flex items-center justify-center gap-2 transition-all duration-300 text-slate-500 hover:text-slate-800";

  if (tab === 'login') {
    if (tabLogin) {
      tabLogin.className = clsAct;
      const ic = tabLogin.querySelector('.material-symbols-outlined');
      if (ic) ic.className = "material-symbols-outlined text-[17px] text-coral-pulse";
    }
    if (tabReg) {
      tabReg.className = clsInact;
      const ic = tabReg.querySelector('.material-symbols-outlined');
      if (ic) ic.className = "material-symbols-outlined text-[17px] text-slate-400";
    }
    if (formLogin) formLogin.classList.remove('hidden');
    if (formReg) formReg.classList.add('hidden');
    if (heroTitle) heroTitle.innerHTML = '¡Bienvenido a <span class="bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">Pedido Flash</span>!';
    if (heroSub) heroSub.classList.remove('hidden');
    if (footerSwitch) {
      footerSwitch.innerHTML = '¿Eres nuevo en Nirgua? <button onclick="cambiarTabAuth(\'registro\')" type="button" class="font-bold text-coral-pulse hover:text-coral-hover underline underline-offset-2 ml-1 cursor-pointer">Crear Cuenta</button>';
    }
  } else {
    if (tabReg) {
      tabReg.className = clsAct;
      const ic = tabReg.querySelector('.material-symbols-outlined');
      if (ic) ic.className = "material-symbols-outlined text-[17px] text-coral-pulse";
    }
    if (tabLogin) {
      tabLogin.className = clsInact;
      const ic = tabLogin.querySelector('.material-symbols-outlined');
      if (ic) ic.className = "material-symbols-outlined text-[17px] text-slate-400";
    }
    if (formReg) formReg.classList.remove('hidden');
    if (formLogin) formLogin.classList.add('hidden');
    if (heroTitle) heroTitle.innerHTML = 'Únete a <span class="bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">Pedido Flash</span>';
    if (heroSub) heroSub.classList.add('hidden');
    if (footerSwitch) {
      footerSwitch.innerHTML = '¿Ya tienes una cuenta? <button onclick="cambiarTabAuth(\'login\')" type="button" class="font-bold text-coral-pulse hover:text-coral-hover underline underline-offset-2 ml-1 cursor-pointer">Iniciar Sesión</button>';
    }
  }
  if (window.lucide) lucide.createIcons();
}
window.cambiarTabAuth = cambiarTabAuth;

function saltarAuthComoInvitado() {
  const authScreen = document.getElementById('pantalla-auth');
  if (authScreen) {
    authScreen.classList.add('opacity-0', 'pointer-events-none');
    setTimeout(() => authScreen.classList.add('hidden'), 400);
  }
  const hdrNombre = document.getElementById('txt-header-nombre-usuario');
  if (hdrNombre) hdrNombre.textContent = 'Invitado';
  mostrarToast("Navegando como Invitado", "Bienvenido", "info");
}
window.saltarAuthComoInvitado = saltarAuthComoInvitado;

function guardarYAplicarSesion(user, silencioso = false) {
  if (!user) return;
  const telLimpio = limpiarTelefonoId(user.telefono || user.telefonoOriginal || '');
  const usuarioNormalizado = {
    ...user,
    telefono: telLimpio,
    telefonoOriginal: user.telefonoOriginal || telLimpio
  };
  usuarioActivo = usuarioNormalizado;
  localStorage.setItem('pedidosflash_usuario', JSON.stringify(usuarioNormalizado));

  try {
    const cache = JSON.parse(localStorage.getItem('pedidosflash_usuarios_cache') || '{}');
    if (telLimpio) {
      cache[telLimpio] = usuarioNormalizado;
      localStorage.setItem('pedidosflash_usuarios_cache', JSON.stringify(cache));
    }
  } catch (e) {}

  const hdrNombre = document.getElementById('txt-header-nombre-usuario');
  if (hdrNombre && usuarioNormalizado.nombre) hdrNombre.textContent = usuarioNormalizado.nombre;

  const inpNombre = document.getElementById('nombreCliente');
  const inpTel = document.getElementById('telefonoCliente');
  const inpDir = document.getElementById('direccion');
  if (inpNombre && usuarioNormalizado.nombre) inpNombre.value = usuarioNormalizado.nombre;
  if (inpTel && telLimpio) inpTel.value = telLimpio;
  if (inpDir && usuarioNormalizado.direccion && !inpDir.value) inpDir.value = usuarioNormalizado.direccion;
  sincronizarResumenEntrega();

  if (!silencioso) {
    const authScreen = document.getElementById('pantalla-auth');
    if (authScreen) {
      authScreen.classList.add('opacity-0', 'pointer-events-none');
      setTimeout(() => authScreen.classList.add('hidden'), 400);
    }
  }
  sincronizarHistorialDesdePocketBase();
}
window.guardarYAplicarSesion = guardarYAplicarSesion;

function cerrarSesionCliente() {
  usuarioActivo = null;
  localStorage.removeItem('pedidosflash_usuario');
  const hdrNombre = document.getElementById('txt-header-nombre-usuario');
  if (hdrNombre) hdrNombre.textContent = 'Invitado';
  iniciarFlujoAuth();
  mostrarToast("Sesión cerrada correctamente", "Hasta pronto", "info");
}
window.cerrarSesionCliente = cerrarSesionCliente;
window.cerrarSesionUsuario = cerrarSesionCliente;

async function ejecutarLogin(e) {
  e.preventDefault();
  const termsEl = document.getElementById('auth-login-terms');
  if (termsEl && !termsEl.checked) {
    mostrarToast("Acepta los Términos de Servicio y Privacidad para continuar", "Términos", "error");
    return;
  }

  const telRaw = obtenerTelefonoAuth('auth-login-operadora', 'auth-login-tel');
  const pin = obtenerPinDesdeCajas('login-pin-');
  const telLimpio = limpiarTelefonoId(telRaw);

  if (!telLimpio || telLimpio.length < 10 || pin.length !== 4) {
    mostrarToast("Ingresa tu teléfono completo y PIN de 4 dígitos", "Datos incompletos", "error");
    return;
  }

  try {
    const cacheUsuarios = JSON.parse(localStorage.getItem('pedidosflash_usuarios_cache') || '{}');
    const localGuardado = JSON.parse(localStorage.getItem('pedidosflash_usuario') || 'null');
    const usuarioCache = cacheUsuarios[telLimpio] || (localGuardado && localGuardado.telefono === telLimpio ? localGuardado : null);

    if (usuarioCache && usuarioCache.pin === pin) {
      guardarYAplicarSesion(usuarioCache);
      mostrarToast(`¡Bienvenido de nuevo, ${usuarioCache.nombre || 'Cliente'}!`, "Acceso Instantáneo ⚡", "success");
      fetch(`${PB_URL}/api/collections/usuarios_clientes/records?filter=(telefono='${encodeURIComponent(telLimpio)}')`)
        .then(r => r.json())
        .then(data => {
          if (data.items && data.items[0]) guardarYAplicarSesion(data.items[0], true);
        })
        .catch(() => {});
      return;
    }
  } catch (errCache) {}

  const btn = document.getElementById('btn-submit-login');
  const textoOrig = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="animate-spin mr-2">⏳</span> Verificando...`;
  }

  try {
    const res = await fetch(`${PB_URL}/api/collections/usuarios_clientes/records?filter=(telefono='${encodeURIComponent(telLimpio)}')`);
    const data = await res.json();
    const user = data.items && data.items[0] ? data.items[0] : null;

    if (!user) {
      mostrarToast("Usuario no encontrado. Crea tu cuenta", "No registrado", "error");
      cambiarTabAuth('registro');
      const inpRegTel = document.getElementById('auth-reg-tel');
      const inpLoginRaw = document.getElementById('auth-login-tel');
      const selOpLogin = document.getElementById('auth-login-operadora');
      const selOpReg = document.getElementById('auth-reg-operadora');
      if (selOpReg && selOpLogin) selOpReg.value = selOpLogin.value;
      if (inpRegTel && inpLoginRaw) inpRegTel.value = inpLoginRaw.value;
      return;
    }

    if (user.pin && user.pin !== pin) {
      mostrarToast("PIN incorrecto. Intenta nuevamente.", "Error de clave", "error");
      return;
    }

    guardarYAplicarSesion(user);
    mostrarToast(`¡Bienvenido de nuevo, ${user.nombre || 'Cliente'}!`, "Sesión Iniciada", "success");
  } catch (err) {
    console.warn("Error conectando con PocketBase:", err);
    mostrarToast("No se pudo conectar con el servidor. Intenta de nuevo.", "Error de red", "error");
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = textoOrig;
    }
  }
}
window.ejecutarLogin = ejecutarLogin;

async function ejecutarRegistro(e) {
  e.preventDefault();
  const termsEl = document.getElementById('auth-reg-terms');
  if (termsEl && !termsEl.checked) {
    mostrarToast("Acepta los Términos de Servicio y Privacidad para continuar", "Términos", "error");
    return;
  }

  const nombre = (document.getElementById('auth-reg-nombre') || {}).value?.trim() || '';
  const nac = (document.getElementById('auth-reg-nac') || {}).value || 'V';
  const cedulaNum = (document.getElementById('auth-reg-cedula') || {}).value?.trim() || '';
  const cedula = cedulaNum ? `${nac}-${cedulaNum}` : '';
  const telRaw = obtenerTelefonoAuth('auth-reg-operadora', 'auth-reg-tel');
  const direccion = (document.getElementById('auth-reg-direccion') || {}).value?.trim() || '';
  const pin = obtenerPinDesdeCajas('reg-pin-');
  const telLimpio = limpiarTelefonoId(telRaw);

  if (!nombre || !telLimpio || telLimpio.length < 10 || pin.length !== 4) {
    mostrarToast("Completa tu nombre, teléfono y PIN de 4 dígitos", "Datos incompletos", "error");
    return;
  }

  const btnReg = document.getElementById('btn-submit-reg');
  const textoOrigReg = btnReg ? btnReg.innerHTML : '';
  if (btnReg) {
    btnReg.disabled = true;
    btnReg.innerHTML = `<span class="animate-spin mr-2">⏳</span> Creando cuenta...`;
  }

  const nuevoUsuario = {
    telefono: telLimpio,
    telefonoOriginal: telRaw,
    nombre,
    cedula,
    direccion,
    pin,
    fechaRegistro: new Date().toISOString()
  };

  try {
    const resBuscar = await fetch(`${PB_URL}/api/collections/usuarios_clientes/records?filter=(telefono='${encodeURIComponent(telLimpio)}')`);
    const dataBuscar = await resBuscar.json();

    if (dataBuscar.items && dataBuscar.items.length > 0) {
      mostrarToast("Este número ya está registrado. Inicia sesión.", "Cuenta Existente", "error");
      cambiarTabAuth('login');
      const inpLoginTel = document.getElementById('auth-login-tel');
      const inpRegRaw = document.getElementById('auth-reg-tel');
      const selOpLogin = document.getElementById('auth-login-operadora');
      const selOpReg = document.getElementById('auth-reg-operadora');
      if (selOpLogin && selOpReg) selOpLogin.value = selOpReg.value;
      if (inpLoginTel && inpRegRaw) inpLoginTel.value = inpRegRaw.value;
      return;
    }

    const resCrear = await fetch(`${PB_URL}/api/collections/usuarios_clientes/records`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nuevoUsuario)
    });

    if (!resCrear.ok) {
      const detalleErr = await resCrear.json().catch(() => ({}));
      console.error("Detalle error PocketBase registro:", resCrear.status, detalleErr);
      throw new Error(detalleErr.message || "No se pudo guardar en PocketBase");
    }

    const creado = await resCrear.json();
    guardarYAplicarSesion({ ...nuevoUsuario, ...creado });
    mostrarToast(`¡Bienvenido a Pedidos Flash, ${nombre}!`, "Cuenta Creada", "success");
  } catch (err) {
    console.error("Error en registro PocketBase:", err);
    mostrarToast(err.message || "No se pudo guardar la cuenta en PocketBase.", "Error", "error");
  } finally {
    if (btnReg) {
      btnReg.disabled = false;
      btnReg.innerHTML = textoOrigReg;
    }
  }
}
window.ejecutarRegistro = ejecutarRegistro;

// ================= NAVEGACIÓN ENTRE SECCIONES Y HEADERS =================
const HEADERS_SECCION = {
  inicio: 'header-principal',
  bebidas: 'header-bebidas',
  viveres: 'header-viveres',
  carnes: 'header-carnes',
  charcuteria: 'header-carnes',
  comida: 'header-comida',
  local_comida: 'header-local-comida',
  transporte: 'header-transporte',
  farmacia: 'header-farmacia',
  ferreteria: 'header-ferreteria',
  panaderia: 'header-panaderia',
  verduras: 'header-principal',
  limpieza: 'header-principal'
};

function ocultarTodosLosHeaders() {
  const ids = [
    'header-principal', 'header-bebidas', 'header-viveres', 'header-carnes',
    'header-comida', 'header-local-comida', 'header-transporte',
    'header-farmacia', 'header-ferreteria', 'header-panaderia'
  ];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });
}

function ocultarBarrasCarritoFlotantes() {
  const barras = [
    'bebidas-barra-carrito', 'viveres-barra-carrito', 'carnes-barra-carrito',
    'comida-barra-carrito', 'farmacia-barra-carrito', 'ferreteria-barra-carrito',
    'panaderia-barra-carrito'
  ];
  barras.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });
}

function actualizarNavInferiorActivo(seccion) {
  const btnInicio = document.getElementById('nav-btn-inicio');
  const btnCatalogo = document.getElementById('nav-btn-catalogo');
  const lblTrans = document.getElementById('nav-lbl-transporte');

  const activarBtn = (btn) => {
    if (!btn) return;
    btn.className = 'btn-tactil relative flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-xl bg-[#FF4B3A]/15 text-[#FF4B3A] transition-all duration-200';
    const dot = btn.querySelector('.nav-active-dot');
    if (dot) dot.classList.remove('hidden');
  };
  const desactivarBtn = (btn) => {
    if (!btn) return;
    btn.className = 'btn-tactil relative flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-xl text-slate-300 hover:text-white transition-all duration-200';
    const dot = btn.querySelector('.nav-active-dot');
    if (dot) dot.classList.add('hidden');
  };

  desactivarBtn(btnInicio);
  desactivarBtn(btnCatalogo);
  if (lblTrans) lblTrans.className = 'text-[10px] font-medium text-slate-300 tracking-tight mt-0.5 leading-none';

  if (seccion === 'inicio') {
    activarBtn(btnInicio);
  } else if (seccion === 'transporte') {
    if (lblTrans) lblTrans.className = 'text-[10px] font-bold text-[#FF4B3A] tracking-tight mt-0.5 leading-none';
  } else {
    activarBtn(btnCatalogo);
  }
}

function cambiarSeccion(seccion) {
  seccionActual = seccion;
  tiendaAbiertaActualId = null;

  const menuPrincipal = document.getElementById('menu-principal-servicios');
  const contenedorActiva = document.getElementById('contenedor-seccion-activa');
  const bannerPromo = document.getElementById('banner-promo-delivery-gratis');
  const homePills = document.getElementById('home-filter-pills');
  const btnVolverCat = document.getElementById('btn-volver-categorias');

  if (menuPrincipal) menuPrincipal.classList.add('hidden');
  if (bannerPromo) bannerPromo.classList.add('hidden');
  if (homePills) homePills.classList.add('hidden');
  if (contenedorActiva) contenedorActiva.classList.remove('hidden');

  ocultarTodosLosHeaders();
  const headerId = HEADERS_SECCION[seccion] || 'header-principal';
  const headerEl = document.getElementById(headerId);
  if (headerEl) headerEl.classList.remove('hidden');

  if (btnVolverCat) {
    if (headerId === 'header-principal') {
      btnVolverCat.classList.remove('hidden');
    } else {
      btnVolverCat.classList.add('hidden');
    }
  }

  document.querySelectorAll('.seccion-target').forEach(sec => sec.classList.add('hidden'));

  const targetSec = document.getElementById(`sec-${seccion}`);
  if (targetSec) targetSec.classList.remove('hidden');

  if (seccion === 'comida') {
    renderizarLocalesComerciales();
    renderizarPlatosComida();
  } else if (seccion === 'transporte') {
    setTimeout(() => inicializarMapaTransporte(), 120);
  } else {
    renderizarCatalogo(false);
  }

  actualizarNavInferiorActivo(seccion);
  actualizarBarrasCarritoSeccion();

  const mainEl = document.getElementById('main-catalogo');
  if (mainEl) mainEl.scrollTop = 0;
  if (window.lucide) lucide.createIcons();
}
window.cambiarSeccion = cambiarSeccion;

function volverAlMenuPrincipal() {
  seccionActual = 'inicio';
  tiendaAbiertaActualId = null;

  const menuPrincipal = document.getElementById('menu-principal-servicios');
  const contenedorActiva = document.getElementById('contenedor-seccion-activa');
  const bannerPromo = document.getElementById('banner-promo-delivery-gratis');
  const homePills = document.getElementById('home-filter-pills');

  if (menuPrincipal) menuPrincipal.classList.remove('hidden');
  if (bannerPromo) bannerPromo.classList.remove('hidden');
  if (homePills) homePills.classList.remove('hidden');
  if (contenedorActiva) contenedorActiva.classList.add('hidden');

  document.querySelectorAll('.seccion-target').forEach(sec => sec.classList.add('hidden'));

  ocultarTodosLosHeaders();
  const headerPrincipal = document.getElementById('header-principal');
  if (headerPrincipal) headerPrincipal.classList.remove('hidden');

  actualizarNavInferiorActivo('inicio');
  ocultarBarrasCarritoFlotantes();

  const mainEl = document.getElementById('main-catalogo');
  if (mainEl) mainEl.scrollTop = 0;
}
window.volverAlMenuPrincipal = volverAlMenuPrincipal;

function seleccionarFiltroHome(filtro) {
  filtroHomeActual = filtro;
  document.querySelectorAll('.pill-filtro-home').forEach(btn => {
    btn.className = 'pill-filtro-home shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-slate-700 text-xs font-semibold border border-slate-200/90 shadow-subtle-card hover:bg-slate-50 hover:text-slate-900 active:scale-95 transition-all group';
  });
  const activeBtn = document.getElementById(`pill-home-${filtro}`);
  if (activeBtn) {
    activeBtn.className = 'pill-filtro-home shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B1E36] text-white text-xs font-bold shadow-md shadow-[#0B1E36]/20 active:scale-95 transition-all';
  }
  if (filtro !== 'todo') {
    cambiarSeccion(filtro);
  }
}
window.seleccionarFiltroHome = seleccionarFiltroHome;

// ================= RENDERIZADO DE PRODUCTOS Y CATÁLOGO =================
function formatearPrecioUSD(valor) {
  const num = parseFloat(valor) || 0;
  return `$${num.toFixed(2)}`;
}

function formatearPrecioBs(valorUSD) {
  const num = parseFloat(valorUSD) || 0;
  if (!tasaBCVActual || tasaBCVActual <= 0 || num <= 0) return '';
  return `Bs. ${(num * tasaBCVActual).toFixed(2)}`;
}

function crearTarjetaProductoHTML(p, esConsultaPrecio = false) {
  const cantEnCarrito = carrito[p.id] ? carrito[p.id].cantidad : 0;
  const precio = parseFloat(p.precioBase) || 0;
  const sinPrecioFijo = esConsultaPrecio || precio <= 0;
  const textoBs = !sinPrecioFijo ? formatearPrecioBs(precio) : '';
  const imgSrc = p.imagen || 'img/logo.jfif';

  return `
    <div class="bg-white rounded-2xl p-2.5 shadow-subtle-card border border-[#EEF2F6] flex flex-col justify-between gap-2 relative overflow-hidden">
      ${p.badge ? `<span class="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-full bg-[#0B1E36]/90 text-white text-[9px] font-extrabold">${p.badge}</span>` : ''}
      <div class="w-full h-24 rounded-xl bg-slate-50 overflow-hidden flex items-center justify-center p-1.5">
        <img src="${imgSrc}" alt="${p.nombre}" loading="lazy" class="w-full h-full object-contain rounded-lg" onerror="this.onerror=null; this.src='img/logo.jfif';">
      </div>
      <div class="flex-1 flex flex-col justify-between gap-1.5">
        <div>
          <h4 class="text-xs font-extrabold text-slate-900 leading-snug line-clamp-2">${p.nombre}</h4>
          ${p.sub ? `<p class="text-[10px] text-slate-500 font-medium truncate mt-0.5">${p.sub}</p>` : ''}
        </div>
        <div class="flex items-end justify-between gap-1 pt-1">
          <div>
            ${sinPrecioFijo
              ? `<span class="text-[10.5px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/70">Precio tienda</span>`
              : `<span class="text-sm font-black text-[#0B1E36] block leading-none">${formatearPrecioUSD(precio)}</span>
                 ${textoBs ? `<span class="text-[9.5px] font-bold text-slate-400 block mt-0.5">${textoBs}</span>` : ''}`
            }
          </div>
          ${cantEnCarrito > 0
            ? `<div class="flex items-center gap-1 bg-[#0B1E36] text-white rounded-xl p-1 shadow-sm">
                <button type="button" onclick="cambiarCantidadCarrito('${p.id}', -1)" class="btn-tactil w-6 h-6 rounded-lg bg-white/15 flex items-center justify-center font-black text-xs">-</button>
                <span class="text-xs font-extrabold px-1.5 tabular-nums">${cantEnCarrito}</span>
                <button type="button" onclick="cambiarCantidadCarrito('${p.id}', 1)" class="btn-tactil w-6 h-6 rounded-lg bg-[#FF4B3A] flex items-center justify-center font-black text-xs">+</button>
              </div>`
            : `<button type="button" onclick="agregarAlCarrito('${p.id}')" class="btn-tactil w-8 h-8 rounded-xl bg-[#FF4B3A] hover:bg-[#E53E2F] text-white flex items-center justify-center shadow-sm">
                <span class="material-symbols-outlined text-[18px]">add</span>
              </button>`
          }
        </div>
      </div>
    </div>
  `;
}

function obtenerListaProductosPorCategoria(cat) {
  const lista = window.productos && Array.isArray(window.productos[cat]) ? window.productos[cat] : [];
  return lista.filter(p => p && p.disponible !== false);
}

function renderizarGridCategoria(cat, gridId, termino = '', subfiltro = 'todos', esConsulta = false) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  let lista = obtenerListaProductosPorCategoria(cat);

  if (subfiltro && subfiltro !== 'todos' && subfiltro !== 'todo') {
    const sf = subfiltro.toLowerCase();
    lista = lista.filter(p => {
      const sub = (p.sub || p.subcategoria || '').toLowerCase();
      const nom = (p.nombre || '').toLowerCase();
      return sub.includes(sf) || nom.includes(sf);
    });
  }

  if (termino && termino.trim() !== '') {
    const q = termino.trim().toLowerCase();
    lista = lista.filter(p => (p.nombre || '').toLowerCase().includes(q) || (p.sub || '').toLowerCase().includes(q));
  }

  if (!lista.length) {
    grid.innerHTML = `
      <div class="col-span-2 bg-white rounded-2xl p-6 text-center border border-slate-200/80 space-y-2">
        <p class="text-xs font-extrabold text-slate-700">No encontramos productos con ese filtro</p>
        <p class="text-[11px] text-slate-500">Prueba otra búsqueda o pídelo como encargo especial.</p>
        <button type="button" onclick="abrirModalPersonalizado()" class="btn-tactil mt-1 px-4 py-2 rounded-xl bg-[#FF4B3A] text-white text-xs font-extrabold">Pedir Encargo</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = lista.map(p => crearTarjetaProductoHTML(p, esConsulta)).join('');
}

function renderizarCatalogo(resetScroll = false) {
  reconstruirMapaProductos();
  renderizarGridCategoria('viveres', 'grid-viveres', '', filtroViveresActual, false);
  renderizarGridCategoria('bebidas', 'grid-bebidas', (document.getElementById('inputBusquedaBebidas') || {}).value || '', filtroBebidasActual, false);
  renderizarGridCategoria('carnes', 'grid-carnes', (document.getElementById('meat-search') || {}).value || '', filtroCarnesActual, false);
  renderizarGridCategoria('charcuteria', 'grid-charcuteria', '', 'todos', false);
  renderizarGridCategoria('panaderia', 'grid-panaderia-panamericana', (document.getElementById('inputBusquedaPanaderia') || {}).value || '', filtroPanaderiaActual, false);
  renderizarGridCategoria('verduras', 'grid-verduras', '', 'todos', false);
  renderizarGridCategoria('limpieza', 'grid-limpieza', '', 'todos', false);
  renderizarGridCategoria('farmacia', 'grid-farmacia', (document.getElementById('inputBusquedaFarmacia') || {}).value || '', filtroFarmaciaActual, true);
  renderizarGridCategoria('ferreteria', 'grid-ferreteria', (document.getElementById('inputBusquedaFerreteria') || {}).value || '', filtroFerreteriaActual, true);

  const farLista = obtenerListaProductosPorCategoria('farmacia');
  const farBadge = document.getElementById('far-count-badge');
  const farStock = document.getElementById('far-stock-count');
  if (farBadge) farBadge.textContent = farLista.length;
  if (farStock) farStock.textContent = `${farLista.length} productos en stock`;

  const ferLista = obtenerListaProductosPorCategoria('ferreteria');
  const ferLbl = document.getElementById('fer-count-lbl');
  if (ferLbl) ferLbl.textContent = `Todos (${ferLista.length})`;

  if (resetScroll) {
    const mainEl = document.getElementById('main-catalogo');
    if (mainEl) mainEl.scrollTop = 0;
  }
}
window.renderizarCatalogo = renderizarCatalogo;

// Filtros por sección
function seleccionarFiltroViveres(sub) {
  filtroViveresActual = sub;
  document.querySelectorAll('.btn-sub-viveres').forEach(b => {
    b.className = 'btn-sub-viveres flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-[#505E83] hover:text-[#0B1B3D] text-xs font-semibold border border-slate-100 shadow-subtle-card whitespace-nowrap active:scale-95 transition';
  });
  const act = document.getElementById(`sub-viveres-${sub}`);
  if (act) act.className = 'btn-sub-viveres flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B1B3D] text-white text-xs font-bold tracking-tight shadow-sm whitespace-nowrap active:scale-95 transition';
  renderizarGridCategoria('viveres', 'grid-viveres', '', sub, false);
}
window.seleccionarFiltroViveres = seleccionarFiltroViveres;

function seleccionarFiltroBebidas(sub) {
  filtroBebidasActual = sub;
  document.querySelectorAll('.pill-bebida').forEach(b => {
    b.className = 'pill-bebida shrink-0 px-3.5 py-2 rounded-2xl text-xs font-semibold bg-white text-slate-700 shadow-subtle-card hover:text-[#FF4B3A] flex items-center gap-1.5 active:scale-95 transition-transform';
  });
  const act = document.getElementById(`pill-bebida-${sub}`);
  if (act) act.className = 'pill-bebida shrink-0 px-4 py-2 rounded-2xl text-xs font-bold bg-[#0B1E36] text-white shadow-sm flex items-center gap-1.5 active:scale-95 transition-transform';
  filtrarBebidas();
}
window.seleccionarFiltroBebidas = seleccionarFiltroBebidas;

function filtrarBebidas() {
  const q = (document.getElementById('inputBusquedaBebidas') || {}).value || '';
  renderizarGridCategoria('bebidas', 'grid-bebidas', q, filtroBebidasActual, false);
}
window.filtrarBebidas = filtrarBebidas;

function seleccionarFiltroCarnes(sub) {
  filtroCarnesActual = sub;
  document.querySelectorAll('.pill-carne').forEach(b => {
    b.className = 'pill-carne shrink-0 px-4 py-2 rounded-full bg-white text-[#64748B] hover:text-[#111827] text-xs font-semibold shadow-sm flex items-center gap-1.5 active:scale-95 transition-transform';
  });
  const act = document.getElementById(`pill-carne-${sub}`);
  if (act) act.className = 'pill-carne shrink-0 px-4 py-2 rounded-full bg-[#0B1E36] text-white text-xs font-bold shadow-sm flex items-center gap-1.5 active:scale-95 transition-transform';
  filtrarCarnes();
}
window.seleccionarFiltroCarnes = seleccionarFiltroCarnes;

function filtrarCarnes() {
  const q = (document.getElementById('meat-search') || {}).value || '';
  if (filtroCarnesActual === 'charcuteria') {
    renderizarGridCategoria('charcuteria', 'grid-carnes', q, 'todos', false);
  } else {
    renderizarGridCategoria('carnes', 'grid-carnes', q, filtroCarnesActual, false);
  }
}
window.filtrarCarnes = filtrarCarnes;

function seleccionarFiltroPanaderia(sub) {
  filtroPanaderiaActual = sub;
  document.querySelectorAll('.pill-pan').forEach(b => {
    b.className = 'pill-pan shrink-0 px-3.5 py-2 rounded-full bg-white text-slate-700 font-semibold text-xs border border-slate-200/90 shadow-sm transition-all active:scale-95 hover:bg-slate-50 flex items-center gap-1.5';
  });
  const act = document.getElementById(`pill-pan-${sub}`);
  if (act) act.className = 'pill-pan shrink-0 px-4 py-2 rounded-full bg-[#0B1E36] text-white font-bold text-xs shadow-sm transition-all active:scale-95 border border-[#0B1E36] flex items-center justify-center';
  filtrarPanaderia();
}
window.seleccionarFiltroPanaderia = seleccionarFiltroPanaderia;

function filtrarPanaderia() {
  const q = (document.getElementById('inputBusquedaPanaderia') || {}).value || '';
  renderizarGridCategoria('panaderia', 'grid-panaderia-panamericana', q, filtroPanaderiaActual, false);
}
window.filtrarPanaderia = filtrarPanaderia;

function seleccionarFiltroFarmacia(sub) {
  filtroFarmaciaActual = sub;
  document.querySelectorAll('.pill-farmacia').forEach(b => {
    b.className = 'pill-farmacia shrink-0 px-3.5 py-2 bg-white border border-[#E5E9F2] text-secondary hover:text-[#0B1B3D] rounded-full text-[12px] font-medium tracking-tight flex items-center gap-1.5 active:scale-95 transition-all';
  });
  const act = document.getElementById(`pill-far-${sub}`);
  if (act) act.className = 'pill-farmacia shrink-0 px-3.5 py-2 bg-[#0B1B3D] text-white rounded-full text-[12px] font-semibold tracking-tight shadow-sm flex items-center gap-1.5 active:scale-95 transition-all';
  filtrarFarmacia();
}
window.seleccionarFiltroFarmacia = seleccionarFiltroFarmacia;

function filtrarFarmacia() {
  const q = (document.getElementById('inputBusquedaFarmacia') || {}).value || '';
  renderizarGridCategoria('farmacia', 'grid-farmacia', q, filtroFarmaciaActual, true);
}
window.filtrarFarmacia = filtrarFarmacia;

function seleccionarFiltroFerreteria(sub) {
  filtroFerreteriaActual = sub;
  document.querySelectorAll('.pill-ferreteria').forEach(b => {
    b.className = 'pill-ferreteria shrink-0 px-3.5 py-2 rounded-full bg-white border border-gray-200/80 text-secondary text-xs font-semibold shadow-sm flex items-center gap-1.5 active:scale-95 transition-all';
  });
  const act = document.getElementById(`pill-fer-${sub}`);
  if (act) act.className = 'pill-ferreteria shrink-0 px-4 py-2 rounded-full bg-[#0B1B3D] text-white text-xs font-bold shadow-sm flex items-center gap-1.5 active:scale-95 transition-all';
  filtrarFerreteria();
}
window.seleccionarFiltroFerreteria = seleccionarFiltroFerreteria;

function filtrarFerreteria() {
  const q = (document.getElementById('inputBusquedaFerreteria') || {}).value || '';
  renderizarGridCategoria('ferreteria', 'grid-ferreteria', q, filtroFerreteriaActual, true);
}
window.filtrarFerreteria = filtrarFerreteria;

// Búsqueda global desde el header principal
function filtrarProductos() {
  const input = document.getElementById('inputBusqueda');
  const q = input ? input.value.trim().toLowerCase() : '';
  if (!q) {
    if (seccionActual === 'inicio') volverAlMenuPrincipal();
    return;
  }
  const resultados = Object.values(window.mapaProductos || {}).filter(p =>
    p && p.disponible !== false &&
    ((p.nombre || '').toLowerCase().includes(q) || (p.sub || '').toLowerCase().includes(q))
  );

  const menuPrincipal = document.getElementById('menu-principal-servicios');
  const contenedorActiva = document.getElementById('contenedor-seccion-activa');
  if (menuPrincipal) menuPrincipal.classList.add('hidden');
  if (contenedorActiva) contenedorActiva.classList.remove('hidden');

  document.querySelectorAll('.seccion-target').forEach(s => s.classList.add('hidden'));
  const secViveres = document.getElementById('sec-viveres');
  if (secViveres) secViveres.classList.remove('hidden');

  const grid = document.getElementById('grid-viveres');
  if (grid) {
    if (!resultados.length) {
      grid.innerHTML = `
        <div class="col-span-2 bg-white rounded-2xl p-6 text-center border border-slate-200 space-y-2">
          <p class="text-xs font-extrabold text-slate-800">Sin resultados para "${input.value}"</p>
          <button type="button" onclick="abrirModalPersonalizado()" class="btn-tactil px-4 py-2 rounded-xl bg-[#FF4B3A] text-white text-xs font-extrabold">Pedir como Encargo</button>
        </div>
      `;
    } else {
      grid.innerHTML = resultados.slice(0, 30).map(p => crearTarjetaProductoHTML(p, p.categoria === 'farmacia' || p.categoria === 'ferreteria')).join('');
    }
  }
}
window.filtrarProductos = filtrarProductos;

// ================= COMIDA RÁPIDA & LOCALES =================
function obtenerLocalesDisponibles() {
  const locales = Object.keys(window.infoLocales || {}).length ? window.infoLocales : LOCALES_DEFAULT;
  return Object.values(locales).filter(l => l && !l.eliminado);
}

function renderizarLocalesComerciales() {
  const grid = document.getElementById('grid-locales-comerciales');
  if (!grid) return;
  const locales = obtenerLocalesDisponibles();
  if (verTodosLocalesComida) {
    grid.className = 'grid grid-cols-2 gap-3 py-1';
  } else {
    grid.className = 'w-full overflow-x-auto no-scrollbar -mx-4 px-4 flex gap-3 py-1';
  }

  grid.innerHTML = locales.map(loc => {
    const tid = loc.id || loc.firebase_id;
    const logo = loc.logo || 'img/moravos.jpg';
    const abierto = loc.activa !== false;
    return `
      <button type="button" onclick="abrirLocalComida('${tid}')" class="btn-tactil ${verTodosLocalesComida ? 'w-full' : 'w-44 shrink-0'} bg-white rounded-2xl p-3 border border-slate-200/80 shadow-subtle-card text-left flex flex-col gap-2 hover:border-[#FF4B3A]/40 transition">
        <div class="relative w-full h-24 rounded-xl overflow-hidden bg-slate-100">
          <img src="${logo}" alt="${loc.nombre}" class="w-full h-full object-cover" onerror="this.onerror=null; this.src='img/logo.jfif';">
          <span class="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full text-[9px] font-extrabold ${abierto ? 'bg-emerald-500 text-white' : 'bg-slate-800/85 text-slate-200'}">
            ${abierto ? 'Abierto' : 'Disponible'}
          </span>
        </div>
        <div>
          <h4 class="text-xs font-extrabold text-[#0B1B3D] truncate">${loc.nombre}</h4>
          <p class="text-[10px] text-[#505E83] truncate">${loc.sub || loc.direccion || 'Nirgua'}</p>
        </div>
      </button>
    `;
  }).join('');
}
window.renderizarLocalesComerciales = renderizarLocalesComerciales;

function toggleVerTodosLocales() {
  verTodosLocalesComida = !verTodosLocalesComida;
  const txt = document.getElementById('txt-ver-todos-comida');
  if (txt) txt.textContent = verTodosLocalesComida ? 'Ver carrusel' : 'Ver todos';
  renderizarLocalesComerciales();
}
window.toggleVerTodosLocales = toggleVerTodosLocales;

function seleccionarFiltroComida(sub) {
  filtroComidaActual = sub;
  document.querySelectorAll('.pill-comida').forEach(b => {
    b.className = 'pill-comida flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12px] font-semibold bg-white text-[#505E83] shadow-sm border border-slate-200/70 flex-shrink-0 hover:border-[#FF4B3A]/40 active:scale-95 transition-all';
  });
  const act = document.getElementById(`pill-comida-${sub}`);
  if (act) act.className = 'pill-comida flex items-center gap-1.5 px-4 py-2 rounded-full text-[12px] font-bold bg-[#0B1B3D] text-white shadow-sm flex-shrink-0 active:scale-95 transition-all';
  renderizarPlatosComida();
}
window.seleccionarFiltroComida = seleccionarFiltroComida;

function filtrarComidaRapida() {
  renderizarPlatosComida();
}
window.filtrarComidaRapida = filtrarComidaRapida;

function renderizarPlatosComida() {
  const grid = document.getElementById('grid-platos-comida');
  if (!grid) return;
  const q = ((document.getElementById('inputBusquedaComida') || {}).value || '').trim().toLowerCase();
  let platos = obtenerListaProductosPorCategoria('comida');

  Object.values(window.productosDinamicosTiendas || {}).forEach(mapaT => {
    Object.values(mapaT || {}).forEach(pt => {
      if (pt && !platos.some(x => x.id === pt.id)) platos.push(pt);
    });
  });

  if (filtroComidaActual && filtroComidaActual !== 'todo') {
    platos = platos.filter(p => ((p.sub || '') + ' ' + (p.nombre || '')).toLowerCase().includes(filtroComidaActual));
  }
  if (q) {
    platos = platos.filter(p => ((p.nombre || '') + ' ' + (p.sub || '')).toLowerCase().includes(q));
  }

  if (!platos.length) {
    grid.innerHTML = `<div class="bg-white rounded-2xl p-4 text-center text-xs text-slate-500 border border-slate-200">Selecciona un local arriba o solicita tu comida como encargo especial.</div>`;
    return;
  }

  grid.innerHTML = platos.map(p => {
    const cant = carrito[p.id] ? carrito[p.id].cantidad : 0;
    const precio = parseFloat(p.precioBase) || 0;
    return `
      <div class="bg-white rounded-2xl p-3 border border-slate-100 shadow-subtle-card flex items-center justify-between gap-3">
        <img src="${p.imagen || 'img/comidarap.png'}" alt="${p.nombre}" class="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0" onerror="this.onerror=null; this.src='img/logo.jfif';">
        <div class="flex-1 min-w-0">
          <h4 class="text-xs font-extrabold text-[#0B1B3D] truncate">${p.nombre}</h4>
          <p class="text-[10.5px] text-[#505E83] truncate">${p.sub || 'Preparado al momento'}</p>
          <span class="text-sm font-black text-[#FF4B3A] mt-1 block">${precio > 0 ? formatearPrecioUSD(precio) : 'Consultar'}</span>
        </div>
        ${cant > 0
          ? `<div class="flex items-center gap-1 bg-[#0B1B3D] text-white rounded-xl p-1 shrink-0">
              <button type="button" onclick="cambiarCantidadCarrito('${p.id}', -1)" class="w-6 h-6 rounded-lg bg-white/15 font-black text-xs">-</button>
              <span class="text-xs font-extrabold px-1.5">${cant}</span>
              <button type="button" onclick="cambiarCantidadCarrito('${p.id}', 1)" class="w-6 h-6 rounded-lg bg-[#FF4B3A] font-black text-xs">+</button>
            </div>`
          : `<button type="button" onclick="agregarAlCarrito('${p.id}')" class="btn-tactil px-3 py-2 rounded-xl bg-[#FF4B3A] text-white text-xs font-extrabold shrink-0">+ Pedir</button>`
        }
      </div>
    `;
  }).join('');
}
window.renderizarPlatosComida = renderizarPlatosComida;

function abrirLocalComida(tiendaId) {
  const locales = Object.keys(window.infoLocales || {}).length ? window.infoLocales : LOCALES_DEFAULT;
  const loc = locales[tiendaId];
  if (!loc) return;
  tiendaAbiertaActualId = tiendaId;

  ocultarTodosLosHeaders();
  const hdrLocal = document.getElementById('header-local-comida');
  if (hdrLocal) hdrLocal.classList.remove('hidden');

  document.querySelectorAll('.seccion-target').forEach(s => s.classList.add('hidden'));
  const vistaLocal = document.getElementById('vista-local-comida');
  if (vistaLocal) vistaLocal.classList.remove('hidden');

  const cover = document.getElementById('local-hero-cover');
  const logo = document.getElementById('local-hero-logo');
  const nombre = document.getElementById('local-hero-nombre');
  const dirTxt = document.getElementById('local-hero-direccion-txt');

  if (cover && loc.logo) cover.style.backgroundImage = `url('${loc.logo}')`;
  if (logo) logo.src = loc.logo || 'img/moravos.jpg';
  if (nombre) nombre.textContent = loc.nombre || 'Local Afiliado';
  if (dirTxt) dirTxt.textContent = loc.direccion || 'Nirgua Centro';

  renderizarCategoriasLocal(tiendaId);
  renderizarMenuLocalActual();
}
window.abrirLocalComida = abrirLocalComida;

function cerrarModalLocal() {
  tiendaAbiertaActualId = null;
  const modalLocal = document.getElementById('modal-productos-local');
  if (modalLocal) modalLocal.classList.add('hidden');
  cambiarSeccion('comida');
}
window.cerrarModalLocal = cerrarModalLocal;

function renderizarCategoriasLocal(tiendaId) {
  const cont = document.getElementById('local-categorias-pills');
  if (!cont) return;
  cont.innerHTML = `<button type="button" class="px-3.5 py-1.5 rounded-full bg-[#0B1B3D] text-white text-xs font-bold shrink-0">Menú Completo</button>`;
}

function renderizarMenuLocalActual() {
  const grid = document.getElementById('grid-productos-local');
  if (!grid || !tiendaAbiertaActualId) return;
  const q = ((document.getElementById('inputBusquedaLocal') || {}).value || '').trim().toLowerCase();
  const prodsTienda = Object.values((window.productosDinamicosTiendas || {})[tiendaAbiertaActualId] || {});
  let lista = prodsTienda.length ? prodsTienda : obtenerListaProductosPorCategoria('comida');

  if (q) {
    lista = lista.filter(p => (p.nombre || '').toLowerCase().includes(q));
  }

  if (!lista.length) {
    grid.innerHTML = `<div class="bg-white rounded-2xl p-4 text-center text-xs text-slate-500">Este local aún no tiene platos publicados en línea.</div>`;
    return;
  }

  grid.innerHTML = lista.map(p => {
    const precio = parseFloat(p.precioBase) || 0;
    return `
      <div class="bg-white rounded-2xl p-3 border border-slate-100 shadow-subtle-card flex items-center justify-between gap-3">
        <img src="${p.imagen || 'img/moravos.jpg'}" alt="${p.nombre}" class="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0" onerror="this.onerror=null; this.src='img/logo.jfif';">
        <div class="flex-1 min-w-0">
          <h4 class="text-xs font-extrabold text-[#0B1B3D] truncate">${p.nombre}</h4>
          <p class="text-[10.5px] text-[#505E83] truncate">${p.sub || ''}</p>
          <span class="text-sm font-black text-[#FF4B3A] mt-1 block">${precio > 0 ? formatearPrecioUSD(precio) : 'Consultar'}</span>
        </div>
        <button type="button" onclick="agregarAlCarrito('${p.id}')" class="btn-tactil px-3 py-2 rounded-xl bg-[#FF4B3A] text-white text-xs font-extrabold shrink-0">+ Añadir</button>
      </div>
    `;
  }).join('');
}

function filtrarMenuLocal() { renderizarMenuLocalActual(); }
window.filtrarMenuLocal = filtrarMenuLocal;

function limpiarBusquedaLocal() {
  const inp = document.getElementById('inputBusquedaLocal');
  if (inp) inp.value = '';
  renderizarMenuLocalActual();
}
window.limpiarBusquedaLocal = limpiarBusquedaLocal;

function toggleFavoritoLocal() {
  mostrarToast("Local guardado en tus favoritos", "Favorito", "success");
}
window.toggleFavoritoLocal = toggleFavoritoLocal;

function cerrarCustomizer() {
  const sheet = document.getElementById('customizer-sheet');
  if (sheet) sheet.classList.add('hidden');
}
window.cerrarCustomizer = cerrarCustomizer;

function agregarNotaRapidaCustomizer(txt) {
  const inp = document.getElementById('customizer-nota-input');
  if (inp) inp.value = inp.value ? `${inp.value}, ${txt}` : txt;
}
window.agregarNotaRapidaCustomizer = agregarNotaRapidaCustomizer;

function confirmCustomizedItem() {
  if (itemPersonalizandoActual) {
    agregarAlCarrito(itemPersonalizandoActual);
  }
  cerrarCustomizer();
}
window.confirmCustomizedItem = confirmCustomizedItem;

// ================= CARRITO DE COMPRAS =================
function agregarAlCarrito(idProducto, cantidadExtra = 1) {
  const prod = window.mapaProductos[idProducto];
  if (!prod) return;

  if (!carrito[idProducto]) {
    carrito[idProducto] = {
      id: prod.id,
      nombre: prod.nombre,
      precioBase: parseFloat(prod.precioBase) || 0,
      categoria: prod.categoria || 'viveres',
      imagen: prod.imagen || 'img/logo.jfif',
      tiendaId: prod.tiendaId || 'supermercado_flash',
      cantidad: 0
    };
  }
  carrito[idProducto].cantidad += cantidadExtra;
  if (carrito[idProducto].cantidad <= 0) {
    delete carrito[idProducto];
  }

  actualizarTotales();
  if (seccionActual !== 'inicio' && seccionActual !== 'comida' && seccionActual !== 'transporte') {
    renderizarCatalogo(false);
  } else if (seccionActual === 'comida') {
    renderizarPlatosComida();
  }
  mostrarToast(`${prod.nombre} agregado a tu pedido`, "Canasta Flash", "success");
}
window.agregarAlCarrito = agregarAlCarrito;

function cambiarCantidadCarrito(idProducto, delta) {
  if (!carrito[idProducto]) return;
  carrito[idProducto].cantidad += delta;
  if (carrito[idProducto].cantidad <= 0) {
    delete carrito[idProducto];
  }
  actualizarTotales();
  renderizarModalCarrito();
  renderizarResumenPaso2();
  if (seccionActual !== 'inicio' && seccionActual !== 'comida' && seccionActual !== 'transporte') {
    renderizarCatalogo(false);
  } else if (seccionActual === 'comida') {
    renderizarPlatosComida();
  }
}
window.cambiarCantidadCarrito = cambiarCantidadCarrito;

function vaciarCarrito() {
  carrito = {};
  actualizarTotales();
  renderizarModalCarrito();
  renderizarResumenPaso2();
  renderizarCatalogo(false);
  mostrarToast("Canasta vaciada", "Canasta", "info");
}
window.vaciarCarrito = vaciarCarrito;

function calcularResumenCarrito() {
  let cantTotal = 0;
  let subtotal = 0;
  Object.values(carrito).forEach(item => {
    cantTotal += item.cantidad;
    subtotal += (parseFloat(item.precioBase) || 0) * item.cantidad;
  });
  const deliveryGratis = cantTotal >= 20;
  const costoDelivery = cantTotal === 0 ? 0 : (deliveryGratis ? 0 : (tarifasTransporte.moto_corta || 0.70));
  const total = subtotal + costoDelivery;
  return { cantTotal, subtotal, deliveryGratis, costoDelivery, total };
}

function actualizarBarrasCarritoSeccion() {
  ocultarBarrasCarritoFlotantes();
  const { cantTotal, subtotal } = calcularResumenCarrito();
  if (cantTotal <= 0) return;

  const mapSeccionBarra = {
    bebidas: 'bebidas-barra-carrito',
    viveres: 'viveres-barra-carrito',
    carnes: 'carnes-barra-carrito',
    charcuteria: 'carnes-barra-carrito',
    comida: 'comida-barra-carrito',
    farmacia: 'farmacia-barra-carrito',
    ferreteria: 'ferreteria-barra-carrito',
    panaderia: 'panaderia-barra-carrito'
  };

  const barraId = mapSeccionBarra[seccionActual];
  if (barraId) {
    const barraEl = document.getElementById(barraId);
    if (barraEl) barraEl.classList.remove('hidden');
  }

  const prefijos = ['bebidas', 'viveres', 'carnes', 'comida', 'farmacia', 'ferreteria', 'panaderia'];
  prefijos.forEach(pref => {
    const badge = document.getElementById(`${pref}-cart-badge`);
    const count = document.getElementById(`${pref}-cart-count`);
    const totalEl = document.getElementById(`${pref}-cart-total`);
    const dot = document.getElementById(`${pref}-header-dot`);
    if (badge) badge.textContent = cantTotal;
    if (count) count.textContent = `${cantTotal} artículo${cantTotal === 1 ? '' : 's'}`;
    if (totalEl) totalEl.textContent = formatearPrecioUSD(subtotal);
    if (dot) dot.classList.remove('hidden');
  });
}

function actualizarTotales() {
  const { cantTotal, subtotal, deliveryGratis, costoDelivery, total } = calcularResumenCarrito();

  // Badges navegación inferior y widget flotante
  const navCant = document.getElementById('badge-nav-cant');
  const navMonto = document.getElementById('badge-nav-monto');
  const widget = document.getElementById('widget-total-flotante');
  const wCant = document.getElementById('txt-widget-cant');
  const wMonto = document.getElementById('txt-widget-monto');

  if (navCant) navCant.textContent = cantTotal;
  if (navMonto) navMonto.textContent = formatearPrecioUSD(subtotal);
  if (wCant) wCant.textContent = cantTotal;
  if (wMonto) wMonto.textContent = formatearPrecioUSD(subtotal);

  if (widget) {
    if (cantTotal > 0 && seccionActual === 'inicio') {
      widget.classList.remove('opacity-0', 'pointer-events-none');
    } else {
      widget.classList.add('opacity-0', 'pointer-events-none');
    }
  }

  // Banner Promo 20+
  const faltan = Math.max(0, 20 - cantTotal);
  const pct = Math.min(100, Math.round((cantTotal / 20) * 100));
  const bPromo = document.getElementById('badge-contador-promo-20');
  const tPromo = document.getElementById('txt-estado-promo-20');
  const barPromo = document.getElementById('barra-progreso-promo-20');
  if (bPromo) bPromo.textContent = `${cantTotal}/20`;
  if (tPromo) tPromo.textContent = deliveryGratis ? '¡Envío GRATIS desbloqueado!' : `Faltan ${faltan}`;
  if (barPromo) barPromo.style.width = `${pct}%`;

  // Checkout promo y totales
  const chkBadge = document.getElementById('checkout-promo-badge');
  const chkSub = document.getElementById('checkout-promo-sub');
  const chkCount = document.getElementById('checkout-promo-count');
  const chkBar = document.getElementById('checkout-promo-bar');
  if (chkBadge) chkBadge.textContent = deliveryGratis ? '¡GRATIS!' : `Faltan ${faltan}`;
  if (chkSub) chkSub.textContent = deliveryGratis ? '¡Felicidades! Tu delivery va por la casa' : 'Agrega productos para envío gratis';
  if (chkCount) chkCount.textContent = `${cantTotal} / 20`;
  if (chkBar) chkBar.style.width = `${pct}%`;

  const chkUnits = document.getElementById('checkout-cant-unidades');
  const chkSubLbl = document.getElementById('checkout-subtotal-label');
  const chkSubVal = document.getElementById('checkout-subtotal-val');
  const chkDelVal = document.getElementById('checkout-delivery-val');
  const chkTotal = document.getElementById('total-precio-resumen');
  const chkBtnTotal = document.getElementById('checkout-btn-total');
  const chkBcv = document.getElementById('checkout-bcv-ref');

  const totalFinal = esPagoTransporteDirecto ? (viajeActual.vehiculo === 'carro' ? 0 : (viajeActual.precio || 0.70)) : total;

  if (chkUnits) chkUnits.textContent = `${cantTotal} artículo${cantTotal === 1 ? '' : 's'}`;
  if (chkSubLbl) chkSubLbl.textContent = `Subtotal (${cantTotal} producto${cantTotal === 1 ? '' : 's'})`;
  if (chkSubVal) chkSubVal.textContent = formatearPrecioUSD(subtotal);
  if (chkDelVal) chkDelVal.textContent = deliveryGratis ? 'GRATIS ($0.00)' : formatearPrecioUSD(costoDelivery);
  if (chkTotal) chkTotal.textContent = formatearPrecioUSD(totalFinal);
  if (chkBtnTotal) chkBtnTotal.textContent = formatearPrecioUSD(totalFinal);
  if (chkBcv) {
    const bs = formatearPrecioBs(totalFinal);
    chkBcv.textContent = bs ? `Ref. BCV: ${bs}` : 'Tasa BCV referencial';
  }

  actualizarBarrasCarritoSeccion();
}
window.actualizarTotales = actualizarTotales;

// ================= MODAL CARRITO Y CHECKOUT (PASO 2) =================
function abrirModalCarrito() {
  const modal = document.getElementById('modal-carrito-detalle');
  if (!modal) return;
  renderizarModalCarrito();
  modal.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}
window.abrirModalCarrito = abrirModalCarrito;

function cerrarModalCarrito() {
  const modal = document.getElementById('modal-carrito-detalle');
  if (modal) modal.classList.add('hidden');
}
window.cerrarModalCarrito = cerrarModalCarrito;

function renderizarModalCarrito() {
  const listaEl = document.getElementById('lista-modal-carrito');
  const totalEl = document.getElementById('modal-carrito-monto-total');
  if (!listaEl) return;

  const items = Object.values(carrito);
  if (!items.length) {
    listaEl.innerHTML = `<div class="py-8 text-center text-xs text-slate-400">Tu canasta está vacía. Agrega productos del catálogo o haz un encargo especial.</div>`;
    if (totalEl) totalEl.textContent = '$0.00';
    return;
  }

  let sub = 0;
  listaEl.innerHTML = items.map(it => {
    const monto = (parseFloat(it.precioBase) || 0) * it.cantidad;
    sub += monto;
    return `
      <div class="bg-slate-950/90 border border-slate-800 rounded-2xl p-2.5 flex items-center justify-between gap-2.5">
        <img src="${it.imagen || 'img/logo.jfif'}" alt="${it.nombre}" class="w-11 h-11 rounded-xl object-cover bg-slate-900 shrink-0" onerror="this.onerror=null; this.src='img/logo.jfif';">
        <div class="flex-1 min-w-0">
          <p class="text-xs font-bold text-white truncate">${it.nombre}</p>
          <span class="text-[11px] font-extrabold text-accent-yellow">${monto > 0 ? formatearPrecioUSD(monto) : 'Precio factura'}</span>
        </div>
        <div class="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-xl p-1">
          <button type="button" onclick="cambiarCantidadCarrito('${it.id}', -1)" class="w-6 h-6 rounded-lg bg-slate-800 text-white font-black text-xs">-</button>
          <span class="text-xs font-extrabold text-white px-1">${it.cantidad}</span>
          <button type="button" onclick="cambiarCantidadCarrito('${it.id}', 1)" class="w-6 h-6 rounded-lg bg-[#FF4B3A] text-white font-black text-xs">+</button>
        </div>
      </div>
    `;
  }).join('');

  if (totalEl) totalEl.textContent = formatearPrecioUSD(sub);
}

function irAPaso2(modoTransporte = false) {
  esPagoTransporteDirecto = !!modoTransporte;
  if (!esPagoTransporteDirecto && Object.keys(carrito).length === 0) {
    mostrarToast("Agrega al menos un producto o solicita un encargo", "Canasta vacía", "error");
    return;
  }

  const paso1 = document.getElementById('paso-catalogo');
  const paso2 = document.getElementById('paso-datos');
  if (paso1) paso1.classList.add('hidden');
  if (paso2) paso2.classList.remove('hidden');

  const tituloP2 = document.getElementById('titulo-paso-2');
  const promoBox = document.getElementById('checkout-promo-envio');
  const delRow = document.getElementById('checkout-delivery-row');
  if (tituloP2) tituloP2.textContent = esPagoTransporteDirecto ? 'Confirmar Traslado Flash' : 'Mi Carrito';
  if (promoBox) promoBox.classList.toggle('hidden', esPagoTransporteDirecto);
  if (delRow) delRow.classList.toggle('hidden', esPagoTransporteDirecto);

  renderizarResumenPaso2();
  sincronizarResumenEntrega();
  actualizarTotales();
}
window.irAPaso2 = irAPaso2;

function volverAPaso1() {
  esPagoTransporteDirecto = false;
  const paso1 = document.getElementById('paso-catalogo');
  const paso2 = document.getElementById('paso-datos');
  if (paso2) paso2.classList.add('hidden');
  if (paso1) paso1.classList.remove('hidden');
  actualizarTotales();
}
window.volverAPaso1 = volverAPaso1;

function renderizarResumenPaso2() {
  const cont = document.getElementById('resumen-lista-paso2');
  const subTitulo = document.getElementById('subtitulo-paso-2');
  if (!cont) return;

  if (esPagoTransporteDirecto) {
    if (subTitulo) subTitulo.textContent = 'Transporte • Nirgua';
    cont.innerHTML = `
      <div class="flex items-center gap-3 py-2">
        <div class="w-14 h-14 rounded-xl bg-[#F8F9FD] border border-[#EAEFF7] flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-2xl text-[#FF4B3A]">${viajeActual.vehiculo === 'carro' ? 'directions_car' : 'two_wheeler'}</span>
        </div>
        <div class="flex-1 min-w-0">
          <h3 class="text-sm font-bold text-[#111827] truncate">${viajeActual.vehiculo === 'carro' ? 'Carro Flash' : 'Moto Flash'} • ${viajeActual.clase}</h3>
          <p class="text-[11px] font-medium text-[#64748B] truncate">Destino: ${viajeActual.destinoTexto || 'Nirgua'}</p>
          <span class="text-sm font-extrabold text-[#0B1B3D] mt-1 inline-block">${viajeActual.precio > 0 ? formatearPrecioUSD(viajeActual.precio) : 'Por chofer'}</span>
        </div>
      </div>
      ${viajeActual.vehiculo === 'carro' && tarifasTransporte.carro_mensaje ? `<p class="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-2.5 mt-2 font-medium">${tarifasTransporte.carro_mensaje}</p>` : ''}
    `;
    return;
  }

  const items = Object.values(carrito);
  if (subTitulo) {
    const catMap = { viveres: 'Víveres', bebidas: 'Bebidas', comida: 'Comida Rápida', farmacia: 'Farmacia', carnes: 'Carnicería', charcuteria: 'Charcutería', panaderia: 'Panadería', verduras: 'Verduras', limpieza: 'Limpieza', ferreteria: 'Ferretería' };
    const catNombre = items.length ? (catMap[items[0].categoria] || 'Pedidos Flash') : 'Pedidos Flash';
    subTitulo.textContent = `${catNombre} • Nirgua`;
  }

  if (!items.length) {
    cont.innerHTML = `<div class="py-6 text-center text-xs font-medium text-[#64748B]">No hay productos en tu carrito todavía.</div>`;
    return;
  }

  cont.innerHTML = items.map(it => {
    const unit = parseFloat(it.precioBase) || 0;
    const monto = unit * it.cantidad;
    const catEtiqueta = (it.categoria || 'Producto').toUpperCase();
    return `
      <div class="flex items-center gap-3 py-3 first:pt-1 last:pb-1">
        <img alt="${it.nombre}" class="w-16 h-16 rounded-xl object-cover bg-[#F8F9FD] border border-[#EAEFF7] shrink-0" src="${it.imagen || 'img/logo.jfif'}" onerror="this.onerror=null; this.src='img/logo.jfif';">
        <div class="flex-1 min-w-0">
          <h3 class="text-sm font-bold text-[#111827] truncate">${it.nombre}</h3>
          <p class="text-[11px] font-medium text-[#64748B] truncate">${catEtiqueta} • ${unit > 0 ? formatearPrecioUSD(unit) + ' c/u' : 'Precio factura'}</p>
          <div class="flex items-baseline gap-1.5 mt-1">
            <span class="text-sm font-extrabold text-[#0B1B3D]">${monto > 0 ? formatearPrecioUSD(monto) : 'Factura'}</span>
          </div>
        </div>
        <div class="flex items-center bg-[#F8F9FD] border border-[#EAEFF7] rounded-xl p-0.5 shrink-0">
          <button onclick="cambiarCantidadCarrito('${it.id}', -1)" aria-label="Disminuir" class="btn-tactil w-8 h-8 flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#FF4B3A] hover:bg-white active:scale-90 transition-all" type="button">
            <span class="material-symbols-outlined text-[18px]">remove</span>
          </button>
          <span class="w-6 text-center text-xs font-extrabold text-[#111827]">${it.cantidad}</span>
          <button onclick="cambiarCantidadCarrito('${it.id}', 1)" aria-label="Aumentar" class="btn-tactil w-8 h-8 flex items-center justify-center rounded-lg text-[#FF4B3A] hover:bg-white active:scale-90 transition-all" type="button">
            <span class="material-symbols-outlined text-[18px]">add</span>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function toggleEditorEntrega() {
  const ed = document.getElementById('editor-entrega-checkout');
  if (ed) ed.classList.toggle('hidden');
}
window.toggleEditorEntrega = toggleEditorEntrega;

function sincronizarResumenEntrega() {
  const nom = (document.getElementById('nombreCliente') || {}).value?.trim() || '';
  const tel = (document.getElementById('telefonoCliente') || {}).value?.trim() || '';
  const dir = (document.getElementById('direccion') || {}).value?.trim() || '';

  const resDir = document.getElementById('checkout-resumen-direccion');
  const resCli = document.getElementById('checkout-resumen-cliente');
  if (resDir) resDir.textContent = dir || 'Ingresa tu dirección de entrega';
  if (resCli) resCli.textContent = (nom || tel) ? `${nom || 'Cliente'} • ${tel || 'Sin teléfono'}` : 'Completa tu nombre y teléfono';
}
window.sincronizarResumenEntrega = sincronizarResumenEntrega;

function seleccionarBeneficiario(tipo) {
  const btnMio = document.getElementById('btn-beneficiario-mio');
  const btnTer = document.getElementById('btn-beneficiario-tercero');
  const contTer = document.getElementById('contenedor-tercero');
  const hidden = document.getElementById('tipoBeneficiario');

  if (tipo === 'tercero') {
    if (btnTer) btnTer.className = 'btn-tactil p-2 rounded-xl border-2 border-[#0B1E36] bg-[#0B1E36] text-white text-xs font-bold';
    if (btnMio) btnMio.className = 'btn-tactil p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 text-xs font-bold';
    if (contTer) contTer.classList.remove('hidden');
    if (hidden) hidden.value = 'Otra persona';
  } else {
    if (btnMio) btnMio.className = 'btn-tactil p-2 rounded-xl border-2 border-[#0B1E36] bg-[#0B1E36] text-white text-xs font-bold';
    if (btnTer) btnTer.className = 'btn-tactil p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 text-xs font-bold';
    if (contTer) contTer.classList.add('hidden');
    if (hidden) hidden.value = 'Es para mí';
  }
}
window.seleccionarBeneficiario = seleccionarBeneficiario;

function seleccionarMetodoPago(metodo) {
  const btns = {
    pago_movil: document.getElementById('btn-pago-movil'),
    efectivo: document.getElementById('btn-pago-efectivo'),
    divisas: document.getElementById('btn-pago-divisas')
  };
  const cajas = {
    pago_movil: document.getElementById('caja-pago-movil'),
    efectivo: document.getElementById('caja-pago-efectivo'),
    divisas: document.getElementById('caja-pago-divisas')
  };

  Object.keys(btns).forEach(k => {
    if (btns[k]) {
      btns[k].className = 'payment-option btn-tactil flex items-center gap-2.5 p-3 rounded-xl border border-[#EAEFF7] bg-[#F8F9FD] text-left transition-all active:scale-[0.98]';
    }
    if (cajas[k]) cajas[k].classList.add('hidden');
  });

  if (btns[metodo]) {
    btns[metodo].className = 'payment-option btn-tactil flex items-center gap-2.5 p-3 rounded-xl border-2 border-[#0B1B3D] bg-[#0B1B3D]/[0.03] text-left transition-all active:scale-[0.98]';
  }
  if (cajas[metodo]) cajas[metodo].classList.remove('hidden');

  const nombres = {
    pago_movil: 'Pago Móvil (Al Recibir)',
    efectivo: 'Efectivo (Al Recibir)',
    divisas: 'Divisas / Zelle'
  };
  const hidden = document.getElementById('metodoPagoElegido');
  if (hidden) hidden.value = nombres[metodo] || 'Pago Móvil (Al Recibir)';
}
window.seleccionarMetodoPago = seleccionarMetodoPago;

function fijarMontoPaga(monto) {
  const inp = document.getElementById('montoPagaCliente');
  if (inp) inp.value = monto;
}
window.fijarMontoPaga = fijarMontoPaga;

function copiarDatosPagoMovil(banco) {
  const texto = banco === 'provincial'
    ? '0108 04144205169 31060250'
    : '0102 04262566854 12286636';
  if (navigator.clipboard) {
    navigator.clipboard.writeText(texto).catch(() => {});
  }
  const btn = document.getElementById(banco === 'provincial' ? 'btn-copy-provincial' : 'btn-copy-venezuela');
  if (btn) {
    const label = btn.querySelector('span:last-child');
    if (label && label.textContent !== 'Copiado') {
      const orig = label.textContent;
      label.textContent = 'Copiado';
      btn.classList.add('text-emerald-700', 'border-emerald-200', 'bg-emerald-50');
      setTimeout(() => {
        label.textContent = orig;
        btn.classList.remove('text-emerald-700', 'border-emerald-200', 'bg-emerald-50');
      }, 1500);
    }
  }
  mostrarToast(`Datos de ${banco === 'provincial' ? 'Provincial' : 'Venezuela'} copiados`, "Copiado", "success");
}
window.copiarDatosPagoMovil = copiarDatosPagoMovil;

function obtenerUbicacionGPS() {
  const lbl = document.getElementById('lbl-gps');
  const pill = document.getElementById('checkout-gps-estado-pill');
  if (!navigator.geolocation) {
    mostrarToast("Tu navegador no soporta GPS", "GPS", "error");
    return;
  }
  if (lbl) lbl.textContent = 'Obteniendo coordenadas...';
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude.toFixed(6);
      const lng = pos.coords.longitude.toFixed(6);
      const link = `https://maps.google.com/?q=${lat},${lng}`;
      const uInp = document.getElementById('ubicacionGPS');
      const latInp = document.getElementById('latGPS');
      const lngInp = document.getElementById('lngGPS');
      if (uInp) uInp.value = link;
      if (latInp) latInp.value = lat;
      if (lngInp) lngInp.value = lng;
      if (lbl) lbl.textContent = 'Ubicación GPS Adjuntada ✅';
      if (pill) {
        pill.textContent = 'GPS Activo ✅';
        pill.className = 'text-[10px] font-bold text-emerald-600';
      }
      mostrarToast("Ubicación GPS adjuntada al pedido", "GPS Listo", "success");
    },
    () => {
      if (lbl) lbl.textContent = 'Adjuntar Ubicación GPS en Vivo';
      mostrarToast("No se pudo obtener tu GPS. Escribe tu dirección.", "GPS", "error");
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}
window.obtenerUbicacionGPS = obtenerUbicacionGPS;

// ================= ENVÍO DE PEDIDO A POCKETBASE Y WHATSAPP =================
let ultimoPedidoEnviado = null;

async function enviarPedidoAConductor() {
  const nom = (document.getElementById('nombreCliente') || {}).value?.trim() || (usuarioActivo && usuarioActivo.nombre) || '';
  const tel = (document.getElementById('telefonoCliente') || {}).value?.trim() || (usuarioActivo && usuarioActivo.telefono) || '';
  let dir = (document.getElementById('direccion') || {}).value?.trim() || (usuarioActivo && usuarioActivo.direccion) || '';

  if (esPagoTransporteDirecto && !dir) {
    dir = viajeActual.destinoTexto || 'Ruta marcada en el mapa (Nirgua)';
  }

  if (!nom || !tel || !dir) {
    const ed = document.getElementById('editor-entrega-checkout');
    if (ed) ed.classList.remove('hidden');
    mostrarToast("Completa tu nombre, teléfono y dirección de entrega", "Faltan datos", "error");
    return;
  }

  const { cantTotal, subtotal, deliveryGratis, costoDelivery, total } = calcularResumenCarrito();
  const numOrden = `FLASH-${Math.floor(1000 + Math.random() * 9000)}`;
  const metodoPago = (document.getElementById('metodoPagoElegido') || {}).value || 'Pago Móvil (Al Recibir)';
  const pagaCon = (document.getElementById('montoPagaCliente') || {}).value?.trim() || '';
  const ubicacionGPS = (document.getElementById('ubicacionGPS') || {}).value || '';
  const lat = parseFloat((document.getElementById('latGPS') || {}).value) || (esPagoTransporteDirecto ? viajeActual.destinoLat : 10.1525);
  const lng = parseFloat((document.getElementById('lngGPS') || {}).value) || (esPagoTransporteDirecto ? viajeActual.destinoLng : -68.5649);

  const itemsArray = esPagoTransporteDirecto
    ? [{ nombre: `${viajeActual.vehiculo === 'carro' ? 'Carro Flash' : 'Moto Flash'} (${viajeActual.clase})`, cantidad: 1, precio: viajeActual.precio || 0 }]
    : Object.values(carrito).map(i => ({ id: i.id, nombre: i.nombre, cantidad: i.cantidad, precio: i.precioBase }));

  const totalOrden = esPagoTransporteDirecto ? (viajeActual.vehiculo === 'carro' ? 0 : (viajeActual.precio || 0.70)) : total;

  const datosPedido = {
    orden: numOrden,
    tipoServicio: esPagoTransporteDirecto ? 'transporte' : 'delivery',
    vehiculoRequerido: esPagoTransporteDirecto ? (viajeActual.vehiculo === 'carro' ? 'Carro' : 'Moto') : 'Moto',
    claseCarrera: esPagoTransporteDirecto ? viajeActual.clase : 'Delivery Express',
    notaChofer: (document.getElementById('input-nota-transporte') || {}).value?.trim() || '',
    cupon: (document.getElementById('input-cupon-transporte') || {}).value?.trim() || '',
    cliente: nom,
    telefono: tel,
    direccion: dir,
    ubicacionGPS,
    lat,
    lng,
    destinoLat: lat,
    destinoLng: lng,
    origenLat: esPagoTransporteDirecto ? viajeActual.origenLat : 10.1525,
    origenLng: esPagoTransporteDirecto ? viajeActual.origenLng : -68.5649,
    metodoPago,
    pagaCon,
    subtotal: esPagoTransporteDirecto ? totalOrden : subtotal,
    costoDelivery: esPagoTransporteDirecto ? 0 : costoDelivery,
    deliveryGratis: esPagoTransporteDirecto ? false : deliveryGratis,
    cantProductos: esPagoTransporteDirecto ? 1 : cantTotal,
    total: totalOrden,
    estado: 'pendiente',
    tiendaId: 'supermercado_flash',
    tiendaNombre: 'Pedidos Flash Nirgua',
    tiendaPublicaCliente: 'Pedidos Flash Nirgua',
    esSupermercadoFlash: true,
    comisionFlash: Number(tarifasTransporte.comision_carrera) || 0.05,
    items: itemsArray,
    fecha: new Date().toISOString()
  };

  const recordPB = await guardarPedidoEnPocketBase(datosPedido);
  if (recordPB && recordPB.id) {
    datosPedido.id = recordPB.id;
    datosPedido.pbId = recordPB.id;
  }

  ultimoPedidoEnviado = datosPedido;
  pedidoActivoClienteId = datosPedido.pbId || datosPedido.orden;
  localStorage.setItem('pedidosflash_pedido_activo', pedidoActivoClienteId);

  // Guardar en historial local
  try {
    const hist = JSON.parse(localStorage.getItem('pedidosflash_historial') || '[]');
    hist.unshift(datosPedido);
    localStorage.setItem('pedidosflash_historial', JSON.stringify(hist.slice(0, 30)));
  } catch (e) {}

  // Limpiar carrito y volver a pantalla base antes de mostrar modal éxito
  carrito = {};
  volverAPaso1();
  mostrarModalExito(datosPedido);
  suscribirRastreoPedidoPocketBase(pedidoActivoClienteId);
}
window.enviarPedidoAConductor = enviarPedidoAConductor;

function mostrarModalExito(pedido) {
  const modal = document.getElementById('modal-exito');
  if (!modal) return;

  const txtOrden = document.getElementById('txt-num-orden-exito');
  const txtZona = document.getElementById('txt-zona-destino-exito');
  const txtCant = document.getElementById('txt-cant-articulos-exito');
  const txtTotal = document.getElementById('txt-total-pago-exito');
  const detCont = document.getElementById('detalle-articulos-orden');
  const waLink = document.getElementById('enlace-directo-wa');

  if (txtOrden) txtOrden.textContent = `#${pedido.orden}`;
  if (txtZona) txtZona.textContent = pedido.direccion || 'Nirgua';
  if (txtCant) txtCant.textContent = `Total (${pedido.cantProductos} artículo${pedido.cantProductos === 1 ? '' : 's'})`;
  if (txtTotal) txtTotal.textContent = `${formatearPrecioUSD(pedido.total)} • Al recibir`;

  if (detCont) {
    detCont.innerHTML = (pedido.items || []).map(it => `
      <div class="flex justify-between text-xs text-slate-600">
        <span>${it.cantidad}x ${it.nombre}</span>
        <span class="font-bold text-slate-900">${it.precio > 0 ? formatearPrecioUSD(it.precio * it.cantidad) : 'Factura'}</span>
      </div>
    `).join('');
  }

  if (waLink) {
    const resumenTxt = (pedido.items || []).map(i => `• ${i.cantidad}x ${i.nombre}`).join('%0A');
    const msg = `Hola *Pedidos Flash Nirgua*! Acabo de realizar el pedido *#${pedido.orden}*:%0A*Cliente:* ${encodeURIComponent(pedido.cliente)}%0A*Dirección:* ${encodeURIComponent(pedido.direccion)}%0A*Detalle:*%0A${resumenTxt}%0A*Total:* $${Number(pedido.total).toFixed(2)} (${encodeURIComponent(pedido.metodoPago)})`;
    waLink.href = `https://wa.me/${NUMERO_WHATSAPP}?text=${msg}`;
  }

  modal.classList.remove('hidden');
}

function copiarCodigoOrdenExito() {
  const code = (document.getElementById('txt-num-orden-exito') || {}).textContent || '';
  if (navigator.clipboard && code) navigator.clipboard.writeText(code).catch(() => {});
  mostrarToast(`Código ${code} copiado`, "Copiado", "success");
}
window.copiarCodigoOrdenExito = copiarCodigoOrdenExito;

function seleccionarPasoExito(paso) {
  const labels = {
    1: 'Orden confirmada',
    2: 'Buscando repartidor cercano',
    3: 'Repartidor asignado en camino'
  };
  const lbl = document.getElementById('label-paso-actual');
  if (lbl) lbl.textContent = labels[paso] || 'Orden confirmada';
}
window.seleccionarPasoExito = seleccionarPasoExito;

function toggleDetalleOrdenExito() {
  const det = document.getElementById('detalle-articulos-orden');
  const btn = document.getElementById('btn-toggle-detalle');
  const icon = document.getElementById('icon-chevron-detalle');
  if (!det) return;
  const oculto = det.classList.toggle('hidden');
  if (btn) btn.setAttribute('aria-expanded', (!oculto).toString());
  if (icon) icon.style.transform = oculto ? 'rotate(0deg)' : 'rotate(180deg)';
}
window.toggleDetalleOrdenExito = toggleDetalleOrdenExito;

function cerrarModalExitoYAbrirRastreo() {
  const modal = document.getElementById('modal-exito');
  if (modal) modal.classList.add('hidden');
  abrirModalRastreoCliente();
}
window.cerrarModalExitoYAbrirRastreo = cerrarModalExitoYAbrirRastreo;

function cerrarModalExitoYAbrirHistorial() {
  const modal = document.getElementById('modal-exito');
  if (modal) modal.classList.add('hidden');
  abrirModalHistorialPedidos();
}
window.cerrarModalExitoYAbrirHistorial = cerrarModalExitoYAbrirHistorial;

// ================= RASTREO EN VIVO & HISTORIAL =================
function abrirModalRastreoCliente() {
  const modal = document.getElementById('modal-rastreo-cliente');
  if (!modal) return;
  modal.classList.remove('hidden');
  if (ultimoPedidoEnviado) {
    actualizarVistaRastreoCliente(ultimoPedidoEnviado);
  }
  if (pedidoActivoClienteId) {
    suscribirRastreoPedidoPocketBase(pedidoActivoClienteId);
  }
  if (window.lucide) lucide.createIcons();
}
window.abrirModalRastreoCliente = abrirModalRastreoCliente;

function cerrarModalRastreoCliente() {
  const modal = document.getElementById('modal-rastreo-cliente');
  if (modal) modal.classList.add('hidden');
}
window.cerrarModalRastreoCliente = cerrarModalRastreoCliente;

function actualizarVistaRastreoCliente(pedido) {
  if (!pedido) return;
  ultimoPedidoEnviado = pedido;
  const numEl = document.getElementById('rastreo-cliente-num-orden');
  const badgeEl = document.getElementById('rastreo-badge-estado');
  const txtEl = document.getElementById('rastreo-texto-estado');
  const resTot = document.getElementById('rastreo-resumen-total');
  const itemsList = document.getElementById('itemsList');
  const cajaChofer = document.getElementById('rastreo-caja-chofer');
  const nomChofer = document.getElementById('rastreo-nombre-chofer');
  const cajaCancel = document.getElementById('rastreo-caja-cancelar');

  if (numEl) numEl.textContent = `#${pedido.orden || 'FLASH'}`;
  if (resTot) resTot.textContent = `Total a Pagar al Recibir: ${formatearPrecioUSD(pedido.total)}`;

  const estadosMap = {
    pendiente: { badge: 'Buscando Chofer...', msg: 'Conectando tu orden con los repartidores en Nirgua...' },
    aceptado: { badge: 'Chofer Asignado', msg: 'Tu repartidor aceptó el pedido y va rumbo al comercio.' },
    en_camino: { badge: 'En Camino a tu Puerta', msg: 'El repartidor lleva tu pedido hacia tu dirección.' },
    entregado: { badge: 'Entregado ✅', msg: '¡Pedido entregado con éxito!' },
    cancelado: { badge: 'Cancelado', msg: 'Esta orden fue cancelada.' }
  };
  const infoEst = estadosMap[pedido.estado] || estadosMap.pendiente;
  if (badgeEl) badgeEl.textContent = infoEst.badge;
  if (txtEl) txtEl.textContent = infoEst.msg;

  if (cajaCancel) {
    cajaCancel.classList.toggle('hidden', pedido.estado !== 'pendiente');
  }

  if (pedido.chofer && pedido.chofer !== 'Sin Asignar' && cajaChofer) {
    cajaChofer.classList.remove('hidden');
    if (nomChofer) nomChofer.textContent = pedido.chofer;
    const telC = normalizarTelefono(pedido.choferTelefono || '');
    const btnCall = document.getElementById('rastreo-btn-llamar-chofer');
    const btnWa = document.getElementById('rastreo-btn-wa-chofer');
    if (btnCall && pedido.choferTelefono) btnCall.href = `tel:${pedido.choferTelefono}`;
    if (btnWa && telC) btnWa.href = `https://wa.me/${telC}`;
  }

  if (itemsList && Array.isArray(pedido.items)) {
    itemsList.innerHTML = pedido.items.map(it => `
      <div class="flex justify-between">
        <span>${it.cantidad}x ${it.nombre}</span>
        <span class="font-bold text-slate-900">${it.precio > 0 ? formatearPrecioUSD(it.precio * it.cantidad) : 'Factura'}</span>
      </div>
    `).join('');
  }
}
window.actualizarVistaRastreoCliente = actualizarVistaRastreoCliente;

function centrarEnChofer() {
  mostrarToast("Centrando mapa en tu zona de entrega en Nirgua", "GPS", "info");
}
window.centrarEnChofer = centrarEnChofer;

function verRutaCompleta() {
  mostrarToast("Mostrando ruta completa Comercio → Destino", "Ruta", "info");
}
window.verRutaCompleta = verRutaCompleta;

// Cancelación de pedido
function abrirModalCancelarPedido(idPedido) {
  pedidoActivoClienteId = idPedido || pedidoActivoClienteId;
  const modal = document.getElementById('modal-cancelar-pedido');
  const lbl = document.getElementById('cancelar-pedido-num-orden');
  if (lbl && ultimoPedidoEnviado) lbl.textContent = `#${ultimoPedidoEnviado.orden}`;
  if (modal) modal.classList.remove('hidden');
}
window.abrirModalCancelarPedido = abrirModalCancelarPedido;

function cerrarModalCancelarPedido() {
  const modal = document.getElementById('modal-cancelar-pedido');
  if (modal) modal.classList.add('hidden');
}
window.cerrarModalCancelarPedido = cerrarModalCancelarPedido;

function seleccionarMotivoCancelacion(motivo) {
  const inp = document.getElementById('input-motivo-cancelacion');
  if (inp) inp.value = motivo;
}
window.seleccionarMotivoCancelacion = seleccionarMotivoCancelacion;

async function confirmarCancelacionPedido() {
  const motivo = (document.getElementById('input-motivo-cancelacion') || {}).value?.trim() || 'Cancelado por el cliente';
  if (pedidoActivoClienteId) {
    await actualizarPedidoEnPocketBase(pedidoActivoClienteId, {
      estado: 'cancelado',
      notaChofer: `CANCELADO: ${motivo}`
    });
  }
  cerrarModalCancelarPedido();
  cerrarModalRastreoCliente();
  mostrarToast("Pedido cancelado correctamente", "Orden Cancelada", "info");
}
window.confirmarCancelacionPedido = confirmarCancelacionPedido;

// Alerta chofer aceptó
function verRastreoDesdeAlerta() {
  const m = document.getElementById('modal-chofer-acepto');
  if (m) m.classList.add('hidden');
  abrirModalRastreoCliente();
}
window.verRastreoDesdeAlerta = verRastreoDesdeAlerta;

function verResumenDesdeAlerta() {
  const m = document.getElementById('modal-chofer-acepto');
  if (m) m.classList.add('hidden');
  abrirModalHistorialPedidos();
}
window.verResumenDesdeAlerta = verResumenDesdeAlerta;

// Calificación
function fijarEstrellasCalificacion(n) {
  estrellasCalificacionActual = n;
  for (let i = 1; i <= 5; i++) {
    const st = document.getElementById(`estrella-${i}`);
    if (st) {
      if (i <= n) st.classList.add('fill-amber-400');
      else st.classList.remove('fill-amber-400');
    }
  }
  const lbl = document.getElementById('calificar-lbl-texto');
  if (lbl) lbl.textContent = `Calificación: ${n}/5 estrellas`;
}
window.fijarEstrellasCalificacion = fijarEstrellasCalificacion;

function cerrarModalCalificacion() {
  const m = document.getElementById('modal-calificar-servicio');
  if (m) m.classList.add('hidden');
}
window.cerrarModalCalificacion = cerrarModalCalificacion;

async function guardarCalificacionServicio() {
  const com = (document.getElementById('input-comentario-calificacion') || {}).value?.trim() || '';
  if (pedidoActivoClienteId) {
    await actualizarPedidoEnPocketBase(pedidoActivoClienteId, {
      calificacion: estrellasCalificacionActual,
      comentarioCliente: com
    });
  }
  cerrarModalCalificacion();
  mostrarToast("¡Gracias por calificar el servicio!", "Calificación Guardada", "success");
}
window.guardarCalificacionServicio = guardarCalificacionServicio;

// Historial
function abrirModalHistorialPedidos() {
  const modal = document.getElementById('modal-historial-pedidos');
  if (!modal) return;
  modal.classList.remove('hidden');
  let localHist = [];
  try {
    localHist = JSON.parse(localStorage.getItem('pedidosflash_historial') || '[]');
  } catch (e) {}
  renderizarTarjetasHistorial(localHist);
  sincronizarHistorialDesdePocketBase();
}
window.abrirModalHistorialPedidos = abrirModalHistorialPedidos;

function cerrarModalHistorialPedidos() {
  const modal = document.getElementById('modal-historial-pedidos');
  if (modal) modal.classList.add('hidden');
}
window.cerrarModalHistorialPedidos = cerrarModalHistorialPedidos;

function filtrarTabHistorial(tab) {
  tabHistorialActual = tab;
  const tTodos = document.getElementById('tab-historial-todos');
  const tAct = document.getElementById('tab-historial-activos');
  if (tab === 'todos') {
    if (tTodos) tTodos.className = 'btn-tactil py-1.5 px-2.5 rounded-lg bg-white text-[#0F172A] shadow-sm text-[11px] font-bold transition-all';
    if (tAct) tAct.className = 'btn-tactil py-1.5 px-2.5 rounded-lg text-slate-500 hover:text-[#0F172A] text-[11px] font-semibold transition-all';
  } else {
    if (tAct) tAct.className = 'btn-tactil py-1.5 px-2.5 rounded-lg bg-white text-[#0F172A] shadow-sm text-[11px] font-bold transition-all';
    if (tTodos) tTodos.className = 'btn-tactil py-1.5 px-2.5 rounded-lg text-slate-500 hover:text-[#0F172A] text-[11px] font-semibold transition-all';
  }
  let localHist = [];
  try {
    localHist = JSON.parse(localStorage.getItem('pedidosflash_historial') || '[]');
  } catch (e) {}
  renderizarTarjetasHistorial(localHist);
}
window.filtrarTabHistorial = filtrarTabHistorial;

function renderizarTarjetasHistorial(lista) {
  const cont = document.getElementById('lista-pedidos-historial-contenedor');
  const badgeTot = document.getElementById('historial-badge-total-pedidos');
  const lblAct = document.getElementById('tab-historial-activos-lbl');
  if (!cont) return;

  const activos = (lista || []).filter(p => p.estado !== 'entregado' && p.estado !== 'cancelado');
  if (badgeTot) badgeTot.textContent = `${(lista || []).length} pedido${(lista || []).length === 1 ? '' : 's'}`;
  if (lblAct) lblAct.textContent = `En Curso (${activos.length})`;

  const filtrados = tabHistorialActual === 'activos' ? activos : (lista || []);
  if (!filtrados.length) {
    cont.innerHTML = `<div class="bg-white rounded-2xl p-6 text-center border border-slate-200 text-xs text-slate-500">Aún no tienes pedidos registrados en esta vista.</div>`;
    return;
  }

  cont.innerHTML = filtrados.map(p => `
    <div class="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-sm space-y-2">
      <div class="flex items-center justify-between">
        <span class="font-mono text-xs font-extrabold text-[#0B1E36]">#${p.orden || 'FLASH'}</span>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${p.estado === 'entregado' ? 'bg-emerald-50 text-emerald-700' : (p.estado === 'cancelado' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700')}">
          ${p.estado || 'pendiente'}
        </span>
      </div>
      <p class="text-xs text-slate-600 truncate">${p.direccion || 'Nirgua'}</p>
      <div class="flex items-center justify-between pt-1 border-t border-slate-100">
        <span class="text-sm font-black text-[#FF4B3A]">${formatearPrecioUSD(p.total)}</span>
        <button type="button" onclick="pedidoActivoClienteId='${p.pbId || p.orden}'; ultimoPedidoEnviado=${JSON.stringify(p).replace(/"/g, '&quot;')}; cerrarModalHistorialPedidos(); abrirModalRastreoCliente();" class="btn-tactil px-3 py-1.5 rounded-xl bg-[#0B1E36] text-white text-[11px] font-bold">
          Ver Seguimiento
        </button>
      </div>
    </div>
  `).join('');
}
window.renderizarTarjetasHistorial = renderizarTarjetasHistorial;

// ================= ENCARGO ESPECIAL PERSONALIZADO =================
function abrirModalPersonalizado() {
  const modal = document.getElementById('modal-personalizado');
  if (modal) modal.classList.remove('hidden');
}
window.abrirModalPersonalizado = abrirModalPersonalizado;

function cerrarModalPersonalizado() {
  const modal = document.getElementById('modal-personalizado');
  if (modal) modal.classList.add('hidden');
}
window.cerrarModalPersonalizado = cerrarModalPersonalizado;

function previsualizarFotoEncargoPersonalizado(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    fotoCustomBase64 = ev.target.result || '';
    const thumb = document.getElementById('custom-photo-thumb');
    const icon = document.getElementById('custom-photo-icon');
    const lbl = document.getElementById('photo-label-title');
    const btnQuitar = document.getElementById('btn-quitar-foto-custom');
    if (thumb) { thumb.src = fotoCustomBase64; thumb.classList.remove('hidden'); }
    if (icon) icon.classList.add('hidden');
    if (lbl) lbl.textContent = file.name;
    if (btnQuitar) btnQuitar.classList.remove('hidden');
  };
  reader.readAsDataURL(file);
}
window.previsualizarFotoEncargoPersonalizado = previsualizarFotoEncargoPersonalizado;

function limpiarFotoEncargoPersonalizado(e) {
  if (e) e.preventDefault();
  fotoCustomBase64 = '';
  const inp = document.getElementById('custom-photo-input');
  const thumb = document.getElementById('custom-photo-thumb');
  const icon = document.getElementById('custom-photo-icon');
  const lbl = document.getElementById('photo-label-title');
  const btnQuitar = document.getElementById('btn-quitar-foto-custom');
  if (inp) inp.value = '';
  if (thumb) { thumb.src = ''; thumb.classList.add('hidden'); }
  if (icon) icon.classList.remove('hidden');
  if (lbl) lbl.textContent = 'Adjuntar foto o récipe';
  if (btnQuitar) btnQuitar.classList.add('hidden');
}
window.limpiarFotoEncargoPersonalizado = limpiarFotoEncargoPersonalizado;

function guardarProductoPersonalizadoFlotante() {
  const inp = document.getElementById('input-nombre-personalizado');
  const desc = inp ? inp.value.trim() : '';
  if (!desc) {
    mostrarToast("Describe qué encargo necesitas", "Falta descripción", "error");
    return;
  }
  const customId = `custom_${Date.now()}`;
  const item = {
    id: customId,
    nombre: `Encargo: ${desc}`,
    precioBase: 0,
    categoria: 'encargo',
    imagen: fotoCustomBase64 || 'img/logo.jfif',
    disponible: true
  };
  window.mapaProductos[customId] = item;
  agregarAlCarrito(customId, 1);
  if (inp) inp.value = '';
  limpiarFotoEncargoPersonalizado();
  cerrarModalPersonalizado();
}
window.guardarProductoPersonalizadoFlotante = guardarProductoPersonalizadoFlotante;

// ================= ESCÁNER DE LISTA / VOZ =================
function abrirSelectorCapturaLista() {
  const modal = document.getElementById('modal-opciones-captura');
  if (modal) modal.classList.remove('hidden');
}
window.abrirSelectorCapturaLista = abrirSelectorCapturaLista;

function cerrarSelectorCapturaLista() {
  const modal = document.getElementById('modal-opciones-captura');
  if (modal) modal.classList.add('hidden');
}
window.cerrarSelectorCapturaLista = cerrarSelectorCapturaLista;

function toggleDrawerPegarLista() {
  const dr = document.getElementById('paste-list-drawer');
  if (dr) dr.classList.toggle('hidden');
}
window.toggleDrawerPegarLista = toggleDrawerPegarLista;

function dispararCamara() {
  cerrarSelectorCapturaLista();
  const inp = document.getElementById('input-camara-directa');
  if (inp) inp.click();
}
window.dispararCamara = dispararCamara;

function dispararGaleria() {
  cerrarSelectorCapturaLista();
  const inp = document.getElementById('input-galeria-foto');
  if (inp) inp.click();
}
window.dispararGaleria = dispararGaleria;

function cerrarCamaraInterna() {
  const m = document.getElementById('modal-camara-interna');
  if (m) m.classList.add('hidden');
}
window.cerrarCamaraInterna = cerrarCamaraInterna;
window.alternarCamaraInterna = () => {};
window.capturarFotoCamaraInterna = () => {};

function cerrarModalFotoResultado() {
  const m = document.getElementById('modal-foto-resultado');
  if (m) m.classList.add('hidden');
}
window.cerrarModalFotoResultado = cerrarModalFotoResultado;
window.toggleSeleccionarTodos = () => {};
window.confirmarAgregarListaCompleta = () => cerrarModalFotoResultado();

function cerrarModalPegarLista() {
  const m = document.getElementById('modal-pegar-lista');
  if (m) m.classList.add('hidden');
}
window.cerrarModalPegarLista = cerrarModalPegarLista;

function procesarLineasTextoALista(texto) {
  const lineas = (texto || '').split(/\n|,/).map(l => l.trim()).filter(Boolean);
  if (!lineas.length) {
    mostrarToast("Escribe al menos un producto", "Lista vacía", "error");
    return;
  }
  const todos = Object.values(window.mapaProductos || {});
  let agregados = 0;

  lineas.forEach(linea => {
    const matchCant = linea.match(/^(\d+)\s+(.+)$/);
    const cant = matchCant ? parseInt(matchCant[1], 10) : 1;
    const nombreBuscado = (matchCant ? matchCant[2] : linea).toLowerCase();
    const encontrado = todos.find(p => (p.nombre || '').toLowerCase().includes(nombreBuscado));
    if (encontrado) {
      agregarAlCarrito(encontrado.id, cant);
      agregados++;
    } else {
      const cid = `lista_${Date.now()}_${Math.floor(Math.random() * 999)}`;
      window.mapaProductos[cid] = {
        id: cid,
        nombre: linea,
        precioBase: 0,
        categoria: 'encargo',
        imagen: 'img/logo.jfif',
        disponible: true
      };
      agregarAlCarrito(cid, 1);
      agregados++;
    }
  });

  mostrarToast(`${agregados} artículo(s) agregados a tu pedido`, "Lista Procesada", "success");
}

function procesarTextoDrawerInline() {
  const txt = (document.getElementById('textarea-lista-inline') || {}).value || '';
  procesarLineasTextoALista(txt);
  cerrarSelectorCapturaLista();
}
window.procesarTextoDrawerInline = procesarTextoDrawerInline;

function procesarTextoPegadoManual() {
  const txt = (document.getElementById('textarea-lista-manual') || {}).value || '';
  procesarLineasTextoALista(txt);
  cerrarModalPegarLista();
}
window.procesarTextoPegadoManual = procesarTextoPegadoManual;

async function procesarFotoIA(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  const modal = document.getElementById('modal-foto-resultado');
  const imgPrev = document.getElementById('img-preview-foto');
  const loader = document.getElementById('loader-foto-ia');
  if (modal) modal.classList.remove('hidden');
  if (loader) loader.classList.remove('hidden');
  if (imgPrev) imgPrev.src = URL.createObjectURL(file);

  try {
    if (typeof Tesseract !== 'undefined') {
      const res = await Tesseract.recognize(file, 'spa');
      const texto = res && res.data ? res.data.text : '';
      if (loader) loader.classList.add('hidden');
      cerrarModalFotoResultado();
      if (texto.trim()) {
        procesarLineasTextoALista(texto);
      } else {
        mostrarToast("No se pudo leer texto claro en la imagen", "Escáner", "error");
      }
    } else {
      if (loader) loader.classList.add('hidden');
      cerrarModalFotoResultado();
      mostrarToast("Escáner OCR cargando, intenta de nuevo en unos segundos", "Escáner", "info");
    }
  } catch (err) {
    if (loader) loader.classList.add('hidden');
    cerrarModalFotoResultado();
    mostrarToast("Error procesando la foto", "Escáner", "error");
  }
}
window.procesarFotoIA = procesarFotoIA;

// Asistente de voz
let reconocimientoVoz = null;
let campoDestinoVoz = null;

function activarAsistenteVoz(targetInputId = null) {
  campoDestinoVoz = targetInputId;
  const modal = document.getElementById('modal-asistente-voz');
  if (modal) modal.classList.remove('hidden');
  iniciarReconocimientoVoz();
}
window.activarAsistenteVoz = activarAsistenteVoz;

function cerrarModalVoz() {
  const modal = document.getElementById('modal-asistente-voz');
  if (modal) modal.classList.add('hidden');
  if (reconocimientoVoz) {
    try { reconocimientoVoz.stop(); } catch (e) {}
  }
}
window.cerrarModalVoz = cerrarModalVoz;

function iniciarReconocimientoVoz() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const lbl = document.getElementById('lbl-estado-voz-modal');
  const inp = document.getElementById('input-texto-dictado');
  if (!SpeechRec) {
    if (lbl) lbl.textContent = 'Escribe o elige una sugerencia abajo';
    return;
  }
  reconocimientoVoz = new SpeechRec();
  reconocimientoVoz.lang = 'es-VE';
  reconocimientoVoz.interimResults = true;
  reconocimientoVoz.onresult = (ev) => {
    const transcript = Array.from(ev.results).map(r => r[0].transcript).join('');
    if (inp) inp.value = transcript;
  };
  reconocimientoVoz.onerror = () => {
    if (lbl) lbl.textContent = 'No se detectó audio. Puedes escribir abajo.';
  };
  try { reconocimientoVoz.start(); } catch (e) {}
}
window.iniciarReconocimientoVoz = iniciarReconocimientoVoz;

function limpiarTextoDictadoVoz() {
  const inp = document.getElementById('input-texto-dictado');
  if (inp) inp.value = '';
}
window.limpiarTextoDictadoVoz = limpiarTextoDictadoVoz;

function aplicarSugerenciaVoz(txt) {
  const inp = document.getElementById('input-texto-dictado');
  if (inp) inp.value = txt;
}
window.aplicarSugerenciaVoz = aplicarSugerenciaVoz;

function procesarTextoDesdeModalVoz() {
  const txt = (document.getElementById('input-texto-dictado') || {}).value?.trim() || '';
  cerrarModalVoz();
  if (!txt) return;
  if (campoDestinoVoz) {
    const target = document.getElementById(campoDestinoVoz);
    if (target) {
      target.value = txt;
      target.dispatchEvent(new Event('input'));
    }
  } else {
    procesarLineasTextoALista(txt);
  }
}
window.procesarTextoDesdeModalVoz = procesarTextoDesdeModalVoz;

// ================= TRANSPORTE FLASH, ESTILO GOOGLE MAPS REAL, ÍCONOS Y RUTAS REALES (OSRM) =================
const CAPAS_MAPA_FLASH = {
  googleCalles: 'https://mt1.google.com/vt/lyrs=m&hl=es&x={x}&y={y}&z={z}',
  googleHibrido: 'https://mt1.google.com/vt/lyrs=y&hl=es&x={x}&y={y}&z={z}',
  osmRespaldo: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
};

const NIRGUA_CENTRO_COORDS = [10.1525, -68.5649];

const PUNTOS_RURALES_REALES = {
  salom_centro: { nombre: 'Salom, Municipio Nirgua', lat: 10.1770, lng: -68.4865 },
  cabuy_centro: { nombre: 'Cabuy, Nirgua', lat: 10.1385, lng: -68.5890 }
};

const tarifasTransporte = {
  comision_carrera: 0.05,
  hora_nocturna_inicio: 22,
  moto_corta: 0.70,
  moto_media: 0.95,
  moto_salon_dia: 4.00,
  moto_salon_noche: 8.00,
  carro_activo: false,
  carro_mensaje: "El chofer te dirá el precio del traslado en carro (consulta al 04141596653).",
  carro_corto: 0,
  carro_salon: 0,
  tarifa_nirgua_metros: {
    baseMetros: 500,
    pasoMetros: 500,
    precioBase: 0.70,
    incrementoPorPaso: 0.15,
    topeMaximo: 0.95
  }
};

function esHorarioNocturnoFlash() {
  const horaActual = new Date().getHours();
  const inicioNoche = Number(tarifasTransporte.hora_nocturna_inicio) || 22;
  return horaActual >= inicioNoche || horaActual < 5;
}

function obtenerTarifaSalomActual() {
  return esHorarioNocturnoFlash()
    ? (Number(tarifasTransporte.moto_salon_noche) || 8.00)
    : (Number(tarifasTransporte.moto_salon_dia) || 4.00);
}

function calcularTarifaNirguaPorMetros(distMetros) {
  const cfg = tarifasTransporte.tarifa_nirgua_metros || {
    baseMetros: 500,
    pasoMetros: 500,
    precioBase: 0.70,
    incrementoPorPaso: 0.15,
    topeMaximo: 0.95
  };
  const d = Math.max(0, Number(distMetros) || 0);
  if (d <= cfg.baseMetros) {
    return Number(cfg.precioBase.toFixed(2));
  }
  const pasosExtra = Math.ceil((d - cfg.baseMetros) / cfg.pasoMetros);
  const calculado = cfg.precioBase + (pasosExtra * cfg.incrementoPorPaso);
  return Number(Math.min(cfg.topeMaximo, calculado).toFixed(2));
}

const viajeActual = {
  categoria: 'urbano',
  vehiculo: 'moto',
  tarifaKey: 'moto_corta',
  clase: 'Moto Corta / Urbana',
  precio: 0.70,
  origenLat: NIRGUA_CENTRO_COORDS[0],
  origenLng: NIRGUA_CENTRO_COORDS[1],
  destinoLat: NIRGUA_CENTRO_COORDS[0],
  destinoLng: NIRGUA_CENTRO_COORDS[1],
  destinoTexto: ''
};

let mapaTransporte = null;
let marcadorOrigen = null;
let marcadorDestino = null;
let lineaRuta = null;
let sombraRuta = null;
let modoVistaMapaActual = 'calles'; // 'calles' | 'satelite'
let modoSeleccionOrigen = false;

// Inyectar estilos CSS tipo Google Maps y marcadores personalizados con íconos
(function inyectarEstilosMapaFlash() {
  if (document.getElementById('estilos-mapa-pedidos-flash')) return;
  const style = document.createElement('style');
  style.id = 'estilos-mapa-pedidos-flash';
  style.textContent = `
    .pf-pin-wrapper {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      transform: translate(-50%, -100%);
    }
    .pf-pin-badge {
      background: #0B1E36;
      color: #FFFFFF;
      font-size: 10px;
      font-weight: 800;
      padding: 2px 7px;
      border-radius: 999px;
      white-space: nowrap;
      box-shadow: 0 3px 10px rgba(11, 30, 54, 0.35);
      border: 1.5px solid #FFFFFF;
      margin-bottom: 3px;
      letter-spacing: 0.2px;
    }
    .pf-pin-badge.destino {
      background: #FF4B3A;
    }
    .pf-pin-bubble {
      width: 38px;
      height: 38px;
      border-radius: 999px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #FFFFFF;
      border: 3px solid #FFFFFF;
      box-shadow: 0 6px 16px rgba(15, 23, 42, 0.35);
      transition: transform 0.18s ease;
    }
    .pf-pin-bubble.origen {
      background: linear-gradient(135deg, #0B1E36 0%, #1D4ED8 100%);
    }
    .pf-pin-bubble.destino {
      background: linear-gradient(135deg, #FF4B3A 0%, #E11D48 100%);
    }
    .pf-pin-tail {
      width: 0;
      height: 0;
      border-left: 7px solid transparent;
      border-right: 7px solid transparent;
      border-top: 9px solid #FFFFFF;
      margin-top: -1px;
      filter: drop-shadow(0 2px 3px rgba(0,0,0,0.2));
    }
    .pf-pulse-ring {
      position: absolute;
      bottom: 4px;
      width: 26px;
      height: 12px;
      border-radius: 999px;
      background: rgba(29, 78, 216, 0.28);
      animation: pfPulseMap 1.8s infinite;
      pointer-events: none;
    }
    @keyframes pfPulseMap {
      0% { transform: scale(0.85); opacity: 0.85; }
      70% { transform: scale(1.75); opacity: 0; }
      100% { transform: scale(1.75); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
})();

function crearIconoMarcadorBonito(tipo) {
  const esOrigen = tipo === 'origen';
  const etiqueta = esOrigen ? 'Salida' : 'Destino';
  const iconoSvg = esOrigen
    ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/></svg>`
    : `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>`;

  return L.divIcon({
    className: 'pf-custom-div-icon',
    html: `
      <div class="pf-pin-wrapper">
        <span class="pf-pin-badge ${esOrigen ? '' : 'destino'}">${etiqueta}</span>
        ${esOrigen ? '<span class="pf-pulse-ring"></span>' : ''}
        <div class="pf-pin-bubble ${esOrigen ? 'origen' : 'destino'}">${iconoSvg}</div>
        <div class="pf-pin-tail"></div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    popupAnchor: [0, -48]
  });
}

function aplicarCapaConRespaldoEsri(mapInstance, usarSateliteInicial = false) {
  if (!mapInstance || typeof L === 'undefined') return null;

  let fallosTiles = 0;

  const limpiarCapasBase = () => {
    ['_capaPrincipalFlash', '_capaOsmRespaldo', '_capaSateliteFlash'].forEach(prop => {
      if (mapInstance[prop] && mapInstance.hasLayer(mapInstance[prop])) {
        mapInstance.removeLayer(mapInstance[prop]);
      }
      mapInstance[prop] = null;
    });
  };

  const activarGoogleSatelite = (notificar = true) => {
    modoVistaMapaActual = 'satelite';
    limpiarCapasBase();

    const gSat = L.tileLayer(CAPAS_MAPA_FLASH.googleHibrido, {
      maxZoom: 20
    }).addTo(mapInstance);

    mapInstance._capaSateliteFlash = gSat;

    const btnVista = document.getElementById('btn-alternar-vista-mapa');
    if (btnVista) btnVista.innerHTML = '<span class="material-symbols-outlined text-[18px]">map</span>';

    if (notificar && typeof mostrarToast === 'function') {
      mostrarToast("Vista Satélite Google Maps activa", "Mapa Satelital", "info");
    }
  };

  const activarGoogleCalles = () => {
    modoVistaMapaActual = 'calles';
    limpiarCapasBase();

    const gCalles = L.tileLayer(CAPAS_MAPA_FLASH.googleCalles, {
      maxZoom: 20
    });

    gCalles.on('tileerror', () => {
      fallosTiles++;
      if (fallosTiles >= 4 && !mapInstance._capaOsmRespaldo) {
        const capaOsm = L.tileLayer(CAPAS_MAPA_FLASH.osmRespaldo, {
          maxZoom: 19
        }).addTo(mapInstance);
        mapInstance._capaOsmRespaldo = capaOsm;
      }
    });

    gCalles.addTo(mapInstance);
    mapInstance._capaPrincipalFlash = gCalles;

    const btnVista = document.getElementById('btn-alternar-vista-mapa');
    if (btnVista) btnVista.innerHTML = '<span class="material-symbols-outlined text-[18px]">satellite_alt</span>';
    return gCalles;
  };

  mapInstance._activarCallesFlash = activarGoogleCalles;
  mapInstance._activarSateliteFlash = activarGoogleSatelite;

  if (usarSateliteInicial) {
    activarGoogleSatelite(false);
    return mapInstance._capaSateliteFlash;
  }

  return activarGoogleCalles();
}

function alternarVistaMapaFlash() {
  if (!mapaTransporte || typeof L === 'undefined') return;
  if (modoVistaMapaActual === 'calles') {
    if (mapaTransporte._activarSateliteFlash) mapaTransporte._activarSateliteFlash(true);
  } else {
    if (mapaTransporte._activarCallesFlash) mapaTransporte._activarCallesFlash();
    mostrarToast("Vista de calles Google Maps activa", "Mapa Urbano", "info");
  }
}
window.alternarVistaMapaFlash = alternarVistaMapaFlash;

function inicializarMapaTransporte() {
  const box = document.getElementById('mapa-interactivo-ruta');
  if (!box || typeof L === 'undefined') return;
  if (mapaTransporte) {
    setTimeout(() => mapaTransporte.invalidateSize(), 60);
    return;
  }

  mapaTransporte = L.map('mapa-interactivo-ruta', {
    zoomControl: true,
    attributionControl: true
  }).setView([viajeActual.origenLat, viajeActual.origenLng], 15);

  aplicarCapaConRespaldoEsri(mapaTransporte, modoVistaMapaActual === 'satelite');

  marcadorOrigen = L.marker([viajeActual.origenLat, viajeActual.origenLng], {
    icon: crearIconoMarcadorBonito('origen'),
    draggable: true
  }).addTo(mapaTransporte).bindPopup('<b>Punto de Salida</b><br>Arrastra o toca el mapa');

  marcadorDestino = L.marker([viajeActual.destinoLat, viajeActual.destinoLng], {
    icon: crearIconoMarcadorBonito('destino'),
    draggable: true
  }).addTo(mapaTransporte).bindPopup('<b>Destino</b><br>Arrastra o toca el mapa');

  marcadorOrigen.on('dragend', (ev) => {
    const p = ev.target.getLatLng();
    viajeActual.origenLat = p.lat;
    viajeActual.origenLng = p.lng;
    calcularCotizacionDesdeMapa();
  });

  marcadorDestino.on('dragend', (ev) => {
    const p = ev.target.getLatLng();
    viajeActual.destinoLat = p.lat;
    viajeActual.destinoLng = p.lng;
    viajeActual.destinoTexto = `Punto mapa (${p.lat.toFixed(4)}, ${p.lng.toFixed(4)})`;
    calcularCotizacionDesdeMapa();
  });

  mapaTransporte.on('click', (e) => {
    const { lat, lng } = e.latlng;
    if (modoSeleccionOrigen) {
      viajeActual.origenLat = lat;
      viajeActual.origenLng = lng;
      marcadorOrigen.setLatLng([lat, lng]);
      modoSeleccionOrigen = false;
      mostrarToast("Punto de salida fijado en el mapa", "Salida GPS", "success");
      if (viajeActual.destinoTexto) {
        calcularCotizacionDesdeMapa();
      }
    } else {
      viajeActual.destinoLat = lat;
      viajeActual.destinoLng = lng;
      viajeActual.destinoTexto = `Punto mapa (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
      marcadorDestino.setLatLng([lat, lng]);
      calcularCotizacionDesdeMapa();
    }
  });
}
window.inicializarMapaTransporte = inicializarMapaTransporte;

function dibujarPolilineaRuta(coordsLatLng, esRealCalle = false) {
  if (!mapaTransporte || typeof L === 'undefined') return;
  if (sombraRuta) mapaTransporte.removeLayer(sombraRuta);
  if (lineaRuta) mapaTransporte.removeLayer(lineaRuta);

  sombraRuta = L.polyline(coordsLatLng, {
    color: '#0B1E36',
    weight: 8,
    opacity: 0.22,
    lineCap: 'round',
    lineJoin: 'round'
  }).addTo(mapaTransporte);

  lineaRuta = L.polyline(coordsLatLng, {
    color: '#FF4B3A',
    weight: 5,
    opacity: 0.96,
    dashArray: esRealCalle ? null : '8, 8',
    lineCap: 'round',
    lineJoin: 'round'
  }).addTo(mapaTransporte);

  try {
    mapaTransporte.fitBounds(lineaRuta.getBounds(), { padding: [45, 45], maxZoom: 17 });
  } catch (e) {}
}

async function obtenerRutaRealOSRM(oLat, oLng, dLat, dLng) {
  const perfil = viajeActual.vehiculo === 'carro' ? 'driving' : 'driving';
  const url = `https://router.project-osrm.org/route/v1/${perfil}/${oLng},${oLat};${dLng},${dLat}?overview=full&geometries=geojson`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error('OSRM HTTP ' + resp.status);
  const data = await resp.json();
  if (!data.routes || !data.routes[0] || !data.routes[0].geometry) {
    throw new Error('Sin ruta OSRM');
  }
  const route = data.routes[0];
  const coords = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
  return {
    coords,
    distanciaMetros: Number(route.distance) || 0,
    duracionSegundos: Number(route.duration) || 0
  };
}

function aplicarTarifaYBarraRuta(distMetros, duracionSegundos = 0) {
  const km = distMetros / 1000;
  const esDestinoSalom = (viajeActual.destinoTexto || '').toLowerCase().includes('salom') ||
    (Math.abs(viajeActual.destinoLat - PUNTOS_RURALES_REALES.salom_centro.lat) < 0.025 &&
     Math.abs(viajeActual.destinoLng - PUNTOS_RURALES_REALES.salom_centro.lng) < 0.025);

  let precioCalc = 0;
  if (esDestinoSalom || distMetros >= 4500) {
    precioCalc = obtenerTarifaSalomActual();
  } else {
    precioCalc = calcularTarifaNirguaPorMetros(distMetros);
  }

  viajeActual.precio = viajeActual.vehiculo === 'moto' ? precioCalc : 0;

  const barra = document.getElementById('barra-cotizacion-mapa');
  const lblDist = document.getElementById('barra-mapa-distancia');
  const lblMonto = document.getElementById('barra-mapa-monto');
  const lblBs = document.getElementById('barra-mapa-bs');
  if (barra) barra.classList.remove('hidden');

  const mins = duracionSegundos > 0 ? ` • ~${Math.max(1, Math.round(duracionSegundos / 60))} min` : '';
  const distTxt = distMetros >= 1000 ? `${km.toFixed(2)} km` : `${Math.round(distMetros)} m`;
  if (lblDist) lblDist.textContent = `${distTxt}${mins}`;
  if (lblMonto) lblMonto.textContent = viajeActual.precio > 0 ? formatearPrecioUSD(viajeActual.precio) : 'Por chofer';
  if (lblBs) lblBs.textContent = viajeActual.precio > 0 ? formatearPrecioBs(viajeActual.precio) : (tarifasTransporte.carro_mensaje || '');
  actualizarUIPreciosTransporte();
}

async function calcularCotizacionDesdeMapa() {
  if (!mapaTransporte || typeof L === 'undefined') return;
  const oLat = viajeActual.origenLat;
  const oLng = viajeActual.origenLng;
  const dLat = viajeActual.destinoLat;
  const dLng = viajeActual.destinoLng;

  const distLineaRecta = mapaTransporte.distance([oLat, oLng], [dLat, dLng]);
  dibujarPolilineaRuta([[oLat, oLng], [dLat, dLng]], false);
  aplicarTarifaYBarraRuta(distLineaRecta, 0);

  try {
    const rutaReal = await obtenerRutaRealOSRM(oLat, oLng, dLat, dLng);
    if (rutaReal.coords && rutaReal.coords.length >= 2) {
      dibujarPolilineaRuta(rutaReal.coords, true);
      aplicarTarifaYBarraRuta(rutaReal.distanciaMetros || distLineaRecta, rutaReal.duracionSegundos || 0);
    }
  } catch (err) {
    // Si no hay red hacia OSRM, se mantiene la traza limpia y el cálculo por distancia
  }
}
window.calcularCotizacionDesdeMapa = calcularCotizacionDesdeMapa;

function usarGpsActualComoOrigen() {
  if (!navigator.geolocation) {
    mostrarToast("Tu dispositivo no soporta GPS", "GPS", "error");
    return;
  }
  navigator.geolocation.getCurrentPosition((pos) => {
    viajeActual.origenLat = pos.coords.latitude;
    viajeActual.origenLng = pos.coords.longitude;
    if (mapaTransporte && marcadorOrigen) {
      marcadorOrigen.setLatLng([viajeActual.origenLat, viajeActual.origenLng]);
      mapaTransporte.setView([viajeActual.origenLat, viajeActual.origenLng], 16);
    }
    mostrarToast("Tu ubicación GPS actual es el punto de salida", "GPS Activo", "success");
    if (viajeActual.destinoTexto) {
      calcularCotizacionDesdeMapa();
    }
  }, () => {
    mostrarToast("Activa la ubicación de tu teléfono para usar GPS", "GPS", "error");
  });
}
window.usarGpsActualComoOrigen = usarGpsActualComoOrigen;

function activarSeleccionOrigenEnMapa() {
  modoSeleccionOrigen = true;
  mostrarToast("Toca en el mapa dónde quieres que te recojan", "Punto de Salida", "info");
}
window.activarSeleccionOrigenEnMapa = activarSeleccionOrigenEnMapa;

function reiniciarPuntosRuta() {
  viajeActual.destinoTexto = '';
  if (lineaRuta && mapaTransporte) {
    mapaTransporte.removeLayer(lineaRuta);
    lineaRuta = null;
  }
  if (sombraRuta && mapaTransporte) {
    mapaTransporte.removeLayer(sombraRuta);
    sombraRuta = null;
  }
  const barra = document.getElementById('barra-cotizacion-mapa');
  if (barra) barra.classList.add('hidden');
}
window.reiniciarPuntosRuta = reiniciarPuntosRuta;

function toggleEditorRutaTransporte() {
  activarSeleccionOrigenEnMapa();
}
window.toggleEditorRutaTransporte = toggleEditorRutaTransporte;

function confirmarCotizacionMapa() {
  irAPagarTransporteDirecto();
}
window.confirmarCotizacionMapa = confirmarCotizacionMapa;

function setTransporteCategoria(cat) {
  viajeActual.categoria = cat;
  const pUrb = document.getElementById('transporte-panel-urbano');
  const pRur = document.getElementById('transporte-panel-rural');
  const hUrb = document.getElementById('header-transporte-urbano');
  const hRur = document.getElementById('header-transporte-rural');

  document.querySelectorAll('.trans-cat-pill').forEach(b => {
    b.className = 'trans-cat-pill btn-tactil flex-1 py-2 px-3 rounded-full bg-white text-secondary text-xs font-bold shadow-sm border border-slate-200 hover:bg-slate-50 flex items-center justify-center gap-1.5 whitespace-nowrap';
  });
  const act = document.getElementById(`pill-trans-${cat}`);
  if (act) act.className = 'trans-cat-pill btn-tactil flex-1 py-2 px-3 rounded-full bg-inverse-surface text-white text-xs font-bold shadow-md flex items-center justify-center gap-1.5 whitespace-nowrap ring-1 ring-white/10';

  if (cat === 'rural') {
    if (pUrb) pUrb.classList.add('hidden');
    if (pRur) pRur.classList.remove('hidden');
    if (hUrb) hUrb.classList.add('hidden');
    if (hRur) hRur.classList.remove('hidden');
  } else {
    if (pRur) pRur.classList.add('hidden');
    if (pUrb) pUrb.classList.remove('hidden');
    if (hRur) hRur.classList.add('hidden');
    if (hUrb) hUrb.classList.remove('hidden');
  }
}
window.setTransporteCategoria = setTransporteCategoria;

function seleccionarCategoriaVehiculo(veh) {
  viajeActual.vehiculo = veh;
  const cMoto = document.getElementById('btn-cat-moto');
  const cCarro = document.getElementById('btn-cat-carro');
  const rMoto = document.getElementById('radio-moto');
  const rCarro = document.getElementById('radio-carro');

  if (veh === 'moto') {
    if (cMoto) cMoto.className = 'btn-tactil cursor-pointer relative rounded-2xl p-3 bg-white border-2 border-primary shadow-md bg-gradient-to-b from-primary/5 via-white to-white flex flex-col justify-between transition-all duration-200';
    if (cCarro) cCarro.className = 'btn-tactil cursor-pointer relative rounded-2xl p-3 bg-white border border-slate-200 shadow-sm hover:border-slate-300 flex flex-col justify-between transition-all duration-200';
    if (rMoto) { rMoto.textContent = 'check_circle'; rMoto.className = 'material-symbols-outlined text-[20px] text-primary'; }
    if (rCarro) { rCarro.textContent = 'radio_button_unchecked'; rCarro.className = 'material-symbols-outlined text-[20px] text-slate-300'; }
    viajeActual.precio = tarifasTransporte.moto_corta;
    viajeActual.clase = 'Moto Corta / Urbana';
  } else {
    if (cCarro) cCarro.className = 'btn-tactil cursor-pointer relative rounded-2xl p-3 bg-white border-2 border-primary shadow-md bg-gradient-to-b from-primary/5 via-white to-white flex flex-col justify-between transition-all duration-200';
    if (cMoto) cMoto.className = 'btn-tactil cursor-pointer relative rounded-2xl p-3 bg-white border border-slate-200 shadow-sm hover:border-slate-300 flex flex-col justify-between transition-all duration-200';
    if (rCarro) { rCarro.textContent = 'check_circle'; rCarro.className = 'material-symbols-outlined text-[20px] text-primary'; }
    if (rMoto) { rMoto.textContent = 'radio_button_unchecked'; rMoto.className = 'material-symbols-outlined text-[20px] text-slate-300'; }
    viajeActual.precio = tarifasTransporte.carro_activo ? (tarifasTransporte.carro_corto || 0) : 0;
    viajeActual.clase = 'Carro Flash';
    if (!tarifasTransporte.carro_activo && tarifasTransporte.carro_mensaje) {
      mostrarToast(tarifasTransporte.carro_mensaje, "Traslado en Carro", "info");
    }
  }
  actualizarUIPreciosTransporte();
  if (viajeActual.destinoTexto) {
    calcularCotizacionDesdeMapa();
  }
}
window.seleccionarCategoriaVehiculo = seleccionarCategoriaVehiculo;

function seleccionarTarifaEspecifica(veh, key, nombreClase) {
  seleccionarCategoriaVehiculo(veh);
  viajeActual.tarifaKey = key;
  viajeActual.clase = nombreClase;
  if (veh === 'carro') {
    viajeActual.precio = 0;
  } else if (key === 'moto_salon' || key === 'moto_salon_dia' || key === 'moto_salon_noche') {
    viajeActual.precio = obtenerTarifaSalomActual();
  } else {
    viajeActual.precio = tarifasTransporte[key] !== undefined ? Number(tarifasTransporte[key]) : tarifasTransporte.moto_corta;
  }
  actualizarUIPreciosTransporte();
}
window.seleccionarTarifaEspecifica = seleccionarTarifaEspecifica;

function actualizarUIPreciosTransporte() {
  const ctaTxt = document.getElementById('cta-button-text');
  const ctaIcon = document.getElementById('cta-vehicle-icon');
  const ctaPrecio = document.getElementById('txt-precio-btn-viaje');
  const baseMoto = document.getElementById('lbl-precio-base-moto');
  const baseCarro = document.getElementById('lbl-precio-base-carro');
  const valMC = document.getElementById('val-moto_corta');
  const valMM = document.getElementById('val-moto_media');
  const valMS = document.getElementById('val-moto_salon');
  const tarifaSalomHoy = obtenerTarifaSalomActual();

  if (baseMoto) baseMoto.textContent = formatearPrecioUSD(tarifasTransporte.moto_corta);
  if (baseCarro) baseCarro.textContent = 'Por chofer';
  if (valMC) valMC.textContent = formatearPrecioUSD(tarifasTransporte.moto_corta);
  if (valMM) valMM.textContent = formatearPrecioUSD(tarifasTransporte.moto_media);
  if (valMS) valMS.textContent = formatearPrecioUSD(tarifaSalomHoy);

  if (ctaTxt) ctaTxt.textContent = viajeActual.vehiculo === 'carro' ? 'Solicitar Carro Flash' : 'Solicitar Moto Flash';
  if (ctaIcon) ctaIcon.textContent = viajeActual.vehiculo === 'carro' ? 'directions_car' : 'two_wheeler';
  if (ctaPrecio) ctaPrecio.textContent = viajeActual.precio > 0 ? formatearPrecioUSD(viajeActual.precio) : 'Por chofer';
}
window.actualizarUIPreciosTransporte = actualizarUIPreciosTransporte;

function setGlobalVehicleMode(veh) {
  seleccionarCategoriaVehiculo(veh);
}
window.setGlobalVehicleMode = setGlobalVehicleMode;

function selectRoute(id, pMoto, pCarro, nombre, desc, lat, lng) {
  viajeActual.destinoTexto = `${nombre} (${desc})`;
  viajeActual.destinoLat = lat;
  viajeActual.destinoLng = lng;
  viajeActual.clase = `Ruta Rural: ${nombre}`;
  const esSalom = (id || '').toLowerCase().includes('salom') || (nombre || '').toLowerCase().includes('salom');
  if (viajeActual.vehiculo === 'carro') {
    viajeActual.precio = 0;
  } else if (esSalom) {
    viajeActual.precio = obtenerTarifaSalomActual();
  } else {
    viajeActual.precio = Number(pMoto) || tarifasTransporte.moto_corta;
  }
  if (mapaTransporte && marcadorDestino) {
    marcadorDestino.setLatLng([lat, lng]);
    calcularCotizacionDesdeMapa();
  }
  actualizarUIPreciosTransporte();
}
window.selectRoute = selectRoute;

function setModeAndSelect(veh, id, pMoto, pCarro, nombre, desc, lat, lng) {
  seleccionarCategoriaVehiculo(veh);
  selectRoute(id, pMoto, pCarro, nombre, desc, lat, lng);
}
window.setModeAndSelect = setModeAndSelect;

function abrirModalRutasRurales() {
  const m = document.getElementById('rural-routes-modal');
  if (m) m.classList.remove('hidden');
}
window.abrirModalRutasRurales = abrirModalRutasRurales;

function cerrarModalRutasRurales() {
  const m = document.getElementById('rural-routes-modal');
  if (m) m.classList.add('hidden');
}
window.cerrarModalRutasRurales = cerrarModalRutasRurales;

function filtrarModalRutasRurales() {
  const q = ((document.getElementById('input-busqueda-rural-modal') || {}).value || '').toLowerCase();
  document.querySelectorAll('.item-ruta-rural-modal').forEach(el => {
    const nom = (el.getAttribute('data-nombre') || '').toLowerCase();
    el.classList.toggle('hidden', q && !nom.includes(q));
  });
}
window.filtrarModalRutasRurales = filtrarModalRutasRurales;

function seleccionarRutaRuralDesdeModal(id, pMoto, pCarro, nombre, desc, lat, lng) {
  selectRoute(id, pMoto, pCarro, nombre, desc, lat, lng);
  cerrarModalRutasRurales();
  mostrarToast(`Ruta ${nombre} seleccionada`, "Ruta Rural", "success");
}
window.seleccionarRutaRuralDesdeModal = seleccionarRutaRuralDesdeModal;

function cotizarRutaRuralEspecial(nombre) {
  selectRoute('especial', 0, 0, nombre, 'Tarifa a convenir', 10.1525, -68.5649);
  cerrarModalRutasRurales();
  irAPagarTransporteDirecto();
}
window.cotizarRutaRuralEspecial = cotizarRutaRuralEspecial;

function toggleSelectorPagoTransporte() {
  const box = document.getElementById('transporte-pago-chips');
  if (box) {
    box.classList.toggle('hidden');
    box.classList.toggle('grid');
  }
}
window.toggleSelectorPagoTransporte = toggleSelectorPagoTransporte;

function seleccionarMetodoPagoTransporte(metodo, label) {
  seleccionarMetodoPago(metodo);
  const lbl = document.getElementById('transporte-metodo-pago-lbl');
  if (lbl) lbl.textContent = label;
  toggleSelectorPagoTransporte();
}
window.seleccionarMetodoPagoTransporte = seleccionarMetodoPagoTransporte;

function toggleExtraTransporte(tipo) {
  const box = document.getElementById(`transporte-${tipo}-box`);
  if (box) box.classList.toggle('hidden');
}
window.toggleExtraTransporte = toggleExtraTransporte;

function aplicarCuponTransporte() {
  mostrarToast("Cupón verificado", "Cupón", "info");
}
window.aplicarCuponTransporte = aplicarCuponTransporte;

function irAPagarTransporteDirecto() {
  irAPaso2(true);
}
window.irAPagarTransporteDirecto = irAPagarTransporteDirecto;

// ================= INICIALIZACIÓN AUTOMÁTICA AL CARGAR =================
document.addEventListener('DOMContentLoaded', () => {
  reconstruirMapaProductos();
  renderizarCatalogo(false);
  actualizarTotales();
  actualizarUIPreciosTransporte();

  try {
    const sesionGuardada = JSON.parse(localStorage.getItem('pedidosflash_usuario') || 'null');
    if (sesionGuardada && sesionGuardada.telefono) {
      guardarYAplicarSesion(sesionGuardada);
    }
  } catch (e) {}

  sincronizarConfigYTarifasDesdePocketBase();
  sincronizarTiendasDesdePocketBase();
  sincronizarCatalogoFlashDesdePocketBase();
  if (window.lucide) lucide.createIcons();
});
