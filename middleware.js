import { NextResponse } from "next/server";
import { verifySessionToken, SESSION_COOKIE_NAME } from "./lib/session";

// Deja pasar sin sesión: la página de login, la ruta que verifica la
// contraseña, archivos estáticos, y los callbacks de OAuth (que se abren
// en una pestaña ya autenticada, pero por seguridad los dejamos pasar
// para que el redirect de cada red social nunca choque con el login).
const PUBLIC_PATHS = ["/login", "/api/session"];

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  const isPublic =
    PUBLIC_PATHS.some((p) => pathname === p) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon");

  if (isPublic) return NextResponse.next();

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const valid = token ? await verifySessionToken(token) : false;

  if (!valid) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
