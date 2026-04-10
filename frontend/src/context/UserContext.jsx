"use client";

import { createContext, useContext, useState } from "react";

const UserContext = createContext();

export function UserProvider({ children }) {
  const [role, setRole] = useState(null); // "user" | "speaker" | "admin"
  const [profile, setProfile] = useState(null);

  return (
    <UserContext.Provider
      value={{
        role,
        setRole,
        profile,
        setProfile,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

// Custom hook
export function useUser() {
  return useContext(UserContext);
}
