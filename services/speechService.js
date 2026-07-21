import { updateTranscript } from "./transcriptService";

import jsPDF from "jspdf";

import {
  summarizeText,
  translateText,
} from "../services/aiService";

import { cleanTranscript } from "./transcriptCleaner";

export const startSpeechRecognition = ({
  setText,
  setInterim,
  setIsListening,
  recRef,
  manualStopRef,
  meetingCode = null,
}) => {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Speech Recognition API not supported.");
    return;
  }

  manualStopRef.current = false;

  setText("");
  setInterim("");

  const recognition = new SpeechRecognition();

  recognition.lang = "en-PH";
  recognition.continuous = true;
  recognition.interimResults = true;

  let silenceTimer = null;

  recognition.onresult = (event) => {
    let finalTranscript = "";
    let interimTranscript = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = cleanTranscript(
        event.results[i][0].transcript
      );

      if (event.results[i].isFinal) {
        finalTranscript += transcript + " ";
      } else {
        interimTranscript += transcript;
      }
    }

    if (finalTranscript !== "") {

      setText((prev) => {

        const updated = prev + finalTranscript;

        if (meetingCode) {
          updateTranscript(meetingCode, updated);
        }

        return updated;

      });

    }

    setInterim(interimTranscript);

    clearTimeout(silenceTimer);

    silenceTimer = setTimeout(() => {
      recognition.stop();
    }, 180000);
  };

  recognition.onerror = (event) => {
    console.error(event.error);
  };

  recognition.onend = () => {
    if (!manualStopRef.current) {
      try {
        recognition.start();
      } catch { }
    }
  };

  recognition.start();

  recRef.current = recognition;

  setIsListening(true);
};

export const stopSpeechRecognition = ({
  recRef,
  manualStopRef,
  setInterim,
  setIsListening,
}) => {
  manualStopRef.current = true;

  if (recRef.current) {
    recRef.current.stop();
    recRef.current = null;
  }

  setInterim("");

  setIsListening(false);
};