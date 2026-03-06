import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.error("Missing GEMINI_API_KEY environment variable");
      return NextResponse.json(
        {
          reply: "Service configuration error. Please try again later.",
          error: "API_KEY_MISSING",
        },
        { status: 500 },
      );
    }

    const { message, image } = await req.json();

    const genAI = new GoogleGenerativeAI(apiKey);

    // IMPORTANT: Ensure this matches the model you intend to use.
    // The error shows you're hitting limits for 'gemini-2.5-flash'.
    // If you want to use the 2.0 model, keep it as 'gemini-2.0-flash'.
    // If you want to use 2.5, change it to 'gemini-2.5-flash'.
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash", // Or "gemini-2.5-flash" if that's your intent
    });

    let result;

    if (image) {
      result = await model.generateContent([
        "Describe the scene in under 6 words for a blind person.",
        {
          inlineData: {
            data: image,
            mimeType: "image/jpeg",
          },
        },
      ]);
    } else {
      result = await model.generateContent(message || "Hello");
    }

    const text = result.response.text();

    return NextResponse.json({ reply: text });
  } catch (error: any) {
    console.error("Full Gemini API Error:", error);

    // --- Start: Enhanced Error Handling for Quota Issues ---
    // Check if it's the specific quota error (429)
    if (
      error.message?.includes("429") ||
      error.message?.includes("Quota exceeded")
    ) {
      // Attempt to parse the retry delay if available in the error details
      let retryDelayMessage = "Please wait a moment before trying again.";
      const retryInfoMatch = error.message?.match(/retry in ([0-9.]+)s/);
      if (retryInfoMatch && retryInfoMatch[1]) {
        const seconds = Math.ceil(parseFloat(retryInfoMatch[1]));
        retryDelayMessage = `Please try again in about ${seconds} seconds.`;
      }

      return NextResponse.json(
        {
          reply: `The service is temporarily unavailable due to high demand (rate limit exceeded). ${retryDelayMessage}`,
          error: "QUOTA_EXCEEDED",
          details: {
            limitType: "Free tier request limit",
            retryAfter: retryInfoMatch ? retryInfoMatch[1] : null,
          },
        },
        {
          status: 429,
          headers: {
            "Retry-After": retryInfoMatch ? retryInfoMatch[1] : "15",
          },
        },
      );
    }
    // --- End: Enhanced Error Handling ---

    // Handle other types of errors
    return NextResponse.json(
      {
        reply: "An unexpected error occurred while processing your request.",
        error: "INTERNAL_SERVER_ERROR",
        details: error.message, // You might want to omit this in production
      },
      { status: 500 },
    );
  }
}
