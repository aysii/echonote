import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../src/firebase";

import {
  collection,
  getDocs,
} from "firebase/firestore";

// =====================================
// Generate Meeting Code
// =====================================
const generateMeetingCode = () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  let code = "";

  for (let i = 0; i < 6; i++) {
    code += chars.charAt(
      Math.floor(Math.random() * chars.length)
    );
  }

  return code;
};

// =====================================
// Create Meeting
// =====================================
export const createMeeting = async (
  meetingName,
  hostUid
) => {
  const code = generateMeetingCode();

  await setDoc(doc(db, "meetings", code), {
    meetingCode: code,
    meetingName: meetingName || "Untitled Meeting",
    hostUid,
    startedAt: serverTimestamp(),
    status: "active",
    meetingEnded: false,
  });

  return code;
};

// =====================================
// Check if Meeting Exists
// =====================================
export const meetingExists = async (
  meetingCode
) => {
  const snap = await getDoc(
    doc(db, "meetings", meetingCode)
  );

  return snap.exists();
};

// =====================================
// End Meeting
// =====================================
export const endMeeting = async (
  meetingCode
) => {
  await updateDoc(
    doc(db, "meetings", meetingCode),
    {
      meetingEnded: true,
      status: "ended",
      endedAt: serverTimestamp(),
    }
  );
};

// =====================================
// Mark all participants as left
// =====================================

export const markAllParticipantsLeft = async (
  meetingCode
) => {

  const snapshot = await getDocs(
    collection(
      db,
      "meetings",
      meetingCode,
      "participants"
    )
  );

  const promises = [];

  snapshot.forEach((participantDoc) => {

    const data = participantDoc.data();

    if (!data.leftAt) {

      promises.push(
        updateDoc(
          participantDoc.ref,
          {
            leftAt: serverTimestamp(),
          }
        )
      );

    }

  });

  await Promise.all(promises);

};