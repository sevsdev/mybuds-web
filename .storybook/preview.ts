import type { Preview } from '@storybook/react-vite';

// Runs in the browser around every story (main.ts runs in Node, at build time).
const preview: Preview = {
  // Every component gets a generated Docs page, no opt-in per story file.
  tags: ['autodocs'],

  parameters: {
    // An accessibility violation fails the story's test (locally and in CI),
    // instead of only showing up in the Accessibility panel.
    a11y: { test: 'error' },
  },
};

export default preview;
