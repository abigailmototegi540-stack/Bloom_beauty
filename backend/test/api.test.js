import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import helmet from 'helmet';
import {createApp} from '../app.js';
test('public API contracts with mocked database', async () => {
 const calls=[];
 const db={query:async (sql,params)=>{calls.push({sql,params});return {rows:sql.includes('id=$1')?[]:[{id:'1',name:'Demo'}]};}};
 const server=createApp(express,helmet,db).listen(0,'127.0.0.1');
 await new Promise(resolve=>server.once('listening',resolve));
 const base=`http://127.0.0.1:${server.address().port}`;
 try {
  assert.equal((await fetch(base+'/api/health')).status,200);
  assert.equal((await fetch(base+'/api/ready')).status,200);
  assert.equal((await fetch(base+'/api/services')).status,200);
  assert.equal((await fetch(base+'/api/staff')).status,200);
  assert.equal((await fetch(base+'/api/services/abc')).status,400);
  assert.equal((await fetch(base+'/api/services/9223372036854775808')).status,400);
  assert.equal((await fetch(base+'/api/services/1')).status,404);
  assert.deepEqual(calls.at(-1).params,['1']);
  assert.equal((await fetch(base+'/api/customers')).status,404);
  assert.equal((await fetch(base+'/api/services',{method:'POST'})).status,404);
 } finally {await new Promise(resolve=>server.close(resolve));}
});
