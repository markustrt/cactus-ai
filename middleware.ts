import { type NextRequest, NextResponse } from "next/server";

export function middleware(_request: NextRequest) {
  try {
    return NextResponse.next();
  } catch {
    return NextResponse.next();
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|manifest.json|sw.js).*)"],
};
