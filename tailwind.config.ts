import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#06080D',
          900: '#090B10',
          850: '#0D1119',
        },
      },
      fontFamily: {
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'monospace'],
      },
      backgroundImage: {
        'emerald-cyan': 'linear-gradient(135deg, #10B981 0%, #06B6D4 55%, #3B82F6 100%)',
      },
      boxShadow: {
        'emerald-glow': '0 0 40px -10px rgba(16, 185, 129, 0.35)',
        'cyan-glow': '0 0 40px -10px rgba(6, 182, 212, 0.35)',
      },
    },
  },
  plugins: [],
};

export default config;
