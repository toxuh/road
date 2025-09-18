import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";

export const GET = async () => {
  try {
    const p = path.join(process.cwd(), "data/ai-weights.json");
    const raw = await readFile(p, "utf8");
    return NextResponse.json(JSON.parse(raw));
  } catch (e) {
    return NextResponse.json({ weights: [0, 0, 0, 0], lr: 0.002 });
  }
};
