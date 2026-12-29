import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {onRequest} from '../functions/api/chat.js';
const sql=new DatabaseSync(':memory:');
sql.exec(readFileSync(new URL('../schema.sql',import.meta.url),'utf8'));
const DB={prepare(query){return{bind(...args){const s=sql.prepare(query);return{first:async()=>s.get(...args)||null,all:async()=>({results:s.all(...args)}),run:async()=>{const x=s.run(...args);return{meta:{changes:Number(x.changes),last_row_id:Number(x.lastInsertRowid)}};}}}}}};
async function call(data,origin='https://loop.test'){const r=await onRequest({request:new Request('https://loop.test/api/chat',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(data)}),env:{DB}});return {status:r.status,...await r.json()};}
const a='a'.repeat(64),b='b'.repeat(64);
test('two independent guests share a room, messages persist, duplicates prevented, and invite isolation holds',async()=>{const r=await call({action:'create',client:a,title:'Friends'});assert.equal(r.status,201);const id=r.room.id;const j=await call({action:'join',client:b,room:id});assert.equal(j.room.title,'Friends');assert.notEqual(j.me,r.me);const message={action:'send',client:a,room:id,name:'Rina',body:'Hello 👋',nonce:'123456789-abcdef'};assert.equal((await call(message)).status,201);assert.equal((await call(message)).status,200);const s=await call({action:'sync',client:b,room:id});assert.equal(s.messages.length,1);assert.equal(s.messages[0].body,'Hello 👋');assert.equal(s.messages[0].author_id,r.me);assert.equal('nonce' in s.messages[0],false);assert.equal((await call({action:'send',client:b,room:id,name:'Friend',body:'Hi!',nonce:'abcdef-123456789'})).status,201);const newer=await call({action:'sync',client:a,room:id,after:s.messages[0].id});assert.equal(newer.messages.length,1);assert.equal(newer.messages[0].author_name,'Friend');assert.equal((await call({action:'sync',client:b,room:'c'.repeat(64)})).status,404);assert.equal((await call({action:'sync',client:b,room:id},'https://elsewhere.test')).status,403);});
