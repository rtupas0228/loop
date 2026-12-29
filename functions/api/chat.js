const headers = { 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff' };
const reply = (data, status=200) => new Response(JSON.stringify(data), { status, headers });
const fail = (error,status=400) => reply({error},status);
const validToken = x => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x);
const token = () => Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
const hash = async x => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),n=>n.toString(16).padStart(2,'0')).join('');
const clean = (v,n) => typeof v==='string' ? v.trim().slice(0,n) : '';
const number = x => Number.isSafeInteger(x) && x>=0 ? x : 0;
export async function onRequest({request,env}) {
  if(request.method !== 'POST') return fail('Use POST.',405);
  const origin=request.headers.get('Origin');
  if(origin && origin!==new URL(request.url).origin) return fail('Invalid origin.',403);
  if(!env.DB) return fail('Database not connected. Add the DB binding in Cloudflare Pages.',503);
  let data;
  try { const raw=await request.text(); if(raw.length>16000) return fail('Request too large.',413); data=JSON.parse(raw); } catch { return fail('Invalid JSON.'); }
  if(!data || !validToken(data.client)) return fail('Invalid visitor key.');
  const db=env.DB;
  try {
    const author=await hash(data.client);
    if(data.action==='create') {
      const title=clean(data.title,60); if(!title) return fail('Enter a chat name.');
      const id=token(), now=Date.now();
      await db.prepare('INSERT INTO rooms(id,title,created_at) VALUES(?,?,?)').bind(id,title,now).run();
      return reply({room:{id,title,created_at:now},me:author},201);
    }
    if(!validToken(data.room)) return fail('Invalid invite link.');
    const room=await db.prepare('SELECT id,title,created_at FROM rooms WHERE id=?').bind(data.room).first();
    if(!room) return fail('This chat does not exist.',404);
    if(data.action==='join') return reply({room,me:author});
    if(data.action==='sync') {
      let query, args;
      if(number(data.before)) {query='SELECT * FROM messages WHERE room_id=? AND id<? ORDER BY id DESC LIMIT 101';args=[room.id,data.before];}
      else if(number(data.after)) {query='SELECT * FROM messages WHERE room_id=? AND id>? ORDER BY id ASC LIMIT 101';args=[room.id,data.after];}
      else {query='SELECT * FROM messages WHERE room_id=? ORDER BY id DESC LIMIT 101';args=[room.id];}
      const {results}=await db.prepare(query).bind(...args).all();
      const more=results.length>100;
      const messages=results.slice(0,100); if(!number(data.after)||number(data.before)) messages.reverse();
      return reply({room,me:author,messages:messages.map(({room_id,nonce,...m})=>m),more});
    }
    if(data.action==='send') {
      const name=clean(data.name,32),body=clean(data.body,2000),nonce=clean(data.nonce,64);
      if(!name || !body || !/^[a-zA-Z0-9-]{10,64}$/.test(nonce)) return fail('Enter a name and message.');
      if(typeof data.body!=='string'||data.body.length>2000) return fail('Messages are limited to 2,000 characters.');
      const existing=await db.prepare('SELECT id FROM messages WHERE room_id=? AND author_id=? AND nonce=?').bind(room.id,author,nonce).first();
      if(existing) return reply({ok:true,id:existing.id});
      const out=await db.prepare(`INSERT OR IGNORE INTO messages(room_id,author_id,author_name,body,created_at,nonce)
        SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM messages WHERE room_id=? AND author_id=? AND created_at>?)<20`).bind(room.id,author,name,body,Date.now(),nonce,room.id,author,Date.now()-60000).run();
      if(!out.meta.changes) { const retry=await db.prepare('SELECT id FROM messages WHERE room_id=? AND author_id=? AND nonce=?').bind(room.id,author,nonce).first(); if(retry)return reply({ok:true,id:retry.id}); return fail('Please wait a moment before sending more messages.',429); }
      return reply({ok:true,id:out.meta.last_row_id},201);
    }
    return fail('Unknown action.');
  } catch(e) { console.error('Chat database operation failed',e?.message); return fail('Chat service is unavailable. Check that schema.sql has been applied to D1.',503); }
}
