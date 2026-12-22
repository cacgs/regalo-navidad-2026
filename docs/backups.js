// Portable game progress. Delivery state, the backup history and app secrets stay out of the file.
const backups=(()=>{
 const version=1,game='NavidadFC-2026',maxBytes=512*1024;
 const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const int=(v,limit)=>Number.isSafeInteger(v)&&v>=0&&v<=limit;
 const isMap=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 function check(ok){if(!ok)throw new Error('invalid progress')}
 function fields(o,required,optional=[]){
   check(isMap(o)&&required.every(k=>has(o,k))&&Object.keys(o).every(k=>required.includes(k)||optional.includes(k)))
 }
 function list(a,max,test,unique=true){
   check(Array.isArray(a)&&a.length<=max&&a.every(test)&&(!unique||new Set(a).size===a.length))
 }
 function counts(map,valid,limit){
   check(isMap(map)&&Object.keys(map).every(k=>valid(k)&&int(map[k],limit)))
 }
 const isGame=k=>titles.some((_,i)=>String(i)===k);
 const isRecord=id=>typeof id==='string'&&recordBook.byId.has(id);
 function validPair(pair){
   if(typeof pair!=='string')return false;
   const match=/^([a-z]+\d+):(\d{1,2})-(\d{1,2})$/.exec(pair);
   if(!match)return false;
   const g=recordBook.groups.find(g=>g.key===match[1]),i=+match[2],j=+match[3];
   return g&&i<j&&j<g.ids.length&&pair===g.key+':'+i+'-'+j&&
     recordBook.byId.get(g.ids[i]).value!==recordBook.byId.get(g.ids[j]).value
 }
 function validRound(id,r,valid){
   if(r===null)return;
   const records=id===6;
   fields(r,['questions','index','right'],records?[]:['points']);
   const questions=r.questions;
   check(Array.isArray(questions)&&questions.length>0&&int(r.index,questions.length-1));
   check(records?questions.length===10:questions.length<=(id===1?5:6));
   let right=0,points=0;
   questions.forEach((q,i)=>{
     let hit=false;
     if(records){
       fields(q,['target','base','pair','retry'],['more','fresh','badge']);
       const a=recordBook.byId.get(q.target),b=recordBook.byId.get(q.base);
       check(a&&b&&a.group===b.group&&a.value!==b.value&&typeof q.retry==='boolean');
       const x=a.group.ids.indexOf(a.id),y=a.group.ids.indexOf(b.id);
       check(q.pair===a.group.key+':'+Math.min(x,y)+'-'+Math.max(x,y));
       check(!has(q,'badge')||typeof q.badge==='boolean');
       if(has(q,'more')){
         check(typeof q.more==='boolean');hit=q.more===(a.value>b.value)
       }
     }else{
       fields(q,['answer','options','clues'],['chosen','fresh']);
       list(q.options,4,valid);
       check(q.options.length===4&&q.options.includes(q.answer)&&int(q.clues,id===1?4:1)&&q.clues>0);
       if(has(q,'chosen')){
         check(q.chosen===null||q.options.includes(q.chosen));hit=q.chosen===q.answer;
         if(hit&&id===1)points+=20-4*(q.clues-1)
       }
     }
     if(i!==r.index)check(has(q,records?'more':'chosen')===(i<r.index));
     if(has(q,'fresh'))check(hit&&q.fresh===true);
     if(hit)right++;
   });
   check(right===r.right&&(records||r.points===points))
 }
 function validate(s){
   fields(s,['name','read','scores','played','won','kickHistory','collections']);
   check(typeof s.name==='string'&&s.name.trim()&&s.name.length<=18&&!/[\u0000-\u001f]/.test(s.name));
   check(typeof s.won==='boolean');
   list(s.read,episodes.length,n=>int(n,episodes.length-1));
   counts(s.scores,isGame,100);counts(s.played,isGame,Number.MAX_SAFE_INTEGER);
   list(s.kickHistory,8,n=>int(n,2),false);
   fields(s.collections,[],['1','3','6']);
   for(const [key,b] of Object.entries(s.collections)){
     const id=Number(key),size=id===1?playerPool.length:id===3?venues.length:recordBook.entries.length;
     const valid=id===6?isRecord:n=>int(n,size-1);
     fields(b,['owned','pending','round'],id===6?['tries','seen','alternate']:['last']);
     list(b.owned,size,valid);list(b.pending,id===6?0:size,valid);
     if(has(b,'last'))check(valid(b.last));
     if(has(b,'tries'))counts(b.tries,isRecord,Number.MAX_SAFE_INTEGER);
     if(has(b,'seen'))list(b.seen,5000,validPair);
     if(has(b,'alternate'))check(typeof b.alternate==='boolean');
     validRound(id,b.round,valid);
   }
   return s
 }
 function progress(s){
   const {name,read,scores,played,won,kickHistory=[],collections={}}=s;
   return validate({name,read,scores,played,won,kickHistory,collections})
 }
 function encode(s,created){
   return JSON.stringify({game,version,created,progress:progress(s)})
 }
 function decode(text){
   check(typeof text==='string'&&text.length<=maxBytes);
   const payload=JSON.parse(text);
   fields(payload,['game','version','created','progress']);
   check(payload.game===game&&payload.version===version&&int(payload.created,8640000000000000));
   validate(payload.progress);
   return payload
 }
 const union=(a,b)=>[...new Set([...a,...b])];
 function maxima(a,b){
   const out={...a};
   for(const [key,n] of Object.entries(b))out[key]=Math.max(out[key]||0,n);
   return out
 }
 function combine(current,incoming){
   const a=progress(current),b=validate(incoming);
   const collections={...a.collections};
   for(const [id,other] of Object.entries(b.collections)){
     const here=collections[id];
     if(!here){collections[id]=other;continue}
     // Keep the deck and question together. A local game in progress wins a conflict.
     const useOther=!here.round&&((other.round&&(b.played[id]||0)>=(a.played[id]||0))||
       (!other.round&&(b.played[id]||0)>(a.played[id]||0)));
     const merged={...(useOther?other:here),owned:union(here.owned,other.owned)};
     if(id==='6'){
       merged.seen=union(here.seen||[],other.seen||[]);
       merged.tries=maxima(here.tries||{},other.tries||{})
     }
     collections[id]=merged
   }
   return validate({name:a.name===defaultName?b.name:a.name,read:union(a.read,b.read),
     won:a.won||b.won,played:maxima(a.played,b.played),scores:maxima(a.scores,b.scores),
     kickHistory:a.kickHistory.length?a.kickHistory:b.kickHistory,collections})
 }
 function dateLabel(t){
   return new Date(t).toLocaleString('es-CO',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})
 }
 function lastCopy(){
   let time;
   try{time=Number(localStorage.getItem(saveKey+':lastExport'))}catch{}
   return time?'Última descarga solicitada · '+dateLabel(time):'Aún no has solicitado una copia en este navegador.'
 }
 function panel(){
   return `<section class="savePanel" id="progressTools">
     ${headline('Mi progreso','star')}
     <p class="saveStatus">${storageOk?'El progreso se guarda en este navegador.':'No se pudo guardar en este navegador. Descarga una copia antes de salir.'}</p>
     <p>Si vas a cambiar de navegador o de celular, guarda una copia y ábrela con «Restaurar progreso» en el otro.</p>
     <div class="saveActions"><button class="primary" data-backup="save">Guardar progreso</button>
     <button class="alt" data-backup="load">Restaurar progreso</button></div>
     <input id="loadProgress" type="file" accept=".json,application/json" hidden>
     <div id="copyDate">${lastCopy()}</div>
     <div id="backupNotice" role="status"></div>
     ${state.beforeRestore?'<button class="link" data-backup="undo">Deshacer la última combinación</button><small>Disponible hasta que vuelvas a jugar o guardes otro avance.</small>':''}
   </section>`
 }
 function notice(message){const el=$('#backupNotice');if(el)el.textContent=message}
 function download(){
   try{
     const time=Date.now(),date=new Date(time);
     const data=new Blob([encode(state,time)],{type:'application/json'});
     const link=document.createElement('a');
     const stamp=new Date(time-date.getTimezoneOffset()*60000).toISOString().slice(0,19).replace('T','-').replaceAll(':','');
     link.download='NavidadFC-'+stamp+'.json';link.href=URL.createObjectURL(data);
     try{document.body.append(link);link.click()}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000)}
     try{localStorage.setItem(saveKey+':lastExport',String(time));$('#copyDate').textContent=lastCopy()}catch{}
     notice('Revisa tus descargas y conserva el archivo .json.')
   }catch{notice('No se pudo crear la copia. Tu progreso sigue igual.')}
 }
 function summary(s){
   return [xp(s),...['1','3','6'].map(id=>s.collections[id]?.owned.length||0),s.read.length,awards(s).filter(a=>a[0]).length]
 }
 function apply(next,baseline,undo=false){
   // Write the new state and its one-step undo snapshot together. A failed
   // localStorage write cannot leave a partially merged save.
   if(baseline!==lastStored||localStorage.getItem(saveKey)!==baseline)throw new Error('stale');
   const result={...state,...validate(next)};
   if(undo)delete result.beforeRestore;
   else if(JSON.stringify(next)!==JSON.stringify(progress(state)))result.beforeRestore=progress(state);
   const raw=JSON.stringify(result);
   localStorage.setItem(saveKey,raw);
   lastStored=raw;state=result;storageOk=true;
   shelfPage[1]=shelfPage[3]=0;points()
 }
 function preview(payload){
   const undo=!payload,local=progress(state),copy=undo?validate(state.beforeRestore):payload.progress;
   const next=undo?copy:combine(local,copy),baseline=lastStored;
   const cols=undo?[local,next]:[local,copy,next],totals=cols.map(summary);
   const labels=['XP','Jugadores','Estadios','Récords','Informes','Logros'];
   const conflicts=!undo&&[1,3,6].some(id=>local.collections[id]?.round&&copy.collections[id]?.round);
   const prompt=undo?'Volverás al progreso que tenías justo antes de combinar las dos partidas.':
    'Conservas tus colecciones y tus mejores resultados. Los puntos no se suman dos veces.';
   openBox(`<div class="pad backupPreview"><small>${undo?'Mi progreso':'Copia del '+dateLabel(payload.created)}</small>
     <h2 id="modalTitle">${undo?'¿Deshacer la combinación?':'Restaurar progreso'}</h2>
     <table><thead><tr><th scope="col">Progreso</th><th scope="col">Actual</th>${undo?'':'<th scope="col">Copia</th>'}<th scope="col">Final</th></tr></thead>
     <tbody>${labels.map((label,i)=>'<tr><th scope="row">'+label+'</th>'+totals.map(col=>'<td>'+col[i]+'</td>').join('')+'</tr>').join('')}</tbody></table>
     <p>${prompt}</p>${conflicts?'<p>Si hay dos partidas en curso del mismo juego, se conserva la de este navegador.</p>':''}
     <div id="restoreError" role="alert"></div>
     <button id="confirmProgress" class="primary wide">${undo?'Deshacer':'Combinar progresos'}</button>
     <button class="alt wide" data-close>Cancelar</button></div>`);
   const btn=$('#confirmProgress');
   btn.onclick=()=>{
     if(btn.disabled||!btn.isConnected)return;
     btn.disabled=true;
     try{apply(next,baseline,undo)}
     catch(err){
       $('#restoreError').textContent=err.message==='stale'?'El progreso cambió en otra pestaña. Vuelve a abrir el juego antes de restaurar.':
         'No se pudo guardar. Revisa el espacio disponible y los permisos del navegador. Tu progreso sigue igual.';
       btn.disabled=false;return
     }
     modal.close();toast(undo?'Se recuperó el progreso anterior.':'¡Progreso combinado!')
   }
 }
 function action(type){
   if(type==='save')return download();
   if(type==='undo'){
     try{preview(null)}catch{notice('No se pudo abrir la copia anterior. Tu progreso sigue igual.')}
     return
   }
   const input=$('#loadProgress');
   input.value='';
   input.onchange=async()=>{
     const file=input.files[0];if(!file)return;
     try{
       check(file.size>0&&file.size<=maxBytes);
       const payload=decode(await file.text());
       if(input.isConnected&&!modal.open)preview(payload)
     }catch{notice('La copia no es válida para esta edición de Navidad FC. No se cambió tu progreso.')}
   };
   input.click()
 }
 return {panel,action,encode,decode,combine,apply,summary}
})();
