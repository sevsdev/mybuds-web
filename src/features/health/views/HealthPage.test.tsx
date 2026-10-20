import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '../../../test/render';
import { server } from '../../../test/server';
import { HealthPage } from './HealthPage';

const HEALTH_URL = '/api/v1/health';

describe('HealthPage', () => {
  it('shows API ok · DB ok and the deployed version', async () => {
    server.use(
      http.get(HEALTH_URL, () =>
        HttpResponse.json({ api: 'ok', db: 'ok', version: 'abc123' }),
      ),
    );

    renderWithProviders(<HealthPage />);

    expect(await screen.findByText('API ok · DB ok')).toBeInTheDocument();
    expect(screen.getByText('version abc123')).toBeInTheDocument();
  });

  // Guards: treating the 503 as a generic failure would blame the API
  // when only the database is down.
  it('reads the 503 body and reports the database as down', async () => {
    server.use(
      http.get(HEALTH_URL, () =>
        HttpResponse.json(
          { api: 'ok', db: 'down', version: 'abc123' },
          { status: 503 },
        ),
      ),
    );

    renderWithProviders(<HealthPage />);

    expect(await screen.findByText('API ok · DB down')).toBeInTheDocument();
  });

  it('reports the API as unreachable on a network error', async () => {
    server.use(http.get(HEALTH_URL, () => HttpResponse.error()));

    renderWithProviders(<HealthPage />);

    expect(await screen.findByText('API unreachable')).toBeInTheDocument();
  });

  // Guards: a proxy/edge error page (e.g. 502 HTML) must not be parsed as health.
  it('reports the API as unreachable on an unexpected status', async () => {
    server.use(
      http.get(
        HEALTH_URL,
        () => new HttpResponse('Bad Gateway', { status: 502 }),
      ),
    );

    renderWithProviders(<HealthPage />);

    expect(await screen.findByText('API unreachable')).toBeInTheDocument();
  });

  it('checks again on demand and shows the new result', async () => {
    let dbUp = false;
    server.use(
      http.get(HEALTH_URL, () =>
        HttpResponse.json(
          { api: 'ok', db: dbUp ? 'ok' : 'down', version: 'abc123' },
          { status: dbUp ? 200 : 503 },
        ),
      ),
    );
    renderWithProviders(<HealthPage />);
    await screen.findByText('API ok · DB down');

    dbUp = true;
    await userEvent.click(screen.getByRole('button', { name: 'Check again' }));

    expect(await screen.findByText('API ok · DB ok')).toBeInTheDocument();
  });
});
