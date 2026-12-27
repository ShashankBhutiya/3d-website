import{r as e}from"./rolldown-runtime-XKyaHtl9.js";import{$ as t,At as n,G as r,H as i,Ot as a,P as o,T as s,U as c,V as l,Z as u,_t as d,a as f,b as p,c as m,d as h,h as g,i as _,l as v,m as y,o as b,v as x,wt as S,y as C}from"./vendor-3d-B2h-In44.js";import{t as w}from"./cameraRig-D7ilbmYS.js";import{n as T,r as E}from"./Button-BiiWJMBq.js";var D=e(n(),1),O={void:new s(`#04050d`),fog:new s(`#080a24`),horizon:new s(`#2a0d4a`),cyan:new s(`#00f0ff`),blue:new s(`#2d6bff`),violet:new s(`#8a3ffc`),magenta:new s(`#ff2bd6`)},k=a(),A=2.6,j=9.5;function M(e){let t=E(2027),n=[{c:O.cyan,w:.38},{c:O.blue,w:.26},{c:O.violet,w:.2},{c:O.magenta,w:.16}],r=()=>{let e=t();for(let t of n)if((e-=t.w)<=0)return t.c;return n[0].c},i=[];for(let n=-e;n<=e;n++)for(let a=-e;a<=e;a++){if(n%4==0||a%4==0)continue;let e=n*A,o=a*A,s=Math.hypot(e,o);if(s<9.5||t()<.08)continue;let c=s<26?.22+.78*((s-j)/16.5)**1.6:1,l=10*Math.exp(-(((s-33)/8)**2)),u=o<-18?t()**1.5*16:0,d=o>30?.55:1,f=Math.max(1.4,(2.2+t()**2.5*22+l)*d*c+u*c);i.push({x:e+(t()-.5)*.3,z:o+(t()-.5)*.3,w:1.45+t()*.8,d:1.45+t()*.8,h:f,color:r(),seed:t()})}return i}var N=`
attribute vec3 aColor;
attribute float aSeed;
attribute float aHeight;
varying vec3 vWorld;
varying vec3 vNormalW;
varying vec3 vLocal;
varying vec3 vColor;
varying float vSeed;
varying float vHeight;
varying float vDepth;
void main() {
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vNormalW = normal;
  vLocal = position;
  vColor = aColor;
  vSeed = aSeed;
  vHeight = aHeight;
  vec4 mv = viewMatrix * wp;
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`,P=`
uniform float uTime;
uniform vec3 uFogColor;
uniform float uFogDensity;
varying vec3 vWorld;
varying vec3 vNormalW;
varying vec3 vLocal;
varying vec3 vColor;
varying float vSeed;
varying float vHeight;
varying float vDepth;
${T}
void main() {
  vec3 n = normalize(vNormalW);
  vec3 col = vec3(0.006, 0.008, 0.022);

  if (abs(n.y) > 0.5) {
    // Roof: dark slab with a neon rim.
    float e = max(abs(vLocal.x), abs(vLocal.z));
    col += vColor * 0.04 + vColor * smoothstep(0.43, 0.5, e) * 1.6;
  } else {
    bool sideX = abs(n.x) > 0.5;
    vec2 uv = sideX ? vec2(vWorld.z, vWorld.y) : vec2(vWorld.x, vWorld.y);
    vec2 cell = uv * vec2(6.0, 4.2);
    vec2 id = floor(cell);
    vec2 f = fract(cell);
    float win = step(0.22, f.x) * step(f.x, 0.78) * step(0.32, f.y) * step(f.y, 0.68);
    float r = hash12(id + vSeed * 91.7);
    // Lit windows cluster by floor so towers read as occupied, not as noise.
    float floorOn = step(0.45, hash12(vec2(id.y, vSeed * 13.0)));
    float lit = step(0.78 - vSeed * 0.12, r) * floorOn;
    float flick = 0.75 + 0.25 * sin(uTime * (0.4 + r * 1.8) + r * 63.0);
    vec3 wc = mix(vColor, vec3(0.75, 0.88, 1.0), step(0.9, r) * 0.6);
    col += wc * win * lit * flick * 0.42;

    // Horizontal light bands on a subset of towers.
    float bandOn = step(0.62, fract(vSeed * 7.31));
    float band = 1.0 - smoothstep(0.0, 0.05, abs(fract(vWorld.y * 0.085 + vSeed) - 0.5));
    col += vColor * band * bandOn * 1.3;

    // Roofline glow strip.
    col += vColor * smoothstep(vHeight - 0.32, vHeight - 0.02, vWorld.y) * 2.2;

    // Vertical edge lights with a travelling pulse.
    float edgeCoord = sideX ? abs(vLocal.z) : abs(vLocal.x);
    float edgeOn = step(0.5, fract(vSeed * 3.71));
    float pulse = 0.55 + 0.45 * sin(vWorld.y * 0.7 - uTime * 2.4 + vSeed * 12.0);
    col += vColor * smoothstep(0.465, 0.5, edgeCoord) * edgeOn * pulse * 1.4;

    // Street-level bounce light.
    col += vColor * 0.12 * exp(-vWorld.y * 0.55);
  }

  float fog = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth);
  col = mix(col, uFogColor, clamp(fog, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function F({density:e,fog:t}){let n=Math.round(12+11*e),r=(0,D.useMemo)(()=>M(n),[n]),a=(0,D.useRef)(null),{geometry:o,material:s}=(0,D.useMemo)(()=>{let e=new x(1,1,1);e.translate(0,.5,0);let n=new Float32Array(r.length*3),a=new Float32Array(r.length),o=new Float32Array(r.length);return r.forEach((e,t)=>{e.color.toArray(n,t*3),a[t]=e.seed,o[t]=e.h}),e.setAttribute(`aColor`,new i(n,3)),e.setAttribute(`aSeed`,new i(a,1)),e.setAttribute(`aHeight`,new i(o,1)),{geometry:e,material:new d({vertexShader:N,fragmentShader:P,uniforms:{uTime:{value:0},uFogColor:{value:t.color},uFogDensity:{value:t.density}}})}},[r,t.color,t.density]);return(0,D.useLayoutEffect)(()=>{let e=a.current;if(!e)return;let t=new u;r.forEach((n,r)=>{t.makeScale(n.w,n.h,n.d).setPosition(n.x,0,n.z),e.setMatrixAt(r,t)}),e.instanceMatrix.needsUpdate=!0,e.computeBoundingSphere()},[r]),(0,D.useLayoutEffect)(()=>()=>{o.dispose(),s.dispose()},[o,s]),y((e,t)=>{s.uniforms.uTime.value+=t}),(0,k.jsx)(`instancedMesh`,{ref:a,args:[o,s,r.length],frustumCulled:!1})}var I=`
attribute vec3 aStart;
attribute float aAxis;
attribute float aSpeed;
attribute float aOffset;
attribute vec3 aColor;
uniform float uTime;
uniform float uRange;
varying vec3 vColor;
varying float vFade;
varying float vTail;
void main() {
  vec3 p = position;
  vTail = p.z + 0.5;
  p.z *= 2.2;
  if (aAxis > 0.5) p = vec3(p.z, p.y, p.x);
  float travel = mod(aOffset + uTime * aSpeed, uRange) - uRange * 0.5;
  vec3 wp = aStart + p;
  if (aAxis > 0.5) wp.x += travel; else wp.z += travel;
  if (aSpeed < 0.0) vTail = 1.0 - vTail;
  vFade = 1.0 - smoothstep(uRange * 0.3, uRange * 0.5, abs(travel));
  vColor = aColor;
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}
`,L=`
varying vec3 vColor;
varying float vFade;
varying float vTail;
void main() {
  float a = vFade * mix(0.15, 1.0, vTail);
  gl_FragColor = vec4(vColor * 3.0 * a, a);
}
`;function R({density:e}){let t=Math.round(320*e),n=(0,D.useMemo)(()=>{let e=new x(.07,.07,1),n=new c;n.index=e.index,n.setAttribute(`position`,e.getAttribute(`position`));let r=E(77),a=new Float32Array(t*3),o=new Float32Array(t),l=new Float32Array(t),u=new Float32Array(t),d=new Float32Array(t*3),f=A*4,p=[-3,-2,-1,0,1,2,3],m=[O.cyan,O.magenta,O.cyan,O.blue,new s(`#ffffff`)];for(let e=0;e<t;e++){let t=r()<.35,n=r()<.5?0:1,i=p[Math.floor(r()*p.length)]*f,s=r()<.5?-.55:.55,c=t?4+r()*10:.18,h=s>0?1:-1;n===0?a.set([i+s,c,0],e*3):a.set([0,c,i+s],e*3),o[e]=n,l[e]=h*(t?6+r()*8:4+r()*6),u[e]=r()*200,m[Math.floor(r()*m.length)].toArray(d,e*3)}return n.setAttribute(`aStart`,new i(a,3)),n.setAttribute(`aAxis`,new i(o,1)),n.setAttribute(`aSpeed`,new i(l,1)),n.setAttribute(`aOffset`,new i(u,1)),n.setAttribute(`aColor`,new i(d,3)),n.instanceCount=t,n},[t]),r=(0,D.useMemo)(()=>new d({vertexShader:I,fragmentShader:L,uniforms:{uTime:{value:0},uRange:{value:130}},transparent:!0,depthWrite:!1,blending:2}),[]);return(0,D.useLayoutEffect)(()=>()=>{n.dispose(),r.dispose()},[n,r]),y((e,t)=>{r.uniforms.uTime.value+=t}),(0,k.jsx)(`mesh`,{geometry:n,material:r,frustumCulled:!1})}var z=`
uniform float uTime;
uniform vec3 uColor;
uniform vec3 uColor2;
uniform float uSeed;
varying vec2 vUv;
${T}
void main() {
  vec2 uv = vUv;
  float frame = step(uv.x, 0.025) + step(0.975, uv.x) + step(uv.y, 0.035) + step(0.965, uv.y);
  float corner = step(uv.x, 0.12) * step(uv.y, 0.035) + step(0.88, uv.x) * step(0.965, uv.y);
  float scan = 0.55 + 0.45 * sin(uv.y * 160.0 - uTime * 6.0);
  vec2 g = floor(vec2(uv.x * 14.0, uv.y * 22.0 + floor(uTime * 2.0 + uSeed * 9.0)));
  float glyph = step(0.58, hash12(g + uSeed * 31.0)) * step(0.12, fract(uv.x * 14.0)) * step(0.22, fract(uv.y * 22.0));
  float bars = step(fract(uv.x * 6.0), 0.7) * step(uv.y, 0.3 + 0.25 * sin(floor(uv.x * 6.0) * 1.7 + uTime * 1.3 + uSeed * 4.0));
  float region = step(0.08, uv.x) * step(uv.x, 0.92) * step(0.1, uv.y) * step(uv.y, 0.9);
  float content = region * mix(glyph, bars, step(0.5, fract(uSeed * 3.3)));
  float sweep = smoothstep(0.04, 0.0, abs(fract(uv.y - uTime * 0.25 + uSeed) - 0.5) - 0.0) * 0.6;
  float flicker = 0.85 + 0.15 * step(0.5, sin(uTime * 23.0 + uSeed * 50.0));
  vec3 col = uColor * (frame * 1.6 + corner * 3.0 + content * 0.9 * scan) + uColor2 * sweep * region;
  float a = clamp(0.08 + frame + corner + content * 0.75 + sweep * 0.5, 0.0, 1.0) * flicker;
  gl_FragColor = vec4(col * flicker * 1.6, a);
}
`,B=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;function V({position:e,rotationY:t,size:n,color:r,color2:i,seed:a}){let o=(0,D.useMemo)(()=>new d({vertexShader:B,fragmentShader:z,uniforms:{uTime:{value:0},uColor:{value:r},uColor2:{value:i},uSeed:{value:a}},transparent:!0,depthWrite:!1,side:2,blending:2}),[r,i,a]);return(0,D.useLayoutEffect)(()=>()=>o.dispose(),[o]),y((e,t)=>{o.uniforms.uTime.value+=t}),(0,k.jsx)(`mesh`,{position:e,rotation:[0,t,0],material:o,children:(0,k.jsx)(`planeGeometry`,{args:n})})}function H({density:e}){let t=(0,D.useMemo)(()=>{let t=E(404),n=[],r=Math.round(22*Math.max(.5,e)),i=[O.cyan,O.magenta,O.violet,O.blue];for(let e=0;e<r;e++){let r=e%3!=0,a=t()<.5?-1:1,o=(t()-.5)*90;if(Math.abs(o)<11.5)continue;let s=t()<.4?[1.3,3.6+t()*2]:[3+t()*2,1.7+t()],c=3+t()*9,l=i[Math.floor(t()*i.length)],u=i[Math.floor(t()*i.length)];n.push({position:r?[a*1.25,c,o]:[o,c,a*1.25],rotationY:r?a>0?-Math.PI/2:Math.PI/2:a>0?Math.PI:0,size:s,color:l,color2:u,seed:t()})}return n},[e]);return(0,k.jsx)(`group`,{children:t.map((e,t)=>(0,k.jsx)(V,{...e},t))})}function U(){let e=(0,D.useMemo)(()=>new d({side:1,depthWrite:!1,uniforms:{uTop:{value:O.void},uHorizon:{value:O.fog},uGlow:{value:O.horizon},uMagenta:{value:O.magenta}},vertexShader:`
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_Position = p.xyww;
          }
        `,fragmentShader:`
          uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uGlow; uniform vec3 uMagenta;
          varying vec3 vDir;
          void main() {
            float h = vDir.y;
            vec3 col = mix(uHorizon, uTop, smoothstep(0.0, 0.45, h));
            col += uGlow * exp(-max(h, 0.0) * 9.0) * 0.9;
            col += uMagenta * exp(-abs(h - 0.02) * 40.0) * 0.12;
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `}),[]);return(0,D.useLayoutEffect)(()=>()=>e.dispose(),[e]),(0,k.jsx)(`mesh`,{material:e,renderOrder:-1,frustumCulled:!1,children:(0,k.jsx)(`sphereGeometry`,{args:[450,32,16]})})}function W({fog:e}){let t=(0,D.useMemo)(()=>new d({uniforms:{uTime:{value:0},uCyan:{value:O.cyan},uMagenta:{value:O.magenta},uViolet:{value:O.violet},uFogColor:{value:e.color},uFogDensity:{value:e.density}},vertexShader:`
          varying vec3 vWorld;
          varying float vDepth;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorld = wp.xyz;
            vec4 mv = viewMatrix * wp;
            vDepth = -mv.z;
            gl_Position = projectionMatrix * mv;
          }
        `,fragmentShader:`
          uniform float uTime; uniform vec3 uCyan; uniform vec3 uMagenta; uniform vec3 uViolet;
          uniform vec3 uFogColor; uniform float uFogDensity;
          varying vec3 vWorld; varying float vDepth;
          float grid(vec2 p, float w) {
            vec2 g = abs(fract(p - 0.5) - 0.5) / (fwidth(p) * w);
            return 1.0 - min(min(g.x, g.y), 1.0);
          }
          void main() {
            vec2 p = vWorld.xz;
            float d = length(p);
            float fine = grid(p / 2.6, 1.0);
            float major = grid(p / 10.4 + 0.5, 1.6);
            vec3 col = vec3(0.004, 0.005, 0.014);
            col += uCyan * fine * 0.08;
            col += mix(uCyan, uViolet, smoothstep(10.0, 60.0, d)) * major * 0.55;
            float wave = mod(uTime * 14.0, 140.0);
            float ring = exp(-abs(d - wave) * 0.9) * (1.0 - wave / 140.0);
            col += uMagenta * ring * (major * 2.5 + 0.15);
            col += uMagenta * exp(-d * 0.16) * 0.45;
            col += uCyan * exp(-d * 0.5) * 0.4;
            float fog = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth);
            col = mix(col, uFogColor, clamp(fog, 0.0, 1.0));
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `}),[e.color,e.density]);return(0,D.useLayoutEffect)(()=>()=>t.dispose(),[t]),y((e,n)=>{t.uniforms.uTime.value+=n}),(0,k.jsx)(`mesh`,{"rotation-x":-Math.PI/2,material:t,children:(0,k.jsx)(`planeGeometry`,{args:[700,700]})})}function G({density:e}){let t=Math.round(2600*e),n=g(e=>e.viewport.dpr),r=(0,D.useMemo)(()=>{let e=E(9),n=new Float32Array(t*3),r=new Float32Array(t);for(let i=0;i<t;i++)n[i*3]=(e()-.5)*120,n[i*3+1]=e()*45,n[i*3+2]=(e()-.5)*120,r[i]=e();let i=new p;return i.setAttribute(`position`,new C(n,3)),i.setAttribute(`aSeed`,new C(r,1)),i},[t]),i=(0,D.useMemo)(()=>new d({transparent:!0,depthWrite:!1,blending:2,uniforms:{uTime:{value:0},uDpr:{value:n},uCyan:{value:O.cyan},uMagenta:{value:O.magenta}},vertexShader:`
          attribute float aSeed;
          uniform float uTime; uniform float uDpr;
          varying float vSeed; varying float vFade;
          void main() {
            vec3 p = position;
            p.y = mod(p.y + uTime * (0.6 + aSeed * 1.6), 45.0);
            p.x += sin(uTime * 0.3 + aSeed * 30.0) * 0.6;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = (1.2 + aSeed * 2.6) * uDpr * (28.0 / -mv.z);
            vSeed = aSeed;
            vFade = smoothstep(0.0, 4.0, p.y) * (1.0 - smoothstep(32.0, 45.0, p.y));
          }
        `,fragmentShader:`
          uniform vec3 uCyan; uniform vec3 uMagenta;
          varying float vSeed; varying float vFade;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.0, d) * vFade;
            vec3 c = mix(uCyan, uMagenta, step(0.78, vSeed));
            gl_FragColor = vec4(c * 2.0 * a, a);
          }
        `}),[n]);return(0,D.useLayoutEffect)(()=>()=>{r.dispose(),i.dispose()},[r,i]),y((e,t)=>{i.uniforms.uTime.value+=t}),(0,k.jsx)(`points`,{geometry:r,material:i,frustumCulled:!1})}var K=13,q=1.3;function J(e,t){return e.clone().multiplyScalar(t)}function Y({reduced:e}){let n=(0,D.useRef)(null),i=(0,D.useRef)(null),a=(0,D.useRef)(null),c=(0,D.useRef)(null),u=(0,D.useRef)(null),f=(0,D.useMemo)(()=>{let e=new l(3.1,1);return{ico:e,edges:new o(e),lineMat:new r({color:J(O.cyan,2.6),transparent:!0,opacity:.9,toneMapped:!1}),fresnel:new d({transparent:!0,depthWrite:!1,blending:2,uniforms:{uTime:{value:0},uA:{value:O.magenta},uB:{value:O.violet}},vertexShader:`
        varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vN = normalize(mat3(modelMatrix) * normal);
          vV = normalize(cameraPosition - wp.xyz);
          vP = position;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,fragmentShader:`
        uniform float uTime; uniform vec3 uA; uniform vec3 uB;
        varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main() {
          float f = pow(1.0 - abs(dot(vN, vV)), 2.2);
          float bands = 0.5 + 0.5 * sin(vP.y * 9.0 - uTime * 3.0);
          vec3 c = mix(uB, uA, bands) * (f * 2.4 + 0.08);
          gl_FragColor = vec4(c, f);
        }
      `}),beam:new d({transparent:!0,depthWrite:!1,side:2,blending:2,uniforms:{uTime:{value:0},uColor:{value:O.cyan}},vertexShader:`
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,fragmentShader:`
        uniform float uTime; uniform vec3 uColor; varying vec2 vUv;
        void main() {
          float fade = smoothstep(0.0, 0.05, vUv.y) * (1.0 - smoothstep(0.35, 1.0, vUv.y));
          float stripes = 0.6 + 0.4 * sin(vUv.y * 140.0 - uTime * 8.0);
          float a = fade * stripes * 0.55;
          gl_FragColor = vec4(uColor * 2.2 * a, a);
        }
      `}),ringMats:[O.cyan,O.magenta,O.blue].map((e,n)=>new t({color:J(e,n===1?3.2:2.6),toneMapped:!1})),padMat:new t({color:new s(`#05061a`)}),padRim:new t({color:J(O.cyan,3),toneMapped:!1}),padRim2:new t({color:J(O.magenta,2.4),toneMapped:!1}),panelMats:Array.from({length:6},(e,t)=>new d({vertexShader:B,fragmentShader:z,uniforms:{uTime:{value:0},uColor:{value:t%2?O.magenta:O.cyan},uColor2:{value:O.violet},uSeed:{value:t*.173}},transparent:!0,depthWrite:!1,side:2,blending:2}))}},[]);return(0,D.useLayoutEffect)(()=>()=>{f.ico.dispose(),f.edges.dispose(),f.lineMat.dispose(),f.fresnel.dispose(),f.beam.dispose(),f.ringMats.forEach(e=>e.dispose()),f.padMat.dispose(),f.padRim.dispose(),f.padRim2.dispose(),f.panelMats.forEach(e=>e.dispose())},[f]),y((t,r)=>{let o=e?.25:1,s=t.clock.elapsedTime*o;if(f.fresnel.uniforms.uTime.value=s,f.beam.uniforms.uTime.value=s,f.panelMats.forEach(e=>e.uniforms.uTime.value+=r),i.current&&(i.current.rotation.y+=r*.18*o,i.current.rotation.x=Math.sin(s*.3)*.2),a.current){a.current.rotation.y-=r*.35*o,a.current.rotation.z+=r*.2*o;let e=1+Math.sin(s*1.6)*.04;a.current.scale.setScalar(e)}if(c.current){let[e,t,n]=c.current.children;e.rotation.x+=r*.5*o,e.rotation.y+=r*.2*o,t.rotation.y-=r*.4*o,t.rotation.z+=r*.25*o,n.rotation.x-=r*.3*o,n.rotation.z-=r*.15*o}u.current&&(u.current.rotation.y+=r*.12*o),n.current&&(n.current.position.y=Math.sin(s*.8)*.25)}),(0,k.jsxs)(`group`,{children:[(0,k.jsx)(`mesh`,{position:[0,.15,0],material:f.padMat,children:(0,k.jsx)(`cylinderGeometry`,{args:[7,7.4,.3,6]})}),(0,k.jsx)(`mesh`,{position:[0,.32,0],"rotation-x":-Math.PI/2,material:f.padRim,children:(0,k.jsx)(`ringGeometry`,{args:[6.75,6.95,6]})}),(0,k.jsx)(`mesh`,{position:[0,.33,0],"rotation-x":-Math.PI/2,material:f.padRim2,children:(0,k.jsx)(`ringGeometry`,{args:[2.2,2.32,48]})}),(0,k.jsx)(`mesh`,{position:[0,30,0],material:f.beam,children:(0,k.jsx)(`cylinderGeometry`,{args:[.85,1.1,60,32,1,!0]})}),(0,k.jsxs)(`group`,{ref:n,children:[(0,k.jsxs)(`group`,{position:[0,K,0],scale:q,children:[(0,k.jsx)(`lineSegments`,{ref:i,geometry:f.edges,material:f.lineMat}),(0,k.jsx)(`mesh`,{ref:a,material:f.fresnel,children:(0,k.jsx)(`icosahedronGeometry`,{args:[2.2,3]})}),(0,k.jsxs)(`group`,{ref:c,children:[(0,k.jsx)(`mesh`,{material:f.ringMats[0],children:(0,k.jsx)(`torusGeometry`,{args:[4.4,.035,8,160]})}),(0,k.jsx)(`mesh`,{material:f.ringMats[1],children:(0,k.jsx)(`torusGeometry`,{args:[5.3,.03,8,160]})}),(0,k.jsx)(`mesh`,{material:f.ringMats[2],children:(0,k.jsx)(`torusGeometry`,{args:[6.2,.045,8,160]})})]})]}),(0,k.jsx)(`group`,{ref:u,position:[0,12,0],children:f.panelMats.map((e,t)=>{let n=t/f.panelMats.length*Math.PI*2;return(0,k.jsx)(`mesh`,{material:e,position:[Math.cos(n)*11,t%3*1.4-1.2,Math.sin(n)*11],rotation:[0,-n+Math.PI/2,0],children:(0,k.jsx)(`planeGeometry`,{args:[2.6,1.5]})},t)})})]})]})}var X=[`top`,`about`,`tracks`,`manifesto`,`schedule`,`prizes`,`judges`,`partners`,`faq`,`register`],Z=[{position:[6,24,50],target:[-21,14.5,0]},{position:[26,13,42],target:[-2,8,0],roll:.04},{position:[0,2.6,30],target:[0,10,0]},{position:[-4,3.5,8],target:[0,14,0],roll:-.05},{position:[-1.2,2.6,-18],target:[0,3.5,-50]},{position:[-14,16,-30],target:[0,9,0]},{position:[-30,9,-4],target:[0,10,0],roll:.03},{position:[-22,28,22],target:[0,4,0]},{position:[8,46,36],target:[0,0,-6]},{position:[0,12,34],target:[0,11,0]}];function Q({quality:e,progress:t,stops:n,reduced:r}){let i=(0,D.useMemo)(()=>({color:O.fog,density:e.isMobile?.016:.0135}),[e.isMobile]);w({shots:Z,progress:t,stops:n,baseFov:55,damping:r?6:2.2,parallax:r?[0,0]:[1.4,.7],portraitPullback:7});let a=(0,D.useMemo)(()=>new S(7e-4,4e-4),[]);return(0,k.jsxs)(k.Fragment,{children:[(0,k.jsx)(`color`,{attach:`background`,args:[O.void]}),(0,k.jsx)(U,{}),(0,k.jsx)(W,{fog:i}),(0,k.jsx)(F,{density:e.density,fog:i}),(0,k.jsx)(R,{density:e.density}),(0,k.jsx)(H,{density:e.density}),(0,k.jsx)(Y,{reduced:r}),(0,k.jsx)(G,{density:e.density}),e.postfx&&(0,k.jsxs)(b,{multisampling:e.samples,children:[(0,k.jsx)(_,{mipmapBlur:!0,luminanceThreshold:.4,luminanceSmoothing:.3,intensity:1.1,radius:.72}),(0,k.jsx)(f,{offset:a,radialModulation:!1,modulationOffset:0}),(0,k.jsx)(v,{offset:.25,darkness:.6}),(0,k.jsx)(m,{mode:h.ACES_FILMIC})]})]})}export{Q as n,X as t};