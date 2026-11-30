import * as THREE from 'three';

// A small WebGL paper stack made only from the actual gallery artworks.
// DOM poster buttons remain as the keyboard, reduced-motion, and WebGL fallback.
export function createCover({host,cover,works,onOpen,gsap}){
 let renderer;
 try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}catch{return null;}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setClearColor(0xffffff,0);renderer.outputColorSpace=THREE.SRGBColorSpace;host.append(renderer.domElement);
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(36,1,.1,50);camera.position.z=10;
 const group=new THREE.Group();scene.add(group);
 const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();
 const textureLoader=new THREE.TextureLoader();
 const posters=[];let visible=true,progress=0,px=0,py=0,tx=0,ty=0,disposed=false,dirty=true,drawnProgress=-1,drawnScale=0;
 const ids=[6,1,2];
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=256;shadowCanvas.height=352;
 const shadowContext=shadowCanvas.getContext('2d');shadowContext.shadowColor='rgba(0,0,0,.22)';shadowContext.shadowBlur=21;shadowContext.fillStyle='rgba(0,0,0,.11)';shadowContext.fillRect(24,27,208,285);
 const shadowTexture=new THREE.CanvasTexture(shadowCanvas);
 const loaded=ids.map((id,ordinal)=>new Promise(resolve=>textureLoader.load(works[id].thumbnail,texture=>{
  if(disposed){texture.dispose();resolve();return;}
  texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const bend={value:0};
  const material=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide});
  material.onBeforeCompile=shader=>{shader.uniforms.uBend=bend;shader.vertexShader='uniform float uBend;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','vec3 transformed = vec3(position); transformed.z += sin(uv.y * 3.14159265) * sin(uv.x * 3.14159265) * uBend; transformed.x += sin(uv.y * 3.14159265) * uBend * 0.12;');};
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1,4/3,22,28),material);mesh.userData.work=id;
  const holder=new THREE.Group();holder.add(mesh);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.53),new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false,opacity:.45}));shadow.position.set(.06,-.08,-.07);holder.add(shadow);group.add(holder);
  posters.push({holder,mesh,bend,ordinal});resolve();
 },undefined,()=>resolve())));
 function layout(){const w=host.clientWidth,h=host.clientHeight;if(w<1||h<1)return;dirty=true;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();const mobile=w<650;
  posters.forEach(p=>{const front=p.ordinal===2;const scale=mobile?(front?1.8:1.56):(front?2.75:2.55);p.holder.scale.setScalar(scale);p.baseX=front?0:(p.ordinal===0?-1:1)*(mobile?.72:2.02);p.baseY=mobile?-.45:(front?-.42:-.56);p.baseZ=front?.6:0;p.baseR=front?-.016:(p.ordinal===0?.13:-.12);});
 }
 Promise.all(loaded).then(()=>{if(disposed||posters.length!==3)return;posters.sort((a,b)=>a.ordinal-b.ordinal);layout();renderer.render(scene,camera);cover.classList.add('webgl-ready');gsap.fromTo(group.scale,{x:.94,y:.94},{x:1,y:1,duration:1.1,ease:'power3.out'});});
 const resizeObserver=new ResizeObserver(layout);resizeObserver.observe(host);
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting},{rootMargin:'80px'});observer.observe(cover);
 function point(e){const r=host.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;tx=pointer.x;ty=pointer.y;raycaster.setFromCamera(pointer,camera);return raycaster.intersectObjects(posters.map(p=>p.mesh),false);}
 const move=e=>{if(disposed)return;const hits=point(e);renderer.domElement.style.cursor=hits.length?'pointer':'default';};
 const leave=()=>{tx=ty=0};
 let down=null;
 const pointerDown=e=>{down={x:e.clientX,y:e.clientY}};
 const click=e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>10)return;const hits=point(e);if(hits[0])onOpen(hits[0].object.userData.work)};
 host.addEventListener('pointermove',move);host.addEventListener('pointerleave',leave);host.addEventListener('pointerdown',pointerDown);host.addEventListener('click',click);
 const tick=()=>{if(disposed||!visible||document.hidden||!posters.length||cover.offsetHeight===0)return;
  if(!dirty&&drawnProgress===progress&&drawnScale===group.scale.x&&Math.abs(tx-px)<.001&&Math.abs(ty-py)<.001)return;
  dirty=false;drawnProgress=progress;drawnScale=group.scale.x;
  px+=(tx-px)*.07;py+=(ty-py)*.07;group.rotation.y=px*.045;group.rotation.x=-py*.03;
  posters.forEach(p=>{if(p.baseX===undefined)return;p.holder.position.set(p.baseX*(1+progress*.3),p.baseY-progress*.12+py*.055,p.baseZ);p.holder.rotation.z=p.baseR+px*.011+(p.ordinal-1)*progress*.028;p.bend.value=px*.14+py*.07+progress*.05;});renderer.render(scene,camera);
 };
 gsap.ticker.add(tick);layout();
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();visible=false;cover.classList.remove('webgl-ready')});
 return {setScroll:value=>{progress=value},destroy:()=>{disposed=true;gsap.ticker.remove(tick);resizeObserver.disconnect();observer.disconnect();host.removeEventListener('pointermove',move);host.removeEventListener('pointerleave',leave);host.removeEventListener('pointerdown',pointerDown);host.removeEventListener('click',click);posters.forEach(p=>{p.mesh.geometry.dispose();p.mesh.material.map.dispose();p.mesh.material.dispose();p.holder.children[1].geometry.dispose();p.holder.children[1].material.dispose()});shadowTexture.dispose();renderer.dispose();renderer.domElement.remove();cover.classList.remove('webgl-ready')}};
}
