import { NextRequest } from "next/server";
import { addSession, getSessions } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(getSessions());
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid body" }, { status: 400 });
  }

  const date = typeof body.date === "string" ? body.date : "";
  const duration = Number(body.duration);
  const notes = typeof body.notes === "string" ? body.notes : "";

  if (!date || !Number.isFinite(duration) || duration <= 0) {
    return Response.json(
      { error: "date and positive duration are required" },
      { status: 400 }
    );
  }

  const session = addSession({ date, duration: Math.floor(duration), notes });
  return Response.json(session, { status: 201 });
}
