// Intentionally read-only. Does not create accounts, buckets, subscriptions or deployments.
import fs from 'node:fs';
const config=JSON.parse(fs.readFileSync(new URL('./wrangler.jsonc',import.meta.url),'utf8'));
const account=process.env.RADIO_ACCOUNT_ID,forbidden=['a3e4dcb4786776e4295cbb1be1bd53b4','4de059','ee2d1ab200da448f1d05e5e339a6b504'];
if(!/^[a-f0-9]{32}$/.test(account||'')||forbidden.some(id=>account.startsWith(id)))throw Error('Indicare un account dedicato alla radio, diverso dagli altri programmi.');
if(process.env.RADIO_COSTS_APPROVED!=='yes'||process.env.RADIO_PUBLICATION_APPROVED!=='yes')throw Error('Attivazione cloud e pubblicazione non autorizzate. Nessuna risorsa creata.');
if(config.vars.DEPLOY_APPROVED!=='true')throw Error('Backend mantenuto disattivato. Configurare dopo verifica account, quote e autorizzazione.');
console.log('Precontrollo completato. Questo script non esegue il deploy e non attiva servizi.');
