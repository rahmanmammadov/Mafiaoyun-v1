import React, { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext();

export const THEMES = {
  DEFAULT: "default",      // Bold, Premium, Dark
  NEON: "neon",            // Cyberpunk, Glowing
  BRUTALIST: "brutalist",  // High Contrast, Thick Borders
  GLASS: "glass",          // Blur, Gradient, Modern
};

export const ThemeProvider = ({ children }) => {
  // Load from local storage or default to 'default'
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("app-theme") || THEMES.DEFAULT;
  });

  useEffect(() => {
    // Apply theme to HTML tag
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("app-theme", theme);
  }, [theme]);

  const switchTheme = (newTheme) => {
    setTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, switchTheme, THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);