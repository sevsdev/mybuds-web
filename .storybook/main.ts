import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  // Stories live next to their component (co-location), anywhere under src/.
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  // Builds with Vite and reuses vite.config.ts (React plugin, CSS Modules).
  framework: '@storybook/react-vite',
};

export default config;
