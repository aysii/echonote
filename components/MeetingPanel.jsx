export default function MeetingPanel({
  meetingName,
  setMeetingName,
  meetingCode,
  setMeetingCode,
  handleCreateMeeting,
  handleJoinMeeting,
  nav,
}) {
  return (
    <div
      className="glass-panel"
      style={{
        marginBottom: 25,
      }}
    >
      <h2>Meeting</h2>

      <input
        type="text"
        placeholder="Meeting Name"
        value={meetingName}
        onChange={(e) =>
          setMeetingName(e.target.value)
        }
      />

      <br />
      <br />

      <button onClick={handleCreateMeeting}>
        ➕ Create Meeting
      </button>

      <hr style={{ margin: "20px 0" }} />

      <input
        type="text"
        placeholder="Enter Meeting Code"
        value={meetingCode}
        onChange={(e) =>
          setMeetingCode(
            e.target.value.toUpperCase()
          )
        }
      />

      <br />
      <br />

      <button onClick={handleJoinMeeting}>
        🚪 Join Meeting
      </button>

      <hr style={{ margin: "20px 0" }} />



      <button
        onClick={() => nav("/meeting-reports")}
        style={{
          display: "block",
          width: "100%",
        }}
      >
        📊 Meeting Reports
      </button>
    </div>
  );
}