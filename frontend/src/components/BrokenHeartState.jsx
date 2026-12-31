import React from "react";

export default function BrokenHeartState({ detail }) {
  return (
    <div className="broken-heart-state" role="alert">
      <svg
        width="74"
        height="74"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M32 54.5C32 54.5 9 40.2 9 23.3C9 15.6 15 10 22.1 10C26.4 10 30.1 12.2 32 15.5C33.9 12.2 37.6 10 41.9 10C49 10 55 15.6 55 23.3C55 40.2 32 54.5 32 54.5Z"
          fill="#E37383"
          fillOpacity="0.22"
          stroke="#B83D55"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M32 16L27.5 25.5L35 31.5L29 41L33 52"
          stroke="#B83D55"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <h2 className="broken-heart-title">Something went wrong</h2>
      {detail ? <p className="broken-heart-sub">{detail}</p> : null}
    </div>
  );
}
