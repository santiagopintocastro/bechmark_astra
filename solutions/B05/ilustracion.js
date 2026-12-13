// Naturaleza muerta dibujada en coordenadas locales. El grano tiene una semilla fija.
(() => {
  const ctx = document.querySelector('#art').getContext('2d');
  if (!ctx) return;
  ctx.scale(2, 2);
  ctx.lineJoin = ctx.lineCap = 'round';
  function shape(d, fill, stroke, weight = 1.8) {
    const p = new Path2D(d);
    if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = weight; ctx.stroke(p); }
  }
  function oval(x,y,rx,ry,fill) {
    ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,2*Math.PI); ctx.fillStyle=fill; ctx.fill();
  }
  function round(x,y,w,h,r,fill) {
    ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.fillStyle=fill; ctx.fill();
  }
  const dark='#2f4836';
  // Mantel de cuadros, ligeramente ladeado.
  const cloth='M18 224Q90 204 165 205L402 195Q442 201 492 225L442 262 305 277 151 268 53 273 8 251Z';
  shape(cloth,'#f3d9b8');
  ctx.save(); ctx.clip(new Path2D(cloth));
  for(let i=-40;i<550;i+=26) shape('M'+i+' 185q-25 45 -68 98',null,'#d58462',6);
  for(let i=157;i<300;i+=15) shape('M-20 '+i+'q174 22 302 4t248 -6',null,'#d58462',4);
  ctx.restore();
  oval(240,232,114,11,'#aa8c6b'); oval(403,218,37,7,'#b8a07e');
  // Ramas y hojas del jarrón.
  shape('M403 160Q405 98 377 56M401 154Q421 91 445 70M405 126Q384 106 354 104M408 108Q403 65 416 30',null,dark,3.2);
  const leaves=[
    ['M383 69Q355 67 350 43Q372 39 383 69Z','#718157'],
    ['M390 86Q393 60 382 44Q368 59 390 86Z','#415f42'],
    ['M395 98Q371 96 361 76Q384 75 395 98Z','#88955f'],
    ['M407 79Q389 65 394 43Q410 52 407 79Z','#64805a'],
    ['M410 57Q402 30 424 14Q428 40 410 57Z','#436744'],
    ['M409 78Q415 48 436 47Q431 68 409 78Z','#84935e'],
    ['M422 104Q423 80 438 70Q443 88 422 104Z','#506e4d'],
    ['M430 93Q444 66 465 66Q457 85 430 93Z','#788d61'],
    ['M416 120Q436 102 454 110Q443 127 416 120Z','#426846'],
    ['M379 110Q358 115 340 97Q364 88 379 110Z','#617e54']
  ];
  for (const [d,c] of leaves) shape(d,c);
  const vase='M387 142Q400 145 417 141L414 156C415 173 437 182 433 202Q431 222 402 222Q372 221 370 204C366 185 389 170 389 157Z';
  shape(vase,'#c67552');
  ctx.save();ctx.clip(new Path2D(vase));
  for(let x=360;x<450;x+=8) shape('M'+x+' 141q12 19 0 39t-2 47',null,'#eaa17a',3);
  ctx.restore();oval(402,142,15,3,'#90563c');
  // Cesta, con los teléfonos dentro y la trenza por delante.
  shape('M122 146C131 119 306 105 337 138L338 148Q225 176 122 153Z','#755434');
  function phone(x,y,angle,w,h,tone,screen) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    round(-2,-1,w+5,h+2,9,'#263b31');round(0,0,w,h,8,tone);
    round(5,6,w-10,h-14,5,screen);round(w/2-8,5,16,3,2,'#304536');
    shape('M10 26q6-10 15-12M10 34l5-6',null,'#eaf0d6',2);
    ctx.restore();
  }
  phone(152,74,-.20,52,101,'#637563','#a6b69b');
  phone(228,47,.17,60,117,'#405746','#809781');
  const bowl='M122 145Q221 160 340 137L325 208Q318 229 267 234Q170 247 141 219Q131 202 122 145Z';
  shape(bowl,'#cb9257', '#815c36',1.8);
  ctx.save();ctx.clip(new Path2D(bowl));
  for(let i=0;i<11;i++) {
    const y=147+i*10;
    shape('M118 '+y+'Q211 '+(y+28)+' 346 '+(y-6),null,'#99683f',5.4);
    shape('M118 '+(y-2)+'Q211 '+(y+25)+' 346 '+(y-9),null,'#e1ae70',3.3);
  }
  for(let i=0;i<20;i++) {
    const x=120+12*i, offset=(230-x)*.16;
    shape('M'+x+' 141q'+offset+' 60 '+offset+' 102',null,'#b47f4b',4.7);
    for(let j=0;j<5;j++) {
      const t=j/5, y=151+j*20 + Math.sin(i/19*Math.PI)*9+(i%2)*9-i*.5;
      shape('M'+(x+offset*t)+' '+y+'l'+(offset*.10)+' 6',null,'#efc387',3.5);
    }
  }
  ctx.restore();
  shape('M122 145Q213 166 338 138',null,'#805b36',11);
  shape('M122 143Q213 164 338 136',null,'#e6b678',8);
  for(let i=0;i<30;i++){const t=i/29;const x=123+214*t,y=(1-t)*(1-t)*144+2*(1-t)*t*165+t*t*137;shape('M'+x+' '+(y+3)+'l4 -6',null,'#aa7744',2.2)}
  // Taza de cerámica con café.
  oval(89,245,40,6,'#ba9b79');
  shape('M106 204C138 193 137 230 112 231',null,'#a85e3f',9);
  shape('M105 202C134 192 137 227 113 228',null,'#efae82',6);
  shape('M56 202Q81 212 117 199L114 229Q111 246 88 246Q64 246 60 232Z','#e7a176');
  oval(86.5,201,30.5,8,'#f9ca9f');oval(86,201,25,5.3,'#654531');
  shape('M66 213q1 10 4 15',null,'#f6c59c',3);
  shape('M79 187c-10-10 7-13 0-22m12 18c-6-7 6-10 3-17',null,'#a5ad95',1.8);
  let seed=501;
  function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  ctx.globalCompositeOperation='source-atop';
  for(let i=0;i<19000;i++){ctx.fillStyle=i%2?'rgba(45,40,21,.14)':'rgba(255,249,214,.26)';ctx.fillRect(rand()*500,rand()*280,rand()*1.25+.3,.8)}
})();
