// The new games have their own IDs so older scores, saved rounds and the final keep working.
function januaryGame(root,id,finish){
 const q=s=>root.querySelector(s);
 let elapsed=0,frame,previous,live=true,paused=false;
 const update=[shootAgain,doubleTouch,reflexes,passing,shootAgain][id-8]();
 function pause(){
   if(document.hidden){previous=null;paused=true;root.classList.add('away')}
 }
 function resume(){
   paused=false;previous=null;root.classList.remove('away');
 }
 function tick(t){
   if(!live)return;
   if(!document.hidden&&!paused){
     const dt=previous==null?0:Math.min(.045,(t-previous)/1000);
     previous=t;elapsed+=dt;update(dt);
   }
   if(live)frame=requestAnimationFrame(tick);
 }
 const resumeButton=document.createElement('button');
 resumeButton.className='primary resumeMatch';resumeButton.textContent='Continuar';resumeButton.onclick=resume;
 root.append(resumeButton);
 document.addEventListener('visibilitychange',pause);
 stopGame=()=>{
   live=false;cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',pause);
 };
 tick(performance.now());
 function place(el,x,y){el.style.left=x+'%';el.style.top=y+'%'}
 function input(el,act){
   el.onpointerdown=e=>{if(!paused&&e.button===0){e.preventDefault();act(e)}};
   el.onclick=e=>{if(!paused&&e.detail===0)act(e)};
 }
 function header(tip){
   return '<div class="score"></div><p class="coach">'+tip+'</p>'
 }
 function shootAgain(){
   const free=id===12;
   root.innerHTML=header(free?'Toca el arco o traza una curva desde el balón. Si saltan, remata por abajo.':'Toca donde quieras rematar cuando la potencia esté en verde. Papá Noel aprende de tus tiros.')+
    '<div class="field pitch retry"><div class="crowd"></div><div class="net"></div><div class="keeper">'+sprite('keeper')+'</div>'+
    (free?'<div class="wall">'+sprite('elf').repeat(3)+'</div><i class="shadowWall"></i>':'')+
    '<div class="shot">'+sprite('ball')+'</div><div class="aim" hidden></div><b class="verdict" aria-live="polite"></b></div>'+
    (free?'<div class="readout"></div>':'<div class="power" aria-hidden="true"><i></i></div><div class="readout"></div>')+
    '<div class="opts zones">'+['Izquierda','Centro','Derecha'].map((label,i)=>'<button data-kick="'+i+'" class="option">'+label+'</button>').join('')+'</div>';
   const field=q('.retry'),ball=q('.shot'),wall=q('.wall'),keeper=q('.keeper'),aim=q('.aim'),readout=q('.readout');
   let round=0,goals=0,shot,drag,phase,wallX,wind=0,bias,power,keeperX;
   const history=state.kickHistory??=[];
   function reset(){
     shot=drag=null;phase=elapsed;keeper.style.rotate='0deg';aim.hidden=true;
     q('.verdict').textContent='';place(ball,50,86);ball.style.transform='translate(-50%,-50%)';
     q('.score').innerHTML='Cobro '+(round+1)+' / 5<span>'+goals+' goles</span>';
     const counts=[0,1,2].map(z=>history.filter(h=>h===z).length);
     const best=Math.max(...counts);
     bias=!free&&best>=2&&counts.indexOf(best)===counts.lastIndexOf(best)?counts.indexOf(best)-1:0;
     if(free){
       wallX=[50,34,65,41,53][round];wind=[0,0,4,-6,8][round];
       place(q('.shadowWall'),wallX,63);
       readout.textContent=wind?'Viento '+(wind<0?'←':'→')+' '+Math.abs(wind)+' · Compensa el desvío':'Sin viento · Mira cuándo saltan';
     }
     move();
   }
   function jump(t){
     // The wall rises for the middle part of each cycle.
     const p=((t-phase)/[2.45,2.1,1.9,1.68,1.5][round])%1;
     return 14*Math.max(0,Math.sin((p-.25)*Math.PI*1.65));
   }
   function move(){
     const age=elapsed-phase;
     keeperX=50+12*bias+Math.sin(age*(1.15+.27*round)+round*2)*(free?24:21);
     place(keeper,keeperX,33);
     if(!free){
       power=50-48*Math.cos(age*(2.45+.22*round));
       q('.power i').style.left=power+'%';
       readout.textContent=Math.round(power)+' % · '+(power<33?'Suave':power>83?'Muy fuerte':'¡Ahora!');
     }
   }
   function kick(x,y,bend=0){
     if(shot||paused)return;
     drag=null;aim.hidden=true;
     const weak=!free&&power<33,high=!free&&power>83;
     if(!free)rememberPenalty(x);
     const tx=x+wind,ty=high?8:y;
     const end=keeperX+clamp(tx-keeperX,-(5+round),5+round);
     const result=high?'¡Muy fuerte!':weak?'¡Sin fuerza!':tx<10||tx>90||ty<16||ty>43?'¡Afuera!':
       Math.abs(end-tx)<(ty<23?9:13)?'¡Tapó!':'¡GOL!';
     shot={start:elapsed,x:tx,y:ty,bend,end,weak,result,duration:weak? .85:free? .66:.52};
   }
   function fly(){
     const s=shot,a=clamp((elapsed-s.start)/s.duration,0,1);
     if(!s.done){
       const u=s.weak?a*.72:a,arch=free?clamp((43-s.y)*.65,0,17):5;
       const x=50+(s.x-50)*u+s.bend*4*u*(1-u),y=86+(s.y-86)*u-arch*4*u*(1-u);
       place(ball,x,y);ball.style.transform='translate(-50%,-50%) scale('+(1-.5*u)+') rotate('+360*u+'deg)';
       place(keeper,keeperX+(s.end-keeperX)*a,33-4*Math.sin(a*Math.PI));
       keeper.style.rotate=(s.end-keeperX)*a*4+'deg';
       if(free&&a>=.5&&!s.crossed){
         s.crossed=true;
         const lift=jump(s.start+s.duration/2),atWall=(86+s.y)/2-arch;
         if(Math.abs((50+s.x)/2+s.bend-wallX)<22&&atWall>47-lift&&atWall<66-lift){
           s.result='¡Barrera!';s.done=true;
         }
       }
       if(a===1)s.done=true;
       if(s.done){
         s.until=elapsed+.9;
         if(s.result==='¡GOL!'){goals++;fanfare()}else beep(140,.25);
         q('.verdict').textContent=s.result;
       }
     }
     if(elapsed>=s.until){
       if(++round===5)return finish(goals*20,goals+' goles de 5');
       reset()
     }
   }
   const point=e=>{const r=field.getBoundingClientRect();return [100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height]};
   field.onpointerdown=e=>{
     if(paused||shot||drag)return;
     field.setPointerCapture(e.pointerId);drag={id:e.pointerId};
     aim.hidden=false;place(aim,...point(e));
   };
   field.onpointermove=e=>{
     if(drag?.id!==e.pointerId)return;
     const [x,y]=point(e);place(aim,x,y);
     if(y>=45&&y<=67)drag.mid=x;
   };
   field.onpointerup=e=>{
     if(drag?.id!==e.pointerId)return;
     const [x,y]=point(e),mid=drag.mid;drag=null;aim.hidden=true;
     if(y<=55)kick(x,y,free&&mid!=null?clamp(mid-(50+x)/2,-32,32):0)
   };
   field.onpointercancel=()=>{drag=null;aim.hidden=true};
   root.querySelectorAll('[data-kick]').forEach(b=>b.onclick=()=>kick(22+28*Number(b.dataset.kick),free?41:27));
   reset();
   return ()=>{
     if(free)place(wall,wallX,56-jump(elapsed));
     if(shot)fly();else move()
   }
 }
 function doubleTouch(){
   root.innerHTML=header('Toca el balón. Al quinto toque entra la caja, que cae más rápido. ¡Llega a 20 sin dejar caer nada!')+
     '<div class="field juggle two"><div class="floor"></div><button aria-label="Balón">'+sprite('ball')+'</button><button aria-label="Caja" hidden>'+sprite('gift')+'</button></div><div class="readout" aria-live="polite"></div>';
   const pieces=[...root.querySelectorAll('.two button')].map((el,i)=>({
     el,x:i? .74:.32,y:i? .13:.55,gravity:i?1.95:1.55,vy:0,vx:0,count:0,turn:0
   }));
   let touches=0;
   function draw(p){place(p.el,p.x*100,p.y*100);p.el.firstElementChild.style.rotate=p.turn+'deg'}
   function label(){
     q('.score').innerHTML='Toques '+touches+' / 20<span>Balón '+pieces[0].count+' · Caja '+pieces[1].count+'</span>';
     q('.readout').textContent=touches<5?'La caja entra en '+(5-touches):touches<10?'¡Mantén los dos en el aire!':'¡Cuidado! Se mueven de lado';
   }
   pieces.forEach((p,i)=>{
     draw(p);
     input(p.el,()=>{
       if(p.vy<0||(!touches&&i)||p.el.hidden)return;
       touches++;p.count++;
       p.vy=-Math.sqrt(2*p.gravity*Math.max(.075,p.y-(i? .23:.12)));
       if(touches>=10)p.vx=(p.x>.5?-.16:.16)*(1+.03*touches);
       if(touches===5)pieces[1].el.hidden=false;
       label();beep(i?455:665);
       if(touches>=20)finish(100,'¡Equipaje a salvo!')
     })
   });
   label();
   return dt=>{
     if(!touches)return;
     for(const [i,p] of pieces.entries()){
       if(p.el.hidden)continue;
       p.vy+=p.gravity*dt;p.y+=p.vy*dt;p.x+=p.vx*dt;
       const low=i? .59:.12,high=i? .88:.41;
       if(p.x<low||p.x>high){p.x=clamp(p.x,low,high);p.vx*=-1}
       if(p.y<.1){p.y=.1;p.vy=0}
       if(p.y>.91)return finish(5*touches,(i?'Se cayó la caja':'Se cayó el balón')+' · '+touches+' toques');
       p.turn=i?Math.sin(elapsed*5)*11:p.turn+dt*130;draw(p);
     }
   }
 }
 function reflexes(){
   root.innerHTML=header('Toca las luces verdes ✓ y deja pasar las rojas ✕. Son tres rondas, cada una más rápida.')+
    '<div class="lights">'+Array.from({length:9},(_,i)=>'<button aria-label="Luz '+(i+1)+'"></button>').join('')+'</div>'+
    '<div class="clock"><i></i></div><div class="readout" aria-live="polite"></div><button class="primary wide" id="ready">Empezar examen</button>';
   const pads=[...root.querySelectorAll('.lights button')],message=q('.readout'),start=q('#ready'),bar=q('.clock i');
   let round=0,index=0,schedule,active=-1,last=-1,deadline,stage='wait',duration,hits=0,errors=0,misses=0,time=0;
   function label(){
     q('.score').innerHTML='Ronda '+(round+1)+' / 3<span>'+index+' / 8 luces</span>';
   }
   function next(){
     active=(last+1+Math.floor(Math.random()*(last<0?9:8)))%9;last=active;
     const green=schedule[index];
     pads[active].className=green?'green':'red';
     pads[active].textContent=green?'✓':'✕';
     deadline=elapsed+duration;stage='lit';message.textContent=green?'¡Toca!':'Espera';label();
   }
   function settle(choice){
     const green=schedule[index],good=green?choice===active:choice===-1;
     if(good&&green){hits++;time+=duration-(deadline-elapsed)}
     if(!good){if(green)misses++;else errors++}
     message.textContent=good?(green?Math.round(1000*(duration-deadline+elapsed))+' ms':'¡Bien!'):(choice===-1?'¡Se apagó!':green?'Otra luz':'¡Era roja!');
     pads[active].textContent='';pads[active].className='';
     beep(good?700:150,.09);index++;stage='gap';deadline=elapsed+.32;label();bar.style.width='0%';
   }
   function result(){
     const speed=hits?clamp(Math.round(116-time/hits*82),0,100):0;
     const control=Math.round(100*hits/18),focus=Math.round(100*(6-errors)/6);
     const points=clamp(Math.round(100*(hits-errors)/18),0,100);
     const rows=[['Reflejos',speed],['Coordinación',control],['Concentración',focus],['Aptitud para jugar',points>=60?'Apto':'Otra práctica'],['Manejo del trineo','En revisión']];
     finish(points,'Parte médico','<div class="medical">'+rows.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</div><p>'+hits+' aciertos · '+misses+' verdes perdidas · '+errors+' rojas tocadas</p>');
   }
   pads.forEach((el,i)=>input(el,()=>{if(stage==='lit')settle(i)}));
   start.onclick=()=>{
     if(stage!=='wait'||paused)return;
     start.hidden=true;duration=[1.25,.95,.73][round];schedule=shuffle([true,true,true,true,true,true,false,false]);
     index=0;label();stage='gap';deadline=elapsed+.55;message.textContent='Prepárate…'
   };
   label();
   return ()=>{
     if(stage==='lit'){
       bar.style.width=clamp((deadline-elapsed)/duration*100,0,100)+'%';
       if(elapsed>=deadline)settle(-1);
     }else if(stage==='gap'&&elapsed>=deadline){
       if(index<8)next();
       else if(round===2)result();
       else{
         round++;stage='wait';message.textContent='Ronda completa · '+hits+' aciertos en total';
         start.hidden=false;start.textContent='Empezar ronda '+(round+1);
       }
     }
   }
 }
 function passing(){
   root.innerHTML=header('Toca una camiseta para pasar. Evita a los duendes y, al llegar al área, toca el arco para rematar.')+
     '<div class="field passField"><div class="circle"></div><div class="area"></div>'+
     '<button class="passNet" aria-label="Rematar al arco"></button><div class="passKeeper">'+sprite('keeper')+'</div>'+
     '<div class="runners"></div><div class="soccer">'+sprite('ball')+'</div><b class="verdict" aria-live="polite"></b></div><div class="readout"></div>';
   const field=q('.passField'),runners=q('.runners'),net=q('.passNet'),ball=q('.soccer'),keeper=q('.passKeeper'),message=q('.readout');
   let round=0,goals=0,passes,owner,units,leg,flight,until,origin;
   function add(kind,x,y){
     const el=document.createElement(kind==='shirt'?'button':'div');
     el.className='unit '+kind;el.innerHTML=sprite(kind);runners.append(el);place(el,x,y);
     return {el,x,y}
   }
   function active(){
     net.disabled=leg!==passes;
     net.classList.toggle('open',!net.disabled);
     for(const [j,lane] of units.entries())for(const p of lane.players){
       p.el.disabled=j!==leg;
       p.el.classList.toggle('available',j===leg)
     }
     message.textContent=leg===passes?'¡Remata a un lado del arquero!':'Pase '+(leg+1)+' de '+passes+' · Busca el espacio';
   }
   function reset(){
     origin=elapsed;leg=0;until=flight=null;passes=round<2?2:3;
     runners.innerHTML='';q('.verdict').textContent='';
     q('.score').innerHTML='Jugada '+(round+1)+' / 5<span>'+goals+' goles</span>';
     owner=add('shirt',50,91);owner.el.disabled=true;owner.el.classList.add('owner');
     units=Array.from({length:passes},(_,j)=>{
       const step=66/passes,y=91-(j+1)*step;
       const players=[21,79].map((x,k)=>{
         const p=add('shirt',x,y);
         p.el.setAttribute('aria-label','Pase '+(k?'a la derecha':'a la izquierda'));
         input(p.el,()=>{if(j===leg)pass(p)});return p
       });
       const guards=[add('elf',50,y+step/2)];
       if(round>=3&&j%2===0)guards.push(add('elf',74,y+step/2));
       return {players,guards}
     });
     active();move();place(ball,owner.x+5,owner.y-3)
   }
   function move(){
     const age=elapsed-origin;
     const goalie=50+21*Math.sin(age*(1.45+round*.3)+round);
     place(keeper,goalie,9);
     units.forEach(({players,guards},j)=>{
       for(const [k,p] of players.entries()){
         if(j<leg||flight?.target===p)continue;
         p.x=(k?76:24)+(round?8:3)*Math.sin(age*(1.2+round*.2)+j*2+k);
         place(p.el,p.x,p.y);
       }
       guards.forEach((g,k)=>{
         const spread=guards.length===1?38:19;
         g.x=(guards.length===1?50:k?72:28)+spread*Math.sin(age*(1.12+.31*round)+j*1.6+k*2+round);
         place(g.el,g.x,g.y)
       })
     });
     return goalie
   }
   function pass(target){
     if(paused||flight||until)return;
     flight={target,start:elapsed,duration:leg===passes? .34:.46};
     beep(460,.07)
   }
   input(net,e=>{
     if(leg!==passes)return;
     const r=net.getBoundingClientRect();
     pass({x:e.detail===0&&e.type==='click'?50:clamp(22+56*(e.clientX-r.left)/r.width,23,77),y:6})
   });
   function end(text,scored=false){
     if(scored){goals++;fanfare()}else beep(145,.24);
     q('.verdict').textContent=text;
     message.textContent=scored?'¡Gran jugada!':'Espera a que se abra un espacio.';
     until=elapsed+1.15
   }
   reset();
   return ()=>{
     if(until){
       if(elapsed<until)return;
       if(++round===5)return finish(goals*20,goals+' goles de 5');
       reset();return
     }
     const goalie=move();
     if(!flight)return;
     const {start,duration,target}=flight,u=clamp((elapsed-start)/duration,0,1);
     const x=owner.x+(target.x-owner.x)*u,y=owner.y+(target.y-owner.y)*u;
     place(ball,x,y);
     if(leg<passes&&units[leg].guards.some(g=>Math.hypot((g.x-x)/7,(g.y-y)/5)<1))return end('¡Interceptado!');
     if(u<1)return;
     if(leg===passes)return Math.abs(x-goalie)<11?end('¡Tapó!'):end('¡GOL!',true);
     owner.el.classList.remove('owner');owner=target;owner.el.classList.add('owner');
     leg++;flight=null;active();place(ball,x+5,y-3);beep(640,.07)
   }
 }
}
