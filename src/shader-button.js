import * as THREE from 'three';

export function createShaderButton(button,reduce){
 if(reduce||location.protocol==='file:')return;
 let renderer;
 try{renderer=new THREE.WebGLRenderer({antialias:false,alpha:false});}catch{return;}
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 const surface=button.querySelector('.shader-surface');surface.append(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.Camera();
 const uniforms={time:{value:0},pointer:{value:new THREE.Vector2(.5,.5)},hover:{value:0}};
 const material=new THREE.ShaderMaterial({uniforms,vertexShader:`varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position,1.);}`,fragmentShader:`
 precision highp float;
 varying vec2 uv0;uniform float time;uniform vec2 pointer;uniform float hover;
 float wave(vec2 p){return sin(p.x*3.1+sin(p.y*3.4))*cos(p.y*2.2+sin(p.x*2.7));}
 void main(){
  vec2 p=uv0*vec2(3.2,1.45);float t=time*.28;
  p+=.2*hover*(pointer-uv0);
  float a=wave(p+vec2(t,-t*.5));
  float b=wave(p*1.7+vec2(a*.8,-a)+t*.65);
  float f=.5+.5*sin(a*3.+b*2.5+t);
  vec3 violet=vec3(.61,.47,.88),ice=vec3(.78,.91,.83),peach=vec3(.99,.68,.47);
  vec3 c=mix(violet,ice,smoothstep(.1,.78,f));
  c=mix(c,peach,smoothstep(.58,.95,.5+.5*sin(p.x*1.4-p.y*2.+a+t*.6))*.75);
  float ribbon=pow(.5+.5*cos(a*5.+b*2.),12.);
  c=mix(c,vec3(.98,.95,.88),ribbon*.52);
  float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
  gl_FragColor=vec4(c+grain*.027,1.);
 }`});
 const geometry=new THREE.PlaneGeometry(2,2);scene.add(new THREE.Mesh(geometry,material));
 let visible=false,hovered=false,raf=0,last=0;
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!raf)raf=requestAnimationFrame(frame);},{rootMargin:'100px'});observer.observe(button);
 const resize=new ResizeObserver(()=>{renderer.setSize(button.clientWidth,button.clientHeight);renderer.render(scene,camera)});resize.observe(button);
 button.addEventListener('pointerenter',()=>{hovered=true});button.addEventListener('pointerleave',()=>{hovered=false});
 button.addEventListener('pointermove',e=>{const r=button.getBoundingClientRect();uniforms.pointer.value.set((e.clientX-r.left)/r.width,1-(e.clientY-r.top)/r.height)});
 function frame(now){raf=0;if(!visible||document.hidden)return;if(now-last>30){uniforms.time.value=now*.001;uniforms.hover.value+=(Number(hovered)-uniforms.hover.value)*.1;renderer.render(scene,camera);last=now;}raf=requestAnimationFrame(frame);}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&visible&&!raf)raf=requestAnimationFrame(frame)});
 addEventListener('pagehide',event=>{if(event.persisted)return;cancelAnimationFrame(raf);observer.disconnect();resize.disconnect();geometry.dispose();material.dispose();renderer.dispose()});
}
