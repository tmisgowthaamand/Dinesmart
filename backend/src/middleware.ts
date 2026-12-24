import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const ts = new Date().toISOString();
  const path = req.nextUrl.pathname + req.nextUrl.search;
  console.log(`[REQ] ${ts} ${req.method} ${path}`);
  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
