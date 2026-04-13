import React, { useState, useEffect } from "react";

const Timer = ({ timerEnd, onTimeUp }) => {
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (!timerEnd) return;

    const interval = setInterval(() => {
      // Convert Firestore Timestamp to milliseconds
      const endMs = timerEnd.seconds ? timerEnd.seconds * 1000 : timerEnd;
      const now = Date.now();
      const diff = Math.ceil((endMs - now) / 1000);

      if (diff <= 0) {
        setTimeLeft(0);
        clearInterval(interval);
        // Optional: Trigger parent callback when done
        if (onTimeUp) onTimeUp();
      } else {
        setTimeLeft(diff);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [timerEnd, onTimeUp]);

  // Visual Colors based on time left
  const getColor = () => {
    if (timeLeft > 10) return "black";
    if (timeLeft > 5) return "orange";
    return "red";
  };

  return (
    <div style={{ 
      fontSize: "2rem", 
      fontWeight: "bold", 
      color: getColor(),
      textAlign: "center",
      margin: "10px 0",
      fontFamily: "monospace"
    }}>
      ⏱ {timeLeft}s
    </div>
  );
};

export default Timer;