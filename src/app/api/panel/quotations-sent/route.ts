import { NextResponse } from "next/server";
import { addQuotationSent } from "@/utils/serverDataStore";
import {
  fetchCotizacionesFromMiniSistema,
  mapMiniSistemaCotizacionToSent,
  saveCotizacionToMiniSistema,
} from "@/lib/minisistemaSync";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const all = await fetchCotizacionesFromMiniSistema();
    const list = all
      .filter((c) => c.tipo === "ENVIADA")
      .map(mapMiniSistemaCotizacionToSent);
    return NextResponse.json(
      { success: true, data: list },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error: any) {
    console.error("[api/panel/quotations-sent GET] Error:", error);
    return NextResponse.json(
      { error: "Error al obtener cotizaciones enviadas." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const nowDate = new Date().toLocaleDateString("es-AR");
    const saved = await saveCotizacionToMiniSistema({
      id: body.id,
      numero: body.numero,
      fecha: body.fechaEmision || nowDate,
      tipo: "ENVIADA",
      operacion: "COMPRA",
      cuit: body.clienteCuit || "",
      razonSocial: body.clienteNombre || "Productor",
      productorNombre: body.clienteNombre || "Productor",
      productorEmail: body.clienteEmail || "",
      productorWhatsapp: "",
      establecimientoNombre: body.asunto || "Propuesta Comercial",
      establecimientoLocalidad: "",
      items: Array.isArray(body.items)
        ? body.items.map((it: any, idx: number) => ({
            productoId: it.id || `pitem-${idx}`,
            nombre: it.descripcion || "Ítem",
            categoria: "PROPUESTA",
            dosis: "",
            cantidad: Number(String(it.cantidad || "1").replace(/[^0-9.]/g, "")) || 1,
            unidad: "un",
            precioUnitarioUsd: Number(it.precioUnitarioUsd) || 0,
            subtotalUsd: Number(it.subtotalUsd) || 0,
          }))
        : [],
      totalUsd: Number(body.totalUsd) || 0,
      formaPago: body.condicionPago || "A convenir",
      plazoDias: parseInt(String(body.plazoEntrega || "15"), 10) || 15,
      estado: "EN_COTIZACION",
      observaciones: body.observaciones || "",
    });
    const created = saved ? mapMiniSistemaCotizacionToSent(saved) : addQuotationSent(body);
    return NextResponse.json({ success: true, data: created });
  } catch (error: any) {
    console.error("[api/panel/quotations-sent POST] Error:", error);
    return NextResponse.json(
      { error: "Error al crear propuesta comercial." },
      { status: 500 }
    );
  }
}
