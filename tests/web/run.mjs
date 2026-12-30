// Runs the browser tests: starts a web server of its own, waits for the app to
// build, runs every *.test.mjs file here, then stops the server.
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const port = process.env.TEST_PORT ?? '8090'; // not 8081, so a running dev server is left alone
const baseUrl = `http://localhost:${port}`;
const START_TIMEOUT_MS = 180000;

let serverLog = '';
const server = spawn(
  process.execPath,
  [join(root, 'node_modules', 'expo', 'bin', 'cli'), 'start', '--web', '--port', port],
  // Places responses are mocked, so a dummy key is enough and the real one is never used.
  { cwd: root, env: { ...process.env, CI: '1', EXPO_PUBLIC_GOOGLE_PLACES_API_KEY: 'test-key' } }
);
server.stdout.on('data', (chunk) => (serverLog += chunk));
server.stderr.on('data', (chunk) => (serverLog += chunk));
process.on('exit', () => server.kill());
process.on('SIGINT', () => process.exit(130));

// The first request triggers the build. Doing it here keeps that wait out of
// the tests' own time limits.
async function waitForApp() {
  const deadline = Date.now() + START_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error('The web server stopped before it was ready.');
    const html = await fetch(baseUrl).then((r) => r.text()).catch(() => '');
    const script = html.match(/src="([^"]*bundle[^"]*)"/)?.[1].replaceAll('&amp;', '&');
    if (script) {
      const bundle = await fetch(new URL(script, baseUrl));
      if (!bundle.ok) throw new Error(`The app did not build (status ${bundle.status}).`);
      await bundle.arrayBuffer();
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error('The web server took too long to start.');
}

try {
  console.log('building the app for web...');
  await waitForApp();
} catch (error) {
  console.error(`${error.message}\n\n${serverLog}`);
  process.exit(1);
}

const files = readdirSync(here).filter((name) => name.endsWith('.test.mjs')).map((name) => join(here, name));
const tests = spawn(process.execPath, ['--test', '--test-reporter=spec', ...files], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, TEST_BASE_URL: baseUrl },
});
tests.on('exit', (code) => process.exit(code ?? 1));
