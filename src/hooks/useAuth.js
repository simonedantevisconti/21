import { useContext } from "react";
import { AuthContext } from "../context/authContext";

export default function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth deve essere utilizzato all'interno di AuthProvider.",
    );
  }

  return context;
}
