/* Manual advertising uses the existing announcement engine and local audio. */
(()=>{'use strict';
let descriptions={},graph=null,transition=null,manualToken=null;
const durationCache=new Map(),durationPending=new Set(),descriptionKey='mmsRadioSpotDescriptions';
try{descriptions=JSON.parse(localStorage.getItem(descriptionKey)||'{}')||{}}catch{}
const key=x=>x.rotationKey||(x.sha256?'hash:'+x.sha256:'id:'+x.id);
function setDescriptions(value){if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).length>2000)throw Error('Descrizioni spot non valide.');const clean={};for(const [id,d]of Object.entries(value)){if(!d||typeof d.brand!=='string'||typeof d.title!=='string'||d.brand.length>100||d.title.length>180)throw Error('Nome o titolo spot non valido.');clean[id]={brand:d.brand,title:d.title}}const text=JSON.stringify(clean);if(text!==JSON.stringify(descriptions)){localStorage.setItem(descriptionKey,text);descriptions=clean;draw()}}
window.RadioAds={setDescriptions,saveDescriptions:null,importShared:null};
function audioGraph(){if(graph)return graph;const Context=window.AudioContext||window.webkitAudioContext;if(!Context)throw Error('Dissolvenza audio non disponibile in questo browser.');const context=new Context(),musicGain=context.createGain(),spotGain=context.createGain();context.createMediaElementSource(music).connect(musicGain);context.createMediaElementSource(spot).connect(spotGain);musicGain.connect(context.destination);spotGain.connect(context.destination);graph={context,musicGain,spotGain};return graph}
const nativeAnnounce=announce,nativeFinish=finish,nativeCancel=cancelAnnouncement;
const nativeComplete=completeTrack;completeTrack=function(){if(transition){deferredTrackEnd=true;return}return nativeComplete()};music.onended=completeTrack;
function resetGains(){if(!graph)return;for(const gain of [graph.musicGain,graph.spotGain]){gain.gain.cancelScheduledValues(0);gain.gain.setValueAtTime(1,graph.context.currentTime)}}
function cancelTransition(){if(!transition)return;const state=transition;transition=null;clearTimeout(state.timer);clearTimeout(state.timeout);state.cancel();spot.pause();if(state.url)URL.revokeObjectURL(state.url);resetGains()}
cancelAnnouncement=function(){cancelTransition();manualToken=null;resetGains();return nativeCancel()};
announce=function(x,options={}){if(transition&&!options.manualReady){log('Attendi: spot in preparazione.');return Promise.resolve(false)}return nativeAnnounce(x,options)};
finish=function(t,outcome){if(t===token&&busy&&manualToken===t){manualToken=null;if(graph){graph.musicGain.gain.cancelScheduledValues(0);graph.musicGain.gain.setValueAtTime(0,graph.context.currentTime);graph.musicGain.gain.linearRampToValueAtTime(1,graph.context.currentTime+.65);graph.spotGain.gain.setValueAtTime(1,graph.context.currentTime)}}const result=nativeFinish(t,outcome);draw();return result};
async function airSpot(x){
 if(busy||transition){$('ad-pad-status').textContent='Uno spot è già in preparazione o in onda.';return false}
 if(!x||!(x.file instanceof Blob)||!x.file.size){$('ad-pad-status').textContent='Lo spot non è ancora disponibile su questo dispositivo.';return false}
 if(x.shared&&(x.deleted||x.license!=='authorized'||x.cloudCategory==='sponsor')){$('ad-pad-status').textContent='Usa la Regia sponsor per questo contenuto.';return false}
 const resume=!music.paused&&!music.ended&&playing&&!paused;let state;
 try{
  if(resume){
   const g=audioGraph();g.context.resume();
   let cancelled;const cancellation=new Promise(resolve=>{cancelled=()=>resolve(false)});
   state={cancel:cancelled,url:URL.createObjectURL(x.file),timer:null,timeout:null};transition=state;
   g.spotGain.gain.setValueAtTime(0,g.context.currentTime);spot.src=state.url;spot.volume=Number($('spotVolume').value)/100;
   // Unlock this same announcement element from the user's tap before awaiting the fade.
   const prime=spot.play().then(()=>{if(transition===state)spot.pause();return true});
   const ramp=new Promise(resolve=>{state.timer=setTimeout(()=>resolve(true),700)});
   g.musicGain.gain.cancelScheduledValues(0);g.musicGain.gain.setValueAtTime(1,g.context.currentTime);g.musicGain.gain.linearRampToValueAtTime(0,g.context.currentTime+.65);
   const timeout=new Promise((_,reject)=>{state.timeout=setTimeout(()=>reject(Error('Avvio dello spot non consentito dal dispositivo.')),10000)});
   $('ad-pad-status').textContent='La musica sfuma · '+x.name;draw();
   const ready=await Promise.race([Promise.all([prime,ramp]).then(()=>true),cancellation,timeout]);
   if(!ready||transition!==state)return false;
   if(!playing||paused){cancelTransition();return false}
   clearTimeout(state.timeout);transition=null;URL.revokeObjectURL(state.url);state.url=null;
   const position=music.currentTime,trackId=tracks[current]?.id;
   g.spotGain.gain.setValueAtTime(1,g.context.currentTime);
   const result=nativeAnnounce(x,{pauseMusic:true});
   if(busy){manualToken=token;if(!announcementResume&&!music.ended)announcementResume={trackId,time:position}}
   const ok=await result;if(ok===false)resetGains();$('ad-pad-status').textContent=ok?'In onda · '+x.name:'Spot non avviato. La musica resta disponibile.';draw();return ok;
  }
  const ok=await nativeAnnounce(x,{pauseMusic:true});if(ok)manualToken=token;$('ad-pad-status').textContent=ok?'In onda · '+x.name:'Spot non avviato.';draw();return ok;
 }catch(error){if(state&&transition===state)cancelTransition();resetGains();if(resume&&playing&&!paused&&!busy)music.play().catch(()=>{});$('ad-pad-status').textContent=error.message||'Spot non avviato.';draw();return false}
}
const pad=document.createElement('section');pad.id='radio-ad-pad';pad.innerHTML='<h2>Pubblicità · Play diretto</h2><p>La musica sfuma, lo spot va in onda da solo e poi riprende la musica.</p><button id="ad-pad-add" type="button">Aggiungi pubblicità</button><div id="ad-pad-list" class="ad-pad-grid"></div><p id="ad-pad-status" role="status" aria-live="polite"></p>';
$('radio-program').before(pad);
const css=document.createElement('style');css.textContent='.ad-pad-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-top:12px}.ad-pad-card{padding:12px;border:1px solid #da69ad;border-radius:12px;background:#191321}.ad-pad-card strong,.ad-pad-card span{display:block;overflow-wrap:anywhere}.ad-pad-card button{min-height:44px;margin:6px 6px 0 0}.ad-pad-card .ad-play{background:#713758;color:white}.item[hidden]{display:none!important}#rotation-selection input[type=search]{width:100%;box-sizing:border-box}';document.head.append(css);
function getDuration(x){const known=Number(x.duration)||durationCache.get(key(x));if(known)return Math.floor(known/60)+':'+String(Math.round(known%60)).padStart(2,'0');if(!durationPending.has(key(x))){durationPending.add(key(x));const probe=new Audio(),url=URL.createObjectURL(x.file);probe.preload='metadata';probe.onloadedmetadata=()=>{if(Number.isFinite(probe.duration))durationCache.set(key(x),probe.duration);probe.removeAttribute('src');URL.revokeObjectURL(url);draw()};probe.onerror=()=>{URL.revokeObjectURL(url)};probe.src=url}return'Durata da rilevare'}
async function edit(x){const previous=descriptions[key(x)]||{},brand=prompt('Nome dell’attività',previous.brand||'');if(brand===null)return;const title=prompt('Titolo o messaggio dello spot',previous.title||x.name||'');if(title===null)return;try{const next={...descriptions,[key(x)]:{brand:brand.trim().slice(0,100),title:title.trim().slice(0,180)}};if(window.RadioAds.saveDescriptions)await window.RadioAds.saveDescriptions(next);else setDescriptions(next)}catch(error){$('ad-pad-status').textContent=error.message}}
function draw(){const list=$('ad-pad-list');if(!list)return;list.replaceChildren();const ads=spots.filter(x=>(x.role||'spot')==='spot'&&x.file instanceof Blob&&!x.deleted&&(!x.shared||x.license==='authorized'&&x.cloudCategory!=='sponsor'));for(const x of ads){const card=document.createElement('div');card.className='ad-pad-card';const d=descriptions[key(x)]||{},brand=document.createElement('strong'),title=document.createElement('span'),duration=document.createElement('small');brand.textContent=d.brand||'Attività da specificare';title.textContent=d.title||x.name;duration.textContent=getDuration(x);const play=document.createElement('button');play.type='button';play.className='ad-play';play.textContent='▶ Manda in onda';play.disabled=busy||!!transition;play.onclick=()=>airSpot(x);const modify=document.createElement('button');modify.type='button';modify.textContent='Modifica dati';modify.onclick=()=>edit(x);card.append(brand,title,duration,play,modify);list.append(card)}if(!ads.length)list.textContent='Gli spot aggiunti compariranno qui, ciascuno con il suo Play.'}
$('ad-pad-add').onclick=()=>{try{if(window.RadioAds.importShared?.())return;$('spotRole').value='spot';$('importSpot').click()}catch(error){$('ad-pad-status').textContent=error.message}};
const previousRender=render;render=function(){previousRender();draw();[...$('spotList').children].forEach((row,i)=>{const x=spots[i];if(x&&(x.role||'spot')==='spot'&&x.cloudCategory!=='sponsor'){const play=row.querySelector('button');if(play)play.onclick=()=>airSpot(x)}})};
window.RadioAds.airSpot=airSpot;window.RadioBridge.announce=(...args)=>announce(...args);render();
})();
