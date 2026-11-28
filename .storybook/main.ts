import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  // Stories live next to their component (co-location), anywhere under src/.
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: [
    // Docs page per component, props table generated from its TS types.
    '@storybook/addon-docs',
    // Runs axe-core on every story and lists accessibility violations.
    '@storybook/addon-a11y',
    // "Run tests" button in the Storybook UI, backed by the storybook
    // project in vite.config.ts.
    '@storybook/addon-vitest',
  ],
  // Builds with Vite and reuses vite.config.ts (React plugin, CSS Modules).
  framework: '@storybook/react-vite',
};

export default config;
