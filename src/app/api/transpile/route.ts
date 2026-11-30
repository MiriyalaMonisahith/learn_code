import { NextResponse } from "next/server";
import { transpileModuleCode } from "@/lib/evaluators/js";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { code?: string; isTs?: boolean };
    const code = body.code ?? "";
    const js = transpileModuleCode(code, body.isTs ?? true);
    return NextResponse.json({ js });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Transpile failed" },
      { status: 400 }
    );
  }
}
