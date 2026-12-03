import { NextResponse } from "next/server";
import {
  updateQuotationSent,
  deleteQuotationSent,
} from "@/utils/serverDataStore";
import {
  deleteCotizacionInMiniSistema,
  updateCotizacionStatusInMiniSistema,
} from "@/lib/minisistemaSync";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const msEstado =
      body.estado === "ACEPTADA"
        ? "APROBADA"
        : body.estado === "RECHAZADA" || body.estado === "VENCIDA"
          ? "RECHAZADA"
          : "EN_COTIZACION";
    const ok = await updateCotizacionStatusInMiniSistema(id, msEstado);
    updateQuotationSent(id, body);

    if (!ok) {
      return NextResponse.json(
        { error: "Propuesta no encontrada." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: { id, ...body } });
  } catch (error: any) {
    console.error("[api/panel/quotations-sent/[id] PATCH] Error:", error);
    return NextResponse.json(
      { error: "Error al actualizar propuesta comercial." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const deleted = await deleteCotizacionInMiniSistema(id);
    deleteQuotationSent(id);

    if (!deleted) {
      return NextResponse.json(
        { error: "Propuesta no encontrada o ya eliminada." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[api/panel/quotations-sent/[id] DELETE] Error:", error);
    return NextResponse.json(
      { error: "Error al eliminar propuesta comercial." },
      { status: 500 }
    );
  }
}
