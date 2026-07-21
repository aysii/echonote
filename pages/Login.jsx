import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import {
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { auth, db } from "../src/firebase.js";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const nav = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const loginUser = async () => {
    if (!username || !password) {
      alert("Please enter your username and password.");
      return;
    }

    setLoading(true);

    try {
      // Search Firestore for the username
      const q = query(
        collection(db, "users"),
        where("username", "==", username)
      );

      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        alert("Username not found.");
        setLoading(false);
        return;
      }

      // Get the user's email
      const userData = querySnapshot.docs[0].data();
      const email = userData.email;
      console.log("Email from Firestore:", email);
      console.log("Password entered:", password);
      // Login using the email
      await signInWithEmailAndPassword(auth, email, password);

      nav("/home");
    } catch (err) {
      alert("Incorrect username or password.");
      console.error(err);
    }

    setLoading(false);
  };

  return (
    <div className="auth-container glass-panel">
      <h1>EchoNote Login</h1>

      <div className="form-group">
        <input
          className="input-full"
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") loginUser();
          }}
        />
      </div>

      <div className="form-group">
        <input
          className="input-full"
          type={showPassword ? "text" : "password"}
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") loginUser();
          }}
        />
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "15px",
        }}
      >
        <label style={{ cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={showPassword}
            onChange={() => setShowPassword(!showPassword)}
          />{" "}
          Show Password
        </label>
      </div>

      <button
        onClick={loginUser}
        disabled={loading}
        style={{ width: "100%" }}
      >
        {loading ? "Logging in..." : "Login"}
      </button>

      <p
        style={{
          marginTop: "20px",
          textAlign: "center",
        }}
      >
        Don't have an account?{" "}
        <Link to="/register">Register</Link>
      </p>
    </div>
  );
}