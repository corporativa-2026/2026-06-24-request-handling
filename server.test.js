import { startServer } from './server.js';
import { test, expect, beforeAll } from 'vitest';

// PREVISIBILIDADE
// PREDICTABILITY

beforeAll(async () => {
  await startServer(3000);
});

test('GET any path unauthenticated should fail with 401 unauthorized', async () => {
  const response = await fetch('http://localhost:3000/qualquer');
  // destructuring (desestruturação / várias variáveis a partide um único)
  const { status, statusText, headers } = response;

  expect(status).toBe(401);
  expect(statusText).toBe('Unauthorized');
  expect(headers.get('Content-Type')).toBe('text/plain; charset=utf8');

  const body = await response.text();

  expect(body).toBe('Você não está autenticado');
});


test('authorized but GET an inexistent path should fail with 404', async () => {
  const response = await fetch('http://localhost:3000/qualquer', {
    headers: {
      'Authorization': 'Bearer super-secret-token',
    },
  });
  // destructuring (desestruturação / várias variáveis a partide um único)
  const { status, statusText, headers } = response;

  expect(status).toBe(404);
  expect(statusText).toBe('Not Found');
  expect(headers.get('Content-Type')).toBe('text/plain; charset=utf8');

  const body = await response.text();

  expect(body).toBe('O recurso /qualquer não existe neste servidor');
});

test('the resource exists but the method is wrong', async () => {
  const response = await fetch('http://localhost:3000/nomes', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer super-secret-token',
    },
  });
  // destructuring (desestruturação / várias variáveis a partide um único)
  const { status, headers } = response;

  expect(status).toBe(405);
  expect(headers.get('Content-Type')).toBe('text/plain; charset=utf8');

  const body = await response.text();

  expect(body).toBe('O método POST não é aceito por este servidor');
});


test('the language is not supported', async () => {
  const response = await fetch('http://localhost:3000/nomes', {
    method: 'GET',
    headers: {
      'Authorization': 'Bearer super-secret-token',
      'Accept-Language': 'zh',
    },
  });
  // destructuring (desestruturação / várias variáveis a partide um único)
  const { status, headers } = response;

  expect(status).toBe(406);
  expect(headers.get('Content-Type')).toBe('text/plain; charset=utf8');

  const body = await response.text();

  expect(body).toBe('O idioma zh não é suportado por este servidor');
});

test('Happy path', async () => {
  const response = await fetch('http://localhost:3000/nomes', {
    method: 'GET',
    headers: {
      'Authorization': 'Bearer super-secret-token',
      'Accept-Language': 'it',
    },
  });
  // destructuring (desestruturação / várias variáveis a partide um único)
  const { status, statusText, headers } = response;

  expect(status).toBe(200);
  expect(statusText).toBe('Ok');
  expect(headers.get('Content-Type')).toBe('text/plain; charset=utf8');

  const body = await response.text();

  expect(body).toBeTruthy(body.startsWith('Sugerimos o nome '));
});
