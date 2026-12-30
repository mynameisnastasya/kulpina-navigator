'use strict';
const $=id=>document.getElementById(id);
const icon=name=>'<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>';
const allClips=moments.flatMap(m=>m.slice(5));
const unique=Array.from(new Set(moments.map(m=>m[1])));
const key='moment-v1';
const clipID=c=>c[0]+'-'+c[1];
const ids=new Set(allClips.map(clipID));
const clock=t=>[Math.floor(t/60),t%60].map(n=>String(n).padStart(2,'0')).join(':');
const link=(v,t)=>'https://www.youtube.com/watch?v='+videos[v][0]+'&t='+t+'s';
const narrow=()=>matchMedia('(max-width:760px)').matches;
let kept=new Set(), chosen=moments[0], group='Все', expanded=false, page='home', toastTimer;
try{kept=new Set(JSON.parse(localStorage.getItem(key)||'[]').filter(id=>ids.has(id)))}catch{}
function notice(s){
  clearTimeout(toastTimer);$('toast').textContent=s;$('toast').hidden=false;
  toastTimer=setTimeout(()=>$('toast').hidden=true,2600);
}
const colors=[['#f8d5ac','#d94420','#fcac54'],['#e5dfb8','#255c50','#91af8b'],['#e9dff4','#67498a','#b392c3'],['#f6ccbf','#922d46','#f0745e'],['#d0e6eb','#355477','#6ca3b6']];
function cover(i){
  const [a,b,c]=colors[i%colors.length];
  const style=i%4;
  let lines='';
  for(let j=0;j<25;j++){
    const x=j*7;
    if(style===0)lines+='<ellipse cx="108" cy="90" rx="'+(15+j*4.9)+'" ry="'+(14+j*3.25)+'" transform="rotate('+(j*3-26)+' 108 90)"/>';
    if(style===1)lines+='<path d="M'+(x-52)+' 190 Q'+(x-55)+' 75 '+(x+38)+' 75 T'+(x+123)+' -10"/>';
    if(style===2)lines+='<circle cx="186" cy="30" r="'+(25+x*1.4)+'"/>';
    if(style===3)lines+='<path d="M-10 '+(x+2)+' Q 68 '+(x+62)+' 116 '+x+' T 245 '+(x+10)+'"/>';
  }
  return '<svg aria-hidden="true" viewBox="0 0 220 180" preserveAspectRatio="xMidYMid slice"><rect width="220" height="180" fill="'+a+'"/><circle cx="'+(i%2?52:150)+'" cy="104" r="80" fill="'+c+'"/><g fill="none" stroke="'+b+'" stroke-width="2.1">'+lines+'</g></svg>';
}
function panorama(){
 let lines='';
 for(let i=0;i<54;i++){
  let f=i/53;
  lines+='<path d="M 3 '+(290-141*f)+' C 144 '+(353-308*f)+' 186 '+(126+238*f)+' 316 '+(237-111*f)+' S 514 '+(256-184*f)+' 611 '+(130+124*f)+'" stroke-width="'+(1+f*.5)+'"/>';
 }
 return '<svg viewBox="0 0 620 390" role="presentation"><defs><linearGradient id="solar" x2="0" y2="1"><stop stop-color="#fb542b"/><stop offset="1" stop-color="#ffbc69"/></linearGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".69" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><clipPath id="sun"><circle cx="369" cy="180" r="159"/></clipPath></defs><g clip-path="url(#sun)"><rect width="620" height="390" fill="url(#solar)"/><rect width="620" height="390" filter="url(#grain)" opacity=".24" style="mix-blend-mode:multiply"/></g><g fill="none" stroke="#253831">'+lines+'</g><path d="M124 41Q124 85 85 86Q124 86 124 132Q124 86 163 86Q124 86 124 41M550 298Q550 326 522 326Q550 326 550 354Q550 326 578 326Q550 326 550 298" fill="#213831"/><circle cx="172" cy="39" r="5" fill="#e65828"/></svg>';
}
document.querySelector('.land').innerHTML=panorama();
function clip(c,full=false){
 const [v,t,title,desc]=c, [id,name,tag]=videos[v],stamp=clock(t),cid=clipID(c);
 const selected=kept.has(cid);
 return '<article class="clip"><div class="art">'+cover(allClips.indexOf(c))+'<span>'+stamp+'</span></div><div class="copy"><div class="meta"><h3>'+title+'</h3><button type="button" class="action" data-keep="'+cid+'" aria-label="Сохранить фрагмент «'+title+'»" aria-pressed="'+selected+'">'+icon('save')+'</button></div><p>'+desc+'</p><a class="ext" aria-label="Открыть «'+name+'» на YouTube с '+stamp+'" href="'+link(v,t)+'" target="_blank" rel="noopener noreferrer">Смотреть на YouTube '+icon('diagonal')+'</a></div></article>';
}
const normalize=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]+/g,' ').trim();
function rank(q,m){
 const terms=normalize(q).split(' ').filter(t=>t.length>2&&!['как','что','мне','меня','уже','мой','моя','чем','для','был','была','или','про','все','это','где','при','если','очень','хочу','один','кто','мои','она','себя','быть','когда','почему','могу','есть','только','свой','себе','что-то'].includes(t));
 const opts=m[3].split(' '),title=normalize(m[2]+' '+m[1]).split(' '),body=normalize(m.slice(5).flat().join(' ')).split(' ');
 return terms.reduce((s,t)=>s+(opts.some(w=>t.startsWith(w))?6:0)+(title.includes(t)?4:0)+(body.includes(t)?1:0),0);
}
function matches(){
 const q=normalize($('q').value);
 return moments.filter(m=>group==='Все'||m[1]===group).map(m=>[m,q?rank(q,m):1]).filter(p=>p[1]>0).sort((a,b)=>b[1]-a[1]).map(p=>p[0]);
}
function renderList(){
 const ar=matches();
 if(!ar.includes(chosen))chosen=ar[0];
 $('filters').innerHTML=['Все',...unique].map(t=>'<button data-group="'+t+'" aria-pressed="'+(t===group)+'">'+t+'</button>').join('');
 $('reset').hidden=!$('q').value.length;
 $('list').className=expanded?'expanded':'';
 $('list').innerHTML=ar.map(m=>'<button data-id="'+m[0]+'" aria-pressed="'+(chosen===m)+'"><small>'+String(moments.indexOf(m)+1).padStart(2,'0')+'</small>'+m[2]+icon('arrow')+'</button>').join('');
 $('situations').textContent='Ситуации  /  '+ar.length;
 $('more').hidden=!narrow()||ar.length<=3;
 $('more').textContent=expanded?'Свернуть список':'Все ситуации ('+ar.length+') ↓';
 if(!chosen){
  $('answer').innerHTML='<h2>Такой подборки пока нет</h2><p class="empty">Попробуй «цена», «отношения» или «усталость».</p><button class="pill" data-clear>Показать все ситуации</button>';
  return;
 }
 $('answer').innerHTML='<div class="head"><p class="eyebrow">'+chosen[1]+' &nbsp; / &nbsp; 2 фрагмента</p><button class="share" data-share>'+icon('share')+'Поделиться</button></div><h2>'+chosen[2]+'</h2><div class="clips">'+chosen.slice(5).map(c=>clip(c)).join('')+'</div><div class="reflect"><p class="eyebrow">Вопрос к себе</p><p>'+chosen[4]+'</p></div>';
}
function library(){
 const saved=page==='saved';
 const clips=saved?allClips.filter(c=>kept.has(clipID(c))):Object.keys(videos).map(v=>allClips.find(c=>c[0]===v));
 $('library').innerHTML='<h2>'+(saved?'Сохранённое':'Все видео')+'</h2><p class="intro">'+(saved?(clips.length?'Закладки на этом устройстве.':'Здесь появятся фрагменты, которые ты отметишь закладкой.'):'Десять открытых видео на канале Марины Кульпиной. Выбери выпуск или одну из двух точек входа.')+'</p>'+(saved&&!clips.length?'<button class="pill" data-clear>Выбрать подборку</button>':'')+'<div class="clips">'+(saved?clips.map(c=>clip(c)).join(''):clips.map(c=>{
  let v=c[0], [id,name,tag]=videos[v];
  return '<article class="episode"><p class="eyebrow">'+tag+'</p><h3><a href="'+link(v,0)+'" target="_blank" rel="noopener noreferrer">'+name+' ↗</a></h3>'+allClips.filter(z=>z[0]===v).map(z=>'<a class="stamp" href="'+link(v,z[1])+'" target="_blank" rel="noopener noreferrer"><b>'+clock(z[1])+'</b>'+z[2]+icon('diagonal')+'</a>').join('')+'</article>';
 }).join(''))+'</div>';
}
function update(){
 $('count').textContent=kept.size;
 for(const id of ['home','saved','all']){
   if(page===id)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current');
 }
 for(const id of ['hero','browser','filters'])$(id).hidden=page!=='home';
 $('library').hidden=page==='home';
 if(page==='home')renderList();else library();
}
function reset(){group='Все';expanded=false;$('q').value='';chosen=moments[0]}
function reveal(){
 $('answer').focus({preventScroll:true});
 if(narrow()||$('answer').getBoundingClientRect().top<0||$('answer').getBoundingClientRect().bottom>innerHeight)$('answer').scrollIntoView({block:'start'});
}
function routing(){
 const hash=location.hash.slice(1);
 const route=moments.find(m=>m[0]===hash);
 page=['all','saved'].includes(hash)?hash:'home';
 reset();if(route)chosen=route;
 update();if(route)reveal();else window.scrollTo(0,0);
}
function go(id){
 if(location.hash==='#'+id)routing();else location.hash=id;
}
function replace(id){try{history.replaceState(null,'','#'+id)}catch{}}
const more=document.createElement('button');more.id='more';more.className='more';$('aside').append(more);
more.onclick=()=>{expanded=!expanded;renderList()};
$('q').oninput=()=>{group='Все';chosen=null;expanded=true;renderList();replace('home')};
$('reset').onclick=()=>{reset();renderList();replace('home');$('q').focus()};
$('search').onsubmit=e=>{e.preventDefault();$('q').blur();if(chosen)replace(chosen[0]);reveal()};
for(const id of ['home','all','saved'])$(id).onclick=()=>go(id);
$('about').onclick=()=>$('info').showModal();
$('dismiss').onclick=()=>$('info').close();
window.addEventListener('hashchange',routing);
window.addEventListener('resize',()=>{if(page==='home')more.hidden=!narrow()||matches().length<=3});
document.addEventListener('click',async event=>{
 const b=event.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-clear'))go('home');
 if(b.dataset.group){
  reset();group=b.dataset.group;renderList();replace('home');
  document.querySelector('#filters [aria-pressed=true]').focus({preventScroll:true});
 }
 if(b.dataset.id){
  chosen=moments.find(m=>m[0]===b.dataset.id);replace(chosen[0]);renderList();reveal();
 }
 if(b.dataset.keep){
  const id=b.dataset.keep;
  if(kept.has(id))kept.delete(id);else kept.add(id);
  const state=kept.has(id);
  try{localStorage.setItem(key,JSON.stringify([...kept]));notice(state?'Добавлено в сохранённое':'Закладка удалена')}
  catch{notice('Закладки доступны только до закрытия страницы')}
  $('count').textContent=kept.size;b.setAttribute('aria-pressed',state);
  if(page==='saved')library();
 }
 if(b.hasAttribute('data-share')&&chosen){
  const url=location.href.split('#')[0]+'#'+chosen[0];
  try{await navigator.clipboard.writeText(url);notice('Ссылка на подборку скопирована')}
  catch{window.prompt('Скопируй ссылку на подборку',url)}
 }
});
routing();
