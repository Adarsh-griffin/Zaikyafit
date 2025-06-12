// src/components/Loader.jsx
import React from "react";

export default function Loader() {
  return (
    <div className="text-center mt-4">
      <div className="loader mx-auto my-2 w-8 h-8 border-4 border-orange-400 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-orange-500 font-medium">Loading...</p>
    </div>
  );
}
