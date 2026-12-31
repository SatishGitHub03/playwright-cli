import { sleep } from 'k6';
import { getAuthorizedBaseUrl, runReadOnlyChecks } from './lib.js';

const profiles = {
  smoke: {
    startVUs: 1,
    stages: [
      { duration: '10s', target: 1 },
      { duration: '20s', target: 1 },
    ],
    gracefulRampDown: '5s',
  },
  load: {
    startVUs: 1,
    stages: [
      { duration: '30s', target: 1 },
      { duration: '30s', target: 3 },
      { duration: '30s', target: 5 },
      { duration: '30s', target: 5 },
      { duration: '30s', target: 1 },
    ],
    gracefulRampDown: '10s',
  },
  stress: {
    startVUs: 1,
    stages: [
      { duration: '20s', target: 1 },
      { duration: '30s', target: 5 },
      { duration: '45s', target: 10 },
      { duration: '30s', target: 5 },
      { duration: '25s', target: 1 },
    ],
    gracefulRampDown: '10s',
  },
};

const profile = (__ENV.K6_PROFILE || '').trim().toLowerCase();
if (!profiles[profile]) {
  throw new Error('Set K6_PROFILE to smoke, load, or stress');
}

export const options = {
  scenarios: {
    [profile === 'stress' ? 'controlled_stress' : profile]: {
      executor: 'ramping-vus',
      ...profiles[profile],
    },
  },
};

const baseUrl = getAuthorizedBaseUrl();

export default function () {
  runReadOnlyChecks(baseUrl);
  sleep(1);
}
