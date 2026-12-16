/* Shared selection metadata, device-local listening history. Audio is never copied or deleted. */
(()=>{'use strict';
const selectionKey='mmsRadioMusicSelection';let pausedKeys=new Set(),selectedKeys=new Set(),saving=false;
try{const value=JSON.parse(localStorage.getItem(selectionKey)||'{}');if(Array.isArray(value.paused))pausedKeys=new Set(value.paused.filter(k=>typeof k==='string'))}catch{}
const originalPriority=priorityConfig;
priorityConfig=()=>({...originalPriority(),enabled:false});
normalTrack=x=>usableTrack(x)&&(!x.storyOnly||Number.isInteger(x.decade))&&!pausedKeys.has(musicKey(x));
musicPool=()=>tracks.filter(normalTrack);
rememberPriority=()=>{};ensureMainFirstDefault=()=>{};
renderPriority=()=>{$('legacyMusicFolders').hidden=true;$('priorityState').textContent='Un solo giro per tutti i brani attivi, senza priorità della selezione iniziale.'};
rememberMusic=x=>{
 if(!normalTrack(x))return;
 const key=musicKey(x),eligible=[...new Set(tracks.filter(normalTrack).map(musicKey))];
 if(eligible.length&&eligible.every(k=>musicCycle.includes(k)))musicCycle=musicCycle.filter(k=>!eligible.includes(k));
 if(!musicCycle.includes(key))musicCycle.push(key);
 musicHistory=musicHistory.filter(k=>k!==key);musicHistory.push(key);
 try{localStorage.setItem('mmsRadioMusicCycle',JSON.stringify(musicCycle));localStorage.setItem('mmsRadioMusicHistory',JSON.stringify(musicHistory))}catch{}
};
chooseNextMusic=(from=current)=>{
 const unique=new Map();tracks.forEach((x,i)=>{if(normalTrack(x)&&!unique.has(musicKey(x)))unique.set(musicKey(x),i)});
 const all=[...unique],unheard=all.filter(([key])=>!musicCycle.includes(key));
 let candidates=unheard.length?unheard:all.filter(([key])=>all.length===1||key!==musicKey(tracks[from]));
 if(!candidates.length)return -1;
 if($('shuffle').checked)return candidates[Math.floor(Math.random()*candidates.length)][1];
 const after=candidates.find(([,index])=>index>from);return(after||candidates[0])[1];
};
function selection(){return{paused:[...pausedKeys].sort()}}
function applySelection(value){
 if(!value||!Array.isArray(value.paused)||value.paused.length>2000||value.paused.some(k=>typeof k!=='string'||k.length>200))throw Error('Selezione musicale non valida.');
 const next=JSON.stringify({paused:[...new Set(value.paused)].sort()});if(next===JSON.stringify(selection()))return;
 // Persist first: a storage error must not silently change the active selection.
 localStorage.setItem(selectionKey,next);pausedKeys=new Set(value.paused);clearUpcoming();prepareUpcoming();render();
}
window.RadioRotation={getSelection:selection,setSelection:applySelection,key:musicKey,save:null};
async function setPaused(keys,paused){
 if(saving||!keys.length)return;
 const next=new Set(pausedKeys);for(const key of keys)if(paused)next.add(key);else next.delete(key);
 saving=true;drawControls();try{const value={paused:[...next].sort()};if(window.RadioRotation.save)await window.RadioRotation.save(value);else applySelection(value);selectedKeys.clear();$('rotation-selection-status').textContent='Selezione salvata. Il brano in corso può terminare; la nuova scelta vale dai successivi.'}catch(error){$('rotation-selection-status').textContent=error.message||'Selezione non salvata. Nessun file eliminato.'}finally{saving=false;render()}
}
// UI
const oldRender=render;
const panel=document.createElement('div');panel.id='rotation-selection';
panel.innerHTML='<h3>La selezione in onda</h3><p>I nuovi brani entrano attivi. Metti in pausa i vecchi senza cancellarli. Il giro continua anche dopo una riapertura.</p><input id="rotation-search" type="search" placeholder="Cerca titolo o artista" aria-label="Cerca nella selezione"><select id="rotation-filter" aria-label="Mostra brani"><option value="all">Tutto l’archivio</option><option value="active">In rotazione</option><option value="paused">In pausa</option></select><div class="row"><button id="rotation-select-visible" type="button">Seleziona visibili</button><button id="rotation-pause-selected" type="button">Pausa selezionati</button><button id="rotation-enable-selected" type="button">Attiva selezionati</button><button id="rotation-pause-all" type="button">Pausa tutti</button><button id="rotation-enable-all" type="button">Attiva tutti</button></div><p id="rotation-selection-status" role="status" aria-live="polite"></p>';
$('musicList').before(panel);
const priority=$('musicMode').closest('details');if(priority)priority.hidden=true;
function visibleRows(){const q=$('rotation-search').value.trim().toLocaleLowerCase(),filter=$('rotation-filter').value;return availableMusicRows().filter(({track})=>(!q||String(track.name).toLocaleLowerCase().includes(q))&&(filter==='all'||(filter==='paused')===pausedKeys.has(musicKey(track))))}
function drawControls(){for(const id of ['rotation-pause-selected','rotation-enable-selected','rotation-pause-all','rotation-enable-all','rotation-select-visible'])$(id).disabled=saving;const count=$('rotation-count');if(count)count.textContent=tracks.filter(normalTrack).length+' brani attivi · '+selectedKeys.size+' selezionati'}
function decorate(){
 const visible=new Set(visibleRows().map(({track})=>musicKey(track)));const rows=availableMusicRows();
 [...$('musicList').children].forEach((row,i)=>{const entry=rows[i];if(!entry)return;const x=entry.track,key=musicKey(x),paused=pausedKeys.has(key);row.dataset.rotationKey=key;row.hidden=!visible.has(key);
  const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=selectedKeys.has(key);check.setAttribute('aria-label','Seleziona '+x.name);check.onchange=()=>{if(check.checked)selectedKeys.add(key);else selectedKeys.delete(key);drawControls()};label.append(check);row.prepend(label);
  const state=document.createElement('small');state.textContent=paused?' · In pausa':' · In rotazione';row.querySelector('span')?.append(state);
  const b=document.createElement('button');b.type='button';b.textContent=paused?'Riattiva':'Metti in pausa';b.disabled=saving;b.onclick=()=>setPaused([key],!paused);row.querySelector('.row')?.append(b);
 });
 drawControls();
}
const count=document.createElement('p');count.id='rotation-count';panel.prepend(count);
function filterRows(){const visible=new Set(visibleRows().map(({track})=>musicKey(track)));for(const row of $('musicList').children)row.hidden=!visible.has(row.dataset.rotationKey)}
$('rotation-search').oninput=filterRows;$('rotation-filter').onchange=filterRows;
$('rotation-select-visible').onclick=()=>{const keys=visibleRows().map(({track})=>musicKey(track)),all=keys.every(k=>selectedKeys.has(k));for(const key of keys)if(all)selectedKeys.delete(key);else selectedKeys.add(key);render()};
$('rotation-pause-selected').onclick=()=>setPaused([...selectedKeys],true);$('rotation-enable-selected').onclick=()=>setPaused([...selectedKeys],false);
$('rotation-pause-all').onclick=()=>{if(confirm('Mettere in pausa tutti i brani? Restano nell’archivio e il brano in corso può terminare.'))setPaused(availableMusicRows().map(({track})=>musicKey(track)),true)};
$('rotation-enable-all').onclick=()=>setPaused(availableMusicRows().map(({track})=>musicKey(track)),false);
render=function(){oldRender();decorate();renderPriority()};render();
window.RadioLibraryReady?.then(()=>render());
})();
