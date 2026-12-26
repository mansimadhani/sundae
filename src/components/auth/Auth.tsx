import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";

import { auth, db } from "../../firebase";
import Logo from "../common/Logo";

function Auth() {
  const [isLogin, setIsLogin] = useState(true);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Sign in or create an account.
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const cleanFirstName = firstName.trim();
        const cleanLastName = lastName.trim();

        if (!cleanFirstName) {
          throw new Error("Please enter your first name.");
        }

        // Create the Firebase Authentication account.
        const credential = await createUserWithEmailAndPassword(
          auth,
          email,
          password,
        );

        const displayName = [cleanFirstName, cleanLastName]
          .filter(Boolean)
          .join(" ");

        // Save the name to the Firebase Authentication profile.
        await updateProfile(credential.user, {
          displayName,
        });

        // Create the user's Firestore profile.
        await setDoc(doc(db, "users", credential.user.uid), {
          firstName: cleanFirstName,
          lastName: cleanLastName,
          displayName,
          email: credential.user.email,
          location: "",
          photoURL: "",
          availability: {},
          createdAt: serverTimestamp(),
        });

        await setDoc(doc(db, "publicProfiles", credential.user.uid), {
          displayName,
          photoURL: "",
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <Logo size="large" />
          <h1>sundae</h1>
        </div>

        <h2>{isLogin ? "welcome back!" : "create an account"}</h2>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <label htmlFor="first-name">first name</label>
              <input
                id="first-name"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Your first name"
                autoComplete="given-name"
                required
              />

              <label htmlFor="last-name">last name (optional)</label>
              <input
                id="last-name"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Your last name"
                autoComplete="family-name"
              />
            </>
          )}

          <label htmlFor="email">email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />

          <label htmlFor="password">password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            autoComplete={isLogin ? "current-password" : "new-password"}
            minLength={6}
            required
          />

          {error && <p className="auth-error">{error}</p>}

          <button
            className="auth-submit-button"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "please wait..."
              : isLogin
                ? "sign in"
                : "create account"}
          </button>
        </form>

        <p className="auth-switch">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <button className="account-button"
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
            }}
          >
            {isLogin ? "sign up" : "log in"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default Auth;
