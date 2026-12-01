import { pathToFileURL } from 'node:url';
import { startServer } from './server/http-server.mjs';

export { startServer };
export { preservesOriginal, requestWrap } from './server/providers.mjs';

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  startServer().once('listening', () => console.log('http://127.0.0.1:8787/'));
}
