import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: "var(--card)",
        "card-foreground": "var(--card-foreground)",
        border: "var(--border)",
        input: "var(--input)",
        primary: {
          DEFAULT: "#0095f6",
          hover: "#1877f2",
          dark: "#0074cc",
        },
        nova: {
          pink: "#E1306C",
          purple: "#833AB4",
          orange: "#F77737",
          yellow: "#FCAF45",
          red: "#FD1D1D",
        },
      },
      backgroundImage: {
        "nova-gradient": "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
        "nova-story": "linear-gradient(45deg, #FCAF45, #F77737, #FD1D1D, #E1306C, #833AB4)",
      },
      keyframes: {
        pulseLike: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.3)' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      },
      animation: {
        'like-bounce': 'pulseLike 0.3s ease-in-out',
        'fade-in': 'fadeIn 0.2s ease-out forwards',
      }
    },
  },
  plugins: [],
};
export default config;
