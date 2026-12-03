import { NextResponse } from "next/server";
import {
  fetchFactoriesFromMiniSistema,
  saveFactoryToMiniSistema,
  deleteFactoryInMiniSistema,
} from "@/lib/minisistemaSync";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_CACHE = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
};

export async function GET() {
  try {
    const factories = await fetchFactoriesFromMiniSistema();
    return NextResponse.json(
      { success: true, source: "minisistema", data: factories },
      { headers: NO_CACHE }
    );
  } catch (error: any) {
    console.error("[api/panel/factories GET] Error:", error);
    return NextResponse.json(
      { success: false, error: "No se pudieron obtener las fábricas desde MiniSistema." },
      { status: 502, headers: NO_CACHE }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const saved = await saveFactoryToMiniSistema(body);
    return NextResponse.json(
      { success: Boolean(saved), data: saved },
      { status: saved ? 200 : 502, headers: NO_CACHE }
    );
  } catch (error: any) {
    console.error("[api/panel/factories POST] Error:", error);
    return NextResponse.json(
      { success: false, error: "Error al guardar fábrica en MiniSistema." },
      { status: 500, headers: NO_CACHE }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id") || "";
    if (!id) {
      return NextResponse.json({ success: false, error: "ID obligatorio" }, { status: 400 });
    }
    const deleted = await deleteFactoryInMiniSistema(id);
    return NextResponse.json({ success: deleted }, { headers: NO_CACHE });
  } catch (error: any) {
    console.error("[api/panel/factories DELETE] Error:", error);
    return NextResponse.json(
      { success: false, error: "Error al eliminar fábrica en MiniSistema." },
      { status: 500, headers: NO_CACHE }
    );
  }
}
