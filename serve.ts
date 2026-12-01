import { createServer } from 'node:http';
import { readFile } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('./game/', import.meta.url)));
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};
createServer((request, response) => {
  let pathname: string;
  try {
    pathname = decodeURIComponent(new URL(request.url || '/', 'http://localhost').pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }
  const path = resolve(root, pathname === '/' ? 'index.html' : '.' + pathname);
  const type = types[extname(path)];
  if (!path.startsWith(root + sep) || !type || path.includes('\0')) {
    response.writeHead(404).end();
    return;
  }
  readFile(path, (error, data) => {
    if (error) response.writeHead(404).end();
    else response.writeHead(200, { 'Content-Type': type }).end(data);
  });
}).listen(8080, 'localhost', () => console.log('PETRICHOR is at http://localhost:8080'));
