import React from "react";
import { LoaderCircle } from "lucide-react";

export default function LoadingState({ message = "Loading..." }) {
  return (
    <div className="loading-state">
      <LoaderCircle size={22} className="spinner-icon" />
      <span>{message}</span>
    </div>
  );
}
