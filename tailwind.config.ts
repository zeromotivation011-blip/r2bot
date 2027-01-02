import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';
import colors from 'tailwindcss/colors';

// The site is light. Simulators, the kids' world and other "screens" sit in a
// .dark-zone. Every colour below is a variable with two values, so one class
// name (text-gray-300, border-white/10) reads correctly in both.
const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] as const;
type Scale = Record<(typeof STEPS)[number], string>;
const HUES = ['cyan', 'emerald', 'green', 'red', 'blue', 'violet', 'purple', 'yellow', 'pink', 'orange', 'sky', 'rose', 'teal', 'indigo', 'fuchsia', 'lime'] as const;
const GREYS = ['gray', 'zinc', 'slate', 'neutral', 'stone'] as const;

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(' ');
const greyLight: Scale = { '50': '#12171E', '100': '#171C23', '200': '#262D36', '300': '#3A434E', '400': '#55606D', '500': '#66717E', '600': '#697583', '700': '#CDD4DB', '800': '#DFE4E9', '900': '#FFFFFF', '950': '#F4F6F8' };
const amberDark: Scale = { '50': '#FFF4EC', '100': '#FFE6D4', '200': '#FFC9A8', '300': '#FFA878', '400': '#FF8A4C', '500': '#FC6818', '600': '#E5550A', '700': '#B8420A', '800': '#8F3308', '900': '#6B2A07', '950': '#3D1704' };
const amberLight: Scale = { '50': '#3D1704', '100': '#6B2A07', '200': '#8F3308', '300': '#A83706', '400': '#BF3A05', '500': '#CB3B03', '600': '#B23403', '700': '#FFB48E', '800': '#FFD9C4', '900': '#FFEDE3', '950': '#FFF6F1' };
const light: Record<string, string> = { '--c-white': '18 23 30' };
const dark: Record<string, string> = { '--c-white': '255 255 255' };
const palette: Record<string, Record<string, string>> = {};
const add = (name: string, l: Scale, d: Scale) => {
  palette[name] = {};
  for (const s of STEPS) { light[`--c-${name}-${s}`] = rgb(l[s]); dark[`--c-${name}-${s}`] = rgb(d[s]); palette[name][s] = `rgb(var(--c-${name}-${s}) / <alpha-value>)`; }
};
for (const g of GREYS) add(g, greyLight, colors[g] as Scale);
for (const h of HUES) {
  const c = colors[h] as Scale;
  // Light text on dark (200 to 400) becomes dark text on light (900 to 700).
  add(h, { '50': c['950'], '100': c['900'], '200': c['900'], '300': c['800'], '400': c['700'], '500': c['600'], '600': c['700'], '700': c['300'], '800': c['200'], '900': c['100'], '950': c['50'] }, c);
}
add('amber', amberLight, amberDark);

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ...palette,
        white: 'rgb(var(--c-white) / <alpha-value>)',
        /** White in both themes, for words on a filled button or a photo. */
        paper: '#FFFFFF',
        void: 'var(--void)',
        ink: 'var(--ink)',
        'ink-2': 'var(--ink-2)',
        mist: 'var(--mist)',
        muted: 'var(--muted)',
        cyan: { ...palette.cyan, DEFAULT: 'var(--cyan)', bright: 'var(--cyan-bright)' },
        purple: { ...palette.purple, DEFAULT: 'var(--purple)' },
        amber: { ...palette.amber, DEFAULT: 'var(--amber)' },
        green: { ...palette.green, DEFAULT: 'var(--green)' },
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        body: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
    },
  },
  plugins: [plugin(({ addBase }) => { addBase({ ':root': light, '.dark-zone': dark }); })],
};

export default config;
