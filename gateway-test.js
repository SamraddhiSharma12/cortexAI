
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '30s', target: 20 },
    { duration: '30s', target: 30 },
    { duration: '30s', target: 50 },
    { duration: '30s', target: 0 },
  ],
};

export default function () {
  const response = http.get('http://localhost:8000/');

  check(response, {
    'status is 200': (r) => r.status === 200,
    'correct gateway response': (r) =>
      r.json('message') === 'hello from gateway v5',
  });
}

// import http from 'k6/http';
// import { check, sleep } from 'k6';

// export const options = {
//   vus: 10,
//   duration: '30s',
// };

// export default function () {
//   const response = http.get('http://localhost:8000/');

//   check(response, {
//     'status is 200': (r) => r.status === 200,
//     'correct gateway response': (r) =>
//       r.json('message') === 'hello from gateway v5',
//   });
// //waiting time
//   //sleep(1);
// }
