import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * POST /api/photos/rate-check
 * Cek apakah IP user masih boleh upload foto (max 5/hour).
 */
export async function POST(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const rawIp = forwardedFor?.split(",")[0].trim() || realIp || "unknown";

  // Hash IP biar privacy-friendly
  const ipHash = await hashIp(rawIp);

  const supabase = createClient();
  const { data, error } = await supabase.rpc("check_upload_rate_limit", {
    p_ip: ipHash,
  });

  if (error) {
    console.error("Rate check error:", error);
    return NextResponse.json(
      { error: "Gagal cek rate limit", details: error.message },
      { status: 500 }
    );
  }

  const result = data?.[0];
  return NextResponse.json({
    allowed: result?.allowed ?? false,
    count_last_hour: result?.count_last_hour ?? 0,
    retry_after_seconds: result?.retry_after_seconds ?? 0,
    ip_hash: ipHash,
  });
}

async function hashIp(ip: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(ip + (process.env.IP_HASH_SALT || "trackscore"));
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 16);
}
