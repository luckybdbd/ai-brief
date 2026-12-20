import { NextResponse } from "next/server";
import { getFeedSnapshot } from "@/lib/snapshot";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await getFeedSnapshot();
  return NextResponse.json(snapshot);
}
