
import { useState, useEffect } from "react";
import { Mic, MicOff, Volume2 } from "lucide-react";

export default function VoiceInput({ onTranscript, textToSpeak = "" }) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [spokenText, setSpokenText] = useState("");

  useEffect(() => {
    const available =
      "SpeechRecognition" in window ||
      "webkitSpeechRecognition" in window;

    setSupported(available);
  }, []);

  function startListening() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Try Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "hi-IN";
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setListening(true);
      setSpokenText("");
    };

    recognition.onresult = (event) => {
      let transcript = "";

      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      setSpokenText(transcript);

      onTranscript(transcript);
    };

    recognition.onerror = (event) => {
      console.error("Voice recognition error:", event.error);
      setListening(false);

      if (event.error === "not-allowed") {
        alert("Microphone permission allow karo.");
      }
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.start();
  }

  function stopListening() {
    setListening(false);
  }

  function speakText(text) {
    if (!text?.trim()) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "hi-IN";
    utterance.rate = 0.9;

    window.speechSynthesis.speak(utterance);
  }

  if (!supported) {
    return (
      <p>
        Voice feature ke liye Google Chrome use karein.
      </p>
    );
  }

  return (
    <div style={styles.container}>
      <button
        type="button"
        onClick={listening ? stopListening : startListening}
        style={{
          ...styles.micButton,
          background: listening ? "#dc2626" : "#2563eb",
        }}
      >
        {listening ? <MicOff size={22} /> : <Mic size={22} />}
        {listening ? "Stop Listening" : "Speak Your Complaint"}
      </button>

      {listening && (
        <p style={styles.listening}>
          🔴 Listening... Ab apni problem boliye.
        </p>
      )}

      {spokenText && (
        <div style={styles.transcript}>
          <strong>Recognized Speech:</strong>
          <p>{spokenText}</p>
        </div>
      )}

      {textToSpeak && (
        <button
          type="button"
          onClick={() => speakText(textToSpeak)}
          style={styles.speakButton}
        >
          <Volume2 size={18} />
          Listen
        </button>
      )}
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    margin: "12px 0",
  },
  micButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    width: "100%",
    padding: "14px",
    border: "none",
    borderRadius: "12px",
    color: "white",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  listening: {
    color: "#dc2626",
    fontWeight: "bold",
  },
  transcript: {
    padding: "14px",
    background: "#f1f5f9",
    borderRadius: "12px",
    color: "#1e293b",
  },
  speakButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "12px",
    background: "#0f766e",
    color: "white",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
  },
};
