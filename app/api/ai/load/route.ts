import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";

export const GET = async () => {
  try {
    const p = path.join(process.cwd(), "data/ai-weights.json");
    const raw = await readFile(p, "utf8");
    return NextResponse.json(JSON.parse(raw));
  } catch {
    // Fallback: return empty object so client keeps its own defaults
    return NextResponse.json({});
  }
};
