import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const apiKey = process.env.API_KEY_21ST;

  if (!apiKey) {
    return NextResponse.json(
      { error: "API_KEY_21ST is not configured on the server" },
      { status: 500 }
    );
  }

  try {
    const response = await fetch("https://api.21st.dev/v1/tokens", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      return NextResponse.json(
        { error: `21st API error: ${error}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
