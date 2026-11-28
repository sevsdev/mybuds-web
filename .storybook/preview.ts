import type { Preview } from '@storybook/react-vite';

// Runs in the browser around every story (main.ts runs in Node, at build time).
const preview: Preview = {
  // Every component gets a generated Docs page, no opt-in per story file.
  tags: ['autodocs'],
};

export default preview;
