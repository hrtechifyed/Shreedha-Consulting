import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const sha256 = b => createHash('sha256').update(b).digest('hex');
const decoded = Buffer.alloc(202, 0x41); // Synthetic fixture; NOT the external AER1 example.
const metadata = Buffer.alloc(330, 0x42); // Synthetic length fixture; NOT §3.1 canonical metadata.

test('synthetic decoded payload retains exact 202 bytes', () => {
  assert.equal(Buffer.from(decoded.toString('base64'), 'base64').length, 202);
});
test('LF and CRLF editor endings alter byte count and SHA-256', () => {
  const lf = Buffer.concat([decoded, Buffer.from('\n')]);
  const crlf = Buffer.concat([decoded, Buffer.from('\r\n')]);
  assert.equal(lf.length, 203);
  assert.equal(crlf.length, 204);
  assert.notEqual(sha256(decoded), sha256(lf));
  assert.notEqual(sha256(decoded), sha256(crlf));
  assert.notEqual(sha256(lf), sha256(crlf));
});
test('synthetic metadata length guard catches inserted newline', () => {
  assert.equal(metadata.length, 330);
  assert.notEqual(Buffer.concat([metadata, Buffer.from('\n')]).length, 330);
});
test('digest depends on raw decoded bytes, not base64 text', () => {
  assert.notEqual(sha256(decoded), sha256(Buffer.from(decoded.toString('base64'), 'utf8')));
});
