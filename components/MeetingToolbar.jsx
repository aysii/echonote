export default function MeetingToolbar({
  isRecording,
  toggleRecording,
  meetingEnded,
  isHost,
  handleEndMeeting,

  saveNote,
  summarize,
  translate,
  exportPDF,
}) {
  return (
    <div style={{ marginTop: 20 }}>

      {/* HOST CONTROLS */}
      {isHost && !meetingEnded && (
        <>
          <button onClick={toggleRecording}>
            {isRecording
              ? "🛑 Stop Recording"
              : "🎤 Start Recording"}
          </button>

          <button
            onClick={handleEndMeeting}
            style={{
              marginLeft: 10,
              background: "red",
              color: "white",
            }}
          >
            🛑 End Meeting
          </button>
        </>
      )}

      {/* PARTICIPANT MESSAGE */}
      {!isHost && !meetingEnded && (
        <p style={{ color: "orange" }}>
          Waiting for the host to end the meeting...
        </p>
      )}

      <br />
      <br />

      <button
        onClick={saveNote}
        disabled={!meetingEnded}
        style={{ marginLeft: 10 }}
      >
        💾 Save Notes
      </button>

      <button
        onClick={summarize}
        disabled={!meetingEnded}
        style={{ marginLeft: 10 }}
      >
        🤖 AI Summary
      </button>

      <button
        onClick={translate}
        disabled={!meetingEnded}
        style={{ marginLeft: 10 }}
      >
        🌐 Translate
      </button>

      <button
        onClick={exportPDF}
        disabled={!meetingEnded}
        style={{ marginLeft: 10 }}
      >
        📄 Export PDF
      </button>
    </div>
  );
}