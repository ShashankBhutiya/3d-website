import{r as e}from"./rolldown-runtime-XKyaHtl9.js";import{$ as t,At as n,Ot as r,T as i,Y as a,Z as o,_t as s,b as c,c as l,d as u,et as d,h as f,i as p,l as m,m as h,n as g,o as _,r as v,s as y,t as b,u as x,v as S,y as C}from"./vendor-3d-B2h-In44.js";import{t as w}from"./cameraRig-D7ilbmYS.js";import{n as T,r as E}from"./Button-BiiWJMBq.js";var D=e(n(),1),O={background:new i(`#06080a`),fog:new i(`#0a1316`),haze:new i(`#12262b`),metal:new i(`#16191e`),metalDark:new i(`#0d0f12`),amber:new i(`#f5b26b`),ember:new i(`#ff7a3d`),white:new i(`#fff3e0`),teal:new i(`#5fb3b8`)},k=-128,A=16.2,j=r(),M=10,N={w:2.6,h:46,d:2.6},P=46,F=10,I=17,L=e=>P-e*F;function R(e,t){(0,D.useLayoutEffect)(()=>{let n=e.current;n&&(t.forEach((e,t)=>n.setMatrixAt(t,e)),n.instanceMatrix.needsUpdate=!0,n.computeBoundingSphere())},[e,t])}var z=(e,t,n,r,i,a)=>new o().makeScale(r,i,a).setPosition(e,t,n),B=`
varying vec3 vWorld;
varying float vDepth;
void main() {
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vec4 mv = viewMatrix * wp;
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`,V=`
uniform float uTime;
uniform vec3 uAmber;
uniform vec3 uEmber;
uniform vec3 uWhite;
uniform vec3 uFogColor;
uniform float uFogDensity;
varying vec3 vWorld;
varying float vDepth;
void main() {
  float fadeY = smoothstep(0.0, 3.0, vWorld.y) * (1.0 - smoothstep(26.0, 44.0, vWorld.y));
  // A slow wave of light that travels down the aisle toward the portal.
  float wave = pow(0.5 + 0.5 * sin(vWorld.z * 0.09 + uTime * 1.3), 10.0);
  float shimmer = pow(0.5 + 0.5 * sin(vWorld.y * 0.6 - uTime * 2.0 + vWorld.z), 8.0) * 0.6;
  vec3 base = mix(uAmber, uEmber, 0.35);
  vec3 col = base * (0.9 + wave * 2.2 + shimmer * 0.5) * (0.25 + fadeY);
  col = mix(col, uWhite * 2.6, wave * fadeY * 0.25);
  float fog = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth);
  col = mix(col, uFogColor, clamp(fog * 0.85, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
}
`;function H({fogDensity:e}){let n=(0,D.useRef)(null),r=(0,D.useRef)(null),i=(0,D.useRef)(null),a=(0,D.useRef)(null),o=(0,D.useRef)(null),c=(0,D.useMemo)(()=>{let e=[],t=[],n=[],r=[],i=[];for(let a=0;a<I;a++){let o=L(a);for(let r of[-1,1]){let i=r*M;e.push(z(i,N.h/2,o,N.w,N.h,N.d)),n.push(z(i,.6,o,N.w+1.2,1.2,N.d+1.2));let a=i-r*(N.w/2+.02);t.push(z(a,21,o-.75,.06,40,.06)),t.push(z(a,21,o+.75,.06,40,.06))}a%2==0&&(r.push(z(0,N.h+1,o,20+N.w+2,2,N.d+.6)),i.push(z(0,N.h-.05,o,20-N.w,.08,.08)))}return{p:e,s:t,pl:n,l:r,ll:i}},[]);R(n,c.p),R(r,c.s),R(o,c.pl),R(i,c.l),R(a,c.ll);let l=(0,D.useMemo)(()=>({geo:new S(1,1,1),metal:new d({color:O.metal,metalness:.92,roughness:.34,envMapIntensity:1.25}),plinth:new d({color:O.metalDark,metalness:.85,roughness:.5,envMapIntensity:.8}),strip:new s({vertexShader:B,fragmentShader:V,uniforms:{uTime:{value:0},uAmber:{value:O.amber},uEmber:{value:O.ember},uWhite:{value:O.white},uFogColor:{value:O.fog},uFogDensity:{value:e}}}),lintelLight:new t({color:O.amber.clone().multiplyScalar(4),toneMapped:!1})}),[e]);return(0,D.useLayoutEffect)(()=>()=>{l.geo.dispose(),l.metal.dispose(),l.plinth.dispose(),l.strip.dispose(),l.lintelLight.dispose()},[l]),h((e,t)=>{l.strip.uniforms.uTime.value+=t}),(0,j.jsxs)(`group`,{children:[(0,j.jsx)(`instancedMesh`,{ref:n,args:[l.geo,l.metal,c.p.length]}),(0,j.jsx)(`instancedMesh`,{ref:o,args:[l.geo,l.plinth,c.pl.length]}),(0,j.jsx)(`instancedMesh`,{ref:r,args:[l.geo,l.strip,c.s.length],frustumCulled:!1}),(0,j.jsx)(`instancedMesh`,{ref:i,args:[l.geo,l.metal,c.l.length]}),(0,j.jsx)(`instancedMesh`,{ref:a,args:[l.geo,l.lintelLight,c.ll.length]})]})}function U({reflections:e}){let n=(0,D.useMemo)(()=>new t({color:O.amber.clone().multiplyScalar(2.6),toneMapped:!1}),[]);(0,D.useLayoutEffect)(()=>()=>n.dispose(),[n]);let r=P-k+20,i=(P+k)/2+10;return(0,j.jsxs)(`group`,{children:[(0,j.jsxs)(`mesh`,{"rotation-x":-Math.PI/2,position:[0,0,-40],children:[(0,j.jsx)(`planeGeometry`,{args:[420,420]}),e?(0,j.jsx)(v,{blur:[400,120],resolution:512,mixBlur:1,mixStrength:22,mixContrast:1.1,roughness:.9,depthScale:1.1,minDepthThreshold:.35,maxDepthThreshold:1.4,color:`#0b0d10`,metalness:.65,mirror:.7}):(0,j.jsx)(`meshStandardMaterial`,{color:`#0c0e11`,metalness:.85,roughness:.32,envMapIntensity:.9})]}),[-3.2,3.2].map(e=>(0,j.jsx)(`mesh`,{"rotation-x":-Math.PI/2,position:[e,.02,i],material:n,children:(0,j.jsx)(`planeGeometry`,{args:[.07,r]})},e))]})}function W({density:e}){let t=(0,D.useRef)(null),n=(0,D.useMemo)(()=>{let t=E(1871),n=[];n.push(z(-48,60,-150,22,120,22)),n.push(z(48,60,-150,22,120,22)),n.push(z(0,11,-190,130,22,40)),n.push(z(0,31,-196,96,18,34)),n.push(z(0,48,-202,62,16,28)),n.push(z(0,62,-206,30,12,22));let r=Math.round(46*Math.max(.5,e));for(let e=0;e<r;e++){let e=(t()<.5?-1:1)*(34+t()*150),r=-40-t()*280;if(Math.abs(e)<30&&r>-220)continue;let i=8+t()*18,a=30+t()**1.4*140;n.push(z(e,a/2,r,i,a,6+t()*16))}return n},[e]);R(t,n);let r=(0,D.useMemo)(()=>({geo:new S(1,1,1),mat:new d({color:O.metalDark,metalness:.9,roughness:.42,envMapIntensity:.7})}),[]);return(0,D.useLayoutEffect)(()=>()=>{r.geo.dispose(),r.mat.dispose()},[r]),(0,j.jsx)(`instancedMesh`,{ref:t,args:[r.geo,r.mat,n.length]})}function G(){let e=(0,D.useMemo)(()=>new s({side:1,depthWrite:!1,fog:!1,uniforms:{uTop:{value:O.background},uHorizon:{value:O.fog},uHaze:{value:O.haze},uAmber:{value:O.amber}},vertexShader:`
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_Position = p.xyww;
          }
        `,fragmentShader:`
          uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uHaze; uniform vec3 uAmber;
          varying vec3 vDir;
          void main() {
            float h = vDir.y;
            vec3 col = mix(uHorizon, uTop, smoothstep(0.0, 0.5, h));
            col += uHaze * exp(-max(h, 0.0) * 7.0) * 0.6;
            // Warm bloom of light toward the portal direction (−Z).
            float toward = max(0.0, -vDir.z);
            col += uAmber * pow(toward, 18.0) * exp(-abs(h - 0.08) * 6.0) * 0.18;
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `}),[]);return(0,D.useLayoutEffect)(()=>()=>e.dispose(),[e]),(0,j.jsx)(`mesh`,{material:e,renderOrder:-1,frustumCulled:!1,children:(0,j.jsx)(`sphereGeometry`,{args:[480,32,16]})})}function K({reduced:e}){let t=(0,D.useMemo)(()=>new s({transparent:!0,depthWrite:!1,side:2,blending:2,uniforms:{uTime:{value:0},uColor:{value:O.white}},vertexShader:`
          varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vN = normalize(mat3(modelMatrix) * normal);
            vV = normalize(cameraPosition - wp.xyz);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,fragmentShader:`
          uniform float uTime; uniform vec3 uColor;
          varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main() {
            float facing = pow(abs(dot(vN, vV)), 2.5);
            float fade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.7, vUv.y);
            float drift = 0.85 + 0.15 * sin(vUv.y * 12.0 + uTime * 0.6);
            float a = facing * fade * drift * 0.09;
            gl_FragColor = vec4(uColor * a, a);
          }
        `}),[]);return(0,D.useLayoutEffect)(()=>()=>t.dispose(),[t]),h((n,r)=>{e||(t.uniforms.uTime.value+=r)}),(0,j.jsx)(`group`,{children:[{pos:[-3,26,20],rot:[.1,0,.18],r:[1.2,6],h:56},{pos:[4,26,-10],rot:[.05,0,-.14],r:[1,5.5],h:56},{pos:[-2,26,-42],rot:[-.06,0,.12],r:[1.4,7],h:56},{pos:[3,26,-72],rot:[.08,0,-.1],r:[1,6],h:56},{pos:[0,26,-100],rot:[0,0,.06],r:[1.6,8],h:56}].map((e,n)=>(0,j.jsx)(`mesh`,{position:e.pos,rotation:e.rot,material:t,children:(0,j.jsx)(`cylinderGeometry`,{args:[e.r[0],e.r[1],e.h,32,1,!0]})},n))})}function q({density:e}){let t=Math.round(2600*e),n=f(e=>e.viewport.dpr),r=(0,D.useMemo)(()=>{let e=E(31),n=new Float32Array(t*3),r=new Float32Array(t),i=46-k;for(let a=0;a<t;a++)n[a*3]=(e()-.5)*30,n[a*3+1]=e()*38,n[a*3+2]=46-e()*i,r[a]=e();let a=new c;return a.setAttribute(`position`,new C(n,3)),a.setAttribute(`aSeed`,new C(r,1)),a},[t]),i=(0,D.useMemo)(()=>new s({transparent:!0,depthWrite:!1,blending:2,uniforms:{uTime:{value:0},uDpr:{value:n},uColor:{value:O.white},uAmber:{value:O.amber}},vertexShader:`
          attribute float aSeed;
          uniform float uTime; uniform float uDpr;
          varying float vSeed; varying float vDepthFade;
          void main() {
            vec3 p = position;
            p.y = mod(p.y + uTime * (0.08 + aSeed * 0.25), 38.0);
            p.x += sin(uTime * 0.15 + aSeed * 40.0) * 1.2;
            p.z += cos(uTime * 0.1 + aSeed * 25.0) * 1.2;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = (0.8 + aSeed * 1.8) * uDpr * (34.0 / -mv.z);
            vSeed = aSeed;
            vDepthFade = smoothstep(1.0, 6.0, -mv.z);
          }
        `,fragmentShader:`
          uniform vec3 uColor; uniform vec3 uAmber;
          varying float vSeed; varying float vDepthFade;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.0, d) * (0.25 + vSeed * 0.5) * vDepthFade;
            gl_FragColor = vec4(mix(uColor, uAmber, vSeed) * a * 1.6, a);
          }
        `}),[n]);return(0,D.useLayoutEffect)(()=>()=>{r.dispose(),i.dispose()},[r,i]),h((e,t)=>{i.uniforms.uTime.value+=t}),(0,j.jsx)(`points`,{geometry:r,material:i,frustumCulled:!1})}var J=`
uniform float uTime;
uniform vec3 uAmber;
uniform vec3 uEmber;
uniform vec3 uWhite;
uniform float uIntensity;
varying vec2 vUv;
${T}
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float ang = r * 3.2 - uTime * 0.18;
  mat2 R = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  vec2 q = R * p;
  float n = noise2(q * 3.0 + uTime * 0.08) * 0.6 + noise2(q * 8.0 - uTime * 0.12) * 0.4;
  float rings = 0.5 + 0.5 * sin(r * 46.0 - uTime * 1.6);
  float core = exp(-r * r * 6.0);
  float rim = smoothstep(0.72, 0.99, r);
  float mask = 1.0 - smoothstep(0.97, 1.0, r);
  vec3 col = mix(uEmber * 0.5, uAmber, n) * (0.18 + 0.6 * n * n) * (0.85 + rings * 0.15);
  col += mix(uAmber, uWhite, 0.55) * core * 2.1;
  col += mix(uAmber, uEmber, 0.25) * rim * rim * 1.6;
  col *= mask * uIntensity;
  gl_FragColor = vec4(col, mask);
}
`,Y=`
uniform vec3 uAmber;
uniform vec3 uEmber;
uniform float uTime;
uniform float uIntensity;
varying vec2 vUv;
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float glow = exp(-r * r * 9.0) * 0.55 + exp(-r * 3.2) * 0.22;
  glow *= 0.92 + 0.08 * sin(uTime * 0.7);
  vec3 col = mix(uEmber, uAmber, exp(-r * 3.0)) * glow * uIntensity;
  gl_FragColor = vec4(col, glow);
}
`,X=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;function Z({reduced:e}){let n=(0,D.useRef)(null),r=(0,D.useRef)(null),i=(0,D.useMemo)(()=>({frame:new d({color:O.metal,metalness:.95,roughness:.28,envMapIntensity:1.4}),ring:new t({color:O.amber.clone().lerp(O.ember,.45).multiplyScalar(1.9),toneMapped:!1,fog:!1}),ringSoft:new t({color:O.ember.clone().multiplyScalar(1.4),toneMapped:!1,fog:!1}),chevronLit:new t({color:O.white.clone().multiplyScalar(4),toneMapped:!1}),surface:new s({vertexShader:X,fragmentShader:J,transparent:!0,depthWrite:!1,blending:2,uniforms:{uTime:{value:0},uIntensity:{value:1},uAmber:{value:O.amber},uEmber:{value:O.ember},uWhite:{value:O.white}}}),halo:new s({vertexShader:X,fragmentShader:Y,transparent:!0,depthWrite:!1,blending:2,fog:!1,uniforms:{uTime:{value:0},uIntensity:{value:1},uAmber:{value:O.amber},uEmber:{value:O.ember}}}),chevronGeo:new S(1.3,2.6,1.6)}),[]);return(0,D.useLayoutEffect)(()=>()=>{Object.values(i).forEach(e=>e.dispose())},[i]),h((t,o)=>{let s=e?.2:1;i.surface.uniforms.uTime.value+=o*s,i.halo.uniforms.uTime.value=t.clock.elapsedTime;let c=Math.hypot(t.camera.position.x,t.camera.position.y-20,t.camera.position.z-k),l=a.clamp((c-20)/110,.32,1);i.surface.uniforms.uIntensity.value=l,i.halo.uniforms.uIntensity.value=.4+.6*l,n.current&&(n.current.rotation.z+=o*.05*s),r.current&&(r.current.rotation.z-=o*.12*s)}),(0,j.jsxs)(`group`,{position:[0,20,k],children:[(0,j.jsx)(`mesh`,{position:[0,0,-30],material:i.halo,renderOrder:1,children:(0,j.jsx)(`planeGeometry`,{args:[190,190]})}),(0,j.jsx)(`mesh`,{material:i.frame,children:(0,j.jsx)(`torusGeometry`,{args:[A+2.4,2.2,32,160]})}),(0,j.jsx)(`mesh`,{material:i.frame,position:[0,0,-1.2],children:(0,j.jsx)(`torusGeometry`,{args:[A+5.6,.9,16,160]})}),(0,j.jsx)(`mesh`,{material:i.frame,position:[0,-18.5,0],children:(0,j.jsx)(`boxGeometry`,{args:[52,3,10]})}),(0,j.jsx)(`mesh`,{material:i.ring,children:(0,j.jsx)(`torusGeometry`,{args:[A+.1,.16,16,220]})}),(0,j.jsx)(`mesh`,{ref:r,material:i.ringSoft,position:[0,0,.4],children:(0,j.jsx)(`torusGeometry`,{args:[A-1.4,.05,8,220,Math.PI*1.6]})}),(0,j.jsx)(`group`,{ref:n,position:[0,0,.6],children:Array.from({length:36},(e,t)=>{let n=t/36*Math.PI*2,r=A+4.2,a=t%4==0;return(0,j.jsx)(`mesh`,{geometry:i.chevronGeo,material:a?i.chevronLit:i.frame,position:[Math.cos(n)*r,Math.sin(n)*r,0],rotation:[0,0,n+Math.PI/2],scale:a?[.5,.9,.5]:1},t)})}),(0,j.jsx)(`mesh`,{material:i.surface,position:[0,0,-.2],children:(0,j.jsx)(`circleGeometry`,{args:[A,128]})}),(0,j.jsx)(`pointLight`,{color:O.amber,intensity:3200,distance:260,decay:1.6,position:[0,0,6]})]})}var Q=[`top`,`about`,`tracks`,`manifesto`,`schedule`,`prizes`,`judges`,`partners`,`faq`,`register`],$=[{position:[0,4.2,66],target:[0,18,k]},{position:[6.5,10,42],target:[-2.5,17,k],roll:-.025},{position:[-7,1.6,24],target:[7,30,-50],roll:.04},{position:[0,34,2],target:[0,15,k]},{position:[6.5,13,-22],target:[-4,21,k],roll:.05},{position:[0,4.5,-48],target:[0,23,k]},{position:[-6.5,19,-62],target:[3,19,k],roll:-.03},{position:[8,4,-72],target:[-6,30,k],roll:.035},{position:[0,30,-84],target:[0,12,k]},{position:[5,10,-92],target:[-15,22,k]}];function ee({quality:e,progress:t,stops:n,reduced:r}){let i=e.isMobile?.0105:.0092;w({shots:$,progress:t,stops:n,baseFov:40,damping:r?6:1.6,settle:.65,parallax:r?[0,0]:[1.1,.6],portraitPullback:10});let a=(0,D.useMemo)(()=>(0,j.jsxs)(g,{resolution:256,frames:1,children:[(0,j.jsx)(b,{form:`ring`,intensity:7,color:O.amber,position:[0,20,-70],scale:20}),(0,j.jsx)(b,{form:`rect`,intensity:1.6,color:`#ffffff`,position:[0,60,0],"rotation-x":Math.PI/2,scale:[24,160,1]}),(0,j.jsx)(b,{form:`rect`,intensity:.9,color:O.teal,position:[-60,18,0],"rotation-y":Math.PI/2,scale:[200,26,1]}),(0,j.jsx)(b,{form:`rect`,intensity:.9,color:O.teal,position:[60,18,0],"rotation-y":-Math.PI/2,scale:[200,26,1]}),(0,j.jsx)(b,{form:`rect`,intensity:.5,color:O.ember,position:[0,4,60],scale:[80,6,1]})]}),[]);return(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)(`color`,{attach:`background`,args:[O.background]}),(0,j.jsx)(`fogExp2`,{attach:`fog`,args:[O.fog,i]}),a,(0,j.jsx)(`ambientLight`,{intensity:.12,color:O.teal}),(0,j.jsx)(`hemisphereLight`,{args:[O.haze,`#000000`,.35]}),(0,j.jsx)(`directionalLight`,{position:[20,60,40],intensity:.35,color:O.white}),(0,j.jsx)(G,{}),(0,j.jsx)(U,{reflections:e.reflections}),(0,j.jsx)(H,{fogDensity:i}),(0,j.jsx)(W,{density:e.density}),(0,j.jsx)(Z,{reduced:r}),(0,j.jsx)(K,{reduced:r}),(0,j.jsx)(q,{density:e.density}),e.postfx&&(0,j.jsxs)(_,{multisampling:e.samples,children:[(0,j.jsx)(p,{mipmapBlur:!0,luminanceThreshold:.7,luminanceSmoothing:.2,intensity:1.15,radius:.82}),(0,j.jsx)(m,{offset:.2,darkness:.78}),(0,j.jsx)(y,{premultiply:!0,blendFunction:x.SCREEN,opacity:.045}),(0,j.jsx)(l,{mode:u.ACES_FILMIC})]})]})}export{ee as n,Q as t};