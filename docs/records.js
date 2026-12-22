// Historical snapshots. Only compare rows within a single column of one table.
// Each entry is keyed by metric + subject, independent of its position.
const recordBook=(()=>{
 const sources={
   liga:'https://www.rsssf.org/tablesc/colchamp.html',
   apertura:'https://www.rsssf.org/tablesc/col2025.html',
   seleccion:'https://www.rsssf.org/miscellaneous/col-recintlp.html',
   lib:'https://www.rsssf.org/sacups/copalib.html',
   grupos:'https://www.rsssf.org/sacups/copa2024.html',
   sud:'https://www.rsssf.org/sacups/sudamcup.html',
   copa:'https://www.rsssf.org/tabless/sachamp.html',
   elim:'https://www.afa.com.ar/9300/posts/seleccion-argentina-una-campana-con-autoridad-solidez-y-eficacia-para-terminar-en-la-cima-de-las-posiciones',
   ucl:'https://www.uefa.com/uefachampionsleague/news/0275-1541637ad1db-88aeeefefefd-1000--all-time-honours-board/',
   goleadores:'https://www.uefa.com/uefachampionsleague/news/0257-0e910cf2494a-5185150de9d4-1000--champions-league-all-time-top-scorers-ronaldo-messi-lewandowski/',
   euro:'https://www.uefa.com/uefaeuro/history/news/0257-0e0605d428b4-25e24d26a092-1000--euro-records-most-appearances-top-scorers-key-stats/',
   mundo:'https://www.rsssf.org/tables/3002f.html',
   mundialistas:'https://www.rsssf.org/tables/30all-scor.html'
 };
 const chapters=[],groups=[],entries=[],byId=new Map();
 function chapter(region,title,badge,color,icon){
   chapters.push({region,title,badge,color,icon,groups:[],ids:[]});
 }
 function table(key,scope,units,rows,kind='club'){
   const book=chapters.at(-1),cols=units.split('|');
   cols.forEach((unit,i)=>{
     const group={key:key+i,scope,unit,kind,book,ids:[]};
     groups.push(group);book.groups.push(group);
     for(const [name,...values] of rows){
       const id=group.key+'-'+name;
       const link=key==='tol'?'https://www.rsssf.org/tablesc/col'+name.slice(-4)+'.html':sources[key];
       const entry={id,group,name,value:values[i],note:values[cols.length]||'',link};
       entries.push(entry);byId.set(id,entry);book.ids.push(id);group.ids.push(id)
     }
   })
 }
 function honours(key,scope,rows){
   table(key,scope,'Títulos',rows.map(([name,years])=>[name,years.split(' ').length,years.replaceAll(' ',' · ')]))
 }
 chapter('co','Historia del Tolima','Historiador del Vinotinto y Oro','#921841','shirt');
 // Regular season only. Each campaign includes a short recap for the unlocked page.
 table('tol','Deportes Tolima · Todos contra todos','Puntos|Goles a favor|Victorias',[
   ['Apertura 2018',33,22,9,'3.º en la tabla. ¡Segunda estrella ante Nacional!'],
   ['Finalización 2018',39,34,12,'Líder con 12 triunfos en 19 fechas.'],
   ['Apertura 2019',32,27,9,'3.º en la tabla, con 16 goles en contra.'],
   ['Finalización 2019',32,24,9,'6.º en la tabla. Repitió el puntaje del Apertura.'],
   ['Apertura 2021',30,22,8,'5.º en la tabla. ¡Tercera estrella ante Millonarios!'],
   ['Finalización 2021',36,25,9,'Solo perdió dos partidos en la fase regular. Subcampeón ante el Cali.'],
   ['Apertura 2022',40,29,12,'2.º en la tabla. Llegó a la final contra Nacional.'],
   ['Finalización 2022',26,23,6,'14.º con seis triunfos y ocho empates.'],
   ['Apertura 2023',24,23,5,'13.º en la tabla, con nueve empates.'],
   ['Finalización 2023',37,23,11,'4.º en la tabla. Marcó 15 goles más en los cuadrangulares.'],
   ['Apertura 2024',38,31,11,'2.º, con los mismos puntos que Bucaramanga.'],
   ['Finalización 2024',34,25,10,'4.º en la tabla. Disputó la final contra Nacional.']
 ],'season');
 chapter('co','Liga colombiana','Enciclopedia de la liga','#115690','cup');
 table('liga','Primera A · Hasta 2025-II','Títulos|Subcampeonatos',[
   ['Atlético Nacional',18,12],['Millonarios',16,10],['América de Cali',15,7],
   ['Junior',11,10],['Deportivo Cali',10,14],['Santa Fe',10,7],
   ['Independiente Medellín',6,13],['Once Caldas',4,2],['Deportes Tolima',3,10,'Campeón en 2003-II, 2018-I y 2021-I.'],
   ['Deportivo Pasto',1,3],['Deportes Quindío',1,2],['Bucaramanga',1,1],['Cúcuta Deportivo',1,1],
   ['Boyacá Chicó',1,0],['Deportivo Pereira',1,0],['Unión Magdalena',1,0]
 ]);
 chapter('co','Apertura 2025','Analista del campeonato','#15626c','ball');
 table('apertura','Liga colombiana · Todos contra todos de 2025-I','Puntos|Goles a favor',[
   ['América de Cali',39,29],['Millonarios',38,30],['Junior',37,26],['Deportes Tolima',36,30],
   ['Atlético Nacional',35,37],['Santa Fe',33,28],['Once Caldas',33,26],['Independiente Medellín',32,19],
   ['Bucaramanga',29,24],['Alianza FC',29,23],['Deportivo Pasto',29,20],['Deportivo Pereira',28,22],
   ['Deportivo Cali',24,14],['Águilas Doradas',21,17],['Llaneros',20,20],['Fortaleza',20,15],
   ['Boyacá Chicó',20,14],['Envigado',18,16],['Unión Magdalena',11,14],['La Equidad',10,13]
 ]);
 chapter('co','Selección Colombia','Memoria de la Tricolor','#875416','star');
 const tricolor='Selección Colombia · Hasta el 18 nov 2025';
 table('seleccion',tricolor,'Partidos',[
   ['David Ospina',129],['James Rodríguez',122],['Juan Guillermo Cuadrado',116],['Carlos Valderrama',111],
   ['Radamel Falcao',104],['Mario Yepes',102],['Leonel Álvarez',101],['Carlos Sánchez',88],
   ['Freddy Rincón',84],['Luis Amaranto Perea',75],['Dávinson Sánchez',75],['Iván Córdoba',73],
   ['Óscar Córdoba',73],['Abel Aguilar',72],['Luis Díaz',70],['Pablo Armero',68],['René Higuita',68],['Arnoldo Iguarán',68]
 ],'player');
 sources.golesco=sources.seleccion;
 table('golesco',tricolor,'Goles',[
   ['Radamel Falcao',36],['Arnoldo Iguarán',25],['Luis Díaz',21],['Faustino Asprilla',20],['Freddy Rincón',17],
   ['Carlos Bacca',16],['Teófilo Gutiérrez',15],['Víctor Hugo Aristizábal',15],['Adolfo Valencia',14],
   ['Anthony de Ávila',13],['Willington Ortiz',12],['Carlos Valderrama',11],['Juan Guillermo Cuadrado',11],['Juan Pablo Ángel',9]
 ],'player');
 chapter('sa','Copa Libertadores','Rey de la Libertadores','#68408d','cup');
 honours('lib','Libertadores · Hasta 2025',[
   ['Independiente','1964 1965 1972 1973 1974 1975 1984'],['Boca Juniors','1977 1978 2000 2001 2003 2007'],
   ['Peñarol','1960 1961 1966 1982 1987'],['Estudiantes','1968 1969 1970 2009'],['Flamengo','1981 2019 2022 2025'],
   ['River Plate','1986 1996 2015 2018'],['Grêmio','1983 1995 2017'],['Nacional de Uruguay','1971 1980 1988'],
   ['Olimpia','1979 1990 2002'],['Santos','1962 1963 2011'],['São Paulo','1992 1993 2005'],['Palmeiras','1999 2020 2021'],
   ['Atlético Nacional','1989 2016'],['Cruzeiro','1976 1997'],['Internacional','2006 2010'],['Argentinos Juniors','1985'],
   ['Atlético Mineiro','2013'],['Botafogo','2024'],['Colo-Colo','1991'],['Corinthians','2012'],['Fluminense','2023'],
   ['LDU Quito','2008'],['Once Caldas','2004'],['Racing Club','1967'],['San Lorenzo','2014'],['Vasco da Gama','1998'],['Vélez Sarsfield','1994']
 ]);
 table('grupos','Libertadores 2024 · Fase de grupos','Goles a favor',[
   ['Fluminense',9],['Colo-Colo',4],['Cerro Porteño',4],['Alianza Lima',5],
   ['São Paulo',10],['Talleres',10],['Barcelona de Guayaquil',6],['Cobresal',3],
   ['The Strongest',8],['Grêmio',7],['Huachipato',7],['Estudiantes',7],
   ['Junior',7],['Botafogo',7],['LDU Quito',6],['Universitario',5],
   ['Bolívar',13],['Flamengo',11],['Palestino',6],['Millonarios',6],
   ['Palmeiras',14],['San Lorenzo',6],['Independiente del Valle',8],['Liverpool de Uruguay',6],
   ['Atlético Mineiro',14],['Peñarol',12],['Rosario Central',8],['Caracas',3],
   ['River Plate',12],['Nacional de Uruguay',8],['Libertad',7],['Deportivo Táchira',2]
 ]);
 chapter('sa','Copa Sudamericana','Coleccionista de copas','#284e99','cup');
 honours('sud','Sudamericana · Hasta 2025',[
   ['San Lorenzo','2002'],['Cienciano','2003'],['Boca Juniors','2004 2005'],['Pachuca','2006'],
   ['Arsenal de Sarandí','2007'],['Internacional','2008'],['LDU Quito','2009 2023'],['Independiente','2010 2017'],
   ['Universidad de Chile','2011'],['São Paulo','2012'],['Lanús','2013 2025'],['River Plate','2014'],
   ['Santa Fe','2015'],['Chapecoense','2016'],['Athletico Paranaense','2018 2021'],['Independiente del Valle','2019 2022'],
   ['Defensa y Justicia','2020'],['Racing Club','2024']
 ]);
 chapter('sa','Selecciones de América','Maestro de Sudamérica','#076357','ball');
 table('copa','Copa América · Hasta 2024','Títulos',[
   ['Argentina',16],['Uruguay',15],['Brasil',9],['Chile',2],['Paraguay',2],['Perú',2],['Colombia',1,'Campeón en casa en 2001.'],
   ['Bolivia',1],['Ecuador',0],['Venezuela',0]
 ],'country');
 table('elim','Eliminatorias de Conmebol · Mundial 2026','Puntos|Goles a favor|Victorias',[
   ['Argentina',38,31,12],['Ecuador',29,14,8],['Colombia',28,28,7,'Cerró con un triunfo 6-3 en Venezuela.'],
   ['Uruguay',28,22,7],['Brasil',28,24,8],['Paraguay',28,14,7],['Bolivia',20,17,6],['Venezuela',18,18,4],
   ['Perú',12,6,2],['Chile',11,9,2]
 ],'country');
 chapter('eu','Champions League','Cronista de Europa','#343b9f','cup');
 table('ucl','Copa de Europa y Champions · Hasta 2024/25','Títulos|Finales disputadas',[
   ['Real Madrid',15,18],['Milan',7,11],['Liverpool',6,10],['Bayern Múnich',6,11],['Barcelona',5,8],['Ajax',4,6],
   ['Inter de Milán',3,7],['Manchester United',3,5],['Chelsea',2,3],['Juventus',2,9],['Benfica',2,7],
   ['Nottingham Forest',2,2],['PSG',1,2],['Porto',2,2],['Borussia Dortmund',1,3],['Celtic',1,2],['Hamburgo',1,2],
   ['Marsella',1,2],['Steaua de Bucarest',1,2],['Aston Villa',1,1],['Estrella Roja',1,1],['Feyenoord',1,1],
   ['PSV',1,1],['Manchester City',1,2]
 ]);
 table('goleadores','Champions · 1992/93 a 2024/25 · Sin previas','Goles',[
   ['Cristiano Ronaldo',140],['Lionel Messi',129],['Karim Benzema',90],['Raúl González',71],['Thomas Müller',57],
   ['Ruud van Nistelrooy',56],['Thierry Henry',50],['Zlatan Ibrahimović',48],['Andriy Shevchenko',48],['Filippo Inzaghi',46]
 ],'player');
 sources.clubgol=sources.goleadores;
 table('clubgol','Champions · Solo con el club indicado · Hasta 2024/25','Goles sin previas',[
   ['Lionel Messi · Barcelona',120],['Cristiano Ronaldo · Real Madrid',105],['Karim Benzema · Real Madrid',78],
   ['Robert Lewandowski · Bayern',69],['Raúl González · Real Madrid',66],['Thomas Müller · Bayern',57]
 ],'player');
 chapter('eu','Eurocopa','Leyenda de la Euro','#106284','shirt');
 const euro='Eurocopa · Hasta 2024 · Sin eliminatorias';
 table('euro',euro,'Partidos',[
   ['Cristiano Ronaldo',30],['Pepe',23],['Manuel Neuer',20],['João Moutinho',19],['Toni Kroos',19],
   ['Leonardo Bonucci',18],['Harry Kane',18],['Bastian Schweinsteiger',18],['Gianluigi Buffon',17],
   ['Giorgio Chiellini',17],['Álvaro Morata',17],['Thomas Müller',17],['Antoine Griezmann',17]
 ],'player');
 chapter('world','Mundiales','Experto en Mundiales','#6d3691','ball');
 table('mundo','Mundiales · 1930 a 2022','Participaciones|Goles a favor',[
   ['Brasil',22,237],['Alemania',20,232,'Incluye los torneos de Alemania Occidental.'],['Italia',18,128],['Argentina',18,152],
   ['Francia',16,136],['Inglaterra',16,104],['España',16,108],['Países Bajos',11,96],['Uruguay',14,89],
   ['Bélgica',14,69],['Suecia',12,80],['México',17,62],['Portugal',8,61],['Polonia',9,49],['Suiza',12,50],
   ['Croacia',6,43],['Chile',9,40],['Estados Unidos',11,40],['Paraguay',8,30],['Corea del Sur',11,39],
   ['Colombia',6,32],['Japón',7,25],['Camerún',8,22]
 ],'country');
 chapter('world','Goleadores del Mundial','Artillero mundialista','#864029','star');
 table('mundialistas','Mundiales · Hasta Catar 2022','Goles',[
   ['Miroslav Klose',16],['Ronaldo Nazário',15],['Gerd Müller',14],['Just Fontaine',13],['Pelé',12],
   ['Jürgen Klinsmann',11],['Sándor Kocsis',11],['Teófilo Cubillas',10],['Gary Lineker',10],['Gabriel Batistuta',10],
   ['Thomas Müller',10],['Eusébio',9],['Jairzinho',9],['Paolo Rossi',9],['Roberto Baggio',9],['David Villa',9],
   ['Diego Maradona',8],['Rivaldo',8],['Careca',7],['Uwe Seeler',9]
 ],'player');
 return {chapters,groups,entries,byId}
})();

// An unordered pair is one matchup, whichever side is shown first.
function recordRound(book){
 if(book.round)return book.round;
 const {groups,entries,byId}=recordBook,owned=new Set(book.owned);
 const seen=new Set(book.seen),attempts=book.tries??={};
 const questions=[],used=new Set(),names=new Set(),topics=new Set();
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const regions=shuffle(['co','co','co','sa','sa','sa','eu','eu','world',book.alternate?'world':'co']);
 book.alternate=!book.alternate;
 function available(retry=false){
   const choices=[];
   for(const g of groups){
     const rows=g.ids.map(id=>byId.get(id));
     rows.forEach((a,i)=>{
       const options=[];
       rows.forEach((b,j)=>{
         if(a.value===b.value)return;
         const pair=g.key+':'+Math.min(i,j)+'-'+Math.max(i,j);
         if(retry||!seen.has(pair))options.push({base:b.id,pair});
       });
       if(options.length)choices.push({a,options})
     })
   }
   return choices
 }
 let choices=available(),boundary=0;
 // A repeatedly missed card can run out of opponents long before the whole deck
 // turns over. Allow a review for that card only, at most once per round.
 const eligible=new Set(choices.map(c=>c.a.id));
 const missing=entries.filter(a=>!owned.has(a.id)&&!eligible.has(a.id)&&attempts[a.id]);
 const reviews=missing.length?available(true).filter(c=>missing.includes(c.a)):[];
 for(const region of regions){
   if(!choices.length){boundary=questions.length;seen.clear();choices=available()}
   const review=reviews.filter(c=>!used.has(c.a.id)&&c.options.length);
   let pool=boundary||!review.length?choices:choices.concat(review);
   // Prefer missing entries, vary categories, and revisit mistakes after other cards.
   function prefer(test){const subset=pool.filter(test);if(subset.length)pool=subset}
   prefer(({a})=>!used.has(a.id));
   if(boundary)prefer(({a})=>!names.has(a.name));
   prefer(({a})=>!owned.has(a.id));
   prefer(({a})=>a.group.book.region===region);
   if(region==='co'&&!questions.some(q=>byId.get(q.target).group.kind==='season')){
     prefer(({a})=>a.group.kind==='season')
   }
   prefer(({a})=>!names.has(a.name));
   prefer(({a})=>!topics.has(a.group));
   const min=Math.min(...pool.map(({a})=>attempts[a.id]||0));
   prefer(({a})=>(attempts[a.id]||0)===min);
   const {a,options}=pick(pool);
   const fresh=options.filter(o=>!names.has(byId.get(o.base).name));
   const refs=fresh.length?fresh:options;
   // Preserve the last unused matchups of cards still to be collected.
   const spare=refs.filter(o=>owned.has(o.base)||choices.some(c=>c.a.id===o.base&&c.options.length>2));
   const {base,pair}=pick(spare.length?spare:refs);
   const retry=seen.has(pair);
   questions.push({target:a.id,base,pair,retry});
   for(const c of reviews)c.options=c.options.filter(o=>o.pair!==pair);
   names.add(a.name);names.add(byId.get(base).name);topics.add(a.group);
   used.add(a.id);seen.add(pair);
   choices=choices.filter(c=>{
     if(c.a.id===base||c.a.id===a.id)c.options=c.options.filter(o=>o.pair!==pair);
     return c.options.length
   })
 }
 book.seen=[...seen];
 book.round={questions:[...shuffle(questions.slice(0,boundary)),...shuffle(questions.slice(boundary))],index:0,right:0};
 save();return book.round
}

const countryIcons={'Argentina':'🇦🇷','Brasil':'🇧🇷','Colombia':'🇨🇴','Chile':'🇨🇱','Paraguay':'🇵🇾','Uruguay':'🇺🇾','Perú':'🇵🇪','Venezuela':'🇻🇪','Bolivia':'🇧🇴','Ecuador':'🇪🇨','Alemania':'🇩🇪','Italia':'🇮🇹','Francia':'🇫🇷','Inglaterra':'🏴󠁧󠁢󠁥󠁮󠁧󠁿','España':'🇪🇸','Países Bajos':'🇳🇱','Bélgica':'🇧🇪','Suecia':'🇸🇪','México':'🇲🇽','Portugal':'🇵🇹','Polonia':'🇵🇱','Suiza':'🇨🇭','Croacia':'🇭🇷','Estados Unidos':'🇺🇸','Corea del Sur':'🇰🇷','Japón':'🇯🇵','Camerún':'🇨🇲'};
function recordArt(entry){
 const {name,group}=entry;
 if(group.kind==='player'){
   const player=playerPool.find(p=>p.name===name.split(' · ')[0]);
   if(player)return '<span class="recordFace">'+footballer(player.portrait)+'</span>'
 }
 if(group.kind==='country')return '<span class="recordFlag" aria-hidden="true">'+countryIcons[name]+'</span>';
 return sprite(group.kind==='season'||name==='Deportes Tolima'?'shirt':group.kind==='player'?'ball':group.book.icon)
}
// Existing venue IDs from the stadium game. Shared grounds can appear for both clubs.
const recordVenues={
 'Deportes Tolima':0,'Atlético Nacional':7,'Independiente Medellín':7,Millonarios:6,'Santa Fe':6,
 'América de Cali':8,Junior:9,'Deportivo Cali':19,'Once Caldas':10,'Deportivo Pasto':15,
 'Deportes Quindío':13,Bucaramanga:16,'Cúcuta Deportivo':12,'Boyacá Chicó':14,'Deportivo Pereira':11,Envigado:18,
 'Boca Juniors':3,Flamengo:4,Fluminense:4,'River Plate':20,'Racing Club':21,Independiente:22,
 'San Lorenzo':23,'Rosario Central':24,'Nacional de Uruguay':30,Peñarol:31,'São Paulo':32,
 Palmeiras:33,Corinthians:34,Santos:35,Cruzeiro:36,Grêmio:37,Internacional:38,
 'Barcelona de Guayaquil':39,'LDU Quito':40,Universitario:43,'Real Madrid':44,Barcelona:45,
 'Manchester United':53,'Manchester City':54,Liverpool:55,Chelsea:57,'Aston Villa':61,
 'Borussia Dortmund':62,'Bayern Múnich':5,Milan:67,'Inter de Milán':67,Juventus:69,PSG:73,
 Marsella:75,Benfica:76,Porto:78,Ajax:79,Feyenoord:80,Celtic:81
};
function recordCard(entry,hidden=false){
 const venue=entry.group.kind==='club'?recordVenues[entry.name]:undefined;
 const art=venue===undefined?recordArt(entry):ground(venue);
 return '<div class="recordCard">'+art+'<b>'+entry.name+'</b><strong>'+(hidden?'?':entry.value)+'</strong></div>'
}
function recordQuiz(root,finish){
 const book=collection(6),run=recordRound(book),{entries,byId}=recordBook;
 function show(){
   const q=run.questions[run.index],a=byId.get(q.base),b=byId.get(q.target);
   const {group}=b,chapter=group.book,more=b.value>a.value;
   const answered=q.more!==undefined,hit=q.more===more;
   const header=`<div class="score">${q.retry?'Repaso':'Pregunta'} ${run.index+1} / 10<span>${run.right} aciertos</span></div>
     <div class="recordMatch" style="--ink:${chapter.color}">
     <small>${group.scope}</small><h3>${group.unit}</h3>
     <div class="recordPair">${recordCard(a)}${recordCard(b,!answered)}</div></div>`;
   const progress=`<div class="book-count">Libro de récords · ${book.owned.length} / ${entries.length}</div>`;
   if(!answered){
     root.innerHTML=header+`<p class="recordPrompt">¿La cifra de <b>${b.name.replace(' · ',' con ')}</b> es mayor o menor?</p>
       <div class="opts"><button class="option">Más</button><button class="option">Menos</button></div>${progress}`;
     root.querySelectorAll('.option').forEach((btn,i)=>btn.onclick=()=>{
       if(q.more!==undefined)return;
       q.more=i===0;
       book.tries[b.id]=(book.tries[b.id]||0)+1;
       if(q.more===more){
         run.right++;
         if(!book.owned.includes(b.id)){
           book.owned.push(b.id);q.fresh=true;
           q.badge=chapter.ids.every(id=>book.owned.includes(id))
         }
       }
       save();beep(q.more===more?880:160,.25);show()
     })
   }else{
     const award=q.badge?'🏆 '+chapter.badge+(book.owned.length===entries.length?' · ¡Libro completo!':''):q.fresh?'¡Nueva ficha! · '+chapter.title:'';
     root.innerHTML=header+`<div class="recordAnswer" aria-live="polite">
       <div class="verdictText ${hit?'hit':''}">${hit?'¡Correcto!':'Era «'+(more?'Más':'Menos')+'»'}</div>
       ${award?'<b class="yellow">'+award+'</b>':''}
       ${b.note?'<p>'+b.note+'</p>':''}${progress}</div>
       <button class="primary wide" id="next">${run.index===9?'Ver resultado':'Siguiente pregunta'}</button>`;
     $('#next').onclick=()=>{
       if(run.questions[run.index]!==q)return;
       if(++run.index===10){
         book.round=null;
         const earned=run.questions.filter(t=>t.fresh).length;
         finish(run.right*10,run.right+' aciertos de 10','<p>Fichas nuevas · '+earned+'<br>Libro de récords · '+book.owned.length+' / '+entries.length+'</p><button class="link" data-library>Ver mi libro</button>')
       }else{save();show()}
     }
   }
   modal.scrollTop=0
 }
 show()
}

function recordProgress(){
 const {entries,chapters}=recordBook,book=collection(6),owned=new Set(book.owned);
 const badges=chapters.filter(c=>c.ids.every(id=>owned.has(id)));
 const full=owned.size===entries.length;
 return `<section class="collection library"><div class="section">${headline('Libro de récords','cup')}<b class="yellow">${owned.size} / ${entries.length}</b></div>
 <progress max="${entries.length}" value="${owned.size}" aria-label="Fichas del libro"></progress>
 <p>${full?'¡El que más sabe de fútbol en Ibagué!':'En ¿Más o menos? acierta para guardar la ficha oculta. Completa cada capítulo para ganar su insignia.'}</p>
 <div class="bookBadges">${badges.map(c=>'<span>'+sprite('star')+c.badge+'</span>').join('')}</div>
 <div class="section"><button class="alt" data-library>Ver capítulos · ${badges.length}/${chapters.length}</button>
 <button class="primary" data-game="6">${day<opens[6]?dateOf(opens[6]):book.round?'Continuar':'Jugar'}</button></div></section>`
}
function openRecords(){
 const {chapters,entries}=recordBook,owned=new Set(collection(6).owned);
 openBox(`<div class="pad records"><small>Mi álbum · ${owned.size} / ${entries.length}</small><h2 id="modalTitle">Libro de récords</h2>
 ${owned.size===entries.length?'<p class="yellow">¡El que más sabe de fútbol en Ibagué!</p>':''}
 <p>Elige un capítulo para ver tus fichas y las que te faltan.</p>
 ${chapters.map((c,i)=>{
   const count=c.ids.filter(id=>owned.has(id)).length,done=count===c.ids.length;
   return `<button class="recordChapter" style="--ink:${c.color}" data-chapter="${i}">${sprite(done?'star':c.icon)}
     <span>${c.title}<progress aria-label="${c.title}" value="${count}" max="${c.ids.length}"></progress>
     ${done?'<small>'+c.badge+'</small>':''}</span><b>${count}/${c.ids.length} ›</b></button>`
 }).join('')}
 <button class="primary wide" data-game="6">${day<opens[6]?'Se abre el '+dateOf(opens[6]):collection(6).round?'Continuar partida':'Jugar ¿Más o menos?'}</button></div>`)
}
function openChapter(index){
 const {chapters,byId}=recordBook,chapter=chapters[index],owned=new Set(collection(6).owned);
 const count=chapter.ids.filter(id=>owned.has(id)).length;
 const first=chapter.groups.find(g=>g.ids.some(id=>owned.has(id)))||chapter.groups[0];
 openBox(`<div class="pad records" style="--ink:${chapter.color}">
 <button class="link" data-library>‹ Libro de récords</button>
 <h2 id="modalTitle">${chapter.title}</h2>
 <p class="yellow">${count} / ${chapter.ids.length} · ${count===chapter.ids.length?'🏆 '+chapter.badge:'Insignia por ganar · '+chapter.badge}</p>
 ${chapter.groups.map(g=>{
   const ids=g.ids.slice().sort((a,b)=>Number(owned.has(b))-Number(owned.has(a))||
     (g.kind==='season'?0:byId.get(a).name.localeCompare(byId.get(b).name,'es')));
   return `<details ${g===first?'open':''}><summary>${g.unit} · ${ids.filter(id=>owned.has(id)).length}/${ids.length}</summary>
     <p>${g.scope}</p>${ids.map(id=>{
       const item=byId.get(id);
       return owned.has(id)?`<details class="recordRow"><summary>${recordArt(item)}<b>${item.name}</b><strong>${item.value}</strong></summary>
         <p>${item.note?item.note+' · ':''}<a href="${item.link}" target="_blank" rel="noopener noreferrer">Ver fuente ↗</a></p></details>`:
         `<div class="recordRow missing">${sprite('lock')}<b>${item.name}</b><strong>?</strong></div>`
     }).join('')}</details>`
 }).join('')}</div>`)
}
