/** @type {import('tailwindcss').Config} */
const colors = require('tailwindcss/colors');

module.exports = {
  // mode: 'jit',
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}", ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {        
        ideaBg: colors.gray[50],           // Off-White for background
        ideaSurface: colors.gray[200],     // Soft Gray for surfaces
        ideaText: colors.gray[800],        // Charcoal Gray for primary text
        ideaTextLight: colors.white,       // Pure White for text on dark backgrounds
        ideaSubText: colors.gray[500],     // Muted Gray for secondary text
        ideaDarkSubText: colors.gray[700], // Dark Gray for secondary text on light backgrounds
        buttonPrimaryBg: colors.blue[700], // Slate Blue for primary buttons
        actionButtonBg: colors.yellow[400],// Golden Yellow for action buttons
        buttonSuccessBg: colors.teal[500], // Teal Green for success
        ideaDanger: colors.red[600],       // Crimson Red for error
      },
    },
  },
  plugins: [],
};
