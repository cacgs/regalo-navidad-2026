function shuffle(items){
 const a=items.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a
}
function startGame(id){
 if(day<opens[id])return openBox(`${img('games',id)}<div class="pad"><h2 id="modalTitle">${titles[id]}</h2><p>El reto se abre el ${dateOf(opens[id])} a medianoche, hora de Colombia.</p><button class="primary wide" data-game="${episodes[day][2]}">Jugar el reto de hoy</button></div>`);
 openBox(`<div class="pad"><small>Mejor resultado · ${state.scores[id]||0} XP</small><h2 id="modalTitle">${titles[id]}</h2><div id="play"></div></div>`,'playing');
 const root=$('#play');
 function finish(score,msg,detail=''){
 const old=state.scores[id]||0;
 state.scores[id]=Math.max(old,score);state.played[id]=(state.played[id]||0)+1;save();
 openBox(`${img('games',id)}<div class="pad"><small>${titles[id]}</small><h2 id="modalTitle">${msg}</h2>${detail}<p>Resultado · ${score} / 100<br>Récord · ${state.scores[id]} XP</p>
 ${score>old?`<b class="yellow">+${score-old} XP para tu carta</b>`:'<p>Tu mejor resultado se mantiene.</p>'}
 <button class="primary wide" data-game="${id}">Volver a jugar</button><button class="alt wide" data-close>Salir</button></div>`);
 if(score>=60){confetti();fanfare()}
 }
 if([0,5,7].includes(id))shoot(root,id,finish);
 if(id===2)juggle(root,finish);
 if(id===1||id===3)collectorQuiz(root,id,finish);
 if(id===6)recordQuiz(root,finish);
 if(id===4)market(root,finish)
 if(id>=8)januaryGame(root,id,finish)
}
function market(root,finish){
 const pool=[
 ['Arco',[['Nico',8,67],['Neuer',16,85],['Buffon',24,93]]],
 ['Defensa',[['Córdoba',12,80],['Puyol',18,87],['Maldini',25,95]]],
 ['Volante',[['El Pibe',15,85],['James',21,90],['Zidane',31,97]]],
 ['Extremo',[['Nico Jr.',7,68],['Luis Díaz',19,89],['Ronaldinho',33,98]]],
 ['Delantero',[['Rodallega',10,77],['Falcao',23,92],['Ronaldo',34,98]]]
 ];
 let picks=Array(5).fill(null);
 function show(){
 const cost=picks.reduce((n,p)=>n+(p?.[1]||0),0),rating=picks.reduce((n,p)=>n+(p?.[2]||0),0);
 root.innerHTML=`<div class="score">Saldo €${100-cost} M <span>${rating} PTS</span></div><p>Arma tu equipo de fútbol 5 con €100 millones. Elige uno por posición. Busca el mayor puntaje sin pasarte.</p>
 ${pool.map(([pos,list],idx)=>`<small>${pos}</small><div class="opts market">${list.map((p,j)=>`<button data-pick="${idx}${j}" class="option ${picks[idx]===p?'good':''}">${p[0]}<br>${p[2]} pts · €${p[1]} M</button>`).join('')}</div>`).join('')}
 ${cost>100?'<p>Te pasaste del presupuesto. Cambia un jugador.</p>':''}<button id="sign" class="primary wide" ${cost>100||picks.includes(null)?'disabled':''}>Firmar contratos</button>`;
 root.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{let [i,j]=b.dataset.pick;const p=pool[i][1][j];picks[i]=picks[i]===p?null:p;show()});
 $('#sign').onclick=()=>{
 const best=(i,left)=>i===pool.length?0:Math.max(...pool[i][1].filter(p=>p[1]<=left).map(p=>p[2]+best(i+1,left-p[1])));
 const max=best(0,100);finish(clamp(100-(max-rating)*2,0,100),rating+' de '+max+' puntos posibles')
 }
 }show()
}
function juggle(root,finish){
 root.innerHTML=`<p>Toca el balón para mantenerlo en el aire. Toca a un lado para cambiar su dirección. La meta son 20 toques.</p><div class="field juggle"><b>0</b><button aria-label="Tocar el balón">${sprite('ball')}</button></div>`;
 const field=$('.field'),ball=field.querySelector('button');
 let x=.5,y=.52,vx=0,vy=0,taps=0,frame,prev=0;
 function loop(t){
 let dt=Math.min(.034,(t-prev)/1000);prev=t;vy+=1.75*dt;y+=vy*dt;x+=vx*dt;
 if(x<.11||x>.89){vx*=-1;x=clamp(x,.11,.89)}
 if(y<.09){y=.09;vy=Math.abs(vy)*.55}
 if(y>.92)return finish(Math.min(100,taps*5),taps+' toques seguidos');
 ball.style.left=x*100+'%';ball.style.top=y*100+'%';ball.style.rotate=taps*50+x*180+'deg';frame=requestAnimationFrame(loop)
 }
 function hit(e){
 if(vy<-.35)return;
 const rect=ball.getBoundingClientRect();const dx=e.clientX?(rect.left+rect.width/2-e.clientX)/rect.width:0;
 vx=clamp(vx*.46+dx*1.1+(Math.random()-.5)*.24,-.65,.65);vy=-Math.sqrt(3.5*Math.max(.13,y-.16));
 field.querySelector('b').textContent=++taps;beep(390+10*taps);if(taps===1){prev=performance.now();frame=requestAnimationFrame(loop)}
 }
 ball.onpointerdown=hit;ball.onkeydown=e=>{if([' ','Enter'].includes(e.key))hit(e)};stopGame=()=>cancelAnimationFrame(frame)
}
function rememberPenalty(x){
 const history=state.kickHistory??=[];
 history.push(x<37?0:x>63?2:1);
 if(history.length>8)history.shift();
 save()
}
function shoot(root,id,finish){
 const free=id===5,final=id===7;
 let goals=0,against=0,round=1,defend=false,locked=false,frame,timeout,drag=null;
 root.innerHTML=`<div class="score"></div><p id="tips"></p>
 <div class="field pitch"><div class="crowd"></div><div class="net"></div><div class="keeper">${sprite('keeper')}</div>
 ${free?'<div class="wall">'+sprite('elf').repeat(3)+'</div>':''}
 <div class="shot">${sprite('ball')}</div><div class="aim"></div><b class="verdict" aria-live="polite"></b></div>
 <div class="opts zones">${['Izquierda','Centro','Derecha'].map((s,i)=>`<button class="option" data-zone="${i}">${s}</button>`).join('')}</div>`;
 const field=$('.field'),ball=$('.shot'),keeper=$('.keeper'),wall=$('.wall'),aim=$('.aim');
 let wallX;
 const position=(el,x,y)=>{el.style.left=x+'%';el.style.top=y+'%'};
 function reset(){
 locked=false;drag=null;$('.verdict').textContent='';ball.style.transform='translate(-50%,-50%)';keeper.style.rotate='0deg';keeper.innerHTML=sprite(defend?'shirt':'keeper');
 position(keeper,50,34);position(ball,50,82);wallX=[50,34,66,42,58][round-1];if(free)position(wall,wallX,56);
 $('.score').innerHTML=final?`Tolima ${goals} – ${against} Polo Norte<span>${round>5?'Desempate':'Ronda '+round+'/5'}</span>`:`Cobro ${round} / 5 <span>${goals} goles</span>`;
 $('#tips').textContent=defend?'¡Te toca tapar! Toca el lado del arco al que te vas a lanzar.':free?'Traza una curva desde el balón hasta el arco. Pasa por encima de la barrera o rodéala.':'Desliza desde el balón hasta el arco o toca donde quieras rematar.';
 }
 function take(x,y,bend=0){
 if(locked)return;locked=true;drag=null;aim.hidden=true;
 if(id===0)rememberPenalty(x);
 const kx=defend?clamp(x,18,82):[22,50,78][Math.floor(Math.random()*3)];
 if(defend){x=[22,50,78][Math.floor(Math.random()*3)];y=25+Math.random()*14}
 const over=y<31,blocked=free&&!over&&Math.abs((50+x)/2+bend-wallX)<22;
 const inside=x>=9&&x<=91&&y>=16&&y<=44;
 const saved=Math.abs(kx-x)<(defend?17:10+round*1.5);
 const goal=!blocked&&inside&&!saved;
 const start=performance.now();
 function fly(t){
 const a=clamp((t-start)/(free?640:490),0,1),k=clamp((a-.12)*1.3,0,1),u=blocked?a*.5:a;
 position(ball,50+(x-50)*u+bend*4*u*(1-u),82+(y-82)*u-(free&&over?14:4)*4*u*(1-u));
 ball.style.transform=`translate(-50%,-50%) rotate(${u*360}deg) scale(${1-u*.53})`;
 position(keeper,50+(kx-50)*k,34-5*Math.sin(Math.PI*k));keeper.style.rotate=(kx-50)*k*1.6+'deg';
 if(a<1){frame=requestAnimationFrame(fly);return}
 if(goal){if(defend)against++;else goals++}
 $('.verdict').textContent=blocked?'¡Barrera!':!inside?'¡Afuera!':goal?(defend?'Gol rival':'¡GOL!'):(defend?'¡Tapaste!':'¡Tapó!');
 if(goal!==defend)fanfare();else beep(125,.4);
 timeout=setTimeout(()=>{
 if(final&&!defend){defend=true;reset();return}
 defend=false;
 if(round>=5&&(!final||goals!==against)){
 if(final){let win=goals>against;state.won||=win;finish(win?100:Math.min(50,goals*10),(win?'¡Campeón! ':'Final ')+goals+' – '+against)}
 else finish(goals*20,goals+' goles de 5');
 return
 }
 round++;reset()
 },950)
 }
 frame=requestAnimationFrame(fly)
 }
 const xy=e=>{const r=field.getBoundingClientRect();return [(e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height]};
 field.onpointerdown=e=>{if(locked||drag)return;field.setPointerCapture(e.pointerId);drag={id:e.pointerId,start:xy(e),mid:null};aim.hidden=false;position(aim,...drag.start)};
 field.onpointermove=e=>{if(drag?.id!==e.pointerId)return;let [x,y]=xy(e);position(aim,x,y);if(y>=47&&y<=63)drag.mid=x};
 field.onpointercancel=()=>{drag=null;aim.hidden=true};
 field.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return;let [x,y]=xy(e);
 if(!defend&&y>65&&drag.start[1]>65){drag=null;aim.hidden=true;return}
 const bend=free&&drag.mid!=null?clamp(drag.mid-(50+x)/2,-30,30):0;take(x,y,bend)
 };
 root.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>take(22+28*Number(b.dataset.zone),26));
 stopGame=()=>{cancelAnimationFrame(frame);clearTimeout(timeout)};aim.hidden=true;reset()
}

// The question order, answer order and current reveal all survive closing the tab.
function collection(id){
 state.collections??={};
 return state.collections[id]??={owned:[],pending:[],round:null}
}
function roundFor(id){
 const book=collection(id),size=id===1?playerPool.length:venues.length;
 if(book.round)return book.round;
 const ids=Array.from({length:size},(_,i)=>i);
 if(!book.pending.length){
   // Finish one entire pass before reshuffling. Avoid a repeat at the boundary.
   book.pending=shuffle(ids);
   if(book.pending[0]===book.last)book.pending.push(book.pending.shift())
 }
 const questions=book.pending.splice(0,id===1?5:6).map(answer=>{
   const other=shuffle(ids.filter(i=>i!==answer)).slice(0,3);
   return {answer,options:shuffle([answer,...other]),clues:1}
 });
 book.round={questions,index:0,right:0,points:0};
 save();
 return book.round
}
function footballer(i){
 return `<div class="footballer" style="--column:${i%20*100/19}%;--row:${Math.floor(i/20)*100/14}%"></div>`
}
// Rows of the illustrated stadium sheet. Keep the saved collection IDs intact.
const illustratedGrounds=['Estadio BBVA','Estadio Akron','San Siro','Santiago Bernabéu','El Campín'];
const stadiumSheet02=['Atanasio Girardot','Más Monumental','Signal Iduna Park','Estádio da Luz','Al Bayt','Moses Mabhida'];
function ground(i){
 const illustration=stadiumPanels[venues[i]];
 if(illustration)return img('stadiums'+illustration[0],illustration[1]);
 const panel=stadiumSheet02.indexOf(venues[i]);
 if(panel>=0)return img('stadiums02',panel);
 const row=illustratedGrounds.indexOf(venues[i]);
 if(row>=0)return `<div class="art postcard"><div style="--x:0%;--y:${row*100/(illustratedGrounds.length-1)}%"></div></div>`;
 return img('stadiums',i)
}
function collectorQuiz(root,id,finish){
 const players=id===1,book=collection(id),run=roundFor(id),total=run.questions.length;
 const name=i=>players?playerPool[i].name:venues[i];
 const capacity=players?playerPool.length:venues.length;
 function ask(){
   const q=run.questions[run.index],i=q.answer,person=players?playerPool[i]:null;
   const answered=q.chosen!==undefined,hit=q.chosen===i;
   const value=20-4*(q.clues-1);
   const portrait=`<div class="portrait ${answered?'':'hidden-face'}" id="portrait" role="img" aria-label="${answered?'Retrato de '+name(i):'Silueta del jugador'}">
      ${players?footballer(person.portrait):''}
      <svg class="unknown" aria-hidden="true" viewBox="0 0 11 15" shape-rendering="crispEdges">
        <path fill="#fffdf7" d="M2 0h7v1h1v1h1v5H9v1H7v2H4V7h2V6h2V3H3v2H0V2h1V1h1zM4 12h3v3H4z"/>
      </svg></div>`;
   const header=`<div class="score">${players?'Jugador':'Estadio'} ${run.index+1} de ${total}<span>${players?run.points+' / 100 pts':run.right+' aciertos'}</span></div>
     ${players?portrait:ground(i)}`;
   const counter=`<div class="book-count">${players?'Mi álbum':'Mi pasaporte'} · ${book.owned.length} / ${capacity}</div>`;
   if(answered){
     const result=hit?(players?`¡Correcto! +${value} puntos`:'¡Correcto!'):q.chosen===null?'La respuesta es…':`Elegiste ${name(q.chosen)}. Era…`;
     root.innerHTML=header+`<div id="playerResult" aria-live="polite">
       <div class="verdictText ${hit?'hit':''}">${result}</div><h3>${name(i)}</h3>
       <p>${players?person.clues[0]:cities[i]+' · '+venueClues[i]}</p>
       ${q.fresh?'<strong class="yellow">'+(players?'¡Nueva lámina!':'¡Nuevo sello!')+'</strong>':''}
       ${counter}
       <button class="primary wide" id="next">${run.index+1===total?'Ver resultado':players?'Siguiente jugador':'Siguiente estadio'}</button></div>`;
     $('#next').onclick=()=>{
       if(++run.index===total){
         book.last=i;book.round=null;
         finish(players?run.points:Math.round(run.right*100/total),run.right+' aciertos de '+total)
       }else{save();ask()}
     };
   }else{
     const clues=players?`<div class="clue-head"><b>En juego · ${value} pts</b>${q.clues<4?'<button type="button" class="link" id="hint">Dame otra pista</button>':''}</div>
       <ol id="clues" aria-live="polite">${person.clues.slice(0,q.clues).map(t=>'<li>'+t+'</li>').join('')}</ol>`:
       `<div class="question">${venueClues[i]}</div>`;
     root.innerHTML=header+`<div id="playerControls">${clues}
       <div class="opts">${q.options.map(a=>`<button class="option">${name(a)}</button>`).join('')}</div>
       <button type="button" class="link" id="giveUp">Ver respuesta</button>
       ${counter}<div class="rules">Tienes un intento y todo el tiempo que quieras.${players?' Cada pista extra reduce el premio en 4 puntos.':''}</div></div>`;
     if(players&&q.clues<4)$('#hint').onclick=()=>{q.clues++;save();ask()};
     root.querySelectorAll('.option').forEach((btn,j)=>btn.onclick=()=>choose(q.options[j]));
     $('#giveUp').onclick=()=>choose(null);
   }
   function choose(choice){
     if(q.chosen!==undefined)return;
     q.chosen=choice;
     if(choice===i){
       run.right++;
       if(players)run.points+=value;
       if(!book.owned.includes(i)){book.owned.push(i);q.fresh=true;shelfPage[id]=0}
     }
     save();beep(choice===i?880:160,.3);ask()
   }
   modal.scrollTop=0
 }
 ask()
}
const shelfPage={1:0,3:0},perPage=12;
function turnPage(id,step){
 const last=Math.ceil(collection(id).owned.length/perPage)-1;
 shelfPage[id]=Math.max(0,Math.min(last,shelfPage[id]+step));
 const node=$('#collection'+id);
 node.outerHTML=shelf(id);
 const updated=$('#collection'+id);
 updated.querySelector('[data-turn]:not(:disabled)')?.focus({preventScroll:true});
 updated.scrollIntoView({block:'start'})
}
function shelf(id){
 const players=id===1,book=collection(id),capacity=players?playerPool.length:venues.length;
 const label=players?'Álbum de jugadores':'Pasaporte de estadios';
 const list=book.owned.slice().reverse();
 const action=book.round?'Continuar partida':'Jugar';
 const page=shelfPage[id],pages=Math.ceil(list.length/perPage);
 const pager=pages<2?'':`<div class="pager">
 <button class="alt" data-turn="${id}" data-step="-1" ${page===0?'disabled':''} aria-label="Página anterior">←</button>
 <span aria-live="polite">Página ${page+1} de ${pages}</span>
 <button class="alt" data-turn="${id}" data-step="1" ${page+1===pages?'disabled':''} aria-label="Página siguiente">→</button></div>`;
 return `<section class="collection" id="collection${id}"><div class="section">${headline(label,players?'shirt':'pin')}<b class="yellow">${list.length} / ${capacity}</b></div>
 <progress value="${list.length}" max="${capacity}" aria-label="${label}"></progress>
 <div class="section"><span>${list.length?players?'Láminas conseguidas':'Sellos conseguidos':players?'Acierta para ganar tu primera lámina.':'Acierta para ganar tu primer sello.'}</span>
 <button class="alt" data-game="${id}">${day>=opens[id]?action:dateOf(opens[id])}</button></div>
 ${pager}<div class="stickers">${list.slice(page*perPage,(page+1)*perPage).map(i=>`<button class="sticker ${players?'':'stamp'}" data-info="${id}-${i}">
 ${players?'<div class="headshot">'+footballer(playerPool[i].portrait)+'</div>':ground(i)}
 <b>${players?playerPool[i].name:venues[i]}</b>${players?'':'<span>'+cities[i]+'</span>'}</button>`).join('')}</div></section>`
}
function inspectSticker(code){
 const [id,i]=code.split('-').map(Number);
 if(!collection(id).owned.includes(i))return;
 const p=playerPool[i],players=id===1;
 openBox(`<div class="pad"><small>${players?'Mi álbum':'Mi pasaporte'}</small><h2 id="modalTitle">${players?p.name:venues[i]}</h2>
 ${players?'<div class="portrait">'+footballer(p.portrait)+'</div>':ground(i)}
 ${players?p.clues.map(t=>'<p>'+t+'</p>').join(''):'<h3>'+cities[i]+'</h3><p>'+venueClues[i]+'</p>'}</div>`)
}
// Local stadium sheet index
const stadiumPanels={
 "Pascual Guerrero": [
  "03",
  0
 ],
 "Metropolitano Roberto Meléndez": [
  "03",
  1
 ],
 "Palogrande": [
  "03",
  2
 ],
 "Hernán Ramírez Villegas": [
  "03",
  3
 ],
 "General Santander": [
  "03",
  4
 ],
 "Centenario de Armenia": [
  "03",
  5
 ],
 "La Independencia": [
  "04",
  0
 ],
 "Departamental Libertad": [
  "04",
  1
 ],
 "Alfonso López": [
  "04",
  2
 ],
 "Guillermo Plazas Alcid": [
  "04",
  3
 ],
 "Polideportivo Sur": [
  "04",
  4
 ],
 "Estadio Deportivo Cali": [
  "04",
  5
 ],
 "Cilindro de Avellaneda": [
  "05",
  0
 ],
 "Libertadores de América": [
  "05",
  1
 ],
 "Nuevo Gasómetro": [
  "05",
  2
 ],
 "El Gigante de Arroyito": [
  "05",
  3
 ],
 "Marcelo Bielsa": [
  "05",
  4
 ],
 "Mario Alberto Kempes": [
  "05",
  5
 ],
 "La Nueva Olla": [
  "06",
  0
 ],
 "Defensores del Chaco": [
  "06",
  1
 ],
 "Centenario de Montevideo": [
  "06",
  2
 ],
 "Gran Parque Central": [
  "06",
  3
 ],
 "Campeón del Siglo": [
  "06",
  4
 ],
 "Morumbí": [
  "06",
  5
 ],
 "Allianz Parque": [
  "07",
  0
 ],
 "Neo Química Arena": [
  "07",
  1
 ],
 "Vila Belmiro": [
  "07",
  2
 ],
 "Mineirão": [
  "07",
  3
 ],
 "Arena do Grêmio": [
  "07",
  4
 ],
 "Beira-Rio": [
  "07",
  5
 ],
 "Monumental Isidro Romero Carbo": [
  "08",
  0
 ],
 "Rodrigo Paz Delgado": [
  "08",
  1
 ],
 "Hernando Siles": [
  "08",
  2
 ],
 "Nacional Julio Martínez Prádanos": [
  "08",
  3
 ],
 "Monumental de Lima": [
  "08",
  4
 ],
 "Camp Nou": [
  "08",
  5
 ],
 "Metropolitano de Madrid": [
  "09",
  0
 ],
 "San Mamés": [
  "09",
  1
 ],
 "Mestalla": [
  "09",
  2
 ],
 "Ramón Sánchez-Pizjuán": [
  "09",
  3
 ],
 "Benito Villamarín": [
  "09",
  4
 ],
 "La Cerámica": [
  "09",
  5
 ],
 "Anoeta": [
  "10",
  0
 ],
 "Old Trafford": [
  "10",
  1
 ],
 "Etihad Stadium": [
  "10",
  2
 ],
 "Anfield": [
  "10",
  3
 ],
 "Goodison Park": [
  "10",
  4
 ],
 "Stamford Bridge": [
  "10",
  5
 ],
 "Emirates Stadium": [
  "11",
  0
 ],
 "Tottenham Hotspur Stadium": [
  "11",
  1
 ],
 "St James’ Park": [
  "11",
  2
 ],
 "Villa Park": [
  "11",
  3
 ],
 "Olympiastadion de Berlín": [
  "11",
  4
 ],
 "BayArena": [
  "11",
  5
 ],
 "Veltins-Arena": [
  "12",
  0
 ],
 "Deutsche Bank Park": [
  "12",
  1
 ],
 "Olímpico de Roma": [
  "12",
  2
 ],
 "Juventus Stadium": [
  "12",
  3
 ],
 "Diego Armando Maradona": [
  "12",
  4
 ],
 "Artemio Franchi": [
  "12",
  5
 ],
 "Luigi Ferraris": [
  "13",
  0
 ],
 "Parque de los Príncipes": [
  "13",
  1
 ],
 "Stade de France": [
  "13",
  2
 ],
 "Vélodrome": [
  "13",
  3
 ],
 "José Alvalade": [
  "13",
  4
 ],
 "Estádio do Dragão": [
  "13",
  5
 ],
 "Johan Cruijff ArenA": [
  "14",
  0
 ],
 "De Kuip": [
  "14",
  1
 ],
 "Celtic Park": [
  "14",
  2
 ],
 "Ibrox": [
  "14",
  3
 ],
 "Hampden Park": [
  "14",
  4
 ],
 "Estadio Olímpico Atatürk": [
  "14",
  5
 ],
 "Estadio Azteca": [
  "15",
  0
 ],
 "Rose Bowl": [
  "15",
  1
 ],
 "MetLife Stadium": [
  "15",
  2
 ],
 "Mercedes-Benz Stadium": [
  "15",
  3
 ],
 "Estadio Lusail": [
  "15",
  4
 ],
 "Estadio 974": [
  "15",
  5
 ],
 "Saitama 2002": [
  "16",
  0
 ],
 "Estadio Mundialista de Seúl": [
  "16",
  1
 ],
 "FNB Stadium": [
  "16",
  2
 ],
 "Estadio de Ciudad del Cabo": [
  "16",
  3
 ],
 "Estadio Australia": [
  "16",
  4
 ]
};
