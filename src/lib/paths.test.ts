import { isFilipinoPath, plainPath } from './paths';

it.each([
  ['/fil', true, '/'],
  ['/fil/help', true, '/help'],
  ['/', false, '/'],
  ['/help', false, '/help'],
  ['/files', false, '/files'],
])('%s', (path, filipino, plain) => {
  expect(isFilipinoPath(path)).toBe(filipino);
  expect(plainPath(path)).toBe(plain);
});
