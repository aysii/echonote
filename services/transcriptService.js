import {
    doc,
    setDoc,
    updateDoc,
    onSnapshot,
    serverTimestamp,
} from "firebase/firestore";

import { db } from "../src/firebase";

// ==============================
// Create transcript document
// ==============================

export const initializeTranscript = async (
    meetingCode
) => {
    await setDoc(
        doc(
            db,
            "meetings",
            meetingCode,
            "transcript",
            "live"
        ),
        {
            text: "",
            updatedAt: serverTimestamp(),
        },
        {
            merge: true,
        }
    );
};

// ==============================
// Update transcript
// ==============================

export const updateTranscript = async (
    meetingCode,
    text
) => {
    await updateDoc(
        doc(
            db,
            "meetings",
            meetingCode,
            "transcript",
            "live"
        ),
        {
            text,
            updatedAt: serverTimestamp(),
        }
    );
};

// ==============================
// Listen realtime transcript
// ==============================

export const subscribeTranscript = (
    meetingCode,
    callback
) => {
    return onSnapshot(
        doc(
            db,
            "meetings",
            meetingCode,
            "transcript",
            "live"
        ),
        (snapshot) => {
            if (snapshot.exists()) {
                callback(snapshot.data().text || "");
            }
        }
    );
};