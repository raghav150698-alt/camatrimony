import {test} from 'node:test';
import assert from 'node:assert/strict';
import {maintenanceResponse, MAINTENANCE_MESSAGE} from '../infra/maintenance.mjs';
const request=path=>new Request('https://example.test'+path);
test('maintenance blocks only login and signup entry points before auth scripts load',async()=>{
  for(const path of ['/login','/login/','/%6cogin','/register','/signup','/sign-up','/login?_rsc=fixture']){
    const response=maintenanceResponse(request(path),{MAINTENANCE_MODE:'true'},'web');
    assert.equal(response.status,500,path);assert.match(await response.text(),new RegExp(MAINTENANCE_MESSAGE));
    assert.match(response.headers.get('cache-control'),/no-store/);
    assert.doesNotMatch(await maintenanceResponse(request(path),{MAINTENANCE_MODE:'true'},'web').text(),/<script|recaptcha|firebase/i);
  }
});
test('administrator sign-in is paused without blocking dashboard rendering or assets',()=>{
  assert.equal(maintenanceResponse(request('/login'),{MAINTENANCE_MODE:'true'},'admin').status,500);
  for(const path of ['/','/users','/settings','/_next/static/chunk.js'])assert.equal(maintenanceResponse(request(path),{MAINTENANCE_MODE:'true'},'admin'),null);
});
test('public website and assets remain available; switch restores normal handling',()=>{
  for(const path of ['/','/about','/dashboard','/profile/123','/chat','/settings','/plans','/privacy-policy','/robots.txt','/_next/static/app.js','/logo.png'])assert.equal(maintenanceResponse(request(path),{MAINTENANCE_MODE:'true'},'web'),null);
  for(const scope of ['web','admin'])assert.equal(maintenanceResponse(request('/login'),{MAINTENANCE_MODE:'false'},scope),null);
});
