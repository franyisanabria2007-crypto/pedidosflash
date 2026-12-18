// ================= CATÁLOGO DE PRODUCTOS Y COMERCIOS - PEDIDOS FLASH NIRGUA =================

// ================= NORMALIZADOR DE RUTAS DE IMAGEN A .WEBP =================
function normalizarRutaImagenWebp(ruta, fallback = 'img/logo.webp') {
  if (!ruta || typeof ruta !== 'string') return fallback;
  const limpia = ruta.trim();
  if (!limpia) return fallback;
  // No tocar imágenes inline, blob ni tiles externos de mapas o archivos del backend PocketBase
  if (
    limpia.startsWith('data:') ||
    limpia.startsWith('blob:') ||
    limpia.includes('/api/files/') ||
    limpia.includes('tile.openstreetmap.org') ||
    limpia.includes('mt1.google.com') ||
    limpia.includes('googleusercontent.com')
  ) {
    return limpia;
  }
  const esLocalOGithub =
    limpia.startsWith('img/') ||
    limpia.startsWith('./img/') ||
    limpia.includes('githubusercontent.com') ||
    limpia.includes('github.io') ||
    limpia.includes('github.com') ||
    !/^https?:\/\//i.test(limpia);
  if (!esLocalOGithub) return limpia;
  return limpia.replace(/\.(weed|jfif|jpg|jpeg|png|bmp|gif)(\?.*|#.*)?$/i, '.webp$2');
}
window.normalizarRutaImagenWebp = normalizarRutaImagenWebp;

// COMERCIOS BASE
let infoLocales = {
  moravos: {
    id: 'moravos',
    nombre: 'Moravos Café',
    sub: 'Café, Postres y Merienda • Nirgua',
    logo: 'img/moravos.webp',
    portada: 'img/moravos.webp',
    tiempo: '15-20 min',
    tarifa: '$1.00',
    horario: 'Abierto',
    categoriaComida: 'cafe',
    porcentajeComision: 8
  }
};

let productosDinamicosTiendas = {};

// CATÁLOGO BASE COMPLETO PEDIDOS FLASH
const productos = {
  viveres: [
    // --- HARINAS ---
    { id: 'v_harina_bellini', nombre: 'Harina de Maíz Bellini 1kg', precioBase: 0.75, imagen: 'img/v_harina_bellini.webp', sub: 'harinas' },
    { id: 'v_harina_belen', nombre: 'Harina de Maíz Belén 1kg', precioBase: 0.99, imagen: 'img/v_harina_belen.webp', sub: 'harinas' },
    { id: 'v_harina_pan_mezcla', nombre: 'Harina PAN Mezcla Maíz y Arroz 1kg', precioBase: 1.28, imagen: 'img/v_harina_pan_mezcla.webp', sub: 'harinas' },
    { id: 'v_harina_pan_blanca', nombre: 'Harina PAN Maíz Blanco 1kg', precioBase: 1.17, imagen: 'img/v_harina_pan_blanca.webp', badge: 'MÁS VENDIDA', sub: 'harinas' },
    { id: 'v_harina_pan_amarilla', nombre: 'Harina de Maíz Amarillo 1kg', precioBase: 1.28, imagen: 'img/v_harina_pan_amarilla.webp', sub: 'harinas' },
    { id: 'v_harina_juana', nombre: 'Harina de Maíz Juana 1kg', precioBase: 1.12, imagen: 'img/v_harina_juana.webp', sub: 'harinas' },
    { id: 'v_harina_fina', nombre: 'Harina Fina 1kg', precioBase: 0.89, imagen: 'img/v_harina_fina.webp', sub: 'harinas' },
    { id: 'v_harina_emilia', nombre: 'Harina de Maíz Doña Emilia 1kg', precioBase: 1.40, imagen: 'img/v_harina_emilia.webp', sub: 'harinas' },
    { id: 'v_trigo_domaria', nombre: 'Harina de Trigo Leudante Doña María 1kg', precioBase: 0.94, imagen: 'img/v_trigo_domaria.webp', sub: 'harinas' },
    { id: 'v_trigo_mary_leu', nombre: 'Harina de Trigo Leudante Mary 900g', precioBase: 1.35, imagen: 'img/v_trigo_mary_leu.webp', sub: 'harinas' },
    { id: 'v_trigo_mary_tu', nombre: 'Harina de Trigo Todo Uso Mary 900g', precioBase: 1.24, imagen: 'img/v_trigo_mary_tu.webp', sub: 'harinas' },
    { id: 'v_trigo_dulcemar', nombre: 'Harina de Trigo Leudante Dulce Mar 1kg', precioBase: 1.12, imagen: 'img/v_trigo_dulcemar.webp', sub: 'harinas' },
    { id: 'v_levadura_gloripan', nombre: 'Levadura Gloripan 500g', precioBase: 3.75, imagen: 'img/v_levadura_gloripan.webp', sub: 'harinas' },
    { id: 'v_trigo_aveiro_kg', nombre: 'Harina de Trigo Aveiro (kg)', precioBase: 1.00, imagen: 'img/v_trigo_aveiro_kg.webp', sub: 'harinas' },
    { id: 'v_harina_blancaflor_1kg', nombre: 'Harina Blancaflor Leudante 1kg', precioBase: 1.22, imagen: 'img/v_harina_blancaflor_1kg.webp', sub: 'harinas' },
    { id: 'v_harina_venemar_1kg', nombre: 'Harina Venemar 1kg', precioBase: 1.21, imagen: 'img/v_harina_venemar_1kg.webp', sub: 'harinas' },
    { id: 'v_harina_kaly_1kg', nombre: 'Harina Kaly Premium 1kg', precioBase: 1.10, imagen: 'img/v_harina_kaly_1kg.webp', sub: 'harinas' },
    { id: 'v_harina_mary_trigo_1kg', nombre: 'Harina Mary Trigo 1kg', precioBase: 1.08, imagen: 'img/v_harina_mary_trigo_1kg.webp', sub: 'harinas' },
    { id: 'v_harina_masia_1kg', nombre: 'Harina Masía 1kg', precioBase: 1.02, imagen: 'img/v_harina_masia_1kg.webp', sub: 'harinas' },
    { id: 'v_harina_lalucha_1kg', nombre: 'Harina La Lucha 1kg', precioBase: 0.97, imagen: 'img/v_harina_lalucha_1kg.webp', sub: 'harinas' },
    { id: 'v_harina_pampa_blanca_1kg', nombre: 'Harina La Pampa Blanca 1kg', precioBase: 0.92, imagen: 'img/v_harina_pampa_blanca_1kg.webp', sub: 'harinas' },
    { id: 'v_harina_pampa_leu_500g', nombre: 'Harina Pampa Leudante 500g', precioBase: 0.84, imagen: 'img/v_harina_pampa_leu_500g.webp', sub: 'harinas' },

    // --- PASTAS ---
    { id: 'v_pasta_primavera', nombre: 'Pasta Primavera Larga 1kg', precioBase: 0.78, imagen: 'img/v_pasta_primavera.webp', sub: 'pastas' },
    { id: 'v_pasta_veneciana', nombre: 'Pasta Veneciana Corta 1kg', precioBase: 1.32, imagen: 'img/v_pasta_veneciana.webp', sub: 'pastas' },
    { id: 'v_pasta_mary_larga', nombre: 'Pasta Mary Larga 1kg', precioBase: 1.40, imagen: 'img/v_pasta_mary_larga.webp', sub: 'pastas' },
    { id: 'v_pasta_esp_500g', nombre: 'Pasta Especial Larga 500g', precioBase: 0.77, imagen: 'img/v_pasta_esp_500g.webp', sub: 'pastas' },
    { id: 'v_pasta_esp_l_1kg', nombre: 'Pasta Especial Larga 1kg', precioBase: 1.27, imagen: 'img/v_pasta_esp_l_1kg.webp', sub: 'pastas' },
    { id: 'v_pasta_esp_c_1kg', nombre: 'Pasta Especial Corta 1kg', precioBase: 1.95, imagen: 'img/v_pasta_esp_c_1kg.webp', sub: 'pastas' },
    { id: 'v_pasta_horiz_l', nombre: 'Pasta Larga Horizonte 1kg', precioBase: 1.10, imagen: 'img/v_pasta_horiz_l.webp', sub: 'pastas' },
    { id: 'v_pasta_horiz_c', nombre: 'Pasta Corta Horizonte 1kg', precioBase: 1.98, imagen: 'img/v_pasta_horiz_c.webp', sub: 'pastas' },
    { id: 'v_pasta_allegri_l', nombre: 'Pasta Larga Allegri 1kg', precioBase: 1.50, imagen: 'img/v_pasta_allegri_l.webp', sub: 'pastas' },
    { id: 'v_pasta_allegri_c', nombre: 'Pasta Corta Allegri 1kg', precioBase: 1.58, imagen: 'img/v_pasta_allegri_c.webp', sub: 'pastas' },
    { id: 'v_pasta_sindoni_l', nombre: 'Pasta Larga Sindoni 1kg', precioBase: 1.34, imagen: 'img/v_pasta_sindoni_l.webp', sub: 'pastas' },
    { id: 'v_pasta_sindoni_c', nombre: 'Pasta Corta Sindoni 1kg', precioBase: 1.34, imagen: 'img/v_pasta_sindoni_c.webp', sub: 'pastas' },
    { id: 'v_pasta_sindoni_500g', nombre: 'Pasta Corta Sindoni 500g', precioBase: 0.72, imagen: 'img/v_pasta_sindoni_500g.webp', sub: 'pastas' },
    { id: 'v_pasata_sindoni', nombre: 'Pasata Sindoni 480g', precioBase: 2.24, imagen: 'img/v_pasata_sindoni.webp', sub: 'pastas' },
    { id: 'v_pasta_oba_500g', nombre: 'Pasta Larga Oba 500g', precioBase: 0.77, imagen: 'img/v_pasta_oba_500g.webp', sub: 'pastas' },
    { id: 'v_pasta_huevo_esp', nombre: 'Pasta al Huevo Especial 500g / 1kg', precioBase: 3.74, imagen: 'img/v_pasta_huevo_esp.webp', sub: 'pastas' },
    { id: 'v_capri_pasticho_500g', nombre: 'Capri Pasticho 500g', precioBase: 1.81, imagen: 'img/v_capri_pasticho_500g.webp', sub: 'pastas' },
    { id: 'v_capri_nido_500g', nombre: 'Capri Especialidad / Nido 500g', precioBase: 1.75, imagen: 'img/v_capri_nido_500g.webp', sub: 'pastas' },
    { id: 'v_capri_conchita_500g', nombre: 'Capri Conchita / Corta 500g', precioBase: 1.73, imagen: 'img/v_capri_conchita_500g.webp', sub: 'pastas' },
    { id: 'v_pasta_horiz_500g', nombre: 'Pasta Horizonte / Especial Corta 500g', precioBase: 1.98, imagen: 'img/v_pasta_horiz_500g.webp', sub: 'pastas' },
    { id: 'v_dudomi_instantanea', nombre: 'Dudomi Pasta Instantánea Empaque', precioBase: 1.37, imagen: 'img/v_dudomi_instantanea.webp', sub: 'pastas' },
    { id: 'v_pastas_ronco', nombre: 'Pastas Ronco (Vermicelli / Linguini)', precioBase: 1.45, imagen: 'img/v_pastas_ronco.webp', sub: 'pastas' },
    { id: 'v_sopas_instantaneas_fideos', nombre: 'Sopas Instantáneas Fideos', precioBase: 1.25, imagen: 'img/v_sopas_instantaneas_fideos.webp', sub: 'pastas' },

    // --- GRANOS, ARROZ, AZÚCAR, SEMILLAS, COTUFAS Y SAL ---
    { id: 'v_arroz_delicia', nombre: 'Arroz Delicia 1kg', precioBase: 0.96, imagen: 'img/v_arroz_delicia.webp', sub: 'granos' },
    { id: 'v_arroz_mary_trad', nombre: 'Arroz Blanco Mary Tradicional 1kg', precioBase: 0.95, imagen: 'img/v_arroz_mary_trad.webp', sub: 'granos' },
    { id: 'v_arroz_mary_sup', nombre: 'Arroz Blanco Mary Superior 1kg', precioBase: 1.02, imagen: 'img/v_arroz_mary_sup.webp', sub: 'granos' },
    { id: 'v_arroz_mary_prem', nombre: 'Arroz Blanco Mary Premium 1kg', precioBase: 1.08, imagen: 'img/v_arroz_mary_prem.webp', sub: 'granos' },
    { id: 'v_arroz_mary_esm', nombre: 'Arroz Blanco Mary Esmeralda 1kg', precioBase: 1.19, imagen: 'img/v_arroz_mary_esm.webp', badge: 'TOP', sub: 'granos' },
    { id: 'v_arroz_llano_verde', nombre: 'Arroz Llano Verde 1kg', precioBase: 0.96, imagen: 'img/v_arroz_llano_verde.webp', sub: 'granos' },
    { id: 'v_arroz_molienda', nombre: 'Arroz La Molienda 1kg', precioBase: 0.90, imagen: 'img/v_arroz_molienda.webp', sub: 'granos' },
    { id: 'v_arroz_emilia', nombre: 'Arroz Doña Emilia 1kg', precioBase: 0.96, imagen: 'img/v_arroz_emilia.webp', sub: 'granos' },
    { id: 'v_arroz_esp_horizonte_1kg', nombre: 'Arroz Especial / Horizonte 1kg', precioBase: 1.62, imagen: 'img/v_arroz_esp_horizonte_1kg.webp', sub: 'granos' },
    { id: 'v_arroz_mary_sancarlos_1kg', nombre: 'Arroz Mary / San Carlos Azúcar 1kg', precioBase: 1.54, imagen: 'img/v_arroz_mary_sancarlos_1kg.webp', sub: 'granos' },
    { id: 'v_arroz_santoni_zafiro_1kg', nombre: 'Arroz Santoni Zafiro 1kg', precioBase: 1.15, imagen: 'img/v_arroz_santoni_zafiro_1kg.webp', sub: 'granos' },
    { id: 'v_arroz_mimasa_1kg', nombre: 'Arroz Mi Masa 1kg', precioBase: 1.01, imagen: 'img/v_arroz_mimasa_1kg.webp', sub: 'granos' },
    { id: 'v_arroz_aurora_1kg', nombre: 'Arroz Aurora / Amanecer 1kg', precioBase: 0.99, imagen: 'img/v_arroz_aurora_1kg.webp', sub: 'granos' },
    { id: 'v_arroz_santoni_exc_1kg', nombre: 'Arroz Santoni Excelente 1kg', precioBase: 0.98, imagen: 'img/v_arroz_santoni_exc_1kg.webp', sub: 'granos' },
    { id: 'v_arroz_yamari_1kg', nombre: 'Arroz Yamari / Kaly 1kg', precioBase: 0.97, imagen: 'img/v_arroz_yamari_1kg.webp', sub: 'granos' },
    { id: 'v_arroz_aguablanca_1kg', nombre: 'Arroz Agua Blanca 1kg', precioBase: 0.92, imagen: 'img/v_arroz_aguablanca_1kg.webp', sub: 'granos' },
    { id: 'v_azucar_miangel', nombre: 'Azúcar Mi Ángel 1kg', precioBase: 1.03, imagen: 'img/v_azucar_miangel.webp', sub: 'granos' },
    { id: 'v_azucar_montalban', nombre: 'Azúcar Montalbán 1kg', precioBase: 1.40, imagen: 'img/v_azucar_montalban.webp', sub: 'granos' },
    { id: 'v_azucar_konfit', nombre: 'Azúcar Blanca Konfit 1kg', precioBase: 1.39, imagen: 'img/v_azucar_konfit.webp', sub: 'granos' },
    { id: 'v_azucar_sonora', nombre: 'Azúcar Blanca Sonora 1kg', precioBase: 1.10, imagen: 'img/v_azucar_sonora.webp', sub: 'granos' },
    { id: 'v_azucar_batur_1kg', nombre: 'Azúcar Batur 1kg', precioBase: 1.29, imagen: 'img/v_azucar_batur_1kg.webp', sub: 'granos' },
    { id: 'v_azucar_conquista_1kg', nombre: 'Azúcar La Conquista 1kg', precioBase: 0.83, imagen: 'img/v_azucar_conquista_1kg.webp', sub: 'granos' },
    { id: 'v_sal_prosanca_1kg', nombre: 'Sal Blanca Refinada Prosanca 1kg', precioBase: 0.19, imagen: 'img/v_sal_prosanca_1kg.webp', sub: 'granos' },
    { id: 'v_sal_bahia_500g', nombre: 'Sal Bahía Pote 500g', precioBase: 2.41, imagen: 'img/v_sal_bahia_500g.webp', sub: 'granos' },
    { id: 'v_sal_mia_1kg', nombre: 'Sal Mía Paquete 1kg', precioBase: 0.58, imagen: 'img/v_sal_mia_1kg.webp', sub: 'granos' },
    { id: 'v_sal_mesa_ensal', nombre: 'Sal de Mesa (Ensal / Sal Marina)', precioBase: 0.65, imagen: 'img/v_sal_mesa_ensal.webp', sub: 'granos' },
    { id: 'v_arvejas_maizalito', nombre: 'Arvejas Verdes Maizalito 400g', precioBase: 0.89, imagen: 'img/v_arvejas_maizalito.webp', sub: 'granos' },
    { id: 'v_lentejas_maizalito', nombre: 'Lentejas Maizalito 400g', precioBase: 1.13, imagen: 'img/v_lentejas_maizalito.webp', sub: 'granos' },
    { id: 'v_caraotas_m_400g', nombre: 'Caraotas Negras Maizalito 400g', precioBase: 0.96, imagen: 'img/v_caraotas_m_400g.webp', sub: 'granos' },
    { id: 'v_caraotas_m_900g', nombre: 'Caraotas Negras Maizalito 900g', precioBase: 2.14, imagen: 'img/v_caraotas_m_900g.webp', sub: 'granos' },
    { id: 'v_maiz_cotufa_m', nombre: 'Maíz para Cotufas Maizalito 400g', precioBase: 0.91, imagen: 'img/v_maiz_cotufa_m.webp', sub: 'granos' },
    { id: 'v_pantera_chia_454g', nombre: 'Pantera Chía 454g (1 lb)', precioBase: 7.87, imagen: 'img/v_pantera_chia_454g.webp', sub: 'granos' },
    { id: 'v_pantera_quinoa_454g', nombre: 'Pantera Quinoa 454g', precioBase: 6.59, imagen: 'img/v_pantera_quinoa_454g.webp', sub: 'granos' },
    { id: 'v_pantera_linaza_454g', nombre: 'Pantera Linaza 454g', precioBase: 3.39, imagen: 'img/v_pantera_linaza_454g.webp', sub: 'granos' },
    { id: 'v_pantera_caraota_blanca_454g', nombre: 'Pantera Caraota Blanca 454g', precioBase: 1.53, imagen: 'img/v_pantera_caraota_blanca_454g.webp', sub: 'granos' },
    { id: 'v_pantera_caraota_negra_900g', nombre: 'Pantera Caraota Negra 900g', precioBase: 3.06, imagen: 'img/v_pantera_caraota_negra_900g.webp', sub: 'granos' },
    { id: 'v_vicone_lentejas_caraota', nombre: 'Vicone Lentejas / Caraota 400g / 1kg', precioBase: 2.92, imagen: 'img/v_vicone_lentejas_caraota.webp', sub: 'granos' },
    { id: 'v_pantera_caraota_roja_454g', nombre: 'Pantera Caraota Roja 454g', precioBase: 2.70, imagen: 'img/v_pantera_caraota_roja_454g.webp', sub: 'granos' },
    { id: 'v_caraotas_negras_pantera_1kg', nombre: 'Caraotas Negras Pantera 1kg / Paquete', precioBase: 2.62, imagen: 'img/v_caraotas_negras_pantera_1kg.webp', sub: 'granos' },
    { id: 'v_caraotas_negras_granel_1kg', nombre: 'Caraotas Negras Granel 1kg', precioBase: 2.33, imagen: 'img/v_caraotas_negras_granel_1kg.webp', sub: 'granos' },
    { id: 'v_cotufa_pantera_500g', nombre: 'Pantera / Mary Cotufa Maíz 500g', precioBase: 1.95, imagen: 'img/v_cotufa_pantera_500g.webp', sub: 'granos' },
    { id: 'v_amanecer_lentejas_400g', nombre: 'Amanecer Lentejas 400g', precioBase: 1.48, imagen: 'img/v_amanecer_lentejas_400g.webp', sub: 'granos' },
    { id: 'v_mary_arveja_cotufa_400g', nombre: 'Mary / Arveja Maíz Cotufa 400g', precioBase: 1.46, imagen: 'img/v_mary_arveja_cotufa_400g.webp', sub: 'granos' },
    { id: 'v_amanecer_arvejas_400g', nombre: 'Amanecer Arvejas 400g', precioBase: 1.39, imagen: 'img/v_amanecer_arvejas_400g.webp', sub: 'granos' },
    { id: 'v_aurora_cotufa_400g', nombre: 'Aurora / Amanecer Maíz Cotufa 400g', precioBase: 1.35, imagen: 'img/v_aurora_cotufa_400g.webp', sub: 'granos' },
    { id: 'v_granos_amanecer_400g', nombre: 'Granos Amanecer (Verdes / Rojos) 400g', precioBase: 1.18, imagen: 'img/v_granos_amanecer_400g.webp', sub: 'granos' },

    // --- LÁCTEOS, ACEITES, ENLATADOS, HUEVOS Y CAFÉ ---
    { id: 'v_crema_arroz_polly', nombre: 'Crema de Arroz Polly Bolsa 450g', precioBase: 2.37, imagen: 'img/v_crema_arroz_polly.webp', sub: 'lacteos' },
    { id: 'v_villa_lactea_400g', nombre: 'Alimento en Polvo Villa Láctea 400g', precioBase: 2.67, imagen: 'img/v_villa_lactea_400g.webp', sub: 'lacteos' },
    { id: 'v_lactovisoy_200g', nombre: 'Lactovisoy Sachet 200g', precioBase: 11.98, imagen: 'img/v_lactovisoy_200g.webp', sub: 'lacteos' },
    { id: 'v_lactovisoy_500g', nombre: 'Lactovisoy Sobre 500g', precioBase: 3.33, imagen: 'img/v_lactovisoy_500g.webp', sub: 'lacteos' },
    { id: 'v_cerelac_400g', nombre: 'Cerelac 400g', precioBase: 4.47, imagen: 'img/v_cerelac_400g.webp', sub: 'lacteos' },
    { id: 'v_cerelac_900g', nombre: 'Cerelac 900g', precioBase: 8.84, imagen: 'img/v_cerelac_900g.webp', sub: 'lacteos' },
    { id: 'v_nestum_trigo_miel', nombre: 'Nestum Trigo y Miel 225g', precioBase: 2.96, imagen: 'img/v_nestum_trigo_miel.webp', sub: 'lacteos' },
    { id: 'v_nestum_3cereales', nombre: 'Nestum 3 Cereales 225g', precioBase: 2.96, imagen: 'img/v_nestum_3cereales.webp', sub: 'lacteos' },
    { id: 'v_nestum_arroz', nombre: 'Nestum de Arroz 225g', precioBase: 2.96, imagen: 'img/v_nestum_arroz.webp', sub: 'lacteos' },
    { id: 'v_nestum_maiz', nombre: 'Nestum Hierro Maíz 225g', precioBase: 2.96, imagen: 'img/v_nestum_maiz.webp', sub: 'lacteos' },
    { id: 'v_toddy_100g', nombre: 'Toddy Bolsa 100g', precioBase: 1.38, imagen: 'img/v_toddy_100g.webp', sub: 'lacteos' },
    { id: 'v_toddy_200g', nombre: 'Toddy 200g', precioBase: 2.59, imagen: 'img/v_toddy_200g.webp', sub: 'lacteos' },
    { id: 'v_toddy_400g', nombre: 'Toddy 400g', precioBase: 4.94, imagen: 'img/v_toddy_400g.webp', sub: 'lacteos' },
    { id: 'v_leche_campesina_800g', nombre: 'Leche Campesina 800g', precioBase: 8.85, imagen: 'img/v_leche_campesina_800g.webp', sub: 'lacteos' },
    { id: 'v_induleche_360g', nombre: 'Leche en Polvo Induleche 360g', precioBase: 4.00, imagen: 'img/v_induleche_360g.webp', sub: 'lacteos' },
    { id: 'v_campestre_900g', nombre: 'Leche en Polvo Campestre 900g', precioBase: 13.07, imagen: 'img/v_campestre_900g.webp', sub: 'lacteos' },
    { id: 'v_campestre_500g', nombre: 'Leche en Polvo Campestre 500g', precioBase: 4.43, imagen: 'img/v_campestre_500g.webp', sub: 'lacteos' },
    { id: 'v_campina_desc_900g', nombre: 'La Campiña Leche en Polvo Descremada 900g', precioBase: 14.21, imagen: 'img/v_campina_desc_900g.webp', sub: 'lacteos' },
    { id: 'v_campina_entera_1kg', nombre: 'La Campiña Leche en Polvo Entera 1kg', precioBase: 14.07, imagen: 'img/v_campina_entera_1kg.webp', sub: 'lacteos' },
    { id: 'v_campina_400g', nombre: 'La Campiña Leche en Polvo 400g', precioBase: 7.82, imagen: 'img/v_campina_400g.webp', sub: 'lacteos' },
    { id: 'v_campina_200g', nombre: 'La Campiña Leche en Polvo 200g', precioBase: 3.71, imagen: 'img/v_campina_200g.webp', sub: 'lacteos' },
    { id: 'v_campina_125g', nombre: 'La Campiña Leche en Polvo 125g', precioBase: 2.47, imagen: 'img/v_campina_125g.webp', sub: 'lacteos' },
    { id: 'v_parmalat_400g', nombre: 'Parmalat Max Multi Nutri 400g', precioBase: 5.50, imagen: 'img/v_parmalat_400g.webp', sub: 'lacteos' },
    { id: 'v_purisima_crema_500g', nombre: 'Purísima Crema de Leche 500g', precioBase: 5.34, imagen: 'img/v_purisima_crema_500g.webp', sub: 'lacteos' },
    { id: 'v_purisima_crema_250g', nombre: 'Purísima Crema de Leche 250g', precioBase: 3.23, imagen: 'img/v_purisima_crema_250g.webp', sub: 'lacteos' },
    { id: 'v_crema_suero_500ml', nombre: 'Crema de Leche / Suero Especial 500ml', precioBase: 3.95, imagen: 'img/v_crema_suero_500ml.webp', sub: 'lacteos' },
    { id: 'v_chaja_yogurt_500g', nombre: 'Chajá Lácteo / Yogurt Pote Grande 500g', precioBase: 3.68, imagen: 'img/v_chaja_yogurt_500g.webp', sub: 'lacteos' },
    { id: 'v_chaja_yogurt_250g', nombre: 'Chajá / Lácteo Pote Mediano 250g', precioBase: 2.22, imagen: 'img/v_chaja_yogurt_250g.webp', sub: 'lacteos' },
    { id: 'v_natilla_artesanal', nombre: 'Natilla Artesanal Pote', precioBase: 3.59, imagen: 'img/v_natilla_artesanal.webp', sub: 'lacteos' },
    { id: 'v_suero_tradicional_500ml', nombre: 'Suero Lácteo Tradicional Botella 500ml', precioBase: 1.71, imagen: 'img/v_suero_tradicional_500ml.webp', sub: 'lacteos' },
    { id: 'v_tigo_crema_culinaria', nombre: 'Tigo Crema Culinaria / Bebida Envase', precioBase: 1.32, imagen: 'img/v_tigo_crema_culinaria.webp', sub: 'lacteos' },
    { id: 'v_carton_huevos_15', nombre: 'Cartón de Huevos (1/2 Cartón - 15 Und)', precioBase: 2.81, imagen: 'img/v_carton_huevos_15.webp', sub: 'lacteos' },
    { id: 'v_cafe_amanecer_lata', nombre: 'Café Amanecer Molido (Lata Sellada)', precioBase: 6.68, imagen: 'img/v_cafe_amanecer_lata.webp', sub: 'lacteos' },
    { id: 'v_cafe_amanecer_gourmet', nombre: 'Café Amanecer Gourmet 250g / 500g', precioBase: 2.69, imagen: 'img/v_cafe_amanecer_gourmet.webp', sub: 'lacteos' },
    { id: 'v_maizoritos_cereales', nombre: 'Maizoritos Cereales Hojuelas', precioBase: 2.85, imagen: 'img/v_maizoritos_cereales.webp', sub: 'lacteos' },
    { id: 'v_sardina_aceite', nombre: 'Sardina Misión Mar Aceite', precioBase: 0.55, imagen: 'img/v_sardina_aceite.webp', sub: 'lacteos' },
    { id: 'v_sardina_tomate', nombre: 'Sardina Misión Mar Tomate', precioBase: 0.56, imagen: 'img/v_sardina_tomate.webp', sub: 'lacteos' },
    { id: 'v_sardinas_pacific_170g', nombre: 'Sardinas Tomate Pacific 170g Lata', precioBase: 1.12, imagen: 'img/v_sardinas_pacific_170g.webp', sub: 'lacteos' },
    { id: 'v_atun_margarita_140g', nombre: 'Atún en Aceite Margarita 140g', precioBase: 2.09, imagen: 'img/v_atun_margarita_140g.webp', sub: 'lacteos' },
    { id: 'v_atun_marguajira', nombre: 'Atún Marguajira', precioBase: 0.94, imagen: 'img/v_atun_marguajira.webp', sub: 'lacteos' },
    { id: 'v_atun_lobo_175g', nombre: 'Atún Lobo de Mar 175g', precioBase: 1.09, imagen: 'img/v_atun_lobo_175g.webp', sub: 'lacteos' },
    { id: 'v_atun_eveba_oliva_170g', nombre: 'Atún Eveba Aceite de Oliva 170g Lata', precioBase: 3.78, imagen: 'img/v_atun_eveba_oliva_170g.webp', sub: 'lacteos' },
    { id: 'v_atun_eveba_oliva_140g', nombre: 'Atún Eveba Aceite de Oliva 140g Lata', precioBase: 3.37, imagen: 'img/v_atun_eveba_oliva_140g.webp', sub: 'lacteos' },
    { id: 'v_atun_eveba_natural_170g', nombre: 'Atún Sólido al Natural Eveba 170g Lata', precioBase: 3.21, imagen: 'img/v_atun_eveba_natural_170g.webp', sub: 'lacteos' },
    { id: 'v_ensalada_eveba_calif_170g', nombre: 'Ensalada de Atún Eveba Californiana 170g', precioBase: 3.14, imagen: 'img/v_ensalada_eveba_calif_170g.webp', sub: 'lacteos' },
    { id: 'v_atun_eveba_aceite_170g', nombre: 'Atún Sólido en Aceite Eveba 170g Lata', precioBase: 3.00, imagen: 'img/v_atun_eveba_aceite_170g.webp', sub: 'lacteos' },
    { id: 'v_ensalada_eveba_medit_170g', nombre: 'Ensalada de Atún Eveba Mediterránea 170g', precioBase: 2.99, imagen: 'img/v_ensalada_eveba_medit_170g.webp', sub: 'lacteos' },
    { id: 'v_atun_eveba_aceite_140g', nombre: 'Atún Sólido en Aceite Eveba 140g Lata', precioBase: 2.50, imagen: 'img/v_atun_eveba_aceite_140g.webp', sub: 'lacteos' },
    { id: 'v_atun_eveba_natural_140g', nombre: 'Atún al Natural Eveba 140g Lata', precioBase: 1.89, imagen: 'img/v_atun_eveba_natural_140g.webp', sub: 'lacteos' },
    { id: 'v_diablito_115g', nombre: 'Diablito Underwood 115g', precioBase: 2.35, imagen: 'img/v_diablito_115g.webp', sub: 'lacteos' },
    { id: 'v_diablito_54g', nombre: 'Diablito Underwood 54g', precioBase: 1.25, imagen: 'img/v_diablito_54g.webp', sub: 'lacteos' },
    { id: 'v_jamon_endiablado_plumrose_110g', nombre: 'Jamón Endiablado Plumrose 110g Lata', precioBase: 2.05, imagen: 'img/v_jamon_endiablado_plumrose_110g.webp', sub: 'lacteos' },
    { id: 'v_twisty_keso_200g', nombre: 'Twisty Keso 200g', precioBase: 2.19, imagen: 'img/v_twisty_keso_200g.webp', sub: 'lacteos' },
    { id: 'v_dalvito_200g', nombre: 'Dalvito 200g', precioBase: 2.56, imagen: 'img/v_dalvito_200g.webp', sub: 'lacteos' },
    { id: 'v_margarina_delicia_500g', nombre: 'Margarina Delicia (500g)', precioBase: 0.73, imagen: 'img/v_margarina_delicia_500g.webp', sub: 'lacteos' },
    { id: 'v_margarina_deline_250g', nombre: 'Margarina Deline 250g', precioBase: 0.85, imagen: 'img/v_margarina_deline_250g.webp', sub: 'lacteos' },
    { id: 'v_margarina_albeca_400g', nombre: 'Margarina La Rendidora Albeca 400g', precioBase: 1.73, imagen: 'img/v_margarina_albeca_400g.webp', sub: 'lacteos' },
    { id: 'v_aceite_oriental_760ml', nombre: 'Aceite Oriental 760ml', precioBase: 2.18, imagen: 'img/v_aceite_oriental_760ml.webp', sub: 'lacteos' },
    { id: 'v_aceite_palma_800ml', nombre: 'Aceite Oleo Gold de Palma 800ml', precioBase: 2.28, imagen: 'img/v_aceite_palma_800ml.webp', sub: 'lacteos' },
    { id: 'v_aceite_soya_900ml', nombre: 'Aceite Brasilero Soya 900ml', precioBase: 2.18, imagen: 'img/v_aceite_soya_900ml.webp', sub: 'lacteos' },
    { id: 'v_aceite_oliva_500ml', nombre: 'Aceite de Oliva Puro 500ml', precioBase: 6.67, imagen: 'img/v_aceite_oliva_500ml.webp', sub: 'lacteos' },
    { id: 'v_aceite_mixto_430ml', nombre: 'Aceite Mixto 430ml', precioBase: 0.96, imagen: 'img/v_aceite_mixto_430ml.webp', sub: 'lacteos' },
    { id: 'v_mazeite_1l', nombre: 'Aceite Mazeite 1L', precioBase: 5.28, imagen: 'img/v_mazeite_1l.webp', badge: 'PROMO', sub: 'lacteos' },
    { id: 'v_aceite_vatel_1l', nombre: 'Aceite Vatel (Soya / Girasol / Maíz) 1L', precioBase: 3.71, imagen: 'img/v_aceite_vatel_1l.webp', sub: 'lacteos' },
    { id: 'v_aceite_coco_250ml', nombre: 'Aceite de Coco Puro Botella 250ml', precioBase: 2.68, imagen: 'img/v_aceite_coco_250ml.webp', sub: 'lacteos' },
    { id: 'v_aceite_ideal_850ml', nombre: 'Aceite Ideal 850ml', precioBase: 1.14, imagen: 'img/v_aceite_ideal_850ml.webp', sub: 'lacteos' },
    { id: 'v_aceite_amanecer_828ml', nombre: 'Aceite Amanecer 828ml', precioBase: 3.11, imagen: 'img/v_aceite_amanecer_828ml.webp', sub: 'lacteos' },
    { id: 'v_aceite_ideal_1l', nombre: 'Aceite Ideal 1 Litro', precioBase: 1.93, imagen: 'img/v_aceite_ideal_1l.webp', sub: 'lacteos' },
    { id: 'v_aceite_ideal_430ml', nombre: 'Aceite Ideal 430ml', precioBase: 1.65, imagen: 'img/v_aceite_ideal_430ml.webp', sub: 'lacteos' },

    // --- NUEVOS PRODUCTOS CATÁLOGO UNIFICADO (+$0.18 INCLUIDO) ---
    { id: 'v_ex_arroz_amanecer', nombre: 'Arroz Amanecer', precioBase: 0.34, imagen: 'img/v_ex_arroz_amanecer.webp', sub: 'granos' },
    { id: 'v_ex_arroz_amanecer_2', nombre: 'Arroz Amanecer', precioBase: 0.99, imagen: 'img/v_ex_arroz_amanecer_2.webp', sub: 'granos' },
    { id: 'v_ex_arroz_aurora', nombre: 'Arroz Aurora', precioBase: 0.34, imagen: 'img/v_ex_arroz_aurora.webp', sub: 'granos' },
    { id: 'v_ex_arroz_aurora_2', nombre: 'Arroz Aurora', precioBase: 0.99, imagen: 'img/v_ex_arroz_aurora_2.webp', sub: 'granos' },
    { id: 'v_ex_arroz_kaly', nombre: 'Arroz Kaly', precioBase: 0.32, imagen: 'img/v_ex_arroz_kaly.webp', sub: 'granos' },
    { id: 'v_ex_arroz_kaly_2', nombre: 'Arroz Kaly', precioBase: 0.97, imagen: 'img/v_ex_arroz_kaly_2.webp', sub: 'granos' },
    { id: 'v_ex_arroz_mary', nombre: 'Arroz Mary', precioBase: 0.84, imagen: 'img/v_ex_arroz_mary.webp', sub: 'granos' },
    { id: 'v_ex_arroz_mary_2', nombre: 'Arroz Mary', precioBase: 1.54, imagen: 'img/v_ex_arroz_mary_2.webp', sub: 'granos' },
    { id: 'v_ex_arroz_masia_amarillo', nombre: 'Arroz Masía Amarillo', precioBase: 0.95, imagen: 'img/v_ex_arroz_masia_amarillo.webp', sub: 'granos' },
    { id: 'v_ex_arroz_primor_santoni_etiqueta_roja', nombre: 'Arroz Primor / Santoni / Etiqueta roja', precioBase: 0.99, imagen: 'img/v_ex_arroz_primor_santoni_etiqueta_roja.webp', sub: 'granos' },
    { id: 'v_ex_arroz_yamari', nombre: 'Arroz Yamari', precioBase: 0.97, imagen: 'img/v_ex_arroz_yamari.webp', sub: 'granos' },
    { id: 'v_ex_arroz_yara', nombre: 'Arroz Yara', precioBase: 0.32, imagen: 'img/v_ex_arroz_yara.webp', sub: 'granos' },
    { id: 'v_ex_azucar_san_carlos', nombre: 'Azúcar San Carlos', precioBase: 1.54, imagen: 'img/v_ex_azucar_san_carlos.webp', sub: 'granos' },
    { id: 'v_ex_capri_conchitas', nombre: 'Capri Conchitas', precioBase: 1.73, imagen: 'img/v_ex_capri_conchitas.webp', sub: 'pastas' },
    { id: 'v_ex_capri_especialidad', nombre: 'Capri Especialidad', precioBase: 1.75, imagen: 'img/v_ex_capri_especialidad.webp', sub: 'pastas' },
    { id: 'v_ex_capri_especialidad_bebes_arrocitos', nombre: 'Capri Especialidad / Bebés Arrocitos', precioBase: 1.75, imagen: 'img/v_ex_capri_especialidad_bebes_arrocitos.webp', sub: 'pastas' },
    { id: 'v_ex_compotas_heinz_sabores_varios_frasco_d', nombre: 'Compotas Heinz (Sabores varios) (Frasco de vidrio)', precioBase: 1.06, imagen: 'img/v_ex_compotas_heinz_sabores_varios_frasco_d.webp', sub: 'granos' },
    { id: 'v_ex_harina_dona_emilia', nombre: 'Harina Doña Emilia', precioBase: 1.40, imagen: 'img/v_ex_harina_dona_emilia.webp', sub: 'harinas' },
    { id: 'v_ex_harina_juana_roja', nombre: 'Harina Juana (roja)', precioBase: 1.12, imagen: 'img/v_ex_harina_juana_roja.webp', sub: 'harinas' },
    { id: 'v_ex_harina_mary', nombre: 'Harina Mary', precioBase: 1.22, imagen: 'img/v_ex_harina_mary.webp', sub: 'harinas' },
    { id: 'v_ex_harina_p_a_n_amarilla_mezcla', nombre: 'Harina P.A.N. (amarilla / mezcla)', precioBase: 1.28, imagen: 'img/v_ex_harina_p_a_n_amarilla_mezcla.webp', sub: 'harinas' },
    { id: 'v_ex_harina_p_a_n_blanca', nombre: 'Harina P.A.N. (blanca)', precioBase: 1.17, imagen: 'img/v_ex_harina_p_a_n_blanca.webp', sub: 'harinas' },
    { id: 'v_ex_harina_p_a_n_amarilla_mezcla_2', nombre: 'Harina P.A.N. Amarilla / Mezcla', precioBase: 1.28, imagen: 'img/v_ex_harina_p_a_n_amarilla_mezcla_2.webp', sub: 'harinas' },
    { id: 'v_ex_harina_yaracuyana', nombre: 'Harina Yaracuyana', precioBase: 1.45, imagen: 'img/v_ex_harina_yaracuyana.webp', sub: 'harinas' },
    { id: 'v_ex_pampa_harina_leudante_400g', nombre: 'Pampa Harina Leudante 400g', precioBase: 0.84, imagen: 'img/v_ex_pampa_harina_leudante_400g.webp', sub: 'harinas' },
    { id: 'v_ex_pasta_al_huevo', nombre: 'Pasta al Huevo', precioBase: 3.74, imagen: 'img/v_ex_pasta_al_huevo.webp', sub: 'pastas' },
    { id: 'v_ex_pasta_gloria_vermicelli', nombre: 'Pasta Gloria Vermicelli', precioBase: 1.54, imagen: 'img/v_ex_pasta_gloria_vermicelli.webp', sub: 'pastas' },
    { id: 'v_ex_arroz_la_conquista', nombre: 'Arroz La Conquista', precioBase: 0, imagen: 'img/v_ex_arroz_la_conquista.webp', sub: 'granos' },
    { id: 'v_ex_ensal', nombre: 'Ensal', precioBase: 0, imagen: 'img/v_ex_ensal.webp', sub: 'granos' },
    { id: 'v_ex_papelon_en_panelas_empaque_plastico_tr', nombre: 'Papelón en Panelas (Empaque plástico transparente)', precioBase: 0, imagen: 'img/v_ex_papelon_en_panelas_empaque_plastico_tr.webp', sub: 'granos' },
    { id: 'v_ex_pasta_ronco_vermicelli_linguini', nombre: 'Pasta Ronco (Vermicelli / Linguini)', precioBase: 0, imagen: 'img/v_ex_pasta_ronco_vermicelli_linguini.webp', sub: 'pastas' },
    { id: 'v_ex_amanecer_maiz_cotufa', nombre: 'Amanecer Maíz Cotufa', precioBase: 1.35, imagen: 'img/v_ex_amanecer_maiz_cotufa.webp', sub: 'granos' },
    { id: 'v_ex_arveja_400g', nombre: 'Arveja (400g)', precioBase: 1.46, imagen: 'img/v_ex_arveja_400g.webp', sub: 'granos' },
    { id: 'v_ex_arvejas_alverjita', nombre: 'Arvejas / Alverjita', precioBase: 1.46, imagen: 'img/v_ex_arvejas_alverjita.webp', sub: 'granos' },
    { id: 'v_ex_aurora_cotufa', nombre: 'Aurora Cotufa', precioBase: 1.35, imagen: 'img/v_ex_aurora_cotufa.webp', sub: 'granos' },
    { id: 'v_ex_caraotas_amanecer_mary_pantera_aurora_', nombre: 'Caraotas Amanecer / Mary / Pantera / Aurora (Etiqueta 1)', precioBase: 1.39, imagen: 'img/v_ex_caraotas_amanecer_mary_pantera_aurora_.webp', sub: 'granos' },
    { id: 'v_ex_caraotas_negras_granel_500g', nombre: 'Caraotas Negras Granel 500g', precioBase: 1.26, imagen: 'img/v_ex_caraotas_negras_granel_500g.webp', sub: 'granos' },
    { id: 'v_ex_cotufa_granos_etiqueta_izquierda', nombre: 'Cotufa / Granos (etiqueta izquierda)', precioBase: 1.35, imagen: 'img/v_ex_cotufa_granos_etiqueta_izquierda.webp', sub: 'granos' },
    { id: 'v_ex_lentejas_amanecer_mary_pantera', nombre: 'Lentejas Amanecer / Mary / Pantera', precioBase: 1.46, imagen: 'img/v_ex_lentejas_amanecer_mary_pantera.webp', sub: 'granos' },
    { id: 'v_ex_lentejas_detallada', nombre: 'Lentejas Detallada', precioBase: 1.21, imagen: 'img/v_ex_lentejas_detallada.webp', sub: 'granos' },
    { id: 'v_ex_mary_cotufa_400g', nombre: 'Mary Cotufa (400g)', precioBase: 1.45, imagen: 'img/v_ex_mary_cotufa_400g.webp', sub: 'granos' },
    { id: 'v_ex_mary_maiz_cotufa', nombre: 'Mary Maíz Cotufa', precioBase: 1.46, imagen: 'img/v_ex_mary_maiz_cotufa.webp', sub: 'granos' },
    { id: 'v_ex_pantera_cotufa_500g', nombre: 'Pantera Cotufa (500g)', precioBase: 1.95, imagen: 'img/v_ex_pantera_cotufa_500g.webp', sub: 'granos' },
    { id: 'v_ex_pantera_maiz_cotufa', nombre: 'Pantera Maíz Cotufa', precioBase: 0.98, imagen: 'img/v_ex_pantera_maiz_cotufa.webp', sub: 'granos' },
    { id: 'v_ex_vicone_caraota_blanca', nombre: 'Vicone Caraota Blanca', precioBase: 2.92, imagen: 'img/v_ex_vicone_caraota_blanca.webp', sub: 'granos' },
    { id: 'v_ex_vicone_lenteja_400g', nombre: 'Vicone Lenteja 400g', precioBase: 2.91, imagen: 'img/v_ex_vicone_lenteja_400g.webp', sub: 'granos' },
    { id: 'v_ex_ajonjoli', nombre: 'Ajonjolí', precioBase: 0, imagen: 'img/v_ex_ajonjoli.webp', sub: 'granos' },
    { id: 'v_ex_alvarigua_granos', nombre: 'Alvarigua Granos', precioBase: 0, imagen: 'img/v_ex_alvarigua_granos.webp', sub: 'granos' },
    { id: 'v_ex_el_maizalito_quinchoncho', nombre: 'El Maizalito Quinchoncho', precioBase: 0, imagen: 'img/v_ex_el_maizalito_quinchoncho.webp', sub: 'granos' },
    { id: 'v_ex_super_popy_maiz_cotufa', nombre: 'Super Popy Maíz Cotufa', precioBase: 0, imagen: 'img/v_ex_super_popy_maiz_cotufa.webp', sub: 'granos' },
    { id: 'v_ex_aceite_de_coco_botella', nombre: 'Aceite de Coco (botella)', precioBase: 2.76, imagen: 'img/v_ex_aceite_de_coco_botella.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_en_lata_lata_azul', nombre: 'Atún en lata (Lata azul)', precioBase: 1.82, imagen: 'img/v_ex_atun_en_lata_lata_azul.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_en_lata_lata_blanca', nombre: 'Atún en lata (Lata blanca)', precioBase: 2.60, imagen: 'img/v_ex_atun_en_lata_lata_blanca.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_en_lata_lata_roja_blanca', nombre: 'Atún en lata (Lata roja/blanca)', precioBase: 4.43, imagen: 'img/v_ex_atun_en_lata_lata_roja_blanca.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_en_lata_marca_azul_rojo', nombre: 'Atún en lata (Marca azul / rojo)', precioBase: 2.37, imagen: 'img/v_ex_atun_en_lata_marca_azul_rojo.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_eveba_lata_azul_oscuro', nombre: 'Atún Eveba (Lata azul oscuro)', precioBase: 2.56, imagen: 'img/v_ex_atun_eveba_lata_azul_oscuro.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_eveba_lata_azul', nombre: 'Atún Eveba (Lata azul)', precioBase: 2.26, imagen: 'img/v_ex_atun_eveba_lata_azul.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_eveba_lata_blanca_naranja_superio', nombre: 'Atún Eveba (Lata blanca/naranja - superior)', precioBase: 1.13, imagen: 'img/v_ex_atun_eveba_lata_blanca_naranja_superio.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_eveba_lata_verde_oliva_marron', nombre: 'Atún Eveba (Lata verde oliva/marrón)', precioBase: 3.17, imagen: 'img/v_ex_atun_eveba_lata_verde_oliva_marron.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_eveba_presentacion_1_lata_azul_ro', nombre: 'Atún Eveba (Presentación 1) (Lata azul/roja)', precioBase: 1.73, imagen: 'img/v_ex_atun_eveba_presentacion_1_lata_azul_ro.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_eveba_margarita_lata_marron_morad', nombre: 'Atún Eveba / Margarita (Lata marrón/morada)', precioBase: 3.12, imagen: 'img/v_ex_atun_eveba_margarita_lata_marron_morad.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_eveba_en_aceite_lata_verde', nombre: 'Atún Eveba en Aceite (Lata verde)', precioBase: 3.23, imagen: 'img/v_ex_atun_eveba_en_aceite_lata_verde.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_eveba_pepitonas_picante_lata_roja', nombre: 'Atún Eveba Pepitonas / Picante (Lata roja/marrón)', precioBase: 3.46, imagen: 'img/v_ex_atun_eveba_pepitonas_picante_lata_roja.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_eveba_solido_lata_naranja', nombre: 'Atún Eveba Sólido (Lata naranja)', precioBase: 1.24, imagen: 'img/v_ex_atun_eveba_solido_lata_naranja.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_eveba_solido_lata_verde_naranja', nombre: 'Atún Eveba Sólido (Lata verde/naranja)', precioBase: 4.07, imagen: 'img/v_ex_atun_eveba_solido_lata_verde_naranja.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_margarita_lata_azul_gris', nombre: 'Atún Margarita (Lata azul/gris)', precioBase: 2.78, imagen: 'img/v_ex_atun_margarita_lata_azul_gris.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_margarita_presentacion_1_lata', nombre: 'Atún Margarita (Presentación 1) (Lata)', precioBase: 1.13, imagen: 'img/v_ex_atun_margarita_presentacion_1_lata.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_margarita_en_agua_aceite_lata_azu', nombre: 'Atún Margarita en Agua / Aceite (Lata azul/blanca)', precioBase: 2.42, imagen: 'img/v_ex_atun_margarita_en_agua_aceite_lata_azu.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_oriente_paraguana_presentacion_1_', nombre: 'Atún Oriente / Paraguaná (Presentación 1) (Lata)', precioBase: 1.31, imagen: 'img/v_ex_atun_oriente_paraguana_presentacion_1_.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_oriente_paraguana_presentacion_2_', nombre: 'Atún Oriente / Paraguaná (Presentación 2) (Lata)', precioBase: 2.10, imagen: 'img/v_ex_atun_oriente_paraguana_presentacion_2_.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_paraguana_lata_blanca_verde', nombre: 'Atún Paraguaná (Lata blanca/verde)', precioBase: 3.06, imagen: 'img/v_ex_atun_paraguana_lata_blanca_verde.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_solido_eveba_picante_estilo_carup', nombre: 'Atún Sólido Eveba Picante Estilo Carupanero 170g', precioBase: 2.93, imagen: 'img/v_ex_atun_solido_eveba_picante_estilo_carup.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_venfood_latas_azules_naranjas', nombre: 'Atún Venfood (Latas azules/naranjas)', precioBase: 3.48, imagen: 'img/v_ex_atun_venfood_latas_azules_naranjas.webp', sub: 'lacteos' },
    { id: 'v_ex_diablitos_underwood_grande_lata', nombre: 'Diablitos Underwood (Grande) (Lata)', precioBase: 3.37, imagen: 'img/v_ex_diablitos_underwood_grande_lata.webp', sub: 'lacteos' },
    { id: 'v_ex_diablitos_underwood_pequeno_lata', nombre: 'Diablitos Underwood (Pequeño) (Lata)', precioBase: 1.89, imagen: 'img/v_ex_diablitos_underwood_pequeno_lata.webp', sub: 'lacteos' },
    { id: 'v_ex_ketchup_heinz_presentacion_1_botella_d', nombre: 'Kétchup Heinz (Presentación 1) (Botella de vidrio / plástico)', precioBase: 1.58, imagen: 'img/v_ex_ketchup_heinz_presentacion_1_botella_d.webp', sub: 'lacteos' },
    { id: 'v_ex_ketchup_heinz_presentacion_2_botella_d', nombre: 'Kétchup Heinz (Presentación 2) (Botella de vidrio / plástico)', precioBase: 2.16, imagen: 'img/v_ex_ketchup_heinz_presentacion_2_botella_d.webp', sub: 'lacteos' },
    { id: 'v_ex_ketchup_kiero_presentacion_1_botella_d', nombre: 'Kétchup Kiero (Presentación 1) (Botella de vidrio)', precioBase: 1.30, imagen: 'img/v_ex_ketchup_kiero_presentacion_1_botella_d.webp', sub: 'lacteos' },
    { id: 'v_ex_ketchup_pampero_botella_de_vidrio', nombre: 'Kétchup Pampero (Botella de vidrio)', precioBase: 1.63, imagen: 'img/v_ex_ketchup_pampero_botella_de_vidrio.webp', sub: 'lacteos' },
    { id: 'v_ex_mayonesa_salsas_fritz_var_1_frasco_pla', nombre: 'Mayonesa / Salsas Fritz (Var. 1) (Frasco plástico squeeze / Doypack)', precioBase: 1.52, imagen: 'img/v_ex_mayonesa_salsas_fritz_var_1_frasco_pla.webp', sub: 'lacteos' },
    { id: 'v_ex_mayonesa_salsas_fritz_var_2_frasco_pla', nombre: 'Mayonesa / Salsas Fritz (Var. 2) (Frasco plástico squeeze / Doypack)', precioBase: 1.75, imagen: 'img/v_ex_mayonesa_salsas_fritz_var_2_frasco_pla.webp', sub: 'lacteos' },
    { id: 'v_ex_mayonesa_salsas_fritz_var_3_frasco_pla', nombre: 'Mayonesa / Salsas Fritz (Var. 3) (Frasco plástico squeeze / Doypack)', precioBase: 2.10, imagen: 'img/v_ex_mayonesa_salsas_fritz_var_3_frasco_pla.webp', sub: 'lacteos' },
    { id: 'v_ex_mayonesa_salsas_fritz_var_6_frasco_pla', nombre: 'Mayonesa / Salsas Fritz (Var. 6) (Frasco plástico squeeze / Doypack)', precioBase: 2.79, imagen: 'img/v_ex_mayonesa_salsas_fritz_var_6_frasco_pla.webp', sub: 'lacteos' },
    { id: 'v_ex_mayonesa_salsas_fritz_var_8_frasco_pla', nombre: 'Mayonesa / Salsas Fritz (Var. 8) (Frasco plástico squeeze / Doypack)', precioBase: 3.29, imagen: 'img/v_ex_mayonesa_salsas_fritz_var_8_frasco_pla.webp', sub: 'lacteos' },
    { id: 'v_ex_mostaza_eureka_heinz_la_coma_frascos_a', nombre: 'Mostaza Eureka / Heinz / La Coma (Frascos amarillos)', precioBase: 2.69, imagen: 'img/v_ex_mostaza_eureka_heinz_la_coma_frascos_a.webp', sub: 'lacteos' },
    { id: 'v_ex_mostaza_fritz_botella_amarilla_tapa_ro', nombre: 'Mostaza Fritz (Botella amarilla tapa roja)', precioBase: 2.98, imagen: 'img/v_ex_mostaza_fritz_botella_amarilla_tapa_ro.webp', sub: 'lacteos' },
    { id: 'v_ex_pasta_de_tomate_capri_coma_montello_va', nombre: 'Pasta de Tomate Capri / Coma / Montello (Var. 1) (Frasco de vidrio / lata)', precioBase: 1.93, imagen: 'img/v_ex_pasta_de_tomate_capri_coma_montello_va.webp', sub: 'lacteos' },
    { id: 'v_ex_pasta_de_tomate_capri_coma_montello_va_2', nombre: 'Pasta de Tomate Capri / Coma / Montello (Var. 2) (Frasco de vidrio / lata)', precioBase: 2.17, imagen: 'img/v_ex_pasta_de_tomate_capri_coma_montello_va_2.webp', sub: 'lacteos' },
    { id: 'v_ex_pasta_de_tomate_capri_coma_montello_va_3', nombre: 'Pasta de Tomate Capri / Coma / Montello (Var. 3) (Frasco de vidrio / lata)', precioBase: 3.72, imagen: 'img/v_ex_pasta_de_tomate_capri_coma_montello_va_3.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_aderezo_doypack', nombre: 'Salsa / Aderezo (Doypack)', precioBase: 1.95, imagen: 'img/v_ex_salsa_aderezo_doypack.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_bbq_botella_oscura_tapa_roja', nombre: 'Salsa BBQ (Botella oscura tapa roja)', precioBase: 4.10, imagen: 'img/v_ex_salsa_bbq_botella_oscura_tapa_roja.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_de_tomate_ketchup_venela_pres_1_', nombre: 'Salsa de Tomate / Kétchup Venela (Pres. 1) (Botella de vidrio)', precioBase: 1.87, imagen: 'img/v_ex_salsa_de_tomate_ketchup_venela_pres_1_.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_de_tomate_ketchup_venela_pres_2_', nombre: 'Salsa de Tomate / Kétchup Venela (Pres. 2) (Botella de vidrio)', precioBase: 2.26, imagen: 'img/v_ex_salsa_de_tomate_ketchup_venela_pres_2_.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_frit_variedad_5', nombre: 'Salsa Frit (Variedad 5)', precioBase: 1.99, imagen: 'img/v_ex_salsa_frit_variedad_5.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_frit_variedad_7', nombre: 'Salsa Frit (Variedad 7)', precioBase: 2.66, imagen: 'img/v_ex_salsa_frit_variedad_7.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_fritz_doypack_amarillo_naranja', nombre: 'Salsa Fritz (Doypack amarillo / naranja)', precioBase: 2.25, imagen: 'img/v_ex_salsa_fritz_doypack_amarillo_naranja.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_fritz_doypack', nombre: 'Salsa Fritz (Doypack)', precioBase: 1.54, imagen: 'img/v_ex_salsa_fritz_doypack.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_fritz_aderezo_doypack', nombre: 'Salsa Fritz / Aderezo (Doypack)', precioBase: 1.99, imagen: 'img/v_ex_salsa_fritz_aderezo_doypack.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_fritz_mayo_fritz_doypack', nombre: 'Salsa Fritz / Mayo Fritz (Doypack)', precioBase: 2.10, imagen: 'img/v_ex_salsa_fritz_mayo_fritz_doypack.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_para_pasta_napolitana_heinz_var_', nombre: 'Salsa para Pasta / Napolitana Heinz (Var. 1) (Frasco de vidrio)', precioBase: 2.22, imagen: 'img/v_ex_salsa_para_pasta_napolitana_heinz_var_.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_para_pasta_napolitana_heinz_var__2', nombre: 'Salsa para Pasta / Napolitana Heinz (Var. 2) (Frasco de vidrio)', precioBase: 2.96, imagen: 'img/v_ex_salsa_para_pasta_napolitana_heinz_var__2.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_para_pasta_napolitana_heinz_var__3', nombre: 'Salsa para Pasta / Napolitana Heinz (Var. 3) (Frasco de vidrio)', precioBase: 3.50, imagen: 'img/v_ex_salsa_para_pasta_napolitana_heinz_var__3.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_para_pasta_napolitana_heinz_var__4', nombre: 'Salsa para Pasta / Napolitana Heinz (Var. 4) (Frasco de vidrio)', precioBase: 4.23, imagen: 'img/v_ex_salsa_para_pasta_napolitana_heinz_var__4.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_para_pasta_napolitana_heinz_var__5', nombre: 'Salsa para Pasta / Napolitana Heinz (Var. 5) (Frasco de vidrio)', precioBase: 4.67, imagen: 'img/v_ex_salsa_para_pasta_napolitana_heinz_var__5.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_para_pasta_napolitana_heinz_var__6', nombre: 'Salsa para Pasta / Napolitana Heinz (Var. 6) (Frasco de vidrio)', precioBase: 5.71, imagen: 'img/v_ex_salsa_para_pasta_napolitana_heinz_var__6.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_rosada_picante_guasacaca_fritz_b', nombre: 'Salsa Rosada / Picante / Guasacaca Fritz (Botellas)', precioBase: 2.88, imagen: 'img/v_ex_salsa_rosada_picante_guasacaca_fritz_b.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_tartara_ajo_maiz_fritz_doypacks', nombre: 'Salsa Tártara / Ajo / Maíz Fritz (Doypacks)', precioBase: 1.82, imagen: 'img/v_ex_salsa_tartara_ajo_maiz_fritz_doypacks.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_tartara_fritz_botella_tapa_roja', nombre: 'Salsa Tártara Fritz (Botella tapa roja)', precioBase: 3.24, imagen: 'img/v_ex_salsa_tartara_fritz_botella_tapa_roja.webp', sub: 'lacteos' },
    { id: 'v_ex_sardinas_enlatado_lata_roja_blanca', nombre: 'Sardinas / Enlatado (Lata roja/blanca)', precioBase: 1.13, imagen: 'img/v_ex_sardinas_enlatado_lata_roja_blanca.webp', sub: 'lacteos' },
    { id: 'v_ex_sardinas_en_lata_ovalada_latas_grandes', nombre: 'Sardinas en lata ovalada (Latas grandes rojas, verdes, azules, marrones)', precioBase: 2.62, imagen: 'img/v_ex_sardinas_en_lata_ovalada_latas_grandes.webp', sub: 'lacteos' },
    { id: 'v_ex_sardinas_margarita_en_tomate_aceite_la', nombre: 'Sardinas Margarita en Tomate / Aceite (Latas verdes/rojas)', precioBase: 1.53, imagen: 'img/v_ex_sardinas_margarita_en_tomate_aceite_la.webp', sub: 'lacteos' },
    { id: 'v_ex_vinagre_dona_vara', nombre: 'Vinagre Doña Vara', precioBase: 1.08, imagen: 'img/v_ex_vinagre_dona_vara.webp', sub: 'lacteos' },
    { id: 'v_ex_vinagre_eurekal', nombre: 'Vinagre Eurekal', precioBase: 2.67, imagen: 'img/v_ex_vinagre_eurekal.webp', sub: 'lacteos' },
    { id: 'v_ex_vinagre_gran_tila', nombre: 'Vinagre Gran Tila', precioBase: 8.96, imagen: 'img/v_ex_vinagre_gran_tila.webp', sub: 'lacteos' },
    { id: 'v_ex_vinagre_iberia', nombre: 'Vinagre Iberia', precioBase: 1.34, imagen: 'img/v_ex_vinagre_iberia.webp', sub: 'lacteos' },
    { id: 'v_ex_vinagre_kaldino_aceto_di_mele', nombre: 'Vinagre Kaldino Aceto di Mele', precioBase: 1.43, imagen: 'img/v_ex_vinagre_kaldino_aceto_di_mele.webp', sub: 'lacteos' },
    { id: 'v_ex_vinagre_mavrsa', nombre: 'Vinagre Mavrsa', precioBase: 1.66, imagen: 'img/v_ex_vinagre_mavrsa.webp', sub: 'lacteos' },
    { id: 'v_ex_aceite_la_pampa', nombre: 'Aceite La Pampa', precioBase: 0, imagen: 'img/v_ex_aceite_la_pampa.webp', sub: 'lacteos' },
    { id: 'v_ex_aceite_oleo', nombre: 'Aceite Oleo', precioBase: 0, imagen: 'img/v_ex_aceite_oleo.webp', sub: 'lacteos' },
    { id: 'v_ex_aceite_sagi', nombre: 'Aceite Sagi', precioBase: 0, imagen: 'img/v_ex_aceite_sagi.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_laila_marca_superior_latas_rojas_', nombre: 'Atún Laila / Marca superior (Latas rojas/azules)', precioBase: 0, imagen: 'img/v_ex_atun_laila_marca_superior_latas_rojas_.webp', sub: 'lacteos' },
    { id: 'v_ex_atun_margarita_ensalada_vegetales_lata', nombre: 'Atún Margarita Ensalada / Vegetales (Lata azul/rojo/verde)', precioBase: 0, imagen: 'img/v_ex_atun_margarita_ensalada_vegetales_lata.webp', sub: 'lacteos' },
    { id: 'v_ex_ensalada_margarita', nombre: 'Ensalada Margarita', precioBase: 0, imagen: 'img/v_ex_ensalada_margarita.webp', sub: 'lacteos' },
    { id: 'v_ex_mostaza_kiero_varias_frasco_de_vidrio_', nombre: 'Mostaza Kiero / Varias (Frasco de vidrio y plástico)', precioBase: 0, imagen: 'img/v_ex_mostaza_kiero_varias_frasco_de_vidrio_.webp', sub: 'lacteos' },
    { id: 'v_ex_salsa_de_soya_inglesa_fritz_botella_os', nombre: 'Salsa de Soya / Inglesa Fritz (Botella oscura tapa negra)', precioBase: 0, imagen: 'img/v_ex_salsa_de_soya_inglesa_fritz_botella_os.webp', sub: 'lacteos' },
    { id: 'v_ex_sardinas_en_bolsa_doypack_bolsa_negra_', nombre: 'Sardinas en bolsa / Doypack (Bolsa negra/roja)', precioBase: 0, imagen: 'img/v_ex_sardinas_en_bolsa_doypack_bolsa_negra_.webp', sub: 'lacteos' },
    { id: 'v_ex_sardinas_ligo_en_salsa_de_tomate_aceit', nombre: 'Sardinas Ligo en Salsa de Tomate / Aceite (Latas azules/rojas)', precioBase: 0, imagen: 'img/v_ex_sardinas_ligo_en_salsa_de_tomate_aceit.webp', sub: 'lacteos' },
    { id: 'v_ex_sardinas_monarca_lata_roja_y_verde', nombre: 'Sardinas Monarca (Lata roja y verde)', precioBase: 0, imagen: 'img/v_ex_sardinas_monarca_lata_roja_y_verde.webp', sub: 'lacteos' },
    { id: 'v_ex_sardinas_omega_lata_roja_azul_y_verde', nombre: 'Sardinas Omega (Lata roja, azul y verde)', precioBase: 0, imagen: 'img/v_ex_sardinas_omega_lata_roja_azul_y_verde.webp', sub: 'lacteos' },
    { id: 'v_ex_sardinas_pacifico_lata_azul', nombre: 'Sardinas Pacífico (Lata azul)', precioBase: 0, imagen: 'img/v_ex_sardinas_pacifico_lata_azul.webp', sub: 'lacteos' },
    { id: 'v_ex_alimento_lacteo_campestre_bolsa_amaril', nombre: 'Alimento Lácteo Campestre (Bolsa amarilla)', precioBase: 2.05, imagen: 'img/v_ex_alimento_lacteo_campestre_bolsa_amaril.webp', sub: 'lacteos' },
    { id: 'v_ex_alimento_lacteo_vacamu_bolsa_marron_be', nombre: 'Alimento Lácteo Vacamu (Bolsa marrón/beige con vaca)', precioBase: 1.81, imagen: 'img/v_ex_alimento_lacteo_vacamu_bolsa_marron_be.webp', sub: 'lacteos' },
    { id: 'v_ex_alimento_lacteo_vacamu_175g_bolsa_verd', nombre: 'Alimento Lácteo Vacamu 175g (Bolsa verde/blanca con vaca)', precioBase: 3.59, imagen: 'img/v_ex_alimento_lacteo_vacamu_175g_bolsa_verd.webp', sub: 'lacteos' },
    { id: 'v_ex_crema_de_leche_suero', nombre: 'Crema de Leche / Suero', precioBase: 3.95, imagen: 'img/v_ex_crema_de_leche_suero.webp', sub: 'lacteos' },
    { id: 'v_ex_leche_en_polvo_cipriano_1kg_bolsa_roja', nombre: 'Leche en polvo Cipriano 1kg (Bolsa roja/blanca)', precioBase: 15.69, imagen: 'img/v_ex_leche_en_polvo_cipriano_1kg_bolsa_roja.webp', sub: 'lacteos' },
    { id: 'v_ex_leche_en_polvo_indosa', nombre: 'Leche en polvo Indosa', precioBase: 14.21, imagen: 'img/v_ex_leche_en_polvo_indosa.webp', sub: 'lacteos' },
    { id: 'v_ex_leche_en_polvo_los_andes_bolsa_azul', nombre: 'Leche en polvo Los Andes (Bolsa azul)', precioBase: 3.33, imagen: 'img/v_ex_leche_en_polvo_los_andes_bolsa_azul.webp', sub: 'lacteos' },
    { id: 'v_ex_leche_en_polvo_nido_forticrece_400g_bo', nombre: 'Leche en polvo Nido Forticrece 400g (Bolsa amarilla)', precioBase: 9.11, imagen: 'img/v_ex_leche_en_polvo_nido_forticrece_400g_bo.webp', sub: 'lacteos' },
    { id: 'v_ex_leche_en_polvo_parmalat_max_bolsa_roja', nombre: 'Leche en polvo Parmalat Max (Bolsa roja)', precioBase: 9.78, imagen: 'img/v_ex_leche_en_polvo_parmalat_max_bolsa_roja.webp', sub: 'lacteos' },
    { id: 'v_ex_leche_en_polvo_vallelac_175g_bolsa_bla', nombre: 'Leche en polvo Vallelac 175g (Bolsa blanca)', precioBase: 2.66, imagen: 'img/v_ex_leche_en_polvo_vallelac_175g_bolsa_bla.webp', sub: 'lacteos' },
    { id: 'v_ex_lacteo_yogurt', nombre: 'Lácteo / Yogurt', precioBase: 2.00, imagen: 'img/v_ex_lacteo_yogurt.webp', sub: 'lacteos' },
    { id: 'v_ex_lacteo_yogurt_etiqueta_inferior', nombre: 'Lácteo / Yogurt (etiqueta inferior)', precioBase: 3.79, imagen: 'img/v_ex_lacteo_yogurt_etiqueta_inferior.webp', sub: 'lacteos' },
    { id: 'v_ex_paisa_paisana_crema_de_leche_500g_etiq', nombre: 'Paisa / Paisana Crema de Leche 500g (Etiqueta 1)', precioBase: 4.29, imagen: 'img/v_ex_paisa_paisana_crema_de_leche_500g_etiq.webp', sub: 'lacteos' },
    { id: 'v_ex_paisa_paisana_crema_de_leche_500g_etiq_2', nombre: 'Paisa / Paisana Crema de Leche 500g (Etiqueta 2)', precioBase: 3.23, imagen: 'img/v_ex_paisa_paisana_crema_de_leche_500g_etiq_2.webp', sub: 'lacteos' },
    { id: 'v_ex_suero_lacteo_opcion_1', nombre: 'Suero / Lácteo (opción 1)', precioBase: 1.35, imagen: 'img/v_ex_suero_lacteo_opcion_1.webp', sub: 'lacteos' },
    { id: 'v_ex_suero_lacteo_opcion_2', nombre: 'Suero / Lácteo (opción 2)', precioBase: 1.67, imagen: 'img/v_ex_suero_lacteo_opcion_2.webp', sub: 'lacteos' },
    { id: 'v_ex_suero_san_pedro_presentacion_1', nombre: 'Suero San Pedro (Presentación 1)', precioBase: 1.71, imagen: 'img/v_ex_suero_san_pedro_presentacion_1.webp', sub: 'lacteos' },
    { id: 'v_ex_suero_san_pedro_presentacion_3', nombre: 'Suero San Pedro (Presentación 3)', precioBase: 2.00, imagen: 'img/v_ex_suero_san_pedro_presentacion_3.webp', sub: 'lacteos' },
    { id: 'v_ex_yogurt_300g', nombre: 'Yogurt 300g', precioBase: 2.79, imagen: 'img/v_ex_yogurt_300g.webp', sub: 'lacteos' },
    { id: 'v_ex_yogurt_750g', nombre: 'Yogurt 750g', precioBase: 7.37, imagen: 'img/v_ex_yogurt_750g.webp', sub: 'lacteos' },
    { id: 'v_ex_yogurt_liquido_grande', nombre: 'Yogurt Líquido / Grande', precioBase: 9.48, imagen: 'img/v_ex_yogurt_liquido_grande.webp', sub: 'lacteos' },
    { id: 'v_ex_yogurt_liquido_200ml', nombre: 'Yogurt Líquido 200ml', precioBase: 0.59, imagen: 'img/v_ex_yogurt_liquido_200ml.webp', sub: 'lacteos' },
    { id: 'v_ex_yogurt_vaso_gallo', nombre: 'Yogurt Vaso Gallo', precioBase: 1.60, imagen: 'img/v_ex_yogurt_vaso_gallo.webp', sub: 'lacteos' },
    { id: 'v_ex_yogurt_vaso_pina_durazno', nombre: 'Yogurt Vaso Piña/Durazno', precioBase: 2.16, imagen: 'img/v_ex_yogurt_vaso_pina_durazno.webp', sub: 'lacteos' },
    { id: 'v_ex_yogurt_yolo_migurt', nombre: 'Yogurt Yolo / Migurt', precioBase: 2.70, imagen: 'img/v_ex_yogurt_yolo_migurt.webp', sub: 'lacteos' },
    { id: 'v_ex_yogurt_yolo_150g', nombre: 'Yogurt Yolo 150g', precioBase: 2.68, imagen: 'img/v_ex_yogurt_yolo_150g.webp', sub: 'lacteos' },
    { id: 'v_ex_yogurt_yolo_600g', nombre: 'Yogurt Yolo 600g', precioBase: 8.54, imagen: 'img/v_ex_yogurt_yolo_600g.webp', sub: 'lacteos' },
    { id: 'v_ex_yogurt_yolo_750ml', nombre: 'Yogurt Yolo 750ml', precioBase: 7.04, imagen: 'img/v_ex_yogurt_yolo_750ml.webp', sub: 'lacteos' },
    { id: 'v_ex_yolo_fresh_400g', nombre: 'Yolo Fresh 400g', precioBase: 1.62, imagen: 'img/v_ex_yolo_fresh_400g.webp', sub: 'lacteos' },
    { id: 'v_ex_alimento_lacteo_purelac_bolsa_azul_osc', nombre: 'Alimento Lácteo Purelac (Bolsa azul oscuro)', precioBase: 0, imagen: 'img/v_ex_alimento_lacteo_purelac_bolsa_azul_osc.webp', sub: 'lacteos' },
    { id: 'v_ex_bebida_lactea_condylac_bolsa_azul_blan', nombre: 'Bebida Láctea Condylac (Bolsa azul/blanca)', precioBase: 0, imagen: 'img/v_ex_bebida_lactea_condylac_bolsa_azul_blan.webp', sub: 'lacteos' },
    { id: 'v_ex_bebida_lactea_dobon_bolsa_azul_roja_ve', nombre: 'Bebida Láctea DoBon (Bolsa azul/roja/verde con vaca)', precioBase: 0, imagen: 'img/v_ex_bebida_lactea_dobon_bolsa_azul_roja_ve.webp', sub: 'lacteos' },
    { id: 'v_ex_bebida_lactea_vesa', nombre: 'Bebida láctea Vesa', precioBase: 0, imagen: 'img/v_ex_bebida_lactea_vesa.webp', sub: 'lacteos' },
    { id: 'v_ex_dobon_compuesto_lacteo_con_vitaminas_y', nombre: 'DoBön Compuesto Lácteo con Vitaminas y Minerales', precioBase: 0, imagen: 'img/v_ex_dobon_compuesto_lacteo_con_vitaminas_y.webp', sub: 'lacteos' },
    { id: 'v_ex_leche_bebida_lactea_la_campina_bolsa_b', nombre: 'Leche / Bebida Láctea La Campiña (Bolsa beige)', precioBase: 0, imagen: 'img/v_ex_leche_bebida_lactea_la_campina_bolsa_b.webp', sub: 'lacteos' },
    { id: 'v_ex_leche_en_polvo_natulac_bolsa_amarilla_', nombre: 'Leche en polvo Natulac (Bolsa amarilla/verde)', precioBase: 0, imagen: 'img/v_ex_leche_en_polvo_natulac_bolsa_amarilla_.webp', sub: 'lacteos' },
    { id: 'v_ex_leche_en_polvo_nivar_bolsa_amarilla_ve', nombre: 'Leche en polvo Nivar (Bolsa amarilla/verde)', precioBase: 0, imagen: 'img/v_ex_leche_en_polvo_nivar_bolsa_amarilla_ve.webp', sub: 'lacteos' },
    { id: 'v_ex_leche_en_polvo_san_cipriano_completa_b', nombre: 'Leche en polvo San Cipriano Completa (Bolsa azul/roja)', precioBase: 0, imagen: 'img/v_ex_leche_en_polvo_san_cipriano_completa_b.webp', sub: 'lacteos' },
    { id: 'v_ex_arroz_santoni_arroz_blanco_tradicional', nombre: 'Arroz Santoni / Arroz Blanco Tradicional (Paquete azul/rojo)', precioBase: 0.92, imagen: 'img/v_ex_arroz_santoni_arroz_blanco_tradicional.webp', sub: 'granos' },
    { id: 'v_ex_avena_en_hojuelas_paquete_transparente', nombre: 'Avena en Hojuelas (Paquete transparente/azul)', precioBase: 1.16, imagen: 'img/v_ex_avena_en_hojuelas_paquete_transparente.webp', sub: 'harinas' },
    { id: 'v_ex_harina_azucar_o_grano_paquete_blanco_d', nombre: 'Harina / Azúcar o Grano (Paquete blanco diseño verde)', precioBase: 0, imagen: 'img/v_ex_harina_azucar_o_grano_paquete_blanco_d.webp', sub: 'harinas' },
    { id: 'v_ex_harina_de_maiz_precocida_paquete_blanc', nombre: 'Harina de Maíz Precocida (Paquete blanco letras azules)', precioBase: 0, imagen: 'img/v_ex_harina_de_maiz_precocida_paquete_blanc.webp', sub: 'harinas' },
    { id: 'v_ex_sal_mar_y_sol_fina_parrillera_paquetes', nombre: 'Sal Mar y Sol Fina / Parrillera (Paquetes azul y rojo)', precioBase: 0, imagen: 'img/v_ex_sal_mar_y_sol_fina_parrillera_paquetes.webp', sub: 'granos' },
    { id: 'v_ex_venelac_harina_de_avena_paquete_naranj', nombre: 'Venelac Harina de Avena (Paquete naranja)', precioBase: 0, imagen: 'img/v_ex_venelac_harina_de_avena_paquete_naranj.webp', sub: 'harinas' },
    { id: 'v_ex_flips_presentacion_1', nombre: 'Flips (Presentación 1)', precioBase: 2.12, imagen: 'img/v_ex_flips_presentacion_1.webp', sub: 'lacteos' },
    { id: 'v_ex_flips_presentacion_3', nombre: 'Flips (Presentación 3)', precioBase: 1.76, imagen: 'img/v_ex_flips_presentacion_3.webp', sub: 'lacteos' },
    { id: 'v_ex_fronch_flakes_hojuelas_de_maiz_tostado', nombre: 'Fronch Flakes Hojuelas de Maíz Tostado 300g', precioBase: 2.89, imagen: 'img/v_ex_fronch_flakes_hojuelas_de_maiz_tostado.webp', sub: 'lacteos' },
    { id: 'v_ex_integral_salvado_de_trigo', nombre: 'Integral Salvado de Trigo', precioBase: 2.20, imagen: 'img/v_ex_integral_salvado_de_trigo.webp', sub: 'lacteos' },
    { id: 'v_ex_kellogg_s_choco_krispis_pops_presentac', nombre: "Kellogg's Choco Krispis Pops (Presentación 1)", precioBase: 2.67, imagen: 'img/v_ex_kellogg_s_choco_krispis_pops_presentac.webp', sub: 'lacteos' },
    { id: 'v_ex_kellogg_s_choco_krispis_pops_presentac_2', nombre: "Kellogg's Choco Krispis Pops (Presentación 2)", precioBase: 2.27, imagen: 'img/v_ex_kellogg_s_choco_krispis_pops_presentac_2.webp', sub: 'lacteos' },
    { id: 'v_ex_kellogg_s_choco_krispis_pops_presentac_3', nombre: "Kellogg's Choco Krispis Pops (Presentación 3)", precioBase: 1.70, imagen: 'img/v_ex_kellogg_s_choco_krispis_pops_presentac_3.webp', sub: 'lacteos' },
    { id: 'v_ex_maizina_americana_400g', nombre: 'Maizina Americana 400g', precioBase: 3.41, imagen: 'img/v_ex_maizina_americana_400g.webp', sub: 'lacteos' },
    { id: 'v_ex_maizina_americana_900g', nombre: 'Maizina Americana 900g', precioBase: 6.11, imagen: 'img/v_ex_maizina_americana_900g.webp', sub: 'lacteos' },
    { id: 'v_ex_maizina_americana_90g', nombre: 'Maizina Americana 90g', precioBase: 1.02, imagen: 'img/v_ex_maizina_americana_90g.webp', sub: 'lacteos' },
    { id: 'v_ex_pantera_avena_200g', nombre: 'Pantera Avena 200g', precioBase: 1.10, imagen: 'img/v_ex_pantera_avena_200g.webp', sub: 'lacteos' },
    { id: 'v_ex_pantera_avena_400g_hojuelas', nombre: 'Pantera Avena 400g Hojuelas', precioBase: 1.73, imagen: 'img/v_ex_pantera_avena_400g_hojuelas.webp', sub: 'lacteos' },
    { id: 'v_ex_pop_crunch_maizoritos_etiqueta_1', nombre: 'Pop Crunch Maizoritos (Etiqueta 1)', precioBase: 1.48, imagen: 'img/v_ex_pop_crunch_maizoritos_etiqueta_1.webp', sub: 'lacteos' },
    { id: 'v_ex_santoni_crema_de_arroz', nombre: 'Santoni Crema de Arroz', precioBase: 1.14, imagen: 'img/v_ex_santoni_crema_de_arroz.webp', sub: 'lacteos' },
    { id: 'v_ex_sunny_choco_flakes', nombre: 'Sunny Choco Flakes', precioBase: 1.08, imagen: 'img/v_ex_sunny_choco_flakes.webp', sub: 'lacteos' },
    { id: 'v_ex_sunny_flakes_presentacion_1', nombre: 'Sunny Flakes (Presentación 1)', precioBase: 1.21, imagen: 'img/v_ex_sunny_flakes_presentacion_1.webp', sub: 'lacteos' },
    { id: 'v_ex_sunny_flakes_presentacion_2', nombre: 'Sunny Flakes (Presentación 2)', precioBase: 2.46, imagen: 'img/v_ex_sunny_flakes_presentacion_2.webp', sub: 'lacteos' },
    { id: 'v_ex_sunny_sugar_flakes_presentacion_1', nombre: 'Sunny Sugar Flakes (Presentación 1)', precioBase: 1.85, imagen: 'img/v_ex_sunny_sugar_flakes_presentacion_1.webp', sub: 'lacteos' },
    { id: 'v_ex_sunny_sugar_flakes_presentacion_2', nombre: 'Sunny Sugar Flakes (Presentación 2)', precioBase: 2.41, imagen: 'img/v_ex_sunny_sugar_flakes_presentacion_2.webp', sub: 'lacteos' },
    { id: 'v_ex_sunny_sugar_flakes_presentacion_3', nombre: 'Sunny Sugar Flakes (Presentación 3)', precioBase: 2.66, imagen: 'img/v_ex_sunny_sugar_flakes_presentacion_3.webp', sub: 'lacteos' },
    { id: 'v_ex_tigo_avena_800g', nombre: 'Tigo Avena 800g', precioBase: 2.51, imagen: 'img/v_ex_tigo_avena_800g.webp', sub: 'lacteos' },
    { id: 'v_ex_yogurt_cereal', nombre: 'Yogurt Cereal', precioBase: 3.08, imagen: 'img/v_ex_yogurt_cereal.webp', sub: 'lacteos' },
    { id: 'v_ex_abci_toos_maizoritos', nombre: 'Abci-toos Maizoritos', precioBase: 0, imagen: 'img/v_ex_abci_toos_maizoritos.webp', sub: 'lacteos' },
    { id: 'v_ex_choco_safari_maizoritos', nombre: 'Choco Safari Maizoritos', precioBase: 0, imagen: 'img/v_ex_choco_safari_maizoritos.webp', sub: 'lacteos' },
    { id: 'v_ex_corn_flakes_zucaritas', nombre: 'Corn Flakes / Zucaritas', precioBase: 0, imagen: 'img/v_ex_corn_flakes_zucaritas.webp', sub: 'lacteos' },
    { id: 'v_ex_fruity_aros_maizoritos', nombre: 'Fruity Aros Maizoritos', precioBase: 0, imagen: 'img/v_ex_fruity_aros_maizoritos.webp', sub: 'lacteos' },
    { id: 'v_ex_primor_crema_de_arroz_tradicional_dura', nombre: 'Primor Crema de Arroz (Tradicional / Durazno)', precioBase: 0, imagen: 'img/v_ex_primor_crema_de_arroz_tradicional_dura.webp', sub: 'lacteos' },
    { id: 'v_ex_santoni_arroz_con_leche', nombre: 'Santoni Arroz con Leche', precioBase: 0, imagen: 'img/v_ex_santoni_arroz_con_leche.webp', sub: 'lacteos' },
    { id: 'v_ex_venezolana_avena', nombre: 'Venezolana Avena', precioBase: 0, imagen: 'img/v_ex_venezolana_avena.webp', sub: 'lacteos' }
  ],
  charcuteria: [
    { id: 'ch_salchicha_pollo_kg', nombre: 'Salchicha de Pollo Don Ramón (kg)', precioBase: 1.98, imagen: 'img/ch_salchicha_pollo_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_salchicha_coctel_kg', nombre: 'Salchicha Pollo Cóctel (kg)', precioBase: 2.09, imagen: 'img/ch_salchicha_coctel_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_salchicha_vacio_kg', nombre: 'Salchicha Pollo Al Vacío (kg)', precioBase: 2.20, imagen: 'img/ch_salchicha_vacio_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_salchicha_polaca_kg', nombre: 'Salchicha Tipo Polaca (kg)', precioBase: 2.20, imagen: 'img/ch_salchicha_polaca_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_jamon_espalda_kg', nombre: 'Jamón de Espalda Don Ramón (kg)', precioBase: 4.18, imagen: 'img/ch_jamon_espalda_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_jamon_navideno_kg', nombre: 'Jamón Ahumado Navideño (kg)', precioBase: 2.97, imagen: 'img/ch_jamon_navideno_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_jamon_espalda_600g', nombre: 'Jamón de Espalda 600g (Unidad)', precioBase: 2.09, imagen: 'img/ch_jamon_espalda_600g.webp' },
    { id: 'ch_jamon_arepero_kg', nombre: 'Jamón Arepero Don Ramón (kg)', precioBase: 4.07, imagen: 'img/ch_jamon_arepero_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_mortadela_pollo_400g', nombre: 'Mortadela de Pollo 400g (Unidad)', precioBase: 0.83, imagen: 'img/ch_mortadela_pollo_400g.webp' },
    { id: 'ch_mortadela_pollo_600g', nombre: 'Mortadela de Pollo 600g (Unidad)', precioBase: 1.33, imagen: 'img/ch_mortadela_pollo_600g.webp' },
    { id: 'ch_mortadela_pollo_900g', nombre: 'Mortadela de Pollo 900g (Unidad)', precioBase: 2.01, imagen: 'img/ch_mortadela_pollo_900g.webp' },
    { id: 'ch_masa_pastelito_800g', nombre: 'Masa de Pastelito 800g', precioBase: 0.89, imagen: 'img/ch_masa_pastelito_800g.webp' },
    { id: 'ch_masa_picaro_500g', nombre: "Masa de Pastelito Pícaro's 500g", precioBase: 0.68, imagen: 'img/ch_masa_picaro_500g.webp' },
    { id: 'ch_masa_picaro_1kg', nombre: "Masa de Pastelito Pícaro's 1kg", precioBase: 1.26, imagen: 'img/ch_masa_picaro_1kg.webp' },
    { id: 'ch_suero_bravos', nombre: 'Suero Cremoso Bravos de Apure', precioBase: 2.05, imagen: 'img/ch_suero_bravos.webp' },
    { id: 'ch_queso_blanco_kg', nombre: 'Queso Blanco Duro (kg)', precioBase: 7.80, imagen: 'img/ch_queso_blanco_kg.webp', badge: 'MÁS VENDIDO', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_chorizo_seara_kg', nombre: 'Chorizo Calabresa Seara (kg)', precioBase: 5.73, imagen: 'img/ch_chorizo_seara_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_mozzarella_oriana_kg', nombre: 'Queso Mozzarella Oriana (kg)', precioBase: 6.38, imagen: 'img/ch_mozzarella_oriana_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_ricotta_imperial_kg', nombre: 'Ricotta Imperial (kg)', precioBase: 2.76, imagen: 'img/ch_ricotta_imperial_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_munster_imperial_kg', nombre: 'Queso Munster Imperial (kg)', precioBase: 9.52, imagen: 'img/ch_munster_imperial_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_amarillo_imperial_kg', nombre: 'Queso Amarillo Imperial (kg)', precioBase: 8.85, imagen: 'img/ch_amarillo_imperial_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_paisa_imperial_kg', nombre: 'Queso Paisa Imperial (kg)', precioBase: 6.72, imagen: 'img/ch_paisa_imperial_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_pecorino_100g', nombre: 'Pecorino Imperial (Por 100g)', precioBase: 2.24, imagen: 'img/ch_pecorino_100g.webp' },
    { id: 'ch_paisa_galeron_kg', nombre: 'Queso Paisa Galerón (kg)', precioBase: 7.06, imagen: 'img/ch_paisa_galeron_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_mozzarella_galeron_kg', nombre: 'Queso Mozzarella Galerón (kg)', precioBase: 7.62, imagen: 'img/ch_mozzarella_galeron_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_cheddar_cheddys_kg', nombre: 'Queso Cheddar Cheddys (kg)', precioBase: 7.64, imagen: 'img/ch_cheddar_cheddys_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_amarillo_bravos_kg', nombre: 'Queso Amarillo Bravos de Apure (kg)', precioBase: 7.28, imagen: 'img/ch_amarillo_bravos_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_mozzarella_bravos_kg', nombre: 'Queso Mozzarella Bravos de Apure (kg)', precioBase: 5.60, imagen: 'img/ch_mozzarella_bravos_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_mozzarella_andina_kg', nombre: 'Queso Mozzarella La Andina (kg)', precioBase: 5.06, imagen: 'img/ch_mozzarella_andina_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_cheddar_andina_kg', nombre: 'Queso Cheddar La Andina (kg)', precioBase: 5.28, imagen: 'img/ch_cheddar_andina_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_pavo_lanonna_kg', nombre: 'Jamón de Pavo La Nonna (kg)', precioBase: 6.77, imagen: 'img/ch_pavo_lanonna_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_pollo_lanonna_kg', nombre: 'Jamón de Pollo La Nonna (kg)', precioBase: 6.67, imagen: 'img/ch_pollo_lanonna_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_tender_pieza', nombre: 'Jamón Ahumado tipo Tender', precioBase: 4.95, imagen: 'img/ch_tender_pieza.webp' },
    { id: 'ch_fiambre_cumbre_kg', nombre: 'Fiambre Cumbre Fresca (kg)', precioBase: 4.20, imagen: 'img/ch_fiambre_cumbre_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_arepero_cumbre_kg', nombre: 'Jamón Arepero Cumbre Fresca (kg)', precioBase: 4.49, imagen: 'img/ch_arepero_cumbre_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_pechuga_cumbre_kg', nombre: 'Jamón Pechuga de Pollo Cumbre (kg)', precioBase: 4.85, imagen: 'img/ch_pechuga_cumbre_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_pavo_cumbre_kg', nombre: 'Jamón de Pavo Cumbre Fresca (kg)', precioBase: 5.98, imagen: 'img/ch_pavo_cumbre_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_pierna_cumbre_kg', nombre: 'Jamón de Pierna Cumbre Fresca (kg)', precioBase: 6.15, imagen: 'img/ch_pierna_cumbre_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_salchicha_cumbre_l_kg', nombre: 'Salchicha Larga Duración Cumbre (kg)', precioBase: 3.11, imagen: 'img/ch_salchicha_cumbre_l_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_salchicha_cumbre_v_kg', nombre: 'Salchicha Cumbre Al Vacío (kg)', precioBase: 3.16, imagen: 'img/ch_salchicha_cumbre_v_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_tocineta_pieza_kg', nombre: 'Tocineta Ahumada en Pieza (kg)', precioBase: 8.00, imagen: 'img/ch_tocineta_pieza_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_tocineta_rebanada_kg', nombre: 'Tocineta Ahumada Rebanada (kg)', precioBase: 8.50, imagen: 'img/ch_tocineta_rebanada_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_mortadela_extra_lanonna_kg', nombre: 'Mortadela Extra La Nonna (kg)', precioBase: 4.44, imagen: 'img/ch_mortadela_extra_lanonna_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_salchicha_mana_kg', nombre: 'Salchicha Tipo Polaca Mana (kg)', precioBase: 2.81, imagen: 'img/ch_salchicha_mana_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    // --- NUEVOS CHARCUTERÍA Y QUESOS UNTABLES DEL INVENTARIO ---
    { id: 'ch_puntamonte_mortadela_1kg', nombre: 'Punta Monte Mortadela 1kg', precioBase: 4.18, imagen: 'img/ch_puntamonte_mortadela_1kg.webp' },
    { id: 'ch_puntamonte_bolognesa', nombre: 'Punta Monte Bolognesa Pieza / Bloque', precioBase: 4.16, imagen: 'img/ch_puntamonte_bolognesa.webp' },
    { id: 'ch_corral_mortadela_1kg', nombre: 'Corral Mortadela 1kg', precioBase: 3.98, imagen: 'img/ch_corral_mortadela_1kg.webp' },
    { id: 'ch_prosciutti_mortadela', nombre: 'Prosciutti Mortadela Pieza / Bloque', precioBase: 3.38, imagen: 'img/ch_prosciutti_mortadela.webp' },
    { id: 'ch_plumrose_mortadela_1kg', nombre: 'Plumrose Mortadela 1kg / Pieza', precioBase: 3.15, imagen: 'img/ch_plumrose_mortadela_1kg.webp' },
    { id: 'ch_caracas_mortadela_900g', nombre: 'Caracas Mortadela 900g', precioBase: 3.11, imagen: 'img/ch_caracas_mortadela_900g.webp' },
    { id: 'ch_alibal_mortadela_1kg', nombre: 'Alibal Mortadela 1kg', precioBase: 3.00, imagen: 'img/ch_alibal_mortadela_1kg.webp' },
    { id: 'ch_pechuga_bologna_400g', nombre: 'Pechuga / Bologna Cocida 400g', precioBase: 2.97, imagen: 'img/ch_pechuga_bologna_400g.webp' },
    { id: 'ch_lider_pollo_mortadela_900g', nombre: 'Líder Pollo Mortadela 900g', precioBase: 2.78, imagen: 'img/ch_lider_pollo_mortadela_900g.webp' },
    { id: 'ch_donramon_mortadela_900g', nombre: 'Don Ramón Mortadela 800g / 900g', precioBase: 2.68, imagen: 'img/ch_donramon_mortadela_900g.webp' },
    { id: 'ch_fiambre_especial_900g', nombre: 'Fiambre / Embutido Especial 900g', precioBase: 5.48, imagen: 'img/ch_fiambre_especial_900g.webp' },
    { id: 'ch_puntamonte_mortadela_500g', nombre: 'Punta Monte Mortadela 500g', precioBase: 2.43, imagen: 'img/ch_puntamonte_mortadela_500g.webp' },
    { id: 'ch_donramon_mortadela_500g', nombre: 'Don Ramón Mortadela 500g', precioBase: 1.87, imagen: 'img/ch_donramon_mortadela_500g.webp' },
    { id: 'ch_alibal_mortadela_700g', nombre: 'Alibal Mortadela 700g', precioBase: 2.19, imagen: 'img/ch_alibal_mortadela_700g.webp' },
    { id: 'ch_caracas_donramon_500g', nombre: 'Caracas / Don Ramón Mortadela 500g', precioBase: 1.87, imagen: 'img/ch_caracas_donramon_500g.webp' },
    { id: 'ch_lider_pollo_500g', nombre: 'Líder Pollo 450g / 500g', precioBase: 1.67, imagen: 'img/ch_lider_pollo_500g.webp' },
    { id: 'ch_guayo_mortadela_400g', nombre: 'Guayo Mortadela 400g', precioBase: 1.19, imagen: 'img/ch_guayo_mortadela_400g.webp' },
    { id: 'ch_salchicha_embutido_econ', nombre: 'Salchicha / Embutido Económico Individual', precioBase: 0, imagen: 'img/ch_salchicha_embutido_econ.webp' },
    { id: 'ch_rikesa_cheddar_300g', nombre: 'Rikesa Cheddar Pote 300g', precioBase: 6.01, imagen: 'img/ch_rikesa_cheddar_300g.webp' },
    { id: 'ch_rikesa_original_200g', nombre: 'Rikesa Original Queso 200g Frasco', precioBase: 4.04, imagen: 'img/ch_rikesa_original_200g.webp' },
    { id: 'ch_rikesa_parmesano_200g', nombre: 'Rikesa Parmesano 200g Frasco', precioBase: 3.60, imagen: 'img/ch_rikesa_parmesano_200g.webp' },
    { id: 'ch_queso_crema_tarrina', nombre: 'Queso Crema / Untable Tarrina Azul', precioBase: 0, imagen: 'img/ch_queso_crema_tarrina.webp' },

    // --- NUEVOS PRODUCTOS CATÁLOGO UNIFICADO (+$0.18 INCLUIDO) ---
    { id: 'ch_ex_queso_lacteo_anaquel', nombre: 'Queso / Lácteo (anaquel)', precioBase: 1.33, imagen: 'img/ch_ex_queso_lacteo_anaquel.webp' },
    { id: 'ch_ex_queso_blanco_por_kg', nombre: 'Queso Blanco (por kg)', precioBase: 7.80, imagen: 'img/ch_ex_queso_blanco_por_kg.webp' },
    { id: 'ch_ex_queso_blanco_duro_semiduro', nombre: 'Queso Blanco Duro / Semiduro', precioBase: 7.80, imagen: 'img/ch_ex_queso_blanco_duro_semiduro.webp' },
    { id: 'ch_ex_rikesa_cheddar_pote_320_g_envase_plast', nombre: 'Rikesa Cheddar Pote 320 g (Envase plástico / pote amarillo)', precioBase: 6.01, imagen: 'img/ch_ex_rikesa_cheddar_pote_320_g_envase_plast.webp' },
    { id: 'ch_ex_salsa_queso_fritz_botella_blanca_tapa_', nombre: 'Salsa Queso Fritz (Botella blanca tapa roja)', precioBase: 3.94, imagen: 'img/ch_ex_salsa_queso_fritz_botella_blanca_tapa_.webp' },
    { id: 'ch_ex_dalvito_cheddar', nombre: 'Dalvito Cheddar', precioBase: 0, imagen: 'img/ch_ex_dalvito_cheddar.webp' },
    { id: 'ch_ex_natilla_llanero_mavesa', nombre: 'Natilla Llanero / Mavesa', precioBase: 0, imagen: 'img/ch_ex_natilla_llanero_mavesa.webp' },
    { id: 'ch_ex_rikesa_cheddar_picante', nombre: 'Rikesa Cheddar Picante', precioBase: 0, imagen: 'img/ch_ex_rikesa_cheddar_picante.webp' },
    { id: 'ch_ex_rikesa_picante_frasco_de_vidrio_tapa_m', nombre: 'Rikesa Picante (Frasco de vidrio tapa morada)', precioBase: 0, imagen: 'img/ch_ex_rikesa_picante_frasco_de_vidrio_tapa_m.webp' },
    { id: 'ch_ex_aceituna_verde_granel', nombre: 'Aceituna Verde Granel', precioBase: 5.40, imagen: 'img/ch_ex_aceituna_verde_granel.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 200, maxGranel: 3000, defGranel: 500 },
    { id: 'ch_ex_alimex_salchicha_450g', nombre: 'Alimex Salchicha 450g', precioBase: 6.14, imagen: 'img/ch_ex_alimex_salchicha_450g.webp' },
    { id: 'ch_ex_alimex_salchicha_viena_225g', nombre: 'Alimex Salchicha Viena 225g', precioBase: 3.45, imagen: 'img/ch_ex_alimex_salchicha_viena_225g.webp' },
    { id: 'ch_ex_campestre_mantequilla_500g', nombre: 'Campestre Mantequilla 500g', precioBase: 8.77, imagen: 'img/ch_ex_campestre_mantequilla_500g.webp' },
    { id: 'ch_ex_caracas_mortadela_500g', nombre: 'Caracas Mortadela 500g', precioBase: 1.87, imagen: 'img/ch_ex_caracas_mortadela_500g.webp' },
    { id: 'ch_ex_chorizo', nombre: 'Chorizo', precioBase: 8.25, imagen: 'img/ch_ex_chorizo.webp' },
    { id: 'ch_ex_chuleta_ahumada_x_kg', nombre: 'Chuleta Ahumada x kg', precioBase: 10.13, imagen: 'img/ch_ex_chuleta_ahumada_x_kg.webp' },
    { id: 'ch_ex_con_todo_mortadela_900g', nombre: 'Con Todo Mortadela 900g', precioBase: 2.28, imagen: 'img/ch_ex_con_todo_mortadela_900g.webp' },
    { id: 'ch_ex_daza_huesito_ahumado', nombre: 'Daza Huesito Ahumado', precioBase: 1.31, imagen: 'img/ch_ex_daza_huesito_ahumado.webp' },
    { id: 'ch_ex_emanuel_tequenos_10_un', nombre: 'Emanuel Tequeños 10 un.', precioBase: 3.59, imagen: 'img/ch_ex_emanuel_tequenos_10_un.webp' },
    { id: 'ch_ex_emanuel_tequenos_20_un', nombre: 'Emanuel Tequeños 20 un.', precioBase: 2.91, imagen: 'img/ch_ex_emanuel_tequenos_20_un.webp' },
    { id: 'ch_ex_embutido_mortadela_900g_pieza_envuelta', nombre: 'Embutido / Mortadela 900g (Pieza envuelta marrón)', precioBase: 2.68, imagen: 'img/ch_ex_embutido_mortadela_900g_pieza_envuelta.webp' },
    { id: 'ch_ex_embutido_salchichon_pieza_amarilla_roj', nombre: 'Embutido / Salchichón (Pieza amarilla/roja)', precioBase: 1.87, imagen: 'img/ch_ex_embutido_salchichon_pieza_amarilla_roj.webp' },
    { id: 'ch_ex_fideos_pasta_instantanea_paquetes_verd', nombre: 'Fideos / Pasta Instantánea (Paquetes verdes/morados/naranjas)', precioBase: 1.15, imagen: 'img/ch_ex_fideos_pasta_instantanea_paquetes_verd.webp' },
    { id: 'ch_ex_fiesta_larga_salchicha', nombre: 'Fiesta Larga Salchicha', precioBase: 5.16, imagen: 'img/ch_ex_fiesta_larga_salchicha.webp' },
    { id: 'ch_ex_fiesta_pollo_corta_salchicha', nombre: 'Fiesta Pollo / Corta Salchicha', precioBase: 3.42, imagen: 'img/ch_ex_fiesta_pollo_corta_salchicha.webp' },
    { id: 'ch_ex_galletas_snacks_cajas_rojas_verdes_cho', nombre: 'Galletas / Snacks (Cajas rojas/verdes Chocolisto / Frutas)', precioBase: 2.82, imagen: 'img/ch_ex_galletas_snacks_cajas_rojas_verdes_cho.webp' },
    { id: 'ch_ex_gion_jamon_mortadela_900g_presentacion', nombre: 'Gion Jamón / Mortadela 900g (Presentación 1)', precioBase: 1.87, imagen: 'img/ch_ex_gion_jamon_mortadela_900g_presentacion.webp' },
    { id: 'ch_ex_gion_jamon_mortadela_900g_presentacion_2', nombre: 'Gion Jamón / Mortadela 900g (Presentación 2)', precioBase: 2.68, imagen: 'img/ch_ex_gion_jamon_mortadela_900g_presentacion_2.webp' },
    { id: 'ch_ex_masa_chorizo', nombre: 'Masa Chorizo', precioBase: 1.07, imagen: 'img/ch_ex_masa_chorizo.webp' },
    { id: 'ch_ex_maza_broza_1kg', nombre: 'Maza Broza 1kg', precioBase: 3.25, imagen: 'img/ch_ex_maza_broza_1kg.webp' },
    { id: 'ch_ex_maza_broza_500g', nombre: 'Maza Broza 500g', precioBase: 1.80, imagen: 'img/ch_ex_maza_broza_500g.webp' },
    { id: 'ch_ex_monserratina_chorizo_pq', nombre: 'Monserratina Chorizo PQ', precioBase: 4.47, imagen: 'img/ch_ex_monserratina_chorizo_pq.webp' },
    { id: 'ch_ex_mortadela_embutido', nombre: 'Mortadela / Embutido', precioBase: 0.79, imagen: 'img/ch_ex_mortadela_embutido.webp' },
    { id: 'ch_ex_mortadela_embutido_2', nombre: 'Mortadela / Embutido', precioBase: 0.79, imagen: 'img/ch_ex_mortadela_embutido_2.webp' },
    { id: 'ch_ex_naldin_cheddar_facilita', nombre: 'Naldin Cheddar Facilita', precioBase: 1.87, imagen: 'img/ch_ex_naldin_cheddar_facilita.webp' },
    { id: 'ch_ex_nuggets_x_kg', nombre: 'Nuggets x kg', precioBase: 13.85, imagen: 'img/ch_ex_nuggets_x_kg.webp' },
    { id: 'ch_ex_olmo_mortadela_450g', nombre: 'Olmo Mortadela 450g', precioBase: 1.19, imagen: 'img/ch_ex_olmo_mortadela_450g.webp' },
    { id: 'ch_ex_oscar_mayer_jumbo_salchicha', nombre: 'Oscar Mayer Jumbo Salchicha', precioBase: 7.74, imagen: 'img/ch_ex_oscar_mayer_jumbo_salchicha.webp' },
    { id: 'ch_ex_papas_congeladas_1kg', nombre: 'Papas Congeladas 1kg', precioBase: 4.30, imagen: 'img/ch_ex_papas_congeladas_1kg.webp' },
    { id: 'ch_ex_pasta_capri_paquete_verde_transparente', nombre: 'Pasta Capri (Paquete verde/transparente)', precioBase: 1.75, imagen: 'img/ch_ex_pasta_capri_paquete_verde_transparente.webp' },
    { id: 'ch_ex_pasta_capri_bebes_corta_caja_y_paquete', nombre: 'Pasta Capri Bebés / Corta (Caja y paquete)', precioBase: 1.73, imagen: 'img/ch_ex_pasta_capri_bebes_corta_caja_y_paquete.webp' },
    { id: 'ch_ex_pasta_ronco_pluma_vermicelli_linguini_', nombre: 'Pasta Ronco Pluma / Vermicelli / Linguini (Paquete rojo)', precioBase: 0.98, imagen: 'img/ch_ex_pasta_ronco_pluma_vermicelli_linguini_.webp' },
    { id: 'ch_ex_pechuga_cocida_800g', nombre: 'Pechuga Cocida 800g', precioBase: 5.41, imagen: 'img/ch_ex_pechuga_cocida_800g.webp' },
    { id: 'ch_ex_plumrose_corta_salchicha', nombre: 'Plumrose Corta Salchicha', precioBase: 5.97, imagen: 'img/ch_ex_plumrose_corta_salchicha.webp' },
    { id: 'ch_ex_plumrose_larga_salchicha', nombre: 'Plumrose Larga Salchicha', precioBase: 9.33, imagen: 'img/ch_ex_plumrose_larga_salchicha.webp' },
    { id: 'ch_ex_plumrose_mortadela_especial_pieza_envu', nombre: 'Plumrose Mortadela Especial (Pieza envuelta azul/blanca)', precioBase: 3.15, imagen: 'img/ch_ex_plumrose_mortadela_especial_pieza_envu.webp' },
    { id: 'ch_ex_plumrose_polaca_deli', nombre: 'Plumrose Polaca Deli', precioBase: 8.10, imagen: 'img/ch_ex_plumrose_polaca_deli.webp' },
    { id: 'ch_ex_punta_monte_especial', nombre: 'Punta Monte Especial', precioBase: 4.16, imagen: 'img/ch_ex_punta_monte_especial.webp' },
    { id: 'ch_ex_punta_norte_mortadela_900g', nombre: 'Punta Norte Mortadela 900g', precioBase: 2.43, imagen: 'img/ch_ex_punta_norte_mortadela_900g.webp' },
    { id: 'ch_ex_purisima_mantequilla', nombre: 'Purísima Mantequilla', precioBase: 6.77, imagen: 'img/ch_ex_purisima_mantequilla.webp' },
    { id: 'ch_ex_sal_ensal_refinada_bulto_azul_blanco', nombre: 'Sal Ensal Refinada (Bulto azul/blanco)', precioBase: 1.81, imagen: 'img/ch_ex_sal_ensal_refinada_bulto_azul_blanco.webp' },
    { id: 'ch_ex_sal_mia_refinada_bulto_azul_blanco', nombre: 'Sal Mía Refinada (Bulto azul/blanco)', precioBase: 3.74, imagen: 'img/ch_ex_sal_mia_refinada_bulto_azul_blanco.webp' },
    { id: 'ch_ex_salchichon_salchipollo_corral', nombre: 'Salchichón / Salchipollo Corral', precioBase: 5.61, imagen: 'img/ch_ex_salchichon_salchipollo_corral.webp' },
    { id: 'ch_ex_tamarindo_panela', nombre: 'Tamarindo Panela', precioBase: 3.28, imagen: 'img/ch_ex_tamarindo_panela.webp' },
    { id: 'ch_ex_tequeno_bankt_10_un', nombre: 'Tequeño Bankt 10 un.', precioBase: 3.85, imagen: 'img/ch_ex_tequeno_bankt_10_un.webp' },
    { id: 'ch_ex_tequeno_bankt_20_un', nombre: 'Tequeño Bankt 20 un.', precioBase: 7.02, imagen: 'img/ch_ex_tequeno_bankt_20_un.webp' },
    { id: 'ch_ex_tequeno_bankt_25_un', nombre: 'Tequeño Bankt 25 un.', precioBase: 4.60, imagen: 'img/ch_ex_tequeno_bankt_25_un.webp' },
    { id: 'ch_ex_tequeno_bankt_50_un', nombre: 'Tequeño Bankt 50 un.', precioBase: 8.63, imagen: 'img/ch_ex_tequeno_bankt_50_un.webp' },
    { id: 'ch_ex_tito_masa_1kg', nombre: 'Tito Masa 1kg', precioBase: 2.12, imagen: 'img/ch_ex_tito_masa_1kg.webp' },
    { id: 'ch_ex_tito_masa_500g', nombre: 'Tito Masa 500g', precioBase: 1.24, imagen: 'img/ch_ex_tito_masa_500g.webp' },
    { id: 'ch_ex_tito_tequeno_25_un', nombre: 'Tito Tequeño 25 un.', precioBase: 5.14, imagen: 'img/ch_ex_tito_tequeno_25_un.webp' },
    { id: 'ch_ex_tito_tequeno_50_un', nombre: 'Tito Tequeño 50 un.', precioBase: 10.59, imagen: 'img/ch_ex_tito_tequeno_50_un.webp' },
    { id: 'ch_ex_tito_tequeno_escolar_10_un', nombre: 'Tito Tequeño Escolar 10 un.', precioBase: 4.00, imagen: 'img/ch_ex_tito_tequeno_escolar_10_un.webp' },
    { id: 'ch_ex_tito_tequeno_escolar_20_un', nombre: 'Tito Tequeño Escolar 20 un.', precioBase: 7.61, imagen: 'img/ch_ex_tito_tequeno_escolar_20_un.webp' },
    { id: 'ch_ex_torondoy_paisa_mantequilla', nombre: 'Torondoy / Paisa Mantequilla', precioBase: 8.87, imagen: 'img/ch_ex_torondoy_paisa_mantequilla.webp' },
    { id: 'ch_ex_zu_masa_1kg', nombre: 'ZU Masa 1kg', precioBase: 1.94, imagen: 'img/ch_ex_zu_masa_1kg.webp' },
    { id: 'ch_ex_zu_masa_500g', nombre: 'ZU Masa 500g', precioBase: 1.10, imagen: 'img/ch_ex_zu_masa_500g.webp' },
    { id: 'ch_ex_embutido_mortadela_en_barra_roja_grand', nombre: 'Embutido / Mortadela en barra roja grande (Congelador inferior)', precioBase: 0, imagen: 'img/ch_ex_embutido_mortadela_en_barra_roja_grand.webp' },
    { id: 'ch_ex_queso_amarillo_blanco_en_barra_congela', nombre: 'Queso Amarillo / Blanco en barra (Congelador inferior)', precioBase: 0, imagen: 'img/ch_ex_queso_amarillo_blanco_en_barra_congela.webp' }
  ],
  carnes: [
    { id: 'cn_carne_molida_kg', nombre: 'Carne molida', precioBase: 9.56, imagen: 'img/cn_carne_molida_kg.webp', badge: 'TOP', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 4000, defGranel: 1000 },
    { id: 'cn_bisteck_kg', nombre: 'Carne bistec', precioBase: 10.10, imagen: 'img/cn_bisteck_kg.webp', badge: 'POPULAR', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 4000, defGranel: 1000 },
    { id: 'cn_chuleta_cochino_kg', nombre: 'Chuleta cochino', precioBase: 9.03, imagen: 'img/ch_ex_chuleta_ahumada_x_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 4000, defGranel: 1000 },
    { id: 'cn_costilla_res_kg', nombre: 'Costilla', precioBase: 6.57, imagen: 'img/cn_costilla_res_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 4000, defGranel: 1000 },
    { id: 'cn_lagarto_kg', nombre: 'Lagarto', precioBase: 6.57, imagen: 'img/cn_lagarto_reina_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 4000, defGranel: 1000 },
    { id: 'cn_hueso_kg', nombre: 'Hueso', precioBase: 0, imagen: 'img/ch_ex_daza_huesito_ahumado.webp', esGranel: false },
    { id: 'cn_pechuga_pollo_kg', nombre: 'Pechuga', precioBase: 6.35, imagen: 'img/cn_pechuga_pollo_kg.webp', badge: 'FRESCO', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 4000, defGranel: 1000 },
    { id: 'cn_muslo_pollo_kg', nombre: 'Muslo', precioBase: 5.82, imagen: 'img/cn_muslo_pollo_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 4000, defGranel: 1000 },
    { id: 'cn_pollo_kg', nombre: 'Pollo', precioBase: 5.28, imagen: 'img/cn_pollo_milpollos_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 250, minGranel: 1000, maxGranel: 6000, defGranel: 2000 },
    { id: 'cn_adobo_kg', nombre: 'Adobo', precioBase: 10.10, imagen: 'img/cn_carne_guisar_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 4000, defGranel: 1000 },
    { id: 'cn_chuleta_ahumada_kg', nombre: 'Chuleta ahumada', precioBase: 10.10, imagen: 'img/ch_ex_chuleta_ahumada_x_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 4000, defGranel: 1000 },
    { id: 'cn_solomo_kg', nombre: 'Solomo', precioBase: 12.77, imagen: 'img/cn_solomo_cuerito_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 4000, defGranel: 1000 },
    { id: 'cn_punta_trasera_kg', nombre: 'Punta trasera', precioBase: 10.10, imagen: 'img/cn_punta_trasera_kg.webp', badge: 'PREMIUM', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 4000, defGranel: 1000 },
    { id: 'cn_chinchurria_kg', nombre: 'Chinchurria', precioBase: 3.68, imagen: 'img/cn_carne_mechar_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 4000, defGranel: 1000 },
    { id: 'cn_mondongo_kg', nombre: 'Mondongo', precioBase: 3.68, imagen: 'img/cn_strogonoff_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 4000, defGranel: 1000 },
    { id: 'cn_chorizo_kg', nombre: 'Chorizo', precioBase: 10.10, imagen: 'img/ch_ex_chorizo.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 4000, defGranel: 1000 },
    { id: 'cn_panza_kg', nombre: 'Panza', precioBase: 5.28, imagen: 'img/cn_muchacho_cuad_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 4000, defGranel: 1000 },
    { id: 'cn_pata_kg', nombre: 'Pata', precioBase: 5.28, imagen: 'img/cn_pata_pollo_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 4000, defGranel: 1000 },
    { id: 'cn_higado_res_kg', nombre: 'Hígado', precioBase: 9.03, imagen: 'img/cn_higado_res_kg.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 4000, defGranel: 1000 }
  ],
  panaderia: [
    { id: 'pa_pan_sobado', nombre: 'Pan Sobado / Piñita Artesanal', precioBase: 0, imagen: 'img/p_pan_sobado.webp', badge: 'FRESCO', sub: 'panes', marca: 'Panadería Artesanal', desc: 'Pan artesanal suave del día' },
    { id: 'pa_pan_baguette', nombre: 'Pan Baguette Francés', precioBase: 0, imagen: 'img/p_pan_baguette.webp', sub: 'panes', marca: 'Panadería Artesanal', desc: 'Corteza crujiente recién horneado' },
    { id: 'pa_pan_canilla', nombre: 'Pan Canilla Tradicional', precioBase: 0, imagen: 'img/p_pan_baguette.webp', badge: 'Recién Horneado', sub: 'panes', marca: 'Panadería El Centro', desc: 'Barra crujiente 250g' },
    { id: 'pa_pan_campesino', nombre: 'Pan Campesino Grande', precioBase: 0, imagen: 'img/p_pan_sobado.webp', sub: 'panes', marca: 'Panadería El Centro', desc: 'Corteza dorada • 500g' },
    { id: 'pa_croissant', nombre: 'Croissant de Mantequilla', precioBase: 0, imagen: 'img/p_pan_sobado.webp', sub: 'panes', marca: 'Boulangerie Local', desc: 'Hojaldre francés crujiente' },
    { id: 'pa_cachito_jamon', nombre: 'Cachitos de Jamón', precioBase: 1.50, imagen: 'img/p_pan_sobado.webp', badge: 'Favorito Nirgua', sub: 'salados', marca: 'Panadería La Especial', desc: 'Relleno de jamón ahumado' },
    { id: 'pa_pan_bono', nombre: 'Pan de Bono / Queso', precioBase: 2.00, imagen: 'img/p_pan_sobado.webp', sub: 'salados', marca: 'Horneado Artesanal', desc: 'Suave y tibio • 4 uds' },
    { id: 'pa_golfeado', nombre: 'Golfeados con Queso', precioBase: 2.50, imagen: 'img/p_ponque.webp', badge: 'Top Ventas', sub: 'dulces', marca: 'Dulcería Criolla', desc: 'Papelón, anís y queso' },
    { id: 'pa_torta_tres_leches', nombre: 'Torta Tres Leches (Porción)', precioBase: 3.00, imagen: 'img/p_quesillo.webp', sub: 'dulces', marca: 'Repostería Nirgua', desc: 'Bizcocho húmedo • Porción' },
    { id: 'pa_palmeritas', nombre: 'Palmeritas / Galletas', precioBase: 1.60, imagen: 'img/v34.webp', sub: 'dulces', marca: 'Repostería Nirgua', desc: 'Paquete 6 unidades' },
    { id: 'pa_quesillo', nombre: 'Quesillo Casero (Porción)', precioBase: 2.50, imagen: 'img/p_quesillo.webp', badge: 'DULCE', sub: 'dulces', marca: 'Panadería Artesanal', desc: 'Caramelo artesanal de la casa' },
    { id: 'pa_ponque', nombre: 'Ponqué con Pasas', precioBase: 2.00, imagen: 'img/p_ponque.webp', badge: 'DULCE', sub: 'dulces', marca: 'Panadería Artesanal', desc: 'Esponjoso tradicional' },
    { id: 'pa_galletas_charmy', nombre: 'Galletas Charmy Brownie', precioBase: 1.64, imagen: 'img/v34.webp' },
    // --- NUEVOS PANADERÍA Y GALLETAS DEL INVENTARIO ---
    { id: 'pa_ponque_paneton_caja', nombre: 'Ponqué / Panetón Frutas y Choc. Caja', precioBase: 2.82, imagen: 'img/pa_ponque_paneton_caja.webp' },
    { id: 'pa_ducales_deleitinas', nombre: 'Ducales / Deleitinas Galletas 3-4 Tacos', precioBase: 2.96, imagen: 'img/pa_ducales_deleitinas.webp' },
    { id: 'pa_galletas_katy_oreo', nombre: 'Galletas Katy / Oreo Multipack Familiar', precioBase: 2.63, imagen: 'img/pa_galletas_katy_oreo.webp' },
    { id: 'pa_galletas_marilu_270g', nombre: 'Galletas Marilú 270g Paquete', precioBase: 2.34, imagen: 'img/pa_galletas_marilu_270g.webp' },
    { id: 'pa_saltin_noel_3tacos', nombre: 'Saltín Noel Galletas 3 Tacos', precioBase: 2.28, imagen: 'img/pa_saltin_noel_3tacos.webp' },
    { id: 'pa_galletas_cooky_chips', nombre: 'Galletas Cooky Chips / Chiquilín Paquete', precioBase: 2.08, imagen: 'img/pa_galletas_cooky_chips.webp' },
    { id: 'pa_galletas_mini_brownies_puig', nombre: 'Galletas Mini Brownies Puig Paquete', precioBase: 1.93, imagen: 'img/pa_galletas_mini_brownies_puig.webp' },
    { id: 'pa_galletas_safari_choco', nombre: 'Galletas Safari Choco Paquete', precioBase: 1.47, imagen: 'img/pa_galletas_safari_choco.webp' },
    { id: 'pa_pan_sandwich_hoho', nombre: 'Pan de Sándwich / Ponqués Ho! Ho!', precioBase: 0, imagen: 'img/pa_pan_sandwich_hoho.webp' },

    // --- NUEVOS PRODUCTOS CATÁLOGO UNIFICADO (+$0.18 INCLUIDO) ---
    { id: 'pa_ex_charmy_180g', nombre: 'Charmy 180g', precioBase: 1.64, imagen: 'img/pa_ex_charmy_180g.webp' },
    { id: 'pa_ex_galletas_cooky_chips_chocolate', nombre: 'Galletas Cooky Chips (Chocolate)', precioBase: 2.08, imagen: 'img/pa_ex_galletas_cooky_chips_chocolate.webp' },
    { id: 'pa_ex_galletas_katy', nombre: 'Galletas Katy', precioBase: 2.63, imagen: 'img/pa_ex_galletas_katy.webp' },
    { id: 'pa_ex_galletas_mini_brownies_pug', nombre: 'Galletas Mini Brownies (Pug)', precioBase: 1.93, imagen: 'img/pa_ex_galletas_mini_brownies_pug.webp' },
    { id: 'pa_ex_galletas_rex', nombre: 'Galletas Rex', precioBase: 1.64, imagen: 'img/pa_ex_galletas_rex.webp' },
    { id: 'pa_ex_galletas_safari', nombre: 'Galletas Safari', precioBase: 1.47, imagen: 'img/pa_ex_galletas_safari.webp' },
    { id: 'pa_ex_oreo_multipack_4_etiqueta_1', nombre: 'Oreo Multipack 4 (Etiqueta 1)', precioBase: 2.63, imagen: 'img/pa_ex_oreo_multipack_4_etiqueta_1.webp' },
    { id: 'pa_ex_oreo_presentacion_2', nombre: 'Oreo Presentación 2', precioBase: 2.60, imagen: 'img/pa_ex_oreo_presentacion_2.webp' },
    { id: 'pa_ex_pan_de_sandwich_ponque_grande', nombre: 'Pan de Sándwich / Ponqué grande', precioBase: 0, imagen: 'img/pa_ex_pan_de_sandwich_ponque_grande.webp' },
    { id: 'pa_ex_ponque_pan_etiqueta_lateral_1', nombre: 'Ponqué / Pan (etiqueta lateral 1)', precioBase: 0, imagen: 'img/pa_ex_ponque_pan_etiqueta_lateral_1.webp' },
    { id: 'pa_ex_ponque_pan_etiqueta_lateral_2', nombre: 'Ponqué / Pan (etiqueta lateral 2)', precioBase: 0, imagen: 'img/pa_ex_ponque_pan_etiqueta_lateral_2.webp' },
    { id: 'pa_ex_ponque_paneton_frutas_y_chocolate', nombre: 'Ponqué / Panetón Frutas y Chocolate', precioBase: 2.82, imagen: 'img/pa_ex_ponque_paneton_frutas_y_chocolate.webp' },
    { id: 'pa_ex_puig_choco_chips_cooky_chips', nombre: 'Puig Choco Chips / Cooky Chips', precioBase: 2.08, imagen: 'img/pa_ex_puig_choco_chips_cooky_chips.webp' },
    { id: 'pa_ex_puig_lulu', nombre: 'Puig Lulú', precioBase: 1.90, imagen: 'img/pa_ex_puig_lulu.webp' },
    { id: 'pa_ex_puig_marilu_216g_amarilla_roja_azul', nombre: 'Puig Marilú 216g (Amarilla / Roja / Azul)', precioBase: 2.34, imagen: 'img/pa_ex_puig_marilu_216g_amarilla_roja_azul.webp' },
    { id: 'pa_ex_puig_mini_brownies', nombre: 'Puig Mini Brownies', precioBase: 1.93, imagen: 'img/pa_ex_puig_mini_brownies.webp' },
    { id: 'pa_ex_puig_rex', nombre: 'Puig Rex', precioBase: 1.64, imagen: 'img/pa_ex_puig_rex.webp' },
    { id: 'pa_ex_puig_safari_200g', nombre: 'Puig Safari 200g', precioBase: 1.47, imagen: 'img/pa_ex_puig_safari_200g.webp' },
    { id: 'pa_ex_puig_wafer', nombre: 'Puig Wafer', precioBase: 1.27, imagen: 'img/pa_ex_puig_wafer.webp' },
    { id: 'pa_ex_salricas_presentacion_1', nombre: 'Salricas (Presentación 1)', precioBase: 2.28, imagen: 'img/pa_ex_salricas_presentacion_1.webp' },
    { id: 'pa_ex_salricas_presentacion_3', nombre: 'Salricas (Presentación 3)', precioBase: 1.78, imagen: 'img/pa_ex_salricas_presentacion_3.webp' },
    { id: 'pa_ex_trigo_de_oro_palitos', nombre: 'Trigo de Oro Palitos', precioBase: 1.17, imagen: 'img/pa_ex_trigo_de_oro_palitos.webp' },
    { id: 'pa_ex_coco_raneo_tia_yoli', nombre: 'Coco Raneo / Tía Yoli', precioBase: 0, imagen: 'img/pa_ex_coco_raneo_tia_yoli.webp' },
    { id: 'pa_ex_deleitinas', nombre: 'Deleitinas', precioBase: 0, imagen: 'img/pa_ex_deleitinas.webp' },
    { id: 'pa_ex_galletas_fiesta', nombre: 'Galletas Fiesta', precioBase: 0, imagen: 'img/pa_ex_galletas_fiesta.webp' },
    { id: 'pa_ex_ho_ho', nombre: 'Ho! Ho!', precioBase: 0, imagen: 'img/pa_ex_ho_ho.webp' },
    { id: 'pa_ex_katy_vainilla', nombre: 'Katy Vainilla', precioBase: 0, imagen: 'img/pa_ex_katy_vainilla.webp' },
    { id: 'pa_ex_limon_tv', nombre: 'Limón TV', precioBase: 0, imagen: 'img/pa_ex_limon_tv.webp' },
    { id: 'pa_ex_maria_chocolate', nombre: 'María Chocolate', precioBase: 0, imagen: 'img/pa_ex_maria_chocolate.webp' },
    { id: 'pa_ex_mini_chips', nombre: 'Mini Chips', precioBase: 0, imagen: 'img/pa_ex_mini_chips.webp' },
    { id: 'pa_ex_tico_rico', nombre: 'Tico Rico', precioBase: 0, imagen: 'img/pa_ex_tico_rico.webp' }
  ],
  verduras: [
    { id: 'vf_tomate', nombre: 'Tomate Perita (kg)', precioBase: 1.80, imagen: 'img/vf_tomate.webp', badge: 'FRESCO', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_cebolla', nombre: 'Cebolla Blanca (kg)', precioBase: 1.60, imagen: 'img/vf_cebolla.webp', badge: 'FRESCO', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_papa', nombre: 'Papa Comercial (kg)', precioBase: 2.00, imagen: 'img/vf_papa.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_zanahoria', nombre: 'Zanahoria Fresca (kg)', precioBase: 1.50, imagen: 'img/vf_zanahoria.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_cambur', nombre: 'Cambur (kg)', precioBase: 0.62, imagen: 'img/vf_cambur.webp', badge: 'FRUTA', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_platano', nombre: 'Plátano Verde (kg)', precioBase: 1.40, imagen: 'img/vf_platano.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_papaya', nombre: 'Lechosa / Papaya (kg)', precioBase: 1.30, imagen: 'img/vf_papaya.webp', badge: 'FRUTA', esGranel: true, unidadMedida: 'g', pasoGranel: 250, minGranel: 500, maxGranel: 4000, defGranel: 1000 },
    { id: 'vf_aguacate', nombre: 'Aguacate Nacional (Und)', precioBase: 1.20, imagen: 'img/vf_aguacate.webp', badge: 'TOP' },

    // --- NUEVOS PRODUCTOS CATÁLOGO UNIFICADO (+$0.18 INCLUIDO) ---
    { id: 'vf_ex_aguacate_polo_a_granel_en_cesta', nombre: 'Aguacate Polo (A granel en cesta)', precioBase: 2.14, imagen: 'img/vf_ex_aguacate_polo_a_granel_en_cesta.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_ex_aji_dulce_a_granel_en_cesta', nombre: 'Ají Dulce (A granel en cesta)', precioBase: 1.70, imagen: 'img/vf_ex_aji_dulce_a_granel_en_cesta.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_ex_batata_amarilla_a_granel_en_cesta', nombre: 'Batata Amarilla (A granel en cesta)', precioBase: 2.36, imagen: 'img/vf_ex_batata_amarilla_a_granel_en_cesta.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_ex_cebolla_morada_a_granel_en_cesta', nombre: 'Cebolla Morada (A granel en cesta)', precioBase: 1.49, imagen: 'img/vf_ex_cebolla_morada_a_granel_en_cesta.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_ex_guayaba_mango_a_granel_en_cesta', nombre: 'Guayaba / Mango (A granel en cesta)', precioBase: 0.83, imagen: 'img/vf_ex_guayaba_mango_a_granel_en_cesta.webp', badge: 'FRUTA', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_ex_lechosa_a_granel_en_cesta', nombre: 'Lechosa (A granel en cesta)', precioBase: 1.00, imagen: 'img/vf_ex_lechosa_a_granel_en_cesta.webp', badge: 'FRUTA', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_ex_limon_a_granel_en_cesta', nombre: 'Limón (A granel en cesta)', precioBase: 1.70, imagen: 'img/vf_ex_limon_a_granel_en_cesta.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_ex_maiz_jojoto_bandeja_de_anime_con_envop', nombre: 'Maíz / Jojoto (Bandeja de anime con envoplast)', precioBase: 1.81, imagen: 'img/vf_ex_maiz_jojoto_bandeja_de_anime_con_envop.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_ex_ocumo_blanco_a_granel_en_cesta', nombre: 'Ocumo Blanco (A granel en cesta)', precioBase: 1.27, imagen: 'img/vf_ex_ocumo_blanco_a_granel_en_cesta.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_ex_papa_a_granel_en_cesta', nombre: 'Papa (A granel en cesta)', precioBase: 1.81, imagen: 'img/vf_ex_papa_a_granel_en_cesta.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_ex_parchita_guayaba_a_granel_en_cesta', nombre: 'Parchita / Guayaba (A granel en cesta)', precioBase: 0.45, imagen: 'img/vf_ex_parchita_guayaba_a_granel_en_cesta.webp', badge: 'FRUTA', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_ex_patilla_a_granel_en_cesta', nombre: 'Patilla (A granel en cesta)', precioBase: 2.68, imagen: 'img/vf_ex_patilla_a_granel_en_cesta.webp', badge: 'FRUTA', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_ex_pepino_calabacin_a_granel_en_cesta', nombre: 'Pepino / Calabacín (A granel en cesta)', precioBase: 0.83, imagen: 'img/vf_ex_pepino_calabacin_a_granel_en_cesta.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_ex_pimenton_amarillo_a_granel_en_cesta', nombre: 'Pimentón Amarillo (A granel en cesta)', precioBase: 2.68, imagen: 'img/vf_ex_pimenton_amarillo_a_granel_en_cesta.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_ex_pimenton_rojo_a_granel_en_cesta', nombre: 'Pimentón Rojo (A granel en cesta)', precioBase: 1.70, imagen: 'img/vf_ex_pimenton_rojo_a_granel_en_cesta.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_ex_remolacha_a_granel_en_cesta', nombre: 'Remolacha (A granel en cesta)', precioBase: 1.00, imagen: 'img/vf_ex_remolacha_a_granel_en_cesta.webp', esGranel: true, unidadMedida: 'g', pasoGranel: 100, minGranel: 250, maxGranel: 3000, defGranel: 1000 },
    { id: 'vf_ex_berenjena_a_granel_en_cesta', nombre: 'Berenjena (A granel en cesta)', precioBase: 0, imagen: 'img/vf_ex_berenjena_a_granel_en_cesta.webp' },
    { id: 'vf_ex_ocumo_name_a_granel_en_cesta', nombre: 'Ocumo / Ñame (A granel en cesta)', precioBase: 0, imagen: 'img/vf_ex_ocumo_name_a_granel_en_cesta.webp' },
    { id: 'vf_ex_yuca_a_granel_en_cesta', nombre: 'Yuca (A granel en cesta)', precioBase: 0, imagen: 'img/vf_ex_yuca_a_granel_en_cesta.webp' }
  ],
  bebidas: [
    { id: 'b_solera_azul', nombre: 'Solera Light (Azul)', precioBase: 1.50, imagen: 'img/b_solera_azul.webp', badge: 'FRÍA' },
    { id: 'b_solera_verde', nombre: 'Solera Classic (Verde)', precioBase: 1.20, imagen: 'img/b_solera_verde.webp', badge: 'PREMIUM' },
    { id: 'b_polar_light_lata', nombre: 'Polar Light (Lata 250ml)', precioBase: 1.00, imagen: 'img/b_polar_light_lata.webp', badge: 'FRÍA' },
    { id: 'b_polar_light_botella', nombre: 'Polar Light (Botella)', precioBase: 1.00, imagen: 'img/b_polar_light_botella.webp', badge: 'FRÍA' },
    { id: 'b_polar_lata', nombre: 'Polar Pilsen (Lata 250ml)', precioBase: 1.00, imagen: 'img/b_polar_lata.webp', badge: 'POPULAR' },
    { id: 'b_polarcita_botella', nombre: 'Polarcita Pilsen (Botella)', precioBase: 1.00, imagen: 'img/b_polarcita_botella.webp', badge: 'POPULAR' },
    { id: 'b_carorena_blanca_lata', nombre: 'Sangría Caroreña Blanca', precioBase: 1.50, imagen: 'img/b_carorena_blanca_lata.webp', badge: 'SANGRÍA' },
    { id: 'b_carorena_verano_lata', nombre: 'Sangría Caroreña Tinta', precioBase: 1.50, imagen: 'img/b_carorena_verano_lata.webp', badge: 'SANGRÍA' },
    { id: 'b_carorena_botella_175l', nombre: 'Sangría Caroreña 1.75L', precioBase: 6.50, imagen: 'img/b_carorena_botella_175l.webp', badge: 'TOP' },
    { id: 'b_pepsi_2l', nombre: 'Refresco Pepsi 2L', precioBase: 1.49, imagen: 'img/b_pepsi_2l.webp' },
    { id: 'b_pepsi_15l', nombre: 'Refresco Pepsi 1.5L', precioBase: 1.28, imagen: 'img/b_pepsi_15l.webp' },
    { id: 'b_pepsi_1l', nombre: 'Refresco Pepsi 1L', precioBase: 1.08, imagen: 'img/b_pepsi_1l.webp' },
    { id: 'b_pepsi_light_lata', nombre: 'Pepsi Light (Lata)', precioBase: 1.10, imagen: 'img/b_pepsi_light_lata.webp' },
    { id: 'b_golden_manzanita_2l', nombre: 'Golden Manzanita 2L', precioBase: 1.22, imagen: 'img/b_golden_manzanita_2l.webp' },
    { id: 'b_golden_kolita_2l', nombre: 'Golden Kolita 2L', precioBase: 1.22, imagen: 'img/b_golden_kolita_2l.webp' },
    { id: 'b_golden_uva_2l', nombre: 'Golden Uva 2L', precioBase: 1.22, imagen: 'img/b_golden_uva_2l.webp' },
    { id: 'b1', nombre: 'Coca-Cola 1.5L', precioBase: 1.16, imagen: 'img/b1.webp' },
    { id: 'b3', nombre: 'Maltín Polar (Pack)', precioBase: 15.00, imagen: 'img/b3.webp', badge: 'PACK' },
    { id: 'b4', nombre: 'Jugo Yukery Durazno 1L', precioBase: 1.80, imagen: 'img/b4.webp' },
    { id: 'b5', nombre: 'Agua Mineral 5L', precioBase: 2.50, imagen: 'img/b5.webp' },
    { id: 'b6', nombre: 'Energizante Monster', precioBase: 2.80, imagen: 'img/b6.webp' },
    // --- NUEVAS BEBIDAS DEL INVENTARIO ---
    { id: 'b_jugo_santal_light_1l', nombre: 'Jugo Santal Light Manzana 1L Tetra Pak', precioBase: 2.23, imagen: 'img/b_jugo_santal_light_1l.webp' },
    { id: 'b_gatorade_powerade_500ml', nombre: 'Gatorade / Powerade 500ml Botella', precioBase: 1.62, imagen: 'img/b_gatorade_powerade_500ml.webp' },
    { id: 'b_jugo_santal_manzana_1l', nombre: 'Jugo Santal Manzana Tradicional 1L', precioBase: 2.23, imagen: 'img/b_jugo_santal_manzana_1l.webp' },
    { id: 'b_chinotto_2l', nombre: 'Chinotto Refresco 2 Litros', precioBase: 1.22, imagen: 'img/b_chinotto_2l.webp' },
    { id: 'b_refresco_glup_2l', nombre: 'Refresco Glup 2 Litros', precioBase: 1.04, imagen: 'img/b_refresco_glup_2l.webp' },
    { id: 'b_bebida_thesun_15l', nombre: 'Bebida The Sun Limón / Cítrico 1.5L', precioBase: 1.02, imagen: 'img/b_bebida_thesun_15l.webp' },
    { id: 'b_golden_refresco_15l', nombre: 'Golden Refresco 1.5 Litros', precioBase: 0.98, imagen: 'img/b_golden_refresco_15l.webp' },
    { id: 'b_agua_mineral_15l', nombre: 'Agua Mineral Embotellada 1.5 Litros', precioBase: 0.85, imagen: 'img/b_agua_mineral_15l.webp' },
    { id: 'b_agua_glacier_500ml', nombre: 'Agua Glacier Purificada 355ml / 500ml', precioBase: 0.40, imagen: 'img/b_agua_glacier_500ml.webp' },
    { id: 'b_refrescos_cool_2l', nombre: 'Refrescos Cool 2L Surtidos', precioBase: 1.15, imagen: 'img/b_refrescos_cool_2l.webp' },

    // --- NUEVOS PRODUCTOS CATÁLOGO UNIFICADO (+$0.18 INCLUIDO) ---
    { id: 'b_ex_7up_refresco_1_5l_botella_verde', nombre: '7Up / Refresco 1.5L (Botella verde)', precioBase: 1.18, imagen: 'img/b_ex_7up_refresco_1_5l_botella_verde.webp' },
    { id: 'b_ex_agua_mineral_botella_1_5_lt', nombre: 'Agua Mineral (botella 1.5 LT)', precioBase: 0.85, imagen: 'img/b_ex_agua_mineral_botella_1_5_lt.webp' },
    { id: 'b_ex_agua_mineral_600ml', nombre: 'Agua Mineral 600ml', precioBase: 0.54, imagen: 'img/b_ex_agua_mineral_600ml.webp' },
    { id: 'b_ex_agua_mineral_glacier_cool_generica_355', nombre: 'Agua Mineral Glacier / Cool / Genérica 355ml', precioBase: 0.40, imagen: 'img/b_ex_agua_mineral_glacier_cool_generica_355.webp' },
    { id: 'b_ex_agua_mineral_glacier_minalba', nombre: 'Agua Mineral Glacier / Minalba', precioBase: 0.40, imagen: 'img/b_ex_agua_mineral_glacier_minalba.webp' },
    { id: 'b_ex_agua_mineral_minalba_cool_1_5l', nombre: 'Agua Mineral Minalba / Cool 1.5L', precioBase: 0.85, imagen: 'img/b_ex_agua_mineral_minalba_cool_1_5l.webp' },
    { id: 'b_ex_bebidas_jugos_te_frio_en_botella_puert', nombre: 'Bebidas / Jugos / Té frío en botella (Puerta nevera)', precioBase: 1.50, imagen: 'img/b_ex_bebidas_jugos_te_frio_en_botella_puert.webp' },
    { id: 'b_ex_bonaci_agua_1_5l', nombre: 'Bonaci Agua 1.5L', precioBase: 0.66, imagen: 'img/b_ex_bonaci_agua_1_5l.webp' },
    { id: 'b_ex_cafe_amanecer_gourmet_100_g_edicion_li', nombre: 'Café Amanecer Gourmet 100 g (Edición Limitada) (Bolsa plástica)', precioBase: 1.45, imagen: 'img/b_ex_cafe_amanecer_gourmet_100_g_edicion_li.webp' },
    { id: 'b_ex_cafe_amanecer_gourmet_200_g_bolsa_plas', nombre: 'Café Amanecer Gourmet 200 g (Bolsa plástica beige/marrón)', precioBase: 2.70, imagen: 'img/b_ex_cafe_amanecer_gourmet_200_g_bolsa_plas.webp' },
    { id: 'b_ex_coca_cola_chinotto_hit_etiquetas_varia', nombre: 'Coca-Cola / Chinotto / Hit (etiquetas variantes)', precioBase: 1.24, imagen: 'img/b_ex_coca_cola_chinotto_hit_etiquetas_varia.webp' },
    { id: 'b_ex_coca_cola_hit_2_5l', nombre: 'Coca-Cola Hit 2.5L', precioBase: 1.55, imagen: 'img/b_ex_coca_cola_hit_2_5l.webp' },
    { id: 'b_ex_coca_cola_hit_2l', nombre: 'Coca-Cola Hit 2L', precioBase: 1.84, imagen: 'img/b_ex_coca_cola_hit_2l.webp' },
    { id: 'b_ex_coca_cola_psh_pequena', nombre: 'Coca-Cola PSH (Pequeña)', precioBase: 0.85, imagen: 'img/b_ex_coca_cola_psh_pequena.webp' },
    { id: 'b_ex_crystal_agua_355ml', nombre: 'Crystal Agua 355ml', precioBase: 0.48, imagen: 'img/b_ex_crystal_agua_355ml.webp' },
    { id: 'b_ex_empaque_multiple_bulto_de_bebidas', nombre: 'Empaque Múltiple (bulto de bebidas)', precioBase: 4.43, imagen: 'img/b_ex_empaque_multiple_bulto_de_bebidas.webp' },
    { id: 'b_ex_gatorade_500ml', nombre: 'Gatorade 500ml', precioBase: 2.32, imagen: 'img/b_ex_gatorade_500ml.webp' },
    { id: 'b_ex_glup_1l_sabores', nombre: 'Glup 1L Sabores', precioBase: 0.80, imagen: 'img/b_ex_glup_1l_sabores.webp' },
    { id: 'b_ex_glup_2l_sabores', nombre: 'Glup 2L Sabores', precioBase: 1.01, imagen: 'img/b_ex_glup_2l_sabores.webp' },
    { id: 'b_ex_glup_400ml', nombre: 'Glup 400ml', precioBase: 0.56, imagen: 'img/b_ex_glup_400ml.webp' },
    { id: 'b_ex_glup_2l_verde_negra_naranja_roja', nombre: 'Glup! 2L (Verde / Negra / Naranja / Roja)', precioBase: 0.52, imagen: 'img/b_ex_glup_2l_verde_negra_naranja_roja.webp' },
    { id: 'b_ex_golden_chinotto_2_lt', nombre: 'Golden / Chinotto 2 LT', precioBase: 1.22, imagen: 'img/b_ex_golden_chinotto_2_lt.webp' },
    { id: 'b_ex_golden_1_5l_botella_kolita_uva', nombre: 'Golden 1.5L (Botella kolita/uva)', precioBase: 0.98, imagen: 'img/b_ex_golden_1_5l_botella_kolita_uva.webp' },
    { id: 'b_ex_golden_1_5l_pina_kolita', nombre: 'Golden 1.5L (Piña / Kolita)', precioBase: 0.84, imagen: 'img/b_ex_golden_1_5l_pina_kolita.webp' },
    { id: 'b_ex_golden_1l_botella_pina_kolita', nombre: 'Golden 1L (Botella piña/kolita)', precioBase: 0.84, imagen: 'img/b_ex_golden_1l_botella_pina_kolita.webp' },
    { id: 'b_ex_golden_2l_botella_kolita_pina_uva', nombre: 'Golden 2L (Botella kolita/piña/uva)', precioBase: 1.22, imagen: 'img/b_ex_golden_2l_botella_kolita_pina_uva.webp' },
    { id: 'b_ex_golden_2l_etiqueta_1', nombre: 'Golden 2L (Etiqueta 1)', precioBase: 0.98, imagen: 'img/b_ex_golden_2l_etiqueta_1.webp' },
    { id: 'b_ex_hit_chinotto_presentacion_mediana', nombre: 'Hit / Chinotto (presentación mediana)', precioBase: 1.36, imagen: 'img/b_ex_hit_chinotto_presentacion_mediana.webp' },
    { id: 'b_ex_hit_gaseosas_surtidas', nombre: 'Hit / Gaseosas surtidas', precioBase: 1.47, imagen: 'img/b_ex_hit_gaseosas_surtidas.webp' },
    { id: 'b_ex_lipton_te_frio_lata', nombre: 'Lipton / Té Frío Lata', precioBase: 0.93, imagen: 'img/b_ex_lipton_te_frio_lata.webp' },
    { id: 'b_ex_lipton_400ml', nombre: 'Lipton 400ml', precioBase: 2.03, imagen: 'img/b_ex_lipton_400ml.webp' },
    { id: 'b_ex_minalba_agua_1_5l', nombre: 'Minalba Agua 1.5L', precioBase: 2.07, imagen: 'img/b_ex_minalba_agua_1_5l.webp' },
    { id: 'b_ex_minalba_agua_355ml_600ml', nombre: 'Minalba Agua 355ml / 600ml', precioBase: 1.17, imagen: 'img/b_ex_minalba_agua_355ml_600ml.webp' },
    { id: 'b_ex_natufrut_500ml', nombre: 'Natufrut 500ml', precioBase: 2.21, imagen: 'img/b_ex_natufrut_500ml.webp' },
    { id: 'b_ex_natufrut_jugo_1_5l', nombre: 'Natufrut Jugo 1.5L', precioBase: 3.75, imagen: 'img/b_ex_natufrut_jugo_1_5l.webp' },
    { id: 'b_ex_nevada_agua_1_5l', nombre: 'Nevada Agua 1.5L', precioBase: 1.67, imagen: 'img/b_ex_nevada_agua_1_5l.webp' },
    { id: 'b_ex_nevada_agua_355ml', nombre: 'Nevada Agua 355ml', precioBase: 0.83, imagen: 'img/b_ex_nevada_agua_355ml.webp' },
    { id: 'b_ex_nevada_agua_5l', nombre: 'Nevada Agua 5L', precioBase: 4.39, imagen: 'img/b_ex_nevada_agua_5l.webp' },
    { id: 'b_ex_nevada_agua_600ml', nombre: 'Nevada Agua 600ml', precioBase: 0.98, imagen: 'img/b_ex_nevada_agua_600ml.webp' },
    { id: 'b_ex_nevada_agua_gasificada_1_5l', nombre: 'Nevada Agua Gasificada 1.5L', precioBase: 1.51, imagen: 'img/b_ex_nevada_agua_gasificada_1_5l.webp' },
    { id: 'b_ex_nevada_agua_gasificada_355ml', nombre: 'Nevada Agua Gasificada 355ml', precioBase: 0.85, imagen: 'img/b_ex_nevada_agua_gasificada_355ml.webp' },
    { id: 'b_ex_pepsi_golden_lata', nombre: 'Pepsi / Golden Lata', precioBase: 1.30, imagen: 'img/b_ex_pepsi_golden_lata.webp' },
    { id: 'b_ex_pepsi_1_5l', nombre: 'Pepsi 1.5L', precioBase: 1.08, imagen: 'img/b_ex_pepsi_1_5l.webp' },
    { id: 'b_ex_pepsi_1_5l_botella_plastica_azul', nombre: 'Pepsi 1.5L (Botella plástica azul)', precioBase: 1.28, imagen: 'img/b_ex_pepsi_1_5l_botella_plastica_azul.webp' },
    { id: 'b_ex_pepsi_1l_botella_plastica_azul', nombre: 'Pepsi 1L (Botella plástica azul)', precioBase: 1.08, imagen: 'img/b_ex_pepsi_1l_botella_plastica_azul.webp' },
    { id: 'b_ex_pepsi_2l_botella_plastica_azul', nombre: 'Pepsi 2L (Botella plástica azul)', precioBase: 1.49, imagen: 'img/b_ex_pepsi_2l_botella_plastica_azul.webp' },
    { id: 'b_ex_pepsi_2l_etiqueta_1', nombre: 'Pepsi 2L (Etiqueta 1)', precioBase: 1.28, imagen: 'img/b_ex_pepsi_2l_etiqueta_1.webp' },
    { id: 'b_ex_polar_malta_1_5l', nombre: 'Polar Malta 1.5L', precioBase: 2.08, imagen: 'img/b_ex_polar_malta_1_5l.webp' },
    { id: 'b_ex_polar_malta_desechable', nombre: 'Polar Malta Desechable', precioBase: 0.95, imagen: 'img/b_ex_polar_malta_desechable.webp' },
    { id: 'b_ex_polar_malta_lata', nombre: 'Polar Malta Lata', precioBase: 1.08, imagen: 'img/b_ex_polar_malta_lata.webp' },
    { id: 'b_ex_polar_malta_retornable', nombre: 'Polar Malta Retornable', precioBase: 0.76, imagen: 'img/b_ex_polar_malta_retornable.webp' },
    { id: 'b_ex_ponche_bebida', nombre: 'Ponche / Bebida', precioBase: 0.56, imagen: 'img/b_ex_ponche_bebida.webp' },
    { id: 'b_ex_powerade', nombre: 'Powerade', precioBase: 1.93, imagen: 'img/b_ex_powerade.webp' },
    { id: 'b_ex_red_bull', nombre: 'Red Bull', precioBase: 2.99, imagen: 'img/b_ex_red_bull.webp' },
    { id: 'b_ex_refresco_bebida_pequena', nombre: 'Refresco / Bebida Pequeña', precioBase: 0.55, imagen: 'img/b_ex_refresco_bebida_pequena.webp' },
    { id: 'b_ex_refresco_glup_etiqueta_inferior', nombre: 'Refresco Glup (etiqueta inferior)', precioBase: 0.89, imagen: 'img/b_ex_refresco_glup_etiqueta_inferior.webp' },
    { id: 'b_ex_refresco_glup_2_lt', nombre: 'Refresco Glup 2 LT', precioBase: 1.04, imagen: 'img/b_ex_refresco_glup_2_lt.webp' },
    { id: 'b_ex_regional_malta', nombre: 'Regional Malta', precioBase: 0.65, imagen: 'img/b_ex_regional_malta.webp' },
    { id: 'b_ex_santal_jugo_1l', nombre: 'Santal / Jugo 1L', precioBase: 2.62, imagen: 'img/b_ex_santal_jugo_1l.webp' },
    { id: 'b_ex_santal_light_manzana_durazno', nombre: 'Santal Light (Manzana / Durazno)', precioBase: 0.98, imagen: 'img/b_ex_santal_light_manzana_durazno.webp' },
    { id: 'b_ex_santal_light_manzana_botella', nombre: 'Santal Light Manzana (Botella)', precioBase: 1.21, imagen: 'img/b_ex_santal_light_manzana_botella.webp' },
    { id: 'b_ex_schweppes_soda_lata', nombre: 'Schweppes Soda Lata', precioBase: 1.44, imagen: 'img/b_ex_schweppes_soda_lata.webp' },
    { id: 'b_ex_sun_cola_1l_negro', nombre: 'Sun Cola 1L Negro', precioBase: 0.76, imagen: 'img/b_ex_sun_cola_1l_negro.webp' },
    { id: 'b_ex_sun_cola_2l_negro', nombre: 'Sun Cola 2L Negro', precioBase: 1.02, imagen: 'img/b_ex_sun_cola_2l_negro.webp' },
    { id: 'b_ex_sun_cola_400ml', nombre: 'Sun Cola 400ml', precioBase: 0.50, imagen: 'img/b_ex_sun_cola_400ml.webp' },
    { id: 'b_ex_sun_sabores_1l', nombre: 'Sun Sabores 1L', precioBase: 0.73, imagen: 'img/b_ex_sun_sabores_1l.webp' },
    { id: 'b_ex_sun_sabores_2l_te_frio_the_sun', nombre: 'Sun Sabores 2L / Té Frío The Sun', precioBase: 0.98, imagen: 'img/b_ex_sun_sabores_2l_te_frio_the_sun.webp' },
    { id: 'b_ex_the_sun_etiqueta_1', nombre: 'The Sun (Etiqueta 1)', precioBase: 1.02, imagen: 'img/b_ex_the_sun_etiqueta_1.webp' },
    { id: 'b_ex_valle_jugo_1l', nombre: 'Valle Jugo 1L', precioBase: 1.45, imagen: 'img/b_ex_valle_jugo_1l.webp' },
    { id: 'b_ex_valle_jugo_400ml', nombre: 'Valle Jugo 400ml', precioBase: 0.89, imagen: 'img/b_ex_valle_jugo_400ml.webp' },
    { id: 'b_ex_yukery_1_5l', nombre: 'Yukery 1.5L', precioBase: 4.88, imagen: 'img/b_ex_yukery_1_5l.webp' },
    { id: 'b_ex_yukery_500ml', nombre: 'Yukery 500ml', precioBase: 1.81, imagen: 'img/b_ex_yukery_500ml.webp' },
    { id: 'b_ex_yukery_vidrio_250ml', nombre: 'Yukery Vidrio 250ml', precioBase: 1.35, imagen: 'img/b_ex_yukery_vidrio_250ml.webp' },
    { id: 'b_ex_7up_2l', nombre: '7Up 2L', precioBase: 0, imagen: 'img/b_ex_7up_2l.webp' },
    { id: 'b_ex_agua_bebida_citrica_botella_amarilla', nombre: 'Agua / Bebida Cítrica (Botella amarilla)', precioBase: 0, imagen: 'img/b_ex_agua_bebida_citrica_botella_amarilla.webp' },
    { id: 'b_ex_cacao_chocolate_para_cocinar_o_sole_em', nombre: "Cacao / Chocolate para Cocinar O'Sole (Empaque plástico oscuro)", precioBase: 0, imagen: 'img/b_ex_cacao_chocolate_para_cocinar_o_sole_em.webp' },
    { id: 'b_ex_cafe_amanecer', nombre: 'Café Amanecer', precioBase: 0, imagen: 'img/b_ex_cafe_amanecer.webp' },
    { id: 'b_ex_cafe_en_granos_tostado_empaque_plastic', nombre: 'Café en Granos / Tostado (Empaque plástico al vacío)', precioBase: 0, imagen: 'img/b_ex_cafe_en_granos_tostado_empaque_plastic.webp' },
    { id: 'b_ex_cafe_molido_bolsa_plastica_marron_fran', nombre: 'Café Molido (Bolsa plástica marrón franja dorada)', precioBase: 0, imagen: 'img/b_ex_cafe_molido_bolsa_plastica_marron_fran.webp' },
    { id: 'b_ex_cool', nombre: 'Cool', precioBase: 0, imagen: 'img/b_ex_cool.webp' },
    { id: 'b_ex_evervess', nombre: 'Evervess', precioBase: 0, imagen: 'img/b_ex_evervess.webp' },
    { id: 'b_ex_fanta_refresco_naranja_1_5l_2l', nombre: 'Fanta / Refresco Naranja 1.5L / 2L', precioBase: 0, imagen: 'img/b_ex_fanta_refresco_naranja_1_5l_2l.webp' },
    { id: 'b_ex_refresco_colita_uva_paquete_de_6', nombre: 'Refresco Colita / Uva (Paquete de 6)', precioBase: 0, imagen: 'img/b_ex_refresco_colita_uva_paquete_de_6.webp' },
    { id: 'b_ex_anis_licor_seco_botella_transparente_e', nombre: 'Anís / Licor Seco (Botella transparente etiqueta blanca/dorada)', precioBase: 2.21, imagen: 'img/b_ex_anis_licor_seco_botella_transparente_e.webp' },
    { id: 'b_ex_anis_cartujo_1l_botella_transparente', nombre: 'Anís Cartujo 1L (Botella transparente)', precioBase: 7.09, imagen: 'img/b_ex_anis_cartujo_1l_botella_transparente.webp' },
    { id: 'b_ex_cerveza_polar_light_lata_azul_claro_bl', nombre: 'Cerveza Polar Light (Lata azul claro/blanca)', precioBase: 1.17, imagen: 'img/b_ex_cerveza_polar_light_lata_azul_claro_bl.webp' },
    { id: 'b_ex_cerveza_polar_pilsen_solera_azul_lata_', nombre: 'Cerveza Polar Pilsen / Solera Azul (Lata azul oscuro)', precioBase: 1.41, imagen: 'img/b_ex_cerveza_polar_pilsen_solera_azul_lata_.webp' },
    { id: 'b_ex_cerveza_solera_azul_lata_azul_oscuro', nombre: 'Cerveza Solera Azul (Lata azul oscuro)', precioBase: 1.15, imagen: 'img/b_ex_cerveza_solera_azul_lata_azul_oscuro.webp' },
    { id: 'b_ex_coctel_bebida_botella_plastica_verde_a', nombre: 'Coctel / Bebida (Botella plástica verde/amarilla/roja)', precioBase: 3.85, imagen: 'img/b_ex_coctel_bebida_botella_plastica_verde_a.webp' },
    { id: 'b_ex_coctel_bebida_la_que_manda_botella_pla', nombre: 'Coctel / Bebida La Que Manda (Botella plástica morada/negra/amarilla)', precioBase: 5.58, imagen: 'img/b_ex_coctel_bebida_la_que_manda_botella_pla.webp' },
    { id: 'b_ex_coctel_bebida_mal_portada_botella_tran', nombre: 'Coctel / Bebida Mal Portada (Botella transparente rosada)', precioBase: 3.85, imagen: 'img/b_ex_coctel_bebida_mal_portada_botella_tran.webp' },
    { id: 'b_ex_espumante_vino_botella_blanca_amarilla', nombre: 'Espumante / Vino (Botella blanca/amarilla Alessandra)', precioBase: 8.42, imagen: 'img/b_ex_espumante_vino_botella_blanca_amarilla.webp' },
    { id: 'b_ex_espumante_la_espanola_limon_frutas_bot', nombre: 'Espumante La Española Limón / Frutas (Botella pequeña)', precioBase: 7.91, imagen: 'img/b_ex_espumante_la_espanola_limon_frutas_bot.webp' },
    { id: 'b_ex_espumante_perlino_botella_negra_dorada', nombre: 'Espumante Perlino (Botella negra/dorada)', precioBase: 24.78, imagen: 'img/b_ex_espumante_perlino_botella_negra_dorada.webp' },
    { id: 'b_ex_ginebra_gordon_s_botella_transparente_', nombre: "Ginebra Gordon's (Botella transparente etiqueta blanca)", precioBase: 10.10, imagen: 'img/b_ex_ginebra_gordon_s_botella_transparente_.webp' },
    { id: 'b_ex_ginebra_gordon_s_botella_verde_transpa', nombre: "Ginebra Gordon's (Botella verde/transparente etiqueta amarilla)", precioBase: 6.30, imagen: 'img/b_ex_ginebra_gordon_s_botella_verde_transpa.webp' },
    { id: 'b_ex_licor_coctel_la_diosa_botella_oscura_y', nombre: 'Licor / Coctel La Diosa (Botella oscura y amarilla)', precioBase: 3.78, imagen: 'img/b_ex_licor_coctel_la_diosa_botella_oscura_y.webp' },
    { id: 'b_ex_licor_crema_ron_botella_oscura', nombre: 'Licor / Crema / Ron (Botella oscura)', precioBase: 5.40, imagen: 'img/b_ex_licor_crema_ron_botella_oscura.webp' },
    { id: 'b_ex_licor_ron_whisky_botella_oscura', nombre: 'Licor / Ron / Whisky (Botella oscura)', precioBase: 6.30, imagen: 'img/b_ex_licor_ron_whisky_botella_oscura.webp' },
    { id: 'b_ex_ron_licor_botella_etiqueta_roja_amaril', nombre: 'Ron / Licor (Botella etiqueta roja/amarilla Cacique / Caney)', precioBase: 3.57, imagen: 'img/b_ex_ron_licor_botella_etiqueta_roja_amaril.webp' },
    { id: 'b_ex_ron_licor_dorado_botella_cuadrada_etiq', nombre: 'Ron / Licor Dorado (Botella cuadrada etiqueta negra/naranja)', precioBase: 2.50, imagen: 'img/b_ex_ron_licor_dorado_botella_cuadrada_etiq.webp' },
    { id: 'b_ex_ron_licor_dorado_botella_pequena_cuadr', nombre: 'Ron / Licor Dorado (Botella pequeña cuadrada)', precioBase: 1.34, imagen: 'img/b_ex_ron_licor_dorado_botella_pequena_cuadr.webp' },
    { id: 'b_ex_ron_licor_dorado_botella_transparente_', nombre: 'Ron / Licor Dorado (Botella transparente etiqueta roja/dorada)', precioBase: 5.96, imagen: 'img/b_ex_ron_licor_dorado_botella_transparente_.webp' },
    { id: 'b_ex_ron_cacique_licor_botella_oscura_etiqu', nombre: 'Ron Cacique / Licor (Botella oscura etiqueta marrón/dorada)', precioBase: 12.24, imagen: 'img/b_ex_ron_cacique_licor_botella_oscura_etiqu.webp' },
    { id: 'b_ex_ron_cacique_whisky_botella_oscura_etiq', nombre: 'Ron Cacique / Whisky (Botella oscura etiqueta negra/dorada)', precioBase: 21.80, imagen: 'img/b_ex_ron_cacique_whisky_botella_oscura_etiq.webp' },
    { id: 'b_ex_ron_santa_teresa_superior_1l_botella_o', nombre: 'Ron Santa Teresa Superior 1L (Botella oscura etiqueta amarilla)', precioBase: 5.49, imagen: 'img/b_ex_ron_santa_teresa_superior_1l_botella_o.webp' },
    { id: 'b_ex_sidra_espumante_la_espanola_botella_co', nombre: 'Sidra / Espumante La Española (Botella con manzana)', precioBase: 7.43, imagen: 'img/b_ex_sidra_espumante_la_espanola_botella_co.webp' },
    { id: 'b_ex_vodka_botella_azul_oscuro', nombre: 'Vodka (Botella azul oscuro)', precioBase: 5.36, imagen: 'img/b_ex_vodka_botella_azul_oscuro.webp' },
    { id: 'b_ex_vodka_botella_azul_negra', nombre: 'Vodka (Botella azul/negra)', precioBase: 10.10, imagen: 'img/b_ex_vodka_botella_azul_negra.webp' },
    { id: 'b_ex_vodka_botella_verde', nombre: 'Vodka (Botella verde)', precioBase: 4.19, imagen: 'img/b_ex_vodka_botella_verde.webp' },
    { id: 'b_ex_vodka_ginebra_botella_transparente', nombre: 'Vodka / Ginebra (Botella transparente)', precioBase: 10.10, imagen: 'img/b_ex_vodka_ginebra_botella_transparente.webp' },
    { id: 'b_ex_vodka_licor_botella_transparente', nombre: 'Vodka / Licor (Botella transparente)', precioBase: 4.63, imagen: 'img/b_ex_vodka_licor_botella_transparente.webp' },
    { id: 'b_ex_vodka_360_botellas_azul_verde_negra_y_', nombre: 'Vodka 360° (Botellas azul, verde, negra y transparente)', precioBase: 6.19, imagen: 'img/b_ex_vodka_360_botellas_azul_verde_negra_y_.webp' },
    { id: 'b_ex_vodka_grey_goose_absolut_botella_trans', nombre: 'Vodka Grey Goose / Absolut (Botella transparente/esmerilada)', precioBase: 19.26, imagen: 'img/b_ex_vodka_grey_goose_absolut_botella_trans.webp' },
    { id: 'b_ex_vodka_smirnoff_botella_transparente_et', nombre: 'Vodka Smirnoff (Botella transparente etiqueta roja)', precioBase: 9.45, imagen: 'img/b_ex_vodka_smirnoff_botella_transparente_et.webp' },
    { id: 'b_ex_whisky_licor_catos_old_macgregor_botel', nombre: 'Whisky / Licor Catos / Old MacGregor (Botella oscura etiqueta verde)', precioBase: 12.61, imagen: 'img/b_ex_whisky_licor_catos_old_macgregor_botel.webp' },
    { id: 'b_ex_whisky_licor_old_parr_botella_oscura', nombre: 'Whisky / Licor Old Parr (Botella oscura)', precioBase: 45.38, imagen: 'img/b_ex_whisky_licor_old_parr_botella_oscura.webp' },
    { id: 'b_ex_whisky_grant_s_botella_oscura_etiqueta', nombre: "Whisky Grant's (Botella oscura etiqueta roja)", precioBase: 15.83, imagen: 'img/b_ex_whisky_grant_s_botella_oscura_etiqueta.webp' },
    { id: 'b_ex_whisky_grant_s_12_anos_botella_oscura_', nombre: "Whisky Grant's 12 años (Botella oscura etiqueta negra/dorada)", precioBase: 25.86, imagen: 'img/b_ex_whisky_grant_s_12_anos_botella_oscura_.webp' },
    { id: 'b_ex_anis_licor_360_botella_azul_negra', nombre: 'Anís / Licor 360 (Botella azul/negra)', precioBase: 0, imagen: 'img/b_ex_anis_licor_360_botella_azul_negra.webp' },
    { id: 'b_ex_cerveza_en_lata_bandeja_mostrador_infe', nombre: 'Cerveza en lata (Bandeja mostrador inferior)', precioBase: 0, imagen: 'img/b_ex_cerveza_en_lata_bandeja_mostrador_infe.webp' },
    { id: 'b_ex_cerveza_polar_negra_solera_verde_lata_', nombre: 'Cerveza Polar Negra / Solera Verde (Lata negra/verde)', precioBase: 0, imagen: 'img/b_ex_cerveza_polar_negra_solera_verde_lata_.webp' },
    { id: 'b_ex_coctel_licor_botella_negra_etiqueta_ro', nombre: 'Coctel / Licor (Botella negra etiqueta roja rostro femenino)', precioBase: 0, imagen: 'img/b_ex_coctel_licor_botella_negra_etiqueta_ro.webp' },
    { id: 'b_ex_espumante_botella_rosada', nombre: 'Espumante Botella Rosada', precioBase: 0, imagen: 'img/b_ex_espumante_botella_rosada.webp' },
    { id: 'b_ex_licor_crema_botella_negra_labrada', nombre: 'Licor / Crema (Botella negra labrada)', precioBase: 0, imagen: 'img/b_ex_licor_crema_botella_negra_labrada.webp' },
    { id: 'b_ex_ponche_crema_botella_etiqueta_amarilla', nombre: 'Ponche / Crema (Botella etiqueta amarilla / oscura)', precioBase: 0, imagen: 'img/b_ex_ponche_crema_botella_etiqueta_amarilla.webp' },
    { id: 'b_ex_ron_cinco_estrellas_botella_oscura_eti', nombre: 'Ron Cinco Estrellas (Botella oscura etiqueta negra/roja)', precioBase: 0, imagen: 'img/b_ex_ron_cinco_estrellas_botella_oscura_eti.webp' },
    { id: 'b_ex_vino_tinto_blanco_botella_etiqueta_neg', nombre: 'Vino Tinto / Blanco (Botella etiqueta negra/blanca)', precioBase: 0, imagen: 'img/b_ex_vino_tinto_blanco_botella_etiqueta_neg.webp' }
  ],
  comida: [
    { id: 'mc_perro_clasico', nombre: 'Perro Caliente Clásico', precioBase: 1.50, sub: 'perros', desc: 'Salchicha, papitas, repollo, cebolla y salsas de la casa', imagen: 'img/perro.webp', badge: 'POPULAR', local: 'moravos', tiendaId: 'moravos' },
    { id: 'mc_perro_especial', nombre: 'Perro Caliente Especial Moravos', precioBase: 2.50, sub: 'perros', desc: 'Doble salchicha, queso fundido, tocineta, maíz y salsas', imagen: 'img/perro.webp', badge: 'TOP', local: 'moravos', tiendaId: 'moravos' },
    { id: 'mc_hamburguesa_clasica', nombre: 'Hamburguesa Clásica de Carne', precioBase: 3.50, sub: 'hamburguesas', desc: 'Carne artesanal a la plancha, queso amarillo, jamón, vegetales y papas', imagen: 'img/hamburguesa.webp', badge: 'POPULAR', local: 'moravos', tiendaId: 'moravos' },
    { id: 'mc_hamburguesa_especial', nombre: 'Hamburguesa Especial Moravos', precioBase: 5.00, sub: 'hamburguesas', desc: 'Doble carne, tocineta crocante, huevo, queso fundido y salsa especial', imagen: 'img/hamburguesa.webp', badge: 'DESTACADO', local: 'moravos', tiendaId: 'moravos' },
    { id: 'mc_pepito_mixto', nombre: 'Pepito Mixto Carne y Pollo', precioBase: 5.50, sub: 'perros', desc: 'Pan campesino gratinado con carne, pollo, tocineta, queso y papas', imagen: 'img/moravos.webp', badge: 'TOP', local: 'moravos', tiendaId: 'moravos' },
    { id: 'mc_ensalada_cesar', nombre: 'Ensalada César con Pollo', precioBase: 4.50, sub: 'acompanantes', desc: 'Lechuga romana fresca, pechuga a la plancha, crutones, parmesano y aderezo César', imagen: 'img/moravos.webp', badge: 'DESTACADO', local: 'moravos', tiendaId: 'moravos' },
    { id: 'mc_racion_papas', nombre: 'Ración de Papas Fritas con Queso', precioBase: 2.50, sub: 'acompanantes', desc: 'Papas crujientes bañadas en queso fundido y tocineta', imagen: 'img/moravos.webp', badge: 'POPULAR', local: 'moravos', tiendaId: 'moravos' },
    
  ],
  limpieza: [
    { id: 'l_vinagre_lavina_150ml', nombre: 'Vinagre La Viña 150ml', precioBase: 0.39, imagen: 'img/l_vinagre_lavina_150ml.webp' },
    { id: 'l_vinagre_lavina_1l', nombre: 'Vinagre La Viña 1L', precioBase: 0.83, imagen: 'img/l_vinagre_lavina_1l.webp' },
    { id: 'l_vinagre_lacolmena_1l', nombre: 'Vinagre La Colmena 1L', precioBase: 1.01, imagen: 'img/l_vinagre_lacolmena_1l.webp' },
    { id: 'l_vinagre_lalucha_1l', nombre: 'Vinagre La Lucha 1L', precioBase: 1.05, imagen: 'img/l_vinagre_lalucha_1l.webp' },
    { id: 'l_vinagre_heinz_500ml', nombre: 'Vinagre Heinz 500ml', precioBase: 1.23, imagen: 'img/l_vinagre_heinz_500ml.webp' },
    { id: 'l_vinagre_tiquire_500ml', nombre: 'Vinagre Tiquire 500ml', precioBase: 0.76, imagen: 'img/l_vinagre_tiquire_500ml.webp' },
    { id: 'l_sazonalisto_200g', nombre: 'Sazonalisto La Viña 200g', precioBase: 1.10, imagen: 'img/l_sazonalisto_200g.webp' },
    { id: 'l_tripack_lavina', nombre: 'Salsa Tripack La Viña 150ml', precioBase: 1.37, imagen: 'img/l_tripack_lavina.webp' },
    { id: 'l_salsa_ajo_colmena_338l', nombre: 'Salsa de Ajo La Colmena 3.38L', precioBase: 4.91, imagen: 'img/l_salsa_ajo_colmena_338l.webp' },
    { id: 'l_salsa_soya_colmena_385l', nombre: 'Salsa de Soya La Colmena 3.85L', precioBase: 6.29, imagen: 'img/l_salsa_soya_colmena_385l.webp' },
    { id: 'l_salsa_inglesa_colmena_385l', nombre: 'Salsa Inglesa La Colmena 3.85L', precioBase: 6.68, imagen: 'img/l_salsa_inglesa_colmena_385l.webp' },
    { id: 'l_salsa_inglesa_kiero_150cc', nombre: 'Salsa Inglesa Kiero 150cc', precioBase: 0.92, imagen: 'img/l_salsa_inglesa_kiero_150cc.webp' },
    { id: 'l_salsa_ajo_kiero_150cc', nombre: 'Salsa de Ajo Kiero 150cc', precioBase: 0.98, imagen: 'img/l_salsa_ajo_kiero_150cc.webp' },
    { id: 'l_salsa_ajo_albeca_150ml', nombre: 'Salsa de Ajo Albeca 150ml', precioBase: 0.84, imagen: 'img/l_salsa_ajo_albeca_150ml.webp' },
    { id: 'l1', nombre: 'Cloro Desinfección 1L', precioBase: 1.01, imagen: 'img/l1.webp', badge: 'ASEO' },
    { id: 'l2', nombre: 'Desinfectante Floral 1L', precioBase: 1.21, imagen: 'img/l2.webp', badge: 'ASEO' },
    { id: 'l3', nombre: 'Desinfectante Lavanda 1L', precioBase: 1.21, imagen: 'img/l3.webp', badge: 'ASEO' },
    { id: 'l4', nombre: 'Detergente Líquido 1L', precioBase: 2.14, imagen: 'img/l4.webp', badge: 'ASEO' },
    { id: 'l5', nombre: 'Lavaplatos Limón 1L', precioBase: 2.14, imagen: 'img/l5.webp', badge: 'ASEO' },
    // --- NUEVOS LIMPIEZA Y VINAGRES DEL INVENTARIO ---
    { id: 'l_vinagre_mavesa_iberia_500ml', nombre: 'Mavesa / Iberia Vinagre Blanco 500ml', precioBase: 1.66, imagen: 'img/l_vinagre_mavesa_iberia_500ml.webp' },
    { id: 'l_vanish_quitamanchas', nombre: 'Vanish Quitamanchas Líquido / Polvo', precioBase: 14.91, imagen: 'img/l_vanish_quitamanchas.webp', badge: 'ASEO' },
    { id: 'l_jabon_crema_lavaplatos', nombre: 'Jabón en Crema / Pote Lavaplatos', precioBase: 6.61, imagen: 'img/l_jabon_crema_lavaplatos.webp', badge: 'ASEO' },
    { id: 'l_downy_intense_suavizante', nombre: 'Downy Intense Suavizante Botella', precioBase: 3.29, imagen: 'img/l_downy_intense_suavizante.webp', badge: 'ASEO' },
    { id: 'l_lavaplatos_llaves', nombre: 'Lavaplatos Líquido Llaves Concentrado', precioBase: 5.63, imagen: 'img/l_lavaplatos_llaves.webp', badge: 'ASEO' },
    { id: 'l_suavitel_suavizante', nombre: 'Suavitel Suavizante de Telas Botella', precioBase: 5.56, imagen: 'img/l_suavitel_suavizante.webp', badge: 'ASEO' },
    { id: 'l_kerosene_jades_crismar_1l', nombre: 'Kerosene Multiuso / Jades / Crismar 1L', precioBase: 5.39, imagen: 'img/l_kerosene_jades_crismar_1l.webp', badge: 'ASEO' },
    { id: 'l_brisolux_multiuso', nombre: 'Brisolux Limpiador Multiuso con Asa', precioBase: 4.45, imagen: 'img/l_brisolux_multiuso.webp', badge: 'ASEO' },
    { id: 'l_lavaplatos_vale_brisolux', nombre: 'Lavaplatos Líquido Vale / Brisolux Mediano', precioBase: 3.10, imagen: 'img/l_lavaplatos_vale_brisolux.webp', badge: 'ASEO' },
    { id: 'l_la_aurora_limpiador_1l', nombre: 'La Aurora Limpiador / Sellador Pisos 1L', precioBase: 2.32, imagen: 'img/l_la_aurora_limpiador_1l.webp', badge: 'ASEO' },
    { id: 'l_vale_crismar_desinfectante', nombre: 'Vale / Crismar Suavizante y Desinfectante', precioBase: 2.18, imagen: 'img/l_vale_crismar_desinfectante.webp', badge: 'ASEO' },
    { id: 'l_cloro_lavansan', nombre: 'Cloro Lavan San Botella Blanca', precioBase: 2.10, imagen: 'img/l_cloro_lavansan.webp', badge: 'ASEO' },
    { id: 'l_osoblanco_lavaplatos_doypack', nombre: 'Oso Blanco Lavaplatos Líquido Doypack', precioBase: 1.69, imagen: 'img/l_osoblanco_lavaplatos_doypack.webp', badge: 'ASEO' },
    { id: 'l_osoblanco_detergente', nombre: 'Oso Blanco Detergente Desinfectante Bolsa', precioBase: 1.75, imagen: 'img/l_osoblanco_detergente.webp', badge: 'ASEO' },
    { id: 'l_lavaplatos_multimarca_500ml', nombre: 'Lavaplatos Líquido Multi-marca 500ml', precioBase: 1.69, imagen: 'img/l_lavaplatos_multimarca_500ml.webp', badge: 'ASEO' },
    { id: 'l_detergente_polvo_generico', nombre: 'Detergente en Polvo (Genérico) Bolsa', precioBase: 1.29, imagen: 'img/l_detergente_polvo_generico.webp', badge: 'ASEO' },
    { id: 'l_cloros_vale_oxiclean_crismar', nombre: 'Cloros Vale / Oxi Clean / Crismar', precioBase: 1.40, imagen: 'img/l_cloros_vale_oxiclean_crismar.webp' },
    { id: 'l_detergentes_hugme_alive_ultra_1kg', nombre: 'Detergentes Hugme / Alive / Ultra 1kg', precioBase: 2.20, imagen: 'img/l_detergentes_hugme_alive_ultra_1kg.webp' },

    // --- NUEVOS PRODUCTOS CATÁLOGO UNIFICADO (+$0.18 INCLUIDO) ---
    { id: 'l_ex_ambientador_en_aerosol_glade_vale_var_', nombre: 'Ambientador en Aerosol Glade / Vale (Var. 1) (Aerosol / lata)', precioBase: 8.17, imagen: 'img/l_ex_ambientador_en_aerosol_glade_vale_var_.webp', badge: 'ASEO' },
    { id: 'l_ex_ambientador_en_aerosol_glade_vale_var__2', nombre: 'Ambientador en Aerosol Glade / Vale (Var. 2) (Aerosol / lata)', precioBase: 9.19, imagen: 'img/l_ex_ambientador_en_aerosol_glade_vale_var__2.webp', badge: 'ASEO' },
    { id: 'l_ex_ambientador_en_aerosol_glade_vale_var__3', nombre: 'Ambientador en Aerosol Glade / Vale (Var. 3) (Aerosol / lata)', precioBase: 10.13, imagen: 'img/l_ex_ambientador_en_aerosol_glade_vale_var__3.webp', badge: 'ASEO' },
    { id: 'l_ex_cloro_desinfectante_vale_botella_blanc', nombre: 'Cloro / Desinfectante Vale (Botella blanca tapa azul)', precioBase: 1.52, imagen: 'img/l_ex_cloro_desinfectante_vale_botella_blanc.webp', badge: 'ASEO' },
    { id: 'l_ex_cloro_crismar_botella_blanca_tapa_azul', nombre: 'Cloro Crismar (Botella blanca tapa azul)', precioBase: 8.45, imagen: 'img/l_ex_cloro_crismar_botella_blanca_tapa_azul.webp', badge: 'ASEO' },
    { id: 'l_ex_cloro_crismar_extra_limon_botella_blan', nombre: 'Cloro Crismar Extra Limón (Botella blanca tapa azul)', precioBase: 2.05, imagen: 'img/l_ex_cloro_crismar_extra_limon_botella_blan.webp', badge: 'ASEO' },
    { id: 'l_ex_cloro_full_clean_cloro_botella_plastic', nombre: 'Cloro Full Clean / Cloro (Botella plástica blanca)', precioBase: 1.26, imagen: 'img/l_ex_cloro_full_clean_cloro_botella_plastic.webp', badge: 'ASEO' },
    { id: 'l_ex_cloro_oso_blanco_cloro_tapa_blanca_bot', nombre: 'Cloro Oso Blanco / Cloro Tapa Blanca (Botellas blancas etiqueta azul)', precioBase: 0.99, imagen: 'img/l_ex_cloro_oso_blanco_cloro_tapa_blanca_bot.webp', badge: 'ASEO' },
    { id: 'l_ex_cloro_premio_oxi_clean_lavan_san_var_1', nombre: 'Cloro Premio / Oxi Clean / Lavan San (Var. 1) (Botella plástica)', precioBase: 1.09, imagen: 'img/l_ex_cloro_premio_oxi_clean_lavan_san_var_1.webp', badge: 'ASEO' },
    { id: 'l_ex_cloro_premio_oxi_clean_lavan_san_var_2', nombre: 'Cloro Premio / Oxi Clean / Lavan San (Var. 2) (Botella plástica)', precioBase: 1.52, imagen: 'img/l_ex_cloro_premio_oxi_clean_lavan_san_var_2.webp', badge: 'ASEO' },
    { id: 'l_ex_cloro_premio_oxi_clean_lavan_san_var_3', nombre: 'Cloro Premio / Oxi Clean / Lavan San (Var. 3) (Botella plástica)', precioBase: 2.10, imagen: 'img/l_ex_cloro_premio_oxi_clean_lavan_san_var_3.webp', badge: 'ASEO' },
    { id: 'l_ex_cloro_premio_oxi_clean_lavan_san_var_4', nombre: 'Cloro Premio / Oxi Clean / Lavan San (Var. 4) (Botella plástica)', precioBase: 3.86, imagen: 'img/l_ex_cloro_premio_oxi_clean_lavan_san_var_4.webp', badge: 'ASEO' },
    { id: 'l_ex_crismar_desinfectante_1l_botellas_amar', nombre: 'Crismar Desinfectante 1L (Botellas amarilla, rosada, azul, verde, morada, roja)', precioBase: 2.18, imagen: 'img/l_ex_crismar_desinfectante_1l_botellas_amar.webp', badge: 'ASEO' },
    { id: 'l_ex_crismar_kerosen_1l_botella_transparent', nombre: 'Crismar Kerosen 1L (Botella transparente)', precioBase: 4.27, imagen: 'img/l_ex_crismar_kerosen_1l_botella_transparent.webp', badge: 'ASEO' },
    { id: 'l_ex_desengrasante_limpiador_tapa_amarilla_', nombre: 'Desengrasante / Limpiador Tapa Amarilla (Var. 1) (Botella plástica roja/verde)', precioBase: 2.34, imagen: 'img/l_ex_desengrasante_limpiador_tapa_amarilla_.webp', badge: 'ASEO' },
    { id: 'l_ex_desengrasante_limpiador_tapa_amarilla__2', nombre: 'Desengrasante / Limpiador Tapa Amarilla (Var. 2) (Botella plástica roja/verde)', precioBase: 3.65, imagen: 'img/l_ex_desengrasante_limpiador_tapa_amarilla__2.webp', badge: 'ASEO' },
    { id: 'l_ex_desengrasante_limpiador_tapa_amarilla__3', nombre: 'Desengrasante / Limpiador Tapa Amarilla (Var. 3) (Botella plástica roja/verde)', precioBase: 5.25, imagen: 'img/l_ex_desengrasante_limpiador_tapa_amarilla__3.webp', badge: 'ASEO' },
    { id: 'l_ex_desinfectante_limpiador_kolin_naranja_', nombre: 'Desinfectante / Limpiador Kolin Naranja/Amarillo', precioBase: 1.42, imagen: 'img/l_ex_desinfectante_limpiador_kolin_naranja_.webp', badge: 'ASEO' },
    { id: 'l_ex_desinfectante_limpiador_tapa_amarilla_', nombre: 'Desinfectante / Limpiador Tapa Amarilla (Var. 1) (Botella plástica)', precioBase: 2.18, imagen: 'img/l_ex_desinfectante_limpiador_tapa_amarilla_.webp', badge: 'ASEO' },
    { id: 'l_ex_desinfectante_limpiador_tapa_amarilla__2', nombre: 'Desinfectante / Limpiador Tapa Amarilla (Var. 2) (Botella plástica)', precioBase: 2.84, imagen: 'img/l_ex_desinfectante_limpiador_tapa_amarilla__2.webp', badge: 'ASEO' },
    { id: 'l_ex_desinfectante_mistolin_var_1_botella_p', nombre: 'Desinfectante Mistolin (Var. 1) (Botella plástica verde)', precioBase: 2.38, imagen: 'img/l_ex_desinfectante_mistolin_var_1_botella_p.webp', badge: 'ASEO' },
    { id: 'l_ex_desinfectante_mistolin_var_2_botella_p', nombre: 'Desinfectante Mistolin (Var. 2) (Botella plástica verde)', precioBase: 3.16, imagen: 'img/l_ex_desinfectante_mistolin_var_2_botella_p.webp', badge: 'ASEO' },
    { id: 'l_ex_detergente_en_polvo_abc_1_kg_bolsa_pla', nombre: 'Detergente en Polvo ABC 1 kg (Bolsa plástica naranja)', precioBase: 1.24, imagen: 'img/l_ex_detergente_en_polvo_abc_1_kg_bolsa_pla.webp', badge: 'ASEO' },
    { id: 'l_ex_detergente_en_polvo_ace_900_g_bolsa_pl', nombre: 'Detergente en Polvo Ace 900 g (Bolsa plástica naranja)', precioBase: 2.04, imagen: 'img/l_ex_detergente_en_polvo_ace_900_g_bolsa_pl.webp', badge: 'ASEO' },
    { id: 'l_ex_detergente_en_polvo_aja_1_kg_bolsa_pla', nombre: 'Detergente en Polvo Aja 1 kg (Bolsa plástica azul)', precioBase: 2.74, imagen: 'img/l_ex_detergente_en_polvo_aja_1_kg_bolsa_pla.webp', badge: 'ASEO' },
    { id: 'l_ex_detergente_en_polvo_aromax_bolsas_azul', nombre: 'Detergente en Polvo Aromax (Bolsas azul y amarilla)', precioBase: 0.46, imagen: 'img/l_ex_detergente_en_polvo_aromax_bolsas_azul.webp', badge: 'ASEO' },
    { id: 'l_ex_detergente_en_polvo_hugme_1_kg_var_1_b', nombre: 'Detergente en Polvo Hugme 1 kg (Var. 1) (Bolsa plástica verde/azul)', precioBase: 1.18, imagen: 'img/l_ex_detergente_en_polvo_hugme_1_kg_var_1_b.webp', badge: 'ASEO' },
    { id: 'l_ex_detergente_en_polvo_las_llaves_grande_', nombre: 'Detergente en Polvo Las Llaves (Grande) (Bolsa plástica)', precioBase: 1.86, imagen: 'img/l_ex_detergente_en_polvo_las_llaves_grande_.webp', badge: 'ASEO' },
    { id: 'l_ex_detergente_en_polvo_las_llaves_mediano', nombre: 'Detergente en Polvo Las Llaves (Mediano) (Bolsa plástica)', precioBase: 1.44, imagen: 'img/l_ex_detergente_en_polvo_las_llaves_mediano.webp', badge: 'ASEO' },
    { id: 'l_ex_detergente_en_polvo_las_llaves_400_g_b', nombre: 'Detergente en Polvo Las Llaves 400 g (Bolsa plástica)', precioBase: 1.13, imagen: 'img/l_ex_detergente_en_polvo_las_llaves_400_g_b.webp', badge: 'ASEO' },
    { id: 'l_ex_detergente_en_polvo_oso_blanco_flotant', nombre: 'Detergente en Polvo Oso Blanco Flotante / Multiuso 1 kg (Bolsa plástica)', precioBase: 1.75, imagen: 'img/l_ex_detergente_en_polvo_oso_blanco_flotant.webp', badge: 'ASEO' },
    { id: 'l_ex_detergente_en_polvo_oso_blanco_morado', nombre: 'Detergente en Polvo Oso Blanco Morado', precioBase: 1.75, imagen: 'img/l_ex_detergente_en_polvo_oso_blanco_morado.webp', badge: 'ASEO' },
    { id: 'l_ex_detergente_en_polvo_premio_900_g_bolsa', nombre: 'Detergente en Polvo Premio 900 g (Bolsa plástica)', precioBase: 2.01, imagen: 'img/l_ex_detergente_en_polvo_premio_900_g_bolsa.webp', badge: 'ASEO' },
    { id: 'l_ex_detergente_en_polvo_vale_bolsa_plastic', nombre: 'Detergente en Polvo Vale (Bolsa plástica azul/verde/rosada)', precioBase: 1.29, imagen: 'img/l_ex_detergente_en_polvo_vale_bolsa_plastic.webp', badge: 'ASEO' },
    { id: 'l_ex_detergente_liquido_quitamanchas_vanish', nombre: 'Detergente Líquido / Quitamanchas Vanish 900 ml (Botella plástica rosada)', precioBase: 10.14, imagen: 'img/l_ex_detergente_liquido_quitamanchas_vanish.webp', badge: 'ASEO' },
    { id: 'l_ex_detergente_liquido_crismar_botella_pla', nombre: 'Detergente Líquido Crismar (Botella plástica azul)', precioBase: 2.36, imagen: 'img/l_ex_detergente_liquido_crismar_botella_pla.webp', badge: 'ASEO' },
    { id: 'l_ex_insecticida_baygon_var_1_aerosol_lata', nombre: 'Insecticida Baygon (Var. 1) (Aerosol / lata)', precioBase: 5.00, imagen: 'img/l_ex_insecticida_baygon_var_1_aerosol_lata.webp', badge: 'ASEO' },
    { id: 'l_ex_insecticida_baygon_var_2_aerosol_lata', nombre: 'Insecticida Baygon (Var. 2) (Aerosol / lata)', precioBase: 6.21, imagen: 'img/l_ex_insecticida_baygon_var_2_aerosol_lata.webp', badge: 'ASEO' },
    { id: 'l_ex_insecticida_baygon_var_3_aerosol_lata', nombre: 'Insecticida Baygon (Var. 3) (Aerosol / lata)', precioBase: 7.17, imagen: 'img/l_ex_insecticida_baygon_var_3_aerosol_lata.webp', badge: 'ASEO' },
    { id: 'l_ex_insecticida_baygon_var_4_aerosol_lata', nombre: 'Insecticida Baygon (Var. 4) (Aerosol / lata)', precioBase: 8.25, imagen: 'img/l_ex_insecticida_baygon_var_4_aerosol_lata.webp', badge: 'ASEO' },
    { id: 'l_ex_insecticida_baygon_var_5_aerosol_lata', nombre: 'Insecticida Baygon (Var. 5) (Aerosol / lata)', precioBase: 9.35, imagen: 'img/l_ex_insecticida_baygon_var_5_aerosol_lata.webp', badge: 'ASEO' },
    { id: 'l_ex_insecticida_raid_var_1_aerosol_lata', nombre: 'Insecticida Raid (Var. 1) (Aerosol / lata)', precioBase: 6.74, imagen: 'img/l_ex_insecticida_raid_var_1_aerosol_lata.webp', badge: 'ASEO' },
    { id: 'l_ex_insecticida_raid_var_2_aerosol_lata', nombre: 'Insecticida Raid (Var. 2) (Aerosol / lata)', precioBase: 9.69, imagen: 'img/l_ex_insecticida_raid_var_2_aerosol_lata.webp', badge: 'ASEO' },
    { id: 'l_ex_insecticida_raid_var_5_aerosol_lata', nombre: 'Insecticida Raid (Var. 5) (Aerosol / lata)', precioBase: 10.71, imagen: 'img/l_ex_insecticida_raid_var_5_aerosol_lata.webp', badge: 'ASEO' },
    { id: 'l_ex_jabon_en_panel_barra_bulto_empaque_mul', nombre: 'Jabón en Panel / Barra (Bulto / Empaque Múltiple) (Bulto plástico)', precioBase: 10.00, imagen: 'img/l_ex_jabon_en_panel_barra_bulto_empaque_mul.webp', badge: 'ASEO' },
    { id: 'l_ex_jabon_en_panel_barra_las_llaves_var_1_', nombre: 'Jabón en Panel / Barra Las Llaves (Var. 1) (Envoltorio plástico)', precioBase: 0.74, imagen: 'img/l_ex_jabon_en_panel_barra_las_llaves_var_1_.webp', badge: 'ASEO' },
    { id: 'l_ex_jabon_en_panel_barra_las_llaves_var_2_', nombre: 'Jabón en Panel / Barra Las Llaves (Var. 2) (Envoltorio plástico)', precioBase: 1.41, imagen: 'img/l_ex_jabon_en_panel_barra_las_llaves_var_2_.webp', badge: 'ASEO' },
    { id: 'l_ex_jabon_en_panel_barra_supremo_dalan_oso', nombre: 'Jabón en Panel / Barra Supremo / Dalan / Oso Blanco (Var. 1) (Envoltorio plástico)', precioBase: 1.49, imagen: 'img/l_ex_jabon_en_panel_barra_supremo_dalan_oso.webp', badge: 'ASEO' },
    { id: 'l_ex_jabon_en_panel_barra_supremo_dalan_oso_2', nombre: 'Jabón en Panel / Barra Supremo / Dalan / Oso Blanco (Var. 2) (Envoltorio plástico)', precioBase: 1.80, imagen: 'img/l_ex_jabon_en_panel_barra_supremo_dalan_oso_2.webp', badge: 'ASEO' },
    { id: 'l_ex_jades_kerosen_1l_botella_transparente', nombre: 'Jades Kerosen 1L (Botella transparente)', precioBase: 4.67, imagen: 'img/l_ex_jades_kerosen_1l_botella_transparente.webp', badge: 'ASEO' },
    { id: 'l_ex_kerosen_multiuso_1l_botella_transparen', nombre: 'Kerosen Multiuso 1L (Botella transparente)', precioBase: 5.39, imagen: 'img/l_ex_kerosen_multiuso_1l_botella_transparen.webp', badge: 'ASEO' },
    { id: 'l_ex_kerosen_presentacion_especial_grande_b', nombre: 'Kerosén (Presentación Especial / Grande) (Botella plástica transparente)', precioBase: 6.90, imagen: 'img/l_ex_kerosen_presentacion_especial_grande_b.webp', badge: 'ASEO' },
    { id: 'l_ex_kerosen_oso_blanco_1_l_botella_plastic', nombre: 'Kerosén Oso Blanco 1 L (Botella plástica transparente)', precioBase: 4.88, imagen: 'img/l_ex_kerosen_oso_blanco_1_l_botella_plastic.webp', badge: 'ASEO' },
    { id: 'l_ex_la_aurelia_sellador_limpiador_botellas', nombre: 'La Aurelia Sellador / Limpiador (Botellas verde y morada)', precioBase: 2.32, imagen: 'img/l_ex_la_aurelia_sellador_limpiador_botellas.webp', badge: 'ASEO' },
    { id: 'l_ex_lavansan_blanqueador_botella_blanca_ta', nombre: 'Lavansan / Blanqueador (Botella blanca tapa azul / etiqueta morada)', precioBase: 1.09, imagen: 'img/l_ex_lavansan_blanqueador_botella_blanca_ta.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_axion_brisol_botellas_verde', nombre: 'Lavaplatos Axion / Brisol (Botellas verde y naranja)', precioBase: 2.35, imagen: 'img/l_ex_lavaplatos_axion_brisol_botellas_verde.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_crema_axion_var_1_tarrina_p', nombre: 'Lavaplatos Crema Axion (Var. 1) (Tarrina / pote plástico)', precioBase: 2.08, imagen: 'img/l_ex_lavaplatos_crema_axion_var_1_tarrina_p.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_crema_axion_var_2_tarrina_p', nombre: 'Lavaplatos Crema Axion (Var. 2) (Tarrina / pote plástico)', precioBase: 2.94, imagen: 'img/l_ex_lavaplatos_crema_axion_var_2_tarrina_p.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_crema_axion_var_3_tarrina_p', nombre: 'Lavaplatos Crema Axion (Var. 3) (Tarrina / pote plástico)', precioBase: 5.57, imagen: 'img/l_ex_lavaplatos_crema_axion_var_3_tarrina_p.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_crema_axion_var_4_tarrina_p', nombre: 'Lavaplatos Crema Axion (Var. 4) (Tarrina / pote plástico)', precioBase: 7.70, imagen: 'img/l_ex_lavaplatos_crema_axion_var_4_tarrina_p.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_crema_supremo_var_1_tarrina', nombre: 'Lavaplatos Crema Supremo (Var. 1) (Tarrina / pote plástico amarillo)', precioBase: 1.27, imagen: 'img/l_ex_lavaplatos_crema_supremo_var_1_tarrina.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_crema_supremo_var_2_tarrina', nombre: 'Lavaplatos Crema Supremo (Var. 2) (Tarrina / pote plástico amarillo)', precioBase: 1.55, imagen: 'img/l_ex_lavaplatos_crema_supremo_var_2_tarrina.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_crema_supremo_var_3_tarrina', nombre: 'Lavaplatos Crema Supremo (Var. 3) (Tarrina / pote plástico amarillo)', precioBase: 2.19, imagen: 'img/l_ex_lavaplatos_crema_supremo_var_3_tarrina.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_crema_supremo_var_4_tarrina', nombre: 'Lavaplatos Crema Supremo (Var. 4) (Tarrina / pote plástico amarillo)', precioBase: 2.67, imagen: 'img/l_ex_lavaplatos_crema_supremo_var_4_tarrina.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_crema_vale_zagaz_hugme_las_', nombre: 'Lavaplatos Crema Vale / Zagaz / Hugme / Las Llaves (Var. 1) (Tarrina / pote plástico)', precioBase: 0.58, imagen: 'img/l_ex_lavaplatos_crema_vale_zagaz_hugme_las_.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_crema_vale_zagaz_hugme_las__2', nombre: 'Lavaplatos Crema Vale / Zagaz / Hugme / Las Llaves (Var. 2) (Tarrina / pote plástico)', precioBase: 1.08, imagen: 'img/l_ex_lavaplatos_crema_vale_zagaz_hugme_las__2.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_las_llaves_liquido_botellas', nombre: 'Lavaplatos Las Llaves Líquido (Botellas azul, naranja, verde)', precioBase: 3.83, imagen: 'img/l_ex_lavaplatos_las_llaves_liquido_botellas.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_liquido_presentacion_grande', nombre: 'Lavaplatos Líquido (Presentación Grande) (Botella plástica)', precioBase: 7.86, imagen: 'img/l_ex_lavaplatos_liquido_presentacion_grande.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_liquido_axion_var_1_botella', nombre: 'Lavaplatos Líquido Axion (Var. 1) (Botella plástica verde)', precioBase: 3.72, imagen: 'img/l_ex_lavaplatos_liquido_axion_var_1_botella.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_liquido_axion_var_2_botella', nombre: 'Lavaplatos Líquido Axion (Var. 2) (Botella plástica verde)', precioBase: 6.62, imagen: 'img/l_ex_lavaplatos_liquido_axion_var_2_botella.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_liquido_brisol_botella_plas', nombre: 'Lavaplatos Líquido Brisol (Botella plástica marrón)', precioBase: 3.42, imagen: 'img/l_ex_lavaplatos_liquido_brisol_botella_plas.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_liquido_magic_elio_vale_var', nombre: 'Lavaplatos Líquido Magic / Elio / Vale (Var. 1) (Botella plástica)', precioBase: 1.89, imagen: 'img/l_ex_lavaplatos_liquido_magic_elio_vale_var.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_liquido_magic_elio_vale_var_2', nombre: 'Lavaplatos Líquido Magic / Elio / Vale (Var. 2) (Botella plástica)', precioBase: 2.27, imagen: 'img/l_ex_lavaplatos_liquido_magic_elio_vale_var_2.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_liquido_magic_elio_vale_var_3', nombre: 'Lavaplatos Líquido Magic / Elio / Vale (Var. 3) (Botella plástica)', precioBase: 2.50, imagen: 'img/l_ex_lavaplatos_liquido_magic_elio_vale_var_3.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_liquido_spress_supremo_bote', nombre: 'Lavaplatos Líquido Spress / Supremo (Botella plástica naranja)', precioBase: 2.44, imagen: 'img/l_ex_lavaplatos_liquido_spress_supremo_bote.webp', badge: 'ASEO' },
    { id: 'l_ex_lavaplatos_vale_botellas_verde_y_roja', nombre: 'Lavaplatos Vale (Botellas verde y roja)', precioBase: 2.51, imagen: 'img/l_ex_lavaplatos_vale_botellas_verde_y_roja.webp', badge: 'ASEO' },
    { id: 'l_ex_limpiador_cera_botellas_blanca_roja_ve', nombre: 'Limpiador / Cera (Botellas blanca, roja, verde, azul)', precioBase: 4.69, imagen: 'img/l_ex_limpiador_cera_botellas_blanca_roja_ve.webp', badge: 'ASEO' },
    { id: 'l_ex_limpiador_multiusos_botella_naranja_ro', nombre: 'Limpiador / Multiusos Botella Naranja/Rosada Tapa Amarilla', precioBase: 2.18, imagen: 'img/l_ex_limpiador_multiusos_botella_naranja_ro.webp', badge: 'ASEO' },
    { id: 'l_ex_mistolin_limpiador_multiusos_verde_bot', nombre: 'Mistolin / Limpiador Multiusos Verde (Botella verde transparente)', precioBase: 1.28, imagen: 'img/l_ex_mistolin_limpiador_multiusos_verde_bot.webp', badge: 'ASEO' },
    { id: 'l_ex_oso_blanco_desinfectante_1l_botellas_r', nombre: 'Oso Blanco Desinfectante 1L (Botellas roja, azul, rosada)', precioBase: 6.14, imagen: 'img/l_ex_oso_blanco_desinfectante_1l_botellas_r.webp', badge: 'ASEO' },
    { id: 'l_ex_oso_blanco_lavaplatos_doypack_verde', nombre: 'Oso Blanco Lavaplatos Doypack Verde', precioBase: 2.06, imagen: 'img/l_ex_oso_blanco_lavaplatos_doypack_verde.webp', badge: 'ASEO' },
    { id: 'l_ex_quitamanchas_vanish_en_polvo_450_g_pot', nombre: 'Quitamanchas Vanish en Polvo 450 g (Pote plástico rosado)', precioBase: 14.91, imagen: 'img/l_ex_quitamanchas_vanish_en_polvo_450_g_pot.webp', badge: 'ASEO' },
    { id: 'l_ex_sellador_cera_la_aurora_grande_botella', nombre: 'Sellador / Cera La Aurora (Grande) (Botella plástica verde/morada)', precioBase: 4.69, imagen: 'img/l_ex_sellador_cera_la_aurora_grande_botella.webp', badge: 'ASEO' },
    { id: 'l_ex_sellador_cera_la_aurora_pequeno_botell', nombre: 'Sellador / Cera La Aurora (Pequeño) (Botella plástica verde/morada)', precioBase: 2.32, imagen: 'img/l_ex_sellador_cera_la_aurora_pequeno_botell.webp', badge: 'ASEO' },
    { id: 'l_ex_suavitel_completo_suavizante_botellas_', nombre: 'Suavitel Completo / Suavizante (Botellas azul, blanca, morada)', precioBase: 5.56, imagen: 'img/l_ex_suavitel_completo_suavizante_botellas_.webp', badge: 'ASEO' },
    { id: 'l_ex_suavizante_limpiador_doypack_rojo', nombre: 'Suavizante / Limpiador Doypack Rojo', precioBase: 1.25, imagen: 'img/l_ex_suavizante_limpiador_doypack_rojo.webp', badge: 'ASEO' },
    { id: 'l_ex_suavizante_downy_var_1_botella_plastic', nombre: 'Suavizante Downy (Var. 1) (Botella plástica rosada/azul)', precioBase: 4.46, imagen: 'img/l_ex_suavizante_downy_var_1_botella_plastic.webp', badge: 'ASEO' },
    { id: 'l_ex_suavizante_downy_var_2_botella_plastic', nombre: 'Suavizante Downy (Var. 2) (Botella plástica rosada/azul)', precioBase: 9.57, imagen: 'img/l_ex_suavizante_downy_var_2_botella_plastic.webp', badge: 'ASEO' },
    { id: 'l_ex_suavizante_doypack_bolsas_blanca_azul_', nombre: 'Suavizante Doypack (Bolsas blanca, azul, rosada)', precioBase: 1.15, imagen: 'img/l_ex_suavizante_doypack_bolsas_blanca_azul_.webp', badge: 'ASEO' },
    { id: 'l_ex_suavizante_fabuloso_bolsa_doypack_rosa', nombre: 'Suavizante Fabuloso (Bolsa Doypack rosada)', precioBase: 1.80, imagen: 'img/l_ex_suavizante_fabuloso_bolsa_doypack_rosa.webp', badge: 'ASEO' },
    { id: 'l_ex_suavizante_suavitel_var_1_botella_plas', nombre: 'Suavizante Suavitel (Var. 1) (Botella plástica azul/blanca)', precioBase: 3.27, imagen: 'img/l_ex_suavizante_suavitel_var_1_botella_plas.webp', badge: 'ASEO' },
    { id: 'l_ex_suavizante_suavitel_var_3_botella_plas', nombre: 'Suavizante Suavitel (Var. 3) (Botella plástica azul/blanca)', precioBase: 4.58, imagen: 'img/l_ex_suavizante_suavitel_var_3_botella_plas.webp', badge: 'ASEO' },
    { id: 'l_ex_suavizante_suavitel_var_4_botella_plas', nombre: 'Suavizante Suavitel (Var. 4) (Botella plástica azul/blanca)', precioBase: 5.53, imagen: 'img/l_ex_suavizante_suavitel_var_4_botella_plas.webp', badge: 'ASEO' },
    { id: 'l_ex_tio_chino_kerosen_1l_botella_transpare', nombre: 'Tío Chino Kerosen 1L (Botella transparente)', precioBase: 4.88, imagen: 'img/l_ex_tio_chino_kerosen_1l_botella_transpare.webp', badge: 'ASEO' },
    { id: 'l_ex_vale_acondicionador_suavizante_1l_bote', nombre: 'Vale Acondicionador / Suavizante 1L (Botella blanca tapa azul)', precioBase: 3.86, imagen: 'img/l_ex_vale_acondicionador_suavizante_1l_bote.webp', badge: 'ASEO' },
    { id: 'l_ex_vanish_liquido_800ml_botella_rosada', nombre: 'Vanish Líquido 800ml (Botella rosada)', precioBase: 10.14, imagen: 'img/l_ex_vanish_liquido_800ml_botella_rosada.webp', badge: 'ASEO' },
    { id: 'l_ex_vanish_polvo_450g_bolsa_rosada', nombre: 'Vanish Polvo 450g (Bolsa rosada)', precioBase: 14.91, imagen: 'img/l_ex_vanish_polvo_450g_bolsa_rosada.webp', badge: 'ASEO' },
    { id: 'l_ex_cloro_blanqueador_oxi_clean_botella_bl', nombre: 'Cloro / Blanqueador Oxi Clean (Botella blanca tapa roja / azul)', precioBase: 0, imagen: 'img/l_ex_cloro_blanqueador_oxi_clean_botella_bl.webp', badge: 'ASEO' },
    { id: 'l_ex_cloro_brazo_bolsa_sachet_plastico', nombre: 'Cloro Brazo (Bolsa / sachet plástico)', precioBase: 0, imagen: 'img/l_ex_cloro_brazo_bolsa_sachet_plastico.webp', badge: 'ASEO' },
    { id: 'l_ex_cloro_oso_blanco_crismar_tapa_amarilla', nombre: 'Cloro Oso Blanco / Crismar / Tapa Amarilla / Vale (Botella plástica blanca)', precioBase: 0, imagen: 'img/l_ex_cloro_oso_blanco_crismar_tapa_amarilla.webp', badge: 'ASEO' },
    { id: 'l_ex_cloro_premio_botella_blanca_tapa_roja', nombre: 'Cloro Premio (Botella blanca tapa roja)', precioBase: 0, imagen: 'img/l_ex_cloro_premio_botella_blanca_tapa_roja.webp', badge: 'ASEO' },
    { id: 'l_ex_cloro_tapa_amarilla_tapa_roja_botellas', nombre: 'Cloro Tapa Amarilla / Tapa Roja (Botellas blancas)', precioBase: 0, imagen: 'img/l_ex_cloro_tapa_amarilla_tapa_roja_botellas.webp', badge: 'ASEO' },
    { id: 'l_ex_desinfectante_aromatizante_lavanda_bot', nombre: 'Desinfectante / Aromatizante Lavanda (Botella marrón/morada)', precioBase: 0, imagen: 'img/l_ex_desinfectante_aromatizante_lavanda_bot.webp', badge: 'ASEO' },
    { id: 'l_ex_desinfectante_limpiador_liquido_botell', nombre: 'Desinfectante / Limpiador líquido (Botellas pequeñas verde, rosada, blanca)', precioBase: 0, imagen: 'img/l_ex_desinfectante_limpiador_liquido_botell.webp', badge: 'ASEO' },
    { id: 'l_ex_desinfectante_pinex_pyrex_crismar_lava', nombre: 'Desinfectante Pinex / Pyrex / Crismar Lava Todo (Botella plástica)', precioBase: 0, imagen: 'img/l_ex_desinfectante_pinex_pyrex_crismar_lava.webp', badge: 'ASEO' },
    { id: 'l_ex_detergente_en_polvo_alive_ariel_ultrax', nombre: 'Detergente en Polvo Alive / Ariel / Ultrax / Oxy / Especial (Bolsa plástica)', precioBase: 0, imagen: 'img/l_ex_detergente_en_polvo_alive_ariel_ultrax.webp', badge: 'ASEO' },
    { id: 'l_ex_detergente_en_polvo_brazo_bolsa_azul_m', nombre: 'Detergente en Polvo Brazo (Bolsa azul/morada)', precioBase: 0, imagen: 'img/l_ex_detergente_en_polvo_brazo_bolsa_azul_m.webp', badge: 'ASEO' },
    { id: 'l_ex_detergente_en_polvo_oso_blanco_multi_a', nombre: 'Detergente en Polvo Oso Blanco Multi Acción 1kg (Bolsas verde y azul)', precioBase: 0, imagen: 'img/l_ex_detergente_en_polvo_oso_blanco_multi_a.webp', badge: 'ASEO' },
    { id: 'l_ex_detergente_en_polvo_ultra_bolsa_azul_c', nombre: 'Detergente en Polvo Ultra (Bolsa azul claro)', precioBase: 0, imagen: 'img/l_ex_detergente_en_polvo_ultra_bolsa_azul_c.webp', badge: 'ASEO' },
    { id: 'l_ex_insecticida_x_termin_matatodo_botella_', nombre: 'Insecticida X-Termin Matatodo (Botella con atomizador)', precioBase: 0, imagen: 'img/l_ex_insecticida_x_termin_matatodo_botella_.webp', badge: 'ASEO' },
    { id: 'l_ex_jabon_de_lavar_en_barra_ciki_oso_blanc', nombre: 'Jabón de Lavar en Barra Ciki / Oso Blanco (Envoltorio plástico)', precioBase: 0, imagen: 'img/l_ex_jabon_de_lavar_en_barra_ciki_oso_blanc.webp', badge: 'ASEO' },
    { id: 'l_ex_jabon_en_pasta_crema_las_llaves_vale_t', nombre: 'Jabón en Pasta / Crema Las Llaves / Vale (Tinas azul y amarilla)', precioBase: 0, imagen: 'img/l_ex_jabon_en_pasta_crema_las_llaves_vale_t.webp', badge: 'ASEO' },
    { id: 'l_ex_suavizante_detergente_liquido_vale_gal', nombre: 'Suavizante / Detergente líquido Vale (Galón blanco tapa morada)', precioBase: 0, imagen: 'img/l_ex_suavizante_detergente_liquido_vale_gal.webp', badge: 'ASEO' },
    { id: 'l_ex_suavizante_limpiador_arm_hammer_o_simi', nombre: 'Suavizante / Limpiador Arm & Hammer o similar (Botellas naranjas/azules)', precioBase: 0, imagen: 'img/l_ex_suavizante_limpiador_arm_hammer_o_simi.webp', badge: 'ASEO' },
    { id: 'l_ex_suavizante_amor_aromax_bolsa_doypack_b', nombre: 'Suavizante Amor / Aromax (Bolsa Doypack / botella)', precioBase: 0, imagen: 'img/l_ex_suavizante_amor_aromax_bolsa_doypack_b.webp', badge: 'ASEO' },
    { id: 'l_ex_x_termin_matatodo_atomizador_azul_y_bo', nombre: 'X-Termin Matatodo (Atomizador azul y botellas amarillas/rojas)', precioBase: 0, imagen: 'img/l_ex_x_termin_matatodo_atomizador_azul_y_bo.webp', badge: 'ASEO' },
    { id: 'l_ex_cloro_limpiador_lavan_san', nombre: 'Cloro / Limpiador Lavan San', precioBase: 1.09, imagen: 'img/l_ex_cloro_limpiador_lavan_san.webp', badge: 'HIGIENE' },
    { id: 'l_ex_jabon_de_tocador_pack_multiple_paquete', nombre: 'Jabón de Tocador (Pack Múltiple) (Paquete múltiple)', precioBase: 1.80, imagen: 'img/l_ex_jabon_de_tocador_pack_multiple_paquete.webp', badge: 'HIGIENE' },
    { id: 'l_ex_jabon_de_tocador_dalan_berniz_var_4_en', nombre: 'Jabón de Tocador Dalan / Berniz (Var. 4) (Envoltorio individual / caja)', precioBase: 1.59, imagen: 'img/l_ex_jabon_de_tocador_dalan_berniz_var_4_en.webp', badge: 'HIGIENE' },
    { id: 'l_ex_jabon_de_tocador_harmony_75_g_envoltor', nombre: 'Jabón de Tocador Harmony 75 g (Envoltorio individual)', precioBase: 0.61, imagen: 'img/l_ex_jabon_de_tocador_harmony_75_g_envoltor.webp', badge: 'HIGIENE' },
    { id: 'l_ex_jabon_de_tocador_lux_palmolive_alive_v', nombre: 'Jabón de Tocador Lux / Palmolive / Alive (Var. 1) (Envoltorio individual)', precioBase: 0.82, imagen: 'img/l_ex_jabon_de_tocador_lux_palmolive_alive_v.webp', badge: 'HIGIENE' },
    { id: 'l_ex_jabon_de_tocador_lux_palmolive_alive_v_2', nombre: 'Jabón de Tocador Lux / Palmolive / Alive (Var. 2) (Envoltorio individual)', precioBase: 1.05, imagen: 'img/l_ex_jabon_de_tocador_lux_palmolive_alive_v_2.webp', badge: 'HIGIENE' },
    { id: 'l_ex_jabon_de_tocador_lux_palmolive_anita_v', nombre: 'Jabón de Tocador Lux / Palmolive / Anita (Var. 3) (Envoltorio individual / pack)', precioBase: 1.45, imagen: 'img/l_ex_jabon_de_tocador_lux_palmolive_anita_v.webp', badge: 'HIGIENE' },
    { id: 'l_ex_jabon_de_tocador_protex_var_1_envoltor', nombre: 'Jabón de Tocador Protex (Var. 1) (Envoltorio individual)', precioBase: 0.97, imagen: 'img/l_ex_jabon_de_tocador_protex_var_1_envoltor.webp', badge: 'HIGIENE' },
    { id: 'l_ex_jabon_de_tocador_protex_var_2_envoltor', nombre: 'Jabón de Tocador Protex (Var. 2) (Envoltorio individual)', precioBase: 1.06, imagen: 'img/l_ex_jabon_de_tocador_protex_var_2_envoltor.webp', badge: 'HIGIENE' },
    { id: 'l_ex_jabon_de_tocador_rexona_individual_env', nombre: 'Jabón de Tocador Rexona (Individual) (Envoltorio individual)', precioBase: 0.59, imagen: 'img/l_ex_jabon_de_tocador_rexona_individual_env.webp', badge: 'HIGIENE' },
    { id: 'l_ex_jabon_de_tocador_rexona_pack_paquete_m', nombre: 'Jabón de Tocador Rexona (Pack) (Paquete múltiple)', precioBase: 1.73, imagen: 'img/l_ex_jabon_de_tocador_rexona_pack_paquete_m.webp', badge: 'HIGIENE' },
    { id: 'l_ex_jabon_liquido_crema_corporal_pres_1_bo', nombre: 'Jabón Líquido / Crema Corporal (Pres. 1) (Botella plástica con dosificador)', precioBase: 8.38, imagen: 'img/l_ex_jabon_liquido_crema_corporal_pres_1_bo.webp', badge: 'HIGIENE' },
    { id: 'l_ex_jabon_liquido_crema_corporal_pres_2_bo', nombre: 'Jabón Líquido / Crema Corporal (Pres. 2) (Botella plástica con dosificador)', precioBase: 10.95, imagen: 'img/l_ex_jabon_liquido_crema_corporal_pres_2_bo.webp', badge: 'HIGIENE' },
    { id: 'l_ex_limpiador_brisol_crismar_premio_etique', nombre: 'Limpiador Brisol / Crismar / Premio (Etiqueta 1)', precioBase: 1.52, imagen: 'img/l_ex_limpiador_brisol_crismar_premio_etique.webp', badge: 'HIGIENE' },
    { id: 'l_ex_limpiador_brisol_crismar_premio_etique_2', nombre: 'Limpiador Brisol / Crismar / Premio (Etiqueta 2)', precioBase: 2.10, imagen: 'img/l_ex_limpiador_brisol_crismar_premio_etique_2.webp', badge: 'HIGIENE' },
    { id: 'l_ex_limpiador_brisol_crismar_premio_etique_3', nombre: 'Limpiador Brisol / Crismar / Premio (Etiqueta 3)', precioBase: 8.45, imagen: 'img/l_ex_limpiador_brisol_crismar_premio_etique_3.webp', badge: 'HIGIENE' },
    { id: 'l_ex_papel_higienico_caricias_alisoft_euro_', nombre: 'Papel Higiénico Caricias / Alisoft / Euro / Luciano (Paquete plástico)', precioBase: 2.27, imagen: 'img/l_ex_papel_higienico_caricias_alisoft_euro_.webp', badge: 'HIGIENE' },
    { id: 'l_ex_papel_higienico_rosal_plus_4_rollos_pa', nombre: 'Papel Higiénico Rosal Plus (4 rollos) (Paquete plástico)', precioBase: 1.80, imagen: 'img/l_ex_papel_higienico_rosal_plus_4_rollos_pa.webp', badge: 'HIGIENE' },
    { id: 'l_ex_panales_baby_finger_var_1_paquete_plas', nombre: 'Pañales Baby Finger (Var. 1) (Paquete plástico)', precioBase: 1.40, imagen: 'img/l_ex_panales_baby_finger_var_1_paquete_plas.webp', badge: 'HIGIENE' },
    { id: 'l_ex_panales_baby_finger_var_2_paquete_plas', nombre: 'Pañales Baby Finger (Var. 2) (Paquete plástico)', precioBase: 3.55, imagen: 'img/l_ex_panales_baby_finger_var_2_paquete_plas.webp', badge: 'HIGIENE' },
    { id: 'l_ex_panales_horus_active_80_und_var_1_paqu', nombre: 'Pañales Horus Active 80 und (Var. 1) (Paquete plástico grande)', precioBase: 11.73, imagen: 'img/l_ex_panales_horus_active_80_und_var_1_paqu.webp', badge: 'HIGIENE' },
    { id: 'l_ex_panales_horus_active_80_und_var_2_paqu', nombre: 'Pañales Horus Active 80 und (Var. 2) (Paquete plástico grande)', precioBase: 15.31, imagen: 'img/l_ex_panales_horus_active_80_und_var_2_paqu.webp', badge: 'HIGIENE' },
    { id: 'l_ex_panales_huggies_var_1_paquete_plastico', nombre: 'Pañales Huggies (Var. 1) (Paquete plástico)', precioBase: 3.48, imagen: 'img/l_ex_panales_huggies_var_1_paquete_plastico.webp', badge: 'HIGIENE' },
    { id: 'l_ex_panales_huggies_var_2_paquete_plastico', nombre: 'Pañales Huggies (Var. 2) (Paquete plástico)', precioBase: 4.11, imagen: 'img/l_ex_panales_huggies_var_2_paquete_plastico.webp', badge: 'HIGIENE' },
    { id: 'l_ex_protectores_diarios_carefree_var_1_caj', nombre: 'Protectores Diarios Carefree (Var. 1) (Caja de cartón / paquete plástico)', precioBase: 2.48, imagen: 'img/l_ex_protectores_diarios_carefree_var_1_caj.webp', badge: 'HIGIENE' },
    { id: 'l_ex_protectores_diarios_carefree_var_2_caj', nombre: 'Protectores Diarios Carefree (Var. 2) (Caja de cartón / paquete plástico)', precioBase: 3.63, imagen: 'img/l_ex_protectores_diarios_carefree_var_2_caj.webp', badge: 'HIGIENE' },
    { id: 'l_ex_protectores_diarios_carefree_var_3_caj', nombre: 'Protectores Diarios Carefree (Var. 3) (Caja de cartón / paquete plástico)', precioBase: 6.55, imagen: 'img/l_ex_protectores_diarios_carefree_var_3_caj.webp', badge: 'HIGIENE' },
    { id: 'l_ex_suavizante_limpiador_vale', nombre: 'Suavizante / Limpiador Vale', precioBase: 3.86, imagen: 'img/l_ex_suavizante_limpiador_vale.webp', badge: 'HIGIENE' },
    { id: 'l_ex_toallas_sanitarias_protectores_nosotra', nombre: 'Toallas Sanitarias / Protectores Nosotras (Var. 1) (Paquete plástico)', precioBase: 1.66, imagen: 'img/l_ex_toallas_sanitarias_protectores_nosotra.webp', badge: 'HIGIENE' },
    { id: 'l_ex_toallas_sanitarias_protectores_nosotra_2', nombre: 'Toallas Sanitarias / Protectores Nosotras (Var. 2) (Paquete plástico)', precioBase: 2.17, imagen: 'img/l_ex_toallas_sanitarias_protectores_nosotra_2.webp', badge: 'HIGIENE' },
    { id: 'l_ex_toallas_sanitarias_protectores_nosotra_3', nombre: 'Toallas Sanitarias / Protectores Nosotras (Var. 3) (Paquete plástico)', precioBase: 2.55, imagen: 'img/l_ex_toallas_sanitarias_protectores_nosotra_3.webp', badge: 'HIGIENE' },
    { id: 'l_ex_toallas_sanitarias_alive_paquete_plast', nombre: 'Toallas Sanitarias Alive (Paquete plástico)', precioBase: 1.15, imagen: 'img/l_ex_toallas_sanitarias_alive_paquete_plast.webp', badge: 'HIGIENE' },
    { id: 'l_ex_toallas_sanitarias_hugme_var_1_paquete', nombre: 'Toallas Sanitarias Hugme (Var. 1) (Paquete plástico)', precioBase: 0.99, imagen: 'img/l_ex_toallas_sanitarias_hugme_var_1_paquete.webp', badge: 'HIGIENE' },
    { id: 'l_ex_toallas_sanitarias_hugme_var_3_paquete', nombre: 'Toallas Sanitarias Hugme (Var. 3) (Paquete plástico)', precioBase: 1.23, imagen: 'img/l_ex_toallas_sanitarias_hugme_var_3_paquete.webp', badge: 'HIGIENE' },
    { id: 'l_ex_toallas_sanitarias_kotex_var_1_paquete', nombre: 'Toallas Sanitarias Kotex (Var. 1) (Paquete plástico)', precioBase: 2.36, imagen: 'img/l_ex_toallas_sanitarias_kotex_var_1_paquete.webp', badge: 'HIGIENE' },
    { id: 'l_ex_toallas_sanitarias_kotex_var_3_paquete', nombre: 'Toallas Sanitarias Kotex (Var. 3) (Paquete plástico)', precioBase: 2.99, imagen: 'img/l_ex_toallas_sanitarias_kotex_var_3_paquete.webp', badge: 'HIGIENE' },
    { id: 'l_ex_toallas_sanitarias_kotex_var_4_paquete', nombre: 'Toallas Sanitarias Kotex (Var. 4) (Paquete plástico)', precioBase: 3.50, imagen: 'img/l_ex_toallas_sanitarias_kotex_var_4_paquete.webp', badge: 'HIGIENE' },
    { id: 'l_ex_toallitas_humedas_uppy_baby_finger_ali', nombre: 'Toallitas Húmedas Uppy / Baby Finger / Alive (Var. 1) (Paquete plástico)', precioBase: 1.23, imagen: 'img/l_ex_toallitas_humedas_uppy_baby_finger_ali.webp', badge: 'HIGIENE' },
    { id: 'l_ex_toallitas_humedas_uppy_baby_finger_ali_2', nombre: 'Toallitas Húmedas Uppy / Baby Finger / Alive (Var. 2) (Paquete plástico)', precioBase: 2.00, imagen: 'img/l_ex_toallitas_humedas_uppy_baby_finger_ali_2.webp', badge: 'HIGIENE' },
    { id: 'l_ex_toallitas_humedas_uppy_baby_finger_ali_3', nombre: 'Toallitas Húmedas Uppy / Baby Finger / Alive (Var. 3) (Paquete plástico)', precioBase: 2.44, imagen: 'img/l_ex_toallitas_humedas_uppy_baby_finger_ali_3.webp', badge: 'HIGIENE' },
    { id: 'l_ex_toallitas_humedas_uppy_baby_finger_ali_4', nombre: 'Toallitas Húmedas Uppy / Baby Finger / Alive (Var. 4) (Paquete plástico)', precioBase: 2.81, imagen: 'img/l_ex_toallitas_humedas_uppy_baby_finger_ali_4.webp', badge: 'HIGIENE' },
    { id: 'l_ex_toallitas_humedas_uppy_baby_finger_ali_5', nombre: 'Toallitas Húmedas Uppy / Baby Finger / Alive (Var. 5) (Paquete plástico)', precioBase: 5.47, imagen: 'img/l_ex_toallitas_humedas_uppy_baby_finger_ali_5.webp', badge: 'HIGIENE' },
    { id: 'l_ex_vanish_liquido_900ml', nombre: 'Vanish Líquido 900ml', precioBase: 10.14, imagen: 'img/l_ex_vanish_liquido_900ml.webp', badge: 'HIGIENE' },
    { id: 'l_ex_afeitadoras_gillette', nombre: 'Afeitadoras Gillette', precioBase: 0, imagen: 'img/l_ex_afeitadoras_gillette.webp', badge: 'HIGIENE' },
    { id: 'l_ex_bandas_elasticas_rubber_bands', nombre: 'Bandas elásticas (Rubber Bands)', precioBase: 0, imagen: 'img/l_ex_bandas_elasticas_rubber_bands.webp', badge: 'HIGIENE' },
    { id: 'l_ex_bolsas_decorativas_manteles', nombre: 'Bolsas decorativas / manteles', precioBase: 0, imagen: 'img/l_ex_bolsas_decorativas_manteles.webp', badge: 'HIGIENE' },
    { id: 'l_ex_bolsas_plasticas_decoradas_de_compras_', nombre: 'Bolsas Plásticas Decoradas / de Compras (Colgadas en exhibidor)', precioBase: 0, imagen: 'img/l_ex_bolsas_plasticas_decoradas_de_compras_.webp', badge: 'HIGIENE' },
    { id: 'l_ex_bolsas_rosadas_dorso', nombre: 'Bolsas rosadas Dorso', precioBase: 0, imagen: 'img/l_ex_bolsas_rosadas_dorso.webp', badge: 'HIGIENE' },
    { id: 'l_ex_cepillos_dentales', nombre: 'Cepillos dentales', precioBase: 0, imagen: 'img/l_ex_cepillos_dentales.webp', badge: 'HIGIENE' },
    { id: 'l_ex_crema_dental_colgate_caja_de_carton_en', nombre: 'Crema Dental Colgate (Caja de cartón en exhibidor)', precioBase: 0, imagen: 'img/l_ex_crema_dental_colgate_caja_de_carton_en.webp', badge: 'HIGIENE' },
    { id: 'l_ex_detergente_suavizante_en_sobre_brazo', nombre: 'Detergente / Suavizante en sobre Brazo', precioBase: 0, imagen: 'img/l_ex_detergente_suavizante_en_sobre_brazo.webp', badge: 'HIGIENE' },
    { id: 'l_ex_guirnaldas_y_adornos_navidenos', nombre: 'Guirnaldas y adornos navideños', precioBase: 0, imagen: 'img/l_ex_guirnaldas_y_adornos_navidenos.webp', badge: 'HIGIENE' },
    { id: 'l_ex_jabon_de_tocador_neutro_balance_oro_en', nombre: 'Jabón de Tocador Neutro / Balance / Oro (Envoltorio individual / pack)', precioBase: 0, imagen: 'img/l_ex_jabon_de_tocador_neutro_balance_oro_en.webp', badge: 'HIGIENE' },
    { id: 'l_ex_papel_higienico_tisu_paquete_plastico', nombre: 'Papel Higiénico Tisú (Paquete plástico)', precioBase: 0, imagen: 'img/l_ex_papel_higienico_tisu_paquete_plastico.webp', badge: 'HIGIENE' },
    { id: 'l_ex_panales_oki_hugme_adulto_paquete_plast', nombre: 'Pañales Oki / Hugme Adulto (Paquete plástico)', precioBase: 0, imagen: 'img/l_ex_panales_oki_hugme_adulto_paquete_plast.webp', badge: 'HIGIENE' },
    { id: 'l_ex_servilletas_caricias_economicas_househ', nombre: 'Servilletas Caricias / Económicas / Household Napkins (Paquete plástico)', precioBase: 0, imagen: 'img/l_ex_servilletas_caricias_economicas_househ.webp', badge: 'HIGIENE' },
    { id: 'l_ex_toallas_sanitarias_wanito_securezza_al', nombre: 'Toallas Sanitarias Wanito / Securezza / Always (Paquete plástico)', precioBase: 0, imagen: 'img/l_ex_toallas_sanitarias_wanito_securezza_al.webp', badge: 'HIGIENE' }
  ],
  farmacia: [
    { id: 'far_acetaminofen', nombre: 'Acetaminofén 500mg (Blíster 10 tabletas)', precioBase: 0, imagen: 'img/logo.webp', badge: 'Sin Récipe', sub: 'dolor', marca: 'Laboratorios Calox', desc: 'Caja / Blíster 10 tabletas' },
    { id: 'far_ibuprofeno', nombre: 'Ibuprofeno 400mg (Blíster 10 tabletas)', precioBase: 0, imagen: 'img/logo.webp', badge: '🔥 Más Vendido', sub: 'dolor', marca: 'Bayer / Alivio Rápido', desc: '10 cápsulas blandas' },
    { id: 'far_loratadina', nombre: 'Loratadina 10mg (Blíster 10 tabletas)', precioBase: 0, imagen: 'img/logo.webp', badge: 'Antialérgico', sub: 'antialergicos', marca: 'Genérico Seguro', desc: '10 tabletas antialérgico' },
    { id: 'far_omeprazol', nombre: 'Omeprazol 20mg (Blíster 10 cápsulas)', precioBase: 0, imagen: 'img/logo.webp', sub: 'dolor', marca: 'Calox / Genven', desc: 'Protector gástrico • 10 cápsulas' },
    { id: 'far_alcohol', nombre: 'Alcohol Antiséptico 70% (250ml)', precioBase: 0, imagen: 'img/logo.webp', badge: 'Esencial', sub: 'auxilios', marca: 'Primeros Auxilios', desc: 'Antiséptico uso externo' },
    { id: 'far_curitas', nombre: 'Curitas Adhesivas (Caja)', precioBase: 0, imagen: 'img/logo.webp', sub: 'auxilios', marca: 'Curación Rápida', desc: 'Protección flexible de heridas' },
    { id: 'far_gasa', nombre: 'Gasa Estéril y Adhesivo (Microporo)', precioBase: 0, imagen: 'img/logo.webp', sub: 'auxilios', marca: 'Curación Rápida', desc: '5 gasas + 1 adhesivo' },
    { id: 'far_suero_oral', nombre: 'Suero Oral Rehidratante 500ml', precioBase: 0, imagen: 'img/logo.webp', badge: 'Salud', sub: 'vitaminas', marca: 'Electrolitos', desc: 'Hidratación inmediata • 500ml' },
    { id: 'far_vitamina_c', nombre: 'Vitamina C 500mg (20 tab efervescentes)', precioBase: 0, imagen: 'img/logo.webp', badge: 'Inmunidad', sub: 'vitaminas', marca: 'Inmunidad Flash', desc: 'Tubo 20 tab efervescentes' },
    { id: 'far_panales_etapa3', nombre: 'Pañales Etapa 3 (Pack 16 uds)', precioBase: 0, imagen: 'img/logo.webp', sub: 'bebe', marca: 'Huggies / Pampers', desc: 'Pack 16 unidades' }
  ],
  ferreteria: [
    { id: 'fer_bombillo_led', nombre: 'Bombillo LED 12W Luz Blanca E27', precioBase: 0, imagen: 'img/ferreteria.webp', badge: 'MÁS VENDIDO', sub: 'iluminacion', marca: 'SYLVANIA', desc: 'Ahorrador 1000lm • 10.000h vida' },
    { id: 'fer_destornillador', nombre: 'Destornillador 6 en 1 Pala y Cruz', precioBase: 0, imagen: 'img/ferreteria.webp', badge: 'FERRETERO TOP', sub: 'herramientas', marca: 'STANLEY', desc: 'Mango bimaterial ergonómico' },
    { id: 'fer_tirro_negro', nombre: 'Cinta Aislante Eléctrica Negra 20m', precioBase: 0, imagen: 'img/ferreteria.webp', badge: 'ESENCIAL', sub: 'iluminacion', marca: '3M TEMFLEX', desc: 'Grado eléctrico ignífugo 600V' },
    { id: 'fer_cinta_metrica', nombre: 'Cinta Métrica 5m Reforzada', precioBase: 0, imagen: 'img/ferreteria.webp', sub: 'herramientas', marca: 'STANLEY', desc: 'Freno seguro y clip para cinturón' },
    { id: 'fer_alicate', nombre: 'Alicate Universal 8" Forjado', precioBase: 0, imagen: 'img/ferreteria.webp', badge: 'CALIDAD PRO', sub: 'herramientas', marca: 'BELLOTA', desc: 'Corte de cable de alta tenacidad' },
    { id: 'fer_candado', nombre: 'Candado Seguridad 50mm + 3 Llaves', precioBase: 0, imagen: 'img/ferreteria.webp', sub: 'tornilleria', marca: 'YALE / CISA', desc: 'Arco endurecido anti-cizalla' },
    { id: 'fer_teflon', nombre: 'Teflón para Plomería 3/4"', precioBase: 0, imagen: 'img/ferreteria.webp', sub: 'plomeria', marca: 'TUBRICA', desc: 'Alta densidad para agua y gas' },
    { id: 'fer_pegaloca', nombre: 'Pega Loca / Cianoacrilato', precioBase: 0, imagen: 'img/ferreteria.webp', badge: 'TOP', sub: 'pinturas', marca: 'SUPER PEGA', desc: 'Adhesivo instantáneo multiuso' },
    { id: 'fer_silicon', nombre: 'Tubo de Silicón Transparente', precioBase: 0, imagen: 'img/ferreteria.webp', sub: 'pinturas', marca: 'HÉRCULES', desc: 'Sellado profesional vidrio y metal' },
    { id: 'fer_pilas_aa', nombre: 'Pilas AA / AAA (Par)', precioBase: 0, imagen: 'img/ferreteria.webp', sub: 'iluminacion', marca: 'ENERGIZER', desc: 'Larga duración alcalina' }
  ]
};

const mapaProductos = {};

function reconstruirMapaProductos() {
  Object.keys(mapaProductos).forEach(k => delete mapaProductos[k]);

  Object.keys(productos).forEach(cat => {
    productos[cat].forEach(item => {
      if (!item.eliminado) {
        item.categoria = cat;
        // Productos sin precio fijo (precioBase <= 0) quedan disponibles bajo modalidad "A consultar"
        if (item.disponible === undefined) {
          item.disponible = true;
        }
        item.imagen = normalizarRutaImagenWebp(item.imagen, 'img/logo.webp');
        item._nombreNorm = normalizarTexto(item.nombre);
        delete item._metaViveres;
        delete item._metaBebida;
        delete item._metaCarnes;
        mapaProductos[item.id] = item;
      }
    });
  });

  Object.keys(productosDinamicosTiendas).forEach(tId => {
    const prods = productosDinamicosTiendas[tId];
    if (prods && typeof prods === 'object') {
      Object.keys(prods).forEach(pKey => {
        const p = prods[pKey];
        if (p && !p.eliminado) {
          p.id = pKey;
          p.tiendaId = tId;
          if (p.imagen) p.imagen = normalizarRutaImagenWebp(p.imagen, 'img/logo.webp');
          p._nombreNorm = normalizarTexto(p.nombre);
          mapaProductos[pKey] = p;
        } else if (p && p.eliminado) {
          delete mapaProductos[pKey];
        }
      });
    }
  });
}

function normalizarTexto(txt) {
  return (txt || '').normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function obtenerMetadataBebida(item) {
  if (item && item._metaBebida && item._metaBebidaKey === `${item.nombre}|${item.badge || ''}|${item.sub || ''}|${item.disponible !== false}`) {
    return item._metaBebida;
  }
  const n = item._nombreNorm || normalizarTexto(item.nombre);

  let sub = item.sub || '';
  if (!sub) {
    if (n.includes('hielo') || n.includes('empaque multiple') || n.includes('bulto')) {
      sub = 'hielo';
    } else if (
      (n.includes('polar') && !n.includes('malta') && !n.includes('maltin')) ||
      n.includes('solera') || n.includes('carorena') || n.includes('cerveza') ||
      n.includes('anis') || n.includes('ron') || n.includes('whisky') ||
      n.includes('vodka') || n.includes('ginebra') || n.includes('espumante') ||
      n.includes('sidra') || n.includes('vino') || n.includes('coctel') ||
      n.includes('licor') || n.includes('ponche')
    ) {
      sub = 'cervezas';
    } else if (
      n.includes('agua') || n.includes('minalba') || n.includes('glacier') ||
      n.includes('nevada') || n.includes('bonaci') || n.includes('crystal') ||
      n.includes('gatorade') || n.includes('powerade') || n.includes('monster') ||
      n.includes('red bull')
    ) {
      sub = 'agua';
    } else if (
      n.includes('jugo') || n.includes('yukery') || n.includes('santal') ||
      n.includes('natufrut') || n.includes('valle') || n.includes('lipton') ||
      n.includes('the sun') || n.includes('te frio') || n.includes('cafe') ||
      n.includes('cacao')
    ) {
      sub = 'jugos';
    } else {
      sub = 'refrescos';
    }
  }

  let marca = 'Bebidas Flash';
  let colorMarca = 'text-[#0B1E36]';
  if (n.includes('solera') || n.includes('polar') || n.includes('maltin')) {
    marca = n.includes('malt') ? 'Maltín Polar' : 'Empresas Polar';
    colorMarca = n.includes('malt') ? 'text-blue-700' : 'text-amber-600';
  } else if (n.includes('coca-cola') || n.includes('coca cola') || n.includes('hit') || n.includes('chinotto') || n.includes('fanta') || n.includes('schweppes')) {
    marca = 'Coca-Cola FEMSA';
    colorMarca = 'text-red-600';
  } else if (n.includes('pepsi') || n.includes('golden') || n.includes('7up')) {
    marca = 'PepsiCo';
    colorMarca = 'text-blue-600';
  } else if (n.includes('santa teresa') || n.includes('cacique') || n.includes('ron')) {
    marca = 'Destilería Nacional';
    colorMarca = 'text-amber-800';
  } else if (n.includes('minalba')) {
    marca = 'Minalba';
    colorMarca = 'text-teal-700';
  } else if (n.includes('gatorade') || n.includes('powerade')) {
    marca = n.includes('gatorade') ? 'Gatorade' : 'Powerade';
    colorMarca = 'text-orange-600';
  } else if (n.includes('yukery') || n.includes('santal')) {
    marca = n.includes('yukery') ? 'Yukery' : 'Santal';
    colorMarca = 'text-amber-600';
  } else if (n.includes('hielo')) {
    marca = 'Hielo Nirgua Purificado';
    colorMarca = 'text-cyan-700';
  } else if (n.includes('carorena')) {
    marca = 'Caroreña';
    colorMarca = 'text-rose-600';
  }

  let desc = 'Entrega fría en Nirgua';
  if (sub === 'cervezas') desc = 'Bien fría • Venta autorizada';
  else if (sub === 'refrescos') desc = 'Sabor original • Listo para servir';
  else if (sub === 'agua') desc = 'Hidratación pura y fresca';
  else if (sub === 'jugos') desc = 'Refrescante • Con fruta o té';
  else if (sub === 'hielo') desc = 'Conservado en cava térmica';

  let badgeCfg = null;
  if (item.disponible === false) {
    badgeCfg = { texto: 'Agotado', icon: 'block', clase: 'bg-rose-600 text-white' };
  } else if (item.badge === 'FRÍA' || n.includes('light') || n.includes('hielo')) {
    badgeCfg = { texto: item.badge === 'FRÍA' ? 'Bien Fría' : 'En Cava Térmica', icon: 'ac_unit', clase: 'bg-cyan-500 text-white' };
  } else if (item.badge === 'TOP' || item.badge === 'PREMIUM') {
    badgeCfg = { texto: 'Top Ventas', icon: 'star', clase: 'bg-[#0B1E36] text-amber-400' };
  } else if (item.badge === 'POPULAR' || n.includes('maltin')) {
    badgeCfg = { texto: 'Favorito Nirgua', icon: 'local_fire_department', clase: 'bg-blue-600 text-white' };
  } else if (n.includes('coca-cola') || n.includes('pepsi')) {
    badgeCfg = { texto: 'Express', icon: 'bolt', clase: 'bg-red-600 text-white' };
  } else if (n.includes('minalba') || n.includes('agua')) {
    badgeCfg = { texto: 'Natural', icon: 'verified', clase: 'bg-emerald-600 text-white' };
  } else if (item.badge) {
    badgeCfg = { texto: item.badge, icon: 'local_bar', clase: 'bg-[#0B1E36] text-white' };
  }

  const res = { sub, marca, colorMarca, desc, badgeCfg };
  if (item) {
    item._metaBebida = res;
    item._metaBebidaKey = `${item.nombre}|${item.badge || ''}|${item.sub || ''}|${item.disponible !== false}`;
  }
  return res;
}

function obtenerMetadataViveres(item) {
  if (item && item._metaViveres && item._metaViveresKey === `${item.nombre}|${item.badge || ''}|${item.sub || ''}|${item.categoria || ''}|${item.disponible !== false}`) {
    return item._metaViveres;
  }
  const n = item._nombreNorm || normalizarTexto(item.nombre);
  const catOrig = item.categoria || '';

  // Grupo para los chips de Víveres & Despensa
  let grupo = 'harinas_granos';
  let etiqueta = 'VÍVERES';

  if (catOrig === 'limpieza' || item.badge === 'ASEO' || item.badge === 'HIGIENE') {
    grupo = 'limpieza';
    etiqueta = item.badge === 'HIGIENE' ? 'HIGIENE' : 'LIMPIEZA';
  } else if (
    n.includes('aceite') || n.includes('margarina') || n.includes('ketchup') ||
    n.includes('mayonesa') || n.includes('mostaza') || n.includes('salsa') ||
    n.includes('vinagre') || n.includes('pasta de tomate') || n.includes('pasata') ||
    n.includes('aderezo')
  ) {
    grupo = 'aceites_salsas';
    etiqueta = n.includes('aceite') ? 'ACEITES' : (n.includes('margarina') ? 'MARGARINAS' : 'SALSAS');
  } else if (
    n.includes('pasta') || n.includes('capri') || n.includes('ronco') ||
    n.includes('dudomi') || n.includes('sopas') || n.includes('fideos') ||
    n.includes('atun') || n.includes('sardina') || n.includes('diablito') ||
    n.includes('jamon endiablado') || n.includes('ensalada') || n.includes('twisty') ||
    n.includes('dalvito')
  ) {
    grupo = 'pastas_enlatados';
    etiqueta = (n.includes('pasta') || n.includes('capri') || n.includes('ronco') || n.includes('dudomi') || n.includes('fideos')) ? 'PASTAS' : 'ENLATADOS';
  } else if (
    n.includes('leche') || n.includes('lacteo') || n.includes('lactovisoy') ||
    n.includes('cerelac') || n.includes('nestum') || n.includes('toddy') ||
    n.includes('yogurt') || n.includes('yolo') || n.includes('suero') ||
    n.includes('natilla') || n.includes('crema') || n.includes('huevos') ||
    n.includes('cafe') || n.includes('maizoritos') || n.includes('flips') ||
    n.includes('flakes') || n.includes('krispis') || n.includes('avena') ||
    n.includes('maizina') || n.includes('compota') || n.includes('cereal') ||
    n.includes('vacamu') || n.includes('parmalat') || n.includes('campina')
  ) {
    grupo = 'lacteos_huevos';
    if (n.includes('cafe')) etiqueta = 'CAFETERÍA';
    else if (n.includes('huevo')) etiqueta = 'HUEVOS';
    else if (n.includes('maizoritos') || n.includes('flips') || n.includes('flakes') || n.includes('krispis') || n.includes('cereal') || n.includes('avena')) etiqueta = 'CEREALES';
    else etiqueta = 'LÁCTEOS';
  } else {
    grupo = 'harinas_granos';
    if (n.includes('harina') || n.includes('trigo') || n.includes('levadura')) etiqueta = 'HARINAS';
    else if (n.includes('azucar') || n.includes('papelon')) etiqueta = 'ENDULZANTES';
    else if (n.includes('sal ')) etiqueta = 'CONDIMENTOS';
    else etiqueta = 'GRANOS';
  }

  // Extraer presentación legible (ej. 1kg, 500g, 1L, 15 Und)
  const matchPres = item.nombre.match(/\b(\d+(?:[.,]\d+)?\s*(?:kg|gr|g|ml|cc|l|lt|litros?|litro|und|lb))\b/i);
  let presentacion = matchPres ? matchPres[1].replace(/\s+/g, ' ').trim() : 'Unidad';
  if (/^\d+(?:[.,]\d+)?kg$/i.test(presentacion)) {
    presentacion = presentacion.replace(/kg/i, ' kg');
  } else if (/^1\s*l$/i.test(presentacion)) {
    presentacion = '1 Litro';
  }

  let badgeCfg = null;
  if (item.disponible === false) {
    badgeCfg = { texto: 'Agotado', clase: 'text-rose-700 bg-rose-50 border-rose-200/70' };
  } else if (item.badge === 'MÁS VENDIDA' || item.badge === 'TOP') {
    badgeCfg = { texto: 'Más vendido', clase: 'text-amber-700 bg-amber-50 border-amber-200/50' };
  } else if (n.includes('cafe')) {
    badgeCfg = { texto: 'Aroma Criollo', clase: 'text-rose-700 bg-rose-50 border-rose-200/50' };
  } else if (item.badge === 'PROMO') {
    badgeCfg = { texto: 'Promo Flash', clase: 'text-emerald-700 bg-emerald-50 border-emerald-200/60' };
  } else if (item.badge) {
    badgeCfg = { texto: item.badge, clase: 'text-slate-700 bg-slate-100 border-slate-200/60' };
  }

  const res = { grupo, etiqueta, presentacion, badgeCfg };
  if (item) {
    item._metaViveres = res;
    item._metaViveresKey = `${item.nombre}|${item.badge || ''}|${item.sub || ''}|${item.categoria || ''}|${item.disponible !== false}`;
  }
  return res;
}

function obtenerMetadataCarnes(item) {
  if (item && item._metaCarnes && item._metaCarnesKey === `${item.nombre}|${item.badge || ''}|${item.sub || ''}|${item.categoria || ''}|${item.disponible !== false}|${item.esGranel ? 1 : 0}`) {
    return item._metaCarnes;
  }
  const n = item._nombreNorm || normalizarTexto(item.nombre);
  const catOrig = item.categoria || '';

  let sub = 'res';
  let tagTexto = 'RES';
  let tagClase = 'bg-red-600/90 text-white';
  let desc = 'Corte fresco seleccionado';

  if (
    n.includes('pollo') || n.includes('pechuga') || n.includes('muslo') ||
    n.includes('molleja') || n.includes('pata') || n.includes('milanesa') ||
    n.includes('nuggets')
  ) {
    if (catOrig === 'charcuteria' && (n.includes('salchicha') || n.includes('mortadela') || n.includes('jamon') || n.includes('pechuga cocida'))) {
      sub = 'charcuteria';
      tagTexto = 'CHARCUTERÍA';
      tagClase = 'bg-amber-700/90 text-white';
      desc = 'Fresco y listo para servir';
    } else {
      sub = 'pollo';
      tagTexto = 'POLLO';
      tagClase = 'bg-amber-500/90 text-white';
      desc = n.includes('milanesa') ? 'Fileteada fina y limpia' : 'Pollo fresco beneficiado';
    }
  } else if (
    n.includes('chuleta') || n.includes('cerdo') || n.includes('cochino') ||
    n.includes('tocineta') || n.includes('chorizo')
  ) {
    sub = 'cerdo';
    tagTexto = 'CERDO';
    tagClase = 'bg-rose-600/90 text-white';
    desc = n.includes('ahumad') ? 'Ahumado tradicional tierno' : 'Ideal para parrilla o sartén';
  } else if (catOrig === 'charcuteria') {
    sub = 'charcuteria';
    tagTexto = 'CHARCUTERÍA';
    tagClase = 'bg-amber-700/90 text-white';
    desc = n.includes('queso') ? 'Punto exacto de sal' : 'Empacado y fresco del día';
  } else {
    sub = 'res';
    tagTexto = 'RES';
    tagClase = 'bg-red-600/90 text-white';
    desc = n.includes('molida') ? 'Magro seleccionado' : 'Corte suave fresco del día';
  }

  const esCombo =
    n.includes('parrill') || n.includes('combo') || n.includes('chorizo') ||
    n.includes('chuleta') || n.includes('punta trasera') || n.includes('solomo') ||
    n.includes('tequeno') || n.includes('nuggets');

  let pesoBadge = 'Unidad';
  if (item.esGranel) {
    const defG = item.defGranel || 500;
    pesoBadge = defG >= 1000 ? `${(defG / 1000).toFixed(1)} kg` : `${defG} gr`;
  } else {
    const m = item.nombre.match(/\b(\d+(?:[.,]\d+)?\s*(?:kg|gr|g|un\.?))\b/i);
    if (m) pesoBadge = m[1];
  }

  if (item.disponible === false) {
    tagTexto = 'AGOTADO';
    tagClase = 'bg-rose-700 text-white';
  }

  const res = { sub, tagTexto, tagClase, desc, pesoBadge, esCombo, catOrig };
  if (item) {
    item._metaCarnes = res;
    item._metaCarnesKey = `${item.nombre}|${item.badge || ''}|${item.sub || ''}|${item.categoria || ''}|${item.disponible !== false}|${item.esGranel ? 1 : 0}`;
  }
  return res;
}

function obtenerMetadataLocalComida(loc) {
  const n = normalizarTexto((loc.nombre || '') + ' ' + (loc.sub || ''));
  let cat = loc.categoriaComida || '';
  let tag = loc.tag || '';

  if (!cat) {
    if (n.includes('pizza')) cat = 'pizzas';
    else if (n.includes('cafe') || n.includes('moravo') || n.includes('postre') || n.includes('torta') || n.includes('helad')) cat = 'cafe';
    else if (n.includes('pollo') || n.includes('alita') || n.includes('broaster')) cat = 'pollo';
    else if (n.includes('sushi') || n.includes('roll')) cat = 'sushi';
    else if (n.includes('shawarma') || n.includes('arabe')) cat = 'shawarmas';
    else if (n.includes('perro') || n.includes('pepito')) cat = 'perros';
    else cat = 'hamburguesas';
  }

  if (!tag) {
    if (cat === 'pizzas') tag = '🍕 Pizzería Tradicional';
    else if (cat === 'cafe') tag = '☕ Cafetería & Postres';
    else if (cat === 'pollo') tag = '🍗 Pollo & Alitas';
    else if (cat === 'sushi') tag = '🍣 Sushi & Rolls';
    else if (cat === 'shawarmas') tag = '🌯 Shawarmas';
    else if (cat === 'perros') tag = '🌭 Perros & Pepitos';
    else tag = '🍔 Hamburguesería & Grill';
  }

  return {
    cat,
    tag,
    portada: normalizarRutaImagenWebp(loc.portada || loc.cover || loc.logo || 'img/logo.webp', 'img/logo.webp'),
    logo: normalizarRutaImagenWebp(loc.logo || 'img/logo.webp', 'img/logo.webp'),
    direccion: loc.direccion || loc.sub || 'Nirgua Centro • Despacho Flash',
    rating: loc.rating || '4.9',
    tiempo: loc.tiempo || '15-25 min',
    tarifa: loc.tarifa || '$1.00',
    horario: loc.horario || 'Abierto ahora',
    disponible: loc.disponible !== false
  };
}

function obtenerMetadataPlatoComida(item) {
  const n = normalizarTexto(item.nombre || '');
  let sub = item.sub || '';
  if (!sub) {
    if (n.includes('pizza')) sub = 'pizzas';
    else if (n.includes('combo') || n.includes('familiar')) sub = 'combos';
    else if (n.includes('perro') || n.includes('pepito')) sub = 'perros';
    else if (n.includes('cafe') || n.includes('capuchino') || n.includes('torta') || n.includes('quesillo') || n.includes('postre') || n.includes('malteada') || n.includes('jugo')) sub = 'cafe';
    else if (n.includes('empanada') || n.includes('papa') || n.includes('tequeno') || n.includes('pollo') || n.includes('alita')) sub = 'acompanantes';
    else sub = 'hamburguesas';
  }

  let desc = item.descripcion || item.desc || '';
  if (!desc) {
    if (n.includes('capuchino') || n.includes('cafe')) desc = 'Café recién molido con espuma cremosa de leche y toque especial de la casa.';
    else if (n.includes('torta') || n.includes('postre')) desc = 'Porción fresca y esponjosa preparada artesanalmente en el local.';
    else if (n.includes('hamburguesa')) desc = 'Carne al grill, queso fundido, vegetales frescos y salsas especiales de la casa.';
    else if (n.includes('pepito')) desc = 'Pan artesanal relleno con carne a la plancha, tocineta, queso y salsas.';
    else if (n.includes('perro')) desc = 'Pan suave con salchicha especial, papitas, queso y salsa tártara.';
    else if (n.includes('pizza')) desc = 'Masa artesanal horneada al punto con mozzarella fundido y salsa napolitana.';
    else if (n.includes('empanada')) desc = 'Crujientes y doraditas al momento con salsa de ajo de la casa.';
    else desc = 'Preparado al momento con ingredientes frescos en Nirgua.';
  }

  return {
    sub,
    desc,
    notaPie: item.notaPie || (sub === 'combos' ? 'Ideal para compartir' : 'Entrega térmica asegurada')
  };
}

function obtenerMetadataFarmacia(item) {
  const n = normalizarTexto(item.nombre || '');
  let sub = item.sub || '';
  if (!sub) {
    if (n.includes('acetaminofen') || n.includes('ibuprofeno') || n.includes('omeprazol') || n.includes('dolor') || n.includes('fiebre')) sub = 'dolor';
    else if (n.includes('loratadina') || n.includes('antialerg') || n.includes('desloratadina') || n.includes('cetirizina')) sub = 'antialergicos';
    else if (n.includes('alcohol') || n.includes('curita') || n.includes('gasa') || n.includes('venda') || n.includes('agua oxigenada')) sub = 'auxilios';
    else if (n.includes('panal') || n.includes('bebe') || n.includes('formula') || n.includes('toallita')) sub = 'bebe';
    else if (n.includes('vitamina') || n.includes('suero') || n.includes('complejo')) sub = 'vitaminas';
    else sub = 'dolor';
  }

  let badgeCfg = null;
  if (item.disponible === false) {
    badgeCfg = { texto: 'Agotado', clase: 'bg-rose-50 text-rose-700 border-rose-200/70' };
  } else if (item.badge) {
    const b = normalizarTexto(item.badge);
    let clase = 'bg-emerald-50 text-emerald-700 border-emerald-200/60';
    if (b.includes('vendid') || b.includes('top')) clase = 'bg-orange-50 text-orange-700 border-orange-200/70';
    else if (b.includes('antialerg') || b.includes('salud')) clase = 'bg-blue-50 text-blue-700 border-blue-200/60';
    else if (b.includes('esencial') || b.includes('botiquin')) clase = 'bg-rose-50 text-rose-700 border-rose-200/60';
    badgeCfg = { texto: item.badge, clase };
  }

  return {
    sub,
    marca: item.marca || 'Farmacia Aliada 24H',
    desc: item.desc || 'Despacho seguro en Nirgua',
    badgeCfg
  };
}

function obtenerMetadataFerreteria(item) {
  const n = normalizarTexto(item.nombre || '');
  let sub = item.sub || '';
  if (!sub) {
    if (n.includes('bombillo') || n.includes('tirro') || n.includes('aislante') || n.includes('pila') || n.includes('cable') || n.includes('toma')) sub = 'iluminacion';
    else if (n.includes('teflon') || n.includes('tubo') || n.includes('llave') || n.includes('pvc') || n.includes('grifo')) sub = 'plomeria';
    else if (n.includes('pega') || n.includes('silicon') || n.includes('pintura') || n.includes('brocha')) sub = 'pinturas';
    else if (n.includes('candado') || n.includes('tornillo') || n.includes('clavo') || n.includes('bisagra')) sub = 'tornilleria';
    else sub = 'herramientas';
  }

  let badgeCfg = null;
  if (item.disponible === false) {
    badgeCfg = { texto: 'Agotado', clase: 'bg-rose-600 text-white' };
  } else if (item.badge) {
    const b = normalizarTexto(item.badge);
    let clase = 'bg-[#0B1B3D] text-white';
    if (b.includes('vendid') || b.includes('top')) clase = 'bg-amber-500 text-white';
    else if (b.includes('ferretero') || b.includes('hogar')) clase = 'bg-[#FF4B3A] text-white';
    badgeCfg = { texto: item.badge, clase };
  }

  return {
    sub,
    marca: item.marca || 'Ferretería Central',
    desc: item.desc || 'Entrega inmediata en Nirgua',
    badgeCfg
  };
}

function obtenerMetadataPanaderia(item) {
  const n = normalizarTexto(item.nombre || '');
  let sub = item.sub || '';
  if (!sub) {
    if (n.includes('cachito') || n.includes('bono') || n.includes('salric') || n.includes('palito') || n.includes('pastelito') || n.includes('empanada')) sub = 'salados';
    else if (n.includes('torta') || n.includes('quesillo') || n.includes('ponque') || n.includes('golfeado') || n.includes('galleta') || n.includes('brownie') || n.includes('oreo') || n.includes('wafer') || n.includes('palmerita') || n.includes('paneton')) sub = 'dulces';
    else sub = 'panes';
  }

  let badgeCfg = null;
  if (item.disponible === false) {
    badgeCfg = { texto: 'Agotado', icon: 'block', clase: 'bg-rose-600 text-white' };
  } else if (item.badge) {
    const b = normalizarTexto(item.badge);
    let clase = 'bg-[#FF4B3A] text-white';
    let icon = 'local_fire_department';
    if (b.includes('favorit') || b.includes('dulce')) { clase = 'bg-amber-500 text-white'; icon = 'star'; }
    else if (b.includes('top')) { clase = 'bg-[#0B1E36] text-white'; icon = 'trending_up'; }
    badgeCfg = { texto: item.badge, icon, clase };
  }

  return {
    sub,
    marca: item.marca || 'Panadería Artesanal',
    desc: item.desc || 'Recién horneado en Nirgua',
    badgeCfg
  };
}

reconstruirMapaProductos();