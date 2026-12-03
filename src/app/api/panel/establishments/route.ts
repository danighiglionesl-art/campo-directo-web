import { NextResponse } from "next/server";
import {
  extractAdminEstablishmentsFromProductores,
  fetchProductoresFromMiniSistema,
  saveProductorToMiniSistema,
} from "@/lib/minisistemaSync";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_CACHE = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
};

export async function GET() {
  try {
    const productores = await fetchProductoresFromMiniSistema();
    const list = extractAdminEstablishmentsFromProductores(productores);
    return NextResponse.json(
      { success: true, source: "minisistema", data: list },
      { headers: NO_CACHE }
    );
  } catch (error: any) {
    console.error("[api/panel/establishments GET] Error:", error);
    return NextResponse.json(
      { success: false, error: "Error al obtener establecimientos desde MiniSistema." },
      { status: 502, headers: NO_CACHE }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const estId = body.id || `est-${Date.now()}`;
    const newEst = {
      id: estId,
      nombre: String(body.nombre || "ESTABLECIMIENTO").trim().toUpperCase(),
      provincia: String(body.provincia || "").trim(),
      localidad: String(body.localidad || "").trim(),
      hectareas: Number(body.hectareas) || 0,
      cultivoPrincipal: String(body.actividad || "Agrícola"),
      actividad: String(body.actividad || "Agrícola"),
      coordenadas: String(body.coordenadasGps || ""),
      linkMaps: String(body.linkMaps || ""),
      referenciaAcceso: String(body.referenciaAcceso || ""),
      tipoDescarga: String(body.tipoDescarga || "Tranquera de campo"),
      esPrincipal: Boolean(body.esPrincipal),
    };

    if (body.clienteId || body.clienteCuit || body.clienteEmail) {
      await saveProductorToMiniSistema({
        id: body.clienteId || "",
        cuit: body.clienteCuit || "",
        email: body.clienteEmail || "",
        razonSocial: body.clienteNombre || "",
        establecimientos: [newEst],
      });
    }

    return NextResponse.json(
      { success: true, data: { ...body, id: estId } },
      { headers: NO_CACHE }
    );
  } catch (error: any) {
    console.error("[api/panel/establishments POST] Error:", error);
    return NextResponse.json(
      { success: false, error: "Error al registrar establecimiento." },
      { status: 500, headers: NO_CACHE }
    );
  }
}
