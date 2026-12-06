import React from "react";

export default function FilmGrain() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 bg-repeat [background-size:256px_256px] [contain:strict]"
      style={{
        backgroundImage: "url('/grain-tile.png')",
        transform: "translateZ(0)",
      }}
    />
  );
}
