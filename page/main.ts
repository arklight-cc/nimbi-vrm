/**
 * The page a body shows in (a window of the desktop, or a browser source of streaming software):
 *   index.html?body=<settings file>#token=<the window token>
 * The settings default to body.json next to the page; the model path in them is from the settings file.
 * The token is after # so it is never sent to the server or kept in its log.
 */
import { Body, parseConfig, type ClientStatus } from '@arklight/nimbi-body';
import { createVrmEngine } from '../src/engine.ts';

const note = document.getElementById('note')!;
const say = (s: string) => {
  note.textContent = s;
  note.hidden = !s;
};

async function main() {
  const settingsUrl = new URL(new URLSearchParams(location.search).get('body') ?? 'body.json', location.href);
  const token = new URLSearchParams(location.hash.slice(1)).get('token') ?? '';
  if (!token) return say('no token: open this page with #token=... after the address');
  const res = await fetch(settingsUrl);
  if (!res.ok) return say(`cannot read the settings (${settingsUrl.pathname}: ${res.status})`);
  const cfg = parseConfig(await res.json());
  if (cfg.engine !== 'vrm') return say(`these settings are for the ${cfg.engine} engine, not vrm`);
  cfg.model = new URL(cfg.model, settingsUrl).href;
  const engine = createVrmEngine(document.getElementById('body') as HTMLCanvasElement);
  const status: Record<ClientStatus, string> = { connecting: 'connecting...', connected: '', refused: 'the window refused this token', closed: '' };
  const body = new Body(cfg, engine, { token, onStatus: (s, why) => say(s === 'refused' && why ? `refused: ${why}` : status[s]) });
  await body.start();
  // for the settings: which expressions this model has
  console.info(`expressions of this model: ${engine.expressions().join(', ')}`);
}

main().catch((e: unknown) => say(e instanceof Error ? e.message : String(e)));
