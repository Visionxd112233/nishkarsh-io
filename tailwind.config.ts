import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#090B0E',
        gunmetal: '#11151C',
        doomsday: {
          DEFAULT: '#22C55E',
          glow: '#4ADE80',
        },
        spidey: {
          DEFAULT: '#E11D48',
          glow: '#FB7185',
        },
        arc: {
          DEFAULT: '#06B6D4',
          gold: '#F59E0B',
        },
      },
      fontFamily: {
        display: ['"Bebas Neue"', '"Space Grotesk"', 'sans-serif'],
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'comic-dark': '4px 4px 0px 0px rgba(34, 197, 94, 0.35)',
        'comic-crimson': '4px 4px 0px 0px rgba(225, 29, 72, 0.45)',
        'comic-light': '4px 4px 0px 0px rgba(15, 23, 42, 0.16)',
        'hud-emerald': '0 0 24px -6px rgba(34, 197, 94, 0.4)',
        'hud-crimson': '0 0 24px -6px rgba(225, 29, 72, 0.4)',
      },
    },
  },
  plugins: [],
};

export default config;
