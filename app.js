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

// Sincronización en tiempo real de Tiendas y Productos de Tiendas desde PocketBase
async function sincronizarTiendasDesdePocketBase() {
  if (!pbActivo || !pb) return;
  try {
    const aplicarTiendaPB = (t) => {
      if (!t) return;
      const tid = t.slug || t.clave || t.id;
      if (typeof infoLocales !== 'undefined') {
        infoLocales[tid] = { ...(infoLocales[tid] || {}), ...t, id: tid };
      }
    };
    const listaTiendas = await pb.collection('tiendas').getFullList({ sort: 'created' });
    listaTiendas.forEach(aplicarTiendaPB);
    if (typeof renderizarLocalesComerciales === 'function') renderizarLocalesComerciales();

    pb.collection('tiendas').subscribe('*', (e) => {
      if (e.action === 'delete') {
        const tid = e.record.slug || e.record.clave || e.record.id;
        if (typeof infoLocales !== 'undefined') delete infoLocales[tid];
      } else {
        aplicarTiendaPB(e.record);
      }
      if (typeof renderizarLocalesComerciales === 'function') renderizarLocalesComerciales();
      if (typeof tiendaAbiertaActualId !== 'undefined' && tiendaAbiertaActualId && typeof infoLocales !== 'undefined' && infoLocales[tiendaAbiertaActualId]) {
        if (typeof renderizarCategoriasLocal === 'function') renderizarCategoriasLocal(tiendaAbiertaActualId);
        if (typeof renderizarMenuLocalActual === 'function') renderizarMenuLocalActual();
      }
    });
  } catch (err) {
    console.warn("PocketBase tiendas sync:", err.message);
  }

  try {
    const aplicarProdTiendaPB = (pt) => {
      if (!pt || !pt.tiendaId || typeof productosDinamicosTiendas === 'undefined') return;
      const tid = pt.tiendaId;
      const pid = pt.codigo_id || pt.id;
      if (!productosDinamicosTiendas[tid]) productosDinamicosTiendas[tid] = {};
      productosDinamicosTiendas[tid][pid] = { ...pt, id: pid, tiendaId: tid };
    };
    const listaPT = await pb.collection('productos_tiendas').getFullList();
    listaPT.forEach(aplicarProdTiendaPB);
    if (typeof reconstruirMapaProductos === 'function') reconstruirMapaProductos();

    pb.collection('productos_tiendas').subscribe('*', (e) => {
      if (e.action === 'delete' && e.record && e.record.tiendaId) {
        const pid = e.record.codigo_id || e.record.id;
        if (typeof productosDinamicosTiendas !== 'undefined' && productosDinamicosTiendas[e.record.tiendaId]) {
          delete productosDinamicosTiendas[e.record.tiendaId][pid];
        }
      } else {
        aplicarProdTiendaPB(e.record);
      }
      if (typeof reconstruirMapaProductos === 'function') reconstruirMapaProductos();
      if (typeof tiendaAbiertaActualId !== 'undefined' && tiendaAbiertaActualId) {
        if (typeof renderizarCategoriasLocal === 'function') renderizarCategoriasLocal(tiendaAbiertaActualId);
        if (typeof renderizarMenuLocalActual === 'function') renderizarMenuLocalActual();
      } else if (typeof seccionActual !== 'undefined' && seccionActual === 'comida' && typeof renderizarLocalesComerciales === 'function') {
        renderizarLocalesComerciales();
      }
    });
  } catch (err) {
    console.warn("PocketBase productos_tiendas sync:", err.message);
  }
}

// Sincronización en tiempo real del Catálogo Flash desde PocketBase
async function sincronizarCatalogoFlashDesdePocketBase() {
  if (!pbActivo || !pb || typeof mapaProductos === 'undefined' || typeof productos === 'undefined') return;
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
      if (itemFB.nombre) itemExistente.nombre = itemFB.nombre;
      if (itemFB.badge !== undefined) itemExistente.badge = itemFB.badge;
      if (itemFB.imagen) itemExistente.imagen = itemFB.imagen;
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
        imagen: itemFB.imagen || 'img/logo.jfif',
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
    if (huboCambio && typeof renderizarCatalogo === 'function') renderizarCatalogo(false);

    pb.collection('catalogo_flash').subscribe('*', (e) => {
      if (aplicarItemCatalogoPB(e.record, e.action === 'delete')) {
        if (typeof renderizarCatalogo === 'function') renderizarCatalogo(false);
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
    if (typeof tarifasTransporte !== 'undefined') {
      if (cfg.moto_corta !== undefined) tarifasTransporte.moto_corta = parseFloat(cfg.moto_corta);
      if (cfg.moto_media !== undefined) tarifasTransporte.moto_media = parseFloat(cfg.moto_media);
      if (cfg.moto_salon !== undefined) tarifasTransporte.moto_salon = parseFloat(cfg.moto_salon);
      if (cfg.carro_corto !== undefined) tarifasTransporte.carro_corto = parseFloat(cfg.carro_corto);
      if (cfg.carro_salon !== undefined) tarifasTransporte.carro_salon = parseFloat(cfg.carro_salon);
    }
    if (cfg.tasaBCV !== undefined) {
      const valBcv = parseFloat(cfg.tasaBCV);
      if (!isNaN(valBcv) && valBcv > 0) {
        tasaBCVActual = valBcv;
        localStorage.setItem('pedidosflash_tasa_bcv', valBcv.toString());
      }
    }
    if (typeof actualizarUIPreciosTransporte === 'function') actualizarUIPreciosTransporte();
    if (typeof actualizarTotales === 'function') actualizarTotales();
  };

  try {
    const configs = await pb.collection('configuracion').getFullList();
    if (configs && configs[0]) aplicarConfigPB(configs[0]);
    pb.collection('configuracion').subscribe('*', (e) => {
      if (e.action !== 'delete') aplicarConfigPB(e.record);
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
    if (typeof actualizarVistaRastreoCliente === 'function') {
      actualizarVistaRastreoCliente(normalizarRegistroPedido(reg));
    }
    pb.collection('pedidos').subscribe(reg.id, (e) => {
      if (e.record && typeof actualizarVistaRastreoCliente === 'function') {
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
    if (typeof renderizarTarjetasHistorial === 'function') renderizarTarjetasHistorial(listaFinal);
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

function saltarAuthComoInvitado() {
  const authScreen = document.getElementById('pantalla-auth');
  if (authScreen) {
    authScreen.classList.add('opacity-0', 'pointer-events-none');
    setTimeout(() => authScreen.classList.add('hidden'), 400);
  }
  if (typeof mostrarToast === 'function') mostrarToast("Navegando como Invitado", "Bienvenido", "info");
}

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

  // Autocompletar campos del checkout/perfil si existen
  const inpNombre = document.getElementById('cliente-nombre') || document.getElementById('checkout-nombre');
  const inpTel = document.getElementById('cliente-telefono') || document.getElementById('checkout-telefono');
  const inpDir = document.getElementById('cliente-direccion') || document.getElementById('checkout-direccion');
  if (inpNombre && usuarioNormalizado.nombre) inpNombre.value = usuarioNormalizado.nombre;
  if (inpTel && telLimpio) inpTel.value = telLimpio;
  if (inpDir && usuarioNormalizado.direccion && !inpDir.value) inpDir.value = usuarioNormalizado.direccion;

  const lblPerfilNombre = document.getElementById('perfil-nombre-usuario');
  const lblPerfilTel = document.getElementById('perfil-tel-usuario');
  if (lblPerfilNombre) lblPerfilNombre.textContent = usuarioNormalizado.nombre || 'Cliente Flash';
  if (lblPerfilTel) lblPerfilTel.textContent = telLimpio;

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
  iniciarFlujoAuth();
  if (typeof mostrarToast === 'function') mostrarToast("Sesión cerrada correctamente", "Hasta pronto", "info");
}
window.cerrarSesionCliente = cerrarSesionCliente;

async function ejecutarLogin(e) {
  e.preventDefault();
  const termsEl = document.getElementById('auth-login-terms');
  if (termsEl && !termsEl.checked) {
    if (typeof mostrarToast === 'function') mostrarToast("Acepta los Términos de Servicio y Privacidad para continuar", "Términos", "error");
    return;
  }

  const telRaw = obtenerTelefonoAuth('auth-login-operadora', 'auth-login-tel');
  const pin = obtenerPinDesdeCajas('login-pin-');
  const telLimpio = limpiarTelefonoId(telRaw);

  if (!telLimpio || telLimpio.length < 10 || pin.length !== 4) {
    if (typeof mostrarToast === 'function') mostrarToast("Ingresa tu teléfono completo y PIN de 4 dígitos", "Datos incompletos", "error");
    return;
  }

  // Acceso instantáneo desde caché local del teléfono (0 ms)
  try {
    const cacheUsuarios = JSON.parse(localStorage.getItem('pedidosflash_usuarios_cache') || '{}');
    const localGuardado = JSON.parse(localStorage.getItem('pedidosflash_usuario') || 'null');
    const usuarioCache = cacheUsuarios[telLimpio] || (localGuardado && localGuardado.telefono === telLimpio ? localGuardado : null);

    if (usuarioCache && usuarioCache.pin === pin) {
      guardarYAplicarSesion(usuarioCache);
      if (typeof mostrarToast === 'function') mostrarToast(`¡Bienvenido de nuevo, ${usuarioCache.nombre || 'Cliente'}!`, "Acceso Instantáneo ⚡", "success");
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
      if (typeof mostrarToast === 'function') mostrarToast("Usuario no encontrado. Crea tu cuenta", "No registrado", "error");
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
      if (typeof mostrarToast === 'function') mostrarToast("PIN incorrecto. Intenta nuevamente.", "Error de clave", "error");
      return;
    }

    guardarYAplicarSesion(user);
    if (typeof mostrarToast === 'function') mostrarToast(`¡Bienvenido de nuevo, ${user.nombre || 'Cliente'}!`, "Sesión Iniciada", "success");
  } catch (err) {
    console.warn("Error conectando con PocketBase:", err);
    if (typeof mostrarToast === 'function') mostrarToast("No se pudo conectar con PocketBase. Verifica que esté encendido.", "Error de red", "error");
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
    if (typeof mostrarToast === 'function') mostrarToast("Acepta los Términos de Servicio y Privacidad para continuar", "Términos", "error");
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
    if (typeof mostrarToast === 'function') mostrarToast("Completa tu nombre, teléfono y PIN de 4 dígitos", "Datos incompletos", "error");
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
      if (typeof mostrarToast === 'function') mostrarToast("Este número ya está registrado. Inicia sesión.", "Cuenta Existente", "error");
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
    if (typeof mostrarToast === 'function') mostrarToast(`¡Bienvenido a Pedidos Flash, ${nombre}!`, "Cuenta Creada", "success");
  } catch (err) {
    console.error("Error en registro PocketBase:", err);
    if (typeof mostrarToast === 'function') mostrarToast("No se pudo guardar la cuenta en PocketBase.", "Error", "error");
  }
}

// ================= INICIALIZACIÓN AUTOMÁTICA AL CARGAR =================
document.addEventListener('DOMContentLoaded', () => {
  try {
    const sesionGuardada = JSON.parse(localStorage.getItem('pedidosflash_usuario') || 'null');
    if (sesionGuardada && sesionGuardada.telefono) {
      guardarYAplicarSesion(sesionGuardada);
    }
  } catch (e) {}

  sincronizarConfigYTarifasDesdePocketBase();
  sincronizarTiendasDesdePocketBase();
  sincronizarCatalogoFlashDesdePocketBase();
});
