import React, { useEffect, useState } from "react";
import { Heart } from "lucide-react";

const TOTAL_HEARTS = 5;
const SEQUENCE = [1, 2, 3, 4, 5, 4, 3, 2];

/**
 * Cute line of hearts that smoothly increases and decreases in number while loading.
 */
export default function HeartLoader({ label = "Finding delicious recipes..." }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((prev) => (prev + 1) % SEQUENCE.length);
    }, 240);
    return () => clearInterval(timer);
  }, []);

  const visibleCount = SEQUENCE[step];

  return (
    <div className="heart-loader-wrap" role="status" aria-live="polite">
      <div className="heart-line" aria-hidden="true">
        {Array.from({ length: TOTAL_HEARTS }).map((_, idx) => {
          const isVisible = idx < visibleCount;
          return (
            <span
              key={idx}
              className={`heart-dot ${isVisible ? "is-visible" : "is-hidden"}`}
            >
              <Heart size={22} fill="currentColor" strokeWidth={2} />
            </span>
          );
        })}
      </div>
      <p className="heart-loader-text">{label}</p>
    </div>
  );
}
