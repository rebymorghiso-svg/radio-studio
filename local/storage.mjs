import {DatabaseSync} from 'node:sqlite';
import {mkdir,readFile,writeFile,rename,rm,stat,open} from 'node:fs/promises';
import {createReadStream,createWriteStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {Readable} from 'node:stream';
import {join} from 'node:path';
import {createHash,randomUUID} from 'node:crypto';

export class Storage{
 constructor(path){this.db=new DatabaseSync(path);this.db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY,v TEXT NOT NULL)');this.depth=0}
 async get(k){const r=this.db.prepare('SELECT v FROM kv WHERE k=?').get(k);return r?JSON.parse(r.v):undefined}
 async put(k,v){if(typeof k==='object'){for(const [a,b]of Object.entries(k))await this.put(a,b);return}this.db.prepare('INSERT INTO kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').run(k,JSON.stringify(v))}
 async delete(k){if(Array.isArray(k)){for(const x of k)await this.delete(x);return}this.db.prepare('DELETE FROM kv WHERE k=?').run(k)}
 async list({prefix='',startAfter='',start='',end='\uffff',limit=2000}={}){return new Map(this.db.prepare('SELECT k,v FROM kv WHERE k>=? AND k<? AND k>? ORDER BY k LIMIT ?').all(start>prefix?start:prefix,end<prefix+'\uffff'?end:prefix+'\uffff',startAfter,limit).map(r=>[r.k,JSON.parse(r.v)]))}
 async transaction(fn){if(this.depth)return fn(this);this.db.exec('BEGIN IMMEDIATE');this.depth++;try{const x=await fn(this);this.db.exec('COMMIT');return x}catch(e){this.db.exec('ROLLBACK');throw e}finally{this.depth--}}
 close(){this.db.close()}
}
export function digestShim(){if(crypto.DigestStream)return;crypto.DigestStream=class extends WritableStream{constructor(){const h=createHash('sha256');let resolve,reject;const digest=new Promise((a,b)=>{resolve=a;reject=b});super({write:b=>h.update(b),close:()=>{const b=h.digest();resolve(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))},abort:reject});this.digest=digest}}}
export class AudioStore{
 constructor(root,storage){this.root=root;this.storage=storage}
 key(k){if(!/^audio\/[a-f0-9]{64}$/.test(k))throw Error('Percorso audio non valido');return k.slice(6)}
 dir(k,id){this.key(k);if(!/^[a-f0-9-]{36}$/.test(id))throw Error('Upload non valido');return join(this.root,'parts',id)}
 async createMultipartUpload(k){this.key(k);const id=randomUUID();await mkdir(this.dir(k,id),{recursive:true});return{uploadId:id}}
 resumeMultipartUpload(k,id){const dir=this.dir(k,id);return{
  uploadPart:async(n,b)=>{if(!Number.isInteger(n)||n<1||n>64)throw Error('Parte non valida');await writeFile(join(dir,String(n)),new Uint8Array(b));return{partNumber:n,etag:createHash('sha256').update(new Uint8Array(b)).digest('hex')}},
  complete:async(parts)=>{await mkdir(join(this.root,'audio'),{recursive:true});const target=join(this.root,k),tmp=target+'.tmp-'+id;const out=createWriteStream(tmp,{flags:'wx'});try{for(const p of parts){const buf=await readFile(join(dir,String(p.partNumber)));if(createHash('sha256').update(buf).digest('hex')!==p.etag)throw Error('Parte corrotta');if(!out.write(buf))await new Promise(r=>out.once('drain',r))}out.end();await new Promise((a,b)=>{out.on('finish',a);out.on('error',b)});await rename(tmp,target);await rm(dir,{recursive:true,force:true})}catch(e){out.destroy();await rm(tmp,{force:true});throw e}},
  abort:()=>rm(dir,{recursive:true,force:true})}}
 async get(k,options){const id=this.key(k),ref=await this.storage.get('local-ref:'+id);let path=join(this.root,k),size;
  try{if(ref){const s=await stat(ref.path);if(s.size!==ref.size||s.mtimeMs!==ref.mtimeMs)throw Error('Originale modificato: aggiorna la cartella sul PC');path=ref.path;size=s.size}else size=(await stat(path)).size}catch(e){if(e.code==='ENOENT')return null;throw e}
  const r=options?.range;return{size,body:Readable.toWeb(createReadStream(path,r?{start:r.offset,end:Math.min(size-1,r.offset+r.length-1)}:{}))}}
 async delete(k){this.key(k);await this.storage.delete('local-ref:'+k.slice(6));await rm(join(this.root,k),{force:true})}
}
export async function inspectFile(path){const s=await stat(path),h=createHash('sha256');let first;for await(const b of createReadStream(path)){if(!first)first=b.subarray(0,32);h.update(b)}return{size:s.size,mtimeMs:s.mtimeMs,hash:h.digest('hex'),first}}
