import http from 'k6/http';
import { check } from 'k6';

const port = Number(__ENV.SOA_GATEWAY_PORT || '9443');
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('SOA_GATEWAY_PORT must be a local TCP port');
}

export const options = {
  scenarios: {
    warmup: {
      executor: 'constant-arrival-rate',
      rate: 2,
      timeUnit: '1s',
      duration: '12s',
      preAllocatedVUs: 4,
      gracefulStop: '0s',
    },
    load: {
      executor: 'constant-arrival-rate',
      startTime: '12s',
      rate: 140,
      timeUnit: '1s',
      duration: '50s',
      preAllocatedVUs: 48,
      gracefulStop: '2s',
    },
  },
};

export default function () {
  const response = http.get(`https://localhost:${port}/api/agency/flats/1`, {
    redirects: 0,
    timeout: '2s',
  });
  check(response, {
    'agency returned its redirect': (res) => res.status === 307,
  });
}
