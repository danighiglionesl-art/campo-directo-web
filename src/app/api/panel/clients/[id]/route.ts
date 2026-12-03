import { NextResponse } from "next/server";
import {
  deleteProductorInMiniSistema,
  mapMiniSistemaProductorToAdminClient,
  saveProductorToMiniSistema,
} from "@/lib/minisistemaSync";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const { id } = await Promise.resolve(params);
    const body = await request.json();

    const saved = await saveProductorToMiniSistema({
      ...body,
      id,
      observaciones: body.notasInternas ?? body.observaciones,
    });

    if (!saved) {
      return NextResponse.json(
        { error: "Cliente no encontrado o error al actualizar en MiniSistema." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: mapMiniSistemaProductorToAdminClient(saved),
    });
  } catch (error: any) {
    console.error("[api/panel/clients/[id] PATCH] Error:", error);
    return NextResponse.json(
      { error: "Error al actualizar datos de cliente." },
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
    const deleted = await deleteProductorInMiniSistema(id);

    if (!deleted) {
      return NextResponse.json(
        { error: "Cliente no encontrado o ya eliminado." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[api/panel/clients/[id] DELETE] Error:", error);
    return NextResponse.json(
      { error: "Error al eliminar cliente." },
      { status: 500 }
    );
  }
}
