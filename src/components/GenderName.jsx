import React from "react";

const GenderName = ({ nickname, gender, className = "" }) => {
  // Safe fallback for old accounts before this update
  const safeGender = gender === "female" ? "female" : "male"; 

  const isFemale = safeGender === "female";
  const textColor = isFemale ? "text-pink-400" : "text-blue-400";

  return (
    <span className={`inline-flex items-center gap-1.5 font-black ${textColor} ${className}`}>
      {nickname}
      {isFemale ? (
        <svg className="w-3.5 h-3.5 opacity-80" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.25a7.5 7.5 0 00-1.5 14.85v3.65h-2.25v1.5h2.25v1.5h1.5v-1.5h2.25v-1.5h-2.25v-3.65A7.5 7.5 0 0012 2.25zM12 15.75a6 6 0 110-12 6 6 0 010 12z"/></svg>
      ) : (
        <svg className="w-3.5 h-3.5 opacity-80" fill="currentColor" viewBox="0 0 24 24"><path d="M20.25 3.75h-5.25v1.5h3.44l-4.57 4.57a7.5 7.5 0 101.06 1.06l4.57-4.57v3.44h1.5v-5.25a.75.75 0 00-.75-.75zM10.5 19.5a6 6 0 110-12 6 6 0 010 12z"/></svg>
      )}
    </span>
  );
};

export default GenderName;