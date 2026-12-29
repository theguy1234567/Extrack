import { NextResponse } from "next/server";

export function proxy(request) {
  const path = request.nextUrl.pathname;
  const isPublic =
    path === "/login" || path == "/signup" || path === "/verifyemail";

  const token = request.cookies.get("token")?.value || "";

  if (isPublic && token) {
    return NextResponse.redirect(new URL("/profile", request.nextUrl));
  }

  if (!isPublic && !token) {
    return NextResponse.redirect(new URL("/login", request.nextUrl));
  }
}

export const config = {
  matcher: ["/", "/profile:path*", "/login", "/signup", "/verifyemail"],
};
