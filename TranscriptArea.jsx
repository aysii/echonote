export default function TranscriptArea({
  text,
  interim,
  isListening,
  setText,
  setInterim,
}) {
  return (
    <div style={{ marginTop: 20 }}>
      <h2>Live Transcript</h2>

      <textarea
        rows={10}
        cols={70}
        value={text + (interim ? " " + interim : "")}
        onChange={(e) => {
          if (!isListening) {
            setText(e.target.value);
            setInterim("");
          }
        }}
        style={{
          width: "100%",
          maxWidth: "900px",
          padding: "10px",
          fontSize: "16px",
          resize: "vertical",
        }}
      />
    </div>
  );
}