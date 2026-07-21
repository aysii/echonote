import { useState, useEffect } from "react";
import { auth, db } from "../src/firebase";
import { reauthenticateWithCredential, EmailAuthProvider, updatePassword } from "firebase/auth";
import {
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function Settings() {
  const nav = useNavigate();

  // PASSWORD STATES
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [showPass, setShowPass] = useState(false);

  // HISTORY
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!auth.currentUser) nav("/");
    loadHistory();
  }, []);

  // -----------------------------------
  // 🔐 CHANGE PASSWORD
  // -----------------------------------
  const changePassword = async () => {
    try {
      const user = auth.currentUser;

      // Re-authenticate user
      const cred = EmailAuthProvider.credential(
        user.email,
        oldPass
      );

      await reauthenticateWithCredential(user, cred);

      await updatePassword(user, newPass);

      alert("Password updated successfully!");
      setOldPass("");
      setNewPass("");

    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  // -----------------------------------
  // 📜 LOAD HISTORY (NOTES)
  // -----------------------------------
  const loadHistory = async () => {
    try {
      const q = query(
        collection(db, "meetingHistory"),
        where("hostUid", "==", auth.currentUser.uid)
      );

      const snap = await getDocs(q);

      const list = [];

      snap.forEach((doc) => {
        list.push({
          id: doc.id,
          ...doc.data(),
        });
      });

      list.sort(
        (a, b) =>
          b.createdAt.toMillis() -
          a.createdAt.toMillis()
      );

      setHistory(list);

    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Account Settings</h2>

      {/* CHANGE PASSWORD */}
      <div style={{ marginTop: 20, padding: 15, border: "1px solid #ccc" }}>
        <h3>Change Password</h3>

        <label>Current Password</label><br />
        <input
          type={showPass ? "text" : "password"}
          value={oldPass}
          onChange={(e) => setOldPass(e.target.value)}
        /><br /><br />

        <label>New Password</label><br />
        <input
          type={showPass ? "text" : "password"}
          value={newPass}
          onChange={(e) => setNewPass(e.target.value)}
        /><br /><br />

        <label>
          <input
            type="checkbox"
            checked={showPass}
            onChange={() => setShowPass(!showPass)}
          />
          Show Passwords
        </label>
        <br /><br />

        <button onClick={changePassword}>Update Password</button>
      </div>

      {/* HISTORY */}
      <div style={{ marginTop: 40 }}>
        <h3>Your History</h3>

        {history.length === 0 ? (
          <p>No history found.</p>
        ) : (
          <div style={{ marginTop: 20 }}>
            {history.map((item) => (
              <div
                key={item.id}
                onClick={() =>
                  nav(`/history/${item.id}`)
                }
                style={{
                  border: "1px solid gray",
                  padding: 15,
                  borderRadius: 10,
                  marginBottom: 15,
                  cursor: "pointer",
                }}
              >
                <h4 style={{ margin: 0 }}>
                  {item.fileType}
                </h4>

                <p style={{ margin: "8px 0" }}>
                  {item.meetingName}
                </p>

                <small>
                  {item.createdAt
                    ?.toDate()
                    .toLocaleString()}
                </small>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* BACK BUTTON */}
      <button onClick={() => nav("/home")} style={{ marginTop: 20 }}>
        ⬅ Back
      </button>
    </div>
  );
}
