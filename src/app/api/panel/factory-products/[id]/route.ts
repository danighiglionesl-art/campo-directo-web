import { NextResponse } from "next/server";
import { updateFactoryProductServer } from "@/utils/serverDataStore";
import {
  deleteFactoryProductInMiniSistema,
  pushFactoryProductToMiniSistema,
} from "@/lib/minisistemaSync";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
};

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolved = await Promise.resolve(params);
    const body = await request.json();
    const updated = updateFactoryProductServer(resolved.id, body);
    if (!updated) {
      return NextResponse.json(
        { error: "Producto no encontrado." },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }
    const synced = await pushFactoryProductToMiniSistema(updated);
    return NextResponse.json(
      { success: true, data: synced || updated },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error: any) {
    console.error("[api/panel/factory-products PATCH] Error:", error);
    return NextResponse.json(
      { error: "Error al actualizar producto de fábrica." },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolved = await Promise.resolve(params);
    const deleted = await deleteFactoryProductInMiniSistema(resolved.id);
    return NextResponse.json(
      { success: deleted, deletedId: resolved.id },
      { status: deleted ? 200 : 502, headers: NO_CACHE_HEADERS }
    );
  } catch (error: any) {
    console.error("[api/panel/factory-products DELETE] Error:", error);
    return NextResponse.json(
      { error: "Error al eliminar producto de fábrica." },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
