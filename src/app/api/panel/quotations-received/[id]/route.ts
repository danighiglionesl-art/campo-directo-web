import { NextResponse } from "next/server";
import {
  deleteCotizacionInMiniSistema,
  mapEstadoWebToMs,
  updateCotizacionStatusInMiniSistema,
} from "@/lib/minisistemaSync";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const { id } = await Promise.resolve(params);
    const body = await request.json();
    const { estado } = body;

    const ok = await updateCotizacionStatusInMiniSistema(id, mapEstadoWebToMs(estado));
    if (!ok) {
      return NextResponse.json(
        { error: "Cotización no encontrada en MiniSistema." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: { id, estado } });
  } catch (error: any) {
    console.error("[api/panel/quotations-received/[id] PATCH] Error:", error);
    return NextResponse.json(
      { error: "Error al actualizar estado de cotización." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const { id } = await Promise.resolve(params);
    const deleted = await deleteCotizacionInMiniSistema(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Cotización no encontrada o ya eliminada." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[api/panel/quotations-received/[id] DELETE] Error:", error);
    return NextResponse.json(
      { error: "Error al eliminar cotización recibida." },
      { status: 500 }
    );
  }
}
