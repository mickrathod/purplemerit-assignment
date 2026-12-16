import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POST } from '../app/api/auth/route';

const mockPost = (body: unknown) => POST(new Request('http://localhost/api/auth', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
}));

test('demo login acknowledges only the fixed scenario and disables caching', async () => {
  const response = await mockPost({demo:true,action:'login'});
  assert.equal(response.status,200);
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.deepEqual(await response.json(),{ok:true,action:'login'});
});
test('demo endpoint rejects extra fields and unsupported actions', async () => {
  for (const body of [{demo:true,action:'login',password:'example'}, {demo:true,action:'unknown'}, {demo:false,action:'reset'}, null]) {
    assert.equal((await mockPost(body)).status,400);
  }
});
