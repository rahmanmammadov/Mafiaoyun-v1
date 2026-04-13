import React, { useState } from "react";
import { useTheme } from "../contexts/ThemeContext";

const ThemeSwitcher = () => {
  const { theme, switchTheme, THEMES } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const getLabel = (t) => {
    switch(t) {
      case THEMES.DEFAULT: return "🛡️ Bold";
      case THEMES.NEON: return "👾 Neon";
      case THEMES.BRUTALIST: return "🏗️ Brutal";
      case THEMES.GLASS: return "💎 Glass";
      default: return "Theme";
    }
  };

  return (
    <div className="absolute top-4 right-4 z-50">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="card-base px-4 py-2 text-xs font-bold uppercase tracking-widest hover:brightness-110"
      >
        {getLabel(theme)}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-40 card-base flex flex-col p-2 gap-1 animate-fade">
          {Object.values(THEMES).map((t) => (
            <button
              key={t}
              onClick={() => {
                switchTheme(t);
                setIsOpen(false);
              }}
              className={`text-left px-3 py-2 rounded text-sm font-bold transition-colors ${
                theme === t ? "bg-[var(--primary)] text-white" : "hover:bg-[var(--bg-main)]"
              }`}
            >
              {getLabel(t)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ThemeSwitcher;