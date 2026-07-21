import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { useNavigate } from "react-router-dom";
import { db } from "../src/firebase";

import {
    doc,
    getDoc,
} from "firebase/firestore";

export default function HistoryDetails() {

    const { id } = useParams();

    const navigate = useNavigate();

    const [history, setHistory] = useState(null);

    useEffect(() => {

        const load = async () => {

            const snap = await getDoc(
                doc(db, "meetingHistory", id)
            );

            if (snap.exists()) {

                setHistory(snap.data());

            }

        };

        load();

    }, []);

    if (!history)
        return <h2>Loading...</h2>;

    return (

        <div style={{ padding: 30 }}>

            <button
                onClick={() => navigate(-1)}
                className="mb-4 px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-800"
            >
                ← Back
            </button>

            <h1>{history.fileType}</h1>

            <h3>{history.meetingName}</h3>

            <p>{history.meetingCode}</p>

            <hr />

            <h2>Raw Transcript</h2>

            <div
                style={{
                    whiteSpace: "pre-wrap",
                    border: "1px solid gray",
                    padding: 20,
                    borderRadius: 10
                }}
            >

                {history.transcript}

            </div>

        </div>

    );

}