import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { createCover } from './cover.js';
import { createGritWordmark } from './grit-wordmark.js';
import { createShaderButton } from './shader-button.js';
import { clubPosterSets } from './club-posters.js';

gsap.registerPlugin(ScrollTrigger, Flip);
const works=window.GALLERY_WORKS || [];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
const grid=document.querySelector('#work-grid');
const dialog=document.querySelector('#viewer');
const image=document.querySelector('#viewer-image');
const related=document.querySelector('#viewer-related');
const details=document.querySelector('#viewer-details');
const detailsButton=document.querySelector('#toggle-details');
let viewerWorks=works;
const cover=document.querySelector('.cover');
const cursor=document.querySelector('.art-cursor');
let activeIndex=0,mode='flow',lastTrigger=null,switching=false,closing=false;
let scene=null,scrollEffects=[];
const cards=[];

// Native touch scrolling is kept; Lenis smooths wheel input and anchor travel.
const lenis=reduce?null:new Lenis({duration:1.1,smoothWheel:true,syncTouch:false,anchors:{offset:-96},prevent:node=>node.closest?.('#viewer')});
if(lenis){lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(time=>lenis.raf(time*1000));gsap.ticker.lagSmoothing(0);}

const cursorX=gsap.quickTo(cursor,'x',{duration:.22,ease:'power3'});
const cursorY=gsap.quickTo(cursor,'y',{duration:.22,ease:'power3'});
function showCursor(show){if(!fine||reduce)return;gsap.to(cursor,{autoAlpha:show?1:0,scale:show?1:.6,duration:.2,overwrite:true});}
window.addEventListener('pointermove',e=>{if(!fine)return;cursorX(e.clientX);cursorY(e.clientY);},{passive:true});

works.forEach((work,index)=>{
 const card=document.createElement('article');card.className='work-card'+(index>=20?' wide':'');card.dataset.work=String(index);
 const button=document.createElement('button');button.type='button';button.className='poster-button';button.setAttribute('aria-label',`Open poster ${work.id}: ${work.title}`);
 const img=document.createElement('img');img.src=work.thumbnail;img.alt=`${work.title} — poster`;img.loading=index<6?'eager':'lazy';img.decoding='async';img.width=index>=20?1600:1200;img.height=index>=20?1100:1600;
 button.append(img);button.addEventListener('click',()=>open(index,button));
 const caption=document.createElement('div');caption.className='work-caption';
 const number=document.createElement('span');number.textContent=String(work.id).padStart(2,'0');
 const title=document.createElement('h3');title.textContent=work.title;caption.append(number,title);
 card.append(button,caption);grid.append(card);cards.push(card);
 if(fine&&!reduce){
  const rx=gsap.quickTo(img,'rotationX',{duration:.55,ease:'power3'}),ry=gsap.quickTo(img,'rotationY',{duration:.55,ease:'power3'}),lift=gsap.quickTo(img,'y',{duration:.55,ease:'power3'});
  button.addEventListener('pointerenter',()=>{showCursor(true);lift(-5)});
  button.addEventListener('pointermove',e=>{const r=button.getBoundingClientRect();rx(-((e.clientY-r.top)/r.height-.5)*2.5);ry(((e.clientX-r.left)/r.width-.5)*3.5)});
  button.addEventListener('pointerleave',()=>{showCursor(false);rx(0);ry(0);lift(0)});
 }
});

const clubGrid = document.querySelector('#club-grid');
for (const set of clubPosterSets) {
 const card = document.createElement('figure');
 card.className = 'club-poster';
 const button = document.createElement('button');
 button.type = 'button';
 button.setAttribute('aria-label', `Open ${set.title} poster set`);
 const thumbnail = new Image(480, 640);
 thumbnail.src = set.thumbnail;
 thumbnail.alt = '';
 thumbnail.loading = 'lazy';
 thumbnail.decoding = 'async';
 button.append(thumbnail);
 button.addEventListener('click', () => open(0, button, set.works));
 const caption = document.createElement('figcaption');
 caption.textContent = set.title;
 card.append(button, caption);
 clubGrid.append(card);
}

function goTo(target,immediate=false){
 if(lenis){lenis.resize();lenis.scrollTo(target,{offset:target===0?0:-100,immediate});}
 else{const el=typeof target==='string'?document.querySelector(target):null;window.scrollTo({top:el?el.getBoundingClientRect().top+scrollY-90:Number(target)||0,behavior:immediate||reduce?'instant':'smooth'});}
}

function clearScrollEffects(){scrollEffects.forEach(t=>{t.scrollTrigger?.kill();t.kill()});scrollEffects=[];gsap.set(cards,{clearProps:'transform,opacity'});}
function setupScrollEffects(){
 clearScrollEffects();
 cards.forEach((card,index)=>{
  scrollEffects.push(ScrollTrigger.create({trigger:card,start:'top 65%',end:'bottom 25%',onEnter:()=>setReading(index),onEnterBack:()=>setReading(index)}));
  if(mode==='flow'&&!reduce){
   scrollEffects.push(gsap.fromTo(card,{y:innerWidth<=650?22:42},{y:innerWidth<=650?-10:-25,ease:'none',scrollTrigger:{trigger:card,start:'top bottom',end:'bottom top',scrub:.6}}));
  }
 });
 ScrollTrigger.refresh();
}
function setReading(index){document.querySelector('#reading-number').textContent=String(index+1).padStart(2,'0');}

function setMode(next){
 if(switching||next===mode){if(next==='index')goTo(0);return;}
 switching=true;
 const state=Flip.getState(cards);
 clearScrollEffects();mode=next;document.body.classList.toggle('is-index',next==='index');
 for(const [id,value] of [['flow-view','flow'],['index-view','index']]){const b=document.getElementById(id);b.classList.toggle('selected',next===value);b.setAttribute('aria-pressed',String(next===value));}
 document.querySelector('#gallery-title').textContent=next==='index'?'The full index':'Selected posters';
 goTo(next==='index'?0:'#gallery',true);
 const finish=()=>{switching=false;setupScrollEffects();lenis?.resize();};
 if(reduce)finish();else Flip.from(state,{duration:.72,ease:'power3.inOut',stagger:.006,absolute:false,onComplete:finish});
}
document.querySelector('#flow-view').addEventListener('click',()=>setMode('flow'));
document.querySelector('#index-view').addEventListener('click',()=>setMode('index'));
createGritWordmark({gsap,reduce});
createShaderButton(document.querySelector('.open-grit'),reduce);
document.querySelectorAll('a[href="#top"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();goTo(0)}));
document.querySelectorAll('.cover-poster').forEach(b=>b.addEventListener('click',()=>open(Number(b.dataset.work),b)));

function updateProgress(){const max=document.documentElement.scrollHeight-innerHeight;gsap.set('.scroll-progress',{scaleX:max>0?scrollY/max:0});const show=mode==='flow'&&scrollY>cover.offsetHeight-120;gsap.to('.reading-position',{autoAlpha:show?1:0,duration:.2,overwrite:true});}
window.addEventListener('scroll',updateProgress,{passive:true});
setupScrollEffects();
if(!reduce){
 gsap.fromTo('.cover-title',{y:32,opacity:0},{y:0,opacity:1,duration:1,ease:'power3.out',delay:.1});
 gsap.fromTo('.cover-bottom',{y:15,opacity:0},{y:0,opacity:1,duration:.7,ease:'power2.out',delay:.3});
 gsap.to('.cover-title',{yPercent:-16,ease:'none',scrollTrigger:{trigger:cover,start:'top top',end:'bottom top',scrub:true}});
 if(location.protocol!=='file:'){
  scene=createCover({host:document.querySelector('#cover-canvas'),cover,works,onOpen:i=>open(i,null),onHover:showCursor});
  ScrollTrigger.create({trigger:cover,start:'top top',end:'bottom top',onUpdate:self=>scene?.setScroll(self.progress)});
 }
}
document.fonts.ready.then(()=>{ScrollTrigger.refresh();lenis?.resize()});
addEventListener('resize',()=>{ScrollTrigger.refresh();lenis?.resize();updateProgress()},{passive:true});

function render(index, animate = false) {
 activeIndex = (index + viewerWorks.length) % viewerWorks.length;
 const work = viewerWorks[activeIndex];
 const isClubSet = viewerWorks !== works;
 const count = String(work.id ?? activeIndex + 1).padStart(2, '0');
 document.querySelector('#viewer-count').textContent = `${count} / ${String(viewerWorks.length).padStart(2, '0')}`;
 document.querySelector('#viewer-title').textContent = work.title;
 document.querySelector('#viewer-category').textContent = work.category.toUpperCase();

 const copy = document.querySelector('#viewer-copy');
 copy.textContent = work.copy ?? '';
 copy.hidden = !work.copy;
 details.classList.toggle('viewer-credits-only', copy.hidden);
 detailsButton.hidden = !work.copy && !work.sourceLinks.length;
 if (detailsButton.hidden) setDetails(false);

 image.alt = isClubSet ? `${work.title} — ${work.category} poster` : `${work.title} — full poster`;
 image.src = work.image;
 if (animate && !reduce) {
  gsap.fromTo(image, { opacity: .3, scale: .985 }, { opacity: 1, scale: 1, duration: .4, ease: 'power2.out', overwrite: true });
 }
 const download = document.querySelector('#viewer-download');
 download.href = work.image;
 download.download = `${work.slug}.webp`;
 const sources = document.querySelector('#viewer-sources');
 sources.replaceChildren();
 work.sourceLinks.forEach((source, i) => {
  const link = document.createElement('a');
  link.href = source.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  const fallbackLabel = work.sourceLinks.length > 1 ? `Pinterest ${i + 1}` : 'Pinterest';
  link.textContent = `${source.label || fallbackLabel} ↗`;
  sources.append(link);
 });
 if (isClubSet) {
  Array.from(related.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === activeIndex)));
 } else {
  for (const i of [activeIndex - 1, activeIndex + 1]) {
   const preload = new Image();
   preload.src = viewerWorks[(i + viewerWorks.length) % viewerWorks.length].image;
  }
 }
}

function setDetails(show) {
 details.hidden = !show;
 detailsButton.setAttribute('aria-expanded', String(show));
 detailsButton.textContent = show ? 'DETAILS −' : 'DETAILS +';
}

function open(index, trigger, collection = works) {
 if (dialog.open) return;
 lastTrigger = trigger;
 viewerWorks = collection;
 related.replaceChildren();
 related.hidden = viewerWorks === works;
 if (!related.hidden) {
  viewerWorks.forEach((work, i) => {
   const button = document.createElement('button');
   button.type = 'button';
   button.className = 'viewer-variant';
   const thumbnail = new Image();
   thumbnail.src = work.image;
   thumbnail.alt = '';
   button.append(thumbnail, work.category);
   button.addEventListener('click', () => render(i, true));
   related.append(button);
  });
 }
 setDetails(false);
 render(index);
 showCursor(false);
 lenis?.stop();
 document.body.style.overflow = 'hidden';
 dialog.showModal();
 closing = false;
 gsap.set(dialog, { opacity: reduce ? 1 : 0 });
 gsap.to(dialog, { opacity: 1, duration: reduce ? 0 : .28, ease: 'power2.out' });
 if (!reduce) gsap.fromTo(image, { scale: .96, y: 18 }, { scale: 1, y: 0, duration: .6, ease: 'power3.out' });
}
function close(){
 if(closing||!dialog.open)return;closing=true;
 gsap.to(dialog,{opacity:0,duration:reduce?0:.2,ease:'power2.in',onComplete:()=>{dialog.close();closing=false;document.body.style.overflow='';lenis?.start();lastTrigger?.focus({preventScroll:true});}});
}
document.querySelector('#close-viewer').addEventListener('click',close);
dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
document.querySelector('#prev').addEventListener('click',()=>render(activeIndex-1,true));
document.querySelector('#next').addEventListener('click',()=>render(activeIndex+1,true));
detailsButton.addEventListener('click', () => {
 const show = details.hidden;
 setDetails(show);
 if (show && !reduce) gsap.fromTo(details, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .3 });
});
window.addEventListener('keydown',e=>{if(!dialog.open)return;if(e.key==='ArrowLeft'){e.preventDefault();render(activeIndex-1,true)}if(e.key==='ArrowRight'){e.preventDefault();render(activeIndex+1,true)}});
let touchStart=null;
const stage=document.querySelector('.viewer-stage');
stage.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touchStart={x:e.clientX,y:e.clientY}});
stage.addEventListener('pointerup',e=>{if(!touchStart)return;const dx=e.clientX-touchStart.x,dy=e.clientY-touchStart.y;touchStart=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.3)render(activeIndex+(dx<0?1:-1),true)});
window.addEventListener('pagehide',()=>{scene?.destroy();lenis?.destroy();ScrollTrigger.getAll().forEach(t=>t.kill())});
