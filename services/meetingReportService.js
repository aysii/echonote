import {
    doc,
    getDoc,
    getDocs,
    collection,
    setDoc,
    deleteDoc,
    serverTimestamp,
} from "firebase/firestore";

import { db } from "../src/firebase";

// ======================================
// Save Meeting Report
// ======================================
export const saveMeetingReport = async (meetingCode) => {
    try {
        // Get meeting information
        const meetingSnap = await getDoc(
            doc(db, "meetings", meetingCode)
        );

        if (!meetingSnap.exists()) {
            throw new Error("Meeting not found.");
        }

        const meetingData = meetingSnap.data();

        // Get transcript
        const transcriptSnap = await getDoc(
            doc(
                db,
                "meetings",
                meetingCode,
                "transcript",
                "live"
            )
        );

        const transcript = transcriptSnap.exists()
            ? transcriptSnap.data().text
            : "";

        // Get participants
        const participantSnap = await getDocs(
            collection(
                db,
                "meetings",
                meetingCode,
                "participants"
            )
        );

        const participants = [];

        participantSnap.forEach((participant) => {
            participants.push(participant.data());
        });

        // Save report
        await setDoc(
            doc(db, "meetingReports", meetingCode),
            {
                meetingCode,
                meetingName: meetingData.meetingName,
                hostUid: meetingData.hostUid,
                startedAt: meetingData.startedAt,
                endedAt: serverTimestamp(),
                transcript,
                participants,
                reportCreatedAt: serverTimestamp(),
            }
        );

        console.log("Meeting Report saved.");
    } catch (error) {
        console.error(error);
        throw error;
    }
};

// ======================================
// Delete Meeting Report
// ======================================
export const deleteMeetingReport = async (meetingCode) => {
    await deleteDoc(
        doc(db, "meetingReports", meetingCode)
    );
};