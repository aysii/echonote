export default function Toolbar({
  isListening,
  toggleListening,
  targetLang,
  setTargetLang,
  saveNote,
  summarize,
  translate,
  exportPDF,
}) {
  return (
    <>
      {/* TOP TOOLBAR */}
      <div
        style={{
          marginTop: 20,
          marginBottom: 15,
        }}
      >
        <button onClick={toggleListening}>
          {isListening
            ? "🎤 Stop Speaking"
            : "🎤 Start Speaking"}
        </button>

        <label style={{ marginLeft: 15 }}>
          Language:

          <select
            value={targetLang}
            onChange={(e) =>
              setTargetLang(e.target.value)
            }
            style={{
              marginLeft: 8,
            }}
          >
            <option>English</option>
            <option>Filipino</option>
            <option>Spanish</option>
            <option>French</option>
            <option>German</option>
            <option>Japanese</option>
          </select>
        </label>
      </div>

      {/* BOTTOM TOOLBAR */}
      <div style={{ marginTop: 15 }}>
        <button onClick={saveNote}>
          💾 Save Note
        </button>

        <button
          onClick={summarize}
          style={{ marginLeft: 8 }}
        >
          🤖 Summarize
        </button>

        <button
          onClick={() => translate(targetLang)}
          style={{ marginLeft: 8 }}
        >
          🌐 Translate
        </button>

        <button
          onClick={exportPDF}
          style={{ marginLeft: 8 }}
        >
          📄 Export PDF
        </button>
      </div>
    </>
  );
}