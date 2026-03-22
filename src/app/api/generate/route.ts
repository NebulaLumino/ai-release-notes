import { NextRequest, NextResponse } from "next/server";
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { commits, version, releaseDate, productName } = body;
    const prompt = `You are a release notes specialist. Generate polished, developer-friendly release notes from the following commits/changelog entries:

Product: ${productName || "Product"}
Version: ${version || "N/A"}
Release Date: ${releaseDate || "N/A"}

Commits/Changelog:
${commits || "N/A"}

Categorize changes into: Features, Bug Fixes, Breaking Changes, Performance Improvements, Documentation Updates, Refactoring.

For each change:
- Clean up commit message language (e.g., "feat: add X" → "Added X")
- Remove internal references (PR numbers, internal IDs)
- Make it readable for end users
- Add brief technical context where helpful

Format as a professional release notes document with clear headers.`;
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${process.env.DEEPSEEK_API_KEY || "sk-48987c1a1dc246ecb1b52a01647e8b16"}` },
      body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], temperature: 0.7, max_tokens: 2000 }),
    });
    if (!response.ok) return NextResponse.json({ error: `API error: ${response.status}` }, { status: response.status });
    const data = await response.json();
    return NextResponse.json({ result: data.choices?.[0]?.message?.content || "No result generated." });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}
