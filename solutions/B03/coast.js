// Paisaje vectorial. La semilla fija mantiene los mismos detalles en cada recarga.
(() => {
  let seed = 7461;
  function rand(n=1) {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return n * seed / 4294967296;
  }
  const pick = a => a[Math.floor(rand(a.length))];
  const repeat = (n, fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const oval = (x,y,w,h,fill,angle=0) =>
    `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${fill}" transform="rotate(${angle} ${x} ${y})"/>`;
  function pine(x,y,s) {
    let greens=['#144d47','#135c50','#256650','#347758'];
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <path fill="#623f32" d="M-5 0Q7-65-17-85L0-69L3-96L7-74L34-97L9-65L6 0Z"/>
      ${repeat(48,()=>{let a=rand(2)-1;return oval(a*50,-96+18*a*a+rand(14),11+rand(18),7+rand(10),pick(greens),rand(24)-12)})}
      ${repeat(32,()=>{let a=rand(2)-1;return oval(a*53-4,-105+19*a*a+rand(8),7+rand(10),4+rand(8),pick(['#347554','#4d8855','#779749']))})}
    </g>`;
  }
  function bush(x,y,w,h,colors) {
    return repeat(42,()=>{let t=rand(2)-1;
      return oval(x+w*t,y-h*(1-t*t)*rand(),w*(.07+rand(.18)),h*(.1+rand(.2)),pick(colors),rand(90)-45)});
  }
  function flowers(x,y,w,n,scale) {
    return repeat(n,()=>{
      const dx=x+rand(w), dy=y+rand(25), size=(.35+rand(.9))*scale, angle=rand(66)-33;
      const color=pick(['#ff7044','#e64b28','#ffab22','#fff6d5','#ff5835']);
      return `<g transform="translate(${dx} ${dy}) scale(${size}) rotate(${angle})">
        <path d="M0 50Q-4 30 0 0" fill="none" stroke="#698c35" stroke-width="2"/>
        <path d="M0 30Q-18 25-16 13Q-4 14 0 30M0 34Q8 15 15 18Q12 30 0 34" fill="#9caf42"/>
        ${repeat(5,i=>oval(0,-5,4.7,6,color,0).replace('rotate(0 0 -5)','rotate('+i*72+')'))}
        <circle r="3.1" fill="${color==='#fff6d5'?'#ffb320':'#733e25'}"/>
      </g>`
    });
  }
  function sail(x,y,s) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <path fill="#fffbed" d="M-23-6L4-52V-6ZM8-40L24-7H8Z"/>
      <path fill="#fac672" d="M8-40L24-7H20Z"/>
      <path d="M-29-3H29L19 4H-18Z" fill="#6a4636"/>
      <path d="M-22 8H19M-16 12H1" stroke="#fff1ba" stroke-width="2"/>
    </g>`;
  }
  const light=['#8caa4d','#789835','#b7bd53','#d5ba41'];
  const dark=['#23644f','#1a5449','#357a4c','#104b46'];
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 320" preserveAspectRatio="none">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#87d5db"/><stop offset=".58" stop-color="#ffe8b1"/><stop offset="1" stop-color="#f8c08f"/></linearGradient>
      <linearGradient id="water" x2=".07" y2="1"><stop stop-color="#73c9c4"/><stop offset=".6" stop-color="#2ab0b0"/><stop offset="1" stop-color="#238e98"/></linearGradient>
      <linearGradient id="fade"><stop stop-color="#fff1d2"/><stop offset=".29" stop-color="#fff1d2"/><stop offset=".43" stop-color="#fff1d2" stop-opacity=".93"/><stop offset=".61" stop-color="#fff1d2" stop-opacity="0"/></linearGradient>
      <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".57" numOctaves="3" stitchTiles="stitch"/></filter>
    </defs>
    <path fill="url(#sky)" d="M0 0H1600V320H0Z"/>
    <circle cx="1018" cy="106" r="63" fill="#ffe783" opacity=".3"/>
    <circle cx="1018" cy="106" r="55" fill="#ffca4c"/>
    <g fill="#fffbea" opacity=".81">
      <path d="M623 86q18-17 58-15q9-22 43-16q32-56 95-18q21 13 25 29q26-7 47 7l67 7q-170 11-335 6"/>
      <path d="M1113 61l62-7q13-20 41-15q22-30 65-10l26 15 32 6-7 6Z"/>
      <path d="M867 131l80-9 24 2 59 7-96 4Z"/>
    </g>
    <path fill="#9cc7bc" d="M600 143L748 99L787 118L830 110L901 143L940 145L1010 176L1175 183L1308 132L1448 139L1600 64V195H600Z"/>
    <path fill="#639d99" d="M581 119L750 126L779 138L826 131L885 158L922 164L950 185H640Z"/>
    <path fill="#40837e" d="M612 132L697 136L760 158L836 169L893 189H615Z"/>
    <path fill="url(#water)" d="M0 184H1600V320H0Z"/>
    ${repeat(155,()=>oval(610+rand(810),186+rand(138),2+rand(25),.25+rand(1.35),pick(['#a1e2d58a','#fff9de91','#116c7e42'])))}
    ${repeat(64,()=>oval(970+rand(96),185+rand(127),1+rand(14),.45+rand(1.2),'#fff3baab'))}
    <path d="M1103 215l62-14 40-30 77-13 67-22 114 11 137-58v231h-218l-68-65-98-30Z" fill="#d58a55"/>
    <path fill="#f3bd76" d="M1090 217l100-27 56-23 200-20-52 60-50-15-64-4-9 34-28-28-8 26-9-13-25 13-38-9Z"/>
    <path fill="#ad5e3b" d="M1210 220l19-20-6 14 49 11 36-32 84 14 17 74-65-32-66-12-47-19Z"/>
    <path fill="#679043" d="M1130 206q108-68 207-65l263-43v89l-228 16-86-27-77 7Z"/>
    ${bush(1284,169,96,23,light)}
    ${repeat(6,i=>oval(1230+i*16,154-rand(8),4+rand(3),17+rand(13),pick(dark),3))}
    <g transform="translate(1342 156)">
      <path fill="#fff8d9" d="M-26 0l11-98h30L27 0Z"/>
      <path fill="#ef6037" d="M-22-31l3-25h38l4 25ZM-17-78l2-20h30l2 20Z"/>
      <path fill="#833e34" opacity=".2" d="M3-98h12L27 0H11Z"/>
      <path fill="#244b4b" d="M-20-99h40v5h-40zM-14-118h28v18h-28zM-4-70h6v10h-6zM-4-19q5-7 10 0V0H-4Z"/>
      <path fill="#ffdf76" d="M-11-115h7v12h-7zM-1-115h7v12h-7z"/>
      <path d="M-19-119l19-14 19 14Z" fill="#d64c2d"/>
      <path stroke="#254847" fill="none" stroke-width="2" d="M0-139v10M-19-97v-11h38v11"/>
      <path fill="#fff9db" d="M-82-9v-24h57v24z"/>
      <path fill="#dd5729" d="M-89-32l12-15h45l11 15Z"/>
      <path fill="#95492b" d="M-54-32l11-15h11l11 15Z"/>
      <path fill="#f5c990" d="M-52-8v-24l13-12 14 12v24Z"/>
      <path fill="#265350" d="M-75-26h6v8h-6zM-64-26h6v8h-6zM-44-26h8v18h-8z"/>
    </g>
    ${bush(1390,170,84,34,dark)}
    ${pine(1443,157,.9)}${pine(1522,135,1.56)}${pine(1600,152,1.18)}
    ${bush(1489,181,125,37,light)}
    <path fill="#fbdb94" d="M1344 156q40 27 136 29l-7 30Q1318 171 1344 156"/>
    ${bush(1294,177,76,23,light)}
    <path fill="#278186" d="M1060 219l81-8 27 6-44 5ZM1162 236l39-10 33 12Z"/>
    ${sail(919,234,.93)}${sail(1093,199,.44)}${sail(810,201,.34)}
    <g stroke="#244f52" stroke-width="3.4" fill="none" stroke-linecap="round">
      <path d="M1096 91q13-1 21 9 2-11 19-16M1152 112q10-2 17 5 2-9 13-12M904 49q11 0 17 9 2-11 13-13"/>
    </g>
    <path fill="url(#fade)" d="M0 0H1600V320H0Z"/>
    <path fill="#a2b84f" d="M348 320Q557 313 662 283Q814 241 952 320Z"/>
    ${bush(701,323,179,42,light)}${bush(830,337,134,48,dark)}
    ${flowers(633,290,245,40,.75)}
    <path fill="#245746" d="M1037 320Q1200 245 1336 231T1600 150V320Z"/>
    ${bush(1263,308,142,54,dark)}${bush(1464,265,186,66,dark)}${bush(1579,224,94,58,light)}
    ${bush(1420,319,165,68,light)}
    ${flowers(1170,286,221,33,1.05)}${flowers(1372,232,228,38,1.19)}
    ${bush(1562,330,151,66,dark)}
    ${flowers(1324,291,286,33,1.42)}
    <rect width="100%" height="100%" filter="url(#paper)" opacity=".14" style="mix-blend-mode:multiply" pointer-events="none"/>
  </svg>`;
  document.querySelector('#coast').innerHTML=svg.replace(/(\d+\.\d{2})\d+/g,'$1');
})();
