import { NextResponse } from "next/server";
import {
  fetchCotizacionesFromMiniSistema,
  mapEstadoWebToMs,
  mapMiniSistemaCotizacionToWeb,
  saveCotizacionToMiniSistema,
} from "@/lib/minisistemaSync";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_CACHE = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
};

export async function GET() {
  try {
    const cotizaciones = await fetchCotizacionesFromMiniSistema();
    const list = cotizaciones
      .filter((c) => c.tipo !== "ENVIADA")
      .map(mapMiniSistemaCotizacionToWeb);
    return NextResponse.json(
      { success: true, source: "minisistema", data: list },
      { headers: NO_CACHE }
    );
  } catch (error: any) {
    console.error("[api/panel/quotations-received GET] Error:", error);
    return NextResponse.json(
      { success: false, error: "Error al obtener cotizaciones desde MiniSistema." },
      { status: 502, headers: NO_CACHE }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const saved = await saveCotizacionToMiniSistema({
      id: body.id || "",
      numero: body.numero || "",
      fecha: body.fecha || new Date().toISOString().slice(0, 10),
      tipo: "RECIBIDA",
      operacion: body.operacion === "VENTA" ? "VENTA" : "COMPRA",
      cuit: body.clienteCuit || "",
      razonSocial: body.clienteNombre || "",
      productorNombre: body.clienteNombre || "",
      productorEmail: body.clienteEmail || "",
      productorWhatsapp: body.clienteTelefono || "",
      establecimientoNombre: body.establecimientoDestino || "",
      establecimientoLocalidad: body.localidad || "",
      coordenadasGps: body.coordenadasGps,
      linkMaps: body.linkMaps,
      referenciaAcceso: body.referenciaAcceso,
      tipoDescarga: body.tipoDescarga,
      formaPago: body.formaPagoSolicitada || "",
      plazoDias: 30,
      totalUsd: 0,
      estado: mapEstadoWebToMs(body.estado || "NUEVA"),
      observaciones: body.observaciones || "",
      items: Array.isArray(body.items)
        ? body.items.map((it: any, idx: number) => ({
            productoId: it.id || `item-${idx}`,
            nombre: it.nombre || "",
            categoria: it.categoriaOVariedad || "",
            empresa: it.empresa || "",
            tipo: it.tipo || "insumo",
            dosis: it.detalle || "-",
            cantidad: Number(it.cantidad) || 0,
            unidad: it.unidad || "un",
            precioUnitarioUsd: 0,
            subtotalUsd: 0,
            detalle: it.detalle || "",
          }))
        : [],
    });

    if (!saved) {
      return NextResponse.json(
        { success: false, error: "No se pudo guardar la cotización en MiniSistema." },
        { status: 502, headers: NO_CACHE }
      );
    }

    return NextResponse.json(
      { success: true, data: mapMiniSistemaCotizacionToWeb(saved) },
      { headers: NO_CACHE }
    );
  } catch (error: any) {
    console.error("[api/panel/quotations-received POST] Error:", error);
    return NextResponse.json(
      { success: false, error: "Error al registrar cotización recibida." },
      { status: 500, headers: NO_CACHE }
    );
  }
}
