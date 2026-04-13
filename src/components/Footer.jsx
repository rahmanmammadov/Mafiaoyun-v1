// src/components/Footer.jsx
import React from "react";

const Footer = () => {
  return (
    <footer className="w-full py-6 mt-auto text-center z-50 shrink-0">
      <div className="inline-block px-4 py-2 rounded-full border border-transparent hover:border-[var(--border-color)] transition-all duration-500">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 hover:opacity-100 transition-opacity duration-300 cursor-default" style={{ color: "var(--text-muted)" }}>
          © 2026 Built by Rahman M.
        </p>
      </div>
    </footer>
  );
};

export default Footer;