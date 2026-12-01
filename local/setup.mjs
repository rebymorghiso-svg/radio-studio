import {mkdir,readFile,writeFile,access} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {networkInterfaces} from 'node:os';
import {randomBytes,randomUUID,X509Certificate} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root=resolve(process.env.RADIO_LOCAL_DATA||'local-private');await mkdir(root,{recursive:true});
const ip=process.env.RADIO_LOCAL_IP||Object.values(networkInterfaces()).flat().find(x=>x.family==='IPv4'&&!x.internal&&/^192\.168\.|^10\.|^172\.(1[6-9]|2\d|3[01])\./.test(x.address))?.address;
if(!ip)throw Error('Collega il PC alla rete Wi-Fi del locale prima di preparare il server');
const openssl=process.env.RADIO_OPENSSL||'C:/Program Files/Git/usr/bin/openssl.exe';
const run=(...args)=>execFileSync(openssl,args,{cwd:root,stdio:'pipe',windowsHide:true});
try{await access(join(root,'ca.key'))}catch{
 run('req','-x509','-newkey','rsa:3072','-nodes','-sha256','-days','3650','-keyout','ca.key','-out','ca.crt','-subj','/CN=MMS Radio Locale','-addext','basicConstraints=critical,CA:TRUE','-addext','keyUsage=critical,keyCertSign,cRLSign');
}
let config={};try{config=JSON.parse(await readFile(join(root,'config.json'),'utf8'))}catch{}
if(config.ip!==ip){
 run('req','-new','-newkey','rsa:2048','-nodes','-keyout','server.key','-out','server.csr','-subj','/CN=MMS Radio Locale');
 await writeFile(join(root,'server.ext'),`subjectAltName=IP:${ip},IP:127.0.0.1,DNS:localhost\nbasicConstraints=critical,CA:FALSE\nkeyUsage=critical,digitalSignature,keyEncipherment\nextendedKeyUsage=serverAuth\n`);
 run('x509','-req','-in','server.csr','-CA','ca.crt','-CAkey','ca.key','-CAcreateserial','-out','server.crt','-days','365','-sha256','-extfile','server.ext');
}
const ca=new X509Certificate(await readFile(join(root,'ca.crt')));config={...config,ip,port:19443,publicPort:19444,folder:config.folder||process.env.RADIO_MUSIC_FOLDER||'C:/Users/Thund/Documents/TWO BARLADIES RADIO',secret:config.secret||randomBytes(32).toString('hex'),fingerprint:ca.fingerprint256};
await writeFile(join(root,'config.json'),JSON.stringify(config,null,2));
const pid=randomUUID(),cid=randomUUID(),cert=ca.raw.toString('base64');
await writeFile(join(root,'radio.mobileconfig'),`<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"><plist version="1.0"><dict><key>PayloadContent</key><array><dict><key>PayloadContent</key><data>${cert}</data><key>PayloadType</key><string>com.apple.security.root</string><key>PayloadVersion</key><integer>1</integer><key>PayloadIdentifier</key><string>mms.radio.locale.certificate</string><key>PayloadUUID</key><string>${cid}</string><key>PayloadDisplayName</key><string>MMS Radio Locale</string></dict></array><key>PayloadType</key><string>Configuration</string><key>PayloadVersion</key><integer>1</integer><key>PayloadIdentifier</key><string>mms.radio.locale.profile</string><key>PayloadUUID</key><string>${pid}</string><key>PayloadDisplayName</key><string>MMS Radio Locale · solo certificato</string><key>PayloadRemovalDisallowed</key><false/></dict></plist>`);
console.log(`Configurazione pronta. Console PC: https://localhost:19443 · Certificato iPad: http://${ip}:19444 · Nessun audio modificato.`);
