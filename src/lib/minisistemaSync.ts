import { FactoryProduct } from "@/types/admin";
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
    // Subida local en MiniSistema (almacenada en media DB de Supabase)
    if (clean.startsWith("/sistema/assets/")) {
      return `${MINISISTEMA_BASE_URL}${clean}`;
    }
    // Ruta relativa de otro asset de MiniSistema (distinto de /images/ locales de Campo Directo)
    if (clean.startsWith("/") && !clean.startsWith("/images/")) {
      return `${MINISISTEMA_BASE_URL}${clean}`;
    }
    // Imagen oficial de Campo Directo almacenada con dominio absoluto -> normalizar a ruta relativa local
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
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  try {
    const url = `${MINISISTEMA_BASE_URL}/api/campo-directo?action=catalog&_t=${Date.now()}`;
    const res = await fetch(url, {
      method: "GET",
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`MiniSistema respondió HTTP ${res.status}`);
    }

    const json = await res.json();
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
  } finally {
    clearTimeout(timer);
  }
}

export async function pushFactoryProductToMiniSistema(
  prod: FactoryProduct
): Promise<FactoryProduct | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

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

    const res = await fetch(`${MINISISTEMA_BASE_URL}/api/campo-directo`, {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save_producto", producto: payload }),
      signal: controller.signal,
    });

    if (!res.ok) return null;
    const json = await res.json();
    if (json?.success && json?.producto) {
      return mapMiniSistemaToFactoryProduct(json.producto);
    }
    return null;
  } catch (err) {
    console.warn("[minisistemaSync] Error sincronizando producto hacia MiniSistema:", err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function deleteFactoryProductInMiniSistema(id: string): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const bareId = id.replace(/^fprod-/, "");
    const res = await fetch(`${MINISISTEMA_BASE_URL}/api/campo-directo`, {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_producto", id: bareId }),
      signal: controller.signal,
    });
    const json = await res.json().catch(() => null);
    return Boolean(res.ok && json?.success);
  } catch (err) {
    console.warn("[minisistemaSync] Error eliminando producto en MiniSistema:", err);
    return false;
  } finally {
    clearTimeout(timer);
  }
}
