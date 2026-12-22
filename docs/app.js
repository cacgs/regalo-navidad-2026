const $=q=>document.querySelector(q),app=$('#app'),modal=$('#modal'),inside=$('#contents');
const tabs={inicio:'Inicio',viaje:'El viaje',juegos:'Juegos',album:'Mi álbum'};
const dateOf=i=>i<1?'Previa':i<=7?(24+i)+' dic':(i-7)+' ene';
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const current=(now=Date.now())=>clamp(1+Math.floor((now-Date.UTC(2026,11,25,5))/86400000),0,14);
const defaultName='Jorge Andrés';
let day=current(),tab='inicio',saveKey='navidadFC26',state={read:[],scores:{},played:{},name:defaultName,won:false};
let lastStored=null,storageOk=true;
try{lastStored=localStorage.getItem(saveKey);Object.assign(state,JSON.parse(lastStored||'{}'))}catch{storageOk=false}
if(!state.name||/^(?:el\s+)?10$/i.test(state.name))state.name=defaultName;
const esc=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let timer,ac,music,enabled=false,stopGame=()=>{};
function toast(s){$('#toast').textContent=s;$('#toast').className='show';clearTimeout(timer);timer=setTimeout(()=>$('#toast').className='',3200)}
function save(){
 delete state.beforeRestore;
 try{
   const raw=JSON.stringify(state);localStorage.setItem(saveKey,raw);lastStored=raw;storageOk=true
 }catch{storageOk=false;toast('El navegador no pudo guardar el avance.')}
 points()
}
const xp=(s=state)=>s.read.length*20+Object.values(s.scores).reduce((a,b)=>a+b,0);
function points(){$('#points').innerHTML=sprite('star')+xp()+' XP'}
function beep(n=660,t=.1,delay=0,vol=.04){
 if(!enabled)return;
 let o=ac.createOscillator(),g=ac.createGain(),start=ac.currentTime+delay;
 o.type='triangle';o.frequency.value=n;g.gain.setValueAtTime(vol,start);g.gain.exponentialRampToValueAtTime(.0001,start+t);
 o.connect(g).connect(ac.destination);o.start(start);o.stop(start+t)
}
function fanfare(){[392,523,659,784,1046].forEach((f,i)=>beep(f,.4,i*.085,.12))}
function sound(){
 $('#volume').innerHTML=icon(enabled?'on':'off');$('#volume').setAttribute('aria-label',(enabled?'Desactivar':'Activar')+' música y efectos');
}
$('#volume').onclick=()=>{
 ac??=new AudioContext();ac.resume();enabled=!enabled;sound();clearInterval(music);
 if(!enabled)return;
 let i=0,notes=[659,659,659,0,659,659,659,0,659,784,523,587,659,0,0,0,698,698,698,698,698,659,659,659,659,587,587,659,587,0,784,0];
 music=setInterval(()=>{let n=notes[i++%notes.length];if(n&&!document.hidden)beep(n,.35,0,.03)},270)
};
$('.brand').innerHTML=sprite('logo')+word('NAVIDAD')+word('FC','yellow');
$('.close').innerHTML=icon('close');sound();points();
function openBox(html,cl=''){
 stopGame();stopGame=()=>{};inside.innerHTML=html;modal.className=cl;
 if(!modal.open)modal.showModal();modal.scrollTop=0;$('.close').focus({preventScroll:true})
}
modal.onclose=()=>{stopGame();stopGame=()=>{};inside.innerHTML='';render()};
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()};
function img(kind,i){
 if(kind==='games'&&i>=8)return img('story',i-1);
 if(kind==='story'&&i>=6){kind='january';i-=6}
 if(kind==='story'&&i==='transfers')return '<div class="art transfers" role="img" aria-label="Contrato de fichaje, cartas de jugadores y monedas de oro"></div>';
 return `<div class="art ${kind}" data-panel="${i}"><div style="--x:${i%2*100}%;--y:${Math.floor(i/2)*(kind==='games'?100/3:50)}%"></div></div>`
}
function tiles(n=titles.length){
 const ids=titles.map((_,i)=>i).sort((a,b)=>opens[a]-opens[b]);
 const today=episodes[day][2];
 if(n<titles.length)ids.unshift(...ids.splice(ids.indexOf(today),1));
 return `<div class="tiles">${ids.slice(0,n).map(i=>{
 const title=titles[i];
 const locked=opens[i]>day,resume=state.collections?.[i]?.round;
 return `<button class="tile ${locked?'locked':''}" data-game="${i}" aria-label="${title} · ${locked?dateOf(opens[i]):resume?'Continuar':'Jugar'}">
 ${img('games',i)}
 <span class="tag">${locked?sprite('lock')+dateOf(opens[i]):resume?'Continuar':state.played[i]?sprite('star')+(state.scores[i]||0)+' XP':'<i></i> Jugar'}</span>
 <b>${title}</b></button>`}).join('')}</div>`}
const headline=(s,ico)=>`<h2>${sprite(ico)}${s}</h2>`;
function home(){
 let [p,,g,title,status]=episodes[day];
 return `<section class="hero">
 <div class="flakes" aria-hidden="true">${Array.from({length:42},(_,i)=>`<i style="left:${i*37%100}%;animation-delay:-${i*.71}s;animation-duration:${5+i%6}s"></i>`).join('')}</div>
 <div class="copy">
 <div class="over"><span>${day?'Día '+day+' de 14':'Pretemporada'}</span>${day?dateOf(day):'25 dic – 7 ene'}</div>
 <h1>${word('OPERACIÓN')}${word('NAVIDAD','yellow')}</h1>
 <p>${state.delivered?'¡Entrega confirmada! La Copa Navidad sigue abierta para ti.':day?title+'. '+(day===14?'La entrega sigue en juego.':'Hay noticias de Papá Noel.'):'Sigue el viaje de tu regalo hasta Ibagué y juega un reto de fútbol cada día.'}</p>
 <div class="actions"><button class="primary" data-report="${day}">${icon('mail')}${day?'Ver informe':'Ver convocatoria'}</button><button class="alt" data-tab="viaje">${icon('viaje')}Ver mapa</button></div></div></section>
 <section class="strip">
 <div>${sprite('pin')}<div><small>Ubicación</small><strong>${places[p]}</strong></div></div>
 <div class="progress"><div><small>Progreso del viaje</small><b>${day} / 14 días</b></div><div class="track">${Array.from({length:14},(_,i)=>'<i class="'+(i<day?'done':'')+'"></i>').join('')}</div></div>
 <div>${sprite('gift')}<div>${state.delivered?'<small>Entrega</small><strong>Confirmada</strong>':'<small>Llegada estimada</small><strong>7 de enero</strong>'}</div></div></section>
 <div class="section">${headline('Retos de fútbol','pad')}<button class="link" data-tab="juegos">Ver los ${titles.length} juegos</button></div>
 ${tiles(4)}
 <div class="section">${headline('Informe del día','box')}</div>
 <button class="panel today" data-report="${day}">${img('story',episodes[day][1])}<span><small>${status}</small><b>${title}</b>${episodes[day][5].split('\n')[0]}</span></button>`
}
const coords=[[49,14],[90,37],[77,46],[70,55],[48,60],[15,84]];
function journey(){
 let p=episodes[day][0],route=coords.map(([x,y])=>x+','+y*.667);
 return `<div class="section">${headline('El viaje','pin')}<b class="yellow">${day} / 14 días</b></div>
 <div class="map"><svg viewBox="0 0 100 66.7"><polyline points="${route.join(' ')}"/><polyline class="traveled" points="${route.slice(0,p+1).join(' ')}"/></svg>
 ${coords.map(([x,y],i)=>`<button aria-label="${places[i]}" class="stop ${p===i?'here':''}" style="left:${x}%;top:${y}%" data-place="${i}">${i===p?sprite('pin'):i+1}</button>`).join('')}</div>
 <div class="panel" id="location">${locationText(p)}</div>
 <p>Ruta planeada por los duendes. La llegada se estima para el 7 de enero y puede cambiar.</p>
 <div class="section">${headline('Archivo de informes','box')}</div><p>Un informe nuevo a medianoche, hora de Colombia. Puedes volver a los anteriores cuando quieras.</p>
 <div class="archive">${episodes.map(([place,,,title],i)=>`<button class="panel" data-report="${i}" ${day<i?'disabled':''}><small>${dateOf(i)}</small><b>${day<i?'Informe reservado':title}</b>${day<i?sprite('lock'):icon(state.read.includes(i)?'check':'mail')}</button>`).join('')}</div>`
}
function locationText(p){
 const ids=episodes.map((ep,i)=>ep[0]===p?i:-1).filter(i=>i>=0),latest=ids.filter(i=>i<=day).pop();
 return `<strong>${places[p]} · ${dateOf(ids[0])}</strong> ${latest===undefined?'Próxima parada':`<button class="link" data-report="${latest}">${episodes[latest][3]}</button>`}`
}
function report(i){
 if(i>day)return;
 const [p,pic,g,title,status,body]=episodes[i];
 if(!state.read.includes(i)){state.read.push(i);save();toast('+20 XP · Informe leído')}
 openBox(`${img('story',pic)}<div class="pad"><small>${dateOf(i)} · ${places[p]} · ${status}</small><h2 id="modalTitle">${title}</h2>
 ${body.split('\n').map(s=>'<p>'+s+'</p>').join('')}<b>— Papá Noel</b>
 <hr><small>Reto del día</small><button class="primary wide" data-game="${g}">${sprite('ball')}${titles[g]}</button>
 ${i===14?'<button class="alt wide" data-secret>Abrir mensaje final</button>':''}</div>`);
 if(i===7)confetti()
}
function card(name,level,pic,stats,team,cl=''){
 return `<div class="card ${cl}"><span>${level}</span>${sprite(pic)}<h3>${name}</h3><b>${team}</b><hr>${stats.map(([a,b])=>`<div>${a}<b>${b}</b></div>`).join('')}</div>`
}
function album(){
 const l=awards(),rank=Math.min(99,70+Math.floor(xp()/30));
 return `<div class="section">${headline('Mi álbum','cup')}<b class="yellow">${xp()} XP</b></div>
 <div class="roster">${card(esc(state.name),rank,'shirt',[['Fútbol',94],['Paciencia',Math.min(99,38+day*4)],['Pasión',99]],'Deportes Tolima',rank>=90?'gold':rank>=80?'silver':'')}
 ${[[1,'Papá Noel',95,'keeper',[['Reflejos',91],['Barba',99],['Puntualidad',22]],'Polo Norte'],[2,'Nico',81,'elf',[['Velocidad',92],['Orientación',14],['Actitud',99]],'Equipo VAR'],[6,'Padrino Camilo',92,'box',[['Cariño',99],['Puntualidad',42],['Envolver regalos',12]],'Homburg FC'],[11,'El refuerzo',88,'gift',[['Equipaje',87],['Entrega',95],['Discreción',99]],'Vuelo a Colombia']].map(([d,...args])=>day>=d?card(...args,'gold'):`<div class="card sealed">${sprite('lock')}${dateOf(d)}</div>`).join('')}</div>
 <button data-name class="alt">Cambiar mi nombre</button>
 <p>Tu carta suma un punto por cada 30 XP. Pasa a plata con 80 y a oro con 90. Los informes valen 20 XP y en cada juego cuenta tu mejor resultado, hasta 100 XP.</p>
 <p>En los dos retos de adivinanzas, cada acierto te da una lámina o un sello, incluso si pides todas las pistas. Las preguntas salen al azar y solo se repiten cuando completas la vuelta.</p>
 ${shelf(1)}${shelf(3)}${recordProgress()}
 <div class="section">${headline('Logros','star')}<b>${l.filter(a=>a[0]).length} / ${l.length}</b></div>
 <div class="archive">${l.map(([yes,t])=>`<div class="panel">${sprite(yes?'cup':'lock')}${t}</div>`).join('')}</div>
 ${backups.panel()}`
}
function awards(s=state){return [[s.read.length,'Leer el primer informe'],[s.scores[0]>=60,'Marcar tres penales'],[s.scores[2]>=50,'Hacer diez dominadas'],[s.scores[3]===100,'Acertar todos los estadios de una partida'],[s.read.length===15,'Leer todo el archivo'],[s.won,'Ganar la Copa Navidad']]}
function render(){
 $('nav').innerHTML=Object.entries(tabs).map(([k,v])=>`<button data-tab="${k}" ${tab===k?'aria-current="page"':''}>${icon(k)}${v}</button>`).join('');
 app.innerHTML=tab==='inicio'?home():tab==='viaje'?journey():tab==='album'?album():`<div class="section">${headline('Juegos','pad')}</div><p>${day<14?'Juega los retos abiertos cuantas veces quieras. Las fechas indican cuándo se habilitan los demás.':'Ya puedes jugar los 13 retos. ¡Mejora tus récords!'}</p>${tiles()}<p>En ¿Más o menos? cada dato corresponde al torneo y la fecha que aparecen en la pregunta. Encuentra las fuentes de tus fichas en Mi álbum.</p>`
}
function confetti(){let host=modal.open?inside:document.body;for(let i=0;i<65;i++){let el=document.createElement('i');el.className='confetti';el.style.cssText=`left:${Math.random()*100}%;background:${['#f24','#fe3','#4ff','#fff'][i%4]};animation-delay:${Math.random()}s`;host.append(el);setTimeout(()=>el.remove(),3600)}}
function secret(){
 openBox(`<div class="pad"><h2 id="modalTitle">Mensaje final</h2><p>Cuando tengas el regalo en tus manos, busca la tarjeta que viene adentro. No hay fecha límite.</p>
 <form><label>Código de la tarjeta<input autocomplete="off" required maxlength="30" placeholder="XXXX-XXXX-XXXX"></label><button class="primary wide">Abrir mensaje</button><p role="alert"></p></form></div>`);
 $('form').onsubmit=async e=>{
 e.preventDefault();let form=e.target;
 try{
 const code=form.querySelector('input').value.toUpperCase().replace(/[\s-]/g,'');
 const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const raw=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes(seal.salt),iterations:310000,hash:'SHA-256'},raw,{name:'AES-GCM',length:256},false,['decrypt']);
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(seal.iv)},key,bytes(seal.content));
 if(!form.isConnected)return;
 state.delivered=true;save();openBox(new TextDecoder().decode(data),'reveal');fanfare();confetti()
 }catch{form.querySelector('[role=alert]').textContent=globalThis.crypto?.subtle?'Revisa el código de la tarjeta e inténtalo otra vez.':'Abre el sitio en Chrome mediante HTTPS para ver el mensaje.'}
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;beep(540);
 const d=b.dataset;
 if(d.tab){tab=d.tab;render();window.scrollTo(0,0)}
 if('close'in d)modal.close();
 if('report'in d)report(+d.report);
 if('game'in d)startGame(+d.game);
 if('place'in d)$('#location').innerHTML=locationText(+d.place);
 if('secret'in d)secret();
 if('info'in d)inspectSticker(d.info);
 if('library'in d)openRecords();
 if('chapter'in d)openChapter(+d.chapter);
 if('backup'in d)backups.action(d.backup);
 if('turn'in d)turnPage(+d.turn,+d.step);
 if('name'in d){openBox(`<form class="pad"><h2 id="modalTitle">Tu carta del Tolima</h2><label>Nombre o apodo<input maxlength="18" required value="${esc(state.name)}"></label><button class="primary wide">Guardar</button></form>`);$('form').onsubmit=e=>{e.preventDefault();state.name=$('input').value.trim()||defaultName;save();modal.close()}}
});
function refresh(){if(day!==current()){day=current();render()}}
setInterval(refresh,15000);document.addEventListener('visibilitychange',refresh);render()
if(/^#final=[A-Z2-9-]{12,14}$/i.test(location.hash)){
 const entry=location.hash.slice(7);
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}
 secret();$('input').value=entry;$('form').requestSubmit()
}
