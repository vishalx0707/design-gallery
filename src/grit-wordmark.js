// Sample the real pixel font, then rebuild each letter from ASCII characters.
// The layout stays fixed while the marks move; keyboard focus uses the same effect.
export function createGritWordmark({gsap,reduce}){
 const symbols='.:+*#%@';
 document.fonts.ready.then(()=>{
  document.querySelectorAll('.grit-letter').forEach((letter,index)=>{
   const text=letter.querySelector('span'),canvas=letter.querySelector('canvas');
   const ctx=canvas.getContext('2d');
   const state={mix:0},points=[];
   let hover=false,focused=false,tween=null;
   const seed=(n)=>{const x=Math.sin(n*127.1+index*311.7)*43758.5453;return x-Math.floor(x)};
   function measure(){
    const box=letter.getBoundingClientRect(),style=getComputedStyle(text);
    const w=Math.ceil(box.width),h=Math.ceil(box.height),dpr=Math.min(devicePixelRatio,2);
    canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    const mask=document.createElement('canvas');mask.width=w;mask.height=h;
    const m=mask.getContext('2d',{willReadFrequently:true});
    m.font=`400 ${style.fontSize} "GeistPixel"`;m.textBaseline='alphabetic';
    // Derive the baseline from the font metrics instead of a fixed offset.
    const metrics=m.measureText(text.textContent),size=parseFloat(style.fontSize);
    const baseline=(h-size)/2+size*.79;
    m.fillText(text.textContent,(w-metrics.width)/2,baseline);
    const pixels=m.getImageData(0,0,w,h).data;
    points.length=0;
    const step=innerWidth<=650?5:6;
    for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
     if(pixels[(y*w+x)*4+3]>80){const n=points.length;points.push({x,y,dx:(seed(n+1)-.5)*24,dy:(seed(n+101)-.5)*18,symbol:symbols[Math.floor(seed(n+201)*symbols.length)]});}
    }
    draw();
   }
   function draw(){
    const w=canvas.width/Math.min(devicePixelRatio,2),h=canvas.height/Math.min(devicePixelRatio,2);
    ctx.clearRect(0,0,w,h);ctx.fillStyle=getComputedStyle(letter).color;
    ctx.font=`${innerWidth<=650?6:7}px Departure,monospace`;ctx.textAlign='center';ctx.textBaseline='middle';
    const scatter=Math.sin(state.mix*Math.PI);
    for(const p of points)ctx.fillText(p.symbol,p.x+p.dx*scatter,p.y+p.dy*scatter);
    text.style.opacity=String(1-state.mix);canvas.style.opacity=String(state.mix);
   }
   function transition(){
    const active=hover||focused;letter.dataset.ascii=String(active);tween?.kill();
    tween=gsap.to(state,{mix:active?1:0,duration:reduce?0:.5,ease:'power2.inOut',onUpdate:draw});
   }
   letter.addEventListener('pointerenter',()=>{hover=true;transition()});
   letter.addEventListener('pointerleave',()=>{hover=false;transition()});
   letter.addEventListener('focus',()=>{focused=true;transition()});
   letter.addEventListener('blur',()=>{focused=false;transition()});
   measure();window.addEventListener('resize',measure,{passive:true});
  });
 });
}
