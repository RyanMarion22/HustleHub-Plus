import { useState } from "react";
import { AuthContext } from "./AuthContext";
import { loginUser } from "../services/authService";

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(null);

  async function signIn(credentials) {
    const result = await loginUser(credentials);
    console.log("Logged-in user:", result.user);

    if (!result.token || !result.user) {
      throw new Error(
        "Login response was incomplete. Please try again."
      );
    }

    setSession({
      token: result.token,
      user: result.user,
    });

    return result.user;
  }

  function signOut() {
    setSession(null);
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        token: session?.token ?? null,
        isAuthenticated: Boolean(session),
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
