import { db } from "../src/firebase";
import {
    collection,
    addDoc,
    serverTimestamp,
} from "firebase/firestore";

export const saveMeetingHistory = async (meetingData) => {
    await addDoc(
        collection(db, "meetingHistory"),
        {
            ...meetingData,
            savedAt: serverTimestamp(),
        }
    );
};