import Flipper from './Flipper';
import { tokens } from './tokens';

// ============================================================
// STORYBOOK STORY — Flipper
// ============================================================

// Sample spark data — 7 days
const defaultSparkData = [
  { views: 42, questions: 18, logins: 30 },
  { views: 55, questions: 22, logins: 34 },
  { views: 38, questions: 10, logins: 28 },
  { views: 70, questions: 30, logins: 41 },
  { views: 63, questions: 25, logins: 38 },
  { views: 80, questions: 35, logins: 50 },
  { views: 74, questions: 28, logins: 45 },
];

// Sample bidder list — 10 entries
const defaultBidders = [
  { name: 'Apex Ventures',     score: 94, trend: 'up',   delta: '6'  },
  { name: 'Team Rocket',       score: 88, trend: 'up',   delta: '8'  },
  { name: 'Blue Horizon',      score: 82, trend: 'up',   delta: '3'  },
  { name: 'Northern Capital',  score: 76, trend: 'down', delta: '4'  },
  { name: 'Ironwood Partners', score: 71, trend: 'up',   delta: '2'  },
  { name: 'Delta Group',       score: 65, trend: 'down', delta: '7'  },
  { name: 'Meridian Trust',    score: 58, trend: 'up',   delta: '1'  },
  { name: 'Summit Equity',     score: 52, trend: 'down', delta: '5'  },
  { name: 'Focal Point',       score: 44, trend: 'up',   delta: '9'  },
  { name: 'Trident Holdings',  score: 37, trend: 'down', delta: '3'  },
];

// ---- Story metadata ----
const meta = {
  title: 'Components/Flipper',
  component: Flipper,
  parameters: {
    layout: 'centered',
    backgrounds: {
      // Storybook toolbar background options
      default: 'canvas',
      values: [
        { name: 'canvas',    value: tokens.color.canvas    },
        { name: 'white',     value: '#FFFFFF'              },
        { name: 'dark',      value: tokens.color.cosmicNoir },
      ],
    },
    docs: {
      description: {
        component: `
**Flipper** is a dual-sided deal-room card component.

- **Single click** to select a card (highlights border)
- **Second click** to flip to the back face
- Use the \`mode\` prop or the Storybook toolbar to switch light / dark theme
- Edit \`tokens.js\` to restyle the entire component system-wide

### States
| State    | How triggered                     |
|----------|-----------------------------------|
| hover    | Mouse over / keyboard focus       |
| selected | First click                       |
| flipped  | Click when already selected       |
        `,
      },
    },
  },
  argTypes: {
    mode: {
      control: { type: 'radio' },
      options: ['light', 'dark'],
      description: 'Light or dark theme',
      table: {
        defaultValue: { summary: 'light' },
      },
    },
    sparkData: {
      control: false,
      description: 'Array of 7 objects with { views, questions, logins }',
    },
    bidders: {
      control: false,
      description: 'Array of bidder objects with { name, score, trend, delta }',
    },
  },
};

export default meta;

// ============================================================
// STORIES
// ============================================================

// Default args shared across stories
const defaultArgs = {
  sparkData: defaultSparkData,
  bidders:   defaultBidders,
};

// ---- Light Mode ----
export const LightMode = {
  args: {
    ...defaultArgs,
    mode: 'light',
  },
  parameters: {
    backgrounds: { default: 'canvas' },
    docs: {
      description: { story: 'Card on the brand canvas background in light mode. Click once to select, again to flip.' },
    },
  },
};

// ---- Dark Mode ----
export const DarkMode = {
  args: {
    ...defaultArgs,
    mode: 'dark',
  },
  parameters: {
    backgrounds: { default: 'dark' },
    docs: {
      description: { story: 'Dark mode variant — drop onto a dark background.' },
    },
  },
};

// ---- Side by side: both modes ----
export const BothModes = {
  render: (args) => (
    <div style={{
      display: 'flex',
      flexWrap: 'wrap',
      background: tokens.color.canvas,
      minHeight: '100vh',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px',
      gap: '0',
    }}>
      <Flipper {...args} mode="light" />
      <Flipper {...args} mode="dark" />
    </div>
  ),
  args: defaultArgs,
  parameters: {
    layout: 'fullscreen',
    backgrounds: { default: 'canvas' },
    docs: {
      description: { story: 'Both themes side-by-side for visual QA.' },
    },
  },
};

// ---- With custom spark data ----
export const HighActivity = {
  args: {
    mode: 'light',
    sparkData: [
      { views: 120, questions: 80, logins: 90 },
      { views: 140, questions: 95, logins: 100 },
      { views: 110, questions: 70, logins: 85 },
      { views: 160, questions: 110, logins: 115 },
      { views: 175, questions: 120, logins: 130 },
      { views: 190, questions: 135, logins: 145 },
      { views: 180, questions: 125, logins: 140 },
    ],
    bidders: defaultBidders,
  },
  parameters: {
    backgrounds: { default: 'canvas' },
    docs: {
      description: { story: 'High-traffic deal — note how sparklines scale to data.' },
    },
  },
};
