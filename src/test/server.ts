import { setupServer } from 'msw/node';

/** A fake API at the network level: tests add handlers with server.use(). */
export const server = setupServer();
