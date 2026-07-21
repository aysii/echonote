import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    collection,
    getDocs,
    query,
    orderBy,
} from "firebase/firestore";

import { db } from "../src/firebase";

import {
    deleteMeetingReport,
} from "../services/meetingReportService";

export default function MeetingReports() {
    const navigate = useNavigate();

    const [reports, setReports] = useState([]);

    // ==========================
    // Load Meeting Reports
    // ==========================
    const loadReports = async () => {
        try {
            const q = query(
                collection(db, "meetingReports"),
                orderBy("reportCreatedAt", "desc")
            );

            const snapshot = await getDocs(q);

            const list = [];

            snapshot.forEach((doc) => {
                list.push(doc.data());
            });

            setReports(list);

        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        loadReports();
    }, []);

    // ==========================
    // Delete Meeting Report
    // ==========================
    const handleDelete = async (meetingCode) => {

        const ok = window.confirm(
            "Delete this meeting report?"
        );

        if (!ok) return;

        try {

            await deleteMeetingReport(meetingCode);

            alert("Meeting Report deleted.");

            loadReports();

        } catch (err) {

            console.error(err);

            alert(err.message);

        }
    };

    return (
        <div
            style={{
                maxWidth: "900px",
                margin: "40px auto",
                padding: "20px",
            }}
        >
            <button
                onClick={() => navigate(-1)}
                style={{
                    marginBottom: "20px",
                }}
            >
                ← Back
            </button>

            <h1>Meeting Reports</h1>

            <hr />

            {reports.length === 0 && (
                <p>No meeting reports found.</p>
            )}

            {reports.map((report) => (
                <div
                    key={report.meetingCode}
                    style={{
                        border: "1px solid gray",
                        borderRadius: "10px",
                        padding: "15px",
                        marginBottom: "15px",
                    }}
                >
                    <h2>{report.meetingName}</h2>

                    <p>
                        <b>Meeting Code:</b> {report.meetingCode}
                    </p>

                    <p>
                        <b>Host UID:</b> {report.hostUid}
                    </p>

                    <p>
                        <b>Created:</b>{" "}
                        {report.reportCreatedAt?.toDate().toLocaleString()}
                    </p>

                    <button
                        onClick={() =>
                            navigate(`/meeting-report/${report.meetingCode}`)
                        }
                        style={{
                            marginRight: "10px",
                        }}
                    >
                        📄 View Report
                    </button>

                    <button
                        onClick={() =>
                            handleDelete(report.meetingCode)
                        }
                        style={{
                            background: "red",
                            color: "white",
                        }}
                    >
                        🗑 Delete
                    </button>
                </div>
            ))}
        </div>
    );
}