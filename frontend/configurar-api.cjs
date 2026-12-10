
const fs = require('node:fs');
const path = require('node:path');

const valor = process.env.WORKBOARD_API_URL;

if (!valor) {
  throw new Error('Falta configurar WORKBOARD_API_URL');
}

const url = new URL(valor.trim());

if (
  url.protocol !== 'https:' ||
  url.username ||
  url.password ||
  url.search ||
  url.hash ||
  url.pathname !== '/'
) {
  throw new Error('La API debe tener una URL HTTPS valida');
}

const environment = {
  apiUrl: url.origin,
  useApi: true,
};

const destino = path.join(
  __dirname,
  'src',
  'app',
  'core',
  'environment.ts'
);

fs.writeFileSync(
  destino,
  'export const environment = ' +
    JSON.stringify(environment, null, 2) +
    ';\n',
  'utf8'
);

console.log('API configurada:', environment.apiUrl);
