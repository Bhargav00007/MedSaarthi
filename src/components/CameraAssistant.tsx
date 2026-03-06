"use client";

import { useEffect, useRef, useState } from "react";

export default function CameraAssistant() {
  const videoRef = useRef<HTMLVideoElement>(null);

  const [response, setResponse] = useState("");

  const lastSpeechRef = useRef("");
  const speakingRef = useRef(false);

  const speak = (text: string) => {
    if (speakingRef.current) return;

    speakingRef.current = true;

    const utterance = new SpeechSynthesisUtterance(text);

    const voices = speechSynthesis.getVoices();

    const female =
      voices.find((v) => v.name.toLowerCase().includes("female")) ||
      voices.find((v) => v.name.includes("Samantha")) ||
      voices[0];

    utterance.voice = female;

    utterance.onend = () => {
      speakingRef.current = false;
    };

    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  };

  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
    });

    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  };

  const analyzeFrame = async () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);

    const base64 = canvas.toDataURL("image/jpeg").split(",")[1];

    const res = await fetch("/api/gemini", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ image: base64 }),
    });

    const data = await res.json();

    if (!data || !data.reply) return;

    const text = data.reply.replace(/\*/g, "").trim();

    if (text === lastSpeechRef.current) return;

    lastSpeechRef.current = text;

    setResponse(text);

    speak(text);
  };

  useEffect(() => {
    startCamera();

    const interval = setInterval(() => {
      analyzeFrame();
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center">
      {/* Breadcrumb */}

      <div className="w-full max-w-5xl mt-6 mb-4 text-sm text-gray-400">
        <button onClick={() => location.reload()} className="hover:text-white">
          ← Back to Assistant
        </button>
      </div>

      <h2 className="text-3xl font-bold mb-6">Camera Assistant</h2>

      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="rounded-xl border border-gray-700 w-full max-w-4xl"
      />

      {response && (
        <p className="mt-6 bg-gray-800 px-6 py-4 rounded-xl text-lg">
          {response}
        </p>
      )}
    </div>
  );
}
