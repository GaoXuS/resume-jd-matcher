import { NextResponse } from "next/server";
import { createMockAnalysis } from "@/lib/mock-analysis";
import type { AnalyzeRequest } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json()) as AnalyzeRequest;
  const resumeText = body.resumeText?.trim() ?? "";
  const jdText = body.jdText?.trim() ?? "";

  if (resumeText.length < 20 || jdText.length < 20) {
    return NextResponse.json(
      {
        message: "请填写更完整的简历和 JD 内容。"
      },
      { status: 400 }
    );
  }

  await new Promise((resolve) => setTimeout(resolve, 650));

  return NextResponse.json(createMockAnalysis(resumeText, jdText));
}
