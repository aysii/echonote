import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import { auth, db } from "../src/firebase";

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  collection,
  onSnapshot,
  query,
  updateDoc,
} from "firebase/firestore";

export default function Meeting() {
  const { meetingCode } = useParams();
  const nav = useNavigate();
  const [participants, setParticipants] = useState([]);
  const [transcript, setTranscript] = useState("");
  useEffect(() => {
    let unsubscribe;

    const initializeMeeting = async () => {
      await joinMeeting();

      await initializeTranscript();

      unsubscribe = loadParticipants();

      loadTranscript();
    };

    initializeMeeting();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);
  const joinMeeting = async () => {
    const loadParticipants = () => {
      const participantsRef = collection(
        db,
        "meetings",
        meetingCode,
        "participants"
      );

      const q = query(participantsRef);

      return onSnapshot(q, (snapshot) => {
        const list = [];

        snapshot.forEach((doc) => {
          list.push(doc.data());
        });

        setParticipants(list);
      });
    };
    const initializeTranscript = async () => {
      await setDoc(
        doc(db, "meetings", meetingCode, "transcript", "live"),
        {
          text: "",
          updatedAt: serverTimestamp(),
        },
        {
          merge: true,
        }
      );
    };
    const user = auth.currentUser;

    if (!user) return;

    const userDoc = await getDoc(doc(db, "users", user.uid));

    if (!userDoc.exists()) return;

    const profile = userDoc.data();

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
        joinedAt: serverTimestamp(),
      }
    );
  };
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

      <hr />

      <h2>Participants</h2>

      <div
        style={{
          border: "1px solid gray",
          padding: "15px",
          minHeight: "100px",
          marginBottom: "20px",
        }}
      >
        {participants.length === 0 ? (
          <p>No participants yet.</p>
        ) : (
          participants.map((user) => (
            <div
              key={user.uid}
              style={{
                padding: "10px",
                marginBottom: "8px",
                border: "1px solid #444",
                borderRadius: "8px",
              }}
            >
              <strong>
                {user.firstName} {user.lastName}
              </strong>

              <br />

              @{user.username}
            </div>
          ))
        )}
      </div>

      <h2>Live Transcript</h2>

      <textarea
        rows={12}
        style={{
          width: "100%",
        }}
        readOnly
      />

      <br />
      <br />

      <button>
        🎤 Start Recording
      </button>

      <button
        style={{
          marginLeft: 10,
        }}
      >
        💾 Save Notes
      </button>

      <button
        style={{
          marginLeft: 10,
        }}
      >
        🤖 AI Summary
      </button>

      <button
        style={{
          marginLeft: 10,
        }}
      >
        🌐 Translate
      </button>

      <button
        style={{
          marginLeft: 10,
        }}
      >
        📄 Export PDF
      </button>

      <button
        style={{
          marginLeft: 10,
          background: "red",
        }}
        onClick={() => nav("/home")}
      >
        Leave Meeting
      </button>
    </div>
  );
}