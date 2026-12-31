import http from 'k6/http';
import { check, group } from 'k6';

const ACKNOWLEDGEMENT = 'I_HAVE_AUTHORIZATION_FOR_THIS_TARGET';
const ENVIRONMENTS = ['local', 'development', 'test', 'qa', 'staging'];
const PUBLIC_HOSTS = ['fakestoreapi.com', 'awesomeqa.com'];

function reject(reason) {
  throw new Error(`k6 stopped before any request: ${reason}`);
}

export function getAuthorizedBaseUrl() {
  const baseUrl = (__ENV.K6_BASE_URL || '').trim();
  const environment = (__ENV.K6_TARGET_ENV || '').trim().toLowerCase();
  const acknowledgement = (__ENV.K6_NON_PRODUCTION_AUTHORIZATION || '').trim();
  if (!baseUrl) reject('K6_BASE_URL is required; no target default is configured');
  if (acknowledgement !== ACKNOWLEDGEMENT) {
    reject('K6_NON_PRODUCTION_AUTHORIZATION must equal the required acknowledgement');
  }
  if (!ENVIRONMENTS.includes(environment)) {
    reject('K6_TARGET_ENV must be local, development, test, qa, or staging');
  }

  const match = baseUrl.match(/^([a-z][a-z0-9+.-]*):\/\/([^/?#\s]+)\/?$/i);
  if (!match) reject('K6_BASE_URL must be an absolute HTTP(S) origin');

  const protocol = match[1].toLowerCase();
  const authority = match[2];
  if (protocol !== 'http' && protocol !== 'https') {
    reject('K6_BASE_URL must use HTTP or HTTPS');
  }
  if (authority.includes('@')) {
    reject('K6_BASE_URL must not contain embedded credentials');
  }

  const closingBracket = authority.indexOf(']');
  const hostname = (authority.startsWith('[') && closingBracket > 1
    ? authority.slice(1, closingBracket)
    : authority.split(':')[0]
  ).replace(/\.$/, '').toLowerCase();
  if (PUBLIC_HOSTS.some((host) =>
    hostname === host || hostname.endsWith(`.${host}`)
  )) {
    reject(`K6_BASE_URL must not use the public/demo host "${hostname}"`);
  }
  return baseUrl.replace(/\/+$/, '');
}

function checkJsonGet(baseUrl, path, endpoint, shapeCheck, shapeLabel) {
  group(`GET ${path}`, function () {
    const response = http.get(`${baseUrl}${path}`, {
      timeout: '5s',
      tags: { endpoint },
    });
    check(response, {
      [`GET ${path} status is 200`]: (r) => r.status === 200,
      [shapeLabel]: (r) => shapeCheck(r),
    });
  });
}

export function runReadOnlyChecks(baseUrl) {
  checkJsonGet(
    baseUrl,
    '/products',
    'products',
    (response) => {
      try {
        return Array.isArray(response.json());
      } catch (_) {
        return false;
      }
    },
    'GET /products returns a JSON array',
  );
  checkJsonGet(
    baseUrl,
    '/products/1',
    'product-1',
    (response) => {
      try {
        const body = response.json();
        return typeof body === 'object' && body !== null && !Array.isArray(body);
      } catch (_) {
        return false;
      }
    },
    'GET /products/1 returns a JSON object',
  );
}
