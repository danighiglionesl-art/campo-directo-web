import { NextResponse } from "next/server";
import {
  fetchProductoresFromMiniSistema,
  mapMiniSistemaProductorToAdminClient,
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
    const list = productores.map(mapMiniSistemaProductorToAdminClient);
    return NextResponse.json(
      { success: true, source: "minisistema", data: list },
      { headers: NO_CACHE }
    );
  } catch (error: any) {
    console.error("[api/panel/clients GET] Error:", error);
    return NextResponse.json(
      { success: false, error: "Error al obtener lista de clientes desde MiniSistema." },
      { status: 502, headers: NO_CACHE }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const saved = await saveProductorToMiniSistema({
      id: body.id || "",
      usuario: body.usuario || "",
      cuit: body.cuit || "",
      razonSocial: body.razonSocial || "",
      apellidos: body.apellidos || "",
      nombres: body.nombres || "",
      dni: body.dni || "",
      condicionIva: body.condicionIva || "Responsable Inscripto",
      email: body.email || "",
      telefono: body.telefono || body.whatsapp || "",
      whatsapp: body.whatsapp || body.telefono || "",
      provincia: body.provincia || "",
      localidad: body.localidad || "",
      codigoPostal: body.codigoPostal || "",
      direccion: body.direccion || "",
      actividadPrincipal: body.actividadPrincipal || "PRODUCCIÓN AGROPECUARIA",
      observaciones: body.notasInternas || body.observaciones || "",
      avatarUrl: body.avatarUrl || "",
      validadoAfip: String(body.cuit || "").replace(/\D/g, "").length === 11,
      estado: body.estado === "INACTIVO" ? "INACTIVO" : "ACTIVO",
      establecimientos: Array.isArray(body.establecimientos) ? body.establecimientos : [],
    });

    if (!saved) {
      return NextResponse.json(
        { success: false, error: "No se pudo guardar el cliente en MiniSistema." },
        { status: 502, headers: NO_CACHE }
      );
    }

    return NextResponse.json(
      { success: true, data: mapMiniSistemaProductorToAdminClient(saved) },
      { headers: NO_CACHE }
    );
  } catch (error: any) {
    console.error("[api/panel/clients POST] Error:", error);
    return NextResponse.json(
      { success: false, error: "Error al crear cliente." },
      { status: 500, headers: NO_CACHE }
    );
  }
}
