import { NextResponse } from "next/server";
import {
  updateFactoryProductServer,
  addFactoryProductServer,
} from "@/utils/serverDataStore";
import {
  fetchLiveFactoryProductsFromMiniSistema,
  pushFactoryProductToMiniSistema,
} from "@/lib/minisistemaSync";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
};

export async function GET() {
  try {
    const { products, updatedAt } = await fetchLiveFactoryProductsFromMiniSistema();
    return NextResponse.json(
      {
        success: true,
        source: "minisistema",
        updatedAt,
        data: products,
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error: any) {
    console.error("[api/panel/factory-products GET] Error sincronizando con MiniSistema:", error);
    return NextResponse.json(
      {
        success: false,
        error: "No se pudo sincronizar el catálogo en tiempo real con MiniSistema.",
        details: error?.message || "Error de conexión",
      },
      { status: 502, headers: NO_CACHE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (body.id && body.isUpdate) {
      const updated = updateFactoryProductServer(body.id, body.data);
      const synced = updated ? await pushFactoryProductToMiniSistema(updated) : null;
      return NextResponse.json(
        { success: true, data: synced || updated },
        { headers: NO_CACHE_HEADERS }
      );
    }
    const created = addFactoryProductServer(body);
    const synced = await pushFactoryProductToMiniSistema(created);
    return NextResponse.json(
      { success: true, data: synced || created },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error: any) {
    console.error("[api/panel/factory-products POST] Error:", error);
    return NextResponse.json(
      { error: "Error al guardar producto de fábrica." },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
