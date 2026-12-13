const icons={
sun:'<circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/>',
home:'<path d="M3 10l9-8 9 8v9a2 2 0 0 1-2 2h-5v-7h-4v7H5a2 2 0 0 1-2-2Z"/>',
calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18M8 14h.1m3.9 0h.1m3.9 0h.1M8 17.5h.1m3.9 0h.1"/>',
book:'<path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15"/>',
frame:'<rect x="2" y="3" width="20" height="16" rx="3"/><path d="M3 16l5-5 4 4 5-6 5 6M8 22h8"/><circle cx="8" cy="8" r="1" fill="currentColor" stroke="none"/>',
expand:'<path d="M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5M3 15v5a1 1 0 0 0 1 1h5m6 0h5a1 1 0 0 0 1-1v-5"/>',
shrink:'<path d="M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6"/>',
plus:'<path d="M5 12h14M12 5v14"/>',
close:'<path d="M5 5l14 14m0-14L5 19"/>',
check:'<path stroke-width="3.1" d="M4.5 12l5 5L20 6.5"/>',
right:'<path d="M9 5l7 7-7 7"/>',
left:'<path d="M15 5l-7 7 7 7"/>',
edit:'<path d="M4 15L16 3q2-2 5 1 2 2 0 4L9 20l-7 2ZM14 5l5 5"/>',
bin:'<path d="M3 6h18M5 6l1 14q0 1 2 1h8q2 0 2-1l1-14M9 6V3h6v3m-5 4v7m4-7v7"/>',
shuffle:'<path d="M2 6h2c8 0 7 12 14 12h4l-3-3m0 6 3-3M2 18h2q3 0 5-3m5-7q1-2 4-2h4l-3-3m0 6 3-3"/>',
heart:'<path d="M12 21C-8 9 6-2 12 6c6-8 20 3 0 15Z"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>'
}
function ico(key){return `<svg class="icon" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">${icons[key]}</svg>`}
const draw=(b,more='')=>`<svg aria-hidden="true" viewBox="0 0 80 80" class="pic ${more}" stroke-linejoin="round" stroke-linecap="round">${b}</svg>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const line=(d,c,w)=>`<path fill="none" d="${d}" stroke="${c}" stroke-width="${w}"/>`
const shape=(d,c)=>`<path d="${d}" fill="${c}"/>`
const box=(x,y,w,h,rx,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}"/>`
const star=(x,y,k=1,c='#ffc019')=>`<path transform="translate(${x} ${y}) scale(${k})" d="M0-12Q2-2 10 0Q2 2 0 12Q-2 2-10 0Q-2-2 0-12" fill="${c}"/>`
const logo=draw(dot(58,18,11,'#ffb321')+shape('M37 5Q39 1 40 6V48H8Z','#064b60')+shape('M46 15L71 48H46Z','#f66735')+shape('M5 53H75L64 66H18Z','#07475b')+line('M4 68Q13 61 22 68T40 68T58 68T76 68','#bff3ed',9)+line('M4 69Q13 62 22 69T40 69T58 69T76 69','#079ea8',5),'logo')
const sunny=draw(Array.from({length:8},(_,i)=>`<path transform="rotate(${i*45} 40 40)" d="M40 5v7" stroke="#ff9c00" stroke-width="7"/>`).join('')+dot(40,40,21,'#ffa516')+dot(39,38,19,'#ffcc2b'))
const colors=['#ff9b80','#71cafa','#b4a1f2','#ffc645']
function face(i){
const skin=['#ffce98','#ae5b37','#f5a66b','#ffd3a0'][i],hair=['#78331e','#40232a','#422735','#bf571f'][i]
const bun=(x,y,r)=>dot(x,y,r,hair)
const eye=x=>dot(x,45,3.3,'#30232a')+dot(x+1,44,1,'white')
const bangs=[
shape('M11 45Q6 10 39 11Q70 9 68 45Q58 40 51 24Q39 40 14 38Z',hair)+line('M21 25q6-8 17-8','#ac5026',4),
[ [20,29],[30,22],[40,18],[50,22],[59,29],[15,34],[64,34]].map(([x,y])=>bun(x,y,10)).join('')+dot(27,18,4,'#67352b'),
shape('M13 44Q5 13 27 14Q41 1 60 15Q73 21 67 43L59 33L54 24Q37 33 21 30L15 44Z',hair)+line('M28 21q9-8 19-6','#74402c',4),
shape('M12 50Q1 14 37 10Q73 7 68 50L59 38L58 29Q39 42 21 33L19 44Z',hair)+line('M23 27q6-8 17-9','#e78a35',4)
]
return draw(dot(40,40,40,colors[i])+(i===0?bun(16,19,13)+bun(64,19,13)+bun(40,39,30):i===3?box(10,18,60,55,21,hair):'')+
dot(40,88,24,['#ea5343','#186cb4','#5b55b9','#25876d'][i])+dot(15,48,7,skin)+dot(65,48,7,skin)+box(14,18,52,49,23,skin)+bangs[i]+dot(22,52,4,i===1?'#c9633e':'#f78a65')+dot(58,52,4,i===1?'#c9633e':'#f78a65')+
(i===2?shape('M15 48Q21 60 30 55Q40 51 50 55Q60 60 65 48Q65 71 40 71Q15 70 15 48',hair)+line('M23 38l7-1M49 37l7 1',hair,3):'')+
eye(29)+eye(51)+(i===3?line('M19 45a9 9 0 1 0 18 0a9 9 0 1 0-18 0m24 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0M37 44q3-3 6 0','#553632',2.8):'')+line(i===2?'M35 59q5 5 10 0':'M35 54q5 6 10 0',i===2?'#fff5dc':'#632e25',2.7)+(i===0?dot(60,25,5,'#ffda36')+dot(55,20,4,'#fffcdd')+dot(64,20,4,'#fffcdd'):'')
,'face')
}
const pictures={
plant:line('M39 54Q46 29 26 15M40 42Q45 29 55 23M37 41L20 33','#308447',4)+shape('M40 30Q17 30 16 6Q41 6 40 30','#50af36')+shape('M40 30L16 6Q40 5 40 30','#87d33f')+shape('M45 34Q45 10 70 11Q69 33 45 34','#20844a')+shape('M45 34Q45 9 70 11','#57bd45')+shape('M36 44Q16 49 9 30Q29 23 36 44','#6dc43b')+shape('M46 45Q50 29 68 35Q64 48 46 45','#309e44')+shape('M18 48L24 70Q25 75 40 75Q55 75 56 70L62 48','#cb5728')+shape('M20 50L25 70Q31 74 47 71L51 50','#f67f37')+box(15,45,50,10,4,'#e36730')+box(15,45,41,7,3,'#ff9e4a')+line('M29 60l1 6','#ffb96a',3),
dog:box(20,54,41,19,9,'#e74725')+dot(40,71,6,'#ffbf2f')+shape('M14 31Q15 12 40 12Q66 12 66 40L68 51Q65 65 40 65Q13 65 12 50','#f99b2b')+shape('M15 42Q18 19 39 14L52 16Q57 44 66 47Q63 63 42 64L14 56','#ffb243')+shape('M31 14Q18 7 10 19Q-1 35 6 49Q19 59 23 33ZM49 14Q62 7 70 19Q81 35 74 49Q61 59 57 33Z','#934121')+shape('M37 14Q42 11 45 15L46 39Q68 46 58 59Q42 69 22 59Q12 48 33 39Z','#fff2ce')+dot(26,37,4,'#44262a')+dot(54,37,4,'#44262a')+box(34,50,12,17,6,'#fe7479')+line('M28 51q5 7 12 0q6 7 12 0M40 51v-6','#47232b',2.5)+box(33,41,14,9,5,'#44262a'),
plate:dot(40,41,26,'#228cb7')+dot(40,39,26,'#61c4e7')+dot(40,39,21,'#fffdf3')+dot(40,39,16,'#d7eff0')+dot(41,41,15,'#f7ffff')+line('M8 37V65M3 17v15q5 9 10 0V17M8 17v17M72 37v28','#56879a',3)+shape('M74 13Q64 23 66 43H74','#6996a6')+line('M8 48v18M72 48v18','#f67930',6)+star(53,16,.85)+star(61,29,.45),
bear:dot(20,22,12,'#b7672c')+dot(60,22,12,'#b7672c')+dot(20,22,7,'#ffaf72')+dot(60,22,7,'#ffaf72')+box(20,38,40,36,17,'#d48536')+dot(15,60,11,'#af5d27')+dot(65,60,11,'#af5d27')+dot(25,67,10,'#ffc075')+dot(55,67,10,'#ffc075')+box(14,11,52,43,20,'#ed9a46')+dot(29,31,3,'#432020')+dot(51,31,3,'#432020')+dot(40,41,11,'#ffe0ab')+box(35,34,10,7,4,'#572a17')+shape('M29 52L52 62V51L29 62Z','#f34e32'),
book:box(10,44,58,25,5,'#008797')+box(16,49,53,15,3,'#fff3ce')+box(14,25,59,23,6,'#f46745')+box(18,30,55,13,3,'#fffbdd')+box(6,10,55,20,5,'#fbb41b')+box(6,15,50,10,3,'#fff3ce')+shape('M27 35h9v23l-5-5-4 5','#19818e'),
basket:dot(29,30,17,'#f0503a')+dot(46,27,13,'#ffbb12')+shape('M49 34Q48 5 70 7Q76 26 49 34','#50b14d')+line('M15 38Q18 0 40 8Q62 13 65 37','#a95628',5)+shape('M8 34H72L63 68H17Z','#ec8b30')+line('M10 37H70M17 53H64M27 41l3 22m10-22v22m13-22-3 22','#ffc159',5),
ball:dot(40,40,32,'#4fa3bd')+dot(40,38,31,'#eefaff')+shape('M29 8L24 17L9 28Q13 14 29 8M49 9L62 25L71 30Q66 14 49 9M24 33L39 23L55 33L49 50H30ZM11 49L22 51L25 65Q14 61 11 49M69 51L56 52L52 66Q65 60 69 51','#215573')+line('M39 23V7M30 50L20 54M49 50L59 55M25 33L14 23M55 33L65 23','#215573',2.2),
heart:shape('M40 69C-22 34 14-10 40 19C66-10 102 34 40 69','#df4145')+shape('M40 62C-15 29 14-4 40 19C65-3 96 29 40 62','#ff6b5c')+line('M17 28q2-9 10-9','#ffc2a3',5),
chest:star(12,17,.77)+star(64,9,.58)+star(76,31,.46)+box(9,18,62,52,10,'#994324')+box(9,16,62,51,10,'#ffad18')+box(13,20,54,43,7,'#db5620')+box(13,20,54,16,6,'#f37b2b')+box(15,21,50,6,3,'#ff9b35')+box(12,46,57,14,3,'#c64924')+box(17,17,7,48,2,'#ffca28')+box(56,17,7,48,2,'#ffca28')+box(7,37,66,9,2,'#ffcd1b')+box(7,35,66,4,2,'#ffec7d')+box(30,34,20,20,5,'#ad481c')+box(30,32,20,20,5,'#ffe456')+dot(40,40,4,'#853b22')+box(38,40,4,8,2,'#853b22')+star(18,27,.56,'#fffad9'),
movie:shape('M15 29H65L58 71H22Z','#f55033')+shape('M24 30H32L35 71H28ZM45 30H56L51 71H43Z','#fff8e4')+[[21,22],[31,14],[45,15],[57,19],[63,27],[39,25],[27,27],[17,28],[51,26]].map(([x,y],i)=>dot(x,y,9,i%2?'#ffcd4a':'#ffe99a')).join('')+box(12,28,56,7,3,'#ff7950')+dot(40,49,13,'#ffbf29')+star(40,49,.86,'white'),
moon:shape('M53 7Q29 32 68 51C50 86-4 60 13 26Q25 3 53 7','#ffab23')+shape('M53 7Q28 44 64 50C36 75-8 37 31 12Q42 6 53 7','#ffcf33')+star(62,23)+star(56,38,.44),
paint:shape('M47 6C70 6 84 41 61 45S33 43 40 58C49 81 5 74 6 40Q8 5 47 6','#e39a51')+dot(20,34,7,'#3fbc95')+dot(34,19,7,'#ed5856')+dot(53,21,7,'#ffd43f')+dot(19,54,7,'#338add')+line('M43 69L64 34','#2f648a',7)+shape('M59 37Q58 27 73 13Q75 43 59 37','#704020')
}
const pic=k=>draw(pictures[k]||pictures.heart,k)

const visitors=[
 ['Tina','¿Qué lugar de la casa convertirías en una cabaña?','¿A qué lugar viajarías con todos nosotros?','¿Qué superpoder sería útil en casa?'],
 ['Pipo','¿Qué te ha hecho reír hoy?','¿Cuál es tu chiste favorito?','¿Qué animal haría la cena más divertida?'],
 ['Mora','¿Qué has aprendido hoy que nos puedas enseñar?','¿Qué inventarías para ayudar a los demás?','Si tuvieras una isla, ¿qué nombre le pondrías?'],
 ['Lola','¿Qué canción nos pondría a bailar a todos?','¿Qué te apetece hacer juntos este fin de semana?','¿Cuál es el mejor abrazo que recuerdas?']
]
function creature(i){
 const eye=(x,y)=>dot(x,y,3,'#222c41')+dot(x+1,y-1,.85,'white')
 const wave=line('M3 62Q11 59 20 62T38 62T56 62T75 62M19 69h9m8 0h19','#e6fff6',3)
 return draw([
 shape('M13 57C17 39 52 33 60 58Z','#128b67')+dot(34,45,19,'#156a56')+dot(33,44,16,'#68bd47')+line('M20 39l7 3 6-7 6 8 8-4M22 53l5-11 11 1 4 11','#dce356',2.4)+dot(58,43,14,'#99db64')+eye(62,41)+line('M63 48q4 2 7-1','#275757',2)+shape('M9 55Q24 47 35 58Q42 51 60 55L63 61H9Z','#87ca58'),
 shape('M8 32L29 45V54L7 63Q12 48 8 32','#ff8241')+dot(46,45,22,'#ff7a28')+line('M39 27Q35 40 39 58M51 27Q45 41 52 60','#fffdd7',6)+eye(57,42)+line('M58 50q4 3 8-1','#83342a',2),
 shape('M7 59Q14 27 33 32Q39 25 46 28L44 36Q53 44 61 47Q55 28 76 27Q75 53 60 58Q31 67 7 59','#7b6ac8')+dot(30,46,22,'#947fe7')+eye(22,44)+line('M9 49Q17 56 26 52','#463177',2.5)+line('M35 21Q37 9 44 15M33 21Q28 4 23 10','#e7ffff',3),
 shape('M68 36Q65 67 40 64Q12 65 14 43L46 42Q61 47 68 36','#ffe34f')+dot(29,31,17,'#ffdd38')+shape('M17 33L3 36Q2 43 20 40','#fc702d')+eye(23,30)+shape('M32 44Q46 51 57 45Q45 68 32 44','#ffaf15')+line('M24 18q-5 2-6 6','#fff5a8',3)
 ][i]+wave,'creature')
}
function fauna(){
 const spots=[[8,26],[88,86],[78,10],[24,94]]
 return spots.map(([x,y],i)=>{
 let tasks=day().tasks.filter(t=>t.who===i)
 return !all(tasks)?'':`<button ${attr('visitor',i)} class="visitor" style="left:${x}%;top:${y}%" title="Una pregunta de ${visitors[i][0]}" aria-label="Una pregunta de ${visitors[i][0]}">${creature(i)}</button>`
 }).join('')
}
const gulls=`<svg viewBox="0 0 1000 740" aria-hidden="true" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round">
 <g class="birds"><path d="M56 133q28-6 39 10q8-24 34-28M127 83q17-3 27 9q6-15 24-18M849 170q19-7 27 5q6-16 20-20"/></g></svg>`
