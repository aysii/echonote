import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../src/firebase";

export default function MeetingReportDetails() {
    const { meetingCode } = useParams();
    const navigate = useNavigate();

    const [report, setReport] = useState(null);

    useEffect(() => {
        const loadReport = async () => {
            const snap = await getDoc(
                doc(db, "meetingReports", meetingCode)
            );

            if (snap.exists()) {
                setReport(snap.data());
            }
        };

        loadReport();
    }, [meetingCode]);

    if (!report) {
        return <h2>Loading...</h2>;
    }

    return (
        <div
            style={{
                maxWidth: "900px",
                margin: "40px auto",
                padding: "20px",
            }}
        >
            <button onClick={() => navigate(-1)}>
                ← Back
            </button>

            <h1>Meeting Report</h1>

            <hr />

            <p>
                <strong>Meeting Code:</strong> {report.meetingCode}
            </p>

            <h3>Meeting Information</h3>

            <p>
                <b>Meeting Name:</b> {report.meetingName}
            </p>

            <p>
                <b>Started At:</b>{" "}
                {report.startedAt
                    ? report.startedAt.toDate().toLocaleString()
                    : "N/A"}
            </p>

            <p>
                <b>Ended At:</b>{" "}
                {report.endedAt?.toDate().toLocaleString()}
            </p>

            <br />

            <h3>Participants</h3>

            {report.participants?.map((p) => (
                <div
                    key={p.uid}
                    style={{
                        border: "1px solid gray",
                        padding: "10px",
                        marginBottom: "10px",
                    }}
                >
                    <h4>
                        {p.firstName} {p.lastName}
                    </h4>

                    <p>Username: {p.username}</p>

                    <p>
                        Joined:
                        {" "}
                        {p.joinedAt?.toDate().toLocaleString()}
                    </p>

                    <p>
                        Left:
                        {" "}
                        {p.leftAt
                            ? p.leftAt.toDate().toLocaleString()
                            : "Still in meeting"}
                    </p>

                    <p>
                        Stay Duration:
                        {" "}
                        {Math.floor((p.stayDuration || 0) / 1000)} sec
                    </p>

                    <p>
                        Speaking Count:
                        {" "}
                        {p.speakingCount}
                    </p>
                </div>
            ))}

            <h3>Transcript</h3>

            <div
                style={{
                    border: "1px solid gray",
                    padding: "15px",
                    whiteSpace: "pre-wrap",
                }}
            >
                {report.transcript}
            </div>
        </div>
    );
}