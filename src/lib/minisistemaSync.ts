import {
  AdminClient,
  AdminEstablishment,
  AdminPaymentMethod,
  AdminQuotationReceived,
  AdminQuotationSent,
  FactoryAccount,
  FactoryProduct,
} from "@/types/admin";
import { initialFactoryProducts } from "@/data/factoryData";

export const MINISISTEMA_BASE_URL = (
  process.env.MINISISTEMA_API_URL || "https://www.minisistema.com.ar"
).replace(/\/+$/, "");

export interface MiniSistemaCampoDirectoProducto {
  id: string;
  rubro?: "Insumos" | "Semillas" | string;
  nombre: string;
  categoria?: string;
  principioActivo?: string;
  formulacion?: string;
  empresaId?: string;
  empresaNombre?: string;
  presentacion?: string;
  precioDolar?: number;
  activo?: boolean;
  dosisRecomendada?: string;
  cultivosDestino?: string;
  cultivoSemilla?: string;
  tecnologia?: string;
  caracteristicas?: string;
  imagenUrl?: string;
  imagenSource?: "oficial" | "web" | "upload" | "" | string;
}

export interface MiniSistemaEstablecimiento {
  id: string;
  nombre: string;
  provincia: string;
  localidad: string;
  hectareas: number;
  cultivoPrincipal: string;
  actividad?: string;
  coordenadas?: string;
  linkMaps?: string;
  referenciaAcceso?: string;
  tipoDescarga?: string;
  esPrincipal?: boolean;
}

export interface MiniSistemaProductor {
  id: string;
  usuario?: string;
  passwordHash?: string;
  authProvider?: "local" | "google";
  cuit: string;
  razonSocial: string;
  apellidos: string;
  nombres: string;
  fechaNacimiento?: string;
  dni: string;
  condicionIva?: string;
  email: string;
  telefono?: string;
  whatsapp: string;
  provincia: string;
  localidad: string;
  codigoPostal: string;
  direccion?: string;
  actividadPrincipal?: string;
  horariosPreferidos?: string[];
  validadoAfip: boolean;
  estado?: "ACTIVO" | "INACTIVO";
  observaciones?: string;
  avatarUrl?: string;
  establecimientos: MiniSistemaEstablecimiento[];
  createdAt?: string;
  updatedAt?: string;
}

export interface MiniSistemaEmpresa {
  id: string;
  nombre: string;
  razonSocial?: string;
  rubroPrincipal?: "Insumos" | "Semillas";
  cuit: string;
  contacto: string;
  telefono: string;
  email: string;
  direccion?: string;
  localidad?: string;
  provincia?: string;
  usuario: string;
  claveActiva: string;
  fechaAlta?: string;
  activo: boolean;
  productosCount?: number;
}

export interface MiniSistemaCotizacion {
  id: string;
  numero: string;
  fecha: string;
  tipo: "RECIBIDA" | "ENVIADA";
  operacion?: "COMPRA" | "VENTA";
  cuit: string;
  razonSocial: string;
  productorNombre: string;
  productorEmail: string;
  productorWhatsapp: string;
  establecimientoNombre: string;
  establecimientoLocalidad: string;
  coordenadasGps?: string;
  linkMaps?: string;
  referenciaAcceso?: string;
  tipoDescarga?: string;
  items: {
    productoId: string;
    nombre: string;
    categoria: string;
    empresa?: string;
    tipo?: "insumo" | "semilla" | "grano";
    dosis: string;
    cantidad: number;
    unidad: string;
    precioUnitarioUsd: number;
    subtotalUsd: number;
    detalle?: string;
  }[];
  totalUsd: number;
  formaPago: string;
  plazoDias: number;
  estado: "PENDIENTE" | "EN_COTIZACION" | "APROBADA" | "RECHAZADA" | "FACTURADA";
  observaciones?: string;
  createdAt?: string;
  updatedAt?: string;
}

const initialById = new Map<string, FactoryProduct>();
const initialByKey = new Map<string, FactoryProduct>();

for (const item of initialFactoryProducts) {
  const bareId = item.id.replace(/^fprod-/, "");
  initialById.set(item.id, item);
  initialById.set(bareId, item);
  const nameKey = (item.rubro === "Semillas" ? item.variedadSemilla || item.nombre : item.nombre)
    .trim()
    .toUpperCase();
  const compositeKey = `${item.rubro}|${item.empresa.trim().toUpperCase()}|${nameKey}`;
  initialByKey.set(compositeKey, item);
}

/**
 * Resuelve cualquier URL de imagen gestionada desde MiniSistema para que cargue
 * correctamente en www.campodirecto.ar (desktop, móvil y entornos locales/preview).
 */
export function resolveMiniSistemaImageUrl(
  rawUrl?: string | null,
  fallbackUrl?: string | null
): string {
  const clean = String(rawUrl || "").trim();
  if (clean && !clean.includes("unsplash.com")) {
    if (clean.startsWith("/sistema/assets/")) {
      return `${MINISISTEMA_BASE_URL}${clean}`;
    }
    if (clean.startsWith("/") && !clean.startsWith("/images/")) {
      return `${MINISISTEMA_BASE_URL}${clean}`;
    }
    const cdOriginMatch = clean.match(/^https?:\/\/(?:www\.)?campodirecto\.ar(\/.*)$/i);
    if (cdOriginMatch) {
      return cdOriginMatch[1];
    }
    return clean;
  }

  const fb = String(fallbackUrl || "").trim();
  if (fb && !fb.includes("unsplash.com")) {
    return fb;
  }
  return "";
}

function formatDateAr(isoOrDate?: string): string {
  const d = isoOrDate ? new Date(isoOrDate) : new Date();
  if (Number.isNaN(d.getTime())) return new Date().toLocaleDateString("es-AR");
  return `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1)
    .toString()
    .padStart(2, "0")}/${d.getFullYear()}`;
}

async function msFetchJson<T = any>(
  pathWithQuery: string,
  options?: { method?: "GET" | "POST"; body?: unknown; timeoutMs?: number }
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options?.timeoutMs ?? 12000);
  try {
    const res = await fetch(`${MINISISTEMA_BASE_URL}${pathWithQuery}`, {
      method: options?.method || "GET",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        ...(options?.body ? { "Content-Type": "application/json" } : {}),
      },
      body: options?.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`MiniSistema respondió HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

/* ============================================================================
   1. CATÁLOGO DE PRODUCTOS (902 INSUMOS + 213 SEMILLAS)
   ============================================================================ */
export function mapMiniSistemaToFactoryProduct(
  p: MiniSistemaCampoDirectoProducto,
  updatedAt?: string
): FactoryProduct {
  const rawId = String(p.id || "").trim();
  const canonicalId = rawId.startsWith("fprod-") ? rawId : `fprod-${rawId}`;
  const rubro: "Insumos" | "Semillas" =
    String(p.rubro || "").trim().toLowerCase() === "semillas" ? "Semillas" : "Insumos";
  const empresa = String(p.empresaNombre || "").trim();
  const nombreClean = String(p.nombre || "").trim();

  const fallback =
    initialById.get(canonicalId) ||
    initialById.get(rawId) ||
    initialByKey.get(`${rubro}|${empresa.toUpperCase()}|${nombreClean.toUpperCase()}`);

  const imagenUrl = resolveMiniSistemaImageUrl(p.imagenUrl, fallback?.imagenUrl);
  const imagenFormato =
    p.imagenSource === "upload"
      ? "Imagen subida desde MiniSistema"
      : p.imagenSource === "web"
        ? "Fotografía web oficial"
        : p.imagenSource === "oficial"
          ? "Fotografía oficial de marca"
          : fallback?.imagenFormato || "JPG / PNG (800x800 px)";

  const fechaActualizacion = formatDateAr(updatedAt);

  if (rubro === "Semillas") {
    const cultivo = String(
      p.cultivoSemilla || p.categoria || fallback?.cultivoSemilla || "SEMILLA"
    )
      .trim()
      .toUpperCase();
    const variedad = nombreClean || fallback?.variedadSemilla || "";
    const tecnologia = String(
      p.tecnologia || p.principioActivo || fallback?.tecnologiaSemilla || "-"
    ).trim();
    const caracteristicas = String(
      p.caracteristicas || p.formulacion || fallback?.caracteristicasSemilla || ""
    ).trim();

    return {
      id: canonicalId,
      empresa: empresa || fallback?.empresa || "",
      rubro: "Semillas",
      nombre: `${cultivo} ${variedad}`.trim(),
      categoria: `SEMILLA ${cultivo}`,
      principioActivo: tecnologia || "TECNOLOGÍA CERTIFICADA",
      cultivos: [cultivo],
      imagenUrl,
      imagenFormato,
      presentacion: String(p.presentacion || fallback?.presentacion || "Bolsa x 40 kg / Big Bag").trim(),
      descripcion:
        fallback?.descripcion ||
        `Semilla fiscalizada de ${cultivo} variedad ${variedad} (${empresa}). Tecnología: ${tecnologia}. ${caracteristicas}`.trim(),
      fechaActualizacion,
      activoEnPortal: p.activo !== false,
      cultivoSemilla: cultivo,
      variedadSemilla: variedad,
      tecnologiaSemilla: tecnologia,
      caracteristicasSemilla: caracteristicas,
    };
  }

  const cultivosRaw = String(p.cultivosDestino || "").trim();
  const cultivosArr = cultivosRaw
    ? cultivosRaw
        .split(",")
        .map((c) => c.trim().toUpperCase())
        .filter(Boolean)
    : fallback?.cultivos || ["SOJA", "MAÍZ"];

  const categoria = String(p.categoria || fallback?.categoria || "INSUMOS").trim();
  const principioActivo = String(p.principioActivo || fallback?.principioActivo || "-").trim();

  return {
    id: canonicalId,
    empresa: empresa || fallback?.empresa || "",
    rubro: "Insumos",
    nombre: nombreClean || fallback?.nombre || "",
    categoria,
    principioActivo,
    cultivos: cultivosArr,
    imagenUrl,
    imagenFormato,
    presentacion: String(p.presentacion || fallback?.presentacion || "Bidón x 20 Lts / Estándar").trim(),
    descripcion:
      fallback?.descripcion ||
      `${nombreClean} (${empresa}) - ${categoria}. Principio Activo: ${principioActivo}.`,
    fechaActualizacion,
    activoEnPortal: p.activo !== false,
  };
}

export async function fetchLiveFactoryProductsFromMiniSistema(): Promise<{
  products: FactoryProduct[];
  updatedAt: string;
}> {
  const json = await msFetchJson<any>(`/api/campo-directo?action=catalog&_t=${Date.now()}`);
  const rawProducts: MiniSistemaCampoDirectoProducto[] | null = Array.isArray(json?.productos)
    ? json.productos
    : Array.isArray(json?.data?.productos)
      ? json.data.productos
      : null;

  if (!rawProducts || rawProducts.length === 0) {
    throw new Error("MiniSistema devolvió un catálogo vacío o inválido.");
  }

  const updatedAt = String(json?.updatedAt || json?.data?.updatedAt || new Date().toISOString());
  const products = rawProducts.map((p) => mapMiniSistemaToFactoryProduct(p, updatedAt));
  return { products, updatedAt };
}

export async function pushFactoryProductToMiniSistema(
  prod: FactoryProduct
): Promise<FactoryProduct | null> {
  try {
    const bareId = prod.id.replace(/^fprod-/, "");
    const isSem = prod.rubro === "Semillas";
    const payload: MiniSistemaCampoDirectoProducto = {
      id: bareId,
      rubro: isSem ? "Semillas" : "Insumos",
      nombre: isSem ? prod.variedadSemilla || prod.nombre : prod.nombre,
      categoria: isSem
        ? prod.cultivoSemilla || prod.categoria.replace(/^SEMILLA\s+/i, "")
        : prod.categoria,
      principioActivo: isSem
        ? prod.tecnologiaSemilla || prod.principioActivo || "-"
        : prod.principioActivo || "-",
      formulacion: isSem ? prod.caracteristicasSemilla || "" : prod.categoria,
      empresaNombre: prod.empresa,
      presentacion: prod.presentacion || "",
      activo: prod.activoEnPortal !== false,
      cultivosDestino: Array.isArray(prod.cultivos) ? prod.cultivos.join(", ") : "",
      cultivoSemilla: isSem ? prod.cultivoSemilla || prod.cultivos?.[0] || "" : "",
      tecnologia: isSem ? prod.tecnologiaSemilla || prod.principioActivo || "" : "",
      caracteristicas: isSem ? prod.caracteristicasSemilla || prod.descripcion || "" : "",
      imagenUrl: prod.imagenUrl || "",
      imagenSource: prod.imagenUrl?.startsWith("data:image/")
        ? "upload"
        : prod.imagenUrl?.includes("/sistema/assets/")
          ? "upload"
          : prod.imagenUrl?.startsWith("/images/") || prod.imagenUrl?.includes("campodirecto.ar")
            ? "oficial"
            : prod.imagenUrl
              ? "web"
              : "",
    };

    const json = await msFetchJson<any>(`/api/campo-directo`, {
      method: "POST",
      body: { action: "save_producto", producto: payload },
    });
    if (json?.success && json?.producto) {
      return mapMiniSistemaToFactoryProduct(json.producto);
    }
    return null;
  } catch (err) {
    console.warn("[minisistemaSync] Error sincronizando producto hacia MiniSistema:", err);
    return null;
  }
}

export async function deleteFactoryProductInMiniSistema(id: string): Promise<boolean> {
  try {
    const bareId = id.replace(/^fprod-/, "");
    const json = await msFetchJson<any>(`/api/campo-directo`, {
      method: "POST",
      body: { action: "delete_producto", id: bareId },
    });
    return Boolean(json?.success);
  } catch (err) {
    console.warn("[minisistemaSync] Error eliminando producto en MiniSistema:", err);
    return false;
  }
}

/* ============================================================================
   2. PRODUCTORES / CLIENTES Y ESTABLECIMIENTOS (PERSISTIDOS EN SUPABASE)
   ============================================================================ */
export function mapMiniSistemaProductorToAdminClient(p: MiniSistemaProductor): AdminClient {
  const ivaRaw = String(p.condicionIva || "Responsable Inscripto");
  const condicionIva: AdminClient["condicionIva"] =
    ivaRaw === "Monotributo" || ivaRaw === "Exento" || ivaRaw === "Consumidor Final"
      ? ivaRaw
      : "Responsable Inscripto";

  return {
    id: p.id,
    usuario: p.usuario || (p.email ? p.email.split("@")[0] : p.cuit),
    razonSocial: p.razonSocial || `${p.apellidos || ""} ${p.nombres || ""}`.trim() || "PRODUCTOR",
    apellidos: p.apellidos || "",
    nombres: p.nombres || "",
    cuit: p.cuit || "",
    condicionIva,
    email: p.email || "",
    telefono: p.telefono || p.whatsapp || "",
    whatsapp: p.whatsapp || p.telefono || "",
    provincia: p.provincia || "",
    localidad: p.localidad || "",
    codigoPostal: p.codigoPostal || "",
    direccion: p.direccion || p.establecimientos?.[0]?.nombre || "",
    actividadPrincipal: p.actividadPrincipal || "PRODUCCIÓN AGROPECUARIA",
    estado: p.estado === "INACTIVO" ? "INACTIVO" : "ACTIVO",
    fechaAlta: formatDateAr(p.createdAt),
    notasInternas: p.observaciones || "",
  };
}

export function extractAdminEstablishmentsFromProductores(
  productores: MiniSistemaProductor[]
): AdminEstablishment[] {
  const out: AdminEstablishment[] = [];
  for (const p of productores) {
    for (const est of p.establecimientos || []) {
      const actRaw = String(est.actividad || "Agrícola");
      const actividad: AdminEstablishment["actividad"] =
        actRaw === "Ganadero" || actRaw === "Mixto" || actRaw === "Servicios Agropecuarios"
          ? actRaw
          : "Agrícola";
      out.push({
        id: est.id,
        clienteId: p.id,
        clienteNombre: p.razonSocial,
        clienteCuit: p.cuit,
        nombre: est.nombre,
        provincia: est.provincia || p.provincia || "",
        localidad: est.localidad || p.localidad || "",
        hectareas: Number(est.hectareas) || 0,
        actividad,
        referenciaAcceso: est.referenciaAcceso || "",
        coordenadasGps: est.coordenadas || "",
        linkMaps: est.linkMaps || "",
        tipoDescarga: est.tipoDescarga || "Tranquera de campo",
        esPrincipal: est.esPrincipal ?? false,
      });
    }
  }
  return out;
}

export async function fetchProductoresFromMiniSistema(): Promise<MiniSistemaProductor[]> {
  const json = await msFetchJson<any>(`/api/campo-directo?action=productores&_t=${Date.now()}`);
  if (Array.isArray(json?.productores)) return json.productores;
  if (Array.isArray(json?.data?.productores)) return json.data.productores;
  return [];
}

export async function findProductorInMiniSistema(
  identifier: string
): Promise<MiniSistemaProductor | null> {
  try {
    const json = await msFetchJson<any>(`/api/campo-directo`, {
      method: "POST",
      body: { action: "find_productor", identifier },
    });
    if (json?.success && json?.productor) {
      return json.productor as MiniSistemaProductor;
    }
    return null;
  } catch (err) {
    console.warn("[minisistemaSync] Error buscando productor:", err);
    return null;
  }
}

export async function saveProductorToMiniSistema(
  productor: Partial<MiniSistemaProductor>,
  options?: { replaceEstablecimientos?: boolean }
): Promise<MiniSistemaProductor | null> {
  const json = await msFetchJson<any>(`/api/campo-directo`, {
    method: "POST",
    body: {
      action: "save_productor",
      productor,
      replaceEstablecimientos: Boolean(options?.replaceEstablecimientos),
    },
  });
  if (json?.success && json?.productor) {
    return json.productor as MiniSistemaProductor;
  }
  if (json?.success && Array.isArray(json?.productores) && json.productores.length > 0) {
    return json.productores[0] as MiniSistemaProductor;
  }
  return null;
}

export async function deleteProductorInMiniSistema(id: string): Promise<boolean> {
  const json = await msFetchJson<any>(`/api/campo-directo`, {
    method: "POST",
    body: { action: "delete_productor", id },
  });
  return Boolean(json?.success);
}

/* ============================================================================
   3. COTIZACIONES (BIDIRECCIONAL ENTRE CAMPODIRECTO.AR Y MINISISTEMA)
   ============================================================================ */
function mapEstadoMsToWeb(estado: string): AdminQuotationReceived["estado"] {
  const s = String(estado || "").toUpperCase();
  if (s === "EN_COTIZACION") return "EN EVALUACIÓN";
  if (s === "APROBADA") return "COTIZADA";
  if (s === "FACTURADA") return "CERRADA";
  if (s === "RECHAZADA") return "DESESTIMADA";
  return "NUEVA";
}

export function mapEstadoWebToMs(
  estado: string
): MiniSistemaCotizacion["estado"] {
  const s = String(estado || "").toUpperCase();
  if (s === "EN EVALUACIÓN" || s === "EN_COTIZACION") return "EN_COTIZACION";
  if (s === "COTIZADA" || s === "APROBADA") return "APROBADA";
  if (s === "CERRADA" || s === "FACTURADA") return "FACTURADA";
  if (s === "DESESTIMADA" || s === "RECHAZADA") return "RECHAZADA";
  return "PENDIENTE";
}

export function mapMiniSistemaCotizacionToWeb(c: MiniSistemaCotizacion): AdminQuotationReceived {
  return {
    id: c.id,
    numero: c.numero,
    fecha: c.fecha,
    clienteNombre: c.razonSocial || c.productorNombre || "Productor",
    clienteCuit: c.cuit || "",
    clienteTelefono: c.productorWhatsapp || "",
    clienteEmail: c.productorEmail || "",
    operacion: c.operacion === "VENTA" ? "VENTA" : "COMPRA",
    estado: mapEstadoMsToWeb(c.estado),
    establecimientoDestino: c.establecimientoNombre || "",
    localidad: c.establecimientoLocalidad || "",
    coordenadasGps: c.coordenadasGps || undefined,
    linkMaps: c.linkMaps || undefined,
    referenciaAcceso: c.referenciaAcceso || undefined,
    tipoDescarga: c.tipoDescarga || undefined,
    formaPagoSolicitada: c.formaPago || "A convenir",
    items: (c.items || []).map((it, idx) => ({
      id: it.productoId || `item-${idx}`,
      tipo: it.tipo || "insumo",
      nombre: it.nombre,
      categoriaOVariedad: it.categoria || "",
      empresa: it.empresa || "",
      cantidad: Number(it.cantidad) || 0,
      unidad: it.unidad || "un",
      detalle: it.detalle || it.dosis || "",
    })),
    observaciones: c.observaciones || undefined,
  };
}

export async function fetchCotizacionesFromMiniSistema(): Promise<MiniSistemaCotizacion[]> {
  const json = await msFetchJson<any>(`/api/campo-directo?action=cotizaciones&_t=${Date.now()}`);
  if (Array.isArray(json?.cotizaciones)) return json.cotizaciones;
  if (Array.isArray(json?.data?.cotizaciones)) return json.data.cotizaciones;
  return [];
}

export async function saveCotizacionToMiniSistema(
  cotizacion: Partial<MiniSistemaCotizacion>
): Promise<MiniSistemaCotizacion | null> {
  const json = await msFetchJson<any>(`/api/campo-directo`, {
    method: "POST",
    body: { action: "save_cotizacion", cotizacion },
  });
  if (json?.success && json?.cotizacion) {
    return json.cotizacion as MiniSistemaCotizacion;
  }
  return null;
}

export async function updateCotizacionStatusInMiniSistema(
  id: string,
  estado: MiniSistemaCotizacion["estado"]
): Promise<boolean> {
  const json = await msFetchJson<any>(`/api/campo-directo`, {
    method: "POST",
    body: { action: "update_cotizacion_status", id, estado },
  });
  return Boolean(json?.success);
}

export async function deleteCotizacionInMiniSistema(id: string): Promise<boolean> {
  const json = await msFetchJson<any>(`/api/campo-directo`, {
    method: "POST",
    body: { action: "delete_cotizacion", id },
  });
  return Boolean(json?.success);
}

/* ============================================================================
   4. FÁBRICAS Y CRIADEROS (44 EMPRESAS + CREDENCIALES GESTIONABLES EN MINISISTEMA)
   ============================================================================ */
export function mapMiniSistemaEmpresaToFactoryAccount(e: MiniSistemaEmpresa): FactoryAccount {
  return {
    id: e.id,
    empresa: e.nombre,
    razonSocial: e.razonSocial || e.nombre,
    cuit: e.cuit || "",
    contactoComercial: e.contacto || "",
    whatsapp: e.telefono || "",
    email: e.email || "",
    usuario: e.usuario || "",
    claveActiva: e.claveActiva || "",
    estado: e.activo === false ? "INACTIVO" : "ACTIVO",
    fechaAlta: e.fechaAlta || "10/01/2026",
    rubroPrincipal: e.rubroPrincipal === "Semillas" ? "Semillas" : "Insumos",
    direccion: e.direccion || "",
    localidad: e.localidad || "",
    provincia: e.provincia || "",
  };
}

export async function fetchFactoriesFromMiniSistema(): Promise<FactoryAccount[]> {
  const json = await msFetchJson<any>(`/api/campo-directo?action=factories&_t=${Date.now()}`);
  const raw: MiniSistemaEmpresa[] = Array.isArray(json?.empresas)
    ? json.empresas
    : Array.isArray(json?.data?.empresas)
      ? json.data.empresas
      : [];
  return raw.map(mapMiniSistemaEmpresaToFactoryAccount);
}

export async function saveFactoryToMiniSistema(
  f: Partial<FactoryAccount>
): Promise<FactoryAccount | null> {
  const payload: Partial<MiniSistemaEmpresa> = {
    id: f.id,
    nombre: f.empresa,
    razonSocial: f.razonSocial || f.empresa,
    rubroPrincipal: f.rubroPrincipal === "Semillas" ? "Semillas" : "Insumos",
    cuit: f.cuit || "",
    contacto: f.contactoComercial || "",
    telefono: f.whatsapp || "",
    email: f.email || "",
    direccion: f.direccion || "",
    localidad: f.localidad || "",
    provincia: f.provincia || "",
    usuario: f.usuario || "",
    claveActiva: f.claveActiva || "",
    fechaAlta: f.fechaAlta,
    activo: f.estado !== "INACTIVO",
  };
  const json = await msFetchJson<any>(`/api/campo-directo`, {
    method: "POST",
    body: { action: "save_empresa", empresa: payload },
  });
  if (json?.success && json?.empresa) {
    return mapMiniSistemaEmpresaToFactoryAccount(json.empresa);
  }
  return null;
}

export async function deleteFactoryInMiniSistema(id: string): Promise<boolean> {
  const json = await msFetchJson<any>(`/api/campo-directo`, {
    method: "POST",
    body: { action: "delete_empresa", id },
  });
  return Boolean(json?.success);
}

/* ============================================================================
   5. ESTABLECIMIENTOS (EDICIÓN Y ELIMINACIÓN PERSISTENTE EN PRODUCTORES)
   ============================================================================ */
export async function updateEstablishmentInMiniSistema(
  estId: string,
  updates: Partial<AdminEstablishment>
): Promise<AdminEstablishment | null> {
  const productores = await fetchProductoresFromMiniSistema();
  const owner = productores.find((p) =>
    (p.establecimientos || []).some((e) => e.id === estId)
  );
  if (!owner) return null;

  const updatedEsts = (owner.establecimientos || []).map((e) => {
    if (e.id !== estId) return e;
    return {
      ...e,
      nombre: updates.nombre !== undefined ? updates.nombre : e.nombre,
      provincia: updates.provincia !== undefined ? updates.provincia : e.provincia,
      localidad: updates.localidad !== undefined ? updates.localidad : e.localidad,
      hectareas: updates.hectareas !== undefined ? Number(updates.hectareas) || 0 : e.hectareas,
      actividad: updates.actividad !== undefined ? updates.actividad : e.actividad,
      cultivoPrincipal: updates.actividad !== undefined ? updates.actividad : e.cultivoPrincipal,
      referenciaAcceso:
        updates.referenciaAcceso !== undefined ? updates.referenciaAcceso : e.referenciaAcceso,
      coordenadas:
        updates.coordenadasGps !== undefined ? updates.coordenadasGps : e.coordenadas,
      linkMaps: updates.linkMaps !== undefined ? updates.linkMaps : e.linkMaps,
      tipoDescarga: updates.tipoDescarga !== undefined ? updates.tipoDescarga : e.tipoDescarga,
      esPrincipal: updates.esPrincipal !== undefined ? updates.esPrincipal : e.esPrincipal,
    };
  });

  const saved = await saveProductorToMiniSistema(
    { id: owner.id, cuit: owner.cuit, email: owner.email, razonSocial: owner.razonSocial, establecimientos: updatedEsts },
    { replaceEstablecimientos: true }
  );
  if (!saved) return null;
  const all = extractAdminEstablishmentsFromProductores([saved]);
  return all.find((x) => x.id === estId) || null;
}

export async function deleteEstablishmentInMiniSistema(estId: string): Promise<boolean> {
  const productores = await fetchProductoresFromMiniSistema();
  const owner = productores.find((p) =>
    (p.establecimientos || []).some((e) => e.id === estId)
  );
  if (!owner) return false;

  const filtered = (owner.establecimientos || []).filter((e) => e.id !== estId);
  const saved = await saveProductorToMiniSistema(
    { id: owner.id, cuit: owner.cuit, email: owner.email, razonSocial: owner.razonSocial, establecimientos: filtered },
    { replaceEstablecimientos: true }
  );
  return Boolean(saved);
}

/* ============================================================================
   6. MEDIOS / CONDICIONES DE PAGO Y COTIZACIONES ENVIADAS
   ============================================================================ */
export interface MiniSistemaCondicionPago {
  id: string;
  tipo: "CANJE_CEREAL" | "PLAZO_DIAS" | "TARJETA_AGRO" | "TRANSFERENCIA" | "ECHEQ";
  titulo: string;
  descripcion: string;
  recargoDescPct: number;
  activo: boolean;
}

function mapMsPagoTipoToCategoria(tipo: string): AdminPaymentMethod["categoria"] {
  const t = String(tipo || "").toUpperCase();
  if (t === "CANJE_CEREAL") return "GRANOS";
  if (t === "ECHEQ") return "CHEQUES";
  if (t === "TARJETA_AGRO") return "TARJETA";
  if (t === "TRANSFERENCIA" || t === "PLAZO_DIAS") return "BANCARIO";
  return "OTRO";
}

function mapCategoriaToMsPagoTipo(cat?: string): MiniSistemaCondicionPago["tipo"] {
  const c = String(cat || "").toUpperCase();
  if (c === "GRANOS") return "CANJE_CEREAL";
  if (c === "CHEQUES") return "ECHEQ";
  if (c === "TARJETA") return "TARJETA_AGRO";
  if (c === "BANCARIO") return "TRANSFERENCIA";
  return "PLAZO_DIAS";
}

export async function fetchPaymentMethodsFromMiniSistema(): Promise<AdminPaymentMethod[]> {
  const json = await msFetchJson<any>(`/api/campo-directo?_t=${Date.now()}`);
  const list: MiniSistemaCondicionPago[] = Array.isArray(json?.data?.condicionesPago)
    ? json.data.condicionesPago
    : [];
  return list.map((p, idx) => ({
    id: p.id,
    codigo: p.tipo,
    nombre: p.titulo,
    categoria: mapMsPagoTipoToCategoria(p.tipo),
    descripcion: p.descripcion || "",
    requisitos: "Sujeto a calificación comercial",
    tasaOInteres:
      p.recargoDescPct > 0
        ? `+${p.recargoDescPct}%`
        : p.recargoDescPct < 0
          ? `${p.recargoDescPct}%`
          : "0%",
    plazoDias: p.tipo === "TRANSFERENCIA" ? "Contado" : "A convenir",
    activo: p.activo !== false,
    orden: idx + 1,
  }));
}

export async function savePaymentMethodToMiniSistema(
  id: string,
  updates: Partial<AdminPaymentMethod>
): Promise<AdminPaymentMethod | null> {
  const current = await fetchPaymentMethodsFromMiniSistema();
  const target = current.find((m) => m.id === id);
  if (!target) return null;

  const merged = { ...target, ...updates };
  const parsedPct = parseFloat(String(merged.tasaOInteres || "0").replace(/[^0-9.-]/g, ""));
  const condicion: MiniSistemaCondicionPago = {
    id: merged.id,
    tipo: (merged.codigo as MiniSistemaCondicionPago["tipo"]) || mapCategoriaToMsPagoTipo(merged.categoria),
    titulo: merged.nombre,
    descripcion: merged.descripcion,
    recargoDescPct: Number.isFinite(parsedPct) ? parsedPct : 0,
    activo: merged.activo,
  };

  const json = await msFetchJson<any>(`/api/campo-directo`, {
    method: "POST",
    body: { action: "save_condicion_pago", condicion },
  });
  if (!json?.success) return null;
  return merged;
}

export function mapMiniSistemaCotizacionToSent(c: MiniSistemaCotizacion): AdminQuotationSent {
  const s = String(c.estado || "").toUpperCase();
  const estado: AdminQuotationSent["estado"] =
    s === "APROBADA" || s === "FACTURADA"
      ? "ACEPTADA"
      : s === "RECHAZADA"
        ? "RECHAZADA"
        : "VIGENTE";

  return {
    id: c.id,
    numero: c.numero,
    fechaEmision: c.fecha,
    fechaVencimiento: c.fecha,
    clienteId: c.cuit || c.id,
    clienteNombre: c.razonSocial || c.productorNombre || "Productor",
    clienteCuit: c.cuit || "",
    clienteEmail: c.productorEmail || "",
    asunto: c.establecimientoNombre || `Propuesta Comercial ${c.numero}`,
    estado,
    totalUsd: Number(c.totalUsd) || 0,
    condicionPago: c.formaPago || "A convenir",
    plazoEntrega: c.plazoDias ? `${c.plazoDias} días` : "Inmediata",
    items: (c.items || []).map((it, idx) => ({
      id: it.productoId || `pitem-${idx}`,
      descripcion: it.nombre,
      cantidad: `${it.cantidad} ${it.unidad || "un"}`.trim(),
      precioUnitarioUsd: Number(it.precioUnitarioUsd) || 0,
      subtotalUsd: Number(it.subtotalUsd) || 0,
    })),
    observaciones: c.observaciones || "",
  };
}
