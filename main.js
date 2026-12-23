const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const cats=['全部','游戏设计','动态影像','视觉设计'];
const items=[
 [1,'微笑调查队','AVG 视觉小说','团队项目 / 叙事与美术风格设定','我参与构建世界观、设定人物和编写剧情大纲，并和团队一起确定美术风格。红月与黑白街景贯穿主界面和对话场景，历史回看与存档页延续了调查档案的视觉语言。','p4 主菜单','p0 场景','p1 人物对话','p2 历史回看','p5 存档'],
 [2,'夏至','AI 动画短片','脚本、分镜、视频生成与 AI 配乐','从晨光里的稻田、石巷和荷塘，到一家人围坐吃面，我用一天的光线变化串起夏至的生活片段。我撰写脚本、生成分镜与视频，也用 AI 为短片创作了背景音乐。','summer 完整短片'],
 [1,'CNRUS','Unreal Engine','团队参赛项目 / 关卡与美术策划','我负责关卡与美术策划，并参与将方案落实到 Unreal Engine 工程。两段实机节选分别展示了回收任务的选择界面，以及玩家沿检查点飞行的过程。','orbit 任务选择','flight 飞行演示'],
 [1,'昼与夜','UE 场景搭建','独立课程项目 / Unreal Engine','同一座建筑的两种光照方案。白天的浅色石材和金色结构勾出建筑轮廓，夜晚则用蓝色灯光突出桥面与高塔。两段录屏从第三人称视角展示了场景中的行进路线。','night 夜景','day 日景'],
 [3,'文化类 App','UI 设计','信息架构 / 线框图 / 高保真界面','从线框图开始梳理首页分类入口、内容卡片和个人功能区，再完成部分高保真界面。首页将长卷、器物和专题内容放在不同层级，个人页集中展示收藏与常用功能。','p9 首页','p8 个人主页','p7 线框图'],
 [2,'三个人的舞一点也不难跳','手书动画','同人创作 / 描改练习','根据《拉薇》MV 进行的手书练习。前半段保留线稿，结尾切换到上色画面，重点表现角色的表情与手势变化。原作及描改说明见片头。','dance 完整视频'],
 [1,'第三人称赛车','Unreal Engine','独立课程项目 / 实机节选','从起跑灯亮起到驶过赛道标记，跟随车后的镜头观察赛车加速和转向。画面右下角的仪表同步显示时速与挡位。','race 赛道演示'],
 [1,'甜品主题关卡','Unity','团结引擎 / 关卡设计','用蛋糕、奶油和饼干搭建第三人称关卡。两排草莓勾出赛道边界，错位摆放的甜品形成需要绕开的障碍。项目已导出 Windows 64 位可执行版本。','cake 关卡片段'],
 [3,'滑冰运动可视化','信息设计','数据可视化 / 展板','用不同尺寸的圆形组织滑冰运动资料。细线在蓝色背景上串联信息节点，引导视线沿着纵向版面移动。','p3 展板'],
 [3,'独乐寺','海报设计','平面设计 / 建筑主题','以建筑为画面中心，上下两块绿色几何色面在楼阁处交汇，将观众的视线从人物引向建筑。','p6 海报'],
 [3,'MEMORIA','数据看板','欧莱雅产品相关数据 / 信息设计','把产品资料、趋势图表和分析内容组织在一张横向看板中。上半部分便于横向比较，下半部分集中呈现用户画像和 SWOT 分析。','p10 看板']
].map(([cat,title,kind,tag,desc,...media])=>({cat,title,kind,tag,desc,media:media.map(x=>x.split(' '))}));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const film=$('#film');
$('#reel').onclick=()=>{
 resume=!bgm.paused;bgm.pause();
 film.showModal();$('#film video').play().catch(()=>{});
};
film.onclose=()=>{const v=$('#film video');v.pause();v.currentTime=0;if(resume)music()};
const bgm=$('#bgm'),audio=$('#audio'),viewer=$('#viewer'),zoom=$('#zoom');
bgm.volume=.32;
function sound(){
 const on=!bgm.paused;
 audio.setAttribute('aria-pressed',on);
 audio.title=on?'暂停《夏至》配乐':'播放《夏至》配乐';
 audio.setAttribute('aria-label',audio.title);
}
function music(){bgm.play().catch(()=>{audio.title='重新播放';audio.setAttribute('aria-label',audio.title)})}
bgm.onplay=bgm.onpause=sound;
audio.onclick=()=>bgm.paused?music():bgm.pause();

$$('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d && (e.clientX<d.getBoundingClientRect().left||e.clientX>d.getBoundingClientRect().right||e.clientY<d.getBoundingClientRect().top||e.clientY>d.getBoundingClientRect().bottom))d.close()})
});

let visible=[],collection=[],index=0,slot=0,resume=false;
let mode='grid',category=0,chosen=0;
const works=$('#works'),grid=$('.grid'),gallery=$('.gallery'),deck=$('.deck');
const eager=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting){
  eager.unobserve(target);const im=target.querySelector('img');
  im.src=im.dataset.src;
 }
},{rootMargin:'240px 0px'});
const reveal=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting){
  reveal.unobserve(target);
  if(!reduced.matches)target.animate([{opacity:.18,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:440,delay:(+target.dataset.order%2)*55,fill:'backwards',easing:'cubic-bezier(.2,.75,.2,1)'});
 }
},{threshold:.02});
function addPreview(button,p){
 const cover=button.querySelector('.cover'),key=p.media[0][0],isMovie=!key.startsWith('p');
 if(!isMovie&&p.media.length===1)return;
 const frames=isMovie?6:p.media.length;
 let stripe,bar,slot=-1,timer,rect,active=false,px=.5,py=.5,op=0,loaded=false;
 function paint(){
  op=0;if(!active)return;
  const n=Math.min(frames-1,Math.max(0,Math.floor(px*frames)));
  if(n!==slot){
   slot=n;
   if(isMovie)stripe.style.transform='translateY('+(-100*n/frames)+'%)';
   else stripe.src='thumbs-'+p.media[n][0]+'.webp';
   bar.style.transform='scaleX('+((n+1)/frames)+')';
  }
  cover.style.setProperty('--cx',Math.min(.89,Math.max(.11,px))*100+'%');
  cover.style.setProperty('--cy',Math.min(.80,Math.max(.20,py))*100+'%');
 }
 function track(e){
  if(!active)return;
  rect=cover.getBoundingClientRect();
  px=(e.clientX-rect.left)/rect.width;py=(e.clientY-rect.top)/rect.height;
  if(!op)op=requestAnimationFrame(paint)
 }
 function begin(){
  if(!active)return;
  if(!stripe){
   stripe=document.createElement('img');stripe.alt='';stripe.decoding='async';
   stripe.className=isMovie?'strip':'slidePic'+(p.cat===3?' fit':'');
   stripe.onload=()=>{loaded=true;if(active)cover.classList.add('scrub')};
   bar=document.createElement('i');bar.className='timeline';
   if(isMovie)stripe.src='thumbs-'+key+'-strip.webp';
   const wrap=document.createElement('span');wrap.className='scrubber';
   wrap.append(stripe);cover.append(wrap,bar);
  }
  if(loaded)cover.classList.add('scrub');
  paint();cover.onpointermove=track;
 }
 cover.onpointerenter=e=>{
  if(e.pointerType!=='mouse'||mode!=='grid'||reduced.matches||navigator.connection?.saveData)return;
  rect=cover.getBoundingClientRect();px=(e.clientX-rect.left)/rect.width;py=(e.clientY-rect.top)/rect.height;active=true;
  timer=setTimeout(begin,110)
 };
 cover.onpointerleave=()=>{clearTimeout(timer);active=false;cover.onpointermove=null;cover.classList.remove('scrub');cover.style.removeProperty('--cx');cover.style.removeProperty('--cy')};
}
function showGrid(){
 eager.disconnect();reveal.disconnect();
 grid.replaceChildren(...visible.map((p,i)=>{
  const b=document.createElement('button'),key=p.media[0][0],movie=!key.startsWith('p');
  b.className='project';b.dataset.order=i;
  b.innerHTML='<span class="cover"><img class="base'+(p.cat===3?' fit':'')+'" decoding="async" alt="" data-src="thumbs-'+key+'.webp"><span class="peek" aria-hidden="true">'+(movie?'播放视频':'查看作品')+'</span></span><span class="label"><strong>'+p.title+'</strong><small>'+p.kind+'</small></span>';
  b.onclick=()=>launch(visible,i);addPreview(b,p);
  eager.observe(b);reveal.observe(b);return b;
 }))
}
let shots=[],links=[],steps=[],lastGroup=-1;
const kinds=['VISUAL NOVEL','AI FILM','UNREAL ENGINE','UE SCENE','UI DESIGN','ANIMATION','RACING','UNITY','INFOGRAPHIC','POSTER','DATA VISUAL'];
const shortTitle=p=>p===items[5]?'手书动画':p.title;
function choose(i){
 const len=visible.length;
 chosen=(i+len)%len;
 const group=lastGroup>=0&&chosen>=lastGroup&&chosen<lastGroup+4?lastGroup:Math.min(Math.floor(chosen/4)*4,Math.max(0,len-4));
 if(group!==lastGroup){
  lastGroup=group;
  links.forEach((b,j)=>b.hidden=j<group||j>=group+4);
  if(!reduced.matches)$('.dt ul').animate([{opacity:.25,transform:'translateY(6px)'},{opacity:1,transform:'none'}],260)
 }
 shots.forEach((b,j)=>{
  const n=(j-chosen+len)%len,show=n<4;
  if(show){
   const img=b.firstChild;if(!img.hasAttribute('src'))img.src=img.dataset.src;
  }
  b.tabIndex=show?0:-1;b.setAttribute('aria-hidden',String(!show));
  b.style.setProperty('--n',Math.min(4,n));b.style.zIndex=5-n;
  b.classList.toggle('away',!show);b.classList.toggle('front',!n);
  b.setAttribute('aria-label',(n?'切换到':'打开')+visible[j].title);
  links[j].classList.toggle('on',j===chosen);
  steps[j].setAttribute('aria-pressed',j===chosen)
 });
 $('.count').innerHTML='<b>'+String(chosen+1).padStart(2,'0')+'</b>　/　'+String(len).padStart(2,'0');
}
function buildDeck(){
 lastGroup=-1;shots=[];links=[];steps=[];
 visible.forEach((p,i)=>{
  const b=document.createElement('button'),pic=document.createElement('button'),step=document.createElement('button');
  const key=p.media[0][0];
  b.innerHTML='<span>'+shortTitle(p)+'</span><small>'+kinds[items.indexOf(p)]+'</small>';
  b.onpointerenter=e=>{if(e.pointerType==='mouse')choose(i)};
  b.onfocus=()=>choose(i);b.onclick=()=>launch(visible,i);
  links.push(b);
  pic.innerHTML='<img draggable="false" alt="" decoding="async" data-src="thumbs-'+key+'.webp"><span>'+(key.startsWith('p')?'查看作品':'播放视频')+'</span>';
  if(key==='p4')pic.firstChild.style.objectPosition='76%';
  pic.onclick=()=>{if(!swiped){if(i===chosen)launch(visible,i);else choose(i)}};
  shots.push(pic);
  step.title=shortTitle(p);step.setAttribute('aria-label','预览'+shortTitle(p));step.onclick=()=>choose(i);steps.push(step);
 });
 $('.dt ul').replaceChildren(...links.map(b=>{const li=document.createElement('li');li.append(b);return li}));
 deck.replaceChildren(...shots);$('.steps').replaceChildren(...steps);
 choose(chosen)
}
const swap=(m,cat)=>{
 const wasGallery=mode==='gallery',change=category!==cat;
 if(change)chosen=0;
 category=cat;mode=m;
 visible=items.filter(p=>!cat||p.cat===cat);
 if(!cat&&m==='gallery')visible=[3,0,1,5,2,4,6,7,8,9,10].map(i=>items[i]);
 const g=mode==='gallery';
 works.dataset.mode=m;
 grid.hidden=g;gallery.hidden=!g;
 grid.classList.toggle('rows',m==='rows');
 $$('.filters button').forEach((b,i)=>b.setAttribute('aria-pressed',cat===i));
 $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===m));
 if(g){
  eager.disconnect();reveal.disconnect();buildDeck();
  if(!wasGallery&&works.getBoundingClientRect().top>60)works.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
 }
 else if(!grid.children.length||wasGallery||change)showGrid();
 else if(!reduced.matches){
  [...grid.children].slice(0,6).forEach((el,i)=>el.animate([{opacity:.3,transform:'translateX(-10px)'},{opacity:1,transform:'none'}],{duration:320,delay:i*25,fill:'backwards'}))
 }
};
cats.forEach((t,i)=>{
 const b=document.createElement('button');b.className='pill';b.textContent=t;b.onclick=()=>{if(i!==category)swap(mode,i)};$('.filters').append(b)
});
$$('[data-view]').forEach(b=>b.onclick=()=>{if(b.dataset.view!==mode){chosen=0;swap(b.dataset.view,category)}});
let swiped=false,start;
deck.onpointerdown=e=>{swiped=false;start=[e.clientX,e.clientY]};
deck.onpointerup=e=>{
 if(!start)return;
 const x=e.clientX-start[0],y=e.clientY-start[1];start=null;
 if(Math.abs(x)>34&&Math.abs(x)>Math.abs(y)){swiped=true;choose(chosen+(x<0?1:-1));setTimeout(()=>swiped=false,300)}
};
deck.onpointercancel=()=>start=null;
$$('.flip button').forEach((b,i)=>b.onclick=()=>choose(chosen+(i?1:-1)));
document.addEventListener('keydown',e=>{
 if(mode!=='gallery'||document.querySelector('dialog[open]')||!['ArrowRight','ArrowLeft'].includes(e.key))return;
 const rect=deck.getBoundingClientRect();
 if(rect.top>innerHeight*.78||rect.bottom<innerHeight*.22)return;
 e.preventDefault();choose(chosen+(e.key==='ArrowRight'?1:-1));
 if(document.activeElement.closest('.dt'))links[chosen].focus({preventScroll:true})
});
swap('grid',0);

function launch(set,i){
 collection=set;resume=!bgm.paused;bgm.pause();openProject(i);viewer.showModal();
}
function openProject(i){
 index=(i+collection.length)%collection.length;
 if(mode==='gallery')choose(index);else chosen=index;
 const p=collection[index];
 $('#type').textContent=cats[p.cat]+'  /  '+p.kind;
 $('#title').textContent=p.title; $('#desc').textContent=p.desc; $('#tag').textContent=p.tag;
 $('.switch').replaceChildren(...(p.media.length<2?[]:p.media.map(([,caption],j)=>{
  const b=document.createElement('button');b.className='pill';b.textContent=caption;b.onclick=()=>showMedia(j);return b;
 })));
 showMedia(0);viewer.scrollTop=0;
}
function clearMedia(){
 const v=$('.stage video');if(v){v.pause();v.removeAttribute('src');v.load()}
 $('.stage').replaceChildren();
}
function showMedia(j){
 slot=j;const p=collection[index],[file,caption]=p.media[j],src='m-'+file;
 clearMedia();
 if(!reduced.matches)$('.stage').animate([{opacity:.55,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:200});
 $$('.switch button').forEach((b,i)=>b.setAttribute('aria-pressed',i===j));
 if(file.startsWith('p')){
  const b=document.createElement('button'),im=new Image();
  im.src=src+'.webp';im.alt=p.title+' '+caption;
  if(['p3','p6','p7','p8','p9'].includes(file))b.className='vertical';
  b.title='放大图片';b.append(im);$('.stage').append(b);
  b.onclick=()=>{$('#zoom img').src=im.src;$('#zoom img').alt=im.alt;zoom.classList.remove('big');zoom.showModal();zoom.scrollTop=zoom.scrollLeft=0};
 }else{
  const v=document.createElement('video');v.controls=true;v.playsInline=true;v.poster='thumbs-'+file+'.webp';v.src=src+'.mp4';v.loop=file==='cake';
  $('.stage').append(v);v.play().catch(()=>{});
 }
}
$('#zoom img').onclick=()=>zoom.classList.toggle('big');
viewer.onclose=()=>{clearMedia();if(resume)music()};
$('#next').onclick=()=>openProject(index+1);$('#prev').onclick=()=>openProject(index-1);
document.addEventListener('keydown',e=>{
 if(!viewer.open||zoom.open||e.target.tagName==='VIDEO')return;
 const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
 if(!d)return;
 if(collection[index].media[slot+d])showMedia(slot+d);else openProject(index+d);
});
$('#copy').onclick=async()=>{
 const text=$('.contact a').textContent;
 try{await navigator.clipboard.writeText(text);$('#copy').textContent='已复制'}
 catch{const r=document.createRange();r.selectNodeContents($('.contact a'));getSelection().removeAllRanges();getSelection().addRange(r);$('#copy').textContent=document.execCommand('copy')?'已复制':'已选中邮箱'}
 setTimeout(()=>$('#copy').textContent='复制邮箱',1800);
};

// Keep painting off the event loop on browsers with OffscreenCanvas.
function animator(canvas){
 const c=canvas.getContext('2d',{alpha:true});
 let shape=0,aim=0,phase=.52,last=0,running=false,token=0,lines=90,period=32;
 function paint(){
  c.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0);
  c.clearRect(0,0,1280,720);
  c.lineWidth=lines<80?1.55:1.2;
  for(let i=0;i<lines;i++){
   const s=i/(lines-1),ang=phase+s*3.4;
   c.beginPath();c.moveTo(-60,584+s*110);
   c.bezierCurveTo(290,495+s*390,535,883-s*268,747+144*s,405+118*Math.sin(ang)+shape*238);
   c.bezierCurveTo(940+125*Math.sin(ang),-310+630*s,1090-252*s,125+585*s+114*Math.sin(ang),1320,65+s*365+Math.cos(ang)*110);
   c.strokeStyle='rgba(228,242,255,'+(.37+.45*s)+')';c.stroke()
  }
 }
 function frame(t){
  if(!running)return;
  if(t-last>=period-1){
   const delta=Math.min(66,t-last);last=t;
   shape+=(aim-shape)*.11;phase+=delta*.00055;paint();
  }
  token=requestAnimationFrame(frame)
 }
 return msg=>{
  if(msg.w){
   canvas.width=msg.w;canvas.height=msg.h;lines=msg.lines;period=msg.period;paint()
  }
  if(msg.aim!==undefined)aim=msg.aim;
  if(msg.run!==undefined&&msg.run!==running){
   running=msg.run;cancelAnimationFrame(token);
   if(running)token=requestAnimationFrame(frame)
  }
 }
}
let canvas=$('#wave'),send,worker,tokenURL;
const motion=$('#motion'),home=$('#home');
let paused=reduced.matches,seen=true,active=false,aimRAF=0,aim=0;
function sync(){
 active=!paused&&seen&&!document.hidden&&!document.querySelector('dialog[open]');
 send({run:active});
 motion.classList.toggle('paused',paused);motion.title=paused?'播放线条动画':'暂停线条动画';motion.setAttribute('aria-label',motion.title)
}
function resizeWave(){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 const mobile=w<680,limit=mobile?680000:1700000;
 const ratio=Math.min(devicePixelRatio*1.25,Math.sqrt(limit/(w*h)),2);
 send({w:Math.round(w*ratio),h:Math.round(h*ratio),lines:mobile?68:96,period:mobile?40:32})
}
const resize=new ResizeObserver(resizeWave);
function fallback(){
 if(worker){worker.terminate();worker=null}
 const next=canvas.cloneNode(false);resize.disconnect();canvas.replaceWith(next);canvas=next;
 send=animator(canvas);resize.observe(canvas);resizeWave();sync()
}
if(canvas.transferControlToOffscreen&&window.Worker&&location.protocol!=='file:'){
 try{
  const src=animator.toString()+';let update;onmessage=e=>{if(e.data.canvas){update=animator(e.data.canvas);postMessage(1)}else update(e.data)}';
  tokenURL=URL.createObjectURL(new Blob([src],{type:'application/javascript'}));
  worker=new Worker(tokenURL);worker.onerror=e=>{e.preventDefault();URL.revokeObjectURL(tokenURL);fallback()};
  worker.onmessage=()=>URL.revokeObjectURL(tokenURL);
  const off=canvas.transferControlToOffscreen();
  worker.postMessage({canvas:off},[off]);send=m=>worker.postMessage(m);
 }catch{fallback()}
}else send=animator(canvas);
resize.observe(canvas);sync();
function queuePointer(y){
 aim=y;if(!active||aimRAF)return;
 aimRAF=requestAnimationFrame(()=>{aimRAF=0;send({aim})})
}
home.addEventListener('pointermove',e=>{if(active)queuePointer(e.clientY/innerHeight-.5)},{passive:true});
home.onpointerleave=()=>queuePointer(0);
motion.onclick=()=>{paused=!paused;sync()};
new IntersectionObserver(([e])=>{seen=e.isIntersecting&&e.intersectionRatio>.12;sync()},{threshold:[0,.12]}).observe(home);
const watch=new MutationObserver(sync);$$('dialog').forEach(d=>watch.observe(d,{attributes:true,attributeFilter:['open']}));
document.addEventListener('visibilitychange',sync);
reduced.addEventListener('change',e=>{paused=e.matches;sync()});
