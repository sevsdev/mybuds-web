import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { HealthPageView } from './HealthPageView';

// The View only renders its props, so every state is just a fake ViewModel:
// no API, no MSW, no QueryClient.
const meta = {
  title: 'Pages/Health',
  component: HealthPageView,
  args: {
    isRechecking: false,
    recheck: fn(),
  },
} satisfies Meta<typeof HealthPageView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Checking: Story = {
  args: { health: { status: 'checking' } },
};

export const Ok: Story = {
  args: { health: { status: 'ok', version: 'abc123' } },
};

export const DbDown: Story = {
  args: { health: { status: 'db-down', version: 'abc123' } },
};

export const Unreachable: Story = {
  args: { health: { status: 'unreachable' } },
};

export const Rechecking: Story = {
  args: { health: { status: 'ok', version: 'abc123' }, isRechecking: true },
};
