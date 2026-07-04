import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../src/firebase.js";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const nav = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const registerUser = async () => {
    if (!firstName || !lastName || !username || !email || !password) {
      alert("Please fill in all required fields.");
      return;
    }

    try {
      // Create Firebase Authentication account
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      const user = userCredential.user;

      // Save additional information to Firestore
      await setDoc(doc(db, "users", user.uid), {
        firstName,
        lastName,
        username,
        email,
        contactNumber: contactNumber || "",
        createdAt: serverTimestamp(),
      });

      alert("Account created successfully!");

      nav("/");
    } catch (err) {
      console.error("Firebase Error:", err);
      console.error("Error Code:", err.code);
      console.error("Error Message:", err.message);

      alert(
        `Error Code: ${err.code}\n\nMessage: ${err.message}`
      );
    }
  };

  return (
    <div className="auth-container glass-panel">
      <h1>Create Account</h1>

      <div className="form-group">
        <input
          type="text"
          placeholder="First Name *"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          className="input-full"
        />
      </div>

      <div className="form-group">
        <input
          type="text"
          placeholder="Last Name *"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          className="input-full"
        />
      </div>

      <div className="form-group">
        <input
          type="text"
          placeholder="Username *"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="input-full"
        />
      </div>

      <div className="form-group">
        <input
          type="text"
          placeholder="Contact Number (Optional)"
          value={contactNumber}
          onChange={(e) => setContactNumber(e.target.value)}
          className="input-full"
        />
      </div>

      <div className="form-group">
        <input
          type="email"
          placeholder="Email *"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="input-full"
        />
      </div>

      <div className="form-group">
        <input
          type="password"
          placeholder="Password *"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input-full"
        />
      </div>

      <button
        onClick={registerUser}
        style={{ width: "100%", marginTop: "10px" }}
      >
        Create Account
      </button>

      <p style={{ marginTop: "20px", textAlign: "center" }}>
        Already have an account? <Link to="/">Login</Link>
      </p>
    </div>
  );
}