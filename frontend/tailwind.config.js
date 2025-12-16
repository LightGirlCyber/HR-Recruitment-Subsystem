// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        // OPTION 1: Inter - Clean, modern, professional
        inter: ['Inter', 'sans-serif'],
        
        // OPTION 2: Poppins - Friendly, geometric, contemporary
        poppins: ['Poppins', 'sans-serif'],
        
        // OPTION 3: Roboto - Google's classic, highly readable
        roboto: ['Roboto', 'sans-serif'],
        
        // OPTION 4: Montserrat - Bold, strong headlines
        montserrat: ['Montserrat', 'sans-serif'],
        
        // OPTION 5: Lato - Professional, elegant
        lato: ['Lato', 'sans-serif'],
        
        // OPTION 6: Open Sans - Neutral, versatile
        opensans: ['Open Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
}