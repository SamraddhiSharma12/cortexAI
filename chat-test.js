
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 5,
  duration: '30s',
};

export default function () {
  const response = http.get(
    'http://localhost:8000/api/chat/get-conversations',
    {
      headers: {
        Cookie: `session=${__ENV.SESSION_COOKIE}`,
      },
    }
  );

  check(response, {
    'status is 200': (r) => r.status === 200,
    'conversations returned as array': (r) =>
      Array.isArray(r.json()),
  });

  sleep(1);
}
