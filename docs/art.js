const glyphs={
 A:[30,63,51,63,51,51,51],B:[62,63,51,62,51,63,62],C:[31,63,48,48,48,63,31],
 D:[62,63,51,51,51,63,62],E:[63,63,48,62,48,63,63],F:[63,63,48,62,48,48,48],
 G:[31,63,48,55,51,63,31],H:[51,51,51,63,51,51,51],I:[15,15,6,6,6,15,15],
 J:[15,15,3,3,51,63,30],L:[48,48,48,48,48,63,63],M:[99,119,127,107,99,99,99],
 N:[51,59,59,63,55,55,51],O:[30,63,51,51,51,63,30],P:[62,63,51,63,62,48,48],
 R:[62,63,51,62,60,54,51],S:[31,63,48,30,3,63,62],T:[63,63,12,12,12,12,12],
 U:[51,51,51,51,51,63,30],V:[51,51,51,51,30,30,12],Z:[63,63,6,12,24,63,63]
};
function word(s,cl=''){
 let d='',x=0;
 for(const c of s){
 const w=c==='I'?4:c==='M'?7:6;
 if(c==='Ó')d+='M'+(x+3)+' -1h2v-1h-2z';
 glyphs[c==='Ó'?'O':c]?.forEach((row,y)=>{for(let i=0;i<w;i++)if(row&(1<<i))d+='M'+(x+w-i-1)+' '+y+'h1v1h-1z'});
 x+=c===' '?3:w+1;
 }
 return `<svg class="word ${cl}" role="img" aria-label="${s}" viewBox="0 0 ${x-1} 7"><path fill="currentColor" shape-rendering="crispEdges" d="${d}"/></svg>`
}
const palette={x:'#091635',w:'#fffdf4',s:'#b6dafe',b:'#4189de',r:'#ff344c',m:'#b70e31',y:'#ffda46',o:'#ed8717',g:'#56f0b2',d:'#16836c',a:'#771437',p:'#ffac70'};
const sprites={
 logo:'.......rrrrr../.....rrrrrrrr./....rrrrrmmrrr/...rrrrrrrrm.ss/..wwwwwwwwwww./..sssssssssss./..xwwwxxxwwwx./.xxwwwxxxwwwxx/.xxxwwwwwwwxxx/.wwwwxxxxxwwww/.wwwwxxxxxwwww/.swwwwxxxwwwss/..sxxxwwwxxxs./...sxxwwwxxs../.....sssss....',
 star:'.....y...../.....y...../....ywy..../....yyy..../yyyyyyyyyyy/.oyyyyyyyo./..oyyyyyo../..yyyyyyy../..yyyoyyy../.oyo...oyo./.o.......o.',
 pin:'...rrrr.../..rwwwrr../.rwrmmrrr./.rrmxxxmr./.rrmxxxmr./.rrrmmmrr./..rrrmmm../...rrmm.../....rm..../....m.....',
 gift:'..yy...yy../..yry.ymy../...yyyyy.../rrrrryrrrrr/rwrryyyrrmr/.mmmmymmmm./.rrryyyrrm./.rwryyyrrm./.rrryyyrrm./.mmmmymmmm.',
 pad:'..wwwwwwwww../.wsssssssssw./.sssxxssssssw/wssxxxxssrssw/wsssxxssysssw/wsssssbbssssw/wssswwwwwsssw/sssw.....wsss/.ss.......ss.',
 cup:'..yyyyyyy../yyywyyyyyyy/y.ywyyyyy.y/y.ywyyyyy.y/.oyyyyyyyo./...oyyyo.../....oyo..../.....y...../....yyy..../...ooooo...',
 shirt:'...y...y.../..yayyyay../.yyaaaaayy./yyayaayaayy/aaayyaayaa a/...yaayya.../...yaayya.../...yaayya.../...yyyyy...'.replace(' ',''),
 box:'...oooo.../.ooyyyyoo./oyyywyyyyo/oyyyywwyyo/ooooowwooo/oyyyywwyyo/oyyyyyyyyo/oyyyooyyyo/oooooooooo',
 lock:'...ssss.../..ss..ss../..ss..ss../.ssssssss./.sssxxsss./.sssxxsss./.ssssssss./.ssssssss.',
 keeper:'.....rrr..../....rrrrrw../...wwwwww.../...wpxpxw.../...wwpwww.../ww.wwwww..ww/ssrrwwwrrrss/..rrryyrrr../...rrrrrr.../...mmmmmm.../...xx..xx.../..xxx..xxx..',
 elf:'....ggw../...gggg../..ggggg../.wwwwwww./pppxppxpp/..ppppp../.ggrrrgg./.pgggggp./..ggogg../..xx.xx..',
 ball:'...wwxxw.../..wwwxxww../.xxwwwwwxx./xxxwwxwwxxx/wwwwxxxwwww/wwwxxxxxwww/swwwxxxwwws/.swwwwwwws./.sxxwwwxxs./..xxsssxx../...sssss...'
};
function sprite(name,cl=''){
 let rows=sprites[name].split('/'),paths={};
 rows.forEach((s,y)=>[...s].forEach((c,x)=>{if(palette[c])paths[c]=(paths[c]||'')+'M'+x+' '+y+'h1v1h-1z'}));
 return `<svg aria-hidden="true" class="sprite ${cl}" shape-rendering="crispEdges" viewBox="0 0 ${Math.max(...rows.map(s=>s.length))} ${rows.length}">${Object.entries(paths).map(([k,d])=>'<path fill="'+palette[k]+'" d="'+d+'"/>').join('')}</svg>`
}
const symbols={
 inicio:'M2 11 12 3l10 8M5 10v11h5v-6h4v6h5V10',
 viaje:'m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15',
 juegos:'M8 6h8q4 0 5 7l1 5q-1 5-6-1H8q-5 6-6 1l1-5q1-7 5-7ZM6 12h4m-2-2v4m7-1h.1m2-2h.1',
 album:'M9 4h11v15H9zM5 7 2 8l4 14 10-1m-4-10h5m-2.5-2.5v5',
 off:'M3 9h4l5-5v16l-5-5H3zM17 10l5 5m0-5-5 5',
 on:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
 close:'m5 5 14 14m0-14L5 19',mail:'M2 5h20v14H2zM3 6l9 7 9-7',
 check:'m4 12 5 5L20 6',clock:'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0'
}
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[name]+'"/></svg>'}
