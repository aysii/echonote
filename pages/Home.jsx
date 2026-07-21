import { useEffect, useState, useRef } from "react";
import { auth, db } from "../src/firebase";
import {
  collection,
  addDoc,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import MeetingPanel from "../components/MeetingPanel";
import ProfileMenu from "../components/ProfileMenu";
import TranscriptArea from "../components/TranscriptArea";
import Toolbar from "../components/Toolbar";
import {
  summarizeText,
  translateText,
} from "../services/aiService";
import {
  startSpeechRecognition,
  stopSpeechRecognition,
} from "../services/speechService";
import { createMeeting as createMeetingService, meetingExists } from "../services/meetingService";

export default function Home() {
  const nav = useNavigate();

  // TEXT STATES
  const [text, setText] = useState("");
  const [interim, setInterim] = useState("");
  const [isListening, setIsListening] = useState(false);

  const recRef = useRef(null);
  const manualStopRef = useRef(false);

  // TRANSLATION
  const [targetLang, setTargetLang] = useState("Filipino");
  const [translated, setTranslated] = useState("");

  // PROFILE MENU
  const [showMenu, setShowMenu] = useState(false);
  const [meetingName, setMeetingName] = useState("");
  const [meetingCode, setMeetingCode] = useState("");
  useEffect(() => {
    if (!auth.currentUser) nav("/");
  }, [nav]);

  // ----------------------------------------
  // 🎤 SPEECH RECOGNITION
  // ----------------------------------------
  const toggleListening = () => {
    if (!isListening) {
      startSpeechRecognition({
        setText,
        setInterim,
        setIsListening,
        recRef,
        manualStopRef,
      });
    } else {
      stopSpeechRecognition({
        recRef,
        manualStopRef,
        setInterim,
        setIsListening,
      });
    }
  };
  const combinedText = () => {
    return (text + " " + interim).trim();
  };
  // ----------------------------------------
  // 💾 SAVE NOTE
  // ----------------------------------------
  const saveNote = async () => {
    const payload = combinedText();

    if (isListening) {
      stopSpeechRecognition({
        recRef,
        manualStopRef,
        setInterim,
        setIsListening,
      });
    }

    if (!payload) {
      alert("Nothing to save");
      return;
    }

    try {
      await addDoc(collection(db, "notes"), {
        uid: auth.currentUser.uid,
        rawTranscript: payload,
        summary: "",
        created: new Date(),
      });

      alert("Note saved!");
    } catch (err) {
      alert("Save failed: " + err.message);
    }
  };

  // ----------------------------------------
  // 📝 SUMMARY
  // ----------------------------------------
  const summarize = async () => {
    const input = combinedText();

    if (isListening) {
      stopSpeechRecognition({
        recRef,
        manualStopRef,
        setInterim,
        setIsListening,
      });
    }

    if (!input) {
      alert("Nothing to summarize");
      return;
    }

    const summary =
      await summarizeText(input);

    setText(summary);

    setInterim("");
  };

  // ----------------------------------------
  // 🌐 TRANSLATION
  // ----------------------------------------
  const translate = async (lang) => {
    const input = combinedText();

    if (isListening) {
      stopSpeechRecognition({
        recRef,
        manualStopRef,
        setInterim,
        setIsListening,
      });
    }

    if (!input) {
      alert("Nothing to translate");
      return;
    }

    setTranslated("Translating...");

    const output =
      await translateText(input, lang);

    setTranslated(output);
  };

  // ----------------------------------------
  // 📄 EXPORT PDF
  // ----------------------------------------
  const exportPDF = () => {
    if (isListening) {
      stopSpeechRecognition({
        recRef,
        manualStopRef,
        setInterim,
        setIsListening,
      });
    }
    const payload = combinedText();
    if (!payload) return alert("Nothing to export");

    const pdf = new jsPDF();
    pdf.text(payload, 10, 10);
    pdf.save("note.pdf");
  };

  // ----------------------------------------
  // 🔓 LOGOUT
  // ----------------------------------------
  const logout = async () => {
    try {
      await auth.signOut();
      nav("/");
    } catch (err) {
      alert("Logout failed: " + err.message);
    }
  };


  const handleCreateMeeting = async () => {
    console.log("Button clicked");

    try {
      console.log("Meeting Name:", meetingName);
      console.log("Current User:", auth.currentUser);

      const code = await createMeetingService(
        meetingName,
        auth.currentUser.uid
      );

      console.log("Meeting created:", code);

      nav(`/meeting/${code}`);
    } catch (err) {
      console.error("Create Meeting Error:", err);
      alert(err.message);
    }
  };

  const handleJoinMeeting = async () => {
    if (!meetingCode.trim()) {
      alert("Please enter a meeting code.");
      return;
    }

    try {
      const exists = await meetingExists(
        meetingCode.toUpperCase()
      );

      if (!exists) {
        alert("Meeting not found.");
        return;
      }

      nav(`/meeting/${meetingCode.toUpperCase()}`);
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };
  // ----------------------------------------
  // UI
  // ----------------------------------------
  return (
    <div style={{ position: "relative", padding: 20 }}>
      <h1>EchoNote</h1>
      <MeetingPanel
        meetingName={meetingName}
        setMeetingName={setMeetingName}
        meetingCode={meetingCode}
        setMeetingCode={setMeetingCode}
        handleCreateMeeting={handleCreateMeeting}
        handleJoinMeeting={handleJoinMeeting}
        nav={nav}
      />


      <ProfileMenu
        showMenu={showMenu}
        setShowMenu={setShowMenu}
        logout={logout}
        nav={nav}
      />


      <Toolbar
        isListening={isListening}
        toggleListening={toggleListening}
        targetLang={targetLang}
        setTargetLang={setTargetLang}
        saveNote={saveNote}
        summarize={summarize}
        translate={translate}
        exportPDF={exportPDF}
      />

      {/* TEXT AREA */}
      <TranscriptArea
        text={text}
        interim={interim}
        isListening={isListening}
        setText={setText}
        setInterim={setInterim}
      />



      {/* TRANSLATED TEXT */}
      {translated && (
        <div style={{ marginTop: 12, padding: 8, border: "1px solid #ddd" }}>
          <strong>Translated ({targetLang}):</strong>
          <div>{translated}</div>
        </div>
      )}
    </div>
  );
}
