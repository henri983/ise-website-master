import React from "react";
function LoadingSpinner({ label = "Chargement..." }) {
  return (
    <div className="loading">
      <div className="spinner"></div>
      <p>{label}</p>
    </div>
  );
}

export default LoadingSpinner;