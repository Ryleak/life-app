import { expect, it } from 'vitest';
import { yedekGecikti } from './yedekHatirlat';

it('yedek bir haftada bir hatırlatılır', () => {
  expect(yedekGecikti(null, '2026-12-10')).toBe(true);
  expect(yedekGecikti('2026-12-04', '2026-12-10')).toBe(false);
  expect(yedekGecikti('2026-12-03', '2026-12-10')).toBe(true);
  expect(yedekGecikti('bozuk', '2026-12-10')).toBe(true);
});
