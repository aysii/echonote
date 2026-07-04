import { useParams, useNavigate } from "react-router-dom";

export default function Meeting() {
    const { meetingCode } = useParams();
    const nav = useNavigate();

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
                Participants will appear here...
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