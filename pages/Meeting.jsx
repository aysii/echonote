import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { auth, db } from "../src/firebase";

import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  Timestamp,
  collection,
  query,
  onSnapshot,
  addDoc,
} from "firebase/firestore";

import Participants from "../components/Participants";
import TranscriptArea from "../components/TranscriptArea";
import MeetingToolbar from "../components/MeetingToolbar";
import { endMeeting } from "../services/meetingService";

import jsPDF from "jspdf";

import {
  summarizeText,
  translateText,
} from "../services/aiService";

import {
  initializeTranscript,
  subscribeTranscript,
} from "../services/transcriptService";

import { saveMeetingReport } from "../services/meetingReportService";

import {
  startSpeechRecognition,
  stopSpeechRecognition,
} from "../services/speechService";

import {
  markAllParticipantsLeft,
} from "../services/meetingService";

export default function Meeting() {
  const { meetingCode } = useParams();
  const nav = useNavigate();

  const [participants, setParticipants] = useState([]);
  const [transcript, setTranscript] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [meetingEnded, setMeetingEnded] = useState(false);

  const [interim, setInterim] = useState("");

  const [translated, setTranslated] = useState("");

  const [targetLang, setTargetLang] =
    useState("English");

  const recRef = useRef(null);
  const manualStopRef = useRef(false);
  const combinedText = () => {
    return (transcript + " " + interim).trim();
  };
  const [isHost, setIsHost] = useState(false);

  // -------------------------
  // Join Meeting
  // -------------------------
  const joinMeeting = async () => {
    const user = auth.currentUser;

    if (!user) return;

    const snap = await getDoc(doc(db, "users", user.uid));

    if (!snap.exists()) return;

    const profile = snap.data();

    const meetingSnap = await getDoc(
      doc(db, "meetings", meetingCode)
    );

    const meetingData = meetingSnap.data();

    await setDoc(
      doc(
        db,
        "meetings",
        meetingCode,
        "participants",
        user.uid
      ),
      {
        uid: user.uid,
        firstName: profile.firstName,
        lastName: profile.lastName,
        username: profile.username,
        isHost: meetingData.hostUid === user.uid,

        joinedAt: serverTimestamp(),
        leftAt: null,
        speakingCount: 0,
      }
    );
  };

  // -------------------------
  // Participants Listener
  // -------------------------
  const loadParticipants = () => {
    const q = query(
      collection(
        db,
        "meetings",
        meetingCode,
        "participants"
      )
    );

    return onSnapshot(q, (snapshot) => {
      const list = [];

      snapshot.forEach((doc) => {
        list.push(doc.data());
      });

      setParticipants(list);
    });
  };

  // -------------------------
  // Speech Recording
  // -------------------------
  const toggleRecording = () => {
    if (!isRecording) {
      startSpeechRecognition({
        setText: setTranscript,
        setInterim: () => { },
        setIsListening: setIsRecording,
        recRef,
        manualStopRef,
        meetingCode, // <-- importante
      });
    } else {
      stopSpeechRecognition({
        recRef,
        manualStopRef,
        setInterim: () => { },
        setIsListening: setIsRecording,
      });
    }
  };

  const handleEndMeeting = async () => {

    if (!window.confirm("End this meeting?")) return;

    if (isRecording) {

      stopSpeechRecognition({
        recRef,
        manualStopRef,
        setInterim: () => { },
        setIsListening: setIsRecording,
      });

    }

    // Mark everyone as left
    await markAllParticipantsLeft(meetingCode);

    // Save report
    await saveMeetingReport(meetingCode);

    // End meeting
    await endMeeting(meetingCode);

    setMeetingEnded(true);

  };

  const leaveMeeting = async () => {
    const user = auth.currentUser;

    if (!user) return;

    try {

      const participantRef = doc(
        db,
        "meetings",
        meetingCode,
        "participants",
        user.uid
      );

      const snap = await getDoc(participantRef);

      if (!snap.exists()) return;

      const data = snap.data();

      const now = Timestamp.now();

      const joined = data.joinedAt;

      let stayDuration = 0;

      if (joined) {
        stayDuration =
          now.toMillis() - joined.toMillis();
      }

      await updateDoc(participantRef, {
        leftAt: now,
        stayDuration,
      });

      nav("/home");

    } catch (error) {
      console.error(error);
    }
  };

  // -------------------------
  // Save Note
  // -------------------------
  const saveNote = async () => {

    console.log("========== SAVE NOTE ==========");

    const payload = combinedText();

    console.log("Payload:", payload);
    console.log("Current User:", auth.currentUser);
    console.log("Meeting Code:", meetingCode);

    if (!payload) {
      alert("Nothing to save.");
      return;
    }

    try {

      console.log("Saving to Firestore...");

      const ref = await addDoc(
        collection(db, "meetingHistory"),
        {
          meetingCode,
          meetingName: `Meeting ${meetingCode}`,
          transcript: payload,
          hostUid: auth.currentUser.uid,
          fileType: "Meeting Transcript",
          createdAt: serverTimestamp(),
        }
      );

      console.log("SUCCESS");
      console.log(ref.id);

      alert("Meeting saved!");

    } catch (err) {

      console.error(err);

      alert(err.message);

    }

  };

  // -------------------------
  // AI Summary
  // -------------------------
  const summarize = async () => {
    const payload = combinedText();

    if (!payload) {
      alert("Nothing to summarize");
      return;
    }

    const summary = await summarizeText(payload);

    setTranscript(summary);
    setInterim("");
  };

  // -------------------------
  // Translate
  // -------------------------
  const translate = async () => {
    const payload = combinedText();

    if (!payload) {
      alert("Nothing to translate");
      return;
    }

    const output = await translateText(
      payload,
      targetLang
    );

    setTranslated(output);

    alert("Translation finished.");
  };

  // -------------------------
  // Export PDF
  // -------------------------
  const exportPDF = () => {
    const payload = combinedText();

    if (!payload) {
      alert("Nothing to export");
      return;
    }

    const pdf = new jsPDF();

    pdf.text(payload, 10, 10);

    pdf.save(`${meetingCode}.pdf`);
  };
  // -------------------------
  // Initialize Meeting
  // -------------------------
  useEffect(() => {
    let unsubParticipants;
    let unsubTranscript;

    const init = async () => {
      // Join the meeting first
      await joinMeeting();

      // Get meeting information
      const meetingSnap = await getDoc(
        doc(db, "meetings", meetingCode)
      );

      if (meetingSnap.exists()) {
        const meetingData = meetingSnap.data();

        console.log("Host UID:", meetingData.hostUid);
        console.log("Current UID:", auth.currentUser.uid);

        if (meetingData.hostUid === auth.currentUser.uid) {
          console.log("HOST DETECTED");
          setIsHost(true);
        }
      }

      await initializeTranscript(meetingCode);

      unsubParticipants = loadParticipants();

      unsubTranscript = subscribeTranscript(
        meetingCode,
        setTranscript
      );
    };

    const unsubMeeting = onSnapshot(
      doc(db, "meetings", meetingCode),
      (snap) => {

        if (!snap.exists()) return;

        const data = snap.data();

        if (data.meetingEnded) {

          setMeetingEnded(true);

          stopSpeechRecognition({
            recRef,
            manualStopRef,
            setInterim: () => { },
            setIsListening: setIsRecording,
          });

        }

      }
    );

    const handleBeforeUnload = async () => {

      const user = auth.currentUser;

      if (!user) return;

      try {

        await updateDoc(
          doc(
            db,
            "meetings",
            meetingCode,
            "participants",
            user.uid
          ),
          {
            leftAt: serverTimestamp(),
          }
        );

      } catch (err) {

        console.error(err);

      }

    };

    window.addEventListener(
      "beforeunload",
      handleBeforeUnload
    );

    init();

    return () => {
      if (unsubParticipants) unsubParticipants();
      if (unsubTranscript) unsubTranscript();
      if (unsubMeeting) unsubMeeting();
    };
  }, []);

  // -------------------------
  // UI
  // -------------------------
  return (
    <div
      style={{
        maxWidth: "1000px",
        margin: "40px auto",
        padding: "20px",
      }}
    >
      <h1>EchoNote Meeting</h1>

      <h3>Meeting Code</h3>

      <p>{meetingCode}</p>

      <Participants participants={participants} />

      <TranscriptArea
        text={transcript}
        interim={interim}
        isListening={isRecording}
        setText={setTranscript}
        setInterim={setInterim}
      />

      {translated && (
        <div
          style={{
            marginTop: 20,
            border: "1px solid gray",
            padding: 10,
          }}
        >
          <h3>Translated ({targetLang})</h3>
          <p>{translated}</p>
        </div>
      )}

      <MeetingToolbar
        isRecording={isRecording}
        toggleRecording={toggleRecording}
        meetingEnded={meetingEnded}
        isHost={isHost}
        handleEndMeeting={handleEndMeeting}
        saveNote={saveNote}
        summarize={summarize}
        translate={translate}
        exportPDF={exportPDF}
      />

      <br />

      <button
        onClick={leaveMeeting}
        style={{
          marginTop: 20,
          background: "red",
          color: "white",
        }}
      >
        Leave Meeting
      </button>
      window.removeEventListener(
      "beforeunload",
      handleBeforeUnload
      );
    </div>
  );
}