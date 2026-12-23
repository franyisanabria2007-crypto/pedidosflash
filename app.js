// ================= LÓGICA PRINCIPAL - PEDIDOS FLASH NIRGUA =================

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
  const clave = String(idOClave).trim();
  const esIdValidoPB = /^[a-zA-Z0-9]{15}$/.test(clave);

  if (esIdValidoPB) {
    try {
      return await pb.collection(coleccion).getOne(clave);
    } catch (e) {
      if (e?.status === 404 && localStorage.getItem('pedidosflash_pedido_activo') === clave) {
        localStorage.removeItem('pedidosflash_pedido_activo');
        pedidoActivoClienteId = null;
      }
    }
  }

  if (campoAlterno) {
    try {
      return await pb.collection(coleccion).getFirstListItem(`${campoAlterno}="${clave.replace(/"/g, '\\"')}"`);
    } catch (e2) {}
  }

  if (!esIdValidoPB && localStorage.getItem('pedidosflash_pedido_activo') === clave) {
    localStorage.removeItem('pedidosflash_pedido_activo');
    pedidoActivoClienteId = null;
  }

  return null;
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

// Sincronización en tiempo real de Tiendas y Productos de Tiendas desde PocketBase
const _normImgWebp = (r, fb = 'img/logo.webp') => (typeof normalizarRutaImagenWebp === 'function' ? normalizarRutaImagenWebp(r, fb) : (r || fb));
async function sincronizarTiendasDesdePocketBase() {
  if (!pbActivo || !pb) return;
  try {
    const aplicarTiendaPB = (t) => {
      if (!t) return;
      const tid = t.firebase_id || t.slug || t.clave || t.id;
      const logoUrlRaw = t.logo && !String(t.logo).startsWith('http') && !String(t.logo).startsWith('img/')
        ? pb.files.getURL(t, t.logo)
        : (t.logo || (infoLocales[tid] && infoLocales[tid].logo) || 'img/logo.webp');
      const logoUrl = _normImgWebp(logoUrlRaw, 'img/logo.webp');
      infoLocales[tid] = {
        ...(infoLocales[tid] || {}),
        ...t,
        id: tid,
        logo: logoUrl,
        portada: _normImgWebp(t.portada || logoUrl, logoUrl)
      };
    };
    const listaTiendas = await pb.collection('tiendas').getFullList({ perPage: 500 });
    listaTiendas.forEach(aplicarTiendaPB);
    if (typeof renderizarLocalesComerciales === 'function') renderizarLocalesComerciales();

    pb.collection('tiendas').subscribe('*', (e) => {
      if (e.action === 'delete') {
        const tid = e.record.firebase_id || e.record.slug || e.record.clave || e.record.id;
        delete infoLocales[tid];
      } else {
        aplicarTiendaPB(e.record);
      }
      if (typeof renderizarLocalesComerciales === 'function') renderizarLocalesComerciales();
      if (typeof tiendaAbiertaActualId !== 'undefined' && tiendaAbiertaActualId && infoLocales[tiendaAbiertaActualId]) {
        if (typeof renderizarCategoriasLocal === 'function') renderizarCategoriasLocal(tiendaAbiertaActualId);
        if (typeof renderizarMenuLocalActual === 'function') renderizarMenuLocalActual();
      }
    });
  } catch (err) {
    console.warn("PocketBase tiendas sync:", err.message);
  }

  try {
    const aplicarProdTiendaPB = (pt) => {
      if (!pt || !pt.tiendaId) return;
      const tid = String(pt.tiendaId).trim();
      const pid = pt.codigo_id || pt.id;
      if (!productosDinamicosTiendas[tid]) productosDinamicosTiendas[tid] = {};

      let imgFinal = pt.imagen || pt.imagen_url || pt.foto || '';
      if (imgFinal && !imgFinal.startsWith('http') && !imgFinal.startsWith('img/') && !imgFinal.startsWith('data:')) {
        imgFinal = pb.files.getURL(pt, imgFinal);
      }

      productosDinamicosTiendas[tid][pid] = {
        ...pt,
        id: pid,
        tiendaId: tid,
        nombre: pt.nombre || 'Producto',
        descripcion: pt.descripcion || pt.desc || '',
        desc: pt.descripcion || pt.desc || '',
        imagen: _normImgWebp(imgFinal || 'img/logo.webp', 'img/logo.webp'),
        precioBase: parseFloat(pt.precioBase ?? pt.precio ?? 0) || 0,
        disponible: pt.disponible !== false
      };
    };

    const listaPT = await pb.collection('productos_tiendas').getFullList({ perPage: 500 });
    listaPT.forEach(aplicarProdTiendaPB);
    if (typeof reconstruirMapaProductos === 'function') reconstruirMapaProductos();
    if (typeof actualizarTotales === 'function') actualizarTotales();

    if (typeof tiendaAbiertaActualId !== 'undefined' && tiendaAbiertaActualId) {
      if (typeof renderizarCategoriasLocal === 'function') renderizarCategoriasLocal(tiendaAbiertaActualId);
      if (typeof renderizarMenuLocalActual === 'function') renderizarMenuLocalActual();
    } else if (typeof seccionActual !== 'undefined' && seccionActual === 'comida') {
      if (typeof renderizarLocalesComerciales === 'function') renderizarLocalesComerciales();
    }

    pb.collection('productos_tiendas').subscribe('*', (e) => {
      if (e.action === 'delete' && e.record && e.record.tiendaId) {
        const pid = e.record.codigo_id || e.record.id;
        if (productosDinamicosTiendas[e.record.tiendaId]) {
          delete productosDinamicosTiendas[e.record.tiendaId][pid];
        }
      } else {
        aplicarProdTiendaPB(e.record);
      }
      if (typeof reconstruirMapaProductos === 'function') reconstruirMapaProductos();
      if (typeof actualizarTotales === 'function') actualizarTotales();
      if (typeof tiendaAbiertaActualId !== 'undefined' && tiendaAbiertaActualId) {
        if (typeof renderizarCategoriasLocal === 'function') renderizarCategoriasLocal(tiendaAbiertaActualId);
        if (typeof renderizarMenuLocalActual === 'function') renderizarMenuLocalActual();
      } else if (typeof seccionActual !== 'undefined' && seccionActual === 'comida') {
        if (typeof renderizarLocalesComerciales === 'function') renderizarLocalesComerciales();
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

    if (mapaProductos[id]) {
      const itemExistente = mapaProductos[id];
      if (esEliminado) {
        delete mapaProductos[id];
        const cat = itemExistente.categoria;
        if (productos[cat]) {
          productos[cat] = productos[cat].filter(p => p.id !== id);
        }
        return true;
      }
      const catDestino = itemFB.categoria || itemExistente.categoria;
      const precioEfectivo = (catDestino === 'farmacia' || catDestino === 'ferreteria') ? 0 : (!isNaN(nuevoPrecio) ? nuevoPrecio : 0);
      if (!isNaN(precioEfectivo)) itemExistente.precioBase = precioEfectivo;
      if (itemFB.nombre) {
        itemExistente.nombre = itemFB.nombre;
        itemExistente._nombreNorm = typeof normalizarTexto === 'function' ? normalizarTexto(itemFB.nombre) : itemFB.nombre.toLowerCase();
      }
      if (itemFB.badge !== undefined) itemExistente.badge = itemFB.badge;
      if (itemFB.imagen) itemExistente.imagen = _normImgWebp(itemFB.imagen, 'img/logo.webp');
      delete itemExistente._metaViveres;
      delete itemExistente._metaBebida;
      delete itemExistente._metaCarnes;
      if (itemFB.sub !== undefined) itemExistente.sub = itemFB.sub;
      if (itemFB.esGranel !== undefined) itemExistente.esGranel = !!itemFB.esGranel;
      if (itemFB.disponible !== undefined) itemExistente.disponible = itemFB.disponible !== false;
      if (itemFB.categoria && itemExistente.categoria !== itemFB.categoria) {
        const catVieja = itemExistente.categoria;
        if (productos[catVieja]) productos[catVieja] = productos[catVieja].filter(p => p.id !== id);
        if (!productos[catDestino]) productos[catDestino] = [];
        itemExistente.categoria = catDestino;
        productos[catDestino].push(itemExistente);
      }
      return true;
    } else if (!esEliminado) {
      const cat = (itemFB.categoria || 'viveres').toString().toLowerCase().trim();
      if (!productos[cat]) productos[cat] = [];
      const precioNuevoEfectivo = (cat === 'farmacia' || cat === 'ferreteria') ? 0 : (!isNaN(nuevoPrecio) ? nuevoPrecio : 0);
      const nuevoItem = {
        id,
        nombre: itemFB.nombre || 'Nuevo Producto',
        precioBase: precioNuevoEfectivo,
        categoria: cat,
        sub: itemFB.sub || '',
        badge: itemFB.badge || '',
        imagen: _normImgWebp(itemFB.imagen || 'img/logo.webp', 'img/logo.webp'),
        _nombreNorm: typeof normalizarTexto === 'function' ? normalizarTexto(itemFB.nombre || 'Nuevo Producto') : '',
        esGranel: !!itemFB.esGranel,
        disponible: itemFB.disponible !== false
      };
      productos[cat].push(nuevoItem);
      mapaProductos[id] = nuevoItem;
      return true;
    }
    return false;
  };

  try {
    const items = await pb.collection('catalogo_flash').getFullList();
    let huboCambio = false;
    items.forEach(it => { if (aplicarItemCatalogoPB(it)) huboCambio = true; });
    if (huboCambio) renderizarCatalogo(false);

    let _pbCatalogoTimer = null;
    pb.collection('catalogo_flash').subscribe('*', (e) => {
      if (aplicarItemCatalogoPB(e.record, e.action === 'delete')) {
        clearTimeout(_pbCatalogoTimer);
        _pbCatalogoTimer = setTimeout(() => {
          renderizarCatalogo(false);
        }, 250);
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
    if (cfg.moto_salon !== undefined) {
      tarifasTransporte.moto_salon = parseFloat(cfg.moto_salon) || 4.00;
      if (cfg.moto_salon_dia === undefined) tarifasTransporte.moto_salon_dia = tarifasTransporte.moto_salon;
    }
    if (cfg.comision_carrera !== undefined) tarifasTransporte.comision_carrera = parseFloat(cfg.comision_carrera) || 0.05;
    if (cfg.hora_nocturna_inicio !== undefined) tarifasTransporte.hora_nocturna_inicio = parseInt(cfg.hora_nocturna_inicio, 10) || 22;
    if (cfg.carro_activo !== undefined) tarifasTransporte.carro_activo = !!cfg.carro_activo;
    if (cfg.carro_mensaje !== undefined) tarifasTransporte.carro_mensaje = cfg.carro_mensaje;
    if (cfg.carro_corto !== undefined) {
      const valCC = parseFloat(cfg.carro_corto);
      if (!isNaN(valCC) && valCC > 0) tarifasTransporte.carro_corto = valCC;
    }
    if (cfg.carro_salon !== undefined) {
      const valCS = parseFloat(cfg.carro_salon);
      if (!isNaN(valCS) && valCS > 0) tarifasTransporte.carro_salon = valCS;
    }
    if (cfg.tarifa_carro_nirgua) {
      let tc = cfg.tarifa_carro_nirgua;
      if (typeof tc === 'string') {
        try { tc = JSON.parse(tc); } catch (e) { tc = null; }
      }
      if (tc && typeof tc === 'object') {
        tarifasTransporte.tarifa_carro_nirgua = {
          precioBase: Number(tc.precioBase) || 3.80,
          pasoExcesoMetros: Number(tc.pasoExcesoMetros) || 500,
          incrementoExcesoPorPaso: Number(tc.incrementoExcesoPorPaso) || 0.35
        };
        tarifasTransporte.carro_corto = tarifasTransporte.tarifa_carro_nirgua.precioBase;
      }
    }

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
          topeMaximo: Number(tMetros.topeMaximo) || 0.95,
          pasoExcesoMetros: Number(tMetros.pasoExcesoMetros) || 500,
          incrementoExcesoPorPaso: Number(tMetros.incrementoExcesoPorPaso) || 0.21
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
const NUMERO_WHATSAPP = "584262566854";
let carrito = {};
let esPagoTransporteDirecto = false;
let usuarioActivo = null;

// ================= AUTENTICACIÓN Y GESTIÓN DE SESIÓN CLIENTE =================
let tasaBCVActual = parseFloat(localStorage.getItem('pedidosflash_tasa_bcv')) || 0;

function iniciarFlujoAuth() {
  const authScreen = document.getElementById('pantalla-auth');
  if (authScreen) {
    authScreen.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
    authScreen.classList.add('opacity-100', 'pointer-events-auto');
  }
  const vidAuth = document.getElementById('video-bg-auth');
  if (vidAuth) {
    vidAuth.muted = true;
    vidAuth.play().catch(() => {});
  }
}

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
      if (ic) ic.className = "material-symbols-outlined text-[17px] text-coral-aa";
    }
    if (tabReg) {
      tabReg.className = clsInact;
      const ic = tabReg.querySelector('.material-symbols-outlined');
      if (ic) ic.className = "material-symbols-outlined text-[17px] text-slate-500";
    }
    if (formLogin) formLogin.classList.remove('hidden');
    if (formReg) formReg.classList.add('hidden');
    if (heroTitle) heroTitle.innerHTML = '¡Bienvenido a <span class="text-white">Pedido Flash</span>!';
    if (heroSub) heroSub.classList.remove('hidden');
    if (footerSwitch) {
      footerSwitch.innerHTML = '¿Eres nuevo en Nirgua? <button onclick="cambiarTabAuth(\'registro\')" type="button" class="font-bold text-coral-aa hover:text-coral-aa-hover underline underline-offset-2 ml-1 cursor-pointer">Crear Cuenta</button>';
    }
  } else {
    if (tabReg) {
      tabReg.className = clsAct;
      const ic = tabReg.querySelector('.material-symbols-outlined');
      if (ic) ic.className = "material-symbols-outlined text-[17px] text-coral-aa";
    }
    if (tabLogin) {
      tabLogin.className = clsInact;
      const ic = tabLogin.querySelector('.material-symbols-outlined');
      if (ic) ic.className = "material-symbols-outlined text-[17px] text-slate-500";
    }
    if (formReg) formReg.classList.remove('hidden');
    if (formLogin) formLogin.classList.add('hidden');
    if (heroTitle) heroTitle.innerHTML = 'Únete a <span class="text-white">Pedido Flash</span>';
    if (heroSub) heroSub.classList.add('hidden');
    if (footerSwitch) {
      footerSwitch.innerHTML = '¿Ya tienes una cuenta? <button onclick="cambiarTabAuth(\'login\')" type="button" class="font-bold text-coral-aa hover:text-coral-aa-hover underline underline-offset-2 ml-1 cursor-pointer">Iniciar Sesión</button>';
    }
  }
  if (window.lucide) lucide.createIcons();
}

function saltarAuthComoInvitado() {
  const authScreen = document.getElementById('pantalla-auth');
  if (authScreen) {
    authScreen.classList.add('opacity-0', 'pointer-events-none');
    setTimeout(() => authScreen.classList.add('hidden'), 400);
  }
  mostrarToast("Navegando como Invitado", "Bienvenido", "info");
}

function consultarFirebaseConTimeout(refPath, ms = 4000) {
  return Promise.race([
    db.ref(refPath).once('value'),
    new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT_FIREBASE')), ms))
  ]);
}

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

  // Acceso instantáneo desde caché local del teléfono (0 ms)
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
    mostrarToast("No se pudo conectar con PocketBase. Verifica que esté encendido.", "Error de red", "error");
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = textoOrig;
    }
  }
}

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

  const nuevoUsuario = {
    telefono: telLimpio,
    telefonoOriginal: telRaw,
    nombre,
    cedula,
    direccion,
    pin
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
      throw new Error("No se pudo guardar en PocketBase");
    }

    const creado = await resCrear.json();
    guardarYAplicarSesion({ ...nuevoUsuario, ...creado });
    mostrarToast(`¡Bienvenido a Pedidos Flash, ${nombre}!`, "Cuenta Creada", "success");
  } catch (err) {
    console.error("Error en registro PocketBase:", err);
    mostrarToast("No se pudo guardar la cuenta en PocketBase.", "Error", "error");
  }
}

function guardarYAplicarSesion(user, silencioso = false) {
  localStorage.setItem('pedidosflash_usuario', JSON.stringify(user));
  try {
    const cache = JSON.parse(localStorage.getItem('pedidosflash_usuarios_cache') || '{}');
    if (user.telefono) {
      cache[user.telefono] = user;
      localStorage.setItem('pedidosflash_usuarios_cache', JSON.stringify(cache));
    }
  } catch (e) {}

  aplicarSesionUsuario(user);
  if (!silencioso) {
    const authScreen = document.getElementById('pantalla-auth');
    if (authScreen) {
      authScreen.classList.add('opacity-0', 'pointer-events-none');
      setTimeout(() => authScreen.classList.add('hidden'), 300);
    }
  }
}

function actualizarSaludoTransporte() {
  const el = document.getElementById('transporte-saludo-nombre');
  if (!el) return;
  const raw = usuarioActivo && usuarioActivo.nombre ? String(usuarioActivo.nombre).trim() : '';
  const primerNombre = raw ? raw.split(/\s+/)[0] : 'Cliente';
  el.innerText = primerNombre;
}

function aplicarSesionUsuario(user) {
  if (!user) return;
  usuarioActivo = user;
  const txtNombre = document.getElementById('txt-header-nombre-usuario');
  const nombreCliente = user.nombre ? String(user.nombre).trim() : '';
  if (txtNombre) {
    txtNombre.innerText = nombreCliente
      ? `Bienvenido, ${nombreCliente}`
      : (user.telefono ? `Bienvenido, ${user.telefono}` : 'Bienvenido a Pedidos Flash');
  }
  actualizarSaludoTransporte();

  const inpNombre = document.getElementById('nombreCliente');
  const inpTel = document.getElementById('telefonoCliente');
  const inpDir = document.getElementById('direccion');
  if (inpNombre && !inpNombre.value) inpNombre.value = user.nombre || '';
  if (inpTel && !inpTel.value) inpTel.value = user.telefonoOriginal || user.telefono || '';
  if (inpDir && !inpDir.value) inpDir.value = user.direccion || '';

  const authScreen = document.getElementById('pantalla-auth');
  if (authScreen) authScreen.classList.add('hidden', 'opacity-0', 'pointer-events-none');
}

function cerrarSesionUsuario() {
  localStorage.removeItem('pedidosflash_usuario');
  usuarioActivo = null;
  const txtNombre = document.getElementById('txt-header-nombre-usuario');
  if (txtNombre) txtNombre.innerText = 'Bienvenido a Pedidos Flash';
  actualizarSaludoTransporte();
  ['nombreCliente', 'telefonoCliente', 'direccion'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  iniciarFlujoAuth();
  mostrarToast("Has cerrado sesión", "Sesión Finalizada", "info");
}

// ESTADO PARA TRANSPORTE
// ================= MAPA ESTILO GOOGLE MAPS REAL (CALLES / SATÉLITE HÍBRIDO) =================
const CAPAS_MAPA_FLASH = {
  googleCalles: 'https://mt1.google.com/vt/lyrs=m&hl=es&x={x}&y={y}&z={z}',
  googleHibrido: 'https://mt1.google.com/vt/lyrs=y&hl=es&x={x}&y={y}&z={z}',
  osmRespaldo: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
};

// Centro real de Nirgua (OpenStreetMap)
const NIRGUA_CENTRO_COORDS = [10.1525, -68.5649];

// Referencia de zonas rurales (para popup GeoJSON Salom u opciones rápidas sin falsear ubicaciones)
const PUNTOS_RURALES_REALES = {
  salom_centro: { nombre: 'Salom, Municipio Nirgua', lat: 10.1770, lng: -68.4865 },
  cabuy_centro: { nombre: 'Cabuy, Nirgua', lat: 10.1385, lng: -68.5890 }
};

function normalizarTextoSeguro(txt) {
  if (typeof normalizarTexto === 'function') return normalizarTexto(txt);
  return String(txt || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function escaparHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatearPartesDireccionReal(partesCrudas) {
  const resultado = [];
  const vistos = new Set();
  partesCrudas.forEach((raw) => {
    const limpia = String(raw || '').trim();
    if (!limpia) return;
    const norm = normalizarTextoSeguro(limpia);
    if (!norm || norm === 'venezuela' || norm === 'estado yaracuy' || norm === 'yaracuy') return;
    // Evitar redundancias tipo "Parroquia Nirgua" cuando ya tenemos "Nirgua"
    if (norm.startsWith('parroquia ') && vistos.has(norm.replace('parroquia ', '').trim())) return;
    if (norm.startsWith('municipio ') && vistos.has(norm.replace('municipio ', '').trim())) return;
    if (vistos.has(norm)) return;
    // Evitar agregar una parte si otra parte ya la contiene exactamente como palabra completa
    let duplicada = false;
    for (const v of vistos) {
      if (v === norm) {
        duplicada = true;
        break;
      }
    }
    if (!duplicada) {
      vistos.add(norm);
      resultado.push(limpia);
    }
  });
  return resultado.join(', ');
}

function extraerNombreRealDesdeNominatim(data) {
  if (!data) return '';
  const addr = data.address || {};
  const categoriasPoiReales = new Set(['amenity', 'shop', 'tourism', 'leisure', 'historic', 'healthcare', 'office', 'craft']);
  const esPoiReal =
    (data.category && categoriasPoiReales.has(data.category)) ||
    !!(addr.amenity || addr.shop || addr.tourism || addr.leisure || addr.historic || addr.healthcare);

  const calleBase = addr.road || addr.pedestrian || addr.footway || addr.residential || addr.path || addr.cycleway || '';
  const calleConNum = calleBase
    ? (addr.house_number ? `${calleBase} #${addr.house_number}` : calleBase)
    : '';

  const poiNombre = esPoiReal
    ? (data.name || addr.amenity || addr.shop || addr.tourism || addr.leisure || addr.historic || addr.healthcare || '')
    : '';

  const sector = addr.neighbourhood || addr.suburb || addr.quarter || addr.hamlet || '';
  const localidad = addr.village || addr.town || addr.city || '';
  const municipio = (!localidad && addr.county) ? addr.county : '';

  const partes = [];
  if (poiNombre && normalizarTextoSeguro(poiNombre) !== normalizarTextoSeguro(calleBase)) {
    partes.push(poiNombre);
  }
  if (calleConNum) partes.push(calleConNum);
  if (sector) partes.push(sector);
  if (localidad) partes.push(localidad);
  else if (municipio) partes.push(municipio);

  return formatearPartesDireccionReal(partes);
}

function extraerNombreRealDesdePhoton(feature) {
  if (!feature || !feature.properties) return '';
  const p = feature.properties;
  const esPoiReal = p.osm_key && !['boundary', 'place', 'highway'].includes(p.osm_key);
  const calleBase = p.street || (p.osm_key === 'highway' ? p.name : '') || '';
  const calleConNum = calleBase
    ? (p.housenumber ? `${calleBase} #${p.housenumber}` : calleBase)
    : '';
  const poiNombre = esPoiReal ? (p.name || '') : '';
  const sector = p.district || p.locality || '';
  const ciudad = p.city || (p.osm_key === 'place' ? p.name : '') || '';

  const partes = [];
  if (poiNombre && normalizarTextoSeguro(poiNombre) !== normalizarTextoSeguro(calleBase)) {
    partes.push(poiNombre);
  }
  if (calleConNum) partes.push(calleConNum);
  if (sector) partes.push(sector);
  if (ciudad) partes.push(ciudad);
  if (!partes.length && p.county) partes.push(p.county);

  return formatearPartesDireccionReal(partes);
}

function extraerNombreRealDesdeArcGIS(data) {
  if (!data || !data.address) return '';
  const a = data.address;
  const partes = [];
  if (a.PlaceName && normalizarTextoSeguro(a.PlaceName) !== normalizarTextoSeguro(a.City)) {
    partes.push(a.PlaceName);
  }
  if (a.Address) partes.push(a.Address);
  if (a.Neighborhood) partes.push(a.Neighborhood);
  else if (a.District && normalizarTextoSeguro(a.District) !== normalizarTextoSeguro(a.City)) {
    partes.push(a.District);
  }
  if (a.City) partes.push(a.City);
  else if (a.Subregion) partes.push(a.Subregion);

  return formatearPartesDireccionReal(partes);
}

async function fetchJsonConTimeout(url, ms = 4500) {
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), ms) : null;
  try {
    const resp = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
    if (!resp.ok) return null;
    return await resp.json();
  } catch (e) {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// Resuelve el nombre REAL (calle, POI o sector real) de cualquier coordenada sin inventar lugares falsos
async function resolverNombreLugarPorCoords(lat, lng) {
  const latNum = Number(lat);
  const lngNum = Number(lng);
  if (isNaN(latNum) || isNaN(lngNum)) return 'Ubicación no válida';
  const coordFallback = 'Zona urbana de Nirgua';

  // Consultar Nominatim y Photon en paralelo (sin cabeceras custom para evitar bloqueos CORS)
  const nomUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(latNum)}&lon=${encodeURIComponent(lngNum)}&zoom=18&addressdetails=1&accept-language=es`;
  const phoUrl = `https://photon.komoot.io/reverse?lat=${encodeURIComponent(latNum)}&lon=${encodeURIComponent(lngNum)}`;

  const [nomRes, phoRes] = await Promise.allSettled([
    fetchJsonConTimeout(nomUrl, 4500),
    fetchJsonConTimeout(phoUrl, 4500)
  ]);

  const nomData = nomRes.status === 'fulfilled' ? nomRes.value : null;
  const phoData = phoRes.status === 'fulfilled' ? phoRes.value : null;

  const nombreNom = extraerNombreRealDesdeNominatim(nomData);
  const nombrePho = (phoData && phoData.features && phoData.features[0])
    ? extraerNombreRealDesdePhoton(phoData.features[0])
    : '';

  // Si el punto está dentro del límite urbano de Nirgua, evitar que el geocoder lo etiquete falsamente como "Cabuy"
  const limpiarCabuyUrbano = (nombre) => {
    if (!nombre) return '';
    if (estaDentroLimitesNirgua(latNum, lngNum) && normalizarTextoSeguro(nombre).includes('cabuy')) {
      const partesLimpias = String(nombre)
        .split(',')
        .map(p => p.trim())
        .filter(p => p && !normalizarTextoSeguro(p).includes('cabuy'));
      return partesLimpias.length ? partesLimpias.join(', ') : 'Nirgua';
    }
    return nombre;
  };

  // Si Nominatim dio calle o sector real, usarlo (o el más detallado entre Nominatim y Photon)
  if (nombreNom && nombrePho) {
    const mejor = nombreNom.length >= nombrePho.length ? nombreNom : nombrePho;
    return limpiarCabuyUrbano(mejor) || coordFallback;
  }
  if (nombreNom) return limpiarCabuyUrbano(nombreNom) || coordFallback;
  if (nombrePho) return limpiarCabuyUrbano(nombrePho) || coordFallback;

  // Respaldo 3: ArcGIS World Geocoder (CORS abierto)
  const arcUrl = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode?location=${encodeURIComponent(lngNum)},${encodeURIComponent(latNum)}&langCode=es&f=json`;
  const arcData = await fetchJsonConTimeout(arcUrl, 4500);
  const nombreArc = extraerNombreRealDesdeArcGIS(arcData);
  if (nombreArc) return limpiarCabuyUrbano(nombreArc) || coordFallback;

  // Respaldo 4: BigDataCloud
  const bdcUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(latNum)}&longitude=${encodeURIComponent(lngNum)}&localityLanguage=es`;
  const bdcData = await fetchJsonConTimeout(bdcUrl, 4000);
  if (bdcData) {
    const bdcNombre = formatearPartesDireccionReal([
      bdcData.locality || '',
      bdcData.city || '',
      bdcData.principalSubdivision || ''
    ]);
    if (bdcNombre) return limpiarCabuyUrbano(bdcNombre) || coordFallback;
  }

  return coordFallback;
}

const STOPWORDS_DIRECCION = new Set([
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'al', 'a', 'en', 'con',
  'entre', 'por', 'para', 'y', 'o', 'frente', 'detras', 'diagonal', 'cerca', 'alrededor',
  'nirgua', 'yaracuy', 'venezuela', 'municipio', 'parroquia', 'estado',
  'sector', 'urb', 'urbanizacion', 'barrio', 'calle', 'av', 'avenida', 'carrera', 'carr',
  'cra', 'via', 'carretera', 'casa', 'nro', 'num', 'numero', 'apto', 'apartamento', 'edificio',
  'edif', 'piso', 'local', 'puerta', 'esquina', 'esq', 'punto', 'ubicacion'
]);

function extraerTokensClaveDireccion(texto) {
  const norm = normalizarTextoSeguro(texto)
    .replace(/[#.,;:/\\()\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!norm) return [];
  return norm.split(' ').filter(tok => tok.length >= 2 || /^\d+$/.test(tok));
}

function limpiarReferenciaCasaParaGeocoder(texto) {
  let limpio = String(texto || '').trim();
  // Quitar referencias de casa/apto/frente a para que el geocoder encuentre la calle/sector real
  limpio = limpio
    .replace(/\b(casa|nro|num|numero|apto|apartamento|piso|local|puerta|frente\s+a|al\s+lado\s+de|detras\s+de|cerca\s+de)\b[^,]*/gi, '')
    .replace(/#\s*[a-z0-9-]+/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[,\s-]+|[,\s-]+$/g, '');
  return limpio.trim();
}

function expandirAbreviaturasDireccion(texto) {
  return String(texto || '')
    .replace(/\bav\.?\b/gi, 'Avenida')
    .replace(/\burb\.?\b/gi, 'Urbanización')
    .replace(/\bhosp\.?\b/gi, 'Hospital')
    .replace(/\bpto\.?\b/gi, 'Punto')
    .replace(/\bc\/\b/gi, 'Calle ')
    .replace(/\bcarr\.?\b/gi, 'Carrera')
    .trim();
}

function resultadoCoincideConBusqueda(nombreCandidato, textoUsuario) {
  const candNorm = normalizarTextoSeguro(nombreCandidato);
  if (!candNorm) return false;

  const tokensRaw = extraerTokensClaveDireccion(expandirAbreviaturasDireccion(textoUsuario));
  const tokensDistintivos = tokensRaw.filter(t => !STOPWORDS_DIRECCION.has(t));

  // Si el usuario escribió solo palabras genéricas (ej. "nirgua"), aceptar resultados de Nirgua
  if (tokensDistintivos.length === 0) {
    return tokensRaw.some(t => candNorm.includes(t));
  }

  // Exigir que al menos UN token distintivo (que NO sea solo "nirgua" o "el"/"la"/"calle") aparezca en el candidato
  let coincidencias = 0;
  for (const tok of tokensDistintivos) {
    if (candNorm.includes(tok)) {
      coincidencias++;
    }
  }
  return coincidencias > 0;
}

function calcularDistanciaKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Búsqueda real multi-fuente (Nominatim + Photon + ArcGIS) con validación estricta anti-falsos-positivos
async function buscarDireccionesReales(textoBusqueda) {
  const textoOriginal = String(textoBusqueda || '').trim();
  if (textoOriginal.length < 2) return [];

  const textoExpandido = expandirAbreviaturasDireccion(textoOriginal);
  const textoSinCasa = limpiarReferenciaCasaParaGeocoder(textoExpandido);
  const queryBase = textoSinCasa.length >= 2 ? textoSinCasa : textoExpandido;

  const normQ = normalizarTextoSeguro(queryBase);
  const mencionaZonaExterna = /(valencia|barquisimeto|san felipe|chivacoa|beju?ma|montalban|miranda|carabobo|lara|yaritagua|guacara|maracay|caracas)/.test(normQ);
  const yaDiceNirgua = normQ.includes('nirgua') || normQ.includes('salom') || normQ.includes('temerla');

  const queryParaNom = yaDiceNirgua ? `${queryBase}, Yaracuy, Venezuela` : `${queryBase}, Nirgua, Yaracuy, Venezuela`;
  const queryParaPho = yaDiceNirgua ? queryBase : `${queryBase} Nirgua`;

  const nomUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(queryParaNom)}&viewbox=-68.78,10.32,-68.32,9.98&countrycodes=ve&addressdetails=1&limit=8&accept-language=es`;
  const phoUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(queryParaPho)}&lat=${NIRGUA_CENTRO_COORDS[0]}&lon=${NIRGUA_CENTRO_COORDS[1]}&limit=8`;
  const arcUrl = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=${encodeURIComponent(queryParaNom)}&location=${NIRGUA_CENTRO_COORDS[1]},${NIRGUA_CENTRO_COORDS[0]}&countryCode=VEN&outFields=Match_addr,PlaceName,StName,Nbrhd,City,Subregion,Region&maxLocations=6&f=json`;

  const [nomRes, phoRes, arcRes] = await Promise.allSettled([
    fetchJsonConTimeout(nomUrl, 4500),
    fetchJsonConTimeout(phoUrl, 4500),
    fetchJsonConTimeout(arcUrl, 4500)
  ]);

  const candidatos = [];

  if (nomRes.status === 'fulfilled' && Array.isArray(nomRes.value)) {
    nomRes.value.forEach((item) => {
      const lat = parseFloat(item.lat);
      const lng = parseFloat(item.lon);
      if (isNaN(lat) || isNaN(lng)) return;
      const nombre = extraerNombreRealDesdeNominatim(item) || item.name || (item.display_name ? item.display_name.split(',').slice(0, 3).join(',').trim() : '');
      if (!nombre) return;
      const esCalleOPoi = (item.category === 'highway') || !['city', 'municipality', 'administrative'].includes(item.type || '');
      candidatos.push({
        nombre,
        subtitulo: item.display_name || 'Nirgua, Yaracuy',
        lat,
        lng,
        fuente: 'OpenStreetMap',
        esEspecifico: esCalleOPoi
      });
    });
  }

  if (phoRes.status === 'fulfilled' && phoRes.value && Array.isArray(phoRes.value.features)) {
    phoRes.value.features.forEach((feat) => {
      if (!feat.geometry || !Array.isArray(feat.geometry.coordinates)) return;
      const lng = parseFloat(feat.geometry.coordinates[0]);
      const lat = parseFloat(feat.geometry.coordinates[1]);
      if (isNaN(lat) || isNaN(lng)) return;
      const p = feat.properties || {};
      if (p.countrycode && p.countrycode !== 'VE') return;
      const nombre = extraerNombreRealDesdePhoton(feat) || p.name || '';
      if (!nombre) return;
      const esCalleOPoi = (p.osm_key === 'highway') || !['city', 'county', 'state', 'administrative'].includes(p.osm_value || '');
      candidatos.push({
        nombre,
        subtitulo: formatearPartesDireccionReal([p.district, p.city, p.county, p.state]) || 'Yaracuy, Venezuela',
        lat,
        lng,
        fuente: 'Photon',
        esEspecifico: esCalleOPoi
      });
    });
  }

  if (arcRes.status === 'fulfilled' && arcRes.value && Array.isArray(arcRes.value.candidates)) {
    arcRes.value.candidates.forEach((c) => {
      if (!c.location) return;
      const lat = parseFloat(c.location.y);
      const lng = parseFloat(c.location.x);
      if (isNaN(lat) || isNaN(lng)) return;
      const a = c.attributes || {};
      const nombre = formatearPartesDireccionReal([
        a.PlaceName && normalizarTextoSeguro(a.PlaceName) !== normalizarTextoSeguro(a.City) ? a.PlaceName : '',
        a.StName || '',
        a.Nbrhd || '',
        a.City || ''
      ]) || c.address || '';
      if (!nombre) return;
      const esCalleOPoi = !!(a.StName || a.Nbrhd || (a.PlaceName && normalizarTextoSeguro(a.PlaceName) !== normalizarTextoSeguro(a.City)));
      candidatos.push({
        nombre,
        subtitulo: c.address || 'Yaracuy, Venezuela',
        lat,
        lng,
        fuente: 'ArcGIS',
        esEspecifico: esCalleOPoi
      });
    });
  }

  // Filtrar estrictamente: distancia razonable + coincidencia real con lo que escribió el cliente
  const maxDistKm = mencionaZonaExterna ? 160 : 45;
  const filtrados = candidatos.filter((cand) => {
    const dist = calcularDistanciaKm(NIRGUA_CENTRO_COORDS[0], NIRGUA_CENTRO_COORDS[1], cand.lat, cand.lng);
    if (dist > maxDistKm) return false;
    cand.distKm = dist;
    return resultadoCoincideConBusqueda(cand.nombre, textoOriginal) || resultadoCoincideConBusqueda(cand.subtitulo, textoOriginal);
  });

  // Deduplicar candidatos cercanos (~80m) con nombre equivalente
  const unicos = [];
  filtrados.sort((a, b) => {
    if (a.esEspecifico !== b.esEspecifico) return a.esEspecifico ? -1 : 1;
    return a.distKm - b.distKm;
  });

  filtrados.forEach((cand) => {
    const dup = unicos.some((u) => {
      const mismaZona = calcularDistanciaKm(u.lat, u.lng, cand.lat, cand.lng) < 0.08;
      const mismoNombre = normalizarTextoSeguro(u.nombre) === normalizarTextoSeguro(cand.nombre);
      return mismoNombre || (mismaZona && u.nombre.length >= cand.nombre.length);
    });
    if (!dup) unicos.push(cand);
  });

  return unicos.slice(0, 6);
}

let modoVistaMapaActual = 'calles'; // 'calles' | 'satelite'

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
  if (!mapaRuta || typeof L === 'undefined') return;
  if (modoVistaMapaActual === 'calles') {
    if (mapaRuta._activarSateliteFlash) mapaRuta._activarSateliteFlash(true);
  } else {
    if (mapaRuta._activarCallesFlash) mapaRuta._activarCallesFlash();
    mostrarToast("Vista de calles Google Maps activa", "Mapa Urbano", "info");
  }
}
window.alternarVistaMapaFlash = alternarVistaMapaFlash;

function calcularDistanciaHaversineMetros(lat1, lng1, lat2, lng2) {
  const a1 = parseFloat(lat1), o1 = parseFloat(lng1);
  const a2 = parseFloat(lat2), o2 = parseFloat(lng2);
  if ([a1, o1, a2, o2].some(n => isNaN(n))) return 0;
  const R = 6371000;
  const rad = Math.PI / 180;
  const dLat = (a2 - a1) * rad;
  const dLng = (o2 - o1) * rad;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(a1 * rad) * Math.cos(a2 * rad) * sinLng * sinLng;
  return Math.round(2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)));
}

function calcularDistanciaMetros(coordA, coordB) {
  if (!coordA || !coordB) return 0;
  const lat1 = parseFloat(coordA[0]);
  const lng1 = parseFloat(coordA[1]);
  const lat2 = parseFloat(coordB[0]);
  const lng2 = parseFloat(coordB[1]);
  if ([lat1, lng1, lat2, lng2].some(n => isNaN(n))) return 0;
  if (typeof L !== 'undefined' && typeof L.latLng === 'function') {
    return Math.round(L.latLng(lat1, lng1).distanceTo(L.latLng(lat2, lng2)));
  }
  return calcularDistanciaHaversineMetros(lat1, lng1, lat2, lng2);
}

function formatearDistanciaMetros(metros) {
  const m = Math.max(0, Math.round(Number(metros) || 0));
  if (m < 1000) return `${m} m`;
  return `${m.toLocaleString('es-VE')} m (${(m / 1000).toFixed(2)} km)`;
}

// ================= POLÍGONO LÍMITE URBANO DE NIRGUA =================
const PUNTOS_LIMITE_NIRGUA_GEOJSON = {
  type: "Feature",
  properties: { zona: "nirgua_limite" },
  geometry: {
    type: "Polygon",
    coordinates: [[
      [-68.5673552, 10.1688065],
      [-68.575172, 10.1674173],
      [-68.576692, 10.1561966],
      [-68.5722407, 10.1476472],
      [-68.5706122, 10.1411282],
      [-68.5682238, 10.1357846],
      [-68.5620355, 10.1361052],
      [-68.5591042, 10.1400595],
      [-68.5546529, 10.1440137],
      [-68.5508531, 10.1509601],
      [-68.5502017, 10.1525631],
      [-68.5517216, 10.1545936],
      [-68.5545443, 10.1557691],
      [-68.5570414, 10.1557691],
      [-68.5587785, 10.1591888],
      [-68.5610584, 10.1613261],
      [-68.563664, 10.1649594],
      [-68.566161, 10.1679516],
      [-68.5674638, 10.1690202],
      [-68.5673552, 10.1688065]
    ]]
  }
};
let capaLimiteNirgua = null;

function estaPuntoEnPoligonoGeoJson(lat, lng, coords) {
  const latNum = parseFloat(lat);
  const lngNum = parseFloat(lng);
  if (isNaN(latNum) || isNaN(lngNum) || !Array.isArray(coords) || coords.length < 3) return false;
  let dentro = false;
  for (let i = 0, j = coords.length - 1; i < coords.length; j = i++) {
    const xi = coords[i][0], yi = coords[i][1];
    const xj = coords[j][0], yj = coords[j][1];
    const intersecta = ((yi > latNum) !== (yj > latNum)) &&
      (lngNum < ((xj - xi) * (latNum - yi)) / ((yj - yi) || 1e-12) + xi);
    if (intersecta) dentro = !dentro;
  }
  return dentro;
}

function estaDentroLimitesNirgua(lat, lng) {
  return estaPuntoEnPoligonoGeoJson(lat, lng, PUNTOS_LIMITE_NIRGUA_GEOJSON.geometry.coordinates[0]);
}

function calcularMetrosFueraLimitesNirgua(lat, lng) {
  const latNum = parseFloat(lat);
  const lngNum = parseFloat(lng);
  if (isNaN(latNum) || isNaN(lngNum)) return 0;
  if (estaDentroLimitesNirgua(latNum, lngNum)) return 0;

  const coords = PUNTOS_LIMITE_NIRGUA_GEOJSON.geometry.coordinates[0];
  const cosLat = Math.cos(latNum * Math.PI / 180) || 1;
  let minMetros = Infinity;

  for (let i = 0; i < coords.length - 1; i++) {
    const ax = coords[i][0] * cosLat, ay = coords[i][1];
    const bx = coords[i + 1][0] * cosLat, by = coords[i + 1][1];
    const px = lngNum * cosLat, py = latNum;
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    let t = 0;
    if (lenSq > 0) {
      t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
    }
    const projLat = ay + t * (by - ay);
    const projLng = coords[i][0] + t * (coords[i + 1][0] - coords[i][0]);
    const distM = calcularDistanciaMetros([latNum, lngNum], [projLat, projLng]);
    if (distM < minMetros) minMetros = distM;
  }

  return Number.isFinite(minMetros) ? Math.round(minMetros) : 0;
}

// ================= TARIFA DINÁMICA POR CADA 500m EN NIRGUA (TOPE $0.95) + RECARGO FUERA LÍMITE =================
const TARIFA_NIRGUA_METROS = {
  baseMetros: 500,
  pasoMetros: 500,
  precioBase: 0.70,
  incrementoPorPaso: 0.15,
  topeMaximo: 0.95,
  pasoExcesoMetros: 500,
  incrementoExcesoPorPaso: 0.21
};

function obtenerConfigTarifaNirgua() {
  const sync = (typeof tarifasTransporte !== 'undefined' && tarifasTransporte && tarifasTransporte.tarifa_nirgua_metros)
    ? tarifasTransporte.tarifa_nirgua_metros
    : {};
  return {
    baseMetros: Number(sync.baseMetros) || TARIFA_NIRGUA_METROS.baseMetros,
    pasoMetros: Number(sync.pasoMetros) || TARIFA_NIRGUA_METROS.pasoMetros,
    precioBase: Number(sync.precioBase) || TARIFA_NIRGUA_METROS.precioBase,
    incrementoPorPaso: Number(sync.incrementoPorPaso) || TARIFA_NIRGUA_METROS.incrementoPorPaso,
    topeMaximo: Number(sync.topeMaximo) || TARIFA_NIRGUA_METROS.topeMaximo,
    pasoExcesoMetros: Number(sync.pasoExcesoMetros) || TARIFA_NIRGUA_METROS.pasoExcesoMetros,
    incrementoExcesoPorPaso: Number(sync.incrementoExcesoPorPaso) || TARIFA_NIRGUA_METROS.incrementoExcesoPorPaso
  };
}

function calcularTarifaNirguaPorKm(distanciaMetros = 0) {
  const cfg = obtenerConfigTarifaNirgua();
  const m = Math.max(0, Number(distanciaMetros) || 0);
  if (m <= cfg.baseMetros) {
    return Number(cfg.precioBase.toFixed(2));
  }
  const pasosExtra = Math.ceil((m - cfg.baseMetros) / cfg.pasoMetros);
  const tarifa = cfg.precioBase + (pasosExtra * cfg.incrementoPorPaso);
  return Number(Math.min(cfg.topeMaximo, tarifa).toFixed(2));
}

function calcularRecargoExcesoNirgua(lat, lng, origenCoords = null) {
  const cfg = obtenerConfigTarifaNirgua();
  let metrosFuera = 0;
  if (lat !== null && lng !== null && !isNaN(parseFloat(lat)) && !isNaN(parseFloat(lng))) {
    metrosFuera = Math.max(metrosFuera, calcularMetrosFueraLimitesNirgua(lat, lng));
  }
  if (Array.isArray(origenCoords) && origenCoords.length >= 2) {
    metrosFuera = Math.max(metrosFuera, calcularMetrosFueraLimitesNirgua(origenCoords[0], origenCoords[1]));
  }
  if (metrosFuera <= 0) {
    return { metrosFuera: 0, pasos: 0, recargo: 0 };
  }
  const pasos = Math.ceil(metrosFuera / cfg.pasoExcesoMetros);
  const recargo = Number((pasos * cfg.incrementoExcesoPorPaso).toFixed(2));
  return { metrosFuera, pasos, recargo };
}

function calcularTarifaDelivery({ dentroDeNirgua, distanciaMetros = 0, metrosFuera = 0, tarifaZonaFija = null }) {
  if (typeof tarifaZonaFija === "number" && !isNaN(tarifaZonaFija)) {
    return Number(tarifaZonaFija.toFixed(2));
  }
  const cfg = obtenerConfigTarifaNirgua();
  const baseUrbana = calcularTarifaNirguaPorKm(distanciaMetros);
  if (dentroDeNirgua) {
    return baseUrbana;
  }
  const excesoMetros = Math.max(0, Number(metrosFuera) || 0);
  const pasos = excesoMetros > 0 ? Math.ceil(excesoMetros / cfg.pasoExcesoMetros) : 0;
  const recargo = Number((pasos * cfg.incrementoExcesoPorPaso).toFixed(2));
  return Number((baseUrbana + recargo).toFixed(2));
}

function calcularTarifaConLimiteNirgua(distanciaMetros, destinoCoords = null, origenCoords = null) {
  let dentroDest = true;
  let dentroOrig = true;

  if (Array.isArray(destinoCoords) && destinoCoords.length >= 2) {
    dentroDest = estaDentroLimitesNirgua(destinoCoords[0], destinoCoords[1]);
  }
  if (Array.isArray(origenCoords) && origenCoords.length >= 2) {
    dentroOrig = estaDentroLimitesNirgua(origenCoords[0], origenCoords[1]);
  }

  const exceso = calcularRecargoExcesoNirgua(
    Array.isArray(destinoCoords) && destinoCoords.length >= 2 ? destinoCoords[0] : null,
    Array.isArray(destinoCoords) && destinoCoords.length >= 2 ? destinoCoords[1] : null,
    origenCoords
  );
  const dentroDeNirgua = dentroDest && dentroOrig && exceso.metrosFuera === 0;
  const metrosCalc = Math.max(0, Math.round(Number(distanciaMetros) || 0));
  const baseUrbana = calcularTarifaNirguaPorKm(metrosCalc);
  const total = Number((baseUrbana + exceso.recargo).toFixed(2));

  return {
    total,
    baseUrbana,
    distanciaMetros: metrosCalc,
    dentroDeNirgua,
    exceso
  };
}

// ================= TARIFA CARRO CON LÍMITES DE NIRGUA ($3.80 EN TODO NIRGUA + $0.35 c/500m FUERA) =================
const TARIFA_CARRO_NIRGUA_LIMITES = {
  precioBase: 3.80,
  pasoExcesoMetros: 500,
  incrementoExcesoPorPaso: 0.35
};
let tarifaCarroCalculadaActual = null;

function obtenerConfigTarifaCarroNirgua() {
  const sync = (typeof tarifasTransporte !== 'undefined' && tarifasTransporte && tarifasTransporte.tarifa_carro_nirgua)
    ? tarifasTransporte.tarifa_carro_nirgua
    : {};
  const baseSync = (typeof tarifasTransporte !== 'undefined' && tarifasTransporte && Number(tarifasTransporte.carro_corto) > 0)
    ? Number(tarifasTransporte.carro_corto)
    : TARIFA_CARRO_NIRGUA_LIMITES.precioBase;
  return {
    precioBase: Number(sync.precioBase) || baseSync,
    pasoExcesoMetros: Number(sync.pasoExcesoMetros) || TARIFA_CARRO_NIRGUA_LIMITES.pasoExcesoMetros,
    incrementoExcesoPorPaso: Number(sync.incrementoExcesoPorPaso) || TARIFA_CARRO_NIRGUA_LIMITES.incrementoExcesoPorPaso
  };
}

function calcularRecargoExcesoCarroNirgua(lat, lng, origenCoords = null) {
  const cfg = obtenerConfigTarifaCarroNirgua();
  let metrosFuera = 0;
  if (lat !== null && lng !== null && !isNaN(parseFloat(lat)) && !isNaN(parseFloat(lng))) {
    metrosFuera = Math.max(metrosFuera, calcularMetrosFueraLimitesNirgua(lat, lng));
  }
  if (Array.isArray(origenCoords) && origenCoords.length >= 2) {
    metrosFuera = Math.max(metrosFuera, calcularMetrosFueraLimitesNirgua(origenCoords[0], origenCoords[1]));
  }
  if (metrosFuera <= 0) {
    return { metrosFuera: 0, pasos: 0, recargo: 0 };
  }
  const pasos = Math.ceil(metrosFuera / cfg.pasoExcesoMetros);
  const recargo = Number((pasos * cfg.incrementoExcesoPorPaso).toFixed(2));
  return { metrosFuera, pasos, recargo };
}

function calcularTarifaCarroConLimiteNirgua(distanciaMetros, destinoCoords = null, origenCoords = null) {
  const cfg = obtenerConfigTarifaCarroNirgua();
  let dentroDest = true;
  let dentroOrig = true;

  if (Array.isArray(destinoCoords) && destinoCoords.length >= 2) {
    dentroDest = estaDentroLimitesNirgua(destinoCoords[0], destinoCoords[1]);
  }
  if (Array.isArray(origenCoords) && origenCoords.length >= 2) {
    dentroOrig = estaDentroLimitesNirgua(origenCoords[0], origenCoords[1]);
  }

  const exceso = calcularRecargoExcesoCarroNirgua(
    Array.isArray(destinoCoords) && destinoCoords.length >= 2 ? destinoCoords[0] : null,
    Array.isArray(destinoCoords) && destinoCoords.length >= 2 ? destinoCoords[1] : null,
    origenCoords
  );
  const dentroDeNirgua = dentroDest && dentroOrig && exceso.metrosFuera === 0;
  const metrosCalc = Math.max(0, Math.round(Number(distanciaMetros) || 0));
  const baseUrbana = Number(cfg.precioBase.toFixed(2));
  const total = Number((baseUrbana + exceso.recargo).toFixed(2));

  return {
    total,
    baseUrbana,
    distanciaMetros: metrosCalc,
    dentroDeNirgua,
    exceso
  };
}

function obtenerTarifaDeliveryCliente(lat, lng, distanciaMetros = null) {
  if (estaEnZonaSalom(lat, lng)) {
    return calcularTarifaDelivery({
      dentroDeNirgua: false,
      tarifaZonaFija: (typeof datosSalom !== 'undefined' && datosSalom && datosSalom.properties && typeof datosSalom.properties.tarifa === 'number') ? datosSalom.properties.tarifa : 4.00
    });
  }
  if (lat !== null && lng !== null && !isNaN(parseFloat(lat)) && !isNaN(parseFloat(lng))) {
    const baseOrig = (typeof puntoOrigen !== 'undefined' && Array.isArray(puntoOrigen) && puntoOrigen.length >= 2)
      ? puntoOrigen
      : NIRGUA_CENTRO_COORDS;
    const metros = distanciaMetros !== null && !isNaN(Number(distanciaMetros))
      ? Number(distanciaMetros)
      : calcularDistanciaMetros(baseOrig, [lat, lng]);
    return calcularTarifaConLimiteNirgua(metros, [lat, lng], baseOrig).total;
  }
  return obtenerConfigTarifaNirgua().precioBase;
}

function calcularTarifaDeliveryCheckout(lat, lng, cantProductos = 0) {
  const esDeliveryGratis = cantProductos > 20;
  let tarifaBaseZona = obtenerConfigTarifaNirgua().precioBase;
  let distanciaMetros = 0;
  let dentroDeNirgua = true;
  let metrosFuera = 0;
  let esSalom = false;

  const baseOrig = (typeof puntoOrigen !== 'undefined' && Array.isArray(puntoOrigen) && puntoOrigen.length >= 2)
    ? puntoOrigen
    : NIRGUA_CENTRO_COORDS;
  const latNum = lat !== null && lat !== undefined ? parseFloat(lat) : NaN;
  const lngNum = lng !== null && lng !== undefined ? parseFloat(lng) : NaN;
  const tieneCoords = !isNaN(latNum) && !isNaN(lngNum);

  if (tieneCoords && estaEnZonaSalom(latNum, lngNum)) {
    esSalom = true;
    dentroDeNirgua = false;
    tarifaBaseZona = (typeof datosSalom !== 'undefined' && datosSalom && datosSalom.properties && typeof datosSalom.properties.tarifa === 'number')
      ? datosSalom.properties.tarifa
      : 4.00;
    distanciaMetros = calcularDistanciaMetros(baseOrig, [latNum, lngNum]);
  } else if (tieneCoords) {
    distanciaMetros = calcularDistanciaMetros(baseOrig, [latNum, lngNum]);
    const res = calcularTarifaConLimiteNirgua(distanciaMetros, [latNum, lngNum], baseOrig);
    tarifaBaseZona = res.total;
    dentroDeNirgua = res.dentroDeNirgua;
    metrosFuera = res.exceso.metrosFuera;
  }

  const costoDelivery = esDeliveryGratis ? 0.00 : tarifaBaseZona;
  let etiquetaZona = 'Delivery Nirgua Centro';
  if (esSalom) {
    etiquetaZona = distanciaMetros > 0 ? `Delivery Salom (${formatearDistanciaMetros(distanciaMetros)})` : 'Delivery Zona Salom';
  } else if (metrosFuera > 0) {
    etiquetaZona = `Delivery Fuera Límite (${formatearDistanciaMetros(distanciaMetros)} • +${metrosFuera} m)`;
  } else if (distanciaMetros > 0) {
    etiquetaZona = `Delivery Nirgua (${formatearDistanciaMetros(distanciaMetros)})`;
  }

  return {
    esDeliveryGratis,
    tarifaBaseZona,
    costoDelivery,
    distanciaMetros,
    dentroDeNirgua,
    metrosFuera,
    esSalom,
    etiquetaZona
  };
}


function dibujarLimiteNirguaEnMapa(mapInstance) {
  if (!mapInstance || typeof L === 'undefined') return null;
  if (capaLimiteNirgua && mapInstance.hasLayer(capaLimiteNirgua)) {
    mapInstance.removeLayer(capaLimiteNirgua);
  }
  capaLimiteNirgua = L.geoJSON(PUNTOS_LIMITE_NIRGUA_GEOJSON, {
    style: {
      color: 'transparent',
      weight: 0,
      opacity: 0,
      fillOpacity: 0
    },
    interactive: false
  }).addTo(mapInstance);
  return capaLimiteNirgua;
}


let mapaRuta = null;
let puntoOrigen = [...NIRGUA_CENTRO_COORDS];
let gpsOrigenActivado = false;
let textoOrigenStr = "GPS no activado (toca Activar GPS)";
let origenNombreCliente = "";
let puntoDestino = null;
let textoDestinoStr = "No seleccionado";
let destinoNombreCliente = "";
let lineaTrayecto = null;
let modoSeleccionMapaTransporte = 'destino'; // 'destino' | 'origen'

// ================= ZONA GEOJSON SALOM ($4.00) =================
const datosSalom = {
  "type": "Feature",
  "properties": {
    "zona": "salom",
    "tarifa": 4
  },
  "geometry": {
    "type": "Polygon",
    "coordinates": [[
      [-68.4904228, 10.1797386],
      [-68.4881947, 10.1837206],
      [-68.4798677, 10.180099],
      [-68.4885865, 10.1678513],
      [-68.4960533, 10.1732523],
      [-68.4905675, 10.1797797],
      [-68.4904228, 10.1797386]
    ]]
  }
};

let capaSalom = null;

function estaEnZonaSalom(lat, lng) {
  return estaPuntoEnPoligonoGeoJson(lat, lng, datosSalom.geometry.coordinates[0]);
}

function dibujarZonaSalomEnMapa(mapInstance, centrar = false) {
  if (!mapInstance || typeof L === 'undefined') return null;
  if (capaSalom && mapInstance.hasLayer(capaSalom)) {
    mapInstance.removeLayer(capaSalom);
  }
  capaSalom = L.geoJSON(datosSalom, {
    style: {
      color: '#7C3AED',
      weight: 2,
      dashArray: '5, 5',
      opacity: 0.85,
      fillColor: '#7C3AED',
      fillOpacity: 0.14
    },
    interactive: true,
    onEachFeature: function (feature, layer) {
      if (feature.properties) {
        const nombreZona = feature.properties.zona.toUpperCase();
        const precioDelivery = feature.properties.tarifa;

        layer.bindTooltip(`🌄 Zona ${nombreZona} ($${precioDelivery}.00)`, {
          permanent: false,
          direction: 'center'
        });

        layer.bindPopup(`
          <div style="font-family: 'Plus Jakarta Sans', sans-serif; color: #111;">
            <b>📍 Zona: ${nombreZona}</b><br>
            💰 Tarifa Moto / Delivery: <b>$${precioDelivery}.00</b><br>
            <button type="button" onclick="seleccionarPuntoReferenciaMapa('salom_centro')" style="margin-top:6px;width:100%;background:#7C3AED;color:#fff;border:none;border-radius:8px;padding:5px 8px;font-size:11px;font-weight:700;cursor:pointer;">
              Fijar Salom como Destino
            </button>
          </div>
        `);
      }
    }
  }).addTo(mapInstance);

  if (centrar) {
    mapInstance.fitBounds(capaSalom.getBounds());
  }
  return capaSalom;
}

function seleccionarPuntoReferenciaMapa(idRef) {
  const ref = PUNTOS_RURALES_REALES[idRef];
  if (!ref) return;
  puntoDestino = [ref.lat, ref.lng];
  textoDestinoStr = ref.nombre;
  const inpDest = document.getElementById('inputBuscadorDestino');
  if (inpDest) inpDest.value = ref.nombre;
  if (mapaRuta) {
    fijarMarcadorDestinoMapa(puntoDestino, ref.nombre);
    mapaRuta.setView(puntoDestino, 15);
    trazarLineaRuta();
  }
  actualizarRecapTransporte();
  evaluarRutaSalomNirgua(true);
}
window.seleccionarPuntoReferenciaMapa = seleccionarPuntoReferenciaMapa;

// Detectar si un punto o texto pertenece a Salom (por coordenadas o nombre)
function puntoEsSalom(coords, texto = '') {
  const txtNorm = normalizarTextoSeguro(texto || '');
  if (txtNorm.includes('salom')) return true;
  if (Array.isArray(coords) && coords.length >= 2) {
    return estaEnZonaSalom(coords[0], coords[1]);
  }
  return false;
}

// Obtener tarifa actual de Moto Salom respetando horario nocturno (desde hora_nocturna_inicio, por defecto 22h)
function obtenerTarifaMotoSalomActual() {
  const horaActual = new Date().getHours();
  const horaNocturna = parseInt(tarifasTransporte.hora_nocturna_inicio, 10) || 22;
  const esNoche = horaActual >= horaNocturna || horaActual < 6;
  if (esNoche) {
    return parseFloat(tarifasTransporte.moto_salon_noche) || 8.00;
  }
  return parseFloat(tarifasTransporte.moto_salon) || parseFloat(tarifasTransporte.moto_salon_dia) || 4.00;
}

// Evaluar automáticamente si el viaje es Nirgua <-> Salom (ida o vuelta)
function evaluarRutaSalomNirgua(mostrarAviso = false) {
  if (!puntoOrigen || !puntoDestino) return false;

  const origEsSalom = puntoEsSalom(puntoOrigen, textoOrigenStr);
  const destEsSalom = puntoEsSalom(puntoDestino, textoDestinoStr);

  // Si sale de Nirgua a Salom (orig=false, dest=true) o de Salom a Nirgua (orig=true, dest=false)
  if (origEsSalom !== destEsSalom) {
    const isCarro = tipoTransporteSeleccionado === 'carro';
    const claveSalom = isCarro ? 'carro_salon' : 'moto_salon';
    const motoSalomUsd = obtenerTarifaMotoSalomActual();
    const carroSalomUsd = parseFloat(tarifasTransporte.carro_salon) || 7.50;
    const precioSalom = isCarro ? carroSalomUsd : motoSalomUsd;

    claveTarifaSeleccionada = claveSalom;
    precioTransporte = precioSalom;
    claseCarreraSeleccionada = origEsSalom
      ? (isCarro ? 'Salom ➔ Nirgua (Carro)' : 'Salom ➔ Nirgua (Moto)')
      : (isCarro ? 'Nirgua ➔ Salom (Carro)' : 'Nirgua ➔ Salom (Moto)');

    // Sincronizar también rutaRuralActual por si el usuario pasa al panel rural
    rutaRuralActual = {
      id: 'salom',
      name: origEsSalom ? 'Nirgua (desde Salom)' : 'Salom',
      eta: '14 km • ~18 min',
      motoUsd: motoSalomUsd,
      carroUsd: carroSalomUsd,
      lat: puntoDestino[0],
      lng: puntoDestino[1]
    };

    // Resaltar visualmente la tarjeta de tarifa Salom/Extensa si está en el panel urbano/interurbano
    document.querySelectorAll('.btn-tarifa-unidad').forEach(btn => {
      btn.className = "btn-tarifa-unidad btn-tactil p-2 rounded-xl border border-slate-200 bg-white text-secondary text-center flex flex-col items-center justify-center gap-0.5";
    });
    const btnSel = document.getElementById(`btn-tarifa-${claveSalom}`);
    if (btnSel) {
      btnSel.className = "btn-tarifa-unidad btn-tactil p-2 rounded-xl border-2 border-primary bg-primary/10 text-on-surface text-center flex flex-col items-center justify-center gap-0.5 shadow-sm";
    }

    actualizarUIPreciosTransporte();

    const ctaTitle = document.getElementById('cta-button-text');
    if (ctaTitle) {
      ctaTitle.innerText = origEsSalom
        ? `Solicitar ${isCarro ? 'Carro' : 'Moto'} Salom ➔ Nirgua`
        : `Solicitar ${isCarro ? 'Carro' : 'Moto'} Nirgua ➔ Salom`;
    }

    if (mostrarAviso) {
      mostrarToast(`Tarifa ${claseCarreraSeleccionada}: $${precioSalom.toFixed(2)}`, "Ruta Salom Detectada", "info");
    }
    return true;
  }
  return false;
}


let tipoTransporteSeleccionado = 'moto';
let precioTransporte = 0.70;
let metodoPagoActual = 'Pago Móvil';
let clienteLatActual = null;
let clienteLngActual = null;
let itemsDetectadosActuales = [];
let seccionActual = 'inicio';
let filtroBebidaActual = 'todo';
let filtroViveresActual = 'todos';
let filtroCarnesActual = 'todos';
let filtroComidaActual = 'todo';
let filtroFarmaciaActual = 'todo';
let filtroFerreteriaActual = 'todo';
let filtroPanaderiaActual = 'todo';
let verTodosLocalesComida = false;
let filtroCategoriaLocalActual = 'populares';
let itemPersonalizarActual = null;
let favoritosBebidas = {};
let favoritosLocales = {};
try {
  favoritosBebidas = JSON.parse(localStorage.getItem('pedidosflash_fav_bebidas') || '{}');
} catch (e) {}
try {
  favoritosLocales = JSON.parse(localStorage.getItem('pedidosflash_fav_locales') || '{}');
} catch (e) {}

// ================= TOAST PROFESIONAL =================
let toastTimeout = null;
function mostrarToast(mensaje, titulo = "Pedidos Flash", tipo = "info") {
  const toast = document.getElementById('toast-notificacion');
  const toastTit = document.getElementById('toast-titulo');
  const toastMsj = document.getElementById('toast-mensaje');
  const toastBg = document.getElementById('toast-icono-bg');
  const toastIcon = document.getElementById('toast-icono');

  toastTit.innerText = titulo;
  toastMsj.innerText = mensaje;

  if (tipo === 'success') {
    toastBg.className = "w-8 h-8 rounded-xl bg-accent-emerald/20 text-accent-emerald flex items-center justify-center shrink-0";
    toastIcon.setAttribute('data-lucide', 'check');
  } else if (tipo === 'error') {
    toastBg.className = "w-8 h-8 rounded-xl bg-accent-magenta/20 text-accent-magenta flex items-center justify-center shrink-0";
    toastIcon.setAttribute('data-lucide', 'alert-circle');
  } else {
    toastBg.className = "w-8 h-8 rounded-xl bg-accent-cyan/20 text-accent-cyan flex items-center justify-center shrink-0";
    toastIcon.setAttribute('data-lucide', 'info');
  }
  if (window.lucide) lucide.createIcons();

  toast.classList.remove('opacity-0', 'pointer-events-none', '-translate-y-4');
  toast.classList.add('opacity-100', 'translate-y-0');

  if (navigator.vibrate) navigator.vibrate(30);

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('opacity-100', 'translate-y-0');
    toast.classList.add('opacity-0', 'pointer-events-none', '-translate-y-4');
  }, 3000);
}

// ================= NAVEGACIÓN INFERIOR & PILLS DE FILTRO =================
function actualizarNavActivo(tab) {
  const btnInicio = document.getElementById('nav-btn-inicio');
  const btnCat = document.getElementById('nav-btn-catalogo');
  const btnTrans = document.getElementById('nav-btn-transporte');
  const lblTrans = document.getElementById('nav-lbl-transporte');
  const btnRastreo = document.getElementById('nav-btn-rastreo');

  const reiniciarSalto = (el) => {
    if (!el) return;
    el.classList.remove('pf-nav-jump');
    void el.offsetWidth;
    el.classList.add('pf-nav-jump');
  };

  const resetBtn = (btn) => {
    if (!btn) return;
    btn.classList.remove('is-active', 'pf-nav-jump');
    btn.removeAttribute('aria-current');
    const dot = btn.querySelector('.nav-active-dot');
    if (dot) dot.classList.add('hidden');
    const ic = btn.querySelector('.material-symbols-outlined');
    if (ic) ic.style.fontVariationSettings = "'FILL' 0";
  };

  resetBtn(btnInicio);
  resetBtn(btnCat);
  resetBtn(btnRastreo);

  if (btnTrans) {
    btnTrans.classList.remove('is-active', 'pf-nav-jump');
    btnTrans.removeAttribute('aria-current');
  }
  if (lblTrans) {
    lblTrans.classList.toggle('is-active', tab === 'transporte');
  }

  let objetivo = null;
  if (tab === 'inicio') objetivo = btnInicio;
  if (tab === 'catalogo') objetivo = btnCat;
  if (tab === 'rastreo') objetivo = btnRastreo;

  if (objetivo) {
    objetivo.classList.add('is-active');
    objetivo.setAttribute('aria-current', 'page');
    const dot = objetivo.querySelector('.nav-active-dot');
    if (dot) dot.classList.remove('hidden');
    const ic = objetivo.querySelector('.material-symbols-outlined');
    if (ic) ic.style.fontVariationSettings = "'FILL' 1";
    reiniciarSalto(objetivo);
  } else if (tab === 'transporte' && btnTrans) {
    btnTrans.classList.add('is-active');
    btnTrans.setAttribute('aria-current', 'page');
    reiniciarSalto(btnTrans);
  }
}

function seleccionarFiltroHome(filtro) {
  document.querySelectorAll('.pill-filtro-home').forEach(btn => {
    btn.className = "pill-filtro-home shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-slate-700 text-xs font-semibold border border-slate-200/90 shadow-subtle-card hover:bg-slate-50 hover:text-slate-900 active:scale-95 transition-all group";
  });

  const btnActivo = document.getElementById(`pill-home-${filtro}`);
  if (btnActivo) {
    btnActivo.className = "pill-filtro-home shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B1E36] text-white text-xs font-bold shadow-md shadow-[#0B1E36]/20 active:scale-95 transition-all";
  }

  if (filtro === 'todo') {
    volverAlMenuPrincipal();
  } else {
    cambiarSeccion(filtro);
  }
}
window.seleccionarFiltroHome = seleccionarFiltroHome;

// ================= RENDERIZADO DEL CATÁLOGO & TIENDAS (BAJO DEMANDA ULTRARRÁPIDO) =================
const categoriasRenderizadas = {};
const categoriasSucias = {};
const CATEGORIAS_CATALOGO = ['viveres', 'charcuteria', 'carnes', 'verduras', 'bebidas', 'limpieza', 'farmacia', 'ferreteria', 'panaderia'];
const VIVERES_BATCH_SIZE = 24;
let viveresFiltradosActuales = [];
let viveresMostradosCount = 0;
let viveresObserver = null;
const GENERICO_BATCH_SIZE = 24;
const estadoBatchGenerico = {};

function renderizarCategoriaIndividual(cat) {
  if (cat === 'panaderia') {
    renderizarSeccionPanaderia();
    categoriasRenderizadas[cat] = true;
    return;
  }
  if (cat === 'farmacia') {
    renderizarSeccionFarmacia();
    categoriasRenderizadas[cat] = true;
    return;
  }
  if (cat === 'ferreteria') {
    renderizarSeccionFerreteria();
    categoriasRenderizadas[cat] = true;
    return;
  }
  if (cat === 'bebidas') {
    renderizarSeccionBebidas();
    categoriasRenderizadas[cat] = true;
    return;
  }
  if (cat === 'viveres') {
    renderizarSeccionViveres();
    categoriasRenderizadas[cat] = true;
    return;
  }
  if (cat === 'carnes' || cat === 'charcuteria') {
    renderizarSeccionCarnes();
    categoriasRenderizadas.carnes = true;
    categoriasRenderizadas.charcuteria = true;
    return;
  }
  const sec = document.getElementById(`grid-${cat}`);
  if (sec && productos[cat]) {
    const lista = productos[cat].filter(p => !p.eliminado);
    if (lista.length > GENERICO_BATCH_SIZE) {
      estadoBatchGenerico[cat] = { lista, mostrados: 0 };
      sec.innerHTML = '';
      cargarMasCategoriaGenerica(cat);
    } else {
      sec.innerHTML = lista.map(crearTarjetaProductoHTML).join('');
      if (window.lucide) lucide.createIcons({ root: sec });
    }
    categoriasRenderizadas[cat] = true;
    categoriasSucias[cat] = false;
  }
}

function cargarMasCategoriaGenerica(cat) {
  const sec = document.getElementById(`grid-${cat}`);
  const est = estadoBatchGenerico[cat];
  if (!sec || !est) return;
  const oldBtn = document.getElementById(`btn-mas-${cat}`);
  if (oldBtn) oldBtn.remove();
  const lote = est.lista.slice(est.mostrados, est.mostrados + GENERICO_BATCH_SIZE);
  if (lote.length === 0) return;
  sec.insertAdjacentHTML('beforeend', lote.map(crearTarjetaProductoHTML).join(''));
  est.mostrados += lote.length;
  if (window.lucide) lucide.createIcons({ root: sec });
  const restantes = est.lista.length - est.mostrados;
  if (restantes > 0) {
    sec.insertAdjacentHTML('beforeend', `
      <div id="btn-mas-${cat}" class="col-span-2 py-2 flex justify-center">
        <button type="button" onclick="cargarMasCategoriaGenerica('${cat}')" class="btn-tactil px-5 py-2.5 rounded-full bg-[#0B1B3D] text-white text-xs font-bold shadow-sm">
          Ver más productos (${restantes} restantes)
        </button>
      </div>
    `);
  }
}
window.cargarMasCategoriaGenerica = cargarMasCategoriaGenerica;

// ================= SECCIÓN: FARMACIA & SALUD 24H =================
function crearTarjetaFarmaciaHTML(item) {
  const estaAgotado = item.disponible === false;
  const precioNum = 0;
  const esConsultar = true;
  const meta = typeof obtenerMetadataFarmacia === 'function'
    ? obtenerMetadataFarmacia(item)
    : { sub: 'dolor', marca: 'Farmacia Aliada 24H', desc: 'Despacho seguro en Nirgua', badgeCfg: null };
  const cantEnCarrito = carrito[item.id] ? carrito[item.id].cantidad : 0;

  const badgeHTML = meta.badgeCfg
    ? `<div class="absolute top-2 left-2 z-10">
         <span class="px-2 py-0.5 ${meta.badgeCfg.clase} border text-[9.5px] font-extrabold rounded-md uppercase tracking-wide">${meta.badgeCfg.texto}</span>
       </div>`
    : '';

  const refBs = tasaBCVActual > 0 ? `Ref. ${Math.round(precioNum * tasaBCVActual)} Bs` : 'Pago móvil / Divisas';
  const precioHTML = esConsultar
    ? `<div class="flex flex-col"><span class="text-[12px] font-extrabold text-[#0B1B3D] leading-none">A consultar</span><span class="text-[10px] text-secondary font-medium">Cotiza el chofer</span></div>`
    : `<div class="flex flex-col"><span class="text-[15px] font-extrabold text-[#0B1B3D] leading-none">$${precioNum.toFixed(2)}</span><span class="text-[10px] text-secondary font-medium">${refBs}</span></div>`;

  let controlHTML = '';
  if (estaAgotado) {
    controlHTML = `<span class="bg-rose-50 text-rose-600 font-bold px-2 py-1 rounded-xl text-[9px] border border-rose-200">Agotado</span>`;
  } else if (cantEnCarrito > 0) {
    controlHTML = `
      <div onclick="event.stopPropagation()" class="flex items-center bg-[#F1F3F8] rounded-full p-0.5 shadow-inner">
        <button type="button" onclick="cambiarCantCarrito('${item.id}', -1)" aria-label="Disminuir" class="w-6 h-6 rounded-full bg-white text-[#0B1B3D] flex items-center justify-center shadow-xs active:bg-gray-200">
          <span class="material-symbols-outlined text-[13px] font-bold">remove</span>
        </button>
        <span class="text-[12px] px-2 text-[#0B1B3D] font-bold">${cantEnCarrito}</span>
        <button type="button" onclick="agregarAlCarritoPorId('${item.id}', 1)" aria-label="Aumentar" class="w-6 h-6 rounded-full bg-[#D82D1C] text-white flex items-center justify-center shadow-xs active:scale-95">
          <span class="material-symbols-outlined text-[13px] font-bold">add</span>
        </button>
      </div>`;
  } else {
    controlHTML = `
      <button type="button" onclick="agregarAlCarritoPorId('${item.id}', 1); event.stopPropagation();" aria-label="Agregar al carrito" class="w-8 h-8 rounded-full bg-[#D82D1C] hover:bg-[#B82213] text-white flex items-center justify-center shadow-sm active:scale-90 transition-transform">
        <span class="material-symbols-outlined text-[17px] font-bold">add</span>
      </button>`;
  }

  return `
    <div class="item-producto bg-white p-2.5 rounded-2xl border border-[#ECEEF5] shadow-[0_4px_16px_rgba(11,27,61,0.04)] flex flex-col justify-between relative group hover:shadow-[0_8px_22px_rgba(11,27,61,0.08)] transition-shadow cursor-pointer ${estaAgotado ? 'opacity-70 grayscale-[25%]' : ''}" data-nombre="${normalizarTexto(item.nombre)}" data-sub="${meta.sub}" onclick="puyarProductoAgregar('${item.id}', event)">
      ${badgeHTML}
      <div class="w-full h-28 rounded-xl overflow-hidden bg-[#F4F6FB] flex items-center justify-center mb-2 p-1.5">
        <img src="${item.imagen || 'img/logo.webp'}" loading="lazy" decoding="async" alt="${item.nombre}" class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300" onerror="this.onerror=null; this.src='img/logo.webp';">
      </div>
      <div class="flex flex-col">
        <span class="text-[10px] text-secondary font-semibold uppercase tracking-wider truncate">${meta.marca}</span>
        <h3 class="text-[13px] text-[#0B1B3D] font-bold leading-tight line-clamp-2 mt-0.5">${item.nombre}</h3>
        <span class="text-[11px] text-secondary line-clamp-1 mt-0.5">${meta.desc}</span>
      </div>
      <div class="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between gap-1">
        ${precioHTML}
        ${controlHTML}
      </div>
    </div>
  `;
}

function renderizarSeccionFarmacia() {
  const grid = document.getElementById('grid-farmacia');
  if (!grid || !productos.farmacia) return;

  const activos = productos.farmacia.filter(p => !p.eliminado);
  const countBadge = document.getElementById('far-count-badge');
  if (countBadge) countBadge.innerText = activos.length;

  const inp = document.getElementById('inputBusquedaFarmacia');
  const q = normalizarTexto(inp ? inp.value : '');

  const filtrados = activos.filter(item => {
    const meta = typeof obtenerMetadataFarmacia === 'function' ? obtenerMetadataFarmacia(item) : { sub: 'dolor', marca: '', desc: '' };
    const matchSub = filtroFarmaciaActual === 'todo' || meta.sub === filtroFarmaciaActual;
    const matchBusq = !q || normalizarTexto(item.nombre).includes(q) || normalizarTexto(meta.marca).includes(q) || normalizarTexto(meta.desc).includes(q);
    return matchSub && matchBusq;
  });

  const stockEl = document.getElementById('far-stock-count');
  if (stockEl) stockEl.innerText = `${filtrados.length} ${filtrados.length === 1 ? 'producto' : 'productos'} en stock`;

  if (filtrados.length === 0) {
    grid.innerHTML = `
      <div class="col-span-2 text-center py-10 bg-white rounded-2xl border border-[#ECEEF5] shadow-subtle-card space-y-1.5">
        <span class="material-symbols-outlined text-3xl text-slate-300">local_pharmacy</span>
        <p class="text-xs font-bold text-slate-600">No encontramos ese medicamento</p>
        <p class="text-[10px] text-slate-400">Envíanos tu récipe por WhatsApp y lo conseguimos en 5 min</p>
      </div>`;
  } else {
    grid.innerHTML = filtrados.map(crearTarjetaFarmaciaHTML).join('');
  }
  actualizarBarraCarritoFarmacia();
}

function seleccionarFiltroFarmacia(sub) {
  filtroFarmaciaActual = sub || 'todo';
  document.querySelectorAll('.pill-farmacia').forEach(btn => {
    btn.className = "pill-farmacia shrink-0 px-3.5 py-2 bg-white border border-[#E5E9F2] text-secondary hover:text-[#0B1B3D] rounded-full text-[12px] font-medium tracking-tight flex items-center gap-1.5 active:scale-95 transition-all";
  });
  const btnAct = document.getElementById(`pill-far-${filtroFarmaciaActual}`);
  if (btnAct) {
    btnAct.className = "pill-farmacia shrink-0 px-3.5 py-2 bg-[#0B1B3D] text-white rounded-full text-[12px] font-semibold tracking-tight shadow-sm flex items-center gap-1.5 active:scale-95 transition-all";
  }
  renderizarSeccionFarmacia();
}
window.seleccionarFiltroFarmacia = seleccionarFiltroFarmacia;

function filtrarFarmacia() {
  renderizarSeccionFarmacia();
}
window.filtrarFarmacia = filtrarFarmacia;

function actualizarBarraCarritoFarmacia() {
  const barra = document.getElementById('farmacia-barra-carrito');
  const dot = document.getElementById('farmacia-header-dot');
  const { total, cant } = calcularTotal();

  if (dot) dot.classList.toggle('hidden', cant === 0);
  if (!barra) return;

  if (seccionActual === 'farmacia' && cant > 0) {
    barra.classList.remove('hidden');
    const bEl = document.getElementById('farmacia-cart-badge');
    const cEl = document.getElementById('farmacia-cart-count');
    const tEl = document.getElementById('farmacia-cart-total');
    const bsEl = document.getElementById('farmacia-cart-bs');
    if (bEl) bEl.innerText = cant;
    if (cEl) cEl.innerText = `${cant} ${cant === 1 ? 'artículo' : 'artículos'} • Farmacia 24H`;
    if (tEl) tEl.innerText = total > 0 ? `$${total.toFixed(2)}` : 'Por consultar';
    if (bsEl) bsEl.innerText = (total > 0 && tasaBCVActual > 0) ? `(${Math.round(total * tasaBCVActual)} Bs)` : '';
  } else {
    barra.classList.add('hidden');
  }
}

// ================= SECCIÓN: FERRETERÍA & CONSTRUCCIÓN =================
function crearTarjetaFerreteriaHTML(item) {
  const estaAgotado = item.disponible === false;
  const precioNum = 0;
  const esConsultar = true;
  const meta = typeof obtenerMetadataFerreteria === 'function'
    ? obtenerMetadataFerreteria(item)
    : { sub: 'herramientas', marca: 'Ferretería Central', desc: 'Entrega inmediata en Nirgua', badgeCfg: null };
  const cantEnCarrito = carrito[item.id] ? carrito[item.id].cantidad : 0;

  const badgeHTML = meta.badgeCfg
    ? `<span class="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-md ${meta.badgeCfg.clase} text-[9.5px] font-bold shadow-sm uppercase">${meta.badgeCfg.texto}</span>`
    : '';

  const refBs = tasaBCVActual > 0 ? `Ref. ${Math.round(precioNum * tasaBCVActual)} Bs` : 'Pago móvil / Divisas';
  const precioHTML = esConsultar
    ? `<div class="flex flex-col"><span class="text-[12px] font-extrabold text-[#0B1B3D] leading-none">A consultar</span><span class="text-[10px] text-secondary font-medium">Cotiza el chofer</span></div>`
    : `<div class="flex flex-col"><span class="text-sm font-extrabold text-[#0B1B3D] leading-none">$${precioNum.toFixed(2)}</span><span class="text-[10px] text-secondary font-medium">${refBs}</span></div>`;

  let controlHTML = '';
  if (estaAgotado) {
    controlHTML = `<span class="bg-rose-50 text-rose-600 font-bold px-2 py-1 rounded-xl text-[9px] border border-rose-200">Agotado</span>`;
  } else if (cantEnCarrito > 0) {
    controlHTML = `
      <div onclick="event.stopPropagation()" class="flex items-center bg-[#E7E8EE] rounded-full p-0.5 shadow-sm">
        <button type="button" onclick="cambiarCantCarrito('${item.id}', -1)" aria-label="Disminuir" class="w-7 h-7 rounded-full bg-white text-[#0B1B3D] font-bold flex items-center justify-center active:scale-95">-</button>
        <span class="px-2 text-xs text-[#0B1B3D] font-bold">${cantEnCarrito}</span>
        <button type="button" onclick="agregarAlCarritoPorId('${item.id}', 1)" aria-label="Aumentar" class="w-7 h-7 rounded-full bg-[#D82D1C] text-white font-bold flex items-center justify-center active:scale-95">+</button>
      </div>`;
  } else {
    controlHTML = `
      <button type="button" onclick="agregarAlCarritoPorId('${item.id}', 1); event.stopPropagation();" aria-label="Agregar" class="w-9 h-9 rounded-full bg-[#D82D1C] hover:bg-[#B82213] text-white flex items-center justify-center shadow-md active:scale-90 transition-transform">
        <span class="material-symbols-outlined text-[20px]">add</span>
      </button>`;
  }

  return `
    <article class="item-producto bg-white rounded-2xl p-3 flex flex-col justify-between shadow-sm border border-[#EEF2F6] relative group cursor-pointer ${estaAgotado ? 'opacity-70 grayscale-[25%]' : ''}" data-nombre="${normalizarTexto(item.nombre)}" data-sub="${meta.sub}" onclick="puyarProductoAgregar('${item.id}', event)">
      ${badgeHTML}
      <div class="w-full h-32 rounded-xl bg-[#F3F3F9] overflow-hidden relative mb-2.5 flex items-center justify-center p-1.5">
        <img src="${item.imagen || 'img/ferreteria.webp'}" loading="lazy" decoding="async" alt="${item.nombre}" class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300" onerror="this.onerror=null; this.src='img/logo.webp';">
      </div>
      <div>
        <span class="text-[10px] text-[#D82D1C] uppercase font-bold tracking-wider block truncate">${meta.marca}</span>
        <h2 class="text-[13px] font-bold text-[#191c20] line-clamp-2 mt-0.5 leading-tight">${item.nombre}</h2>
        <p class="text-[11px] text-secondary line-clamp-1 mt-0.5">${meta.desc}</p>
      </div>
      <div class="flex items-center justify-between mt-3 pt-2 border-t border-slate-100 gap-1">
        ${precioHTML}
        ${controlHTML}
      </div>
    </article>
  `;
}

function renderizarSeccionFerreteria() {
  const grid = document.getElementById('grid-ferreteria');
  if (!grid || !productos.ferreteria) return;

  const activos = productos.ferreteria.filter(p => !p.eliminado);
  const countLbl = document.getElementById('fer-count-lbl');
  if (countLbl) countLbl.innerText = `Todos (${activos.length})`;

  const inp = document.getElementById('inputBusquedaFerreteria');
  const q = normalizarTexto(inp ? inp.value : '');

  const filtrados = activos.filter(item => {
    const meta = typeof obtenerMetadataFerreteria === 'function' ? obtenerMetadataFerreteria(item) : { sub: 'herramientas', marca: '', desc: '' };
    const matchSub = filtroFerreteriaActual === 'todo' || meta.sub === filtroFerreteriaActual;
    const matchBusq = !q || normalizarTexto(item.nombre).includes(q) || normalizarTexto(meta.marca).includes(q) || normalizarTexto(meta.desc).includes(q);
    return matchSub && matchBusq;
  });

  if (filtrados.length === 0) {
    grid.innerHTML = `
      <div class="col-span-2 text-center py-10 bg-white rounded-2xl border border-[#EEF2F6] shadow-subtle-card space-y-1.5">
        <span class="material-symbols-outlined text-3xl text-slate-300">construction</span>
        <p class="text-xs font-bold text-slate-600">No encontramos ese material</p>
        <p class="text-[10px] text-slate-400">Consulta al Ferretero Flash por WhatsApp</p>
      </div>`;
  } else {
    grid.innerHTML = filtrados.map(crearTarjetaFerreteriaHTML).join('');
  }
  actualizarBarraCarritoFerreteria();
}

function seleccionarFiltroFerreteria(sub) {
  filtroFerreteriaActual = sub || 'todo';
  document.querySelectorAll('.pill-ferreteria').forEach(btn => {
    btn.className = "pill-ferreteria shrink-0 px-3.5 py-2 rounded-full bg-white border border-gray-200/80 text-secondary text-xs font-semibold shadow-sm flex items-center gap-1.5 active:scale-95 transition-all";
  });
  const btnAct = document.getElementById(`pill-fer-${filtroFerreteriaActual}`);
  if (btnAct) {
    btnAct.className = "pill-ferreteria shrink-0 px-4 py-2 rounded-full bg-[#0B1B3D] text-white text-xs font-bold shadow-sm flex items-center gap-1.5 active:scale-95 transition-all";
  }
  renderizarSeccionFerreteria();
}
window.seleccionarFiltroFerreteria = seleccionarFiltroFerreteria;

function filtrarFerreteria() {
  renderizarSeccionFerreteria();
}
window.filtrarFerreteria = filtrarFerreteria;

function actualizarBarraCarritoFerreteria() {
  const barra = document.getElementById('ferreteria-barra-carrito');
  const dot = document.getElementById('ferreteria-header-dot');
  const { total, cant } = calcularTotal();

  if (dot) dot.classList.toggle('hidden', cant === 0);
  if (!barra) return;

  if (seccionActual === 'ferreteria' && cant > 0) {
    barra.classList.remove('hidden');
    const bEl = document.getElementById('ferreteria-cart-badge');
    const cEl = document.getElementById('ferreteria-cart-count');
    const tEl = document.getElementById('ferreteria-cart-total');
    const bsEl = document.getElementById('ferreteria-cart-bs');
    if (bEl) bEl.innerText = cant;
    if (cEl) cEl.innerText = `${cant} ${cant === 1 ? 'material' : 'materiales'} • Ferretería Central`;
    if (tEl) tEl.innerText = total > 0 ? `$${total.toFixed(2)}` : 'Por consultar';
    if (bsEl) bsEl.innerText = (total > 0 && tasaBCVActual > 0) ? `Ref. ${Math.round(total * tasaBCVActual)} Bs` : '';
  } else {
    barra.classList.add('hidden');
  }
}

// ================= SECCIÓN: PANADERÍA & PASTELERÍA =================
function crearTarjetaPanaderiaHTML(item) {
  const estaAgotado = item.disponible === false;
  const meta = typeof obtenerMetadataPanaderia === 'function'
    ? obtenerMetadataPanaderia(item)
    : { sub: 'panes', marca: 'Panadería Artesanal', desc: 'Recién horneado en Nirgua', badgeCfg: null };
  const esPanSinPrecio = meta.sub === 'panes' || (parseFloat(item.precioBase) || 0) <= 0;
  const precioNum = esPanSinPrecio ? 0 : (parseFloat(item.precioBase) || 0);
  const esConsultar = esPanSinPrecio;
  const cantEnCarrito = carrito[item.id] ? carrito[item.id].cantidad : 0;

  const badgeHTML = meta.badgeCfg
    ? `<span class="absolute top-2 left-2 px-2.5 py-0.5 rounded-full ${meta.badgeCfg.clase} font-bold text-[10px] tracking-wide shadow-sm flex items-center gap-1">
         <span class="material-symbols-outlined text-[11px]">${meta.badgeCfg.icon}</span> ${meta.badgeCfg.texto}
       </span>`
    : '';

  const refBs = tasaBCVActual > 0 ? `Ref. ${Math.round(precioNum * tasaBCVActual)} Bs` : 'Recién horneado';
  const precioHTML = esConsultar
    ? `<div class="min-w-0"><p class="text-[12px] font-extrabold text-[#0B1E36] leading-none">A consultar</p><p class="text-[10px] font-medium text-slate-400 truncate mt-0.5">Cotiza el chofer</p></div>`
    : `<div class="min-w-0"><p class="text-[16px] font-extrabold text-[#0B1E36] leading-none">$${precioNum.toFixed(2)}</p><p class="text-[11px] font-medium text-slate-400 truncate mt-0.5">${refBs}</p></div>`;

  let controlHTML = '';
  if (estaAgotado) {
    controlHTML = `<span class="bg-rose-50 text-rose-600 font-bold px-2 py-1 rounded-xl text-[9px] border border-rose-200">Agotado</span>`;
  } else if (cantEnCarrito > 0) {
    controlHTML = `
      <div onclick="event.stopPropagation()" class="flex items-center bg-[#D82D1C]/10 border border-[#D82D1C]/30 rounded-full px-1 py-1 gap-1.5 shadow-sm shrink-0">
        <button type="button" onclick="cambiarCantCarrito('${item.id}', -1)" aria-label="Disminuir" class="w-6 h-6 flex items-center justify-center rounded-full bg-[#D82D1C] text-white shadow-sm active:scale-90 transition-transform">
          <span class="material-symbols-outlined text-[13px]">remove</span>
        </button>
        <span class="text-[12px] font-bold text-[#0B1E36] px-1">${cantEnCarrito}</span>
        <button type="button" onclick="agregarAlCarritoPorId('${item.id}', 1)" aria-label="Aumentar" class="w-6 h-6 flex items-center justify-center rounded-full bg-[#D82D1C] text-white shadow-sm active:scale-90 transition-transform">
          <span class="material-symbols-outlined text-[13px]">add</span>
        </button>
      </div>`;
  } else {
    controlHTML = `
      <button type="button" onclick="agregarAlCarritoPorId('${item.id}', 1); event.stopPropagation();" aria-label="Agregar" class="w-8 h-8 rounded-full bg-[#D82D1C] text-white flex items-center justify-center shadow-md hover:bg-[#B82213] active:scale-90 transition-transform shrink-0">
        <span class="material-symbols-outlined text-[18px]">add</span>
      </button>`;
  }

  return `
    <article class="item-producto w-full bg-white rounded-2xl p-3 shadow-sm border border-slate-100/90 flex flex-col justify-between transition-all hover:shadow-md cursor-pointer ${estaAgotado ? 'opacity-70 grayscale-[25%]' : ''}" data-nombre="${normalizarTexto(item.nombre)}" data-sub="${meta.sub}" onclick="puyarProductoAgregar('${item.id}', event)">
      <div>
        <div class="relative w-full h-28 rounded-xl overflow-hidden bg-slate-100 mb-2.5 flex items-center justify-center p-1">
          <img alt="${item.nombre}" loading="lazy" decoding="async" class="w-full h-full object-contain transition-transform duration-300 hover:scale-105" src="${item.imagen || 'img/pan.webp'}" onerror="this.onerror=null; this.src='img/logo.webp';">
          ${badgeHTML}
        </div>
        <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">${meta.marca}</p>
        <h3 class="text-[14px] font-bold text-slate-800 line-clamp-2 mt-0.5 leading-snug">${item.nombre}</h3>
        <p class="text-[12px] text-slate-500 truncate mt-0.5">${meta.desc}</p>
      </div>
      <div class="flex items-end justify-between mt-3 gap-1">
        ${precioHTML}
        ${controlHTML}
      </div>
    </article>
  `;
}

function renderizarSeccionPanaderia() {
  const grid = document.getElementById('grid-panaderia-panamericana');
  if (!grid || !productos.panaderia) return;

  const inp = document.getElementById('inputBusquedaPanaderia');
  const q = normalizarTexto(inp ? inp.value : '');

  const filtrados = productos.panaderia.filter(item => {
    if (item.eliminado) return false;
    const meta = typeof obtenerMetadataPanaderia === 'function' ? obtenerMetadataPanaderia(item) : { sub: 'panes', marca: '', desc: '' };
    const matchSub = filtroPanaderiaActual === 'todo' || meta.sub === filtroPanaderiaActual;
    const matchBusq = !q || normalizarTexto(item.nombre).includes(q) || normalizarTexto(meta.marca).includes(q) || normalizarTexto(meta.desc).includes(q);
    return matchSub && matchBusq;
  });

  if (filtrados.length === 0) {
    grid.innerHTML = `
      <div class="col-span-2 text-center py-10 bg-white rounded-2xl border border-slate-100 shadow-subtle-card space-y-1.5">
        <span class="material-symbols-outlined text-3xl text-slate-300">bakery_dining</span>
        <p class="text-xs font-bold text-slate-600">No encontramos ese producto de panadería</p>
      </div>`;
  } else {
    grid.innerHTML = filtrados.map(crearTarjetaPanaderiaHTML).join('');
  }
  actualizarBarraCarritoPanaderia();
}

function seleccionarFiltroPanaderia(sub) {
  filtroPanaderiaActual = sub || 'todo';
  document.querySelectorAll('.pill-pan').forEach(btn => {
    btn.className = "pill-pan shrink-0 px-3.5 py-2 rounded-full bg-white text-slate-700 font-semibold text-xs border border-slate-200/90 shadow-sm transition-all active:scale-95 hover:bg-slate-50 flex items-center gap-1.5";
  });
  const btnAct = document.getElementById(`pill-pan-${filtroPanaderiaActual}`);
  if (btnAct) {
    btnAct.className = "pill-pan shrink-0 px-4 py-2 rounded-full bg-[#0B1E36] text-white font-bold text-xs shadow-sm transition-all active:scale-95 border border-[#0B1E36] flex items-center justify-center";
  }
  renderizarSeccionPanaderia();
}
window.seleccionarFiltroPanaderia = seleccionarFiltroPanaderia;

function filtrarPanaderia() {
  renderizarSeccionPanaderia();
}
window.filtrarPanaderia = filtrarPanaderia;

function actualizarBarraCarritoPanaderia() {
  const barra = document.getElementById('panaderia-barra-carrito');
  const dot = document.getElementById('panaderia-header-dot');
  const { total, cant } = calcularTotal();

  if (dot) dot.classList.toggle('hidden', cant === 0);
  if (!barra) return;

  if (seccionActual === 'panaderia' && cant > 0) {
    barra.classList.remove('hidden');
    const bEl = document.getElementById('panaderia-cart-badge');
    const cEl = document.getElementById('panaderia-cart-count');
    const rEl = document.getElementById('panaderia-cart-resumen');
    if (bEl) bEl.innerText = cant;
    if (cEl) cEl.innerHTML = `${cant} en pedido • <span id="panaderia-cart-total" class="text-[#FF4B3A] font-extrabold">$${total.toFixed(2)}</span>`;
    if (rEl) {
      const nombres = Object.values(carrito).slice(0, 2).map(i => `${i.cantidad > 1 ? i.cantidad + 'x ' : ''}${i.nombre.split(' ').slice(0, 2).join(' ')}`).join(' + ');
      rEl.innerText = `${nombres}${Object.keys(carrito).length > 2 ? '...' : ''} • Pago al recibir`;
    }
  } else {
    barra.classList.add('hidden');
  }
}

function crearTarjetaBebidaHTML(item) {
  const estaAgotado = item.disponible === false;
  const precioNum = parseFloat(item.precioBase) || 0;
  const esConsultar = precioNum <= 0;
  const meta = typeof obtenerMetadataBebida === 'function'
    ? obtenerMetadataBebida(item)
    : { sub: 'refrescos', marca: 'Bebidas Flash', colorMarca: 'text-[#0B1E36]', desc: 'Entrega fría en Nirgua', badgeCfg: null };
  const cantEnCarrito = carrito[item.id] ? carrito[item.id].cantidad : 0;
  const esFav = !!favoritosBebidas[item.id];

  const badgeHTML = meta.badgeCfg
    ? `<div class="absolute top-2.5 left-2.5 z-10 flex items-center gap-1 ${meta.badgeCfg.clase} font-extrabold text-[9px] px-2 py-0.5 rounded-full shadow-sm">
         <span class="material-symbols-outlined text-[11px]">${meta.badgeCfg.icon}</span>
         <span>${meta.badgeCfg.texto}</span>
       </div>`
    : '';

  const precioHTML = esConsultar
    ? `<div>
         <span class="text-xs font-extrabold text-[#0B1E36] tracking-tight">Consultar</span>
         <span class="block text-[9px] font-semibold text-slate-400">Precio en tienda</span>
       </div>`
    : `<div>
         <span class="text-sm font-extrabold text-[#0B1E36] tracking-tight">$${precioNum.toFixed(2)}</span>
         <span class="block text-[9px] font-semibold text-slate-400">${tasaBCVActual > 0 ? `Ref. ${Math.round(precioNum * tasaBCVActual)} Bs` : 'Pago móvil / Divisas'}</span>
       </div>`;

  let controlHTML = '';
  if (estaAgotado) {
    controlHTML = `<span class="bg-rose-50 text-rose-600 font-bold px-2 py-1 rounded-xl text-[9px] border border-rose-200">Agotado</span>`;
  } else if (cantEnCarrito > 0) {
    controlHTML = `
      <div onclick="event.stopPropagation()" class="flex items-center bg-[#D82D1C] text-white rounded-xl shadow-sm px-1.5 py-1 gap-1.5">
        <button type="button" onclick="cambiarCantCarrito('${item.id}', -1)" aria-label="Disminuir cantidad" class="w-5 h-5 flex items-center justify-center rounded-lg hover:bg-black/10 active:scale-90 transition-transform">
          <span class="material-symbols-outlined text-[13px] font-bold">remove</span>
        </button>
        <span class="text-xs font-black min-w-[12px] text-center">${cantEnCarrito}</span>
        <button type="button" onclick="agregarAlCarritoPorId('${item.id}', 1)" aria-label="Aumentar cantidad" class="w-5 h-5 flex items-center justify-center rounded-lg hover:bg-black/10 active:scale-90 transition-transform">
          <span class="material-symbols-outlined text-[13px] font-bold">add</span>
        </button>
      </div>`;
  } else {
    controlHTML = `
      <button type="button" onclick="agregarAlCarritoPorId('${item.id}', 1); event.stopPropagation();" aria-label="Agregar ${item.nombre} al carrito" class="w-8 h-8 rounded-xl bg-slate-100 hover:bg-[#D82D1C] hover:text-white text-slate-800 flex items-center justify-center active:scale-90 transition-all shadow-sm">
        <span class="material-symbols-outlined text-[18px]">add</span>
      </button>`;
  }

  return `
    <div class="item-producto bg-white rounded-2xl p-3 flex flex-col justify-between shadow-subtle-card relative group hover:shadow-hover-card transition-shadow border border-[#EEF2F6] ${estaAgotado ? 'opacity-70 grayscale-[25%]' : ''}" data-nombre="${normalizarTexto(item.nombre)}" data-sub="${meta.sub}">
      ${badgeHTML}
      <button type="button" onclick="toggleFavoritoBebida('${item.id}', event)" aria-label="Favorito" class="absolute top-2.5 right-2.5 z-10 w-6 h-6 rounded-full bg-white/90 backdrop-blur flex items-center justify-center ${esFav ? 'text-[#D82D1C]' : 'text-slate-500 hover:text-[#D82D1C]'} shadow-sm transition-colors">
        <span class="material-symbols-outlined text-[14px]" style="font-variation-settings: 'FILL' ${esFav ? 1 : 0};">favorite</span>
      </button>
      <div onclick="puyarProductoAgregar('${item.id}', event)" class="cursor-pointer">
        <div class="w-full h-32 rounded-xl bg-slate-50 flex items-center justify-center overflow-hidden mb-2.5 p-1.5 relative">
          <img src="${item.imagen || 'img/logo.webp'}" loading="lazy" decoding="async" alt="${item.nombre}" class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300" onerror="this.onerror=null; this.src='img/logo.webp';">
        </div>
        <div class="space-y-0.5">
          <span class="text-[10px] font-bold uppercase tracking-wider ${meta.colorMarca} block truncate">${meta.marca}</span>
          <h3 class="text-xs font-extrabold text-slate-900 leading-snug line-clamp-2">${item.nombre}</h3>
          <p class="text-[10px] text-slate-500 font-medium truncate">${meta.desc}</p>
        </div>
      </div>
      <div class="pt-3 flex items-center justify-between gap-1.5">
        ${precioHTML}
        ${controlHTML}
      </div>
    </div>
  `;
}

function renderizarSeccionBebidas() {
  const grid = document.getElementById('grid-bebidas');
  if (!grid || !productos.bebidas) return;

  const inpBusq = document.getElementById('inputBusquedaBebidas');
  const q = normalizarTexto(inpBusq ? inpBusq.value : '');
  const filtrados = productos.bebidas.filter(item => {
    if (item.eliminado) return false;
    const meta = typeof obtenerMetadataBebida === 'function' ? obtenerMetadataBebida(item) : { sub: 'refrescos', marca: '' };
    const matchSub = filtroBebidaActual === 'todo' || meta.sub === filtroBebidaActual;
    const matchBusq = !q || normalizarTexto(item.nombre).includes(q) || normalizarTexto(meta.marca).includes(q);
    return matchSub && matchBusq;
  });

  if (filtrados.length === 0) {
    grid.innerHTML = `
      <div class="col-span-2 text-center py-10 bg-white rounded-2xl border border-[#EEF2F6] shadow-subtle-card space-y-1.5">
        <span class="material-symbols-outlined text-3xl text-slate-300">local_bar</span>
        <p class="text-xs font-bold text-slate-600">No encontramos esa bebida</p>
        <p class="text-[10px] text-slate-400">Prueba con otro nombre o pídelo personalizado</p>
      </div>
    `;
  } else {
    grid.innerHTML = filtrados.map(crearTarjetaBebidaHTML).join('');
  }
  actualizarBarraCarritoBebidas();
}

function seleccionarFiltroBebidas(sub) {
  filtroBebidaActual = sub;
  document.querySelectorAll('.pill-bebida').forEach(btn => {
    btn.className = "pill-bebida shrink-0 px-3.5 py-2 rounded-2xl text-xs font-semibold bg-white text-slate-700 shadow-subtle-card hover:text-[#FF4B3A] flex items-center gap-1.5 active:scale-95 transition-transform";
    const ic = btn.querySelector('.material-symbols-outlined');
    if (ic) ic.style.fontVariationSettings = "'FILL' 0";
  });
  const btnAct = document.getElementById(`pill-bebida-${sub}`);
  if (btnAct) {
    btnAct.className = "pill-bebida shrink-0 px-4 py-2 rounded-2xl text-xs font-bold bg-[#0B1E36] text-white shadow-sm flex items-center gap-1.5 active:scale-95 transition-transform";
    const ic = btnAct.querySelector('.material-symbols-outlined');
    if (ic) ic.style.fontVariationSettings = "'FILL' 1";
  }
  renderizarSeccionBebidas();
}
window.seleccionarFiltroBebidas = seleccionarFiltroBebidas;

function filtrarBebidas() {
  renderizarSeccionBebidas();
}
window.filtrarBebidas = filtrarBebidas;

function toggleFavoritoBebida(id, event) {
  if (event) event.stopPropagation();
  if (favoritosBebidas[id]) delete favoritosBebidas[id];
  else favoritosBebidas[id] = true;
  try {
    localStorage.setItem('pedidosflash_fav_bebidas', JSON.stringify(favoritosBebidas));
  } catch (e) {}
  renderizarSeccionBebidas();
}
window.toggleFavoritoBebida = toggleFavoritoBebida;

function actualizarBarraCarritoBebidas() {
  const barra = document.getElementById('bebidas-barra-carrito');
  if (!barra) return;
  const { total, cant } = calcularTotal();

  if (seccionActual === 'bebidas' && cant > 0) {
    barra.classList.remove('hidden');
    const txtCant = document.getElementById('bebidas-cart-count');
    const txtTotal = document.getElementById('bebidas-cart-total');
    const txtRes = document.getElementById('bebidas-cart-resumen');
    if (txtCant) txtCant.innerText = `${cant} ${cant === 1 ? 'producto' : 'productos'} en pedido`;
    if (txtTotal) txtTotal.innerText = `$${total.toFixed(2)}`;
    if (txtRes) {
      const nombres = Object.values(carrito).slice(0, 2).map(i => i.nombre).join(' + ');
      txtRes.innerText = `${nombres}${Object.keys(carrito).length > 2 ? '...' : ''} • Pago móvil / Divisas`;
    }
  } else {
    barra.classList.add('hidden');
  }
}

function crearTarjetaViveresHTML(item) {
  const estaAgotado = item.disponible === false;
  const precioNum = parseFloat(item.precioBase) || 0;
  const esConsultar = precioNum <= 0;
  const meta = typeof obtenerMetadataViveres === 'function'
    ? obtenerMetadataViveres(item)
    : { grupo: 'harinas_granos', etiqueta: 'VÍVERES', presentacion: 'Unidad', badgeCfg: null };
  const cantEnCarrito = carrito[item.id] ? carrito[item.id].cantidad : 0;

  const badgeHTML = meta.badgeCfg
    ? `<span class="absolute top-2 left-2 z-10 text-[9px] font-bold px-2 py-0.5 rounded-full border ${meta.badgeCfg.clase}">
         ${meta.badgeCfg.texto}
       </span>`
    : '';

  const precioHTML = esConsultar
    ? `<span class="text-[11px] font-extrabold text-[#0B1B3D]">A consultar</span>`
    : `<span class="text-sm font-extrabold text-[#0B1B3D]">$${precioNum.toFixed(2)}</span>`;

  let controlHTML = '';
  if (estaAgotado) {
    controlHTML = `<span class="text-[9px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">Agotado</span>`;
  } else if (cantEnCarrito > 0) {
    controlHTML = `
      <div onclick="event.stopPropagation()" class="flex items-center bg-[#D82D1C] text-white rounded-full shadow-sm px-1.5 py-0.5 gap-1.5">
        <button type="button" onclick="cambiarCantCarrito('${item.id}', -1)" aria-label="Disminuir cantidad" class="w-5 h-5 flex items-center justify-center rounded-full hover:bg-black/10 active:scale-90 transition">
          <i class="ph-bold ph-minus text-[10px]"></i>
        </button>
        <span class="text-[11px] font-black min-w-[10px] text-center">${cantEnCarrito}</span>
        <button type="button" onclick="agregarAlCarritoPorId('${item.id}', 1)" aria-label="Aumentar cantidad" class="w-5 h-5 flex items-center justify-center rounded-full hover:bg-black/10 active:scale-90 transition">
          <i class="ph-bold ph-plus text-[10px]"></i>
        </button>
      </div>`;
  } else {
    controlHTML = `
      <button type="button" onclick="agregarAlCarritoPorId('${item.id}', 1); event.stopPropagation();" aria-label="Añadir ${item.nombre}" class="w-7 h-7 rounded-full bg-[#D82D1C] text-white flex items-center justify-center active:scale-90 hover:bg-[#B82213] transition shadow-sm">
        <i class="ph-bold ph-plus text-xs"></i>
      </button>`;
  }

  const imgSrc = _normImgWebp(item.imagen || 'img/logo.webp', 'img/logo.webp');
  const nombreNorm = item._nombreNorm || normalizarTexto(item.nombre);
  return `
    <article class="item-producto bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex flex-col justify-between relative cursor-pointer ${estaAgotado ? 'opacity-70' : ''}" data-id="${item.id}" data-nombre="${nombreNorm}" data-sub="${meta.grupo}" onclick="puyarProductoAgregar('${item.id}', event)">
      ${badgeHTML}
      <div class="w-full h-28 bg-slate-50 rounded-xl mb-2 flex items-center justify-center p-2 overflow-hidden">
        <img src="${imgSrc}" loading="lazy" decoding="async" fetchpriority="low" alt="${item.nombre}" class="object-contain h-full w-full rounded-lg" onerror="this.onerror=null; this.src='img/logo.webp';">
      </div>
      <div class="flex-1 flex flex-col justify-between">
        <div>
          <span class="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block truncate">${meta.etiqueta}</span>
          <h3 class="text-xs font-bold text-slate-800 line-clamp-2 leading-tight mt-0.5">${item.nombre}</h3>
          <span class="text-[11px] text-slate-500 font-medium block mt-0.5">${meta.presentacion}</span>
        </div>
        <div class="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-100">
          ${precioHTML}
          <div class="pf-ctrl-slot" data-ctrl-id="${item.id}">${controlHTML}</div>
        </div>
      </div>
    </article>
  `;
}

function generarControlTarjetaViveres(item) {
  if (!item) return '';
  if (item.disponible === false) {
    return `<span class="text-[9px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">Agotado</span>`;
  }
  const cantEnCarrito = carrito[item.id] ? carrito[item.id].cantidad : 0;
  if (cantEnCarrito > 0) {
    return `
      <div onclick="event.stopPropagation()" class="flex items-center bg-[#D82D1C] text-white rounded-full shadow-sm px-1.5 py-0.5 gap-1.5">
        <button type="button" onclick="cambiarCantCarrito('${item.id}', -1)" aria-label="Disminuir cantidad" class="w-5 h-5 flex items-center justify-center rounded-full hover:bg-black/10 active:scale-90 transition">
          <i class="ph-bold ph-minus text-[10px]"></i>
        </button>
        <span class="text-[11px] font-black min-w-[10px] text-center">${cantEnCarrito}</span>
        <button type="button" onclick="agregarAlCarritoPorId('${item.id}', 1)" aria-label="Aumentar cantidad" class="w-5 h-5 flex items-center justify-center rounded-full hover:bg-black/10 active:scale-90 transition">
          <i class="ph-bold ph-plus text-[10px]"></i>
        </button>
      </div>`;
  }
  return `
    <button type="button" onclick="agregarAlCarritoPorId('${item.id}', 1); event.stopPropagation();" aria-label="Añadir ${item.nombre}" class="w-7 h-7 rounded-full bg-[#D82D1C] text-white flex items-center justify-center active:scale-90 hover:bg-[#B82213] transition shadow-sm">
      <i class="ph-bold ph-plus text-xs"></i>
    </button>`;
}

function sincronizarControlesViveresEnPantalla(idEspecifico = null) {
  const grid = document.getElementById('grid-viveres');
  if (!grid) return;
  if (idEspecifico) {
    const slot = grid.querySelector(`.pf-ctrl-slot[data-ctrl-id="${idEspecifico}"]`);
    if (slot && mapaProductos[idEspecifico]) {
      slot.innerHTML = generarControlTarjetaViveres(mapaProductos[idEspecifico]);
    }
    return;
  }
  grid.querySelectorAll('.pf-ctrl-slot[data-ctrl-id]').forEach(slot => {
    const pid = slot.getAttribute('data-ctrl-id');
    if (pid && mapaProductos[pid]) {
      slot.innerHTML = generarControlTarjetaViveres(mapaProductos[pid]);
    }
  });
}

function desconectarObserverViveres() {
  if (viveresObserver) {
    viveresObserver.disconnect();
    viveresObserver = null;
  }
}

function cargarMasViveres() {
  const grid = document.getElementById('grid-viveres');
  if (!grid || !viveresFiltradosActuales.length) return;
  const prevSentinel = document.getElementById('viveres-sentinel-mas');
  if (prevSentinel) prevSentinel.remove();

  if (viveresMostradosCount >= viveresFiltradosActuales.length) return;

  const lote = viveresFiltradosActuales.slice(viveresMostradosCount, viveresMostradosCount + VIVERES_BATCH_SIZE);
  grid.insertAdjacentHTML('beforeend', lote.map(crearTarjetaViveresHTML).join(''));
  viveresMostradosCount += lote.length;

  const restantes = viveresFiltradosActuales.length - viveresMostradosCount;
  if (restantes > 0) {
    grid.insertAdjacentHTML('beforeend', `
      <div id="viveres-sentinel-mas" class="col-span-2 py-3 flex flex-col items-center gap-2">
        <button type="button" onclick="cargarMasViveres()" class="btn-tactil px-5 py-2.5 rounded-full bg-[#0B1B3D] hover:bg-[#162A56] text-white text-xs font-bold shadow-sm">
          Cargar más víveres (${restantes} restantes)
        </button>
      </div>
    `);
    const sentinel = document.getElementById('viveres-sentinel-mas');
    const rootScroll = document.getElementById('main-catalogo');
    if (sentinel && 'IntersectionObserver' in window) {
      desconectarObserverViveres();
      viveresObserver = new IntersectionObserver((entries) => {
        if (entries.some(e => e.isIntersecting)) {
          cargarMasViveres();
        }
      }, {
        root: rootScroll || null,
        rootMargin: '260px 0px'
      });
      viveresObserver.observe(sentinel);
    }
  } else {
    desconectarObserverViveres();
  }
}
window.cargarMasViveres = cargarMasViveres;

function renderizarSeccionViveres(mantenerScroll = false) {
  const grid = document.getElementById('grid-viveres');
  if (!grid || !productos.viveres) return;

  desconectarObserverViveres();

  const fuente = filtroViveresActual === 'limpieza'
    ? (productos.limpieza || [])
    : productos.viveres;

  viveresFiltradosActuales = fuente.filter(item => {
    if (item.eliminado) return false;
    if (filtroViveresActual === 'todos' || filtroViveresActual === 'limpieza') return true;
    const meta = typeof obtenerMetadataViveres === 'function' ? obtenerMetadataViveres(item) : { grupo: 'harinas_granos' };
    return meta.grupo === filtroViveresActual;
  });

  if (viveresFiltradosActuales.length === 0) {
    viveresMostradosCount = 0;
    grid.innerHTML = `
      <div class="col-span-2 text-center py-10 bg-white rounded-2xl border border-slate-100 shadow-subtle-card space-y-1.5">
        <i class="ph-bold ph-package text-3xl text-slate-300"></i>
        <p class="text-xs font-bold text-slate-600">No hay productos en esta categoría</p>
      </div>
    `;
  } else if (mantenerScroll && viveresMostradosCount > 0) {
    const limite = Math.min(viveresMostradosCount, viveresFiltradosActuales.length);
    viveresMostradosCount = 0;
    grid.innerHTML = '';
    const lote = viveresFiltradosActuales.slice(0, limite);
    grid.insertAdjacentHTML('beforeend', lote.map(crearTarjetaViveresHTML).join(''));
    viveresMostradosCount = lote.length;
    const restantes = viveresFiltradosActuales.length - viveresMostradosCount;
    if (restantes > 0) {
      grid.insertAdjacentHTML('beforeend', `
        <div id="viveres-sentinel-mas" class="col-span-2 py-3 flex flex-col items-center gap-2">
          <button type="button" onclick="cargarMasViveres()" class="btn-tactil px-5 py-2.5 rounded-full bg-[#0B1B3D] hover:bg-[#162A56] text-white text-xs font-bold shadow-sm">
            Cargar más víveres (${restantes} restantes)
          </button>
        </div>
      `);
      const sentinel = document.getElementById('viveres-sentinel-mas');
      const rootScroll = document.getElementById('main-catalogo');
      if (sentinel && 'IntersectionObserver' in window) {
        viveresObserver = new IntersectionObserver((entries) => {
          if (entries.some(e => e.isIntersecting)) cargarMasViveres();
        }, { root: rootScroll || null, rootMargin: '260px 0px' });
        viveresObserver.observe(sentinel);
      }
    }
  } else {
    viveresMostradosCount = 0;
    grid.innerHTML = '';
    cargarMasViveres();
  }
  categoriasRenderizadas.viveres = true;
  categoriasSucias.viveres = false;
  actualizarBarraCarritoViveres();
}

function seleccionarFiltroViveres(grupo) {
  const mapaAlias = {
    harinas: 'harinas_granos',
    granos: 'harinas_granos',
    pastas: 'pastas_enlatados',
    lacteos: 'lacteos_huevos'
  };
  filtroViveresActual = mapaAlias[grupo] || grupo || 'todos';

  document.querySelectorAll('.btn-sub-viveres').forEach(btn => {
    btn.className = "btn-sub-viveres flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-[#505E83] hover:text-[#0B1B3D] text-xs font-semibold border border-slate-100 shadow-subtle-card whitespace-nowrap active:scale-95 transition";
  });
  const btnSel = document.getElementById(`sub-viveres-${filtroViveresActual}`);
  if (btnSel) {
    btnSel.className = "btn-sub-viveres flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B1B3D] text-white text-xs font-bold tracking-tight shadow-sm whitespace-nowrap active:scale-95 transition";
  }
  renderizarSeccionViveres();
}
window.seleccionarFiltroViveres = seleccionarFiltroViveres;

function actualizarBarraCarritoViveres() {
  const barra = document.getElementById('viveres-barra-carrito');
  const dot = document.getElementById('viveres-header-dot');
  const { total, cant } = calcularTotal();

  if (dot) {
    if (cant > 0) dot.classList.remove('hidden');
    else dot.classList.add('hidden');
  }

  if (!barra) return;
  if (seccionActual === 'viveres' && cant > 0) {
    barra.classList.remove('hidden');
    const badgeEl = document.getElementById('viveres-cart-badge');
    const countEl = document.getElementById('viveres-cart-count');
    const totalEl = document.getElementById('viveres-cart-total');
    if (badgeEl) badgeEl.innerText = cant;
    if (countEl) countEl.innerText = `${cant} ${cant === 1 ? 'vívere' : 'víveres'} en canasta`;
    if (totalEl) totalEl.innerText = `$${total.toFixed(2)}`;
  } else {
    barra.classList.add('hidden');
  }
}

function crearTarjetaCarnesHTML(item) {
  const estaAgotado = item.disponible === false;
  const precioNum = parseFloat(item.precioBase) || 0;
  const esConsultar = precioNum <= 0;
  const meta = typeof obtenerMetadataCarnes === 'function'
    ? obtenerMetadataCarnes(item)
    : { sub: 'res', tagTexto: 'RES', tagClase: 'bg-red-600/90 text-white', desc: 'Corte fresco', pesoBadge: '1 kg' };
  const cantEnCarrito = carrito[item.id] ? carrito[item.id].cantidad : 0;

  let bloqueBottom = '';
  if (estaAgotado) {
    bloqueBottom = `
      <div class="mt-3 pt-2 flex items-center justify-between">
        <span class="text-xs font-bold text-slate-400 line-through">$${precioNum.toFixed(2)}</span>
        <span class="bg-rose-50 text-rose-600 font-bold px-2.5 py-1 rounded-xl text-[10px] border border-rose-200">Agotado</span>
      </div>`;
  } else if (item.esGranel) {
    const defGranel = item.defGranel || 500;
    const minGranel = item.minGranel || 200;
    const maxGranel = item.maxGranel || 3000;
    const pasoGranel = item.pasoGranel || 100;
    const labelPeso = defGranel >= 1000 ? `${(defGranel / 1000).toFixed(1)} kg` : `${defGranel} g`;
    const minLabel = minGranel >= 1000 ? `${(minGranel / 1000).toFixed(1)}kg` : `${minGranel}g`;
    const maxLabel = maxGranel >= 1000 ? `${(maxGranel / 1000).toFixed(1)}kg` : `${maxGranel}g`;
    const precioInicial = (precioNum * defGranel) / 1000;

    bloqueBottom = `
      <div class="mt-3 pt-2 flex flex-col gap-2">
        <div class="bg-slate-100 p-2 rounded-xl flex flex-col gap-1.5">
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-semibold text-[#64748B]">Peso:</span>
            <span class="text-[11px] font-extrabold text-[#111827] px-1.5 py-0.5 bg-white rounded-md shadow-sm" id="label-gramos-${item.id}">${labelPeso}</span>
          </div>
          <input type="range" id="slider-${item.id}" min="${minGranel}" max="${maxGranel}" step="${pasoGranel}" value="${defGranel}" oninput="actualizarSliderGranel('${item.id}')" onclick="event.stopPropagation()" class="weight-slider w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#FF4B3A] outline-none">
          <div class="flex items-center justify-between text-[8px] text-slate-400 font-medium px-0.5">
            <span>${minLabel}</span><span>${maxLabel}</span>
          </div>
        </div>
        <div class="flex items-center justify-between mt-0.5">
          <div class="flex flex-col">
            <span class="text-[9px] text-[#64748B] font-semibold leading-none">Total aprox:</span>
            <span class="text-sm font-extrabold text-[#D82D1C] tracking-tight mt-0.5" id="precio-granel-${item.id}">$${precioInicial.toFixed(2)}</span>
          </div>
          <button type="button" onclick="agregarGranelAlCarrito('${item.id}'); event.stopPropagation();" class="btn-tactil h-8 px-3 rounded-xl bg-[#D82D1C] hover:bg-[#B82213] text-white text-[11px] font-bold flex items-center justify-center gap-1 transition-all shadow-sm">
            <span class="material-symbols-outlined text-[15px]">shopping_bag</span>
            <span>Pedir</span>
          </button>
        </div>
      </div>`;
  } else {
    const precioTxt = esConsultar
      ? `<span class="text-xs font-extrabold text-[#0B1E36]">A consultar</span>`
      : `<span class="text-sm font-extrabold text-[#D82D1C] tracking-tight">$${precioNum.toFixed(2)}</span>`;

    const accionBtn = cantEnCarrito > 0
      ? `<div onclick="event.stopPropagation()" class="flex items-center bg-[#D82D1C] text-white rounded-xl shadow-sm px-1.5 py-1 gap-1.5">
           <button type="button" onclick="cambiarCantCarrito('${item.id}', -1)" class="w-5 h-5 flex items-center justify-center rounded-lg hover:bg-black/10 font-black text-xs">-</button>
           <span class="text-xs font-black min-w-[12px] text-center">${cantEnCarrito}</span>
           <button type="button" onclick="agregarAlCarritoPorId('${item.id}', 1)" class="w-5 h-5 flex items-center justify-center rounded-lg hover:bg-black/10 font-black text-xs">+</button>
         </div>`
      : `<button type="button" onclick="agregarAlCarritoPorId('${item.id}', 1); event.stopPropagation();" class="btn-tactil h-8 px-3 rounded-xl bg-[#D82D1C] hover:bg-[#B82213] text-white text-[11px] font-bold flex items-center justify-center gap-1 transition-all shadow-sm">
           <span class="material-symbols-outlined text-[15px]">shopping_bag</span>
           <span>Pedir</span>
         </button>`;

    bloqueBottom = `
      <div class="mt-3 pt-2 flex items-center justify-between gap-1.5 border-t border-slate-100">
        <div class="flex flex-col">
          <span class="text-[9px] text-[#64748B] font-semibold leading-none">Precio:</span>
          <div class="mt-0.5">${precioTxt}</div>
        </div>
        ${accionBtn}
      </div>`;
  }

  return `
    <div class="item-producto bg-white rounded-2xl p-2.5 shadow-subtle-card flex flex-col justify-between hover:shadow-hover-card transition-all group border border-[#EEF2F6] cursor-pointer ${estaAgotado ? 'opacity-70 grayscale-[25%]' : ''}" data-nombre="${normalizarTexto(item.nombre)}" data-sub="${meta.sub}" onclick="puyarProductoAgregar('${item.id}', event)">
      <div>
        <div class="relative w-full h-32 rounded-xl overflow-hidden mb-2.5 bg-slate-100 flex items-center justify-center">
          <img src="${item.imagen || 'img/logo.webp'}" loading="lazy" decoding="async" alt="${item.nombre}" class="w-full h-full object-contain p-1 group-hover:scale-105 transition-transform duration-300" onerror="this.onerror=null; this.src='img/logo.webp';">
          <span class="absolute top-2 left-2 px-2 py-0.5 rounded-md ${meta.tagClase} backdrop-blur-sm text-[9px] font-black uppercase tracking-wider">
            ${meta.tagTexto}
          </span>
          <span id="badge-peso-${item.id}" class="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-md bg-[#0B1E36]/80 text-[10px] font-bold text-white">
            ${meta.pesoBadge}
          </span>
        </div>
        <h4 class="text-xs font-bold text-[#111827] line-clamp-2 leading-snug">${item.nombre}</h4>
        <p class="text-[10px] text-[#64748B] font-medium mt-0.5 truncate">${meta.desc}</p>
      </div>
      ${bloqueBottom}
    </div>
  `;
}

function renderizarSeccionCarnes() {
  const grid = document.getElementById('grid-carnes');
  if (!grid) return;

  const todosCarnes = [
    ...(productos.carnes || []),
    ...(productos.charcuteria || [])
  ];

  const inp = document.getElementById('meat-search');
  const q = normalizarTexto(inp ? inp.value : '');

  const filtrados = todosCarnes.filter(item => {
    if (item.eliminado) return false;
    const meta = typeof obtenerMetadataCarnes === 'function' ? obtenerMetadataCarnes(item) : { sub: 'res', esCombo: false, catOrig: 'carnes' };
    let matchSub = true;
    if (filtroCarnesActual === 'combos') {
      matchSub = !!meta.esCombo;
    } else if (filtroCarnesActual === 'charcuteria') {
      matchSub = meta.sub === 'charcuteria' || meta.catOrig === 'charcuteria';
    } else if (filtroCarnesActual !== 'todos') {
      matchSub = meta.sub === filtroCarnesActual;
    }
    const matchBusq = !q || normalizarTexto(item.nombre).includes(q);
    return matchSub && matchBusq;
  });

  const titEl = document.getElementById('titulo-grid-carnes');
  const titulos = {
    todos: 'Cortes Frescos del Día',
    res: 'Carne de Res Seleccionada',
    pollo: 'Pollo y Aves Frescas',
    cerdo: 'Cortes de Cochino / Cerdo',
    charcuteria: 'Charcutería & Quesos',
    combos: 'Especial Parrilla y Combos'
  };
  if (titEl) titEl.innerText = titulos[filtroCarnesActual] || 'Cortes Frescos del Día';

  if (filtrados.length === 0) {
    grid.innerHTML = `
      <div class="col-span-2 text-center py-10 bg-white rounded-2xl border border-[#EEF2F6] shadow-subtle-card space-y-1.5">
        <span class="material-symbols-outlined text-3xl text-slate-300">set_meal</span>
        <p class="text-xs font-bold text-slate-600">No encontramos ese corte o producto</p>
        <p class="text-[10px] text-slate-400">Prueba con otro filtro o búsqueda</p>
      </div>
    `;
  } else {
    grid.innerHTML = filtrados.map(crearTarjetaCarnesHTML).join('');
  }
  actualizarBarraCarritoCarnes();
}

function seleccionarFiltroCarnes(sub) {
  filtroCarnesActual = sub || 'todos';
  document.querySelectorAll('.pill-carne').forEach(btn => {
    btn.className = "pill-carne shrink-0 px-4 py-2 rounded-full bg-white text-[#64748B] hover:text-[#111827] text-xs font-semibold shadow-sm flex items-center gap-1.5 active:scale-95 transition-transform";
    const ic = btn.querySelector('.material-symbols-outlined');
    if (ic) ic.style.fontVariationSettings = "'FILL' 0";
  });
  const btnAct = document.getElementById(`pill-carne-${filtroCarnesActual}`);
  if (btnAct) {
    btnAct.className = "pill-carne shrink-0 px-4 py-2 rounded-full bg-[#0B1E36] text-white text-xs font-bold shadow-sm flex items-center gap-1.5 active:scale-95 transition-transform";
    const ic = btnAct.querySelector('.material-symbols-outlined');
    if (ic) ic.style.fontVariationSettings = "'FILL' 1";
  }
  renderizarSeccionCarnes();
}
window.seleccionarFiltroCarnes = seleccionarFiltroCarnes;

function filtrarCarnes() {
  renderizarSeccionCarnes();
}
window.filtrarCarnes = filtrarCarnes;

function actualizarBarraCarritoCarnes() {
  const barra = document.getElementById('carnes-barra-carrito');
  if (!barra) return;
  const { total, cant } = calcularTotal();

  if ((seccionActual === 'carnes' || seccionActual === 'charcuteria') && cant > 0) {
    barra.classList.remove('hidden');
    const badgeEl = document.getElementById('carnes-cart-badge');
    const countEl = document.getElementById('carnes-cart-count');
    const totalEl = document.getElementById('carnes-cart-total');
    if (badgeEl) badgeEl.innerText = cant;
    if (countEl) countEl.innerText = `${cant} ${cant === 1 ? 'producto' : 'productos'} en pedido`;
    if (totalEl) totalEl.innerText = `$${total.toFixed(2)}`;
  } else {
    barra.classList.add('hidden');
  }
}

function renderizarCatalogo(forzarTodas = false) {
  if (forzarTodas) {
    CATEGORIAS_CATALOGO.forEach(cat => {
      if (!categoriasRenderizadas[cat] || forzarTodas === 'reconstruir') {
        renderizarCategoriaIndividual(cat);
      }
    });
  } else {
    Object.keys(categoriasRenderizadas).forEach(cat => {
      if (!categoriasRenderizadas[cat]) return;
      const esActiva =
        (cat === seccionActual) ||
        ((cat === 'carnes' || cat === 'charcuteria') && (seccionActual === 'carnes' || seccionActual === 'charcuteria'));
      if (esActiva) {
        if (cat === 'viveres') renderizarSeccionViveres(true);
        else renderizarCategoriaIndividual(cat);
      } else {
        categoriasSucias[cat] = true;
      }
    });
  }
  if (seccionActual === 'comida' || tiendaAbiertaActualId) {
    renderizarLocalesComerciales();
  }
}

let tiendaAbiertaActualId = null;



function crearTarjetaPlatoComidaHTML(item, mostrarLocal = false) {
  const estaAgotado = item.disponible === false;
  const precioNum = parseFloat(item.precioBase) || 0;
  const esConsultar = precioNum <= 0;
  const meta = typeof obtenerMetadataPlatoComida === 'function'
    ? obtenerMetadataPlatoComida(item)
    : { sub: 'especial', desc: 'Preparado al momento con ingredientes frescos.', notaPie: 'Entrega térmica asegurada' };
  const cantEnCarrito = carrito[item.id] ? carrito[item.id].cantidad : 0;

  let badgeHTML = '';
  if (estaAgotado) {
    badgeHTML = `<span class="absolute top-1.5 left-1.5 bg-rose-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md shadow-sm">AGOTADO</span>`;
  } else if (item.badge) {
    const badgeColor = (item.badge === 'TOP' || item.badge === 'DESTACADO' || item.badge === 'POPULAR') ? 'bg-[#D82D1C]' : 'bg-[#0B1B3D]';
    badgeHTML = `<span class="absolute top-1.5 left-1.5 ${badgeColor} text-white text-[9px] font-black px-1.5 py-0.5 rounded-md shadow-sm">${item.badge}</span>`;
  }

  const loc = item.tiendaId && infoLocales[item.tiendaId] ? infoLocales[item.tiendaId] : null;
  const localTagHTML = (mostrarLocal && loc)
    ? `<span class="text-[10px] font-bold text-[#D82D1C] block truncate mb-0.5">${loc.nombre}</span>`
    : '';

  const precioHTML = estaAgotado
    ? `<span class="text-[14px] font-black text-slate-400 line-through">$${precioNum.toFixed(2)}</span>`
    : esConsultar
      ? `<span class="text-[13px] font-black text-[#0B1B3D]">A consultar</span>`
      : `<span class="text-[15px] font-black text-[#0B1B3D]">$${precioNum.toFixed(2)}</span>`;

  let controlHTML = '';
  if (estaAgotado) {
    controlHTML = `<span class="bg-rose-50 text-rose-600 font-bold px-2.5 py-1 rounded-xl text-[10px] border border-rose-200">Agotado</span>`;
  } else if (cantEnCarrito > 0) {
    controlHTML = `
      <div class="flex items-center gap-1.5" onclick="event.stopPropagation()">
        <button type="button" onclick="openCustomizer('${item.id}')" title="Agregar nota" class="w-7 h-7 rounded-lg bg-[#F1F3FF] text-[#505E83] hover:text-[#FF4B3A] flex items-center justify-center active:scale-90 transition">
          <span class="material-symbols-outlined text-[15px]">tune</span>
        </button>
        <div class="flex items-center bg-[#D82D1C] text-white rounded-xl shadow-sm px-1.5 py-1 gap-1.5">
          <button type="button" onclick="cambiarCantCarrito('${item.id}', -1)" aria-label="Disminuir" class="w-5 h-5 flex items-center justify-center rounded-lg hover:bg-black/10 font-black text-xs">-</button>
          <span class="text-xs font-black min-w-[12px] text-center">${cantEnCarrito}</span>
          <button type="button" onclick="agregarAlCarritoPorId('${item.id}', 1)" aria-label="Aumentar" class="w-5 h-5 flex items-center justify-center rounded-lg hover:bg-black/10 font-black text-xs">+</button>
        </div>
      </div>`;
  } else {
    controlHTML = `
      <div class="flex items-center gap-1.5" onclick="event.stopPropagation()">
        <button type="button" onclick="openCustomizer('${item.id}')" title="Personalizar" class="w-8 h-8 rounded-xl bg-[#F1F3FF] hover:bg-slate-200 text-[#505E83] flex items-center justify-center active:scale-90 transition">
          <span class="material-symbols-outlined text-[16px]">tune</span>
        </button>
        <button type="button" onclick="agregarAlCarritoPorId('${item.id}', 1)" class="bg-[#D82D1C] hover:bg-[#B82213] text-white px-3 py-1.5 rounded-xl font-bold text-[12px] flex items-center gap-1 shadow-sm active:scale-95 transition-all">
          <span class="material-symbols-outlined text-[15px]">add</span>
          <span>Pedir</span>
        </button>
      </div>`;
  }

  return `
    <div onclick="${mostrarLocal && loc ? `abrirModalLocal('${loc.id || item.tiendaId}')` : `puyarProductoAgregar('${item.id}', event)`}" class="bg-white rounded-3xl p-3 shadow-md border border-slate-100 flex gap-3 relative overflow-hidden group cursor-pointer ${estaAgotado ? 'opacity-70 grayscale-[25%]' : ''}" data-nombre="${normalizarTexto(item.nombre)}">
      <div class="relative w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0 rounded-2xl overflow-hidden bg-[#F4F6FB] border border-slate-100 flex items-center justify-center p-1">
        <img src="${item.imagen || 'img/logo.webp'}" loading="lazy" decoding="async" alt="${item.nombre}" class="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-300" onerror="this.onerror=null; this.src='img/logo.webp';">
        ${badgeHTML}
      </div>
      <div class="flex-1 flex flex-col justify-between min-w-0">
        <div>
          ${localTagHTML}
          <h4 class="text-[14px] font-black text-[#0B1B3D] leading-snug truncate">${item.nombre}</h4>
          <p class="text-[11px] text-[#505E83] font-medium line-clamp-2 mt-0.5 leading-relaxed">${meta.desc}</p>
        </div>
        <div class="flex items-center justify-between mt-2 pt-1 gap-1.5">
          <div class="min-w-0">
            ${precioHTML}
            <span class="text-[10px] text-[#00B862] block font-bold leading-none truncate mt-0.5">${meta.notaPie}</span>
          </div>
          ${controlHTML}
        </div>
      </div>
    </div>
  `;
}

function renderizarLocalesComerciales() {
  const grid = document.getElementById('grid-locales-comerciales');
  if (!grid) return;
  grid.innerHTML = "";

  const inpBusq = document.getElementById('inputBusquedaComida');
  const q = normalizarTexto(inpBusq ? inpBusq.value : '');

  const todosLocales = Object.keys(infoLocales)
    .map(tid => ({ ...infoLocales[tid], id: infoLocales[tid].id || tid }))
    .filter(loc => !loc.eliminado);

  const filtrados = todosLocales.filter(loc => {
    const meta = typeof obtenerMetadataLocalComida === 'function' ? obtenerMetadataLocalComida(loc) : { cat: 'hamburguesas', tag: '', direccion: '' };
    const platos = obtenerPlatosDeLocal(loc.id);

    let matchCat = filtroComidaActual === 'todo' || meta.cat === filtroComidaActual;
    if (!matchCat && platos.length > 0) {
      matchCat = platos.some(p => {
        const pm = typeof obtenerMetadataPlatoComida === 'function' ? obtenerMetadataPlatoComida(p) : { sub: '' };
        return pm.sub === filtroComidaActual || (filtroComidaActual === 'pollo' && pm.sub === 'acompanantes');
      });
    }

    let matchBusq = !q ||
      normalizarTexto(loc.nombre).includes(q) ||
      normalizarTexto(loc.sub).includes(q) ||
      normalizarTexto(meta.tag).includes(q);
    if (!matchBusq && platos.length > 0) {
      matchBusq = platos.some(p => normalizarTexto(p.nombre).includes(q));
    }

    return matchCat && matchBusq;
  });

  const txtVerTodos = document.getElementById('txt-ver-todos-comida');
  if (txtVerTodos) {
    txtVerTodos.innerText = verTodosLocalesComida
      ? 'Ver carrusel'
      : `Ver todos (${todosLocales.length})`;
  }

  if (verTodosLocalesComida) {
    grid.className = "grid grid-cols-2 gap-3 py-1";
  } else {
    grid.className = "w-full overflow-x-auto no-scrollbar -mx-4 px-4 flex gap-3 py-1";
  }

  if (filtrados.length === 0) {
    grid.className = "w-full py-4";
    grid.innerHTML = `
      <div class="text-center py-8 bg-white rounded-2xl border border-slate-200/70 shadow-sm space-y-1.5">
        <span class="material-symbols-outlined text-3xl text-slate-300">storefront</span>
        <p class="text-xs font-bold text-slate-600">No encontramos locales con ese filtro</p>
        <p class="text-[10px] text-slate-400">Toca "Todos" para ver todos los restaurantes disponibles</p>
      </div>
    `;
  } else {
    filtrados.forEach(loc => {
      const idLocal = loc.id;
      const meta = typeof obtenerMetadataLocalComida === 'function' ? obtenerMetadataLocalComida(loc) : { portada: loc.logo, direccion: loc.sub, rating: '4.9', tag: '🍔 Comida Rápida', disponible: true };
      const anchoCard = verTodosLocalesComida ? 'w-full' : 'w-60 flex-shrink-0';
      const estadoBadge = meta.disponible
        ? `<span class="absolute top-2 left-2 bg-[#0B1B3D]/90 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Disponible</span>`
        : `<span class="absolute top-2 left-2 bg-rose-600/90 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-md">Cerrado</span>`;

      grid.innerHTML += `
        <button type="button" onclick="abrirModalLocal('${idLocal}')" class="${anchoCard} btn-tactil bg-white rounded-2xl p-3 shadow-sm border border-slate-200/70 hover:shadow-md transition-all relative flex flex-col justify-between text-left group">
          <div class="w-full">
            <div class="relative w-full h-28 rounded-xl overflow-hidden bg-[#F4F6FB] border border-slate-100 flex items-center justify-center p-1">
              <img alt="${loc.nombre}" class="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-300" loading="lazy" decoding="async" src="${meta.portada}" onerror="this.onerror=null; this.src='${loc.logo || 'img/logo.webp'}';">
              ${estadoBadge}
              <span class="absolute top-2 right-2 bg-white/95 backdrop-blur-sm text-[#141C2A] text-[10px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5 shadow-sm border border-slate-200/70">
                <span class="material-symbols-outlined text-[12px] text-amber-500" style="font-variation-settings: 'FILL' 1;">star</span> ${meta.rating}
              </span>
            </div>
            <div class="mt-2.5">
              <div class="flex items-center justify-between gap-1">
                <h3 class="text-[14px] font-bold text-[#141C2A] truncate">${loc.nombre}</h3>
                <span class="material-symbols-outlined text-[#FF4B3A] text-[16px] shrink-0" style="font-variation-settings: 'FILL' 1;">verified</span>
              </div>
              <span class="inline-block bg-[#F4F6FB] text-[#0B1B3D] text-[10px] font-semibold px-2 py-0.5 rounded-full mt-1 truncate max-w-full">
                ${meta.tag}
              </span>
              <p class="text-[11px] text-[#505E83] truncate mt-0.5">${meta.direccion}</p>
            </div>
          </div>
        </button>
      `;
    });
  }

  renderizarPlatosComidaRapida();
  actualizarBarraCarritoComida();
}

function renderizarPlatosComidaRapida() {
  const gridPlatos = document.getElementById('grid-platos-comida');
  if (!gridPlatos) return;

  const inpBusq = document.getElementById('inputBusquedaComida');
  const q = normalizarTexto(inpBusq ? inpBusq.value : '');

  let todosPlatos = [];
  Object.keys(infoLocales).forEach(tid => {
    const loc = infoLocales[tid];
    if (!loc || loc.eliminado) return;
    todosPlatos = todosPlatos.concat(obtenerPlatosDeLocal(loc.id || tid));
  });

  const filtrados = todosPlatos.filter(p => {
    const pm = typeof obtenerMetadataPlatoComida === 'function' ? obtenerMetadataPlatoComida(p) : { sub: '' };
    const matchCat = filtroComidaActual === 'todo' || pm.sub === filtroComidaActual || (filtroComidaActual === 'pollo' && pm.sub === 'acompanantes');
    const matchBusq = !q || normalizarTexto(p.nombre).includes(q) || normalizarTexto(pm.desc).includes(q);
    return matchCat && matchBusq;
  });

  if (filtrados.length === 0) {
    gridPlatos.innerHTML = `
      <div class="text-center py-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
        <p class="text-xs font-bold text-slate-600">No hay platos para esa búsqueda</p>
      </div>
    `;
  } else {
    gridPlatos.innerHTML = filtrados.map(p => crearTarjetaPlatoComidaHTML(p, true)).join('');
  }
}

function seleccionarFiltroComida(sub) {
  filtroComidaActual = sub || 'todo';
  document.querySelectorAll('.pill-comida').forEach(btn => {
    btn.className = "pill-comida flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12px] font-semibold bg-white text-[#505E83] shadow-sm border border-slate-200/70 flex-shrink-0 hover:border-[#FF4B3A]/40 active:scale-95 transition-all";
  });
  const btnAct = document.getElementById(`pill-comida-${filtroComidaActual}`);
  if (btnAct) {
    btnAct.className = "pill-comida flex items-center gap-1.5 px-4 py-2 rounded-full text-[12px] font-bold bg-[#0B1B3D] text-white shadow-sm flex-shrink-0 active:scale-95 transition-all";
  }
  renderizarLocalesComerciales();
}
window.seleccionarFiltroComida = seleccionarFiltroComida;

function filtrarComidaRapida() {
  renderizarLocalesComerciales();
}
window.filtrarComidaRapida = filtrarComidaRapida;

function toggleVerTodosLocales() {
  verTodosLocalesComida = !verTodosLocalesComida;
  renderizarLocalesComerciales();
}
window.toggleVerTodosLocales = toggleVerTodosLocales;

function abrirModalLocal(localId) {
  tiendaAbiertaActualId = localId;
  const loc = infoLocales[localId];
  if (!loc || loc.eliminado) return;

  const meta = typeof obtenerMetadataLocalComida === 'function'
    ? obtenerMetadataLocalComida(loc)
    : { portada: loc.logo || 'img/logo.webp', logo: loc.logo || 'img/logo.webp', direccion: loc.sub || 'Nirgua Centro', tiempo: '15-25 min', tarifa: '$1.00', horario: 'Abierto' };

  const headerPrincipal = document.getElementById('header-principal');
  const headerBebidas = document.getElementById('header-bebidas');
  const headerViveres = document.getElementById('header-viveres');
  const headerCarnes = document.getElementById('header-carnes');
  const headerComida = document.getElementById('header-comida');
  const headerLocal = document.getElementById('header-local-comida');
  const headerTransporte = document.getElementById('header-transporte');
  const headerFarmacia = document.getElementById('header-farmacia');
  const headerFerreteria = document.getElementById('header-ferreteria');
  const headerPanaderia = document.getElementById('header-panaderia');
  const mainCat = document.getElementById('main-catalogo');
  const navInferior = document.getElementById('barra-inferior-cliente');

  if (headerPrincipal) headerPrincipal.classList.add('hidden');
  if (headerBebidas) headerBebidas.classList.add('hidden');
  if (headerViveres) headerViveres.classList.add('hidden');
  if (headerCarnes) headerCarnes.classList.add('hidden');
  if (headerComida) headerComida.classList.add('hidden');
  if (headerTransporte) headerTransporte.classList.add('hidden');
  if (headerFarmacia) headerFarmacia.classList.add('hidden');
  if (headerFerreteria) headerFerreteria.classList.add('hidden');
  if (headerPanaderia) headerPanaderia.classList.add('hidden');
  if (headerLocal) headerLocal.classList.remove('hidden');
  if (navInferior) navInferior.classList.add('hidden');

  const bannerPromo = document.getElementById('banner-promo-delivery-gratis');
  const homePills = document.getElementById('home-filter-pills');
  const btnVolverCat = document.getElementById('btn-volver-categorias');
  const btnNoLoVes = document.getElementById('btn-no-lo-ves');
  if (bannerPromo) bannerPromo.classList.add('hidden');
  if (homePills) homePills.classList.add('hidden');
  if (btnVolverCat) btnVolverCat.classList.add('hidden');
  if (btnNoLoVes) btnNoLoVes.classList.add('hidden');
  if (mainCat) {
    mainCat.classList.remove('-mt-3.5');
    mainCat.classList.add('pt-2');
    mainCat.scrollTop = 0;
  }

  document.getElementById('menu-principal-servicios').classList.add('hidden');
  document.getElementById('contenedor-seccion-activa').classList.remove('hidden');
  document.querySelectorAll('.seccion-target').forEach(el => {
    el.classList.add('hidden');
    el.classList.remove('flex');
  });

  const vistaLocal = document.getElementById('vista-local-comida');
  if (vistaLocal) {
    vistaLocal.classList.remove('hidden');
    vistaLocal.classList.add('flex');
  }

  const coverEl = document.getElementById('local-hero-cover');
  const logoEl = document.getElementById('local-hero-logo');
  const nomEl = document.getElementById('local-hero-nombre');
  const dirEl = document.getElementById('local-hero-direccion-txt');
  const tiempoEl = document.getElementById('local-metric-tiempo');
  const tarifaEl = document.getElementById('local-metric-tarifa');
  const horarioEl = document.getElementById('local-metric-horario');
  const inpBusqLocal = document.getElementById('inputBusquedaLocal');
  const titMenuEl = document.getElementById('local-menu-titulo');

  if (coverEl) coverEl.style.backgroundImage = `url("${meta.portada}")`;
  if (logoEl) logoEl.src = meta.logo;
  if (nomEl) nomEl.innerText = loc.nombre;
  if (dirEl) dirEl.innerText = meta.direccion;
  if (tiempoEl) tiempoEl.innerText = meta.tiempo;
  if (tarifaEl) tarifaEl.innerText = meta.tarifa;
  if (horarioEl) horarioEl.innerText = meta.horario;
  if (inpBusqLocal) {
    inpBusqLocal.value = '';
    inpBusqLocal.placeholder = `Buscar en el menú de ${loc.nombre}...`;
  }
  if (titMenuEl) titMenuEl.innerText = `Favoritos de ${loc.nombre}`;

  actualizarIconoFavoritoLocal();

  filtroCategoriaLocalActual = 'populares';
  renderizarCategoriasLocal(localId);
  renderizarMenuLocalActual();
  actualizarBarraCarritoComida();
  if (window.lucide) lucide.createIcons();
}

function cerrarModalLocal() {
  tiendaAbiertaActualId = null;
  cerrarCustomizer();
  const vistaLocal = document.getElementById('vista-local-comida');
  if (vistaLocal) {
    vistaLocal.classList.add('hidden');
    vistaLocal.classList.remove('flex');
  }
  const navInferior = document.getElementById('barra-inferior-cliente');
  if (navInferior) navInferior.classList.remove('hidden');
  cambiarSeccion('comida');
}

function actualizarIconoFavoritoLocal() {
  const icon = document.getElementById('local-fav-icon');
  if (!icon || !tiendaAbiertaActualId) return;
  const esFav = !!favoritosLocales[tiendaAbiertaActualId];
  icon.style.fontVariationSettings = esFav ? "'FILL' 1" : "'FILL' 0";
  icon.classList.toggle('text-[#FF4B3A]', esFav);
  icon.classList.toggle('text-white', !esFav);
}

function toggleFavoritoLocal() {
  if (!tiendaAbiertaActualId) return;
  if (favoritosLocales[tiendaAbiertaActualId]) {
    delete favoritosLocales[tiendaAbiertaActualId];
    mostrarToast("Eliminado de tus locales favoritos", "Favoritos", "info");
  } else {
    favoritosLocales[tiendaAbiertaActualId] = true;
    mostrarToast("Guardado en tus locales favoritos ❤️", "Favorito", "success");
  }
  try {
    localStorage.setItem('pedidosflash_fav_locales', JSON.stringify(favoritosLocales));
  } catch (e) {}
  actualizarIconoFavoritoLocal();
}
window.toggleFavoritoLocal = toggleFavoritoLocal;

function renderizarCategoriasLocal(localId) {
  const cont = document.getElementById('local-categorias-pills');
  if (!cont) return;

  const platos = obtenerPlatosDeLocal(localId);
  const subSet = new Set();
  platos.forEach(p => {
    const pm = typeof obtenerMetadataPlatoComida === 'function' ? obtenerMetadataPlatoComida(p) : { sub: 'especial' };
    if (pm.sub) subSet.add(pm.sub);
  });

  const etiquetasCat = {
    populares: 'Populares',
    combos: 'Combos Familiares',
    hamburguesas: 'Hamburguesas',
    pizzas: 'Pizzas',
    perros: 'Perros & Pepitos',
    cafe: 'Café & Postres',
    acompanantes: 'Para Acompañar'
  };

  const listaCats = ['populares', ...Array.from(subSet)];
  cont.innerHTML = listaCats.map(c => {
    const activo = filtroCategoriaLocalActual === c;
    const clase = activo
      ? 'bg-[#0B1B3D] text-white font-extrabold'
      : 'bg-white text-[#505E83] font-bold';
    return `
      <button type="button" onclick="seleccionarCategoriaLocal('${c}')" class="px-3.5 py-1.5 rounded-full text-[12px] whitespace-nowrap shadow-sm transition-all ${clase}">
        ${etiquetasCat[c] || c}
      </button>
    `;
  }).join('');
}

function seleccionarCategoriaLocal(cat) {
  filtroCategoriaLocalActual = cat || 'populares';
  if (tiendaAbiertaActualId) renderizarCategoriasLocal(tiendaAbiertaActualId);
  renderizarMenuLocalActual();
}
window.seleccionarCategoriaLocal = seleccionarCategoriaLocal;

function filtrarMenuLocal() {
  renderizarMenuLocalActual();
}
window.filtrarMenuLocal = filtrarMenuLocal;

function limpiarBusquedaLocal() {
  const inp = document.getElementById('inputBusquedaLocal');
  if (inp) inp.value = '';
  renderizarMenuLocalActual();
}
window.limpiarBusquedaLocal = limpiarBusquedaLocal;

function renderizarMenuLocalActual() {
  if (!tiendaAbiertaActualId) return;
  const contenedor = document.getElementById('grid-productos-local');
  if (!contenedor) return;

  const platos = obtenerPlatosDeLocal(tiendaAbiertaActualId);
  const inp = document.getElementById('inputBusquedaLocal');
  const q = normalizarTexto(inp ? inp.value : '');

  const filtrados = platos.filter(p => {
    const pm = typeof obtenerMetadataPlatoComida === 'function' ? obtenerMetadataPlatoComida(p) : { sub: '', desc: '' };
    const matchCat = filtroCategoriaLocalActual === 'populares' || pm.sub === filtroCategoriaLocalActual;
    const matchBusq = !q || normalizarTexto(p.nombre).includes(q) || normalizarTexto(pm.desc).includes(q);
    return matchCat && matchBusq;
  });

  if (filtrados.length === 0) {
    contenedor.innerHTML = `
      <div class="text-center py-8 bg-white rounded-3xl border border-slate-100 shadow-sm space-y-1.5">
        <span class="material-symbols-outlined text-3xl text-slate-300">restaurant_menu</span>
        <p class="text-xs font-bold text-slate-600">No encontramos platos con ese criterio</p>
        <p class="text-[10px] text-slate-400">Prueba otra búsqueda o toca "🔥 Populares"</p>
      </div>
    `;
  } else {
    contenedor.innerHTML = filtrados.map(p => crearTarjetaPlatoComidaHTML(p, false)).join('');
  }
}

function openCustomizer(itemId) {
  const item = mapaProductos[itemId];
  if (!item) return;
  if (item.disponible === false) {
    mostrarToast("Este plato está temporalmente agotado", "Agotado", "error");
    return;
  }
  itemPersonalizarActual = item;
  const sheet = document.getElementById('customizer-sheet');
  const title = document.getElementById('sheet-title');
  const notaInp = document.getElementById('customizer-nota-input');
  if (title) {
    const esCatConsultar = item.categoria === 'farmacia' || item.categoria === 'ferreteria' || (item.categoria === 'panaderia' && typeof obtenerMetadataPanaderia === 'function' && obtenerMetadataPanaderia(item).sub === 'panes');
    const p = esCatConsultar ? 0 : (parseFloat(item.precioBase) || 0);
    title.innerText = p > 0 ? `${item.nombre} ($${p.toFixed(2)})` : item.nombre;
  }
  if (notaInp) notaInp.value = '';
  if (sheet) {
    sheet.classList.remove('hidden');
    sheet.classList.add('flex');
    sheet.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}
window.openCustomizer = openCustomizer;

function cerrarCustomizer() {
  itemPersonalizarActual = null;
  const sheet = document.getElementById('customizer-sheet');
  if (sheet) {
    sheet.classList.add('hidden');
    sheet.classList.remove('flex');
  }
}
window.cerrarCustomizer = cerrarCustomizer;

function agregarNotaRapidaCustomizer(texto) {
  const inp = document.getElementById('customizer-nota-input');
  if (!inp) return;
  const actual = inp.value.trim();
  if (!actual) inp.value = texto;
  else if (!actual.toLowerCase().includes(texto.toLowerCase())) inp.value = `${actual}, ${texto}`;
}
window.agregarNotaRapidaCustomizer = agregarNotaRapidaCustomizer;

function confirmCustomizedItem() {
  if (!itemPersonalizarActual) return;
  const item = itemPersonalizarActual;
  const notaInp = document.getElementById('customizer-nota-input');
  const nota = notaInp ? notaInp.value.trim() : '';

  if (nota) {
    const idConNota = `${item.id}__nota_${normalizarTexto(nota).replace(/\s+/g, '_')}`;
    agregarAlCarritoDirecto(idConNota, `${item.nombre} (${nota})`, item.precioBase, 1, item.tiendaId || item.local);
    notificarPromoDelivery(item.nombre);
  } else {
    agregarAlCarritoPorId(item.id, 1);
  }
  cerrarCustomizer();
}
window.confirmCustomizedItem = confirmCustomizedItem;

function actualizarBarraCarritoComida() {
  const barra = document.getElementById('comida-barra-carrito');
  const dotComida = document.getElementById('comida-header-dot');
  const dotLocal = document.getElementById('local-header-dot');
  const { total, cant } = calcularTotal();

  [dotComida, dotLocal].forEach(d => {
    if (!d) return;
    if (cant > 0) d.classList.remove('hidden');
    else d.classList.add('hidden');
  });

  if (!barra) return;
  if ((seccionActual === 'comida' || tiendaAbiertaActualId) && cant > 0) {
    barra.classList.remove('hidden');
    if (tiendaAbiertaActualId) {
      barra.classList.remove('bottom-[76px]');
      barra.classList.add('bottom-3');
    } else {
      barra.classList.remove('bottom-3');
      barra.classList.add('bottom-[76px]');
    }
    const badgeEl = document.getElementById('comida-cart-badge');
    const countEl = document.getElementById('comida-cart-count');
    const totalEl = document.getElementById('comida-cart-total');
    if (badgeEl) badgeEl.innerText = cant;
    if (countEl) countEl.innerText = `${cant} ${cant === 1 ? 'plato seleccionado' : 'platos seleccionados'}`;
    if (totalEl) totalEl.innerText = `$${total.toFixed(2)}`;
  } else {
    barra.classList.add('hidden');
  }
}

function crearTarjetaProductoHTML(item) {
  const estaAgotado = item.disponible === false;
  const esCatConsultar = item.categoria === 'farmacia' || item.categoria === 'ferreteria' || (item.categoria === 'panaderia' && typeof obtenerMetadataPanaderia === 'function' && obtenerMetadataPanaderia(item).sub === 'panes');
  const esConsultar = esCatConsultar || !item.precioBase || parseFloat(item.precioBase) <= 0;
  const precioMostrar = estaAgotado
    ? (esConsultar
      ? '<span class="text-[10px] font-bold text-slate-400 line-through">Consultar</span>'
      : `<span class="text-xs font-bold text-slate-400 line-through">$${parseFloat(item.precioBase || 0).toFixed(2)}</span>`)
    : esConsultar
      ? '<span class="text-[10px] font-extrabold text-[#0B1E36] bg-[#0B1E36]/5 px-2 py-0.5 rounded-md border border-[#0B1E36]/15">A consultar</span>'
      : `<span class="text-xs font-extrabold text-[#D82D1C]">$${parseFloat(item.precioBase).toFixed(2)}</span>`;

  const badgeHTML = estaAgotado
    ? `<span class="absolute top-2 right-2 bg-rose-600 text-white font-extrabold text-[8px] px-1.5 py-0.5 rounded-md shadow-sm z-10">AGOTADO</span>`
    : item.badge
      ? `<span class="absolute top-2 right-2 bg-[#0B1E36] text-white font-extrabold text-[8px] px-1.5 py-0.5 rounded-md shadow-sm z-10">${item.badge}</span>`
      : '';

  let bloqueControl = '';
  if (estaAgotado) {
    bloqueControl = `
      <div class="flex items-center justify-between w-full pt-1 gap-1">
        ${precioMostrar}
        <span class="bg-rose-50 text-rose-600 font-bold px-2 py-1 rounded-xl text-[9px] border border-rose-200">Agotado</span>
      </div>
    `;
  } else if (item.esGranel) {
    const defGranel = item.defGranel || 500;
    const minGranel = item.minGranel || 200;
    const maxGranel = item.maxGranel || 3000;
    const pasoGranel = item.pasoGranel || 100;
    const labelPeso = defGranel >= 1000 ? `${(defGranel / 1000).toFixed(1)}kg` : `${defGranel}g`;
    const precioInicialGranel = ((parseFloat(item.precioBase) || 0) * defGranel) / 1000;

    bloqueControl = `
      <div class="w-full space-y-1.5 pt-1">
        <div class="flex justify-between items-center text-[10px] text-slate-600 font-bold px-0.5">
          <span>Peso: <b id="label-gramos-${item.id}" class="text-[#0B1E36]">${labelPeso}</b></span>
          <span id="precio-granel-${item.id}" class="text-[#D82D1C] font-extrabold">$${precioInicialGranel.toFixed(2)}</span>
        </div>
        <input type="range" id="slider-${item.id}" min="${minGranel}" max="${maxGranel}" step="${pasoGranel}" value="${defGranel}" oninput="actualizarSliderGranel('${item.id}')" onclick="event.stopPropagation()" class="w-full accent-[#D82D1C] h-1.5 bg-slate-200 rounded-lg cursor-pointer">
        <button onclick="agregarGranelAlCarrito('${item.id}'); event.stopPropagation();" class="btn-tactil w-full bg-[#0B1E36] hover:bg-slate-800 text-white font-extrabold py-1.5 rounded-xl text-[10px] flex items-center justify-center gap-1 shadow-sm">
          <i data-lucide="plus" class="w-3.5 h-3.5"></i> Agregar
        </button>
      </div>
    `;
  } else {
    bloqueControl = `
      <div class="flex items-center justify-between w-full pt-1 gap-1">
        ${precioMostrar}
        <button onclick="agregarAlCarritoPorId('${item.id}'); event.stopPropagation();" class="btn-tactil bg-[#D82D1C] hover:bg-[#B82213] text-white font-extrabold px-3 py-1.5 rounded-xl text-[10px] flex items-center gap-1 shadow-sm shrink-0">
          <i data-lucide="plus" class="w-3.5 h-3.5 stroke-[3]"></i> Pedir
        </button>
      </div>
    `;
  }

  const cardClases = estaAgotado ? 'opacity-70 grayscale-[25%]' : '';

  return `
    <div class="item-producto cursor-pointer active:scale-[0.98] hover:border-[#FF4B3A]/40 transition-all select-none bg-white border border-[#EEF2F6] p-2.5 rounded-2xl flex flex-col justify-between relative group shadow-subtle-card hover:shadow-hover-card ${cardClases}" data-nombre="${normalizarTexto(item.nombre)}" data-sub="${item.sub || ''}" onclick="puyarProductoAgregar('${item.id}', event)">
      ${badgeHTML}
      <div class="w-full h-24 rounded-xl overflow-hidden bg-slate-50 flex items-center justify-center p-1.5 relative mb-1.5 pointer-events-none">
        <img src="${item.imagen || 'img/logo.webp'}" loading="lazy" decoding="async" alt="${item.nombre}" class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300" onerror="this.onerror=null; this.src='img/logo.webp';">
      </div>
      <div class="flex-1 flex flex-col justify-between pointer-events-none">
        <h5 class="text-xs font-bold text-[#111827] leading-tight line-clamp-2 mb-1">${item.nombre}</h5>
        <div class="pointer-events-auto">
          ${bloqueControl}
        </div>
      </div>
    </div>
  `;
}

function puyarProductoAgregar(id, event) {
  if (event && event.target && event.target.tagName === 'INPUT' && event.target.type === 'range') {
    return;
  }

  const item = mapaProductos[id];
  if (!item) return;

  if (item.disponible === false) {
    mostrarToast("Este plato o producto está temporalmente agotado", "Agotado", "error");
    return;
  }

  const card = event && event.currentTarget ? event.currentTarget : null;
  if (card) {
    card.classList.add('ring-2', 'ring-[#FF4B3A]', 'scale-95');
    setTimeout(() => {
      card.classList.remove('ring-2', 'ring-[#FF4B3A]', 'scale-95');
    }, 160);
  }

  if (item.esGranel) {
    agregarGranelAlCarrito(id);
  } else {
    agregarAlCarritoPorId(id, 1);
  }
}

let _ultimoCambioSeccion = { sec: '', ts: 0 };
function cambiarSeccion(seccion) {
  const ahora = Date.now();
  if (seccion === _ultimoCambioSeccion.sec && ahora - _ultimoCambioSeccion.ts < 350 && !tiendaAbiertaActualId) {
    return;
  }
  _ultimoCambioSeccion = { sec: seccion, ts: ahora };
  seccionActual = seccion;
  tiendaAbiertaActualId = null;
  document.getElementById('menu-principal-servicios').classList.add('hidden');
  document.getElementById('contenedor-seccion-activa').classList.remove('hidden');
  document.querySelectorAll('.seccion-target').forEach(el => {
    el.classList.add('hidden');
    el.classList.remove('flex');
  });

  const headerPrincipal = document.getElementById('header-principal');
  const headerBebidas = document.getElementById('header-bebidas');
  const headerViveres = document.getElementById('header-viveres');
  const headerCarnes = document.getElementById('header-carnes');
  const headerComida = document.getElementById('header-comida');
  const headerLocal = document.getElementById('header-local-comida');
  const headerTransporte = document.getElementById('header-transporte');
  const headerFarmacia = document.getElementById('header-farmacia');
  const headerFerreteria = document.getElementById('header-ferreteria');
  const headerPanaderia = document.getElementById('header-panaderia');
  const navInferior = document.getElementById('barra-inferior-cliente');
  const mainCat = document.getElementById('main-catalogo');
  const bannerPromo = document.getElementById('banner-promo-delivery-gratis');
  const homePills = document.getElementById('home-filter-pills');
  const btnVolverCat = document.getElementById('btn-volver-categorias');
  const btnNoLoVes = document.getElementById('btn-no-lo-ves');

  const esCarnesOCharc = (seccion === 'carnes' || seccion === 'charcuteria');
  const tieneHeaderPropio = (
    seccion === 'bebidas' || seccion === 'viveres' || esCarnesOCharc ||
    seccion === 'comida' || seccion === 'transporte' ||
    seccion === 'farmacia' || seccion === 'ferreteria' || seccion === 'panaderia'
  );

  if (navInferior) navInferior.classList.remove('hidden');
  if (headerLocal) headerLocal.classList.add('hidden');

  if (tieneHeaderPropio) {
    if (headerPrincipal) headerPrincipal.classList.add('hidden');
    if (headerBebidas) headerBebidas.classList.toggle('hidden', seccion !== 'bebidas');
    if (headerViveres) headerViveres.classList.toggle('hidden', seccion !== 'viveres');
    if (headerCarnes) headerCarnes.classList.toggle('hidden', !esCarnesOCharc);
    if (headerComida) headerComida.classList.toggle('hidden', seccion !== 'comida');
    if (headerTransporte) headerTransporte.classList.toggle('hidden', seccion !== 'transporte');
    if (headerFarmacia) headerFarmacia.classList.toggle('hidden', seccion !== 'farmacia');
    if (headerFerreteria) headerFerreteria.classList.toggle('hidden', seccion !== 'ferreteria');
    if (headerPanaderia) headerPanaderia.classList.toggle('hidden', seccion !== 'panaderia');
    if (bannerPromo) bannerPromo.classList.add('hidden');
    if (homePills) homePills.classList.add('hidden');
    if (btnVolverCat) btnVolverCat.classList.add('hidden');
    if (btnNoLoVes) btnNoLoVes.classList.add('hidden');
    if (mainCat) {
      mainCat.classList.remove('-mt-3.5', 'bg-white');
      mainCat.classList.add('bg-[#F8F9FD]');
      mainCat.classList.toggle('pt-2', seccion !== 'transporte');
      mainCat.classList.toggle('pt-0', seccion === 'transporte');
      mainCat.scrollTop = 0;
    }
  } else {
    if (headerPrincipal) headerPrincipal.classList.remove('hidden');
    if (headerBebidas) headerBebidas.classList.add('hidden');
    if (headerViveres) headerViveres.classList.add('hidden');
    if (headerCarnes) headerCarnes.classList.add('hidden');
    if (headerComida) headerComida.classList.add('hidden');
    if (headerTransporte) headerTransporte.classList.add('hidden');
    if (headerFarmacia) headerFarmacia.classList.add('hidden');
    if (headerFerreteria) headerFerreteria.classList.add('hidden');
    if (headerPanaderia) headerPanaderia.classList.add('hidden');
    if (bannerPromo) bannerPromo.classList.remove('hidden');
    if (homePills) homePills.classList.remove('hidden');
    if (btnVolverCat) btnVolverCat.classList.remove('hidden');
    if (btnNoLoVes) btnNoLoVes.classList.remove('hidden');
    if (mainCat) {
      mainCat.classList.remove('pt-2', 'pt-0', '-mt-3.5');
      mainCat.classList.add('bg-[#F8F9FD]');
    }
  }

  if (esCarnesOCharc) {
    seleccionarFiltroCarnes(seccion === 'charcuteria' ? 'charcuteria' : 'todos');
    categoriasRenderizadas.carnes = true;
    categoriasRenderizadas.charcuteria = true;
  } else if (seccion === 'comida') {
    renderizarLocalesComerciales();
    categoriasRenderizadas.comida = true;
  } else if (seccion === 'viveres') {
    if (!categoriasRenderizadas.viveres || categoriasSucias.viveres) {
      renderizarSeccionViveres();
    } else {
      sincronizarControlesViveresEnPantalla();
    }
  } else if (!categoriasRenderizadas[seccion] && seccion !== 'transporte') {
    renderizarCategoriaIndividual(seccion);
  } else if (categoriasSucias[seccion]) {
    renderizarCategoriaIndividual(seccion);
  } else if (seccion === 'bebidas') {
    renderizarSeccionBebidas();
  } else if (seccion === 'farmacia') {
    renderizarSeccionFarmacia();
  } else if (seccion === 'ferreteria') {
    renderizarSeccionFerreteria();
  } else if (seccion === 'panaderia') {
    renderizarSeccionPanaderia();
  }

  const secDestino = document.getElementById(esCarnesOCharc ? 'sec-carnes' : `sec-${seccion}`);
  if (secDestino) secDestino.classList.remove('hidden');

  if (seccion === 'transporte') {
    actualizarNavActivo('transporte');
  } else {
    actualizarNavActivo('catalogo');
  }
  actualizarBarraCarritoBebidas();
  actualizarBarraCarritoViveres();
  actualizarBarraCarritoCarnes();
  actualizarBarraCarritoComida();
  actualizarBarraCarritoFarmacia();
  actualizarBarraCarritoFerreteria();
  actualizarBarraCarritoPanaderia();

  if (seccion === 'transporte') {
    actualizarSaludoTransporte();
    actualizarRecapTransporte();
    actualizarUIPreciosTransporte();
    volverAlHubTransporte(true);
  }
}

let servicioTransporteActual = 'moto';

function inicializarMapaTransporteSiHaceFalta() {
  setTimeout(() => {
    if (typeof L === 'undefined') return;
    if (!mapaRuta) {
      mapaRuta = L.map('mapa-interactivo-ruta', { zoomControl: true, attributionControl: false }).setView(puntoOrigen, 15);
      aplicarCapaConRespaldoEsri(mapaRuta, false);
      dibujarZonaSalomEnMapa(mapaRuta, false);
      dibujarLimiteNirguaEnMapa(mapaRuta);

      mapaRuta.on('click', async (e) => {
        const lat = e.latlng.lat;
        const lng = e.latlng.lng;

        if (modoSeleccionMapaTransporte === 'origen') {
          modoSeleccionMapaTransporte = 'destino';
          actualizarIndicadorModoMapaOrigen(false);
          await establecerOrigenPorCoords(lat, lng, true);
          return;
        }

        await establecerDestinoPorCoords(lat, lng, true);
      });

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (pos) => {
          await establecerOrigenPorCoords(pos.coords.latitude, pos.coords.longitude, false);
          if (mapaRuta) mapaRuta.setView(puntoOrigen, 16);
        }, () => { actualizarMarcadorOrigen(); });
      } else {
        actualizarMarcadorOrigen();
      }
    } else {
      mapaRuta.invalidateSize();
    }
  }, 120);
}

const TRANSPORTE_DIR_RECIENTES_KEY = 'flash_transporte_recientes_v1';
const TRANSPORTE_DIR_FAVORITAS_KEY = 'flash_transporte_favoritas_v1';
let tabDireccionesTransporteActual = 'recientes';
let pasajeroDireccionesModo = 'yo';

const TRANSPORTE_SUGERENCIAS_NIRGUA = [
  { nombre: 'Plaza Bolívar de Nirgua', subtitulo: 'Centro de Nirgua, Yaracuy', lat: 10.1506, lng: -68.5653, icono: 'location_city' },
  { nombre: 'Hospital Padre Oliveros', subtitulo: 'Av. Bolívar, Nirgua', lat: 10.1544, lng: -68.5625, icono: 'local_hospital' },
  { nombre: 'Mercado Municipal de Nirgua', subtitulo: 'Zona Comercial Centro', lat: 10.1489, lng: -68.5668, icono: 'storefront' },
  { nombre: 'Las Tunitas / Terminal', subtitulo: 'Sector Las Tunitas, Nirgua', lat: 10.1448, lng: -68.5720, icono: 'directions_bus' }
];

function leerListaDireccionesTransporte(clave) {
  try {
    const raw = localStorage.getItem(clave);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function guardarListaDireccionesTransporte(clave, lista) {
  try {
    localStorage.setItem(clave, JSON.stringify((lista || []).slice(0, 12)));
  } catch (e) {}
}

function normalizarNombreDireccion(texto) {
  return String(texto || '').trim().toLowerCase();
}

function guardarDireccionRecienteTransporte(nombre, lat, lng, subtitulo = 'Dirección guardada') {
  const limpio = String(nombre || '').trim();
  if (!limpio || limpio === 'No seleccionado' || limpio === 'Punto marcado en mapa' || limpio.startsWith('Calculando') || limpio.startsWith('Actualizando')) return;
  const recientes = leerListaDireccionesTransporte(TRANSPORTE_DIR_RECIENTES_KEY)
    .filter((item) => normalizarNombreDireccion(item.nombre) !== normalizarNombreDireccion(limpio));
  recientes.unshift({
    nombre: limpio,
    subtitulo,
    lat: Number(lat) || NIRGUA_CENTRO_COORDS[0],
    lng: Number(lng) || NIRGUA_CENTRO_COORDS[1],
    icono: 'history'
  });
  guardarListaDireccionesTransporte(TRANSPORTE_DIR_RECIENTES_KEY, recientes.slice(0, 8));
}

function obtenerItemsVisiblesDireccionesTransporte() {
  const favoritas = leerListaDireccionesTransporte(TRANSPORTE_DIR_FAVORITAS_KEY);
  const favSet = new Set(favoritas.map((f) => normalizarNombreDireccion(f.nombre)));

  if (tabDireccionesTransporteActual === 'favoritos') {
    return { items: favoritas, favSet, esFallback: false };
  }

  const recientes = leerListaDireccionesTransporte(TRANSPORTE_DIR_RECIENTES_KEY);
  if (recientes.length > 0) {
    return { items: recientes, favSet, esFallback: false };
  }
  return { items: TRANSPORTE_SUGERENCIAS_NIRGUA, favSet, esFallback: true };
}

function renderizarDireccionesTransporte() {
  const cont = document.getElementById('lista-direcciones-transporte');
  if (!cont) return;

  const { items, favSet, esFallback } = obtenerItemsVisiblesDireccionesTransporte();
  if (items.length === 0) {
    cont.innerHTML = `
      <div class="rounded-[16px] border border-[#E6E4EE] bg-[#F4F3F8] p-4 text-center">
        <span class="material-symbols-outlined text-[24px] text-[#484459] mb-1">bookmark_border</span>
        <p class="text-[13px] font-semibold text-[#0B0B0B]">No tienes favoritos aún</p>
        <p class="text-[12px] text-[#484459] mt-0.5">Toca la estrella en cualquiera de tus direcciones recientes para guardarla aquí.</p>
      </div>`;
    return;
  }

  cont.innerHTML = items.map((item, idx) => {
    const esFav = favSet.has(normalizarNombreDireccion(item.nombre));
    const subtitulo = item.subtitulo || (esFallback ? 'Lugar frecuente en Nirgua' : 'Dirección reciente');
    const icono = item.icono || (tabDireccionesTransporteActual === 'favoritos' ? 'star' : 'schedule');
    return `
      <div class="flex items-center justify-between gap-2 rounded-[16px] bg-[#F4F3F8] hover:bg-[#ECEAF4] transition-colors px-3 py-2.5 border border-transparent">
        <button type="button" onclick="seleccionarDireccionListaTransporte(${idx})" class="flex-1 min-w-0 flex items-center gap-3 text-left">
          <span class="w-9 h-9 rounded-full bg-[#2E2A42] text-[#36D1A6] inline-flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[18px]">${icono}</span>
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-[14px] font-semibold text-[#0B0B0B] truncate">${escaparHtml(item.nombre)}</span>
            <span class="block text-[12px] text-[#484459] truncate">${escaparHtml(subtitulo)}</span>
          </span>
        </button>
        <button type="button" onclick="toggleFavoritaTransporte(${idx})" aria-label="${esFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}" title="${esFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}" class="w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0 transition-colors ${esFav ? 'text-[#E91E63] bg-white' : 'text-[#484459] hover:bg-white'}">
          <span class="material-symbols-outlined text-[18px]" style="font-variation-settings: 'FILL' ${esFav ? 1 : 0};">favorite</span>
        </button>
      </div>`;
  }).join('');
}
window.renderizarDireccionesTransporte = renderizarDireccionesTransporte;

function seleccionarDireccionListaTransporte(idx) {
  const { items } = obtenerItemsVisiblesDireccionesTransporte();
  const item = items[idx];
  if (!item) return;

  puntoDestino = [Number(item.lat) || NIRGUA_CENTRO_COORDS[0], Number(item.lng) || NIRGUA_CENTRO_COORDS[1]];
  textoDestinoStr = item.nombre;
  destinoNombreCliente = item.nombre;
  const inpDest = document.getElementById('inputBuscadorDestino');
  if (inpDest) inpDest.value = item.nombre;
  ocultarSugerenciasDireccion('sugerencias-destino-transporte');
  actualizarRecapTransporte();
}
window.seleccionarDireccionListaTransporte = seleccionarDireccionListaTransporte;

function toggleFavoritaTransporte(idx) {
  const { items } = obtenerItemsVisiblesDireccionesTransporte();
  const item = items[idx];
  if (!item) return;

  const favoritas = leerListaDireccionesTransporte(TRANSPORTE_DIR_FAVORITAS_KEY);
  const existeIdx = favoritas.findIndex((f) => normalizarNombreDireccion(f.nombre) === normalizarNombreDireccion(item.nombre));
  if (existeIdx >= 0) {
    favoritas.splice(existeIdx, 1);
  } else {
    favoritas.unshift({
      nombre: item.nombre,
      subtitulo: item.subtitulo || 'Favorito guardado',
      lat: Number(item.lat) || NIRGUA_CENTRO_COORDS[0],
      lng: Number(item.lng) || NIRGUA_CENTRO_COORDS[1],
      icono: 'favorite'
    });
  }
  guardarListaDireccionesTransporte(TRANSPORTE_DIR_FAVORITAS_KEY, favoritas);
  renderizarDireccionesTransporte();
}
window.toggleFavoritaTransporte = toggleFavoritaTransporte;

function cambiarTabDireccionesTransporte(tab) {
  tabDireccionesTransporteActual = tab === 'favoritos' ? 'favoritos' : 'recientes';
  const btnRec = document.getElementById('tab-trans-recientes');
  const btnFav = document.getElementById('tab-trans-favoritos');
  const heading = document.getElementById('transporte-dir-lista-heading');

  const clsAct = 'btn-tactil inline-flex items-center justify-center rounded-full bg-[#36D1A6] text-[#002117] px-5 py-2 text-[13px] font-bold transition-colors';
  const clsInact = 'btn-tactil inline-flex items-center justify-center rounded-full bg-[#F4F3F8] text-[#484459] px-5 py-2 text-[13px] font-medium transition-colors hover:opacity-90';

  if (btnRec) {
    btnRec.className = tabDireccionesTransporteActual === 'recientes' ? clsAct : clsInact;
    btnRec.setAttribute('aria-pressed', String(tabDireccionesTransporteActual === 'recientes'));
  }
  if (btnFav) {
    btnFav.className = tabDireccionesTransporteActual === 'favoritos' ? clsAct : clsInact;
    btnFav.setAttribute('aria-pressed', String(tabDireccionesTransporteActual === 'favoritos'));
  }
  if (heading) {
    heading.textContent = tabDireccionesTransporteActual === 'favoritos' ? 'Direcciones favoritas' : 'Direcciones recientes';
  }
  renderizarDireccionesTransporte();
}
window.cambiarTabDireccionesTransporte = cambiarTabDireccionesTransporte;

function limpiarOrigenTransporte() {
  const inp = document.getElementById('inputBuscadorOrigen');
  if (inp) {
    inp.value = '';
    inp.focus();
  }
  origenNombreCliente = '';
  ocultarSugerenciasDireccion('sugerencias-origen-transporte');
}
window.limpiarOrigenTransporte = limpiarOrigenTransporte;

function limpiarDestinoTransporte() {
  const inp = document.getElementById('inputBuscadorDestino');
  if (inp) {
    inp.value = '';
    inp.focus();
  }
  puntoDestino = null;
  textoDestinoStr = 'No seleccionado';
  destinoNombreCliente = '';
  ocultarSugerenciasDireccion('sugerencias-destino-transporte');
}
window.limpiarDestinoTransporte = limpiarDestinoTransporte;

function toggleParadaExtraTransporte(forzar = null) {
  const wrap = document.getElementById('transporte-parada-wrap');
  if (!wrap) return;
  const mostrar = forzar !== null ? Boolean(forzar) : wrap.classList.contains('hidden');
  wrap.classList.toggle('hidden', !mostrar);
  const inp = document.getElementById('input-transporte-parada');
  if (mostrar && inp) {
    setTimeout(() => inp.focus(), 50);
  } else if (!mostrar && inp) {
    inp.value = '';
  }
}
window.toggleParadaExtraTransporte = toggleParadaExtraTransporte;

function togglePasajeroDireccionesTransporte() {
  const wrap = document.getElementById('transporte-dir-otro-wrap');
  if (wrap) wrap.classList.toggle('hidden');
}
window.togglePasajeroDireccionesTransporte = togglePasajeroDireccionesTransporte;

function seleccionarPasajeroDireccionesTransporte(quien) {
  pasajeroDireccionesModo = quien === 'otro' ? 'otro' : 'yo';
  const lbl = document.getElementById('lbl-transporte-pasajero');
  const btnYo = document.getElementById('btn-pasajero-yo');
  const btnOtro = document.getElementById('btn-pasajero-otro');
  const campos = document.getElementById('transporte-dir-otro-campos');

  const clsSel = 'px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#36D1A6] text-[#002117]';
  const clsIdle = 'px-2.5 py-1 rounded-full text-[11px] font-bold bg-white text-[#484459] border border-[#DFDCE8]';

  if (lbl) lbl.textContent = pasajeroDireccionesModo === 'otro' ? 'Otra persona' : 'Viajo yo';
  if (btnYo) btnYo.className = pasajeroDireccionesModo === 'yo' ? clsSel : clsIdle;
  if (btnOtro) btnOtro.className = pasajeroDireccionesModo === 'otro' ? clsSel : clsIdle;
  if (campos) campos.classList.toggle('hidden', pasajeroDireccionesModo !== 'otro');
  if (pasajeroDireccionesModo === 'yo') {
    const wrap = document.getElementById('transporte-dir-otro-wrap');
    if (wrap) wrap.classList.add('hidden');
  }
}
window.seleccionarPasajeroDireccionesTransporte = seleccionarPasajeroDireccionesTransporte;

let mapaConfirmarOrigen = null;
let confirmarOrigenTimer = null;
let mapaConfirmarLlegada = null;
let confirmarLlegadaTimer = null;
let metodoPagoConfirmarViaje = 'pago_movil';

function ocultarTodasSubVistasTransporte({ mostrarNav = false, quitarPb0 = true } = {}) {
  const vistasFlex = [
    'transporte-direcciones-viaje',
    'transporte-confirmar-origen',
    'transporte-confirmar-llegada',
    'transporte-confirmar-viaje',
    'transporte-envios-paso1',
    'transporte-envios-paso2',
    'transporte-envios-paso3',
    'transporte-programar-paso1',
    'transporte-programar-paso2',
    'transporte-buscando-conductor',
    'transporte-flujo-mapa'
  ];
  const hub = document.getElementById('transporte-hub-inicio');
  if (hub) hub.classList.add('hidden');
  vistasFlex.forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.add('hidden');
      el.classList.remove('flex');
    }
  });
  [
    'header-transporte-hub',
    'header-transporte-direcciones',
    'header-transporte-confirmar-origen',
    'header-transporte-confirmar-llegada',
    'header-transporte-confirmar-viaje',
    'header-transporte-envios-paso1',
    'header-transporte-envios-paso2',
    'header-transporte-envios-paso3',
    'header-transporte-programar-paso1',
    'header-transporte-programar-paso2',
    'header-transporte-buscando',
    'header-transporte-urbano',
    'header-transporte-rural'
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });

  const navInf = document.getElementById('barra-inferior-cliente');
  if (navInf) navInf.classList.toggle('hidden', !mostrarNav);
  const mainCat = document.getElementById('main-catalogo');
  if (mainCat) {
    if (quitarPb0) mainCat.classList.remove('!pb-0');
    mainCat.scrollTop = 0;
  }
}

function aplicarAislamientoVehiculoTransporte(modo) {
  const m = (modo || (typeof servicioTransporteActual !== 'undefined' ? servicioTransporteActual : '') || '').toLowerCase();
  const soloCarro = (m === 'viajes');
  const soloMoto = (m === 'moto' || m === 'promo_nirgua');

  const btnCatMoto = document.getElementById('btn-cat-moto');
  const btnCatCarro = document.getElementById('btn-cat-carro');
  const vehCont = document.getElementById('vehicle-container');
  const wrapMoto = document.getElementById('tarifa-wrap-moto');
  const wrapCarro = document.getElementById('tarifa-wrap-carro');
  const ruralVehWrap = document.getElementById('transporte-rural-vehiculo-wrap');

  if (soloCarro) {
    tipoTransporteSeleccionado = 'carro';
    if (btnCatMoto) btnCatMoto.classList.add('hidden');
    if (btnCatCarro) btnCatCarro.classList.remove('hidden');
    if (vehCont) { vehCont.classList.remove('grid-cols-2'); vehCont.classList.add('grid-cols-1'); }
    if (wrapMoto) wrapMoto.classList.add('hidden');
    if (wrapCarro) wrapCarro.classList.remove('hidden');
    if (ruralVehWrap) ruralVehWrap.classList.add('hidden');
    document.querySelectorAll('#rural-tariffs-list .moto-box').forEach((el) => {
      el.classList.add('hidden');
      if (el.parentElement) { el.parentElement.classList.remove('grid-cols-2'); el.parentElement.classList.add('grid-cols-1'); }
    });
    document.querySelectorAll('#rural-tariffs-list .carro-box').forEach((el) => el.classList.remove('hidden'));
  } else if (soloMoto) {
    tipoTransporteSeleccionado = 'moto';
    if (btnCatCarro) btnCatCarro.classList.add('hidden');
    if (btnCatMoto) btnCatMoto.classList.remove('hidden');
    if (vehCont) { vehCont.classList.remove('grid-cols-2'); vehCont.classList.add('grid-cols-1'); }
    if (wrapCarro) wrapCarro.classList.add('hidden');
    if (wrapMoto) wrapMoto.classList.remove('hidden');
    if (ruralVehWrap) ruralVehWrap.classList.add('hidden');
    document.querySelectorAll('#rural-tariffs-list .carro-box').forEach((el) => {
      el.classList.add('hidden');
      if (el.parentElement) { el.parentElement.classList.remove('grid-cols-2'); el.parentElement.classList.add('grid-cols-1'); }
    });
    document.querySelectorAll('#rural-tariffs-list .moto-box').forEach((el) => el.classList.remove('hidden'));
  } else {
    if (btnCatMoto) btnCatMoto.classList.remove('hidden');
    if (btnCatCarro) btnCatCarro.classList.remove('hidden');
    if (vehCont) { vehCont.classList.remove('grid-cols-1'); vehCont.classList.add('grid-cols-2'); }
    if (wrapMoto) wrapMoto.classList.remove('hidden');
    if (wrapCarro) wrapCarro.classList.remove('hidden');
    if (ruralVehWrap) ruralVehWrap.classList.remove('hidden');
    document.querySelectorAll('#rural-tariffs-list .moto-box, #rural-tariffs-list .carro-box').forEach((el) => {
      el.classList.remove('hidden');
      if (el.parentElement) { el.parentElement.classList.remove('grid-cols-1'); el.parentElement.classList.add('grid-cols-2'); }
    });
  }
}
window.aplicarAislamientoVehiculoTransporte = aplicarAislamientoVehiculoTransporte;

function mostrarVistaTransporte(viewId, headerId, { fullscreen = false } = {}) {
  ocultarTodasSubVistasTransporte({ mostrarNav: !fullscreen, quitarPb0: !fullscreen });
  const view = document.getElementById(viewId);
  const hdr = document.getElementById(headerId);
  const mainCat = document.getElementById('main-catalogo');
  if (hdr) hdr.classList.remove('hidden');
  if (view) {
    view.classList.remove('hidden');
    if (viewId !== 'transporte-hub-inicio') view.classList.add('flex');
  }
  if (mainCat && fullscreen) mainCat.classList.add('!pb-0');
}

function actualizarEtiquetaConfirmarOrigen(texto) {
  const lbl = document.getElementById('lbl-confirmar-origen-direccion');
  if (lbl) lbl.textContent = texto || 'Tu ubicación actual';
}

function actualizarEtiquetaConfirmarLlegada(texto) {
  const lbl = document.getElementById('lbl-confirmar-llegada-direccion');
  if (lbl) lbl.textContent = texto || 'Mueve el mapa para fijar tu destino';
}

function inicializarMapaConfirmarOrigen() {
  setTimeout(() => {
    if (typeof L === 'undefined') return;
    const centro = (Array.isArray(puntoOrigen) && puntoOrigen.length === 2)
      ? puntoOrigen
      : (clienteLatActual && clienteLngActual ? [clienteLatActual, clienteLngActual] : NIRGUA_CENTRO_COORDS);

    if (!mapaConfirmarOrigen) {
      mapaConfirmarOrigen = L.map('mapa-confirmar-origen', { zoomControl: false, attributionControl: false }).setView(centro, 17);
      aplicarCapaConRespaldoEsri(mapaConfirmarOrigen, false);

      mapaConfirmarOrigen.on('click', (e) => {
        mapaConfirmarOrigen.panTo(e.latlng, { animate: true });
      });

      mapaConfirmarOrigen.on('moveend', () => {
        const confView = document.getElementById('transporte-confirmar-origen');
        if (!confView || confView.classList.contains('hidden')) return;

        const c = mapaConfirmarOrigen.getCenter();
        puntoOrigen = [c.lat, c.lng];
        gpsOrigenActivado = true;

        // Si el cliente escribió o eligió un nombre, conservarlo al mover el mapa
        if (origenNombreCliente) {
          textoOrigenStr = origenNombreCliente;
          const inpOrig = document.getElementById('inputBuscadorOrigen');
          if (inpOrig) inpOrig.value = origenNombreCliente;
          actualizarEtiquetaConfirmarOrigen(origenNombreCliente);
          actualizarRecapTransporte();
          return;
        }

        actualizarEtiquetaConfirmarOrigen('Actualizando punto de recogida...');

        clearTimeout(confirmarOrigenTimer);
        confirmarOrigenTimer = setTimeout(async () => {
          const lat = c.lat;
          const lng = c.lng;
          const nombreReal = await resolverNombreLugarPorCoords(lat, lng);
          if (origenNombreCliente) return;
          if (!puntoOrigen || Math.abs(puntoOrigen[0] - lat) > 0.0001 || Math.abs(puntoOrigen[1] - lng) > 0.0001) return;
          textoOrigenStr = nombreReal;
          const inpOrig = document.getElementById('inputBuscadorOrigen');
          if (inpOrig) inpOrig.value = nombreReal;
          actualizarEtiquetaConfirmarOrigen(nombreReal);
          actualizarRecapTransporte();
        }, 280);
      });
    } else {
      mapaConfirmarOrigen.invalidateSize();
      mapaConfirmarOrigen.setView(centro, 17, { animate: false });
    }
  }, 100);
}

function centrarMapaConfirmarOrigenGPS() {
  if (!navigator.geolocation) {
    mostrarToast('Tu navegador no soporta geolocalización.', 'GPS', 'info');
    return;
  }
  actualizarEtiquetaConfirmarOrigen('Ubicando tu GPS...');
  navigator.geolocation.getCurrentPosition(async (pos) => {
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    origenNombreCliente = '';
    puntoOrigen = [lat, lng];
    gpsOrigenActivado = true;
    if (mapaConfirmarOrigen) {
      mapaConfirmarOrigen.setView([lat, lng], 17, { animate: true });
    }
    const nombreReal = await resolverNombreLugarPorCoords(lat, lng);
    textoOrigenStr = nombreReal;
    const inpOrig = document.getElementById('inputBuscadorOrigen');
    if (inpOrig) inpOrig.value = nombreReal;
    actualizarEtiquetaConfirmarOrigen(nombreReal);
  }, () => {
    mostrarToast('No pudimos obtener tu ubicación GPS exacta. Mueve el mapa manualmente.', 'GPS', 'warning');
  }, { enableHighAccuracy: true, timeout: 8000 });
}
window.centrarMapaConfirmarOrigenGPS = centrarMapaConfirmarOrigenGPS;

function abrirConfirmarLugarOrigen() {
  mostrarVistaTransporte('transporte-confirmar-origen', 'header-transporte-confirmar-origen', { fullscreen: true });

  const inpOrig = document.getElementById('inputBuscadorOrigen');
  const etiquetaInicial = (textoOrigenStr && textoOrigenStr !== 'No seleccionado' && !textoOrigenStr.startsWith('Ubicando'))
    ? textoOrigenStr
    : (inpOrig && inpOrig.value.trim() ? inpOrig.value.trim() : 'Tu ubicación actual');
  actualizarEtiquetaConfirmarOrigen(etiquetaInicial);
  inicializarMapaConfirmarOrigen();
}
window.abrirConfirmarLugarOrigen = abrirConfirmarLugarOrigen;

function regresarADireccionesDesdeConfirmarOrigen() {
  abrirServicioTransporte(servicioTransporteActual || 'viajes');
}
window.regresarADireccionesDesdeConfirmarOrigen = regresarADireccionesDesdeConfirmarOrigen;

function inicializarMapaConfirmarLlegada() {
  setTimeout(() => {
    if (typeof L === 'undefined') return;
    const baseOrig = (Array.isArray(puntoOrigen) && puntoOrigen.length === 2) ? puntoOrigen : NIRGUA_CENTRO_COORDS;
    const centro = (Array.isArray(puntoDestino) && puntoDestino.length === 2)
      ? puntoDestino
      : [baseOrig[0] + 0.0025, baseOrig[1] + 0.0025];

    if (!puntoDestino) {
      puntoDestino = [...centro];
    }

    if (!mapaConfirmarLlegada) {
      mapaConfirmarLlegada = L.map('mapa-confirmar-llegada', { zoomControl: false, attributionControl: false }).setView(centro, 16);
      aplicarCapaConRespaldoEsri(mapaConfirmarLlegada, false);

      mapaConfirmarLlegada.on('click', (e) => {
        mapaConfirmarLlegada.panTo(e.latlng, { animate: true });
      });

      mapaConfirmarLlegada.on('moveend', () => {
        const llegView = document.getElementById('transporte-confirmar-llegada');
        if (!llegView || llegView.classList.contains('hidden')) return;

        const c = mapaConfirmarLlegada.getCenter();
        puntoDestino = [c.lat, c.lng];

        // Si el cliente escribió o eligió un nombre, conservarlo al mover el mapa
        if (destinoNombreCliente) {
          textoDestinoStr = destinoNombreCliente;
          const inpDest = document.getElementById('inputBuscadorDestino');
          if (inpDest) inpDest.value = destinoNombreCliente;
          actualizarEtiquetaConfirmarLlegada(destinoNombreCliente);
          actualizarRecapTransporte();
          return;
        }

        actualizarEtiquetaConfirmarLlegada('Actualizando destino...');

        clearTimeout(confirmarLlegadaTimer);
        confirmarLlegadaTimer = setTimeout(async () => {
          const lat = c.lat;
          const lng = c.lng;
          const nombreReal = await resolverNombreLugarPorCoords(lat, lng);
          if (destinoNombreCliente) return;
          if (!puntoDestino || Math.abs(puntoDestino[0] - lat) > 0.0001 || Math.abs(puntoDestino[1] - lng) > 0.0001) return;
          textoDestinoStr = nombreReal;
          const inpDest = document.getElementById('inputBuscadorDestino');
          if (inpDest) inpDest.value = nombreReal;
          actualizarEtiquetaConfirmarLlegada(nombreReal);
          actualizarRecapTransporte();
        }, 280);
      });
    } else {
      mapaConfirmarLlegada.invalidateSize();
      mapaConfirmarLlegada.setView(centro, 16, { animate: false });
    }
  }, 100);
}

function centrarMapaConfirmarLlegadaGPS() {
  const destinoBase = (Array.isArray(puntoOrigen) && puntoOrigen.length === 2)
    ? puntoOrigen
    : (clienteLatActual && clienteLngActual ? [clienteLatActual, clienteLngActual] : NIRGUA_CENTRO_COORDS);
  if (mapaConfirmarLlegada) {
    mapaConfirmarLlegada.setView(destinoBase, 16, { animate: true });
  }
}
window.centrarMapaConfirmarLlegadaGPS = centrarMapaConfirmarLlegadaGPS;

function abrirConfirmarLugarLlegada() {
  if (mapaConfirmarOrigen) {
    const c = mapaConfirmarOrigen.getCenter();
    puntoOrigen = [c.lat, c.lng];
    gpsOrigenActivado = true;
  }

  mostrarVistaTransporte('transporte-confirmar-llegada', 'header-transporte-confirmar-llegada', { fullscreen: true });

  const inpDest = document.getElementById('inputBuscadorDestino');
  const etiquetaInicial = destinoNombreCliente
    || (textoDestinoStr && textoDestinoStr !== 'No seleccionado' && !textoDestinoStr.startsWith('Calculando')
      ? textoDestinoStr
      : (inpDest && inpDest.value.trim() ? inpDest.value.trim() : 'Mueve el mapa para fijar tu destino'));
  actualizarEtiquetaConfirmarLlegada(etiquetaInicial);
  inicializarMapaConfirmarLlegada();
}
window.abrirConfirmarLugarLlegada = abrirConfirmarLugarLlegada;

function regresarAOrigenDesdeLlegada() {
  abrirConfirmarLugarOrigen();
}
window.regresarAOrigenDesdeLlegada = regresarAOrigenDesdeLlegada;

function calcularTarifaParaVehiculoEnConfirmacion(vehiculo) {
  const esCarro = vehiculo === 'carro';
  seleccionarCategoriaVehiculo(esCarro ? 'carro' : 'moto');

  if (!puntoOrigen || !puntoDestino) {
    tarifaCarroCalculadaActual = null;
    precioTransporte = esCarro
      ? obtenerConfigTarifaCarroNirgua().precioBase
      : (parseFloat(tarifasTransporte.moto_corta) || 0.70);
    return { metros: 0, precio: precioTransporte };
  }

  const metros = calcularDistanciaMetros(puntoOrigen, puntoDestino);
  const esSalom = evaluarRutaSalomNirgua(false);
  if (esSalom) {
    if (esCarro) tarifaCarroCalculadaActual = precioTransporte;
    return { metros, precio: precioTransporte };
  }

  if (!esCarro) {
    const res = calcularTarifaConLimiteNirgua(metros, puntoDestino, puntoOrigen);
    precioTransporte = res.total;
    tarifasTransporte[claveTarifaSeleccionada] = res.total;
  } else {
    const resCarro = calcularTarifaCarroConLimiteNirgua(metros, puntoDestino, puntoOrigen);
    tarifaCarroCalculadaActual = resCarro.total;
    const claveCarro = resCarro.dentroDeNirgua ? 'carro_corto' : 'carro_salon';
    const sufijoExceso = resCarro.exceso.metrosFuera > 0 ? ` (+${resCarro.exceso.metrosFuera} m fuera límite)` : '';
    seleccionarTarifaEspecifica(
      'carro',
      claveCarro,
      resCarro.dentroDeNirgua
        ? 'Carro en Nirgua (Tarifa fija)'
        : `Carro Fuera Límite${sufijoExceso}`
    );
    precioTransporte = resCarro.total;
    actualizarUIPreciosTransporte();
  }

  return { metros, precio: precioTransporte };
}

function renderizarResumenConfirmarViaje() {
  const vehiculo = (servicioTransporteActual === 'viajes' || tipoTransporteSeleccionado === 'carro') ? 'carro' : 'moto';
  const esCarro = (servicioTransporteActual === 'moto' || servicioTransporteActual === 'promo_nirgua')
    ? false
    : (servicioTransporteActual === 'viajes' ? true : vehiculo === 'carro');
  tipoTransporteSeleccionado = esCarro ? 'carro' : 'moto';
  servicioTransporteActual = esCarro ? 'viajes' : 'moto';

  const { metros, precio } = calcularTarifaParaVehiculoEnConfirmacion(esCarro ? 'carro' : 'moto');

  const titHdr = document.getElementById('titulo-confirmar-viaje');
  const imgEl = document.getElementById('img-confirmar-viaje-vehiculo');
  const etaEl = document.getElementById('lbl-confirmar-viaje-eta');
  const modEl = document.getElementById('lbl-confirmar-viaje-modelo');
  const condEl = document.getElementById('lbl-confirmar-viaje-conductor');
  const placaLbl = document.getElementById('lbl-confirmar-viaje-placa-label');
  const placaVal = document.getElementById('lbl-confirmar-viaje-placa');
  const badgePuestos = document.getElementById('badge-confirmar-viaje-puestos');

  if (titHdr) titHdr.textContent = esCarro ? 'Confirmar viaje en carro' : 'Confirmar viaje en moto';
  if (imgEl) {
    imgEl.onerror = function () {
      this.onerror = null;
      this.src = esCarro ? 'img/taxi icon.webp' : 'img/moto.webp';
    };
    imgEl.src = esCarro ? 'img/viajes.webp' : 'img/moto.webp';
    imgEl.alt = esCarro ? 'Carro Pedido Flash' : 'Moto Pedido Flash';
  }
  if (etaEl) etaEl.textContent = esCarro ? 'Llega en 4 min' : 'Llega en 3 min';
  if (modEl) modEl.textContent = esCarro ? 'Carro Flash • Confort' : 'Moto Flash • Express';
  if (condEl) condEl.textContent = esCarro ? 'Conductor en carro verificado • 4.9 ★' : 'Motorizado verificado • 4.9 ★';
  if (placaLbl) placaLbl.textContent = esCarro ? 'Servicio de carro' : 'Servicio en moto';
  if (placaVal) placaVal.textContent = claseCarreraSeleccionada || (esCarro ? 'Carro Corto / Estándar' : 'Moto Corta / Urbana');
  if (badgePuestos) {
    badgePuestos.classList.toggle('hidden', !esCarro);
    badgePuestos.classList.toggle('inline-flex', esCarro);
    badgePuestos.innerHTML = esCarro
      ? '<span class="material-symbols-outlined text-[#36D1A6] text-[16px]" aria-hidden="true">airline_seat_recline_normal</span><span>4 puestos • A/C</span>'
      : '';
  }

  const origEl = document.getElementById('lbl-confirmar-viaje-origen');
  const destEl = document.getElementById('lbl-confirmar-viaje-destino');
  const rowParada = document.getElementById('row-confirmar-viaje-parada');
  const lblParada = document.getElementById('lbl-confirmar-viaje-parada');
  const distEl = document.getElementById('lbl-confirmar-viaje-distancia');
  const montoEl = document.getElementById('lbl-confirmar-viaje-monto');
  const bsEl = document.getElementById('lbl-confirmar-viaje-bs');

  const inpOrig = document.getElementById('inputBuscadorOrigen');
  const inpDest = document.getElementById('inputBuscadorDestino');
  const inpParada = document.getElementById('input-transporte-parada');

  if (origEl) origEl.textContent = (textoOrigenStr && textoOrigenStr !== 'No seleccionado') ? textoOrigenStr : ((inpOrig && inpOrig.value.trim()) || 'Tu ubicación actual');
  if (destEl) destEl.textContent = (textoDestinoStr && textoDestinoStr !== 'No seleccionado') ? textoDestinoStr : ((inpDest && inpDest.value.trim()) || 'Destino en mapa');

  const valParada = inpParada ? inpParada.value.trim() : '';
  if (rowParada && lblParada) {
    rowParada.classList.toggle('hidden', !valParada);
    lblParada.textContent = valParada;
  }

  if (distEl) {
    distEl.textContent = metros > 0
      ? (metros < 1000 ? `(${metros} m)` : `(${(metros / 1000).toFixed(2)} km)`)
      : '';
  }
  if (montoEl) montoEl.textContent = `$${(Number(precio) || 0).toFixed(2)}`;
  if (bsEl) bsEl.textContent = formatearBs(Number(precio) || 0);
}

function cambiarVehiculoEnConfirmacion(vehiculo) {
  const esCarro = vehiculo === 'carro';
  seleccionarCategoriaVehiculo(esCarro ? 'carro' : 'moto');
  servicioTransporteActual = esCarro ? 'viajes' : 'moto';
  const badgeDir = document.getElementById('transporte-dir-modo-badge');
  if (badgeDir) badgeDir.innerText = esCarro ? 'Carro' : 'Moto';
  renderizarResumenConfirmarViaje();
}
window.cambiarVehiculoEnConfirmacion = cambiarVehiculoEnConfirmacion;

function aplicarEstilosMetodoPagoTarjeta(prefix, metodo) {
  const modo = metodo === 'efectivo' ? 'efectivo' : 'pago_movil';
  const btnMovil = document.getElementById(`btn-${prefix}-pago-movil`);
  const btnEfec = document.getElementById(`btn-${prefix}-efectivo`);
  const iconMovil = document.getElementById(`icon-${prefix}-pago-movil`);
  const iconEfec = document.getElementById(`icon-${prefix}-efectivo`);
  const cajaDatos = document.getElementById(`${prefix}-pago-movil-datos`);

  const clsSel = 'btn-tactil w-full rounded-[16px] bg-[#2E2A42] text-white border-2 border-[#36D1A6] p-3.5 flex items-center justify-between gap-3 text-left transition-colors';
  const clsIdle = 'btn-tactil w-full rounded-[16px] bg-[#F4F3F8] text-[#0B0B0B] border-2 border-transparent p-3.5 flex items-center justify-between gap-3 text-left transition-colors hover:opacity-95';

  const esMovil = modo === 'pago_movil';
  if (btnMovil) {
    btnMovil.className = esMovil ? clsSel : clsIdle;
    btnMovil.setAttribute('aria-checked', String(esMovil));
    const titM = btnMovil.querySelector('span.text-\\[15px\\]');
    const subM = btnMovil.querySelector('span.text-\\[11px\\]');
    if (titM) titM.className = `text-[15px] font-semibold ${esMovil ? 'text-white' : 'text-[#0B0B0B]'}`;
    if (subM) subM.className = `text-[11px] truncate ${esMovil ? 'text-[#B8B4C8]' : 'text-[#484459]'}`;
  }
  if (btnEfec) {
    btnEfec.className = !esMovil ? clsSel : clsIdle;
    btnEfec.setAttribute('aria-checked', String(!esMovil));
    const titE = btnEfec.querySelector('span.text-\\[15px\\]');
    const subE = btnEfec.querySelector('span.text-\\[11px\\]');
    if (titE) titE.className = `text-[15px] font-semibold ${!esMovil ? 'text-white' : 'text-[#0B0B0B]'}`;
    if (subE) subE.className = `text-[11px] ${!esMovil ? 'text-[#B8B4C8]' : 'text-[#484459]'}`;
  }
  if (iconMovil) {
    iconMovil.textContent = esMovil ? 'check_circle' : 'radio_button_unchecked';
    iconMovil.className = `material-symbols-outlined text-[22px] shrink-0 ${esMovil ? 'text-[#36D1A6]' : 'text-[#484459]'}`;
    iconMovil.style.fontVariationSettings = esMovil ? "'FILL' 1" : "'FILL' 0";
  }
  if (iconEfec) {
    iconEfec.textContent = !esMovil ? 'check_circle' : 'radio_button_unchecked';
    iconEfec.className = `material-symbols-outlined text-[22px] shrink-0 ${!esMovil ? 'text-[#36D1A6]' : 'text-[#484459]'}`;
    iconEfec.style.fontVariationSettings = !esMovil ? "'FILL' 1" : "'FILL' 0";
  }
  if (cajaDatos) cajaDatos.classList.toggle('hidden', !esMovil);

  if (typeof seleccionarMetodoPago === 'function') {
    seleccionarMetodoPago(modo);
  }
  return modo;
}

function seleccionarMetodoPagoConfirmarViaje(metodo) {
  metodoPagoConfirmarViaje = aplicarEstilosMetodoPagoTarjeta('conf', metodo);
}
window.seleccionarMetodoPagoConfirmarViaje = seleccionarMetodoPagoConfirmarViaje;

function copiarDatosPagoMovilTransporte(banco) {
  let datos = 'Banco N58 - 04262566854 - V-31060250';
  let nombreBanco = 'Banco N58';
  if (banco === 'provincial') {
    datos = 'Banco Provincial - 04144205169 - V-31060250';
    nombreBanco = 'Banco Provincial';
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(datos).then(() => {
      mostrarToast(`Datos de ${nombreBanco} copiados`, 'Copiado', 'success');
    }).catch(() => {
      mostrarToast(datos, nombreBanco, 'info');
    });
  } else {
    mostrarToast(datos, nombreBanco, 'info');
  }
}
window.copiarDatosPagoMovilTransporte = copiarDatosPagoMovilTransporte;

function abrirConfirmarViajeResumen() {
  mostrarVistaTransporte('transporte-confirmar-viaje', 'header-transporte-confirmar-viaje', { fullscreen: true });
  renderizarResumenConfirmarViaje();
  seleccionarMetodoPagoConfirmarViaje(metodoPagoActual === 'Efectivo' ? 'efectivo' : 'pago_movil');

  const nomCli = (document.getElementById('nombreCliente') || {}).value?.trim() || '';
  const telCli = (document.getElementById('telefonoCliente') || {}).value?.trim() || '';
  const cliBox = document.getElementById('conf-viaje-cliente-box');
  if (cliBox) {
    const falta = !nomCli || !telCli;
    cliBox.classList.toggle('hidden', !falta);
    cliBox.classList.toggle('flex', falta);
    const inpN = document.getElementById('conf-viaje-cliente-nombre');
    const inpT = document.getElementById('conf-viaje-cliente-tel');
    if (inpN && !inpN.value && nomCli) inpN.value = nomCli;
    if (inpT && !inpT.value && telCli) inpT.value = telCli;
  }
}
window.abrirConfirmarViajeResumen = abrirConfirmarViajeResumen;

function regresarALlegadaDesdeConfirmarViaje() {
  abrirConfirmarLugarLlegada();
}
window.regresarALlegadaDesdeConfirmarViaje = regresarALlegadaDesdeConfirmarViaje;

async function confirmarLlegadaYIrAConfirmarViaje() {
  if (mapaConfirmarLlegada) {
    const c = mapaConfirmarLlegada.getCenter();
    puntoDestino = [c.lat, c.lng];
    if (destinoNombreCliente) {
      textoDestinoStr = destinoNombreCliente;
      const inpDest = document.getElementById('inputBuscadorDestino');
      if (inpDest) inpDest.value = destinoNombreCliente;
    } else if (!textoDestinoStr || textoDestinoStr === 'No seleccionado' || textoDestinoStr.startsWith('Actualizando')) {
      const nomRes = await resolverNombreLugarPorCoords(c.lat, c.lng);
      textoDestinoStr = nomRes;
      const inpDest = document.getElementById('inputBuscadorDestino');
      if (inpDest) inpDest.value = nomRes;
    }
  }
  if (puntoDestino && textoDestinoStr && textoDestinoStr !== 'No seleccionado') {
    guardarDireccionRecienteTransporte(textoDestinoStr, puntoDestino[0], puntoDestino[1]);
  }
  abrirConfirmarViajeResumen();
}
window.confirmarLlegadaYIrAConfirmarViaje = confirmarLlegadaYIrAConfirmarViaje;

function confirmarViajeFinal() {
  const cliBox = document.getElementById('conf-viaje-cliente-box');
  const inpNomMain = document.getElementById('nombreCliente');
  const inpTelMain = document.getElementById('telefonoCliente');

  if (cliBox && !cliBox.classList.contains('hidden')) {
    const nVal = (document.getElementById('conf-viaje-cliente-nombre') || {}).value?.trim() || '';
    const tVal = (document.getElementById('conf-viaje-cliente-tel') || {}).value?.trim() || '';
    if (!nVal || !tVal) {
      mostrarToast('Ingresa tu nombre y teléfono para enviar el viaje.', 'Datos requeridos', 'error');
      return;
    }
    if (inpNomMain) inpNomMain.value = nVal;
    if (inpTelMain) inpTelMain.value = tVal;
  }

  if (!puntoOrigen) puntoOrigen = [...NIRGUA_CENTRO_COORDS];
  if (!puntoDestino) puntoDestino = [...NIRGUA_CENTRO_COORDS];
  gpsOrigenActivado = true;
  esPagoTransporteDirecto = true;
  clienteLatActual = puntoDestino[0];
  clienteLngActual = puntoDestino[1];

  const dirInput = document.getElementById('direccion');
  if (dirInput && textoDestinoStr && textoDestinoStr !== 'No seleccionado') {
    dirInput.value = textoDestinoStr;
  }

  const notasExtra = [];
  const paradaExtra = (document.getElementById('input-transporte-parada') || {}).value?.trim() || '';
  if (paradaExtra) notasExtra.push(`Parada: ${paradaExtra}`);
  if (pasajeroDireccionesModo === 'otro') {
    const dirOtroNom = (document.getElementById('input-transporte-dir-otro-nombre') || {}).value?.trim() || '';
    const dirOtroTel = (document.getElementById('input-transporte-dir-otro-tel') || {}).value?.trim() || '';
    if (dirOtroNom || dirOtroTel) {
      seleccionarBeneficiario('tercero');
      const inpTercero = document.getElementById('nombreTercero');
      if (inpTercero) inpTercero.value = [dirOtroNom, dirOtroTel ? `(${dirOtroTel})` : ''].filter(Boolean).join(' ');
      notasExtra.push(`Pasajero: ${dirOtroNom} ${dirOtroTel}`.trim());
    }
  }
  const inpNotaTrans = document.getElementById('input-nota-transporte');
  if (inpNotaTrans && notasExtra.length > 0) {
    const actualNota = inpNotaTrans.value.trim();
    const resumenExtra = notasExtra.join(' • ');
    if (!actualNota.includes(resumenExtra)) {
      inpNotaTrans.value = actualNota ? `${resumenExtra} • ${actualNota}` : resumenExtra;
    }
  }

  seleccionarMetodoPago(metodoPagoConfirmarViaje);
  const vehFinal = tipoTransporteSeleccionado === 'carro' ? 'carro' : 'moto';
  abrirBuscandoConductor({
    vehiculo: vehFinal,
    subtitulo: 'Conectando con conductores en Nirgua',
    titulo: vehFinal === 'carro' ? 'Buscando carro cercano...' : 'Buscando motorizado cercano...',
    detalle: 'Te avisaremos apenas se asigne tu unidad y placa.',
    origen: textoOrigenStr,
    destino: textoDestinoStr,
    pago: metodoPagoConfirmarViaje === 'efectivo' ? 'Efectivo' : 'Pago Móvil',
    monto: precioTransporte
  });
  enviarPedidoAConductor();
}
window.confirmarViajeFinal = confirmarViajeFinal;

function confirmarOrigenYIrAMapa() {
  if (mapaConfirmarOrigen) {
    const c = mapaConfirmarOrigen.getCenter();
    puntoOrigen = [c.lat, c.lng];
    gpsOrigenActivado = true;
  }

  mostrarVistaTransporte('transporte-flujo-mapa', 'header-transporte-urbano', { fullscreen: false });
  setTransporteCategoria(transporteModoZona || 'urbano');
  aplicarAislamientoVehiculoTransporte(servicioTransporteActual);
  actualizarUIPreciosTransporte();
  inicializarMapaTransporteSiHaceFalta();

  setTimeout(() => {
    actualizarMarcadorOrigen();
    if (puntoDestino && mapaRuta) {
      fijarMarcadorDestinoMapa(puntoDestino, textoDestinoStr || 'Destino');
      trazarLineaRuta();
      evaluarRutaSalomNirgua(false);
      const metros = calcularDistanciaMetros(puntoOrigen, puntoDestino);
      mostrarBarraCotizacionMapa(metros);
      try {
        mapaRuta.fitBounds([puntoOrigen, puntoDestino], { padding: [55, 55], maxZoom: 16 });
      } catch (e) {}
    } else if (mapaRuta && puntoOrigen) {
      mapaRuta.setView(puntoOrigen, 16);
    }
  }, 190);
}
window.confirmarOrigenYIrAMapa = confirmarOrigenYIrAMapa;

async function confirmarDireccionesYIrAMapa(irADirectoMapa = false) {
  const inpOrig = document.getElementById('inputBuscadorOrigen');
  const inpDest = document.getElementById('inputBuscadorDestino');
  const txtOrig = inpOrig ? inpOrig.value.trim() : '';
  const txtDest = inpDest ? inpDest.value.trim() : '';

  if (txtOrig && txtOrig !== 'Tu ubicación actual') {
    origenNombreCliente = txtOrig;
    textoOrigenStr = txtOrig;
    await buscarPuntoOrigenPorTexto();
  } else {
    origenNombreCliente = '';
    if (!gpsOrigenActivado) {
      if (clienteLatActual && clienteLngActual) {
        puntoOrigen = [clienteLatActual, clienteLngActual];
      }
      gpsOrigenActivado = true;
      textoOrigenStr = txtOrig || 'Tu ubicación actual';
    }
  }

  if (txtDest) {
    destinoNombreCliente = txtDest;
    textoDestinoStr = txtDest;
    if (!irADirectoMapa && !puntoDestino) {
      await buscarPuntoDestinoPorTexto();
    }
  } else {
    destinoNombreCliente = '';
  }

  if (puntoDestino && textoDestinoStr && textoDestinoStr !== 'No seleccionado') {
    guardarDireccionRecienteTransporte(textoDestinoStr, puntoDestino[0], puntoDestino[1]);
  }

  if (!irADirectoMapa && (servicioTransporteActual === 'viajes' || servicioTransporteActual === 'moto')) {
    abrirConfirmarLugarOrigen();
    return;
  }

  confirmarOrigenYIrAMapa();
}
window.confirmarDireccionesYIrAMapa = confirmarDireccionesYIrAMapa;

function regresarDesdeMapaTransporte() {
  if (servicioTransporteActual === 'viajes' || servicioTransporteActual === 'moto') {
    abrirConfirmarViajeResumen();
    return;
  }
  volverAlHubTransporte();
}
window.regresarDesdeMapaTransporte = regresarDesdeMapaTransporte;

function volverAlHubTransporte(silencioso = false) {
  ocultarTodasSubVistasTransporte({ mostrarNav: true, quitarPb0: true });
  const hub = document.getElementById('transporte-hub-inicio');
  const hHub = document.getElementById('header-transporte-hub');
  const mainCat = document.getElementById('main-catalogo');
  if (hub) hub.classList.remove('hidden');
  if (hHub) hHub.classList.remove('hidden');
  if (mainCat && !silencioso) mainCat.scrollTop = 0;
}
window.volverAlHubTransporte = volverAlHubTransporte;

// ================= FLUJO ENVÍOS FLASH (3 PASOS) =================
let enviosTipoPaqueteActual = 'Paquete pequeño';
let enviosOrigenCoords = null;
let enviosDestinoCoords = null;
let enviosOrigenTexto = 'Tu ubicación actual';
let enviosOrigenManual = false;
let enviosDestinoTexto = '';
let enviosDestinoManual = false;
let enviosPinModoActivo = 'destino'; // 'origen' | 'destino'
let mapaEnviosRuta = null;
let marcadorEnviosOrig = null;
let marcadorEnviosDest = null;
let lineaEnviosRuta = null;
let enviosAutocompleteTimer = null;
let ultimosResultadosEnvios = { origen: [], destino: [] };
let metodoPagoEnvios = 'pago_movil';

function abrirEnviosPaso1() {
  servicioTransporteActual = 'envios';
  setTransporteCategoria('urbano');
  seleccionarCategoriaVehiculo('moto');
  mostrarVistaTransporte('transporte-envios-paso1', 'header-transporte-envios-paso1', { fullscreen: true });

  const inpOrig = document.getElementById('envios-pickup-input');
  const inpOrigCont = document.getElementById('envios-pickup-contact');
  const nomCli = (document.getElementById('nombreCliente') || {}).value?.trim() || '';
  const telCli = (document.getElementById('telefonoCliente') || {}).value?.trim() || '';

  if (inpOrig && !inpOrig.value.trim()) {
    inpOrig.value = enviosOrigenTexto || 'Tu ubicación actual';
  }
  if (inpOrigCont && !inpOrigCont.value.trim() && (nomCli || telCli)) {
    inpOrigCont.value = `Entrega: ${[nomCli, telCli].filter(Boolean).join(' • ')}`;
  }

  if (!enviosOrigenCoords) {
    if (Array.isArray(puntoOrigen) && puntoOrigen.length === 2) {
      enviosOrigenCoords = [...puntoOrigen];
    } else if (clienteLatActual && clienteLngActual) {
      enviosOrigenCoords = [clienteLatActual, clienteLngActual];
    } else {
      enviosOrigenCoords = [...NIRGUA_CENTRO_COORDS];
    }
  }
}
window.abrirEnviosPaso1 = abrirEnviosPaso1;

function seleccionarTipoPaqueteEnvios(tipo) {
  enviosTipoPaqueteActual = tipo === 'Documentos' ? 'Documentos' : 'Paquete pequeño';
  const btnPaq = document.getElementById('envios-chip-paquete');
  const btnDoc = document.getElementById('envios-chip-docs');
  const clsAct = 'btn-tactil inline-flex items-center gap-1.5 rounded-full bg-[#36D1A6] text-[#002117] px-4 py-2 text-[13px] font-bold transition-colors';
  const clsInact = 'btn-tactil inline-flex items-center gap-1.5 rounded-full bg-[#F4F3F8] text-[#484459] px-4 py-2 text-[13px] font-medium transition-colors hover:opacity-90';
  if (btnPaq) {
    btnPaq.className = enviosTipoPaqueteActual === 'Paquete pequeño' ? clsAct : clsInact;
    btnPaq.setAttribute('aria-checked', String(enviosTipoPaqueteActual === 'Paquete pequeño'));
  }
  if (btnDoc) {
    btnDoc.className = enviosTipoPaqueteActual === 'Documentos' ? clsAct : clsInact;
    btnDoc.setAttribute('aria-checked', String(enviosTipoPaqueteActual === 'Documentos'));
  }
}
window.seleccionarTipoPaqueteEnvios = seleccionarTipoPaqueteEnvios;

function limpiarInputEnvios(tipo) {
  const inp = document.getElementById(tipo === 'origen' ? 'envios-pickup-input' : 'envios-dropoff-input');
  if (inp) {
    inp.value = '';
    inp.focus();
  }
  if (tipo === 'destino') {
    enviosDestinoCoords = null;
    enviosDestinoTexto = '';
    enviosDestinoManual = false;
  } else {
    enviosOrigenManual = false;
  }
  ocultarSugerenciasDireccion(tipo === 'origen' ? 'sugerencias-envios-origen' : 'sugerencias-envios-destino');
}
window.limpiarInputEnvios = limpiarInputEnvios;

function usarGpsEnviosPickup() {
  const inp = document.getElementById('envios-pickup-input');
  if (!navigator.geolocation) {
    mostrarToast('Tu navegador no soporta GPS.', 'GPS', 'info');
    return;
  }
  if (inp) inp.value = 'Ubicando GPS actual...';
  navigator.geolocation.getCurrentPosition(async (pos) => {
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    enviosOrigenManual = false;
    enviosOrigenCoords = [lat, lng];
    const nombreReal = await resolverNombreLugarPorCoords(lat, lng);
    enviosOrigenTexto = nombreReal;
    if (inp) inp.value = nombreReal;
    mostrarToast('Punto de recogida ubicado por GPS', 'GPS Listo', 'success');
  }, () => {
    if (inp && inp.value.startsWith('Ubicando')) inp.value = enviosOrigenTexto || 'Tu ubicación actual';
    mostrarToast('No pudimos obtener tu GPS. Escribe o mueve el pin en el mapa.', 'GPS', 'warning');
  }, { enableHighAccuracy: true, timeout: 8000 });
}
window.usarGpsEnviosPickup = usarGpsEnviosPickup;

function manejarInputDireccionEnvios(tipo) {
  const inpId = tipo === 'origen' ? 'envios-pickup-input' : 'envios-dropoff-input';
  const boxId = tipo === 'origen' ? 'sugerencias-envios-origen' : 'sugerencias-envios-destino';
  const inp = document.getElementById(inpId);
  const box = document.getElementById(boxId);
  if (!inp || !box) return;

  const texto = inp.value.trim();
  if (tipo === 'origen') {
    enviosOrigenManual = Boolean(texto && texto !== 'Tu ubicación actual');
    if (enviosOrigenManual) enviosOrigenTexto = texto;
  } else {
    enviosDestinoManual = Boolean(texto);
    if (enviosDestinoManual) enviosDestinoTexto = texto;
  }
  clearTimeout(enviosAutocompleteTimer);
  if (texto.length < 3) {
    ocultarSugerenciasDireccion(boxId);
    return;
  }

  box.classList.remove('hidden');
  box.innerHTML = `<div class="px-3 py-2.5 text-[12px] text-[#B8B4C8]">Buscando "${escaparHtml(texto)}"...</div>`;

  enviosAutocompleteTimer = setTimeout(async () => {
    const resultados = await buscarDireccionesReales(texto);
    ultimosResultadosEnvios[tipo] = resultados;
    if (!resultados || resultados.length === 0) {
      box.innerHTML = `<div class="px-3 py-2.5 text-[12px] text-[#B8B4C8]">Sin coincidencias exactas. Puedes mover el pin en el mapa en el siguiente paso.</div>`;
      return;
    }
    box.innerHTML = resultados.map((r, i) => `
      <button type="button" onclick="seleccionarSugerenciaEnvios('${tipo}', ${i})" class="w-full text-left px-3 py-2.5 hover:bg-[#2E2A42] border-b border-[#484459]/40 last:border-0 flex items-center gap-2">
        <span class="material-symbols-outlined text-[16px] ${tipo === 'origen' ? 'text-[#36D1A6]' : 'text-[#E91E63]'} shrink-0">location_on</span>
        <span class="min-w-0 flex-1">
          <span class="block text-[12px] font-bold text-white truncate">${escaparHtml(r.nombre)}</span>
          <span class="block text-[10px] text-[#B8B4C8] truncate">${escaparHtml(r.subtitulo || '')}</span>
        </span>
      </button>
    `).join('');
  }, 320);
}
window.manejarInputDireccionEnvios = manejarInputDireccionEnvios;

function seleccionarSugerenciaEnvios(tipo, idx) {
  const item = ultimosResultadosEnvios[tipo] && ultimosResultadosEnvios[tipo][idx];
  const boxId = tipo === 'origen' ? 'sugerencias-envios-origen' : 'sugerencias-envios-destino';
  ocultarSugerenciasDireccion(boxId);
  if (!item) return;

  if (tipo === 'origen') {
    enviosOrigenCoords = [item.lat, item.lng];
    enviosOrigenTexto = item.nombre;
    enviosOrigenManual = true;
    const inp = document.getElementById('envios-pickup-input');
    if (inp) inp.value = item.nombre;
  } else {
    enviosDestinoCoords = [item.lat, item.lng];
    enviosDestinoTexto = item.nombre;
    enviosDestinoManual = true;
    const inp = document.getElementById('envios-dropoff-input');
    if (inp) inp.value = item.nombre;
  }
}
window.seleccionarSugerenciaEnvios = seleccionarSugerenciaEnvios;

function actualizarResumenMapaEnvios() {
  const orig = enviosOrigenCoords || NIRGUA_CENTRO_COORDS;
  const dest = enviosDestinoCoords || [orig[0] + 0.004, orig[1] + 0.004];
  const metros = calcularDistanciaMetros(orig, dest);
  const minEst = Math.max(3, Math.round((metros / 1000) * 3.2) + 2);
  const distTxt = metros < 1000 ? `${metros} m` : `${(metros / 1000).toFixed(1).replace('.', ',')} km`;

  const lblDist = document.getElementById('lbl-envios-paso2-distancia');
  const lblTipo = document.getElementById('lbl-envios-paso2-tipo');
  const lblOrig = document.getElementById('lbl-envios-paso2-origen');
  const lblDest = document.getElementById('lbl-envios-paso2-destino');

  if (lblDist) lblDist.textContent = `Distancia estimada: ${distTxt} • ${minEst} min`;
  if (lblTipo) lblTipo.textContent = enviosTipoPaqueteActual;
  if (lblOrig) lblOrig.textContent = `Buscar: ${enviosOrigenTexto || 'Tu ubicación actual'}`;
  if (lblDest) lblDest.textContent = `Llevar: ${enviosDestinoTexto || 'Punto marcado en mapa'}`;
}

function setModoPinEnvios(modo) {
  enviosPinModoActivo = modo === 'origen' ? 'origen' : 'destino';
  const btnB = document.getElementById('btn-envios-editar-buscar');
  const btnL = document.getElementById('btn-envios-editar-llevar');
  if (btnB) {
    btnB.className = enviosPinModoActivo === 'origen'
      ? 'btn-tactil px-3 py-1.5 rounded-full text-[11px] font-bold bg-[#36D1A6] text-[#002117] shadow-md flex items-center gap-1'
      : 'btn-tactil px-3 py-1.5 rounded-full text-[11px] font-bold bg-white text-[#484459] shadow-md flex items-center gap-1';
  }
  if (btnL) {
    btnL.className = enviosPinModoActivo === 'destino'
      ? 'btn-tactil px-3 py-1.5 rounded-full text-[11px] font-bold bg-[#E91E63] text-white shadow-md flex items-center gap-1'
      : 'btn-tactil px-3 py-1.5 rounded-full text-[11px] font-bold bg-white text-[#484459] shadow-md flex items-center gap-1';
  }
}
window.setModoPinEnvios = setModoPinEnvios;

function dibujarMarcadoresYRutaEnvios() {
  if (!mapaEnviosRuta || typeof L === 'undefined') return;
  const orig = enviosOrigenCoords || NIRGUA_CENTRO_COORDS;
  const dest = enviosDestinoCoords || [orig[0] + 0.004, orig[1] + 0.004];

  const iconOrig = L.divIcon({
    className: 'custom-envio-pin',
    html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
             <span style="background:#36D1A6;color:#002117;font-size:11px;font-weight:700;padding:3px 10px;border-radius:9999px;white-space:nowrap;box-shadow:0 4px 10px rgba(0,0,0,0.2);">Buscar aquí</span>
             <span style="width:16px;height:16px;border-radius:9999px;background:#36D1A6;border:3px solid #fff;margin-top:4px;box-shadow:0 2px 8px rgba(0,0,0,0.25);"></span>
           </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0]
  });

  const iconDest = L.divIcon({
    className: 'custom-envio-pin',
    html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
             <span style="background:#E91E63;color:#fff;font-size:11px;font-weight:700;padding:3px 10px;border-radius:9999px;white-space:nowrap;box-shadow:0 4px 10px rgba(0,0,0,0.2);">Llevar aquí</span>
             <span style="width:18px;height:18px;border-radius:9999px;background:#E91E63;border:3px solid #fff;margin-top:4px;box-shadow:0 2px 8px rgba(0,0,0,0.25);"></span>
           </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0]
  });

  if (marcadorEnviosOrig) mapaEnviosRuta.removeLayer(marcadorEnviosOrig);
  if (marcadorEnviosDest) mapaEnviosRuta.removeLayer(marcadorEnviosDest);
  if (lineaEnviosRuta) mapaEnviosRuta.removeLayer(lineaEnviosRuta);

  marcadorEnviosOrig = L.marker(orig, { icon: iconOrig, draggable: true }).addTo(mapaEnviosRuta);
  marcadorEnviosDest = L.marker(dest, { icon: iconDest, draggable: true }).addTo(mapaEnviosRuta);

  marcadorEnviosOrig.on('dragend', async (ev) => {
    const ll = ev.target.getLatLng();
    enviosOrigenCoords = [ll.lat, ll.lng];
    dibujarMarcadoresYRutaEnvios();
    if (!enviosOrigenManual) {
      const nom = await resolverNombreLugarPorCoords(ll.lat, ll.lng);
      enviosOrigenTexto = nom;
      const inp = document.getElementById('envios-pickup-input');
      if (inp) inp.value = nom;
    }
    actualizarResumenMapaEnvios();
  });

  marcadorEnviosDest.on('dragend', async (ev) => {
    const ll = ev.target.getLatLng();
    enviosDestinoCoords = [ll.lat, ll.lng];
    dibujarMarcadoresYRutaEnvios();
    if (!enviosDestinoManual) {
      const nom = await resolverNombreLugarPorCoords(ll.lat, ll.lng);
      enviosDestinoTexto = nom;
      const inp = document.getElementById('envios-dropoff-input');
      if (inp) inp.value = nom;
    }
    actualizarResumenMapaEnvios();
  });

  lineaEnviosRuta = L.polyline([orig, dest], {
    color: '#36D1A6',
    weight: 4,
    dashArray: '8 6',
    opacity: 0.95
  }).addTo(mapaEnviosRuta);

  actualizarResumenMapaEnvios();
}

function centrarMapaEnviosRuta() {
  if (!mapaEnviosRuta) return;
  const orig = enviosOrigenCoords || NIRGUA_CENTRO_COORDS;
  const dest = enviosDestinoCoords || [orig[0] + 0.004, orig[1] + 0.004];
  try {
    mapaEnviosRuta.fitBounds([orig, dest], { padding: [65, 95], maxZoom: 16 });
  } catch (e) {}
}
window.centrarMapaEnviosRuta = centrarMapaEnviosRuta;

function abrirEnviosPaso2() {
  mostrarVistaTransporte('transporte-envios-paso2', 'header-transporte-envios-paso2', { fullscreen: true });
  setModoPinEnvios(enviosPinModoActivo || 'destino');

  setTimeout(() => {
    if (typeof L === 'undefined') return;
    const orig = enviosOrigenCoords || NIRGUA_CENTRO_COORDS;
    if (!enviosDestinoCoords) {
      enviosDestinoCoords = [orig[0] + 0.004, orig[1] + 0.004];
      if (!enviosDestinoTexto) enviosDestinoTexto = 'Punto marcado en mapa';
    }

    if (!mapaEnviosRuta) {
      mapaEnviosRuta = L.map('mapa-envios-ruta', { zoomControl: false, attributionControl: false }).setView(orig, 15);
      aplicarCapaConRespaldoEsri(mapaEnviosRuta, false);

      mapaEnviosRuta.on('click', async (e) => {
        const lat = e.latlng.lat;
        const lng = e.latlng.lng;
        if (enviosPinModoActivo === 'origen') {
          enviosOrigenCoords = [lat, lng];
          dibujarMarcadoresYRutaEnvios();
          if (!enviosOrigenManual) {
            const nom = await resolverNombreLugarPorCoords(lat, lng);
            enviosOrigenTexto = nom;
            const inp = document.getElementById('envios-pickup-input');
            if (inp) inp.value = nom;
          }
        } else {
          enviosDestinoCoords = [lat, lng];
          dibujarMarcadoresYRutaEnvios();
          if (!enviosDestinoManual) {
            const nom = await resolverNombreLugarPorCoords(lat, lng);
            enviosDestinoTexto = nom;
            const inp = document.getElementById('envios-dropoff-input');
            if (inp) inp.value = nom;
          }
        }
        actualizarResumenMapaEnvios();
      });
    } else {
      mapaEnviosRuta.invalidateSize();
    }

    dibujarMarcadoresYRutaEnvios();
    centrarMapaEnviosRuta();
  }, 120);
}
window.abrirEnviosPaso2 = abrirEnviosPaso2;

async function continuarEnviosAPaso2Mapa() {
  const inpOrig = document.getElementById('envios-pickup-input');
  const inpDest = document.getElementById('envios-dropoff-input');
  const txtOrig = inpOrig ? inpOrig.value.trim() : '';
  const txtDest = inpDest ? inpDest.value.trim() : '';

  if (txtOrig) {
    enviosOrigenTexto = txtOrig;
    enviosOrigenManual = txtOrig !== 'Tu ubicación actual';
    if (enviosOrigenManual && !enviosOrigenCoords) {
      const resO = await buscarDireccionesReales(txtOrig);
      if (resO && resO[0]) enviosOrigenCoords = [resO[0].lat, resO[0].lng];
    }
  } else {
    enviosOrigenManual = false;
  }
  if (!enviosOrigenCoords) enviosOrigenCoords = [...NIRGUA_CENTRO_COORDS];

  if (txtDest) {
    enviosDestinoTexto = txtDest;
    enviosDestinoManual = true;
    if (!enviosDestinoCoords) {
      const resD = await buscarDireccionesReales(txtDest);
      if (resD && resD[0]) enviosDestinoCoords = [resD[0].lat, resD[0].lng];
    }
  } else {
    enviosDestinoManual = false;
  }

  abrirEnviosPaso2();
}
window.continuarEnviosAPaso2Mapa = continuarEnviosAPaso2Mapa;

function seleccionarMetodoPagoEnvios(metodo) {
  metodoPagoEnvios = aplicarEstilosMetodoPagoTarjeta('envios', metodo);
}
window.seleccionarMetodoPagoEnvios = seleccionarMetodoPagoEnvios;

function abrirEnviosPaso3() {
  puntoOrigen = enviosOrigenCoords || NIRGUA_CENTRO_COORDS;
  puntoDestino = enviosDestinoCoords || [puntoOrigen[0] + 0.004, puntoOrigen[1] + 0.004];
  textoOrigenStr = enviosOrigenTexto || 'Tu ubicación actual';
  textoDestinoStr = enviosDestinoTexto || 'Dirección de entrega';

  const { precio } = calcularTarifaParaVehiculoEnConfirmacion('moto');
  claseCarreraSeleccionada = `Envío (${enviosTipoPaqueteActual})`;

  mostrarVistaTransporte('transporte-envios-paso3', 'header-transporte-envios-paso3', { fullscreen: true });

  const lblPaq = document.getElementById('lbl-envios-paso3-tipo-paquete');
  const badgeTipo = document.getElementById('badge-envios-paso3-tipo');
  const lblOrig = document.getElementById('lbl-envios-paso3-origen');
  const lblOrigCont = document.getElementById('lbl-envios-paso3-entrega-contacto');
  const lblDest = document.getElementById('lbl-envios-paso3-destino');
  const lblDestCont = document.getElementById('lbl-envios-paso3-recibe-contacto');
  const rowNota = document.getElementById('row-envios-paso3-nota');
  const lblMonto = document.getElementById('lbl-envios-paso3-monto');
  const lblBs = document.getElementById('lbl-envios-paso3-bs');

  if (lblPaq) lblPaq.textContent = enviosTipoPaqueteActual;
  if (badgeTipo) {
    const ic = badgeTipo.querySelector('.material-symbols-outlined');
    if (ic) ic.textContent = enviosTipoPaqueteActual === 'Documentos' ? 'description' : 'inventory_2';
  }
  if (lblOrig) lblOrig.textContent = textoOrigenStr;
  if (lblDest) lblDest.textContent = textoDestinoStr;

  const txtEntCont = (document.getElementById('envios-pickup-contact') || {}).value?.trim() || '';
  const txtRecCont = (document.getElementById('envios-dropoff-contact') || {}).value?.trim() || '';
  const txtNota = (document.getElementById('envios-package-note') || {}).value?.trim() || '';

  if (lblOrigCont) {
    lblOrigCont.textContent = txtEntCont;
    lblOrigCont.classList.toggle('hidden', !txtEntCont);
  }
  if (lblDestCont) {
    lblDestCont.textContent = txtRecCont;
    lblDestCont.classList.toggle('hidden', !txtRecCont);
  }
  if (rowNota) {
    rowNota.textContent = txtNota ? `Nota: ${txtNota}` : '';
    rowNota.classList.toggle('hidden', !txtNota);
  }
  if (lblMonto) lblMonto.textContent = `$${(Number(precio) || 0.70).toFixed(2)}`;
  if (lblBs) lblBs.textContent = formatearBs(Number(precio) || 0.70);

  seleccionarMetodoPagoEnvios(metodoPagoActual === 'Efectivo' ? 'efectivo' : 'pago_movil');

  const nomCli = (document.getElementById('nombreCliente') || {}).value?.trim() || '';
  const telCli = (document.getElementById('telefonoCliente') || {}).value?.trim() || '';
  const cliBox = document.getElementById('envios-cliente-box');
  if (cliBox) {
    const falta = !nomCli || !telCli;
    cliBox.classList.toggle('hidden', !falta);
    cliBox.classList.toggle('flex', falta);
    const inpN = document.getElementById('envios-cliente-nombre');
    const inpT = document.getElementById('envios-cliente-tel');
    if (inpN && !inpN.value && nomCli) inpN.value = nomCli;
    if (inpT && !inpT.value && telCli) inpT.value = telCli;
  }
}
window.abrirEnviosPaso3 = abrirEnviosPaso3;

function confirmarEnvioFinal() {
  const cliBox = document.getElementById('envios-cliente-box');
  const inpNomMain = document.getElementById('nombreCliente');
  const inpTelMain = document.getElementById('telefonoCliente');

  if (cliBox && !cliBox.classList.contains('hidden')) {
    const nVal = (document.getElementById('envios-cliente-nombre') || {}).value?.trim() || '';
    const tVal = (document.getElementById('envios-cliente-tel') || {}).value?.trim() || '';
    if (!nVal || !tVal) {
      mostrarToast('Ingresa tu nombre y teléfono para confirmar el envío.', 'Datos requeridos', 'error');
      return;
    }
    if (inpNomMain) inpNomMain.value = nVal;
    if (inpTelMain) inpTelMain.value = tVal;
  }

  puntoOrigen = enviosOrigenCoords || NIRGUA_CENTRO_COORDS;
  puntoDestino = enviosDestinoCoords || NIRGUA_CENTRO_COORDS;
  textoOrigenStr = enviosOrigenTexto || 'Tu ubicación actual';
  textoDestinoStr = enviosDestinoTexto || 'Dirección de entrega';
  gpsOrigenActivado = true;
  esPagoTransporteDirecto = true;
  clienteLatActual = puntoDestino[0];
  clienteLngActual = puntoDestino[1];
  claseCarreraSeleccionada = `Envío Flash (${enviosTipoPaqueteActual})`;

  const dirInput = document.getElementById('direccion');
  if (dirInput) dirInput.value = textoDestinoStr;

  const txtEnt = (document.getElementById('envios-pickup-contact') || {}).value?.trim() || '';
  const txtRec = (document.getElementById('envios-dropoff-contact') || {}).value?.trim() || '';
  const txtNota = (document.getElementById('envios-package-note') || {}).value?.trim() || '';
  const resumenEnvio = [
    `Envío (${enviosTipoPaqueteActual})`,
    `Buscar: ${textoOrigenStr}`,
    txtEnt ? `Entrega: ${txtEnt}` : '',
    `Llevar: ${textoDestinoStr}`,
    txtRec ? `Recibe: ${txtRec}` : '',
    txtNota ? `Nota: ${txtNota}` : ''
  ].filter(Boolean).join(' • ');

  const inpNotaTrans = document.getElementById('input-nota-transporte');
  if (inpNotaTrans) inpNotaTrans.value = resumenEnvio;

  seleccionarMetodoPago(metodoPagoEnvios);
  abrirBuscandoConductor({
    vehiculo: 'moto',
    subtitulo: 'Conectando con motorizados en Nirgua',
    titulo: 'Buscando repartidor para tu envío...',
    detalle: 'Te avisaremos apenas el motorizado acepte buscar tu paquete.',
    origen: textoOrigenStr,
    destino: textoDestinoStr,
    pago: metodoPagoEnvios === 'efectivo' ? 'Efectivo' : 'Pago Móvil',
    monto: precioTransporte
  });
  enviarPedidoAConductor();
}
window.confirmarEnvioFinal = confirmarEnvioFinal;

// ================= MODO PROGRAMAR VIAJE (PASO 1 Y PASO 2) =================
let programarDiaModo = 'manana';
let programarVehiculoActual = 'carro';
let programarMetodoPago = 'pago_movil';
let programarOrigenCoords = null;
let programarDestinoCoords = null;
let programarOrigenTexto = 'Tu ubicación actual';
let programarDestinoTexto = '';
let programarSugerenciasTimer = null;
let buscandoSolicitudCancelada = false;
let buscandoOrigenAnterior = 'hub';

function formatearFechaISO(offsetDias = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDias);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatearFechaCortaEsp(fechaIso) {
  if (!fechaIso) return 'Mañana';
  const hoyIso = formatearFechaISO(0);
  const manIso = formatearFechaISO(1);
  if (fechaIso === hoyIso) return 'Hoy';
  if (fechaIso === manIso) return 'Mañana';
  const partes = fechaIso.split('-');
  if (partes.length !== 3) return fechaIso;
  const d = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
  const dias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  return `${dias[d.getDay()]} ${d.getDate()} ${meses[d.getMonth()]}`;
}

function formatearHora12h(hora24) {
  if (!hora24 || !hora24.includes(':')) return hora24 || '07:30 AM';
  const [hStr, mStr] = hora24.split(':');
  let h = parseInt(hStr, 10);
  if (isNaN(h)) return hora24;
  const suf = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${String(h).padStart(2, '0')}:${mStr} ${suf}`;
}

function seleccionarDiaProgramar(dia) {
  programarDiaModo = dia || 'manana';
  const clsAct = 'btn-tactil rounded-full bg-[#36D1A6] text-[#002117] py-2 px-3 text-center text-[13px] font-bold transition-colors';
  const clsInact = 'btn-tactil rounded-full bg-[#F4F3F8] text-[#484459] py-2 px-3 text-center text-[13px] font-medium transition-colors hover:opacity-90';
  const mapa = {
    hoy: document.getElementById('btn-prog-dia-hoy'),
    manana: document.getElementById('btn-prog-dia-manana'),
    otro: document.getElementById('btn-prog-dia-otro')
  };
  Object.keys(mapa).forEach((k) => {
    const el = mapa[k];
    if (!el) return;
    const act = k === programarDiaModo;
    el.className = act ? clsAct : clsInact;
    el.setAttribute('aria-checked', String(act));
  });

  const inpF = document.getElementById('input-prog-fecha');
  if (inpF) {
    if (programarDiaModo === 'hoy') {
      inpF.value = formatearFechaISO(0);
    } else if (programarDiaModo === 'manana') {
      inpF.value = formatearFechaISO(1);
    } else {
      if (!inpF.value || inpF.value === formatearFechaISO(0) || inpF.value === formatearFechaISO(1)) {
        inpF.value = formatearFechaISO(2);
      }
      if (typeof inpF.showPicker === 'function') {
        try { inpF.showPicker(); } catch (e) {}
      } else {
        inpF.focus();
      }
    }
  }
}
window.seleccionarDiaProgramar = seleccionarDiaProgramar;

function seleccionarVehiculoProgramar(vehiculo) {
  programarVehiculoActual = vehiculo === 'moto' ? 'moto' : 'carro';
  const esCarro = programarVehiculoActual === 'carro';
  const btnC = document.getElementById('btn-prog-veh-carro');
  const btnM = document.getElementById('btn-prog-veh-moto');
  const clsSel = 'btn-tactil rounded-[16px] bg-[#2E2A42] text-white border-2 border-[#36D1A6] p-3 flex items-center gap-3 text-left transition-colors';
  const clsIdle = 'btn-tactil rounded-[16px] bg-[#F4F3F8] text-[#0B0B0B] border-2 border-transparent p-3 flex items-center gap-3 text-left transition-colors hover:opacity-95';

  if (btnC) {
    btnC.className = esCarro ? clsSel : clsIdle;
    btnC.setAttribute('aria-checked', String(esCarro));
    const n = document.getElementById('lbl-prog-veh-carro-nombre');
    const p = document.getElementById('lbl-prog-veh-carro-precio');
    if (n) n.className = `text-[14px] font-bold ${esCarro ? 'text-white' : 'text-[#0B0B0B]'}`;
    if (p) p.className = `text-[11px] tabular-nums ${esCarro ? 'text-[#B8B4C8]' : 'text-[#484459]'}`;
  }
  if (btnM) {
    btnM.className = !esCarro ? clsSel : clsIdle;
    btnM.setAttribute('aria-checked', String(!esCarro));
    const n = document.getElementById('lbl-prog-veh-moto-nombre');
    const p = document.getElementById('lbl-prog-veh-moto-precio');
    if (n) n.className = `text-[14px] font-bold ${!esCarro ? 'text-white' : 'text-[#0B0B0B]'}`;
    if (p) p.className = `text-[11px] tabular-nums ${!esCarro ? 'text-[#B8B4C8]' : 'text-[#484459]'}`;
  }
}
window.seleccionarVehiculoProgramar = seleccionarVehiculoProgramar;

function limpiarInputProgramar(campo) {
  const inp = document.getElementById(campo === 'origen' ? 'input-prog-origen' : 'input-prog-destino');
  const sug = document.getElementById(campo === 'origen' ? 'sugerencias-prog-origen' : 'sugerencias-prog-destino');
  if (inp) {
    inp.value = '';
    inp.focus();
  }
  if (campo === 'origen') programarOrigenCoords = null;
  else programarDestinoCoords = null;
  if (sug) sug.classList.add('hidden');
}
window.limpiarInputProgramar = limpiarInputProgramar;

function manejarInputDireccionProgramar(campo) {
  const inp = document.getElementById(campo === 'origen' ? 'input-prog-origen' : 'input-prog-destino');
  const sug = document.getElementById(campo === 'origen' ? 'sugerencias-prog-origen' : 'sugerencias-prog-destino');
  if (!inp || !sug) return;

  if (campo === 'origen') {
    programarOrigenCoords = null;
    programarOrigenTexto = inp.value.trim();
  } else {
    programarDestinoCoords = null;
    programarDestinoTexto = inp.value.trim();
  }

  const q = inp.value.trim();
  if (programarSugerenciasTimer) clearTimeout(programarSugerenciasTimer);
  if (q.length < 2) {
    sug.classList.add('hidden');
    return;
  }

  programarSugerenciasTimer = setTimeout(async () => {
    const lista = await buscarLugaresCombinadosTransporte(q);
    if (!lista || lista.length === 0) {
      sug.classList.add('hidden');
      return;
    }
    sug.innerHTML = '';
    lista.forEach((it) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'w-full text-left px-3.5 py-2.5 text-[13px] text-white hover:bg-[#2E2A42] border-b border-[#484459]/40 last:border-b-0 flex items-center gap-2 transition-colors';
      btn.innerHTML = `<span class="material-symbols-outlined text-[16px] text-[#36D1A6] shrink-0">location_on</span><span class="truncate">${it.nombre}</span>`;
      btn.onclick = () => {
        inp.value = it.nombre;
        if (campo === 'origen') {
          programarOrigenTexto = it.nombre;
          programarOrigenCoords = [it.lat, it.lng];
        } else {
          programarDestinoTexto = it.nombre;
          programarDestinoCoords = [it.lat, it.lng];
        }
        sug.classList.add('hidden');
      };
      sug.appendChild(btn);
    });
    sug.classList.remove('hidden');
  }, 240);
}
window.manejarInputDireccionProgramar = manejarInputDireccionProgramar;

function abrirProgramarPaso1() {
  servicioTransporteActual = 'programar';
  mostrarVistaTransporte('transporte-programar-paso1', 'header-transporte-programar-paso1', { fullscreen: true });

  const lblC = document.getElementById('lbl-prog-veh-carro-precio');
  const lblM = document.getElementById('lbl-prog-veh-moto-precio');
  const minC = obtenerConfigTarifaCarroNirgua().precioBase;
  const minM = parseFloat(tarifasTransporte.moto_corta) || 0.70;
  if (lblC) lblC.textContent = `Desde $${minC.toFixed(2)}`;
  if (lblM) lblM.textContent = `Desde $${minM.toFixed(2)}`;

  const inpF = document.getElementById('input-prog-fecha');
  if (inpF && !inpF.value) {
    seleccionarDiaProgramar(programarDiaModo || 'manana');
  } else {
    seleccionarDiaProgramar(programarDiaModo || 'manana');
  }

  const inpH = document.getElementById('input-prog-hora');
  if (inpH && !inpH.value) inpH.value = '07:30';

  const inpO = document.getElementById('input-prog-origen');
  if (inpO && !inpO.value.trim()) {
    inpO.value = (gpsOrigenActivado && textoOrigenStr && !textoOrigenStr.startsWith('Ubicando'))
      ? textoOrigenStr
      : 'Tu ubicación actual';
  }
  if (!programarOrigenCoords && puntoOrigen) {
    programarOrigenCoords = [...puntoOrigen];
  } else if (!programarOrigenCoords && navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(async (pos) => {
      if (!programarOrigenCoords) {
        programarOrigenCoords = [pos.coords.latitude, pos.coords.longitude];
        const nom = await resolverNombreLugarPorCoords(pos.coords.latitude, pos.coords.longitude);
        if (nom) {
          programarOrigenTexto = nom;
          if (inpO && (inpO.value === 'Tu ubicación actual' || !inpO.value.trim())) inpO.value = nom;
        }
      }
    }, () => {});
  }

  seleccionarVehiculoProgramar(programarVehiculoActual || 'carro');
}
window.abrirProgramarPaso1 = abrirProgramarPaso1;

function seleccionarMetodoPagoProgramar(metodo) {
  programarMetodoPago = aplicarEstilosMetodoPagoTarjeta('prog', metodo);
}
window.seleccionarMetodoPagoProgramar = seleccionarMetodoPagoProgramar;

async function continuarProgramarAPaso2() {
  const inpF = document.getElementById('input-prog-fecha');
  const inpH = document.getElementById('input-prog-hora');
  const inpO = document.getElementById('input-prog-origen');
  const inpD = document.getElementById('input-prog-destino');

  const fechaVal = inpF ? inpF.value.trim() : '';
  const horaVal = inpH ? inpH.value.trim() : '';
  const txtOrig = inpO ? inpO.value.trim() : '';
  const txtDest = inpD ? inpD.value.trim() : '';

  if (!fechaVal || !horaVal) {
    mostrarToast('Indica la fecha y hora para tu viaje programado.', 'Falta horario', 'error');
    return;
  }
  if (!txtDest) {
    mostrarToast('Indica el destino de tu viaje programado.', 'Destino requerido', 'error');
    if (inpD) inpD.focus();
    return;
  }

  programarOrigenTexto = txtOrig || 'Tu ubicación actual';
  programarDestinoTexto = txtDest;

  if (!programarOrigenCoords) {
    if (txtOrig && txtOrig !== 'Tu ubicación actual') {
      const resO = await buscarDireccionesReales(txtOrig);
      if (resO && resO[0]) programarOrigenCoords = [resO[0].lat, resO[0].lng];
    }
    if (!programarOrigenCoords) programarOrigenCoords = puntoOrigen ? [...puntoOrigen] : [...NIRGUA_CENTRO_COORDS];
  }
  if (!programarDestinoCoords) {
    const resD = await buscarDireccionesReales(txtDest);
    if (resD && resD[0]) programarDestinoCoords = [resD[0].lat, resD[0].lng];
    else programarDestinoCoords = [programarOrigenCoords[0] + 0.005, programarOrigenCoords[1] + 0.005];
  }

  abrirProgramarPaso2();
}
window.continuarProgramarAPaso2 = continuarProgramarAPaso2;

function abrirProgramarPaso2() {
  const esCarro = programarVehiculoActual === 'carro';
  puntoOrigen = programarOrigenCoords || NIRGUA_CENTRO_COORDS;
  puntoDestino = programarDestinoCoords || [puntoOrigen[0] + 0.005, puntoOrigen[1] + 0.005];
  textoOrigenStr = programarOrigenTexto || 'Tu ubicación actual';
  textoDestinoStr = programarDestinoTexto || 'Destino seleccionado';
  tipoTransporteSeleccionado = esCarro ? 'carro' : 'moto';

  const { precio } = calcularTarifaParaVehiculoEnConfirmacion(tipoTransporteSeleccionado);

  const fechaVal = (document.getElementById('input-prog-fecha') || {}).value || formatearFechaISO(1);
  const horaVal = (document.getElementById('input-prog-hora') || {}).value || '07:30';
  const fechaCorta = formatearFechaCortaEsp(fechaVal);
  const hora12 = formatearHora12h(horaVal);
  claseCarreraSeleccionada = `Reserva Programada (${esCarro ? 'Carro' : 'Moto'} • ${fechaCorta} ${hora12})`;

  mostrarVistaTransporte('transporte-programar-paso2', 'header-transporte-programar-paso2', { fullscreen: true });

  const imgEl = document.getElementById('img-prog-paso2-vehiculo');
  const lblFH = document.getElementById('lbl-prog-paso2-fecha-hora');
  const lblServ = document.getElementById('lbl-prog-paso2-servicio');
  const lblOrig = document.getElementById('lbl-prog-paso2-origen');
  const lblDest = document.getElementById('lbl-prog-paso2-destino');
  const lblMonto = document.getElementById('lbl-prog-paso2-monto');
  const lblBs = document.getElementById('lbl-prog-paso2-bs');

  if (imgEl) {
    imgEl.onerror = function () {
      this.onerror = null;
      this.src = esCarro ? 'img/taxi icon.webp' : 'img/moto.webp';
    };
    imgEl.src = esCarro ? 'img/viajes.webp' : 'img/moto.webp';
    imgEl.alt = esCarro ? 'Carro Pedido Flash' : 'Moto Pedido Flash';
  }
  if (lblFH) lblFH.textContent = `${fechaCorta} • ${hora12}`;
  if (lblServ) lblServ.textContent = `Servicio en ${esCarro ? 'Carro' : 'Moto'} • Asignación garantizada`;
  if (lblOrig) lblOrig.textContent = textoOrigenStr;
  if (lblDest) lblDest.textContent = textoDestinoStr;
  if (lblMonto) lblMonto.textContent = `$${(Number(precio) || 0).toFixed(2)}`;
  if (lblBs) lblBs.textContent = formatearBs(Number(precio) || 0);

  seleccionarMetodoPagoProgramar(metodoPagoActual === 'Efectivo' ? 'efectivo' : 'pago_movil');

  const nomCli = (document.getElementById('nombreCliente') || {}).value?.trim() || '';
  const telCli = (document.getElementById('telefonoCliente') || {}).value?.trim() || '';
  const cliBox = document.getElementById('prog-cliente-box');
  if (cliBox) {
    const falta = !nomCli || !telCli;
    cliBox.classList.toggle('hidden', !falta);
    cliBox.classList.toggle('flex', falta);
    const inpN = document.getElementById('prog-cliente-nombre');
    const inpT = document.getElementById('prog-cliente-tel');
    if (inpN && !inpN.value && nomCli) inpN.value = nomCli;
    if (inpT && !inpT.value && telCli) inpT.value = telCli;
  }
}
window.abrirProgramarPaso2 = abrirProgramarPaso2;

function confirmarReservaProgramarFinal() {
  const cliBox = document.getElementById('prog-cliente-box');
  const inpNomMain = document.getElementById('nombreCliente');
  const inpTelMain = document.getElementById('telefonoCliente');

  if (cliBox && !cliBox.classList.contains('hidden')) {
    const nVal = (document.getElementById('prog-cliente-nombre') || {}).value?.trim() || '';
    const tVal = (document.getElementById('prog-cliente-tel') || {}).value?.trim() || '';
    if (!nVal || !tVal) {
      mostrarToast('Ingresa tu nombre y teléfono para programar el viaje.', 'Datos requeridos', 'error');
      return;
    }
    if (inpNomMain) inpNomMain.value = nVal;
    if (inpTelMain) inpTelMain.value = tVal;
  }

  const esCarro = programarVehiculoActual === 'carro';
  puntoOrigen = programarOrigenCoords || NIRGUA_CENTRO_COORDS;
  puntoDestino = programarDestinoCoords || NIRGUA_CENTRO_COORDS;
  textoOrigenStr = programarOrigenTexto || 'Tu ubicación actual';
  textoDestinoStr = programarDestinoTexto || 'Destino seleccionado';
  gpsOrigenActivado = true;
  esPagoTransporteDirecto = true;
  tipoTransporteSeleccionado = esCarro ? 'carro' : 'moto';
  clienteLatActual = puntoDestino[0];
  clienteLngActual = puntoDestino[1];

  const fechaVal = (document.getElementById('input-prog-fecha') || {}).value || formatearFechaISO(1);
  const horaVal = (document.getElementById('input-prog-hora') || {}).value || '07:30';
  const fechaCorta = formatearFechaCortaEsp(fechaVal);
  const hora12 = formatearHora12h(horaVal);

  const dirInput = document.getElementById('direccion');
  if (dirInput) dirInput.value = textoDestinoStr;

  const inpNotaTrans = document.getElementById('input-nota-transporte');
  if (inpNotaTrans) {
    inpNotaTrans.value = `PROGRAMADO ${fechaVal} (${fechaCorta}) ${hora12} • Vehículo: ${esCarro ? 'Carro' : 'Moto'}`;
  }

  seleccionarMetodoPago(programarMetodoPago);
  abrirBuscandoConductor({
    vehiculo: esCarro ? 'carro' : 'moto',
    subtitulo: `Reserva programada • ${fechaCorta} ${hora12}`,
    titulo: 'Confirmando conductor para tu reserva...',
    detalle: 'Te avisaremos 15 min antes de salir con unidad y placa.',
    origen: textoOrigenStr,
    destino: textoDestinoStr,
    pago: programarMetodoPago === 'efectivo' ? 'Efectivo' : 'Pago Móvil',
    monto: precioTransporte
  });
  enviarPedidoAConductor();
}
window.confirmarReservaProgramarFinal = confirmarReservaProgramarFinal;

// ================= PANTALLA BUSCANDO CONDUCTOR =================
function abrirBuscandoConductor({
  vehiculo = null,
  subtitulo = 'Conectando con conductores en Nirgua',
  titulo = 'Esperando que un chofer acepte...',
  detalle = 'Te avisaremos apenas se asigne tu unidad y placa.',
  origen = '',
  destino = '',
  pago = 'Pago Móvil',
  monto = null
} = {}) {
  buscandoSolicitudCancelada = false;
  buscandoOrigenAnterior = servicioTransporteActual || 'hub';
  const v = vehiculo || ((servicioTransporteActual === 'viajes' || tipoTransporteSeleccionado === 'carro') ? 'carro' : 'moto');
  const iconName = v === 'carro' ? 'directions_car' : 'two_wheeler';

  mostrarVistaTransporte('transporte-buscando-conductor', 'header-transporte-buscando', { fullscreen: true });

  [1, 2, 3].forEach((n) => {
    const ic = document.getElementById(`buscando-unidad-icon-${n}`);
    if (ic) ic.textContent = iconName;
  });

  const lblSub = document.getElementById('lbl-buscando-subtitulo');
  const lblTit = document.getElementById('wait-status-title');
  const lblDet = document.getElementById('lbl-buscando-detalle');
  const lblOrig = document.getElementById('lbl-buscando-origen');
  const lblDest = document.getElementById('lbl-buscando-destino');
  const lblPago = document.getElementById('lbl-buscando-pago');
  const lblMonto = document.getElementById('lbl-buscando-monto');
  const cancelLabel = document.getElementById('cancel-label');

  if (lblSub) lblSub.textContent = subtitulo;
  if (lblTit) lblTit.textContent = titulo;
  if (lblDet) lblDet.textContent = detalle;
  if (lblOrig) lblOrig.textContent = `Origen: ${origen || textoOrigenStr || 'Tu ubicación actual'}`;
  if (lblDest) lblDest.textContent = `Destino: ${destino || textoDestinoStr || 'Tu destino seleccionado'}`;
  if (lblPago) lblPago.textContent = `${pago || 'Pago Móvil'} • Pagas al llegar`;
  const mVal = monto !== null && monto !== undefined ? Number(monto) : (Number(precioTransporte) || 0.70);
  if (lblMonto) lblMonto.textContent = `$${mVal.toFixed(2)}`;
  if (cancelLabel) cancelLabel.textContent = 'Cancelar solicitud';
}
window.abrirBuscandoConductor = abrirBuscandoConductor;

function cancelarBusquedaConductorDesdeVista() {
  const lblTit = document.getElementById('wait-status-title');
  const cancelLabel = document.getElementById('cancel-label');
  if (!buscandoSolicitudCancelada) {
    buscandoSolicitudCancelada = true;
    if (lblTit) lblTit.textContent = 'Solicitud cancelada';
    if (cancelLabel) cancelLabel.textContent = 'Volver a buscar';
    mostrarToast('Búsqueda pausada. Puedes volver a intentar cuando desees.', 'Solicitud cancelada', 'info');
  } else {
    buscandoSolicitudCancelada = false;
    if (lblTit) lblTit.textContent = 'Esperando que un chofer acepte...';
    if (cancelLabel) cancelLabel.textContent = 'Cancelar solicitud';
  }
}
window.cancelarBusquedaConductorDesdeVista = cancelarBusquedaConductorDesdeVista;

function volverDesdeBuscandoConductor() {
  if (buscandoOrigenAnterior === 'programar') {
    abrirProgramarPaso2();
  } else if (buscandoOrigenAnterior === 'envios') {
    abrirEnviosPaso3();
  } else if (buscandoOrigenAnterior === 'viajes' || buscandoOrigenAnterior === 'moto') {
    abrirConfirmarViajeResumen();
  } else {
    volverAlHubTransporte();
  }
}
window.volverDesdeBuscandoConductor = volverDesdeBuscandoConductor;

function abrirServicioTransporte(modo) {
  servicioTransporteActual = modo || 'moto';
  const badgeDir = document.getElementById('transporte-dir-modo-badge');
  const subEl = document.getElementById('transporte-header-subtitulo');

  const espBox = document.getElementById('transporte-servicio-especial-box');
  const espIcon = document.getElementById('transporte-especial-icono');
  const espTit = document.getElementById('transporte-especial-titulo');
  const espProg = document.getElementById('transporte-especial-programar');
  const espOtro = document.getElementById('transporte-especial-otro');
  const espNota = document.getElementById('transporte-especial-nota');
  const inpDetalle = document.getElementById('input-transporte-especial-detalle');

  if (espBox) espBox.classList.add('hidden');
  if (espProg) espProg.classList.add('hidden');
  if (espOtro) espOtro.classList.add('hidden');
  if (espNota) espNota.classList.add('hidden');

  if (modo === 'viajes' || modo === 'moto') {
    mostrarVistaTransporte('transporte-direcciones-viaje', 'header-transporte-direcciones', { fullscreen: true });

    setTransporteCategoria('urbano');
    seleccionarCategoriaVehiculo(modo === 'viajes' ? 'carro' : 'moto');
    aplicarAislamientoVehiculoTransporte(modo);
    if (subEl) subEl.innerText = modo === 'viajes' ? 'Viajes en Carro Flash' : 'Moto Flash Express';
    if (badgeDir) badgeDir.innerText = modo === 'viajes' ? 'Carro' : 'Moto';

    const inpOrig = document.getElementById('inputBuscadorOrigen');
    if (inpOrig && !inpOrig.value.trim()) {
      inpOrig.value = (gpsOrigenActivado && textoOrigenStr && !textoOrigenStr.startsWith('Ubicando'))
        ? textoOrigenStr
        : 'Tu ubicación actual';
    }
    if (!gpsOrigenActivado && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        if (!gpsOrigenActivado) {
          await establecerOrigenPorCoords(pos.coords.latitude, pos.coords.longitude, false);
        }
      }, () => {});
    }

    renderizarDireccionesTransporte();
    actualizarUIPreciosTransporte();
    return;
  }

  if (modo === 'envios') {
    abrirEnviosPaso1();
    return;
  }

  if (modo === 'programar') {
    abrirProgramarPaso1();
    return;
  }

  mostrarVistaTransporte('transporte-flujo-mapa', 'header-transporte-urbano', { fullscreen: false });
  aplicarAislamientoVehiculoTransporte(modo);

  if (modo === 'promo_nirgua') {
    setTransporteCategoria('urbano');
    seleccionarTarifaEspecifica('moto', 'moto_corta', 'Moto Corta / Urbana');
    if (subEl) subEl.innerText = 'Carrera Pueblo de Nirgua';
  } else if (modo === 'envios') {
    setTransporteCategoria('urbano');
    seleccionarCategoriaVehiculo('moto');
    claseCarreraSeleccionada = 'Envío / Encomienda Flash';
    if (subEl) subEl.innerText = 'Envíos y Encomiendas';
    if (espBox) espBox.classList.remove('hidden');
    if (espNota) espNota.classList.remove('hidden');
    if (espIcon) espIcon.innerText = 'package_2';
    if (espTit) espTit.innerText = 'Detalle de tu envío o encomienda';
    if (inpDetalle) inpDetalle.placeholder = '¿Qué envías y quién recibe? (Ej: Llaves, paquete para María)';
  } else if (modo === 'viaja_otro') {
    setTransporteCategoria('urbano');
    seleccionarCategoriaVehiculo('moto');
    if (subEl) subEl.innerText = 'Viaja Otra Persona';
    if (espBox) espBox.classList.remove('hidden');
    if (espOtro) espOtro.classList.remove('hidden');
    if (espIcon) espIcon.innerText = 'person_add';
    if (espTit) espTit.innerText = 'Datos del pasajero que viajará';
  } else if (modo === 'mascotas') {
    setTransporteCategoria('urbano');
    seleccionarCategoriaVehiculo('carro');
    claseCarreraSeleccionada = 'Traslado con Mascota';
    if (subEl) subEl.innerText = 'Traslado Pet-Friendly';
    if (espBox) espBox.classList.remove('hidden');
    if (espNota) espNota.classList.remove('hidden');
    if (espIcon) espIcon.innerText = 'pets';
    if (espTit) espTit.innerText = 'Información de tu mascota';
    if (inpDetalle) inpDetalle.placeholder = 'Ej: Perro pequeño en transportín, gato en bolso...';
  } else {
    setTransporteCategoria('urbano');
    seleccionarCategoriaVehiculo('moto');
    if (subEl) subEl.innerText = 'Moto Flash Express';
  }

  aplicarAislamientoVehiculoTransporte(modo);
  actualizarUIPreciosTransporte();
  inicializarMapaTransporteSiHaceFalta();
}
window.abrirServicioTransporte = abrirServicioTransporte;

function crearIconoPersonaMapa(etiqueta = 'TÚ', colorHex = '#00e676', gradiente = 'linear-gradient(135deg, #00e676, #059669)') {
  return L.divIcon({
    className: 'custom-pin',
    html: `<div class="pin-persona-cliente">
             <div class="pin-persona-onda" style="border-color:${colorHex}; background:${colorHex}33;"></div>
             <div class="pin-persona-cuerpo" style="background:${gradiente};">
               <svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
             </div>
             <span class="pin-persona-badge-tu" style="border-color:${colorHex}; color:${colorHex};">${etiqueta}</span>
           </div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19]
  });
}

function mostrarBarraCotizacionMapa(metros, durMin = null) {
  const barra = document.getElementById('barra-cotizacion-mapa');
  const hud = document.getElementById('hud-ruta-transporte');
  if (!barra) return;

  const m = Math.max(0, Math.round(Number(metros) || 0));
  const distTexto = m < 1000
    ? `${m} m`
    : `${(m / 1000).toFixed(2)} km (${m.toLocaleString('es-VE')} m)`;

  const elDist = document.getElementById('barra-mapa-distancia');
  const elTiempo = document.getElementById('barra-mapa-tiempo');
  const elMonto = document.getElementById('barra-mapa-monto');
  const elBs = document.getElementById('barra-mapa-bs');

  if (elDist) elDist.innerText = distTexto;
  if (elTiempo) {
    const mins = durMin || Math.max(1, Math.round((m / 1000) * 2.5));
    elTiempo.innerText = `• ~${mins} min`;
  }
  if (elMonto) elMonto.innerText = `$${Number(precioTransporte || 0.70).toFixed(2)}`;
  if (elBs) elBs.innerText = formatearBs(precioTransporte) || '';

  if (hud) hud.classList.add('hidden');
  barra.classList.remove('hidden');
}

function confirmarCotizacionMapa() {
  const esModoCarro = servicioTransporteActual === 'viajes';
  const esModoMoto = servicioTransporteActual === 'moto' || servicioTransporteActual === 'promo_nirgua';
  if (typeof seleccionarCategoriaVehiculo === 'function') {
    seleccionarCategoriaVehiculo(esModoCarro ? 'carro' : (esModoMoto ? 'moto' : (tipoTransporteSeleccionado || 'moto')));
  }
  const barra = document.getElementById('barra-cotizacion-mapa');
  if (barra) barra.classList.add('hidden');

  if (esModoCarro || esModoMoto) {
    abrirConfirmarViajeResumen();
    return;
  }

  const panelPrecios = document.getElementById('vehicle-container') || document.getElementById('transporte-panel-urbano');
  if (panelPrecios) {
    panelPrecios.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
window.confirmarCotizacionMapa = confirmarCotizacionMapa;

async function establecerOrigenPorCoords(lat, lng, notificar = false) {
  puntoOrigen = [lat, lng];
  gpsOrigenActivado = true;
  if (origenNombreCliente) {
    textoOrigenStr = origenNombreCliente;
    const inpOrig = document.getElementById('inputBuscadorOrigen');
    if (inpOrig) inpOrig.value = origenNombreCliente;
    actualizarMarcadorOrigen();
    actualizarRecapTransporte();
    if (puntoDestino) {
      trazarLineaRuta();
      evaluarRutaSalomNirgua(false);
    }
    return;
  }
  textoOrigenStr = 'Ubicando calle de salida...';
  const inpOrig = document.getElementById('inputBuscadorOrigen');
  if (inpOrig) inpOrig.value = textoOrigenStr;
  actualizarMarcadorOrigen();
  actualizarRecapTransporte();

  const nombreReal = await resolverNombreLugarPorCoords(lat, lng);
  if (origenNombreCliente) return;
  if (!puntoOrigen || puntoOrigen[0] !== lat || puntoOrigen[1] !== lng) return;

  textoOrigenStr = nombreReal;
  if (inpOrig) inpOrig.value = nombreReal;
  actualizarRecapTransporte();
  if (puntoDestino) {
    trazarLineaRuta();
    evaluarRutaSalomNirgua(false);
  }
}

async function establecerDestinoPorCoords(lat, lng, notificar = false) {
  puntoDestino = [lat, lng];
  const inpDest = document.getElementById('inputBuscadorDestino');
  const instr = document.getElementById('instruccion-mapa');
  if (instr) instr.innerText = "Destino fijado";

  if (destinoNombreCliente) {
    textoDestinoStr = destinoNombreCliente;
    if (inpDest) inpDest.value = destinoNombreCliente;
  } else {
    textoDestinoStr = 'Calculando destino...';
    if (inpDest) inpDest.value = textoDestinoStr;
  }

  fijarMarcadorDestinoMapa(puntoDestino, destinoNombreCliente || 'Destino seleccionado');

  const metrosInicial = calcularDistanciaMetros(puntoOrigen, puntoDestino);
  const esSalomInit = puntoEsSalom(puntoOrigen, textoOrigenStr) || puntoEsSalom(puntoDestino, textoDestinoStr);
  if (!esSalomInit && transporteModoZona !== 'rural' && tipoTransporteSeleccionado === 'moto') {
    const resInit = calcularTarifaConLimiteNirgua(metrosInicial, puntoDestino, puntoOrigen);
    precioTransporte = resInit.total;
    tarifasTransporte[claveTarifaSeleccionada] = resInit.total;
    actualizarUIPreciosTransporte();
  } else if (!esSalomInit && transporteModoZona !== 'rural' && tipoTransporteSeleccionado === 'carro') {
    const resCarroInit = calcularTarifaCarroConLimiteNirgua(metrosInicial, puntoDestino, puntoOrigen);
    tarifaCarroCalculadaActual = resCarroInit.total;
    precioTransporte = resCarroInit.total;
    actualizarUIPreciosTransporte();
  } else {
    evaluarRutaSalomNirgua(false);
  }
  mostrarBarraCotizacionMapa(metrosInicial);

  trazarLineaRuta();
  actualizarRecapTransporte();

  if (destinoNombreCliente) return;

  const nombreResuelto = await resolverNombreLugarPorCoords(lat, lng);
  if (destinoNombreCliente) return;
  if (!puntoDestino || puntoDestino[0] !== lat || puntoDestino[1] !== lng) return;

  textoDestinoStr = nombreResuelto;
  if (inpDest) inpDest.value = nombreResuelto;
  actualizarRecapTransporte();
  evaluarRutaSalomNirgua(false);
}

function actualizarIndicadorModoMapaOrigen(activo) {
  const btn = document.getElementById('btn-tocar-origen-mapa');
  if (!btn) return;
  if (activo) {
    btn.className = "btn-tactil text-[10px] text-white font-bold flex items-center gap-1 bg-emerald-600 px-2 py-0.5 rounded-lg animate-pulse";
    btn.innerText = "Toca el mapa...";
  } else {
    btn.className = "btn-tactil text-[10px] text-emerald-700 font-bold flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20";
    btn.innerText = "📍 En mapa";
  }
}

function activarSeleccionOrigenEnMapa() {
  modoSeleccionMapaTransporte = (modoSeleccionMapaTransporte === 'origen') ? 'destino' : 'origen';
  const activo = modoSeleccionMapaTransporte === 'origen';
  actualizarIndicadorModoMapaOrigen(activo);
  if (activo) {
    mostrarToast("Toca en el mapa el punto exacto de salida (origen)", "Elegir Origen", "info");
  }
}
window.activarSeleccionOrigenEnMapa = activarSeleccionOrigenEnMapa;

function fijarMarcadorDestinoMapa(coords, etiqueta) {
  if (!mapaRuta || typeof L === 'undefined' || !coords) return;
  if (window.marcadorDestRef) mapaRuta.removeLayer(window.marcadorDestRef);
  window.marcadorDestRef = L.marker(coords, {
    draggable: true,
    icon: crearIconoPersonaMapa('VAS', '#FF4B3A', 'linear-gradient(135deg, #FF4B3A, #d82d1c)')
  }).addTo(mapaRuta);

  window.marcadorDestRef.on('dragend', async (ev) => {
    const pos = ev.target.getLatLng();
    await establecerDestinoPorCoords(pos.lat, pos.lng, true);
  });
}

function actualizarRecapTransporte() {
  const elOrig = document.getElementById('transporte-recap-origen');
  const elDest = document.getElementById('transporte-recap-destino');
  if (elOrig) elOrig.innerText = gpsOrigenActivado ? (textoOrigenStr || 'Ubicación GPS activa') : 'GPS no activado (toca Activar GPS)';
  if (elDest) {
    elDest.innerText = (textoDestinoStr && textoDestinoStr !== 'No seleccionado')
      ? textoDestinoStr
      : 'Toca un punto en el mapa para marcar destino';
  }
}

function actualizarMarcadorOrigen() {
  if (!mapaRuta || typeof L === 'undefined') return;
  if (window.marcadorOrigRef) mapaRuta.removeLayer(window.marcadorOrigRef);
  window.marcadorOrigRef = L.marker(puntoOrigen, {
    draggable: true,
    icon: L.divIcon({
      className: 'custom-pin',
      html: `<div class="pin-persona-cliente">
               <div class="pin-persona-onda" style="border-color:#00e676; background:rgba(0,230,118,0.25);"></div>
               <div class="pin-persona-cuerpo" style="background: linear-gradient(135deg, #00e676, #059669);">
                 <svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
               </div>
               <span class="pin-persona-badge-tu" style="border-color:#00e676; color:#00e676;">TÚ</span>
             </div>`,
      iconSize: [38, 38],
      iconAnchor: [19, 19]
    })
  }).addTo(mapaRuta);

  window.marcadorOrigRef.on('dragend', async (ev) => {
    const pos = ev.target.getLatLng();
    await establecerOrigenPorCoords(pos.lat, pos.lng, true);
  });

  if (window.lucide) lucide.createIcons();
}

function usarGpsActualComoOrigen() {
  if (!navigator.geolocation) {
    mostrarToast("Geolocalización no soportada", "Aviso", "error");
    return;
  }
  const lblBtn = document.getElementById('lbl-transporte-gps-rapido');
  if (lblBtn) lblBtn.innerText = "Conectando...";

  navigator.geolocation.getCurrentPosition(async (pos) => {
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    origenNombreCliente = '';
    if (lblBtn) lblBtn.innerText = "✓ GPS Actual";
    if (mapaRuta) mapaRuta.setView([lat, lng], 16);
    const instr = document.getElementById('instruccion-mapa');
    if (instr) instr.innerText = "🏁 Destino o toca en el mapa";
    await establecerOrigenPorCoords(lat, lng, true);
  }, () => {
    if (lblBtn) lblBtn.innerText = "Mi GPS";
    mostrarToast("No se pudo obtener el GPS", "Error", "error");
  }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 });
}

function fijarDestinoRapido(nombre) {
  const inp = document.getElementById('inputBuscadorDestino');
  if (inp) inp.value = nombre;
  buscarPuntoDestinoPorTexto();
}

const timersAutocomplete = {};
const ultimosResultadosTransporte = { origen: [], destino: [] };
let ultimosResultadosCheckout = [];

function ocultarSugerenciasDireccion(idContenedor) {
  const box = document.getElementById(idContenedor);
  if (box) {
    box.classList.add('hidden');
    box.innerHTML = '';
  }
}

function renderizarSugerenciasTransporte(tipo, resultados, textoBuscado) {
  const boxId = tipo === 'origen' ? 'sugerencias-origen-transporte' : 'sugerencias-destino-transporte';
  const box = document.getElementById(boxId);
  if (!box) return;

  ultimosResultadosTransporte[tipo] = resultados;

  if (!textoBuscado || textoBuscado.trim().length < 2) {
    ocultarSugerenciasDireccion(boxId);
    return;
  }

  let html = '';
  if (resultados.length > 0) {
    html += resultados.map((r, idx) => `
      <button type="button" onclick="seleccionarSugerenciaTransporte('${tipo}', ${idx})" class="w-full text-left px-3 py-2 hover:bg-slate-100 border-b border-slate-100 last:border-b-0 flex items-start gap-2 transition-colors">
        <span class="material-symbols-outlined text-[16px] ${tipo === 'origen' ? 'text-emerald-600' : 'text-primary'} shrink-0 mt-0.5">location_on</span>
        <div class="min-w-0 flex-1">
          <span class="text-xs font-bold text-slate-900 block truncate">${escaparHtml(r.nombre)}</span>
          <span class="text-[10px] text-slate-500 block truncate">${escaparHtml(r.subtitulo)}</span>
        </div>
      </button>
    `).join('');
  }

  html += `
    <button type="button" onclick="usarTextoDirectoTransporte('${tipo}')" class="w-full text-left px-3 py-2 bg-slate-50 hover:bg-slate-100 text-[11px] font-bold text-slate-800 flex items-center gap-1.5 border-t border-slate-200">
      <span class="material-symbols-outlined text-[15px] text-emerald-600">check_circle</span>
      <span>Usar "${escaparHtml(textoBuscado)}" como ${tipo === 'origen' ? 'salida' : 'destino'}</span>
    </button>
  `;

  box.innerHTML = html;
  box.classList.remove('hidden');
}

function usarTextoDirectoTransporte(tipo) {
  const inpId = tipo === 'origen' ? 'inputBuscadorOrigen' : 'inputBuscadorDestino';
  const boxId = tipo === 'origen' ? 'sugerencias-origen-transporte' : 'sugerencias-destino-transporte';
  const inp = document.getElementById(inpId);
  const texto = inp ? inp.value.trim() : '';
  ocultarSugerenciasDireccion(boxId);
  if (!texto) return;

  if (tipo === 'origen') {
    textoOrigenStr = texto;
    origenNombreCliente = texto;
    gpsOrigenActivado = true;
  } else {
    textoDestinoStr = texto;
    destinoNombreCliente = texto;
    if (!puntoDestino) {
      puntoDestino = [...NIRGUA_CENTRO_COORDS];
    }
  }
  actualizarRecapTransporte();
}
window.usarTextoDirectoTransporte = usarTextoDirectoTransporte;

function manejarInputDireccionTransporte(tipo) {
  const inpId = tipo === 'origen' ? 'inputBuscadorOrigen' : 'inputBuscadorDestino';
  const boxId = tipo === 'origen' ? 'sugerencias-origen-transporte' : 'sugerencias-destino-transporte';
  const inp = document.getElementById(inpId);
  const texto = inp ? inp.value.trim() : '';

  if (tipo === 'origen') {
    if (texto && texto !== 'Tu ubicación actual') {
      origenNombreCliente = texto;
      textoOrigenStr = texto;
    } else {
      origenNombreCliente = '';
    }
  } else {
    if (texto) {
      destinoNombreCliente = texto;
      textoDestinoStr = texto;
    } else {
      destinoNombreCliente = '';
      textoDestinoStr = 'No seleccionado';
    }
  }

  clearTimeout(timersAutocomplete[tipo]);
  if (texto.length < 2) {
    ocultarSugerenciasDireccion(boxId);
    return;
  }

  timersAutocomplete[tipo] = setTimeout(async () => {
    const resultados = await buscarDireccionesReales(texto);
    const actual = (document.getElementById(inpId) || {}).value?.trim() || '';
    if (actual !== texto) return;
    renderizarSugerenciasTransporte(tipo, resultados, texto);
  }, 320);
}
window.manejarInputDireccionTransporte = manejarInputDireccionTransporte;

function seleccionarSugerenciaTransporte(tipo, idx) {
  const item = ultimosResultadosTransporte[tipo] && ultimosResultadosTransporte[tipo][idx];
  const boxId = tipo === 'origen' ? 'sugerencias-origen-transporte' : 'sugerencias-destino-transporte';
  ocultarSugerenciasDireccion(boxId);
  if (!item) return;

  if (tipo === 'origen') {
    puntoOrigen = [item.lat, item.lng];
    gpsOrigenActivado = true;
    textoOrigenStr = item.nombre;
    origenNombreCliente = item.nombre;
    const inp = document.getElementById('inputBuscadorOrigen');
    if (inp) inp.value = item.nombre;
    actualizarMarcadorOrigen();
    if (mapaRuta) mapaRuta.setView(puntoOrigen, 16);
    if (puntoDestino) {
      trazarLineaRuta();
      evaluarRutaSalomNirgua(false);
    }
    actualizarRecapTransporte();
  } else {
    puntoDestino = [item.lat, item.lng];
    textoDestinoStr = item.nombre;
    destinoNombreCliente = item.nombre;
    const inp = document.getElementById('inputBuscadorDestino');
    if (inp) inp.value = item.nombre;
    if (mapaRuta && typeof L !== 'undefined') {
      fijarMarcadorDestinoMapa(puntoDestino, item.nombre);
      mapaRuta.setView(puntoDestino, 16);
      trazarLineaRuta();
    }
    actualizarRecapTransporte();
    evaluarRutaSalomNirgua(false);
  }
}
window.seleccionarSugerenciaTransporte = seleccionarSugerenciaTransporte;

function activarMarcaDirectaDesdeLista(tipo) {
  ocultarSugerenciasDireccion('sugerencias-origen-transporte');
  ocultarSugerenciasDireccion('sugerencias-destino-transporte');
  if (tipo === 'origen') {
    modoSeleccionMapaTransporte = 'origen';
    actualizarIndicadorModoMapaOrigen(true);
  } else {
    modoSeleccionMapaTransporte = 'destino';
    actualizarIndicadorModoMapaOrigen(false);
  }
}
window.activarMarcaDirectaDesdeLista = activarMarcaDirectaDesdeLista;

async function buscarPuntoOrigenPorTexto() {
  const inp = document.getElementById('inputBuscadorOrigen');
  const texto = inp ? inp.value.trim() : '';
  if (!texto) return;
  ocultarSugerenciasDireccion('sugerencias-origen-transporte');

  const resultados = await buscarDireccionesReales(texto);
  origenNombreCliente = texto;
  textoOrigenStr = texto;
  gpsOrigenActivado = true;

  if (resultados.length === 0) {
    actualizarRecapTransporte();
    return;
  }

  const mejor = resultados[0];
  puntoOrigen = [mejor.lat, mejor.lng];
  if (inp) inp.value = texto;
  actualizarMarcadorOrigen();
  actualizarRecapTransporte();
  if (mapaRuta) mapaRuta.setView(puntoOrigen, 16);
  if (puntoDestino) {
    trazarLineaRuta();
    evaluarRutaSalomNirgua(false);
  }
}

async function buscarPuntoDestinoPorTexto() {
  const inp = document.getElementById('inputBuscadorDestino');
  const texto = inp ? inp.value.trim() : '';
  if (!texto) return;
  ocultarSugerenciasDireccion('sugerencias-destino-transporte');

  const resultados = await buscarDireccionesReales(texto);
  destinoNombreCliente = texto;
  textoDestinoStr = texto;

  if (resultados.length === 0) {
    if (!puntoDestino) {
      puntoDestino = [...NIRGUA_CENTRO_COORDS];
    }
    actualizarRecapTransporte();
    return;
  }

  const mejor = resultados[0];
  puntoDestino = [mejor.lat, mejor.lng];
  if (inp) inp.value = texto;
  actualizarRecapTransporte();
  const instr = document.getElementById('instruccion-mapa');
  if (instr) instr.innerText = "Destino fijado";
  if (mapaRuta && typeof L !== 'undefined') {
    fijarMarcadorDestinoMapa(puntoDestino, texto);
    mapaRuta.setView(puntoDestino, 16);
    trazarLineaRuta();
  }
  evaluarRutaSalomNirgua(false);
}

async function buscarUbicacionNirguaPrecisa(textoBusqueda, callbackExito) {
  const resultados = await buscarDireccionesReales(textoBusqueda);
  if (resultados.length > 0 && typeof callbackExito === 'function') {
    callbackExito(resultados[0].lat, resultados[0].lng, resultados[0].nombre);
    return true;
  }
  return false;
}

// ================= AUTOCOMPLETE Y MINI-MAPA REAL EN CHECKOUT (#paso-datos) =================
let mapaCheckoutInstance = null;
let marcadorCheckoutRef = null;
let direccionUltimaGeocodificada = '';

function manejarInputDireccionCheckout() {
  sincronizarResumenEntrega();
  const inp = document.getElementById('direccion');
  const texto = inp ? inp.value.trim() : '';

  // Si el usuario modificó el texto a otra dirección distinta a la última geocodificada, invalidar coordenadas previas de texto
  if (normalizarTextoSeguro(texto) !== normalizarTextoSeguro(direccionUltimaGeocodificada)) {
    const gpsPill = document.getElementById('checkout-gps-estado-pill');
    if (gpsPill && !document.getElementById('ubicacionGPS')?.value) {
      gpsPill.innerText = 'Verificando...';
      gpsPill.className = 'text-[10px] font-bold text-slate-400';
    }
  }

  if (texto.length < 3) {
    ocultarSugerenciasDireccion('sugerencias-direccion-checkout');
    return;
  }

  clearTimeout(timersAutocomplete.checkout);
  timersAutocomplete.checkout = setTimeout(async () => {
    const resultados = await buscarDireccionesReales(texto);
    const actual = (document.getElementById('direccion') || {}).value?.trim() || '';
    if (actual !== texto) return;
    renderizarSugerenciasCheckout(resultados, texto);
  }, 340);
}
window.manejarInputDireccionCheckout = manejarInputDireccionCheckout;

function renderizarSugerenciasCheckout(resultados, textoBuscado) {
  const box = document.getElementById('sugerencias-direccion-checkout');
  if (!box) return;
  ultimosResultadosCheckout = resultados;

  let html = '';
  if (resultados.length === 0) {
    html += `
      <div class="px-3 py-2 text-[11px] text-slate-600 leading-snug">
        <span class="font-bold text-slate-800 block">No hallamos "${escaparHtml(textoBuscado)}" en el mapa</span>
        <span class="text-[10px] text-slate-500">Mantén tu texto y toca "Marcar en Mapa" para fijar el punto exacto.</span>
      </div>`;
  } else {
    html += resultados.map((r, idx) => `
      <button type="button" onclick="seleccionarSugerenciaCheckout(${idx})" class="w-full text-left px-3 py-2 hover:bg-slate-100 border-b border-slate-100 last:border-b-0 flex items-start gap-2 transition-colors">
        <span class="material-symbols-outlined text-[16px] text-[#FF4B3A] shrink-0 mt-0.5">location_on</span>
        <div class="min-w-0 flex-1">
          <span class="text-xs font-bold text-slate-900 block truncate">${escaparHtml(r.nombre)}</span>
          <span class="text-[10px] text-slate-500 block truncate">${escaparHtml(r.subtitulo)}</span>
        </div>
      </button>
    `).join('');
  }

  html += `
    <button type="button" onclick="ocultarSugerenciasDireccion('sugerencias-direccion-checkout'); toggleMapaCheckoutEntrega(true);" class="w-full text-left px-3 py-2 bg-slate-50 hover:bg-slate-100 text-[11px] font-bold text-[#0B1E36] flex items-center gap-1.5 border-t border-slate-200">
      <span class="material-symbols-outlined text-[15px] text-[#FF4B3A]">map</span>
      <span>Marcar punto exacto en el mapa</span>
    </button>
  `;

  box.innerHTML = html;
  box.classList.remove('hidden');
}

function seleccionarSugerenciaCheckout(idx) {
  const item = ultimosResultadosCheckout[idx];
  ocultarSugerenciasDireccion('sugerencias-direccion-checkout');
  if (!item) return;

  const inp = document.getElementById('direccion');
  if (inp) inp.value = item.nombre;
  direccionUltimaGeocodificada = item.nombre;
  fijarCoordenadasEntregaCheckout(item.lat, item.lng, item.nombre, false);
  mostrarToast(`Ubicación fijada: ${item.nombre}`, "Punto Real Listo", "success");
}
window.seleccionarSugerenciaCheckout = seleccionarSugerenciaCheckout;

function fijarCoordenadasEntregaCheckout(lat, lng, nombreReal = '', actualizarTextoInput = false) {
  clienteLatActual = Number(lat);
  clienteLngActual = Number(lng);
  const urlMaps = `https://maps.google.com/?q=${clienteLatActual},${clienteLngActual}`;

  const inputGps = document.getElementById('ubicacionGPS');
  if (inputGps) inputGps.value = urlMaps;
  const latInput = document.getElementById('latGPS');
  if (latInput) latInput.value = clienteLatActual;
  const lngInput = document.getElementById('lngGPS');
  if (lngInput) lngInput.value = clienteLngActual;

  if (actualizarTextoInput && nombreReal) {
    const inp = document.getElementById('direccion');
    if (inp) inp.value = nombreReal;
    direccionUltimaGeocodificada = nombreReal;
  }

  const lblPin = document.getElementById('lbl-pin-checkout');
  if (lblPin && nombreReal) {
    lblPin.innerText = `📍 ${nombreReal}`;
  }

  const gpsPill = document.getElementById('checkout-gps-estado-pill');
  if (gpsPill) {
    gpsPill.innerText = '✓ Punto exacto listo';
    gpsPill.className = 'text-[10px] font-bold text-emerald-600';
  }

  if (mapaCheckoutInstance && typeof L !== 'undefined') {
    actualizarMarcadorCheckout([clienteLatActual, clienteLngActual], nombreReal || 'Tu punto de entrega');
    mapaCheckoutInstance.setView([clienteLatActual, clienteLngActual], Math.max(mapaCheckoutInstance.getZoom(), 16));
  }

  sincronizarResumenEntrega();
  actualizarTotalesCheckoutSinCerrarEditor();
}

function actualizarTotalesCheckoutSinCerrarEditor() {
  if (esPagoTransporteDirecto) return;
  const { total, cant } = calcularTotal();
  const { esDeliveryGratis, tarifaBaseZona, costoDelivery, etiquetaZona } = calcularTarifaDeliveryCheckout(clienteLatActual, clienteLngActual, cant);
  const totalFinal = total + costoDelivery;

  const delLblEl = document.getElementById('checkout-delivery-label');
  const delValEl = document.getElementById('checkout-delivery-val');
  const bcvRefEl = document.getElementById('checkout-bcv-ref');
  const totalResumenEl = document.getElementById('total-precio-resumen');
  const btnTotalEl = document.getElementById('checkout-btn-total');

  if (delLblEl) delLblEl.innerText = etiquetaZona;
  if (delValEl) {
    delValEl.innerText = esDeliveryGratis ? '¡GRATIS! ($0.00)' : `$${tarifaBaseZona.toFixed(2)}`;
    delValEl.className = esDeliveryGratis ? 'font-black text-emerald-600' : 'font-bold text-slate-800';
  }
  if (bcvRefEl) bcvRefEl.innerText = tasaBCVActual > 0 ? `Ref. ${formatearBs(totalFinal)}` : 'Tasa BCV referencial';
  if (totalResumenEl) totalResumenEl.innerText = `$${totalFinal.toFixed(2)}`;
  if (btnTotalEl) btnTotalEl.innerText = `$${totalFinal.toFixed(2)}`;
}

function actualizarMarcadorCheckout(coords, etiqueta) {
  if (!mapaCheckoutInstance || typeof L === 'undefined') return;
  if (marcadorCheckoutRef) mapaCheckoutInstance.removeLayer(marcadorCheckoutRef);
  marcadorCheckoutRef = L.marker(coords, {
    draggable: true,
    icon: L.divIcon({
      className: 'custom-pin',
      html: '<div style="background:linear-gradient(135deg, #FF4B3A, #d82d1c); width:30px; height:30px; border-radius:50%; border:2px solid white; display:flex; align-items:center; justify-content:center; box-shadow: 0 4px 12px rgba(255,75,58,0.6);"><span style="color:#fff;font-size:14px;font-weight:900;">📍</span></div>',
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    })
  }).addTo(mapaCheckoutInstance).bindPopup(escaparHtml(etiqueta)).openPopup();

  marcadorCheckoutRef.on('dragend', async (ev) => {
    const pos = ev.target.getLatLng();
    await seleccionarPuntoMapaCheckout(pos.lat, pos.lng);
  });
}

async function seleccionarPuntoMapaCheckout(lat, lng) {
  const lblPin = document.getElementById('lbl-pin-checkout');
  if (lblPin) lblPin.innerText = `Resolviendo calle (${lat.toFixed(4)}, ${lng.toFixed(4)})...`;
  fijarCoordenadasEntregaCheckout(lat, lng, '', false);

  const nombreReal = await resolverNombreLugarPorCoords(lat, lng);
  if (clienteLatActual !== lat || clienteLngActual !== lng) return;

  fijarCoordenadasEntregaCheckout(lat, lng, nombreReal, true);
  if (marcadorCheckoutRef) marcadorCheckoutRef.setPopupContent(`📍 ${escaparHtml(nombreReal)}`);
  mostrarToast(`Punto real: ${nombreReal}`, "Dirección Marcada", "success");
}

function toggleMapaCheckoutEntrega(forzarAbrir = null) {
  const cont = document.getElementById('contenedor-mapa-checkout');
  if (!cont) return;

  const abrir = (forzarAbrir === true) ? true : (forzarAbrir === false ? false : cont.classList.contains('hidden'));
  if (!abrir) {
    cont.classList.add('hidden');
    return;
  }

  cont.classList.remove('hidden');
  setTimeout(() => {
    if (typeof L === 'undefined') return;
    const centro = (clienteLatActual !== null && clienteLngActual !== null)
      ? [clienteLatActual, clienteLngActual]
      : [...NIRGUA_CENTRO_COORDS];

    if (!mapaCheckoutInstance) {
      mapaCheckoutInstance = L.map('mapa-checkout-entrega-box', { zoomControl: true, attributionControl: false }).setView(centro, 16);
      aplicarCapaConRespaldoEsri(mapaCheckoutInstance, false);
      dibujarZonaSalomEnMapa(mapaCheckoutInstance, false);

      mapaCheckoutInstance.on('click', async (e) => {
        await seleccionarPuntoMapaCheckout(e.latlng.lat, e.latlng.lng);
      });
    } else {
      mapaCheckoutInstance.invalidateSize();
      mapaCheckoutInstance.setView(centro, 16);
    }

    if (clienteLatActual !== null && clienteLngActual !== null) {
      const dirTxt = (document.getElementById('direccion') || {}).value?.trim() || 'Tu punto marcado';
      actualizarMarcadorCheckout([clienteLatActual, clienteLngActual], dirTxt);
    }
  }, 150);
}
window.toggleMapaCheckoutEntrega = toggleMapaCheckoutEntrega;

function actualizarTarifaMapaPorDistancia(metros) {
  const m = Math.max(0, Math.round(Number(metros) || 0));
  if (m <= 0) return;
  const esSalom = puntoEsSalom(puntoOrigen, textoOrigenStr) || puntoEsSalom(puntoDestino, textoDestinoStr);
  if (!esSalom && transporteModoZona !== 'rural') {
    if (tipoTransporteSeleccionado === 'moto') {
      const resRuta = calcularTarifaConLimiteNirgua(m, puntoDestino, puntoOrigen);
      precioTransporte = resRuta.total;
      tarifasTransporte[claveTarifaSeleccionada] = resRuta.total;
      const sufijoExceso = resRuta.exceso.metrosFuera > 0 ? ` +${resRuta.exceso.metrosFuera}m fuera límite` : '';
      claseCarreraSeleccionada = `Nirgua (${formatearDistanciaMetros(m)}${sufijoExceso})`;
      actualizarUIPreciosTransporte();
      return;
    }
    if (tipoTransporteSeleccionado === 'carro') {
      const resCarro = calcularTarifaCarroConLimiteNirgua(m, puntoDestino, puntoOrigen);
      tarifaCarroCalculadaActual = resCarro.total;
      const claveCarro = resCarro.dentroDeNirgua ? 'carro_corto' : 'carro_salon';
      const sufijoExceso = resCarro.exceso.metrosFuera > 0 ? ` +${resCarro.exceso.metrosFuera}m fuera límite` : '';
      const labelCarro = resCarro.dentroDeNirgua
        ? `Carro en Nirgua (${formatearDistanciaMetros(m)})`
        : `Carro Fuera Límite (${formatearDistanciaMetros(m)}${sufijoExceso})`;
      seleccionarTarifaEspecifica('carro', claveCarro, labelCarro);
      precioTransporte = resCarro.total;
      actualizarUIPreciosTransporte();
      return;
    }
  }
  evaluarRutaSalomNirgua(false);
}

function trazarLineaRuta() {
  if (!puntoDestino || !puntoOrigen || !mapaRuta || typeof L === 'undefined') return;
  if (lineaTrayecto) mapaRuta.removeLayer(lineaTrayecto);
  fetch(`https://router.project-osrm.org/route/v1/driving/${puntoOrigen[1]},${puntoOrigen[0]};${puntoDestino[1]},${puntoDestino[0]}?overview=full&geometries=geojson`)
    .then(res => res.json())
    .then(data => {
      if (data.routes && data.routes.length > 0) {
        const latLngs = data.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);
        lineaTrayecto = L.polyline(latLngs, { color: '#FF4B3A', weight: 5, opacity: 0.9 }).addTo(mapaRuta);
        mapaRuta.fitBounds(lineaTrayecto.getBounds(), { padding: [35, 65] });

        const metrosRuta = Math.round(data.routes[0].distance || calcularDistanciaMetros(puntoOrigen, puntoDestino));
        const durMin = Math.max(1, Math.round(data.routes[0].duration / 60));

        actualizarTarifaMapaPorDistancia(metrosRuta);
        mostrarBarraCotizacionMapa(metrosRuta, durMin);
      } else {
        trazarLineaDirecta();
      }
    }).catch(() => trazarLineaDirecta());
}

function trazarLineaDirecta() {
  if (!mapaRuta || typeof L === 'undefined') return;
  if (lineaTrayecto) mapaRuta.removeLayer(lineaTrayecto);
  lineaTrayecto = L.polyline([puntoOrigen, puntoDestino], { color: '#FF4B3A', weight: 4, dashArray: '6, 8', opacity: 0.85 }).addTo(mapaRuta);
  mapaRuta.fitBounds(lineaTrayecto.getBounds(), { padding: [35, 65] });

  const metrosDirectos = calcularDistanciaMetros(puntoOrigen, puntoDestino);
  if (metrosDirectos > 0) {
    actualizarTarifaMapaPorDistancia(metrosDirectos);
    mostrarBarraCotizacionMapa(metrosDirectos);
  }
}

function volverAlMenuPrincipal() {
  seccionActual = 'inicio';
  tiendaAbiertaActualId = null;
  const headerPrincipal = document.getElementById('header-principal');
  const headerBebidas = document.getElementById('header-bebidas');
  const headerViveres = document.getElementById('header-viveres');
  const headerCarnes = document.getElementById('header-carnes');
  const headerComida = document.getElementById('header-comida');
  const headerLocal = document.getElementById('header-local-comida');
  const headerTransporte = document.getElementById('header-transporte');
  const headerFarmacia = document.getElementById('header-farmacia');
  const headerFerreteria = document.getElementById('header-ferreteria');
  const headerPanaderia = document.getElementById('header-panaderia');
  const navInferior = document.getElementById('barra-inferior-cliente');
  const mainCat = document.getElementById('main-catalogo');
  const bannerPromo = document.getElementById('banner-promo-delivery-gratis');
  const homePills = document.getElementById('home-filter-pills');
  const btnVolverCat = document.getElementById('btn-volver-categorias');
  const btnNoLoVes = document.getElementById('btn-no-lo-ves');

  if (headerPrincipal) headerPrincipal.classList.remove('hidden');
  if (headerBebidas) headerBebidas.classList.add('hidden');
  if (headerViveres) headerViveres.classList.add('hidden');
  if (headerCarnes) headerCarnes.classList.add('hidden');
  if (headerComida) headerComida.classList.add('hidden');
  if (headerLocal) headerLocal.classList.add('hidden');
  if (headerTransporte) headerTransporte.classList.add('hidden');
  if (headerFarmacia) headerFarmacia.classList.add('hidden');
  if (headerFerreteria) headerFerreteria.classList.add('hidden');
  if (headerPanaderia) headerPanaderia.classList.add('hidden');
  if (navInferior) navInferior.classList.remove('hidden');
  if (bannerPromo) bannerPromo.classList.remove('hidden');
  if (homePills) homePills.classList.remove('hidden');
  if (btnVolverCat) btnVolverCat.classList.remove('hidden');
  if (btnNoLoVes) btnNoLoVes.classList.remove('hidden');
  if (mainCat) {
    mainCat.classList.remove('pt-2', 'pt-0', '-mt-3.5', 'bg-[#F8F9FD]');
    mainCat.classList.add('bg-white');
  }
  actualizarBarraCarritoBebidas();
  actualizarBarraCarritoViveres();
  actualizarBarraCarritoCarnes();
  actualizarBarraCarritoComida();
  actualizarBarraCarritoFarmacia();
  actualizarBarraCarritoFerreteria();
  actualizarBarraCarritoPanaderia();

  const inp = document.getElementById('inputBusqueda');
  if (inp) inp.value = "";
  document.getElementById('contenedor-seccion-activa').classList.add('hidden');
  document.getElementById('menu-principal-servicios').classList.remove('hidden');
  if (typeof desconectarObserverViveres === 'function') desconectarObserverViveres();
  document.querySelectorAll('.item-producto').forEach(card => card.style.display = "flex");
  actualizarNavActivo('inicio');
  document.querySelectorAll('.pill-filtro-home').forEach(btn => {
    btn.className = "pill-filtro-home shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-slate-700 text-xs font-semibold border border-slate-200/90 shadow-subtle-card hover:bg-slate-50 hover:text-slate-900 active:scale-95 transition-all group";
  });
  const pillTodo = document.getElementById('pill-home-todo');
  if (pillTodo) {
    pillTodo.className = "pill-filtro-home shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B1E36] text-white text-xs font-bold shadow-md shadow-[#0B1E36]/20 active:scale-95 transition-all";
  }
}

// ================= MOTOR INTELIGENTE DE BÚSQUEDA Y RECONOCIMIENTO =================
function resolverProductoInteligente(terminoBruto) {
  const limpio = normalizarTexto(terminoBruto);
  if (!limpio) return null;

  let cantidad = 1;
  let gramosEspecificos = null;

  if (limpio.includes('medio kilo') || limpio.includes('1/2 kilo') || limpio.includes('500g')) {
    gramosEspecificos = 500;
  } else if (limpio.includes('1 kilo') || limpio.includes('1kg')) {
    gramosEspecificos = 1000;
  }

  let palabras = limpio.split(/[\s,.-]+/).filter(Boolean);
  const numerosTexto = { 'un': 1, 'una': 1, 'uno': 1, 'dos': 2, 'tres': 3, 'cuatro': 4, 'cinco': 5 };
  if (palabras.length > 0) {
    if (/^\d+$/.test(palabras[0])) {
      cantidad = parseInt(palabras[0], 10) || 1;
      palabras.shift();
    } else if (numerosTexto[palabras[0]]) {
      cantidad = numerosTexto[palabras[0]];
      palabras.shift();
    }
  }

  const stopWords = new Set(['de', 'la', 'el', 'los', 'las', 'un', 'una', 'paquete', 'bolsa', 'kilo', 'quiero', 'dame', 'traeme', 'por', 'favor']);
  const tokens = palabras.filter(p => !stopWords.has(p) && p.length > 1);

  if (limpio.includes('moravo') || limpio.includes('morau')) {
    const prodMoravos = productos.comida.find(p => p.local === 'moravos' && (limpio.includes('cafe') || limpio.includes('capuchino')));
    if (prodMoravos) {
      return { tipo: 'producto', producto: prodMoravos, cantidad, nota: 'Detectado en Moravos' };
    }
  }

  if (tokens.length === 0) {
    return { tipo: 'personalizado', nombre: terminoBruto.trim(), cantidad, precioBase: 0 };
  }

  for (const id in mapaProductos) {
    const prod = mapaProductos[id];
    const nom = normalizarTexto(prod.nombre);
    let match = 0;
    tokens.forEach(t => { if (nom.includes(t)) match++; });
    if (match >= Math.min(tokens.length, 2)) {
      return {
        tipo: 'producto',
        producto: prod,
        cantidad,
        gramos: gramosEspecificos || (prod.esGranel ? (prod.defGranel || 500) : null),
        nota: 'En catálogo'
      };
    }
  }

  return { tipo: 'personalizado', nombre: terminoBruto.trim(), cantidad, precioBase: 0, nota: 'Bajo Pedido' };
}

// ================= OCR, CÁMARA INTEGRADA (ANTI-REINICIO APK) Y VOZ =================
let streamCamaraInterna = null;
let facingModeActual = 'environment';

function guardarRespaldoCarrito() {
  try {
    localStorage.setItem('pedidosflash_carrito_backup', JSON.stringify(carrito));
  } catch (e) {}
}

function restaurarRespaldoCarrito() {
  try {
    const saved = localStorage.getItem('pedidosflash_carrito_backup');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
        carrito = parsed;
        actualizarTotales();
      }
    }
  } catch (e) {}
}

function abrirSelectorCapturaLista() {
  guardarRespaldoCarrito();
  document.getElementById('modal-opciones-captura').classList.remove('hidden');
}
function cerrarSelectorCapturaLista() {
  document.getElementById('modal-opciones-captura').classList.add('hidden');
  const drawer = document.getElementById('paste-list-drawer');
  const pasteBtn = document.getElementById('opt-paste');
  const chevron = document.getElementById('paste-chevron');
  if (drawer) {
    drawer.classList.add('hidden');
    drawer.classList.remove('flex');
  }
  if (pasteBtn) pasteBtn.setAttribute('aria-expanded', 'false');
  if (chevron) chevron.textContent = 'chevron_right';
}

function toggleDrawerPegarLista() {
  const drawer = document.getElementById('paste-list-drawer');
  const pasteBtn = document.getElementById('opt-paste');
  const chevron = document.getElementById('paste-chevron');
  const textarea = document.getElementById('textarea-lista-inline');
  if (!drawer) return;

  const isHidden = drawer.classList.contains('hidden');
  if (isHidden) {
    drawer.classList.remove('hidden');
    drawer.classList.add('flex');
    if (pasteBtn) pasteBtn.setAttribute('aria-expanded', 'true');
    if (chevron) chevron.textContent = 'expand_more';
    if (textarea) textarea.focus();
  } else {
    drawer.classList.add('hidden');
    drawer.classList.remove('flex');
    if (pasteBtn) pasteBtn.setAttribute('aria-expanded', 'false');
    if (chevron) chevron.textContent = 'chevron_right';
  }
}

function procesarTextoDrawerInline() {
  const textarea = document.getElementById('textarea-lista-inline');
  if (!textarea) return;
  const texto = textarea.value.trim();
  if (!texto) {
    textarea.focus();
    return;
  }

  textarea.value = "";
  cerrarSelectorCapturaLista();
  guardarRespaldoCarrito();

  const modalFoto = document.getElementById('modal-foto-resultado');
  document.getElementById('img-preview-foto').src = "img/logo.webp";
  document.getElementById('laser-scan-anim').style.display = 'none';
  document.getElementById('loader-foto-ia').classList.add('hidden');
  modalFoto.classList.remove('hidden');

  analizarTextoYMostrarListaCompleta(texto);
}

async function dispararCamara() {
  cerrarSelectorCapturaLista();
  guardarRespaldoCarrito();

  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    try {
      await iniciarCamaraInterna(facingModeActual);
      return;
    } catch (err) {
      console.warn("Fallback a input file por permiso o dispositivo:", err);
    }
  }
  const inp = document.getElementById('input-camara-directa');
  inp.value = "";
  inp.click();
}

async function iniciarCamaraInterna(facingMode = 'environment') {
  detenerStreamCamara();
  const modalCam = document.getElementById('modal-camara-interna');
  const videoEl = document.getElementById('video-camara-interna');

  const constraints = {
    video: {
      facingMode: { ideal: facingMode },
      width: { ideal: 1280 },
      height: { ideal: 720 }
    },
    audio: false
  };

  streamCamaraInterna = await navigator.mediaDevices.getUserMedia(constraints);
  videoEl.srcObject = streamCamaraInterna;
  await videoEl.play();
  modalCam.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function detenerStreamCamara() {
  if (streamCamaraInterna) {
    try {
      streamCamaraInterna.getTracks().forEach(track => track.stop());
    } catch (e) {}
    streamCamaraInterna = null;
  }
  const videoEl = document.getElementById('video-camara-interna');
  if (videoEl) videoEl.srcObject = null;
}

function cerrarCamaraInterna() {
  detenerStreamCamara();
  document.getElementById('modal-camara-interna').classList.add('hidden');
}

async function alternarCamaraInterna() {
  facingModeActual = (facingModeActual === 'environment') ? 'user' : 'environment';
  try {
    await iniciarCamaraInterna(facingModeActual);
  } catch (e) {
    mostrarToast("No se pudo cambiar de cámara", "Aviso", "info");
  }
}

function capturarFotoCamaraInterna() {
  const videoEl = document.getElementById('video-camara-interna');
  const canvas = document.getElementById('canvas-captura-interna');
  if (!videoEl || !videoEl.videoWidth) {
    mostrarToast("Espera a que enfoque la cámara", "Cámara", "info");
    return;
  }

  const maxDim = 1280;
  let w = videoEl.videoWidth;
  let h = videoEl.videoHeight;
  if (w > maxDim || h > maxDim) {
    if (w > h) {
      h = Math.round((h * maxDim) / w);
      w = maxDim;
    } else {
      w = Math.round((w * maxDim) / h);
      h = maxDim;
    }
  }

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(videoEl, 0, 0, w, h);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  cerrarCamaraInterna();
  ejecutarOCRConImagenOptimizada(dataUrl);
}

function dispararGaleria() {
  cerrarSelectorCapturaLista();
  guardarRespaldoCarrito();
  const inp = document.getElementById('input-galeria-foto');
  inp.value = "";
  inp.click();
}

function abrirModalPegarLista() { document.getElementById('modal-pegar-lista').classList.remove('hidden'); document.getElementById('textarea-lista-manual').focus(); }
function cerrarModalPegarLista() { document.getElementById('modal-pegar-lista').classList.add('hidden'); document.getElementById('textarea-lista-manual').value = ""; }

function procesarTextoPegadoManual() {
  const texto = document.getElementById('textarea-lista-manual').value.trim();
  if (!texto) return;
  cerrarModalPegarLista();

  const modalFoto = document.getElementById('modal-foto-resultado');
  document.getElementById('img-preview-foto').src = "img/logo.webp";
  document.getElementById('laser-scan-anim').style.display = 'none';
  document.getElementById('loader-foto-ia').classList.add('hidden');
  modalFoto.classList.remove('hidden');

  analizarTextoYMostrarListaCompleta(texto);
}

function comprimirImagenArchivo(archivo, maxDim = 1024) {
  return new Promise((resolve, reject) => {
    const urlObj = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => {
      try {
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);

        canvas.width = 0;
        canvas.height = 0;
        URL.revokeObjectURL(urlObj);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(urlObj);
        reject(err);
      }
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(urlObj);
      reject(err);
    };
    img.src = urlObj;
  });
}

async function procesarFotoIA(event) {
  const archivo = event.target.files[0];
  if (!archivo) return;

  const modalFoto = document.getElementById('modal-foto-resultado');
  const loaderFoto = document.getElementById('loader-foto-ia');
  const txtLoader = document.getElementById('txt-loader-foto');
  const txtModalSub = document.getElementById('txt-modal-foto-sub');
  const laserScan = document.getElementById('laser-scan-anim');

  modalFoto.classList.remove('hidden');
  loaderFoto.classList.remove('hidden');
  laserScan.style.display = 'block';
  txtLoader.innerText = "Optimizando imagen para lectura rápida...";
  txtModalSub.innerText = "Preparando foto...";

  try {
    const imagenOptimizada = await comprimirImagenArchivo(archivo, 1280);
    ejecutarOCRConImagenOptimizada(imagenOptimizada);
  } catch (err) {
    const urlObj = URL.createObjectURL(archivo);
    ejecutarOCRConImagenOptimizada(urlObj);
  } finally {
    event.target.value = "";
  }
}

function ejecutarOCRConImagenOptimizada(fuenteImagen) {
  const modalFoto = document.getElementById('modal-foto-resultado');
  const imgPreview = document.getElementById('img-preview-foto');
  const loaderFoto = document.getElementById('loader-foto-ia');
  const txtLoader = document.getElementById('txt-loader-foto');
  const txtModalSub = document.getElementById('txt-modal-foto-sub');
  const laserScan = document.getElementById('laser-scan-anim');

  imgPreview.src = fuenteImagen;
  modalFoto.classList.remove('hidden');
  loaderFoto.classList.remove('hidden');
  laserScan.style.display = 'block';
  txtLoader.innerText = "Leyendo renglones de tu foto...";
  txtModalSub.innerText = "Iniciando motor de IA...";

  if (typeof Tesseract === 'undefined') {
    loaderFoto.classList.add('hidden');
    laserScan.style.display = 'none';
    txtModalSub.innerText = "OCR aún cargando";
    mostrarToast("Espera un segundo mientras carga el lector de texto", "OCR", "info");
    return;
  }

  Tesseract.recognize(fuenteImagen, 'spa', {
    logger: m => {
      if (m.status === 'recognizing text') {
        const pct = Math.round(m.progress * 100);
        txtLoader.innerText = `Escaneando texto: ${pct}%`;
      }
    }
  }).then(({ data: { text } }) => {
    loaderFoto.classList.add('hidden');
    laserScan.style.display = 'none';
    txtModalSub.innerText = "Texto identificado con éxito";
    analizarTextoYMostrarListaCompleta(text);
  }).catch(() => {
    loaderFoto.classList.add('hidden');
    laserScan.style.display = 'none';
    txtModalSub.innerText = "No se pudo leer la foto";
    mostrarToast("No se pudo leer el texto de la foto", "Error", "error");
  });
}

function analizarTextoYMostrarListaCompleta(textoBruto) {
  const lineas = textoBruto.split(/[\r\n,]+/).map(l => l.trim()).filter(l => l.length > 2);
  const itemsProcesados = [];
  const cajaResultado = document.getElementById('caja-resultado-lista');
  const pieAcciones = document.getElementById('pie-acciones-lista-ia');

  lineas.forEach(linea => {
    const res = resolverProductoInteligente(linea);
    if (res) {
      itemsProcesados.push({
        resultado: res,
        cantidad: res.cantidad || 1,
        seleccionado: true
      });
    }
  });

  itemsDetectadosActuales = itemsProcesados;
  cajaResultado.classList.remove('hidden');
  pieAcciones.classList.remove('hidden');
  renderizarListaDetectadaModal();
}

function renderizarListaDetectadaModal() {
  const contenedor = document.getElementById('lista-articulos-detectados');
  contenedor.innerHTML = "";
  let totalCalculado = 0, cantSeleccionada = 0;

  itemsDetectadosActuales.forEach((it, idx) => {
    const esProd = it.resultado.tipo === 'producto';
    const prod = esProd ? it.resultado.producto : null;
    const nombre = esProd ? prod.nombre : it.resultado.nombre;
    const esConsultarProd = esProd && (prod.categoria === 'farmacia' || prod.categoria === 'ferreteria' || !(parseFloat(prod.precioBase) > 0));
    const subtotal = (esProd && !esConsultarProd) ? (prod.precioBase * it.cantidad) : 0;

    if (it.seleccionado) {
      cantSeleccionada++;
      totalCalculado += subtotal;
    }

    contenedor.innerHTML += `
      <div class="flex items-center gap-2.5 bg-[#F8F9FD] p-2.5 rounded-2xl border ${it.seleccionado ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-200 opacity-65'}">
        <button onclick="toggleSeleccionarItemScan(${idx})" type="button" aria-label="Seleccionar producto" class="btn-tactil w-7 h-7 rounded-lg border shrink-0 ${it.seleccionado ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-300 text-transparent'} flex items-center justify-center font-black text-xs">✓</button>
        <div class="flex-1 min-w-0">
          <h5 class="text-xs font-bold text-[#0B1B3D] truncate">${nombre}</h5>
          <span class="text-[11px] font-bold tabular-nums ${esConsultarProd || !esProd ? 'text-slate-600' : 'text-[#D82D1C]'}">${esProd ? (esConsultarProd ? 'A consultar' : '$' + subtotal.toFixed(2)) : 'Variable'}</span>
        </div>
        <div class="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shrink-0">
          <button onclick="ajustarCantItemScan(${idx}, -1)" type="button" aria-label="Disminuir cantidad" class="btn-tactil w-7 h-7 bg-slate-100 hover:bg-slate-200 text-[#0B1B3D] font-bold rounded-lg text-sm flex items-center justify-center">-</button>
          <span class="text-xs font-extrabold text-[#0B1B3D] min-w-[20px] text-center tabular-nums">${it.cantidad}</span>
          <button onclick="ajustarCantItemScan(${idx}, 1)" type="button" aria-label="Aumentar cantidad" class="btn-tactil w-7 h-7 bg-[#D82D1C] hover:bg-[#B82213] text-white font-bold rounded-lg text-sm flex items-center justify-center">+</button>
        </div>
      </div>
    `;
  });

  document.getElementById('contador-items-detectados').innerText = itemsDetectadosActuales.length;
  document.getElementById('txt-cant-seleccionada-ia').innerText = cantSeleccionada;
  document.getElementById('txt-monto-total-ia').innerText = `$${totalCalculado.toFixed(2)}`;
}

function toggleSeleccionarItemScan(idx) {
  if (itemsDetectadosActuales[idx]) {
    itemsDetectadosActuales[idx].seleccionado = !itemsDetectadosActuales[idx].seleccionado;
    renderizarListaDetectadaModal();
  }
}

function toggleSeleccionarTodos() {
  const algunDesmarcado = itemsDetectadosActuales.some(i => !i.seleccionado);
  itemsDetectadosActuales.forEach(i => i.seleccionado = algunDesmarcado);
  renderizarListaDetectadaModal();
}

function ajustarCantItemScan(idx, delta) {
  if (itemsDetectadosActuales[idx]) {
    itemsDetectadosActuales[idx].cantidad += delta;
    if (itemsDetectadosActuales[idx].cantidad < 1) itemsDetectadosActuales[idx].cantidad = 1;
    renderizarListaDetectadaModal();
  }
}

function confirmarAgregarListaCompleta() {
  const items = itemsDetectadosActuales.filter(i => i.seleccionado);
  items.forEach(it => {
    if (it.resultado.tipo === 'producto') {
      const p = it.resultado.producto;
      agregarAlCarritoDirecto(p.id, p.nombre, p.precioBase, it.cantidad, p.tiendaId || p.local);
    } else {
      const idU = `pers_${Date.now()}_${Math.random()}`;
      carrito[idU] = { nombre: `${it.resultado.nombre} (A Pedido)`, precio: 0, esPersonalizado: true, cantidad: it.cantidad };
    }
  });
  actualizarTotales();
  cerrarModalFotoResultado();
  mostrarToast(`${items.length} productos agregados`, "Canasta", "success");
}

function cerrarModalFotoResultado() {
  document.getElementById('modal-foto-resultado').classList.add('hidden');
}

// ================= SISTEMA AVANZADO DE DICTADO POR VOZ =================
let reconocedorWeb = null;
let escuchandoVoz = false;
let destinoInputVoz = null; // null = modal lista IA | 'id_input' = dictado directo en un campo
let textoAcumuladoVoz = "";

function activarAsistenteVoz(inputDestinoId = null) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  destinoInputVoz = inputDestinoId;
  textoAcumuladoVoz = "";

  // Dictado directo en un input (buscador principal, farmacia o encargo personalizado)
  if (destinoInputVoz) {
    if (!SpeechRecognition) {
      mostrarToast("Tu navegador no soporta dictado por voz. Prueba con Chrome o Edge.", "Voz no disponible", "error");
      return;
    }
    const inp = document.getElementById(destinoInputVoz);
    if (inp) {
      textoAcumuladoVoz = inp.value.trim() ? inp.value.trim() + " " : "";
      inp.focus();
    }
    iniciarReconocimientoVoz();
    return;
  }

  // Modal de Dictado de Lista completa con IA
  if (typeof cerrarSelectorCapturaLista === 'function') cerrarSelectorCapturaLista();
  const modal = document.getElementById('modal-asistente-voz');
  const txtArea = document.getElementById('input-texto-dictado');
  if (modal) modal.classList.remove('hidden');
  if (txtArea) txtArea.value = "";

  if (!SpeechRecognition) {
    if (typeof actualizarEstadoVisualMic === 'function') actualizarEstadoVisualMic(false);
    const lbl = document.getElementById('lbl-estado-voz-modal');
    if (lbl) lbl.innerText = "Dictado no disponible aquí — escribe o usa una sugerencia";
    return;
  }

  iniciarReconocimientoVoz();
}
window.activarAsistenteVoz = activarAsistenteVoz;

function iniciarReconocimientoVoz() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return;

  if (escuchandoVoz && reconocedorWeb) {
    detenerReconocimientoVoz();
    return;
  }

  try {
    if (reconocedorWeb) reconocedorWeb.abort();
    reconocedorWeb = new SpeechRecognition();
    reconocedorWeb.lang = 'es-VE';
    reconocedorWeb.continuous = !destinoInputVoz;
    reconocedorWeb.interimResults = true;

    reconocedorWeb.onstart = () => {
      escuchandoVoz = true;
      actualizarEstadoVisualMic(true);
      if (navigator.vibrate) navigator.vibrate(40);
      mostrarToast("🎙️ Escuchando... Habla ahora", "Dictado Activo", "info");
    };

    reconocedorWeb.onresult = (event) => {
      let textoInterino = "";
      let textoFinal = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcripcion = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          textoFinal += transcripcion + " ";
        } else {
          textoInterino += transcripcion;
        }
      }

      if (textoFinal) {
        const limpio = textoFinal
          .replace(/\b(coma|y también|además|otro)\b/gi, ',')
          .trim();
        textoAcumuladoVoz += (textoAcumuladoVoz && !textoAcumuladoVoz.endsWith(',') ? ', ' : ' ') + limpio;
        textoAcumuladoVoz = textoAcumuladoVoz.replace(/^,\s*/, '').trim();
      }

      const textoMostrar = (textoAcumuladoVoz + (textoInterino ? ' ' + textoInterino : '')).trim();

      if (destinoInputVoz) {
        const inp = document.getElementById(destinoInputVoz);
        if (inp) {
          inp.value = textoMostrar;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
        }
      } else {
        const txtModal = document.getElementById('input-texto-dictado');
        if (txtModal) txtModal.value = textoMostrar;
      }
    };

    reconocedorWeb.onerror = (event) => {
      escuchandoVoz = false;
      actualizarEstadoVisualMic(false);
      if (event.error === 'not-allowed') {
        mostrarToast("Permiso de micrófono denegado. Actívalo en tu navegador.", "Permiso Requerido", "error");
      } else if (event.error === 'no-speech') {
        mostrarToast("No se detectó voz. Toca el micrófono e intenta de nuevo.", "Sin audio", "info");
      } else if (event.error !== 'aborted') {
        mostrarToast("Error con el micrófono: " + event.error, "Aviso", "error");
      }
    };

    reconocedorWeb.onend = () => {
      escuchandoVoz = false;
      actualizarEstadoVisualMic(false);
    };

    reconocedorWeb.start();
  } catch (e) {
    escuchandoVoz = false;
    actualizarEstadoVisualMic(false);
    console.warn("Error iniciando voz:", e);
  }
}
window.iniciarReconocimientoVoz = iniciarReconocimientoVoz;

function detenerReconocimientoVoz() {
  escuchandoVoz = false;
  actualizarEstadoVisualMic(false);
  if (reconocedorWeb) {
    try { reconocedorWeb.stop(); } catch (e) {}
  }
}
window.detenerReconocimientoVoz = detenerReconocimientoVoz;

function actualizarEstadoVisualMic(activo) {
  document.querySelectorAll('[data-mic-btn]').forEach(btn => {
    if (activo) {
      btn.classList.add('animate-pulse', 'text-[#FF4B3A]', 'ring-2', 'ring-[#FF4B3A]/40');
    } else {
      btn.classList.remove('animate-pulse', 'text-[#FF4B3A]', 'ring-2', 'ring-[#FF4B3A]/40');
    }
  });

  const btnCirculo = document.getElementById('btn-circulo-microfono');
  const micRing = document.getElementById('mic-pulse-ring');
  const micRing2 = document.getElementById('mic-pulse-ring-2');
  const micIcon = document.getElementById('mic-icon');
  const eqEl = document.getElementById('voice-eq');
  const titleEl = document.getElementById('voice-modal-title');
  const estadoLbl = document.getElementById('lbl-estado-voz-modal');

  if (btnCirculo) {
    btnCirculo.setAttribute('aria-pressed', String(activo));
  }
  if (micRing) micRing.classList.toggle('is-paused', !activo);
  if (micRing2) micRing2.classList.toggle('is-paused', !activo);
  if (eqEl) eqEl.classList.toggle('eq-paused', !activo);
  if (micIcon) micIcon.textContent = activo ? 'mic' : 'mic_off';
  if (titleEl) {
    titleEl.textContent = activo ? 'Te estoy escuchando...' : 'Dictado en pausa';
  }
  if (estadoLbl) {
    estadoLbl.textContent = activo
      ? 'Di lo que necesitas (ej: "un café y una harina pan")'
      : 'Toca el micrófono para continuar hablando';
  }
}

function aplicarSugerenciaVoz(texto) {
  const inp = document.getElementById('input-texto-dictado');
  if (!inp) return;
  textoAcumuladoVoz = texto;
  inp.value = texto;
  inp.focus();
}
window.aplicarSugerenciaVoz = aplicarSugerenciaVoz;

function limpiarTextoDictadoVoz() {
  const inp = document.getElementById('input-texto-dictado');
  textoAcumuladoVoz = "";
  if (inp) {
    inp.value = "";
    inp.focus();
  }
}
window.limpiarTextoDictadoVoz = limpiarTextoDictadoVoz;

function procesarTextoDesdeModalVoz() {
  detenerReconocimientoVoz();
  const txtEl = document.getElementById('input-texto-dictado');
  const txt = txtEl ? txtEl.value.trim() : '';
  if (!txt) {
    if (txtEl) txtEl.focus();
    mostrarToast("Dicta o escribe al menos un producto", "Lista vacía", "error");
    return;
  }

  const searchIcon = document.getElementById('search-btn-icon');
  const searchLabel = document.getElementById('search-btn-label');
  if (searchIcon) searchIcon.textContent = 'check_circle';
  if (searchLabel) searchLabel.textContent = 'Buscando...';

  setTimeout(() => {
    if (searchIcon) searchIcon.textContent = 'search';
    if (searchLabel) searchLabel.textContent = 'Buscar y Agregar';
    cerrarModalVoz();

    const modalFoto = document.getElementById('modal-foto-resultado');
    const imgPrev = document.getElementById('img-preview-foto');
    const laser = document.getElementById('laser-scan-anim');
    const loader = document.getElementById('loader-foto-ia');

    if (imgPrev) imgPrev.src = "img/logo.webp";
    if (laser) laser.style.display = 'none';
    if (loader) loader.classList.add('hidden');
    if (modalFoto) modalFoto.classList.remove('hidden');

    analizarTextoYMostrarListaCompleta(txt);
  }, 280);
}
window.procesarTextoDesdeModalVoz = procesarTextoDesdeModalVoz;

function cerrarModalVoz() {
  detenerReconocimientoVoz();
  const modal = document.getElementById('modal-asistente-voz');
  if (modal) modal.classList.add('hidden');
}
window.cerrarModalVoz = cerrarModalVoz;

// ================= FUNCIONES DE CARRITO =================
function actualizarSliderGranel(id) {
  const item = mapaProductos[id];
  if (!item) return;
  const gramos = parseInt(document.getElementById(`slider-${id}`).value, 10);
  const sub = (item.precioBase * gramos) / 1000;
  const txtPeso = gramos >= 1000 ? `${(gramos / 1000).toFixed(1)} kg` : `${gramos} g`;
  document.getElementById(`label-gramos-${id}`).innerText = txtPeso;
  document.getElementById(`precio-granel-${id}`).innerText = `$${sub.toFixed(2)}`;
  const badgePeso = document.getElementById(`badge-peso-${id}`);
  if (badgePeso) badgePeso.innerText = txtPeso;
}

function notificarPromoDelivery(nombreProd) {
  if (seccionActual === 'bebidas') {
    mostrarToast(`¡${nombreProd} agregado a tu pedido!`, "Canasta", "success");
    return;
  }
  const { cant } = calcularTotal();
  if (cant > 20) {
    mostrarToast(`¡${nombreProd} agregado! 🎉 ¡Llevas ${cant} productos y tu DELIVERY ES GRATIS ($0.00)!`, "¡Promo Flash Activa!", "success");
  } else if (cant === 20) {
    mostrarToast(`¡${nombreProd} agregado! ⚡ Llevas 20 productos: ¡Compra más de 20 productos y el delivery es gratis (¡Falta 1 solo!)`, "¡A 1 paso!", "warning");
  } else {
    const faltan = 21 - cant;
    mostrarToast(`¡${nombreProd} agregado! 🎁 Compra más de 20 productos y el delivery es gratis (Llevas ${cant}/20, faltan ${faltan})`, "¡Promo Delivery Gratis!", "info");
  }
}

function agregarGranelAlCarrito(id) {
  const item = mapaProductos[id];
  if (!item) return;
  if (item.disponible === false) {
    mostrarToast("Este producto está temporalmente agotado", "Agotado", "error");
    return;
  }
  const sliderEl = document.getElementById(`slider-${id}`);
  const gramos = sliderEl ? parseInt(sliderEl.value, 10) : (item.defGranel || 500);
  const sub = (item.precioBase * gramos) / 1000;
  const etiqueta = gramos >= 1000 ? `${(gramos / 1000).toFixed(1)}kg` : `${gramos}g`;
  const idUnico = `${id}_${gramos}`;

  if (!carrito[idUnico]) {
    carrito[idUnico] = {
      productoId: item.id,
      nombre: `${item.nombre} (${etiqueta})`,
      precio: sub,
      cantidad: 1,
      imagen: item.imagen || 'img/logo.webp',
      tiendaId: item.tiendaId || item.local
    };
  } else {
    carrito[idUnico].cantidad += 1;
  }
  actualizarTotales();
  notificarPromoDelivery(`${item.nombre} (${etiqueta})`);
}

function agregarAlCarritoPorId(id, cantidad = 1) {
  const item = mapaProductos[id];
  if (!item) return;
  if (item.disponible === false) {
    mostrarToast("Este plato o producto está temporalmente agotado", "Agotado", "error");
    return;
  }
  agregarAlCarritoDirecto(item.id, item.nombre, item.precioBase, cantidad, item.tiendaId || item.local);
  notificarPromoDelivery(item.nombre);
}

function agregarAlCarritoDirecto(id, nombre, precio, cantidad = 1, tiendaId = null) {
  let tNom = null;
  if (tiendaId && infoLocales[tiendaId]) {
    tNom = infoLocales[tiendaId].nombre;
  }
  const baseProdId = String(id).split('__nota_')[0];
  const prodCatalogo = mapaProductos[id] || mapaProductos[baseProdId] || null;
  const esPanSinPrecio = prodCatalogo && prodCatalogo.categoria === 'panaderia' && (
    (typeof obtenerMetadataPanaderia === 'function' && obtenerMetadataPanaderia(prodCatalogo).sub === 'panes') ||
    (parseFloat(prodCatalogo.precioBase) || 0) <= 0
  );
  const esCatConsultar = prodCatalogo && (prodCatalogo.categoria === 'farmacia' || prodCatalogo.categoria === 'ferreteria' || esPanSinPrecio);
  const precioNum = esCatConsultar ? 0 : (parseFloat(precio) || 0);
  const esConsultar = esCatConsultar || precioNum <= 0;

  if (!carrito[id]) {
    carrito[id] = {
      productoId: prodCatalogo ? prodCatalogo.id : baseProdId,
      nombre: esConsultar ? `${nombre} (A consultar)` : nombre,
      precio: precioNum,
      cantidad,
      imagen: (prodCatalogo && prodCatalogo.imagen) ? prodCatalogo.imagen : 'img/logo.webp',
      esPersonalizado: esConsultar,
      tiendaId: tiendaId || null,
      tiendaNombre: tNom
    };
  } else {
    carrito[id].cantidad += cantidad;
  }
  actualizarTotales();
}

let fotoEncargoPersonalizadoBase64 = null;

function abrirModalPersonalizado() {
  const modal = document.getElementById('modal-personalizado');
  const txt = document.getElementById('input-nombre-personalizado');
  const fb = document.getElementById('custom-feedback');
  if (fb) fb.classList.add('hidden');
  if (modal) modal.classList.remove('hidden');
  if (txt) setTimeout(() => txt.focus(), 80);
}
window.abrirModalPersonalizado = abrirModalPersonalizado;

function cerrarModalPersonalizado() {
  const modal = document.getElementById('modal-personalizado');
  const txt = document.getElementById('input-nombre-personalizado');
  const fb = document.getElementById('custom-feedback');
  if (modal) modal.classList.add('hidden');
  if (txt) txt.value = "";
  if (fb) fb.classList.add('hidden');
  limpiarFotoEncargoPersonalizado();
}
window.cerrarModalPersonalizado = cerrarModalPersonalizado;

async function previsualizarFotoEncargoPersonalizado(event) {
  const file = event && event.target && event.target.files ? event.target.files[0] : null;
  if (!file) return;

  const titleEl = document.getElementById('photo-label-title');
  const thumbEl = document.getElementById('custom-photo-thumb');
  const iconEl = document.getElementById('custom-photo-icon');
  const btnQuitar = document.getElementById('btn-quitar-foto-custom');

  if (titleEl) titleEl.innerText = file.name;

  try {
    fotoEncargoPersonalizadoBase64 = await comprimirImagenArchivo(file, 800);
    if (thumbEl && fotoEncargoPersonalizadoBase64) {
      thumbEl.src = fotoEncargoPersonalizadoBase64;
      thumbEl.classList.remove('hidden');
    }
    if (iconEl) iconEl.classList.add('hidden');
    if (btnQuitar) btnQuitar.classList.remove('hidden');
  } catch (e) {
    fotoEncargoPersonalizadoBase64 = null;
  }
}
window.previsualizarFotoEncargoPersonalizado = previsualizarFotoEncargoPersonalizado;

function limpiarFotoEncargoPersonalizado(event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  fotoEncargoPersonalizadoBase64 = null;
  const inp = document.getElementById('custom-photo-input');
  const titleEl = document.getElementById('photo-label-title');
  const thumbEl = document.getElementById('custom-photo-thumb');
  const iconEl = document.getElementById('custom-photo-icon');
  const btnQuitar = document.getElementById('btn-quitar-foto-custom');

  if (inp) inp.value = "";
  if (titleEl) titleEl.innerText = "Adjuntar foto o récipe";
  if (thumbEl) {
    thumbEl.src = "";
    thumbEl.classList.add('hidden');
  }
  if (iconEl) iconEl.classList.remove('hidden');
  if (btnQuitar) btnQuitar.classList.add('hidden');
}
window.limpiarFotoEncargoPersonalizado = limpiarFotoEncargoPersonalizado;

function guardarProductoPersonalizadoFlotante() {
  const textarea = document.getElementById('input-nombre-personalizado');
  const feedback = document.getElementById('custom-feedback');
  const txt = textarea ? textarea.value.trim() : '';

  if (!txt) {
    if (textarea) textarea.focus();
    if (feedback) {
      feedback.innerText = "Escribe qué necesitas antes de agregar el encargo.";
      feedback.classList.remove('hidden');
    }
    mostrarToast("Describe tu encargo primero", "Campo Requerido", "error");
    return;
  }

  const idU = `pers_${Date.now()}`;
  const tieneFoto = !!fotoEncargoPersonalizadoBase64;
  carrito[idU] = {
    nombre: `${txt} (Encargo Especial${tieneFoto ? ' + Foto' : ''})`,
    precio: 0,
    esPersonalizado: true,
    fotoReferencia: fotoEncargoPersonalizadoBase64 || null,
    cantidad: 1
  };

  actualizarTotales();
  cerrarModalPersonalizado();
  mostrarToast("¡Encargo especial agregado a tu pedido!", "Encargo Listo", "success");
}

function filtrarSubViveres(subTipo) {
  seleccionarFiltroViveres(subTipo);
}

function cambiarCantCarrito(id, delta) {
  if (carrito[id]) {
    carrito[id].cantidad += delta;
    if (carrito[id].cantidad <= 0) delete carrito[id];
  }
  actualizarTotales();
  renderizarModalCarrito();

  const pasoDatos = document.getElementById('paso-datos');
  if (pasoDatos && !pasoDatos.classList.contains('hidden') && !esPagoTransporteDirecto) {
    if (calcularTotal().cant === 0) {
      volverAPaso1();
      mostrarToast("Tu carrito quedó vacío", "Mi Carrito", "info");
    } else {
      prepararPaso2Datos();
    }
  }
}



function actualizarTotales() {
  guardarRespaldoCarrito();
  const { total, cant } = calcularTotal();

  const badgeCant = document.getElementById('badge-nav-cant');
  const badgeMonto = document.getElementById('badge-nav-monto');
  if (badgeCant) badgeCant.innerText = cant;
  if (badgeMonto) badgeMonto.innerText = `$${total.toFixed(2)}`;

  const barraPromo = document.getElementById('barra-progreso-promo-20');
  const badgePromo = document.getElementById('badge-contador-promo-20');
  const txtPromo = document.getElementById('txt-estado-promo-20');

  if (barraPromo && badgePromo && txtPromo) {
    const pct = Math.min(100, Math.round((cant / 20) * 100));
    barraPromo.style.width = `${pct}%`;
    if (cant > 20) {
      badgePromo.innerHTML = `✓ ¡GRATIS! (${cant})`;
      badgePromo.className = "text-[9px] font-black font-mono bg-emerald-500 text-slate-950 px-2 py-0.5 rounded-full animate-pulse";
      txtPromo.innerText = "Envío $0.00";
      txtPromo.className = "text-[9px] text-emerald-300 font-bold";
    } else if (cant === 20) {
      badgePromo.innerText = "20/20";
      badgePromo.className = "text-[9px] font-black font-mono bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full";
      txtPromo.innerText = "¡Falta 1!";
      txtPromo.className = "text-[9px] text-amber-300 font-bold";
    } else {
      badgePromo.innerText = `${cant}/20`;
      badgePromo.className = "text-[9px] font-black font-mono bg-white/15 text-white border border-white/20 px-2 py-0.5 rounded-full";
      txtPromo.innerText = `Faltan ${20 - cant}`;
      txtPromo.className = "text-[9px] text-white/75 font-medium";
    }
  }

  if (cant <= 0) {
    cerrarModalCarrito();
  }

  if (seccionActual === 'bebidas' && categoriasRenderizadas.bebidas) {
    renderizarSeccionBebidas();
  } else {
    if (categoriasRenderizadas.bebidas) categoriasSucias.bebidas = true;
    actualizarBarraCarritoBebidas();
  }

  if (seccionActual === 'viveres' && categoriasRenderizadas.viveres) {
    sincronizarControlesViveresEnPantalla();
    actualizarBarraCarritoViveres();
  } else {
    actualizarBarraCarritoViveres();
  }

  if ((seccionActual === 'carnes' || seccionActual === 'charcuteria') && (categoriasRenderizadas.carnes || categoriasRenderizadas.charcuteria)) {
    renderizarSeccionCarnes();
  } else {
    if (categoriasRenderizadas.carnes) categoriasSucias.carnes = true;
    actualizarBarraCarritoCarnes();
  }

  if (seccionActual === 'farmacia' && categoriasRenderizadas.farmacia) {
    renderizarSeccionFarmacia();
  } else {
    if (categoriasRenderizadas.farmacia) categoriasSucias.farmacia = true;
    actualizarBarraCarritoFarmacia();
  }

  if (seccionActual === 'ferreteria' && categoriasRenderizadas.ferreteria) {
    renderizarSeccionFerreteria();
  } else {
    if (categoriasRenderizadas.ferreteria) categoriasSucias.ferreteria = true;
    actualizarBarraCarritoFerreteria();
  }

  if (seccionActual === 'panaderia' && categoriasRenderizadas.panaderia) {
    renderizarSeccionPanaderia();
  } else {
    if (categoriasRenderizadas.panaderia) categoriasSucias.panaderia = true;
    actualizarBarraCarritoPanaderia();
  }

  if (seccionActual === 'comida' || tiendaAbiertaActualId) {
    if (tiendaAbiertaActualId) {
      renderizarMenuLocalActual();
    } else {
      renderizarPlatosComidaRapida();
    }
  }
  actualizarBarraCarritoComida();
}

function abrirModalCarrito() {
  if (calcularTotal().cant === 0) {
    mostrarToast("Tu canasta está vacía. Selecciona un producto.", "Canasta Vacía", "info");
    return;
  }
  irAPaso2();
}

function vaciarCarrito() {
  if (esPagoTransporteDirecto) {
    volverAPaso1();
    return;
  }
  carrito = {};
  actualizarTotales();
  volverAPaso1();
  mostrarToast("Se vació tu carrito", "Mi Carrito", "info");
}
window.vaciarCarrito = vaciarCarrito;

function toggleEditorEntrega(forzarAbrir = null) {
  const editor = document.getElementById('editor-entrega-checkout');
  if (!editor) return;
  if (forzarAbrir === true) editor.classList.remove('hidden');
  else if (forzarAbrir === false) editor.classList.add('hidden');
  else editor.classList.toggle('hidden');
}
window.toggleEditorEntrega = toggleEditorEntrega;

function sincronizarResumenEntrega() {
  const nom = (document.getElementById('nombreCliente') || {}).value || '';
  const tel = (document.getElementById('telefonoCliente') || {}).value || '';
  const dir = (document.getElementById('direccion') || {}).value || '';

  const resDir = document.getElementById('checkout-resumen-direccion');
  const resCli = document.getElementById('checkout-resumen-cliente');
  if (resDir) {
    resDir.innerText = dir.trim() ? dir.trim() : 'Toca "Cambiar" para ingresar tu dirección';
  }
  if (resCli) {
    if (nom.trim() || tel.trim()) {
      resCli.innerText = [nom.trim(), tel.trim()].filter(Boolean).join(' • ');
    } else {
      resCli.innerText = 'Completa tu nombre y teléfono';
    }
  }
}
window.sincronizarResumenEntrega = sincronizarResumenEntrega;

function cerrarModalCarrito() {
  document.getElementById('modal-carrito-detalle').classList.add('hidden');
}

function renderizarModalCarrito() {
  const contenedor = document.getElementById('lista-modal-carrito');
  const { total, cant } = calcularTotal();
  const { esDeliveryGratis, costoDelivery } = calcularTarifaDeliveryCheckout(clienteLatActual, clienteLngActual, cant);
  const totalConDelivery = total + costoDelivery;

  document.getElementById('modal-carrito-monto-total').innerText = `$${totalConDelivery.toFixed(2)}`;

  const avisoPromoModal = document.getElementById('modal-carrito-promo-aviso');
  if (avisoPromoModal) {
    if (esDeliveryGratis) {
      avisoPromoModal.className = "bg-emerald-50 border border-emerald-300 rounded-xl p-2.5 text-center text-[11px] text-emerald-800 font-bold";
      avisoPromoModal.innerHTML = `Llevas ${cant} productos: tu delivery es GRATIS ($0.00)`;
    } else if (cant === 20) {
      avisoPromoModal.className = "bg-amber-50 border border-amber-300 rounded-xl p-2.5 text-center text-[11px] text-amber-800 font-bold";
      avisoPromoModal.innerHTML = `Llevas 20 productos: agrega 1 más para delivery gratis`;
    } else {
      const faltan = 21 - cant;
      avisoPromoModal.className = "bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-center text-[11px] text-emerald-800 font-semibold";
      avisoPromoModal.innerHTML = `Compra más de 20 productos para delivery gratis (${cant}/20, faltan ${faltan})`;
    }
  }

  contenedor.innerHTML = "";
  Object.keys(carrito).forEach(id => {
    const item = carrito[id];
    const precioTxt = item.esPersonalizado
      ? `<span class="text-[11px] text-slate-600 font-semibold block">A pedido (precio variable)</span>`
      : `<span class="text-xs text-[#D82D1C] font-extrabold tabular-nums">$${(item.cantidad * item.precio).toFixed(2)}</span>`;

    const esRestaurante = item.tiendaId && (infoLocales[item.tiendaId] || item.tiendaId === 'moravos' || item.tiendaId === 'fran_chero' || item.tiendaId === 'antons' || item.tiendaId === 'zirus');
    const nomT = (item.tiendaId && infoLocales[item.tiendaId]) ? infoLocales[item.tiendaId].nombre : item.tiendaNombre;
    const tiendaLabel = esRestaurante && nomT
      ? `<span class="text-[10.5px] text-amber-700 font-semibold block truncate">${nomT}</span>`
      : `<span class="text-[10.5px] text-slate-500 font-medium block truncate">Supermercado Flash</span>`;

    contenedor.innerHTML += `
      <div class="flex items-center justify-between gap-2 bg-[#F8F9FD] p-3 rounded-2xl border border-slate-200/80">
        <div class="flex-1 min-w-0 pr-1">
          <h5 class="text-xs font-bold text-[#0B1B3D] line-clamp-1">${item.nombre}</h5>
          ${tiendaLabel}
          ${precioTxt}
        </div>
        <div class="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shrink-0">
          <button onclick="cambiarCantCarrito('${id}', -1)" type="button" aria-label="Disminuir cantidad" class="btn-tactil w-8 h-8 bg-slate-100 hover:bg-slate-200 text-[#0B1B3D] font-extrabold rounded-lg text-sm flex items-center justify-center">-</button>
          <span class="text-xs font-extrabold text-[#0B1B3D] min-w-[22px] text-center tabular-nums">${item.cantidad}</span>
          <button onclick="cambiarCantCarrito('${id}', 1)" type="button" aria-label="Aumentar cantidad" class="btn-tactil w-8 h-8 bg-[#D82D1C] hover:bg-[#B82213] text-white font-extrabold rounded-lg text-sm flex items-center justify-center">+</button>
        </div>
      </div>
    `;
  });
  if (window.lucide) lucide.createIcons();
}

function irAPaso2() {
  if (calcularTotal().cant === 0) {
    mostrarToast("Agrega al menos un artículo para continuar.", "Canasta Vacía", "info");
    return;
  }
  esPagoTransporteDirecto = false;
  const tit2 = document.getElementById('titulo-paso-2');
  const titRes = document.getElementById('titulo-resumen-paso2');
  if (tit2) tit2.innerText = "Mi Carrito";
  if (titRes) titRes.innerText = "Tus Productos";
  prepararPaso2Datos();
  if (!clienteLatActual) {
    obtenerUbicacionGPS(true);
  }
}

function irAPagarTransporteDirecto() {
  const inpOrigVal = (document.getElementById('inputBuscadorOrigen') || {}).value?.trim() || '';
  if (!gpsOrigenActivado && inpOrigVal) {
    textoOrigenStr = inpOrigVal;
    gpsOrigenActivado = true;
  }
  if (!gpsOrigenActivado) {
    mostrarToast("Primero activa tu GPS o escribe tu punto de salida.", "Punto de Salida", "info");
    usarGpsActualComoOrigen();
    return;
  }
  if (transporteModoZona === 'rural' && rutaRuralActual) {
    puntoDestino = [rutaRuralActual.lat, rutaRuralActual.lng];
    textoDestinoStr = rutaRuralActual.name;
    precioTransporte = tipoTransporteSeleccionado === 'carro' ? rutaRuralActual.carroUsd : rutaRuralActual.motoUsd;
  }
  const inpDestVal = (document.getElementById('inputBuscadorDestino') || {}).value?.trim() || '';
  if (!puntoDestino && inpDestVal) {
    textoDestinoStr = inpDestVal;
    puntoDestino = [...NIRGUA_CENTRO_COORDS];
  }
  if (!puntoDestino) {
    const inpDest = document.getElementById('inputBuscadorDestino');
    if (inpDest) inpDest.focus();
    mostrarToast("Escribe o marca tu destino en el mapa.", "Destino", "info");
    return;
  }
  evaluarRutaSalomNirgua(false);

  const inpNotaTrans = document.getElementById('input-nota-transporte');
  const notasExtra = [];
  const paradaExtra = (document.getElementById('input-transporte-parada') || {}).value?.trim() || '';
  if (paradaExtra) {
    notasExtra.push(`Parada: ${paradaExtra}`);
  }
  if ((servicioTransporteActual === 'viajes' || servicioTransporteActual === 'moto') && pasajeroDireccionesModo === 'otro') {
    const dirOtroNom = (document.getElementById('input-transporte-dir-otro-nombre') || {}).value?.trim() || '';
    const dirOtroTel = (document.getElementById('input-transporte-dir-otro-tel') || {}).value?.trim() || '';
    if (dirOtroNom || dirOtroTel) {
      seleccionarBeneficiario('tercero');
      const inpTercero = document.getElementById('nombreTercero');
      if (inpTercero) inpTercero.value = [dirOtroNom, dirOtroTel ? `(${dirOtroTel})` : ''].filter(Boolean).join(' ');
      notasExtra.push(`Pasajero: ${dirOtroNom} ${dirOtroTel}`.trim());
    }
  }
  if (servicioTransporteActual === 'programar') {
    const fProg = (document.getElementById('input-transporte-fecha-prog') || {}).value || '';
    const hProg = (document.getElementById('input-transporte-hora-prog') || {}).value || '';
    if (fProg || hProg) {
      notasExtra.push(`Programado: ${[fProg, hProg].filter(Boolean).join(' ')}`);
      if (!String(claseCarreraSeleccionada).includes('Programado')) {
        claseCarreraSeleccionada = `${claseCarreraSeleccionada} (Programado ${hProg || fProg})`;
      }
    }
  } else if (servicioTransporteActual === 'viaja_otro') {
    const otroNom = (document.getElementById('input-transporte-otro-nombre') || {}).value?.trim() || '';
    const otroTel = (document.getElementById('input-transporte-otro-tel') || {}).value?.trim() || '';
    if (otroNom || otroTel) {
      seleccionarBeneficiario('tercero');
      const inpTercero = document.getElementById('nombreTercero');
      if (inpTercero) inpTercero.value = [otroNom, otroTel ? `(${otroTel})` : ''].filter(Boolean).join(' ');
      notasExtra.push(`Pasajero: ${otroNom} ${otroTel}`.trim());
    }
  } else if (servicioTransporteActual === 'envios' || servicioTransporteActual === 'mascotas') {
    const detEsp = (document.getElementById('input-transporte-especial-detalle') || {}).value?.trim() || '';
    if (detEsp) {
      notasExtra.push(`${servicioTransporteActual === 'mascotas' ? 'Mascota' : 'Envío'}: ${detEsp}`);
    }
  }
  if (inpNotaTrans && notasExtra.length > 0) {
    const actualNota = inpNotaTrans.value.trim();
    const resumenExtra = notasExtra.join(' • ');
    if (!actualNota.includes(resumenExtra)) {
      inpNotaTrans.value = actualNota ? `${resumenExtra} • ${actualNota}` : resumenExtra;
    }
  }

  esPagoTransporteDirecto = true;
  clienteLatActual = puntoDestino[0];
  clienteLngActual = puntoDestino[1];
  const tit2 = document.getElementById('titulo-paso-2');
  const titRes = document.getElementById('titulo-resumen-paso2');
  if (tit2) tit2.innerText = "Solicitud de Transporte";
  if (titRes) titRes.innerText = "Detalle del Viaje";
  if (textoDestinoStr && textoDestinoStr !== "No seleccionado") {
    document.getElementById('direccion').value = textoDestinoStr;
  }
  prepararPaso2Datos();
}

function prepararPaso2Datos() {
  const listaResumen = document.getElementById('resumen-lista-paso2');
  const promoCard = document.getElementById('checkout-promo-envio');
  const btnAgregarMas = document.getElementById('btn-agregar-mas-super');
  const cantUnidadesEl = document.getElementById('checkout-cant-unidades');
  const subLabelEl = document.getElementById('checkout-subtotal-label');
  const subValEl = document.getElementById('checkout-subtotal-val');
  const delRowEl = document.getElementById('checkout-delivery-row');
  const delValEl = document.getElementById('checkout-delivery-val');
  const bcvRefEl = document.getElementById('checkout-bcv-ref');
  const totalResumenEl = document.getElementById('total-precio-resumen');
  const btnTotalEl = document.getElementById('checkout-btn-total');

  if (!listaResumen) return;
  listaResumen.innerHTML = "";

  if (esPagoTransporteDirecto) {
    if (promoCard) promoCard.classList.add('hidden');
    if (btnAgregarMas) btnAgregarMas.classList.add('hidden');
    if (delRowEl) delRowEl.classList.add('hidden');
    if (cantUnidadesEl) cantUnidadesEl.innerText = "1 viaje";

    const nombreServicio = `Transporte: ${claseCarreraSeleccionada}`;
    const txtBsResumen = tasaBCVActual > 0 ? ` • ${formatearBs(precioTransporte)}` : '';
    listaResumen.innerHTML = `
      <div class="flex items-center gap-3 bg-slate-50/80 p-2.5 rounded-xl">
        <div class="w-14 h-14 rounded-lg bg-white flex items-center justify-center shrink-0 shadow-sm border border-slate-100">
          <span class="material-symbols-outlined text-2xl text-[#FF4B3A]">two_wheeler</span>
        </div>
        <div class="flex-1 min-w-0">
          <h2 class="text-sm font-bold text-slate-900 truncate">${nombreServicio}</h2>
          <span class="text-xs text-slate-400 font-medium block truncate">${textoDestinoStr}</span>
          <span class="text-sm font-black text-slate-900 mt-1 block">$${precioTransporte.toFixed(2)}</span>
        </div>
      </div>
    `;

    if (subLabelEl) subLabelEl.innerText = "Tarifa de Viaje (1)";
    if (subValEl) subValEl.innerText = `$${precioTransporte.toFixed(2)}`;
    if (bcvRefEl) bcvRefEl.innerText = tasaBCVActual > 0 ? `Ref. ${formatearBs(precioTransporte)}` : 'Tasa BCV referencial';
    if (totalResumenEl) totalResumenEl.innerText = `$${precioTransporte.toFixed(2)}${txtBsResumen}`;
    if (btnTotalEl) btnTotalEl.innerText = `$${precioTransporte.toFixed(2)}`;
  } else {
    if (promoCard) promoCard.classList.remove('hidden');
    if (btnAgregarMas) btnAgregarMas.classList.remove('hidden');
    if (delRowEl) delRowEl.classList.remove('hidden');

    const { total, cant } = calcularTotal();
    const { esDeliveryGratis, tarifaBaseZona, costoDelivery, etiquetaZona } = calcularTarifaDeliveryCheckout(clienteLatActual, clienteLngActual, cant);
    const totalFinal = total + costoDelivery;
    const delLblEl = document.getElementById('checkout-delivery-label');

    if (cantUnidadesEl) cantUnidadesEl.innerText = `${cant} ${cant === 1 ? 'unidad' : 'unidades'}`;

    const promoBadge = document.getElementById('checkout-promo-badge');
    const promoSub = document.getElementById('checkout-promo-sub');
    const promoCount = document.getElementById('checkout-promo-count');
    const promoBar = document.getElementById('checkout-promo-bar');

    if (promoBadge && promoSub && promoCount && promoBar) {
      const pct = Math.min(100, Math.round((cant / 20) * 100));
      promoBar.style.width = `${pct}%`;
      promoCount.innerText = `${cant} / 20`;
      if (esDeliveryGratis) {
        promoBadge.innerText = "¡Desbloqueado!";
        promoSub.innerText = "¡Tu delivery en Nirgua va por la casa!";
      } else {
        const faltan = 21 - cant;
        promoBadge.innerText = `Faltan ${faltan}`;
        promoSub.innerText = `Agrega ${faltan} ${faltan === 1 ? 'producto' : 'productos'} más`;
      }
    }

    Object.keys(carrito).forEach(id => {
      const item = carrito[id];
      const baseIdSinGramos = id.replace(/_\d+$/, '').split('__nota_')[0];
      const prodRef =
        mapaProductos[id] ||
        (item.productoId && mapaProductos[item.productoId]) ||
        mapaProductos[baseIdSinGramos] ||
        null;
      const imgSrc = item.imagen || (prodRef && prodRef.imagen) || 'img/logo.webp';
      const subTxt = item.tiendaNombre ? item.tiendaNombre : (item.esPersonalizado ? 'Bajo pedido' : 'Supermercado Flash');
      const unitTxt = item.esPersonalizado
        ? `<span class="text-xs font-bold text-[#0B1E36]">Variable</span>`
        : `<span class="text-sm font-black text-slate-900">$${(item.precio || 0).toFixed(2)}</span><span class="text-[10px] text-slate-400">c/u</span>`;

      listaResumen.innerHTML += `
        <div class="flex items-center gap-3 py-2 bg-slate-50/70 p-2.5 rounded-xl">
          <img class="w-14 h-14 rounded-lg object-contain bg-white p-1 shrink-0 shadow-sm" src="${imgSrc}" alt="${item.nombre}" onerror="this.onerror=null; this.src='img/logo.webp';">
          <div class="flex-1 min-w-0">
            <h2 class="text-xs sm:text-sm font-bold text-slate-900 truncate">${item.nombre}</h2>
            <span class="text-[11px] text-slate-400 font-medium block truncate">${subTxt}</span>
            <div class="flex items-center gap-1.5 mt-0.5">
              ${unitTxt}
            </div>
          </div>
          <div class="flex items-center bg-white rounded-xl shadow-sm p-1 shrink-0 border border-slate-100">
            <button onclick="cambiarCantCarrito('${id}', -1)" aria-label="Disminuir" class="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-[#FF4B3A] hover:bg-slate-50 active:scale-90 transition-all" type="button">
              <span class="material-symbols-outlined text-base">remove</span>
            </button>
            <span class="w-6 text-center text-xs font-black text-slate-800">${item.cantidad}</span>
            <button onclick="cambiarCantCarrito('${id}', 1)" aria-label="Aumentar" class="w-7 h-7 flex items-center justify-center rounded-lg text-[#FF4B3A] hover:bg-[#FF4B3A]/10 active:scale-90 transition-all" type="button">
              <span class="material-symbols-outlined text-base">add</span>
            </button>
          </div>
        </div>
      `;
    });

    if (subLabelEl) subLabelEl.innerText = `Subtotal Productos (${cant})`;
    if (subValEl) subValEl.innerText = `$${total.toFixed(2)}`;
    if (delLblEl) delLblEl.innerText = etiquetaZona;
    if (delValEl) {
      delValEl.innerText = esDeliveryGratis ? '¡GRATIS! ($0.00)' : `$${tarifaBaseZona.toFixed(2)}`;
      delValEl.className = esDeliveryGratis ? 'font-black text-emerald-600' : 'font-bold text-slate-800';
    }
    if (bcvRefEl) {
      bcvRefEl.innerText = tasaBCVActual > 0 ? `Ref. ${formatearBs(totalFinal)}` : 'Tasa BCV referencial';
    }
    if (totalResumenEl) totalResumenEl.innerText = `$${totalFinal.toFixed(2)}`;
    if (btnTotalEl) btnTotalEl.innerText = `$${totalFinal.toFixed(2)}`;
  }

  if (usuarioActivo) {
    if (usuarioActivo.nombre && !document.getElementById('nombreCliente').value) {
      document.getElementById('nombreCliente').value = usuarioActivo.nombre;
    }
    if (usuarioActivo.telefono && !document.getElementById('telefonoCliente').value) {
      document.getElementById('telefonoCliente').value = usuarioActivo.telefono;
    }
    if (usuarioActivo.direccion && !document.getElementById('direccion').value) {
      document.getElementById('direccion').value = usuarioActivo.direccion;
    }
  }

  sincronizarResumenEntrega();

  const faltaDato =
    !document.getElementById('nombreCliente').value.trim() ||
    !document.getElementById('telefonoCliente').value.trim() ||
    (!esPagoTransporteDirecto && !document.getElementById('direccion').value.trim());
  toggleEditorEntrega(faltaDato);

  document.getElementById('paso-catalogo').classList.add('hidden');
  document.getElementById('paso-datos').classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function volverAPaso1() {
  document.getElementById('paso-datos').classList.add('hidden');
  document.getElementById('paso-catalogo').classList.remove('hidden');
}

function seleccionarMetodoPago(metodo) {
  const btnMovil = document.getElementById('btn-pago-movil');
  const btnEfec = document.getElementById('btn-pago-efectivo');
  const btnDiv = document.getElementById('btn-pago-divisas');

  const cajaMovil = document.getElementById('caja-pago-movil');
  const cajaEfec = document.getElementById('caja-pago-efectivo');
  const cajaDiv = document.getElementById('caja-pago-divisas');

  const clsBase = "payment-option btn-tactil flex items-center gap-2.5 p-3 rounded-xl text-left transition-all active:scale-[0.98]";
  const clsInact = `${clsBase} border border-[#EAEFF7] bg-[#F8F9FD]`;

  if (btnMovil) btnMovil.className = clsInact;
  if (btnEfec) btnEfec.className = clsInact;
  if (btnDiv) btnDiv.className = clsInact;
  [cajaMovil, cajaEfec, cajaDiv].forEach(c => { if (c) c.classList.add('hidden'); });

  if (metodo === 'pago_movil') {
    if (btnMovil) btnMovil.className = `${clsBase} border-2 border-[#0B1B3D] bg-[#0B1B3D]/[0.03] shadow-sm`;
    if (cajaMovil) cajaMovil.classList.remove('hidden');
    metodoPagoActual = 'Pago Móvil';
  } else if (metodo === 'efectivo') {
    if (btnEfec) btnEfec.className = `${clsBase} border-2 border-emerald-700 bg-emerald-50/60 shadow-sm`;
    if (cajaEfec) cajaEfec.classList.remove('hidden');
    metodoPagoActual = 'Efectivo';
  } else {
    if (btnDiv) btnDiv.className = `${clsBase} border-2 border-amber-600 bg-amber-50/60 shadow-sm`;
    if (cajaDiv) cajaDiv.classList.remove('hidden');
    metodoPagoActual = 'Zelle / Divisas';
  }
  const inpMet = document.getElementById('metodoPagoElegido');
  if (inpMet) inpMet.value = `${metodoPagoActual} (Al Recibir)`;
}

function fijarMontoPaga(monto) {
  document.getElementById('montoPagaCliente').value = monto;
  mostrarToast(`Pagas con: ${monto}`, "Vuelto", "info");
}

function copiarDatosPagoMovil(banco) {
  let datos = "";
  let nombreBanco = "";

  if (banco === 'provincial') {
    datos = "Banco Provincial (0108) - 04144205169 - V-31060250";
    nombreBanco = "Banco Provincial";
  } else {
    datos = "Banco de Venezuela (0102) - 04262566854 - V-12286636";
    nombreBanco = "Banco de Venezuela";
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(datos).then(() => {
      mostrarToast(`Datos de ${nombreBanco} copiados`, "Copiado", "success");
    }).catch(() => {
      mostrarToast(datos, nombreBanco, "info");
    });
  } else {
    mostrarToast(datos, nombreBanco, "info");
  }
}

function seleccionarBeneficiario(tipo) {
  const btnMio = document.getElementById('btn-beneficiario-mio');
  const btnTercero = document.getElementById('btn-beneficiario-tercero');
  const contenedorTercero = document.getElementById('contenedor-tercero');
  const inputTipo = document.getElementById('tipoBeneficiario');

  const clsBase = "btn-tactil p-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5";
  if (tipo === 'mio') {
    if (btnMio) btnMio.className = `${clsBase} border-2 border-[#0B1B3D] bg-[#0B1B3D] text-white`;
    if (btnTercero) btnTercero.className = `${clsBase} border border-[#EAEFF7] bg-[#F8F9FD] text-slate-600`;
    if (contenedorTercero) contenedorTercero.classList.add('hidden');
    if (inputTipo) inputTipo.value = "Es para mí";
  } else {
    if (btnTercero) btnTercero.className = `${clsBase} border-2 border-[#D82D1C] bg-[#D82D1C] text-white`;
    if (btnMio) btnMio.className = `${clsBase} border border-[#EAEFF7] bg-[#F8F9FD] text-slate-600`;
    if (contenedorTercero) contenedorTercero.classList.remove('hidden');
    if (inputTipo) inputTipo.value = "Es para otra persona";
  }
}

// ================= TARIFAS DE TRANSPORTE SINCRONIZADAS CON ADMIN =================
let tarifasTransporte = {
  moto_corta: 0.70,
  moto_media: 0.95,
  moto_salon: 4.00,
  moto_salon_dia: 4.00,
  moto_salon_noche: 8.00,
  carro_corto: 3.80,
  carro_salon: 3.80,
  comision_carrera: 0.05,
  hora_nocturna_inicio: 22
};
let claveTarifaSeleccionada = 'moto_corta';
let claseCarreraSeleccionada = 'Moto Corta / Urbana';
let transporteModoZona = 'urbano'; // 'urbano' | 'interurbano' | 'rural'
let cuponTransporteAplicado = '';
let notaChoferTransporte = '';
let rutaRuralActual = {
  id: 'salom',
  name: 'Salom',
  eta: '14 km • ~18 min',
  motoUsd: 4.00,
  carroUsd: 7.50,
  lat: 10.1770,
  lng: -68.4865
};

const RURAL_ROUTES_META = {
  salom: { motoUsd: 4.00, carroUsd: 7.50 },
  hatoviejo: { motoUsd: 3.50, carroUsd: 6.00 },
  temerla: { motoUsd: 2.50, carroUsd: 4.50 },
  corozo: { motoUsd: 2.00, carroUsd: 3.50 }
};

function formatearBs(montoUsd) {
  if (!tasaBCVActual || tasaBCVActual <= 0) return '';
  return `Bs. ${(montoUsd * tasaBCVActual).toFixed(2).replace('.', ',')}`;
}

function toggleEditorRutaTransporte(foco = null) {
  const ed = document.getElementById('transporte-editor-ruta');
  if (!ed) return;
  if (foco) {
    ed.classList.remove('hidden');
    const target = document.getElementById(foco === 'origen' ? 'inputBuscadorOrigen' : 'inputBuscadorDestino');
    if (target) setTimeout(() => target.focus(), 60);
    return;
  }
  ed.classList.toggle('hidden');
}
window.toggleEditorRutaTransporte = toggleEditorRutaTransporte;

function setTransporteCategoria(modo) {
  transporteModoZona = modo || 'urbano';

  const pillUrb = document.getElementById('pill-trans-urbano');
  const pillInt = document.getElementById('pill-trans-interurbano');
  const pillRur = document.getElementById('pill-trans-rural');

  const clsAct = "trans-cat-pill btn-tactil flex-1 py-2 px-3 rounded-full bg-inverse-surface text-white text-xs font-bold shadow-md flex items-center justify-center gap-1.5 whitespace-nowrap ring-1 ring-white/10";
  const clsInact = "trans-cat-pill btn-tactil flex-1 py-2 px-3 rounded-full bg-white text-secondary text-xs font-bold shadow-sm border border-slate-200 hover:bg-slate-50 flex items-center justify-center gap-1.5 whitespace-nowrap";

  if (pillUrb) pillUrb.className = modo === 'urbano' ? clsAct : clsInact;
  if (pillInt) pillInt.className = modo === 'interurbano' ? clsAct : clsInact;
  if (pillRur) pillRur.className = modo === 'rural' ? clsAct : clsInact;

  const hHub = document.getElementById('header-transporte-hub');
  const hUrb = document.getElementById('header-transporte-urbano');
  const hRur = document.getElementById('header-transporte-rural');
  const pUrb = document.getElementById('transporte-panel-urbano');
  const pRur = document.getElementById('transporte-panel-rural');
  const flujoVisible = document.getElementById('transporte-flujo-mapa') && !document.getElementById('transporte-flujo-mapa').classList.contains('hidden');

  if (modo === 'rural') {
    if (hHub) hHub.classList.add('hidden');
    if (hUrb) hUrb.classList.add('hidden');
    if (hRur && flujoVisible) hRur.classList.remove('hidden');
    if (pUrb) pUrb.classList.add('hidden');
    if (pRur) {
      pRur.classList.remove('hidden');
      pRur.classList.add('flex');
    }
    aplicarRutaRuralEnUI();
  } else {
    if (hRur) hRur.classList.add('hidden');
    if (hUrb && flujoVisible) {
      if (hHub) hHub.classList.add('hidden');
      hUrb.classList.remove('hidden');
    }
    if (pRur) {
      pRur.classList.add('hidden');
      pRur.classList.remove('flex');
    }
    if (pUrb) pUrb.classList.remove('hidden');

    if (modo === 'interurbano') {
      if (tipoTransporteSeleccionado === 'carro') {
        seleccionarTarifaEspecifica('carro', 'carro_salon', 'Carro Salón / Extensa');
      } else {
        seleccionarTarifaEspecifica('moto', 'moto_media', 'Moto Media / Sectores');
      }
    } else {
      if (tipoTransporteSeleccionado === 'carro') {
        seleccionarTarifaEspecifica('carro', 'carro_corto', 'Carro Corto / Estándar');
      } else {
        seleccionarTarifaEspecifica('moto', 'moto_corta', 'Moto Corta / Urbana');
      }
    }
  }
  aplicarAislamientoVehiculoTransporte(servicioTransporteActual);
}
window.setTransporteCategoria = setTransporteCategoria;

function selectRoute(id, mUsd, cUsd, name, eta, lat, lng) {
  rutaRuralActual = {
    id,
    name,
    eta,
    motoUsd: parseFloat(mUsd) || 4.00,
    carroUsd: parseFloat(cUsd) || 7.50,
    lat: lat || 10.1770,
    lng: lng || -68.4865
  };
  aplicarRutaRuralEnUI();
}
window.selectRoute = selectRoute;

function setModeAndSelect(mode, id, mUsd, cUsd, name, eta, lat, lng) {
  tipoTransporteSeleccionado = mode;
  selectRoute(id, mUsd, cUsd, name, eta, lat, lng);
}
window.setModeAndSelect = setModeAndSelect;

function setGlobalVehicleMode(mode) {
  tipoTransporteSeleccionado = mode;
  aplicarRutaRuralEnUI();
}
window.setGlobalVehicleMode = setGlobalVehicleMode;

function aplicarRutaRuralEnUI() {
  const r = rutaRuralActual;
  const isMoto = tipoTransporteSeleccionado !== 'carro';
  const finalUsd = isMoto ? r.motoUsd : r.carroUsd;
  const vehicleText = isMoto ? 'Moto' : 'Carro';

  precioTransporte = finalUsd;
  claseCarreraSeleccionada = `Ruta Rural: ${r.name} (${vehicleText})`;
  puntoDestino = [r.lat, r.lng];
  textoDestinoStr = r.name;

  if (mapaRuta && typeof L !== 'undefined') {
    fijarMarcadorDestinoMapa(puntoDestino, r.name);
    trazarLineaRuta();
  }

  const distEl = document.getElementById('lbl-hud-distancia');
  const durEl = document.getElementById('lbl-hud-tiempo');
  if (distEl) distEl.innerText = `Nirgua ➔ ${r.name}`;
  if (durEl) durEl.innerText = r.eta;

  const btnMoto = document.getElementById('btn-mode-moto');
  const btnCarro = document.getElementById('btn-mode-carro');
  if (btnMoto && btnCarro) {
    if (isMoto) {
      btnMoto.className = "px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 bg-primary text-white shadow-sm";
      btnCarro.className = "px-3 py-1 rounded-lg text-xs font-semibold text-secondary hover:text-on-surface transition-all flex items-center gap-1";
    } else {
      btnCarro.className = "px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 bg-primary text-white shadow-sm";
      btnMoto.className = "px-3 py-1 rounded-lg text-xs font-semibold text-secondary hover:text-on-surface transition-all flex items-center gap-1";
    }
  }

  ['salom', 'hatoviejo', 'temerla', 'corozo'].forEach(key => {
    const card = document.getElementById(`route-card-${key}`);
    const check = document.getElementById(`check-${key}`);
    const boxMoto = document.getElementById(`box-${key}-moto`);
    const boxCarro = document.getElementById(`box-${key}-carro`);
    if (!card || !check || !boxMoto || !boxCarro) return;

    if (key === r.id) {
      card.className = `route-card rounded-2xl p-3.5 bg-white border-2 border-primary shadow-md bg-gradient-to-br from-primary/5 via-white to-white transition-all cursor-pointer relative ${key === 'salom' ? 'mt-1' : ''}`;
      check.innerText = "check_circle";
      check.className = "material-symbols-outlined text-[22px] text-primary";
      if (isMoto) {
        boxMoto.className = "moto-box p-2 rounded-xl border-2 border-primary bg-primary/10 flex flex-col justify-between transition-all";
        boxCarro.className = "carro-box p-2 rounded-xl border border-slate-200 bg-surface-container-low hover:bg-slate-100 flex flex-col justify-between transition-all";
      } else {
        boxCarro.className = "carro-box p-2 rounded-xl border-2 border-primary bg-primary/10 flex flex-col justify-between transition-all";
        boxMoto.className = "moto-box p-2 rounded-xl border border-slate-200 bg-surface-container-low hover:bg-slate-100 flex flex-col justify-between transition-all";
      }
    } else {
      card.className = `route-card rounded-2xl p-3.5 bg-white border border-slate-200/90 shadow-sm hover:border-slate-300 transition-all cursor-pointer relative ${key === 'salom' ? 'mt-1' : ''}`;
      check.innerText = "radio_button_unchecked";
      check.className = "material-symbols-outlined text-[22px] text-slate-300";
      boxMoto.className = "moto-box p-2 rounded-xl border border-slate-200 bg-surface-container-low flex flex-col justify-between transition-all";
      boxCarro.className = "carro-box p-2 rounded-xl border border-slate-200 bg-surface-container-low flex flex-col justify-between transition-all";
    }
  });

  actualizarUIPreciosTransporte();
}

function abrirModalRutasRurales() {
  const modal = document.getElementById('rural-routes-modal');
  if (modal) modal.classList.remove('hidden');
}
window.abrirModalRutasRurales = abrirModalRutasRurales;

function cerrarModalRutasRurales() {
  const modal = document.getElementById('rural-routes-modal');
  if (modal) modal.classList.add('hidden');
}
window.cerrarModalRutasRurales = cerrarModalRutasRurales;

function filtrarModalRutasRurales() {
  const inp = document.getElementById('input-busqueda-rural-modal');
  const q = normalizarTexto(inp ? inp.value : '');
  document.querySelectorAll('.item-ruta-rural-modal').forEach(el => {
    const nom = normalizarTexto(el.getAttribute('data-nombre') || el.innerText);
    el.style.display = !q || nom.includes(q) ? 'flex' : 'none';
  });
}
window.filtrarModalRutasRurales = filtrarModalRutasRurales;

function seleccionarRutaRuralDesdeModal(id, mUsd, cUsd, name, eta, lat, lng) {
  cerrarModalRutasRurales();
  setTransporteCategoria('rural');
  selectRoute(id, mUsd, cUsd, name, eta, lat, lng);
  mostrarToast(`Ruta seleccionada: ${name}`, "Ruta Rural Lista", "success");
}
window.seleccionarRutaRuralDesdeModal = seleccionarRutaRuralDesdeModal;

function cotizarRutaRuralEspecial(nombreZona) {
  cerrarModalRutasRurales();
  setTransporteCategoria('urbano');
  const inpDest = document.getElementById('inputBuscadorDestino');
  if (inpDest) inpDest.value = nombreZona;
  textoDestinoStr = nombreZona;
  actualizarRecapTransporte();
  const ed = document.getElementById('transporte-editor-ruta');
  if (ed) ed.classList.remove('hidden');
  buscarPuntoDestinoPorTexto();
  mostrarToast(`Destino "${nombreZona}" fijado. Confirma tarifa con el chofer.`, "Cotizar Ruta", "info");
}
window.cotizarRutaRuralEspecial = cotizarRutaRuralEspecial;

function toggleSelectorPagoTransporte() {
  const chips = document.getElementById('transporte-pago-chips');
  if (!chips) return;
  if (chips.classList.contains('hidden')) {
    chips.classList.remove('hidden');
    chips.classList.add('grid');
  } else {
    chips.classList.add('hidden');
    chips.classList.remove('grid');
  }
}
window.toggleSelectorPagoTransporte = toggleSelectorPagoTransporte;

function seleccionarMetodoPagoTransporte(metodo, label) {
  seleccionarMetodoPago(metodo);
  const lbl = document.getElementById('transporte-metodo-pago-lbl');
  if (lbl) lbl.innerText = label;
  const chips = document.getElementById('transporte-pago-chips');
  if (chips) {
    chips.classList.add('hidden');
    chips.classList.remove('grid');
  }
  mostrarToast(`Pago seleccionado: ${label}`, "Método de Pago", "success");
}
window.seleccionarMetodoPagoTransporte = seleccionarMetodoPagoTransporte;

function toggleExtraTransporte(tipo) {
  const box = document.getElementById(tipo === 'cupon' ? 'transporte-cupon-box' : 'transporte-nota-box');
  if (box) box.classList.toggle('hidden');
}
window.toggleExtraTransporte = toggleExtraTransporte;

function aplicarCuponTransporte() {
  const inp = document.getElementById('input-cupon-transporte');
  const cod = inp ? inp.value.trim().toUpperCase() : '';
  if (!cod) {
    mostrarToast("Escribe un código de cupón", "Cupón", "info");
    return;
  }
  cuponTransporteAplicado = cod;
  mostrarToast(`Cupón "${cod}" adjuntado a tu solicitud`, "Cupón Aplicado", "success");
}
window.aplicarCuponTransporte = aplicarCuponTransporte;

function actualizarUIPreciosTransporte() {
  Object.keys(tarifasTransporte).forEach(clave => {
    if (clave === 'tarifa_nirgua_metros' || clave === 'tarifa_carro_nirgua' || clave === 'carro_corto' || clave === 'carro_salon') return;
    const val = parseFloat(tarifasTransporte[clave]) || 0;
    const elUsd = document.getElementById(`val-${clave}`);
    const elBs = document.getElementById(`bs-${clave}`);
    if (elUsd) elUsd.innerText = `$${val.toFixed(2)}`;
    if (elBs) elBs.innerText = formatearBs(val) || 'Ref. BCV';
  });

  // Etiquetas dinámicas de Carro Flash con límites de Nirgua ($3.80 fijo dentro + $0.35 c/500m fuera)
  const cfgCarro = obtenerConfigTarifaCarroNirgua();
  const elCarroCortoUsd = document.getElementById('val-carro_corto');
  const elCarroCortoBs = document.getElementById('bs-carro_corto');
  const elCarroSalonUsd = document.getElementById('val-carro_salon');
  const elCarroSalonBs = document.getElementById('bs-carro_salon');
  if (elCarroCortoUsd) elCarroCortoUsd.innerText = `$${cfgCarro.precioBase.toFixed(2)}`;
  if (elCarroCortoBs) elCarroCortoBs.innerText = formatearBs(cfgCarro.precioBase) || 'Todo Nirgua';
  if (elCarroSalonUsd) {
    elCarroSalonUsd.innerText = (tarifaCarroCalculadaActual !== null && tarifaCarroCalculadaActual > cfgCarro.precioBase)
      ? `$${tarifaCarroCalculadaActual.toFixed(2)}`
      : `+$${cfgCarro.incrementoExcesoPorPaso.toFixed(2)} / ${cfgCarro.pasoExcesoMetros}m`;
  }
  if (elCarroSalonBs) {
    elCarroSalonBs.innerText = (tarifaCarroCalculadaActual !== null && tarifaCarroCalculadaActual > cfgCarro.precioBase)
      ? (formatearBs(tarifaCarroCalculadaActual) || 'Fuera de límites')
      : 'Fuera de límites';
  }

  // Actualizar precios en tarjetas rurales si hay tasa BCV
  Object.keys(RURAL_ROUTES_META).forEach(rKey => {
    const meta = RURAL_ROUTES_META[rKey];
    const bsM = document.getElementById(`bs-${rKey}-moto`);
    const bsC = document.getElementById(`bs-${rKey}-carro`);
    if (bsM) bsM.innerText = formatearBs(meta.motoUsd) || 'Tasa BCV';
    if (bsC) bsC.innerText = formatearBs(meta.carroUsd) || 'Tasa BCV';
  });

  const baseMoto = document.getElementById('lbl-precio-base-moto');
  const bsBaseMoto = document.getElementById('bs-base-moto');
  const baseCarro = document.getElementById('lbl-precio-base-carro');
  const bsBaseCarro = document.getElementById('bs-base-carro');

  const motoActUsd = tipoTransporteSeleccionado === 'moto' && transporteModoZona !== 'rural'
    ? (parseFloat(tarifasTransporte[claveTarifaSeleccionada]) || tarifasTransporte.moto_corta)
    : tarifasTransporte.moto_corta;
  const carroActUsd = (tarifaCarroCalculadaActual !== null && transporteModoZona !== 'rural')
    ? tarifaCarroCalculadaActual
    : cfgCarro.precioBase;

  if (baseMoto) baseMoto.innerText = `$${motoActUsd.toFixed(2)}`;
  if (bsBaseMoto) bsBaseMoto.innerText = formatearBs(motoActUsd) || 'Ref. BCV';
  if (baseCarro) baseCarro.innerText = `$${carroActUsd.toFixed(2)}`;
  if (bsBaseCarro) bsBaseCarro.innerText = formatearBs(carroActUsd) || 'Ref. BCV';

  const badgeTasa = document.getElementById('badge-tasa-bcv-transporte');
  if (badgeTasa && tasaBCVActual > 0) {
    badgeTasa.innerText = `BCV: Bs. ${tasaBCVActual.toFixed(2)}`;
  }

  const isMoto = tipoTransporteSeleccionado !== 'carro';
  if (transporteModoZona === 'rural' && rutaRuralActual) {
    precioTransporte = isMoto ? rutaRuralActual.motoUsd : rutaRuralActual.carroUsd;
  } else if (!isMoto) {
    precioTransporte = (tarifaCarroCalculadaActual !== null) ? tarifaCarroCalculadaActual : cfgCarro.precioBase;
  } else {
    precioTransporte = parseFloat(tarifasTransporte[claveTarifaSeleccionada]) || tarifasTransporte.moto_corta || 0.70;
  }

  const ctaIcon = document.getElementById('cta-vehicle-icon');
  const ctaTitle = document.getElementById('cta-button-text');
  if (ctaIcon) ctaIcon.innerText = isMoto ? 'two_wheeler' : 'directions_car';
  if (ctaTitle) {
    if (transporteModoZona === 'rural' && rutaRuralActual) {
      ctaTitle.innerText = `Solicitar ${isMoto ? 'Moto' : 'Carro'} a ${rutaRuralActual.name}`;
    } else {
      ctaTitle.innerText = isMoto ? 'Solicitar Moto Flash' : 'Solicitar Carro Flash';
    }
  }
  const barraMapa = document.getElementById('barra-cotizacion-mapa');
  if (barraMapa && !barraMapa.classList.contains('hidden')) {
    const elMonto = document.getElementById('barra-mapa-monto');
    const elBs = document.getElementById('barra-mapa-bs');
    if (elMonto) elMonto.innerText = `$${Number(precioTransporte || 0.70).toFixed(2)}`;
    if (elBs) elBs.innerText = formatearBs(precioTransporte) || '';
  }

  const hHubPrice = document.getElementById('transporte-hub-precio-min');
  if (hHubPrice) {
    const minUrb = parseFloat(tarifasTransporte.moto_corta) || 0.70;
    hHubPrice.innerText = minUrb.toFixed(2);
  }

  const btnViaje = document.getElementById('txt-precio-btn-viaje');
  if (btnViaje) {
    const txtBs = tasaBCVActual > 0 ? ` • ${formatearBs(precioTransporte)}` : '';
    btnViaje.innerText = `$${precioTransporte.toFixed(2)}${txtBs}`;
  }
}

function seleccionarCategoriaVehiculo(categoria) {
  if (servicioTransporteActual === 'viajes') categoria = 'carro';
  else if (servicioTransporteActual === 'moto' || servicioTransporteActual === 'promo_nirgua') categoria = 'moto';
  tipoTransporteSeleccionado = categoria;
  const btnMoto = document.getElementById('btn-cat-moto');
  const btnCarro = document.getElementById('btn-cat-carro');
  const radioMoto = document.getElementById('radio-moto');
  const radioCarro = document.getElementById('radio-carro');

  const clsCardAct = "btn-tactil cursor-pointer relative rounded-2xl p-3 bg-white border-2 border-primary shadow-md bg-gradient-to-b from-primary/5 via-white to-white flex flex-col justify-between transition-all duration-200";
  const clsCardInact = "btn-tactil cursor-pointer relative rounded-2xl p-3 bg-white border border-slate-200 shadow-sm hover:border-slate-300 flex flex-col justify-between transition-all duration-200";

  if (categoria === 'moto') {
    if (btnMoto) btnMoto.className = clsCardAct;
    if (btnCarro) btnCarro.className = clsCardInact;
    if (radioMoto) { radioMoto.innerText = "check_circle"; radioMoto.className = "material-symbols-outlined text-[20px] text-primary"; }
    if (radioCarro) { radioCarro.innerText = "radio_button_unchecked"; radioCarro.className = "material-symbols-outlined text-[20px] text-slate-300"; }
    if (!evaluarRutaSalomNirgua(false)) {
      seleccionarTarifaEspecifica('moto', transporteModoZona === 'interurbano' ? 'moto_media' : 'moto_corta', transporteModoZona === 'interurbano' ? 'Moto Media / Sectores' : 'Moto Corta / Urbana');
    }
  } else {
    if (btnCarro) btnCarro.className = clsCardAct;
    if (btnMoto) btnMoto.className = clsCardInact;
    if (radioCarro) { radioCarro.innerText = "check_circle"; radioCarro.className = "material-symbols-outlined text-[20px] text-primary"; }
    if (radioMoto) { radioMoto.innerText = "radio_button_unchecked"; radioMoto.className = "material-symbols-outlined text-[20px] text-slate-300"; }
    if (!evaluarRutaSalomNirgua(false)) {
      if (puntoOrigen && puntoDestino && transporteModoZona !== 'rural') {
        const resCarroSel = calcularTarifaCarroConLimiteNirgua(
          calcularDistanciaMetros(puntoOrigen, puntoDestino),
          puntoDestino,
          puntoOrigen
        );
        tarifaCarroCalculadaActual = resCarroSel.total;
        seleccionarTarifaEspecifica(
          'carro',
          resCarroSel.dentroDeNirgua ? 'carro_corto' : 'carro_salon',
          resCarroSel.dentroDeNirgua
            ? 'Carro en Nirgua (Tarifa fija)'
            : `Carro Fuera Límite (+${resCarroSel.exceso.metrosFuera} m)`
        );
      } else {
        tarifaCarroCalculadaActual = null;
        seleccionarTarifaEspecifica('carro', 'carro_corto', 'Carro en Nirgua (Tarifa fija)');
      }
    }
  }
  aplicarAislamientoVehiculoTransporte(servicioTransporteActual);
}

function seleccionarTarifaEspecifica(vehiculo, clave, etiquetaClase) {
  if (servicioTransporteActual === 'viajes' && vehiculo !== 'carro') {
    vehiculo = 'carro';
    clave = transporteModoZona === 'interurbano' ? 'carro_salon' : 'carro_corto';
    etiquetaClase = transporteModoZona === 'interurbano' ? 'Carro Salón / Extensa' : 'Carro Corto / Estándar';
  } else if ((servicioTransporteActual === 'moto' || servicioTransporteActual === 'promo_nirgua') && vehiculo !== 'moto') {
    vehiculo = 'moto';
    clave = transporteModoZona === 'interurbano' ? 'moto_media' : 'moto_corta';
    etiquetaClase = transporteModoZona === 'interurbano' ? 'Moto Media / Sectores' : 'Moto Corta / Urbana';
  }
  tipoTransporteSeleccionado = vehiculo;
  claveTarifaSeleccionada = clave;
  claseCarreraSeleccionada = etiquetaClase;
  precioTransporte = parseFloat(tarifasTransporte[clave]) || tarifasTransporte.moto_corta || 0.70;

  const btnMoto = document.getElementById('btn-cat-moto');
  const btnCarro = document.getElementById('btn-cat-carro');
  const radioMoto = document.getElementById('radio-moto');
  const radioCarro = document.getElementById('radio-carro');
  const clsCardAct = "btn-tactil cursor-pointer relative rounded-2xl p-3 bg-white border-2 border-primary shadow-md bg-gradient-to-b from-primary/5 via-white to-white flex flex-col justify-between transition-all duration-200";
  const clsCardInact = "btn-tactil cursor-pointer relative rounded-2xl p-3 bg-white border border-slate-200 shadow-sm hover:border-slate-300 flex flex-col justify-between transition-all duration-200";

  if (vehiculo === 'moto') {
    if (btnMoto) btnMoto.className = clsCardAct;
    if (btnCarro) btnCarro.className = clsCardInact;
    if (radioMoto) { radioMoto.innerText = "check_circle"; radioMoto.className = "material-symbols-outlined text-[20px] text-primary"; }
    if (radioCarro) { radioCarro.innerText = "radio_button_unchecked"; radioCarro.className = "material-symbols-outlined text-[20px] text-slate-300"; }
  } else {
    if (btnCarro) btnCarro.className = clsCardAct;
    if (btnMoto) btnMoto.className = clsCardInact;
    if (radioCarro) { radioCarro.innerText = "check_circle"; radioCarro.className = "material-symbols-outlined text-[20px] text-primary"; }
    if (radioMoto) { radioMoto.innerText = "radio_button_unchecked"; radioMoto.className = "material-symbols-outlined text-[20px] text-slate-300"; }
  }

  document.querySelectorAll('.btn-tarifa-unidad').forEach(btn => {
    btn.className = "btn-tarifa-unidad btn-tactil p-2 rounded-xl border border-slate-200 bg-white text-secondary text-center flex flex-col items-center justify-center gap-0.5";
  });

  const btnSel = document.getElementById(`btn-tarifa-${clave}`);
  if (btnSel) {
    btnSel.className = "btn-tarifa-unidad btn-tactil p-2 rounded-xl border-2 border-primary bg-primary/10 text-on-surface text-center flex flex-col items-center justify-center gap-0.5 shadow-sm";
  }

  aplicarAislamientoVehiculoTransporte(servicioTransporteActual);
  actualizarUIPreciosTransporte();
}

function seleccionarTransporte(tipo, costo) {
  if (tipo === 'carro') {
    seleccionarCategoriaVehiculo('carro');
  } else {
    seleccionarCategoriaVehiculo('moto');
  }
  if (typeof costo === 'number' && !isNaN(costo)) {
    precioTransporte = costo;
  }
}

function sincronizarTarifasTransporteDesdeFirebase() {
  if (!firebaseActivo || !db) return;
  db.ref('configuracion_tarifas_transporte').on('value', (snap) => {
    const t = snap.val();
    if (t) {
      if (t.moto_corta !== undefined) tarifasTransporte.moto_corta = parseFloat(t.moto_corta);
      if (t.moto_media !== undefined) tarifasTransporte.moto_media = parseFloat(t.moto_media);
      if (t.moto_salon !== undefined) tarifasTransporte.moto_salon = parseFloat(t.moto_salon);
      if (t.carro_corto !== undefined) tarifasTransporte.carro_corto = parseFloat(t.carro_corto);
      if (t.carro_salon !== undefined) tarifasTransporte.carro_salon = parseFloat(t.carro_salon);
      actualizarUIPreciosTransporte();
    }
  });
}

function reiniciarPuntosRuta() {
  puntoDestino = null;
  tarifaCarroCalculadaActual = null;
  textoDestinoStr = "No seleccionado";
  destinoNombreCliente = "";
  origenNombreCliente = "";
  modoSeleccionMapaTransporte = 'destino';
  actualizarIndicadorModoMapaOrigen(false);
  const inpOrig = document.getElementById('inputBuscadorOrigen');
  const inpDest = document.getElementById('inputBuscadorDestino');
  const instr = document.getElementById('instruccion-mapa');
  if (inpOrig) inpOrig.value = "";
  if (inpDest) inpDest.value = "";
  if (instr) instr.innerText = "📍 Activa tu GPS como salida y toca el mapa para fijar tu destino";
  const barraCot = document.getElementById('barra-cotizacion-mapa');
  const hudRuta = document.getElementById('hud-ruta-transporte');
  if (barraCot) barraCot.classList.add('hidden');
  if (hudRuta) hudRuta.classList.remove('hidden');
  ocultarSugerenciasDireccion('sugerencias-origen-transporte');
  ocultarSugerenciasDireccion('sugerencias-destino-transporte');
  const distEl = document.getElementById('lbl-hud-distancia');
  const durEl = document.getElementById('lbl-hud-tiempo');
  if (distEl) distEl.innerText = "Activa GPS (Inicio) y toca el mapa (Destino)";
  if (durEl) durEl.innerText = "~3 min";
  if (window.marcadorDestRef && mapaRuta) mapaRuta.removeLayer(window.marcadorDestRef);
  if (lineaTrayecto && mapaRuta) mapaRuta.removeLayer(lineaTrayecto);
  actualizarRecapTransporte();
  mostrarToast("Puntos de ruta reiniciados", "Mapa", "info");
}

let _filtroGlobalTimer = null;
function filtrarProductos() {
  clearTimeout(_filtroGlobalTimer);
  _filtroGlobalTimer = setTimeout(_ejecutarFiltroProductosGlobal, 160);
}

function _ejecutarFiltroProductosGlobal() {
  const inp = document.getElementById('inputBusqueda');
  const q = normalizarTexto(inp ? inp.value : '');
  if (q === "") {
    volverAlMenuPrincipal();
    return;
  }

  document.getElementById('menu-principal-servicios').classList.add('hidden');
  document.getElementById('contenedor-seccion-activa').classList.remove('hidden');

  document.querySelectorAll('.seccion-target').forEach(el => {
    el.classList.add('hidden');
    el.classList.remove('flex');
  });

  const renderMatch = (cat, gridId, secId, creadorFn, maxResultados = 40) => {
    const lista = (productos[cat] || []).filter(item => {
      if (item.eliminado) return false;
      const n = item._nombreNorm || normalizarTexto(item.nombre);
      return n.includes(q);
    });
    const sec = document.getElementById(secId);
    const grid = document.getElementById(gridId);
    if (!sec || !grid || lista.length === 0) return false;
    grid.innerHTML = lista.slice(0, maxResultados).map(creadorFn).join('');
    sec.classList.remove('hidden');
    if (window.lucide) lucide.createIcons({ root: grid });
    categoriasRenderizadas[cat] = true;
    categoriasSucias[cat] = true; // al volver a la pestaña normal, restaurar lista completa paginada
    return true;
  };

  renderMatch('viveres', 'grid-viveres', 'sec-viveres', crearTarjetaViveresHTML, 40);
  renderMatch('bebidas', 'grid-bebidas', 'sec-bebidas', crearTarjetaBebidaHTML, 40);
  renderMatch('farmacia', 'grid-farmacia', 'sec-farmacia', crearTarjetaFarmaciaHTML, 30);
  renderMatch('ferreteria', 'grid-ferreteria', 'sec-ferreteria', crearTarjetaFerreteriaHTML, 30);
  renderMatch('panaderia', 'grid-panaderia-panamericana', 'sec-panaderia', crearTarjetaPanaderiaHTML, 30);
  renderMatch('verduras', 'grid-verduras', 'sec-verduras', crearTarjetaProductoHTML, 30);
  renderMatch('limpieza', 'grid-limpieza', 'sec-limpieza', crearTarjetaProductoHTML, 40);

  const carnesMix = [...(productos.carnes || []), ...(productos.charcuteria || [])].filter(item => {
    if (item.eliminado) return false;
    const n = item._nombreNorm || normalizarTexto(item.nombre);
    return n.includes(q);
  });
  if (carnesMix.length > 0) {
    const secC = document.getElementById('sec-carnes');
    const gridC = document.getElementById('grid-carnes');
    if (secC && gridC) {
      gridC.innerHTML = carnesMix.slice(0, 40).map(crearTarjetaCarnesHTML).join('');
      secC.classList.remove('hidden');
      categoriasRenderizadas.carnes = true;
      categoriasSucias.carnes = true;
    }
  }
}

// ================= OBTENER UBICACIÓN GPS LIMPIA =================
function obtenerUbicacionGPS(silencioso = false) {
  const btnGps = document.getElementById('btn-gps');
  const lblGps = document.getElementById('lbl-gps');
  if (!navigator.geolocation) {
    if (!silencioso) mostrarToast("Navegador sin geolocalización", "Error", "error");
    return;
  }
  if (lblGps) lblGps.innerText = "Conectando al satélite GPS...";
  if (btnGps) btnGps.disabled = true;

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;

      const dirInput = document.getElementById('direccion');
      const dirEstabaVacia = !dirInput || !dirInput.value.trim();

      fijarCoordenadasEntregaCheckout(lat, lng, '', false);

      if (lblGps) lblGps.innerText = "📍 GPS detectado, buscando calle...";
      if (btnGps) {
        btnGps.disabled = false;
        btnGps.className = "btn-tactil w-full bg-emerald-50 text-emerald-700 border-2 border-emerald-400 font-extrabold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5";
      }

      const nombreRealGps = await resolverNombreLugarPorCoords(lat, lng);
      if (clienteLatActual === lat && clienteLngActual === lng) {
        if (lblGps) lblGps.innerText = `📍 ${nombreRealGps}`;
        if (dirEstabaVacia) {
          fijarCoordenadasEntregaCheckout(lat, lng, nombreRealGps, true);
        } else {
          const lblPin = document.getElementById('lbl-pin-checkout');
          if (lblPin) lblPin.innerText = `📍 GPS: ${nombreRealGps}`;
        }
      }

      if (!silencioso) mostrarToast(`📍 Ubicación real: ${nombreRealGps}`, "GPS Listo", "success");
    },
    () => {
      if (lblGps) lblGps.innerText = "GPS en Vivo";
      if (btnGps) btnGps.disabled = false;
      if (!silencioso) mostrarToast("Activa los permisos GPS de tu teléfono", "Aviso GPS", "info");
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
  );
}

// ================= ENVIAR PEDIDO CON DISPARO DUAL =================
async function enviarPedidoAConductor() {
  const nombre = document.getElementById('nombreCliente').value.trim();
  const telefono = document.getElementById('telefonoCliente').value.trim();
  const direccion = document.getElementById('direccion').value.trim();
  const tipoBeneficiario = document.getElementById('tipoBeneficiario').value;
  const nombreTercero = document.getElementById('nombreTercero').value.trim();
  let ubicacionGPS = document.getElementById('ubicacionGPS').value;
  const montoPaga = document.getElementById('montoPagaCliente').value.trim();

  if (!nombre || !telefono) {
    toggleEditorEntrega(true);
    mostrarToast("Por favor completa tu Nombre y Teléfono.", "Campos Requeridos", "error");
    return;
  }
  if (!esPagoTransporteDirecto && !direccion) {
    toggleEditorEntrega(true);
    mostrarToast("Por favor ingresa la dirección de entrega.", "Dirección Requerida", "error");
    return;
  }

  // Si en Delivery el usuario escribió su dirección manualmente sin usar GPS ni mapa ni elegir sugerencia,
  // intentar resolver las coordenadas reales de esa calle/sector antes de enviar.
  if (!esPagoTransporteDirecto && (clienteLatActual === null || clienteLngActual === null) && direccion) {
    try {
      const encontrados = await Promise.race([
        buscarDireccionesReales(direccion),
        new Promise((res) => setTimeout(() => res([]), 2500))
      ]);
      if (encontrados && encontrados[0]) {
        clienteLatActual = encontrados[0].lat;
        clienteLngActual = encontrados[0].lng;
        ubicacionGPS = `https://maps.google.com/?q=${clienteLatActual},${clienteLngActual}`;
      }
    } catch (e) {}
  }

  const numOrden = `FLASH-${Math.floor(1000 + Math.random() * 9000)}`;
  const { total: totalProductos, cant: cantProductos } = calcularTotal();
  let latCheckSalom = clienteLatActual;
  let lngCheckSalom = clienteLngActual;
  if ((latCheckSalom === null || lngCheckSalom === null) && ubicacionGPS) {
    const mSalom = ubicacionGPS.match(/q=(-?\d+\.\d+),\s*(-?\d+\.\d+)/) || ubicacionGPS.match(/@(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
    if (mSalom) {
      latCheckSalom = parseFloat(mSalom[1]);
      lngCheckSalom = parseFloat(mSalom[2]);
    }
  }
  const deliveryEnvio = calcularTarifaDeliveryCheckout(latCheckSalom, lngCheckSalom, cantProductos);
  const esDeliveryGratis = !esPagoTransporteDirecto && deliveryEnvio.esDeliveryGratis;
  const costoDelivery = esPagoTransporteDirecto ? 0.00 : deliveryEnvio.costoDelivery;
  const montoTotalCalculado = esPagoTransporteDirecto ? precioTransporte : (totalProductos + costoDelivery);
  const distanciaEnvioMetros = esPagoTransporteDirecto
    ? calcularDistanciaMetros(puntoOrigen || NIRGUA_CENTRO_COORDS, puntoDestino || NIRGUA_CENTRO_COORDS)
    : deliveryEnvio.distanciaMetros;

  const listaItemsArray = [];
  let tiendaDetectadaId = null;
  let tiendaDetectadaNombre = null;
  let tiendaPctComision = 8;
  let totalVentaTienda = 0;

  if (!esPagoTransporteDirecto) {
    Object.keys(carrito).forEach(id => {
      const it = carrito[id];
      listaItemsArray.push({
        id: id,
        nombre: it.nombre,
        precio: it.precio || 0,
        cantidad: it.cantidad,
        esPersonalizado: it.esPersonalizado || false,
        fotoReferencia: it.fotoReferencia || null,
        tiendaId: it.tiendaId || null,
        tiendaNombre: it.tiendaNombre || null
      });

      if (it.tiendaId) {
        tiendaDetectadaId = it.tiendaId;
        tiendaDetectadaNombre = it.tiendaNombre || (infoLocales[it.tiendaId] ? infoLocales[it.tiendaId].nombre : 'Comercio');
        if (infoLocales[it.tiendaId] && infoLocales[it.tiendaId].porcentajeComision) {
          tiendaPctComision = parseFloat(infoLocales[it.tiendaId].porcentajeComision);
        }
        totalVentaTienda += (it.precio || 0) * it.cantidad;
      }
    });
  } else {
    listaItemsArray.push({
      nombre: `Servicio de Transporte: ${claseCarreraSeleccionada}`,
      precio: precioTransporte,
      cantidad: 1
    });
  }

  if (!tiendaDetectadaId) {
    const itemMoravos = listaItemsArray.find(i => i.nombre.toLowerCase().includes('moravo') || i.nombre.toLowerCase().includes('morau'));
    if (itemMoravos) {
      tiendaDetectadaId = 'moravos';
      tiendaDetectadaNombre = 'Moravos Café';
      tiendaPctComision = (infoLocales.moravos && infoLocales.moravos.porcentajeComision) ? parseFloat(infoLocales.moravos.porcentajeComision) : 8;
      totalVentaTienda = montoTotalCalculado;
    }
  }

  const comisionFlash = (totalVentaTienda * tiendaPctComision) / 100;
  const netoTienda = totalVentaTienda - comisionFlash;

  let latDestinoFinal = null;
  let lngDestinoFinal = null;
  let latOrigenFinal = NIRGUA_CENTRO_COORDS[0];
  let lngOrigenFinal = NIRGUA_CENTRO_COORDS[1];

  if (esPagoTransporteDirecto) {
    latOrigenFinal = puntoOrigen ? puntoOrigen[0] : NIRGUA_CENTRO_COORDS[0];
    lngOrigenFinal = puntoOrigen ? puntoOrigen[1] : NIRGUA_CENTRO_COORDS[1];
    latDestinoFinal = puntoDestino ? puntoDestino[0] : NIRGUA_CENTRO_COORDS[0];
    lngDestinoFinal = puntoDestino ? puntoDestino[1] : NIRGUA_CENTRO_COORDS[1];
  } else {
    if (clienteLatActual !== null && clienteLngActual !== null) {
      latDestinoFinal = clienteLatActual;
      lngDestinoFinal = clienteLngActual;
    } else if (ubicacionGPS) {
      const m = ubicacionGPS.match(/q=(-?\d+\.?\d*),\s*(-?\d+\.?\d*)/) || ubicacionGPS.match(/@(-?\d+\.?\d*),\s*(-?\d+\.?\d*)/);
      if (m) {
        latDestinoFinal = parseFloat(m[1]);
        lngDestinoFinal = parseFloat(m[2]);
      }
    }
    if (latDestinoFinal === null || isNaN(latDestinoFinal)) {
      latDestinoFinal = NIRGUA_CENTRO_COORDS[0];
      lngDestinoFinal = NIRGUA_CENTRO_COORDS[1];
    }
  }

  const ubicacionGPSFinal = ubicacionGPS || `https://maps.google.com/?q=${latDestinoFinal},${lngDestinoFinal}`;

  let esRestauranteComida = false;
  if (tiendaDetectadaId && (infoLocales[tiendaDetectadaId] || tiendaDetectadaId === 'moravos' || tiendaDetectadaId === 'fran_chero' || tiendaDetectadaId === 'antons' || tiendaDetectadaId === 'zirus')) {
    esRestauranteComida = true;
  }
  const nombreTiendaCliente = esRestauranteComida ? (tiendaDetectadaNombre || (infoLocales[tiendaDetectadaId] ? infoLocales[tiendaDetectadaId].nombre : 'Comercio Aliado')) : (esPagoTransporteDirecto ? 'Transporte Flash' : 'Supermercado Flash');

  const inpNotaTrans = document.getElementById('input-nota-transporte');
  notaChoferTransporte = inpNotaTrans ? inpNotaTrans.value.trim() : '';

  const datosPedidoUnificado = {
    orden: numOrden,
    tipoServicio: esPagoTransporteDirecto ? 'transporte' : 'delivery',
    vehiculoRequerido: esPagoTransporteDirecto ? (tipoTransporteSeleccionado === 'carro' ? 'Carro' : 'Moto') : 'Cualquiera',
    claseCarrera: esPagoTransporteDirecto ? claseCarreraSeleccionada : null,
    notaChofer: esPagoTransporteDirecto ? notaChoferTransporte : '',
    cupon: esPagoTransporteDirecto ? cuponTransporteAplicado : '',
    cliente: nombre,
    telefono: telefono,
    direccion: direccion || textoDestinoStr || 'Ubicación especificada',
    ubicacionGPS: ubicacionGPSFinal,
    lat: latDestinoFinal,
    lng: lngDestinoFinal,
    destinoLat: latDestinoFinal,
    destinoLng: lngDestinoFinal,
    origenLat: latOrigenFinal,
    origenLng: lngOrigenFinal,
    metodoPago: `${metodoPagoActual} (Pago Contra Entrega)`,
    pagoContraEntrega: true,
    pagaCon: montoPaga || '',
    subtotal: totalProductos,
    costoDelivery: costoDelivery,
    distanciaMetros: distanciaEnvioMetros,
    metrosFueraLimite: esPagoTransporteDirecto ? 0 : deliveryEnvio.metrosFuera,
    deliveryGratis: esDeliveryGratis,
    cantProductos: cantProductos,
    total: montoTotalCalculado,
    estado: 'pendiente',
    chofer: 'Sin Asignar',
    choferTelefono: '',
    tiendaId: esRestauranteComida ? (tiendaDetectadaId || '') : 'supermercado_flash',
    tiendaNombre: esRestauranteComida ? (tiendaDetectadaNombre || '') : 'Supermercado Flash',
    tiendaPublicaCliente: nombreTiendaCliente,
    esSupermercadoFlash: !esRestauranteComida && !esPagoTransporteDirecto,
    porcentajeComision: tiendaDetectadaId ? tiendaPctComision : 0,
    comisionFlash: comisionFlash,
    netoTienda: netoTienda,
    anotadoEnCuenta: !!tiendaDetectadaId,
    items: listaItemsArray,
    fecha: new Date().toISOString()
  };

  guardarPedidoEnPocketBase(datosPedidoUnificado).then(recPB => {
    const idFinalPB = (recPB && recPB.id) ? recPB.id : numOrden;
    if (telefono) {
      const telLimpio = limpiarTelefonoId(telefono);
      if (telLimpio) {
        fetch(`${PB_URL}/api/collections/usuarios_clientes/records?filter=(telefono='${encodeURIComponent(telLimpio)}')`)
          .then(r => r.json())
          .then(data => {
            if (!data.items || data.items.length === 0) {
              return fetch(`${PB_URL}/api/collections/usuarios_clientes/records`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  nombre: nombre,
                  telefono: telLimpio,
                  telefonoOriginal: telefono,
                  direccion: direccion || '',
                  pin: usuarioActivo && usuarioActivo.pin ? usuarioActivo.pin : '0000'
                })
              });
            }
          })
          .catch(() => {});
      }
    }
    const registroHistorialPB = {
      id: idFinalPB,
      pbId: (recPB && recPB.id) ? recPB.id : null,
      orden: numOrden,
      tipoServicio: esPagoTransporteDirecto ? 'transporte' : 'delivery',
      fecha: new Date().toISOString(),
      total: montoTotalCalculado,
      deliveryGratis: esDeliveryGratis,
      costoDelivery: costoDelivery,
      direccion: direccion || textoDestinoStr || 'Ubicación especificada',
      estado: 'pendiente',
      tiendaNombre: nombreTiendaCliente,
      items: listaItemsArray
    };
    guardarEnHistorialCliente(registroHistorialPB);
    activarRastreoPedidoCliente(idFinalPB);
  });

  if (pbActivo && pb && tiendaDetectadaId && esRestauranteComida) {
    const descItemsPB = listaItemsArray.map(i => `${i.cantidad}x ${i.nombre}`).join(', ');
    pb.collection('cuentas_tiendas').create({
      tiendaId: tiendaDetectadaId,
      tiendaNombre: tiendaDetectadaNombre || '',
      orden: numOrden,
      concepto: descItemsPB,
      montoVenta: totalVentaTienda,
      porcentajeComision: tiendaPctComision,
      comisionFlash: comisionFlash,
      netoTienda: netoTienda,
      cliente: nombre,
      fecha: new Date().toISOString()
    }).catch(() => {});
  }

  if (firebaseActivo && db) {
    try {
      const nuevoPedidoRef = db.ref('pedidos').push({
        orden: numOrden,
        tipoServicio: esPagoTransporteDirecto ? 'transporte' : 'delivery',
        vehiculoRequerido: esPagoTransporteDirecto ? (tipoTransporteSeleccionado === 'carro' ? 'Carro' : 'Moto') : 'Cualquiera',
        claseCarrera: esPagoTransporteDirecto ? claseCarreraSeleccionada : null,
        notaChofer: esPagoTransporteDirecto ? notaChoferTransporte : '',
        cupon: esPagoTransporteDirecto ? cuponTransporteAplicado : '',
        cliente: nombre,
        telefono: telefono,
        direccion: direccion || textoDestinoStr || 'Ubicación especificada',
        ubicacionGPS: ubicacionGPSFinal,
        lat: latDestinoFinal,
        lng: lngDestinoFinal,
        destinoLat: latDestinoFinal,
        destinoLng: lngDestinoFinal,
        origenLat: latOrigenFinal,
        origenLng: lngOrigenFinal,
        metodoPago: `${metodoPagoActual} (Pago Contra Entrega)`,
        pagoContraEntrega: true,
        pagaCon: montoPaga || '',
        subtotal: totalProductos,
        costoDelivery: costoDelivery,
        deliveryGratis: esDeliveryGratis,
        cantProductos: cantProductos,
        total: montoTotalCalculado,
        estado: 'pendiente',
        chofer: 'Sin Asignar',
        choferTelefono: '',
        tiendaId: esRestauranteComida ? (tiendaDetectadaId || '') : 'supermercado_flash',
        tiendaNombre: esRestauranteComida ? (tiendaDetectadaNombre || '') : 'Supermercado Flash',
        tiendaPublicaCliente: nombreTiendaCliente,
        esSupermercadoFlash: !esRestauranteComida && !esPagoTransporteDirecto,
        porcentajeComision: tiendaDetectadaId ? tiendaPctComision : 0,
        comisionFlash: comisionFlash,
        netoTienda: netoTienda,
        anotadoEnCuenta: !!tiendaDetectadaId,
        items: listaItemsArray,
        fecha: new Date().toISOString()
      });

      if (telefono) {
        const telLimpio = limpiarTelefonoId(telefono);
        if (telLimpio) {
          fetch(`${PB_URL}/api/collections/usuarios_clientes/records?filter=(telefono='${encodeURIComponent(telLimpio)}')`)
            .then(r => r.json())
            .then(data => {
              if (!data.items || data.items.length === 0) {
                return fetch(`${PB_URL}/api/collections/usuarios_clientes/records`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    nombre: nombre,
                    telefono: telLimpio,
                    telefonoOriginal: telefono,
                    direccion: direccion || '',
                    pin: usuarioActivo && usuarioActivo.pin ? usuarioActivo.pin : '0000'
                  })
                });
              }
            })
            .catch(() => {});
        }
      }

      const nuevoPedidoId = nuevoPedidoRef ? nuevoPedidoRef.key : `ped_${Date.now()}`;

      const registroHistorial = {
        id: nuevoPedidoId,
        orden: numOrden,
        tipoServicio: esPagoTransporteDirecto ? 'transporte' : 'delivery',
        fecha: new Date().toISOString(),
        total: montoTotalCalculado,
        deliveryGratis: esDeliveryGratis,
        costoDelivery: costoDelivery,
        direccion: direccion || textoDestinoStr || 'Ubicación especificada',
        estado: 'pendiente',
        tiendaNombre: nombreTiendaCliente,
        items: listaItemsArray
      };
      guardarEnHistorialCliente(registroHistorial);

      if (nuevoPedidoId) {
        activarRastreoPedidoCliente(nuevoPedidoId);
      }

      if (tiendaDetectadaId && esRestauranteComida) {
        const descItems = listaItemsArray.map(i => `${i.cantidad}x ${i.nombre}`).join(', ');
        db.ref(`cuentas_tiendas/${tiendaDetectadaId}/movimientos`).push({
          orden: numOrden,
          concepto: descItems,
          montoVenta: totalVentaTienda,
          porcentajeComision: tiendaPctComision,
          comisionFlash: comisionFlash,
          netoTienda: netoTienda,
          cliente: nombre,
          fecha: new Date().toISOString()
        });
      }
    } catch (e) {
      console.error("Error al registrar en Firebase:", e);
    }
  }

  carrito = {};
  actualizarTotales();
  volverAPaso1();

  let msj = "";
  if (esPagoTransporteDirecto) {
    msj += `🚗 *SOLICITUD DE VIAJE: #${numOrden}* 🚗\n`;
    msj += `_Pedidos Flash Nirgua_\n\n`;
    msj += `👤 *Pasajero:* ${nombre}\n`;
    msj += `📱 *Teléfono:* ${telefono}\n`;
    msj += `👥 *Para:* ${tipoBeneficiario} ${tipoBeneficiario.includes('otra') ? '(' + nombreTercero + ')' : ''}\n\n`;
    msj += `📍 *Origen:* ${textoOrigenStr}\n`;
    msj += `🗺️ Link Salida: https://maps.google.com/?q=${latOrigenFinal},${lngOrigenFinal}\n\n`;
    if (puntoDestino) {
      msj += `🏁 *Destino:* ${textoDestinoStr}\n`;
      msj += `🗺️ Link Destino: https://maps.google.com/?q=${latDestinoFinal},${lngDestinoFinal}\n\n`;
    }
    msj += `🚘 *Unidad Solicitada:* ${tipoTransporteSeleccionado.toUpperCase()} (${claseCarreraSeleccionada})\n`;
    msj += `💵 *Tarifa de Viaje:* $${precioTransporte.toFixed(2)}\n`;
    msj += `💳 *Método de Pago:* ${metodoPagoActual} (Al Recibir)\n`;
    if (notaChoferTransporte) msj += `📝 *Nota:* ${notaChoferTransporte}\n`;
    if (cuponTransporteAplicado) msj += `🎟️ *Cupón:* ${cuponTransporteAplicado}\n`;
  } else {
    msj += `🛍️ *ORDEN DE COMPRA: #${numOrden}* 🛍️\n`;
    msj += `_Pedidos Flash Nirgua_\n\n`;
    msj += `👤 *Cliente:* ${nombre}\n`;
    msj += `📱 *Teléfono:* ${telefono}\n`;
    msj += `👥 *Entrega:* ${tipoBeneficiario} ${tipoBeneficiario.includes('otra') ? '(' + nombreTercero + ')' : ''}\n`;
    msj += `📍 *Dirección:* ${direccion}\n`;
    msj += `🗺️ *GPS Exacto en Vivo:* ${ubicacionGPSFinal}\n`;

    if (esRestauranteComida && tiendaDetectadaNombre) {
      msj += `\n🏪 *RESTAURANTE / COMIDA:* ${tiendaDetectadaNombre}\n`;
    } else if (!esPagoTransporteDirecto) {
      msj += `\n🛒 *COMPRA:* Supermercado Flash (Víveres & Bebidas)\n`;
    }

    msj += `\n🛒 *LISTA DE ARTÍCULOS:*\n`;
    listaItemsArray.forEach(it => {
      msj += ` • ${it.cantidad}x ${it.nombre} ${it.esPersonalizado ? '(Bajo Pedido)' : ''}\n`;
    });
    if (esDeliveryGratis) {
      msj += `\n🛵 *Tarifa Delivery Chofer:* ¡GRATIS! ($0.00 - Promo Flash Nirgua >20 productos)\n`;
    } else {
      msj += `\n🛵 *Tarifa Delivery Chofer:* $${costoDelivery.toFixed(2)}\n`;
    }
    msj += `💰 *TOTAL A PAGAR:* $${montoTotalCalculado.toFixed(2)}\n`;
    msj += `💳 *Forma de Pago:* ${metodoPagoActual} (Pago Contra Entrega)\n`;
    if (metodoPagoActual === 'Efectivo' && montoPaga) msj += `💵 *Paga con:* ${montoPaga} (Llevar vuelto)\n`;
  }

  const urlWA = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(msj)}`;
  mostrarModalExitoDinamico({
    numOrden,
    direccion: direccion || textoDestinoStr || 'Nirgua',
    items: listaItemsArray,
    costoDelivery,
    esDeliveryGratis,
    esTransporte: esPagoTransporteDirecto,
    total: montoTotalCalculado,
    metodoPago: metodoPagoActual,
    urlWA
  });
}

// ================= SINCRONIZACIÓN FIREBASE =================
function sincronizarTiendasDesdeFirebase() {
  if (!firebaseActivo || !db) return;
  db.ref('tiendas').on('value', (snapshot) => {
    const val = snapshot.val();
    if (val) {
      Object.keys(val).forEach(k => {
        infoLocales[k] = { ...(infoLocales[k] || {}), ...val[k], id: k };
      });
      renderizarLocalesComerciales();
      if (tiendaAbiertaActualId && infoLocales[tiendaAbiertaActualId]) {
        renderizarCategoriasLocal(tiendaAbiertaActualId);
        renderizarMenuLocalActual();
      }
    }
  });

  db.ref('productos_tiendas').on('value', (snapshot) => {
    const val = snapshot.val();
    if (val) {
      productosDinamicosTiendas = val;
      reconstruirMapaProductos();
      if (tiendaAbiertaActualId) {
        renderizarCategoriasLocal(tiendaAbiertaActualId);
        renderizarMenuLocalActual();
      } else if (seccionActual === 'comida') {
        renderizarLocalesComerciales();
      }
    }
  });
}

function sincronizarCatalogoFlashDesdeFirebase() {
  if (!firebaseActivo || !db) return;
  db.ref('catalogo_flash').on('value', (snapshot) => {
    const val = snapshot.val();
    if (val) {
      let cambio = false;
      Object.keys(val).forEach(id => {
        const itemFB = val[id];
        const nuevoPrecio = parseFloat(itemFB.precioBase);
        const esEliminado = itemFB.eliminado === true;

        if (mapaProductos[id]) {
          const itemExistente = mapaProductos[id];
          if (esEliminado) {
            delete mapaProductos[id];
            const cat = itemExistente.categoria;
            if (productos[cat]) {
              productos[cat] = productos[cat].filter(p => p.id !== id);
            }
            cambio = true;
            return;
          }

          const catDestino = itemFB.categoria || itemExistente.categoria;
          const precioEfectivo = (catDestino === 'farmacia' || catDestino === 'ferreteria') ? 0 : (!isNaN(nuevoPrecio) ? nuevoPrecio : 0);
          if (!isNaN(precioEfectivo) && itemExistente.precioBase !== precioEfectivo) {
            itemExistente.precioBase = precioEfectivo;
            cambio = true;
          }
          if (itemFB.nombre && itemExistente.nombre !== itemFB.nombre) {
            itemExistente.nombre = itemFB.nombre;
            cambio = true;
          }
          if (itemFB.badge !== undefined && itemExistente.badge !== itemFB.badge) {
            itemExistente.badge = itemFB.badge;
            cambio = true;
          }
          if (itemFB.imagen) {
            const imgNorm = _normImgWebp(itemFB.imagen, 'img/logo.webp');
            if (itemExistente.imagen !== imgNorm) {
              itemExistente.imagen = imgNorm;
              cambio = true;
            }
          }
          if (itemFB.sub !== undefined && itemExistente.sub !== itemFB.sub) {
            itemExistente.sub = itemFB.sub;
            cambio = true;
          }
          if (itemFB.esGranel !== undefined && itemExistente.esGranel !== itemFB.esGranel) {
            itemExistente.esGranel = itemFB.esGranel;
            cambio = true;
          }
          if (itemFB.disponible !== undefined && itemExistente.disponible !== itemFB.disponible) {
            itemExistente.disponible = itemFB.disponible;
            cambio = true;
          }
          if (itemFB.categoria && itemExistente.categoria !== itemFB.categoria) {
            const catVieja = itemExistente.categoria;
            if (productos[catVieja]) {
              productos[catVieja] = productos[catVieja].filter(p => p.id !== id);
            }
            const catNueva = itemFB.categoria;
            if (!productos[catNueva]) productos[catNueva] = [];
            itemExistente.categoria = catNueva;
            productos[catNueva].push(itemExistente);
            cambio = true;
          }
        } else {
          if (!esEliminado) {
            const cat = (itemFB.categoria || 'viveres').toString().toLowerCase().trim();
            if (!productos[cat]) productos[cat] = [];
            const precioNuevoEfectivo = (cat === 'farmacia' || cat === 'ferreteria')
              ? 0
              : (!isNaN(nuevoPrecio) ? nuevoPrecio : 1.0);
            const nuevoItem = {
              id: id,
              nombre: itemFB.nombre || 'Nuevo Producto',
              precioBase: precioNuevoEfectivo,
              categoria: cat,
              sub: itemFB.sub || '',
              badge: itemFB.badge || '',
              imagen: itemFB.imagen || 'img/logo.webp',
              esGranel: !!itemFB.esGranel,
              disponible: itemFB.disponible !== false
            };
            if (nuevoItem.esGranel) {
              nuevoItem.unidadMedida = 'g';
              nuevoItem.minGranel = itemFB.minGranel || 200;
              nuevoItem.maxGranel = itemFB.maxGranel || 3000;
              nuevoItem.pasoGranel = itemFB.pasoGranel || 100;
              nuevoItem.defGranel = itemFB.defGranel || 500;
            }
            productos[cat].push(nuevoItem);
            mapaProductos[id] = nuevoItem;
            cambio = true;
          }
        }
      });
      if (cambio) renderizarCatalogo(false);
    }
  });
}

// ================= RASTREO SATELITAL EN VIVO CLIENTE (CON OSRM Y HUD) =================
let pedidoActivoClienteId = localStorage.getItem('pedidosflash_pedido_activo') || null;
let mapaRastreoClienteInstance = null;
let marcadorClienteOrigRef = null;
let marcadorClienteDestRef = null;
let marcadorClienteChoferRef = null;
let lineaRutaChoferOSRM = null;
let listenerGpsChoferActivo = null;
let listenerPedidoActivoRef = null;
let datosUltimoPedido = null;
let datosUltimoGpsChofer = null;

function activarRastreoPedidoCliente(pedidoId) {
  if (!pedidoId) return;
  pedidoActivoClienteId = pedidoId;
  localStorage.setItem('pedidosflash_pedido_activo', pedidoId);

  const dotP = document.getElementById('nav-pulse-dot');
  const dotS = document.getElementById('nav-static-dot');
  const btnR = document.getElementById('nav-btn-rastreo');
  if (dotP) dotP.classList.remove('hidden');
  if (dotS) dotS.classList.remove('hidden');
  if (btnR) btnR.classList.add('text-emerald-600');

  suscribirRastreoPedidoPocketBase(pedidoId);
}

function cerrarModalExitoYAbrirRastreo() {
  if (typeof intervaloPasosExito !== 'undefined') clearInterval(intervaloPasosExito);
  document.getElementById('modal-exito').classList.add('hidden');
  abrirModalRastreoCliente();
}

function abrirModalRastreoCliente() {
  document.getElementById('modal-rastreo-cliente').classList.remove('hidden');
  setTimeout(() => {
    if (typeof L !== 'undefined') {
      if (!mapaRastreoClienteInstance) {
        mapaRastreoClienteInstance = L.map('mapa-rastreo-cliente-box', { zoomControl: false, attributionControl: false }).setView([...NIRGUA_CENTRO_COORDS], 15);
        aplicarCapaConRespaldoEsri(mapaRastreoClienteInstance, false);
        dibujarZonaSalomEnMapa(mapaRastreoClienteInstance, false);
      } else {
        mapaRastreoClienteInstance.invalidateSize();
      }
    }
    if (pedidoActivoClienteId) {
      resolverRegistroPB('pedidos', pedidoActivoClienteId, 'orden').then(reg => {
        if (reg) {
          let itemsParsed = [];
          try {
            itemsParsed = typeof reg.items === 'string' ? JSON.parse(reg.items) : (reg.items || []);
          } catch (e) {}
          actualizarVistaRastreoCliente({ ...reg, items: itemsParsed });
        }
      }).catch(() => {});

      if (db) {
        db.ref(`pedidos/${pedidoActivoClienteId}`).once('value').then(snap => {
          const p = snap.val();
          if (p) actualizarVistaRastreoCliente(p);
        });
      }
    }
  }, 200);
  if (window.lucide) lucide.createIcons();
}

function cerrarModalRastreoCliente() {
  document.getElementById('modal-rastreo-cliente').classList.add('hidden');
}

let ultimoEstadoConocidoPedido = null;
let ultimoChoferNotificado = null;

function actualizarStepperRastreoCliente(p) {
  const stepProgress = document.getElementById('rastreo-stepper-progress');
  const s2Dot = document.getElementById('rastreo-step-2-dot');
  const s2Tit = document.getElementById('rastreo-step-2-title');
  const s2Bdg = document.getElementById('rastreo-step-2-badge');
  const s2Sub = document.getElementById('rastreo-step-2-sub');
  const s3Dot = document.getElementById('rastreo-step-3-dot');
  const s3Tit = document.getElementById('rastreo-step-3-title');
  const s3Sub = document.getElementById('rastreo-step-3-sub');
  const s4Dot = document.getElementById('rastreo-step-4-dot');
  const s4Tit = document.getElementById('rastreo-step-4-title');
  const s4Dir = document.getElementById('rastreo-step-4-dir');
  const s4Pago = document.getElementById('rastreo-step-4-pago');

  const clsDoneDot = "absolute -left-7 top-0 w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm";
  const clsActDot = "absolute -left-7 top-0 w-6 h-6 rounded-full bg-[#D82D1C] text-white flex items-center justify-center shadow-sm";
  const clsIdleDot = "absolute -left-7 top-0 w-6 h-6 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center";

  if (s4Dir) s4Dir.innerText = p.direccion || 'Tu dirección en Nirgua';
  if (s4Pago) {
    const tot = parseFloat(p.total || 0).toFixed(2);
    s4Pago.innerText = `Pagas $${tot} al recibir (${p.metodoPago || 'Efectivo o Pago Móvil'})`;
  }

  const choferNom = (p.chofer && p.chofer !== 'Sin Asignar') ? p.chofer : 'Tu repartidor';
  const tiendaNom = p.tiendaPublicaCliente || p.tiendaNombre || 'Comercio Flash';

  if (p.estado === 'pendiente') {
    if (stepProgress) stepProgress.style.height = '42px';
    if (s2Dot) { s2Dot.className = clsActDot; s2Dot.innerHTML = '<span class="material-symbols-outlined text-sm font-bold">inventory_2</span>'; }
    if (s2Tit) { s2Tit.className = 'text-xs font-bold text-[#D82D1C]'; s2Tit.innerText = 'Asignando Repartidor'; }
    if (s2Bdg) { s2Bdg.classList.remove('hidden'); s2Bdg.innerText = 'Ahora'; }
    if (s2Sub) s2Sub.innerText = `${tiendaNom} preparando solicitud y alertando choferes.`;
    if (s3Dot) s3Dot.className = clsIdleDot;
    if (s3Tit) s3Tit.className = 'text-xs font-semibold text-slate-500';
    if (s3Sub) s3Sub.innerText = 'El conductor se dirigirá hacia tu dirección.';
    if (s4Dot) s4Dot.className = clsIdleDot;
    if (s4Tit) s4Tit.className = 'text-xs font-semibold text-slate-500';
  } else if (p.estado === 'aceptado' || p.estado === 'en_local') {
    if (stepProgress) stepProgress.style.height = '82px';
    if (s2Dot) { s2Dot.className = clsActDot; s2Dot.innerHTML = '<span class="material-symbols-outlined text-sm font-bold">inventory_2</span>'; }
    if (s2Tit) { s2Tit.className = 'text-xs font-bold text-[#D82D1C]'; s2Tit.innerText = p.estado === 'en_local' ? 'Chofer en el Comercio' : 'Preparando tu pedido'; }
    if (s2Bdg) { s2Bdg.classList.remove('hidden'); s2Bdg.innerText = 'Ahora'; }
    if (s2Sub) s2Sub.innerText = `${choferNom} verificando y retirando tus productos en ${tiendaNom}.`;
    if (s3Dot) s3Dot.className = clsIdleDot;
    if (s3Tit) s3Tit.className = 'text-xs font-semibold text-slate-500';
    if (s3Sub) s3Sub.innerText = `${choferNom} se dirigirá hacia tu dirección.`;
    if (s4Dot) s4Dot.className = clsIdleDot;
    if (s4Tit) s4Tit.className = 'text-xs font-semibold text-slate-500';
  } else if (p.estado === 'en_camino') {
    if (stepProgress) stepProgress.style.height = '136px';
    if (s2Dot) { s2Dot.className = clsDoneDot; s2Dot.innerHTML = '<span class="material-symbols-outlined text-sm font-bold">check</span>'; }
    if (s2Tit) { s2Tit.className = 'text-xs font-bold text-[#111827]'; s2Tit.innerText = 'Retirado del Comercio'; }
    if (s2Bdg) s2Bdg.classList.add('hidden');
    if (s3Dot) s3Dot.className = clsActDot;
    if (s3Tit) s3Tit.className = 'text-xs font-bold text-[#D82D1C]';
    if (s3Sub) s3Sub.innerText = `${choferNom} va en camino hacia tu ubicación.`;
    if (s4Dot) s4Dot.className = clsIdleDot;
    if (s4Tit) s4Tit.className = 'text-xs font-semibold text-slate-500';
  } else if (p.estado === 'entregado') {
    if (stepProgress) stepProgress.style.height = '185px';
    if (s2Dot) { s2Dot.className = clsDoneDot; s2Dot.innerHTML = '<span class="material-symbols-outlined text-sm font-bold">check</span>'; }
    if (s2Tit) { s2Tit.className = 'text-xs font-bold text-[#111827]'; s2Tit.innerText = 'Retirado del Comercio'; }
    if (s2Bdg) s2Bdg.classList.add('hidden');
    if (s3Dot) { s3Dot.className = clsDoneDot; s3Dot.innerHTML = '<span class="material-symbols-outlined text-sm font-bold">check</span>'; }
    if (s3Tit) s3Tit.className = 'text-xs font-bold text-[#111827]';
    if (s4Dot) { s4Dot.className = clsDoneDot; s4Dot.innerHTML = '<span class="material-symbols-outlined text-sm font-bold">check</span>'; }
    if (s4Tit) { s4Tit.className = 'text-xs font-bold text-emerald-700'; s4Tit.innerText = '¡Entregado con éxito!'; }
  }

  // Resumen expandible del pedido
  const resTit = document.getElementById('rastreo-resumen-titulo');
  const resTot = document.getElementById('rastreo-resumen-total');
  const itemsListEl = document.getElementById('itemsList');
  const itemsArr = Array.isArray(p.items) ? p.items : [];
  const totalNum = parseFloat(p.total || 0);
  if (resTit) resTit.innerText = `Resumen de la Compra (${itemsArr.length || 1} ${itemsArr.length === 1 ? 'artículo' : 'artículos'})`;
  if (resTot) resTot.innerText = `Total a Pagar al Recibir: $${totalNum.toFixed(2)}`;

  if (itemsListEl) {
    let htmlItems = itemsArr.map(it => {
      const subItem = (parseFloat(it.precio || 0) * (it.cantidad || 1)).toFixed(2);
      return `
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-5 h-5 rounded-md bg-slate-100 text-slate-700 font-bold text-[10px] flex items-center justify-center shrink-0">${it.cantidad || 1}x</span>
            <span class="truncate">${it.nombre}</span>
          </div>
          <span class="font-bold text-[#0B1E36] shrink-0">${it.esPersonalizado ? 'Variable' : `$${subItem}`}</span>
        </div>`;
    }).join('');

    if (p.tipoServicio !== 'transporte') {
      const delCost = p.deliveryGratis ? 'GRATIS ($0.00)' : `$${parseFloat(p.costoDelivery ?? 1).toFixed(2)}`;
      htmlItems += `
        <div class="flex items-center justify-between text-slate-500 pt-1">
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-sm text-[#FF4B3A]">electric_moped</span>
            <span>Envío Flash Nirgua</span>
          </div>
          <span class="font-bold text-[#0B1E36]">${delCost}</span>
        </div>`;
    }

    htmlItems += `
      <div class="mt-2 pt-2.5 bg-[#F8F9FD] rounded-2xl p-2.5 flex items-center justify-between text-[11px]">
        <div>
          <span class="text-slate-400 block">Método</span>
          <span class="font-bold text-[#0B1E36]">${p.metodoPago || 'Pago al recibir'}</span>
        </div>
        <div class="text-right">
          <span class="text-slate-400 block">Total</span>
          <span class="font-extrabold text-emerald-600">$${totalNum.toFixed(2)}</span>
        </div>
      </div>`;

    itemsListEl.innerHTML = htmlItems;
  }
}

function actualizarVistaRastreoCliente(p) {
  datosUltimoPedido = p;
  const estadoAnterior = ultimoEstadoConocidoPedido;
  ultimoEstadoConocidoPedido = p.estado;

  const numOrdEl = document.getElementById('rastreo-cliente-num-orden');
  const badgeEst = document.getElementById('rastreo-badge-estado');
  const txtEst = document.getElementById('rastreo-texto-estado');
  const cajaChofer = document.getElementById('rastreo-caja-chofer');
  const cajaCancelar = document.getElementById('rastreo-caja-cancelar');

  if (numOrdEl) numOrdEl.innerText = p.orden || `#FLASH`;

  const puedeCancelar = (p.estado === 'pendiente' || p.estado === 'aceptado' || p.estado === 'en_local' || p.estado === 'en_camino');
  if (cajaCancelar) {
    if (puedeCancelar) cajaCancelar.classList.remove('hidden');
    else cajaCancelar.classList.add('hidden');
  }

  if (p.estado === 'pendiente') {
    if (badgeEst) {
      badgeEst.className = "inline-block text-[10.5px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100/80 px-2.5 py-0.5 rounded-full";
      badgeEst.innerText = "Buscando Chofer...";
    }
    if (txtEst) txtEst.innerText = "Tu orden fue enviada. En breve un chofer autorizado la tomará.";
    if (cajaChofer) cajaChofer.classList.add('hidden');
  } else if (p.estado === 'aceptado') {
    if (badgeEst) {
      badgeEst.className = "inline-block text-[10.5px] font-bold uppercase tracking-wider text-blue-800 bg-blue-100/80 px-2.5 py-0.5 rounded-full";
      badgeEst.innerText = "Chofer Asignado (En Tienda)";
    }
    if (txtEst) txtEst.innerText = `${p.chofer || 'El chofer'} está en el comercio verificando los productos.`;
    if (cajaChofer) cajaChofer.classList.remove('hidden');

    if (p.chofer && p.chofer !== 'Sin Asignar' && (estadoAnterior === 'pendiente' || ultimoChoferNotificado !== p.chofer)) {
      ultimoChoferNotificado = p.chofer;
      dispararAlertaChoferAcepto(p);
    }
  } else if (p.estado === 'en_local') {
    if (badgeEst) {
      badgeEst.className = "inline-block text-[10.5px] font-bold uppercase tracking-wider text-purple-800 bg-purple-100/80 px-2.5 py-0.5 rounded-full";
      badgeEst.innerText = "Chofer en el Comercio";
    }
    if (txtEst) txtEst.innerText = `${p.chofer || 'El chofer'} ya llegó a ${p.tiendaNombre || 'la tienda'} y está retirando tus artículos.`;
    if (cajaChofer) cajaChofer.classList.remove('hidden');

    if (estadoAnterior === 'aceptado') {
      reproducirSonidoAlerta('info');
      mostrarToast(`🏪 ${p.chofer || 'Tu chofer'} llegó al comercio a retirar tus productos`, "En Comercio", "info");
    }
  } else if (p.estado === 'en_camino') {
    if (badgeEst) {
      badgeEst.className = "inline-block text-[10.5px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100/80 px-2.5 py-0.5 rounded-full animate-pulse";
      badgeEst.innerText = "¡Tu pedido va en camino!";
    }
    if (txtEst) txtEst.innerText = `${p.chofer || 'El chofer'} ya salió hacia tu destino.`;
    if (cajaChofer) cajaChofer.classList.remove('hidden');

    if (estadoAnterior !== 'en_camino') {
      reproducirSonidoAlerta('chofer_acepto');
      if (navigator.vibrate) navigator.vibrate([300, 100, 300]);
      mostrarToast(`🚀 ¡${p.chofer || 'Tu chofer'} va en camino a tu dirección!`, "En Camino", "success");
    }
  } else if (p.estado === 'entregado') {
    if (badgeEst) {
      badgeEst.className = "inline-block text-[10.5px] font-bold uppercase tracking-wider text-white bg-emerald-500 px-2.5 py-0.5 rounded-full";
      badgeEst.innerText = "¡Entregado con Éxito!";
    }
    if (txtEst) txtEst.innerText = `¡Gracias por tu compra en Pedidos Flash Nirgua! ⭐`;

    const dotP = document.getElementById('nav-pulse-dot');
    const dotS = document.getElementById('nav-static-dot');
    if (dotP) dotP.classList.add('hidden');
    if (dotS) dotS.classList.add('hidden');

    if (!p.calificacionRegistrada) {
      setTimeout(abrirModalCalificacion, 600);
    }
  } else if (p.estado === 'cancelado') {
    if (badgeEst) {
      badgeEst.className = "inline-block text-[10.5px] font-bold uppercase tracking-wider text-rose-700 bg-rose-100/80 px-2.5 py-0.5 rounded-full";
      badgeEst.innerText = "Pedido Cancelado ✖";
    }
    if (txtEst) txtEst.innerText = p.motivoCancelacion ? `Motivo: ${p.motivoCancelacion}` : "Este pedido fue cancelado.";
    if (cajaChofer) cajaChofer.classList.add('hidden');
    if (cajaCancelar) cajaCancelar.classList.add('hidden');

    const dotP = document.getElementById('nav-pulse-dot');
    const dotS = document.getElementById('nav-static-dot');
    if (dotP) dotP.classList.add('hidden');
    if (dotS) dotS.classList.add('hidden');
    if (localStorage.getItem('pedidosflash_pedido_activo') === pedidoActivoClienteId) {
      localStorage.removeItem('pedidosflash_pedido_activo');
    }
  }

  actualizarStepperRastreoCliente(p);

  if (p.chofer && p.chofer !== 'Sin Asignar') {
    const nomCh = document.getElementById('rastreo-nombre-chofer');
    if (nomCh) nomCh.innerText = p.chofer;
    const vehCh = document.getElementById('rastreo-vehiculo-chofer');
    if (vehCh) vehCh.innerText = p.vehiculoRequerido || 'Repartidor';
    if (p.choferTelefono) {
      const btnLlamar = document.getElementById('rastreo-btn-llamar-chofer');
      if (btnLlamar) btnLlamar.href = `tel:${p.choferTelefono}`;
      const btnWa = document.getElementById('rastreo-btn-wa-chofer');
      if (btnWa) btnWa.href = `https://wa.me/${normalizarTelefono(p.choferTelefono)}?text=${encodeURIComponent(`Hola ${p.chofer}, te escribo con respecto a mi pedido/viaje ${p.orden || ''}`)}`;
      escucharGpsChoferEnVivo(p.choferTelefono);
    }
  }

  actualizarMapaClienteConPuntos(p);
  if (window.lucide) lucide.createIcons();
}

function escucharGpsChoferEnVivo(telefonoChofer) {
  if (!telefonoChofer) return;
  const tel = normalizarTelefono(telefonoChofer);
  const tel04 = limpiarTelefonoId(telefonoChofer);
  if (listenerGpsChoferActivo === tel) return;
  listenerGpsChoferActivo = tel;

  const aplicarPosicionChofer = (latVal, lngVal) => {
    const lat = parseFloat(latVal);
    const lng = parseFloat(lngVal);
    if (isNaN(lat) || isNaN(lng)) return;
    datosUltimoGpsChofer = { lat, lng };

    if (mapaRastreoClienteInstance && typeof L !== 'undefined') {
      const pos = [lat, lng];
      if (marcadorClienteChoferRef) {
        marcadorClienteChoferRef.setLatLng(pos);
      } else {
        marcadorClienteChoferRef = L.marker(pos, {
          icon: L.divIcon({
            className: 'custom-pin',
            html: `<div class="pin-radar-chofer"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg></div>`,
            iconSize: [28, 28]
          })
        }).addTo(mapaRastreoClienteInstance).bindPopup("Tu Chofer (GPS en Vivo)").openPopup();
      }

      if (datosUltimoPedido) {
        const destLat = datosUltimoPedido.lat || datosUltimoPedido.destinoLat || NIRGUA_CENTRO_COORDS[0];
        const destLng = datosUltimoPedido.lng || datosUltimoPedido.destinoLng || NIRGUA_CENTRO_COORDS[1];
        calcularYRutaChoferOSRM(lat, lng, destLat, destLng);
      }
    }
  };

  if (pbActivo && pb) {
    pb.collection('choferes').getFirstListItem(
      `telefono="${tel04}" || telefono="${tel}" || telefonoOriginal="${tel04}" || telefonoOriginal="${tel}"`
    ).then(ch => {
      if (!ch) return;
      if (ch.lat && ch.lng) aplicarPosicionChofer(ch.lat, ch.lng);
      else if (ch.gps && ch.gps.lat && ch.gps.lng) aplicarPosicionChofer(ch.gps.lat, ch.gps.lng);

      pb.collection('choferes').subscribe(ch.id, (e) => {
        const rec = e.record;
        if (!rec) return;
        if (rec.lat && rec.lng) aplicarPosicionChofer(rec.lat, rec.lng);
        else if (rec.gps && rec.gps.lat && rec.gps.lng) aplicarPosicionChofer(rec.gps.lat, rec.gps.lng);
      });
    }).catch(() => {});
  }

  if (db) {
    db.ref(`choferes/${tel}/gps`).on('value', (snap) => {
      const gps = snap.val();
      if (gps && gps.lat && gps.lng) aplicarPosicionChofer(gps.lat, gps.lng);
    });
  }
}

function calcularYRutaChoferOSRM(cLat, cLng, dLat, dLng) {
  const url = `https://router.project-osrm.org/route/v1/driving/${cLng},${cLat};${dLng},${dLat}?overview=full&geometries=geojson`;
  fetch(url)
    .then(res => res.json())
    .then(data => {
      if (data && data.routes && data.routes.length > 0) {
        const r = data.routes[0];
        const coords = r.geometry.coordinates.map(c => [c[1], c[0]]);

        if (lineaRutaChoferOSRM && mapaRastreoClienteInstance) {
          mapaRastreoClienteInstance.removeLayer(lineaRutaChoferOSRM);
        }

        if (mapaRastreoClienteInstance && typeof L !== 'undefined') {
          lineaRutaChoferOSRM = L.polyline(coords, {
            color: '#00e676',
            weight: 5,
            opacity: 0.9,
            dashArray: null
          }).addTo(mapaRastreoClienteInstance);
        }

        const distMetros = Math.round(r.distance || calcularDistanciaMetros([cLat, cLng], [dLat, dLng]));
        const distTxt = formatearDistanciaMetros(distMetros);
        const durSegundos = r.duration;
        const etaMinutos = Math.max(1, Math.round(durSegundos / 60));

        const distEl = document.getElementById('rastreo-distancia-val');
        const etaEl = document.getElementById('rastreo-eta-val');
        if (distEl) distEl.innerText = distTxt;
        if (etaEl) etaEl.innerText = `${etaMinutos} min aprox`;
      }
    })
    .catch(() => {});
}

function centrarEnChofer() {
  if (marcadorClienteChoferRef && mapaRastreoClienteInstance) {
    mapaRastreoClienteInstance.setView(marcadorClienteChoferRef.getLatLng(), 16);
  } else if (marcadorClienteDestRef && mapaRastreoClienteInstance) {
    mapaRastreoClienteInstance.setView(marcadorClienteDestRef.getLatLng(), 15);
  }
}

function verRutaCompleta() {
  if (!mapaRastreoClienteInstance || typeof L === 'undefined') return;
  const puntos = [];
  if (marcadorClienteChoferRef) puntos.push(marcadorClienteChoferRef.getLatLng());
  if (marcadorClienteOrigRef) puntos.push(marcadorClienteOrigRef.getLatLng());
  if (marcadorClienteDestRef) puntos.push(marcadorClienteDestRef.getLatLng());
  if (puntos.length >= 2) {
    mapaRastreoClienteInstance.fitBounds(L.latLngBounds(puntos), { padding: [35, 35] });
  }
}

function actualizarMapaClienteConPuntos(p) {
  if (!mapaRastreoClienteInstance || typeof L === 'undefined') return;
  const latDest = p.lat ? parseFloat(p.lat) : (p.destinoLat ? parseFloat(p.destinoLat) : NIRGUA_CENTRO_COORDS[0]);
  const lngDest = p.lng ? parseFloat(p.lng) : (p.destinoLng ? parseFloat(p.destinoLng) : NIRGUA_CENTRO_COORDS[1]);
  const latOrig = p.origenLat ? parseFloat(p.origenLat) : NIRGUA_CENTRO_COORDS[0];
  const lngOrig = p.origenLng ? parseFloat(p.origenLng) : NIRGUA_CENTRO_COORDS[1];

  if (marcadorClienteOrigRef) mapaRastreoClienteInstance.removeLayer(marcadorClienteOrigRef);
  if (marcadorClienteDestRef) mapaRastreoClienteInstance.removeLayer(marcadorClienteDestRef);

  marcadorClienteOrigRef = L.marker([latOrig, lngOrig], {
    icon: L.divIcon({ className: 'custom-pin', html: '<div class="pin-jewel-a">A</div>', iconSize: [28, 28] })
  }).addTo(mapaRastreoClienteInstance).bindPopup(`🏪 Tienda: ${p.tiendaNombre || 'Comercio'}`);

  marcadorClienteDestRef = L.marker([latDest, lngDest], {
    icon: L.divIcon({
      className: 'custom-pin',
      html: `<div class="pin-persona-cliente">
               <div class="pin-persona-onda"></div>
               <div class="pin-persona-cuerpo">
                 <svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
               </div>
               <span class="pin-persona-badge-tu">TÚ</span>
             </div>`,
      iconSize: [38, 38],
      iconAnchor: [19, 19]
    })
  }).addTo(mapaRastreoClienteInstance).bindPopup(`👤 ${escaparHtml(p.direccion || 'Tu Ubicación')}`);

  const bounds = L.latLngBounds([[latOrig, lngOrig], [latDest, lngDest]]);
  mapaRastreoClienteInstance.fitBounds(bounds, { padding: [25, 25] });
}

// ================= SISTEMA DE CALIFICACIÓN =================
let estrellasCalificacionActual = 5;
function abrirModalCalificacion() {
  document.getElementById('modal-calificar-servicio').classList.remove('hidden');
  fijarEstrellasCalificacion(5);
  if (window.lucide) lucide.createIcons();
}

function cerrarModalCalificacion() {
  document.getElementById('modal-calificar-servicio').classList.add('hidden');
  localStorage.removeItem('pedidosflash_pedido_activo');
  pedidoActivoClienteId = null;
}

function fijarEstrellasCalificacion(n) {
  estrellasCalificacionActual = n;
  for (let i = 1; i <= 5; i++) {
    const star = document.getElementById(`estrella-${i}`);
    if (star) {
      if (i <= n) {
        star.classList.add('fill-amber-400');
        star.classList.remove('text-slate-600');
      } else {
        star.classList.remove('fill-amber-400');
        star.classList.add('text-slate-600');
      }
    }
  }
  const desc = { 1: "Muy deficiente (1/5)", 2: "Regular (2/5)", 3: "Aceptable (3/5)", 4: "Buen servicio (4/5)", 5: "¡Excelente servicio! (5/5)" };
  document.getElementById('calificar-lbl-texto').innerText = desc[n] || `${n}/5`;
}

function guardarCalificacionServicio() {
  const comentario = document.getElementById('input-comentario-calificacion').value.trim();
  if (pedidoActivoClienteId) {
    actualizarPedidoEnPocketBase(pedidoActivoClienteId, {
      calificacion: estrellasCalificacionActual,
      comentarioCalificacion: comentario,
      calificacionRegistrada: true
    });
  }
  if (pedidoActivoClienteId && db) {
    db.ref(`pedidos/${pedidoActivoClienteId}`).update({
      calificacion: estrellasCalificacionActual,
      comentarioCalificacion: comentario,
      calificacionRegistrada: true
    });
  }
  mostrarToast("¡Muchas gracias por calificar a nuestro chofer!", "Gracias", "success");
  cerrarModalCalificacion();
}

// ================= SÍNTESIS DE AUDIO PARA ALERTAS IN-APP =================
function reproducirSonidoAlerta(tipo = 'exito') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume();

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (tipo === 'chofer_acepto') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, t);
      osc.frequency.setValueAtTime(659.25, t + 0.12);
      osc.frequency.setValueAtTime(783.99, t + 0.24);
      osc.frequency.setValueAtTime(1046.50, t + 0.36);
      gain.gain.setValueAtTime(0.35, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.8);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(659.25, t);
      osc.frequency.setValueAtTime(880.00, t + 0.14);
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.55);
    }
  } catch (e) {
    console.warn("Audio Context alert:", e);
  }
}

// ================= ALERTA IN-APP: CHOFER ACEPTÓ EL PEDIDO =================
function dispararAlertaChoferAcepto(p) {
  reproducirSonidoAlerta('chofer_acepto');
  if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 300]);

  const modalAlert = document.getElementById('modal-chofer-acepto');
  if (modalAlert) {
    const nombreCh = (p.chofer && p.chofer !== 'Sin Asignar') ? p.chofer : 'Chofer Flash';
    const tiendaNom = p.tiendaPublicaCliente || p.tiendaNombre || (p.tipoServicio === 'transporte' ? 'Punto de Origen' : 'Supermercado Flash');
    const destinoNom = p.direccion || 'Nirgua';
    const ordenCod = p.orden || '#FLASH';
    const esCarro = (p.vehiculoRequerido || '').toLowerCase().includes('carro');
    const placaTxt = p.placa ? ` • ${p.placa}` : (p.choferTelefono ? ` • ${p.choferTelefono}` : ' • Flash Nirgua');

    const bannerSub = document.getElementById('chofer-acepto-banner-sub');
    const ordEl = document.getElementById('chofer-acepto-orden');
    const nomEl = document.getElementById('chofer-acepto-nombre');
    const msjEl = document.getElementById('chofer-acepto-mensaje');
    const faseEl = document.getElementById('chofer-acepto-fase');
    const iconoVeh = document.getElementById('chofer-acepto-icono-vehiculo');
    const nomCard = document.getElementById('chofer-acepto-nombre-card');
    const ratingEl = document.getElementById('chofer-acepto-rating');
    const vehEl = document.getElementById('chofer-acepto-vehiculo');
    const tiendaEl = document.getElementById('chofer-acepto-tienda');
    const destinoEl = document.getElementById('chofer-acepto-destino');
    const btnCall = document.getElementById('chofer-acepto-btn-call');
    const btnWa = document.getElementById('chofer-acepto-btn-wa');

    if (bannerSub) {
      bannerSub.innerText = p.tipoServicio === 'transporte'
        ? `${nombreCh} va hacia tu ubicación`
        : `${nombreCh} va hacia ${tiendaNom}`;
    }
    if (ordEl) ordEl.innerText = ordenCod.startsWith('#') ? ordenCod : `#${ordenCod}`;
    if (nomEl) nomEl.innerText = nombreCh;
    if (msjEl) {
      msjEl.innerText = p.tipoServicio === 'transporte'
        ? 'Tu conductor ya aceptó el viaje y se dirige a buscarte.'
        : 'Tu repartidor ya aceptó la orden y se dirige al comercio para retirarla.';
    }
    if (faseEl) {
      faseEl.innerText = p.tipoServicio === 'transporte' ? 'Rumbo a tu origen' : 'Rumbo al comercio';
    }
    if (iconoVeh) iconoVeh.innerText = esCarro ? 'directions_car' : 'two_wheeler';
    if (nomCard) nomCard.innerText = nombreCh;
    if (ratingEl) ratingEl.innerText = p.choferRating || '4.9';
    if (vehEl) vehEl.innerText = `${esCarro ? 'Carro' : 'Moto'}${placaTxt}`;
    if (tiendaEl) tiendaEl.innerText = tiendaNom;
    if (destinoEl) destinoEl.innerText = destinoNom;

    if (btnCall) {
      if (p.choferTelefono) {
        btnCall.href = `tel:${p.choferTelefono}`;
        btnCall.classList.remove('opacity-50', 'pointer-events-none');
      } else {
        btnCall.href = '#';
        btnCall.classList.add('opacity-50', 'pointer-events-none');
      }
    }

    if (btnWa) {
      if (p.choferTelefono) {
        btnWa.href = `https://wa.me/${normalizarTelefono(p.choferTelefono)}?text=${encodeURIComponent(`Hola ${nombreCh}, te escribo con respecto a mi pedido ${ordenCod}`)}`;
        btnWa.classList.remove('opacity-50', 'pointer-events-none');
      } else {
        btnWa.href = '#';
        btnWa.classList.add('opacity-50', 'pointer-events-none');
      }
    }

    modalAlert.classList.remove('hidden');
  }

  mostrarToast(`🎉 ¡${p.chofer || 'Tu chofer'} aceptó tu orden!`, "Orden Aceptada", "success");
}

function verRastreoDesdeAlerta() {
  cerrarModalChoferAcepto();
  abrirModalRastreoCliente();
}

function verResumenDesdeAlerta() {
  cerrarModalChoferAcepto();
  abrirModalHistorialPedidos();
}
window.verResumenDesdeAlerta = verResumenDesdeAlerta;

function cerrarModalChoferAcepto() {
  const modal = document.getElementById('modal-chofer-acepto');
  if (modal) modal.classList.add('hidden');
}

// ================= GESTIÓN DEL HISTORIAL DE PEDIDOS CLIENTE =================
let tabHistorialActiva = 'todos';
let listenerHistorialFirebaseRef = null;

function guardarEnHistorialCliente(pedido) {
  try {
    let historial = JSON.parse(localStorage.getItem('pedidosflash_historial') || '[]');
    historial = historial.filter(h => h.id !== pedido.id && h.orden !== pedido.orden);
    historial.unshift(pedido);
    if (historial.length > 50) historial = historial.slice(0, 50);
    localStorage.setItem('pedidosflash_historial', JSON.stringify(historial));
  } catch (e) {
    console.error("Error al guardar historial local:", e);
  }
}

function abrirModalHistorialPedidos() {
  const modal = document.getElementById('modal-historial-pedidos');
  if (modal) modal.classList.remove('hidden');
  cargarYRenderizarHistorial();
  if (window.lucide) lucide.createIcons();
}

function cerrarModalHistorialPedidos() {
  const modal = document.getElementById('modal-historial-pedidos');
  if (modal) modal.classList.add('hidden');
  if (listenerHistorialFirebaseRef) {
    listenerHistorialFirebaseRef.off();
    listenerHistorialFirebaseRef = null;
  }
}

function cerrarModalExitoYAbrirHistorial() {
  if (typeof intervaloPasosExito !== 'undefined') clearInterval(intervaloPasosExito);
  const modal = document.getElementById('modal-exito');
  if (modal) modal.classList.add('hidden');
  abrirModalHistorialPedidos();
}

function filtrarTabHistorial(tab) {
  tabHistorialActiva = tab;
  const btnTodos = document.getElementById('tab-historial-todos');
  const btnActivos = document.getElementById('tab-historial-activos');

  const clsAct = "btn-tactil py-2 px-3 rounded-lg bg-white text-[#0F172A] shadow-sm text-[12px] font-bold transition-all";
  const clsInact = "btn-tactil py-2 px-3 rounded-lg text-slate-500 hover:text-[#0F172A] text-[12px] font-semibold transition-all";

  if (tab === 'activos') {
    if (btnActivos) { btnActivos.className = clsAct; btnActivos.setAttribute('aria-selected', 'true'); }
    if (btnTodos) { btnTodos.className = clsInact; btnTodos.setAttribute('aria-selected', 'false'); }
  } else {
    if (btnTodos) { btnTodos.className = clsAct; btnTodos.setAttribute('aria-selected', 'true'); }
    if (btnActivos) { btnActivos.className = clsInact; btnActivos.setAttribute('aria-selected', 'false'); }
  }

  let historial = [];
  try {
    historial = JSON.parse(localStorage.getItem('pedidosflash_historial') || '[]');
  } catch (e) {}
  renderizarTarjetasHistorial(historial);
}

function cargarYRenderizarHistorial() {
  const contenedor = document.getElementById('lista-pedidos-historial-contenedor');
  if (!contenedor) return;

  let historialLocal = [];
  try {
    historialLocal = JSON.parse(localStorage.getItem('pedidosflash_historial') || '[]');
  } catch (e) {
    historialLocal = [];
  }

  renderizarTarjetasHistorial(historialLocal);
  sincronizarHistorialDesdePocketBase();

  if (firebaseActivo && db) {
    const telUsuario = usuarioActivo ? (usuarioActivo.telefonoOriginal || usuarioActivo.telefono) : null;
    if (listenerHistorialFirebaseRef) listenerHistorialFirebaseRef.off();

    listenerHistorialFirebaseRef = db.ref('pedidos');
    listenerHistorialFirebaseRef.on('value', snap => {
      const todos = snap.val() || {};
      let localActual = [];
      try {
        localActual = JSON.parse(localStorage.getItem('pedidosflash_historial') || '[]');
      } catch (e) {}

      const combinadosMap = {};
      localActual.forEach(h => { if (h.id) combinadosMap[h.id] = h; });

      Object.keys(todos).forEach(k => {
        const p = todos[k];
        if (!p) return;
        const coincideId = combinadosMap[k] !== undefined || localActual.some(h => h.id === k || h.orden === p.orden);
        const coincideTel = telUsuario && p.telefono && (
          limpiarTelefonoId(p.telefono) === limpiarTelefonoId(telUsuario) ||
          normalizarTelefono(p.telefono) === normalizarTelefono(telUsuario)
        );

        if (coincideId || coincideTel) {
          combinadosMap[k] = {
            id: k,
            orden: p.orden || `#FLASH-${k.substring(k.length - 4)}`,
            tipoServicio: p.tipoServicio || 'delivery',
            fecha: p.fecha || (combinadosMap[k] ? combinadosMap[k].fecha : new Date().toISOString()),
            total: p.total || p.totalFinalCliente || 0,
            direccion: p.direccion || '',
            estado: p.estado || 'pendiente',
            tiendaNombre: p.tiendaPublicaCliente || p.tiendaNombre || (p.tipoServicio === 'transporte' ? 'Transporte Flash' : 'Supermercado Flash'),
            chofer: p.chofer || '',
            choferTelefono: p.choferTelefono || '',
            metodoPago: p.metodoPago || 'Pago al recibir',
            items: p.items || []
          };
        }
      });

      const listaFinal = Object.values(combinadosMap);
      listaFinal.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
      localStorage.setItem('pedidosflash_historial', JSON.stringify(listaFinal));
      renderizarTarjetasHistorial(listaFinal);
    }, () => {
      renderizarTarjetasHistorial(historialLocal);
    });
  }
}

function esEstadoPedidoActivo(estado) {
  return estado === 'pendiente' || estado === 'aceptado' || estado === 'en_local' || estado === 'en_camino';
}

function obtenerIconoCategoriaHistorial(p) {
  if (p.tipoServicio === 'transporte') return 'two_wheeler';
  const tienda = (p.tiendaNombre || '').toLowerCase();
  if (tienda.includes('farmacia')) return 'local_pharmacy';
  if (tienda.includes('panader')) return 'bakery_dining';
  if (tienda.includes('ferreter')) return 'construction';
  if (tienda.includes('carnic')) return 'set_meal';
  if (tienda.includes('café') || tienda.includes('cafe') || tienda.includes('moravo') || tienda.includes('burger') || tienda.includes('pizza') || tienda.includes('fran')) return 'restaurant';
  return 'shopping_basket';
}

function toggleDetalleHistorialCard(id) {
  const el = document.getElementById(`detalle-hist-${id}`);
  if (el) el.classList.toggle('hidden');
}
window.toggleDetalleHistorialCard = toggleDetalleHistorialCard;

function renderizarTarjetasHistorial(pedidos) {
  const contenedor = document.getElementById('lista-pedidos-historial-contenedor');
  if (!contenedor) return;

  const lista = Array.isArray(pedidos) ? pedidos.filter(Boolean) : [];
  const activos = lista.filter(p => esEstadoPedidoActivo(p.estado));
  const pasados = lista.filter(p => !esEstadoPedidoActivo(p.estado));

  // Actualizar contadores en cabecera y tabs
  const badgeTotal = document.getElementById('historial-badge-total-pedidos');
  if (badgeTotal) badgeTotal.innerText = `${lista.length} ${lista.length === 1 ? 'pedido' : 'pedidos'}`;

  const lblActivos = document.getElementById('tab-historial-activos-lbl');
  if (lblActivos) lblActivos.innerText = `En Curso (${activos.length})`;

  // Calcular métricas Bento Summary Strip (Mes actual)
  const ahora = new Date();
  const mesesNombres = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const mesesLargos = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const mesCorto = mesesNombres[ahora.getMonth()];
  const mesLargoAnio = `${mesesLargos[ahora.getMonth()]} ${ahora.getFullYear()}`;

  let totalMes = 0;
  let pedidosHoy = 0;
  lista.forEach(p => {
    if (p.estado === 'cancelado') return;
    const d = new Date(p.fecha);
    if (!isNaN(d.getTime())) {
      if (d.getMonth() === ahora.getMonth() && d.getFullYear() === ahora.getFullYear()) {
        totalMes += parseFloat(p.total || 0);
      }
      if (d.getDate() === ahora.getDate() && d.getMonth() === ahora.getMonth() && d.getFullYear() === ahora.getFullYear()) {
        pedidosHoy++;
      }
    }
  });

  const bentoHTML = `
    <section aria-label="Resumen mensual" class="grid grid-cols-2 gap-3">
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-3 flex flex-col gap-1">
        <div class="flex items-center justify-between gap-1">
          <span class="text-[12px] font-medium text-slate-500">Total ${mesCorto}</span>
          <span class="material-symbols-outlined text-[16px] text-[#047857]" aria-hidden="true">payments</span>
        </div>
        <span class="text-[22px] font-extrabold text-[#0F172A] tabular-nums leading-tight">
          $${totalMes.toFixed(2)}
        </span>
        <span class="text-[11px] font-semibold text-[#047857]">
          ${pedidosHoy > 0 ? `+${pedidosHoy} ${pedidosHoy === 1 ? 'pedido' : 'pedidos'} hoy` : `${lista.length} en historial`}
        </span>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-3 flex flex-col gap-1">
        <div class="flex items-center justify-between gap-1">
          <span class="text-[12px] font-medium text-slate-500">Entregas</span>
          <span class="material-symbols-outlined text-[16px] text-[#FF4B3A]" aria-hidden="true">bolt</span>
        </div>
        <span class="text-[22px] font-extrabold text-[#0F172A] tabular-nums leading-tight">
          14 min
        </span>
        <span class="text-[11px] font-medium text-slate-500">
          Promedio Flash
        </span>
      </div>
    </section>
  `;

  // Construir tarjetas de Pedidos Activos (Hero En Curso con Stepper Horizontal)
  let activosHTML = '';
  activos.forEach(p => {
    const paso2Activo = (p.estado === 'aceptado' || p.estado === 'en_local' || p.estado === 'en_camino');
    const paso3Activo = false;
    const estadoTextoStepper = p.estado === 'pendiente'
      ? 'Buscando chofer...'
      : p.estado === 'aceptado'
        ? 'Chofer asignado'
        : p.estado === 'en_local'
          ? 'En comercio'
          : 'En camino';

    const itemsArr = Array.isArray(p.items) ? p.items : [];
    const totalArticulos = itemsArr.reduce((acc, it) => acc + (it.cantidad || 1), 0);
    const resumenCant = p.tipoServicio === 'transporte'
      ? 'Viaje Flash • Pago al recibir'
      : `${totalArticulos || 1} ${totalArticulos === 1 ? 'artículo' : 'artículos'} • Pago al recibir`;

    const detalleItemsHTML = itemsArr.length > 0
      ? itemsArr.map(it => `<div class="flex justify-between text-[12px] text-slate-600"><span>${it.cantidad || 1}x ${it.nombre}</span><span class="font-mono font-semibold text-slate-800">${it.esPersonalizado ? 'Variable' : '$' + ((it.precio || 0) * (it.cantidad || 1)).toFixed(2)}</span></div>`).join('')
      : `<p class="text-[12px] text-slate-500">${p.direccion || 'Entrega en Nirgua'}</p>`;

    activosHTML += `
      <article data-order-status="active" class="w-full bg-white rounded-2xl border border-[#10B981]/60 shadow-sm p-4 flex flex-col gap-3">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-2.5 h-2.5 rounded-full bg-[#10B981] shrink-0"></span>
            <div class="min-w-0">
              <span class="text-[14px] font-bold text-[#0F172A] block truncate">${p.tiendaNombre || 'Pedido Flash'}</span>
              <span class="text-[11px] font-mono font-semibold text-slate-500">${p.orden || '#FLASH'} • ${formatearFechaHistorial(p.fecha)}</span>
            </div>
          </div>
          <span class="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#047857] text-[11px] font-bold border border-[#10B981]/30 shrink-0">
            ${estadoTextoStepper}
          </span>
        </div>

        <!-- Stepper Horizontal de Ruta en Vivo -->
        <div class="bg-[#F8FAFC] rounded-xl border border-slate-200 p-3 flex flex-col gap-2">
          <div class="grid grid-cols-3 gap-1 items-center">
            <div class="flex items-center gap-1">
              <span class="w-2 h-2 rounded-full bg-[#047857] shrink-0"></span>
              <span class="text-[11px] font-semibold text-[#0F172A]">Recibido</span>
            </div>
            <div class="flex items-center justify-center gap-1">
              <span class="w-2 h-2 rounded-full ${paso2Activo ? 'bg-[#10B981]' : 'bg-slate-300'} shrink-0"></span>
              <span class="text-[11px] font-semibold ${paso2Activo ? 'text-[#047857]' : 'text-slate-400'}">${p.estado === 'en_camino' ? 'En camino' : 'En proceso'}</span>
            </div>
            <div class="flex items-center justify-end gap-1">
              <span class="w-2 h-2 rounded-full ${paso3Activo ? 'bg-[#047857]' : 'bg-slate-300'} shrink-0"></span>
              <span class="text-[11px] font-medium text-slate-400">Entrega</span>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-1.5">
            <div class="h-1.5 rounded-full bg-[#047857]"></div>
            <div class="h-1.5 rounded-full ${paso2Activo ? 'bg-[#10B981]' : 'bg-slate-200'}"></div>
            <div class="h-1.5 rounded-full ${paso3Activo ? 'bg-[#047857]' : 'bg-slate-200'}"></div>
          </div>
        </div>

        <div class="flex items-center justify-between gap-2">
          <p class="text-[13px] text-slate-500">
            ${resumenCant}
          </p>
          <span class="text-[15px] font-extrabold text-[#0F172A] tabular-nums">
            $${parseFloat(p.total || 0).toFixed(2)}
          </span>
        </div>

        <div id="detalle-hist-${p.id}" class="hidden bg-slate-50 rounded-xl p-2.5 border border-slate-200/80 space-y-1.5">
          ${detalleItemsHTML}
          ${p.direccion ? `<p class="text-[11px] text-slate-500 pt-1 border-t border-slate-200/70">📍 ${p.direccion}</p>` : ''}
          ${p.chofer && p.chofer !== 'Sin Asignar' ? `<p class="text-[11px] font-semibold text-[#047857]">🛵 Chofer: ${p.chofer}</p>` : ''}
          <div class="pt-1">
            <button type="button" onclick="abrirModalCancelarPedido('${p.id}')" class="w-full py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold">
              Cancelar este pedido
            </button>
          </div>
        </div>

        <footer class="grid grid-cols-2 gap-2">
          <button type="button" onclick="toggleDetalleHistorialCard('${p.id}')" class="btn-tactil inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-slate-100 text-[#0F172A] text-[12px] font-bold hover:bg-slate-200 transition-colors">
            <span>Ver Detalle</span>
          </button>
          <button type="button" onclick="cerrarModalHistorialPedidos(); activarRastreoPedidoCliente('${p.id}'); abrirModalRastreoCliente();" class="btn-tactil inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#047857] text-white text-[12px] font-bold shadow-sm hover:opacity-95 transition-opacity">
            <span class="material-symbols-outlined text-[16px]" aria-hidden="true">near_me</span>
            <span>Seguir GPS</span>
          </button>
        </footer>
      </article>
    `;
  });

  // Construir Timeline de Actividad Reciente (Pedidos Pasados / Entregados / Cancelados)
  let pasadosHTML = '';
  if (tabHistorialActiva === 'todos') {
    let tarjetasPasadas = '';
    pasados.forEach((p, idx) => {
      const iconoMat = obtenerIconoCategoriaHistorial(p);
      const fechaTxt = formatearFechaHistorial(p.fecha);
      const itemsArr = Array.isArray(p.items) ? p.items : [];
      const resumenItems = itemsArr.length > 0
        ? itemsArr.map(i => `${i.cantidad || 1}x ${i.nombre}`).join(', ')
        : (p.tipoServicio === 'transporte' ? 'Servicio de Transporte Flash' : 'Pedido de Artículos en Nirgua');

      const esCancelado = p.estado === 'cancelado';
      const estadoFooterHTML = esCancelado
        ? `<span class="inline-flex items-center gap-1 text-[12px] font-semibold text-rose-600">
             <span class="material-symbols-outlined text-[14px]" aria-hidden="true">cancel</span>
             Cancelado
           </span>`
        : `<span class="inline-flex items-center gap-1 text-[12px] font-semibold text-[#047857]">
             <span class="material-symbols-outlined text-[14px]" aria-hidden="true">check_circle</span>
             Entregado
           </span>`;

      const dotBorderClass = idx === 0 ? 'border-[#0F172A]' : 'border-slate-400';

      tarjetasPasadas += `
        <article data-order-status="${esCancelado ? 'cancelled' : 'completed'}" class="relative w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-3 flex flex-col gap-2">
          <span aria-hidden="true" class="absolute -left-[21px] top-5 w-2.5 h-2.5 rounded-full bg-white border-2 ${dotBorderClass}"></span>

          <header class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-9 h-9 rounded-xl bg-slate-100 text-[#0F172A] flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">${iconoMat}</span>
              </div>
              <div class="flex flex-col min-w-0">
                <span class="text-[15px] font-bold text-[#0F172A] truncate">
                  ${p.tiendaNombre || 'Comercio Flash'}
                </span>
                <span class="text-[12px] font-medium text-slate-500 truncate">
                  ${fechaTxt} • ${p.orden || '#FLASH'}
                </span>
              </div>
            </div>

            <span class="text-[15px] font-extrabold text-[#0F172A] tabular-nums shrink-0">
              $${parseFloat(p.total || 0).toFixed(2)}
            </span>
          </header>

          <p class="text-[13px] text-slate-500 line-clamp-2">
            ${resumenItems}
          </p>

          <footer class="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80">
            ${estadoFooterHTML}
            <button type="button" onclick="repetirPedidoDesdeHistorial('${p.id}', this)" class="btn-tactil inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[#0F172A] text-[12px] font-bold hover:border-slate-400 active:scale-[0.98] transition-all">
              <span class="material-symbols-outlined text-[16px] text-[#047857]" aria-hidden="true">refresh</span>
              <span>Volver a Pedir</span>
            </button>
          </footer>
        </article>
      `;
    });

    if (pasados.length > 0) {
      pasadosHTML = `
        <section id="past-orders-section" aria-labelledby="past-orders-heading" class="flex flex-col gap-3">
          <div class="flex items-center justify-between gap-2">
            <h2 id="past-orders-heading" class="text-[15px] font-bold text-[#0F172A]">
              Actividad reciente
            </h2>
            <span class="text-[12px] font-medium text-slate-500">
              ${mesLargoAnio}
            </span>
          </div>

          <div class="relative pl-4 border-l border-slate-200 flex flex-col gap-3">
            ${tarjetasPasadas}
          </div>
        </section>
      `;
    }
  }

  // Estado vacío si no hay pedidos en la pestaña seleccionada
  let vacioHTML = '';
  const hayContenido = (tabHistorialActiva === 'activos' && activos.length > 0) ||
                       (tabHistorialActiva === 'todos' && (activos.length > 0 || pasados.length > 0));

  if (!hayContenido) {
    vacioHTML = `
      <div class="text-center py-10 bg-white rounded-2xl border border-slate-200 p-5 space-y-2 shadow-sm">
        <div class="w-11 h-11 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
          <span class="material-symbols-outlined text-[24px]">${tabHistorialActiva === 'activos' ? 'near_me' : 'receipt_long'}</span>
        </div>
        <h4 class="text-sm font-bold text-[#0F172A]">${tabHistorialActiva === 'activos' ? 'No tienes pedidos en curso' : 'Aún no tienes compras registradas'}</h4>
        <p class="text-xs text-slate-500">Tus compras y traslados en Nirgua aparecerán aquí con seguimiento en vivo.</p>
      </div>
    `;
  }

  contenedor.innerHTML = bentoHTML + activosHTML + pasadosHTML + vacioHTML;
  if (window.lucide) lucide.createIcons();
}

function formatearFechaHistorial(fechaIso) {
  if (!fechaIso) return '';
  try {
    const d = new Date(fechaIso);
    if (isNaN(d.getTime())) return '';
    const ahora = new Date();
    const esHoy = d.getDate() === ahora.getDate() && d.getMonth() === ahora.getMonth() && d.getFullYear() === ahora.getFullYear();
    const opcionesHora = { hour: '2-digit', minute: '2-digit', hour12: true };
    const horaStr = d.toLocaleTimeString('es-VE', opcionesHora);
    if (esHoy) return `Hoy, ${horaStr}`;
    const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return `${d.getDate()} ${meses[d.getMonth()]}`;
  } catch (e) {
    return '';
  }
}

function obtenerBadgeEstadoPedido(estado) {
  switch (estado) {
    case 'pendiente':
      return { texto: 'Buscando Chofer ⏳', clase: 'bg-amber-50 text-amber-700 border-amber-200' };
    case 'aceptado':
      return { texto: 'Chofer Asignado 🛵', clase: 'bg-blue-50 text-blue-700 border-blue-200' };
    case 'en_local':
      return { texto: 'Chofer en Comercio 🏪', clase: 'bg-purple-50 text-purple-700 border-purple-200' };
    case 'en_camino':
      return { texto: 'En Camino a Casa 🚀', clase: 'bg-emerald-50 text-emerald-700 border-emerald-200 animate-pulse' };
    case 'entregado':
      return { texto: 'Entregado ✓', clase: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    case 'cancelado':
      return { texto: 'Cancelado ✖', clase: 'bg-rose-50 text-rose-700 border-rose-200' };
    default:
      return { texto: estado || 'Procesando', clase: 'bg-slate-100 text-slate-700 border-slate-200' };
  }
}

function repetirPedidoDesdeHistorial(id, btnEl = null) {
  let historial = [];
  try {
    historial = JSON.parse(localStorage.getItem('pedidosflash_historial') || '[]');
  } catch (e) {}
  const p = historial.find(h => h.id === id);
  if (!p || !p.items || !Array.isArray(p.items) || p.items.length === 0) {
    mostrarToast("No hay artículos para repetir en este pedido", "Aviso", "error");
    return;
  }

  p.items.forEach(it => {
    if (it.id && mapaProductos[it.id]) {
      const prod = mapaProductos[it.id];
      agregarAlCarritoDirecto(prod.id, prod.nombre, prod.precioBase, it.cantidad || 1, prod.tiendaId || prod.local);
    } else {
      const idTemp = it.id || `rep_${Date.now()}_${Math.random()}`;
      carrito[idTemp] = {
        nombre: it.nombre,
        precio: it.precio || 0,
        cantidad: it.cantidad || 1,
        esPersonalizado: it.esPersonalizado || false,
        tiendaId: it.tiendaId || null,
        tiendaNombre: it.tiendaNombre || null
      };
    }
  });

  if (btnEl) {
    const spanTxt = btnEl.querySelector('span:last-child');
    if (spanTxt) spanTxt.innerText = 'Agregado al carrito';
  }

  actualizarTotales();
  setTimeout(() => {
    cerrarModalHistorialPedidos();
    abrirModalCarrito();
    mostrarToast("¡Artículos agregados a tu canasta!", "Pedido Repetido", "success");
  }, 450);
}

// ================= CANCELACIÓN DE PEDIDO POR EL CLIENTE =================
let pedidoIdACancelar = null;

function abrirModalCancelarPedido(pedidoId) {
  const idObjetivo = pedidoId || pedidoActivoClienteId;
  if (!idObjetivo) {
    mostrarToast("No se encontró un pedido activo para cancelar", "Aviso", "error");
    return;
  }
  pedidoIdACancelar = idObjetivo;

  let ordenTexto = "#FLASH";
  try {
    const historial = JSON.parse(localStorage.getItem('pedidosflash_historial') || '[]');
    const encontrado = historial.find(h => h.id === idObjetivo);
    if (encontrado && encontrado.orden) {
      ordenTexto = encontrado.orden;
    } else if (datosUltimoPedido && datosUltimoPedido.orden) {
      ordenTexto = datosUltimoPedido.orden;
    }
  } catch (e) {}

  const numEl = document.getElementById('cancelar-pedido-num-orden');
  if (numEl) numEl.innerText = ordenTexto;
  const inpMotivo = document.getElementById('input-motivo-cancelacion');
  if (inpMotivo) inpMotivo.value = "";

  const modal = document.getElementById('modal-cancelar-pedido');
  if (modal) {
    modal.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
  }
}
window.abrirModalCancelarPedido = abrirModalCancelarPedido;

function cerrarModalCancelarPedido() {
  const modal = document.getElementById('modal-cancelar-pedido');
  if (modal) modal.classList.add('hidden');
  pedidoIdACancelar = null;
}
window.cerrarModalCancelarPedido = cerrarModalCancelarPedido;

function seleccionarMotivoCancelacion(motivo) {
  const inp = document.getElementById('input-motivo-cancelacion');
  if (inp) inp.value = motivo;
}
window.seleccionarMotivoCancelacion = seleccionarMotivoCancelacion;

async function confirmarCancelacionPedido() {
  if (!pedidoIdACancelar) return;
  const idCancelar = pedidoIdACancelar;
  const motivoInput = document.getElementById('input-motivo-cancelacion');
  const motivo = (motivoInput && motivoInput.value.trim()) ? motivoInput.value.trim() : "Cancelado por el cliente";

  const btn = document.getElementById('btn-confirmar-cancelar-pedido');
  const htmlOrig = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="animate-spin mr-1">⏳</span> Cancelando...`;
  }

  try {
    let ordenCancelar = idCancelar;
    try {
      const hTmp = JSON.parse(localStorage.getItem('pedidosflash_historial') || '[]');
      const pTmp = hTmp.find(h => h.id === idCancelar);
      if (pTmp && pTmp.orden) ordenCancelar = pTmp.orden;
    } catch (e) {}

    await actualizarPedidoEnPocketBase(ordenCancelar, {
      estado: 'cancelado',
      motivoCancelacion: motivo,
      canceladoPor: 'cliente',
      fechaCancelacion: new Date().toISOString()
    });

    if (firebaseActivo && db) {
      await db.ref(`pedidos/${idCancelar}`).update({
        estado: 'cancelado',
        motivoCancelacion: motivo,
        canceladoPor: 'cliente',
        fechaCancelacion: new Date().toISOString()
      });
    }

    try {
      let historial = JSON.parse(localStorage.getItem('pedidosflash_historial') || '[]');
      historial = historial.map(h => {
        if (h.id === idCancelar) {
          return { ...h, estado: 'cancelado', motivoCancelacion: motivo };
        }
        return h;
      });
      localStorage.setItem('pedidosflash_historial', JSON.stringify(historial));
      renderizarTarjetasHistorial(historial);
    } catch (e) {}

    if (pedidoActivoClienteId === idCancelar || localStorage.getItem('pedidosflash_pedido_activo') === idCancelar) {
      if (listenerPedidoActivoRef) {
        listenerPedidoActivoRef.off();
        listenerPedidoActivoRef = null;
      }
      localStorage.removeItem('pedidosflash_pedido_activo');
      pedidoActivoClienteId = null;

      const dotP = document.getElementById('nav-pulse-dot');
      const dotS = document.getElementById('nav-static-dot');
      const btnR = document.getElementById('nav-btn-rastreo');
      if (dotP) dotP.classList.add('hidden');
      if (dotS) dotS.classList.add('hidden');
      if (btnR) btnR.classList.remove('text-emerald-600');

      cerrarModalRastreoCliente();
    }

    reproducirSonidoAlerta('info');
    cerrarModalCancelarPedido();
    mostrarToast("Tu pedido ha sido cancelado correctamente.", "Pedido Cancelado", "info");
  } catch (err) {
    console.error("Error al cancelar pedido:", err);
    mostrarToast("No se pudo conectar con el servidor. Intenta de nuevo.", "Error", "error");
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = htmlOrig;
    }
  }
}
window.confirmarCancelacionPedido = confirmarCancelacionPedido;

// ================= INICIALIZACIÓN GLOBAL RÁPIDA (UNIFICADA CON SPLASH) =================
function inicializarAppPedidosFlash() {
  renderizarCatalogo(false);
  actualizarUIPreciosTransporte();
  if (window.lucide) lucide.createIcons();

  // Solo sincronizaciones de respaldo Firebase (las de PocketBase corren en iniciarCicloSplash)
  if (firebaseActivo && db) {
    setTimeout(() => {
      sincronizarTiendasDesdeFirebase();
      sincronizarCatalogoFlashDesdeFirebase();
      sincronizarTarifasTransporteDesdeFirebase();
      db.ref('configuracion/tasaBCV').on('value', (snap) => {
        const val = parseFloat(snap.val());
        if (!isNaN(val) && val > 0) {
          tasaBCVActual = val;
          localStorage.setItem('pedidosflash_tasa_bcv', val.toString());
          actualizarUIPreciosTransporte();
          actualizarTotales();
        }
      });
    }, 150);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) guardarRespaldoCarrito();
  });
  window.addEventListener('pagehide', guardarRespaldoCarrito);

  if (pedidoActivoClienteId) {
    activarRastreoPedidoCliente(pedidoActivoClienteId);
  } else {
    try {
      const historial = JSON.parse(localStorage.getItem('pedidosflash_historial') || '[]');
      const enCurso = historial.find(h => h.estado === 'pendiente' || h.estado === 'aceptado' || h.estado === 'en_local' || h.estado === 'en_camino');
      if (enCurso && enCurso.id) {
        activarRastreoPedidoCliente(enCurso.id);
      }
    } catch (e) {}
  }

  const vidAuth = document.getElementById('video-bg-auth');
  if (vidAuth) {
    vidAuth.muted = true;
    vidAuth.play().catch(() => {
      document.addEventListener('touchstart', () => vidAuth.play(), { once: true });
      document.addEventListener('click', () => vidAuth.play(), { once: true });
    });
  }
}


let intervaloPasosExito = null;
let pasoExitoActual = 1;
let interaccionManualExito = false;

function mostrarModalExitoDinamico(datos) {
  const modal = document.getElementById('modal-exito');
  const txtNumOrd = document.getElementById('txt-num-orden-exito');
  const txtZona = document.getElementById('txt-zona-destino-exito');
  const txtCant = document.getElementById('txt-cant-articulos-exito');
  const txtTotal = document.getElementById('txt-total-pago-exito');
  const listaDetalle = document.getElementById('detalle-articulos-orden');
  const enlaceDirecto = document.getElementById('enlace-directo-wa');

  if (txtNumOrd) txtNumOrd.innerText = `#${datos.numOrden}`;
  if (txtZona) txtZona.innerText = datos.direccion;

  const totalUnidades = (datos.items || []).reduce((acc, it) => acc + (it.cantidad || 1), 0);
  if (txtCant) {
    txtCant.innerText = datos.esTransporte
      ? 'Servicio de Transporte'
      : `Total (${totalUnidades} ${totalUnidades === 1 ? 'artículo' : 'artículos'})`;
  }
  if (txtTotal) {
    txtTotal.innerText = `$${Number(datos.total || 0).toFixed(2)} • ${datos.metodoPago || 'Al recibir'}`;
  }

  if (listaDetalle) {
    let htmlItems = (datos.items || []).map(it => {
      const sub = (it.precio || 0) * (it.cantidad || 1);
      const precioTxt = it.esPersonalizado ? 'Variable' : `$${sub.toFixed(2)}`;
      return `
        <div class="flex items-center justify-between gap-3">
          <span class="text-xs text-slate-500 truncate">${it.cantidad || 1}x ${it.nombre}</span>
          <span class="font-mono text-xs font-semibold text-slate-900 tabular-nums shrink-0">${precioTxt}</span>
        </div>`;
    }).join('');

    if (!datos.esTransporte) {
      const delTxt = datos.esDeliveryGratis ? 'GRATIS ($0.00)' : `$${Number(datos.costoDelivery || 0).toFixed(2)}`;
      htmlItems += `
        <div class="flex items-center justify-between gap-3 pt-1">
          <span class="text-xs text-slate-500">Delivery Flash Nirgua</span>
          <span class="font-mono text-xs font-semibold text-emerald-700 tabular-nums">${delTxt}</span>
        </div>`;
    }
    listaDetalle.innerHTML = htmlItems;
    listaDetalle.classList.add('hidden');
  }

  const chevron = document.getElementById('icon-chevron-detalle');
  const btnToggle = document.getElementById('btn-toggle-detalle');
  if (chevron) chevron.style.transform = 'rotate(0deg)';
  if (btnToggle) btnToggle.setAttribute('aria-expanded', 'false');

  if (enlaceDirecto) enlaceDirecto.href = datos.urlWA;

  interaccionManualExito = false;
  seleccionarPasoExito(1, false, `#${datos.numOrden}`);
  if (modal) modal.classList.remove('hidden');
  if (typeof reproducirSonidoAlerta === 'function') reproducirSonidoAlerta('exito');

  clearInterval(intervaloPasosExito);
  intervaloPasosExito = setInterval(() => {
    if (interaccionManualExito || !modal || modal.classList.contains('hidden')) return;
    if (pasoExitoActual < 3) {
      seleccionarPasoExito(pasoExitoActual + 1, false, `#${datos.numOrden}`);
    }
  }, 1600);
}

function seleccionarPasoExito(paso, manual = false, ordenOverride = null) {
  if (manual) interaccionManualExito = true;
  pasoExitoActual = paso;

  const ord = ordenOverride || (document.getElementById('txt-num-orden-exito')?.innerText || '#FLASH');
  const estados = {
    1: {
      titulo: 'Orden confirmada',
      subtitulo: `Tu pedido ${ord} fue recibido y registrado en Nirgua.`,
      eta: '20–25 min',
      badge: 'Confirmado'
    },
    2: {
      titulo: 'Buscando repartidor',
      subtitulo: 'Conectando tu orden con los choferes disponibles en Nirgua...',
      eta: '18–25 min',
      badge: 'Buscando'
    },
    3: {
      titulo: 'Choferes alertados',
      subtitulo: '✓ ¡Orden en radar GPS! Puedes seguir el estado en vivo.',
      eta: '15–22 min',
      badge: 'En radar'
    }
  };

  const info = estados[paso];
  if (!info) return;

  for (let i = 1; i <= 3; i++) {
    const bar = document.getElementById(`bar-step-${i}`);
    const sweep = document.getElementById(`sweep-step-${i}`);
    if (!bar) continue;
    bar.classList.toggle('bg-emerald-500', i <= paso);
    bar.classList.toggle('bg-slate-200', i > paso);
    if (sweep) sweep.classList.toggle('hidden', i !== paso);
  }

  const lblPaso = document.getElementById('label-paso-actual');
  const sub = document.getElementById('txt-estado-carga');
  const eta = document.getElementById('txt-eta-vivo');
  const badgeTxt = document.getElementById('txt-badge-estado');

  if (lblPaso) lblPaso.innerText = info.titulo;
  if (sub) sub.innerText = info.subtitulo;
  if (eta) eta.innerText = info.eta;
  if (badgeTxt) badgeTxt.innerText = info.badge;
}
window.seleccionarPasoExito = seleccionarPasoExito;

function copiarCodigoOrdenExito() {
  const codigo = document.getElementById('txt-num-orden-exito')?.innerText || '';
  if (!codigo) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(codigo).catch(() => {});
  }
  const icon = document.getElementById('icon-copiar-orden');
  if (icon) {
    icon.textContent = 'check';
    icon.classList.remove('text-slate-500');
    icon.classList.add('text-emerald-600');
    setTimeout(() => {
      icon.textContent = 'content_copy';
      icon.classList.remove('text-emerald-600');
      icon.classList.add('text-slate-500');
    }, 1800);
  }
  if (typeof mostrarToast === 'function') mostrarToast(`Orden ${codigo} copiada`, 'Copiado', 'success');
}
window.copiarCodigoOrdenExito = copiarCodigoOrdenExito;

function toggleDetalleOrdenExito() {
  const panel = document.getElementById('detalle-articulos-orden');
  const btn = document.getElementById('btn-toggle-detalle');
  const chevron = document.getElementById('icon-chevron-detalle');
  if (!panel || !btn) return;
  const estaAbierto = !panel.classList.contains('hidden');
  panel.classList.toggle('hidden', estaAbierto);
  btn.setAttribute('aria-expanded', estaAbierto ? 'false' : 'true');
  if (chevron) {
    chevron.style.transform = estaAbierto ? 'rotate(0deg)' : 'rotate(180deg)';
  }
}
window.toggleDetalleOrdenExito = toggleDetalleOrdenExito;


// ================= EFECTOS INTEGRADOS: PULL-TO-REFRESH =================
(function iniciarEfectosPedidosFlash() {
  const mainCat = document.getElementById('main-catalogo');
  const indicator = document.getElementById('pf-ptr-indicator');
  const ptrHand = document.getElementById('pf-ptr-hand');
  const ptrText = document.getElementById('pf-ptr-text');
  if (!mainCat || !indicator || !ptrText) return;

  let startY = 0;
  let currentPull = 0;
  let isPulling = false;
  let isRefreshing = false;
  const MAX_PULL = 105;
  const TRIGGER_THRESHOLD = 68;

  mainCat.addEventListener('touchstart', (e) => {
    if (isRefreshing || (typeof seccionActual !== 'undefined' && seccionActual === 'transporte')) return;
    if (e.target.closest('.leaflet-container, input[type="range"], [id^="modal-"]')) return;
    if (mainCat.scrollTop <= 0) {
      startY = e.touches[0].clientY;
      isPulling = true;
      mainCat.style.transition = 'none';
    }
  }, { passive: true });

  mainCat.addEventListener('touchmove', (e) => {
    if (!isPulling || isRefreshing) return;
    const diff = e.touches[0].clientY - startY;
    if (diff > 0 && mainCat.scrollTop <= 0) {
      currentPull = Math.min(MAX_PULL, diff * 0.45);
      const progress = Math.min(1, currentPull / TRIGGER_THRESHOLD);
      const ready = currentPull >= TRIGGER_THRESHOLD;

      mainCat.style.transform = `translateY(${currentPull}px)`;
      indicator.style.opacity = progress;
      indicator.style.transform = `translateY(${currentPull * 0.18}px) scale(${0.85 + progress * 0.15})`;
      indicator.classList.toggle('is-ready', ready);
      if (ptrHand) ptrHand.style.transform = `translateY(${Math.round(progress * 6)}px) scale(${ready ? 1.2 : 1})`;
      ptrText.textContent = ready ? 'Suelta para actualizar' : 'Desliza para actualizar';
    }
  }, { passive: true });

  mainCat.addEventListener('touchend', async () => {
    if (!isPulling || isRefreshing) return;
    isPulling = false;
    indicator.classList.remove('is-ready');
    if (ptrHand) ptrHand.style.transform = '';
    mainCat.style.transition = 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)';

    if (currentPull >= TRIGGER_THRESHOLD) {
      isRefreshing = true;
      if (navigator.vibrate) navigator.vibrate(25);
      mainCat.style.transform = 'translateY(62px)';
      indicator.classList.add('is-refreshing');
      ptrText.textContent = 'Actualizando Nirgua...';

      try {
        await Promise.allSettled([
          typeof sincronizarCatalogoFlashDesdePocketBase === 'function' ? sincronizarCatalogoFlashDesdePocketBase() : Promise.resolve(),
          typeof sincronizarTiendasDesdePocketBase === 'function' ? sincronizarTiendasDesdePocketBase() : Promise.resolve(),
          typeof sincronizarConfigYTarifasDesdePocketBase === 'function' ? sincronizarConfigYTarifasDesdePocketBase() : Promise.resolve(),
          new Promise((r) => setTimeout(r, 600))
        ]);
        if (typeof mostrarToast === 'function') mostrarToast('Catálogo y tarifas al día', 'Actualizado', 'success');
      } finally {
        indicator.classList.remove('is-refreshing');
        isRefreshing = false;
      }
    }

    mainCat.style.transform = 'translateY(0px)';
    indicator.style.opacity = '0';
    currentPull = 0;
  });
})();

function obtenerPlatosDeLocal(localId) {
  const mapaPlatosTienda = {};
  const dinamicos = (productosDinamicosTiendas && productosDinamicosTiendas[localId]) || {};
  const hayDinamicosReales = Object.values(dinamicos).some(p => p && !p.eliminado);

  if (!hayDinamicosReales) {
    (productos.comida || []).filter(p => (p.local === localId || p.tiendaId === localId)).forEach(p => {
      mapaPlatosTienda[p.id] = { ...p, tiendaId: localId };
    });
  }

  Object.keys(dinamicos).forEach(pid => {
    const pFB = dinamicos[pid];
    if (!pFB || pFB.eliminado === true) {
      delete mapaPlatosTienda[pid];
    } else {
      mapaPlatosTienda[pid] = {
        ...pFB,
        id: pid,
        tiendaId: localId
      };
    }
  });

  return Object.values(mapaPlatosTienda);
}

function calcularTotal() {
  let total = 0;
  let cant = 0;

  Object.keys(carrito).forEach(id => {
    const item = carrito[id];
    if (!item || (Number(item.cantidad) || 0) <= 0) {
      delete carrito[id];
      return;
    }

    const baseId = String(id).replace(/_\d+$/, '').split('__nota_')[0];
    const prodRef = mapaProductos[id] || (item.productoId && mapaProductos[item.productoId]) || mapaProductos[baseId];

    if (prodRef && !item.esPersonalizado && !prodRef.esGranel) {
      const precioCatalogo = parseFloat(prodRef.precioBase);
      if (!isNaN(precioCatalogo) && precioCatalogo > 0) {
        item.precio = precioCatalogo;
      }
    }

    const cantidadItem = Number(item.cantidad) || 0;
    const precioItem = item.esPersonalizado ? 0 : (Number(item.precio) || 0);

    total += cantidadItem * precioItem;
    cant += cantidadItem;
  });

  return {
    total: Number(total.toFixed(2)),
    cant
  };
}

// ================= CICLO DEL SPLASH SCREEN (3 CAPAS CLIP-PATH SOBRE LOGO.WEBP) =================
let _splashOcultado = false;
const _splashInicioMs = Date.now();
const _SPLASH_REDUCED = (() => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (_) {
    return false;
  }
})();
const _SPLASH_MIN_MS = _SPLASH_REDUCED ? 260 : 1020;
const _SPLASH_MAX_MS = 3200;
const _SPLASH_EXIT_MS = _SPLASH_REDUCED ? 200 : 300;
let _splashSafetyTimer = null;
let _splashMinTimer = null;

function ocultarSplashPedidosFlash(forzar = false) {
  if (_splashOcultado) return;
  const splash = document.getElementById('splash-pedidos-flash');
  if (!splash) {
    _splashOcultado = true;
    return;
  }

  const ejecutarSalida = () => {
    if (_splashOcultado) return;
    _splashOcultado = true;
    if (_splashSafetyTimer) clearTimeout(_splashSafetyTimer);
    if (_splashMinTimer) clearTimeout(_splashMinTimer);

    splash.classList.add('is-ready');
    const leadDelay = _SPLASH_REDUCED ? 20 : 60;
    setTimeout(() => {
      splash.classList.add('is-exiting', 'is-hiding');
      setTimeout(() => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            splash.classList.add('is-done');
            try {
              document.dispatchEvent(new CustomEvent('pf:splash:done'));
            } catch (_) {}
          });
        });
      }, _SPLASH_EXIT_MS);
    }, leadDelay);
  };

  if (forzar) {
    ejecutarSalida();
    return;
  }

  const transcurrido = Date.now() - _splashInicioMs;
  const restante = Math.max(0, _SPLASH_MIN_MS - transcurrido);
  if (restante > 0) {
    if (_splashMinTimer) clearTimeout(_splashMinTimer);
    _splashMinTimer = setTimeout(ejecutarSalida, restante);
  } else {
    ejecutarSalida();
  }
}
window.ocultarSplashPedidosFlash = ocultarSplashPedidosFlash;

// ================= CARRUSEL DEL BANNER HERO EN INICIO =================
const _PF_HERO_SLIDES = [
  {
    title: 'Rápido y directo',
    subtitle: 'Pide comida, mercado o farmacia en minutos',
    img: 'img/hero_combo.webp?v=2',
    alt: 'Combo de hamburguesa, papas fritas y café frío'
  },
  {
    title: '¡20+ = Envío Gratis!',
    subtitle: 'Más de 20 productos con delivery $0.00',
    img: 'img/moto.webp',
    alt: 'Repartidor Pedido Flash'
  },
  {
    title: 'Carro Flash Nirgua',
    subtitle: 'Todo Nirgua $3.80 • +$0.35 c/500m fuera',
    img: 'img/taxi.webp?v=2',
    alt: 'Vehículo Pedido Flash'
  }
];

function seleccionarSlideHero(idx) {
  const slide = _PF_HERO_SLIDES[idx] || _PF_HERO_SLIDES[0];
  const titleEl = document.getElementById('pf-hero-title');
  const subEl = document.getElementById('pf-hero-subtitle');
  const imgEl = document.getElementById('pf-hero-img');
  if (titleEl) titleEl.textContent = slide.title;
  if (subEl) subEl.textContent = slide.subtitle;
  if (imgEl && imgEl.getAttribute('src') !== slide.img) {
    imgEl.src = slide.img;
    imgEl.alt = slide.alt;
  }
  document.querySelectorAll('#header-principal .carousel-dot').forEach((dot, i) => {
    const active = i === idx;
    dot.setAttribute('aria-selected', active ? 'true' : 'false');
    dot.classList.toggle('w-5', active);
    dot.classList.toggle('w-1.5', !active);
    dot.classList.toggle('bg-white', active);
    dot.classList.toggle('bg-white/40', !active);
  });
}
window.seleccionarSlideHero = seleccionarSlideHero;

(function iniciarCicloSplash() {
  // Timeout de seguridad máximo (3200ms) para conexiones móviles inestables
  _splashSafetyTimer = setTimeout(() => ocultarSplashPedidosFlash(true), _SPLASH_MAX_MS);

  const esperarLogoSplash = () => new Promise((resolve) => {
    const splash = document.getElementById('splash-pedidos-flash');
    const logo = splash ? splash.querySelector('.pf-splash__logo') : null;
    if (!logo) return resolve();
    if (logo.complete) {
      if (typeof logo.decode === 'function') {
        logo.decode().then(resolve, resolve);
      } else {
        resolve();
      }
      return;
    }
    const listo = () => resolve();
    logo.addEventListener('load', listo, { once: true });
    logo.addEventListener('error', listo, { once: true });
    setTimeout(listo, 1200);
  });

  const ejecutarInicioUnificado = async () => {
    try {
      // a) Restaurar respaldo del carrito
      if (typeof restaurarRespaldoCarrito === 'function') {
        restaurarRespaldoCarrito();
      }

      // b) Aplicar sesión local si existe
      const usuarioGuardado = localStorage.getItem('pedidosflash_usuario');
      if (usuarioGuardado) {
        try {
          const parsedUser = JSON.parse(usuarioGuardado);
          if (parsedUser && typeof aplicarSesionUsuario === 'function') {
            aplicarSesionUsuario(parsedUser);
          } else if (typeof iniciarFlujoAuth === 'function') {
            iniciarFlujoAuth();
          }
        } catch (e) {
          if (typeof iniciarFlujoAuth === 'function') iniciarFlujoAuth();
        }
      } else if (typeof iniciarFlujoAuth === 'function') {
        iniciarFlujoAuth();
      }

      // Inicialización visual de la app (sin duplicar sincronizaciones de PocketBase)
      if (typeof inicializarAppPedidosFlash === 'function') {
        inicializarAppPedidosFlash();
      }

      // c) Sincronización paralela con PocketBase + decodificación de logo.webp
      const tareasInicio = [esperarLogoSplash()];
      if (typeof pbActivo !== 'undefined' && pbActivo) {
        if (typeof sincronizarConfigYTarifasDesdePocketBase === 'function') {
          tareasInicio.push(sincronizarConfigYTarifasDesdePocketBase());
        }
        if (typeof sincronizarCatalogoFlashDesdePocketBase === 'function') {
          tareasInicio.push(sincronizarCatalogoFlashDesdePocketBase());
        }
        if (typeof sincronizarTiendasDesdePocketBase === 'function') {
          tareasInicio.push(sincronizarTiendasDesdePocketBase());
        }
      }
      await Promise.allSettled(tareasInicio);
    } finally {
      // d) Cerrar splash cuando termine la inicialización (mínimo ~1s, máximo 3200ms)
      ocultarSplashPedidosFlash(false);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ejecutarInicioUnificado, { once: true });
  } else {
    ejecutarInicioUnificado();
  }
})();
