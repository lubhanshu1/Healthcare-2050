import * as THREE from "three";
import { makeCloud } from "../../lib/particle-model.mjs";

async function samplePortrait(url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = document.createElement("canvas");
  const width = canvas.width = 400;
  const height = canvas.height = Math.round(width * image.height / image.width);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image, 0, 0, width, height);
  return {width, height, pixels:ctx.getImageData(0, 0, width, height).data};
}

function webgl(canvas, gl, data, portrait) {
  const renderer = new THREE.WebGLRenderer({canvas, context:gl, alpha:true, antialias:false});
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 12);
  camera.position.z = 4;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(data.positions, 3));
  geo.setAttribute("tint", new THREE.BufferAttribute(data.colors, 3));
  geo.setAttribute("radius", new THREE.BufferAttribute(data.sizes, 1));
  const uniforms = {time:{value:0}, density:{value:1}, intensity:{value:0.5}};
  const mat = new THREE.ShaderMaterial({
    transparent:true, blending:THREE.AdditiveBlending, depthWrite:false,
    uniforms,
    vertexShader:`
      attribute vec3 tint;
      attribute float radius;
      uniform float time, density, intensity;
      varying vec3 glow;
      void main() {
        vec3 p = position;
        float phase = time * (1.1 + intensity) + p.y * 8.0 + 3.0 * p.z;
        p.x += 0.009 * sin(phase);
        p.y += 0.006 * cos(phase + p.x * 7.0);
        vec4 eye = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * eye;
        gl_PointSize = clamp(radius * density * 5.0 / -eye.z, 1.25, 10.0);
        glow = tint * (0.83 + 0.28 * cos(phase + radius * 6.0)) *
               (0.8 + intensity * 0.5) * (1.0 - smoothstep(3.05, 5.45, -eye.z));
      }`,
    fragmentShader:`
      varying vec3 glow;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = dot(uv,uv);
        gl_FragColor = vec4(glow, exp(-12.0*d));
      }`,
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);
  return {
    resize(w,h,dpr) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(w,h,false);
      camera.aspect = w/h;
      camera.updateProjectionMatrix();
      uniforms.density.value = dpr * Math.min(1.95, Math.max(1, Math.min(w,h)/340));
    },
    draw(rx,ry,zoom,time,intensity) {
      points.rotation.set(rx,ry,0,"YXZ");
      points.scale.setScalar(zoom * Math.min(1, camera.aspect) * (portrait ? 1.02 : 0.88));
      uniforms.time.value = time;
      uniforms.intensity.value = intensity;
      renderer.render(scene,camera);
    },
    dispose() { geo.dispose(); mat.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
}

// Lower-density perspective projection for devices without WebGL 2.
function software(canvas,data,portrait) {
  const ctx = canvas.getContext("2d");
  const {positions,colors,sizes} = data;
  const palette = Array.from(sizes,(_,i) => "rgb(" + [0,1,2].map(k=>Math.round(255*colors[3*i+k])).join(",") + ")");
  return {
    resize(w,h,dpr) { canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr); },
    draw(rx,ry,zoom,time,intensity) {
      const {width:w,height:h} = canvas;
      ctx.clearRect(0,0,w,h);
      const a=Math.cos(rx), b=Math.sin(rx), c=Math.cos(ry), d=Math.sin(ry);
      const scale=Math.min(w,h)*zoom*(portrait?1.55:1.32);
      for(let i=0;i<sizes.length;i++){
        const x=positions[3*i],y=positions[3*i+1],z=positions[3*i+2];
        const vy=y*a-z*b,vz=y*b+z*a,depth=vz*c-x*d,s=scale/(4-depth);
        const r=sizes[i]*(1+intensity*0.6);
        ctx.globalAlpha=Math.min(1,0.67+0.2*depth+0.1*Math.sin(time*2+i));
        ctx.fillStyle=palette[i];
        ctx.fillRect(w/2+s*(x*c+vz*d),h/2-s*vy,r,r);
      }
    },
    dispose(){},
  };
}

export async function mount(host, mode, portrait, cancelled) {
  const sample = portrait ? await samplePortrait(portrait) : null;
  if (cancelled()) return null;
  const canvas = document.createElement("canvas");
  let gl = null;
  try { gl = canvas.getContext("webgl2", {alpha:true, powerPreference:"low-power"}); } catch { /* Use the software renderer. */ }
  const compact = matchMedia("(max-width: 720px)").matches;
  const count = gl ? (compact ? 11500 : 26500) : 2600;
  const data = makeCloud(mode,count,sample);
  const engine = gl ? webgl(canvas,gl,data,portrait) : software(canvas,data,portrait);
  host.appendChild(canvas);
  host.dataset.ready = "true";
  let pitch=0, yaw=0, zoom=1, timer=0, frame=0, last=0, dragging=null;
  let hoverX=0, hoverY=0, visible=false, moving=false, intensity=0.5, gone=false;
  const limit = (v,n) => Math.max(-n,Math.min(n,v));
  const request = () => {
    if (!frame && visible && !document.hidden && !gone) frame=requestAnimationFrame(draw);
  };
  function draw(stamp) {
    frame=0;
    if (gone || !visible || document.hidden) return;
    if (moving && !dragging && last && stamp-last < (compact || !gl ? 32 : 22)) { request(); return; }
    const dt = last ? Math.min(0.06,(stamp-last)/1000) : 0;
    last=stamp;
    if (moving && !dragging) {
      timer += dt;
      if (!portrait) yaw += dt*(0.09+intensity*0.16);
    }
    engine.draw(pitch + hoverY, yaw + hoverX, zoom, timer, intensity);
    if (moving && !dragging) request();
  }
  function resize() {
    const {width,height}=host.getBoundingClientRect();
    if (!width || !height) return;
    engine.resize(width,height,Math.min(window.devicePixelRatio||1,compact?1.5:1.8));
    request();
  }
  const sizeObserver = new ResizeObserver(resize);
  const viewport = new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting; last=0; request(); });
  sizeObserver.observe(host); viewport.observe(host);
  const listener = new AbortController();
  const listen = (target,event,fn) => target.addEventListener(event,fn,{signal:listener.signal});
  listen(document,"visibilitychange",request);
  function rotate(x,y) {
    yaw=portrait ? limit(yaw+x,0.42) : yaw+x;
    pitch=limit(pitch+y,portrait?0.32:1.53);
    request();
  }
  listen(host,"pointerdown",e=>{
    if (!e.isPrimary || e.button !== 0) return;
    host.setPointerCapture(e.pointerId);
    hoverX=hoverY=0;
    dragging={x:e.clientX,y:e.clientY,id:e.pointerId};
    host.dataset.drag="true";
  });
  listen(host,"pointermove",e=>{
    if (dragging && dragging.id===e.pointerId) {
      rotate((e.clientX-dragging.x)*0.009,(e.clientY-dragging.y)*0.009);
      dragging.x=e.clientX; dragging.y=e.clientY;
    } else if (moving && e.pointerType==="mouse") {
      const bounds=host.getBoundingClientRect();
      hoverX=((e.clientX-bounds.left)/bounds.width-0.5)*0.26;
      hoverY=((e.clientY-bounds.top)/bounds.height-0.5)*0.2;
      request();
    }
  });
  listen(host,"pointerleave",()=>{ hoverX=hoverY=0; request(); });
  listen(host,"lostpointercapture",()=>{ dragging=null; delete host.dataset.drag; request(); });
  resize();
  return {
    update(enabled,amount){ moving=enabled; intensity=amount; last=0; request(); },
    command(action){
      if(action==="reset"){ pitch=yaw=timer=hoverX=hoverY=0; zoom=1; }
      if(action==="in" || action==="out") zoom=Math.max(0.6,Math.min(1.7,zoom+(action==="in"?0.15:-0.15)));
      if(action==="left" || action==="right") rotate(action==="left"?-0.16:0.16,0);
      if(action==="up" || action==="down") rotate(0,action==="up"?-0.14:0.14);
      request();
    },
    destroy(){
      gone=true; listener.abort(); cancelAnimationFrame(frame);
      sizeObserver.disconnect(); viewport.disconnect();
      canvas.remove(); delete host.dataset.ready; engine.dispose();
    }
  };
}
