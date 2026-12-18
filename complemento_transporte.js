// ================= COMPLEMENTO UI TRANSPORTE FLASH (TEMA OSCURO #1E1B2E) =================
(function () {
  function aplicarEstiloCategoriaDark(categoria) {
    const btnMoto = document.getElementById('btn-cat-moto');
    const btnCarro = document.getElementById('btn-cat-carro');
    const grpMoto = document.getElementById('grupo-tarifas-moto');
    const grpCarro = document.getElementById('grupo-tarifas-carro');

    const clsAct = 'py-2.5 px-3 rounded-xl bg-[#36D1A6] text-[#002117] text-xs font-extrabold flex items-center justify-center gap-1.5 transition';
    const clsInact = 'py-2.5 px-3 rounded-xl bg-[#1E1B2E] text-[#B8B4C8] border border-[#484459] text-xs font-extrabold flex items-center justify-center gap-1.5 transition';

    if (categoria === 'carro') {
      if (btnCarro) btnCarro.className = clsAct;
      if (btnMoto) btnMoto.className = clsInact;
      if (grpMoto) grpMoto.classList.add('hidden');
      if (grpCarro) grpCarro.classList.remove('hidden');
    } else {
      if (btnMoto) btnMoto.className = clsAct;
      if (btnCarro) btnCarro.className = clsInact;
      if (grpCarro) grpCarro.classList.add('hidden');
      if (grpMoto) grpMoto.classList.remove('hidden');
    }
  }

  function aplicarEstiloTarifaDark(clave) {
    document.querySelectorAll('#sec-transporte .btn-tarifa-unidad').forEach(btn => {
      btn.classList.remove('border-2', 'border-[#36D1A6]');
      btn.classList.add('border', 'border-[#484459]');
    });
    const btnSel = document.getElementById('btn-tarifa-' + clave);
    if (btnSel) {
      btnSel.classList.remove('border', 'border-[#484459]');
      btnSel.classList.add('border-2', 'border-[#36D1A6]');
    }
  }

  const origSelCat = window.seleccionarCategoriaVehiculo;
  window.seleccionarCategoriaVehiculo = function (categoria) {
    if (typeof origSelCat === 'function') origSelCat(categoria);
    aplicarEstiloCategoriaDark(categoria);
  };

  const origSelTarifa = window.seleccionarTarifaEspecifica;
  window.seleccionarTarifaEspecifica = function (vehiculo, clave, etiquetaClase) {
    if (typeof origSelTarifa === 'function') origSelTarifa(vehiculo, clave, etiquetaClase);
    aplicarEstiloCategoriaDark(vehiculo);
    aplicarEstiloTarifaDark(clave);
  };

  // Compatibilidad si se llama con 1 solo argumento: seleccionarTarifaEspecifica('moto_corta')
  const origSelTarifaWrapped = window.seleccionarTarifaEspecifica;
  window.seleccionarTarifaEspecifica = function (a, b, c) {
    if (b === undefined && typeof a === 'string') {
      const mapa = {
        moto_corta: ['moto', 'moto_corta', 'Moto Corta / Urbana'],
        moto_media: ['moto', 'moto_media', 'Moto Media / Sectores'],
        moto_salon: ['moto', 'moto_salon', 'Moto Salom / Extensa'],
        carro_corto: ['carro', 'carro_corto', 'Carro Corto / Estándar'],
        carro_salon: ['carro', 'carro_salon', 'Carro Salom / Extensa']
      };
      const cfg = mapa[a] || ['moto', a, a];
      return origSelTarifaWrapped(cfg[0], cfg[1], cfg[2]);
    }
    return origSelTarifaWrapped(a, b, c);
  };
})();
