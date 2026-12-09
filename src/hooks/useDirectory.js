import { useEffect, useState } from "react";
import api from "../services/api";

// List of active people in the workspace (used for the "Assign to" dropdown).
export default function useDirectory(enabled = true) {
  const [people, setPeople] = useState([]);
  useEffect(() => {
    if (!enabled) return;
    api.get("/users/directory").then((res) => setPeople(res.data.users)).catch(() => {});
  }, [enabled]);
  return people;
}
