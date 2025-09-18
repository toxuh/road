import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export const POST = async (req: Request) => {
  try {
    const body = await req.json();
    const dir = path.join(process.cwd(), "data");
    await mkdir(dir, { recursive: true });
    const p = path.join(dir, "ai-weights.json");
    await writeFile(p, JSON.stringify(body, null, 2), "utf8");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "write error" });
  }
};
