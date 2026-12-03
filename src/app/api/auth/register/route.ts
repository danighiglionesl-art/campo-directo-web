import { NextResponse } from "next/server";
import { upsertUser } from "@/utils/serverAuthStore";
import { addClient, addEstablishment } from "@/utils/serverDataStore";
import { saveProductorToMiniSistema } from "@/lib/minisistemaSync";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      cuit,
      razonSocial,
      apellidos,
      nombres,
      fechaNacimiento,
      dni,
      email,
      telefono,
      whatsapp,
      provincia,
      localidad,
      codigoPostal,
      campoNombre,
      usuario,
      password,
      horariosPreferidos,
      observaciones,
      condicionIva,
      avatarUrl,
    } = body as {
      cuit?: string;
      razonSocial?: string;
      apellidos?: string;
      nombres?: string;
      fechaNacimiento?: string;
      dni?: string;
      email?: string;
      telefono?: string;
      whatsapp?: string;
      provincia?: string;
      localidad?: string;
      codigoPostal?: string;
      campoNombre?: string;
      usuario?: string;
      password?: string;
      horariosPreferidos?: string[];
      observaciones?: string;
      condicionIva?: string;
      avatarUrl?: string;
    };

    const cleanCuit = String(cuit || "").replace(/\D/g, "");
    if (cleanCuit.length !== 11) {
      return NextResponse.json(
        { error: "Por favor ingresá un CUIT válido de 11 dígitos numéricos." },
        { status: 400 }
      );
    }

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Por favor ingresá un correo electrónico válido." },
        { status: 400 }
      );
    }

    const isGoogleAuth = body.authProvider === "google" || (!password && Boolean(email));
    if (!isGoogleAuth && (!password || password.length < 6)) {
      return NextResponse.json(
        { error: "La contraseña debe contener al menos 6 caracteres." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const fullName = (
      razonSocial ||
      `${apellidos || ""} ${nombres || ""}`.trim() ||
      "PRODUCTOR AGROPECUARIO"
    ).toUpperCase();

    const cleanUser = (
      usuario?.trim() ||
      cleanEmail.split("@")[0] ||
      `productor_${cleanCuit.slice(2, 10)}`
    ).toLowerCase();

    const cleanApellidos = (apellidos || fullName.split(" ")[0] || "PRODUCTOR").toUpperCase();
    const cleanNombres = (
      nombres ||
      fullName.split(" ").slice(1).join(" ") ||
      "AGROPECUARIO"
    ).toUpperCase();
    const cleanProvincia = provincia?.trim().toUpperCase() || "BUENOS AIRES";
    const cleanLocalidad = localidad?.trim().toUpperCase() || "CENTRO";
    const cleanWhatsapp = (whatsapp || telefono || "").trim();
    const cleanCampo = campoNombre?.trim().toUpperCase() || "";

    const establecimientos = cleanCampo
      ? [
          {
            id: `est-${Date.now()}`,
            nombre: cleanCampo,
            provincia: cleanProvincia,
            localidad: cleanLocalidad,
            hectareas: 300,
            cultivoPrincipal: "Agrícola",
            actividad: "Agrícola",
            referenciaAcceso: "Tranquera de campo / Acceso principal",
            coordenadas: "",
            tipoDescarga: "Tranquera de campo / Silobolsa",
            esPrincipal: true,
          },
        ]
      : [];

    // 1. Persistir de forma definitiva en MiniSistema (Supabase)
    const persisted = await saveProductorToMiniSistema({
      usuario: cleanUser,
      passwordHash: isGoogleAuth ? "GOOGLE_SSO_AUTH" : password,
      authProvider: isGoogleAuth ? "google" : "local",
      cuit: cuit?.trim() || cleanCuit,
      razonSocial: fullName,
      apellidos: cleanApellidos,
      nombres: cleanNombres,
      fechaNacimiento: fechaNacimiento?.trim() || "",
      dni: dni?.trim() || "",
      condicionIva: condicionIva || "Responsable Inscripto",
      email: cleanEmail,
      telefono: (telefono || cleanWhatsapp).trim(),
      whatsapp: cleanWhatsapp,
      provincia: cleanProvincia,
      localidad: cleanLocalidad,
      codigoPostal: codigoPostal?.trim() || "",
      direccion: cleanCampo || "TRANQUERA PRINCIPAL",
      actividadPrincipal:
        cleanCuit.startsWith("30") || cleanCuit.startsWith("33")
          ? "EMPRESA AGROPECUARIA"
          : "PRODUCCIÓN AGROPECUARIA",
      horariosPreferidos: horariosPreferidos || [],
      observaciones: observaciones?.trim() || "",
      avatarUrl: avatarUrl?.trim() || "",
      validadoAfip: cleanCuit.length === 11,
      estado: "ACTIVO",
      establecimientos,
    });

    if (!persisted) {
      return NextResponse.json(
        { error: "No se pudo guardar el registro en la base central de MiniSistema. Intentá nuevamente." },
        { status: 502 }
      );
    }

    // 2. Espejo en memoria local para respaldo de la misma instancia
    upsertUser({
      id: persisted.id,
      usuario: persisted.usuario || cleanUser,
      razonSocial: persisted.razonSocial,
      apellidos: persisted.apellidos,
      nombres: persisted.nombres,
      fechaNacimiento: persisted.fechaNacimiento,
      dni: persisted.dni,
      cuit: persisted.cuit,
      email: persisted.email,
      telefono: persisted.telefono || "",
      whatsapp: persisted.whatsapp || "",
      provincia: persisted.provincia,
      localidad: persisted.localidad,
      codigoPostal: persisted.codigoPostal,
      horariosPreferidos: persisted.horariosPreferidos || [],
      observaciones: persisted.observaciones,
      authProvider: persisted.authProvider || (isGoogleAuth ? "google" : "local"),
      passwordHash: persisted.passwordHash || (isGoogleAuth ? "GOOGLE_SSO_AUTH" : password),
    });

    addClient({
      usuario: persisted.usuario || cleanUser,
      razonSocial: persisted.razonSocial,
      apellidos: persisted.apellidos,
      nombres: persisted.nombres,
      cuit: persisted.cuit,
      condicionIva: "Responsable Inscripto",
      email: persisted.email,
      telefono: persisted.telefono || "",
      whatsapp: persisted.whatsapp || "",
      provincia: persisted.provincia,
      localidad: persisted.localidad,
      codigoPostal: persisted.codigoPostal,
      direccion: persisted.direccion || "TRANQUERA PRINCIPAL",
      actividadPrincipal: persisted.actividadPrincipal || "PRODUCCIÓN AGROPECUARIA",
      estado: "ACTIVO",
    });

    if (cleanCampo) {
      addEstablishment({
        clienteId: persisted.id,
        clienteNombre: persisted.razonSocial,
        clienteCuit: persisted.cuit,
        nombre: cleanCampo,
        provincia: cleanProvincia,
        localidad: cleanLocalidad,
        hectareas: 300,
        actividad: "Agrícola",
        referenciaAcceso: "Tranquera de campo / Acceso principal",
        coordenadasGps: "",
        tipoDescarga: "Tranquera de campo / Silobolsa",
        esPrincipal: true,
      });
    }

    return NextResponse.json({
      success: true,
      syncedToMiniSistema: true,
      user: {
        id: persisted.id,
        usuario: persisted.usuario || cleanUser,
        razonSocial: persisted.razonSocial,
        apellidos: persisted.apellidos,
        nombres: persisted.nombres,
        fechaNacimiento: persisted.fechaNacimiento || "",
        dni: persisted.dni || "",
        cuit: persisted.cuit,
        email: persisted.email,
        telefono: persisted.telefono || "",
        whatsapp: persisted.whatsapp || "",
        provincia: persisted.provincia,
        localidad: persisted.localidad,
        codigoPostal: persisted.codigoPostal || "",
        horariosPreferidos: persisted.horariosPreferidos || [],
        observaciones: persisted.observaciones || "",
        avatarUrl: persisted.avatarUrl || avatarUrl?.trim() || "",
        establecimientos: persisted.establecimientos || [],
      },
      message: "Cuenta creada y sincronizada exitosamente en Campo Directo.",
    });
  } catch (error: any) {
    console.error("[api/auth/register] Error:", error);
    return NextResponse.json(
      { error: "Ocurrió un error al procesar el registro de la cuenta." },
      { status: 500 }
    );
  }
}
