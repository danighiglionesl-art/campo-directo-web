import { NextResponse } from "next/server";
import { findUserByIdentifier, upsertUser } from "@/utils/serverAuthStore";
import { findProductorInMiniSistema } from "@/lib/minisistemaSync";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { identifier, password, authProvider } = body as {
      identifier?: string;
      password?: string;
      authProvider?: "local" | "google";
    };

    if (!identifier || !identifier.trim()) {
      return NextResponse.json(
        { error: "Por favor ingresá tu usuario, CUIT o correo electrónico." },
        { status: 400 }
      );
    }

    const cleanId = identifier.trim();

    // Flujo de búsqueda para Google SSO (restaurar perfil persistido en MiniSistema si ya existe)
    if (authProvider === "google") {
      const remote = await findProductorInMiniSistema(cleanId);
      if (!remote) {
        return NextResponse.json({ success: true, found: false, user: null });
      }
      return NextResponse.json({
        success: true,
        found: true,
        user: {
          id: remote.id,
          usuario: remote.usuario || remote.email.split("@")[0],
          razonSocial: remote.razonSocial,
          apellidos: remote.apellidos,
          nombres: remote.nombres,
          fechaNacimiento: remote.fechaNacimiento || "",
          dni: remote.dni || "",
          cuit: remote.cuit,
          condicionIva: remote.condicionIva || "Responsable Inscripto",
          email: remote.email,
          telefono: remote.telefono || remote.whatsapp || "",
          whatsapp: remote.whatsapp || remote.telefono || "",
          provincia: remote.provincia || "",
          localidad: remote.localidad || "",
          codigoPostal: remote.codigoPostal || "",
          direccion: remote.direccion || "",
          horariosPreferidos: remote.horariosPreferidos || [],
          observaciones: remote.observaciones || "",
          authProvider: "google",
          avatarUrl: remote.avatarUrl || "",
          establecimientos: remote.establecimientos || [],
        },
      });
    }

    if (!password || !password.trim()) {
      return NextResponse.json(
        { error: "Por favor ingresá tu contraseña." },
        { status: 400 }
      );
    }

    // 1. Buscar primero en la base persistente de MiniSistema (Supabase)
    const remoteUser = await findProductorInMiniSistema(cleanId);

    if (remoteUser) {
      if (remoteUser.authProvider === "google" && (!remoteUser.passwordHash || remoteUser.passwordHash === "GOOGLE_SSO_AUTH")) {
        return NextResponse.json(
          {
            error:
              "Esta cuenta utiliza inicio de sesión con Google. Por favor utilizá el botón 'Continuar con Google'.",
            isGoogleAccount: true,
          },
          { status: 400 }
        );
      }

      if (remoteUser.passwordHash && remoteUser.passwordHash !== password) {
        return NextResponse.json(
          { error: "La contraseña ingresada es incorrecta. ¿Olvidaste tu contraseña?" },
          { status: 401 }
        );
      }

      // Sincronizar copia local para recuperación
      upsertUser({
        id: remoteUser.id,
        usuario: remoteUser.usuario || cleanId.toLowerCase(),
        razonSocial: remoteUser.razonSocial,
        apellidos: remoteUser.apellidos,
        nombres: remoteUser.nombres,
        cuit: remoteUser.cuit,
        email: remoteUser.email,
        telefono: remoteUser.telefono || remoteUser.whatsapp || "",
        whatsapp: remoteUser.whatsapp || "",
        provincia: remoteUser.provincia,
        localidad: remoteUser.localidad,
        codigoPostal: remoteUser.codigoPostal,
        authProvider: remoteUser.authProvider || "local",
        passwordHash: remoteUser.passwordHash,
      });

      return NextResponse.json({
        success: true,
        user: {
          id: remoteUser.id,
          usuario: remoteUser.usuario || cleanId.toLowerCase(),
          razonSocial: remoteUser.razonSocial,
          apellidos: remoteUser.apellidos,
          nombres: remoteUser.nombres,
          fechaNacimiento: remoteUser.fechaNacimiento || "",
          dni: remoteUser.dni || "",
          cuit: remoteUser.cuit,
          condicionIva: remoteUser.condicionIva || "Responsable Inscripto",
          email: remoteUser.email,
          telefono: remoteUser.telefono || remoteUser.whatsapp || "",
          whatsapp: remoteUser.whatsapp || "",
          provincia: remoteUser.provincia || "",
          localidad: remoteUser.localidad || "",
          codigoPostal: remoteUser.codigoPostal || "",
          direccion: remoteUser.direccion || "",
          horariosPreferidos: remoteUser.horariosPreferidos || [],
          observaciones: remoteUser.observaciones || "",
          authProvider: remoteUser.authProvider || "local",
          avatarUrl: remoteUser.avatarUrl || "",
          establecimientos: remoteUser.establecimientos || [],
        },
      });
    }

    // 2. Verificar en memoria local (respaldo)
    const localUser = findUserByIdentifier(cleanId);
    if (localUser) {
      if (localUser.authProvider === "google") {
        return NextResponse.json(
          {
            error:
              "Esta cuenta utiliza inicio de sesión con Google. Por favor utilizá el botón 'Continuar con Google'.",
            isGoogleAccount: true,
          },
          { status: 400 }
        );
      }
      if (localUser.passwordHash && localUser.passwordHash !== password) {
        return NextResponse.json(
          { error: "La contraseña ingresada es incorrecta. ¿Olvidaste tu contraseña?" },
          { status: 401 }
        );
      }
      return NextResponse.json({
        success: true,
        user: {
          id: localUser.id,
          usuario: localUser.usuario,
          razonSocial: localUser.razonSocial,
          apellidos: localUser.apellidos,
          nombres: localUser.nombres,
          cuit: localUser.cuit,
          email: localUser.email,
          telefono: localUser.telefono || "",
          whatsapp: localUser.whatsapp || "",
        },
      });
    }

    // 3. Usuario no registrado aún -> informar claramente para que use "Primer Ingreso"
    return NextResponse.json(
      {
        error:
          "No encontramos una cuenta registrada con ese usuario, CUIT o correo. Si es tu primera vez, utilizá el botón 'Primer Ingreso'.",
      },
      { status: 401 }
    );
  } catch (error: any) {
    console.error("[auth-login] Error:", error);
    return NextResponse.json(
      { error: "Ocurrió un error al procesar el inicio de sesión." },
      { status: 500 }
    );
  }
}
