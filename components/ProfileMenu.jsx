import { auth } from "../src/firebase";

export default function ProfileMenu({
  showMenu,
  setShowMenu,
  logout,
  nav,
}) {
  return (
    <div
      style={{
        position: "absolute",
        top: 10,
        right: 10,
      }}
    >
      <div
        onClick={() => setShowMenu(!showMenu)}
        style={{
          width: 40,
          height: 40,
          borderRadius: "50%",
          background: "#007bff",
          color: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          fontWeight: "bold",
          userSelect: "none",
        }}
      >
        {auth.currentUser?.email?.[0]?.toUpperCase()}
      </div>

      {showMenu && (
        <div
          style={{
            position: "absolute",
            right: 0,
            marginTop: 10,
            width: 180,
            background: "#202124",
            borderRadius: 8,
            overflow: "hidden",
            boxShadow: "0 5px 20px rgba(0,0,0,.35)",
            zIndex: 999,
          }}
        >
          <div
            style={{
              padding: 12,
              borderBottom: "1px solid #444",
              cursor: "pointer",
            }}
            onClick={() => {
              setShowMenu(false);
              nav("/settings");
            }}
          >
            ⚙ Settings
          </div>

          <div
            style={{
              padding: 12,
              cursor: "pointer",
              color: "#ff6b6b",
            }}
            onClick={() => {
              setShowMenu(false);
              logout();
            }}
          >
            🚪 Logout
          </div>
        </div>
      )}
    </div>
  );
}