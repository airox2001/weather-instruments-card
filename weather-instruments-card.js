/* Weather Instruments Card — a personal weather station (and optional weather alerts) as animated instruments.
 * Spinning anemometer and wind vane, rain gauge that fills (drops fall when it rains), barometer, sun/UV,
 * temperature, humidity and an alert banner (Italian Civil Protection DPC or any green/yellow/orange/red sensor).
 * Styles: futuristic, industrial, sport, retro. demo: true loops a 24 s "storm arrives" sequence with fake values. */
const WSC_VERSION = "1.0.0";
(()=>{ if(!document.getElementById('hac-font-2')){ const l=document.createElement('link'); l.id='hac-font-2'; l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;900&family=Rajdhani:wght@500;700&family=Righteous&display=swap'; document.head.appendChild(l); } })();

const WSC_T = {
  it:{title:'Stazione meteo',temp:'Temperatura',hum:'Umidità',wind:'Vento',gust:'Raffica',force:'Forza',rain:'Pioggia',rtd:'Pioggia oggi',pres:'Pressione',sun:'Sole e UV',sol:'Radiazione solare',
    bft:['Calma','Bava di vento','Brezza leggera','Brezza tesa','Vento moderato','Vento teso','Vento fresco','Vento forte','Burrasca','Burrasca forte','Tempesta','Fortunale','Uragano'],
    ri:['Asciutto','Pioggia debole','Pioggia moderata','Pioggia forte','Nubifragio'],bar:['Tempesta','Pioggia','Variabile','Bel tempo','Molto secco'],
    uvl:['Basso','Moderato','Alto','Molto alto','Estremo'],al:['Nessuna allerta','Allerta gialla','Allerta arancione','Allerta rossa'],na:'Allerte non disponibili',
    lv:{green:'verde',yellow:'giallo',orange:'arancione',red:'rosso'},pr:{none:'assenti',light:'deboli',moderate:'moderate',heavy:'forti',very_heavy:'molto forti'},
    cr:{absent:'assente',ordinary:'ordinaria',moderate:'moderata',high:'elevata'},on:'attivo',off:'nessuno',day:{today:'oggi',tomorrow:'domani'},
    kind:{alert:'Allerta',thunderstorm:'Temporali',thunderstorms:'Temporali',hydraulic:'Idraulico',hydrogeological:'Idrogeologico',precipitation:'Pioggia',criticality:'Criticità',vigilance:'Vigilanza'},
    cp:['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSO','SO','OSO','O','ONO','NO','NNO']},
  en:{title:'Weather station',temp:'Temperature',hum:'Humidity',wind:'Wind',gust:'Gust',force:'Force',rain:'Rain',rtd:'Rain today',pres:'Pressure',sun:'Sun & UV',sol:'Solar radiation',
    bft:['Calm','Light air','Light breeze','Gentle breeze','Moderate breeze','Fresh breeze','Strong breeze','Near gale','Gale','Strong gale','Storm','Violent storm','Hurricane'],
    ri:['Dry','Light rain','Moderate rain','Heavy rain','Violent rain'],bar:['Stormy','Rain','Change','Fair','Very dry'],
    uvl:['Low','Moderate','High','Very high','Extreme'],al:['No alerts','Yellow alert','Orange alert','Red alert'],na:'Alerts unavailable',
    lv:{green:'green',yellow:'yellow',orange:'orange',red:'red'},pr:{none:'none',light:'light',moderate:'moderate',heavy:'heavy',very_heavy:'very heavy'},
    cr:{absent:'none',ordinary:'ordinary',moderate:'moderate',high:'high'},on:'active',off:'none',day:{today:'today',tomorrow:'tomorrow'},
    kind:{alert:'Alert',thunderstorm:'Storms',thunderstorms:'Storms',hydraulic:'Hydraulic',hydrogeological:'Landslides',precipitation:'Rain',criticality:'Criticality',vigilance:'Vigilance'},
    cp:['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW']}
};
const WSC_K=['temperature','humidity','wind_speed','wind_gust','wind_direction','rain_rate','rain_today','pressure','uv','solar_radiation'];
const WSC_WU={'km/h':1,'kmh':1,'kph':1,'m/s':3.6,'mph':1.609344,'kn':1.852,'kt':1.852,'knots':1.852,'ft/s':1.09728};
const WSC_PU={hpa:1,mbar:1,mb:1,kpa:10,pa:.01,inhg:33.8639,mmhg:1.33322,psi:68.9476};
const WSC_UV=['#4CB648','#F2D21B','#F57F17','#E53935','#8E5BD6'];
const WSC_LV=['green','yellow','orange','red'];
const WSC_BF=[1,6,12,20,29,39,50,62,75,89,103,118];
/* demo timeline: s, temp, hum, wind, gust, dir, rain mm/h, rain today mm, hPa, UV, W/m², alert level */
const WSC_DM=[[0,24.6,48,3,6,200,0,.4,1016,6,720,0],[4,24.2,52,7,12,215,0,.4,1013,5,610,0],[6.5,21.8,63,21,33,245,0,.4,1007,3,300,1],
  [8.5,19.2,78,36,54,270,6,1.2,1001,1,110,1],[10.5,17.4,91,47,71,290,28,6.5,996,0,45,2],[14,16.5,96,53,79,300,44,18.2,994,0,30,2],
  [17,16.9,95,33,49,312,16,23.4,997,0,70,2],[19,17.8,91,17,27,322,3,24.4,1002,1,190,1],[21,19.2,84,8,14,330,0,24.6,1006,3,400,1],
  [22.5,21.5,70,5,10,300,0,24.6,1010,4,560,0],[24,24.6,48,3,6,200,0,.4,1016,6,720,0]];

const wsCl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const wsXY=(cx,cy,r,a)=>{ const d=a*Math.PI/180; return [(cx+r*Math.sin(d)).toFixed(1),(cy-r*Math.cos(d)).toFixed(1)]; };
const wsP=(cx,cy,r,a)=>wsXY(cx,cy,r,a).join(' ');
const wsArc=(cx,cy,r,a0,a1)=>a1-a0<.2?'':`M${wsP(cx,cy,r,a0)}A${r} ${r} 0 ${a1-a0>180?1:0} 1 ${wsP(cx,cy,r,a1)}`;
const wsTk=(cx,cy,r1,r2,st,a0,a1,sk)=>{ let d=''; for(let a=a0;a<=a1+1e-6;a+=st){ if(sk&&Math.abs(a%sk)<1e-6) continue; d+=`M${wsP(cx,cy,r1,a)}L${wsP(cx,cy,r2,a)}`; } return d; };
const wsLet=(T,r,nf)=>[0,90,180,270].map((a,i)=>{ const p=wsXY(110,110,r,a); return `<text x="${p[0]}" y="${p[1]}"${i?'':` fill="${nf}"`}>${T.cp[i*4]}</text>`; }).join('');
const wsRays=(n,fn)=>{ let s=''; for(let i=0;i<n;i++) s+=`<g transform="rotate(${(i*360/n).toFixed(1)})">${fn(i)}</g>`; return s; };
const wsRn=i=>{ const x=Math.sin(i*12.9898+78.233)*43758.5453; return x-Math.floor(x); };
const wsEsc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const wsBft=k=>{ let i=0; while(i<12&&k>=WSC_BF[i]) i++; return i; };
const wsRi=m=>m<=0?0:m<2.5?1:m<10?2:m<50?3:4;
const wsBs=p=>p<980?0:p<1000?1:p<1020?2:p<1040?3:4;
const wsUl=u=>u<3?0:u<6?1:u<8?2:u<11?3:4;
const wsRiv=(d,c,i,rc,o)=>[`${d}px ${d}px`,`calc(100% - ${d}px) ${d}px`,`${d}px calc(100% - ${d}px)`,`calc(100% - ${d}px) calc(100% - ${d}px)`].map(p=>`radial-gradient(circle at ${p},${c} 0 ${i}px,${rc} ${i+.5}px ${o}px,transparent ${o+.5}px)`).join(',');
const wsStars=f=>[[22,20,0],[98,14,.8],[104,50,1.6],[24,66,2.2]].map(([x,y,d])=>`<path class="tw" style="animation-delay:-${d}s" fill="${f}" d="M${x} ${y-4}l1.1 2.9 2.9 1.1-2.9 1.1L${x} ${y+4}l-1.1-2.9-2.9-1.1 2.9-1.1Z"/>`).join('');
const wsMoon=(f,s)=>`<g transform="translate(60 42)"><path d="M6-17A18 18 0 1 0 6 17A17 17 0 0 1 6-17Z" ${f}/></g>${wsStars(s)}`;
const WSC_I={
  drop:'<svg class="dr" viewBox="0 0 12 16" aria-hidden="true"><path d="M6 .8S1 7.2 1 10.6a5 5 0 0 0 10 0C11 7.2 6 .8 6 .8Z" fill="currentColor"/></svg>',
  wind:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  warn:'M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z',
  ok:'M12 1L3 5V11C3 16.55 6.84 21.74 12 23C17.16 21.74 21 16.55 21 11V5L12 1M10 17L6 13L7.41 11.59L10 14.17L16.59 7.58L18 9L10 17Z'
};

/* Family look (same values as the other cards) */
const WSC_S = {
  futuristic:{f:'Orbitron,"Segoe UI",sans-serif',n:'Orbitron,"Segoe UI",monospace',tx:'#dff8ff',dim:'#86aec4',acc:'#00E5FF',acc2:'#C77DFF',rn:'#9fe9ff',ro:.5,
    L:['#3DFFA8','#FFE14D','#FF9F1C','#FF3B5C'],Lt:['#04101f','#04101f','#04101f','#fff'],na:'#6f8aa3',bz:['#FF4D6D','#4DA6FF','#6f8aa3','#3DFFA8','#FFC24D'],
    bg:'radial-gradient(120% 90% at 0% 0%,#00E5FF22 0%,transparent 55%),linear-gradient(160deg,#060d1f,#0a1530 60%,#050a18)',
    deco:'repeating-linear-gradient(0deg,#ffffff06 0 1px,transparent 1px 18px),repeating-linear-gradient(90deg,#ffffff06 0 1px,transparent 1px 18px)',
    bd:'1px solid #00E5FF66',r:'18px',sh:'0 0 14px #00E5FF2a'},
  industrial:{f:'"Arial Black","Arial Bold",Arial,sans-serif',n:'"Courier New",Courier,monospace',tx:'#f3e7c4',dim:'#c2b48e',acc:'#E0A800',acc2:'#c0161c',rn:'#c8d6e4',ro:.4,
    L:['#3f9e45','#E0A800','#e8740c','#d0191f'],Lt:['#fff','#111','#111','#fff'],na:'#6b6e74',bz:['#c0161c','#3a7cc4','#8a8f98','#3f9e45','#E0A800'],
    bg:'linear-gradient(160deg,#4a4d52,#2c2e32 60%,#1f2023)',
    deco:wsRiv(14,'#9a9ea6',3,'#3a3c40',4.5)+',repeating-linear-gradient(90deg,#ffffff05 0 2px,transparent 2px 6px)',
    bd:'3px solid #6b6e74',r:'10px',sh:'0 4px 16px #0009'},
  sport:{f:'Rajdhani,"Segoe UI",sans-serif',n:'Orbitron,"Segoe UI",monospace',tx:'#ffffff',dim:'#a8a8a8',acc:'#FF2A2A',acc2:'#FF6A00',rn:'#ffffff',ro:.38,
    L:['#22DD5F','#FFD000','#FF6A00','#FF2A2A'],Lt:['#0a0a0a','#0a0a0a','#fff','#fff'],na:'#555',bz:['#FF2A2A','#2A8CFF','#777','#22DD5F','#FF6A00'],
    bg:'linear-gradient(135deg,#151515,#0a0a0a)',
    deco:'repeating-linear-gradient(45deg,#ffffff07 0 4px,transparent 4px 8px),repeating-linear-gradient(-45deg,#00000040 0 4px,transparent 4px 8px),linear-gradient(180deg,transparent 0 calc(100% - 16px),#FF2A2A calc(100% - 16px) calc(100% - 12px),transparent calc(100% - 12px) calc(100% - 8px),#FF6A00 calc(100% - 8px) calc(100% - 5px),transparent calc(100% - 5px))',
    bd:'1px solid #FF2A2A88',r:'14px',sh:'0 0 14px #FF2A2A2a'},
  retro:{f:'Righteous,"Trebuchet MS",sans-serif',n:'Righteous,"Trebuchet MS",sans-serif',tx:'#3d2b1f',dim:'#7a6450',acc:'#2a9d8f',acc2:'#e76f51',rn:'#3d7ea6',ro:.38,
    L:['#4c9a5b','#e9c46a','#e98a3a','#d1342f'],Lt:['#fffaf0','#3d2b1f','#fffaf0','#fffaf0'],na:'#b8a88a',bz:['#d1342f','#3d7ea6','#b8a88a','#2a9d8f','#e9a23b'],
    bg:'linear-gradient(170deg,#f3e9d2,#e6d9bb)',deco:'radial-gradient(130% 70% at 50% -10%,#ffffff80,transparent 60%)',
    bd:'3px solid #c9ccd1',r:'22px',sh:'0 10px 26px #0000004d,inset 0 0 0 1px #ffffffb0'}
};
/* gradient: kind l/r, id, geometry attributes, 'offset:colour[:opacity] ...' */
const wsG=(k,id,a,st)=>`<${k=='l'?'linear':'radial'}Gradient id="${id}" ${a}>${st.split(' ').map(x=>{ const [o,c,p]=x.split(':'); return `<stop offset="${o}" stop-color="${c}"${p?` stop-opacity="${p}"`:''}/>`; }).join('')}</${k=='l'?'linear':'radial'}Gradient>`;
const WSC_DEF={
  futuristic:wsG('l','wsw','','0:#00E5FF:0 1:#00E5FF:.32')+wsG('l','wfw','x2="0" y2="1"','0:#62f3ff 1:#1e6fff'),
  industrial:wsG('l','wib','y2="1"','0:#fbe7a1 .45:#c9a03c 1:#6e5214')+wsG('r','wif','cx=".45" cy=".4" r=".7"','0:#fbf6e6 1:#d4c6a0')+wsG('l','wis','','0:#6b6e74 .45:#d5d8dc 1:#5b5e64')+wsG('r','wic','cx=".35" cy=".35" r=".75"','0:#f0f2f4 .55:#9aa0a8 1:#3a3c40')+wsG('l','wiw','x2="0" y2="1"','0:#6aa8e6 1:#2a5c94'),
  sport:'<pattern id="wcf" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#141414"/><rect width="3" height="3" fill="#1d1d1d"/><rect x="3" y="3" width="3" height="3" fill="#1d1d1d"/></pattern>'+wsG('l','wrd','y2="1"','0:#FF2A2A 1:#FF6A00')+wsG('l','wbl','x2="0" y2="1"','0:#4DB8FF 1:#1e6fff')+wsG('r','wsn','cx=".38" cy=".35" r=".75"','0:#FFD000 .55:#FF6A00 1:#FF2A2A'),
  retro:wsG('l','wrc','x2="0" y2="1"','0:#f8f9fa .48:#b4b9c0 .55:#959aa2 1:#eceef0')+wsG('r','wrb','cx=".38" cy=".35" r=".7"','0:#f4f6f8 .6:#9aa0a8 1:#555b63')+wsG('r','wbk','cx=".38" cy=".32" r=".75"','0:#8a5a3c .55:#4a2716 1:#241006')+wsG('l','wtw','x2="0" y2="1"','0:#5cc3b6 1:#1f7f74')
};
const wsCloud=(k,f,dc)=>`<g transform="${['','translate(34 14) scale(.62)','translate(-4 -4)','translate(-6 -8)'][k]}"><path d="M64 82H104A11 11 0 0 0 103 60A15 15 0 0 0 75 56A11 11 0 0 0 64 82Z" ${f}/>${k===3?[72,84,96].map((x,i)=>`<g transform="translate(${x} 86)"><path class="cd" d="M1-3L-1 3" stroke="${dc}" stroke-width="2" stroke-linecap="round" style="animation-delay:-${(i*.27).toFixed(2)}s"/></g>`).join(''):''}</g>`;

/* Drawings, one set per style: wind dial (face, vane, rotor), rain gauge (g), barometer (b), sun/moon/cloud */
const WSC_A={
  futuristic:{
    face:T=>`<circle cx="110" cy="110" r="107" fill="#040b1b" stroke="#00E5FF" stroke-opacity=".6" stroke-width="1.4" class="ng"/><circle cx="110" cy="110" r="99" fill="none" stroke="#00E5FF" stroke-opacity=".08" stroke-width="8"/>
<g class="sw"><path d="M110 110L44.4 31.9A102 102 0 0 1 110 8Z" fill="url(#wsw)"/></g>
<path d="${wsTk(110,110,96,102,5,0,355,45)}" stroke="#00E5FF" stroke-opacity=".5"/><path d="${wsTk(110,110,91,104,45,0,315)}" stroke="#00E5FF" stroke-width="2.2" class="ng"/>
<circle cx="110" cy="110" r="74" fill="none" stroke="#C77DFF" stroke-opacity=".45" stroke-dasharray="2 5"/><circle cx="110" cy="110" r="46" fill="#00E5FF0a" stroke="#00E5FF" stroke-opacity=".28"/>
<g font-family="Orbitron,sans-serif" font-weight="700" font-size="14" fill="#00E5FF" text-anchor="middle" dominant-baseline="central" class="ng">${wsLet(T,83,'#C77DFF')}</g>`,
    vane:'<path d="M0-46V46" stroke="#00E5FF" stroke-width="1.6" stroke-opacity=".75"/><path d="M0-72L8-52L0-56L-8-52Z" fill="#00E5FF" class="ng"/><path d="M0 47L9 70L0 64L-9 70Z" fill="#C77DFF33" stroke="#C77DFF" stroke-width="1.6" stroke-linejoin="round" class="vg"/>',
    arm:'stroke="#00E5FF" stroke-width="2" stroke-opacity=".9"',cup:'fill="#0a2448" stroke="#00E5FF" stroke-width="1.8"',blur:'#00E5FF',drop:'#7fefff',
    hub:'<circle r="9" fill="#060d1f" stroke="#C77DFF" stroke-width="2.2" class="vg"/><circle r="3.4" fill="#C77DFF"/>',
    g:{back:'<path d="M20 30H80L63 45H37Z" fill="#00E5FF12" stroke="#00E5FF" stroke-width="1.3" stroke-linejoin="round" class="ng"/><rect x="33" y="44" width="34" height="69" rx="4" fill="#00E5FF0a" stroke="#00E5FF" stroke-opacity=".75" stroke-width="1.3"/>',
      water:'url(#wfw)',surf:'#d8fcff',tick:'#00E5FF',lab:'font-family="Orbitron,sans-serif" font-size="8" fill="#86aec4"',front:'<path d="M39 50V106" stroke="#fff" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"/>'},
    b:{face:'<circle cx="60" cy="60" r="57" fill="#040b1b" stroke="#00E5FF" stroke-opacity=".6" stroke-width="1.2" class="ng"/><circle cx="60" cy="60" r="51" fill="none" stroke="#00E5FF" stroke-opacity=".1" stroke-width="3"/>',
      tk:'#00E5FF',lab:'font-family="Orbitron,sans-serif" font-size="6.2" fill="#86aec4"',needle:'<path d="M-1.8 9L0-43L1.8 9Z" fill="#00E5FF" class="ng"/>',cap:'<circle r="5.5" fill="#060d1f" stroke="#C77DFF" stroke-width="1.8" class="vg"/>'},
    sun:`<g transform="translate(60 42)"><g id="ry"><g class="spn sg" stroke="#FFC24D" stroke-width="2.6" stroke-linecap="round">${wsRays(12,()=>'<path d="M0-24V-34"/>')}</g></g><circle r="17" fill="#FFC24D1c" stroke="#FFC24D" stroke-width="2" class="sg"/><circle r="10" fill="#FFC24D" class="sg"/></g>`,
    moon:wsMoon('fill="#dff8ff" class="ng"','#00E5FF'),
    cf:['fill="#0d2242e6" stroke="#9fd8ff" stroke-width="1.4"','fill="#0b1c38f2" stroke="#4DA6FF" stroke-width="1.6"','fill="#07142a" stroke="#4DA6FF" stroke-width="1.8"']
  },
  industrial:{
    face:T=>`<rect x="3" y="3" width="214" height="214" rx="14" fill="url(#wis)" stroke="#18191b" stroke-width="2"/>${[[17,17],[203,17],[17,203],[203,203]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="url(#wic)" stroke="#2a2b2e"/>`).join('')}
<circle cx="110" cy="110" r="107" fill="#151515"/><circle cx="110" cy="110" r="105" fill="url(#wib)"/><circle cx="110" cy="110" r="97.5" fill="#1e1e1e"/><circle cx="110" cy="110" r="96" fill="url(#wif)"/>
<path d="${wsTk(110,110,89,95,5,0,355,45)}" stroke="#2a2418" stroke-width=".9"/><path d="${wsTk(110,110,85,95,45,0,315)}" stroke="#2a2418" stroke-width="2.4"/>
<circle cx="110" cy="110" r="48" fill="none" stroke="#2a2418" stroke-opacity=".25" stroke-width="1.2"/>
<g font-family="'Arial Black',Arial,sans-serif" font-size="15" fill="#2a2418" text-anchor="middle" dominant-baseline="central">${wsLet(T,76,'#c0161c')}</g>`,
    vane:'<path d="M-2.2-46H2.2V46H-2.2Z" fill="#2a2a2a"/><path d="M0-70L12-47H4V-44H-4V-47H-12Z" fill="#c0161c" stroke="#5a0a0c" stroke-linejoin="round"/><path d="M-13 72L-4 48H4L13 72L0 65Z" fill="#3a3c40" stroke="#111" stroke-linejoin="round"/>',
    arm:'stroke="#3a3c40" stroke-width="4"',cup:'fill="url(#wic)" stroke="#1a1a1a" stroke-width="1.2"',blur:'#6b6e74',drop:'#7fb8ff',
    hub:'<circle r="10" fill="url(#wib)" stroke="#3a2a08"/><circle r="3" fill="#222"/>',
    glass:'<path d="M30 104A80 80 0 0 1 150 40A90 90 0 0 0 30 104Z" fill="#fff" opacity=".16"/>',
    g:{back:'<path d="M18 28H82L65 44H35Z" fill="url(#wib)" stroke="#3a2a08" stroke-linejoin="round"/><rect x="30" y="43" width="40" height="73" rx="3" fill="url(#wis)" stroke="#111" stroke-width="1.2"/><rect x="34.5" y="45.5" width="31" height="65.5" rx="2" fill="#0d1620" stroke="#000"/>',
      water:'url(#wiw)',surf:'#cfe6ff',tick:'#f3e7c4',lab:'font-family="\'Courier New\',monospace" font-weight="700" font-size="9" fill="#f3e7c4"',
      front:'<rect x="28" y="42" width="44" height="5" rx="1.5" fill="url(#wib)" stroke="#3a2a08" stroke-width=".6"/><rect x="28" y="111" width="44" height="6" rx="1.5" fill="url(#wib)" stroke="#3a2a08" stroke-width=".6"/><g fill="#3a2a08"><circle cx="31" cy="44.5" r="1"/><circle cx="69" cy="44.5" r="1"/><circle cx="31" cy="114" r="1"/><circle cx="69" cy="114" r="1"/></g><path d="M38 49V107" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>'},
    b:{face:'<circle cx="60" cy="60" r="59" fill="#151515"/><circle cx="60" cy="60" r="57" fill="url(#wib)"/><circle cx="60" cy="60" r="51.5" fill="#1e1e1e"/><circle cx="60" cy="60" r="50" fill="url(#wif)"/>',
      tk:'#2a2418',lab:'font-family="\'Courier New\',monospace" font-weight="700" font-size="7" fill="#2a2418"',needle:'<path d="M-1.8 4L0-43L1.8 4Z" fill="#c0161c"/><path d="M-1.4 4H1.4L.7 13H-.7Z" fill="#2a2a2a"/>',
      cap:'<circle r="5.5" fill="url(#wib)" stroke="#3a2a08" stroke-width=".8"/><circle r="1.6" fill="#222"/>',glass:'<path d="M17 58A43 43 0 0 1 88 25A49 49 0 0 0 17 58Z" fill="#fff" opacity=".2"/>'},
    sun:`<g transform="translate(60 42)"><g id="ry"><g class="spn">${wsRays(12,()=>'<rect x="-2.6" y="-35" width="5.2" height="11" rx="1" fill="#E0A800" stroke="#3a2a08" stroke-width=".8"/>')}</g></g><circle r="18" fill="url(#wib)" stroke="#3a2a08" stroke-width="1.2"/><circle r="12.5" fill="none" stroke="#3a2a08" stroke-opacity=".45" stroke-width="1.2" stroke-dasharray="2 2.4"/><circle r="4" fill="#3a2a08" opacity=".35"/></g>`,
    moon:wsMoon('fill="url(#wib)" stroke="#3a2a08" stroke-width="1.2"','#E0A800'),
    cf:['fill="url(#wis)" stroke="#18191b" stroke-width="1.4"','fill="#80848b" stroke="#18191b" stroke-width="1.4"','fill="#4a4d52" stroke="#111" stroke-width="1.4"']
  },
  sport:{
    face:T=>`<circle cx="110" cy="110" r="108" fill="#0b0b0b" stroke="#2c2c2c" stroke-width="2"/><circle cx="110" cy="110" r="91" fill="url(#wcf)" stroke="#FF2A2A" stroke-opacity=".55" stroke-width="1.4"/>
<path d="${wsTk(110,110,84,89,15,0,345,90)}" stroke="#777" stroke-width="1.2"/><circle cx="110" cy="110" r="48" fill="none" stroke="#333" stroke-width="1.5"/>
<g font-family="Orbitron,sans-serif" font-style="italic" font-weight="900" font-size="15" fill="#fff" text-anchor="middle" dominant-baseline="central">${wsLet(T,75,'#FF2A2A')}</g>`,
    vane:'<path d="M0-46V46" stroke="#FF2A2A" stroke-width="3"/><path d="M0-70L13-47L0-54L-13-47Z" fill="#fff" stroke="#FF2A2A" stroke-width="2" stroke-linejoin="round"/><path d="M-9 60L0 52L9 60M-9 70L0 62L9 70" fill="none" stroke="#FF6A00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    arm:'stroke="#262626" stroke-width="4.5"',cup:'fill="url(#wrd)" stroke="#000" stroke-width="1"',blur:'#FF2A2A',drop:'#4DB8FF',
    hub:'<circle r="10" fill="#fff" stroke="#FF2A2A" stroke-width="3"/><circle r="3" fill="#111"/>',
    g:{back:'<path d="M20 30H80L63 45H37Z" fill="url(#wrd)" stroke="#000" stroke-linejoin="round"/><rect x="33" y="44" width="34" height="70" rx="3" fill="#0d0d0d" stroke="#FF2A2A" stroke-width="2"/>',
      water:'url(#wbl)',surf:'#bfe6ff',tick:'#f4f4f4',lab:'font-family="Orbitron,sans-serif" font-style="italic" font-weight="700" font-size="8" fill="#a8a8a8"',front:'<path d="M39 50V106" stroke="#fff" stroke-opacity=".2" stroke-width="2"/>'},
    b:{face:'<circle cx="60" cy="60" r="58" fill="#0b0b0b" stroke="#2c2c2c" stroke-width="2"/><circle cx="60" cy="60" r="51" fill="url(#wcf)" stroke="#FF2A2A" stroke-opacity=".5"/>',
      tk:'#e6e6e6',lab:'font-family="Orbitron,sans-serif" font-style="italic" font-weight="700" font-size="6.2" fill="#bdbdbd"',needle:'<path d="M-2 9L0-44L2 9Z" fill="#FF2A2A"/>',cap:'<circle r="5.5" fill="#fff" stroke="#FF2A2A" stroke-width="2"/>'},
    sun:`<g transform="translate(60 42)"><g id="ry"><g class="spn">${wsRays(12,()=>'<path d="M-3.6-23L0-36L3.6-23Z" fill="#FF6A00"/>')}</g></g><circle r="18" fill="url(#wsn)"/><path d="M-11-6A12 12 0 0 1 2-13" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/></g>`,
    moon:wsMoon('fill="#f4f4f4"','#FF6A00'),
    cf:['fill="#3a3a3a" stroke="#777" stroke-width="1.4"','fill="#2a2a2a" stroke="#666" stroke-width="1.4"','fill="#1c1c1c" stroke="#FF2A2A" stroke-width="1.6"']
  },
  retro:{
    face:T=>`<circle cx="110" cy="110" r="109" fill="url(#wrc)"/><circle cx="110" cy="110" r="101" fill="#fffaf0" stroke="#bdb39c" stroke-width=".8"/>
<path d="M110 36L120 100L184 110L120 120L110 184L100 120L36 110L100 100Z" fill="#2a9d8f" opacity=".13"/><path d="M110 110L152 68L118 110L152 152L110 118L68 152L102 110L68 68Z" fill="#e76f51" opacity=".1"/>
<path d="${wsTk(110,110,93,99,5,0,355,45)}" stroke="#3d2b1f" stroke-width=".8"/><path d="${wsTk(110,110,88,99,45,0,315)}" stroke="#3d2b1f" stroke-width="2"/>
<circle cx="110" cy="110" r="47" fill="none" stroke="#2a9d8f" stroke-opacity=".4" stroke-width="1.5"/>
<g font-family="Righteous,'Trebuchet MS',sans-serif" font-size="17" fill="#3d2b1f" text-anchor="middle" dominant-baseline="central">${wsLet(T,79,'#e76f51')}</g>`,
    vane:'<path d="M0-46V46" stroke="#3d2b1f" stroke-width="2.4"/><path d="M0-71L12-48Q0-53-12-48Z" fill="#e76f51" stroke="#fffaf0" stroke-width="1.4" stroke-linejoin="round"/><path d="M0 48L-11 72L0 66L11 72Z" fill="#2a9d8f" stroke="#fffaf0" stroke-width="1.4" stroke-linejoin="round"/>',
    arm:'stroke="#9aa0a8" stroke-width="3.5"',cup:'fill="url(#wrb)" stroke="#7d828a" stroke-width=".8"',blur:'#9aa0a8',drop:'#3d7ea6',
    hub:'<circle r="11" fill="url(#wbk)"/><circle r="9" fill="none" stroke="#1a0c05" stroke-width="2" stroke-dasharray="1.2 1.6" opacity=".55"/><circle r="3" fill="#e76f51"/>',
    glass:'<path d="M28 98A84 84 0 0 1 140 26A92 92 0 0 0 28 98Z" fill="#fff" opacity=".5"/>',
    g:{back:'<path d="M18 28H82L65 42H35Z" fill="url(#wrc)" stroke="#8e939b" stroke-width=".8" stroke-linejoin="round"/><rect x="31" y="40" width="38" height="6" rx="2.5" fill="url(#wrc)" stroke="#8e939b" stroke-width=".6"/><rect x="33.5" y="45" width="33" height="67" rx="6" fill="#ffffffb0" stroke="#b8b0a0"/>',
      water:'url(#wtw)',surf:'#d9f3ef',tick:'#3d2b1f',lab:'font-family="Righteous,\'Trebuchet MS\',sans-serif" font-size="9" fill="#3d2b1f"',
      front:'<rect x="29" y="109" width="42" height="8" rx="3.5" fill="url(#wrc)" stroke="#8e939b" stroke-width=".6"/><path d="M39 51V105" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>'},
    b:{face:'<circle cx="60" cy="60" r="58" fill="url(#wrc)"/><circle cx="60" cy="60" r="51.5" fill="#fffaf0" stroke="#bdb39c" stroke-width=".6"/>',
      tk:'#3d2b1f',lab:'font-family="Righteous,\'Trebuchet MS\',sans-serif" font-size="7" fill="#3d2b1f"',
      needle:'<path d="M-1.3 12L0-44L1.3 12Z" fill="#3d2b1f"/><path d="M0-45L-3-35H3Z" fill="#e76f51"/><circle cy="10" r="3" fill="none" stroke="#3d2b1f" stroke-width="1.3"/>',
      cap:'<circle r="6.5" fill="url(#wbk)"/><circle r="5" fill="none" stroke="#1a0c05" stroke-width="1.4" stroke-dasharray="1 1.3" opacity=".6"/><circle r="1.8" fill="#c9ccd1"/>',
      glass:'<path d="M15 56A45 45 0 0 1 86 22A50 50 0 0 0 15 56Z" fill="#fff" opacity=".55"/>'},
    sun:`<g transform="translate(60 42)"><g id="ry"><g class="spn">${wsRays(16,i=>i%2?'<path d="M-2.2-21L0-30L2.2-21Z" fill="#e76f51"/>':'<path d="M-3.2-21L0-37L3.2-21Z" fill="#e9a23b"/>')}</g></g><circle r="17" fill="#f4c35a" stroke="#e76f51" stroke-width="2"/><circle cx="-5" cy="-3" r="1.7" fill="#3d2b1f"/><circle cx="5" cy="-3" r="1.7" fill="#3d2b1f"/><path d="M-6 4Q0 9.5 6 4" fill="none" stroke="#3d2b1f" stroke-width="1.7" stroke-linecap="round"/><circle cx="-9" cy="3" r="2.2" fill="#e76f51" opacity=".45"/><circle cx="9" cy="3" r="2.2" fill="#e76f51" opacity=".45"/></g>`,
    moon:wsMoon('fill="#f4c35a" stroke="#e76f51" stroke-width="1.6"','#2a9d8f'),
    cf:['fill="#fffaf0" stroke="#b8b0a0" stroke-width="1.6"','fill="#e9e4d8" stroke="#9e958a" stroke-width="1.6"','fill="#a3acb6" stroke="#6d757e" stroke-width="1.6"']
  }
};

const WSC_CSS={
futuristic:`
ha-card::after{content:'';position:absolute;left:0;right:0;height:40%;top:-40%;background:linear-gradient(180deg,transparent,#00E5FF10,transparent);animation:wsscan 5s linear infinite;pointer-events:none}
@keyframes wsscan{to{top:110%}}
.nm{font-weight:700;font-size:14px;letter-spacing:3px;text-transform:uppercase;color:#00E5FF;text-shadow:0 0 10px #00E5FF88}
.cx{font:700 9.5px Orbitron,sans-serif;letter-spacing:1.5px;color:#9fdcff;border:1px solid #4DA6FF;background:#4DA6FF1a;border-radius:20px;box-shadow:0 0 10px #4DA6FF55;text-shadow:0 0 6px #4DA6FF}
.cx.w{color:#ecdcff;border-color:#C77DFF;background:#C77DFF1a;box-shadow:0 0 10px #C77DFF55;text-shadow:0 0 6px #C77DFF}
.bn{height:1px;background:linear-gradient(90deg,transparent,#00E5FF 20%,#C77DFF 80%,transparent);box-shadow:0 0 8px #00E5FF}
.k{font-size:9px;letter-spacing:1.8px}
.tv{font-size:44px;color:#f2fdff;text-shadow:0 0 16px #00E5FF,0 0 2px #00E5FF}
.hm{color:#c9f3ff}.dr{color:#00E5FF;filter:drop-shadow(0 0 3px #00E5FF)}
.hb{height:5px;background:#00E5FF14;border-radius:3px;box-shadow:inset 0 0 0 1px #00E5FF33}.hb i{border-radius:3px;background:linear-gradient(90deg,#00E5FF,#C77DFF);box-shadow:0 0 8px #00E5FF}
.sp{background:linear-gradient(90deg,#00E5FF88,transparent);opacity:1}
.dc{font-size:10px;color:#ecdcff;border:1px solid #C77DFF;background:#C77DFF1a;border-radius:20px;text-shadow:0 0 6px #C77DFF;box-shadow:0 0 8px #C77DFF44}
.wv b{color:#f2fdff;text-shadow:0 0 12px #00E5FF}
.s{font:500 14px Rajdhani,"Segoe UI",sans-serif;color:#9fc6d8}
.tl{background:linear-gradient(160deg,#10264cb0,#071229c8);border:1px solid #00E5FF2e;border-radius:8px;box-shadow:inset 0 0 22px #00E5FF0e,0 6px 16px #0007}
.tl::before{content:'';position:absolute;inset:-1px;pointer-events:none;background:linear-gradient(#00E5FF,#00E5FF) 0 0/12px 2px,linear-gradient(#00E5FF,#00E5FF) 0 0/2px 12px,linear-gradient(#C77DFF,#C77DFF) 100% 100%/12px 2px,linear-gradient(#C77DFF,#C77DFF) 100% 100%/2px 12px;background-repeat:no-repeat;filter:drop-shadow(0 0 3px #00E5FF88)}
.v{font-size:19px;color:#eafcff;text-shadow:0 0 10px #00E5FF99}
.al{background:color-mix(in srgb,var(--lc) 10%,#050b1a);border:1px solid var(--lc);border-radius:10px;box-shadow:0 0 14px color-mix(in srgb,var(--lc) 30%,transparent),inset 0 0 22px color-mix(in srgb,var(--lc) 14%,transparent)}
.ai{color:var(--lc);filter:drop-shadow(0 0 4px var(--lc))}
.at{font:700 13px Orbitron,sans-serif;letter-spacing:2px;color:var(--lc);text-shadow:0 0 10px var(--lc)}
.ar{font:500 14px Rajdhani,sans-serif;color:#cfefff}
.c{font:500 14px Rajdhani,sans-serif;background:#00000059;border:1px solid #ffffff1c;border-radius:6px;color:#cfefff}
.c b{font:700 9px Orbitron,sans-serif;letter-spacing:1px;color:#fff}`,
industrial:`
ha-card{padding:18px 18px 22px}
.hz{display:block;position:absolute;left:0;right:0;bottom:0;height:7px;background:repeating-linear-gradient(-45deg,#E0A800 0 10px,#111 10px 20px);background-size:28px 7px;opacity:0;transition:opacity .6s;z-index:2}
ha-card.run .hz{opacity:1;animation:wshz 1s linear infinite}
@keyframes wshz{to{background-position:28px 0}}
.nm span{display:inline-block;max-width:100%;box-sizing:border-box;position:relative;background:linear-gradient(#f3d77f,#b88a2a);color:#1a1a1a;padding:6px 26px;border:1px solid #111;border-radius:3px;box-shadow:inset 0 1px 0 #fff9,inset 0 -2px 0 #0003,0 2px 0 #000a;font-size:13px;letter-spacing:2.5px;text-transform:uppercase;text-shadow:0 1px 0 #fff6}
.nm span::before,.nm span::after{content:'';position:absolute;top:50%;width:7px;height:7px;margin-top:-3.5px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fffa 0 1px,#8a6a1f 2px,#3d2c06 3.5px)}
.nm span::before{left:9px}.nm span::after{right:9px}
.cx{font:900 10px "Arial Black",Arial,sans-serif;letter-spacing:1px;color:#111;background:repeating-linear-gradient(-45deg,#111 0 3px,#E0A800 3px 6px) left/10px 100% no-repeat,#E0A800;padding:5px 8px 4px 16px;border:1px solid #111;border-radius:2px}
.cx svg{display:none}
.bn{height:8px;border-radius:2px;background:linear-gradient(#111,#2a2b2e);box-shadow:inset 0 1px 2px #000,0 1px 0 #ffffff14}
.k{color:#E0A800;font-size:9.5px;letter-spacing:1.4px}
.tv{display:inline-block;font:700 40px/1 "Courier New",monospace;color:#ffb000;background:#111;border:1px solid #000;border-radius:3px;padding:7px 10px 5px;box-shadow:inset 0 2px 6px #000,0 1px 0 #ffffff26;text-shadow:0 0 8px #ffb00080;letter-spacing:-1px}
.tv small{font-size:16px;color:#c98f00}
.hm{font:700 18px "Courier New",monospace;color:#f3e7c4}.dr{color:#7fb8ff}
.hb{height:8px;background:#111;border:1px solid #000;box-shadow:inset 0 1px 2px #000}.hb i{background:repeating-linear-gradient(90deg,#4a8ad0 0 5px,#2a5c94 5px 6px)}
.sp{height:2px;background:linear-gradient(#111,#ffffff18);opacity:1}
.dc{color:#111;background:linear-gradient(#f3d77f,#b88a2a);border:1px solid #111;border-radius:2px;box-shadow:inset 0 1px 0 #fff9,0 2px 0 #000a;font:700 13px "Courier New",monospace}
.wv b{display:inline-block;font:700 27px/1 "Courier New",monospace;color:#ffb000;background:#111;border:1px solid #000;border-radius:3px;padding:5px 8px 3px;box-shadow:inset 0 2px 5px #000;text-shadow:0 0 6px #ffb00070}
.s{font:700 12.5px "Courier New",monospace;color:#d8ccaa}
.tl{background:repeating-linear-gradient(90deg,#ffffff06 0 2px,transparent 2px 5px),linear-gradient(165deg,#65686e,#46494e 55%,#36383c);border:1px solid #18191b;border-radius:5px;box-shadow:inset 0 1px 0 #ffffff30,inset 0 -1px 0 #0006,0 3px 7px #000a}
.tl::before{content:'';position:absolute;inset:0;pointer-events:none;background:${wsRiv(8,'#b3b7be',1.8,'#2a2b2e',2.8)}}
.tl .k{padding-left:6px}
.v{font:700 18px/1.1 "Courier New",monospace;color:#ffb000;background:#111;border:1px solid #000;border-radius:3px;padding:4px 7px 3px;box-shadow:inset 0 2px 5px #000;text-shadow:0 0 6px #ffb00080;margin:2px 0 3px}
.v small{color:#c98f00}
.al{background:#1b1c1f;border:1px solid #000;border-radius:4px;box-shadow:inset 0 2px 6px #000d,0 1px 0 #ffffff1c;padding-left:52px}
.al::before{content:'';position:absolute;left:0;top:0;bottom:0;width:38px;border-radius:3px 0 0 3px;background:repeating-linear-gradient(-45deg,var(--lc) 0 8px,#111 8px 16px);box-shadow:inset -2px 0 0 #000}
.al.l0::before{background:linear-gradient(#4caf50,#2e7d32)}.al.l-1::before{background:#55585e}
.ai{display:none;position:absolute;left:9px;top:50%;margin-top:-10px;color:#fff}.al.l0 .ai{display:block}
.at{font:900 14px "Arial Black",Arial,sans-serif;letter-spacing:1.5px;color:var(--lc);text-shadow:0 0 8px color-mix(in srgb,var(--lc) 50%,transparent)}
.al.l-1 .at{color:#a8a092}
.ar{font:700 12px "Courier New",monospace;color:#d2c6a2}
.c{background:#2a2b2e;border:1px solid #000;border-radius:2px;color:#f3e7c4;font:700 11.5px "Courier New",monospace;box-shadow:inset 0 1px 0 #ffffff14}
.c b{color:#ffb000}`,
sport:`
ha-card{padding:16px 16px 28px}
.nm{display:flex;align-items:center;gap:10px;font-weight:700;font-style:italic;font-size:22px;letter-spacing:1.5px;text-transform:uppercase}
.nm::before{content:'';width:22px;height:18px;flex:none;background:linear-gradient(90deg,#FF2A2A 0 5px,transparent 5px 8px,#FF6A00 8px 13px,transparent 13px);transform:skewX(-18deg)}
.nm span{min-width:0}
.cx{font:700 13px Rajdhani,sans-serif;letter-spacing:1.2px;color:#fff;background:linear-gradient(135deg,#2A8CFF,#1e4fbf);transform:skewX(-12deg);border-radius:2px;padding:4px 10px 3px;box-shadow:0 0 12px #2A8CFF66}
.cx.w{background:linear-gradient(135deg,#FF2A2A,#FF6A00);box-shadow:0 0 12px #FF2A2A66}
.bn{height:4px;background:linear-gradient(90deg,#FF2A2A,#FF6A00 35%,#ffffff26 35.4%,#ffffff08);transform:skewX(-30deg)}
.k{font-weight:700;font-size:12px;letter-spacing:1.5px;color:#9a9a9a}
.tv{font:italic 900 42px/1.05 Orbitron,"Segoe UI",sans-serif;text-shadow:0 0 14px #FF2A2A88;letter-spacing:-.5px}
.tv small{font-size:15px;color:#bbb}
.hm{font:italic 700 16px Orbitron,sans-serif}.dr{color:#4DB8FF}
.hb{height:7px;background:#252525;transform:skewX(-20deg);border:1px solid #3a3a3a}.hb i{background:linear-gradient(90deg,#1e6fff,#4DB8FF);box-shadow:0 0 6px #4DB8FF88}
.sp{height:3px;background:linear-gradient(90deg,#FF2A2A,#FF6A00 30%,transparent 30.5%);transform:skewX(-30deg);opacity:1}
.dc{color:#fff;background:linear-gradient(135deg,#FF2A2A,#FF6A00);transform:skewX(-12deg);border-radius:2px;font:italic 700 11px Orbitron,sans-serif;box-shadow:0 0 10px #FF2A2A66}
.wv b{font:italic 900 27px Orbitron,sans-serif}
.s{font-weight:700;font-size:14.5px;color:#c8c8c8}
.tl{background:repeating-linear-gradient(45deg,#ffffff07 0 3px,transparent 3px 6px),repeating-linear-gradient(-45deg,#00000066 0 3px,transparent 3px 6px),linear-gradient(160deg,#222,#0d0d0d);border:1px solid #2f2f2f;border-radius:8px;box-shadow:inset 0 1px 0 #ffffff14,0 4px 10px #000b;overflow:hidden}
.tl::before{content:'';position:absolute;left:0;top:0;bottom:0;width:4px;background:linear-gradient(#FF2A2A,#FF6A00);box-shadow:0 0 10px #FF2A2A}
.tl::after{content:'';position:absolute;right:-8px;top:0;width:52px;height:4px;background:linear-gradient(90deg,#FF2A2A,#FF6A00);transform:skewX(-40deg)}
.tl .k{padding-left:4px}
.v{font-style:italic;font-weight:900;font-size:18px}
.al{background:linear-gradient(105deg,var(--lc),color-mix(in srgb,var(--lc) 50%,#000) 80%);border-radius:4px;transform:skewX(-6deg);box-shadow:0 0 16px color-mix(in srgb,var(--lc) 40%,transparent);color:var(--lt);padding:10px 16px 11px}
.al>*{transform:skewX(6deg)}
.ai{color:var(--lt)}
.at{font:italic 700 21px Rajdhani,sans-serif;letter-spacing:1.5px}
.ar{font-weight:700;font-size:14px}
.c{background:#000000b0;color:#ddd;border-radius:2px;transform:skewX(-8deg);font:700 14px Rajdhani,sans-serif}
.c>*{transform:skewX(8deg)}
.c b{color:#fff;font-style:italic}`,
retro:`
ha-card{padding:18px}
.nm{font-size:24px;letter-spacing:.5px}
.cx{font-size:12.5px;letter-spacing:.8px;color:#fffaf0;background:#3d7ea6;border-radius:14px;padding:4px 11px 3px;box-shadow:inset 0 1px 0 #ffffff60,inset 0 -2px 0 #00000026,0 1px 2px #3d2b1f50}
.cx.w{background:#e76f51}
.bn{height:7px;border-radius:4px;background:linear-gradient(#fff,#dfe2e6 35%,#9ea3aa 55%,#c9ccd1 75%,#f4f5f7);box-shadow:0 1px 2px #3d2b1f40}
.bn::after{content:'';position:absolute;top:0;bottom:0;width:70px;left:-70px;background:linear-gradient(90deg,transparent,#fff,transparent);animation:wsgl 7s ease-in-out infinite}
@keyframes wsgl{55%,100%{left:100%}}
.k{color:#2a9d8f;font-size:11px;letter-spacing:1px}
.tv,.hm,.wv b,.v,.at,.c b,.dc{font-weight:400}
.tv{font-size:50px}
.tv small{color:#7a6450;font-weight:400}
.hm{font-size:19px}.dr{color:#3d7ea6}
.hb{height:8px;border-radius:5px;background:#efe3c8;box-shadow:inset 0 1px 2px #3d2b1f40}.hb i{border-radius:5px;background:linear-gradient(90deg,#3d7ea6,#2a9d8f)}
.sp{height:3px;border-radius:2px;background:linear-gradient(#fff,#b4b9c0 50%,#eceef0);opacity:1}
.dc{color:#fffaf0;background:#2a9d8f;border-radius:12px;font-size:12.5px;box-shadow:inset 0 1px 0 #ffffff60,inset 0 -2px 0 #00000026;padding:4px 10px 3px}
.wv b{font-size:31px}
.s{font-size:13.5px;color:#7a6450}
.tl{background:linear-gradient(170deg,#fffaf0,#f3e8cf);border:2px solid #c9ccd1;border-radius:16px;box-shadow:inset 0 1px 0 #fff,inset 0 -3px 6px #3d2b1f12,0 3px 8px #3d2b1f2e}
.v{font-size:22px}
.v small{font-weight:400}
.ul{font-family:Righteous,"Trebuchet MS",sans-serif;font-weight:400}
.uvb u{background:#3d2b1f;box-shadow:0 0 0 1.5px #fffaf0}
.al{background:var(--lc);color:var(--lt);border:2px solid #c9ccd1;border-radius:18px;box-shadow:inset 0 1px 0 #ffffff70,inset 0 -3px 0 #00000022,0 3px 8px #3d2b1f33;padding:10px 14px 12px}
.ai{color:var(--lt)}
.at{font-size:19px;letter-spacing:.5px}
.ar{font-size:13.5px}
.c{background:#fffaf0;color:#3d2b1f;border-radius:12px;font-size:12.5px;box-shadow:inset 0 1px 0 #fff,0 1px 2px #3d2b1f40;padding:4px 10px 3px}
.c b{color:#7a6450}`
};

class WeatherInstrumentsCard extends HTMLElement {
  static getStubConfig(h){
    const s=(h&&h.states)||{}, ids=Object.keys(s).filter(k=>k.startsWith('sensor.'));
    const dc=(d,re)=>{ const l=ids.filter(k=>(s[k].attributes||{}).device_class===d&&!/indoor|inside|interna|_in_/i.test(k)); return (re&&l.find(k=>re.test(k)))||l[0]; }, o=/outdoor|outside|esterna|external|meteo|weather|station/i;
    const c={temperature:dc('temperature',o),humidity:dc('humidity',o),wind_speed:dc('wind_speed',/speed|veloc/i),wind_direction:dc('wind_direction'),rain_rate:dc('precipitation_intensity'),
      rain_today:dc('precipitation',/daily|today|oggi/i),pressure:dc('atmospheric_pressure',/rel|sea|baro/i)||dc('pressure',/rel|sea|baro/i),uv:ids.find(k=>/uv_?index/i.test(k)),solar_radiation:dc('irradiance')};
    Object.keys(c).forEach(k=>{ if(!c[k]) delete c[k]; });
    return Object.keys(c).length>1?Object.assign({style:'futuristic'},c):{style:'futuristic',demo:true};
  }
  setConfig(c){
    if(!c) throw new Error('weather-instruments-card: invalid configuration');
    if(c.alerts!=null&&!Array.isArray(c.alerts)) throw new Error('weather-instruments-card: alerts must be a list of entities');
    const al=(c.alerts||[]).filter(a=>a&&(typeof a==='string'||a.entity));
    if(!c.demo&&!al.length&&!WSC_K.some(k=>c[k])) throw new Error('weather-instruments-card: set at least one sensor (temperature, wind_speed, rain_today, pressure, uv, ...), an alerts list, or demo: true');
    const n=(v,d)=>v!=null&&v!==''&&isFinite(v)?Number(v):d;
    this.c=Object.assign({style:'futuristic',lang:'it'},c,{alerts:al,pressure_min:n(c.pressure_min,960),pressure_max:n(c.pressure_max,1060),rain_max:n(c.rain_max,null),wind_max:n(c.wind_max,null),demo:!!c.demo});
    if(this.c.pressure_max<=this.c.pressure_min+10){ this.c.pressure_min=960; this.c.pressure_max=1060; }
    if(!this.shadowRoot){ this.attachShadow({mode:'open'});
      const go=e=>{ const el=e.target.closest&&e.target.closest('[data-e]'); if(!el) return false; const ev=new Event('hass-more-info',{bubbles:true,composed:true}); ev.detail={entityId:el.dataset.e}; this.dispatchEvent(ev); return true; };
      this.shadowRoot.addEventListener('click',go);
      this.shadowRoot.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&go(e)) e.preventDefault(); });
    }
    this._k=null; this._d0=Date.now(); clearInterval(this._iv); this._iv=null; this._go(); this._update();
  }
  getCardSize(){ return 8; }
  getGridOptions(){ return {columns:12,rows:'auto'}; }
  connectedCallback(){ this._go(); if(this.c&&this.c.demo) this._update(); }
  disconnectedCallback(){ clearInterval(this._iv); this._iv=null; }
  _go(){ if(this.c&&this.c.demo&&!this._iv&&this.isConnected) this._iv=setInterval(()=>this._update(),1000); }
  set hass(h){ this._h=h; this._update(); }

  /* ---- readings ---- */
  _update(){
    const c=this.c; if(!c||(!this._h&&!c.demo)) return;
    const T=this.T=WSC_T[c.lang]||WSC_T.it, st=WSC_S[c.style]?c.style:'futuristic', V=c.demo?this._demo():this._read();
    const has={}; WSC_K.forEach(k=>has[k]=!!(c.demo||c[k])); has.alerts=!!V.al;
    const name=c.name||T.title, k=[st,c.lang,name,WSC_K.map(x=>has[x]?1:0).join(''),V.al?V.al.length:0,c.pressure_min,c.pressure_max].join('|');
    if(k!==this._k){ this._k=k; this._paint(st,T,has,name,V); }
    this._parts(st,T,V); this._live(st,T,V);
  }
  _read(){
    const c=this.c,S=this._h.states||{};
    const g=k=>{ const s=c[k]&&S[c[k]]; if(!s) return [null,'']; const n=parseFloat(s.state); return [isFinite(n)?n:null,String((s.attributes||{}).unit_of_measurement||'')]; };
    const [t,tu]=g('temperature'),[h]=g('humidity'),[w,wu]=g('wind_speed'),[gs,gu]=g('wind_gust'),[rr,rru]=g('rain_rate'),[rt,rtu]=g('rain_today'),[p,pu]=g('pressure'),[uv]=g('uv'),[sr,sru]=g('solar_radiation');
    const wf=u=>WSC_WU[u.toLowerCase()]||1, inch=u=>/^in/i.test(u)?25.4:1;
    let d=null; const ds=c.wind_direction&&S[c.wind_direction];
    if(ds){ const n=parseFloat(ds.state); if(isFinite(n)) d=(n%360+360)%360;
      else { const u=String(ds.state).toUpperCase().replace(/[^A-Z]/g,''); let i=WSC_T.en.cp.indexOf(u); if(i<0) i=WSC_T.it.cp.indexOf(u); if(i>=0) d=i*22.5; } }
    const sun=S['sun.sun'], night=!!sun&&sun.state==='below_horizon', el=sun&&sun.attributes?parseFloat(sun.attributes.elevation):NaN, rrk=rr==null?null:rr*inch(rru);
    let cl=rrk>0?3:0;
    if(!cl&&!night&&sr!=null&&el>6){ const q=sr/(1000*Math.pow(Math.sin(el*Math.PI/180),1.2)); cl=q<.3?2:q<.65?1:0; }
    return Object.assign({t,tu,h,w,wu,wk:w==null?null:w*wf(wu),g:gs,gu:gu||wu,gk:gs==null?null:gs*wf(gu||wu),d,rr,rru,rrk,rt,rtu,rtk:rt==null?null:rt*inch(rtu),
      p,pu,pk:p==null?null:p*(WSC_PU[pu.toLowerCase()]||1),uv,sr,sru,night,cl},this._alerts());
  }
  _alerts(){
    const c=this.c,S=this._h.states||{},T=this.T; if(!c.alerts.length) return {al:null,rk:''};
    const rk=new Set();
    const al=c.alerts.map(a=>{ const e=typeof a==='string'?a:a.entity, s=S[e], r=this._alv(s), R=s&&s.attributes&&s.attributes.risks;
      if(r[0]>0&&Array.isArray(R)) R.forEach(x=>{ const v=typeof x==='string'?x:x&&(x.name||x.risk||x.type||x.event); if(v) rk.add((T.kind[String(v).toLowerCase()]||String(v).replace(/_/g,' ')).toLowerCase()); });
      return {e,l:(typeof a==='object'&&a.name)||this._aln(e,s),lv:r[0],tx:r[1]}; });
    return {al,rk:[...rk].join(', ')};
  }
  /* alert level 0..3 (green..red, -1 unknown) and its text, from DPC enums, colour words, levels or numbers */
  _alv(s){
    const T=this.T; if(!s) return [-1,'—']; const raw=String(s.state), v=raw.toLowerCase().trim();
    if(!v||v==='unavailable'||v==='unknown') return [-1,'—'];
    const C={green:0,yellow:1,orange:2,red:3,verde:0,giallo:1,gialla:1,arancione:2,rosso:3,rossa:3};
    if(v in C) return [C[v],T.lv[WSC_LV[C[v]]]];
    const P={none:0,light:0,moderate:1,heavy:2,very_heavy:3};
    if(v in P) return [P[v],T.pr[v]];
    const m=v.match(/^(absent|ordinary|moderate|high)(?:_([a-z]+))?$/);
    if(m){ const l={absent:0,ordinary:1,moderate:2,high:3}[m[1]]; return [l,(m[2]&&T.kind[m[2]]?T.kind[m[2]].toLowerCase()+' · ':'')+T.cr[m[1]]]; }
    const n=parseFloat(v);
    if(isFinite(n)){ const o=((s.attributes||{}).options||[]).map(String), i=o.indexOf(raw); return [i>=0&&o.length>1?Math.round(i/(o.length-1)*3):wsCl(Math.round(n)-1,0,3),raw]; }
    if(v==='on') return [1,T.on]; if(v==='off') return [0,T.off];
    for(const [re,l] of [[/red|ross/,3],[/orange|arancio/,2],[/yellow|giall/,1],[/green|verd/,0]]) if(re.test(v)) return [l,raw];
    return [-1,raw.replace(/_/g,' ')];
  }
  _aln(e,s){
    const T=this.T, id=String(e), D='(today|tomorrow|oggi|domani)', K='(alert|thunderstorm|hydraulic|hydrogeological|precipitation|criticality|vigilance|temporali|idraulico|idrogeologico)';
    const m=id.match(new RegExp(D+'_'+K)), n=!m&&id.match(new RegExp(K+'_'+D)), I={temporali:'thunderstorm',idraulico:'hydraulic',idrogeologico:'hydrogeological',oggi:'today',domani:'tomorrow'};
    if(m||n){ const d=m?m[1]:n[2], k=m?m[2]:n[1]; return T.kind[I[k]||k]+' '+T.day[I[d]||d]; }
    return String((s&&s.attributes&&s.attributes.friendly_name)||e||'').replace(/^DPC\s*[·\-:]?\s*/i,'');
  }
  /* demo: a looping "storm arrives" sequence */
  _demo(){
    const T=this.T, D=WSC_DM, t=((Date.now()-this._d0)/1000)%24; let i=0; while(i<D.length-2&&D[i+1][0]<=t) i++;
    const a=D[i],b=D[i+1],f=(t-a[0])/(b[0]-a[0]),m=j=>a[j]+(b[j]-a[j])*f;
    const w=m(3)*(1+.09*Math.sin(t*2.3)), g=Math.max(w,m(4)*(1+.07*Math.sin(t*3.1))), d=(m(5)+Math.sin(t*1.7)*(w>4?8:2)+360)%360, rr=m(6), sr=m(10), lv=a[11];
    return {t:m(1),tu:'°C',h:m(2),w,wu:'km/h',wk:w,g,gu:'km/h',gk:g,d,rr,rru:'mm/h',rrk:rr,rt:m(7),rtu:'mm',rtk:m(7),p:m(8),pu:'hPa',pk:m(8),uv:Math.round(m(9)),sr,sru:'W/m²',
      night:false,cl:rr>.05?3:sr<250?2:sr<500?1:0,rk:lv?T.kind.thunderstorm.toLowerCase():'',
      al:[{l:T.kind.alert+' '+T.day.today,lv,tx:T.lv[WSC_LV[lv]]},{l:T.kind.thunderstorm+' '+T.day.today,lv,tx:T.lv[WSC_LV[lv]]},{l:T.kind.precipitation+' '+T.day.tomorrow,lv:0,tx:T.pr.light}]};
  }

  /* ---- structure (re-rendered only when the set of parts, style, language or name changes) ---- */
  _paint(st,T,has,name,V){
    const c=this.c,S=WSC_S[st],A=WSC_A[st];
    const de=(...ks)=>{ const id=ks.map(k=>c[k]).find(x=>typeof x==='string'&&x); return id?` data-e="${wsEsc(id)}" tabindex="0" role="button"`:''; };
    if(this._va==null) this._va=V.d!=null?V.d:0;
    const dl=has.wind_speed||has.wind_direction; let dial='';
    if(dl){
      let tq=''; if(st==='sport'&&has.wind_speed) for(let i=0;i<40;i++){ const a=i*9+1.5; tq+=`<path class="tq" fill="${i<22?'#f4f4f4':i<31?'#FF6A00':'#FF2A2A'}" d="M${wsP(110,110,94,a)}L${wsP(110,110,104,a+1.8)}A104 104 0 0 1 ${wsP(110,110,104,a+8.3)}L${wsP(110,110,94,a+6.5)}A94 94 0 0 0 ${wsP(110,110,94,a)}Z"/>`; }
      const cup=[0,120,240].map(a=>`<g transform="rotate(${a})"><path d="M0-8V-30" ${A.arm}/><path d="M0-42A12 12 0 0 0 0-18Z" ${A.cup}/><path d="M-4-37A7 7 0 0 0-4-23" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.4"/></g>`).join('');
      dial=`<div class="dial"${de('wind_speed','wind_direction')}><svg viewBox="0 0 220 220" role="img" aria-label="${T.wind}">${A.face(T)}${tq}
${has.wind_direction?`<g transform="translate(110 110)"><g id="vn" style="transform:rotate(${this._va.toFixed(1)}deg)"><g class="vw" id="vw">${A.vane}</g></g></g>`:''}
<g transform="translate(110 110)">${has.wind_speed?`<circle id="rb" r="30" fill="none" stroke="${A.blur}" stroke-width="25" opacity="0"/><g id="ro" class="ro">${cup}${A.hub}</g>`:A.hub}</g>${A.glass||''}</svg></div>`;
    }
    const tb=has.temperature?`<div class="tb"${de('temperature')}><span class="k">${T.temp}</span><div class="tv"><span id="vt"></span><small id="vtu"></small></div></div>`:'';
    const hm=has.humidity?`<div class="hm"${de('humidity')}>${WSC_I.drop}<b id="vh"></b><small>%</small><span class="hb"><i id="hbi"></i></span><span class="k">${T.hum}</span></div>`:'';
    const wb=dl?`<div class="wb"${de('wind_speed','wind_direction')}><div class="wh"><span class="k">${T.wind}</span>${has.wind_direction?'<span class="dc" id="vd"></span>':''}</div>${has.wind_speed?'<div class="wv"><b id="vw2"></b><small id="vwu"></small></div>':''}${has.wind_gust?'<div class="s" id="vg"></div>':''}${has.wind_speed?'<div class="s" id="vb"></div>':''}</div>`:'';
    const hero=dial||tb||hm?`<div class="hero${dial?'':' nd'}">${dial}<div class="inf">${tb}${hm}${(tb||hm)&&wb?'<div class="sp"></div>':''}${wb}</div></div>`:'';
    const tl=[];
    if(has.rain_today||has.rain_rate) tl.push(`<div class="tl"${de('rain_today','rain_rate')}><span class="k">${has.rain_today?T.rtd:T.rain}</span>${this._gauge(A.g)}<div class="v"><span id="vr"></span><small id="vru"></small></div><div class="s" id="vrs"></div></div>`);
    if(has.pressure) tl.push(`<div class="tl"${de('pressure')}><span class="k">${T.pres}</span>${this._baro(A.b,S)}<div class="v"><span id="vp"></span><small id="vpu"></small></div><div class="s" id="vps"></div></div>`);
    if(has.uv||has.solar_radiation) tl.push(`<div class="tl"${de('uv','solar_radiation')}><span class="k">${has.uv?T.sun:T.sol}</span><svg viewBox="0 0 120 92" class="su" aria-hidden="true"><g id="sn"></g></svg>${has.uv?`<div class="v uvv">UV <span id="vu"></span> <em class="ul" id="vul"></em></div><div class="uvb">${WSC_UV.map((x,i)=>`<i style="flex:${[3,3,2,3,1][i]};background:${x}"></i>`).join('')}<u id="uvm"></u></div>`:''}${has.solar_radiation?`<div class="${has.uv?'s':'v'}" id="vs"></div>`:''}</div>`);
    const main=['temperature','wind_speed','rain_today','pressure','humidity','wind_direction','rain_rate','uv','solar_radiation','wind_gust'];
    const _cm=[...this.shadowRoot.children].filter(n=>n.localName==='card-mod');
    this.shadowRoot.innerHTML=`<style>${this._css(S)}${WSC_CSS[st]}</style><ha-card id="cd" class="${st}"><svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${WSC_DEF[st]}</defs></svg><div class="rf" id="rf"></div><span class="hz"></span>
<div class="hd"><div class="nm"${de(...main)}><span>${wsEsc(name)}</span></div><div class="cx no" id="cx"></div></div><div class="bn"></div>
${hero}${tl.length?`<div class="tls" style="grid-template-columns:repeat(${tl.length},minmax(0,1fr))">${tl.join('')}</div>`:''}${has.alerts?'<div class="al" id="al"></div>':''}</ha-card>`;
    _cm.forEach(n=>this.shadowRoot.appendChild(n));
    this._kp={}; this._rr=null; this._tq=null;
  }
  _gauge(G){
    let tk=''; for(let i=0;i<=10;i++){ const y=(110-6.4*i).toFixed(1); tk+=`M${i%5?71:70} ${y}H${i%5?74:76}`; }
    return `<svg viewBox="0 0 100 120" aria-hidden="true"><g id="dr"></g>${G.back}<clipPath id="wcp"><rect x="36" y="46" width="28" height="64" rx="3"/></clipPath>
<g clip-path="url(#wcp)"><g transform="translate(0 110)"><rect id="wl" x="36" y="-64" width="28" height="64" fill="${G.water}"/><g id="ws"><path d="M36 0H64" stroke="${G.surf}" stroke-width="1.6"/><g id="rp"></g></g></g></g>
<path d="${tk}" stroke="${G.tick}" stroke-width="1.1"/><g ${G.lab} dominant-baseline="central"><text x="79" y="110" id="gl0"></text><text x="79" y="78" id="gl1"></text><text x="79" y="46" id="gl2"></text></g>${G.front||''}</svg>`;
  }
  _baro(B,S){
    const c=this.c, mn=c.pressure_min, mx=c.pressure_max, ang=v=>-130+260*wsCl((v-mn)/(mx-mn)), E=[mn,980,1000,1020,1040,mx];
    let arcs='', mi='', ma='', lb='';
    for(let i=0;i<5;i++){ const a=wsCl(E[i],mn,mx), b=wsCl(E[i+1],mn,mx); if(b>a) arcs+=`<path d="${wsArc(60,60,38,ang(a),ang(b))}" stroke="${S.bz[i]}"/>`; }
    for(let v=Math.ceil(mn/5)*5;v<=mx;v+=5){ const M=v%20===0, s=`M${wsP(60,60,47,ang(v))}L${wsP(60,60,M?40.5:42.5,ang(v))}`; if(M) ma+=s; else mi+=s; }
    [980,1000,1020,1040].forEach(v=>{ if(v>mn&&v<mx){ const p=wsXY(60,60,27.5,ang(v)); lb+=`<text x="${p[0]}" y="${p[1]}">${v}</text>`; } });
    return `<svg viewBox="0 0 120 120" aria-hidden="true">${B.face}<g fill="none" stroke-width="4">${arcs}</g><path d="${mi}" stroke="${B.tk}" stroke-width=".8"/><path d="${ma}" stroke="${B.tk}" stroke-width="1.7"/>
<g ${B.lab} text-anchor="middle" dominant-baseline="central">${lb}<text x="60" y="84" font-size="6">hPa</text></g><g transform="translate(60 60)"><g id="bn">${B.needle}</g>${B.cap}</g>${B.glass||''}</svg>`;
  }

  /* ---- parts that change with the weather (each re-rendered only when its own value changes) ---- */
  _parts(st,T,V){
    const r=this.shadowRoot,q=i=>r.getElementById(i),K=this._kp,S=WSC_S[st],A=WSC_A[st],card=q('cd'); if(!card) return;
    const ri=V.rrk==null?0:wsRi(V.rrk), al=V.al, lv=al?Math.max(-1,...al.map(a=>a.lv)):null;
    const cls=`${st}${this.c.demo?' demo':''}${ri?' rain':''}${lv>=2?' hot':''}${ri||lv>=2?' run':''}`; if(card.className!==cls) card.className=cls;
    const lc=lv==null||lv<0?S.na:S.L[lv]; if(K.lc!==lc){ K.lc=lc; card.style.setProperty('--lc',lc); card.style.setProperty('--lt',lv>=0?S.Lt[lv]:'#fff'); }
    const bf=V.wk==null?0:wsBft(V.wk), cx=ri?['r',T.ri[ri]]:bf>=6?['w',T.bft[bf]]:null, kc=cx?cx.join('|'):'';
    if(K.cx!==kc){ K.cx=kc; const e=q('cx'); if(e){ e.className='cx'+(cx?' '+cx[0]:' no'); e.innerHTML=cx?(cx[0]==='r'?WSC_I.drop:WSC_I.wind)+`<span>${cx[1]}</span>`:''; } }
    if(K.ri!==ri){ K.ri=ri;
      const dr=q('dr'), rp=q('rp'), rf=q('rf'), N=[0,3,5,7,9][ri], du=[0,1.1,.85,.65,.5][ri];
      if(dr){ let s=''; for(let i=0;i<N;i++) s+=`<g transform="translate(${(36+28*wsRn(i+1)).toFixed(1)} 4)"><path class="dp" d="M0-4.5C1.8-1.2 3-.2 3 1.4A3 3 0 0 1-3 1.4C-3-.2-1.8-1.2 0-4.5Z" fill="${A.drop}" style="animation-duration:${du}s;animation-delay:-${(du*i/N).toFixed(2)}s"/></g>`; dr.innerHTML=s; }
      if(rp) rp.innerHTML=ri?[43,57,50].map((x,i)=>`<ellipse class="rpl" cx="${x}" cy="0" rx="5" ry="1.3" fill="none" stroke="${A.g.surf}" stroke-width=".9" style="animation-delay:-${(i*.37).toFixed(2)}s"/>`).join(''):'';
      if(rf){ const M=[0,12,22,32,44][ri], fd=[0,1.35,1.05,.8,.62][ri]; let s='';
        for(let i=0;i<M;i++){ const d=fd*(.8+.4*wsRn(i*7+3)); s+=`<i style="left:${(wsRn(i*3+1)*100).toFixed(1)}%;animation-duration:${d.toFixed(2)}s;animation-delay:-${(wsRn(i*5+2)*d).toFixed(2)}s"></i>`; }
        rf.innerHTML=s; }
    }
    const ks=(V.night?'n':'d')+V.cl;
    if(K.sn!==ks){ K.sn=ks; const e=q('sn'); if(e) e.innerHTML=(V.night?A.moon:A.sun)+(V.cl?wsCloud(V.cl,A.cf[V.cl-1],A.drop):''); }
    if(al){ const ka=JSON.stringify([al.map(a=>[a.l,a.lv,a.tx,a.e]),V.rk,lv]);
      if(K.al!==ka){ K.al=ka; const e=q('al'); if(e){ e.className=`al l${lv}${lv>=2?' p':''}`; e.innerHTML=this._ban(S,T,al,lv,V.rk); } } }
  }
  _ban(S,T,al,lv,rk){
    const chips=al.map(a=>`<span class="c"${a.e?` data-e="${wsEsc(a.e)}" tabindex="0" role="button"`:''}><i style="background:${a.lv<0?S.na:S.L[a.lv]}"></i><em>${wsEsc(a.l)}</em><b>${wsEsc(a.tx)}</b></span>`).join('');
    return `<div class="ah"><span class="aw"><svg class="ai" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${lv===0?WSC_I.ok:WSC_I.warn}"/></svg><span class="at">${lv<0?T.na:T.al[lv]}</span></span>${rk&&lv>0?`<span class="ar">${wsEsc(rk)}</span>`:''}</div><div class="cs">${chips}</div>`;
  }

  /* ---- numbers, needles and motion: updated in place ---- */
  _live(st,T,V){
    const r=this.shadowRoot,q=i=>r.getElementById(i),c=this.c,en=c.lang==='en';
    const fx=(v,d)=>v==null||!isFinite(v)?'—':(Math.round(v*10**d)/10**d+0).toFixed(d).replace('.',en?'.':',');
    const tx=(i,v)=>{ const e=q(i); if(e&&e.textContent!==v) e.textContent=v; };
    const sy=(i,p,v)=>{ const e=q(i); if(e&&e.style[p]!==v) e.style[p]=v; };
    const wd=v=>v!=null&&Math.abs(v)<10?1:0;
    tx('vt',fx(V.t,1)); tx('vtu',V.tu||'°C');
    tx('vh',fx(V.h,0)); sy('hbi','width',(V.h==null?0:wsCl(V.h,0,100)).toFixed(1)+'%');
    tx('vw2',fx(V.w,wd(V.w))); tx('vwu',V.wu||'km/h');
    tx('vg',`${T.gust} ${fx(V.g,wd(V.g))} ${V.g==null?'':V.gu||''}`.trim());
    const bf=V.wk==null?null:wsBft(V.wk); tx('vb',bf==null?'—':`${T.force} ${bf} · ${T.bft[bf]}`);
    tx('vd',V.d==null?'—':`${T.cp[Math.round(V.d/22.5)%16]} · ${Math.round(V.d)%360}°`);
    if(V.d!=null){ this._va+=((V.d-this._va)%360+540)%360-180; sy('vn','transform',`rotate(${this._va.toFixed(1)}deg)`); } sy('vn','opacity',V.d==null?'.25':'1');
    const wk=V.wk||0, gk=V.gk!=null?V.gk:wk, wa=wk<1?'0':Math.min(10,2.5+(gk-wk)/3).toFixed(1), vw=q('vw');
    if(vw&&vw.style.getPropertyValue('--wa')!==wa) vw.style.setProperty('--wa',wa);
    const rps=wk<.3?0:Math.round(Math.min(3.2,.35+wk/16)*100)/100;
    if(rps!==this._rr){ this._rr=rps; const ro=q('ro'), an=ro&&ro.getAnimations?ro.getAnimations():[]; if(an[0]) an[0].playbackRate=rps; sy('rb','opacity',String(rps>1.2?Math.min(.3,(rps-1.2)*.15).toFixed(2):0)); }
    if(st==='sport'){ const mk=c.wind_max>0?c.wind_max*(V.wk&&V.w?V.wk/V.w:1):60, n=Math.round(wsCl(wk/mk)*40);
      if(n!==this._tq){ this._tq=n; r.querySelectorAll('.tq').forEach((e,i)=>e.classList.toggle('on',i<n)); } }
    /* rain gauge */
    const inch=/^in/i.test(V.rtu||V.rru||''), rt=V.rt!=null?V.rt:null, gm=this._gm(rt,inch), f=rt==null?0:wsCl(rt/gm);
    sy('wl','transform',`scaleY(${f.toFixed(3)})`); sy('ws','transform',`translateY(${(-64*f).toFixed(1)}px)`);
    const gd=v=>fx(v,v%1?(inch?2:1):0); tx('gl0','0'); tx('gl1',gd(gm/2)); tx('gl2',gd(gm));
    const ri=V.rrk==null?0:wsRi(V.rrk);
    if(c.demo||c.rain_today){ tx('vr',fx(rt,inch?2:1)); tx('vru',V.rtu||'mm'); tx('vrs',c.demo||c.rain_rate?(V.rr==null?'—':`${fx(V.rr,inch?2:1)} ${V.rru||'mm/h'}`):(ri?T.ri[ri]:'')); }
    else { tx('vr',fx(V.rr,inch?2:1)); tx('vru',V.rru||'mm/h'); tx('vrs',V.rr==null?'':T.ri[ri]); }
    const sk=V.d==null?0:-Math.sin(V.d*Math.PI/180)*Math.min(28,wk*.7); sy('rf','transform',`skewX(${sk.toFixed(1)}deg)`);
    /* barometer */
    const pu=V.pu||'hPa', pd=/inhg|psi/i.test(pu)?2:/kpa/i.test(pu)?1:0;
    sy('bn','transform',`rotate(${(V.pk==null?-130:-130+260*wsCl((V.pk-c.pressure_min)/(c.pressure_max-c.pressure_min))).toFixed(1)}deg)`);
    tx('vp',fx(V.p,pd)); tx('vpu',pu); tx('vps',V.pk==null?'':T.bar[wsBs(V.pk)]);
    /* sun and UV */
    const sf=V.sr!=null?wsCl(V.sr/900):V.uv!=null?wsCl(V.uv/10):0;
    sy('ry','transform',`scale(${(.72+.42*sf).toFixed(3)})`); sy('ry','opacity',(.4+.6*sf).toFixed(2));
    const uv=V.uv, ul=uv==null?null:wsUl(uv);
    tx('vu',fx(uv,uv!=null&&uv%1?1:0)); tx('vul',ul==null?'':T.uvl[ul]); sy('vul','background',ul==null?'transparent':WSC_UV[ul]); sy('vul','color',ul===4||ul===3?'#fff':'#1a1a1a');
    sy('uvm','left',(uv==null?0:wsCl(uv/12)*100).toFixed(1)+'%'); sy('uvm','opacity',uv==null?'0':'1');
    const vs=q('vs'), sh=V.sr==null?'—':`${fx(V.sr,0)}<small>${wsEsc(V.sru||'W/m²')}</small>`; if(vs&&vs.innerHTML!==sh) vs.innerHTML=sh;
  }
  /* rain gauge full scale: rain_max, or the next round step above today's rain */
  _gm(rt,inch){
    const c=this.c; if(c.rain_max>0) return c.rain_max; if(c.demo) return 25;
    const L=inch?[.5,1,2,5,10,20,50]:[10,25,50,100,200,500,1000], v=(rt||0)*1.04; return L.find(x=>x>=v)||L[L.length-1];
  }
  _css(S){ return `:host{display:block}
ha-card{display:block;position:relative;overflow:hidden;box-sizing:border-box;padding:16px;color:${S.tx};font-family:${S.f};background:${S.bg};border:${S.bd};border-radius:${S.r};box-shadow:${S.sh};container-type:inline-size;
 --n:${S.n};--dim:${S.dim};--acc:${S.acc};--sh:${S.sh};--rn:${S.rn};--ro:${S.ro};--lc:${S.na};--lt:#fff}
ha-card::before{content:'';position:absolute;inset:0;background:${S.deco};pointer-events:none}
ha-card.hot{animation:wsglow 2.6s ease-in-out infinite}
@keyframes wsglow{50%{box-shadow:var(--sh),0 0 0 1px var(--lc),0 0 26px color-mix(in srgb,var(--lc) 55%,transparent)}}
.rf{position:absolute;top:-12%;bottom:-12%;left:-30%;right:-30%;pointer-events:none;transition:transform 1.6s ease}
.rf i{position:absolute;top:0;width:1.6px;height:100%;opacity:var(--ro);animation:wsfall 1s linear infinite}
.rf i::before{content:'';position:absolute;left:0;top:0;width:100%;height:20px;border-radius:2px;background:linear-gradient(transparent,var(--rn))}
@keyframes wsfall{from{transform:translateY(-24px)}to{transform:translateY(100%)}}
.hz{display:none}
.hd,.bn,.hero,.tls,.al{position:relative;z-index:1}
.hd{display:flex;align-items:center;gap:10px;min-height:28px}
.nm{flex:1;min-width:0;cursor:pointer}
.nm span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cx{flex:none;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;text-transform:uppercase;padding:5px 10px}
.cx.no{display:none}.cx svg{width:12px;height:12px;flex:none}.cx .dr{width:10px;height:13px}
.cx.r svg{animation:wsbl 1.2s ease-in-out infinite}
.bn{position:relative;margin:12px 0 16px;overflow:hidden}
.hero{display:flex;gap:16px;align-items:center}
.dial{flex:0 0 46%;max-width:260px;-webkit-tap-highlight-color:transparent}
.dial svg{display:block;width:100%;height:auto}
.inf{flex:1;min-width:0;display:flex;flex-direction:column;gap:9px}
[data-e]{cursor:pointer;outline:none;-webkit-tap-highlight-color:transparent}
[data-e]:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.k{display:block;font-size:10px;letter-spacing:1.4px;text-transform:uppercase;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tv{font:900 46px/1.05 var(--n);white-space:nowrap;margin-top:5px}
.tv small{font-size:17px;font-weight:700;margin-left:3px;opacity:.8}
.hm{display:flex;align-items:center;gap:6px;font:700 17px var(--n);white-space:nowrap}
.hm small{font-size:11px;opacity:.75;margin-left:-4px}
.hm .k{flex:none;max-width:45%}
.hb{flex:1;min-width:24px;height:6px;position:relative;overflow:hidden}
.hb i{position:absolute;left:0;top:0;bottom:0;transition:width 1.2s ease}
.dr{width:12px;height:15px;flex:none}
.sp{height:1px;background:currentColor;opacity:.15}
.wh{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}
.dc{flex:none;font:700 11px var(--n);padding:3px 9px;white-space:nowrap}
.wv{white-space:nowrap;margin:5px 0 4px}
.wv b{font:700 28px/1 var(--n)}
.wv small{font-size:13px;margin-left:5px;opacity:.75}
.s{display:block;font-size:12px;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.s:empty{display:none}.s small{margin-left:3px}
.tls{display:grid;gap:10px;margin-top:18px}
.tl{position:relative;min-width:0;padding:10px 10px 11px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px}
.tl .k{align-self:stretch;text-align:left}
.tl>svg{display:block;width:100%;max-width:124px;height:auto;margin:4px auto 3px;overflow:visible}
.tl .su{max-width:132px}
.v{font:700 20px/1.15 var(--n);white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.v small{font-size:11px;margin-left:3px;opacity:.8}
.ul{display:inline-block;font:700 9.5px/1 ${S.f};padding:3px 6px;border-radius:8px;vertical-align:3px;margin-left:6px;font-style:normal;letter-spacing:.4px;text-transform:uppercase}
.ul:empty{display:none}.uvv{white-space:normal;line-height:1.35}.ul{white-space:nowrap;margin-left:2px}
.uvb{position:relative;display:flex;gap:1px;width:100%;max-width:124px;height:5px;margin:5px auto 4px}
.uvb i{height:100%}.uvb i:first-child{border-radius:3px 0 0 3px}.uvb i:last-of-type{border-radius:0 3px 3px 0}
.uvb u{position:absolute;top:-3px;width:3px;height:11px;margin-left:-1.5px;background:#fff;border-radius:2px;box-shadow:0 0 0 1px #000a;transition:left 1.2s ease}
.al{margin-top:16px;padding:10px 12px 11px;position:relative}
.ah{display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px;min-width:0}
.aw{display:flex;align-items:center;gap:8px;min-width:0;max-width:100%}
.ai{width:20px;height:20px;flex:none}
.at{text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.ar{flex:1 0 auto;max-width:100%;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:right}
.cs{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.cs:empty{display:none}
.c{display:inline-flex;align-items:center;gap:6px;padding:4px 9px;white-space:nowrap;min-width:0;max-width:100%;box-sizing:border-box}
.c i{width:9px;height:9px;border-radius:50%;flex:none;box-shadow:0 0 0 1.5px #0004}
.c em{font-style:normal;overflow:hidden;text-overflow:ellipsis;min-width:0}
.c b{text-transform:uppercase;letter-spacing:.5px;flex:none}
.al.p{animation:wspl 2.6s ease-in-out infinite}.al.p .ai{animation:wsbl 1.3s ease-in-out infinite}
@keyframes wspl{50%{filter:brightness(1.22) saturate(1.1)}}
@keyframes wsbl{50%{opacity:.35}}
.ro{animation:wsspin 1s linear infinite}
@keyframes wsspin{to{transform:rotate(-360deg)}}
#vn{transition:transform 1.8s cubic-bezier(.3,1.45,.55,1)}
.vw{animation:wswob 1.9s ease-in-out infinite}
@keyframes wswob{0%,100%{transform:rotate(calc(var(--wa,0) * -1deg))}50%{transform:rotate(calc(var(--wa,0) * 1deg))}}
#rb{transition:opacity 1s}
#bn{transition:transform 1.8s cubic-bezier(.3,1.3,.55,1)}
#wl,#ws{transition:transform 1.4s ease}
#ry{transition:transform 1.4s ease,opacity 1.4s}
.demo #wl,.demo #ws,.demo #bn,.demo #ry,.demo .hb i,.demo .uvb u,.demo .rf{transition-duration:1s;transition-timing-function:linear}
.spn{animation:wsrot 40s linear infinite}
@keyframes wsrot{to{transform:rotate(360deg)}}
.sw{transform-origin:110px 110px;animation:wsrot 6s linear infinite}
.dp{opacity:0;animation:wsdr 1s linear infinite}
@keyframes wsdr{0%{transform:translateY(-6px);opacity:0}12%,88%{opacity:1}100%{transform:translateY(30px);opacity:0}}
.cd{opacity:0;animation:wscd .8s linear infinite}
@keyframes wscd{0%{transform:translateY(-2px);opacity:0}25%{opacity:1}100%{transform:translateY(9px);opacity:0}}
.rpl{transform-box:fill-box;transform-origin:center;opacity:0;animation:wsrp 1.1s ease-out infinite}
@keyframes wsrp{0%{transform:scale(.2);opacity:.9}100%{transform:scale(1.4);opacity:0}}
.tw{animation:wsbl 2.4s ease-in-out infinite}
.ng{filter:drop-shadow(0 0 3px #00E5FF)}.vg{filter:drop-shadow(0 0 2px #C77DFF)}.sg{filter:drop-shadow(0 0 4px #FFC24D)}
.tq{opacity:.13;transition:opacity .5s}.tq.on{opacity:1}
@container (max-width:440px){.tv{font-size:36px}.tv small{font-size:14px}.wv b{font-size:23px}.hero{gap:12px}.tls{gap:7px}.tl{padding:8px 6px 9px}.v{font-size:16px}.k{font-size:9px;letter-spacing:1px}.hm{font-size:15px}.s{font-size:11.5px}.c{font-size:11.5px}}
@container (max-width:290px){.hero{flex-direction:column;align-items:stretch}.dial{flex:none;width:74%;max-width:none;margin:0 auto}}
@container (max-width:270px){.tls{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
@media (prefers-reduced-motion:reduce){ha-card,ha-card *,ha-card::after{animation:none!important}}`; }
}

if(!customElements.get('weather-instruments-card')) customElements.define('weather-instruments-card',WeatherInstrumentsCard);
window.customCards=window.customCards||[];
if(!window.customCards.find(x=>x.type==='weather-instruments-card')) window.customCards.push({type:'weather-instruments-card',name:'Weather Instruments Card',description:'A personal weather station as animated instruments: spinning anemometer and wind vane, rain gauge, barometer, sun/UV, temperature, humidity and weather alerts (Italian DPC or any level sensor). Styles: futuristic, industrial, sport, retro. demo: true for videos.',preview:true});
console.info(`%c WEATHER-INSTRUMENTS-CARD %c v${WSC_VERSION} `,'color:#020814;background:#00E5FF;font-weight:700','color:#00E5FF;background:#020814');
