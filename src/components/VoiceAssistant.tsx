"use client";

import { useEffect, useRef, useState } from "react";
import CameraAssistant from "./CameraAssistant";
import DoctorChat from "./DoctorChat";
import DoctorCall from "./DoctorCall";

export default function VoiceAssistant() {
  const [response, setResponse] = useState("");
  const [userSpeech, setUserSpeech] = useState("");

  const [cameraMode, setCameraMode] = useState(false);
  const [chatMode, setChatMode] = useState(false);
  const [callMode, setCallMode] = useState(false);

  const recognitionRef = useRef<any>(null);
  const speakingRef = useRef(false);

  const cleanText = (text?: string) => {
    if (!text) return "";
    return text.replace(/\*/g, "").replace(/\n/g, " ").trim();
  };

  const speak = (text: string) => {
    speakingRef.current = true;

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    const utterance = new SpeechSynthesisUtterance(cleanText(text));

    const voices = speechSynthesis.getVoices();

    const female =
      voices.find((v) => v.name.toLowerCase().includes("female")) ||
      voices.find((v) => v.name.includes("Samantha")) ||
      voices[0];

    utterance.voice = female;

    utterance.onend = () => {
      speakingRef.current = false;
      startListening();
    };

    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  };

  const startListening = () => {
    if (speakingRef.current) return;

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = true;

    recognition.onresult = async (event: any) => {
      const transcript = event.results[event.results.length - 1][0].transcript
        .toLowerCase()
        .trim();

      setUserSpeech(transcript);

      if (transcript.includes("open camera")) {
        speak("Opening camera assistant");
        setCameraMode(true);
        recognition.stop();
        return;
      }

      if (transcript.includes("message doctor")) {
        speak("Opening doctor chat");
        setChatMode(true);
        recognition.stop();
        return;
      }

      if (transcript.includes("call doctor")) {
        speak("Calling doctor");
        setCallMode(true);
        recognition.stop();
        return;
      }

      const res = await fetch("/api/gemini", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: transcript }),
      });

      const data = await res.json();

      if (!data || !data.reply) return;

      const cleanedReply = cleanText(data.reply);

      setResponse(cleanedReply);

      if (cleanedReply) speak(cleanedReply);
    };

    recognition.start();
    recognitionRef.current = recognition;
  };

  const startAssistant = () => {
    speak("Welcome to MedSaarthi app. How can I help you?");
  };

  useEffect(() => {
    speechSynthesis.getVoices();
  }, []);

  if (cameraMode) return <CameraAssistant />;
  if (chatMode) return <DoctorChat />;
  if (callMode) return <DoctorCall />;

  return (
    <div className="min-h-screen bg-black flex items-center justify-center text-white px-6">
      <div className="w-full max-w-2xl bg-[#111] border border-[#27272a] rounded-2xl p-8 shadow-xl">
        <h1 className="text-4xl font-bold text-center mb-6">
          🎙 MedSaarthi Assistant
        </h1>

        <p className="text-center text-gray-400 mb-8">
          Voice AI assistant for visually impaired users
        </p>

        {/* Start Button */}

        <div className="flex justify-center mb-8">
          <button
            onClick={startAssistant}
            className="bg-blue-600 hover:bg-blue-700 px-10 py-4 rounded-full text-lg font-semibold transition"
          >
            Start Voice Assistant
          </button>
        </div>

        {/* Commands */}

        <div className="bg-[#0c0c0c] border border-[#27272a] rounded-xl p-4 text-sm text-gray-400 mb-6">
          <p className="text-white mb-2 font-semibold">Voice Commands</p>

          <ul className="space-y-1">
            <li>• Say "open camera"</li>
            <li>• Say "message doctor"</li>
            <li>• Say "call doctor"</li>
          </ul>
        </div>

        {/* User Speech */}

        {userSpeech && (
          <div className="bg-gray-800 p-4 rounded-xl mb-4">
            <p className="text-sm text-gray-400">You said</p>
            <p className="text-lg">{userSpeech}</p>
          </div>
        )}

        {/* Assistant Response */}

        {response && (
          <div className="bg-gray-900 p-4 rounded-xl">
            <p className="text-sm text-gray-400">Assistant</p>
            <p className="text-lg">{response}</p>
          </div>
        )}
      </div>
    </div>
  );
}
