import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isEmail, isMobile, isStrong, isUsername, isTaken, photoIssue, DEMO_PASSWORD } from '../src/auth';
test('email validates trimmed content and rejects missing domain', () => {
  assert.equal(isEmail(' aanya@example.com '),true);
  for (const value of ['aanya.kapoor','a@b','@example.com','a@b@c.com','a b@c.com']) assert.equal(isEmail(value),false);
});
test('accepts ten digit mobile numbers with common separators', () => {
  assert.equal(isMobile('98765 43210'),true);
  assert.equal(isMobile('98765-43210'),true);
  assert.equal(isMobile('987654321'),false);
});
test('require at least eight characters, a letter, digit and symbol for signup', () => {
  for (const value of ['weak123','ABCDEFG!', '1111111!', 'a1!']) assert.equal(isStrong(value),false);
  assert.equal(isStrong(DEMO_PASSWORD),true);
});
test('validates username, accepted suggestions and reserved names', () => {
  assert.equal(isUsername('aanya.kapoor'),true);
  assert.equal(isUsername('foo_bar'),true);
  assert.equal(isUsername('-bad'),false);
  assert.equal(isUsername('ab'),false);
  assert.equal(isTaken('Aanya'),true);
  assert.equal(isTaken('aanya.kapoor'),false);
});
test('allow only PNG or JPEG smaller than 5 MB', () => {
  assert.equal(photoIssue({type:'image/png',size:4_999_999}),'');
  assert.match(photoIssue({type:'image/jpeg',size:5_000_000}),/large/);
  assert.match(photoIssue({type:'image/svg+xml',size:10}),/PNG or JPG/);
});
