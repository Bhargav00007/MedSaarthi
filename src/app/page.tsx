"use client";

import { useState } from "react";
import { WebGLShader } from "@/components/web-gl";
import VoiceAssistant from "@/components/VoiceAssistant";

export default function Home() {
  const [startAssistant, setStartAssistant] = useState(false);

  if (startAssistant) {
    return <VoiceAssistant />;
  }

  return (
    <div className="relative flex w-full min-h-screen flex-col items-center justify-center overflow-hidden bg-black">
      <WebGLShader />

      <div className="relative border border-[#27272a] p-2 w-full mx-auto max-w-3xl">
        <main className="relative border border-[#27272a] py-10 overflow-hidden">
          <h1 className="mb-3 text-white text-center text-6xl font-extrabold tracking-tighter md:text-[clamp(2rem,8vw,6rem)]">
            MedSaarthi
          </h1>

          <p className="text-white/60 px-6 text-center text-sm md:text-base">
            AI assistant designed to help visually impaired users with voice,
            camera guidance and remote doctor support.
          </p>

          <div className="my-6 flex items-center justify-center gap-1">
            <span className="relative flex h-3 w-3 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500"></span>
            </span>

            <p className="text-xs text-green-500">AI assistant ready</p>
          </div>

          {/* COMMANDS BOX */}

          <div className="bg-[#111] border border-[#27272a] text-white text-sm p-4 rounded-xl mx-6 mt-6">
            <p className="mb-2 text-white/80 font-semibold">Voice Commands</p>

            <ul className="space-y-1 text-white/60">
              <li>• Say "open camera" to start camera assistant</li>
              <li>• Say "message doctor" to chat with doctor</li>
              <li>• Say "call doctor" to start doctor call</li>
            </ul>
          </div>

          {/* START BUTTON */}

          <div className="flex justify-center mt-8">
            <button
              onClick={() => setStartAssistant(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full text-lg font-semibold transition"
            >
              Start Voice Assistant
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
