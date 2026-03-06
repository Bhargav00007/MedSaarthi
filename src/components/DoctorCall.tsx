"use client";

import { useEffect, useState } from "react";

export default function DoctorCall() {
  const [status, setStatus] = useState("Calling doctor...");

  const speakDoctor = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);

    const voices = speechSynthesis.getVoices();

    const male =
      voices.find((v) => v.name.toLowerCase().includes("male")) || voices[0];

    utterance.voice = male;

    speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    // Simulate ringing

    const ringing = new Audio(
      "https://actions.google.com/sounds/v1/alarms/phone_alerts_and_rings.ogg",
    );

    ringing.loop = true;
    ringing.play();

    setTimeout(() => {
      ringing.pause();

      setStatus("Connected");

      speakDoctor("Hello, I am your doctor. What happened?");
    }, 3000);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-black text-white">
      {/* Breadcrumb */}

      <div className="absolute top-6 left-6">
        <button
          onClick={() => location.reload()}
          className="text-gray-400 hover:text-white"
        >
          ← Back
        </button>
      </div>

      <h1 className="text-4xl mb-10">Doctor Call</h1>

      <div className="w-44 h-44 bg-gray-700 rounded-full mb-6 flex items-center justify-center text-5xl">
        👨‍⚕️
      </div>

      <p className="text-xl">{status}</p>
    </div>
  );
}
