const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/postcard-BFckxN-d.js","assets/index-RaHRFeMl.js","assets/rolldown-runtime-XKyaHtl9.js","assets/vendor-3d-B2h-In44.js","assets/vendor-react-Cx43Ll7-.js","assets/index-CmxgkUDt.css"])))=>i.map(i=>d[i]);
import{n as e,r as t}from"./rolldown-runtime-XKyaHtl9.js";import{A as n,At as r,B as i,C as a,Ct as o,D as s,Dt as c,E as l,Et as u,F as d,H as f,I as p,J as m,K as h,L as g,M as _,O as v,Ot as y,Q as b,R as x,S,St as C,T as w,Tt as T,U as E,V as ee,W as te,X as ne,Y as D,Z as re,_ as ie,_t as O,at as ae,b as oe,bt as se,ct as ce,dt as le,f as ue,g as de,gt as fe,h as pe,ht as me,it as he,j as ge,k as _e,lt as ve,m as ye,mt as be,nt as xe,ot as Se,pt as Ce,q as we,rt as Te,st as Ee,tt as De,ut as Oe,v as ke,vt as Ae,w as je,wt as Me,x as Ne,xt as Pe,y as k,yt as Fe,z as Ie}from"./vendor-3d-B2h-In44.js";import{C as Le,S as Re,_ as ze,a as Be,b as Ve,c as He,i as Ue,l as A,n as We,o as Ge,r as Ke,s as qe,t as Je,w as Ye,y as Xe}from"./index-RaHRFeMl.js";import{n as Ze,r as Qe,t as $e}from"./SceneCanvas-CVi-gBO1.js";import{c as et,i as tt,l as nt,n as rt,o as it,r as at,s as ot,t as st}from"./hooks-Dkw3a1Vp.js";import{a as ct,i as lt,r as ut,t as dt}from"./vendor-gsap-B8zqWSQE.js";import{a as ft,i as pt,n as mt,t as ht}from"./scroll-DpPWSBn-.js";import{r as gt,t as _t}from"./Button-BiiWJMBq.js";import{n as vt,t as yt}from"./skillful-night-B1jSDtdF.js";import{n as bt,r as xt,t as St}from"./derived-BJlN8Z58.js";import{a as Ct,i as wt,n as Tt,r as Et,t as Dt}from"./People-CaJ_WnkX.js";import{i as Ot,n as kt,r as At,s as jt,t as Mt}from"./city-DHFw2xSL.js";import{t as Nt}from"./start-Kep4F0i7.js";import{n as Pt,u as Ft}from"./vendor-react-Cx43Ll7-.js";import{n as It,r as Lt,t as Rt}from"./Sealed-Bc5ePspc.js";import{t as zt}from"./Info-4l695RxW.js";import{a as Bt,c as Vt,i as Ht,n as Ut,r as Wt,s as Gt,t as Kt}from"./Form-DRcIJOsz.js";import{t as qt}from"./googleSheets-Bf6Cg0fg.js";var j=t(r(),1),Jt={lat:22.72,lon:75.86,height:.55},M=Math.PI/180,{sin:N,cos:P,tan:Yt,atan2:Xt,asin:Zt,sqrt:Qt,floor:$t,PI:en}=Math,tn=6378.137,nn=149597870.7,rn=e=>e/864e5-10957.5,an=e=>e+69.2/86400,on=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],sn=e=>{let t=Qt(on(e,e))||1;return[e[0]/t,e[1]/t,e[2]/t]},cn=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],ln=(e,t)=>[e[0]*t[0]+e[1]*t[1]+e[2]*t[2],e[3]*t[0]+e[4]*t[1]+e[5]*t[2],e[6]*t[0]+e[7]*t[1]+e[8]*t[2]],un=(e,t)=>{let n=[];for(let r=0;r<3;r++)for(let i=0;i<3;i++)n[r*3+i]=e[r*3]*t[i]+e[r*3+1]*t[3+i]+e[r*3+2]*t[6+i];return n},dn=e=>(23.4392911-3.563e-7*e)*M,fn=e=>((280.46061837+360.98564736629*e+Jt.lon)%360+360)*M;function pn(e){let[t,n]=[N(fn(e)),P(fn(e))],[r,i]=[N(Jt.lat*M),P(Jt.lat*M)];return[-r*n,-r*t,i,i*n,i*t,r,-t,n,0]}function mn(e){let t=e/36525,n=(2306.2181*t+.30188*t*t)*(M/3600),r=(2306.2181*t+1.09468*t*t)*(M/3600),i=(2004.3109*t-.42665*t*t)*(M/3600),[a,o,s,c,l,u]=[P(n),N(n),P(r),N(r),P(i),N(i)];return[s*l*a-c*o,-s*l*o-c*a,-s*u,c*l*a+s*o,-c*l*o+s*a,-c*u,u*a,-u*o,l]}var hn=e=>un(pn(rn(e)),mn(rn(e))),gn=(e,t,n)=>{let r=dn(n),[i,a,o]=[P(t)*P(e),P(t)*N(e),N(t)];return[i,a*P(r)-o*N(r),a*N(r)+o*P(r)]};function _n(e){let t=an(e),n=(357.52911+.98560028*t)*M;return{dir:gn((280.46646+.98564736*t+1.914602*N(n)+.019993*N(2*n)+289e-6*N(3*n)-.00569-.00478*N((125.04-.0529538*t)*M))*M,0,e),dist:1.00014-.01671*P(n)-14e-5*P(2*n)}}var vn=[[0,0,1,0,6288774,-20905355],[2,0,-1,0,1274027,-3699111],[2,0,0,0,658314,-2955968],[0,0,2,0,213618,-569925],[0,1,0,0,-185116,48888],[0,0,0,2,-114332,-3149],[2,0,-2,0,58793,246158],[2,-1,-1,0,57066,-152138],[2,0,1,0,53322,-170733],[2,-1,0,0,45758,-204586],[0,1,-1,0,-40923,-129620],[1,0,0,0,-34720,108743],[0,1,1,0,-30383,104755],[2,0,0,-2,15327,10321],[0,0,1,2,-12528,0],[0,0,1,-2,10980,79661],[4,0,-1,0,10675,-34782],[0,0,3,0,10034,-23210],[4,0,-2,0,8548,-21636],[2,1,-1,0,-7888,24208],[2,1,0,0,-6766,30824],[1,0,-1,0,-5163,-8379],[1,1,0,0,4987,-16675],[2,-1,1,0,4036,-12831],[2,0,2,0,3994,-10445],[4,0,0,0,3861,-11650],[2,0,-3,0,3665,14403]],yn=[[0,0,0,1,5128122],[0,0,1,1,280602],[0,0,1,-1,277693],[2,0,0,-1,173237],[2,0,-1,1,55413],[2,0,-1,-1,46271],[2,0,0,1,32573],[0,0,2,1,17198],[2,0,1,-1,9266],[0,0,2,-1,8822],[2,-1,0,-1,8216],[2,0,-2,-1,4324],[2,0,1,1,4200],[2,1,0,-1,-3359]];function bn(e){let t=an(e)/36525,n=218.3164477+481267.88123421*t,r=(297.8501921+445267.1114034*t)*M,i=(357.5291092+35999.0502909*t)*M,a=(134.9633964+477198.8675055*t)*M,o=(93.272095+483202.0175233*t)*M,s=3958*N((119.75+131.849*t)*M)+1962*N(n*M-o),c=-2235*N(n*M),l=385000560;for(let[e,t,n,c,u,d]of vn){let f=e*r+t*i+n*a+c*o;s+=u*N(f),l+=d*P(f)}for(let[e,t,n,s,l]of yn)c+=l*N(e*r+t*i+n*a+s*o);let u=-.00478*N((125.04-1934.136*t)*M);return{dir:gn((n+s*1e-6+u)*M,c*1e-6*M,e),km:l/1e3}}function xn(e){let t=Jt.lat*M,n=1-1/298.257,r=1/Qt(P(t)**2+(n*N(t))**2),[i,a]=[(tn*r+Jt.height)*P(t),(tn*r*n*n+Jt.height)*N(t)],o=fn(e);return[i*P(o),i*N(o),a]}var Sn={Mercury:[.38709927,.20563593,7.00497902,252.2503235,77.45779628,48.33076593,37e-8,1906e-8,-.00594749,149472.67411175,.16047689,-.12534081],Venus:[.72333566,.00677672,3.39467605,181.9790995,131.60246718,76.67984255,39e-7,-4107e-8,-7889e-7,58517.81538729,.00268329,-.27769418],Earth:[1.00000261,.01671123,-1531e-8,100.46457166,102.93768193,0,562e-8,-4392e-8,-.01294668,35999.37244981,.32327364,0],Mars:[1.52371034,.0933941,1.84969142,-4.55343205,-23.94362959,49.55953891,1847e-8,7882e-8,-.00813131,19140.30268499,.44441088,-.29257343],Jupiter:[5.202887,.04838624,1.30439695,34.39644051,14.72847983,100.47390909,-11607e-8,-13253e-8,-.00183714,3034.74612775,.21252668,.20469106],Saturn:[9.53667594,.05386179,2.48599187,49.95424423,92.59887831,113.66242448,-.0012506,-50991e-8,.00193609,1222.49362201,-.41897216,-.28867794]},Cn=[`Mercury`,`Venus`,`Mars`,`Jupiter`,`Saturn`];function wn(e,t){let n=Sn[e],r=an(t)/36525,[i,a,o,s,c,l]=[0,1,2,3,4,5].map(e=>n[e]+n[e+6]*r),u=((s-c+180)%360+360)%360-180,d=u*M+a*N(u*M);for(let e=0;e<6;e++)d-=(d-a*N(d)-u*M)/(1-a*P(d));let[f,p]=[i*(P(d)-a),i*Qt(1-a*a)*N(d)],[m,h,g,_,v,y]=[P((c-l)*M),N((c-l)*M),P(l*M),N(l*M),P(o*M),N(o*M)];return[(m*g-h*_*v)*f+(-h*g-m*_*v)*p,(m*_+h*g*v)*f+(-h*_+m*g*v)*p,h*y*f+m*y*p]}var Tn={Mercury:e=>-.6+.0498*e-488e-6*e*e+302e-8*e**3,Venus:e=>-4.47+.0103*e+57e-6*e*e+13e-8*e**3,Mars:e=>-1.52+.016*e,Jupiter:e=>-9.4+.005*e,Saturn:e=>-9.35+.044*e},En=e=>({dir:e,alt:Zt(Math.max(-1,Math.min(1,e[1])))/M,az:(Xt(e[2],e[0])/M%360+360)%360}),Dn=(e,t)=>[P(e*M)*P(t*M),N(t*M),N(e*M)*P(t*M)],On=e=>{let t=rn(e);return En(ln(pn(t),_n(t).dir))};function kn(e){let t=rn(e),n=bn(t),r=xn(t),i=cn([n.dir[0]*n.km,n.dir[1]*n.km,n.dir[2]*n.km],r),a=Qt(on(i,i)),o=_n(t),s=[o.dir[0]*o.dist*nn,o.dir[1]*o.dist*nn,o.dir[2]*o.dist*nn],c=sn(i),l=sn(cn(cn(s,r),i)),u=o.dir[0]*n.dir[1]-o.dir[1]*n.dir[0]>0;return{...En(ln(pn(t),c)),lit:.5-.5*on(c,l),waxing:u,km:a}}function An(e){return e.lit>.985?`full moon`:e.lit<.015?`new moon`:e.lit>.44&&e.lit<.56?`half moon`:e.lit<.5?e.waxing?`young crescent moon`:`old crescent moon`:e.waxing?`growing moon`:`shrinking moon`}function jn(e){let t=rn(e),n=hn(e),r=wn(`Earth`,t),i=23.4392911*M;return Cn.map(e=>{let a=cn(wn(e,t),r);a=cn(wn(e,t-Qt(on(a,a))*.0057755),r);let o=Qt(on(a,a)),s=wn(e,t),c=Qt(on(s,s)),l=Qt(on(r,r)),u=Math.acos(Math.max(-1,Math.min(1,(c*c+o*o-l*l)/(2*c*o))))/M,d=[a[0],a[1]*P(i)-a[2]*N(i),a[1]*N(i)+a[2]*P(i)];return{name:e,...En(ln(n,sn(d))),mag:Tn[e](u)+5*Math.log10(c*o)}})}function Mn(e,t){if(e?.[0]!==`1`||t?.[0]!==`2`||e.length<60||t.length<63)return null;let n=+e.slice(18,20),r={epoch:Date.UTC(n<57?2e3+n:1900+n,0,1)+(e.slice(20,32)-1)*864e5,drag:+e.slice(33,43).replace(/\s/g,``),incl:+t.slice(8,16)*M,node:+t.slice(17,25)*M,ecc:+`0.${t.slice(26,33).trim()}`,peri:+t.slice(34,42)*M,mean:+t.slice(43,51)*M,rate:+t.slice(52,63)};return Object.values(r).every(Number.isFinite)&&r.rate>10?r:null}function Nn(e,t){let n=(t-e.epoch)/864e5,r=e.rate+e.drag*n,i=Math.cbrt(398600.4418/(r*2*en/86400)**2),a=.00162394002*(tn/(i*(1-e.ecc**2)))**2*r*2*en,o=e.node-a*P(e.incl)*n,s=e.peri+a*(2-2.5*N(e.incl)**2)*n,c=e.mean+2*en*(e.rate*n+e.drag*n*n),l=c;for(let t=0;t<5;t++)l-=(l-e.ecc*N(l)-c)/(1-e.ecc*P(l));let u=2*Xt(Qt(1+e.ecc)*N(l/2),Qt(1-e.ecc)*P(l/2)),d=i*(1-e.ecc*P(l)),f=s+u,p=[d*(P(o)*P(f)-N(o)*N(f)*P(e.incl)),d*(N(o)*P(f)+P(o)*N(f)*P(e.incl)),d*N(f)*N(e.incl)],m=rn(t),h=cn(p,xn(m)),g=_n(m).dir,_=on(p,g),v=Qt(Math.max(0,on(p,p)-_*_));return{...En(ln(pn(m),sn(h))),km:Qt(on(h,h)),sunlit:_>0||v>tn}}function Pn(e,t,n=24){let r=t=>{let n=Nn(e,t);return n.alt>10&&n.sunlit&&On(t).alt<-6?n.alt:0};for(let e=t;e<t+n*36e5;e+=6e4){if(!r(e))continue;let n=e;for(;n>t-9e5&&r(n-1e4);)n-=1e4;let i={from:n,to:e,top:e,alt:0};for(let e=n;r(e);e+=1e4){let t=r(e);t>i.alt&&Object.assign(i,{alt:t,top:e}),i.to=e}if(i.alt>15&&i.to-i.from>6e4)return i;e=i.to+6e4}return null}var Fn=e=>$t((e+198e5)/864e5)*864e5-198e5;function In(e){let t=Fn(e),n=(e,t)=>{let n=On(t).alt>-.833;for(let r=0;r<22;r++){let r=(e+t)/2;On(r).alt>-.833===n?t=r:e=r}return t},r=t+(12+(82.5-Jt.lon)/15)*36e5;return{rise:n(r-324e5,r),set:n(r,r+324e5)}}function Ln(e,t){let[n,r,i]=[Jt.lat*M,e*M,(t-Jt.lon)*M],a=N((r-n)/2)**2+P(n)*P(r)*N(i/2)**2,o=Xt(N(i)*P(r),P(n)*N(r)-N(n)*P(r)*P(i))/M;return{km:12742*Zt(Qt(a)),az:(o+360)%360}}var F=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},Rn={on:!1,k:0,az:180,alt:38,turn(e,t){this.az=(this.az+e+360)%360,this.alt=Math.max(4,Math.min(86,this.alt+t))}},zn=[],I={progress:0,stops:[],district:-1,ignition:0,cascade:0,cheer:0,hold:-1,milestone:0};function Bn(){I.progress=0,I.district=-1,I.ignition=0,I.milestone=0,I.hold=-1}var L={night:new w(`#06071a`),indigo:new w(`#0c0e2c`),haze:new w(`#2b2266`),hazeLow:new w(`#4a2f86`),facadeLow:new w(`#0b0f2e`),facadeHigh:new w(`#1d4472`),cyan:new w(`#3be8f7`),teal:new w(`#1fd1b9`),magenta:new w(`#ff3d9a`),violet:new w(`#8f6bff`),blue:new w(`#3d7bff`),aqua:new w(`#5cf2d6`),ice:new w(`#e9f1ff`),moon:new w(`#cfe6ff`),warm:new w(`#ff7a3c`),warmDeep:new w(`#e2531f`)},Vn=[L.cyan,L.teal,L.blue,L.aqua,L.violet,L.magenta],R={roofY:64,center:new T(0,0,22),size:34,standAt:new T(2,64,6.4),podAt:new T(5.55,64,-.12)},Hn={x0:-17,x1:17,z0:1.5,z1:39,gate:[5,6.6]},z={center:new T(0,0,-1150),height:720,radius:34,crown:new T(0,722,-1150),bridgeY:470,bridgeTo:new T(190,0,-1150)},Un=new T(R.standAt.x+.3,R.standAt.y+2.3,R.standAt.z+8.5),B={position:new T(-215,150,-640),size:88,plinthHeight:150,corridor:{x0:-580,x1:170,z0:-625,z1:-10},sightY:163},Wn=e=>e<1?Math.min(42/e**.6,76):42;function Gn(e){let t=D.radToDeg(2*Math.atan(Math.tan(D.degToRad(Wn(e)/2))*e));return D.clamp((t-5)/46,.62,1)}var Kn=e=>B.plinthHeight-4+(1-e)*26,qn=[{x:130,z:-990,y:140,r:75},{x:150,z:-1e3,y:480,r:60},{x:-575,z:-328,y:360,r:55},{x:420,z:-520,y:440,r:55},{x:260,z:-820,y:620,r:55}],Jn=[0,1,2,3,4,5].map(e=>{let t=e/6*Math.PI*2+Math.PI*.08;return new T(z.center.x+Math.cos(t)*470,0,z.center.z+Math.sin(t)*470)}),Yn=6.9,Xn={x:320,z0:-40,z1:-560},Zn={x:320,half:24,z0:-229,z1:-780,y:42,from:-240,to:-520,hosts:[{side:-1,z:-415,h:118},{side:1,z:-495,h:142},{side:-1,z:-575,h:164},{side:1,z:-655,h:190}],screen:{front:42,side:18,h:28,y:33}},V={x:40,square:{x0:11,x1:69,z0:-331,z1:-469},front:{x0:12,x1:68,z:-428},flyBy:new T(86,25,-303)},Qn={eye:new T(-900,200,-100),target:new T(-631.7,110,-382.8),plots:[{x:-640,z:-360,roof:139,w:60},{x:-640,z:-280,roof:137,w:56},{x:-640,z:-200,roof:143,w:52}]},$n={step:80,block:58},H={figurePos:new T().copy(R.standAt),figureYaw:0,figureWalk:0,figureVisible:!0,podPos:new T().copy(R.podAt),podVisible:!0,podYaw:NaN,districtTarget:-1,districtAmt:0,floorsLitY:-1,rain:1,f:0},er=NaN,tr=R.podAt,nr=[tr.x,tr.y,tr.z],rr=R.standAt,ir=z.center.x+z.radius+(z.bridgeTo.x-z.center.x-z.radius-25)/2,U=new T(ir,z.bridgeY+2.08,z.center.z),ar=new T(ir+5.4,U.y,U.z+18.4),or={middle:new T(z.center.x,z.height+4,z.center.z),radius:z.radius*.95},sr=new T(2,or.middle.y,z.center.z+31.2),cr=[ir-5.6,U.y+.02,U.z-5.2],lr=Zn,ur=[{anchor:`top`,pos:Un.toArray(),target:[-124,84,-560],pod:nr,par:.1,portrait:{pos:[rr.x+1.6,rr.y+1.7,rr.z+9],target:[-206,-33,-640]}},{anchor:`intro`,pos:[70,150,200],target:[-60,60,-640],pod:nr,par:3,portrait:{pos:[40,150,250],target:[-150,90,-640]}},{anchor:`intro`,frac:.5,pos:[24,72,34],target:[8,65,6],pod:nr,par:.8,portrait:{pos:[20,74,44]}},{anchor:`intro`,frac:.9,pos:V.flyBy.toArray(),target:[34,16,-428],pod:[64.5,23.5,-331],par:.8},{anchor:`why`,pos:[lr.x+2,lr.y,lr.from],target:[lr.x,lr.y-7,lr.from-180],pod:[lr.x+6,lr.y-3,lr.from-12],par:.8},{anchor:`why`,frac:.9,pos:[lr.x+2,lr.y+5,lr.to],target:[lr.x,lr.y,lr.to-180],pod:[lr.x+6,lr.y+2,lr.to-12],par:.8},{anchor:`tracks`,pos:[330,760,-330],target:[-120,120,-1150],pod:[220,520,-760],par:8,portrait:{pos:[260,1500,-180],target:[0,60,-1150]}},{anchor:`timeline`,pos:[130,150,-990],target:[50,196,-1110],pod:[0,160,-1102],par:2,portrait:{pos:[60,140,-930],target:[4,210,-1110]}},{anchor:`timeline`,frac:.88,pos:[130,540,-990],target:[50,586,-1110],pod:[0,560,-1114],par:2,portrait:{pos:[60,530,-930],target:[4,600,-1110]}},{anchor:`rewards`,pos:[ir+8,U.y+2.5,U.z+28.4],target:[ir+11.2,U.y+3.4,U.z-11.6],pod:cr,par:.35,portrait:{pos:[ir+2,U.y+3,U.z+33],target:[ir+1,U.y-1.5,U.z-14]}},{anchor:`judges`,pos:[260,640,-820],target:[0,520,-1150],pod:cr,par:4},{anchor:`partners`,pos:Qn.eye.toArray(),target:Qn.target.toArray(),pod:cr,par:5},{anchor:`more`,pos:[420,460,-520],target:[0,380,-1150],pod:cr,par:5},{anchor:`register`,pos:[sr.x-.6,sr.y+5.5,sr.z-6.5],target:[-148,477,-560],pod:cr,par:.12,portrait:{pos:[sr.x-.5,sr.y+4.6,sr.z-10],target:[10,560,-560]}},{anchor:`faq`,pos:[300,820,-760],target:[0,660,-1150],pod:cr,par:4},{anchor:`footer`,pos:[1240,518,740],target:[0,128,-1150],pod:cr,par:10,portrait:{pos:[700,560,900]}}],dr=new S(ur.map(e=>new T(...e.pos)),!1,`centripetal`).getPoints(150),fr=ur.map(e=>({id:e.anchor,frac:e.frac??0})),pr=ur.findIndex(e=>e.anchor===`register`),mr=e=>e*e*(3-2*e),hr=(e,t,n,r)=>D.lerp(e,t,1-Math.exp(-n*r)),gr=(e,t)=>Math.atan2(-(t.x-e.x),-(t.z-e.z)),_r=new T(R.podAt.x+.12,R.roofY,R.podAt.z+.95),vr=[rr.x-.8,rr.y+1.7,rr.z+1.6];function yr({reduced:e}){let t=pe(e=>e.camera),n=pe(e=>e.size),r=n.width/Math.max(1,n.height),i=r<.82,a=(0,j.useMemo)(()=>{let e=(e,t)=>new T(...i&&e.portrait?.[t]||e[t]),t=ur.map(t=>e(t,`target`));if(i){let n=e(ur[0],`pos`),i=Gn(r),a=new T(B.position.x+9,Kn(i)+i*44,B.position.z),o=Math.hypot(a.x-n.x,a.z-n.z),s=D.degToRad(Wn(r)/2),c=Math.atan2(a.y-n.y,o)-Math.atan(.5*Math.tan(s));t[0].set(a.x,n.y+o*Math.tan(c),a.z)}return{pos:new S(ur.map(t=>e(t,`pos`)),!1,`centripetal`),tgt:new S(t,!1,`centripetal`),pod:new S(ur.map(e=>new T(...e.pod)),!1,`centripetal`)}},[i,r]);(0,j.useEffect)(()=>{t.fov=Wn(r),t.far=6500,t.updateProjectionMatrix()},[r,t]);let o=(0,j.useRef)({u:-1,px:0,py:0,wide:!1,held:!1}),s=(0,j.useMemo)(()=>({p:new T,t:new T,from:new T(...vr),dir:new T,right:new T,up:new T,a:new T}),[]);ye((n,c)=>{let l=Math.min(c,.2),u=ur.length,d=I.stops.length===u?I.stops:ur.map((e,t)=>t/(u-1)),f=D.clamp(I.progress,0,1),p=0;for(;p<u-2&&f>d[p+1];)p++;let m=D.clamp((f-d[p])/Math.max(1e-5,d[p+1]-d[p]),0,1),h=D.lerp(m,mr(m),.55),g=(p+h)/(u-1),_=o.current;_.u=_.u<0?g:hr(_.u,g,e?9:2.3,l);let v=I.hold>=0?I.hold:er;v>=0?_.u=v/(u-1):o.current.held&&(_.u=g),o.current.held=v>=0;let y=_.u*(u-1);H.f=y;let b=Math.min(u-2,Math.floor(y)),x=mr(y-b);a.pos.getPoint(_.u,s.p),a.tgt.getPoint(_.u,s.t),I.ignition<1&&s.p.lerpVectors(s.from,s.p,mr(I.ignition)),_.px=hr(_.px,e?0:rt.x,2,l),_.py=hr(_.py,e?0:rt.y,2,l);let S=D.lerp(ur[b].par??2,ur[b+1].par??2,x)*(i?.4:1);if(s.dir.subVectors(s.t,s.p).normalize(),s.right.crossVectors(s.dir,xe.DEFAULT_UP).normalize(),s.up.crossVectors(s.right,s.dir).normalize(),s.p.addScaledVector(s.right,_.px*S*(1-Rn.k)).addScaledVector(s.up,_.py*S*.5*(1-Rn.k)),t.position.copy(s.p),Rn.k=hr(Rn.k,+!!Rn.on,e?20:2.6,l),Rn.k>.002){let e=mr(Rn.k);s.a.set(...Dn(Rn.az,Rn.alt));let[n,i]=[Math.atan2(s.dir.z,s.dir.x),Math.asin(s.dir.y)],a=Math.atan2(s.a.z,s.a.x)-n;a=Math.atan2(Math.sin(a),Math.cos(a));let[c,l]=[n+a*e,i+(Math.asin(s.a.y)-i)*e];s.t.set(Math.cos(c)*Math.cos(l),Math.sin(l),Math.sin(c)*Math.cos(l)).multiplyScalar(100).add(s.p),o.current.wide=!0,t.fov=D.lerp(Wn(r),r<1?78:64,e),t.updateProjectionMatrix()}else o.current.wide&&(o.current.wide=!1,Rn.k=0,t.fov=Wn(r),t.updateProjectionMatrix());t.lookAt(s.t);let C=D.lerp(ur[b].roll??0,ur[b+1].roll??0,x);C&&t.rotateZ(C);let w=y<2.4||Math.abs(y-pr)<.45?.2:.8;t.near!==w&&(t.near=w,t.updateProjectionMatrix()),a.pod.getPoint(_.u,H.podPos);let T=D.smoothstep(y,3.45,3.95)*(1-D.smoothstep(y,5,5.3));if(T>0&&(s.a.copy(s.p).addScaledVector(s.dir,i?15:11.5).addScaledVector(s.right,i?.6:2.7).addScaledVector(s.up,i?1.4:-2.6),H.podPos.lerp(s.a,T)),H.podYaw=T>.6?Math.atan2(s.dir.x,s.dir.z):NaN,H.podVisible=y<9.7,y<1.25)H.figurePos.copy(R.standAt),H.figureYaw=hr(H.figureYaw,0,6,l),H.figureWalk=hr(H.figureWalk,0,8,l),H.figureVisible=!0;else if(y<2){let e=mr(D.clamp((y-1.25)/.7,0,1));H.figurePos.lerpVectors(R.standAt,_r,e),H.figureYaw=hr(H.figureYaw,gr(R.standAt,_r),6,l),H.figureWalk=hr(H.figureWalk,+(e>.02&&e<.98),6,l),H.figureVisible=e<.985}else y<8.3?H.figureVisible=!1:y<9.75?(H.figurePos.copy(ar),H.figureYaw=.16,H.figureWalk=0,H.figureVisible=!0):(H.figurePos.copy(sr),H.figureYaw=Math.PI,H.figureWalk=0,H.figureVisible=!0);I.district>=0&&(H.districtTarget=I.district),H.districtAmt=hr(H.districtAmt,+(I.district>=0),5,l),H.floorsLitY=y>6.6&&y<8.95?H.podPos.y+12:-1,H.rain=e?0:D.clamp(1-y/1.2,0,1),s.a.set(0,0,0)})}var br=(e,t)=>Math.sqrt(e*e+t*t),xr=(e,t,n)=>Math.atan2(t-e.x,e.z-n);function Sr(e,t,n,r,i=2){let a=xr(e,...t),o=xr(e,...n),[s,c]=a<o?[a,o]:[o,a],l=Math.max(Math.hypot(t[0]-e.x,t[1]-e.z),Math.hypot(n[0]-e.x,n[1]-e.z));return t=>{let n=br(t.w,t.d)/2,a=br(t.x-e.x,t.z-e.z);if(a-n>l||a<1)return 1/0;let o=Math.asin(Math.min(1,n/a)),u=xr(e,t.x,t.z);if(u<s-o||u>c+o)return 1/0;let d=Math.min(1,Math.max(0,(e.y>r?a+n:a-n)/l));return e.y+(r-e.y)*d-i}}function Cr(e,t,n,r){let i=Math.ceil(e.distanceTo(t)/8),a=Array.from({length:i+1},(n,r)=>e.clone().lerp(t,r/i));return e=>{let t=1/0;for(let i of a)Math.abs(i.x-e.x)<e.w/2+n&&Math.abs(i.z-e.z)<e.d/2+n&&(t=Math.min(t,i.y-r));return t}}var wr=(e,t)=>Math.min(e.x+e.w/2,t.x1)-Math.max(e.x-e.w/2,t.x0)>1&&Math.min(e.z+e.d/2,t.z1)-Math.max(e.z-e.d/2,t.z0)>1;function Tr(e){let t=Zn,n=[],r=[],i=[{x0:V.square.x0-1,x1:V.square.x1+1,z0:V.square.z1-1,z1:V.square.z0+1}];t.hosts.forEach((e,a)=>{let o=t.x+e.side*(t.half+24),s=e.z-25;i.push({x0:o-30,x1:o+30,z0:s-29,z1:s+29}),r.push({x:o,z:s,w:48,d:50,h:e.h,rot:0,district:-1,seed:.17+a*.21,style:a%2?0:1,led:.55});let{front:c,side:l,h:u,y:d}=t.screen;n.push({kind:`avenue`,index:a,position:new T(o-e.side*((48-c)/2+.6),d,e.z),rotY:0,w:c,h:u,wrap:{side:-e.side,length:l},roofY:0})});let a=Qn.eye,o=[];Qn.plots.forEach((e,t)=>{i.push({x0:e.x-29,x1:e.x+29,z0:e.z-29,z1:e.z+29}),r.push({x:e.x,z:e.z,w:54,d:54,h:e.roof,rot:0,district:-1,seed:.29+t*.23,style:[1,0,1][t%3],led:.55});let s=Math.atan2(a.x-e.x,a.z-e.z),c=new T(e.x,e.roof+6,e.z);n.push({kind:`partner`,index:t,position:c,rotY:s,w:e.w,h:e.w/2,roofY:e.roof});let l=Math.cos(s)*e.w/2,u=-Math.sin(s)*e.w/2;o.push(Sr(a,[e.x-l,e.z-u],[e.x+l,e.z+u],e.roof-12))}),o.push(Sr(a,[B.position.x-225,B.position.z],[B.position.x+225,B.position.z],B.position.y-4)),o.push(e=>br(e.x-a.x,e.z-a.z)<75?a.y-60:1/0);let{front:s,flyBy:c}=V;o.push(Sr(Un,[s.x0,s.z],[s.x1,s.z],1.5,1)),o.push(Sr(c,[s.x0-4,s.z],[s.x1+4,s.z],.5,1)),o.push(Cr(new T(24,72,34),c,9,16)),o.push(Cr(c,new T(t.x+2,t.y,t.from),7,12));let l=e=>{if(e.z>t.z0+6||e.z<t.z1)return!1;let n=Math.sign(e.x-t.x);if(Math.abs(e.x-t.x)>84)return!1;let r=Math.min(...t.hosts.filter(e=>e.side===n).map(e=>e.z));return e.z>r};for(let t of e)Math.abs(t.x-V.x)<2&&Math.abs(t.z+520)<2&&Object.assign(t,{seed:.62,style:1});let u=new Map,d=e=>`${e.x},${e.z}`;for(let t of e)u.set(d(t),Math.max(u.get(d(t))??0,t.w));return{towers:[...e.flatMap(e=>{let n=e.w<u.get(d(e));if(i.some(t=>wr(e,t)))return[];let r={...e};if(r.z<t.z0+6&&r.z>t.z1&&Math.abs(r.x-t.x)<t.half+r.w/2){let e=Math.sign(r.x-t.x)||1,i=r.x+e*r.w/2,a=t.x+e*t.half;if(r.w=(i-a)*e,n||r.w<11)return[];r.x=(i+a)/2,r.rot=0}let a=Math.min(...o.map(e=>e(r)));if(l(r)&&(a=Math.min(a,13+11*(r.seed*37.7%1))),r.h<=a)return[r];if(n||a<9)return[];let s=a<40;return[{...r,h:a,led:0,style:s?r.seed*61.7%1<.6?2:3:r.style}]}),...r],screens:n}}function Er(e,t,n,r){let i=t.x-Math.sin(n)*1.5,a=t.z-Math.cos(n)*1.5;return e.some(e=>e.h>r+1&&Math.abs(i-e.x)<e.w/2&&Math.abs(a-e.z)<e.d/2)}var Dr={w:70,h:26.5},Or=[{id:`skillful`,x:-293.5,y:138,rotY:.91,tone:`#9a4dff`,tower:{x:-282,z:-360,w:58,d:58,h:116,rot:0,district:-1,seed:.37,style:0,led:0}},{id:`osen`,x:116.6,y:146,rotY:-.47,tone:`#2cc4f2`,tower:{x:120,z:-440,w:58,d:54,h:126,rot:0,district:-1,seed:.62,style:1,led:0}}];function kr(e,t,n){let r=n*61.7%1,i=n*173.3%1,a=n*397.1%1,o;o=e<52?r<.52?2:r<.86?3:1:e<130?r<.3?2:r<.5?3:+(r<.8):r<.4?0:r<.66?1:r<.8?4:r<.9?2:3,t<420&&o===3&&(o=0);let s=o===4?.9:e<40?i*.56:i*(.6+.3*a);return{style:o,led:s}}var Ar=(e,t,n)=>Math.hypot(e-n.x,t-n.z),jr=e=>Math.atan2(e.x-Un.x,Un.z-e.z);function Mr(e){let t=new Map;for(let{tower:n}of Or){let r=Ar(n.x,n.z,Un),i=Math.atan((Dr.w/2+5)/r),a=(n.h-15-Un.y)/r;for(let o of e){if(Math.abs(o.x-n.x)<$n.step/2&&Math.abs(o.z-n.z)<$n.step/2){t.set(o,0);continue}let e=Math.hypot(o.w,o.d)/2,s=Ar(o.x,o.z,Un);if(s>r||Math.abs(jr(o)-jr(n))>i+Math.asin(Math.min(1,e/s)))continue;let c=Un.y+a*(s-e);o.h>c&&t.set(o,Math.min(c,t.get(o)??c))}}for(let n of t.keys())e.some(e=>e.x===n.x&&e.z===n.z&&e.w>n.w)&&t.set(n,0);return{towers:[...e.flatMap(e=>{let n=t.get(e);return n===void 0?[e]:n?[{...e,h:n}]:[]}),...Or.map(e=>e.tower)],stands:(e,n)=>![...t].some(([t,r])=>Math.abs(e.x-t.x)<t.w/2+1&&Math.abs(e.z-t.z)<t.d/2+1&&n>r),roofs:Or.map(({id:e,x:t,y:n,rotY:r,tone:i,tower:a})=>({id:e,position:new T(t,n,a.z),rotY:r,roofY:a.h,tone:new w(i)}))}}function Nr(e){let t=gt(2027),n=[],r=900+900*e,{step:i,block:a}=$n;for(let e=-22;e<=22;e++)for(let o=-40;o<=10;o++){let s=e*i+i/2,c=o*i+i/2,l=Ar(s,c,z.center);if(l>r&&c<200)continue;let u=Ar(s,c,R.center);if(u>900&&c>0||u<46||l<190||Jn.some(e=>Ar(s,c,e)<78)||Ar(s,c,z.bridgeTo)<50||s>B.position.x-330&&s<B.position.x+330&&c>B.position.z-50&&c<B.position.z+30)continue;let d=t()<.45?1:t()<.6?2:4,f=d===1?[[0,0,1,1]]:d===2?t()<.5?[[-.25,0,.5,1],[.25,0,.5,1]]:[[0,-.25,1,.5],[0,.25,1,.5]]:[[-.25,-.25,.5,.5],[.25,-.25,.5,.5],[-.25,.25,.5,.5],[.25,.25,.5,.5]];for(let[e,r,i,o]of f){let l=s+e*a,u=c+r*a,d=a*i*(.62+t()*.32),f=a*o*(.62+t()*.32),p=Ar(l,u,z.center),m=22+t()**2.1*150;m+=360*Math.exp(-((p/520)**2))*(.45+t()*.7),t()<.035&&(m+=180+t()*220);let h=Ar(l,u,R.center);h<300&&u-f/2<Un.z+4?m=12+t()*(h<160?34:48):h<220&&(m=26+t()*90);let g=B.corridor,_=(Un.z-(u+f/2))/(Un.z-B.position.z),v=l>g.x0&&l<g.x1&&u>g.z0&&u<g.z1?Un.y+(B.sightY-Un.y)*_*(.84+.16*Math.abs(Math.sin(l*12.9898+u*78.233)*43758.5453%1)):1/0;if(m=Math.min(m,v),qn.some(e=>Ar(l,u,e)<e.r&&m>e.y-20)||Math.abs(l-Xn.x)<26&&u<0&&u>Xn.z1-60)continue;let y=-1,b=330;Jn.forEach((e,t)=>{let n=Ar(l,u,e);n<b&&(b=n,y=t)});let x=t()<.12?(t()-.5)*.5:0,S=t(),C=kr(m,p,S);if(n.push({x:l,z:u,w:d,d:f,h:m,rot:x,district:y,seed:S,...C}),m>110&&t()<.42){let e=.5+t()*.2,r=Math.min(m+18+t()*m*.35,v),i=t();r>m+8&&n.push({x:l,z:u,w:d*e,d:f*e,h:r,rot:x,district:y,seed:i,style:C.style,led:C.led})}}}let o=e=>{let t=new Map(e.map(e=>[e,Ar(e.x,e.z,R.center)]));return e.sort((e,n)=>t.get(e)-t.get(n))};o(n);let s=[],c=gt(91),l=Math.round(170*Math.max(.45,e));for(let e of n){if(s.length>=l)break;if(e.h<50||c()>.16)continue;let t=Math.floor(c()*3),n=c()<.45,r=n?Math.min(e.w,e.d)*.28:Math.min(e.w,e.d)*(.5+c()*.3),i=n?e.h*(.18+c()*.2):6+c()*14,a=e.h*(.35+c()*.45),o=.6,u=t===0?new T(e.x,a,e.z+e.d/2+o):t===1?new T(e.x-e.w/2-o,a,e.z):new T(e.x+e.w/2+o,a,e.z);s.push({position:u,rotY:t===0?0:t===1?-Math.PI/2:Math.PI/2,w:r,h:i,seed:c(),color:Math.floor(c()*4)})}let u=n.filter(e=>e.h>210).map(e=>new T(e.x,e.h+3,e.z)),d=Mr(n),{towers:f,screens:p}=Tr(d.towers);return{towers:o(f),signs:s.filter(e=>d.stands(e.position,e.position.y+e.h/2)&&Er(f,e.position,e.rotY,e.position.y+e.h/2)),beacons:u.filter(e=>d.stands(e,e.y)&&f.some(t=>t.x===e.x&&t.z===e.z&&Math.abs(t.h+3-e.y)<1)),screens:p,partnerRoofs:d.roofs}}var Pr={min:new T(-960,-16,-1980),size:new T(1920,640,2304),dims:[60,20,72]},W={uAir:{value:new u(.0016,130,3e-4,0)},uAirLow:{value:new w(.052,.047,.098)},uAirHigh:{value:new w(.014,.019,.052)},uAirWest:{value:new w(.27,.13,.25)},uVol:{value:(()=>{let e=new _e(new Uint16Array(4),1,1,1);return e.type=i,e.format=Oe,e.needsUpdate=!0,e})()},uVolMin:{value:Pr.min},uVolInv:{value:new T(1,1,1).divide(Pr.size)},uGlow:{value:1},uAirTime:{value:0},uNight:{value:1},uSunAt:{value:new T(0,-1,0)},uSunFlat:{value:new Me(0,-1)},uKeyAt:{value:new T(0,1,0)},uKeyCol:{value:new w(0,0,0)},uDayNear:{value:[new w(0,0,0),new w(0,0,0),new w(0,0,0)]},uSunMap:{value:(()=>{let e=new _(1,1);return e.compareFunction=515,e})()},uSunCity:{value:new re().makeScale(0,0,0)},uSunNear:{value:new re().makeScale(0,0,0)},uSunGrain:{value:new Me(.05,1)}},Fr=`
uniform vec4 uAir;
uniform vec3 uAirLow;
uniform vec3 uAirHigh;
uniform vec3 uAirWest;
uniform highp sampler3D uVol;
uniform vec3 uVolMin;
uniform vec3 uVolInv;
uniform float uGlow;
uniform float uAirTime;
uniform float uNight;
uniform vec3 uSunAt;
uniform vec2 uSunFlat;
uniform vec3 uKeyAt;
uniform vec3 uKeyCol;
uniform vec3 uDayNear[3];
uniform highp sampler2DShadow uSunMap;
uniform mat4 uSunCity;
uniform mat4 uSunNear;
uniform vec2 uSunGrain;
// 1 where the sun (or the moon) reaches a point, 0 in shadow. n: which way the surface faces (it must not shade itself), o: a nudge in shadow-map pixels.
float sunReaches(vec3 p, vec3 n, vec2 o) {
  vec2 px = 1.0 / vec2(textureSize(uSunMap, 0));
  vec4 q = uSunNear * vec4(p + n * uSunGrain.x * 2.0, 1.0);
  vec2 e = min(q.xy, 1.0 - q.xy);
  if (q.w > 0.5 && min(e.x, e.y) > 0.012 && q.z > 0.0 && q.z < 1.0) return textureLod(uSunMap, vec3(vec2(0.5 + q.x * 0.5, q.y) + o * px, q.z), 0.0);
  q = uSunCity * vec4(p + n * uSunGrain.y * 1.8, 1.0);
  e = min(q.xy, 1.0 - q.xy);
  if (q.w > 0.5 && min(e.x, e.y) > 0.004 && q.z > 0.0 && q.z < 1.0) return textureLod(uSunMap, vec3(vec2(q.x * 0.5, q.y) + o * px, q.z), 0.0);
  return 1.0;
}
// The day in the air, looking along rd: brighter and warmer towards the sun.
vec3 airDay(vec3 rd) {
  float c = dot(rd.xz, uSunFlat) / max(length(rd.xz), 1e-3);
  return c > 0.0 ? mix(uDayNear[1], uDayNear[0], pow(c, 9.0)) : mix(uDayNear[1], uDayNear[2], c * c);
}
// Light arriving at a point from the signs around it (rgb irradiance).
vec3 volumeAt(vec3 p) {
  vec3 q = (p - uVolMin) * uVolInv;
  vec3 e = smoothstep(vec3(0.0), vec3(0.06), q) * smoothstep(vec3(1.0), vec3(0.94), q);
  return textureLod(uVol, q, 0.0).rgb * (e.x * e.z * e.y) * uGlow;
}
// Optical depth of a straight path: exponential mist plus a thin constant part.
float airTau(float y0, float dy, float s) {
  float k = dy / uAir.y;
  float e = abs(k * s) < 1e-3 ? s : (1.0 - exp(-k * s)) / k;
  return uAir.x * exp(-max(y0, -20.0) / uAir.y) * e + uAir.z * s;
}
float airClear(vec3 ro, vec3 rd, float s) { return exp(-airTau(ro.y, rd.y, s)); }
// Light the mist gives off at a point, seen along rd: skylight, afterglow in the west, and the city itself.
vec3 airSource(vec3 p, vec3 rd) {
  float h = clamp(p.y / 420.0, 0.0, 1.0);
  vec3 s = mix(uAirLow, uAirHigh, sqrt(h));
  float west = max(-rd.z, 0.0);
  s += uAirWest * (0.10 + 0.5 * pow(west, 6.0)) * exp(-max(p.y, 0.0) / 190.0) * exp(-abs(rd.y) * 5.0);
  s *= uNight;
  // The streets glow from below.
  s += vec3(0.17, 0.13, 0.125) * exp(-max(p.y, 0.0) / 34.0) * uGlow;
  s += volumeAt(p) * 0.17;
  return s;
}
// The day's share of it: half comes from the whole sky, half straight from the sun (so it is missing in shadow).
vec3 airSunny(vec3 rd, float open_) { return airDay(rd) * (0.42 + 0.58 * open_); }
// Last step of every material. Also stops the odd broken pixel, which a blurred mirror image would smear into a blot.
vec3 airInline(vec3 col, vec3 wp, vec3 eye) {
  col = min(max(col, vec3(0.0)), vec3(2000.0));
  if (uAir.w < 0.5) return col;
  vec3 v = wp - eye;
  float d = length(v);
  vec3 rd = v / max(d, 1e-3);
  float T = airClear(eye, rd, min(d, 4200.0));
  vec3 mid = eye + rd * min(d, 1500.0) * 0.72;
  return col * T + (airSource(mid, rd) + airSunny(rd, 0.8)) * (1.0 - T);
}
`;function Ir(e){let[t,n,r]=Pr.dims,a=new T(Pr.size.x/t,Pr.size.y/n,Pr.size.z/r),o=new Float32Array(t*n*r*3);for(let i of e){let e=(i.x-Pr.min.x)/a.x-.5,s=(i.y-Pr.min.y)/a.y-.5,c=(i.z-Pr.min.z)/a.z-.5,l=i.reach/a.x,u=i.reach/a.y,d=i.reach/a.z,f=Math.max(i.soft??0,13)**2,p=i.reach*i.reach;for(let m=Math.max(0,Math.ceil(c-d));m<=Math.min(r-1,Math.floor(c+d));m++){let r=(m-c)*a.z;for(let c=Math.max(0,Math.ceil(s-u));c<=Math.min(n-1,Math.floor(s+u));c++){let u=(c-s)*a.y;for(let s=Math.max(0,Math.ceil(e-l));s<=Math.min(t-1,Math.floor(e+l));s++){let l=(s-e)*a.x,d=l*l+u*u+r*r;if(d>p)continue;let h=1-d/p,g=h*h/(d+f),_=(s+t*(c+n*m))*3;o[_]+=i.r*g,o[_+1]+=i.g*g,o[_+2]+=i.b*g}}}}let s=new Uint16Array(t*n*r*4);for(let e=0,i=t*n*r;e<i;e++)s[e*4]=ge.toHalfFloat(Math.min(o[e*3],200)),s[e*4+1]=ge.toHalfFloat(Math.min(o[e*3+1],200)),s[e*4+2]=ge.toHalfFloat(Math.min(o[e*3+2],200)),s[e*4+3]=ge.toHalfFloat(1);let c=new _e(s,t,n,r);return c.type=i,c.format=Oe,c.minFilter=we,c.magFilter=we,c.wrapS=c.wrapT=c.wrapR=je,c.unpackAlignment=1,c.needsUpdate=!0,c}var Lr=new Set,Rr={ready:!1,needs(e){let t=e.then(()=>void Lr.delete(t),()=>void Lr.delete(t));return Lr.add(t),e},async everything(e){let t=performance.now()+e;for(;Lr.size&&performance.now()<t;)await Promise.race([Promise.all(Lr),new Promise(e=>setTimeout(e,120))])}},zr=e=>e.info.programs??[];async function Br(e,t=()=>!1){let n=new Set;for(;!t();){let t=e().filter(e=>!n.has(e));if(!t.length)return;let r=t.find(e=>e.isReady());r&&(r.getUniforms(),n.add(r)),await new Promise(e=>setTimeout(e,r?0:24))}}var Vr=e=>e.extensions.has(`KHR_parallel_shader_compile`),Hr=Promise.resolve();function Ur(e,t,n,r,i=()=>!1){let a=[];t.traverse(e=>void(e.material&&a.push([e,e.material])));let o=e.toneMapping;return async()=>{for(let[s,c]of a){if(i())return;let a=new Set(zr(e)),l=performance.now(),u={target:e.getRenderTarget(),tone:e.toneMapping,material:s.material};e.setRenderTarget(r),e.toneMapping=o,s.material=c,e.compile(s,n,t),s.material=u.material,e.toneMapping=u.tone,e.setRenderTarget(u.target);let d=zr(e).filter(e=>!a.has(e));d.length&&(d.forEach(e=>e.getUniforms()),await new Promise(e=>setTimeout(e,Math.min(400,Math.max(30,performance.now()-l)))))}}}function Wr(e,t,n,r,i){if(!Vr(e)){let a=Hr=Hr.then(Ur(e,t,n,r,i)).catch(()=>{});return()=>a}let a=new Set(zr(e)),o=e.getRenderTarget();e.setRenderTarget(r),e.compile(t,n),e.setRenderTarget(o),e.getContext().flush();let s=zr(e).filter(e=>!a.has(e));return()=>Br(()=>s,i)}var Gr=()=>Hr,Kr=e=>Br(()=>zr(e));function qr(e=[`position`,`normal`]){let t=new oe;for(let n of e)t.setAttribute(n,new k(new Float32Array(9),3));return t}var Jr=`
precision highp float;
precision highp int;
in vec2 vUv;
layout(location = 0) out vec4 outColor;
uniform sampler2D uNoise;
float hf(ivec2 p, int s) { return texelFetch(uNoise, (p + ivec2(s * 37, s * 101)) & 255, 0).b; }
int wrapi(int a, int n) { return ((a % n) + n) % n; }
// Value noise that repeats every 'per' cells.
float vn(vec2 p, ivec2 per, int s) {
  ivec2 i = ivec2(floor(p)); vec2 f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  ivec2 a = ivec2(wrapi(i.x, per.x), wrapi(i.y, per.y)), b = ivec2(wrapi(i.x + 1, per.x), wrapi(i.y + 1, per.y));
  return mix(mix(hf(a, s), hf(ivec2(b.x, a.y), s), f.x), mix(hf(ivec2(a.x, b.y), s), hf(b, s), f.x), f.y);
}
float fbm(vec2 uv, ivec2 per, int oct, int s) {
  float a = 0.5, t = 0.0, w = 0.0;
  for (int i = 0; i < oct; i++) { t += a * vn(uv * vec2(per), per, s + i); w += a; a *= 0.5; per *= 2; }
  return t / w;
}
// Distance to the nearest and second nearest feature point, wrapping; z: id of the cell.
vec3 cells(vec2 uv, ivec2 per, int s, float jitter) {
  vec2 p = uv * vec2(per); ivec2 i = ivec2(floor(p)); vec2 f = fract(p);
  float d1 = 9.0, d2 = 9.0, id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    ivec2 c = ivec2(wrapi(i.x + x, per.x), wrapi(i.y + y, per.y));
    vec2 o = vec2(float(x), float(y)) + 0.5 + (vec2(hf(c, s), hf(c, s + 1)) - 0.5) * jitter - f;
    float d = dot(o, o);
    if (d < d1) { d2 = d1; d1 = d; id = hf(c, s + 2); } else if (d < d2) d2 = d;
  }
  return vec3(sqrt(d1), sqrt(d2), id);
}
`,Yr=`
in vec3 position; out vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }
`,Xr=e=>new le({glslVersion:x,vertexShader:Yr,fragmentShader:Jr+e,uniforms:{uNoise:ti.uNoise},depthTest:!1,depthWrite:!1});function Zr(e,t,n,r){let i=new c(t,t,{depthBuffer:!1,generateMipmaps:!0,minFilter:m,magFilter:we,wrapS:be,wrapT:be,anisotropy:Math.min(r,e.capabilities.getMaxAnisotropy())}),a=new oe;a.setAttribute(`position`,new k(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let o=Xr(n),s=new b(a,o);s.frustumCulled=!1;let l=new fe;l.add(s);let u=new Te(-1,1,1,-1,0,1),d=!1,f=Wr(e,l,u,i,()=>d),p=()=>{a.dispose(),o.dispose()},h=f().then(()=>{if(d)return;let t=e.getRenderTarget();e.setRenderTarget(i),e.render(l,u),e.setRenderTarget(t),p()});return{texture:i.texture,done:h,dispose(){d=!0,p(),i.dispose()}}}var Qr=`
void main() {
  vec2 uv = vUv;
  float warp = fbm(uv, ivec2(4, 3), 4, 11) - 0.5;
  float thin = fbm(vec2(uv.x + warp * 0.012, uv.y * 0.5 + warp * 0.1), ivec2(150, 4), 3, 23);
  float wide = fbm(vec2(uv.x + warp * 0.03, uv.y), ivec2(34, 3), 4, 31);
  float run = smoothstep(0.5, 0.78, thin) * 0.65 + smoothstep(0.52, 0.8, wide) * 0.6;
  float patches = fbm(uv + warp * 0.05, ivec2(5, 5), 6, 47);
  float grain = fbm(uv, ivec2(120, 120), 3, 61) * 0.6 + vn(uv * 512.0, ivec2(512), 71) * 0.4;
  float pud = fbm(uv + (vec2(fbm(uv, ivec2(6), 3, 83), fbm(uv, ivec2(6), 3, 89)) - 0.5) * 0.12, ivec2(7, 7), 5, 97);
  outColor = vec4(clamp(run, 0.0, 1.0), patches, grain, pud);
}
`,$r=`
float crack(vec2 uv, ivec2 per, int s, float w) {
  vec2 q = uv + (vec2(fbm(uv, ivec2(12), 4, s + 5), fbm(uv, ivec2(12), 4, s + 9)) - 0.5) * 0.075;
  vec3 c = cells(q, per, s, 0.95);
  float e = c.y - c.x;
  return 1.0 - smoothstep(0.0, w, e);
}
void main() {
  vec2 uv = vUv;
  float broad = fbm(uv, ivec2(3), 5, 101);
  float mid = fbm(uv, ivec2(14), 5, 113);
  float fine = fbm(uv, ivec2(90), 4, 127);
  float grit = vn(uv * 700.0, ivec2(700), 131);
  // Trowel marks: long shallow arcs.
  float arc = fbm(vec2(uv.x * 1.0 + 0.05 * sin(uv.y * 6.2831853 * 3.0), uv.y), ivec2(5, 60), 3, 139);
  float pits = 1.0 - smoothstep(0.06, 0.2, cells(uv, ivec2(70), 151, 1.0).x);
  pits *= step(0.72, cells(uv, ivec2(70), 151, 1.0).z);
  float big = crack(uv, ivec2(3), 163, 0.022) * smoothstep(0.42, 0.62, fbm(uv, ivec2(5), 3, 167));
  float hair = crack(uv, ivec2(9), 173, 0.02) * smoothstep(0.5, 0.7, fbm(uv, ivec2(6), 3, 179));
  float cr = max(big, hair * 0.6);
  float h = 0.5 + (broad - 0.5) * 0.35 + (mid - 0.5) * 0.24 + (fine - 0.5) * 0.12 + (arc - 0.5) * 0.08 + (grit - 0.5) * 0.05 - pits * 0.12 - cr * 0.25;
  float tone = 0.5 + (mid - 0.5) * 0.5 + (fine - 0.5) * 0.35 + (grit - 0.5) * 0.18 - pits * 0.2;
  float damp = fbm(uv + (vec2(broad, mid) - 0.5) * 0.1, ivec2(4), 6, 191);
  outColor = vec4(clamp(h, 0.0, 1.0), clamp(tone, 0.0, 1.0), damp, cr);
}
`;function ei(){let e=e=>{let t=new Uint8Array(65536);for(let n=0;n<t.length;n++)e^=e<<13,e^=e>>>17,e^=e<<5,t[n]=e>>>11&255;return t},[t,r,i]=[e(625341585),e(461845907),e(1831565813)],a=new Uint8Array(262144);for(let e=0;e<256;e++)for(let n=0;n<256;n++){let o=e*256+n;a.set([t[o],t[(e+17&255)*256+(n+37&255)],r[o],i[o]],o*4)}let o=new n(a,256,256,Oe,C);return o.wrapS=o.wrapT=be,o.minFilter=o.magFilter=we,o.needsUpdate=!0,o}var ti={uNoise:{value:ei()},uGrime:{value:null},uConcrete:{value:null}},ni=()=>[$r,Qr].map(Xr);function ri(e,t){let n=Zr(e,t?512:1024,Qr,2),r=Zr(e,t?512:1024,$r,4);return ti.uGrime.value=n.texture,ti.uConcrete.value=r.texture,{done:Promise.all([n.done,r.done]),dispose(){n.dispose(),r.dispose()}}}var ii=`/assets/dela-gothic-one-latin-400-normal-AgyGD05y.woff2`,ai=`"Yugma Signs", "Dela Gothic One", "Arial Black", "Noto Sans", sans-serif`,oi;function si(){return oi??=new FontFace(`Yugma Signs`,`url(${ii}) format("woff2")`).load().then(e=>void document.fonts.add(e)).catch(()=>{}),oi}var ci=[`चाय`,`पोहा`,`जलेबी`,`कचौरी`,`समोसा`,`कुल्फी`,`रबड़ी`,`पान`,`गराडू`,`भुट्टे का कीस`,`साबूदाना खिचड़ी`,`दाल बाफला`,`मालपुआ`,`शिकंजी`,`दही बड़ा`,`नमकीन`,`मिठाई`,`खोपरा पैटिस`,`पानी पूरी`,`पाव भाजी`],li=[`किताबें`,`दवाई`,`फ़ोटो`,`साड़ी`,`चश्मे`,`घड़ी`,`चूड़ी`,`होटल`,`साइकिल`,`जूते`,`दर्ज़ी`,`इंदौर`],ui=`HOTEL.CAFE.BOOKS.PHOTO.PHARMACY.COFFEE.CINEMA.MUSIC.BAKERY.LAUNDRY.OPTICS.TAILOR.MOBILE.CYCLES.COMPUTERS.FLOWERS.TOYS.SWEETS.SALON.HARDWARE.STATIONERY.JEWELLERS.SAREES.24 HOURS.PRINTS.LASSI.DENTIST.CHEMIST.LIBRARY.GYM.PAINTS.TRAVELS`.split(`.`),di=`CHAI.POHA.JALEBI.KACHORI.SAMOSA.KULFI.RABDI.PAAN.GARADU.BHUTTE KA KEES.SABUDANA KHICHDI.DAL BAFLA.MALPUA.SHIKANJI.DAHI VADA.NAMKEEN.MITHAI.KHOPRA PATTIES.PANI PURI.PAV BHAJI.KITABEN.DAWAI.PHOTO.SAREE.CHASHME.GHADI.CHUDI.HOTEL.CYCLE.JOOTE.DARZI.INDORE`.split(`.`),fi=ci.length,pi=ci.length+li.length+ui.length,mi=4,hi=16,gi={w:256,h:64},_i=`"Nirmala UI", "Kohinoor Devanagari", "Noto Sans Devanagari", "Mukta", "Devanagari Sangam MN", Mangal, sans-serif`,vi=[ai,`"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`,`Impact, "Arial Narrow", "Roboto Condensed", sans-serif`,`Georgia, "Times New Roman", serif`],yi=new n(new Uint8Array(4),1,1);yi.needsUpdate=!0;var bi={uWords:{value:yi}};function xi(e){return e.font=`700 40px ${_i}`,Math.abs(e.measureText(`र`).width-e.measureText(`झ`).width)>2}var Si;function Ci(){return Si??=si().then(()=>{let e=document.createElement(`canvas`);e.width=mi*gi.w,e.height=hi*gi.h;let t=e.getContext(`2d`);if(!t)return;let n=xi(t);t.fillStyle=`#000`,t.fillRect(0,0,e.width,e.height),t.fillStyle=`#fff`,t.textAlign=`center`,t.textBaseline=`middle`,[...n?[...ci,...li]:di,...ui].forEach((e,r)=>{let i=n&&r<ci.length+li.length,a=vi[r%vi.length],o=i?46:50,s=()=>t.font=`700 ${o}px ${i?_i:a}`;s();let c=t.measureText(e).width;c>gi.w-16&&(o=Math.max(12,Math.floor(o*(gi.w-16)/c)),s()),t.fillText(e,(r%mi+.5)*gi.w,(Math.floor(r/mi)+.5)*gi.h+2)});let r=new Ne(e);r.format=Ce,r.flipY=!1,r.minFilter=m,r.magFilter=we,r.generateMipmaps=!0,r.anisotropy=4,bi.uWords.value=r}),Si}var wi=`
uniform sampler2D uWords;
// Lettering on a sign. q: metres from its middle, size: its width and height, id: which word, fw: metres per pixel. Gives ink, 0 to 1.
float wordAt(vec2 q, vec2 size, float id, vec2 fw) {
  float h = min(size.y * 1.15, size.x * 0.25);
  vec2 c = vec2(q.x / (4.0 * h), -q.y / h);
  if (abs(c.x) > 0.49 || abs(c.y) > 0.49) return 0.0;
  vec2 k = vec2(${(1/mi).toFixed(4)}, ${(1/hi).toFixed(4)});
  vec2 uv = (vec2(mod(id, ${mi.toFixed(1)}), floor(id / ${mi.toFixed(1)})) + 0.5 + c) * k;
  k /= vec2(4.0 * h, h);
  return textureGrad(uWords, uv, vec2(fw.x * k.x, 0.0), vec2(0.0, fw.y * k.y)).r;
}
`,Ti=()=>new s,Ei=()=>{let e=new n(new Uint16Array(4),1,1,Oe,i);return e.needsUpdate=!0,e},G={...W,...ti,...bi,uTime:{value:0},uIgnite:{value:1},uCascade:{value:0},uCascadeCenter:{value:z.center},uDistrict:{value:-1},uDistrictAmt:{value:0},uDistrictColors:{value:Vn},uCyan:{value:L.cyan},uMagenta:{value:L.magenta},uEnv:{value:Ti()},uEnvOn:{value:0},uSkyUp:{value:new w(.036,.046,.1)},uSkyWest:{value:new w(.115,.078,.155)},uSkyEast:{value:new w(.02,.024,.052)},uDayUp:{value:new w(0,0,0)},uDayDown:{value:new w(0,0,0)},uDayToward:{value:new w(0,0,0)},uDaySide:{value:new w(0,0,0)},uDayAway:{value:new w(0,0,0)},uSkyMap:{value:Ei()},uCloudShade:{value:new T(0,0,0)},uMains:{value:1},uAwake:{value:1},uWet:{value:1},uRain:{value:0},uEnvGain:{value:1},uBustle:{value:1},uStalls:{value:1},uBreeze:{value:new Me},uLeaf:{value:new w(1,1,1)},uBloom:{value:new u(0,0,0,0)},uTricolour:{value:0},uFine:{value:1}},Di=`
uniform sampler2D uNoise;
float h11(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h12(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h22(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
vec3 h32(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
// Soft noise, one texture read each (forge.ts).
float vnoise(vec2 p) {
  vec2 i = floor(p), f = p - i;
  return textureLod(uNoise, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0, 0.0).r;
}
float n3(vec3 p) {
  vec3 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f);
  vec2 s = textureLod(uNoise, (i.xy + vec2(37.0, 17.0) * i.z + f.xy + 0.5) / 256.0, 0.0).rg;
  return mix(s.x, s.y, f.z);
}
`,Oi=`
#ifndef HORIZON
#define HORIZON
uniform sampler2D uSkyMap;
// The daytime sky; up: how high to look, 0 at the horizon to 1 straight above (as the sine).
vec3 daySky(vec2 flat_, float up) {
  float across = acos(clamp(dot(flat_, uSunFlat) / max(length(flat_), 1e-3), -1.0, 1.0)) / 3.14159265;
  float rise = sqrt(asin(clamp(up, 0.0, 1.0)) / 1.5707963);
  vec2 size = vec2(textureSize(uSkyMap, 0));
  return textureLod(uSkyMap, (vec2(across, rise) * (size - 1.0) + 0.5) / size, 0.0).rgb;
}
vec3 horizonAt(vec3 d) {
  float west = 0.5 - 0.5 * d.z / max(length(d.xz), 1e-3);
  return mix(vec3(0.034, 0.024, 0.072), vec3(0.120, 0.052, 0.128), west * west) * uNight + daySky(d.xz, 0.022);
}
#endif
`,K=`
${Fr}
${Di}
${wi}
uniform float uTime;
uniform float uIgnite;
uniform float uCascade;
uniform vec3 uCascadeCenter;
uniform float uDistrict;
uniform float uDistrictAmt;
uniform vec3 uDistrictColors[6];
uniform vec3 uCyan;
uniform vec3 uMagenta;
uniform samplerCube uEnv;
uniform float uEnvOn;
uniform vec3 uSkyUp;
uniform vec3 uSkyWest;
uniform vec3 uSkyEast;
uniform float uFine;
uniform vec3 uDayUp;
uniform vec3 uDayDown;
uniform vec3 uDayToward;
uniform vec3 uDaySide;
uniform vec3 uDayAway;
uniform vec3 uCloudShade;
uniform float uMains;
uniform float uAwake;
uniform float uWet;
uniform float uRain;
uniform float uEnvGain;
uniform float uBustle;
uniform float uStalls;
uniform vec2 uBreeze;
uniform vec3 uLeaf;
uniform vec4 uBloom;
uniform float uTricolour;
uniform sampler2D uGrime;
uniform sampler2D uConcrete;
vec3 districtColor(float i) {
  if (i < 0.5) return uDistrictColors[0];
  if (i < 1.5) return uDistrictColors[1];
  if (i < 2.5) return uDistrictColors[2];
  if (i < 3.5) return uDistrictColors[3];
  if (i < 4.5) return uDistrictColors[4];
  return uDistrictColors[5];
}
// What colour the street below shines, drifting from block to block.
vec3 streetTint(vec2 xz) {
  float a = vnoise(xz * 0.0062 + 7.0), b = vnoise(xz * 0.0085 + 31.0);
  vec3 c = mix(vec3(0.72, 0.82, 1.0), vec3(1.0, 0.70, 0.46), smoothstep(0.52, 0.8, a));
  c = mix(c, vec3(0.42, 0.95, 1.05), smoothstep(0.62, 0.85, b) * 0.7);
  return mix(c, vec3(1.05, 0.36, 0.78), smoothstep(0.38, 0.14, b) * 0.7);
}
// (three.js defines "attribute" for vertex shaders only: there is no pixel to work on there.)
#ifndef attribute
// Shadow edge, softened by looking up a few spots in a small ring; the ring turns every frame and the film blends them.
float sunSoft(vec3 p, vec3 n) {
  float a = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))) + fract(uTime * 7.13));
  vec2 r = vec2(cos(a), sin(a)) * 1.35;
  // One look is enough far away and by moonlight
  if (uNight > 0.98 || gl_FragCoord.w < 0.0016) return sunReaches(p, n, r * 0.7);
  return (sunReaches(p, n, r) + sunReaches(p, n, vec2(-r.y, r.x)) + sunReaches(p, n, -r * 0.55) + sunReaches(p, n, vec2(r.y, -r.x) * 0.55)) * 0.25;
}
// The sun (or the moon) falling straight on a surface.
vec3 keyLight(vec3 p, vec3 n) {
  float c = dot(n, uKeyAt);
  if (c <= 0.0 || uKeyCol.g + uKeyCol.r < 4e-3) return vec3(0.0);
  float shade = uCloudShade.x > 0.01 ? 1.0 - uCloudShade.x * smoothstep(0.42, 0.62, vnoise(p.xz * 0.0031 + uCloudShade.yz)) : 1.0;
  return uKeyCol * (c * shade * sunSoft(p, n));
}
// Light from the daytime sky and what the ground throws back up.
vec3 skyLight(vec3 p, vec3 n) {
  float a = dot(n.xz, uSunFlat);
  vec3 e = (n.y > 0.0 ? uDayUp : uDayDown) * n.y * n.y + (a > 0.0 ? uDayToward : uDayAway) * a * a + uDaySide * max(1.0 - n.y * n.y - a * a, 0.0);
  // Down between the houses only a strip of sky is left
  return e * (1.0 - 0.55 * exp(-max(p.y, 0.0) / 46.0));
}
vec3 dayLight(vec3 p, vec3 n) { return skyLight(p, n) + keyLight(p, n); }
#endif
// Signs and screens turn themselves up by day, as real ones do.
float mains() { return uMains * (1.0 + 1.4 * (1.0 - uNight)); }
// Light from the city itself falling on a surface (radiance a white matte wall would send back).
vec3 cityLamps(vec3 p, vec3 n) {
  float up = n.y * 0.5 + 0.5;
  float w = 0.5 - 0.5 * n.z;
  vec3 e = uSkyUp * up * up + uSkyWest * w * w * (0.35 + 0.65 * smoothstep(-0.2, 0.6, 1.0 - abs(n.y))) + uSkyEast * (1.0 - w) * (0.4 + 0.6 * up);
  e *= uNight;
  float h = max(p.y, 0.0);
  float down = 1.0 - 0.72 * smoothstep(-0.2, 1.0, n.y);
  e += streetTint(p.xz) * (1.5 * exp(-h / 9.0) + 0.34 * exp(-h / 42.0)) * down * uGlow;
  e += volumeAt(p + n * 22.0) * 0.55;
  return e;
}
#ifndef attribute
// All of it.
vec3 cityIrradiance(vec3 p, vec3 n) { return cityLamps(p, n) + dayLight(p, n); }
#endif
vec3 envAt(vec3 r, float rough) {
  vec3 fall = mix(uAirLow * 1.3, uSkyUp * 1.6, smoothstep(-0.1, 0.5, r.y)) * uNight + mix(uDayNear[1] * 0.4, uDayUp, smoothstep(-0.1, 0.5, r.y));
  if (uEnvOn < 0.5) return fall;
  return textureLod(uEnv, r, rough * 6.5).rgb * uEnvGain;
}
float schlick(float f0, float c) { float k = 1.0 - clamp(c, 0.0, 1.0); float k2 = k * k; return f0 + (1.0 - f0) * k2 * k2 * k; }
// The registration wave: a ring of light travelling out from the spire. x: lit by it already, y: the bright front.
vec2 cascadeAt(vec2 xz) {
  if (uCascade <= 0.0001) return vec2(0.0);
  float d = length(xz - uCascadeCenter.xz), r = uCascade * 3400.0;
  return vec2(1.0 - smoothstep(r - 90.0, r, d), exp(-abs(d - r) * 0.018) * (1.0 - smoothstep(0.92, 1.0, uCascade)));
}
`,ki=`
precision highp float;
in vec3 position;
out vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,Ai=`
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler3D;
in vec2 vUv;
layout(location = 0) out vec4 outColor;
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
`,ji=`
uniform vec3 uEye;
uniform vec3 uRayX;
uniform vec3 uRayY;
uniform vec3 uRayZ;
uniform vec2 uNearFar;
float viewZ(float d) {
  float n = uNearFar.x, f = uNearFar.y;
  return (2.0 * n * f) / (f + n - (d * 2.0 - 1.0) * (f - n));
}
// Unnormalised view ray: multiply by view depth to land on the surface.
vec3 rayAt(vec2 uv) { vec2 n = uv * 2.0 - 1.0; return uRayZ + uRayX * n.x + uRayY * n.y; }
`,Mi=`
${Ai}
${ji}
${Fr}
uniform sampler2D tDepth;
uniform float uFrame;
const int STEPS = 14;
float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
void main() {
  float d = texture(tDepth, vUv).r;
  vec3 ray = rayAt(vUv);
  float dist = d >= 0.99999 ? 4200.0 : min(length(ray) * viewZ(d), 4200.0);
  vec3 rd = normalize(ray);
  float jit = fract(ign(gl_FragCoord.xy) + uFrame * 0.61803399);
  // Steps get longer with distance: near mist needs detail, far mist only needs colour.
  vec3 sum = vec3(0.0);
  float wsum = 1e-5;
  float t0 = 0.0;
  float T = 1.0;
  // Shafts of light between the towers: each step asks whether the sun gets there
  bool dayish = uDayNear[1].g > 0.02 && uSunAt.y > -0.02;
  for (int i = 0; i < STEPS; i++) {
    float a = (float(i) + 1.0) / float(STEPS);
    float t1 = dist * a * a;
    float t = mix(t0, t1, jit);
    vec3 p = uEye + rd * t;
    float dens = uAir.x * exp(-max(p.y, -20.0) / uAir.y);
    // Slow banks of mist drifting between the towers.
    float bank = n3(p * vec3(0.0052, 0.011, 0.0052) + vec3(uAirTime * 0.012, 0.0, uAirTime * 0.006));
    dens *= mix(0.35, 1.75, bank);
    dens += uAir.z;
    float od = dens * (t1 - t0);
    float seg = 1.0 - exp(-od);
    sum += (airSource(p, rd) + airSunny(rd, dayish ? sunReaches(p, vec3(0.0), vec2(0.0)) : 0.0)) * seg * T;
    wsum += seg * T;
    T *= exp(-od);
    t0 = t1;
  }
  outColor = vec4(sum / wsum, 1.0);
}
`,Ni=`
// Bright and dark blend evenly in this space, so a lamp's edge is as smooth as any other.
vec3 squash(vec3 c) { return c / (1.0 + max(c.r, max(c.g, c.b))); }
vec3 unsquash(vec3 c) { return c / max(1.0 - max(c.r, max(c.g, c.b)), 1e-3); }
vec3 toY(vec3 c) { return vec3(0.25 * c.r + 0.5 * c.g + 0.25 * c.b, 0.5 * c.r - 0.5 * c.b, -0.25 * c.r + 0.5 * c.g - 0.25 * c.b); }
vec3 fromY(vec3 c) { float t = c.x - c.z; return vec3(t + c.y, c.x + c.z, t - c.y); }
const float SKY = 60000.0;
`,Pi=`
${Ai}
${ji}
${Fr}
${Ni}
uniform sampler2D tScene;
uniform sampler2D tDepth;
uniform sampler2D tHaze;
uniform vec2 uDrawn;
void main() {
  ivec2 ip = ivec2(gl_FragCoord.xy);
  float d = texelFetch(tDepth, ip, 0).r;
  vec2 uv = gl_FragCoord.xy / uDrawn;
  vec3 ray = rayAt(uv);
  float zScale = length(ray); // ray length per unit of view depth
  float z = d >= 0.99999 ? SKY : viewZ(d);
  float T = airClear(uEye, ray / zScale, min(z * zScale, 4200.0));
  vec3 c = max(texelFetch(tScene, ip, 0).rgb, vec3(0.0)) * T + texture(tHaze, uv).rgb * (1.0 - T);
  if (any(isnan(c)) || any(isinf(c))) c = vec3(0.0);
#if TAA == 1
  outColor = vec4(toY(squash(c)), z);
#else
  outColor = vec4(c, 1.0);
#endif
}
`,Fi=`
${Ai}
${ji}
${Ni}
uniform sampler2D tMix;
uniform sampler2D tHistory;
uniform mat4 uPrevViewProj;
uniform vec2 uPx;    // one pixel of the finished picture
uniform vec2 uDrawn; // size of what was drawn this frame: may be smaller
uniform vec2 uJitter;
uniform float uReset;
uniform vec3 uBarrel; // strength, scale, aspect
// The lens bends straight lines a little. Done here, where each pixel is put together from
// scattered samples anyway, it costs no sharpness.
vec2 bent(vec2 uv) { vec2 c = uv - 0.5, a = c * vec2(uBarrel.z, 1.0); return 0.5 + c * (1.0 + uBarrel.x * dot(a, a)) * uBarrel.y; }
vec2 unbent(vec2 uv) {
  vec2 c = (uv - 0.5) / uBarrel.y, g = c;
  for (int i = 0; i < 2; i++) { vec2 a = g * vec2(uBarrel.z, 1.0); g = c / (1.0 + uBarrel.x * dot(a, a)); }
  return 0.5 + g;
}
// Catmull-Rom history lookup in five taps keeps the picture crisp.
vec3 history(vec2 uv) {
  vec2 size = 1.0 / uPx;
  vec2 p = uv * size;
  vec2 c = floor(p - 0.5) + 0.5;
  vec2 f = p - c;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  vec2 w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w12 = w1 + w2;
  vec2 t0 = (c - 1.0) * uPx, t3 = (c + 2.0) * uPx, t12 = (c + w2 / w12) * uPx;
  vec4 r = vec4(0.0);
  r += vec4(texture(tHistory, vec2(t12.x, t0.y)).rgb, 1.0) * (w12.x * w0.y);
  r += vec4(texture(tHistory, vec2(t0.x, t12.y)).rgb, 1.0) * (w0.x * w12.y);
  r += vec4(texture(tHistory, t12).rgb, 1.0) * (w12.x * w12.y);
  r += vec4(texture(tHistory, vec2(t3.x, t12.y)).rgb, 1.0) * (w3.x * w12.y);
  r += vec4(texture(tHistory, vec2(t12.x, t3.y)).rgb, 1.0) * (w12.x * w3.y);
  return max(r.rgb / r.a, vec3(0.0));
}
void main() {
  vec2 suv = bent(vUv);
  vec2 at = suv * uDrawn;
  ivec2 ip = ivec2(at), lim = ivec2(uDrawn) - 1;
  vec3 ray = rayAt(suv);
  vec3 m1 = vec3(0.0), m2 = vec3(0.0), acc = vec3(0.0), wide = vec3(0.0);
  float wsum = 0.0, wwide = 0.0, z = SKY;
  // Finished pixels per drawn pixel: above 1 the picture is put together from many slightly shifted frames.
  float grow = 1.0 / (uPx.x * uDrawn.x);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec4 s = texelFetch(tMix, clamp(ip + ivec2(x, y), ivec2(0), lim), 0);
    // Weight samples by how close their jittered centre lies to this pixel's centre.
    vec2 o = vec2(ip + ivec2(x, y)) + 0.5 - uJitter - at;
    float o2 = dot(o, o), w = exp(-2.3 * grow * grow * o2), v = exp(-1.3 * o2);
    acc += s.rgb * w; wsum += w; wide += s.rgb * v; wwide += v;
    m1 += s.rgb; m2 += s.rgb * s.rgb;
    z = min(z, s.a);
  }
  vec3 cur = acc / max(wsum, 1e-4);
  vec3 mean = m1 / 9.0;
  vec3 dev = sqrt(max(m2 / 9.0 - mean * mean, vec3(0.0)));
  vec4 prev = uPrevViewProj * vec4(uEye + (z >= SKY * 0.9 ? normalize(ray) * 6000.0 : ray * z), 1.0);
  vec2 puv = unbent(prev.xy / prev.w * 0.5 + 0.5);
  vec2 move = (puv - vUv) / uPx;
  float still = 1.0 - clamp(length(move) / 6.0, 0.0, 1.0);
  bool off = any(lessThan(puv, vec2(0.0))) || any(greaterThan(puv, vec2(1.0))) || prev.w <= 0.0;
  vec3 h = toY(squash(history(puv)));
  vec3 box = dev * mix(1.0, 1.65, still) + 0.0015;
  vec3 e = h - mean;
  vec3 u = abs(e / box);
  float m = max(u.x, max(u.y, u.z));
  vec3 hc = m > 1.0 ? mean + e / m : h;
  // Trust this frame as far as one of its samples really fell on this pixel.
  float a = mix(0.16, 0.055, still) * clamp(wsum * grow * grow / 1.5, 0.1, 2.2);
  if (off || uReset > 0.5) { a = 1.0; cur = grow > 1.02 ? wide / wwide : cur; }
  outColor = vec4(unsquash(max(fromY(mix(hc, cur, a)), vec3(0.0))), 1.0);
  if (any(isnan(outColor)) || any(isinf(outColor))) outColor = vec4(0.0, 0.0, 0.0, 1.0);
}
`,Ii=`
${Ai}
uniform sampler2D tSrc;
uniform vec2 uPx;
uniform float uFirst;
vec3 s(vec2 o) { return min(texture(tSrc, vUv + o * uPx).rgb, vec3(60.0)); }
float kw(vec3 c) { return 1.0 / (1.0 + luma(c)); }
void main() {
  vec3 a = s(vec2(-2, 2)), b = s(vec2(0, 2)), c = s(vec2(2, 2));
  vec3 d = s(vec2(-2, 0)), e = s(vec2(0)), f = s(vec2(2, 0));
  vec3 g = s(vec2(-2, -2)), h = s(vec2(0, -2)), i = s(vec2(2, -2));
  vec3 j = s(vec2(-1, 1)), k = s(vec2(1, 1)), l = s(vec2(-1, -1)), m = s(vec2(1, -1));
  if (uFirst > 0.5) {
    vec3 g0 = (j + k + l + m) * 0.25, g1 = (a + b + d + e) * 0.25, g2 = (b + c + e + f) * 0.25, g3 = (d + e + g + h) * 0.25, g4 = (e + f + h + i) * 0.25;
    float w0 = kw(g0) * 0.5, w1 = kw(g1) * 0.125, w2 = kw(g2) * 0.125, w3 = kw(g3) * 0.125, w4 = kw(g4) * 0.125;
    outColor = vec4((g0 * w0 + g1 * w1 + g2 * w2 + g3 * w3 + g4 * w4) / (w0 + w1 + w2 + w3 + w4), 1.0);
  } else {
    outColor = vec4(e * 0.125 + (a + c + g + i) * 0.03125 + (b + d + f + h) * 0.0625 + (j + k + l + m) * 0.125, 1.0);
  }
}
`,Li=`
${Ai}
uniform sampler2D tSrc;
uniform vec2 uPx;
uniform float uSpread;
void main() {
  vec2 o = uPx;
  vec3 c = texture(tSrc, vUv).rgb * 4.0;
  c += (texture(tSrc, vUv + vec2(-o.x, 0.0)).rgb + texture(tSrc, vUv + vec2(o.x, 0.0)).rgb + texture(tSrc, vUv + vec2(0.0, -o.y)).rgb + texture(tSrc, vUv + vec2(0.0, o.y)).rgb) * 2.0;
  c += texture(tSrc, vUv + o).rgb + texture(tSrc, vUv - o).rgb + texture(tSrc, vUv + vec2(o.x, -o.y)).rgb + texture(tSrc, vUv + vec2(-o.x, o.y)).rgb;
  outColor = vec4(c / 16.0, uSpread);
}
`,Ri=`
${Ai}
uniform sampler2D tSrc;
uniform sampler2D tPrev;
uniform float uRate;
uniform float uDay;
uniform vec2 uRange;
void main() {
  float s = 0.0, w = 0.0;
  for (int y = 0; y < 7; y++) for (int x = 0; x < 9; x++) {
    vec2 uv = (vec2(float(x), float(y)) + 0.5) / vec2(9.0, 7.0);
    vec2 c = uv - vec2(0.5, 0.52);
    float k = exp(-dot(c, c) * 3.2);
    s += log(luma(texture(tSrc, uv).rgb) + 0.004) * k; w += k;
  }
  float avg = exp(s / w);
  float want = clamp(mix(0.30, 0.54, uDay) / pow(avg, 0.62), uRange.x, uRange.y);
  float prev = texelFetch(tPrev, ivec2(0), 0).r;
  float e = prev <= 0.0 || uRate >= 1.0 ? want : prev + (want - prev) * uRate;
  outColor = vec4(e, avg, want, 1.0);
}
`,zi=`
precision highp float;
in vec3 position;
uniform sampler2D tMeter;
out vec2 vUv;
flat out float vExposure;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  vExposure = texelFetch(tMeter, ivec2(0), 0).r;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,Bi=`
${Ai}
uniform sampler2D tSrc;
uniform sampler2D tBloom;
uniform sampler2D tWide;
uniform vec2 uPx;
uniform float uAspect;
uniform float uSeed;
uniform float uGrain;
uniform float uSharp;
uniform float uFade;
uniform float uDay; // 0 the night's film, 1 a softer one for daylight
flat in float vExposure;
vec3 agxFit(vec3 x) {
  vec3 x2 = x * x, x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
}
// AgX (Troy Sobotka), fitted by Benjamin Wrensch: neon keeps its hue and burns out to white, as on film.
vec3 agx(vec3 v) {
  const mat3 inM = mat3(0.842479062253094, 0.0423282422610123, 0.0423756549057051, 0.0784335999999992, 0.878468636469772, 0.0784336, 0.0792237451477643, 0.0791661274605434, 0.879142973793104);
  const mat3 outM = mat3(1.19687900512017, -0.0528968517574562, -0.0529716355144438, -0.0980208811401368, 1.15190312990417, -0.0980434501171241, -0.0990297440797205, -0.0989611768448433, 1.15107367264116);
  v = inM * v;
  v = clamp(log2(max(v, vec3(1e-7))), -12.47393, 4.026069);
  v = (v + 12.47393) / 16.5;
  v = agxFit(v);
  // Look: a little more contrast and colour than the neutral curve.
  float l = luma(v);
  v = pow(max(v, vec3(0.0)), vec3(mix(1.42, 1.34, uDay)));
  v = mix(vec3(luma(v)), v, mix(1.36, 1.34, uDay));
  v = outM * v;
  return pow(max(v, vec3(0.0)), vec3(2.2));
}
vec3 toSRGB(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  vec2 c = vUv - 0.5;
  vec2 a = vec2(uAspect, 1.0);
  float r2 = dot(c * a, c * a);
  vec2 uv = vUv;
  vec3 col = texture(tSrc, uv).rgb;
  if (uSharp > 0.0) {
    vec3 n = texture(tSrc, uv + vec2(uPx.x, 0.0)).rgb + texture(tSrc, uv - vec2(uPx.x, 0.0)).rgb + texture(tSrc, uv + vec2(0.0, uPx.y)).rgb + texture(tSrc, uv - vec2(0.0, uPx.y)).rgb;
    vec3 soft = n * 0.25;
    vec3 diff = clamp(col - soft, -0.35 * (soft + 0.02), 0.35 * (soft + 0.02));
    col = max(col + diff * uSharp, vec3(0.0));
  }
  vec3 bloom = texture(tBloom, uv).rgb;
  vec3 wide = texture(tWide, uv).rgb;
  // Glass scatters a little of everything; film bleeds red around the hottest points.
  col = mix(col, bloom, 0.105);
  col += wide * vec3(0.055, 0.022, 0.030);
  col *= vExposure;
  // Light falls off towards the corners.
  col *= mix(1.0, pow(1.0 / (1.0 + r2 * 0.62), 2.0), mix(0.85, 0.4, uDay));
  col = agx(col);
  // Print: shadows lean violet, highlights stay clean.
  float l = luma(col);
  col += vec3(0.0035, 0.0016, 0.0095) * (1.0 - smoothstep(0.0, 0.22, l)) * (1.0 - uDay);
  vec3 s = toSRGB(clamp(col, 0.0, 1.0));
  vec2 gp = gl_FragCoord.xy + vec2(uSeed * 61.7, uSeed * 37.3);
  float g = (hash(gp) + hash(gp + 17.31) + hash(gp + 41.7)) / 3.0 - 0.5;
  float lg = luma(s);
  s += g * uGrain * (0.35 + 1.0 * smoothstep(0.0, 0.25, lg) * (1.0 - 0.75 * smoothstep(0.45, 1.0, lg)));
  outColor = vec4(s * uFade, 1.0);
}
`,Vi={on:!1,y:64,plain:new Map,uniforms:{tMirror:{value:null},uMirrorMat:{value:new re},uMirrorOn:{value:0}}},Hi={auto:!0,scale:1,lean:!1,spent:!1,ms:0},Ui=.85,Wi={min:.55,max:2.6,reset:!0,day:0};function Gi(e){let t={taa:!0,samples:0,haze:!0,sharpen:.6,grain:.02};return!e.postfx||e.tier===`low`?{...t,mirrorScale:.3,levels:4,floor:.6}:e.isMobile?{...t,mirrorScale:.35,levels:5,floor:.6}:{...t,mirrorScale:.4,levels:6,floor:.77}}var Ki=(e,t)=>{let n=1,r=0;for(;e>0;)n/=t,r+=e%t*n,e=Math.floor(e/t);return r},qi=Array.from({length:32},(e,t)=>[Ki(t+1,2)-.5,Ki(t+1,3)-.5]),Ji=e=>[...e].sort((e,t)=>e-t)[e.length>>2],Yi=class{gl;times=[];ext;open=[];on=!1;constructor(e){this.gl=e,this.ext=e.getExtension(`EXT_disjoint_timer_query_webgl2`)}get works(){return!!this.ext}start(){let{gl:e,ext:t,open:n}=this;if(!t||n.length>3)return;let r=e.createQuery();r&&(e.beginQuery(t.TIME_ELAPSED_EXT,r),n.push(r),this.on=!0)}stop(){let{gl:e,ext:t,open:n}=this;if(t)for(this.on&&e.endQuery(t.TIME_ELAPSED_EXT),this.on=!1;n.length&&e.getQueryParameter(n[0],e.QUERY_RESULT_AVAILABLE);){let r=n.shift();e.getParameter(t.GPU_DISJOINT_EXT)||this.times.push(e.getQueryParameter(r,e.QUERY_RESULT)/1e6),e.deleteQuery(r)}}},Xi=(e,t,n=we)=>new c(Math.max(1,e),Math.max(1,t),{type:i,minFilter:n,magFilter:n,depthBuffer:!1}),Zi=class{gl;o;w=0;h=0;sw=0;sh=0;lean=!1;watch;gaps=[];since=0;rounds=0;hopeless=0;frame=0;scene=null;haze=null;mixed=null;hist=[];levels=[];meters=[Xi(1,1,De),Xi(1,1,De)];mirrorRT=null;quad;quadScene=new fe;quadCam=new Te(-1,1,1,-1,0,1);view={uEye:{value:new T},uRayX:{value:new T},uRayY:{value:new T},uRayZ:{value:new T},uNearFar:{value:new Me(.1,6500)}};m;prevVP=new re;vp=new re;mirrorCam=new ae;tmp={plane:new Se,clip:new u,q:new u,n:new T,p:new T,t:new T,rot:new re};reset=2;constructor(e,t){this.gl=e,this.o=t,this.watch=new Yi(e.getContext());let n=new oe;n.setAttribute(`position`,new k(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let r=(e,t,n={})=>new le({glslVersion:x,vertexShader:ki,fragmentShader:e,uniforms:t,depthTest:!1,depthWrite:!1,...n});this.m={haze:r(Mi,{...this.view,...W,tDepth:{value:null},uFrame:{value:0}}),mix:r(Pi,{...this.view,...W,tScene:{value:null},tDepth:{value:null},tHaze:{value:null},uDrawn:{value:new Me}},{defines:{TAA:+!!t.taa}}),resolve:r(Fi,{...this.view,tMix:{value:null},tHistory:{value:null},uPrevViewProj:{value:new re},uPx:{value:new Me},uDrawn:{value:new Me},uBarrel:{value:new T(0,1,1)},uJitter:{value:new Me},uReset:{value:1}}),down:r(Ii,{tSrc:{value:null},uPx:{value:new Me},uFirst:{value:0}}),up:r(Li,{tSrc:{value:null},uPx:{value:new Me},uSpread:{value:.62}},{transparent:!0,blending:5,blendSrc:204,blendDst:205,blendEquation:100}),meter:r(Ri,{tSrc:{value:null},tPrev:{value:null},uRate:{value:1},uDay:{value:0},uRange:{value:new Me(.5,2.5)}}),lens:r(Bi,{tSrc:{value:null},tBloom:{value:null},tWide:{value:null},tMeter:{value:null},uPx:{value:new Me},uAspect:{value:1},uSeed:{value:0},uGrain:{value:t.grain},uSharp:{value:t.sharpen},uFade:{value:1},uDay:{value:0}},{vertexShader:zi})};for(let[e,t]of Object.entries(this.m))t.name=e;this.quad=new b(n,this.m.lens),this.quad.frustumCulled=!1,this.quadScene.add(this.quad)}setSize(e,t){let n=this.o.taa?Hi.scale:1,r=Math.round(e*n),a=Math.round(t*n);if(e!==this.w||t!==this.h){this.w=e,this.h=t,this.freePicture(),this.o.taa&&(this.hist=[Xi(e,t),Xi(e,t)]);let n=Math.ceil(e/2),r=Math.ceil(t/2);for(let e=0;e<this.o.levels&&n>3&&r>3;e++)this.levels.push(Xi(n,r)),n=Math.ceil(n/2),r=Math.ceil(r/2);this.reset=2}r===this.sw&&a===this.sh?this.lean!==Hi.lean&&this.extras():(this.sw=r,this.sh=a,this.freeDrawn(),this.scene=new c(r,a,{type:i,minFilter:we,magFilter:we,samples:this.o.samples,depthTexture:new _(r,a,o)}),this.o.haze&&(this.mixed=Xi(r,a)),this.extras())}extras(){let{sw:e,sh:t}=this;this.lean=Hi.lean,this.haze?.dispose(),this.mirrorRT?.dispose(),this.o.haze&&(this.haze=Xi(Math.ceil(e/(Hi.lean?6:4)),Math.ceil(t/(Hi.lean?6:4))));let n=this.o.mirrorScale*(Hi.lean?.7:1);this.mirrorRT=new c(Math.round(e*n),Math.round(t*n),{type:i,minFilter:m,magFilter:we,generateMipmaps:!0}),Vi.uniforms.tMirror.value=this.mirrorRT.texture}steer(e){if(!Hi.auto||!this.o.taa||(e<.4&&this.gaps.push(e*1e3),this.since+=e,this.since<1.8||this.gaps.length<10))return;let{times:t,works:n}=this.watch,r=t.length?Ji(t):n?0:Ji(this.gaps)*.8;if(this.gaps.length=t.length=this.since=0,Hi.ms=r,!r||!this.rounds++)return;let i=r/(Hi.scale*Hi.scale),a=i<14.5?1:Math.max(Ui,Math.sqrt(14.5/i)),{floor:o}=this.o;i*a*a>27&&(a=Math.max(o,Math.sqrt(27/i))),r>24?Hi.lean=!0:i<12&&(Hi.lean=!1),this.hopeless=Hi.scale===o&&r>50?this.hopeless+1:0,this.hopeless>7?Hi.spent=!0:i<36&&(Hi.spent=!1),(a<Hi.scale-.04||a>Hi.scale+.09||a===o)&&(Hi.scale=a)}build(e,t,n){let{gl:r}=this,i=r.toneMapping;r.toneMapping=0;let a=Xi(1,1);Wr(r,e,t,a,n);for(let[e,t]of Object.entries(this.m))this.quad.material=t,Wr(r,this.quadScene,this.quadCam,e===`lens`?null:a,n);a.dispose(),r.toneMapping=i}cut(){this.reset=2}pass(e,t){this.quad.material=e,this.gl.setRenderTarget(t),this.gl.render(this.quadScene,this.quadCam)}renderMirror(e,t){let{plane:n,clip:r,q:i,n:a,p:o,t:s,rot:c}=this.tmp,l=this.mirrorCam;if(a.set(0,1,0),o.setFromMatrixPosition(t.matrixWorld),o.y<=Vi.y+.01)return!1;l.position.set(o.x,2*Vi.y-o.y,o.z),c.extractRotation(t.matrixWorld),s.set(0,0,-1).applyMatrix4(c),s.set(o.x+s.x,2*Vi.y-(o.y+s.y),o.z+s.z),l.up.set(0,1,0).applyMatrix4(c),l.up.y*=-1,l.lookAt(s),l.near=t.near,l.far=t.far,l.updateMatrixWorld(),l.projectionMatrix.copy(t.projectionMatrix),Vi.uniforms.uMirrorMat.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(l.projectionMatrix).multiply(l.matrixWorldInverse),n.setFromNormalAndCoplanarPoint(a,o.set(0,Vi.y,0)).applyMatrix4(l.matrixWorldInverse),r.set(n.normal.x,n.normal.y,n.normal.z,n.constant);let u=l.projectionMatrix.elements;i.set((Math.sign(r.x)+u[8])/u[0],(Math.sign(r.y)+u[9])/u[5],-1,(1+u[10])/u[14]),r.multiplyScalar(2/r.dot(i)),u[2]=r.x,u[6]=r.y,u[10]=r.z+1-3e-4,u[14]=r.w,l.projectionMatrixInverse.copy(l.projectionMatrix).invert(),l.layers.set(2);let d=W.uAir.value.w;W.uAir.value.w=1,Vi.uniforms.uMirrorOn.value=0;let f=[...Vi.plain].map(([e,t])=>{let n=e.material;return e.material=t,[e,n]});this.gl.setRenderTarget(this.mirrorRT),this.gl.clear(),this.gl.render(e,l);for(let[e,t]of f)e.material=t;return W.uAir.value.w=d,!0}render(e,t,n,r){let{gl:i,m:a,o}=this;if(!this.scene)return;this.frame++;let s=i.toneMapping;i.toneMapping=0,Hi.auto&&this.watch.start(),t.updateMatrixWorld();let c=Math.tan(D.degToRad(t.fov/2)),l=t.matrixWorld.elements;this.view.uEye.value.setFromMatrixPosition(t.matrixWorld),this.view.uRayX.value.set(l[0],l[1],l[2]).multiplyScalar(c*t.aspect),this.view.uRayY.value.set(l[4],l[5],l[6]).multiplyScalar(c),this.view.uRayZ.value.set(-l[8],-l[9],-l[10]),this.view.uNearFar.value.set(t.near,t.far),this.vp.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),W.uAir.value.w=+!o.haze,G.uFine.value=o.taa?Hi.scale:1;let u=Vi.on&&this.renderMirror(e,t);Vi.uniforms.uMirrorOn.value=+!!u;let d=t.projectionMatrix.elements,[f,p]=o.taa?qi[this.frame%qi.length]:[0,0];d[8]+=2*f/this.sw,d[9]+=2*p/this.sh,i.setRenderTarget(this.scene),i.clear(),i.render(e,t),d[8]-=2*f/this.sw,d[9]-=2*p/this.sh;let m=this.scene.texture;if(o.haze&&this.haze&&this.mixed){a.haze.uniforms.tDepth.value=this.scene.depthTexture,a.haze.uniforms.uFrame.value=o.taa?this.frame%64:0,this.pass(a.haze,this.haze);let e=a.mix.uniforms;e.tScene.value=this.scene.texture,e.tDepth.value=this.scene.depthTexture,e.tHaze.value=this.haze.texture,e.uDrawn.value.set(this.sw,this.sh),this.pass(a.mix,this.mixed),m=this.mixed.texture}if(o.taa&&this.mixed){let e=this.hist[this.frame%2],t=a.resolve.uniforms;t.tMix.value=this.mixed.texture,t.tHistory.value=this.hist[(this.frame+1)%2].texture,t.uPrevViewProj.value.copy(this.prevVP),t.uPx.value.set(1/this.w,1/this.h),t.uDrawn.value.set(this.sw,this.sh);let n=this.w/this.h;t.uBarrel.value.set(.034,1/(1+.0085*(n*n+1)),n),t.uJitter.value.set(-f,-p),t.uReset.value=+(this.reset>0),this.pass(a.resolve,e),m=e.texture}this.prevVP.copy(this.vp);let h=m,g=this.w,_=this.h;this.levels.forEach((e,t)=>{a.down.uniforms.tSrc.value=h,a.down.uniforms.uPx.value.set(1/g,1/_),a.down.uniforms.uFirst.value=+(t===0),this.pass(a.down,e),h=e.texture,g=e.width,_=e.height});let v=this.reset>0||Wi.reset,y=a.meter.uniforms;y.tSrc.value=this.levels[Math.min(3,this.levels.length-1)].texture,y.tPrev.value=this.meters[(this.frame+1)%2].texture,y.uRate.value=v?1:1-Math.exp(-Math.min(n,.1)*1.7),y.uRange.value.set(Wi.min,Wi.max),y.uDay.value=a.lens.uniforms.uDay.value=Wi.day,this.pass(a.meter,this.meters[this.frame%2]),Wi.reset=!1;for(let e=this.levels.length-1;e>0;e--){let t=this.levels[e];a.up.uniforms.tSrc.value=t.texture,a.up.uniforms.uPx.value.set(1/t.width,1/t.height),this.pass(a.up,this.levels[e-1])}let b=a.lens.uniforms;b.tSrc.value=m,b.tBloom.value=this.levels[0].texture,b.tWide.value=this.levels[Math.min(2,this.levels.length-1)].texture,b.tMeter.value=this.meters[this.frame%2].texture,b.uPx.value.set(1/this.w,1/this.h),b.uAspect.value=this.w/this.h,b.uSeed.value=r?0:this.frame*.7548776662%1,this.pass(a.lens,null),this.reset>0&&this.reset--,i.toneMapping=s,this.watch.stop(),this.steer(n)}freeDrawn(){this.scene?.depthTexture?.dispose(),this.scene?.dispose(),this.haze?.dispose(),this.mixed?.dispose(),this.mirrorRT?.dispose(),this.scene=this.haze=this.mixed=this.mirrorRT=null}freePicture(){this.hist.forEach(e=>e.dispose()),this.levels.forEach(e=>e.dispose()),this.hist=[],this.levels=[]}dispose(){this.freeDrawn(),this.freePicture(),this.w=this.h=this.sw=this.sh=0,this.meters.forEach(e=>e.dispose()),Object.values(this.m).forEach(e=>e.dispose()),this.quad.geometry.dispose(),Vi.uniforms.tMirror.value=null}};function Qi({quality:e,reduced:t,onReady:n}){let r=pe(e=>e.gl),i=pe(e=>e.scene),a=pe(e=>e.camera),o=JSON.stringify(Gi(e)),s=e.isMobile?.7:e.tier===`high`?1:Ui,c=(0,j.useMemo)(()=>(Hi.auto&&(Hi.scale=s),new Zi(r,JSON.parse(o))),[r,o,s]),l=(0,j.useRef)(!1),u=(0,j.useRef)(0),d=(0,j.useMemo)(()=>new Me,[]),f=pe(e=>e.setDpr),p=(0,j.useRef)(!1);return(0,j.useEffect)(()=>{let e=!1;return c.build(i,a,()=>e),performance.mark(`city: programs sent`),(async()=>{await Gr(),await Rr.everything(12e3),performance.mark(`city: models in`),await Kr(r),performance.mark(`city: programs built`),e||(l.current=Rr.ready=!0)})(),()=>{e=!0,l.current=Rr.ready=!1,c.dispose()}},[c,r,i,a]),ye((i,a)=>{l.current&&(p.current!==Hi.spent&&f((p.current=Hi.spent)?1:e.dpr),r.getDrawingBufferSize(d),c.setSize(d.x,d.y),c.render(i.scene,i.camera,a,t),++u.current===4&&(performance.mark(`city: first picture`),n?.()))},1),null}var $i=`
${K}
// One point of the city's skin, before light falls on it.
struct Surf {
  vec3 emit;    // light given off or seen through glass
  vec3 albedo;  // matte colour
  float gloss;  // share of mirror reflection (glass, wet metal)
  float rough;
  vec3 n;       // normal, with the small tilt of a pane or a panel
};
float box1(float x, float a, float b, float px) {
  return clamp((x - a) / px + 0.5, 0.0, 1.0) * clamp((b - x) / px + 0.5, 0.0, 1.0);
}
float box2(vec2 p, vec4 r, vec2 px) { return box1(p.x, r.x, r.z, px.x) * box1(p.y, r.y, r.w, px.y); }
// Tube white, neutral, warm; a room in twenty-five lives under LED strips.
vec3 lampColour(float r) {
  if (r < 0.40) return vec3(0.80, 0.92, 1.03);
  if (r < 0.68) return vec3(1.03, 0.93, 0.78);
  if (r < 0.96) return vec3(1.14, 0.74, 0.43);
  return r < 0.98 ? vec3(0.24, 0.90, 1.08) : vec3(1.12, 0.32, 0.70);
}
// A furnished room seen through an opening. p: where the ray enters (metres), size: room width and height.
vec3 roomAt(vec2 p, vec3 rd, vec2 size, float deep, vec3 lamp, float seed, float fine, float office) {
  vec3 r = vec3(abs(rd.x) < 1e-4 ? 1e-4 : rd.x, abs(rd.y) < 1e-4 ? 1e-4 : rd.y, max(rd.z, 1e-3));
  float tx = ((r.x > 0.0 ? size.x : 0.0) - p.x) / r.x;
  float ty = ((r.y > 0.0 ? size.y : 0.0) - p.y) / r.y;
  float tz = deep / r.z;
  float t = min(tx, min(ty, tz));
  vec3 q = vec3(p, 0.0) + r * t;
  float k = fract(seed * 17.13);
  vec3 paint = mix(vec3(0.62, 0.60, 0.56), k < 0.3 ? vec3(0.42, 0.56, 0.60) : k < 0.55 ? vec3(0.66, 0.52, 0.42) : vec3(0.56, 0.58, 0.62), office > 0.5 ? 0.2 : 0.6);
  vec3 lampAt = vec3(size.x * 0.5, size.y, deep * 0.45);
  float fall = office > 0.5 ? 0.95 - 0.055 * q.z : 1.15 / (1.0 + 0.16 * dot(q - lampAt, q - lampAt));
  vec3 c;
  if (t == ty) {
    if (r.y > 0.0) {
      // Offices: a grid of light panels in the ceiling. Homes: one tube.
      vec2 g = office > 0.5 ? (fract(q.xz / vec2(1.8, 2.1) + 0.2) - 0.5) / vec2(0.62, 0.30) : (q.xz - lampAt.xz) / vec2(1.4, 0.14);
      vec2 s = smoothstep(vec2(0.56), vec2(0.44), abs(g));
      c = paint * 0.50 * fall + s.x * s.y * 6.5;
    } else c = vec3(0.20, 0.17, 0.15) * fall;
  } else if (t == tz) {
    c = paint * fall * 0.85;
    // Doorway, shelves or a frame on the far wall
    float dx = size.x * (0.2 + 0.5 * fract(seed * 5.7));
    c *= 1.0 - 0.75 * step(abs(q.x - dx), 0.45) * step(q.y, 2.1);
    vec2 sh = vec2(q.x - size.x * fract(seed * 9.1), q.y - 1.5);
    if (fine > 0.5 && abs(sh.x) < 0.8 && abs(sh.y) < 0.75) c *= 0.25 + 0.75 * step(0.18, fract(sh.y * 2.6)) * (0.3 + 0.7 * h12(floor(vec2(sh.x * 7.0, sh.y * 2.6)) + seed));
  } else c = paint * fall * 0.62;
  c *= lamp;
  // Things standing in the room: desks, plants, screens, somebody.
  if (fine > 0.5) {
    float zf = deep * (0.28 + 0.3 * fract(seed * 3.3));
    float tf = zf / r.z;
    if (tf < t) {
      vec2 f = p + r.xy * tf;
      float cell = floor(f.x / 0.9);
      float hh = h12(vec2(cell, seed * 31.0));
      float top = 0.55 + 0.75 * hh * step(0.35, hh);
      float body = step(f.y, top) * step(0.06, fract(f.x / 0.9));
      c = mix(c, lamp * vec3(0.05, 0.045, 0.045), body * 0.92);
      if (hh > 0.80 && dot(lamp, lamp) > 0.1) {
        vec2 s = vec2(fract(f.x / 0.9) - 0.5, f.y - top - 0.24);
        c = mix(c, vec3(0.45, 0.80, 1.1) * 1.8, step(abs(s.x), 0.3) * step(abs(s.y), 0.2));
      }
    }
  }
  return c;
}
// Fabric or blinds across part of an opening, lit from behind. Offices have roller blinds, and fewer of them.
vec4 curtainAt(vec2 p, vec2 size, vec3 lamp, float seed, float px, float office) {
  float k = fract(seed * 13.7);
  if (k > (office > 0.5 ? 0.24 : 0.50)) return vec4(0.0);
  float shut = k < 0.12 ? 1.0 : 0.2 + 0.55 * fract(seed * 29.3);
  if (office > 0.5 || k > 0.36) {
    float slat = mix(0.55 + 0.45 * step(0.35, fract(p.y * 14.0)), 0.8, clamp(px * 24.0, 0.0, 1.0));
    return vec4(vec3(0.60, 0.58, 0.54) * lamp * slat * 0.42, step(1.0 - shut, p.y / size.y) * 0.96);
  }
  float x = fract(seed * 7.7) < 0.5 ? p.x / size.x : 1.0 - p.x / size.x;
  float a = 1.0 - smoothstep(shut - px / size.x, shut + px / size.x, x);
  float ck = fract(seed * 3.9);
  vec3 cloth = ck < 0.45 ? vec3(0.66, 0.60, 0.52) : ck < 0.65 ? vec3(0.42, 0.50, 0.58) : ck < 0.85 ? vec3(0.60, 0.44, 0.30) : vec3(0.52, 0.36, 0.34);
  float fold = 0.72 + 0.28 * sin(p.x * 26.0 + 2.0 * sin(p.x * 7.0 + seed * 40.0));
  return vec4(cloth * lamp * mix(fold, 0.72, clamp(px * 14.0, 0.0, 1.0)) * 0.50, a * 0.96);
}
// Where the rain has run, looked up once for whatever surface this pixel shows.
vec2 grimeAt(vec2 uv, float seed) { return uv / vec2(26.0, 38.0) + vec2(seed * 7.0, fract(seed * 7.31)); }
// style: 0 curtain-wall glass, 1 office bands, 2 flats with balconies, 3 plain punched windows, 4 lit media tower
void wallAt(inout Surf w, vec3 T, vec2 uv, vec2 size, vec3 rd, vec2 fw, vec4 gr, float seed, float style, vec3 accent, float boost, float woke) {
  float px = max(fw.x, fw.y);
  float hue = fract(seed * 7.31);
  float bayW = style < 0.5 ? 1.7 : style < 1.5 ? 3.0 : style < 2.5 ? 4.3 : style < 3.5 ? 3.1 : 2.2;
  float floorH = style < 0.5 ? 3.9 : style < 1.5 ? 3.6 : 3.15;
  float edge = style < 0.5 || style > 3.5 ? 0.25 : 0.9;
  float roofH = style < 0.5 ? 0.6 : 1.1;
  float base = 4.6;
  float nx = max(1.0, floor((size.x - edge * 2.0) / bayW));
  float ny = max(1.0, floor((size.y - roofH - base) / floorH));
  vec2 cell = vec2((size.x - edge * 2.0) / nx, (size.y - roofH - base) / ny);
  vec2 g = vec2(uv.x - edge, uv.y - base) / cell;
  vec2 id = floor(g);
  vec2 p = (g - id) * cell;
  bool inside = id.x >= 0.0 && id.x < nx && id.y >= 0.0 && id.y < ny;
  bool shop = !inside && uv.y < base;

  // Wall paint and weather
  vec3 paint = style < 0.5 ? vec3(0.055, 0.065, 0.085) : style > 3.5 ? vec3(0.07, 0.075, 0.10) : mix(vec3(0.36, 0.35, 0.36), hue < 0.25 ? vec3(0.50, 0.42, 0.36) : hue < 0.45 ? vec3(0.34, 0.42, 0.46) : hue < 0.6 ? vec3(0.52, 0.48, 0.40) : hue < 0.7 ? vec3(0.48, 0.34, 0.36) : vec3(0.30, 0.31, 0.35), 0.75);
  float dirt = gr.r * 0.75 + smoothstep(0.45, 0.8, gr.g) * 0.4;
  w.albedo = paint * (0.72 + 0.5 * gr.b) * (1.0 - 0.62 * clamp(dirt, 0.0, 1.0) * step(0.5, style) * step(style, 3.5));
  w.rough = 0.85 - 0.3 * gr.r;

  float cellPx = min(cell.x / fw.x, cell.y / fw.y);
  // Three levels: an average glow, flat lit panes, and full rooms with depth.
  float detail = smoothstep(0.42, 1.15, cellPx);
#ifdef PLAIN
  const float deepLook = 0.0;
#else
  float deepLook = smoothstep(6.5, 11.0, cellPx);
#endif
  float fine = step(26.0, cellPx);

  // Which rooms are lit: offices keep whole floors on or nearly none, homes one flat at a time.
  // Some buildings are almost empty at this hour, a few work late.
  float office = style < 1.5 || style > 3.5 ? 1.0 : 0.0;
  float busy = 0.30 + 1.35 * pow(fract(seed * 19.17), 1.5);
  float level = h12(vec2(id.y * 1.7, seed * 53.0));
  float zone = office > 0.5 ? floor(id.x / (2.0 + floor(h12(vec2(id.y, seed * 91.0)) * 7.0))) : style < 2.5 ? floor(id.x * 0.5) : id.x;
  float r = h12(vec2(zone, id.y) + seed * 137.0);
  // Late at night rooms go dark one by one.
  float share = min((office > 0.5 ? (level > 0.80 ? 0.90 : 0.12) : style < 2.5 ? 0.40 : 0.30) * busy, 0.95) * uAwake;
  // A plant floor every so often: louvres, no windows.
  float plant = step(20.0, ny) * step(mod(id.y + floor(seed * 13.0), 17.0), 0.5);
  float on = step(1.0 - share, r) * step(fract(r * 7.31), uIgnite) * (1.0 - plant);
  on = max(on, woke * step(0.28, r));
  float sx = uv.x / 4.4, sid = floor(sx), sr = h12(vec2(sid, seed * 77.0));
  vec3 lamp;
  if (shop) lamp = lampColour(fract(sr * 31.0) * 0.96) * 6.0;
  else {
    float own = fract(r * 57.3);
    lamp = lampColour(office > 0.5 ? fract(hue * 3.7) * 0.66 + step(0.88, own) * 0.28 : own) * (office > 0.5 ? 0.45 + 1.9 * pow(fract(r * 23.7), 2.2) : 0.35 + 2.6 * pow(fract(r * 23.7), 2.0));
    lamp = mix(lamp, accent * 5.0, clamp(boost * 0.8 + woke * 0.35 * step(0.6, fract(r * 11.0)), 0.0, 1.0));
    // A television or a tube about to go
    if (own > 0.965) lamp *= 0.6 + 0.4 * vnoise(vec2(uTime * 6.0, r * 90.0));
    lamp *= on;
  }
  // By day a room gets what comes in at its window
  lamp += (uDaySide + uDayAway) * 0.055;
  // Looking up one sees ceilings and their lights, looking down only floors and desks.
  float up = clamp(0.5 + 0.8 * rd.y / max(rd.z, 0.25), 0.0, 1.0);

  float meanLit = (office > 0.5 ? 0.28 * busy * 1.25 * uAwake : share * 1.2) * uIgnite * (0.45 + 0.75 * up) + woke * 0.4;
  vec3 farGlow = (office > 0.5 ? lampColour(fract(hue * 3.7) * 0.66) : vec3(1.0, 0.85, 0.66)) * meanLit * (style < 0.5 ? 0.32 : style < 1.5 ? 0.24 : style < 2.5 ? 0.13 : style < 3.5 ? 0.10 : 0.34);
  farGlow = mix(farGlow, accent * 1.6, boost * 0.6);

  // At most one room is looked into per pixel. The branches below settle which, and how much of
  // the pixel it fills; it is worked out once, at the end.
  vec2 rp = vec2(1.0), rs = vec2(3.0), cp = vec2(0.0), cs = vec2(1.0);
  float deep = 4.0, rseed = r, cseed = 0.0, cover = 0.0, through = 0.0;

  if (inside) {
    // The opening within its bay
    vec4 o = style < 0.5 ? vec4(0.035, 0.75, cell.x - 0.035, cell.y - 0.04)
           : style < 1.5 ? vec4(0.05, 0.95, cell.x - 0.05, cell.y - 0.55)
           : style < 2.5 ? vec4(0.12, 0.16, cell.x - 0.12, cell.y - 0.02)
           : style < 3.5 ? vec4(0.72, 0.85, cell.x - 0.72, cell.y - 0.62)
           : vec4(0.04, 0.35, cell.x - 0.04, cell.y - 0.08);
    vec3 near = w.albedo;
    float glass = 0.0;
    float open = box2(p, o, fw);
    vec3 seen = vec3(0.0), cloth = vec3(0.0);
    // Structure between the windows: piers up the whole wall, louvres on the plant floors.
    float every = 4.0 + floor(fract(seed * 11.3) * 4.0);
    float pier = (1.0 - step(0.5, mod(id.x, every))) * box1(p.x, 0.0, style < 0.5 ? 0.22 : 0.62, fw.x) * (abs(style - 2.0) < 0.5 ? 0.0 : 1.0);
    open *= (1.0 - pier) * (1.0 - plant);
    near = mix(near, near * 1.35 + 0.02, pier);
    near *= 1.0 - plant * mix(0.75 * step(0.42, fract(p.y / 0.34)), 0.45, clamp(px * 6.0, 0.0, 1.0));
    // From far off a lit pane is a gradient with a row of ceiling lights near its top.
    float pv = h12(id + seed * 13.0), v = clamp((p.y - o.y) / (o.w - o.y), 0.0, 1.0);
    float prof = mix(0.34, 0.26 + 0.85 * v, up);
    prof += office * up * box1(v, 0.70, 0.90, fw.y / (o.w - o.y)) * (0.25 + 1.5 * step(abs(fract(p.x / 1.7) - 0.5), 0.33));
    // Blinds: down in some panes, half way in others
    float pull = fract(pv * 17.3), blind = pull < 0.30 ? 1.0 : pull < 0.55 ? step(1.7 - pull * 2.6, v) : 0.0;
    prof = mix(prof, 0.30, blind * 0.8);
    vec3 flatSeen = lamp * mix(0.66, 0.46, step(1.5, style) * step(style, 2.5)) * (0.65 + 0.7 * pv) * (pv < 0.14 ? 0.35 : 1.0) * prof;
#ifndef PLAIN
    if (deepLook > 0.01) {
      vec2 osz = o.zw - o.xy;
      vec2 q = p - o.xy;
      float back = style < 0.5 ? 0.06 : style < 1.5 ? 0.16 : style < 2.5 ? 1.25 : 0.22;
      vec2 b = q + rd.xy * back / max(rd.z, 0.02);
      bool fits = b.x > 0.0 && b.x < osz.x && b.y > 0.0 && b.y < osz.y;
      if (style > 1.5 && style < 2.5) {
        // Balcony: rail in front, wall with a door 1.25 m behind it.
        float solid = step(0.45, fract(seed * 3.77));
        float bars = solid > 0.5 ? 1.0 : mix(1.0 - box1(fract(q.x / 0.13) * 0.13, 0.025, 0.13, px), 0.22, clamp(px * 14.0, 0.0, 1.0));
        float rail = step(q.y, 0.98) * max(bars, step(0.92, q.y));
        if (fits) {
          // Back wall with a wide door
          vec4 dr = vec4(osz.x * 0.16, 0.05, osz.x * 0.80, 2.25);
          float door = box2(b, dr, vec2(px));
          float bulb = step(0.80, fract(r * 77.0)) * on;
          vec2 bl = b - vec2(osz.x * 0.5, 2.5);
          seen = paint * (lamp * 0.10 + bulb * vec3(1.1, 0.8, 0.5) * 0.55 / (1.0 + dot(bl, bl))) * (1.0 - door);
          through = door * (1.0 - box1(abs(b.x - (dr.x + dr.z) * 0.5), 0.0, 0.035, px));
          rp = b; rs = vec2(osz.x, 2.9); deep = 4.2; rseed = r + id.x * 0.37;
          cp = b - dr.xy; cs = dr.zw - dr.xy; cseed = fract(r + id.x * 0.61); cover = 1.0;
        } else {
          // Side walls, floor and the slab above, lit from the doorway
          bool side = b.x <= 0.0 || b.x >= osz.x;
          float dz = side ? (b.x <= 0.0 ? -q.x : osz.x - q.x) / rd.x : (b.y <= 0.0 ? -q.y : osz.y - q.y) / rd.y;
          seen = paint * lamp * 0.16 * clamp(dz * rd.z / back, 0.0, 1.0);
        }
        // Washing on the line, on some balconies
        vec2 peg = vec2(floor(q.x / 0.42), r * 77.0);
        float drop = 0.30 + 0.62 * h12(peg + 9.0);
        float line = step(0.86, fract(r * 41.0)) * step(2.02 - drop, q.y) * step(q.y, 2.0 + 0.03 * sin(q.x * 2.0)) * step(0.35, h12(peg)) * step(0.10, fract(q.x / 0.42));
        vec3 dye = h32(peg + 3.0);
        dye = mix(vec3(dot(dye, vec3(0.33))), dye, 0.55) * 0.42;
        seen = mix(seen, lamp * 0.12 * dye, line);
        through *= 1.0 - line;
        near = mix(near, paint * 0.9, rail);
        open *= 1.0 - rail;
        cloth = dye * line * open * deepLook * detail;
      } else if (fits) {
        float bays = style < 1.5 ? 4.0 : 1.0;
        rp = vec2(b.x + o.x + mod(id.x, bays) * cell.x, b.y + o.y - 0.02); rs = vec2(cell.x * bays, cell.y - 0.12);
        deep = style < 1.5 ? 7.0 : 3.8; rseed = r + (style < 1.5 ? floor(id.x / bays) * 0.31 : 0.0);
        cp = b; cs = osz; cseed = fract(r * 3.1 + id.x * 0.61); cover = step(0.02, on + uDayUp.g);
        // Frames
        float fx = style < 1.5 ? 1.0 : 1.0 - box1(abs(b.x - osz.x * 0.5), -1.0, 0.03, px);
        glass = box2(b, vec4(vec2(0.045), osz - 0.045), vec2(px)) * fx;
        through = mix(0.12, 1.0, glass);
        seen = vec3(0.006, 0.009, 0.02) * through;
      } else seen = w.albedo * lamp * 0.22;
      // Sill drip stains
      float drip = step(p.y, o.y) * smoothstep(0.0, 0.8, p.y / max(o.y, 0.01)) * box1(p.x, o.x + 0.1, o.z - 0.1, 0.2) * step(1.5, style);
      near *= 1.0 - 0.35 * drip * gr.r;
    }
#endif
    w.emit = mix(farGlow, mix(flatSeen, seen, deepLook) * open, detail);
    through *= deepLook * open * detail;
    w.albedo = mix(w.albedo, near, detail) * (1.0 - 0.9 * open * detail) + cloth;
    float gl = style < 0.5 || style > 3.5 ? 1.0 : mix(0.35, glass, detail) * mix(1.0, open, detail);
    w.gloss = max(w.gloss, gl);
    w.rough = mix(w.rough, 0.07, gl);
    // Panes are never quite flat: each one bends the reflection its own way.
    vec2 pane = (h22(id + seed * 311.0) - 0.5) * 0.035 * gl;
    w.n = normalize(w.n + T * pane.x + vec3(0.0, pane.y, 0.0));
    // Lit media fins on the showpiece towers
    if (style > 3.5) w.emit += accent * step(mod(id.y, 6.0), 0.5) * (box1(p.y, 0.0, 0.16, px) * 3.2 + exp(-p.y * 1.4) * 0.09) * uIgnite;
  } else if (shop) {
    // Street level: shutters, shopfronts and their signs
    vec2 q = vec2((sx - sid) * 4.4, uv.y);
    float shopOn = step(1.0 - 0.62 * smoothstep(0.1, 0.7, uAwake + 0.1), sr) * uIgnite, k = smoothstep(1.5, 4.0, 4.4 / px);
    vec3 sign = sr < 0.55 ? vec3(0.15, 0.85, 1.0) : sr < 0.7 ? vec3(1.0, 0.18, 0.5) : sr < 0.85 ? vec3(1.0, 0.72, 0.32) : vec3(0.6, 0.35, 1.0);
    float board = box1(q.x, 0.15, 4.25, px) * box1(q.y, 3.0, 4.05, px);
    // Three kinds of shop board: lit panel with coloured letters, coloured panel with white ones, dark with neon
    float kind = fract(sr * 43.0), tubes = 0.82 + 0.18 * cos(q.x * 4.3) * cos((q.y - 3.5) * 2.6);
    vec3 ground = kind < 0.4 ? vec3(1.0, 0.92, 0.80) * 2.6 : kind < 0.75 ? sign * sign * 1.9 + 0.05 : vec3(0.03);
    vec3 letters = kind < 0.4 ? sign * sign * 0.35 : kind < 0.75 ? vec3(1.0, 0.95, 0.88) * 4.2 : sign * 7.5;
#ifdef PLAIN
    float ink = 0.24;
#else
    float ink = wordAt(q - vec2(2.2, 3.52), vec2(4.0, 0.95), 20.0 + floor(fract(sr * 91.0) * 44.0), fw);
#endif
    w.emit = mix(vec3(0.9, 0.8, 0.85) * 1.5 * uIgnite * uAwake, board * mix(ground * tubes, letters, ink) * shopOn, k);
    through = box1(q.x, 0.2, 4.2, px) * box1(q.y, 0.15, 2.7, px) * shopOn * k;
    rp = q; rs = vec2(4.4, 2.9); deep = 5.0; rseed = sr;
  }
#ifndef PLAIN
  if (through > 0.002) {
    vec3 room = roomAt(rp, rd, rs, deep, lamp, rseed, fine, office);
    if (cover > 0.5) { vec4 cu = curtainAt(cp, cs, lamp, cseed, px, office); room = mix(room, cu.rgb, cu.a); }
    w.emit += room * through;
  }
#endif
}
// A thin line of LED strip: keeps its brightness when it is narrower than a pixel.
float ledLine(float d, float width, float px) {
  return (1.0 - smoothstep(width * 0.5, width * 0.5 + px, d)) * min(1.0, width / px);
}
// Light on a finished surface. N: its overall facing (the pane tilt only bends reflections).
vec3 lightIt(Surf w, vec3 N, vec3 at, float ao, vec3 ray, float sheen) {
  // Coated panes mirror the day; at night nobody would notice
  float f = schlick(mix(0.15, 0.05, uNight), dot(-ray, w.n));
  return w.albedo * cityIrradiance(at, N) * ao + w.emit + envAt(reflect(ray, w.n), w.rough) * (f * w.gloss + sheen);
}
// Light strips along the top edge (d1 metres away) and the corners (d2), on the few buildings that have them,
// and floodlights washing the crown of a few more.
vec3 strips(float d1, float d2, float led, float px, vec3 accent, vec3 albedo, float on) {
  float a = step(0.64, led), b = step(0.86, led), wash = step(0.50, led) * (1.0 - a);
  float line = ledLine(abs(d1 - 0.35), 0.13, px) * a + ledLine(abs(d2 - 0.12), 0.11, px) * b * 0.7;
  float spill = a * exp(-d1 * 0.55) * 0.06 + b * exp(-d2 * 1.1) * 0.035;
  return accent * (line + spill * (0.3 + albedo)) * on + albedo * vec3(1.15, 0.86, 0.60) * wash * (exp(-d1 * 0.16) * 0.55) * uGlow;
}
`,ea=3,ta=4,na=new Map,ra=!0,ia=new Map;function aa(e,t={}){let n=e.material,r=Array.isArray(n)?n[0]:n,i=ia.get(r);i||(i={used:0,m:new O({vertexShader:r.vertexShader,fragmentShader:t.fragment??`void main() { gl_FragColor = vec4(1.0); }`,uniforms:r.uniforms,defines:r.defines,side:2,colorWrite:!1,polygonOffset:!0,polygonOffsetFactor:1.6,polygonOffsetUnits:3})},ia.set(r,i)),i.used++;let a=i.m,o=t.where??`both`;return o!==`near`&&e.layers.enable(ea),o!==`city`&&e.layers.enable(ta),na.set(e,{mesh:e,dark:a}),ra=!0,()=>{na.delete(e),--i.used||(a.dispose(),ia.delete(r)),ra=!0}}function oa(e,t){let n=[];return e.traverse(e=>void(e.isMesh&&n.push(aa(e,t)))),()=>n.forEach(e=>e())}var sa=()=>void(ra=!0),ca=new ie(new T(-820,0,-1500),new T(640,330,70));function la(e,t){return e<2.45?[R.center.x+1,R.roofY+1,15,25]:e<3.75?[V.x,6,-392,82]:e<5.5?[Zn.x,14,Math.round((t.z-70)/45)*45,120]:e>8.4&&e<9.95?[U.x,U.y,U.z,42]:Math.abs(e-pr)<.7?[or.middle.x,or.middle.y,or.middle.z,40]:null}var ua=new re().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);function da({quality:e}){let t=pe(e=>e.gl),n=pe(e=>e.scene),r=e.isMobile||e.tier===`low`?1024:2048,i=(0,j.useMemo)(()=>{let e=new _(r*2,r,o);e.compareFunction=515,e.minFilter=e.magFilter=we;let t=new c(r*2,r,{format:Ce,depthTexture:e,generateMipmaps:!1});return t.scissorTest=!0,{depth:e,rt:t,cam:new Te,cityFrom:new T,nearFrom:new T,nearAt:``,tick:0,drawn:-9,v:new T,at:new T}},[r]);return(0,j.useEffect)(()=>{let e=new fe,n=new Set;for(let{mesh:t,dark:r}of na.values())n.has(r)||(n.add(r),e.add(t instanceof te?new te(t.geometry,r,1):new b(t.geometry,r)));return Wr(t,e,i.cam,i.rt),W.uSunMap.value=i.depth,i.cityFrom.set(0,0,0),i.nearAt=``,()=>{i.rt.dispose(),i.depth.dispose()}},[i,t]),ye(({camera:e})=>{if(!Rr.ready)return;let a=W.uKeyCol.value;if(a.r+a.g<.004)return;let o=W.uKeyAt.value,{cam:s,rt:c,v:l,at:u}=i;i.tick++;let d=(e,i,a)=>{s.updateMatrixWorld(),s.updateProjectionMatrix(),s.layers.set(e),a.multiplyMatrices(ua,s.projectionMatrix).multiply(s.matrixWorldInverse),c.viewport.set(i?0:r,0,r,r),c.scissor.copy(c.viewport);let o=[],l=[];for(let{mesh:e,dark:t}of na.values())if(l.push([e,e.material]),e.material=t,i)for(let t=e;t;t=t.parent)t.visible||(o.push(t),t.visible=!0);let u=n.background;n.background=null;let d=t.getRenderTarget();t.setRenderTarget(c),t.clear(!0,!0,!1),t.render(n,s),t.setRenderTarget(d),n.background=u;for(let[e,t]of l)e.material=t;for(let e of o)e.visible=!1},f=la(H.f,e.position),p=f?f.join():``;if(i.cityFrom.distanceTo(o)>.006&&i.tick-i.drawn>3||ra){i.drawn=i.tick,u.copy(ca.min).add(ca.max).multiplyScalar(.5),s.position.copy(u).addScaledVector(o,2600),s.up.set(0,1,0),s.lookAt(u),s.updateMatrixWorld();let e={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9};for(let t=0;t<8;t++)l.set(t&1?ca.max.x:ca.min.x,t&2?ca.max.y:ca.min.y,t&4?ca.max.z:ca.min.z).applyMatrix4(s.matrixWorldInverse),e.x0=Math.min(e.x0,l.x),e.x1=Math.max(e.x1,l.x),e.y0=Math.min(e.y0,l.y),e.y1=Math.max(e.y1,l.y);Object.assign(s,{left:e.x0,right:e.x1,bottom:e.y0,top:e.y1,near:1,far:5200}),W.uSunGrain.value.y=Math.max(e.x1-e.x0,e.y1-e.y0)/r,d(ea,!0,W.uSunCity.value),i.cityFrom.copy(o),i.nearAt=``,ra=!1}if(!f){i.nearAt&&W.uSunNear.value.makeScale(0,0,0),i.nearAt=``;return}let m=H.f>1.2&&H.f<2.1||H.f>3.6&&H.f<5.5;if(p===i.nearAt&&i.nearFrom.distanceTo(o)<.002&&i.tick%(m?2:20))return;let[h,g,_,v]=f;u.set(h,g,_),s.position.copy(u).addScaledVector(o,1500),s.up.set(0,1,0),s.lookAt(u),Object.assign(s,{left:-v,right:v,bottom:-v,top:v,near:1,far:1500+v*3}),W.uSunGrain.value.x=2*v/r,d(ta,!1,W.uSunNear.value),i.nearFrom.copy(o),i.nearAt=p},.5),null}var q=y(),fa=`
invariant gl_Position;
attribute vec4 aInfo;
varying vec3 vWP;
varying vec3 vP;
flat varying vec3 vNl;
flat varying vec3 vDim;
flat varying vec2 vRot;
flat varying vec4 vInfo;
void main() {
  mat4 m = instanceMatrix;
  vDim = vec3(length(m[0].xyz), length(m[1].xyz), length(m[2].xyz));
  vRot = vec2(m[0].x / vDim.x, m[2].x / vDim.z);
  vP = position * vDim;
  vNl = normal;
  vInfo = aInfo;
  vec4 wp = m * vec4(position, 1.0);
  vWP = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,pa=`
vec2 stairLamp(vec2 size, float seed) { return (vec2(fract(seed * 17.9), fract(seed * 29.3)) - 0.5) * max(size - 13.0, 0.0); }
vec2 stairSide(vec2 at, vec2 size) { vec2 k = abs(at) / size; return k.x > k.y ? vec2(at.x < 0.0 ? -1.0 : 1.0, 0.0) : vec2(0.0, at.y < 0.0 ? -1.0 : 1.0); }
`,ma=`
varying vec3 vWP;
varying vec3 vP;
flat varying vec3 vNl;
flat varying vec3 vDim;
flat varying vec2 vRot;
flat varying vec4 vInfo;
${$i}
${pa}
vec3 toWorld(vec3 l) { return vec3(l.x * vRot.x + l.z * vRot.y, l.y, -l.x * vRot.y + l.z * vRot.x); }
void main() {
  float seed = vInfo.x, style = vInfo.y, dist = vInfo.z, led = vInfo.w;
  vec3 ray = normalize(vWP - cameraPosition);
  vec3 rl = vec3(ray.x * vRot.x - ray.z * vRot.y, ray.y, ray.x * vRot.y + ray.z * vRot.x);
  vec3 N = toWorld(vNl);
  bool mine = dist > -0.5, roof = vNl.y > 0.5;
  vec3 accent = mine ? districtColor(dist) : mix(uCyan, vec3(0.45, 0.62, 1.0), step(0.6, fract(seed * 3.1)));
  float boost = mine ? (1.0 - step(0.5, abs(dist - uDistrict))) * uDistrictAmt : 0.0;
  vec2 wave = cascadeAt(vWP.xz);

  // Metres across this face, and the view ray in its own axes
  vec2 uv = vP.xz, size = vDim.xz; vec3 rd = rl;
  if (!roof) {
    if (vNl.z > 0.5) { uv = vec2(vP.x + vDim.x * 0.5, vP.y); size = vDim.xy; rd = vec3(rl.x, rl.y, -rl.z); }
    else if (vNl.z < -0.5) { uv = vec2(vDim.x * 0.5 - vP.x, vP.y); size = vDim.xy; rd = vec3(-rl.x, rl.y, rl.z); }
    else if (vNl.x > 0.5) { uv = vec2(vDim.z * 0.5 - vP.z, vP.y); size = vDim.zy; rd = vec3(-rl.z, rl.y, -rl.x); }
    else { uv = vec2(vP.z + vDim.z * 0.5, vP.y); size = vDim.zy; rd = vec3(rl.z, rl.y, rl.x); }
  }
  vec2 dx = dFdx(uv) * uFine, dy = dFdy(uv) * uFine;
  vec2 fw = max(abs(dx) + abs(dy), vec2(1e-4));
  float px = max(fw.x, fw.y);

  // Roof: a parapet around a sunken deck, solved as a shallow box.
  vec2 e = size * 0.5 - abs(uv);
  vec3 hit = vP, n = vNl;
  float ao = 1.0;
  bool deck = false;
  if (roof && min(e.x, e.y) > 0.28 && rl.y < -0.01) {
    float deep = 1.05;
    vec2 inner = size * 0.5 - 0.28;
    vec2 q = uv + rl.xz * deep / -rl.y;
    if (all(lessThan(abs(q), inner))) { hit = vec3(q.x, vP.y - deep, q.y); deck = true; vec2 g = inner - abs(q); ao = 0.45 + 0.55 * smoothstep(0.0, 1.6, min(g.x, g.y)); }
    else {
      vec2 s = vec2(rl.x > 0.0 ? 1.0 : -1.0, rl.z > 0.0 ? 1.0 : -1.0);
      vec2 tt = (s * inner - uv) / (abs(rl.xz) + 1e-5) * s;
      hit = vP + rl * min(tt.x, tt.y);
      n = tt.x < tt.y ? vec3(-s.x, 0.0, 0.0) : vec3(0.0, 0.0, -s.y);
      ao = 0.5 + 0.5 * smoothstep(-deep, 0.0, hit.y - vP.y);
    }
  }
  float face = seed + (abs(vNl.x) > 0.5 ? 0.371 : 0.0) + (vNl.x + vNl.z > 0.0 ? 0.0 : 0.173);
  vec2 tile = roof ? vec2(31.0) : vec2(26.0, 38.0);
  vec4 gr = textureGrad(uGrime, roof ? hit.xz / 31.0 + seed * 3.0 : grimeAt(uv, face), dx / tile, dy / tile);

  vec3 wn = toWorld(n);
  Surf w = Surf(vec3(0.0), vec3(0.3), 0.0, 0.9, wn);
  float sheen = 0.0, d1, d2;
  if (roof) {
    vec4 cc = textureGrad(uConcrete, hit.xz / 5.2 + seed * 5.0, dx / 5.2, dy / 5.2);
    float lie = gr.a + (cc.r - 0.5) * 0.10 - (1.0 - uWet) * 0.30;
    float wet = deck ? smoothstep(0.36, 0.60, lie) : 0.0, pool = deck ? smoothstep(0.585, 0.63, lie) : 0.0;
    w.albedo = mix(vec3(0.30, 0.29, 0.30), vec3(0.36, 0.27, 0.23), step(0.72, fract(seed * 9.7))) * (0.55 + 0.6 * cc.g) * (0.7 + 0.6 * gr.g) * (1.0 - 0.42 * wet);
    w.rough = mix(0.62, 0.03, pool);
    w.gloss = mix(0.18, 1.0, max(pool, wet * 0.45)) * (deck ? 1.0 : 0.4) * mix(0.5, 1.0, ao);
    // Somebody left a light on by the stairs.
    float br = fract(seed * 43.7);
    vec2 bulb = stairLamp(size, seed);
    vec3 bl = vec3(bulb.x, vP.y + 1.2, bulb.y) - hit;
    float bd = dot(bl, bl);
    w.emit = w.albedo * (br > 0.6 ? vec3(1.0, 0.62, 0.30) : vec3(0.70, 0.88, 1.0)) * step(0.42, br) * uGlow * max(dot(n, bl / sqrt(bd)), 0.0) * 11.0 / (1.2 + bd);
    d1 = min(e.x, e.y) + 0.35; d2 = 99.0;
  } else {
    wallAt(w, normalize(cross(vec3(0.0, 1.0, 0.0), N)), uv, size, rd, fw, gr, face, style, accent, boost, wave.x);
    sheen = 0.02 * (1.0 - w.rough);
    d1 = size.y - uv.y; d2 = min(uv.x, size.x - uv.x);
  }
  vec3 col = lightIt(w, wn, vWP, ao, ray, sheen);
  col += strips(d1, d2, led, px, accent, w.albedo, (3.6 + boost * 12.0 + wave.x * 4.0) * uIgnite);
  col += uCyan * wave.y * 1.4;
  col = airInline(col, vWP, cameraPosition);
  gl_FragColor = vec4(col, 1.0);
}
`;function ha(e=!1){return new O({vertexShader:fa,fragmentShader:ma,uniforms:{...G},defines:e?{PLAIN:1}:{}})}function ga(){return new O({colorWrite:!1,vertexShader:`invariant gl_Position; void main() { vec4 wp = instanceMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * viewMatrix * wp; }`,fragmentShader:`void main() {}`})}function _a({city:e}){let{group:t,mesh:n,first:r}=(0,j.useMemo)(()=>{let t=new ke(1,1,1);t.translate(0,.5,0);let n=Array.from(t.index.array).filter((e,t)=>Math.floor(t/6)!==3);t.setIndex(n);let r=e.towers.length,i=new Float32Array(r*4),a=new te(t,ha(),r),o=new re,s=new ve,c=new d;e.towers.forEach((e,t)=>{i.set([e.seed,e.style,e.district,Math.min(e.led,.8)],t*4),c.set(0,e.rot,0),o.compose(new T(e.x,0,e.z),s.setFromEuler(c),new T(e.w,e.h,e.d)),a.setMatrixAt(t,o)}),t.setAttribute(`aInfo`,new f(i,4)),a.instanceMatrix.needsUpdate=!0,a.frustumCulled=!1,a.layers.enable(2);let l=new te(t,ga(),r);l.instanceMatrix=a.instanceMatrix,l.frustumCulled=!1,l.renderOrder=-5;let u=new Ie;return u.add(l,a),u.name=`towers`,{group:u,mesh:a,first:l}},[e]);return(0,j.useEffect)(()=>{let e=ha(!0);Vi.plain.set(n,e);let t=aa(n);return()=>{t(),Vi.plain.delete(n),e.dispose()}},[n]),(0,j.useEffect)(()=>()=>{n.geometry.dispose(),n.material.dispose(),r.material.dispose(),n.dispose()},[n,r]),(0,q.jsx)(`primitive`,{object:t})}var va=class{pos=[];nor=[];skin=[];uv=[];spot=[];item=[];index=[];now={spot:[0,0,0,1],item:[0,0]};n=0;coarse=0;add(e,t,n,r,i,a){this.now={spot:[e,t,n,r],item:[this.n++,i]},a()}mark(){this.coarse=this.index.length}vert(e,t,n,r=0,i=0){return this.pos.push(...e),this.uv.push(r,i),this.nor.push(...t),this.skin.push(...n),this.spot.push(...this.now.spot),this.item.push(...this.now.item),this.pos.length/3-1}quad(e,t,n,r,i,a=!1){let o=[t[0]-e[0],t[1]-e[1],t[2]-e[2]],s=[r[0]-e[0],r[1]-e[1],r[2]-e[2]],c=[o[1]*s[2]-o[2]*s[1],o[2]*s[0]-o[0]*s[2],o[0]*s[1]-o[1]*s[0]],l=Math.hypot(...c)||1,u=[c[0]/l,c[1]/l,c[2]/l],d=[e,t,n,r].map((e,t)=>this.vert(e,u,i,+(t===1||t===2),+(t>1)));this.index.push(d[0],d[1],d[2],d[0],d[2],d[3]),a&&this.quad(r,n,t,e,i)}tuft(e,t,n,r,i){let a=(r,i)=>[e[0]+t[0]*r+n[0]*i,e[1]+t[1]*r+n[1]*i,e[2]+t[2]*r+n[2]*i],o=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([e,t])=>this.vert(a(e,t),r,i,(e+1)/2,(t+1)/2));this.index.push(o[0],o[1],o[2],o[0],o[2],o[3])}box(e,t,n,r,i,a=i){let[o,s,c,l,u,d]=[e[0]-t/2,e[0]+t/2,e[1],e[1]+n,e[2]-r/2,e[2]+r/2];this.quad([o,c,d],[s,c,d],[s,l,d],[o,l,d],i),this.quad([s,c,u],[o,c,u],[o,l,u],[s,l,u],i),this.quad([s,c,d],[s,c,u],[s,l,u],[s,l,d],i),this.quad([o,c,u],[o,c,d],[o,l,d],[o,l,u],i),this.quad([o,l,d],[s,l,d],[s,l,u],[o,l,u],a)}drum(e,t,n,r,i,a=0,o=i,s=7){let c=(t,n,r)=>Array.from({length:s},(a,c)=>{let l=c/s*Math.PI*2;return this.vert([e[0]+Math.cos(l)*n,t,e[2]-Math.sin(l)*n],[Math.cos(l)*(1-r),r,-Math.sin(l)*(1-r)],r>.5?o:i)}),l=c(e[1],t,0),u=c(e[1]+r,n,0),d=c(e[1]+r,n,.8),f=this.vert([e[0],e[1]+r+a,e[2]],[0,1,0],o);for(let e=0;e<s;e++){let t=(e+1)%s;this.index.push(l[e],l[t],u[t],l[e],u[t],u[e],f,d[e],d[t])}}bar(e,t,n,r){let i=new T(t[0]-e[0],t[1]-e[1],t[2]-e[2]).normalize(),a=new T(0,1,0).cross(i);a.lengthSq()<.01&&a.set(1,0,0),a.normalize();let o=new T().crossVectors(i,a),s=e=>[0,1,2].map(t=>{let i=t/3*Math.PI*2,s=a.clone().multiplyScalar(Math.cos(i)).addScaledVector(o,Math.sin(i));return this.vert([e[0]+s.x*n*.6,e[1]+s.y*n*.6,e[2]+s.z*n*.6],[s.x,s.y,s.z],r)}),c=s(e),l=s(t);for(let e=0;e<3;e++){let t=(e+1)%3;this.index.push(c[e],c[t],l[t],c[e],l[t],l[e])}}attributes(){let e=new oe,t=(t,n,r)=>e.setAttribute(t,new k(new Float32Array(n),r));return t(`position`,this.pos,3),t(`normal`,this.nor,3),t(`aSkin`,this.skin,4),t(`aSpot`,this.spot,4),t(`aItem`,this.item,2),t(`aUv`,this.uv,2),e.setIndex(this.index),e}};function ya(e,t,n,r,i,a=240){let o=new Map;for(let e of t){let t=`${Math.floor(e.x/a)},${Math.floor(e.z/a)}`,n=o.get(t);n?n.push(e):o.set(t,[e])}return[...o.values()].map(t=>{let a=new E;a.index=e.index;for(let[t,n]of Object.entries(e.attributes))a.setAttribute(t,n);for(let[e,[r,i]]of Object.entries(n))a.setAttribute(e,new f(new Float32Array(t.flatMap(i)),r));a.instanceCount=t.length;let o=new ie;for(let e of t)o.expandByPoint(new T(e.x-e.r,e.y-1,e.z-e.r)).expandByPoint(new T(e.x+e.r,e.y+e.h,e.z+e.r));a.boundingSphere=o.getBoundingSphere(new Fe);let s=new b(a,r);return{mesh:s,look:(t,n,r)=>{let o=t.distanceTo(a.boundingSphere.center)-a.boundingSphere.radius;s.visible=o<n,a.setDrawRange(0,o>r?i:e.index.count)}}})}var ba=[1,1,1,6],xa=[.27,.265,.26,0],Sa=[.25,.12,.085,0],Ca=[.016,.016,.018,1],wa=[.42,.41,.37,1],Ta=[.03,.09,.2,1],Ea=[.2,.205,.22,2],Da=[.05,.05,.055,0],Oa=[.008,.012,.035,3],ka=[.05,.09,.11,0],Aa=[1,1,1,4],ja=[1,.07,.05,5];function Ma(e,t,n,r,i){e.add(0,0,0,1,0,()=>{let a=-r/2-.35;e.box([0,0,a],t,n,r,ba,xa),e.box([0,n,a],t+.5,.16,r+.5,xa),e.quad([-.55,.02,-.33],[.55,.02,-.33],[.55,2.05,-.33],[-.55,2.05,-.33],ka),e.box([0,2.2,-.24],.26,.16,.16,Aa),i?e.drum([t*.12,n+.16,a-r*.12],.68,.64,1.35,Ca,.22):e.box([t*.1,n+.16,a],t*.5,.7,r*.4,Ea),e.bar([-t*.4,n,a+r*.4],[-t*.4,n+2.6,a+r*.4],.05,Ea)})}function Na(){let e=new va;return Ma(e,3.3,2.75,4.2,!0),e.add(-.42,.34,2.6,.92,0,()=>{e.box([0,0,0],4.9,.95,1.7,Sa,xa);for(let t of[-1.6,0,1.6])e.drum([t,.95,0],.72,.66,1.5,Ca,.24)}),e.add(.42,-.4,1.8,.5,160,()=>{for(let t of[-1,1])for(let n of[-1,1])e.bar([t*1.15,0,n*1.15],[t*.95,3.1,n*.95],.13,Ea);e.box([0,3.1,0],2.4,.14,2.4,xa),e.drum([0,3.24,0],.95,.88,1.9,wa,.32)}),e.add(.1,.44,2.4,.4,420,()=>{for(let t of[-1.5,.1,1.7])e.drum([t,.3,0],.7,.64,1.45,t>1?Ta:Ca,.22);e.box([.1,0,0],4.8,.3,1.6,xa)}),e.add(-.1,-.44,1.6,.16,240,()=>{let t=(e,t)=>[Math.cos(e/3*6.283)*(1.1-t*.075),t,Math.sin(e/3*6.283)*(1.1-t*.075)];for(let n=0;n<3;n++){e.bar(t(n,0),t(n,9.5),.12,Ea);for(let r=0;r<9;r+=3)e.bar(t(n,r),t(n+1,r+3),.07,Ea);let r=t(n,8.6);e.box([r[0]*2.4,7.4,r[2]*2.4],.3,2,.24,wa)}e.box([0,9.6,0],.22,.22,.22,ja)}),e.mark(),e.add(.44,.2,2.2,.6,200,()=>{for(let t of[-1.15,1.15])e.quad([t-1,.3,.9],[t+1,.3,.9],[t+1,1.35,-.6],[t-1,1.35,-.6],Oa,!0),e.box([t,1.4,-.85],2,.46,.46,wa),e.bar([t-.9,0,-.8],[t-.9,1.4,-.8],.05,Ea),e.bar([t+.9,0,-.8],[t+.9,1.4,-.8],.05,Ea)}),e.add(-.45,-.12,1.4,.8,0,()=>{for(let[t,n]of[[-.9,.1],[.2,-.4],[1,.5]])e.bar([t,0,n],[t,.9,n],.06,Ea),e.quad([t-.4,.75,n+.2],[t+.4,.75,n+.2],[t+.36,1.4,n-.16],[t-.36,1.4,n-.16],wa,!0)}),e.add(.16,-.46,2.4,.7,0,()=>{for(let t of[-1.8,-.6,.6,1.8])e.box([t,.12,0],.86,.64,.34,wa,Ea)}),e.add(.05,.12,3.2,.5,220,()=>{for(let t of[-3,3])e.bar([t,0,0],[t,2.1,0],.07,Ea);e.bar([-3,2.05,0],[3,2.05,0],.02,Da),[[.3,.06,.07,0],[.34,.33,.3,0],[.05,.12,.22,0],[.32,.2,.05,0],[.09,.2,.14,0],[.3,.29,.3,0]].forEach((t,n)=>{let r=-2.5+n*.98,i=.8+.5*(n*.37%1);e.quad([r-.34,2.04-i,.03],[r+.36,2-i,-.04],[r+.38,2.04,0],[r-.36,2.04,0],t,!0)})}),e.add(-.24,.02,1.6,.5,320,()=>{e.box([0,0,0],1.6,.7,.8,Sa),e.box([.3,0,1.1],2.2,.16,.3,[.13,.09,.06,0]),e.box([-.9,0,.9],.6,.45,.6,wa)}),e.add(.32,.46,3.6,.45,420,()=>{for(let t of[-1.4,1.4])e.quad([-3.4,.25,t+.8],[3.4,.25,t+.8],[3.4,1.15,t-.8],[-3.4,1.15,t-.8],Oa,!0)}),e}function Pa(){let e=new va;Ma(e,4.6,3.3,5.2,!1);let t=(t,n)=>{e.box([t,.25,n],5.4,2,2.1,wa,Ea);for(let r of[-1.7,0,1.7])e.drum([t+r,2.25,n],.74,.74,.34,Ea,-.2,Da,8)};return e.add(-.4,.36,3.4,.9,0,()=>t(0,0)),e.add(.42,-.36,2.6,.7,260,()=>{for(let t of[-1.8,1.8])e.box([t,.4,0],3,3,3,wa,Ea),e.drum([t,3.4,0],1.15,1.25,.9,Ea,-.6,Da,10)}),e.add(-.36,-.42,1.2,.34,200,()=>{e.bar([0,0,0],[0,12,0],.2,Ea);for(let t of[0,2.1,4.2])e.bar([Math.cos(t)*1.8,0,Math.sin(t)*1.8],[0,6.5,0],.05,Ea);for(let t of[7.5,9,10.5])e.bar([-.9,t,0],[.9,t,0],.07,Ea);e.box([0,12,0],.26,.26,.26,ja)}),e.add(.36,.42,4.2,.3,380,()=>{e.box([0,0,0],7.4,4.2,5.4,ba,xa),e.box([0,4.2,0],7.9,.2,5.9,xa),e.box([1.2,4.4,.4],2.4,1.1,1.8,Ea)}),e.add(.06,-.48,2.6,.15,300,()=>{e.box([0,.15,0],2.2,1,1.6,[.34,.2,.04,1]),e.bar([0,1.1,0],[0,3.8,0],.4,[.34,.2,.04,1]),e.bar([0,3.7,2.2],[0,4.6,-4.8],.3,[.34,.2,.04,1]),e.bar([0,4.6,-4.7],[0,2.4,-4.7],.03,Da)}),e.mark(),e.add(0,.06,5.4,.55,360,()=>{e.box([0,.35,0],10.4,.8,.9,Ea),e.box([4.6,.35,2.2],.9,.8,3.6,Ea),e.box([-3.4,.35,-1.6],.7,.6,2.4,Ea)}),e.add(-.42,-.02,3.4,.45,420,()=>{t(0,-1.5),t(0,1.5)}),e.add(-.06,.46,4.4,.35,420,()=>{for(let[t,n]of[[[-4,-2.6],[4,-2.6]],[[4,-2.6],[4,2.6]],[[4,2.6],[-4,2.6]],[[-4,2.6],[-4,-2.6]]])e.quad([n[0],.2,n[1]],[t[0],.2,t[1]],[t[0],2.7,t[1]],[n[0],2.7,n[1]],Ea,!0);e.box([0,0,0],4.4,1.7,2.6,wa)}),e.add(.46,.04,2,.4,260,()=>{for(let t of[-1.5,1.5])e.drum([0,.2,t],1.25,1.25,2.5,wa,.4,wa,10)}),e.add(.14,.24,4.4,.3,520,()=>{for(let t of[-2.8,0,2.8])e.quad([-4.2,.25,t+.9],[4.2,.25,t+.9],[4.2,1.1,t-.9],[-4.2,1.1,t-.9],Oa,!0)}),e}var Fa=`
attribute vec4 aSkin;
attribute vec4 aSpot;
attribute vec2 aItem;
attribute vec4 iAt;    // roof corner post: x, height, z, turn
attribute vec3 iRoof;  // width, depth, seed
attribute vec4 iCell;  // big roofs are furnished in parts: middle and size of this one
varying vec3 vWP;
varying vec3 vN;
varying vec4 vSkin;
varying float vUp;
varying vec4 vBulb;    // the lamp by the stairs (xyz from here, w: how warm; 0 = off)
${K}
${pa}
const float DEEP = 1.05; // the deck lies this far below the parapet's top
void main() {
  float seed = iRoof.z;
  vec2 size = iRoof.xy;
  vec2 lamp = stairLamp(size, seed), side = stairSide(lamp, size);
  vec3 p, n;
  float keep = 1.0;
  float own = fract(seed * 7.77 + iCell.x * 0.137 + iCell.y * 0.071);
  if (aItem.x < 0.5) {
    // The cabin stands behind its lamp; one per roof
    vec2 d = abs(lamp - iCell.xy) - iCell.zw * 0.5;
    keep = step(max(d.x, d.y), 0.0);
    vec2 z = -side, x = vec2(z.y, -z.x);
    p = vec3(lamp + x * position.x + z * position.z, position.y).xzy;
    n = vec3(x * normal.x + z * normal.z, normal.y).xzy;
  } else {
    // The kit lies on the roof in one of four turns, half of them mirrored
    float turn = floor(fract(own * 97.31) * 4.0), flip = fract(own * 53.7) < 0.5 ? 1.0 : -1.0;
    bool quarter = mod(turn, 2.0) > 0.5;
    vec2 room = (quarter ? iCell.wz : iCell.zw) - 1.5 - 2.0 * aSpot.z;
    vec2 c = (vec2(aSpot.x * flip, aSpot.y) + (h22(vec2(aItem.x, own * 313.0)) - 0.5) * 0.08) * max(room, 0.0);
    keep = step(h12(vec2(aItem.x * 3.7, own * 611.0)), aSpot.w) * step(aItem.y, iCell.z * iCell.w) * step(0.0, min(room.x, room.y));
    vec2 q = c + position.xz;
    vec2 cs = turn < 0.5 ? vec2(1.0, 0.0) : turn < 1.5 ? vec2(0.0, 1.0) : turn < 2.5 ? vec2(-1.0, 0.0) : vec2(0.0, -1.0);
    mat2 r = mat2(cs.x, -cs.y, cs.y, cs.x);
    // Not on top of the cabin
    vec2 away = abs(r * c + iCell.xy - (lamp + side * 2.6));
    keep *= step(aSpot.z + 2.4, max(away.x, away.y));
    p = vec3(r * q + iCell.xy, position.y).xzy;
    n = vec3(r * normal.xz, normal.y).xzy;
  }
  p *= keep;
  vUp = p.y;
  p.y -= DEEP;
  vec2 t = vec2(cos(iAt.w), sin(iAt.w));
  vec3 at = iAt.xyz + vec3(p.x * t.x + p.z * t.y, p.y, -p.x * t.y + p.z * t.x);
  vWP = at;
  vN = vec3(n.x * t.x + n.z * t.y, n.y, -n.x * t.y + n.z * t.x);
  vSkin = aSkin;
  if (aSkin.w > 5.5) {
    // Same paint as the walls below (facade.ts)
    float hue = fract((seed + 0.0) * 7.31);
    vSkin.rgb = mix(vec3(0.36, 0.35, 0.36), hue < 0.25 ? vec3(0.50, 0.42, 0.36) : hue < 0.45 ? vec3(0.34, 0.42, 0.46) : hue < 0.6 ? vec3(0.52, 0.48, 0.40) : hue < 0.7 ? vec3(0.48, 0.34, 0.36) : vec3(0.30, 0.31, 0.35), 0.75) * 0.9;
  }
  float br = fract(seed * 43.7);
  vec3 b = vec3(lamp.x, 1.2, lamp.y);
  vBulb = vec4(iAt.xyz + vec3(b.x * t.x + b.z * t.y, b.y, -b.x * t.y + b.z * t.x), br < 0.42 ? 0.0 : br > 0.6 ? 1.0 : 0.5);
  gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
  // The walls are plain boxes closed at the parapet's top; the sunken deck is only drawn on them.
  // What stands down there takes the depth of the spot it is seen through.
  if (p.y < 0.0 && cameraPosition.y > iAt.y + 0.05) {
    vec3 thru = mix(cameraPosition, at, (iAt.y + 0.02 - cameraPosition.y) / (at.y - cameraPosition.y));
    vec2 o = thru.xz - iAt.xz;
    vec2 l = abs(vec2(o.x * t.x - o.y * t.y, o.x * t.y + o.y * t.x));
    if (l.x < size.x * 0.5 && l.y < size.y * 0.5) {
      vec4 c = projectionMatrix * viewMatrix * vec4(thru, 1.0);
      gl_Position.z = c.z / c.w * gl_Position.w;
    }
  }
}`,Ia=`
varying vec3 vWP;
varying vec3 vN;
varying vec4 vSkin;
varying float vUp;
varying vec4 vBulb;
${K}
void main() {
  vec3 ray = normalize(vWP - cameraPosition), n = normalize(vN);
  float look = vSkin.w;
  vec2 q = vec2(vWP.x + vWP.z, vWP.y);
  vec4 gr = texture(uGrime, q / vec2(9.0, 7.0));
  vec3 lampTint = vBulb.w > 0.75 ? vec3(1.0, 0.62, 0.30) : vec3(0.70, 0.88, 1.0);
  float lit = step(0.25, vBulb.w) * uGlow;
  vec3 col;
  if (look > 3.5 && look < 5.5) col = look < 4.5 ? lampTint * 15.0 * lit : vSkin.rgb * 16.0 * step(-0.2, sin(uTime * 2.2 + vBulb.x)) * uGlow;
  else {
    vec3 alb = vSkin.rgb * (0.62 + 0.6 * gr.b) * (1.0 - 0.45 * gr.r);
    float ao = 0.4 + 0.6 * smoothstep(0.0, 1.6, vUp);
    vec3 L = vBulb.xyz - vWP;
    float d2 = dot(L, L);
    vec3 E = cityIrradiance(vWP, n) * ao + lampTint * lit * max(dot(n, L / sqrt(d2)), 0.0) * 9.0 / (1.0 + d2);
    float up = max(n.y, 0.0);
    float gloss = look < 0.5 || look > 5.5 ? 0.25 * up : look < 1.5 ? 0.9 : look < 2.5 ? 1.0 : 1.4;
    float rough = look < 0.5 || look > 5.5 ? 0.35 : look < 1.5 ? 0.22 : look < 2.5 ? 0.38 : 0.05;
    float f = look > 1.5 && look < 2.5 ? 0.35 : schlick(0.045, dot(-ray, n));
    col = alb * E * (look > 1.5 && look < 2.5 ? 0.6 : 1.0) + envAt(reflect(ray, n), rough) * f * gloss * ao;
  }
  col += uCyan * cascadeAt(vWP.xz).y * 1.4;
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}`,La=()=>new O({vertexShader:Fa,fragmentShader:Ia,uniforms:{...G}});function Ra(e,t){let n=(e,t)=>Math.floor(e/40)*1e3+Math.floor(t/40),r=new Map;for(let t of e.towers){let e=n(t.x,t.z),i=r.get(e);i?i.push(t):r.set(e,[t])}let i=e=>{for(let t of[-40,0,40])for(let i of[-40,0,40])if(r.get(n(e.x+t,e.z+i))?.some(t=>t!==e&&t.h>e.h+1&&Math.abs(t.x-e.x)<e.w/2&&Math.abs(t.z-e.z)<e.d/2))return!0;return!1},a=t=>e.partnerRoofs.some(e=>Math.abs(e.position.x-t.x)<45&&Math.abs(e.position.z-t.z)<45&&t.h===e.roofY)||e.screens.some(e=>e.kind===`partner`&&e.roofY===t.h&&Math.abs(e.position.x-t.x)<5)||i(t);return e.towers.filter(e=>Math.min(e.w,e.d)>8.5&&dr.some(n=>(n.x-e.x)*(n.x-e.x)+(n.y-e.h)*(n.y-e.h)+(n.z-e.z)*(n.z-e.z)<t*t)&&!a(e))}function za({city:e,quality:t}){let n=(0,j.useMemo)(()=>{let n=t.tier===`low`||t.isMobile,r=n?240:340,i=Ra(e,r),a=La(),o=new Ie;o.name=`roof clutter`;let s=[],c=[[Na(),!0],[Pa(),!1]].flatMap(([e,t])=>{let n=e.attributes();return s.push(n),ya(n,i.filter(e=>(e.style===2||e.style===3)===t).flatMap(e=>{let t=Math.max(1,Math.round(e.w/25)),n=Math.max(1,Math.round(e.d/25));return Array.from({length:t*n},(r,i)=>({...e,y:e.h,h:12,r:Math.max(e.w,e.d)/2,cell:[(i%t+.5)*(e.w/t)-e.w/2,(Math.floor(i/t)+.5)*(e.d/n)-e.d/2,e.w/t,e.d/n]}))}),{iAt:[4,e=>[e.x,e.y,e.z,e.rot]],iRoof:[3,e=>[e.w,e.d,e.seed]],iCell:[4,e=>e.cell]},a,e.coarse)});for(let e of c)o.add(e.mesh);return{root:o,material:a,all:c,shared:s,near:r,light:n}},[e,t.isMobile,t.tier]);return(0,j.useEffect)(()=>()=>{for(let e of n.all)e.mesh.geometry.dispose();for(let e of n.shared)e.dispose();n.material.dispose()},[n]),(0,j.useEffect)(()=>oa(n.root),[n]),ye(({camera:e})=>{for(let t of n.all)t.look(e.position,n.near+60,n.light?-1:130)}),(0,q.jsx)(`primitive`,{object:n.root})}var Ba=`
uniform vec3 uFogLow;
uniform vec3 uFogHigh;
uniform float uFogDensity;
vec3 applyFog(vec3 col, vec3 wp) {
  float d = length(cameraPosition - wp);
  float f = 1.0 - exp(-pow(d * uFogDensity, 1.55));
  f *= mix(1.0, 0.62, smoothstep(0.0, 520.0, wp.y));
  vec3 fc = mix(uFogLow, uFogHigh, smoothstep(-40.0, 650.0, wp.y));
  return mix(col, fc, clamp(f, 0.0, 1.0));
}
`,Va=e=>({uFogLow:{value:L.hazeLow},uFogHigh:{value:L.indigo},uFogDensity:{value:e}});function Ha({city:e}){let t=pe(e=>e.viewport.dpr),{geometry:n,material:r}=(0,j.useMemo)(()=>{let n=new oe().setFromPoints(e.beacons),r=new Float32Array(e.beacons.length).map((e,t)=>t*.618%1);return n.setAttribute(`aSeed`,new k(r,1)),{geometry:n,material:new O({transparent:!0,depthWrite:!1,blending:2,uniforms:{uTime:{value:0},uDpr:{value:t},uA:{value:L.magenta},uB:{value:L.ice}},vertexShader:`
        attribute float aSeed; uniform float uTime; uniform float uDpr; varying float vOn; varying float vSeed;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          vOn = step(0.82, fract(uTime * 0.5 + aSeed));
          vSeed = aSeed;
          gl_PointSize = (3.0 + 5.0 * vOn) * uDpr * clamp(400.0 / -mv.z, 0.6, 3.0);
        }
      `,fragmentShader:`
        uniform vec3 uA; uniform vec3 uB; varying float vOn; varying float vSeed;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d) * (0.25 + 0.75 * vOn);
          gl_FragColor = vec4(mix(uA, uB, step(0.5, vSeed)) * 2.4 * a, a);
        }
      `})}},[e,t]);return(0,j.useLayoutEffect)(()=>()=>{n.dispose(),r.dispose()},[n,r]),ye((e,t)=>{r.uniforms.uTime.value+=t}),(0,q.jsx)(`points`,{geometry:n,material:r,frustumCulled:!1})}var Ua=e=>{let t=Math.sin(e*127.1+11.7)*43758.5453;return t-Math.floor(t)},Wa=[`#ff3b30`,`#ff9f1c`,`#ffd23f`,`#1fbf6b`,`#ff4f93`].map(e=>new w(e));function Ga(e){let t=[L.cyan,L.magenta,L.violet,L.blue];return e.signs.map((e,n)=>{let r=e.h>e.w,i=Math.min(r?5.5:20,e.w),a=r?Math.min(22,e.h):Math.min(6.5,Math.max(e.h*.5,i*.24));return{at:e.position.clone().addScaledVector(new T(Math.sin(e.rotY),0,Math.cos(e.rotY)),-.25),rotY:e.rotY,w:i,h:a,d:.7,word:fi+Math.floor(Ua(n*3.7)*(pi-fi)),tone:t[e.color],kind:Ua(n*5.3)<.72?2:1}})}function Ka(e){let t=[],n=(e,t)=>e>-150&&e<190&&t>-520&&t<-190||Math.abs(e-Zn.x)<62&&t<Zn.z0+30&&t>Zn.z1+60;return e.forEach(e=>{if(!n(e.x,e.z)||e.rot||e.w<9||e.d<9)return;let r=e.x*7.3+e.z*3.1,i=[[e.x,e.z+e.d/2,0,e.w,0],[e.x+e.w/2,e.z,Math.PI/2,e.d,1],[e.x-e.w/2,e.z,-Math.PI/2,e.d,2]];for(let[n,a,o,s,c]of i){let i=new T(Math.sin(o),0,Math.cos(o)),l=new T(Math.cos(o),0,-Math.sin(o)),u=Math.floor(s/6.2);for(let d=0;d<u;d++){let f=r+c*31.7+d*5.13;if(Ua(f)>.5)continue;let p=((d+.5)/u-.5)*s,m=Math.floor(Ua(f+1)*3),h=Ua(f+2)<.34?Math.floor(Ua(f+3)*(fi+12)):fi+12+Math.floor(Ua(f+3)*32),g=Ua(f+4)<.55?Wa[Math.floor(Ua(f+5)*Wa.length)]:[L.cyan,L.magenta,L.violet,L.blue][Math.floor(Ua(f+5)*4)],_=new T(n,0,a).addScaledVector(l,p);if(Ua(f+6)<.5){let n=Ua(f+7)<.6,r=n?1.1+Ua(f+8)*.5:2.2+Ua(f+8)*1.2,a=n?3.6+Ua(f+9)*2.8:.9+Ua(f+9)*.5,s=Math.min(e.h-a/2-.6,5.2+a/2+Ua(f+10)*3.5);t.push({at:_.addScaledVector(i,.45+r/2).setY(s),rotY:o+Math.PI/2,w:r,h:a,d:.32,word:h,tone:g,kind:m})}else{let n=3.4+Ua(f+8)*2.4,r=1+Ua(f+9)*.9,a=Math.min(e.h-r/2-.5,5.3+r/2+Math.floor(Ua(f+10)*2.6)*3.2);t.push({at:_.addScaledVector(i,.24).setY(a),rotY:o,w:n,h:r,d:.36,word:h,tone:g,kind:m})}}}}),t}function qa(){return new O({uniforms:{...G},vertexShader:`
      attribute vec4 aAt; attribute vec4 aBox; attribute vec4 aTone;
      varying vec3 vWP; varying vec3 vN; varying vec3 vL; flat varying vec4 vBox; flat varying vec4 vTone; flat varying vec3 vFace;
      void main() {
        float s = sin(aAt.w), c = cos(aAt.w);
        vec3 p = position * aBox.xyz;
        vL = p; vFace = normal; vBox = aBox; vTone = aTone;
        vWP = aAt.xyz + vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
        vN = vec3(normal.x * c + normal.z * s, normal.y, -normal.x * s + normal.z * c);
        gl_Position = projectionMatrix * viewMatrix * vec4(vWP, 1.0);
      }`,fragmentShader:`
      varying vec3 vWP; varying vec3 vN; varying vec3 vL; flat varying vec4 vBox; flat varying vec4 vTone; flat varying vec3 vFace;
      ${K}
      void main() {
        vec3 ray = normalize(vWP - cameraPosition), N = normalize(vN);
        float word = floor(vBox.w), r = fract(vBox.w), kind = vTone.a;
        vec3 tone = vTone.rgb, alb = vec3(0.07), glow = vec3(0.0);
        vec2 q = vec2(vL.x * vFace.z, vL.y);
        vec2 dx = dFdx(q) * uFine, dy = dFdy(q) * uFine, fw = abs(dx) + abs(dy) + 1e-4;
        float px = max(fw.x, fw.y);
        if (abs(vFace.z) > 0.5) {
          vec2 e = vBox.xy * 0.5 - abs(q);
          float rim = 0.05 + 0.008 * vBox.y;
          float inside = smoothstep(rim - px, rim + px, min(e.x, e.y));
          // Upright signs are read with the head tilted
          bool up = vBox.y > vBox.x * 1.5;
          vec2 t = up ? vec2(q.y, -q.x) : q;
          vec2 size = (up ? vBox.yx : vBox.xy) - rim * 2.6;
          float ink = wordAt(t, size, word, up ? fw.yx : fw);
          // Tubes behind the panel, one of them tired
          float run = up ? q.y : q.x, across = (up ? q.x / vBox.x : q.y / vBox.y) * 2.0;
          float tubes = 0.80 + 0.20 * cos(across * 5.0) - 0.22 * step(0.72, h12(vec2(floor(run / 1.3), word + r * 7.0)));
          float alive = r > 0.94 ? 0.35 + 0.65 * step(0.32, vnoise(vec2(uTime * 7.0, word))) : 1.0;
          vec3 g = kind < 0.5 ? vec3(1.0, 0.93, 0.82) * 1.9 : kind < 1.5 ? tone * tone * 1.7 + 0.03 : vec3(0.012);
          vec3 l = kind < 0.5 ? tone * tone * tone * 0.4 : kind < 1.5 ? vec3(1.0, 0.96, 0.9) * 3.2 : (tone + 0.06) * 8.0;
          float line = kind > 1.5 ? smoothstep(px + 0.05, 0.0, abs(min(e.x, e.y) - rim * 2.0)) : 0.0;
          glow = (mix(g * tubes, l, ink) + (kind > 1.5 ? tone * line * 4.0 + tone * 0.05 : vec3(0.0))) * inside * alive * uIgnite * step(fract(r * 7.7), 0.3 + uAwake);
          // By day an unlit board is just printed plastic
          vec3 print = kind > 1.5 ? mix(vec3(0.03), tone * 0.35 + 0.1, ink) : mix(g * 0.32, min(l * 0.24, vec3(0.7)), ink);
          alb = mix(alb, mix(print, vec3(0.03), uNight), inside);
        }
        vec3 col = alb * cityIrradiance(vWP, N) + glow + envAt(reflect(ray, N), 0.35) * schlick(0.04, dot(-ray, N)) * 0.6;
        gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
      }`})}function Ja({city:e}){let t=(0,j.useMemo)(()=>{let t=[...Ga(e),...Ka(e.towers)],n=new ke(1,1,1),r=new E;r.index=n.index,r.setAttribute(`position`,n.getAttribute(`position`)),r.setAttribute(`normal`,n.getAttribute(`normal`));let i=new Float32Array(t.length*4),a=new Float32Array(t.length*4),o=new Float32Array(t.length*4);t.forEach((e,t)=>{i.set([e.at.x,e.at.y,e.at.z,e.rotY],t*4),a.set([e.w,e.h,e.d,e.word+Ua(t*1.9)*.98+.01],t*4),o.set([e.tone.r,e.tone.g,e.tone.b,e.kind],t*4)}),r.setAttribute(`aAt`,new f(i,4)),r.setAttribute(`aBox`,new f(a,4)),r.setAttribute(`aTone`,new f(o,4)),r.instanceCount=t.length;let s=new b(r,qa());return s.frustumCulled=!1,s.name=`wallsigns`,s},[e]);return(0,j.useEffect)(()=>void Ci(),[]),(0,j.useEffect)(()=>aa(t,{where:`near`}),[t]),(0,j.useEffect)(()=>()=>{t.geometry.dispose(),t.material.dispose()},[t]),(0,q.jsx)(`primitive`,{object:t})}var Ya=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Xa=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],Za=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]},Qa=(e,t,n=0,r=0,i=0)=>Array.from({length:e},(a,o)=>{let s=n-o/e*Math.PI*2;return[r+Math.cos(s)*t,i+Math.sin(s)*t]}),$a=(e,t,n=0,r=0,i=0)=>{let a=Math.cos(n),o=Math.sin(n);return[[-e/2,t/2],[e/2,t/2],[e/2,-t/2],[-e/2,-t/2]].map(([e,t])=>[r+e*a+t*o,i-e*o+t*a])},eo=class{pos=[];nor=[];tan=[];uv=[];size=[];info=[];ix=[];vert(e,t,n,r,i,a,o,s){return this.pos.push(...e),this.nor.push(...t),this.tan.push(...n),this.uv.push(r,i),this.size.push(a,o),this.info.push(s.seed,s.style,s.district??-1,s.led??0),this.pos.length/3-1}quad(e,t,n,r,i,a,o){let s=Za(Ya(t,e)),c=Za(Xa(s,Ya(r,e))),l=Math.hypot(...Ya(t,e)),u=Math.hypot(...Ya(r,e)),d=a??[[0,0],[l,0],[l,u],[0,u]],f=o??[l,u],p=[e,t,n,r].map((e,t)=>this.vert(e,c,s,d[t][0],d[t][1],f[0],f[1],i));this.ix.push(p[0],p[1],p[2],p[0],p[2],p[3])}loft(e,t,n={}){let r=n.lift??0,i=e[0].y,a=e[0].pts.length,o=e[e.length-1].y-i+r;for(let s=0;s<a;s++){let c=(s+1)%a,l=Math.max(...e.map(e=>Math.hypot(e.pts[c][0]-e.pts[s][0],e.pts[c][1]-e.pts[s][1]))),u=[];e.forEach((d,f)=>{let p=[d.pts[s][0],d.y,d.pts[s][1]],m=[d.pts[c][0],d.y,d.pts[c][1]],h=e[Math.min(f+1,e.length-1)],g=e[Math.max(f-+(f===e.length-1),0)],_=Za(Ya(m,p)),v=Za(Xa(_,[(h.pts[s][0]+h.pts[c][0]-g.pts[s][0]-g.pts[c][0])/2,h.y-g.y,(h.pts[s][1]+h.pts[c][1]-g.pts[s][1]-g.pts[c][1])/2])),y=v,b=v;if(n.smooth){let e=d.pts.reduce((e,t)=>[e[0]+t[0]/a,e[1]+t[1]/a],[0,0]);y=Za([p[0]-e[0],v[1],p[2]-e[1]]),b=Za([m[0]-e[0],v[1],m[2]-e[1]])}let x={...t,seed:(t.seed+s*.137)%1};u.push([this.vert(p,y,_,0,d.y-i+r,l,o,x),this.vert(m,b,_,l,d.y-i+r,l,o,x)])});for(let e=0;e<u.length-1;e++)this.ix.push(u[e][0],u[e][1],u[e+1][1],u[e][0],u[e+1][1],u[e+1][0])}}cap(e,t,n,r=!0){let i=e.reduce((t,n)=>[t[0]+n[0]/e.length,t[1]+n[1]/e.length],[0,0]),a=[0,r?1:-1,0],o=Math.min(...e.map((t,n)=>{let r=e[(n+1)%e.length];return Math.abs((r[0]-t[0])*(i[1]-t[1])-(r[1]-t[1])*(i[0]-t[0]))/(Math.hypot(r[0]-t[0],r[1]-t[1])||1)})),s=(e,r)=>this.vert([e[0],t,e[1]],a,[1+r,0,0],e[0],e[1],9999,9999,n),c=s(i,o),l=e.map(e=>s(e,0));l.forEach((e,t)=>{let n=l[(t+1)%l.length];this.ix.push(c,r?e:n,r?n:e)})}box(e,t,n,r,i,a,o,s,c,l=0){let u=$a(t-e,a-i,0,(e+t)/2,(i+a)/2);this.loft([{y:n,pts:u},{y:r,pts:u}],o,{lift:l}),s!==null&&this.cap(u,r,s??{...o,style:9}),c&&this.cap(u,n,c,!1)}bar(e,t,n,r){let i=Za(Ya(t,e)),a=Za(Math.abs(i[1])>.9?Xa(i,[1,0,0]):Xa(i,[0,1,0])),o=Xa(a,i),s=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([e,t])=>[a[0]*e*n*.5+o[0]*t*n*.5,a[1]*e*n*.5+o[1]*t*n*.5,a[2]*e*n*.5+o[2]*t*n*.5]),c=(e,t)=>[e[0]+t[0],e[1]+t[1],e[2]+t[2]];for(let n=0;n<4;n++){let i=(n+1)%4;this.quad(c(e,s[n]),c(e,s[i]),c(t,s[i]),c(t,s[n]),r)}}geometry(){let e=new oe,t=(t,n,r)=>e.setAttribute(t,new k(new Float32Array(n),r));return t(`position`,this.pos,3),t(`normal`,this.nor,3),t(`aTan`,this.tan,3),t(`aUv`,this.uv,2),t(`aSize`,this.size,2),t(`aInfo`,this.info,4),e.setIndex(this.ix),e}},to=`
attribute vec3 aTan;
attribute vec2 aUv;
attribute vec2 aSize;
attribute vec4 aInfo;
varying vec3 vWP;
varying vec3 vN;
varying vec3 vT;
varying vec2 vM;
flat varying vec2 vSize;
flat varying vec4 vInfo;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWP = w.xyz;
  vN = mat3(modelMatrix) * normal;
  vT = mat3(modelMatrix) * aTan;
  vM = aUv; vSize = aSize; vInfo = aInfo;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`,no=`
varying vec3 vWP;
varying vec3 vN;
varying vec3 vT;
varying vec2 vM;
flat varying vec2 vSize;
flat varying vec4 vInfo;
uniform float uLitY;
uniform float uPulse;
${$i}
void main() {
  float seed = vInfo.x, style = vInfo.y, dist = vInfo.z, led = vInfo.w;
  vec3 ray = normalize(vWP - cameraPosition);
  vec3 N = normalize(vN), T = normalize(vT - N * dot(vT, N)), B = cross(N, T);
  bool spire = dist < -1.5;
  vec3 accent = dist > -0.5 ? districtColor(dist) : uCyan;
  float boost = dist > -0.5 ? (1.0 - step(0.5, abs(dist - uDistrict))) * uDistrictAmt : 0.0;
  boost += uPulse;
  vec2 wave = cascadeAt(vWP.xz);
  vec2 dx = dFdx(vM) * uFine, dy = dFdy(vM) * uFine;
  vec2 fw = max(abs(dx) + abs(dy), vec2(1e-4));
  float px = max(fw.x, fw.y);
  float woke = wave.x;
  float climb = spire ? step(vWP.y, uLitY) : 0.0;
  vec4 gr = textureGrad(uGrime, grimeAt(vM, seed), dx / vec2(26.0, 38.0), dy / vec2(26.0, 38.0));
  Surf w = Surf(vec3(0.0), vec3(0.3), 0.0, 0.9, N);
  float sheen = 0.0;
  // Decks and undersides carry the distance to their edge in the tangent's length (see cap).
  bool flat_ = vSize.x > 5000.0;
  float inner = max(length(vT) - 1.0, 0.0);
  if (style < 7.5) {
    wallAt(w, T, vM, vSize, vec3(dot(ray, T), dot(ray, B), -dot(ray, N)), fw, gr, seed, style, accent, boost, max(woke, climb * 0.8));
    sheen = 0.02 * (1.0 - w.rough);
  } else {
    vec4 cc = textureGrad(uConcrete, vM / 6.3 + seed * 5.0, dx / 6.3, dy / 6.3);
    float far = clamp(px * 1.2, 0.0, 1.0);
    if (style < 8.5) {
      // Metal cladding with open joints
      vec2 j = abs(fract(vM / vec2(3.0, 1.5)) - 0.5);
      float seam = mix(max(smoothstep(0.49, 0.497, j.x), smoothstep(0.485, 0.494, j.y)), 0.03, far);
      float tone = h12(floor(vM / vec2(3.0, 1.5)) + seed * 91.0);
      w.albedo = vec3(0.10, 0.108, 0.135) * (0.8 + 0.35 * tone) * (1.0 - 0.35 * gr.r) * (1.0 - 0.8 * seam);
      w.rough = 0.30 + 0.2 * gr.g; w.gloss = 0.75 * (1.0 - seam);
    } else if (style < 9.5) {
      float lie = gr.a + (cc.r - 0.5) * 0.10 - (1.0 - uWet) * 0.30;
      float wet = smoothstep(0.36, 0.60, lie), pool = smoothstep(0.585, 0.63, lie);
      w.albedo = vec3(0.30, 0.29, 0.31) * (0.55 + 0.6 * cc.g) * (1.0 - 0.42 * wet);
      w.rough = mix(0.62, 0.03, pool); w.gloss = mix(0.18, 1.0, max(pool, wet * 0.45));
      // Lights along the rail, and what the city's haze sends back down
      w.emit = w.albedo * mix(accent, vec3(1.0, 0.72, 0.42), 0.55) * (1.5 * exp(-inner / 1.3) + 0.35 * exp(-inner / 7.0)) * uGlow;
    } else if (style < 10.5) {
      // White paint under work lights from below; the district's colour only tints its shaded side
      w.albedo = mix(vec3(0.56), vec3(0.30, 0.31, 0.32), uNight) * (0.85 + 0.2 * cc.g) * (1.0 - 0.35 * gr.r); w.rough = 0.35; w.gloss = 0.5;
      w.emit = w.albedo * vec3(1.0, 1.04, 1.10) * (1.5 * max(dot(N, normalize(vec3(0.45, -0.35, 0.82))), 0.0) + 0.05) * uGlow;
    }
    else if (style < 11.5) { w.albedo = vec3(0.13, 0.13, 0.15) * (0.7 + 0.6 * cc.g); w.rough = 0.5; w.gloss = 0.4; }
    else { w.albedo = vec3(0.50, 0.46, 0.42) * (0.65 + 0.5 * cc.g) * (1.0 - 0.45 * gr.r); w.rough = 0.85; w.gloss = 0.1; }
  }
  vec2 e = flat_ ? vec2(99.0, inner) : min(vM, vSize - vM);
  vec3 col = lightIt(w, N, vWP, 1.0, ray, sheen);
  col += strips(style < 7.5 ? vSize.y - vM.y : e.y, e.x, led, px, accent, w.albedo, (3.8 + boost * 11.5 + woke * 4.0) * uIgnite);
  if (spire && uLitY > 0.0) col += uCyan * (ledLine(abs(vWP.y - uLitY), 0.35, px) * 9.0 + exp(-abs(vWP.y - uLitY) * 0.16) * 0.10);
  col += uCyan * wave.y * 1.4;
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}
`;function ro(){return new O({vertexShader:to,fragmentShader:no,uniforms:{...G,uLitY:{value:-1},uPulse:{value:0}}})}function io(e,t){return new O({uniforms:{...G,uShine:{value:e.clone().multiplyScalar(t)},uAmount:{value:1}},vertexShader:`
      varying vec3 vWP;
      void main() {
        vec4 p = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
        #endif
        vec4 w = modelMatrix * p; vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
      }`,fragmentShader:`
      varying vec3 vWP; uniform vec3 uShine; uniform float uAmount;
      ${K}
      void main() { gl_FragColor = vec4(airInline(uShine * uAmount * uGlow + vec3(0.32) * skyLight(vWP, vec3(0.0, 1.0, 0.0)), vWP, cameraPosition), 1.0); }`})}var ao=9,oo=8,so=10,co=11,lo=e=>(e.traverse(e=>e.layers.enable(2)),e),uo={half:11,spring:47};function fo(e){let t=B.plinthHeight,n=B.position.z-6,r=B.position.x-320,i=B.position.x+320,a=gt(640),o=[1,0,2,1,0,1,0,1,2],s=0;for(let t=Math.floor(r/80);t*80<i;t++){let c=Math.max(r,t*80+11),l=Math.min(i,(t+1)*80-11);if(l-c<12)continue;let u=a()*3-1.5;e.box(c,l,0,116,n-22,n+21+u,{seed:a(),style:o[s++%o.length],led:.2},null)}e.box(r,i,116,t,n-23,n+23,{seed:.31,style:1,led:.5},{seed:.4,style:ao},{seed:.2,style:oo});for(let t=Math.ceil(r/80);t*80<i;t++){let r=t*80;if(t!==0){e.box(r-11,r+11,38,116,n-20,n+18,{seed:a(),style:3,led:0},null,{seed:.7,style:oo});continue}let i=Array.from({length:19},(e,t)=>[r+Math.cos(Math.PI-t/18*Math.PI)*uo.half,uo.spring+Math.sin(t/18*Math.PI)*uo.half]),o={seed:.52,style:oo};for(let t=0;t<18;t++){let[r,a]=i[t],[s,c]=i[t+1];e.quad([r,a,n+21],[s,c,n+21],[s,116,n+21],[r,116,n+21],o,[[r+11,a],[s+11,c],[s+11,116],[r+11,116]],[22,116]),e.quad([s,c,n-22],[r,a,n-22],[r,116,n-22],[s,116,n-22],o,[[s+11,c],[r+11,a],[r+11,116],[s+11,116]],[22,116]);for(let t=0;t<5;t++){let i=n+21-t*8.6;e.quad([r,a,i-8.6],[r,a,i],[s,c,i],[s,c,i-8.6],{seed:.3,style:oo,led:.8})}}}}function po(e){let t={seed:.15,style:co},n=B.position.z-7,r=B.position.x-222,i=B.position.x+222,a=B.plinthHeight,o=a+61,s=(i-r)/30;for(let i=0;i<=30;i++){let c=r+i*s;e.bar([c,a,n],[c,o+(i%5==0?5:0),n],i%5==0?1.1:.7,t),i%2==0&&e.bar([c,a,n-13],[c,o-8,n],.7,t)}for(let s=a+6;s<=o;s+=11)e.bar([r,s,n],[i,s,n],s===a+6?1.2:.6,t);for(let i=0;i<30;i++)for(let o=0;o<5;o++)(i+o)%2==0&&e.bar([r+i*s,a+6+o*11,n],[r+(i+1)*s,a+17+o*11,n],.35,t)}function mo(e){let{center:t,height:n,radius:r,bridgeY:i,bridgeTo:a}=z,o=Math.PI/8,s=(e,n=8)=>Qa(n,e,o,t.x,t.z),c=(e,t=.9)=>({seed:e,style:0,district:-2,led:t}),l={seed:.66,style:ao,district:-2},u={seed:.2,style:oo,district:-2};e.loft([{y:0,pts:s(r*2.4)},{y:34,pts:s(r*2.24)}],{seed:.13,style:1,district:-2,led:.6}),e.cap(s(r*2.24),34,l),e.loft([{y:34,pts:s(r*1.8)},{y:60,pts:s(r*1.72)}],c(.41,.6),{lift:4.6}),e.cap(s(r*1.72),60,l);for(let[t,n,i,a,o]of[[60,262,1.2,1.05,.23],[268,498,1,.86,.57],[504,704,.8,.64,.81]])e.loft(Array.from({length:13},(e,o)=>({y:t+(n-t)*o/12,pts:s(r*(i+(a-i)*o/12))})),c(o),{lift:4.6}),s(r*i*1.02).forEach((i,o)=>{let c=s(r*a*1.02)[o];e.bar([i[0],t,i[1]],[c[0],n+7,c[1]],1.3,{seed:.9,style:co,district:-2})}),n<700&&(e.loft([{y:n,pts:s(r*a*1.08)},{y:n+6,pts:s(r*a*1.1)}],{...u,led:.6}),e.cap(s(r*a*1.1),n+6,l),e.cap(s(r*a*1.08),n,u,!1));let d=e=>Qa(48,e,0,t.x,t.z);e.loft([{y:690,pts:d(r*.62)},{y:702,pts:d(r*.7)},{y:712,pts:d(r*.84)},{y:718,pts:d(r*.95)}],u,{smooth:!0}),e.loft([{y:718,pts:d(r*.95)},{y:n+3.9,pts:d(r*.95)}],{...u,led:.5},{smooth:!0}),e.cap(d(r*.95),n+3.9,l),e.bar([t.x,n+4,t.z-10],[t.x,n+76,t.z-10],1.4,{seed:.4,style:co});for(let r of[0,2.1,4.2])e.bar([t.x+Math.cos(r)*7,n+4,t.z-10+Math.sin(r)*7],[t.x,n+34,t.z-10],.5,{seed:.4,style:co});let f=t.x+r*.84,p=a.x-28,m={seed:.35,style:co};e.box(f,p,i-2,i+2,t.z-8,t.z+8,{...u,led:.5},l,u);for(let n=0;n<16;n++){let r=f+(p-f)*n/16,a=f+(p-f)*(n+1)/16;for(let o of[t.z-7,t.z+7])e.bar([r,i-2,o],[(r+a)/2,i-9,o],.6,m),e.bar([(r+a)/2,i-9,o],[a,i-2,o],.6,m),n<15&&e.bar([(r+a)/2,i-9,o],[(r+a)/2+(a-r),i-9,o],.8,m),e.bar([r,i+2,o],[r,i+3.2,o],.12,m)}let h=t.x+r+(a.x-t.x-r-25)/2;e.box(h-23,h+23,i-1.2,i+2.05,t.z-23,t.z+23,{...u,led:.6},l,u);for(let n of[-1,1])for(let r of[-1,1])e.bar([h+n*21,i-1,t.z+r*21],[h+n*4,i-24,t.z],1.1,m);let g=a.x,_=a.z;e.box(g-28,g+28,0,452,_-28,_+28,{seed:.77,style:1,led:.6},{seed:.5,style:ao}),e.box(g-21,g+21,452,540,_-21,_+21,{seed:.12,style:0,led:.9},{seed:.5,style:ao},void 0,4.6),e.box(g-9,g+9,540,560,_-9,_+9,{seed:.3,style:oo},{seed:.5,style:ao})}function ho(e){let t=e=>({seed:.2+e*.1,style:ao,district:e});{let n=Jn[0];for(let r=0;r<30;r++){let i=1-r*.012,a=$a(54*i,30*i,r*.115,n.x,n.z),o={seed:(.17+r*.071)%1,style:0,district:0,led:.55};e.loft([{y:r*9,pts:a},{y:r*9+8.3,pts:a}],o,{lift:r===0?0:4.6}),e.cap(a,r*9+8.3,t(0)),r&&e.cap(a,r*9,{seed:.4,style:oo,district:0},!1)}e.loft([{y:0,pts:Qa(12,9,0,n.x,n.z)},{y:296,pts:Qa(12,6,0,n.x,n.z)}],{seed:.6,style:oo,district:0})}{let n=Jn[1];e.loft(Array.from({length:15},(e,t)=>({y:316*t/14,pts:Qa(28,30-10*t/14,0,n.x,n.z)})),{seed:.44,style:1,district:1,led:.6}),e.cap(Qa(28,20,0,n.x,n.z),316,t(1)),e.loft([{y:316,pts:Qa(14,4.4,0,n.x,n.z)},{y:334,pts:Qa(14,3.4,0,n.x,n.z)}],{seed:.3,style:so,district:1},{smooth:!0}),e.box(n.x-3.4,n.x+3.4,332,340,n.z-9,n.z+13,{seed:.3,style:so,district:1},{seed:.3,style:so,district:1},{seed:.3,style:so,district:1})}{let t=Jn[2];e.loft(Array.from({length:27},(e,n)=>({y:440*n/26,pts:Qa(4,34-30.5*n/26,Math.PI/4,t.x,t.z)})),{seed:.71,style:0,district:2,led:.9}),e.bar([t.x,438,t.z],[t.x,474,t.z],.7,{seed:.4,style:co})}{let n=Jn[3];e.box(n.x-21,n.x+21,0,236,n.z-21,n.z+21,{seed:.27,style:1,district:3,led:.8},t(3)),e.box(n.x-14,n.x+14,236,262,n.z-14,n.z+14,{seed:.61,style:0,district:3,led:.6},t(3),void 0,4.6)}{let n=Jn[4];e.box(n.x-35,n.x+35,0,70,n.z-35,n.z+35,{seed:.52,style:4,district:4,led:.95},t(4))}{let n=Jn[5];e.box(n.x-23,n.x+23,0,250,n.z-23,n.z+23,{seed:.36,style:1,district:5,led:.9},t(5)),e.box(n.x-17,n.x+17,250,280,n.z-17,n.z+17,{seed:.83,style:0,district:5,led:.6},t(5),void 0,4.6);for(let t=0;t<8;t++){let r=t/8*Math.PI*2,i=[n.x+Math.cos(r)*9,280,n.z+Math.sin(r)*9],a=[n.x+Math.cos(r)*25,350,n.z+Math.sin(r)*25];e.bar(i,a,1,{seed:.4,style:co});let o=(t+1)/8*Math.PI*2;for(let t of[.35,.7])e.bar([i[0]+(a[0]-i[0])*t,280+70*t,i[2]+(a[2]-i[2])*t],[n.x+Math.cos(o)*(9+16*t),280+70*t,n.z+Math.sin(o)*(9+16*t)],.35,{seed:.4,style:co})}}}function go(e){let t=e=>{let t=D.lerp(5.6,.9,e**.8)*(e<.08?.5+e*6:1),n=t*D.lerp(.42,.14,e),r=D.lerp(.9,.05,e);return Array.from({length:10},(e,i)=>{let a=-(i/10)*Math.PI*2,o=Math.cos(a)*t*.5,s=Math.sin(a)*n*.5;return[o*Math.cos(r)-s*Math.sin(r),o*Math.sin(r)+s*Math.cos(r)]})};e.loft(Array.from({length:11},(e,n)=>({y:2+60*n/10,pts:t(n/10)})),{seed:.2,style:so,district:1},{smooth:!0})}function _o(){let e=(0,j.useMemo)(()=>{let e=ro(),t=ro(),n=new eo;fo(n),po(n),mo(n),ho(n);let r=new Ie,i=(e,t,n=r)=>{let i=new b(e,t);return n.add(i),i};i(n.geometry(),e).frustumCulled=!1;let[a,o,s,c,l,u]=Jn,d=i(new Pe(30,.55,8,96),io(Vn[0],9));d.position.set(a.x,298,a.z),d.rotation.x=Math.PI/2;let f=new Ie;f.position.set(o.x,336,o.z+16);let p=new eo;go(p);let m=p.geometry();for(let t=0;t<3;t++)i(m,e,f).rotation.z=t/3*Math.PI*2;let h=new eo;h.loft([{y:0,pts:Qa(16,3.4)},{y:3,pts:Qa(16,3)},{y:5,pts:Qa(16,1.2)}],{seed:.2,style:so,district:1},{smooth:!0}),i(h.geometry(),e,f).rotation.x=Math.PI/2,r.add(f);let g=new Ie;g.position.set(c.x,330,c.z);let _=new eo;for(let e=0;e<72;e++){let t=e/72*Math.PI*2,n=(e+1)/72*Math.PI*2,r=(e,t,n)=>[Math.cos(e)*t,Math.sin(e)*t,n],i={seed:.33,style:e%6==0?oo:0,district:3,led:0},a={seed:.33,style:oo,district:3},o=[[e*5.6,4.6],[e*5.6+5.6,4.6],[e*5.6+5.6,14.6],[e*5.6,14.6]];_.quad(r(n,59,5),r(t,59,5),r(t,69,5),r(n,69,5),i,o,[403.2,15.4]),_.quad(r(t,59,-5),r(n,59,-5),r(n,69,-5),r(t,69,-5),i,o,[403.2,15.4]),_.quad(r(t,69,5),r(t,69,-5),r(n,69,-5),r(n,69,5),a),_.quad(r(n,59,5),r(n,59,-5),r(t,59,-5),r(t,59,5),a)}i(_.geometry(),t,g);let v=i(new Pe(58.4,.5,6,120),io(Vn[3],9),g);r.add(g);let y=[{s:56,y:118},{s:44,y:188},{s:34,y:244},{s:24,y:290}].map((t,n)=>{let r=new eo,a=t.s/2;r.box(-a,a,-a,a,-a,a,{seed:.2+n*.19,style:0,district:4,led:.95},{seed:.3,style:ao,district:4},{seed:.4,style:oo,district:4,led:.8},4.6);let o=i(r.geometry(),e);return o.position.set(l.x,t.y,l.z),o}),x=io(new w(1,.07,.05),26),S=new se(1.1,8,6),C=Array.from({length:8},(e,t)=>{let n=t/8*Math.PI*2,r=i(S,x);return r.position.set(u.x+Math.cos(n)*25,351,u.z+Math.sin(n)*25),r}),T=i(S,x);T.position.set(z.center.x,z.height+77,z.center.z-10);let E=i(S,x);return E.position.set(s.x,475,s.z),r.name=`skyline`,lo(r),{root:r,mat:e,pulse:t,halo:d,rotor:f,ring:g,beat:v,blocks:y,tips:C,top:T,needle:E}},[]);(0,j.useEffect)(()=>oa(e.root),[e]),(0,j.useEffect)(()=>()=>{e.root.traverse(e=>{let t=e;t.isMesh&&(t.geometry.dispose(),t.material.dispose())})},[e]);let t=(0,j.useRef)(0);return ye((n,r)=>{let i=t.current+=Math.min(r,.1);e.mat.uniforms.uLitY.value=H.floorsLitY,e.halo.rotation.z=i*.2,e.rotor.rotation.z=i*.42,e.ring.rotation.y=i*.1;let a=i%1.4,o=Math.exp(-a*7)+(a>.22?.55*Math.exp(-(a-.22)*7):0);e.beat.material.uniforms.uAmount.value=.45+o*1.2,e.pulse.uniforms.uPulse.value=o*.12,e.blocks.forEach((e,t)=>{e.position.y=[118,188,244,290][t]+Math.sin(i*.5+t)*2.2,e.rotation.y=i*.035*(t%2?1:-1)+t*.4}),e.tips.forEach((e,t)=>e.visible=Math.sin(i*2.4+t*.8)>-.2),e.top.visible=e.needle.visible=Math.sin(i*2.6)>-.1}),(0,q.jsx)(`primitive`,{object:e.root})}var vo={Y:[943,`M930 726L911 697Q804 531 728 404Q651 276 600 169L600 0L339 0L339 186Q302 261 252 340Q202 420 110 559Q38 665 0 726L280 726Q310 665 378 545Q446 423 471 373Q506 446 565 552Q634 676 658 726Z`],U:[920,`M632 727L880 727L880 329Q878 182 780 86Q681 -10 448 -10Q212 -10 125 82Q38 173 40 322L40 727L288 727L288 338Q288 294 294 266Q301 239 336 215Q372 191 451 191Q537 191 577 216Q617 240 624 270Q632 300 632 347Z`],G:[919,`M452 414L879 414L879 0L703 0L682 177Q652 82 575 36Q498 -10 387 -10Q286 -10 208 35Q129 80 84 164Q40 248 40 360Q40 539 147 643Q254 747 480 747Q609 747 708 705Q806 663 875 575Q830 552 699 483L674 469Q635 508 583 528Q531 547 473 547Q377 547 330 496Q283 446 283 372Q283 292 334 243Q384 194 488 194Q533 194 576 207Q618 220 647 252L452 252Z`],M:[1093,`M975 726L1053 0L794 0L778 518L678 0L416 0L314 514L299 0L40 0L118 726L458 726L545 253L621 726Z`],A:[943,`M671 0Q652 57 620 143L301 143L251 0L0 0L280 726L648 726L930 0ZM563 299Q525 404 485 509L461 574Q426 483 358 299Z`]},yo=B.size,bo=6.5,xo=10.6,So=1.1,Co=9;function wo(e,t,n){let r=[],i=null;for(let a of e.matchAll(/([MLQZ])([^MLQZ]*)/g)){let e=a[2].trim().split(/\s+/).map(Number),o=r=>t+e[r]*n,s=t=>e[t]*n;a[1]===`M`?i=new he().moveTo(o(0),s(1)):a[1]===`L`?i.lineTo(o(0),s(1)):a[1]===`Q`?i.quadraticCurveTo(o(0),s(1),o(2),s(3)):r.push({shape:i,pts:i.getPoints(8).map(e=>[e.x,e.y])})}return r}var To=e=>e.reduce((t,n,r)=>t+n[0]*e[(r+1)%e.length][1]-e[(r+1)%e.length][0]*n[1],0)/2;function Eo(e){let t=yo/1e3,r=15*t,i=[...e].map(e=>vo[e]);if(i.some(e=>!e))return null;let a=i.reduce((e,n)=>e+n[0]*t+r,-r),o=-a/2,s=[],c=[];for(let[e,n]of i){let i=wo(n,o,t),a=i.filter(e=>To(e.pts)<0),l=i.filter(e=>To(e.pts)>=0);for(let e of a){let t=new Ae;t.curves=e.shape.curves,t.holes=l.map(e=>e.shape),s.push(t)}i.forEach(e=>c.push(e.pts)),o+=e*t+r}let l=new p(s,{depth:bo,bevelEnabled:!1,curveSegments:10});l.translate(0,0,-6.5);let d=.76*yo,f=Math.ceil(a/So),m=Math.ceil(d/So),h=new Float32Array(f*m).fill(81),g=-a/2+.5*So,_=-.015*yo+.5*So,v=(e,t,n,r)=>[Math.max(0,Math.ceil((Math.min(e,t)-Co-n)/So)),Math.min(r-1,Math.floor((Math.max(e,t)+Co-n)/So))];for(let e of c)e.forEach(([t,n],r)=>{let[i,a]=e[(r+1)%e.length],[o,s]=[i-t,a-n],c=o*o+s*s||1,[l,u]=v(t,i,g,f),[d,p]=v(n,a,_,m);for(let e=d;e<=p;e++)for(let r=l;r<=u;r++){let i=g+r*So-t,a=_+e*So-n,l=Math.max(0,Math.min(1,(i*o+a*s)/c)),u=(i-o*l)**2+(a-s*l)**2;u<h[e*f+r]&&(h[e*f+r]=u)}});let y=Uint8Array.from(h,e=>Math.sqrt(e)/Co*255),b=new n(y,f,m,Ce);return b.minFilter=b.magFilter=we,b.unpackAlignment=1,b.needsUpdate=!0,{geometry:l,edge:b,width:a,rect:new u(-a/2,-.015*yo,1/(f*So),1/(m*So))}}var Do=`
varying vec3 vWP; varying vec3 vL; varying vec3 vN;
void main() { vL = position; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }
`,Oo=`
varying vec3 vWP; varying vec3 vL; varying vec3 vN;
uniform sampler2D uEdge; uniform vec4 uRect; uniform float uPower;
${K}
void main() {
  float d = texture(uEdge, (vL.xy - uRect.xy) * uRect.zw).r * ${Co.toFixed(1)};
  float px = max(fwidth(vL.x), fwidth(vL.y));
  // Metal trim, then the milk-white face, brighter over the rows of LEDs behind it.
  float trim = 1.0 - smoothstep(0.45, 0.45 + px, d);
  float body = 0.30 + 0.70 * smoothstep(0.2, 7.5, d);
  vec2 m = vL.xy / 1.55;
  vec2 q = fract(m) - 0.5;
  float dots = exp(-dot(q, q) * 9.0);
  float fade = clamp(1.0 - px * 1.5, 0.0, 1.0);
  body *= mix(1.0, 0.82 + 0.55 * dots, fade);
  // Acrylic comes in sheets; each run of LEDs ages a little differently.
  vec2 sheet = floor(vL.xy / vec2(9.0, 16.0));
  body *= 0.90 + 0.16 * h12(sheet + 3.0);
  // One or two are tired.
  body *= mix(1.0, 0.72 + 0.16 * vnoise(vec2(uTime * 5.0, sheet.x * 7.0)), step(0.975, h12(sheet + 8.0)));
  vec2 js = abs(fract(vL.xy / vec2(9.0, 16.0)) - 0.5) * vec2(9.0, 16.0);
  body *= 1.0 - 0.22 * fade * max(smoothstep(4.42, 4.48, js.x), smoothstep(7.92, 7.98, js.y));
  // By day the milk-white sheets catch the light themselves; the lamps behind them stay on, turned down.
  vec3 lit = vec3(0.86, 0.93, 1.05) * body * uPower * mix(0.42, 1.0, uNight) + vec3(0.74, 0.76, 0.80) * dayLight(vWP, vN) * (0.8 + 0.2 * body);
  vec3 col = mix(lit, vec3(0.05) * cityIrradiance(vWP, vN) + uCyan * 0.9 * uGlow, trim);
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}
`,ko=`
varying vec3 vWP; varying vec3 vL; varying vec3 vN;
uniform float uPower;
${K}
void main() {
  vec3 n = normalize(vN);
  vec3 ray = normalize(vWP - cameraPosition);
  float back = (vL.z + ${bo.toFixed(1)}) / ${bo.toFixed(1)}; // 0 at the back edge, 1 at the face
  vec4 cc = texture(uConcrete, vec2(vL.x + vL.y, vL.z) / 7.0);
  vec3 alb = vec3(0.16, 0.17, 0.21) * (0.6 + 0.7 * cc.g);
  vec3 col = alb * cityIrradiance(vWP, n) + envAt(reflect(ray, n), 0.35) * schlick(0.12, dot(-ray, n)) * 0.8;
  // Halo tube behind the letter washes its own sides and the frame.
  col += uCyan * uPower * (0.34 * exp(-back * 7.0) + 0.05 * exp(-back * 1.6)) * mix(0.12, 1.0, uNight);
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}
`;function Ao(){let e=(0,j.useMemo)(()=>{let e=document.createElement(`canvas`);e.width=2048,e.height=64;let t=new Ne(e);t.wrapS=be,t.minFilter=m;let n=[A.edition,A.kind,A.location.hub].map(e=>e.toUpperCase()).join(`   ·   `),r=()=>{let r=e.getContext(`2d`);r.fillStyle=`#000`,r.fillRect(0,0,e.width,e.height),r.fillStyle=`#fff`,r.font=`44px ${ai}`,r.textBaseline=`middle`;let i=r.measureText(n+`   ·   `).width,a=Math.max(1,Math.round(e.width/i));r.setTransform(e.width/(i*a),0,0,1,0,0);for(let e=0;e<a;e++)r.fillText(n+`   ·   `,e*i,34);r.setTransform(1,0,0,1,0,0),t.needsUpdate=!0};r(),si().then(r);let i=new O({uniforms:{...G,uText:{value:t},uPower:{value:1}},vertexShader:`varying vec2 vU; varying vec3 vWP; void main() { vU = uv; vec4 w = modelMatrix * vec4(position, 1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`
        varying vec2 vU; varying vec3 vWP; uniform sampler2D uText; uniform float uPower;
        ${K}
        void main() {
          vec2 m = vU * vec2(640.0, 13.0);
          float px = max(fwidth(m.x), fwidth(m.y));
          vec2 cell = vec2(0.5);
          // Too far off to tell the dots apart: plain lettering, as the eye would see it.
          float blur = clamp(px * 1.6 - 0.2, 0.0, 1.0);
          vec2 id = mix((floor(m / cell) + 0.5) * cell, m, blur);
          float t = texture(uText, vec2(id.x / 416.0 + uTime * 0.010, id.y / 13.0)).r;
          vec2 q = fract(m / cell) - 0.5;
          float dot_ = mix(smoothstep(0.42, 0.30, length(q)) * 1.7, 0.75, clamp(px * 1.6, 0.0, 1.0));
          vec3 col = vec3(0.010, 0.012, 0.022) + uCyan * smoothstep(0.3 - 0.25 * blur, 0.7, t) * dot_ * 6.5 * uPower * mix(1.5, 1.0, uNight);
          gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
        }`}),a=new b(new Ee(640,13),i);return a.position.set(B.position.x,B.plinthHeight-13,B.position.z+17.4),a.layers.enable(2),{mesh:a,mat:i,tex:t}},[]);return(0,j.useEffect)(()=>()=>{e.mesh.geometry.dispose(),e.mat.dispose(),e.tex.dispose()},[e]),e}function jo(e,t){let n=new O({vertexShader:Do,fragmentShader:Oo,uniforms:{...G,uEdge:{value:e},uRect:{value:t},uPower:{value:5}}});return[n,new O({vertexShader:Do,fragmentShader:ko,uniforms:{...G,uPower:n.uniforms.uPower}})]}function Mo(){let e=(0,j.useRef)(null),t=Ao(),n=(0,j.useMemo)(()=>{let e=Eo(A.shortName.toUpperCase());if(!e)return null;let[t,n]=jo(e.edge,e.rect),r=new b(e.geometry,[t,n]);return r.position.y=xo,r.layers.enable(2),{...e,face:t,side:n,mesh:r}},[]);return(0,j.useEffect)(()=>()=>{n?.geometry.dispose(),n?.edge.dispose(),n?.face.dispose(),n?.side.dispose()},[n]),(0,j.useEffect)(()=>n?aa(n.mesh):void 0,[n]),ye(({size:r})=>{let i=.62+.38*I.ignition+I.cascade*.5,a=Gn(r.width/Math.max(1,r.height)),o=e.current;o&&(o.scale.setScalar(a),o.position.y=Kn(a),o.visible=H.f<3.6||H.f>6.9),n&&(n.face.uniforms.uPower.value=8*i),t.mat.uniforms.uPower.value=.4+.6*I.ignition}),(0,q.jsxs)(q.Fragment,{children:[(0,q.jsx)(`group`,{ref:e,name:`title`,position:[B.position.x,B.plinthHeight-4,B.position.z],children:n&&(0,q.jsx)(`primitive`,{object:n.mesh})}),(0,q.jsx)(`primitive`,{object:t.mesh})]})}var No=`(min-aspect-ratio: 8/5)`,Po={skillful:{src:yt,wide:.81},osen:{src:vt,wide:.765}},Fo=1024,{w:Io,h:Lo}=Dr,Ro=e=>{let t=Math.cos(e.rotY),n=Math.sin(e.rotY);return(r,i,a=0)=>[e.position.x+r*t+a*n,e.position.y+i,e.position.z-r*n+a*t]};function zo(e){let t=(0,j.useMemo)(()=>{let t=document.createElement(`canvas`),n=Math.round(Fo*Lo/Io);t.width=Fo,t.height=n*e.length;let r=new Ne(t);return r.colorSpace=me,r.premultiplyAlpha=!0,r.minFilter=m,r.anisotropy=8,Rr.needs((async()=>{let i=await Promise.all(e.map(async({id:e})=>{let t=new Image;return t.src=Po[e].src,await t.decode(),t})),a=t.getContext(`2d`);i.forEach((t,r)=>{let i=Fo*Po[e[r].id].wide,o=i*t.naturalHeight/t.naturalWidth;a.drawImage(t,(Fo-i)/2,(r+.5)*n-o/2,i,o)}),r.needsUpdate=!0})()),r},[e]);return(0,j.useEffect)(()=>()=>t.dispose(),[t]),t}function Bo(e){let t=[],n=[],r=[],i=[],a=[],o=[];e.forEach((s,c)=>{let l=Ro(s),u=1-c/e.length;for(let[o,c]of[[-1,-1],[1,-1],[1,1],[-1,1]])t.push(...l(o*Io/2,c*Lo/2)),n.push(Math.sin(s.rotY),0,Math.cos(s.rotY)),r.push((o+1)/2,u-(1-(c+1)/2)/e.length),i.push(o*Io/2,c*Lo/2),a.push(s.tone.r,s.tone.g,s.tone.b);o.push(...[0,1,2,0,2,3].map(e=>c*4+e))});let s=new oe,c=(e,t,n)=>s.setAttribute(e,new k(new Float32Array(t),n));return c(`position`,t,3),c(`normal`,n,3),c(`uv`,r,2),c(`aAt`,i,2),c(`aTone`,a,3),s.setIndex(o),s}function Vo(e){let t=new eo;return e.forEach((e,n)=>{let r=Ro(e),i={seed:.21+n*.4,style:8},a={seed:.15+n*.3,style:11},[o,s,c]=[Io/2,Lo/2,-1.8];t.quad(r(o,-s,c),r(-o,-s,c),r(-o,s,c),r(o,s,c),i),t.quad(r(o,-s,0),r(o,-s,c),r(o,s,c),r(o,s,0),i),t.quad(r(-o,-s,c),r(-o,-s,0),r(-o,s,0),r(-o,s,c),i),t.quad(r(-o,s,0),r(o,s,0),r(o,s,c),r(-o,s,c),i),t.quad(r(-o,-s,c),r(o,-s,c),r(o,-s,0),r(-o,-s,0),i);let l=e.roofY-e.position.y,u=[-24,-14.4,-4.8,4.8,14.4,24];u.forEach((e,n)=>{t.bar(r(e,l,-1.2),r(e,s-3,c-.5),.95,a),t.bar(r(e,l,c-13),r(e,s-6,c-.5),.7,a);let i=u[n+1];i!==void 0&&(t.bar(r(e,l,-1.2),r(i,-s,-1.2),.55,a),t.bar(r(i,l,-1.2),r(e,-s,-1.2),.55,a))}),t.bar(r(-o,-s-.7,.9),r(o,-s-.7,.9),.8,a)}),t.geometry()}var Ho=`
attribute vec2 aAt;
attribute vec3 aTone;
varying vec3 vWP; varying vec3 vN; varying vec2 vUv; varying vec2 vAt; flat varying vec3 vTone;
void main() { vN = mat3(modelMatrix) * normal; vUv = uv; vAt = aAt; vTone = aTone; vec4 w = modelMatrix * vec4(position, 1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }
`,Uo=`
varying vec3 vWP; varying vec3 vN; varying vec2 vUv; varying vec2 vAt; flat varying vec3 vTone;
uniform sampler2D uSheet;
${K}
void main() {
  float px = max(max(fwidth(vAt.x), fwidth(vAt.y)) * uFine, 1e-3);
  // As the city comes on, each sign strikes with a stutter, then holds.
  float turn = uMains - vTone.g * 0.12;
  float on = smoothstep(0.46, 0.48, turn) * mix(step(0.45, h11(floor(uTime * 15.0) + vTone.g * 90.0)), 1.0, smoothstep(0.60, 0.68, turn)) * (0.25 + 0.75 * uMains);

  // Dark sheet metal, washed by the logo in front of it and by the tube round the edge.
  vec2 sheet = vec2(${(Io/10).toFixed(3)}, ${(Lo/4).toFixed(3)});
  vec2 j = (0.5 - abs(fract(vAt / sheet) - 0.5)) * sheet;
  float seam = (1.0 - smoothstep(0.05, 0.05 + px, min(j.x, j.y))) * clamp(1.4 - px * 2.5, 0.0, 1.0);
  vec3 col = vec3(0.030, 0.031, 0.044) * (1.0 - 0.7 * seam) * cityIrradiance(vWP, normalize(vN));
  float spill = 0.55 * textureLod(uSheet, vUv, 4.0).a + 0.45 * textureLod(uSheet, vUv, 5.5).a;
  vec2 e = vec2(${(Io/2).toFixed(2)}, ${(Lo/2).toFixed(2)}) - abs(vAt);
  float tube = abs(min(e.x, e.y) - 1.2);
  col += vTone * on * (0.13 * spill + 0.30 * exp(-tube * 0.9));
  col = mix(col, vTone * 6.5 + 0.35, clamp((0.34 - tube) / px + 0.5, 0.0, 1.0) * on);

  // The logo: white acrylic a good deal brighter than the coloured parts, which keep their hue.
  vec4 logo = textureGrad(uSheet, vUv, dFdx(vUv) * uFine, dFdy(vUv) * uFine);
  float white = min(logo.r, min(logo.g, logo.b)) / max(max(logo.r, max(logo.g, logo.b)), 1e-3);
  col = col * (1.0 - logo.a) + logo.rgb * mix(3.4, 8.0, white * white) * (0.03 + 0.97 * on);
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}
`;function Wo({city:e}){let t=pe(e=>e.size);return(0,j.useMemo)(()=>t.width>0&&window.matchMedia(No).matches,[t])?(0,q.jsx)(Go,{signs:e.partnerRoofs}):null}function Go({signs:e}){let t=zo(e),n=(0,j.useMemo)(()=>{let n=new Ie;return n.name=`partners`,n.add(new b(Bo(e),new O({vertexShader:Ho,fragmentShader:Uo,uniforms:{...G,uSheet:{value:t}}})),new b(Vo(e),ro())),n.children.forEach(e=>e.layers.enable(2)),n},[e,t]);return(0,j.useEffect)(()=>oa(n),[n]),(0,j.useEffect)(()=>()=>n.children.forEach(e=>{e.geometry.dispose(),e.material.dispose()}),[n]),(0,q.jsx)(`primitive`,{object:n})}var Ko=36e5,qo=5.5*Ko;function Jo(){if(typeof location>`u`)return null;let e=new URLSearchParams(location.search).get(`at`)?.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/),t=e?Date.parse(`${e[1]}T${e[2]}:00+05:30`):NaN;return Number.isFinite(t)?t:null}var Yo={shift:0,start:typeof performance>`u`?0:performance.now(),fixed:Jo(),now(){return(this.fixed===null?Date.now():this.fixed+performance.now()-this.start)+this.shift},get live(){return this.fixed===null&&Math.abs(this.shift)<6e4}},Xo=e=>new Date(e+qo),Zo=e=>(e+qo)%(24*Ko)/Ko;function Qo(e){let t=Xo(e),n=t.getUTCHours();return`${n%12||12}:${String(t.getUTCMinutes()).padStart(2,`0`)} ${n<12?`am`:`pm`}`}function $o(e){let t=Zo(e),n=t<12?t+24:t;return Math.max(.16,Math.min(F(16.5,19,n),1-.84*F(22.8,26,n)),.75*F(28.7,30.5,n)*(1-F(31,33,n)))}function es(e){let t=Zo(e);return Math.max(.12,t<12?F(5.5,9,t):1-.88*F(21.8,25.4,t))}function ts(e){let t=Zo(e),n=t<12?t+24:t;return F(17,19,n)*(1-F(25.5,26.8,n))}function ns(e,t){let n=Zo(e),r=F(7,11,n)*(1-F(16.8,19,n));return Math.max(1-.8*r,F(0,.4,t))}var rs=e=>{let t=Xo(e);return(Date.UTC(t.getUTCFullYear(),t.getUTCMonth(),t.getUTCDate())-Date.UTC(t.getUTCFullYear(),0,1))/864e5},is=(e,t,n,r,i)=>F(t,n,e)*(1-F(r,i,e));function as(e){let t=rs(e),n=is(t,165,195,275,330),r=is(t,40,75,140,165),i=[1+.55*r-.15*n,1+.1*r+.22*n,1-.2*r-.05*n],a=is(t,38,58,82,98),o=is(t,95,118,160,185);return a>o?{leaf:i,bloom:[.85,.2,.02],share:.3*a}:{leaf:i,bloom:[.75,.055,.025],share:.34*o}}var os=e=>{let t=Xo(e);return(t.getUTCMonth()+1)*100+t.getUTCDate()},ss=e=>Xo(e).getUTCFullYear()%4<2?114:115;function cs(e){let t=os(e);return t===ss(e)?1:t===ss(e)-1||t===ss(e)+1?.55:t>=1220||t<=126?.16:t<220||t>1120?.07:.03}var ls=e=>os(e)===ss(e),us=e=>[126,815].includes(os(e));function ds(e){let t=Xo(e);return(t.getTime()-Date.UTC(t.getUTCFullYear(),0,1))/1e3}var fs=e=>({temp:e[1],humid:e[2]/100,low:e[3]/100,mid:e[4]/100,high:e[5]/100,fog:e[6]/100,wind:e[7],from:e[8],rain:e[9]});function ps(e,t,n){let r=(e,t)=>e+(t-e)*n,i=((t.from-e.from)%360+540)%360-180;return{temp:r(e.temp,t.temp),humid:r(e.humid,t.humid),low:r(e.low,t.low),mid:r(e.mid,t.mid),high:r(e.high,t.high),fog:r(e.fog,t.fog),wind:r(e.wind,t.wind),rain:r(e.rain,t.rain),from:(e.from+i*n+360)%360}}function ms(e,t){let n=t/1e3,r=e.length;if(!r||n<e[0][0]-10800||n>e[r-1][0])return null;if(n<=e[0][0])return fs(e[0]);let i=e.findIndex(e=>e[0]>=n),[a,o]=[e[i-1],e[i]];return o[0]-a[0]>21600?null:ps(fs(a),fs(o),(n-a[0])/(o[0]-a[0]))}var hs=[[10,26,.5,.02,.08,.18],[12,29,.4,.01,.06,.16],[17,34,.28,.01,.08,.18],[22,39,.22,.02,.1,.2],[25,40,.3,.06,.12,.2],[25,36,.58,.35,.35,.35],[23,30,.82,.6,.55,.45],[22,28,.86,.65,.55,.45],[21,30,.75,.4,.35,.35],[18,32,.52,.08,.12,.2],[14,29,.46,.03,.08,.18],[11,27,.5,.02,.08,.18]];function gs(e){let t=Xo(e),n=t.getUTCMonth()+(t.getUTCDate()-15)/30,r=Math.floor(n),[i,a]=[hs[(r+12)%12],hs[(r+13)%12]],o=i.map((e,t)=>e+(a[t]-e)*(n-r)),s=t.getUTCHours()+t.getUTCMinutes()/60,c=.5+.5*Math.cos((s-15)/24*2*Math.PI);return{temp:o[0]+(o[1]-o[0])*c,humid:Math.min(1,o[2]*(1.25-.5*c)),low:o[3],mid:o[4],high:o[5],fog:0,wind:2.2,from:250,rain:0}}function _s(e,t){if(e.rain>2.5)return`heavy rain`;if(e.rain>.15)return`rain`;if(e.fog>.4)return`fog`;let n=1-(1-e.low)*(1-e.mid);return n>.85?`overcast`:n>.5?`cloudy`:n>.2?`some cloud`:e.high>.4?`thin high cloud`:t?`clear sky`:`clear night`}var vs=e=>1.5+1.6*F(.45,.95,e.humid)+3*e.fog+(e.rain>.1?.8:0),ys=Yo.now(),bs={ms:ys,sun:On(ys),moon:kn(ys),planets:jn(ys),weather:gs(ys),reported:!1,station:null,lights:null,night:1,lamps:1,awake:1,bustle:1,stalls:1,wet:1,haze:2},xs=[],Ss=null,Cs=!0,ws=0,Ts=new Set;function Es(e){return Ts.add(e),()=>void Ts.delete(e)}var Ds=()=>Ts.forEach(e=>e());function Os(e){let t=bs,n=Yo.now();Math.abs(n-t.ms)>6e4&&(ws+=.09),(Math.abs(n-t.ms)>2e3||Cs)&&(t.sun=On(n),t.moon=kn(n),t.planets=jn(n),t.ms=n,t.station=Ss&&Math.abs(n-Ss.epoch)<6048e5?Ss:null);let r=ms(xs,n);t.reported=!!r,t.weather=Cs?r??gs(n):ps(t.weather,r??gs(n),1-Math.exp(-e*1.6)),t.haze=vs(t.weather),t.night=1-F(-11,-2,t.sun.alt),t.lamps=1-F(-4.6,-.6,t.sun.alt),t.awake=$o(n),t.bustle=es(n),t.stalls=ts(n),t.wet=ns(n,t.weather.rain),Cs=!1,ws+=e,ws>1&&(ws=0,Ds())}var ks=e=>!!e&&Array.isArray(e.hours)&&e.hours.every(e=>Array.isArray(e)&&e.length>=10&&e.every(Number.isFinite)),As=null;function js(){return As??=(async()=>{let e=12e4;try{let t=await fetch(`/api/sky`,{signal:AbortSignal.timeout(8e3)}),n=t.ok?await t.json():null;if(!ks(n))return;e=108e5,xs=n.hours,Ss=n.station?Mn(...n.station):null,bs.lights=n.lights,performance.now()<6e3&&(Cs=!0),Ds()}catch{}finally{setTimeout(()=>As=null,e)}})()}function Ms(){Cs=!0}var Ns=`/assets/palace-D5C2JRrC.bin`,J={concrete:0,plaster:1,brick:2,pipe:3,tank:4,plastic:5,cloth:6,glass:7,lamp:8,steel:9,leaf:10,wood:11,rubber:12,tea:13,syrup:14,paper:15,clay:16,weave:17,screen:18,enamel:19,canvas:20},Ps=e=>({m:e,e:e.elements,n:new ne().getNormalMatrix(e).elements}),Fs=class{pos=[];nor=[];uv=[];col=[];look=[];index=[];stack=[Ps(new re)];get count(){return this.pos.length/3}place(e,t,n,r=[0,0,0],i=1){let a=new re().compose(new T(...e),new ve().setFromEuler(new d(r[0],t,r[2],`YXZ`)),new T(i,i,i));this.stack.push(Ps(a.premultiply(this.stack[this.stack.length-1].m))),n(),this.stack.pop()}vert(e,t,n,r,i){let{e:a,n:o}=this.stack[this.stack.length-1],[s,c,l]=e,[u,d,f]=t;this.pos.push(a[0]*s+a[4]*c+a[8]*l+a[12],a[1]*s+a[5]*c+a[9]*l+a[13],a[2]*s+a[6]*c+a[10]*l+a[14]);let p=o[0]*u+o[3]*d+o[6]*f,m=o[1]*u+o[4]*d+o[7]*f,h=o[2]*u+o[5]*d+o[8]*f,g=Math.sqrt(p*p+m*m+h*h)||1;return this.nor.push(p/g,m/g,h/g),this.uv.push(n,r),this.col.push(i.c[0],i.c[1],i.c[2]),this.look.push(i.m,i.seed??0,i.e??0),this.pos.length/3-1}sheet(e,t,n,r,i={}){let[a,o]=i.size??[1,1],s=.001,c=(i,c)=>{let l=[];for(let u=0;u<=n;u++){l.push([]);for(let d=0;d<=t;d++){let f=d/t,p=u/n,m=e(f,p),h=e(Math.min(1,f+s),p),g=e(Math.max(0,f-s),p),_=e(f,Math.min(1,p+s)),v=e(f,Math.max(0,p-s)),y=[h[0]-g[0],h[1]-g[1],h[2]-g[2]],b=[_[0]-v[0],_[1]-v[1],_[2]-v[2]],x=[y[1]*b[2]-y[2]*b[1],y[2]*b[0]-y[0]*b[2],y[0]*b[1]-y[1]*b[0]],S=(Math.sqrt(x[0]*x[0]+x[1]*x[1]+x[2]*x[2])||1)*(i?-1:1),C=[x[0]/S,x[1]/S,x[2]/S];l[u].push(this.vert([m[0]+C[0]*c,m[1]+C[1]*c,m[2]+C[2]*c],C,f*a,p*o,r))}}for(let e=0;e<n;e++)for(let n=0;n<t;n++){let[t,r,a,o]=[l[e][n],l[e][n+1],l[e+1][n+1],l[e+1][n]];i?this.index.push(t,a,r,t,o,a):this.index.push(t,r,a,t,a,o)}};c(!!i.flip,i.both?i.gap??.0015:0),i.both&&c(!i.flip,i.gap??.0015)}box(e,t,n,r={}){let[i,a,o]=t,s=Math.min(r.bevel??.006,i*.2,a*.2,o*.2),c=r.cell??.6,l=[[`+z`,[1,0,0],[0,1,0],[0,0,1],i,a,o],[`-z`,[-1,0,0],[0,1,0],[0,0,-1],i,a,o],[`+x`,[0,0,-1],[0,1,0],[1,0,0],o,a,i],[`-x`,[0,0,1],[0,1,0],[-1,0,0],o,a,i],[`+y`,[1,0,0],[0,0,-1],[0,1,0],i,o,a],[`-y`,[1,0,0],[0,0,1],[0,-1,0],i,o,a]];for(let[t,i,a,o,u,d,f]of l){if(r.skip?.includes(t))continue;let l=Math.max(1,Math.min(120,Math.ceil(u/c))),p=Math.max(1,Math.min(120,Math.ceil(d/c))),m=[0,...Array.from({length:l+1},(e,t)=>s+(u-2*s)*t/l),u],h=[0,...Array.from({length:p+1},(e,t)=>s+(d-2*s)*t/p),d],g=[];h.forEach((r,c)=>{g.push([]),m.forEach((l,p)=>{let _=p===0?-1:+(p===m.length-1),v=c===0?-1:+(c===h.length-1),y=l-u/2,b=r-d/2,x=f/2-(_||v?s*(_&&v?.58:.29):0),S=y-_*s*.29,C=b-v*s*.29,w=[o[0]+i[0]*_+a[0]*v,o[1]+i[1]*_+a[1]*v,o[2]+i[2]*_+a[2]*v],T=Math.sqrt(w[0]*w[0]+w[1]*w[1]+w[2]*w[2]);g[c].push(this.vert([e[0]+i[0]*S+a[0]*C+o[0]*x,e[1]+i[1]*S+a[1]*C+o[1]*x,e[2]+i[2]*S+a[2]*C+o[2]*x],[w[0]/T,w[1]/T,w[2]/T],t[1]===`y`?e[0]+y:l,t[1]===`y`?e[2]-b:r,n))})});for(let e=0;e<h.length-1;e++)for(let t=0;t<m.length-1;t++)this.index.push(g[e][t],g[e][t+1],g[e+1][t+1],g[e][t],g[e+1][t+1],g[e+1][t])}}block(e,t,n,r=``){let[i,a,o]=[t[0]/2,t[1]/2,t[2]/2],s=[[`+z`,[i,0,0],[0,a,0],[0,0,o],t[0],t[1]],[`-z`,[-i,0,0],[0,a,0],[0,0,-o],t[0],t[1]],[`+x`,[0,0,-o],[0,a,0],[i,0,0],t[2],t[1]],[`-x`,[0,0,o],[0,a,0],[-i,0,0],t[2],t[1]],[`+y`,[i,0,0],[0,0,-o],[0,a,0],t[0],t[2]],[`-y`,[i,0,0],[0,0,o],[0,-a,0],t[0],t[2]]];for(let[t,i,a,o,c,l]of s){if(r.includes(t))continue;let s=Math.hypot(...o)||1,u=[o[0]/s,o[1]/s,o[2]/s],d=(t,r)=>this.vert([e[0]+o[0]+i[0]*t+a[0]*r,e[1]+o[1]+i[1]*t+a[1]*r,e[2]+o[2]+i[2]*t+a[2]*r],u,(t+1)/2*c,(r+1)/2*l,n),[f,p,m,h]=[d(-1,-1),d(1,-1),d(1,1),d(-1,1)];this.index.push(f,p,m,f,m,h)}}tube(e,t,n,r=8,i=!0){let a=e.map(e=>new T(...e)),o=a.map((e,t)=>new T().subVectors(a[Math.min(t+1,a.length-1)],a[Math.max(t-1,0)]).normalize()),s=new T,c=Math.abs(o[0].y)>.9?new T(1,0,0):new T(0,1,0);s.crossVectors(o[0],c).normalize();let l=new T,u=[],d=0;a.forEach((e,i)=>{s.addScaledVector(o[i],-s.dot(o[i])).normalize(),l.crossVectors(o[i],s),i&&(d+=e.distanceTo(a[i-1]));let c=typeof t==`function`?t(i/Math.max(1,a.length-1)):t;u.push([]);for(let t=0;t<=r;t++){let a=t/r*Math.PI*2,o=Math.cos(a),f=Math.sin(a),p=[s.x*o+l.x*f,s.y*o+l.y*f,s.z*o+l.z*f];u[i].push(this.vert([e.x+p[0]*c,e.y+p[1]*c,e.z+p[2]*c],p,t/r*Math.PI*2*c,d,n))}});for(let e=0;e<u.length-1;e++)for(let t=0;t<r;t++)this.index.push(u[e][t],u[e+1][t+1],u[e][t+1],u[e][t],u[e+1][t],u[e+1][t+1]);if(i)for(let e of[0,a.length-1]){let t=o[e].clone().multiplyScalar(e?1:-1),i=[t.x,t.y,t.z],s=this.vert([a[e].x,a[e].y,a[e].z],i,0,0,n),c=u[e].map(e=>((e-0)*3,e)),l=this.count;c.forEach(e=>{this.pos.push(this.pos[e*3],this.pos[e*3+1],this.pos[e*3+2]),this.nor.push(this.nor[s*3],this.nor[s*3+1],this.nor[s*3+2]),this.uv.push(0,0),this.col.push(...n.c),this.look.push(n.m,n.seed??0,n.e??0)});for(let t=0;t<r;t++)this.index.push(s,l+t+ +!e,l+t+ +!!e)}}pipe(e,t,n,r,i=8,a=.45){let o=Math.max(1,Math.ceil(Math.hypot(t[0]-e[0],t[1]-e[1],t[2]-e[2])/a));this.tube(Array.from({length:o+1},(n,r)=>[e[0]+(t[0]-e[0])*r/o,e[1]+(t[1]-e[1])*r/o,e[2]+(t[2]-e[2])*r/o]),n,r,i)}turn(e,t,n=20){let r=(t,n)=>{let r=e[n][0]-e[t][0],i=e[n][1]-e[t][1],a=Math.hypot(r,i)||1;return[i/a,-r/a]},i=0,a=[];e.forEach(([o,s],c)=>{let l=c?r(c-1,c):r(0,1),u=c<e.length-1?r(c,c+1):l,d=c<e.length-1&&e[c+1][0]===o&&e[c+1][1]===s,f=c>0&&e[c-1][0]===o&&e[c-1][1]===s,p=d?l:f?u:[l[0]+u[0],l[1]+u[1]],m=Math.hypot(p[0],p[1])||1;c&&(i+=Math.hypot(o-e[c-1][0],s-e[c-1][1])),a.push([]);for(let e=0;e<=n;e++){let r=-(e/n)*Math.PI*2;a[c].push(this.vert([Math.cos(r)*o,s,Math.sin(r)*o],[Math.cos(r)*p[0]/m,p[1]/m,Math.sin(r)*p[0]/m],e/n*Math.PI*2*Math.max(o,.05),i,t))}});for(let e=0;e<a.length-1;e++)for(let t=0;t<n;t++)this.index.push(a[e][t],a[e][t+1],a[e+1][t+1],a[e][t],a[e+1][t+1],a[e+1][t])}turnAt(e,t,n,r=12){this.place(e,0,()=>this.turn(t,n,r))}ball(e,t,n,r=10){this.place(e,0,()=>this.turn(Array.from({length:Math.ceil(r/2)+1},(e,n)=>{let i=-Math.PI/2+n/Math.ceil(r/2)*Math.PI;return[Math.max(1e-4,Math.cos(i)*t),Math.sin(i)*t]}),n,r))}model(){let e=this.count,t=new Int8Array(e*4),n=new Uint8Array(e*4);for(let r=0;r<e;r++)for(let e=0;e<3;e++)t[r*4+e]=Math.round(this.nor[r*3+e]*127),n[r*4+e]=Math.round(Math.sqrt(Math.min(1,this.col[r*3+e]))*255);return{position:new Float32Array(this.pos),normal:t,colour:n,look:new Float32Array(this.look),uv:new Float32Array(this.uv),light:new Uint8Array(e*4),dir:new Int8Array(e*4),index:new Uint32Array(this.index)}}};function Is(e,t=e.index){let n=new oe;return n.setAttribute(`position`,new k(e.position,3)),n.setAttribute(`normal`,new k(e.normal,4,!0)),n.setAttribute(`aCol`,new k(e.colour,4,!0)),n.setAttribute(`aLook`,new k(e.look,3)),n.setAttribute(`aUv`,new k(e.uv,2)),n.setAttribute(`aLight`,new k(e.light,4,!0)),n.setAttribute(`aDir`,new k(e.dir,4,!0)),n.setIndex(new k(t,1)),n}var Y=(e,t,n=0,r=0)=>({m:e,c:t,seed:n,e:r}),X={...J,bulbs:21,lattice:22,folk:23,window:24,board:25},Ls={stone:[.17,.155,.14],cream:[.64,.54,.38],pale:[.7,.65,.55],maroon:[.23,.045,.032],wood:[.17,.085,.045],dark:[.05,.04,.036],steel:[.3,.3,.31]},Rs=(e=0)=>Y(X.concrete,Ls.stone,e),zs=(e=0)=>Y(X.plaster,Ls.cream,e),Z=Y(X.plaster,Ls.pale,.4),Bs=Y(X.wood,Ls.maroon,.3),Vs=[1,.6,.26],Hs=[1,.66,.34],Us=[1,.2,.46];function Ws(){let e=new Fs,t=new Fs,n=[],r=0,i=[],a=gt(1766),o=(e,t,r,i=.2,a,o)=>n.push({at:[e[0]+V.x,e[1],e[2]+V.front.z],power:[t[0]*r,t[1]*r,t[2]*r],r:i,aim:a,cone:o}),s=(t,n,r,i,a,o,s=1.1)=>e.sheet((e,o)=>[t+(n-t)*e,r+(i-r)*o,a],Math.max(1,Math.ceil((n-t)/s)),Math.max(1,Math.ceil((i-r)/s)),o,{size:[n-t,i-r]});function c(t,n,r,i,a,o){let{a:c,spring:l,rise:u,sill:d=0,depth:f=.5,wall:p}=o,m=c<.95?1:o.cusps??5,h=c<.5?4:c<.95?6:m*3,g=Array.from({length:h+1},(e,t)=>{let n=Math.PI*(1-t/h),r=Math.sin(n),i=m>1?1-.17*(1-Math.abs(Math.sin(n*m)))*(r>.02):1;return[Math.cos(n)*c,d+l+u*(r**.85*i+.16*r**10)]});i/2-c>.02&&(s(t-i/2,t-c,n,n+a,r,p),s(t+c,t+i/2,n,n+a,r,p)),d>0&&s(t-c,t+c,n,n+d,r,p);let _=(e,t)=>{let n=Math.min(e.length-1.0001,Math.max(0,t*(e.length-1))),r=Math.floor(n),i=n-r;return[e[r][0]+(e[r+1][0]-e[r][0])*i,e[r][1]+(e[r+1][1]-e[r][1])*i]};e.sheet((e,i)=>{let o=_(g,e);return[t+o[0],n+o[1]+(a-o[1])*i,r]},h,a-l-d>2.4?2:1,p,{size:[2*c,a-l]});let v=[[-c,d],[-c,d+l*.5],...g,[c,d+l*.5],[c,d]];if(e.sheet((e,i)=>{let a=_(v,e);return[t+a[0],n+a[1],r-f*i]},v.length-1,1,o.frame??p,{size:[l*2+u*2,f],flip:!0}),d>0&&e.sheet((e,i)=>[t-c+2*c*e,n+d,r-f*i],1,1,o.frame??p,{size:[2*c,f]}),o.back&&s(t-c,t+c,n+d,n+d+l+u*1.2,r-f,o.back,2),o.frame&&c>.6){let i=.16,a=v.map(([e,t])=>[e*(1+i/c),t>d+l?d+l+(t-d-l)*(1+i/u)+i*.4:t]);e.sheet((e,i)=>{let o=_(v,e),s=_(a,e);return[t+s[0]+(o[0]-s[0])*i,n+s[1]+(o[1]-s[1])*i,r+.09]},v.length-1,1,o.frame,{size:[6,i],flip:!0})}}function l(t,n,r,i,a,o=Z,s=1.5){let c=Math.ceil((n-t)/1.8);e.sheet((e,o)=>[t+(n-t)*e,r-a*.34*(1-o),i+a*(1-o)],c,1,o,{size:[n-t,a]}),e.sheet((e,o)=>[t+(n-t)*e,r-.14-a*.34*o,i+a*o],c,1,o,{size:[n-t,a],flip:!1}),e.sheet((e,o)=>[t+(n-t)*e,r-a*.34-.14+.14*o,i+a],c,1,o,{size:[n-t,.14]});for(let c=t+s/2;c<n;c+=s)e.block([c,r-.42,i+a*.3],[.17,.5,a*.6],o,`+y-z`)}function u(t,n,r,i,a,o=.95,c=1.05){let l=Math.round((n-t)/o),u=(n-t)/l;s(t,n,r,r+.55,i,a,1.6);for(let n=0;n<l;n++){let o=t+(n+.5)*u;e.sheet((e,t)=>[o+(e-.5)*u*.8*(1-.92*t*t),r+.55+c*.62*t,i],1,2,a,{size:[u,c]})}}let d=(t,n,r=7)=>{let i=Math.hypot(n[0]-t[0],n[1]-t[1],n[2]-t[2]),o=Math.abs(n[1]-t[1])>i*.7;e.sheet((e,r)=>[t[0]+(n[0]-t[0])*e+(o?(.5-r)*.2:0),t[1]+(n[1]-t[1])*e+(o?0:(r-.5)*.2),t[2]+(n[2]-t[2])*e+.05],Math.max(1,Math.ceil(i/6)),1,Y(X.bulbs,Hs,a(),r),{size:[i,.2]})},f=(t,n,r,i,a=Bs,o=.95)=>{e.sheet((e,a)=>[t+(n-t)*e,r+o*a,i],Math.ceil((n-t)/1.6),1,Y(X.lattice,a.c,.2),{size:[n-t,o]}),e.block([(t+n)/2,r+o,i],[n-t,.1,.16],a)},p=(t,n,r,i=8,a=2.2)=>e.place(t,0,()=>{for(let t=0;t<i;t++){let o=t/i*Math.PI*2;e.block([Math.cos(o)*n*.82,a/2,Math.sin(o)*n*.82],[.24,a,.24],r,`+y-y`)}e.turn([[n*.9,0],[n*.95,.15]],r,12),e.turn([[n*1.45,a-.12],[n*1,a+.18],[n*1,a+.18],[n*.98,a+.4],[n*1.02,a+n*.5],[n*.86,a+n*.98],[n*.5,a+n*1.35],[n*.16,a+n*1.55],[.06,a+n*1.62],[.06,a+n*1.62],[.1,a+n*1.72],[.02,a+n*2.1]],r,12),e.turn([[n*.95,a-.1],[n*1.45,a-.14]],r,12)});function m(t,n,r,i=2.3,o=2.7){let s=.95;e.block([t,n-.12,r+s/2],[i+.3,.22,1.15],Z,`-z`);for(let a of[-.7,0,.7])e.block([t+a*i*.5,n-.5,r+s*.3],[.15,.6,s*.55],Z,`-z+y`);let l=i/3;for(let e=-1;e<=1;e++)c(t+e*l,n,r+s,l,o,{a:l*.36,spring:.95,rise:.4,cusps:3,sill:.85,depth:.12,wall:Bs,back:Y(X.window,[.9,.55,.25],a(),1)});for(let l of[-1,1])e.place([t+l*i/2,n,r+s/2],l*Math.PI/2,()=>c(0,0,0,s,o,{a:.24,spring:.95,rise:.35,cusps:1,sill:.85,depth:.1,wall:Bs,back:Y(X.window,[.9,.55,.25],a(),1)}));e.sheet((e,a)=>{let s=(e-.5)*2;return[t+s*(i/2+.35),n+o+.75*(1-s*s)*(.55+.45*a)+.12-.35*(1-a),r+1.35*(1-a)]},6,1,Z,{size:[i,s]})}return e.place([V.x,0,V.front.z],0,()=>{let h=4.2,g=3*h,_=3.5;c(0,0,3,8,2*h,{a:2.55,spring:4.1,rise:2.7,cusps:7,depth:2.4,wall:Rs(),back:Y(X.wood,Ls.wood,.9),frame:Z}),e.box([-1.15,2.6,.9500000000000002],[2.2,5.2,.16],Y(X.wood,[.2,.1,.05],.7),{cell:.9,bevel:.03}),e.place([2.45,2.6,1.5],-1.15,()=>e.box([-1.05,0,0],[2.1,5.2,.16],Y(X.wood,[.2,.1,.05],.7),{cell:.9,bevel:.03})),o([0,5.7,2],Vs,15,.15),e.ball([0,5.7,2],.22,Y(X.lamp,Hs,0,26),8),e.pipe([0,5.9,2],[0,6.9,2],.02,Y(X.pipe,Ls.steel),5,2);for(let t of[-1,1]){for(let e of[0,h])c(t*6.5,e,3,5,h,{a:.72,spring:1,rise:.75,cusps:3,sill:1.35,depth:.45,wall:Rs(.2),back:Y(X.window,[.8,.5,.25],a(),+!!e),frame:Z});for(let n of[4,8.75])e.box([t*n,g/2,3.12],[.55,g,.4],Rs(.5),{cell:1.6,bevel:.05,skip:`-z`})}for(let e=-2;e<=2;e++)c(e*3.6,2*h,3,3.6,h,{a:.8,spring:1.25,rise:.8,cusps:5,sill:1.05,depth:.5,wall:Rs(.3),back:Y(X.window,[.95,.58,.28],a(),1),frame:Z});l(-9.2,9.2,8.5,3,.8,Rs(.6),1.8),l(-9.3,9.3,12.72,3,1.15);let v=(t,n,r,i,l)=>{let u=l.z??3,d=l.h??_,p=-n*r/2;for(let e=0;e<n;e++)c(p+(e+.5)*r,t,u,r,d,{a:i,spring:d*.5,rise:d*.24,cusps:l.cusps??5,depth:.32,wall:l.look??zs(),back:null});s(p,-p,t,t+d,u-2.1,zs(.6),1.2),e.sheet((e,n)=>[p-2*p*e,t+.02,u-2.1*n],n*2,1,Z,{size:[-2*p,2.1]}),e.sheet((e,n)=>[p-2*p*e,t+d-.06,u-2.1+2.1*n],n*2,1,Z,{size:[-2*p,2.1]});for(let e=0;e<n;e++)a()<.62&&s(p+(e+.28)*r,p+(e+.72)*r,t,t+d*.66,u-2.04,a()<.6?Y(X.window,[1,.6,.3],a(),1):Bs,2);f(p,-p,t+.02,u-.1);let m=Math.max(2,Math.round(n/2));for(let e=0;e<m;e++)o([p+(e+.5)*-2*p/m,t+d-.5,u-1.15],l.lit??Vs,l.power??3.4,.15)},y=(e,t,n,r=zs(.2))=>{s(-n,-t,e,e+_,3,r),s(t,n,e,e+_,3,r)};e.box([0,12.72,3.7],[13.4,.3,1.7],Z,{cell:1.4,bevel:.04});for(let t=-6;t<=6.01;t+=1.5)e.block([t,12.250000000000002,3.55],[.2,.75,1.1],Z,`+y-z`);v(12.850000000000001,7,1.82,.66,{z:4.35,h:3.25,look:Z,power:4});for(let t of[-1,1])e.place([t*6.37,12.850000000000001,3.68],t*Math.PI/2,()=>c(0,0,0,1.36,3.25,{a:.42,spring:1.5,rise:.6,cusps:3,depth:.2,wall:Z,back:null}));y(12.600000000000001,6.4,9),l(-6.7,6.7,16.1+.1,4.35,.9);let b=16.1,x=19.6;v(b,5,2.5,.98,{cusps:5,look:zs(.3)}),v(x,5,2.5,.98,{cusps:5,look:zs(.7)});for(let t of[b,x]){y(t,6.25,9),l(-9.2,9.2,t+.08,3,.75,Bs,2.2);for(let e of[-1,1])m(e*7.65,t+.35,3);for(let n=0;n<=5;n++)e.block([-6.25+n*2.5,t+_/2,3.1],[.22,_,.22],Bs,`+y-y-z`)}for(let e of[-1,1])m(e*7.7,12.900000000000002,3);v(23.1,9,2,.74,{cusps:5,look:Z,lit:[1,.45,.3],power:4.2}),l(-9.2,9.2,23.18,3,.8,Bs,2);let S=26.6;l(-9.4,9.4,26.75,3,1.35,Z,1.2),u(-9,9,26.700000000000003,3,zs(.1)),e.sheet((e,t)=>[-9+18*e,26.700000000000003,3-12*t],10,7,Z,{size:[18,12]});for(let t of[-1,1])e.place([t*9,0,-3],t*Math.PI/2,()=>{s(-6,6,0,g,0,Rs(.4),2);for(let e=0;e<4;e++)for(let t=-1;t<=1;t++)c(t*4,g+e*_,0,4,_,{a:.7,spring:1,rise:.6,cusps:3,sill:.9,depth:.35,wall:zs(.2+e*.1),back:Y(X.window,[.95,.58,.28],a(),1),frame:Bs});l(-6,6,26.75,0,1.2,Z,1.5),u(-6,6,26.700000000000003,0,zs(.3))});e.place([0,0,-9],Math.PI,()=>{s(-9,9,12,S,0,zs(.5),2),u(-9,9,26.700000000000003,0,zs(.3))});let C=26.700000000000003;for(let e=-1;e<=1;e++)c(e*2.7,C,1,2.7,3.5,{a:.95,spring:1.75,rise:.85,cusps:5,depth:.3,wall:Z,back:null});for(let t of[-1,1])e.place([t*4.05,C,-1.4000000000000004],t*Math.PI/2,()=>{for(let e of[-1.2,1.2])c(e,0,0,2.4,3.5,{a:.85,spring:1.75,rise:.85,cusps:5,depth:.3,wall:Z,back:null})});s(-4.05,4.05,C,30.200000000000003,-3.8,zs(.2)),e.sheet((e,t)=>{let n=(e-.5)*2,r=(t-.5)*2;return[n*5.1,30.000000000000004+2.5*(1-n*n)*(1-.72*r*r)+.35*(1-r*r)-.35*n*n,-1.4000000000000004-r*3.4]},16,10,Y(X.plaster,[.6,.42,.3],.5),{size:[10,7]});for(let t of[-2.4,0,2.4])e.turnAt([t,32.300000000000004-Math.abs(t)*.28,-1.4000000000000004],[[.1,0],[.24,.25],[.08,.5],[.16,.72],[.015,1.25]],Y(X.steel,[.7,.5,.2],.1),7);e.pipe([0,33.1,-1.4000000000000004],[0,40.5,-1.4000000000000004],.06,Y(X.steel,Ls.steel),6,3),o([0,29.400000000000002,-1.4000000000000004],Us,16,.3),o([-2.6,27.1,2.1],Us,9,.2),o([2.6,27.1,2.1],Us,9,.2);for(let e of[-1,1])o([e*9.2,28.300000000000004,3.4],Us,90,.4,[-e*.78,.5,-.38],[.3,.8]);for(let e of[-1,1])p([e*7.1,C,.8999999999999999],1.25,Z,6,2.1),o([e*7.1,27.200000000000003,.8999999999999999],Vs,5,.2);for(let t of[-1,1])e.place([t*11.7,0,1],Math.PI/16,()=>{let n=3.05,r=(t,n,r,i,a)=>{let o=Math.ceil((n-t)/1.4);e.turn(Array.from({length:o+1},(e,a)=>[r+(i-r)*a/o,t+(n-t)*a/o]),a,16)};r(0,.9,3.4,3.25,Rs(.8)),r(.9,g,3.17,n,Rs(.1)),e.turn([[n,g],[3.5999999999999996,12.8],[3.5999999999999996,13.020000000000001],[n,13.200000000000001]],Z,16),r(13.200000000000001,21,3,2.9,zs(.4));for(let t of[4.2,8.4])e.turn([[3.09,t-.15],[3.3099999999999996,t],[3.3099999999999996,t+.16],[3.07,t+.3]],Rs(.3),16);e.turn([[2.9499999999999997,17],[3.55,17.15],[3.55,17.3],[2.9499999999999997,17.5]],Bs,16),e.turn([[2.9,21],[3.8,21.2],[3.8,21.4],[2.9499999999999997,21.6],[2.9499999999999997,22.2]],Z,16),e.turn([[.01,21.7],[n,21.7]],Z,16);for(let t=0;t<16;t++){let n=t/16*Math.PI*2;e.place([Math.cos(n)*2.9499999999999997,22.1,Math.sin(n)*2.9499999999999997],Math.PI/2-n,()=>e.sheet((e,t)=>[(e-.5)*.92*(1-.9*t**2.4),.85*t,0],2,2,zs(.1),{size:[.9,.8],both:!0}))}for(let[n,r]of[[5.4,Rs(.1)],[9.6,Rs(.1)],[14.2,Bs],[18.3,Bs]])for(let i of[.6,1.4,2.2].map(e=>e+(t>0?-.2:0)))e.place([Math.cos(i)*2.9299999999999997,n,Math.sin(i)*2.9299999999999997],Math.PI/2-i,()=>{c(0,0,.16,1.25,2,{a:.4,spring:1.05,rise:.42,cusps:3,depth:.2,wall:r,back:Y(X.window,[.95,.58,.28],a(),1)})});p([0,21.75,0],1.75,Z,7,2.5),o([0,22.4,0],[.35,.75,1],9,.25)});let w=(t,n,r,i,d=1)=>{let f=(n-t)/r;for(let n=0;n<r;n++){let r=t+(n+.5)*f;i?c(r,0,0,f,4.4,{a:f*.34,spring:2,rise:1.15,cusps:5,depth:.55,wall:Rs(.15),back:null,frame:i>1?Z:void 0}):s(r-f/2,r+f/2,0,4.4,0,Rs(.15),2.2);for(let e of[0,1])c(r,4.7+e*3.8,0,f,3.8,{a:f*.24,spring:1.25,rise:.75,cusps:i>1?5:3,sill:.95,depth:.4,wall:zs(.1+e*.3),back:Y(X.window,[.95,.58,.28],a(),+(a()<.7*d)),frame:Bs});for(let[t,n]of[[0,4.4],[4.4,8.4],[8.4,12.8]])e.block([r-f/2,(t+n)/2,.1],[.36,n-t,.34],Z,`+y-y-z`)}if(i){s(t,n,0,4.4,-3,zs(.8),1.5),e.sheet((e,r)=>[t+(n-t)*e,4.36,-3+3*r],r,1,Z,{size:[n-t,3]});for(let e=0;e<r;e+=1)d&&o([t+(e+.5)*f,3.6,-1.5],Vs,5.2,.2);for(let e=0;e<r;e++)a()<.5&&s(t+(e+.3)*f,t+(e+.7)*f,0,2.8,-2.94,Y(X.window,[1,.6,.3],a(),1),3)}l(t,n,4.75,0,.9,Z,1.6),l(t,n,8.55,0,.7,Bs,2.4),l(t,n,12.4,0,1,Z,1.6),u(t,n,12.35,0,zs(.2))};w(-28,-14.6,4,2),w(14.6,28,4,2),e.place([28,0,-20.5],Math.PI/2,()=>w(-20.5,20.5,11,1)),e.place([-28,0,-20.5],-Math.PI/2,()=>w(-20.5,20.5,11,0)),e.place([0,0,-33],0,()=>w(-19,19,9,1));for(let t of[-1,1])e.place([t*19,0,-20],-t*Math.PI/2,()=>w(-13,13,6,0));let T=(t,n,r,i)=>e.sheet((e,a)=>[t+(n-t)*e,12.35,i+(r-i)*a],Math.ceil((n-t)/3),Math.ceil((i-r)/3),Y(X.concrete,[.3,.27,.25],.7),{size:[n-t,i-r]});T(-28,-9,-7,0),T(9,28,-7,0),T(-28,-19,-33,-7),T(19,28,-33,-7),T(-28,28,-41,-33);for(let t of[-1,1])e.place([t*27.2,0,.4],0,()=>{e.turn([[2.35,0],[2.3,4.4],[2.3,4.4],[2.2,9],[2.2,13.4]],Rs(.2),12),e.turn([[2.2,13.2],[2.9,13.4],[2.9,13.6],[2.1,13.8]],Z,12),p([0,13.7,0],1.6,Z,8,2.3)}),o([t*27.2,14.4,.4],Vs,8,.25),p([t*22,12.4,-5],1.3,Z,6,2);for(let e of[-10,0,10])o([e,5,-20],Vs,26,.4);d([-9,27.150000000000002,3.06],[9,27.150000000000002,3.06]),d([-9.3,12.3,4.2],[9.3,12.3,4.2]);for(let e of[-1,1])d([e*8.9,13.000000000000002,3.12],[e*8.9,S,3.12],6),d([e*14.7,12.75,.06],[e*28,12.75,.06]),d([e*14.7,4.42,.92],[e*28,4.42,.92],5);for(let e of[-25,-20,-15.5,15.5,20,25])o([e,.4,6.5],Vs,88,.25,[0,.72,-.7],[.1,.75]);for(let e of[-10.5,-6.4,6.4,10.5])o([e,.4,11.5],Vs,330,.3,[0,.8,-.6],[.25,.85]);for(let e of[-3.4,3.4])o([e,.4,12.5],[1,.7,.4],420,.3,[0,.86,-.5],[.4,.92]);for(let e of[-1,1])o([e*9.6,13.500000000000002,4.4],[1,.66,.36],38,.2,[-e*.15,.95,-.25],[.2,.8]);for(let e of[-3,-10,-17,-24,-31,-38])o([34,.4,e],Vs,80,.25,[-.75,.66,0],[.1,.75]);r=e.index.length,Qs(e,n,i,a),t.place([V.x,0,V.front.z],0,()=>t.sheet((e,t)=>[-29+58*e,.04,97-97*t],58,97,Y(X.concrete,[.2,.19,.185],.3),{size:[58,97]}))}),{body:e,floor:t,lamps:n,steam:i,house:r}}var Gs=[[.62,.1,.06],[.08,.22,.52],[.72,.46,.08],[.05,.34,.26],[.6,.58,.52],[.46,.06,.28]],Ks=[[.95,.86,.66],[.95,.86,.66],[.8,.07,.04],[.95,.5,.06],[.05,.22,.6],[.02,.36,.2],[.7,.05,.24]],qs=[[.62,.08,.1],[.75,.42,.05],[.08,.3,.42],[.6,.58,.55],[.06,.07,.1],[.4,.07,.3],[.1,.36,.22],[.72,.62,.35],[.2,.24,.32],[.55,.16,.05]],Js=[.24,.13,.08];function Ys(e,t,n,r,i,a=0){let o=e.count,s=a?.8+i()*.5:0,c=.9+i()*.18,l=i(),u=e=>Y(X.folk,e,l,s),d=u(qs[Math.floor(i()*qs.length)]),f=i()<.4,p=u(f?i()<.5?d.c:qs[Math.floor(i()*qs.length)]:i()<.6?[.03,.035,.05]:[.24,.2,.15]);e.place([t,.04,n],r,()=>{if(f)e.turn([[.22,.03],[.15,.95]],p,5);else for(let t of[-1,1])e.tube([[t*.09,.02,a?.16*t:.04*t],[t*.085,.48,a?.09*t:.02],[t*.07,.92,0]],e=>.06+.025*e,p,4,!1);e.turn([[.15,.88],[.2,1.32],[.12,1.45],[.05,1.5]],d,5),e.ball([0,1.62,.01],.105,u(Js),5),e.ball([0,1.655,-.025],.11,u([.012,.01,.01]),4);let t=i();for(let n of[-1,1])e.tube([[n*.2,1.36,0],[n*.25,1.1,a?-.09*n:.04],[n*(t>.6?.12:.24),t>.6?1.12:.88,t>.6?.28:.08]],.04,n>0||t>.3?d:u(Js),3,!1)},[0,0,0],c);for(let t=o;t<e.count;t++)e.uv[t*2]=Math.sin(r)*a,e.uv[t*2+1]=Math.cos(r)*a}function Xs(e,t,n,r,i,a){let o=2.3+i()*.7,s=Gs[Math.floor(i()*Gs.length)],c=Y(X.steel,[.42,.42,.43],.2);e.place([t,.04,n],r,()=>{e.box([0,.46,0],[o,.86,1.1],Y(X.enamel,Gs[Math.floor(i()*Gs.length)],i()),{cell:1.3,bevel:.03,skip:`-y+y`}),e.box([0,.92,.05],[o+.1,.05,1.25],c,{cell:.9,bevel:.01,skip:`-y`});for(let t=0;t<4;t++){let n=-o/2+.35+(o-.7)*t/3,r=i();r<.4?e.turnAt([n,.95,.1],[[.05,0],[.26,.06],[.3,.13]],Y(X.steel,[.12,.12,.13],.3),7):r<.75?e.turnAt([n,.95,.12],[[.24,0],[.18,.14],[.05,.24],[.005,.26]],Y(X.syrup,[.85,.34,.04],i()),6):e.block([n,1.09,.05],[.3,.28,.3],Y(X.enamel,[.6,.55,.42],i()),`-y`)}for(let t of[-1,1])for(let n of[-1,1])e.pipe([t*(o/2+.05),0,n*.72],[t*(o/2+.05),n>0?2.15:2.5,n*.72],.03,c,3,2);e.sheet((e,t)=>[(e-.5)*(o+.7),2.12+.42*t-.07*Math.sin(e*Math.PI)+.03*Math.sin(e*21),1.35-2.3*t],4,2,Y(X.cloth,s,.3+i()*.5),{size:[o,2.3],both:!0,gap:.02}),e.sheet((e,t)=>[(e-.5)*(o+.7),1.9+.22*t-.07*Math.sin(e*Math.PI)+.03*Math.abs(Math.sin(e*16))*(1-t),1.35],8,1,Y(X.cloth,s,.5),{size:[o,.25]});let t=2+Math.floor(i()*2);for(let n=0;n<t;n++){let r=[((n+.5)/t-.5)*o,1.92,.35];e.ball(r,.075,Y(X.lamp,Hs,0,46),5)}a([0,1.88,.45],24);let n=o*.98;e.block([0,2.86,.92],[n,.8,.1],Y(X.board,Ks[Math.floor(i()*Ks.length)],Math.floor(i()*fi)*8+n,1),`-y`)})}function Zs(e,t,n,r,i){e.place([t,0,n],i()*6,()=>{e.tube([[0,0,0],[.1,r*.2,.05],[-.05,r*.42,.1],[.1,r*.62,0]],e=>.3-.2*e,Y(X.wood,[.1,.075,.055],.3),7,!1);let t=Y(X.leaf,[.045,.11,.035],.5);for(let n=0;n<300;n++){let n=i()*6.283,a=i()*2-1,o=(.62+.38*Math.sqrt(i()))*(.8+.25*Math.sin(n*3+a*4)),s=Math.sqrt(1-a*a)*o;e.place([Math.cos(n)*s*r*.42,r*.72+a*o*r*.27,Math.sin(n)*s*r*.42],i()*6.283,()=>e.sheet((e,t)=>[(e-.5)*r*.105,.12*Math.sin(e*3.1),(t-.5)*r*.08],1,1,t,{both:!1}),[(i()-.5)*2.2,0,(i()-.5)*2.2])}})}function Qs(e,t,n,r){let i=(e,n,r=Hs)=>t.push({at:[e[0]+V.x,e[1],e[2]+V.front.z],power:[r[0]*n,r[1]*n,r[2]*n],r:.09}),a=[[18,-27,-11,5,0],[18,11,27,5,0],[30,-26,-8,6,Math.PI],[30,8,26,6,Math.PI],[46,-26,-10,5,0],[46,10,26,5,0],[72,-24,-8,5,Math.PI],[72,8,24,5,Math.PI]];for(let[t,o,s,c,l]of a)for(let a=0;a<c;a++){let u=o+(s-o)*a/(c-1)+(r()-.5)*.7,d=t+(r()-.5)*.6,f=Math.cos(l);Xs(e,u,d,l,r,(e,t)=>i([u+e[0]*f,e[1],d+e[2]*f],t)),r()<.72&&n.push([u+V.x+(r()-.5)*1.4,1.1,d+V.front.z]),Ys(e,u+(r()-.5)*.8,d-f*.95,l,r);let p=1+Math.floor(r()*3.4);for(let t=0;t<p;t++)Ys(e,u+(t-(p-1)/2)*.7+(r()-.5)*.3,d+f*(1.35+r()*.7),l+Math.PI+(r()-.5)*.9,r)}for(let t=0;t<84;t++){let t=6+r()**.8*86,n=(r()-.5)*(t<16?48:54),i=r()<.5?r()<.5?0:Math.PI:(r()<.5?1:-1)*(Math.PI/2),a=[6,12,24,38,53,65,80,88].reduce((e,n)=>Math.abs(n-t)<Math.abs(e-t)?n:e),o=r()<.75?9+r()*9:0,s=o?[n*.7,a+(r()-.5)*5,(r()<.5?1:-1)*(Math.PI/2)+(r()-.5)*.16]:[n,t,i];Ys(e,...s,r,o),r()<.55&&Ys(e,s[0]+.1,s[1]+.62,s[2]+(o?0:r()-.5),r,0)}let o=Y(X.pipe,[.2,.2,.21],.4),s=[[-22,24],[-8,24],[8,24],[22,24],[-22,38],[-8,38],[8,38],[22,38],[-20,59],[-7,59],[7,59],[20,59],[-20,84],[-7,84],[7,84],[20,84]];for(let[t,n]of s)e.pipe([t,0,n],[t,6.1,n],.06,o,4,2);let c=(t,n)=>{let r=e=>[t[0]+(n[0]-t[0])*e,6-5.2*e*(1-e),t[1]+(n[1]-t[1])*e];for(let t=0;t<9;t++){let n=r((t+.5)/9);e.ball(n,.11,Y(X.lamp,Hs,0,60),4)}e.tube(Array.from({length:7},(e,t)=>r(t/6)),.02,Y(X.rubber,[.02,.02,.02]),3,!1),i(r(.2),15),i(r(.5),15),i(r(.8),15)};for(let e of[0,4,8,12])for(let t=0;t<3;t++)c(s[e+t],s[e+t+1]);for(let e of[0,1,2,3])c(s[e],s[e+4]),c(s[e+8],s[e+12]);e.place([0,0,59],0,()=>{e.turn([[6.4,.02],[6.4,.45],[6.15,.45],[6.15,.3]],Y(X.concrete,[.34,.32,.3],.2),28),e.turn([[6.15,.3],[4,.38],[.02,.42]].reverse(),Y(X.leaf,[.04,.1,.03],.2),28)}),Zs(e,0,59,11.5,r),Zs(e,-3.2,61.5,8,r),Zs(e,3.6,57,8.6,r);for(let[t,n]of[[-27,40],[27,40],[-27,66],[27,66],[-26.5,90],[26.5,90]])Zs(e,t,n,6.5+r()*2.5,r)}var $s=(e,t,n=0,r=0)=>({m:e,c:t,seed:n,e:r}),ec=$s(X.steel,[.34,.35,.37],.2),tc=$s(X.steel,[.09,.09,.1],.5),nc=$s(X.concrete,[.3,.29,.3],.6),rc=$s(X.wood,[.26,.145,.08],.4),ic=[1,.62,.3],ac=[.24,.86,1];function oc(e,t,n=!1){let r=n?[...t,t[0]]:t;for(let t=0;t<r.length-1;t++){let[i,a]=[r[t],r[t+1]],o=Math.hypot(a[0]-i[0],a[1]-i[1]),s=Math.max(1,Math.round(o/1.9)),c=-Math.atan2(a[1]-i[1],a[0]-i[0]);e.place([(i[0]+a[0])/2,0,(i[1]+a[1])/2],c,()=>{for(let t=0;t<s+ +!n;t++)e.block([-o/2+t*o/s,.55,0],[.018,1.1,.07],ec,`+y-y`);e.block([0,1.12,0],[o,.045,.075],ec),e.block([0,1.088,0],[o,.014,.03],$s(X.lamp,ac,0,7),`+y`);for(let t of[.18,.36,.54,.72,.9])e.block([0,t,0],[o,.008,.008],ec,`-y`);e.block([0,.03,0],[o,.06,.12],nc,`-y`)})}}function sc(e,t,n,r){e.place([t,0,n],r,()=>{for(let t of[-.18,0,.18])e.box([0,.45,t],[2.4,.045,.15],rc,{cell:.8,bevel:.012});for(let t of[-.85,.85])e.block([t,.21,0],[.06,.42,.46],tc,`+y-y`),e.block([t,.012,0],[.16,.024,.5],tc,`-y`)})}function cc(e,t,n,r,i,a,o=0){e.place([t,0,n],0,()=>{e.box([0,.27,0],[r,.42,i],nc,{cell:1.2,bevel:.02,skip:`-y`}),e.block([0,.035,i/2-.05],[r-.1,.02,.02],$s(X.lamp,ic,0,9));for(let t of[-1,1])e.block([t*(r/2-.05),.035,0],[.02,.02,i-.1],$s(X.lamp,ic,0,9));e.sheet((e,t)=>[(e-.5)*(r-.2),.49,(.5-t)*(i-.2)],4,1,$s(X.concrete,[.05,.04,.03]),{size:[r,i]});let t=(t,n,r,i,o,s)=>{let c=$s(X.leaf,[.05+.03*s,.13-.03*s,.04],a());for(let s=0;s<o;s++){let o=a()*6.283,s=Math.sqrt(a())*r,l=.5+a()*i;e.place([t+Math.cos(o)*s,l,n+Math.sin(o)*s],a()*6.283,()=>e.sheet((e,t)=>[(e-.5)*.5,.05*Math.sin(e*3),(t-.5)*.36],1,1,c),[(a()-.5)*2.4,0,(a()-.5)*2.4])}};for(let e=0;e<r*1.5;e++)t(-r/2+.4+e/(r*1.5)*(r-.6),(a()-.5)*(i-.7),.4,.45+a()*.4,13,a());for(let t=0;t<o;t++){let n=-r/2+(t+.5)/o*r,i=2.3+a()*.9;e.tube([[n,.45,0],[n+.06,i*.4,.03],[n-.04,i*.75,0]],e=>.045-.02*e,$s(X.wood,[.14,.11,.09],.2),6,!1);let s=$s(X.leaf,[.05,.12,.045],a());for(let t=0;t<90;t++){let t=a()*6.283,r=a()*2-1,o=Math.sqrt(1-r*r)*(.55+.45*a())*.85;e.place([n+Math.cos(t)*o,i*.86+r*.62,Math.sin(t)*o],a()*6.283,()=>e.sheet((e,t)=>[(e-.5)*.42,.04*Math.sin(e*3),(t-.5)*.3],1,1,s),[(a()-.5)*2.4,0,(a()-.5)*2.4])}}})}var lc=(e,t,n,r,i=5)=>{e.block([n,.44,r],[.11,.88,.11],tc,`+y-y`),e.block([n,.93,r],[.1,.09,.1],$s(X.lamp,ic,0,16),`+y-y`),e.block([n,.985,r],[.12,.02,.12],tc,`-y`),t.push({at:[n,.9,r],power:[ic[0]*i,ic[1]*i,ic[2]*i],r:.06})},uc=[.3,.42,1];function dc(e,t,n,r){let i=new Fs,a=[],o=gt(119),s=e-.1;oc(i,[[-s,s],[s,s]]),oc(i,[[s,-s],[-s,-s]]);for(let e of[-1,1])oc(i,[[e*s,s],[e*s,t]]),oc(i,[[e*s,-t],[e*s,-s]]);for(let e of n)for(let n of[t,-t])oc(i,e<0?[[e,n],[-s,n]]:[[s,n],[e,n]]);for(let e=Math.floor(n[0]/8);e<n[1]/8;e++){let t=(e+.5)*8;Math.abs(t)>24&&t>n[0]+1&&t<n[1]-1&&lc(i,[],t,((e%2+2)%2<.5?1:-1)*Yn)}cc(i,0,r.z+2.6,r.w-1,1.5,o);for(let e of[-1,1])cc(i,e*17.5,14,5.5,1.7,o,3);for(let e of[-1,1])cc(i,e*17.5,-15.5,5.5,1.7,o,3);for(let e of[-7.6,-1.2,11.5])sc(i,e,-3.4,0);sc(i,-5.2,5.4,.35);for(let e of[-8.2,.6,9.4])for(let t of[-1,1])lc(i,a,t*10.6,e);for(let e of[-.36,-.12,.12,.36])a.push({at:[e*r.w,r.y,r.z+.9],power:uc.map(e=>e*21),r:1.5});return{kit:i,lamps:a}}function fc(e){let t=new Fs,n=[];oc(t,Array.from({length:48},(t,n)=>[Math.cos(n/48*Math.PI*2)*(e-.25),Math.sin(n/48*Math.PI*2)*(e-.25)]),!0);for(let n=0;n<24;n++){let r=(n+.5)/24*Math.PI*2,[i,a]=[Math.cos(r)*(e-1.5),Math.sin(r)*(e-1.5)];t.block([i,.012,a],[.2,.02,.2],$s(X.lamp,ic,0,7),`-y`)}for(let t of[1.12,1.33,1.54,1.75,1.96])n.push({at:[Math.cos(t)*(e-1.5),.35,Math.sin(t)*(e-1.5)],power:[ic[0]*1.6,ic[1]*1.6,ic[2]*1.6],r:.1});return{kit:t,lamps:n}}function pc({position:e,normal:t,light:n},r){for(let i=0;i<e.length/3;i++){let a=[0,0,0];for(let n of r){let r=n.at[0]-e[i*3],o=n.at[1]-e[i*3+1],s=n.at[2]-e[i*3+2],c=r*r+o*o+s*s;if(c>900)continue;let l=(r*t[i*4]+o*t[i*4+1]+s*t[i*4+2])/127/Math.sqrt(c);if(l<=0)continue;let u=l/(c+.05+n.r*n.r);for(let e=0;e<3;e++)a[e]+=n.power[e]*u}let o=Math.ceil(Math.log2(Math.max(...a,1e-6)*1.004));for(let e=0;e<3;e++)n[i*4+e]=Math.round(a[e]*255/2**o);n[i*4+3]=o+128}}var mc=`/assets/light-BH0QnbRd.bin`,Q=R.roofY,hc={slab:[.27,.262,.255],cream:[.56,.47,.34],lime:[.55,.56,.52],brick:[.36,.145,.085],gi:[.3,.31,.32],blue:[.045,.15,.24],green:[.03,.16,.12],black:[.018,.018,.02],white:[.62,.61,.57],steel:[.55,.55,.56]},$=(e,t,n=0,r=0)=>({m:e,c:t,seed:n,e:r}),gc=[1,.56,.235];function _c(){let e=new Fs,t=new Fs,n=[],r=gt(3600),{x0:i,x1:a,z0:o,z1:s,gate:c}=Hn,l=$(J.concrete,hc.slab,.1),u=(t,n,r,i,a)=>e.sheet((e,a)=>[t+(n-t)*e,Q,i+(r-i)*a],Math.ceil((n-t)/a),Math.ceil((i-r)/a),l,{size:[n-t,i-r]});u(-12,9,o,11,.15),u(i,-12,o,11,.4),u(9,a,o,11,.4),u(i,a,11,s,.42);for(let[e,n]of[[i,c[0]-.05],[c[1]+.05,a]])t.box([(e+n)/2,Q+.02,o+.11],[n-e,.26,.22],$(J.concrete,[.3,.29,.28],.4),{cell:.22,bevel:.02});let d=$(J.pipe,hc.gi,.2),f=[];for(let e=i+.5;e<a-.2;e+=1.55)f.push(e);let p=e=>e>c[0]-.35&&e<c[1]+.35,m=[...f.filter(e=>!p(e)),c[0],c[1]].sort((e,t)=>e-t),h=o+.11;m.forEach((e,n)=>{let i=e===c[0]||e===c[1]?.032:.024;t.pipe([e,Q+.14,h],[e,Q+1.08,h],i,{...d,seed:r()},9,.16),t.box([e,Q+.155,h],[.12,.012,.12],{...d,seed:r()}),t.ball([e,Q+1.085,h],i*1.12,d,8);let a=m[n+1];a===void 0||e===c[0]&&a===c[1]||(t.pipe([e,Q+1.06,h],[a,Q+1.06,h],.026,{...d,seed:.3},9,.2),t.pipe([e,Q+.76,h],[a,Q+.755,h],.0145,{...d,seed:.5},7,.25),t.pipe([e,Q+.46,h],[a,Q+.462,h],.0145,{...d,seed:.7},7,.25))}),t.box([(c[0]+c[1])/2,Q-.01,o-.42],[1.5,.03,.86],$(J.pipe,[.34,.33,.31],.6),{cell:.16});for(let e of[c[0]+.2,c[1]-.2])t.pipe([e,Q-.05,o-.8],[e,Q-.6,o],.025,d,6);for(let e of[.2,.62,1.04])t.pipe([c[1],Q+e,h],[c[1]+.22,Q+e,h+1.45],.018,d,7,.3);t.pipe([c[1]+.22,Q+.2,h+1.45],[c[1]+.22,Q+1.04,h+1.45],.018,d,7,.3);let g=(e,n,r)=>{t.box(e,n,$(J.brick,hc.brick,r),{cell:.4,bevel:.012}),t.box([e[0],e[1]+n[1]/2+.035,e[2]],[n[0]+.07,.07,n[2]+.07],$(J.concrete,[.32,.31,.3],r+.3),{cell:.4,bevel:.014})},_=(o+s)/2;g([i+.12,Q+.44,_+.1],[.23,.88,s-o-.25],.12),g([a-.12,Q+.44,_+.1],[.23,.88,s-o-.25],.57),g([0,Q+.44,s-.12],[a-i-.5,.88,.23],.83);let v=(e,n,i,a)=>{t.box([e,Q+i/2,n],[.3,i,.3],$(J.concrete,[.29,.28,.265],r()),{cell:.15,bevel:.016}),[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([o,s],c)=>{let l=.42+r()*.45,u=[(r()-.5)*.16,0,(r()-.5)*.12],d=t=>[e+o*.095+u[0]*t*t,Q+i-.02+l*t,n+s*.095+u[2]*t*t];if(t.tube([d(0),d(.3),d(.6),d(.85),d(1)],.0085,$(J.pipe,[.24,.09,.04],.9),6),a&&c===1){let e=d(1);t.place([e[0],e[1]-.2,e[2]],0,()=>t.turn([[.012,0],[.013,.03],[.03,.075],[.033,.1],[.031,.16],[.033,.2],[.03,.235],[.001,.24]],$(J.glass,[.03,.2,.09],.3),12),[u[2],0,-u[0]])}})};v(-1.95,o+.34,.44,!0),v(i+.42,o+.4,.5,!1),v(a-.42,o+.4,.42,!0),v(8.75,o+.36,.38,!1);let y=[4.62,Q,2.35];t.place(y,.4,()=>{t.turn([[.001,.005],[.125,.005],[.125,.005],[.15,.3],[.158,.3],[.158,.325],[.146,.325],[.142,.27],[.001,.262]],$(J.plastic,[.6,.59,.55],.7),22)}),t.pipe([y[0],Q+.2,y[2]],[y[0]+.06,Q+3.02,y[2]],.026,$(J.pipe,[.26,.27,.28],.15),9,.2);let b=[y[0]+.06,Q+2.96,y[2]],x=(e,i,a,o,s)=>{let c=Math.hypot(i[0]-e[0],i[1]-e[1],i[2]-e[2]),l=t=>[e[0]+(i[0]-e[0])*t,e[1]+(i[1]-e[1])*t-4*a*t*(1-t),e[2]+(i[2]-e[2])*t];t.tube(Array.from({length:33},(e,t)=>l(t/32)),.0055,$(J.rubber,hc.black),5);let u=Math.round(c/o);for(let e=0;e<u;e++){let i=l((e+.5)/u),a=e===2&&o>.7;t.pipe([i[0],i[1],i[2]],[i[0],i[1]-.075,i[2]],.017,$(J.rubber,hc.black),7);let c=[i[0],i[1]-.115,i[2]];t.place(c,0,()=>t.turn([[.001,-.042],[.022,-.036],[.036,-.016],[.038,.004],[.03,.026],[.018,.045]],a?$(J.glass,[.3,.28,.25]):$(J.lamp,gc,r(),58),12)),a||n.push({at:c,power:[gc[0]*s,gc[1]*s,gc[2]*s],r:.05})}};x(b,[13.4,Q+3.25,2.2],.62,.78,1.7),x(b,[9,Q+3,19.9],.85,.95,1.9),x([9.2,Q+2.72,20.3],[-4.6,Q+2.38,27.4],.5,1.15,1.7),t.place([.34,Q+1.17,o+.2],-.28,()=>{let e=[$(J.paper,[.42,.02,.1],.3),$(J.paper,[.05,.19,.3],.3)];for(let n of[0,1])t.sheet((e,t)=>{let r=(1-e)*.215,i=(n?1:-1)*e*.215;return[i,(t*2-1)*r,.026*Math.sin((i+.2)*8)+.01*t]},6,6,e[n],{both:!0,flip:!n});t.tube([[-.21,0,0],[-.12,.052,.012],[0,.075,.016],[.12,.052,.012],[.21,0,0]],.0022,$(J.wood,[.4,.28,.14]),4),t.pipe([0,-.21,.01],[0,.21,.01],.002,$(J.wood,[.4,.28,.14]),4),t.sheet((e,t)=>[(e-.5)*(.02+.08*t),-.2-.12*t,.02*t],2,2,$(J.paper,[.3,.2,.02],.1),{both:!0})},[.16,0,-.42]),t.tube([[.34,Q+1,o+.2],[.5,Q+.82,o+.24],[.44,Q+.6,o+.2],[.62,Q+.3,o+.26],[.9,Q+.012,o+.5],[1.3,Q+.008,o+.72]],.0016,$(J.cloth,[.5,.48,.45],.2),4,!1),t.place([3.92,Q,3.55],-.18,()=>{let e=$(J.pipe,[.12,.13,.15],.1);t.box([0,.715,0],[.72,.022,.46],$(J.steel,[.36,.37,.39],.2),{cell:.06,bevel:.008});for(let n of[-1,1])t.pipe([n*.31,.705,-.17],[n*.33,.01,.2],.011,e,7,.12),t.pipe([n*.31,.705,.17],[n*.33,.01,-.2],.011,e,7,.12);t.pipe([-.32,.36,0],[.32,.36,0],.008,e,6),t.place([.17,.7275,.04],.35,()=>t.sheet((e,t)=>[(e-.5)*.3,.0025+.004*Math.sin(e*5)*t,(.5-t)*.24],8,6,$(J.paper,[.5,.48,.42],.6),{size:[.3,.24]})),t.place([.18,.732,.05],0,()=>{t.turn([[.001,.002],[.062,.002],[.086,.012],[.092,.013],[.092,.0165],[.084,.0155],[.06,.006],[.001,.006]],$(J.steel,hc.steel,.4),28);for(let e=0;e<4;e++){let n=e*1.75,r=[Math.cos(n)*.034,.012+e*.0045,Math.sin(n)*.034];t.place(r,n,()=>t.tube(Array.from({length:46},(t,n)=>{let r=n/45,i=r*Math.PI*2*2.7,a=.009+.023*r;return[Math.cos(i)*a+.0025*Math.sin(i*3),.003*Math.sin(i*2+e),Math.sin(i)*a]}),.0036,$(J.syrup,[.86,.3,.018],.2),6))}});let n=(e,n,r)=>t.place([e,.727,n],0,()=>{t.turn([[.001,0],[.024,0],[.025,.004],[.03,.055],[.035,.092],[.0325,.092],[.0275,.055],[.0225,.008]],$(J.glass,[.55,.6,.6],.8),18),r&&t.turn([[.0222,.007],[.0272,.055],[.0296,.071],[.0296,.071],[.001,.0715]],$(J.tea,[.36,.165,.065],.5),16)});n(.02,.13,!0),n(-.045,.165,!1),t.place([-.2,.727,-.02],.12,()=>{let e=$(J.steel,[.3,.31,.33],.7);t.box([0,.008,0],[.32,.015,.22],e,{bevel:.004,cell:.08}),t.place([0,.014,-.108],0,()=>{t.box([0,.108,0],[.32,.216,.006],e,{bevel:.002,cell:.08}),t.sheet((e,t)=>[(e-.5)*.304,.01+t*.196,.0042],6,4,$(J.screen,[.2,.75,.9],.3,2.4),{size:[1,1]})},[-.3,0,0])})}),n.push({at:[3.7,Q+.86,3.6],power:[.05,.13,.16],r:.12,aim:[.05,.1,1],cone:[0,.6]}),t.place([-.42,Q,3.7],.32,()=>{let e=$(J.plastic,[.6,.585,.54],.35);t.sheet((e,t)=>[(e-.5)*(.42+.04*t),.425+.03*t*t-.018*Math.sin(Math.PI*e)*Math.sin(Math.PI*t),.21-t*.42+0],12,12,e,{both:!0});let n=(e,t)=>{let n=(e-.5)*1.05;return[Math.sin(n)*.43,.43+t*.41,.42-.2-Math.cos(n)*0+.012+.09*t-(1-Math.cos(n))*-.22*-1]};for(let r=0;r<6;r++){let i=.075+r*.155;t.sheet((e,t)=>n(i+e*.105,.06+t*.78),3,8,e,{both:!0})}t.sheet((e,t)=>n(e,.82+t*.18-.05*(2*e-1)**4),14,4,e,{both:!0}),t.sheet((e,t)=>n(e,t*.08),12,2,e,{both:!0});for(let n of[-1,1]){t.tube([[n*.225,.8,.255],[n*.262,.72,.19],[n*.272,.655,.06],[n*.268,.64,-.08],[n*.255,.6,-.16],[n*.235,.43,-.185]],.0175,e,8);for(let[r,i]of[[-.185,-.055],[.2,.075]])t.sheet((e,t)=>{let a=.032-.012*t,o=(e-.5)*Math.PI;return[n*(.2+.035*t)+n*Math.cos(o)*a*.6,.43*(1-t),r+i*t+Math.sin(o)*a]},5,6,e,{both:!0})}});let S=(e,n,r,i,a)=>{t.place([e,Q,n],a*6,()=>{t.turn([[.001,.004],[.62,.004],[.66,.04],[.92,1.3],[.92,1.3],[1.02,1.3],[1.03,1.58],[1.03,1.58],[.92,1.58],[.88,1.36],[.001,1.32]].map(([e,t])=>[e*.14*r,t*.17*r]),$(J.clay,[.42,.155,.075],a),20);let e=gt(Math.floor(a*1e3)),n=$(J.leaf,[.055,.15,.035],a);for(let a=0;a<9;a++){let a=e()*6.28,o=i*(.55+e()*.5),s=.1+e()*.22,c=e=>[Math.cos(a)*s*e*e*r,.225*r+o*e,Math.sin(a)*s*e*e*r];t.tube([c(0),c(.35),c(.7),c(1)],.0035,$(J.leaf,[.09,.12,.04],.2),4,!1);for(let i=0;i<9;i++){let o=.2+i/8*.8,s=a+i*2.4+e(),l=c(o),u=(.075+e()*.05)*r,d=.4+e()*.7;t.sheet((e,t)=>{let n=Math.sin(Math.PI*t**.8)*.34*u*(e-.5)*2,r=t*u;return[l[0]+Math.cos(s)*r-Math.sin(s)*n,l[1]+r*.45-d*r*r*6+Math.abs(e-.5)*.012,l[2]+Math.sin(s)*r+Math.cos(s)*n]},2,3,n,{both:!0})}}})};S(7.35,2.1,1.15,.42,.31),S(4.16,2.02,.85,.3,.62),S(-2.55,1.98,1,.34,.87),S(-3.02,2.06,.8,.24,.44);let C=(e,n,i,a,o)=>t.place([e,n,i],r()*6,()=>{let e=[[.001,0],[a*.97,0],[a,.03]];for(let t=0;t<5;t++){let n=.06+(o*.78-.06)*t/5,r=.06+(o*.78-.06)*(t+1)/5;e.push([a,n],[a,r-.05],[a*.965,r-.035],[a*.965,r-.015])}e.push([a,o*.79],[a*.93,o*.86],[a*.6,o*.95],[a*.34,o*.975],[a*.34,o*.975],[a*.35,o*1.03],[a*.3,o*1.055],[.001,o*1.06]),t.turn(e,$(J.tank,hc.black,r()),30)});t.box([-12.6,Q+1.72,14.6],[3.6,.14,1.9],$(J.concrete,[.3,.29,.28],.25),{cell:.3,bevel:.015});for(let e of[-14.1,-11.1])t.box([e,Q+.83,14.6],[.36,1.65,1.7],$(J.brick,hc.brick,r()),{cell:.3,bevel:.012});C(-13.45,Q+1.79,14.6,.74,1.62),C(-11.75,Q+1.79,14.6,.74,1.62);let w=$(J.plastic,[.58,.58,.55],.9);t.tube([[-11.75,Q+1.95,13.8],[-11.75,Q+1.9,13.55],[-11.72,Q+1.72,13.5],[-11.7,Q+.9,13.5],[-11.7,Q+.14,13.5],[-11.6,Q+.06,13.42],[-11.2,Q+.05,13.2],[-9.4,Q+.05,13.2],[-9.2,Q+.05,13.4],[-9.2,Q+.05,20]],.026,w,8),t.tube([[-13.45,Q+1.95,13.8],[-13.45,Q+1.9,13.55],[-13.45,Q+1.2,13.5],[-13.45,Q+.7,13.5],[-13.2,Q+.66,13.45],[-12,Q+.66,13.45],[-11.7,Q+.68,13.5]],.021,w,8),t.box([-12.6,Q+1.6,13.62],[1.24,.05,.06],$(J.plastic,hc.white,.5)),t.pipe([-13.18,Q+1.55,13.58],[-12.02,Q+1.55,13.58],.014,$(J.lamp,[.82,.95,1.06],.5,26),8,.2);for(let e of[-13,-12.6,-12.2])n.push({at:[e,Q+1.53,13.56],power:[1.066,.95*1.3,1.06*1.3],r:.16});let T={x:11.6,z:23.2,w:5.2,d:5.6,h:2.6};t.box([T.x,Q+T.h/2,T.z],[T.w,T.h,T.d],$(J.plaster,hc.cream,.33),{cell:.32,bevel:.02,skip:`-y`}),t.box([T.x,Q+T.h+.07,T.z-.15],[T.w+.5,.14,T.d+.7],$(J.concrete,[.3,.29,.28],.5),{cell:.35,bevel:.015});let E=T.z-T.d/2;t.box([10.7,Q+1.03,E-.012],[.96,2.06,.05],$(J.plastic,hc.blue,.12),{cell:.2,bevel:.01});for(let e of[-1,1])for(let n of[.35,1,1.62])t.box([10.7+e*.22,Q+n+.05,E-.045],[.36,.5,.018],$(J.plastic,[.05,.17,.26],.2),{bevel:.006});t.box([10.7,Q+2.1,E-.02],[1.12,.08,.08],$(J.wood,[.16,.09,.045],.3)),t.box([10.7,Q+2.33,E-.05],[1.24,.05,.07],$(J.plastic,hc.white,.5)),t.pipe([10.12,Q+2.33,E-.1],[11.28,Q+2.33,E-.1],.014,$(J.lamp,[.82,.95,1.06],.5,26),8,.2);for(let e of[10.3,10.7,11.1])n.push({at:[e,Q+2.33,E-.12],power:[1.23,.95*1.5,1.59],r:.16});C(12.4,Q+T.h+.14,24.1,.66,1.45),t.pipe([9.05,Q,E+.6],[9.05,Q+3.1,E+.6],.02,d,7),t.pipe([9.05,Q,E+1],[9.05,Q+3.1,E+1],.02,d,7);for(let e=.3;e<3;e+=.3)t.pipe([9.05,Q+e,E+.6],[9.05,Q+e,E+1],.013,d,6);for(let e of[-.11,0,.11])t.box([12.9+e,Q+.42,E-.004],[.014,.7,.004],$(J.paper,[.6,.6,.58],.2),{bevel:5e-4});t.box([12.9,Q+.785,E-.004],[.25,.013,.004],$(J.paper,[.6,.6,.58],.2),{bevel:5e-4});let ee=(e,n,r,i)=>t.place([e,Q,n],r,()=>{let e=$(J.plastic,[.52,.51,.47],i);t.box([0,.48,0],[.84,.6,.3],e,{cell:.12,bevel:.016});for(let e of[-.32,.32])t.box([e,.09,0],[.05,.18,.34],$(J.pipe,[.2,.2,.21],.4));t.place([-.13,.48,.151],0,()=>{t.place([0,0,0],0,()=>t.turn([[.001,0],[.235,0],[.235,0],[.24,.014],[.255,.014],[.262,0]],$(J.rubber,[.02,.02,.022]),28),[Math.PI/2,0,0]);for(let e=1;e<5;e++)t.tube(Array.from({length:29},(t,n)=>{let r=n/28*6.2832;return[Math.cos(r)*.052*e,Math.sin(r)*.052*e,.018]}),.0024,$(J.pipe,[.3,.3,.3],.1),4,!1);for(let e=0;e<6;e++){let n=e/6*6.2832;t.pipe([0,0,.02],[Math.cos(n)*.24,Math.sin(n)*.24,.02],.0024,$(J.pipe,[.3,.3,.3],.1),4,.3)}})});ee(15.9,7.4,-Math.PI/2,.21),ee(15.9,8.8,-Math.PI/2,.52),ee(15.9,10.6,-Math.PI/2,.77),ee(-15.9,8.2,Math.PI/2,.41),t.place([14.9,Q,4.6],2.2,()=>{t.pipe([0,0,0],[0,.72,0],.024,d,8),t.box([0,.01,0],[.3,.02,.3],d),t.place([0,.86,.02],0,()=>{t.place([0,0,0],0,()=>t.turn(Array.from({length:8},(e,t)=>{let n=.004+.33*t/7;return[n,n*n*.85]}),$(J.plastic,[.36,.37,.38],.6),26),[1,0,0]),t.place([0,.002,-.004],0,()=>t.turn(Array.from({length:8},(e,t)=>{let n=.33-.326*t/7;return[n,n*n*.85-.004]}),$(J.plastic,[.3,.31,.32],.6),26),[1,0,0]),t.tube([[0,-.2,.1],[0,-.05,.36],[0,.17,.44]],.009,d,6),t.box([0,.19,.43],[.05,.05,.09],$(J.rubber,[.05,.05,.05]))})}),t.tube(Array.from({length:24},(e,t)=>{let n=t/23;return[14.9-n*5.6+.12*Math.sin(n*9),Q+.008,4.8+n*15.4+.25*Math.sin(n*6)]}),.007,$(J.rubber,hc.black),5),t.tube(Array.from({length:22},(e,t)=>{let n=t/21;return[4.62+n*4.6+.2*Math.sin(n*7),Q+.008,2.6+n*17.6+.22*Math.sin(n*5+1)]}),.006,$(J.rubber,[.16,.05,.015]),5);let te={a:[8.95,Q+2.35,24.6],b:[-4.6,Q+2.25,27.4]};t.pipe([te.b[0],Q,te.b[2]],[te.b[0],Q+2.4,te.b[2]],.028,d,8);let ne=e=>[te.a[0]+(te.b[0]-te.a[0])*e,te.a[1]+(te.b[1]-te.a[1])*e-.88*e*(1-e),te.a[2]+(te.b[2]-te.a[2])*e];t.tube(Array.from({length:25},(e,t)=>ne(t/24)),.004,$(J.rubber,[.05,.12,.3]),4);let D=(e,n,r,i,a)=>{t.sheet((t,i)=>{let o=ne(e+t*n/13.9),s=.035*Math.sin(t*17+a*20)*(.25+i)+.05*Math.sin(t*5+a*9)*i;return[o[0],o[1]-i*r,o[2]+s+.06*i*i]},22,12,$(J.cloth,i,a),{both:!0,size:[n,r]})};D(.1,1.9,1.5,[.42,.1,.13],.2),D(.29,.62,.78,[.5,.49,.45],.4),D(.36,.6,.72,[.04,.1,.22],.6),D(.45,.55,.95,[.07,.075,.09],.7),D(.56,2.1,1.35,[.52,.3,.05],.9),D(.77,.5,.8,[.1,.24,.17],.5),t.place([-7.6,Q,10.4],.42,()=>{let e=$(J.wood,[.2,.1,.045],.4);for(let n of[-.93,.93])for(let r of[-.45,.45])t.place([n,0,r],0,()=>t.turn([[.001,0],[.026,0],[.034,.06],[.024,.11],[.038,.2],[.03,.3],[.042,.38],[.042,.47],[.03,.5],[.001,.505]],e,12));for(let n of[-.45,.45])t.pipe([-.93,.42,n],[.93,.42,n],.026,e,8,.3);for(let n of[-.93,.93])t.pipe([n,.42,-.45],[n,.42,.45],.026,e,8,.3);t.sheet((e,t)=>[(e-.5)*1.84,.435-.07*Math.sin(Math.PI*e)*Math.sin(Math.PI*t),(.5-t)*.88],16,10,$(J.weave,[.42,.34,.2],.2),{both:!0,size:[1.84,.88]})});for(let[e,n,r]of[[13.6,19.4,.3],[13.95,19.35,1.1],[13.75,19.75,.2]])t.place([e,Q,n],r,()=>t.box([0,.035,0],[.22,.07,.105],$(J.brick,hc.brick,e%1),{bevel:.005}));return t.place([14,Q,21.6],0,()=>t.sheet((e,t)=>[.02+t*.42,t*1.75,(e-.5)*1.15],5,8,$(J.wood,[.26,.16,.08],.7),{both:!0,size:[1.15,1.8]}),[0,0,0]),t.place([-10.2,Q,13],0,()=>t.turn([[.001,.004],[.11,.004],[.145,.26],[.152,.262],[.145,.27],[.138,.262],[.105,.02],[.001,.018]],$(J.plastic,[.02,.09,.3],.3),20)),t.tube([[-10.34,Q+.262,13],[-10.3,Q+.38,13],[-10.2,Q+.42,13],[-10.1,Q+.38,13],[-10.06,Q+.262,13]],.0035,d,5),{deck:e,props:t,lamps:n}}var vc=`/assets/ride-viVoV63I.bin`,yc=(e,t,n=0,r=0)=>({m:e,c:t,seed:n,e:r}),bc=(e,t,n)=>e+(t-e)*n,xc=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},Sc=[[0,-.1,1.02],[.56,-.1,-.78],[-.56,-.1,-.78]],Cc=[0,.46,1.33],wc={at:[0,.3,-1.292],size:[.42,.13]},Tc={at:[.27,.86,.71],size:[.15,.075]},Ec={plate:`MP 09 · 00${A.durationHours}`,meter:A.fee.amount,place:`इंदौर`};[...Sc.map(([e,t,n])=>({at:[e,t-.12,n],power:[.34,.12,.034],r:.1}))];function Dc(){let e=new Fs,t=new Fs,n=yc(J.enamel,[.012,.135,.06],.31),r=yc(J.enamel,[.62,.32,.018],.62),i=yc(J.canvas,[.64,.36,.035],.44),a=yc(J.rubber,[.018,.018,.02],.2),o=yc(J.steel,[.5,.5,.52],.3),s=yc(J.plastic,[.13,.018,.022],.7),c=e=>bc(.66,.17,xc(.12,1.34,e)**1.05),l=e=>.02+.16*xc(.75,1.32,e),u=e=>e>.55?bc(.5,.78,xc(.55,.95,e))-.1*xc(1.08,1.33,e):e<-.62?bc(.5,.8,xc(-.62,-.8,e)):.27;for(let t of[-1,1])e.sheet((e,n)=>{let r=bc(-1.26,1.3,e),i=bc(l(r),u(r),n),a=1+.045*Math.sin(Math.PI*Math.min(1,n*1.1))-.1*(1-n)**4;return[t*c(r)*a,i,r]},54,8,n,{flip:t>0,both:!0,size:[2.56,.6]}),e.tube(Array.from({length:40},(e,n)=>{let r=bc(-1.255,1.27,n/39);return[t*(c(r)*1.035+.004),bc(l(r),u(r),.72),r]}),.013,r,6),e.tube(Array.from({length:40},(e,n)=>{let r=bc(-1.255,1.27,n/39);return[t*(c(r)*1.01),u(r)+.004,r]}),.011,o,6);e.sheet((e,t)=>{let n=(e-.5)*Math.PI,r=bc(.18,.7,t),i=.172*(1+.1*Math.sin(t*Math.PI));return[Math.sin(n)*i,r,1.3+Math.cos(n)*i*.42]},18,8,n,{both:!0,size:[.5,.5]}),e.sheet((e,t)=>{let n=bc(1.3,.94,t),r=c(n);return[(e-.5)*2*r,u(n)+.02*Math.cos((e-.5)*Math.PI)+.006,n]},12,8,n,{flip:!0,both:!0}),e.sheet((e,t)=>{let n=(e-.5)*Math.PI*1.1;return[Math.sin(n)*.19,.17+.05*Math.cos(n)-.12*(Math.abs(t-.5)*2)**2,1.02+(t-.5)*.62]},12,14,r,{flip:!0,both:!0}),e.box([0,.03,-.28],[1.24,.05,1.9],a,{cell:.3}),e.sheet((e,t)=>[(e-.5)*1.32,bc(.02,.82,t),-1.262-.022*Math.sin(t*Math.PI)],10,8,n,{flip:!0,both:!0,size:[1.3,.8]}),e.box([0,.655,-1.292],[1.22,.05,.014],r),e.pipe([-.6,.1,-1.37],[.6,.1,-1.37],.021,o,9,.2);for(let t of[-1,1])e.pipe([t*.42,.1,-1.37],[t*.42,.12,-1.25],.014,o,6);for(let t=0;t<6;t++)e.box([0,.42+t*.033,-1.296],[.62,.011,.012],a,{bevel:.002});let d=e=>1.6+.06*Math.cos((e+.28)/1.1*1.35);e.sheet((e,t)=>{let n=bc(-1.24,.74,t),r=(e-.5)*Math.PI,i=.655-.05*xc(.3,.74,n),a=Math.cos(r),o=Math.sin(r),s=1/(Math.abs(a)**4.2+Math.abs(o)**4.2)**(1/4.2),c=.011*Math.sin(t*Math.PI*4);return[o*s*i*.995,d(n)-.5+Math.max(0,a*s)*.5-c*a+.004*Math.sin(n*37+o*9)*Math.abs(o),n]},34,30,i,{flip:!0,both:!0,size:[2.1,2]});let f=(e,t)=>[(e-.5)*1.3*(1-.06*t*t),bc(.8,1.56,t),-1.245+.01*Math.sin(e*23+t*3)+.03*t];for(let[t,n,r,a]of[[0,1,0,.4],[0,1,.78,1],[0,.24,.4,.78],[.76,1,.4,.78]])e.sheet((e,i)=>f(bc(t,n,e),bc(r,a,i)),12,6,i,{flip:!0,both:!0});t.sheet((e,t)=>{let n=f(bc(.24,.76,e),bc(.4,.78,t));return[n[0],n[1],n[2]-.003]},6,4,yc(J.glass,[.42,.48,.46],.2),{flip:!0});for(let t of[-1.23,-.42,.72])e.tube(Array.from({length:23},(e,n)=>{let r=(n/22-.5)*Math.PI,i=Math.cos(r),a=Math.sin(r),o=1/(Math.abs(i)**4.2+Math.abs(a)**4.2)**(1/4.2);return[a*o*(.66-.05*xc(.3,.74,t)),d(t)-.5+Math.max(0,i*o)*.5+.004,t]}),.014,t===.72?r:a,7);for(let t of[-1,1])e.tube([[t*.61,1.12,.73],[t*.6,.95,.77],[t*.52,.72,.86],[t*.42,.62,.96]],.019,o,8),e.pipe([t*.655,.27,-.46],[t*.655,1.12,-.42],.016,o,8,.2),e.pipe([t*.655,1.1,-1.22],[t*.655,1.1,.72],.012,a,6,.3);for(let t=0;t<17;t++){let n=(t/16-.5)*1.02,r=d(.72)-.045-.03*(Math.abs(n)*1.7)**3;e.pipe([n,r,.745],[n+.004*Math.sin(t*3),r-.065,.75],.008,t%2?yc(J.cloth,[.5,.03,.05],.5):yc(J.cloth,[.55,.3,.02],.5),5)}let p=(e,t)=>{let n=bc(.4,.575,t);return[(e-.5)*2*n,bc(.79,1.53,t),.985-.23*t-.05*((e-.5)*2)**2]};t.sheet(p,14,10,yc(J.glass,[.5,.56,.56],.6));for(let t of[0,1])e.tube(Array.from({length:10},(e,n)=>p(t,n/9)),.014,a,6);e.tube(Array.from({length:12},(e,t)=>p(t/11,0)),.014,a,6),e.tube(Array.from({length:5},(e,t)=>{let n=p(.36+t*.05,.05+t*.13);return[n[0],n[1],n[2]+.014]}),.0045,a,5);for(let t of[-1,1])e.tube([[t*.5,1.02,.86],[t*.66,1.1,.9],[t*.74,1.12,.9]],.007,o,6),e.box([t*.77,1.12,.9],[.1,.13,.022],a,{bevel:.008});e.tube([[-.26,.93,.64],[-.1,.9,.7],[0,.89,.72],[.1,.9,.7],[.26,.93,.64]],.012,o,8),e.pipe([0,.89,.72],[0,.4,.98],.022,a,8),e.box([0,.74,.87],[.7,.09,.16],a,{bevel:.02}),e.box([Tc.at[0],Tc.at[1],Tc.at[2]+.028],[Tc.size[0]+.03,Tc.size[1]+.03,.05],a,{bevel:.006});for(let t=0;t<13;t++){let n=t/12;e.ball([bc(-.3,.16,n),.81-.05*Math.sin(n*Math.PI),.79],.017,yc(J.cloth,t%4==2?[.6,.1,.01]:[.72,.27,.01],.5),7)}e.box([0,.4,.2],[.5,.12,.34],s,{bevel:.035,cell:.1}),e.box([0,.22,.2],[.44,.26,.28],n),e.box([0,.39,-.82],[1.18,.15,.5],s,{bevel:.045,cell:.12}),e.place([0,.72,-1.1],0,()=>e.box([0,0,0],[1.18,.56,.12],s,{bevel:.045,cell:.12}),[-.14,0,0]),e.pipe([-.15,1.555,-.5],[.15,1.555,-.5],.013,yc(J.lamp,[1,.56,.235],.4,34),7),e.place([Cc[0],Cc[1],Cc[2]],0,()=>{e.place([0,0,.03],0,()=>e.turn([[.001,.06],[.05,.052],[.085,.03],[.1,0]],yc(J.lamp,[1,.86,.66],.3,40),20),[Math.PI/2,0,0]),e.place([0,0,.012],0,()=>e.turn([[.1,-.05],[.112,-.03],[.116,.02],[.108,.034],[.099,.02]],o,22),[Math.PI/2,0,0])});for(let t of[-1,1])e.box([t*.53,.735,-1.297],[.09,.075,.03],yc(J.lamp,[1,.035,.02],.3,11),{bevel:.01}),e.box([t*.43,.735,-1.297],[.07,.06,.026],yc(J.lamp,[1,.3,.02],.3,3),{bevel:.01}),e.box([t*.27,.735,1.18],[.04,.05,.05],yc(J.lamp,[1,.32,.02],.3,4),{bevel:.01});e.box([wc.at[0],wc.at[1],wc.at[2]-.002],[wc.size[0]+.02,wc.size[1]+.02,.012],o,{bevel:.004});for(let[t,n,r]of Sc){let i=r>0?.15:.19;e.place([t,n,r],0,()=>{e.turn([[i*.78,.02],[i*.84,.075],[i*1.02,.09],[i*1.12,.05],[i*1.1,-.02],[i*.98,-.055],[i*.86,-.045],[i*.78,.02]],yc(J.steel,[.2,.2,.215],.5),28),e.turn([[i*.8,-.028],[i*.9,-.056],[i*.985,-.06],[i*.985,-.06],[i*.9,-.05],[i*.8,-.02]],yc(J.lamp,[1,.36,.1],.4,24),28);for(let t=0;t<5;t++){let n=t/5*Math.PI*2;e.pipe([0,.02,0],[Math.cos(n)*i*.82,.01,Math.sin(n)*i*.82],.008,a,5)}e.turn([[.001,-.02],[.03,-.012],[.035,.03],[.001,.05]],a,10),e.pipe([0,.05,0],[t?-Math.sign(t)*.08:0,.2,0],.024,a,7)})}return{body:e,panes:t}}async function Oc(e){try{let t=await fetch(e);if(!t.ok)return null;let n=new Uint8Array(await t.arrayBuffer());return n[0]!==31||n[1]!==139?n:typeof DecompressionStream>`u`?null:new Uint8Array(await new Response(new Blob([n]).stream().pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer())}catch{return null}}var kc={async palace(){let{body:e,floor:t,steam:n,house:r}=Ws(),i={body:e.model(),floor:t.model()};return{...i,steam:n,house:r,baked:await Pc(Ns,[i.body,i.floor],4)}},async roof(){let{deck:e,props:t,lamps:n}=_c(),r={deck:e.model(),props:t.model()};return{...r,puddles:Fc(r.props),lamps:n,baked:await Pc(mc,[r.deck,r.props],8)}},async ride(){let{body:e,panes:t}=Dc(),n={body:e.model(),panes:t.model()};return{...n,baked:await Pc(vc,[n.body],8)}},async plaza(...e){return Nc(dc(...e))},async crown(e){return Nc(fc(e))}},Ac=new Map;function jc(e,...t){let n=Ac.get(e);return n||Ac.set(e,n=kc[e](...t)),n}function Mc(e,t){e.geometry.dispose(),e.geometry=t}function Nc({kit:e,lamps:t}){let n=e.model();return pc(n,t),{things:n,lamps:t}}async function Pc(e,t,n){let r=await Oc(e),i=t.reduce((e,t)=>e+t.position.length/3,0);if(!r||r.length!==i*n)return!1;for(let e=0,i=0;e<n;e++){let n=0;for(let a of t){let t=e<4?a.light:a.dir;for(let a=e%4;a<t.length;a+=4)t[a]=n=n+r[i++]&255}}return!0}function Fc({position:e,look:t,index:n}){let r=[];for(let i=0;i<n.length;i+=3){let[a,o,s]=[n[i]*3,n[i+1]*3,n[i+2]*3];if(Math.max(e[a+1],e[o+1],e[s+1])<R.roofY+.06||Math.min(e[a+2],e[o+2],e[s+2])>13.5)continue;let[c,l,u]=[e[o]-e[a],e[o+1]-e[a+1],e[o+2]-e[a+2]],[d,f,p]=[e[s]-e[a],e[s+1]-e[a+1],e[s+2]-e[a+2]];(Math.sqrt((l*p-u*f)**2+(u*d-c*p)**2+(c*f-l*d)**2)/2>5e-4||t[a+2]>0)&&r.push(n[i],n[i+1],n[i+2])}return new Uint32Array(r)}var Ic={uBaked:{value:0}},Lc=`
attribute vec4 aCol;
attribute vec3 aLook;
attribute vec2 aUv;
attribute vec4 aLight;
uniform float uTime;
uniform float uBustle;
varying vec3 vWP;
varying vec3 vN;
varying vec3 vCol;
varying vec3 vLight;
varying vec2 vM;
flat varying vec3 vK;
void main() {
  vec3 p = position;
  if (aLook.x > 22.5 && aLook.x < 23.5) {
    // The square empties in the small hours
    if (fract(aLook.y * 37.7) > uBustle) p *= 0.0;
    if (aLook.z > 0.0) {
      // Out for a stroll: walks its stretch, shrinks away at the ends where nobody is looking
      float len = max(length(aUv), 1.0), t = fract(uTime * aLook.z / len + aLook.y);
      p.xz += aUv * (t - 0.5);
      p.y = 0.04 + (p.y - 0.04) * smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.95, t) + 0.025 * abs(sin(uTime * 5.2 * aLook.z + aLook.y * 40.0));
    } else p.xz += 0.035 * smoothstep(0.3, 1.6, p.y) * vec2(sin(uTime * 0.9 + aLook.y * 60.0), cos(uTime * 0.7 + aLook.y * 80.0));
  }
  #ifdef MIRRORED
    p.y = 0.08 - p.y;
  #endif
  vec4 w = modelMatrix * vec4(p, 1.0);
  vWP = w.xyz; vN = mat3(modelMatrix) * normal; vCol = aCol.rgb * aCol.rgb; vM = aUv; vK = aLook;
  vLight = aLight.rgb * exp2(floor(aLight.a * 255.0 + 0.5) - 128.0);
  gl_Position = projectionMatrix * viewMatrix * w;
}
`,Rc=`
uniform float uBaked;
#ifdef LIVE
vec3 lightHere(vec3 n) { return vLight * uGlow + cityIrradiance(vWP, n); }
#else
// The night market lights the square; when it has packed up only the street does.
float marketOn() { return uGlow * mix(0.42, 1.0, uStalls); }
vec3 festive(vec3 e) {
  if (uTricolour < 0.01) return e;
  vec3 c = vWP.y > 19.0 ? vec3(1.9, 0.62, 0.08) : vWP.y > 11.0 ? vec3(1.15, 1.12, 1.05) : vec3(0.10, 1.35, 0.22);
  return mix(e, c * (dot(e, vec3(0.35, 0.5, 0.15)) * 1.6 + 0.12), uTricolour * smoothstep(4.0, 5.5, vWP.y));
}
#ifdef MIRRORED
vec3 dayHere(vec3 n) { return dayLight(vec3(vWP.x, 0.08 - vWP.y, vWP.z), n); }
#else
vec3 dayHere(vec3 n) { return dayLight(vWP, n); }
#endif
vec3 lightHere(vec3 n) { return (uBaked > 0.5 ? festive(vLight) * marketOn() : cityLamps(vWP, n) + vec3(0.8, 0.45, 0.2) * uGlow) + dayHere(n); }
#endif
`,zc=`
varying vec3 vWP;
varying vec3 vN;
varying vec3 vCol;
varying vec3 vLight;
varying vec2 vM;
flat varying vec3 vK;
${K}
${Rc}
float line(float d, float w, float px) { return clamp((w - d) / px + 0.5, 0.0, 1.0) * min(1.0, w * 2.0 / px); }
void main() {
  vec3 ray = normalize(vWP - cameraPosition);
  vec3 N = normalize(vN);
  #ifdef MIRRORED
    vec3 at = vec3(vWP.x, 0.08 - vWP.y, vWP.z);
    if (at.y < 0.0) discard;
    if (dot(N, vec3(ray.x, -ray.y, ray.z)) > 0.0) N = -N;
  #else
    vec3 at = vWP;
    if (dot(N, ray) > 0.0) N = -N;
  #endif
  vec3 gx = dFdx(vWP) * uFine, gy = dFdy(vWP) * uFine;
  vec2 q = abs(N.y) > 0.7 ? at.xz : abs(N.x) > abs(N.z) ? at.zy : at.xy;
  vec2 dx = abs(N.y) > 0.7 ? gx.xz : abs(N.x) > abs(N.z) ? gx.zy : gx.xy;
  vec2 dy = abs(N.y) > 0.7 ? gy.xz : abs(N.x) > abs(N.z) ? gy.zy : gy.xy;
  vec2 mx = dFdx(vM) * uFine, my = dFdy(vM) * uFine;
  float px = max(length(gx), length(gy)) + 1e-4;
  float m = vK.x, seed = vK.y;
  vec3 alb = vCol, e = lightHere(N), glow = vec3(0.0);
  float gloss = 0.0;
  if (m < 1.5) {
    vec4 g = textureGrad(uGrime, q / vec2(17.0, 23.0) + seed, dx / vec2(17.0, 23.0), dy / vec2(17.0, 23.0));
    vec4 c = textureGrad(uConcrete, q / 5.2 + seed, dx / 5.2, dy / 5.2);
    if (m < 0.5) {
      // Dressed stone in courses, no two blocks alike
      float row = floor(q.y / 0.46);
      vec2 b = vec2(q.x / 0.92 + 0.5 * mod(row, 2.0) + h11(row) * 0.3, q.y / 0.46), f = abs(fract(b) - 0.5);
      float joint = max(line(0.5 - f.x, 0.022, px / 0.92), line(0.5 - f.y, 0.04, px / 0.46));
      float tone = h12(floor(b) + 3.0);
      alb *= mix(vec3(0.66, 0.68, 0.74), vec3(1.42, 1.24, 1.02), tone) * (0.62 + 0.75 * c.g) * (1.0 - 0.6 * joint) * (1.0 - 0.45 * g.r);
      gloss = 0.03;
    } else {
      // Lime plaster: rain has run down it for two centuries
      alb *= (0.70 + 0.55 * c.g) * mix(vec3(1.0), vec3(0.52, 0.47, 0.42), clamp(g.r * 1.1 + 0.35 * smoothstep(0.55, 0.9, c.r), 0.0, 0.85));
      alb = mix(alb, vec3(0.20, 0.155, 0.125), smoothstep(0.80, 0.92, g.g) * 0.5);
    }
  } else if (m > 10.5 && m < 11.5) {
    float grain = textureGrad(uConcrete, q.yx / vec2(3.0, 0.7), dx.yx / vec2(3.0, 0.7), dy.yx / vec2(3.0, 0.7)).g;
    alb *= 0.6 + 0.85 * grain;
    gloss = 0.05;
  } else if (m > 20.5 && m < 21.5) {
    // A string of small bulbs, one every 34 cm; a line of light from afar
    float sx = max(length(vec2(mx.x, my.x)), 1e-4);
    vec2 o = vec2((fract(vM.x / 0.34) - 0.5) * 0.34, vM.y - 0.1);
    float near = exp(-dot(o, o) / 0.0022), far = 0.21;
    float id = floor(vM.x / 0.34) + seed * 91.0;
    float twinkle = 0.72 + 0.28 * sin(uTime * (1.6 + 2.0 * h11(id)) + id * 2.4);
    glow = vCol * vK.z * mix(near * twinkle * 3.2, far * 3.2, clamp(sx * 4.5 - 0.35, 0.0, 1.0));
    alb = vec3(0.02);
    if (glow.r < 0.02) discard;
    glow *= uGlow * mix(0.35, 1.0, uStalls);
  } else if (m > 21.5 && m < 22.5) {
    // Pierced screen
    vec2 o = fract(vM / 0.32) - 0.5;
    float hole = smoothstep(0.16, 0.12, abs(abs(o.x) + abs(o.y) - 0.0) - 0.16);
    if (mix(hole, 0.0, clamp(px * 6.0, 0.0, 1.0)) > 0.5) discard;
    alb *= mix(1.0, 0.72, clamp(px * 6.0, 0.0, 1.0));
  } else if (m > 24.5) {
    // Name board over a stall, lit from inside
    float wide = mod(seed, 8.0), id = floor(seed / 8.0);
    bool pale = vCol.g > 0.7;
    float ink = abs(N.z) > 0.5 ? wordAt(vM - vec2(wide * 0.5, 0.4), vec2(wide * 0.96, 0.74), id, abs(mx) + abs(my)) : 0.0;
    float rim = max(line(min(vM.x, wide - vM.x), 0.05, px), line(min(vM.y, 0.8 - vM.y), 0.05, px));
    vec3 letters = pale ? (h11(id + floor(wide * 40.0)) < 0.6 ? vec3(0.62, 0.02, 0.01) : vec3(0.02, 0.06, 0.40)) : vec3(1.0, 0.92, 0.72) * 2.0;
    glow = mix(vCol * (pale ? 2.1 : 1.5) * (0.85 + 0.15 * cos((vM.y - 0.4) * 5.0)), letters * 1.3, ink) * (1.0 - 0.8 * rim);
    alb = mix(glow * 0.3, vec3(0.02), uNight);
    glow *= uGlow * uStalls;
  } else if (m > 23.5) {
    // A window; behind most of them somebody left the light on
    vec2 s = vec2(h11(seed * 91.0), h11(seed * 47.0));
    float bar = max(line(abs(fract(vM.x / 0.62) - 0.5), 0.05, px / 0.62), line(abs(fract(vM.y / 0.8) - 0.5), 0.045, px / 0.8));
    vec3 lit = vCol * mix(vec3(1.0, 0.92, 0.85), vec3(1.0, 0.72, 0.5), s.x) * (0.7 + 1.1 * s.y) * mix(1.25, 0.75, clamp(vM.y / 2.6, 0.0, 1.0));
    alb = vec3(0.035, 0.03, 0.028);
    glow = vK.z * lit * (1.0 - 0.85 * bar) * uGlow;
    gloss = 0.08;
  } else if (m > 7.5 && m < 8.5) {
    // Bulbs and lit boards. From afar a bulb is smaller than a pixel: keep its light, not its size.
    glow = vCol * vK.z * mix(1.0, 0.55, clamp(px * 6.0 - 0.4, 0.0, 1.0)) * uGlow * mix(0.4, 1.0, uStalls);
    alb = vec3(0.35) * (1.0 - uNight);
  } else if (m > 8.5 && m < 9.5) gloss = 0.35;
  else if (m > 13.5 && m < 14.5) gloss = 0.2;
  else if (m > 18.5 && m < 19.5) gloss = 0.12;
  else if (m > 9.5 && m < 10.5) {
    // One card carries a sprig of small leaves
    vec2 s = vM * vec2(4.0, 3.0), id = floor(s), o = fract(s) - 0.5;
    float a = h12(id + 5.0) * 6.28;
    o = mat2(cos(a), -sin(a), sin(a), cos(a)) * o;
    if (dot(o / vec2(0.62, 0.30), o / vec2(0.62, 0.30)) > 1.0 && px < 0.35) discard;
    alb *= 0.5 + 1.1 * h12(id + 9.0);
    e *= 1.3;
  } else if (m > 5.5 && m < 6.5) glow = alb * vec3(1.0, 0.62, 0.32) * (N.y > 0.0 ? 1.5 : 0.4) * uGlow; // bulbs shine through the cloth
  // Rain still sits on everything flat
  gloss = max(gloss, 0.22 * smoothstep(0.75, 0.95, N.y) * step(m, 1.5));
  vec3 col = alb * e + glow;
  #ifndef MIRRORED
    if (gloss > 0.0) col += envAt(reflect(ray, N), 0.45) * (0.04 + 0.96 * pow(1.0 - clamp(-dot(ray, N), 0.0, 1.0), 5.0)) * gloss;
  #endif
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}
`,Bc=(e=`baked`)=>new O({vertexShader:Lc,fragmentShader:zc,uniforms:{...G,...Ic},side:2,defines:e===`mirrored`?{MIRRORED:``}:e===`live`?{LIVE:``}:{}}),Vc=()=>new O({uniforms:{...G},transparent:!0,depthWrite:!1,blending:5,blendSrc:201,blendDst:205,vertexShader:`
      attribute vec4 aAt;
      uniform vec2 uBreeze;
      varying vec3 vWP; varying vec2 vQ; flat varying float vS;
      void main() {
        vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), cameraPosition - aAt.xyz));
        vQ = position.xy; vS = aAt.w;
        float rise = position.y + 0.5;
        vWP = aAt.xyz + side * position.x * 2.4 + vec3(uBreeze.x, 0.0, uBreeze.y) * 3.4 * rise * sqrt(rise) + vec3(0.0, rise * 5.2, 0.0);
        gl_Position = projectionMatrix * viewMatrix * vec4(vWP, 1.0);
      }`,fragmentShader:`
      varying vec3 vWP; varying vec2 vQ; flat varying float vS;
      ${K}
      void main() {
        float y = vQ.y + 0.5, t = uTime * 0.55 + vS * 50.0;
        float bend = (vnoise(vec2(y * 2.2 - t * 0.5, vS * 90.0)) - 0.5) * y * 0.7;
        float wide = mix(0.07, 0.30, sqrt(y));
        float body = exp(-pow((vQ.x - bend) / wide, 2.0));
        float curl = vnoise(vec2(vQ.x * 7.0 + vS * 30.0, y * 6.0 - t * 1.6)) * 0.65 + vnoise(vec2(vQ.x * 15.0, y * 13.0 - t * 2.9)) * 0.35;
        float d = body * smoothstep(0.26, 0.78, curl) * smoothstep(0.0, 0.10, y) * pow(1.0 - y, 1.3) * 0.75 * uStalls;
        vec3 lit = mix(vec3(1.30, 0.72, 0.34), vec3(0.30, 0.22, 0.30), smoothstep(0.0, 0.55, y)) * uGlow + uDayUp * 0.45 + uKeyCol * 0.16;
        gl_FragColor = vec4(airInline(lit, vWP, cameraPosition) * d, d * 0.55);
      }`}),Hc=`
varying vec3 vWP;
varying vec3 vN;
varying vec3 vCol;
varying vec3 vLight;
varying vec2 vM;
flat varying vec3 vK;
${K}
${Rc}
float line(float d, float w, float px) { return clamp((w - d) / px + 0.5, 0.0, 1.0) * min(1.0, w * 2.0 / px); }
void main() {
  vec3 ray = normalize(vWP - cameraPosition);
  vec2 q = vWP.xz, dx = dFdx(q) * uFine, dy = dFdy(q) * uFine;
  vec2 fw = abs(dx) + abs(dy) + 1e-4;
  vec4 g = textureGrad(uGrime, q / vec2(31.0, 27.0) + 0.37, dx / vec2(31.0, 27.0), dy / vec2(31.0, 27.0));
  vec4 c = textureGrad(uConcrete, q / 4.1, dx / 4.1, dy / 4.1);
  vec2 b = q / vec2(0.9, 0.6);
  b.x += 0.5 * mod(floor(b.y), 2.0);
  vec2 f = abs(fract(b) - 0.5);
  float joint = max(line(0.5 - f.x, 0.014, fw.x / 0.9), line(0.5 - f.y, 0.02, fw.y / 0.6));
  float tone = h12(floor(b));
  float lie = g.a + (c.r - 0.5) * 0.12 + (tone - 0.5) * 0.05 - (1.0 - uWet) * 0.62;
  float damp_ = smoothstep(0.30, 0.52, lie), pool = smoothstep(0.50, 0.58, lie);
  vec3 alb = vec3(0.21, 0.195, 0.185) * (0.6 + 0.35 * tone + 0.45 * c.g) * (1.0 - 0.5 * joint) * (1.0 - 0.5 * damp_);
  float cosV = clamp(-ray.y, 0.02, 1.0);
  float fres = 0.022 + 0.978 * pow(1.0 - cosV, 5.0);
  float R = clamp(fres * mix(0.45, 1.0, damp_) * mix(0.55, 1.0, pool) * mix(0.3, 1.0, max(damp_, uWet)) * (1.0 - 0.6 * joint * (1.0 - pool)), 0.0, 1.0);
  vec3 col = alb * lightHere(vec3(0.0, 1.0, 0.0));
  // What shows through (1 − alpha) is the mirrored square drawn below.
  vec3 v = vWP - cameraPosition;
  gl_FragColor = vec4(airInline(col / max(1.0 - R, 0.05) * (1.0 - R), vWP, cameraPosition), 1.0 - R);
}
`,Uc=()=>new O({vertexShader:Lc,fragmentShader:Hc,uniforms:{...G,...Ic},transparent:!0,depthWrite:!0,blending:5,blendSrc:201,blendDst:205}),Wc=`flat varying vec3 vK; void main() { if (vK.x > 20.5 && vK.x < 21.5) discard; gl_FragColor = vec4(1.0); }`;function Gc(){let e=(0,j.useMemo)(()=>{let e=new Ie;e.name=`palace`;let t=new b(qr(),Bc()),n=new b(qr(),Bc(`mirrored`)),r=new b(qr(),Uc()),i=new b(qr([`position`]),Vc());return t.renderOrder=-2,n.renderOrder=6,r.renderOrder=7,n.frustumCulled=!1,i.renderOrder=8,i.frustumCulled=!1,e.add(t,n,r,i),{root:e,house:t,below:n,square:r,air:i,walls:1/0}},[]);return(0,j.useEffect)(()=>{let t=!1;return Rr.needs(jc(`palace`).then(({body:n,floor:r,steam:i,house:a,baked:o})=>{if(t)return;Mc(e.house,Is(n));let s=new oe;s.index=e.house.geometry.index;for(let[t,n]of Object.entries(e.house.geometry.attributes))s.setAttribute(t,n);Mc(e.below,s),Mc(e.square,Is(r));let c=new E,l=new Ee(1,1);c.index=l.index,c.setAttribute(`position`,l.getAttribute(`position`)),c.setAttribute(`aAt`,new f(new Float32Array(i.flatMap((e,t)=>[...e,t*.618%1])),4)),c.instanceCount=i.length,Mc(e.air,c),e.walls=a,Ic.uBaked.value=+!!o,sa()})),()=>{t=!0}},[e]),(0,j.useEffect)(()=>aa(e.house,{fragment:Wc}),[e]),(0,j.useEffect)(()=>()=>{for(let t of[e.house,e.below,e.square,e.air])t.geometry.dispose(),t.material.dispose()},[e]),ye(()=>{let t=H.f;e.root.visible=t<5.4||t>14.4,e.house.geometry.setDrawRange(0,t<.7||t>14?e.walls:1/0),e.square.visible=t>.7,e.below.visible=e.air.visible=t>.9&&t<4.4,bs.stalls<.02&&(e.air.visible=!1)}),(0,q.jsx)(`primitive`,{object:e.root})}var Kc={uBody:{value:new u(0,-999,0,0)},uRide:{value:new u(0,-999,0,0)},uDrizzle:{value:1},uBaked:{value:0}},qc=12,Jc={uLampAt:{value:Array.from({length:qc},()=>new u(0,-999,0,.05))},uLampPower:{value:Array.from({length:qc},()=>new T)}},Yc=new Map,Xc=``;function Zc(e,t){if(t&&Yc.set(e,t),Xc===e||!Yc.has(e))return;Xc=e;let n=Yc.get(e);Jc.uLampAt.value.forEach((e,t)=>{let r=n[t];r?e.set(r.at[0],r.at[1],r.at[2],r.r):e.set(0,-999,0,.05),Jc.uLampPower.value[t].set(...r?.power??[0,0,0])})}var Qc=`
#ifndef LAMPS_USED
#define LAMPS_USED ${qc}
#endif
uniform vec4 uLampAt[${qc}];
uniform vec3 uLampPower[${qc}];
uniform vec4 uBody;
uniform vec4 uRide;
// Matte light and highlight from the bulbs. B and open_ describe the cone a point can see out through (self-shadow).
void bulbsOpen(vec3 p, vec3 n, vec3 V, float rough, float f0, vec3 B, float open_, out vec3 dif, out vec3 spec) {
  dif = vec3(0.0); spec = vec3(0.0);
  float a = max(rough * rough, 0.004);
  float rimCos = sqrt(max(0.0, 1.0 - open_));
  for (int i = 0; i < LAMPS_USED; i++) {
    vec3 L = uLampAt[i].xyz - p;
    float d2 = dot(L, L);
    if (d2 > 260.0) continue;
    L /= sqrt(d2);
    float c = max(dot(n, L), 0.0);
    vec3 e = uLampPower[i] / (d2 + 0.02) * c;
    if (open_ < 0.995) e *= smoothstep(rimCos - 0.34, rimCos + 0.16, dot(B, L));
    dif += e;
    vec3 H = normalize(L + V);
    float nh = max(dot(n, H), 0.0);
    float aw = min(1.0, a + uLampAt[i].w * 0.5 / sqrt(d2));
    float dn = nh * nh * (a * a - 1.0) + 1.0;
    spec += e * (a * a / (dn * dn)) * (a * a) / (aw * aw) * schlick(f0, max(dot(L, H), 0.0)) * 0.25 / max(max(V.y, dot(n, V)), 0.15);
  }
}
void bulbs(vec3 p, vec3 n, vec3 V, float rough, float f0, out vec3 dif, out vec3 spec) { bulbsOpen(p, n, V, rough, f0, n, 1.0, dif, spec); }
// Soft shadow of an upright shape (after Inigo Quilez).
float standShadow(vec3 ro, vec3 rd, vec3 a, vec3 b, float r, float k) {
  vec3 ba = b - a, oa = ro - a;
  float oad = dot(oa, rd), dba = dot(rd, ba), baba = dot(ba, ba), oaba = dot(oa, ba);
  vec2 th = vec2(-oad * baba + dba * oaba, oaba - oad * dba) / max(baba - dba * dba, 1e-3);
  th.x = max(th.x, 1e-3); th.y = clamp(th.y, 0.0, 1.0);
  float d = length(a + ba * th.y - ro - rd * th.x) - r;
  float s = clamp(k * d / th.x + 0.5, 0.0, 1.0);
  return s * s * (3.0 - 2.0 * s);
}
`,$c=`
attribute vec4 aCol;
attribute vec3 aLook;
attribute vec2 aUv;
attribute vec4 aLight;
attribute vec4 aDir;
varying vec3 vWP;
varying vec3 vN;
varying vec3 vCol;
varying vec3 vE;
varying vec3 vD;
varying vec2 vU;
varying float vOpen;
flat varying vec3 vLook;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWP = w.xyz;
  vN = mat3(modelMatrix) * normal;
  vCol = aCol.rgb * aCol.rgb;
  vE = aLight.rgb * exp2(aLight.a * 255.0 - 128.0);
  vD = mat3(modelMatrix) * aDir.xyz;
  vOpen = aDir.w;
  vU = aUv;
  vLook = aLook;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`,el=`
varying vec3 vWP;
varying vec3 vN;
varying vec3 vCol;
varying vec3 vE;
varying vec3 vD;
varying vec2 vU;
varying float vOpen;
flat varying vec3 vLook;
uniform float uBaked;
uniform float uMoving; // 1: carries its own baked light along; vOpen is how open each spot is
uniform float uDrizzle;
uniform sampler2D tMirror;
uniform mat4 uMirrorMat;
uniform float uMirrorOn;
${K}
${Qc}
float is(float id) { return 1.0 - step(0.5, abs(vLook.x - id)); }
// Rings where the last drops land.
vec2 ripples(vec2 p) {
  vec2 n = vec2(0.0);
  for (float l = 0.0; l < 2.0; l++) {
    float cs = 0.42 + l * 0.23;
    vec2 q = p / cs + l * 7.3;
    vec2 id = floor(q);
    float r = h12(id + l * 31.0);
    float t = uTime * (0.55 + 0.3 * r) + r * 9.0;
    float k = floor(t); t = fract(t);
    if (h12(id + k * 1.7) > 0.45 * uDrizzle) continue;
    vec2 o = (fract(q) - 0.25 - 0.5 * h22(id + k * 3.1)) * cs;
    float d = length(o);
    float x = (d - t * 0.24) * 130.0;
    n += o / max(d, 1e-3) * sin(x) * exp(-x * x * 0.05) * (1.0 - t) * (1.0 - t);
  }
  return n;
}
#ifdef GLASSY
// Real panes: only what they reflect, laid over what is behind them.
void main() {
  vec3 ray = normalize(vWP - cameraPosition), V = -ray, n = normalize(vN);
  if (dot(n, V) < 0.0) n = -n;
  float fr = schlick(0.05, dot(n, V));
  vec3 R = reflect(ray, n), bd, bs;
  bulbs(vWP, n, V, 0.05, 0.05, bd, bs);
  float drops = smoothstep(0.62, 0.66, vnoise(vU * 60.0)) * 0.35;
  vec3 col = envAt(R, 0.10 + drops * 0.6) * (fr + drops * 0.12) + bs * uGlow + cityIrradiance(vWP, n) * 0.012;
  float a = clamp(fr + 0.10 + drops * 0.2, 0.0, 1.0);
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), a);
}
#elif defined(DECK)
void main() {
  vec3 ray = vWP - cameraPosition;
  float range = length(ray);
  ray /= range;
  vec3 V = -ray;
  vec2 p = vWP.xz;
  float px = range * 0.0009 / max(V.y, 0.05);
  float soft = clamp(px * 6.0, 0.0, 1.0);
  vec4 c1 = texture(uConcrete, p / 4.1);
  vec4 c2 = texture(uConcrete, p.yx / 1.37 + 0.37);
  vec4 g1 = texture(uGrime, p / 13.0 + 0.21);
  vec4 g2 = texture(uGrime, p / 5.3 + 0.63);
  float h = (c1.r - 0.5) * 0.9 + (c2.r - 0.5) * 0.45;
  // The deck falls a little towards the drain by the left wall; low spots hold water.
  float lie = g1.a * 0.72 + g2.a * 0.28 - h * 0.17;
  float edge = min(min(vWP.x + 17.0, 17.0 - vWP.x), vWP.z - 1.7);
  lie += 0.055 * exp(-max(edge, 0.0) * 1.1) + 0.012 - (1.0 - uWet) * 0.17;
  float wet = smoothstep(0.35, 0.50, lie);
  float pool = smoothstep(0.505, 0.530, lie);
  float rim = smoothstep(0.482, 0.507, lie) * (1.0 - pool);
  vec3 alb = vCol * (0.62 + 0.75 * c1.g) * (0.72 + 0.55 * c2.g) * (0.80 + 0.4 * g1.g);
  // Pale limewash worn through to cement; dark cracks; a tar repair
  alb = mix(alb, alb * vec3(1.5, 1.48, 1.40), smoothstep(0.52, 0.66, g2.g) * 0.55 * (1.0 - wet));
  alb *= 1.0 - 0.72 * max(c1.a, 0.4 * c2.a);
  alb *= 1.0 - 0.52 * wet;
  alb *= 1.0 - 0.25 * pool;
  // Relief from the height map
  float e = 0.03;
  vec2 bump = vec2(texture(uConcrete, (p + vec2(e, 0.0)) / 4.1).r, texture(uConcrete, (p + vec2(0.0, e)) / 4.1).r) - c1.r;
  bump *= 1.1 * (1.0 - soft) * (1.0 - pool);
  vec2 rip = vec2(0.0);
  if (pool > 0.02) rip = ripples(p) * 0.055 * pool;
  vec3 n = normalize(vec3(-bump.x, 1.0, -bump.y));

  vec3 E;
  vec3 dir = vD;
  float dl = length(dir);
  vec3 bd, bs;
  float rough = mix(mix(0.62, 0.30, wet), 0.045, pool);
  bulbs(vWP, n, V, rough, 0.025, bd, bs);
  if (uBaked > 0.5) {
    E = vE;
    if (dl > 0.01) { vec3 L = dir / dl; E *= mix(1.0, clamp(max(dot(n, L), 0.0) / max(L.y, 0.12), 0.25, 2.4), dl); }
  } else E = cityLamps(vWP, n) + bd;
  E *= mix(0.3 * uNight, 1.0, uGlow);
  // The person: contact shadow at the feet, and a long soft one away from the light behind them.
  float sh = 1.0, spOcc = 1.0;
  if (uBody.w > 0.5) {
    vec2 q = p - uBody.xz;
    float r2 = dot(q, q);
    sh *= 1.0 - 0.62 * exp(-r2 * 9.0);
    vec3 L = dl > 0.02 ? normalize(vec3(dir.x, max(dir.y, 0.25), dir.z)) : vec3(0.3, 0.8, 0.5);
    sh *= mix(1.0, standShadow(vWP, L, uBody.xyz + vec3(0.0, 0.2, 0.0), uBody.xyz + vec3(0.0, 1.55, 0.0), 0.17, 2.2), 0.62);
  }
  E *= sh;
  vec3 day = skyLight(vWP, n) * (1.0 - 0.45 * exp(-max(edge, 0.0) * 1.3)) + keyLight(vWP, n);
  if (uBody.w > 0.5) { vec2 q = p - uBody.xz; day *= 1.0 - 0.45 * exp(-dot(q, q) * 11.0); }
  E += day;

  vec3 col = alb * E;
  // Reflection: the real city, upside down. Sharp in the pools, smeared where it is only damp.
  float fr = schlick(0.022, dot(n, V));
  vec3 R = reflect(ray, normalize(vec3(-bump.x * 0.4 + rip.x, 1.0, -bump.y * 0.4 + rip.y)));
  vec3 refl;
  if (uMirrorOn > 0.5) {
    vec4 q = uMirrorMat * vec4(vWP, 1.0);
    vec2 uv = q.xy / q.w;
    vec2 push = vec2(R.x - ray.x, 0.0);
    vec2 w = (rip * 0.20 - bump * vec2(0.05, 0.16)) * mix(1.0, 0.35, soft);
    float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))) + fract(uTime * 7.13));
    float spread = mix(mix(0.105, 0.040, wet), 0.0, pool);
    refl = vec3(0.0);
    for (float i = 0.0; i < 4.0; i++) {
      float t = (i + j) / 4.0 - 0.5;
      vec2 o = vec2(t * 0.16 * (mod(i, 2.0) * 2.0 - 1.0), t) * spread;
      refl += textureLod(tMirror, clamp(uv + w + o, vec2(0.002), vec2(0.998)), mix(mix(3.4, 2.2, wet), 0.0, pool)).rgb;
    }
    refl *= 0.25;
  } else refl = envAt(vec3(R.x, abs(R.y), R.z), rough);
  float shine = mix(mix(0.16, 0.62, wet), 1.0, pool) * (1.0 + 0.5 * rim);
  col += refl * fr * shine + bs * mix(0.5, 1.0, wet) * sh * uGlow;
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}
#else
void main() {
  vec3 ray = vWP - cameraPosition;
  float range = length(ray);
  ray /= range;
  vec3 V = -ray;
  vec3 N = normalize(vN);
  vec3 n = N;
#ifdef PLAIN
  {
    // In the puddles: colour, light and lamps are enough.
    vec3 lit = uMoving > 0.5 ? cityLamps(vWP, N) * vOpen * vOpen + vE * uBaked : uBaked > 0.5 ? vE : cityLamps(vWP, N);
    vec3 day = dayLight(vWP, N) * (uMoving > 0.5 ? vOpen * vOpen : 0.75);
    vec3 shine = is(8.0) * vCol * vLook.z * 0.8 + is(18.0) * vec3(0.16, 0.26, 0.34) * vLook.z;
    gl_FragColor = vec4(airInline(vCol * (lit * mix(0.3 * uNight, 1.0, uGlow) + day) + shine * mix(0.15, 1.0, uGlow), vWP, cameraPosition), 1.0);
  }
#else
  float seed = vLook.y;
  vec2 dUx = dFdx(vU), dUy = dFdy(vU);
  float px = max(abs(dUx.x) + abs(dUy.x), abs(dUx.y) + abs(dUy.y));
  float soft = clamp(px * 9.0, 0.0, 1.0);
  vec3 alb = vCol;
  float rough = 0.6, f0 = 0.04, metal = 0.0, gloss = 1.0, through = 0.0;
  vec3 glow = vec3(0.0);
  vec4 cc = texture(uConcrete, vU / 1.9 + seed * 7.0);
  vec4 gr = texture(uGrime, vU / vec2(7.0, 10.0) + seed * 3.0);
  float up = smoothstep(0.4, 0.95, N.y);

  if (is(0.0) > 0.5) {
    alb *= (0.55 + 0.9 * cc.g) * (1.0 - 0.5 * cc.a) * (1.0 - 0.45 * gr.r);
    float damp = mix(smoothstep(0.42, 0.62, gr.a), 0.8, up * 0.6);
    alb *= 1.0 - 0.45 * damp; rough = mix(0.7, 0.32, damp); gloss = 0.35 + 0.65 * damp;
  } else if (is(1.0) > 0.5) {
    // Old limewash: rubbed thin in patches, damp at the foot, dark runs under the slab edge
    vec4 big = textureGrad(uGrime, vU / vec2(19.0, 23.0) + seed, dUx / vec2(19.0, 23.0), dUy / vec2(19.0, 23.0));
    float peel = smoothstep(0.50, 0.60, big.g + (cc.r - 0.5) * 0.42 + (cc.g - 0.5) * 0.25 + 0.16 * exp(-vU.y * 2.2));
    vec3 under = vec3(0.25, 0.235, 0.22) * (0.6 + 0.8 * cc.g);
    alb = mix(alb * (0.74 + 0.42 * cc.g) * (0.85 + 0.3 * big.a), under, peel * 0.85);
    float runs = smoothstep(0.35, 0.9, gr.r) * smoothstep(0.9, 2.6, vU.y);
    alb *= 1.0 - 0.42 * runs;
    alb *= 1.0 - 0.35 * exp(-vU.y * 3.0);
    n = normalize(N + (vec3(cc.g, cc.r, cc.b) - 0.5) * 0.14 * (1.0 - soft));
    alb *= mix(vec3(1.0), vec3(0.42, 0.13, 0.10) * 1.4, smoothstep(0.63, 0.61, vU.y + 0.02 * (cc.r - 0.5)) * (1.0 - peel) * 0.9);
    rough = 0.72; gloss = 0.45;
  } else if (is(2.0) > 0.5) {
    vec2 b = vU / vec2(0.235, 0.082);
    b.x += 0.5 * mod(floor(b.y), 2.0);
    vec2 f = fract(b);
    float mort = max(smoothstep(0.955, 0.975, max(f.x, 1.0 - f.x)), smoothstep(0.88, 0.93, max(f.y, 1.0 - f.y)));
    mort = mix(mort, 0.2, clamp(px * 22.0, 0.0, 1.0));
    float id = h12(floor(b) + seed * 40.0);
    alb = mix(alb * (0.55 + 0.75 * id) * (0.7 + 0.6 * cc.g), vec3(0.26, 0.245, 0.23) * (0.7 + 0.5 * cc.g), mort);
    float skin = smoothstep(0.43, 0.47, gr.g + (cc.r - 0.5) * 0.2);
    alb = mix(alb, vec3(0.33, 0.315, 0.29) * (0.6 + 0.7 * cc.g), skin);
    alb *= 1.0 - 0.55 * gr.r;
    rough = 0.6; gloss = 0.5;
  } else if (is(3.0) > 0.5) {
    // Old galvanised pipe: dull zinc, rust blooming in patches and at the joints
    float r1 = vnoise(vU * vec2(21.0, 6.5) + seed * 50.0), r2 = vnoise(vU * vec2(85.0, 42.0) + seed * 9.0), r3 = vnoise(vU * vec2(7.0, 1.7) + seed * 23.0);
    float rust = smoothstep(0.46, 0.80, r1 * 0.45 + r2 * 0.20 + r3 * 0.45);
    alb = mix(alb * (0.8 + 0.3 * r2), vec3(0.155, 0.062, 0.027) * (0.65 + 0.7 * r2), rust * 0.9);
    metal = 0.45 * (1.0 - rust); rough = mix(0.42, 0.72, rust); f0 = 0.05;
    n = normalize(N + (vec3(r2, r1, r2) - 0.5) * 0.08);
  } else if (is(4.0) > 0.5) {
    alb = alb * (1.0 + 1.6 * gr.g) + vec3(0.03, 0.026, 0.022) * up * smoothstep(0.3, 0.7, cc.g); rough = 0.36 + 0.2 * gr.r;
  } else if (is(5.0) > 0.5) {
    alb *= (0.78 + 0.3 * cc.g) * (1.0 - 0.45 * gr.r) * (1.0 - 0.18 * smoothstep(0.4, 0.8, gr.g)); rough = 0.34;
    // Beads of rain still sitting on it
    vec2 q = vU * 46.0; vec2 id = floor(q); vec2 o = fract(q) - 0.3 - 0.4 * h22(id + seed * 9.0);
    float bead = step(0.62, h12(id + 4.0)) * (1.0 - smoothstep(0.13, 0.16, length(o))) * (1.0 - soft);
    n = normalize(N + (vec3(o.x, 0.0, o.y)) * bead * 5.0); rough = mix(rough, 0.05, bead);
  } else if (is(6.0) > 0.5) {
    float w = mix(0.86 + 0.14 * sin(vU.x * 1800.0) * sin(vU.y * 1800.0), 0.86, soft);
    float band = seed > 0.85 || seed < 0.25 ? step(0.80, fract(vU.y * 1.45)) : 0.0;
    alb = mix(alb, seed < 0.25 ? vec3(0.62, 0.45, 0.10) : vec3(0.45, 0.06, 0.07), band * 0.85) * w * (0.85 + 0.3 * gr.g);
    rough = 0.9; gloss = 0.3; through = 0.45;
  } else if (is(7.0) > 0.5) {
    rough = 0.05; f0 = 0.05;
  } else if (is(8.0) > 0.5) {
    glow = alb * vLook.z * (0.55 + 0.45 * abs(dot(N, V)));
  } else if (is(9.0) > 0.5) {
    metal = 1.0; rough = 0.22 + 0.25 * gr.g + 0.2 * cc.g; alb *= 0.8 + 0.3 * cc.g;
  } else if (is(10.0) > 0.5) {
    alb *= 0.7 + 0.7 * h12(floor(vU * 3.0) + floor(vWP.xz * 40.0)); rough = 0.35; through = 0.6;
  } else if (is(11.0) > 0.5) {
    float g = vnoise(vec2(vU.x * 90.0, vU.y * 5.0) + seed * 20.0);
    alb *= 0.5 + 0.9 * g; rough = 0.55;
  } else if (is(12.0) > 0.5) { rough = 0.45; }
  else if (is(13.0) > 0.5) { rough = 0.08; through = 0.5; }
  else if (is(14.0) > 0.5) { rough = 0.10; through = 0.9; f0 = 0.05; }
  else if (is(15.0) > 0.5) {
    rough = 0.9; gloss = 0.2; through = 0.4;
    if (seed > 0.5) {
      // Columns of newsprint
      vec2 q = vU * vec2(26.0, 150.0);
      float t = step(0.35, fract(q.y)) * step(0.2, h12(floor(q * vec2(3.0, 1.0)))) * step(0.08, fract(q.x * 0.55));
      alb *= mix(1.0 - 0.75 * t, 0.68, clamp(px * 260.0, 0.0, 1.0));
    }
  } else if (is(16.0) > 0.5) { alb *= (0.6 + 0.8 * cc.g) * (1.0 - 0.4 * gr.r); alb = mix(alb, vec3(0.42, 0.40, 0.36), 0.35 * smoothstep(0.5, 0.7, gr.g)); rough = 0.75; }
  else if (is(17.0) > 0.5) {
    vec2 q = vU * 26.0; q = vec2(q.x + q.y, q.x - q.y);
    vec2 f = abs(fract(q) - 0.5);
    float t = mod(floor(q.x) + floor(q.y), 2.0) > 0.5 ? f.x : f.y;
    alb *= mix(1.15 - 1.4 * t, 0.8, clamp(px * 40.0, 0.0, 1.0)); rough = 0.85; gloss = 0.3;
  } else if (is(18.0) > 0.5) {
    // An editor: lines of code, a file list, a terminal
    vec2 q = vU * vec2(64.0, 30.0);
    float row = floor(q.y), cx = q.x;
    float ind = floor(h11(row * 3.7) * 4.0) * 2.0;
    float len = ind + 6.0 + floor(h11(row * 9.1 + floor(uTime * 0.15)) * 26.0);
    float ink = step(0.32, fract(q.y)) * step(15.0 + ind, cx) * step(cx, 15.0 + len) * step(0.14, h12(vec2(floor(cx), row)));
    vec3 tint = h12(vec2(floor(cx / 5.0), row)) < 0.3 ? vec3(1.0, 0.45, 0.7) : h12(vec2(floor(cx / 4.0), row + 9.0)) < 0.4 ? vec3(0.35, 0.95, 1.0) : vec3(0.85, 0.9, 1.0);
    float side = step(cx, 12.0) * step(0.4, fract(q.y)) * step(1.5, cx) * step(cx, 4.0 + 7.0 * h11(row * 5.3)) * 0.35;
    vec3 screen = vec3(0.012, 0.02, 0.045) + tint * ink * 1.4 + vec3(0.6, 0.7, 0.9) * side;
    glow = mix(screen, vec3(0.16, 0.26, 0.34), clamp(px * 70.0, 0.0, 1.0)) * vLook.z;
    alb = vec3(0.01); rough = 0.12;
  } else if (is(19.0) > 0.5) {
    // Painted tin: glossy, chalky where it has faded, road dust low down, chips along the edges
    float chip = smoothstep(0.70, 0.74, vnoise(vU * vec2(38.0, 60.0) + seed * 31.0) * 0.7 + 0.42 * gr.g);
    alb *= 0.86 + 0.24 * cc.g;
    alb = mix(alb, vec3(0.10, 0.045, 0.025), chip);
    float dust = smoothstep(0.30, 0.0, vU.y) * (0.45 + 0.5 * cc.g);
    alb = mix(alb, vec3(0.16, 0.135, 0.11), dust * 0.5);
    rough = mix(0.16 + 0.12 * gr.g, 0.6, max(chip, dust * 0.7)); f0 = 0.055; gloss = 1.25;
    vec2 q = vU * 52.0; vec2 id = floor(q); vec2 o = fract(q) - 0.3 - 0.4 * h22(id + seed * 5.0);
    float bead = step(0.7, h12(id + 9.0)) * (1.0 - smoothstep(0.12, 0.16, length(o))) * (1.0 - soft);
    n = normalize(N + vec3(o.x, o.y, o.x) * bead * 3.0); rough = mix(rough, 0.05, bead);
  } else if (is(20.0) > 0.5) {
    // Hood cloth: coated canvas, stitched seams, creased, rain-dark in places
    float w = sin(vU.x * 1500.0) * sin(vU.y * 1500.0);
    alb *= (0.72 + 0.4 * cc.g) * (1.0 + 0.10 * w * (1.0 - soft)) * (1.0 - 0.45 * gr.r);
    float seam = exp(-pow((fract(vU.y * 2.0) - 0.5) / 0.012, 2.0));
    alb *= 1.0 - 0.5 * seam * (1.0 - soft * 0.6);
    float creased = vnoise(vU * vec2(7.0, 19.0) + seed * 11.0) - vnoise(vU * vec2(7.0, 19.0) + seed * 11.0 + vec2(0.25, 0.1));
    n = normalize(N + vec3(creased, creased * 0.5, -creased) * 0.4);
    rough = 0.42 - 0.18 * smoothstep(0.45, 0.65, gr.a); through = 0.25;
  }
  bool twoSided = is(10.0) + is(6.0) + is(15.0) > 0.5;
  if (dot(n, V) < 0.0 && twoSided) n = -n;

  vec3 E, bd, bs;
  bulbs(vWP, n, V, rough, f0, bd, bs);
  // How open this spot is; for fixed things judged from their baked light. Keeps reflections out of corners.
  float open_ = uBaked > 0.5 ? clamp(dot(vE, vec3(0.333)) * 3.0 + 0.15, 0.0, 1.0) : 1.0;
  E = cityLamps(vWP, n) + bd;
  float openDay = 0.45 + 0.55 * open_;
  if (uMoving > 0.5) {
    open_ = uBaked > 0.5 ? vOpen * vOpen : 0.8;
    openDay = open_;
    bs *= open_;
    E = E * open_ + vE * uBaked;
  } else if (uBaked > 0.5) {
    E = vE;
    float dl = length(vD);
    if (dl > 0.01) { vec3 L = vD / dl; E *= mix(1.0, clamp(max(dot(n, L), 0.0) / max(dot(N, L), 0.15), 0.3, 2.2), dl * 0.8); }
  }
  E *= mix(0.3 * uNight, 1.0, uGlow);
  E += skyLight(vWP, n) * openDay + keyLight(vWP, n);
  // Cloth and leaves let the sun through
  if (through > 0.3) E += keyLight(vWP, -n) * 0.4 * through;
  vec3 col = alb * (1.0 - metal) * E * (1.0 + through);
  vec3 env = envAt(reflect(ray, n), rough);
  float fr = schlick(f0, dot(n, V));
  if (is(7.0) > 0.5) {
    // Thin glass: the view behind, tinted, plus a clean reflection
    vec3 behind = envAt(normalize(ray + vec3(0.0, 0.06, 0.0) - n * 0.15), 0.12) + E * 0.10;
    col = behind * mix(vec3(1.0), alb * 1.8, 0.8) * (1.0 - fr) * (0.35 + 0.65 * abs(dot(n, V)));
    gloss = 1.6;
  }
  col += env * mix(vec3(fr), alb, metal) * gloss * open_ * (1.0 - rough * 0.55);
  col += bs * mix(vec3(1.0), alb * 12.0, metal) * gloss * uGlow;
  col += glow * mix(0.15, 1.0, uGlow);
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
#endif
}
#endif
`;function tl(e,t=!1){return new O({...e===`glass`?{transparent:!0,depthWrite:!1,side:2,blending:5,blendSrc:201,blendDst:205}:{},vertexShader:$c,fragmentShader:el,defines:{LAMPS_USED:8,...t?{PLAIN:1}:e===`deck`?{DECK:1}:e===`glass`?{GLASSY:1}:{}},uniforms:{...G,...Kc,...Jc,...Vi.uniforms,uMoving:{value:+(e===`moving`)},...e===`moving`?{uBaked:{value:0}}:{}}})}var nl={w:2048,h:1456},rl=(e,t,n,r,i,a)=>Array.from({length:e},(e,o)=>({x:n+o%t*i,y:r+Math.floor(o/t)*a,w:i,h:a})),il={avenue:rl(4,2,0,0,800,374),partner:rl(3,3,0,748,640,320),prize:{x:0,y:1068,w:1040,h:372},district:rl(6,3,1040,1068,336,186)},al={avenue:[`#ff3a96`,`#28d3f2`,`#6a4dff`,`#ff7a2e`],partner:[`#3f7dff`,`#8b4dff`,`#24cfe0`]},ol=e=>new w(al[e.kind][e.index%al[e.kind].length]),sl=(e,t,n,r=1,i=1)=>{let a=e.createLinearGradient(0,0,t.w*r,t.h*i);for(let[e,t]of n)a.addColorStop(e,t);e.fillStyle=a,e.fillRect(0,0,t.w,t.h)};function cl(e,t,n,r,i,a,o={}){let s=a,c=()=>{e.font=`${s}px ${ai}`,e.letterSpacing=`${(o.space??0)*s}px`};c();let l=e.measureText(t).width;return l>i&&(s=Math.max(8,a*i*.985/l),c()),e.textAlign=o.align??`left`,e.textBaseline=`alphabetic`,e.fillText(t,n,r),e.letterSpacing=`0px`,s}function ll(e,t){e.globalCompositeOperation=`destination-in`,e.fillStyle=`rgba(0,0,0,0.5)`,e.fillRect(0,0,t.w,t.h),e.globalCompositeOperation=`source-over`}var ul=[(e,t,n,r,i,a)=>{sl(e,t,[[0,`#2a0648`],[.45,`#a3127a`],[1,`#ff3f8e`]]),e.save(),e.translate(n+r*.86,t.h*.42);for(let t=0;t<A.durationHours;t++)e.save(),e.rotate(t/A.durationHours*Math.PI*2),e.fillStyle=t%9==0?`#ffd9ec`:t%3==0?`#ff8cc2`:`#ff5aa5`,e.fillRect(170,t%9==0?-7:-4,t%9==0?190:t%3==0?120:84,t%9==0?14:8),e.restore();e.restore(),ll(e,t),e.fillStyle=`#fff6fb`,cl(e,i,n+30,246,r*.8,250),cl(e,a.toUpperCase(),n+34,326,r-70,46,{space:.04})},(e,t,n,r,i,a)=>{sl(e,t,[[0,`#7ff7ff`],[.4,`#1fcdf0`],[1,`#1467e6`]]),e.fillStyle=`rgba(255,255,255,0.22)`,e.beginPath(),e.arc(n+r*.7,t.h*1.1,330,0,7),e.fill(),ll(e,t);let o=A.team.max;for(let i=0;i<o;i++){let a=n+r*.545+i*54,o=t.h-96+Math.abs(i-2)*11;e.fillStyle=i===1?`#ff5a1f`:`#07143c`,e.beginPath(),e.arc(a,o-54,19,0,7),e.fill(),e.beginPath(),e.roundRect(a-24,o-30,48,160,23),e.fill()}e.fillStyle=`#06123a`,cl(e,i,n+28,190,r*.9,206);let s=n>0?0:r;e.save(),e.translate(s+(t.w-r)/2,t.h/2),a.toUpperCase().split(` `).forEach((n,i,a)=>cl(e,n,0,(i-(a.length-1)/2)*66+18,t.w-r-34,52,{align:`center`})),e.restore();let[c,...l]=a.toUpperCase().split(` `);cl(e,c,n+30,262,r*.42,48),cl(e,l.join(` `),n+30,316,r*.42,48)},(e,t,n,r,i,a)=>{sl(e,t,[[0,`#0c0838`],[.55,`#2d1794`],[1,`#6a3cff`]],1,.4);for(let i=0;i<9;i++)for(let a=0;a<2+i;a++){let o=n+r*.3+i*64,s=t.h-8-a*27,c=e.createLinearGradient(o,0,o+58,0);c.addColorStop(0,a%3?`#4a2ce0`:`#7a5cff`),c.addColorStop(1,a%3?`#8f7bff`:`#c9bfff`),e.fillStyle=c,e.beginPath(),e.roundRect(o,s-21,58,21,9),e.fill()}ll(e,t),e.fillStyle=`#ffffff`,cl(e,i,n+28,168,r-56,190),e.fillStyle=`#8ef6ff`,cl(e,a.toUpperCase(),n+32,232,r-70,50,{space:.03})},(e,t,n,r,i,a)=>{sl(e,t,[[0,`#ffc04a`],[.5,`#ff8a2b`],[1,`#f2431b`]],.8,1),e.fillStyle=`rgba(255,244,214,0.55)`,e.beginPath(),e.arc(n+r*.8,t.h*1.02,210,0,7),e.fill(),ll(e,t);let o=(t,i)=>{e.fillStyle=i,e.beginPath(),t.forEach(([t,i],a)=>a?e.lineTo(n+r*.62+t*2.1,92+i*2.1):e.moveTo(n+r*.62+t*2.1,92+i*2.1)),e.fill()};o([[0,60],[52,42],[30,78]],`#fff3dc`),o([[30,78],[52,42],[92,58],[66,84]],`#ffe1b0`),o([[52,42],[44,-8],[78,48]],`#ffffff`),o([[92,58],[104,50],[100,62]],`#7a1d08`),e.fillStyle=`#3a0d05`,cl(e,i,n+28,238,r*.66,200),cl(e,a.toUpperCase(),n+32,316,r-70,46,{space:.03})}],dl=e=>new Promise((t,n)=>{let r=new Image;r.onload=()=>t(r),r.onerror=n,r.src=e}),fl=[{logos:[wt],ground:[[0,`#050a22`],[.6,`#0b2470`],[1,`#2b62ff`]]},{logos:[yt,vt],ground:[[0,`#1b0742`],[.5,`#120a3a`],[1,`#06325a`]]},{logos:[Ct],ground:[[0,`#04222e`],[.55,`#065a72`],[1,`#16b9cf`]]}];async function pl(e,t){await Promise.all(fl.map(async({logos:n,ground:r},i)=>{let a=await Promise.all(n.map(dl)),o=il.partner[i];t(o,()=>{sl(e,o,r,1,.7),e.strokeStyle=`rgba(255,255,255,0.10)`,e.lineWidth=22;for(let t=-3;t<14;t++)e.beginPath(),e.moveTo(t*70,o.h+20),e.lineTo(t*70+190,-20),e.stroke();ll(e,o);let t=(o.w-60)/a.length;a.forEach((n,r)=>{let i=Math.min((t-40)*(a.length>1?1:.92)/n.naturalWidth,180/n.naturalHeight),[s,c]=[n.naturalWidth*i,n.naturalHeight*i];e.drawImage(n,30+t*(r+.5)-s/2,o.h/2-c/2,s,c)}),a.length>1&&(e.fillStyle=`#cfd8ff`,cl(e,`×`,o.w/2,o.h/2+15,60,44,{align:`center`}))})}))}function ml(e){let t=document.createElement(`canvas`);t.width=nl.w*e,t.height=nl.h*e;let n=t.getContext(`2d`),r=new Ne(t);r.colorSpace=me,r.minFilter=m,r.anisotropy=8;let i=(t,i)=>{n.save(),n.setTransform(e,0,0,e,t.x*e,t.y*e),n.beginPath(),n.rect(0,0,t.w,t.h),n.clip(),n.clearRect(0,0,t.w,t.h),i(),n.restore(),r.needsUpdate=!0};return Rr.needs(si().then(()=>{let{front:e,side:t}=Zn.screen;il.avenue.forEach((r,a)=>{let o=St[a],s=r.w*e/(e+t);o&&i(r,()=>ul[a](n,r,Zn.hosts[a].side<0?0:r.w-s,s,xt(o),o.title))});let r=il.prize;i(r,()=>{sl(n,r,[[0,`#0a0a34`],[.5,`#2a1690`],[1,`#0d86b8`]],1,.6);for(let e=0;e<40;e++)n.fillStyle=`rgba(${e%2?`142,246,255`:`201,191,255`},${.05+e%3*.05})`,n.fillRect(e*27,r.h-30-e*53%11*26,19,400);ll(n,r),n.fillStyle=`#ffffff`,cl(n,A.prizePool,r.w/2,206,r.w-120,210,{align:`center`}),n.fillStyle=`#8ef6ff`,cl(n,A.prizeLabel.toUpperCase(),r.w/2,276,r.w-160,50,{align:`center`,space:.05}),n.fillStyle=`#cfc8ff`,cl(n,A.prizeNote.toUpperCase(),r.w/2,328,r.w-240,30,{align:`center`,space:.08})}),Ve.slice(0,il.district.length).forEach((e,t)=>{let r=il.district[t];i(r,()=>{n.fillStyle=`#${Vn[t].getHexString()}`,cl(n,e.code,r.w/2,116,r.w-20,120,{align:`center`}),n.fillStyle=`#ffffff`,cl(n,e.name.toUpperCase(),r.w/2,160,r.w-16,30,{align:`center`,space:.06})})})})),Rr.needs(pl(n,i).catch(()=>{})),r}var hl=new n(new Uint8Array([0,0,0,255]),1,1);hl.needsUpdate=!0;var gl={uSheet:{value:hl},uFace:{value:Zn.hosts.map(e=>new u(Zn.x+e.side*(Zn.half+20.4)-Zn.screen.front/2,Zn.screen.front,Zn.screen.y,Zn.screen.h))},uFaceZ:{value:Zn.hosts.map(e=>e.z+1.3)},uPic:{value:il.avenue.map((e,t)=>{let{front:n,side:r,h:i}=Zn.screen,a=e.w/(n+r),o=e.x+(Zn.hosts[t].side<0?0:r*a);return new u(o/nl.w,1-(e.y+e.h)/nl.h,a/nl.w,e.h/i/nl.h)})}},_l=`
uniform sampler2D uSheet; uniform vec4 uFace[4]; uniform vec4 uPic[4]; uniform float uFaceZ[4];
// The big screens in the wet road: clear in the puddles, drawn out towards the viewer where it is only damp.
vec3 screensIn(vec3 p, vec3 R, float rough, float j) {
  vec3 sum = vec3(0.0);
  if (R.z > -0.02) return sum;
  for (int i = 0; i < 4; i++) {
    float t = (uFaceZ[i] - p.z) / R.z;
    if (t < 0.0) continue;
    float soft = rough * t * 0.30 + 0.25;
    for (float k = 0.0; k < 3.0; k++) {
      vec2 q = vec2(p.x + R.x * t - uFace[i].x, (R.y + ((k + j) / 3.0 - 0.45) * rough * 0.85) * t - uFace[i].z);
      vec2 e = smoothstep(vec2(-soft), vec2(soft), q) * (1.0 - smoothstep(uFace[i].yw - soft, uFace[i].yw + soft, q));
      if (e.x * e.y <= 0.001) continue;
      sum += textureLod(uSheet, uPic[i].xy + clamp(q, vec2(0.5), uFace[i].yw - 0.5) * uPic[i].zw, log2(max(soft * 20.0, 1.0))).rgb * (e.x * e.y);
    }
  }
  return sum * (3.4 / 3.0) * mains();
}
`,vl=`
attribute vec2 aM;    // metres across and up
attribute vec2 aU;    // place on the sheet
attribute vec4 aK;    // sheet pixels per metre, brightness, seed, how much light moves over the backdrop
varying vec3 vWP; varying vec3 vN; varying vec2 vM; varying vec2 vU; flat varying vec4 vK;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWP = w.xyz; vN = mat3(modelMatrix) * normal; vM = aM; vU = aU; vK = aK;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`,yl=`
varying vec3 vWP; varying vec3 vN; varying vec2 vM; varying vec2 vU; flat varying vec4 vK;
uniform sampler2D uSheet; uniform vec2 uTexel;
${K}
void main() {
  vec3 ray = normalize(vWP - cameraPosition), N = normalize(vN);
  float pitch = 2.0 / vK.x;
  vec2 led = vM / pitch;
  vec2 dx = dFdx(vU) * uFine, dy = dFdy(vU) * uFine;
  vec2 fw = (abs(dFdx(led)) + abs(dFdy(led))) * uFine;
  float px = max(fw.x, fw.y);
  // 1: single lights can be told apart, 0: they have merged into a picture
  float near = clamp(1.3 - px * 1.7, 0.0, 1.0);
  vec2 q = fract(led) - 0.5;
  vec4 art = textureGrad(uSheet, vU - q * pitch * vK.x * uTexel * near, dx, dy);
  float light = mix(1.0, smoothstep(0.46, 0.24, length(q)) * 2.5, near);
  // Cabinets of 32 × 32 lights: slightly different whites, a hairline between them
  vec2 cab = led / 32.0;
  float tone = 0.94 + 0.12 * h12(floor(cab) + vK.z * 57.0);
  vec2 gap = 0.5 - abs(fract(cab) - 0.5);
  light *= tone * (1.0 - 0.35 * clamp(1.2 - px * 1.2, 0.0, 1.0) * (1.0 - smoothstep(0.012, 0.03, min(gap.x, gap.y))));
  light *= 1.0 - 0.06 * smoothstep(0.12, 0.0, abs(fract(vM.y * 0.02 - uTime * 0.21) - 0.5));
  // Panels fade when seen from the side.
  float face = clamp(dot(-ray, N), 0.0, 1.0);
  light *= pow(face, 0.28);
  // Light travels over the backdrop; lettering stays put.
  float ink = clamp(art.a * 2.0 - 1.0, 0.0, 1.0);
  float wave = 0.5 + 0.5 * sin(dot(vM, vec2(0.13, 0.09)) - uTime * 0.8 + vK.z * 6.3);
  light *= mix(mix(1.0, 0.55 + 0.75 * wave * wave, vK.w), 1.0, ink);
  float on = smoothstep(vK.z * 0.5, vK.z * 0.5 + 0.3, uMains);
  vec3 col = vec3(0.010, 0.010, 0.013) * cityIrradiance(vWP, N) + envAt(reflect(ray, N), 0.35) * schlick(0.04, face) * 0.6;
  col += art.rgb * light * vK.y * on * mix(2.4, 1.0, uNight) * (1.0 + 0.3 * cascadeAt(vWP.xz).x);
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}
`,bl=class{a={position:[],normal:[],aM:[],aU:[],aK:[]};ix=[];ribbon(e,t,n,r,i){let a=[0];for(let t=1;t<e.length;t++)a.push(a[t-1]+Math.hypot(e[t][0]-e[t-1][0],e[t][1]-e[t-1][1]));let o=a[a.length-1],s=this.a.position.length/3;e.forEach(([c,l],u)=>{let d=e[Math.max(0,u-1)],f=e[Math.min(e.length-1,u+1)],p=Math.hypot(f[0]-d[0],f[1]-d[1]),m=[-(f[1]-d[1])/p,0,(f[0]-d[0])/p];for(let e of[0,1])this.a.position.push(c,t+e*n,l),this.a.normal.push(...m),this.a.aM.push(a[u],e*n),this.a.aU.push((r.x+r.w*a[u]/o)/nl.w,1-(r.y+r.h*(1-e))/nl.h),this.a.aK.push(r.h/n,i.power,i.seed,i.moving);if(u){let e=s+u*2;this.ix.push(e-2,e,e+1,e-2,e+1,e-1)}})}geometry(){let e=new oe;for(let[t,n]of Object.entries(this.a))e.setAttribute(t,new k(new Float32Array(n),t===`aK`?4:t[0]===`a`?2:3));return e.setIndex(this.ix),e}},xl={seed:.37,style:11},Sl={seed:.62,style:8};function Cl(e,t,n,r,i,a){for(let o=0;o<t.length-1;o++){let[s,c]=[t[o],t[o+1]],l=Math.hypot(c[0]-s[0],c[1]-s[1]),u=[-(c[1]-s[1])/l,(c[0]-s[0])/l],d=(e,t,n)=>[e[0]+u[0]*t,n,e[1]+u[1]*t];e.quad(d(s,i,n),d(c,i,n),d(c,i,n+r),d(s,i,n+r),Sl),e.quad(d(s,i,n+r),d(c,i,n+r),d(c,-a,n+r),d(s,-a,n+r),Sl),e.quad(d(s,-a,n),d(c,-a,n),d(c,i,n),d(s,i,n),Sl)}}function wl(e,t,n){let{side:r,length:i}=e.wrap,a=e.position.z+1.3,o=e.position.x+r*e.w/2,s=[[e.position.x-r*e.w/2,a]];for(let e=0;e<=8;e++){let t=e/8*(Math.PI/2);s.push([o-r*3+r*Math.sin(t)*3,a-3+Math.cos(t)*3])}s.push([o,a-i]),r<0&&s.reverse(),t.ribbon(s,e.position.y,e.h,il.avenue[e.index],{power:3.4,seed:.11+e.index*.19,moving:1});let c=e.position.y;Cl(n,s,c-.9,.9,.35,1.3),Cl(n,s,c+e.h,.9,.35,1.3);for(let t of[s[0],s[s.length-1]])n.box(t[0]-.5,t[0]+.5,c-.9,c+e.h+.9,t[1]-.7,t[1]+.45,Sl);let l=e.position.x-e.w/2,u=e.position.x+e.w/2;n.box(l,u,c-2.3,c-2.15,a+.2,a+1.5,xl,xl,xl);for(let t=l;t<=u+.01;t+=e.w/14)n.bar([t,c-2.15,a+1.45],[t,c-1.1,a+1.45],.07,xl),n.bar([t,c-2.3,a+1.4],[t,c-3.4,a-1.2],.12,xl);for(let e of[1.05,1.6])n.bar([l,c-2.15+e,a+1.45],[u,c-2.15+e,a+1.45],.06,xl)}function Tl(e,t,n){let r=Math.cos(e.rotY),i=Math.sin(e.rotY),a=(t,n,a)=>[e.position.x+t*r+a*i,n,e.position.z-t*i+a*r],o=(t,n)=>[e.position.x+t*r+n*i,e.position.z-t*i+n*r],s=e.w/2,c=e.position.y,l=c+e.h,u=[o(-s,0),o(s,0)];t.ribbon(u,c,e.h,il.partner[e.index],{power:3.2,seed:.2+e.index*.27,moving:.8}),Cl(n,u,c-.8,.8,.3,1.4),Cl(n,u,l,.8,.3,1.4),n.quad(a(s,c-.8,-1.4),a(-s,c-.8,-1.4),a(-s,l+.8,-1.4),a(s,l+.8,-1.4),Sl);for(let e of[-1,1]){let t=a(e*s,c-.8,e<0?-1.4:.3),r=a(e*s,c-.8,e<0?.3:-1.4);n.quad(t,r,[r[0],l+.8,r[2]],[t[0],l+.8,t[2]],Sl)}for(let t=0;t<=8;t++){let r=-s+1+(e.w-2)*t/8;if(n.bar(a(r,e.roofY,-1.9),a(r,l-1,-1.9),.55,xl),n.bar(a(r,e.roofY,-11),a(r,c+e.h*.62,-1.9),.42,xl),t<8){let i=-s+1+(e.w-2)*(t+1)/8;n.bar(a(r,e.roofY,-1.9),a(i,c-.8,-1.9),.25,xl),n.bar(a(i,e.roofY,-1.9),a(r,c-.8,-1.9),.25,xl)}}for(let t of[c+3,c+e.h*.5,l-3])n.bar(a(-s,t,-2),a(s,t,-2),.4,xl)}var El={w:26,h:9.3,x:U.x,y:U.y+2.5,z:U.z-14};function Dl(e,t){let{w:n,h:r,x:i,y:a,z:o}=El,s=[[i-n/2,o],[i+n/2,o]];e.ribbon(s,a,r,il.prize,{power:2.6,seed:.05,moving:.7}),t.box(i-n/2-.35,i+n/2+.35,a-.35,a,o-.8,o+.12,Sl,Sl,Sl),t.box(i-n/2-.35,i+n/2+.35,a+r,a+r+.35,o-.8,o+.12,Sl,Sl,Sl);for(let e of[-1,1]){t.box(i+e*(n/2+.175)-.175,i+e*(n/2+.175)+.175,a-.35,a+r+.35,o-.8,o+.12,Sl,Sl);for(let r of[.32,.72]){let s=i+e*n*r/2;t.box(s-.4,s+.4,U.y,a-.35,o-.75,o-.1,xl,xl),t.box(s-.9,s+.9,U.y,U.y+.12,o-1.6,o+.8,xl,xl)}}t.quad([i+n/2,a,o-.8],[i-n/2,a,o-.8],[i-n/2,a+r,o-.8],[i+n/2,a+r,o-.8],Sl)}var Ol=[300,380,470,420,330,380],kl=e=>new O({vertexShader:vl,fragmentShader:yl,uniforms:{...G,uSheet:{value:e},uTexel:{value:new Me(1/nl.w,1/nl.h)}}});function Al({city:e,quality:t}){let n=(0,j.useMemo)(()=>{let n=ml(t.isMobile||t.tier===`low`?.5:1),r=kl(n),i=new bl,a=new eo;for(let t of e.screens)(t.wrap?wl:Tl)(t,i,a);Dl(i,a);let o=new Ie;o.name=`signs`;let s=new b(a.geometry(),ro());o.add(new b(i.geometry(),r),s);let c=Ve.slice(0,il.district.length).map((e,t)=>{let n=new bl;n.ribbon([[-56,0],[56,0]],0,62,il.district[t],{power:4,seed:.1*t,moving:0});let i=new b(n.geometry(),r);return i.position.set(Jn[t].x,Ol[t],Jn[t].z),o.add(i),i});return o.traverse(e=>e.layers.enable(2)),{root:o,sheet:n,labels:c,frames:s}},[e,t.isMobile,t.tier]);(0,j.useEffect)(()=>(gl.uSheet.value=n.sheet,aa(n.frames)),[n]),(0,j.useEffect)(()=>()=>{n.sheet.dispose(),n.root.traverse(e=>{let t=e;t.isMesh&&(t.geometry.dispose(),t.material.dispose())})},[n]);let r=(0,j.useMemo)(()=>new T,[]);return ye(({camera:e},t)=>{if(!n.labels.length)return;let i=H.f>5.2&&H.f<6.9,a=e.aspect>1;n.labels.forEach((n,o)=>{let s=H.districtTarget===o?H.districtAmt:0;r.copy(n.position).project(e),n.visible=i&&(!a||r.x>-.02||s>.2),n.quaternion.copy(e.quaternion),n.scale.setScalar(D.lerp(n.scale.x,1+s*.35,1-Math.exp(-6*t)))})}),(0,q.jsx)(`primitive`,{object:n.root})}var jl=(e,t)=>new O({defines:e?{ROUND:``,LAMPS_USED:5}:{LAMPS_USED:10},uniforms:{...G,...Kc,...Jc,...Vi.uniforms,uMiddle:{value:t}},vertexShader:`varying vec3 vWP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`
      varying vec3 vWP;
      uniform vec3 uMiddle;
      uniform sampler2D tMirror;
      uniform mat4 uMirrorMat;
      uniform float uMirrorOn;
      ${K}
      ${Qc}
      const float POST = ${8 .toFixed(1)};
      float line(float d, float w, float px) { return clamp((w - d) / px + 0.5, 0.0, 1.0) * min(1.0, w * 2.0 / px); }
      void main() {
        vec3 ray = vWP - cameraPosition;
        float range = length(ray);
        ray /= range;
        vec3 V = -ray;
        vec2 p = vWP.xz, dx = dFdx(p) * uFine, dy = dFdy(p) * uFine;
        #ifdef ROUND
          vec2 o = p - uMiddle.xz;
          float r = length(o), ring = floor(r / 1.6), slabs = max(6.0, floor(ring * 1.6 * 6.2832 / 2.6));
          vec2 b = vec2((atan(o.y, o.x) / 6.2832 + 0.5) * slabs + h11(ring) , r / 1.6), size = vec2(max(r, 1.0) * 6.2832 / slabs, 1.6);
        #else
          vec2 size = vec2(2.4, 0.8), b = (p - uMiddle.xz) / size;
          b.x += h11(floor(b.y) + 40.0);
        #endif
        float px = max(length(dx), length(dy)) + 1e-4;
        vec2 f = abs(fract(b) - 0.5);
        float joint = max(line(0.5 - f.x, 0.006 / size.x * 2.0, px / size.x), line(0.5 - f.y, 0.006 / size.y * 2.0, px / size.y));
        float tone = h12(floor(b) + 11.0);
        vec4 c = textureGrad(uConcrete, p / 3.1 + tone * 5.0, dx / 3.1, dy / 3.1);
        vec4 g = textureGrad(uGrime, p / 17.0 + 0.43, dx / 17.0, dy / 17.0);
        // Slabs have settled a little: water stands on some and has run off others
        float lie = g.a + (tone - 0.5) * 0.10 + (c.r - 0.5) * 0.09 - (1.0 - uWet) * 0.44;
        float wet = smoothstep(0.32, 0.47, lie), pool = smoothstep(0.49, 0.525, lie) * (1.0 - joint * 0.6);
        vec3 alb = vec3(0.135, 0.132, 0.140) * (0.72 + 0.4 * tone + 0.4 * c.g) * (1.0 - 0.75 * joint) * (1.0 - 0.45 * wet);
        float rough = mix(mix(0.55, 0.26, wet), 0.045, pool);
        vec2 t = (h22(floor(b) + 5.0) - 0.5) * 0.012;
        vec3 n = normalize(vec3(t.x + (c.r - 0.5) * 0.05 * (1.0 - pool), 1.0, t.y + (c.g - 0.5) * 0.05 * (1.0 - pool)));
        vec3 bd, bs;
        bulbs(vWP, n, V, max(rough, 0.12), 0.03, bd, bs);
        #ifndef ROUND
        {
          // The walkways to either side: a low lamp every 8 m, left and right in turn
          vec2 m = p - uMiddle.xz;
          if (abs(m.x) > 20.0) {
            float a2 = max(rough, 0.12); a2 *= a2;
            for (float k = -1.0; k <= 1.0; k += 1.0) {
              float j = floor(m.x / POST) + k;
              vec3 at = vec3((j + 0.5) * POST, 0.92, mod(j, 2.0) < 0.5 ? ${Yn} : -${Yn});
              if (abs(at.x) < 24.0) continue;
              vec3 L = at - vec3(m.x, 0.0, m.y);
              float d2 = dot(L, L); L /= sqrt(d2);
              float c2 = max(dot(n, L), 0.0), e = 5.0 * c2 / (d2 + 0.03);
              bd += vec3(1.0, 0.62, 0.30) * e;
              vec3 H = normalize(L + V); float nh = max(dot(n, H), 0.0), dn = nh * nh * (a2 * a2 - 1.0) + 1.0;
              bs += vec3(1.0, 0.62, 0.30) * e * a2 * a2 / (dn * dn) * schlick(0.03, max(dot(L, H), 0.0)) * 0.25 / max(V.y, 0.15);
            }
          }
        }
        #endif
        vec3 E = cityIrradiance(vWP, n) + bd * uGlow;
        float sh = 1.0;
        if (uBody.w > 0.5) {
          vec2 q = p - uBody.xz;
          sh = 1.0 - 0.7 * exp(-dot(q, q) * 9.0);
        }
        vec3 col = alb * E * sh;
        float fr = schlick(0.025, dot(n, V));
        vec3 R = reflect(ray, n), refl;
        if (uMirrorOn > 0.5) {
          vec4 q = uMirrorMat * vec4(vWP, 1.0);
          vec2 uv = q.xy / q.w + n.xz * vec2(0.5, 0.9) * mix(1.0, 0.2, pool);
          float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))) + fract(uTime * 7.13));
          float spread = mix(mix(0.12, 0.05, wet), 0.002, pool);
          refl = vec3(0.0);
          for (float i = 0.0; i < 4.0; i++) {
            float k = (i + j) / 4.0 - 0.5;
            refl += textureLod(tMirror, clamp(uv + vec2(k * 0.14 * (mod(i, 2.0) * 2.0 - 1.0), k) * spread, vec2(0.002), vec2(0.998)), mix(mix(3.4, 2.2, wet), 0.0, pool)).rgb;
          }
          refl *= 0.25;
        } else refl = envAt(vec3(R.x, abs(R.y), R.z), rough);
        col += refl * fr * mix(mix(0.34, 0.8, wet), 1.15, pool) * mix(0.3, 1.0, max(uWet, pool)) * (1.0 - 0.6 * joint) + bs * sh * uGlow;
        gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
      }`}),Ml=22.9,Nl=7.8,Pl=[z.center.x+z.radius*.84-U.x,z.bridgeTo.x-28-U.x];function Fl(e){return ue(e.map(([e,t,n,r])=>new Ee(t-e,r-n).translate((e+t)/2,-(n+r)/2,0)))}function Il(){let e=(0,j.useMemo)(()=>{let e=Bc(`live`),t=(t,n,r,i)=>{let a=new Ie;a.name=t,a.position.copy(n);let o=new b(r.rotateX(-Math.PI/2),jl(i,n)),s=new b(qr(),e);return s.layers.enable(2),a.add(o,s),{root:a,deck:o,things:s,at:n,lamps:[]}};return{props:e,plaza:t(`plaza`,U,Fl([[-22.9,Ml,-22.9,Ml],[Pl[0],-22.9,-7.8-.1,7.8999999999999995],[Ml,Pl[1],-7.8-.1,7.8999999999999995]]),!1),crown:t(`crown`,or.middle,new a(or.radius,72),!0)}},[]);return(0,j.useEffect)(()=>{let t=!1,n=El,r=(e,n)=>Rr.needs(n.then(({things:n,lamps:r})=>{t||(Mc(e.things,Is(n)),sa(),e.lamps.push(...r.map(t=>({...t,at:[t.at[0]+e.at.x,t.at[1]+e.at.y,t.at[2]+e.at.z]}))))}));return r(e.plaza,jc(`plaza`,Ml,Nl,Pl,{z:n.z-U.z,y:n.y-U.y+n.h/2,w:n.w,h:n.h})),r(e.crown,jc(`crown`,or.radius)),()=>{t=!0}},[e]),(0,j.useEffect)(()=>{let t=[e.plaza,e.crown].map(e=>aa(e.things,{where:`near`}));return()=>t.forEach(e=>e())},[e]),(0,j.useEffect)(()=>()=>{for(let t of[e.plaza,e.crown])t.deck.geometry.dispose(),t.deck.material.dispose(),t.things.geometry.dispose();e.props.dispose()},[e]),ye(()=>{let t=H.f,n=t>8.2&&t<9.75,r=t>12.35&&t<13.75;e.plaza.root.visible=t>7.4&&t<10.6,e.crown.root.visible=t>12&&t<14.6,(n||r)&&(Vi.on=!0,Vi.y=(n?e.plaza:e.crown).at.y),Zc(n?`plaza`:r?`crown`:`roof`,n?e.plaza.lamps:r?e.crown.lamps:void 0)}),(0,q.jsxs)(q.Fragment,{children:[(0,q.jsx)(`primitive`,{object:e.plaza.root}),(0,q.jsx)(`primitive`,{object:e.crown.root})]})}var Ll=`/assets/person-CyVrCnhk.bin`,Rl=[`hips`,`spine`,`head`,`thighL`,`shinL`,`footL`,`thighR`,`shinR`,`footR`],zl=[-1,0,1,0,3,4,0,6,7];async function Bl(){let e=await Oc(Ll);if(!e)return null;let t=new DataView(e.buffer).getUint32(0,!0),n=JSON.parse(new TextDecoder().decode(e.subarray(4,4+t))),{n:r,faces:i,lo:a,hi:o}=n,s=4+t,c=t=>{let n=new Uint16Array(t),r=0;for(let i=0;i<t;i++){let a=e[s+i]|e[s+t+i]<<8;r=r+(a&1?-(a+1>>1):a>>1)&65535,n[i]=r}return s+=t*2,n},l=()=>{let t=new Uint8Array(r),n=0;for(let i=0;i<r;i++)t[i]=n=n+e[s+i]&255;return s+=r,t},u=(e,t,n,i,a)=>{for(let o=0;o<r;o++)e[o*t+n]=a(i[o])},d=e=>e>127?e-256:e,f=new Float32Array(r*3),p=new Int8Array(r*4),m=new Int8Array(r*4),h=new Uint8Array(r*4),g=new Uint8Array(r*4),_=new Uint8Array(r*4);for(let e=0;e<3;e++)u(f,3,e,c(r),t=>a[e]+t/32767*(o[e]-a[e]));for(let e=0;e<3;e++)u(p,4,e,l(),d);for(let e=0;e<3;e++)u(m,4,e,l(),d);u(h,4,0,l(),e=>e),u(h,4,1,l(),e=>e);for(let e=0;e<3;e++)u(g,4,e,l(),e=>e);for(let e=0;e<2;e++)u(_,4,e,l(),e=>e);for(let e=0;e<r;e++)_[e*4+2]=Math.max(0,255-_[e*4]-_[e*4+1]);let v=new oe;return v.setAttribute(`position`,new k(f,3)),v.setAttribute(`normal`,new k(p,4,!0)),v.setAttribute(`aBent`,new k(m,4,!0)),v.setAttribute(`aInfo`,new k(h,4,!1)),v.setAttribute(`aBone`,new k(g,4,!1)),v.setAttribute(`aWeight`,new k(_,4,!0)),v.setIndex(new k(c(i*3),1)),{geometry:v,joints:n.joints.map(e=>new T(...e))}}var Vl=`
attribute vec4 aBent;
attribute vec4 aInfo;
attribute vec4 aBone;
attribute vec4 aWeight;
uniform mat4 uBone[9];
varying vec3 vWP;
varying vec3 vN;
varying vec3 vB;
varying vec3 vP;
varying float vOpen;
flat varying float vPart;
void main() {
  mat4 m = uBone[int(aBone.x + 0.5)] * aWeight.x + uBone[int(aBone.y + 0.5)] * aWeight.y + uBone[int(aBone.z + 0.5)] * aWeight.z;
  vec4 w = m * vec4(position, 1.0);
  w /= max(w.w, 1e-4);
  vWP = w.xyz;
  vN = mat3(m) * normal.xyz;
  vB = mat3(m) * aBent.xyz;
  vP = position;
  vOpen = aInfo.x / 255.0;
  vPart = aInfo.y;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`,Hl=`
varying vec3 vWP;
varying vec3 vN;
varying vec3 vB;
varying vec3 vP;
varying float vOpen;
flat varying float vPart;
uniform float uFar;
uniform vec3 uFloorLit;
${K}
${Qc}
vec3 slope(vec3 p, float s) {
  p *= s;
  float a = n3(p);
  return vec3(n3(p + vec3(0.35, 0.0, 0.0)) - a, n3(p + vec3(0.0, 0.35, 0.0)) - a, n3(p + vec3(0.0, 0.0, 0.35)) - a);
}
float part(float i) { return 1.0 - step(0.5, abs(vPart - i)); }
void main() {
  vec3 ray = vWP - cameraPosition;
  float range = length(ray);
  ray /= range;
  vec3 V = -ray, N = normalize(vN), B = normalize(vB);
  if (dot(N, V) < -0.2) discard;
  vec3 n = N;
  float open_ = vOpen;
  float px = range * 0.0009;
  float fine = 1.0 - smoothstep(0.002, 0.009, px);
  float up = smoothstep(0.35, 0.95, N.y);
  float cloud = n3(vP * 9.0), grit = n3(vP * 42.0);
  vec3 alb = vec3(0.3), sheen = vec3(0.0), glow = vec3(0.0);
  float rough = 0.6, f0 = 0.04, metal = 0.0;

  if (part(0.0) > 0.5) {
    // Down jacket: thin crinkled nylon, damp on the shoulders and hood
    alb = vec3(0.47, 0.083, 0.015) * (0.80 + 0.36 * cloud);
    alb = mix(alb, vec3(0.30, 0.034, 0.008), 0.7 * (1.0 - open_));
    float damp = up * smoothstep(0.32, 0.62, n3(vP * vec3(17.0, 11.0, 17.0)));
    alb *= 1.0 - 0.38 * damp;
    n = normalize(N - slope(vP, 62.0) * 0.55 * fine - slope(vP, 21.0) * 0.35);
    rough = mix(0.38, 0.17, damp) + 0.10 * grit;
    f0 = 0.055;
    sheen = vec3(1.0, 0.42, 0.20) * 0.05;
    // Beads of rain
    vec2 q = (vP.xz + vP.y * vec2(0.31, 0.17)) * 150.0; vec2 id = floor(q), o = fract(q) - 0.3 - 0.4 * h22(id);
    float bead = step(0.80, h12(id + 3.0)) * (1.0 - smoothstep(0.12, 0.2, length(o))) * up * fine;
    n = normalize(n + vec3(o.x, 0.0, o.y) * bead * 4.0);
    rough = mix(rough, 0.05, bead);
  } else if (part(1.0) > 0.5) {
    // Denim, rubbed pale where it folds and at the seat, wet at the hems
    float wear = smoothstep(0.40, 0.75, n3(vP * vec3(26.0, 9.0, 26.0))) * smoothstep(0.55, 0.95, open_);
    float seat = exp(-pow((vP.y - 0.86) / 0.09, 2.0)) + 0.8 * exp(-pow((vP.y - 0.5) / 0.09, 2.0)) + 0.5 * exp(-pow((vP.y - 0.68) / 0.12, 2.0));
    alb = mix(vec3(0.013, 0.017, 0.030), vec3(0.060, 0.073, 0.105), clamp(wear * (0.35 + 0.75 * seat), 0.0, 1.0));
    float wet = smoothstep(0.30, 0.06, vP.y + 0.10 * (cloud - 0.5));
    alb *= (0.8 + 0.4 * grit) * (1.0 - 0.5 * wet);
    float twill = sin((vP.y * 1.0 + atan(vP.z, vP.x) * 0.06) * 2600.0);
    alb *= 1.0 + 0.12 * twill * fine;
    n = normalize(N - slope(vP, 48.0) * 0.35 * fine);
    rough = mix(0.86, 0.45, wet);
    sheen = vec3(0.10, 0.12, 0.17) * 0.25;
  } else if (part(2.0) > 0.5) {
    alb = vec3(0.24, 0.235, 0.22) * (0.75 + 0.4 * cloud);
    alb = mix(alb, vec3(0.10, 0.085, 0.07), smoothstep(0.075, 0.035, vP.y) * 0.55 * (0.5 + grit));
    alb *= 1.0 - 0.25 * step(0.0, sin(vP.y * 2100.0)) * fine;
    rough = 0.7;
  } else if (part(3.0) > 0.5) {
    alb = vec3(0.36, 0.34, 0.30) * (0.7 + 0.5 * grit);
    alb = mix(alb, vec3(0.09, 0.075, 0.06), smoothstep(0.022, 0.006, vP.y) * 0.8);
    rough = 0.4;
  } else if (part(4.0) > 0.5) {
    // Cordura pack with a reflective strip across the pocket
    alb = vec3(0.020, 0.023, 0.031) * (0.8 + 0.5 * cloud);
    vec2 w = vec2(vP.x, vP.y) * 900.0;
    alb *= 1.0 + 0.35 * (sin(w.x) * sin(w.y)) * fine;
    n = normalize(N - slope(vP, 90.0) * 0.3 * fine);
    rough = 0.55 - 0.18 * up;
    float strip = smoothstep(0.0042, 0.0034, abs(vP.y - 1.040)) * step(0.318, vP.z) * step(abs(vP.x), 0.105);
    alb = mix(alb, vec3(0.55, 0.57, 0.60), strip);
    // Woven label
    vec2 l = (vP.xy - vec2(0.062, 1.118)) / vec2(0.020, 0.0125);
    if (max(abs(l.x), abs(l.y)) < 1.0 && vP.z > 0.32) alb = mix(vec3(0.62, 0.56, 0.44), vec3(0.75, 0.16, 0.03), step(abs(l.y), 0.32) * step(abs(l.x), 0.7));
  } else if (part(5.0) > 0.5) {
    alb = vec3(0.016, 0.017, 0.021) * (0.8 + 0.4 * grit);
    alb *= 1.0 + 0.4 * sin(vP.y * 1500.0 + vP.z * 900.0) * fine;
    rough = 0.6;
  } else if (part(6.0) > 0.5) {
    metal = step(vP.y, 1.234);
    alb = mix(vec3(0.02), vec3(0.60, 0.60, 0.62), metal);
    rough = mix(0.45, 0.24 + 0.14 * cloud, metal);
  } else if (part(7.0) > 0.5) {
    alb = vec3(0.016, 0.125, 0.135) * (0.85 + 0.3 * cloud);
    float end = smoothstep(0.222, 0.227, abs(vP.x));
    float r = length(vP.yz - vec2(0.893, 0.246));
    alb = mix(alb, mix(vec3(0.03, 0.20, 0.21), vec3(0.004, 0.03, 0.035), smoothstep(0.25, 0.5, abs(fract(r / 0.0098 - atan(vP.y - 0.893, vP.z - 0.246) / 6.2832) - 0.5))), end);
    alb *= 1.0 - 0.3 * step(0.86, fract(vP.x * 46.0)) * fine * (1.0 - end);
    rough = 0.72;
  } else if (part(8.0) > 0.5) {
    alb = vec3(0.10, 0.052, 0.034); rough = 0.5; open_ *= 0.5;
  } else {
    float beat = pow(max(0.0, sin(uTime * 3.4)), 6.0);
    glow = uCyan * (0.9 + 7.0 * beat); alb = vec3(0.02, 0.05, 0.06); rough = 0.2;
  }
  if (dot(n, V) < 0.02) n = normalize(n + V * (0.02 - dot(n, V)));

  // Light: open sky and city, scaled by how much of it this fold can see; bulbs; the lit floor below
  vec3 soft = normalize(mix(n, B, 0.45));
  vec3 sky = cityLamps(vWP, soft);
  vec3 bd, bs, fd = uFloorLit;
  bulbsOpen(vWP, n, V, rough, f0, B, open_, bd, bs);
  float below = max(0.0, 0.5 - 0.5 * n.y);
  vec3 E = sky * open_ + bd + fd * 0.16 * below * below * open_;
  E *= mix(0.3 * uNight, 1.0, uGlow);
  E += skyLight(vWP, soft) * open_ + keyLight(vWP, n) * smoothstep(0.0, 0.35, open_);
  // Light bounced between folds of the same bright cloth keeps creases coloured, not black
  E *= mix(vec3(1.0), 1.0 + alb * 0.9, 1.0 - open_);
  vec3 col = alb * (1.0 - metal) * E;
  float nv = max(dot(n, V), 0.0);
  float so = clamp(pow(nv + open_, exp2(-16.0 * rough - 1.0)) - 1.0 + open_, 0.0, 1.0);
  vec3 R = reflect(ray, n);
  vec3 F = mix(vec3(schlick(f0, nv)), alb, metal);
  vec3 env = envAt(vec3(R.x, abs(R.y) * 0.85 + R.y * 0.15, R.z), rough);
  if (R.y < 0.0) env = mix(env, fd * 0.12 * uGlow + uDayDown, min(1.0, -R.y * 2.5));
  col += env * F * so * (1.0 - 0.5 * rough);
  col += bs * mix(vec3(1.0), alb * 14.0, metal) * uGlow;
  col += sheen * E * pow(1.0 - nv, 3.5) * 3.0;
  col += glow;
  // From across the city they are a few pixels: keep the one warm dot findable
  col += alb * part(0.0) * uFar;
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}
`,Ul=()=>new O({vertexShader:Vl,fragmentShader:Hl,uniforms:{...G,...Kc,...Jc,uBone:{value:Rl.map(()=>new re)},uFar:{value:0},uFloorLit:{value:new T}}});function Wl(e,t){t.set(0,0,0),Jc.uLampAt.value.forEach((n,r)=>{let[i,a,o]=[n.x-e.x,n.y-e.y,n.z-e.z],s=i*i+a*a+o*o;s<260&&a>0&&t.addScaledVector(Jc.uLampPower.value[r],a/Math.sqrt(s)/(s+.02))})}function Gl(){let e=(0,j.useMemo)(()=>new Ie,[]),t=(0,j.useMemo)(Ul,[]),n=(0,j.useRef)(null),r=(0,j.useRef)({step:0,lookY:0,lookX:0,aim:0,next:5});return(0,j.useEffect)(()=>{let r=!1,i=null,a=()=>{},o=new b(qr(),t);return o.visible=!1,e.add(o),Rr.needs(Bl()).then(s=>{if(!s)return;if(r)return s.geometry.dispose();i=s;let c=Rl.map(()=>new xe),l=s.joints.map((e,t)=>zl[t]<0?e.clone():e.clone().sub(s.joints[zl[t]]));c.forEach((t,n)=>{t.position.copy(l[n]),(zl[n]<0?e:c[zl[n]]).add(t)});let u=new b(s.geometry,t);o.removeFromParent(),u.frustumCulled=!1,u.layers.enable(2),u.name=`person`,u.renderOrder=-5,e.add(u),a=aa(u,{where:`near`}),n.current={bones:c,rest:l,undo:s.joints.map(e=>new re().makeTranslation(-e.x,-e.y,-e.z)),mesh:u}}),()=>{r=!0,a(),e.clear(),n.current=null,i?.geometry.dispose()}},[t,e]),(0,j.useEffect)(()=>()=>t.dispose(),[t]),ye((i,a)=>{e.visible=H.figureVisible;let o=n.current;if(!o||!H.figureVisible)return;let s=Math.min(a,.05),c=i.clock.elapsedTime,l=r.current,[u,d,f,p,m,h,g,_,v]=o.bones;e.position.copy(H.figurePos),e.rotation.y=H.figureYaw;let y=H.figureWalk,b=1-y;l.step+=s*6.4*y;let x=(Math.sin(c*.37)*.012+Math.sin(c*.83+1)*.004)*b,S=.004*Math.sin(c*.37+.8)*b;u.position.set(o.rest[0].x+x,o.rest[0].y-Math.abs(x)*.12-.022*y*(1-Math.cos(l.step*2))*.5,o.rest[0].z),u.rotation.set(.03*y,.07*Math.sin(l.step)*y,x*1.6);let C=x/.83,w=[[p,m,h,0],[g,_,v,Math.PI]];for(let[e,t,n,r]of w){let i=l.step+r,a=.4*Math.sin(i)*y,o=(.1+.85*Math.max(0,Math.cos(i-.3))**1.6)*y;e.rotation.set(a+o*.25,0,-u.rotation.z-C+S),t.rotation.set(-o,0,0),n.rotation.set(-a-o*.25+o+.28*Math.max(0,-Math.sin(i-.5))*-y,0,C)}let T=Math.sin(c*1.45)*.5+.5;d.scale.set(1+.006*T,1+.003*T,1+.011*T),d.rotation.set(.012*T+.05*y,-.05*Math.sin(l.step)*y+l.lookY*.12,-u.rotation.z*.8),l.next-=s,l.next<0&&(l.aim=Math.random()<.4?0:(Math.random()-.5)*.85,l.next=4+Math.random()*6);let E=rt.moved&&rt.fine?.45:0,ee=(D.clamp(-rt.x*.55*!!E,-.5,.5)+l.aim*(1-E))*b,te=(D.clamp(rt.y*.16*!!E,-.14,.2)+.05)*b,ne=1-Math.exp(-2.2*s);l.lookY+=(ee-l.lookY)*ne,l.lookX+=(te-l.lookX)*ne,f.rotation.set(l.lookX,l.lookY*.88,0),e.updateMatrixWorld(!0),Wl(e.position,t.uniforms.uFloorLit.value);let re=t.uniforms.uBone.value;o.bones.forEach((e,t)=>re[t].multiplyMatrices(e.matrixWorld,o.undo[t])),t.uniforms.uFar.value=1.6*D.smoothstep(i.camera.position.distanceTo(H.figurePos),45,130)}),(0,q.jsx)(`primitive`,{object:e})}var Kl=Math.PI/2,ql=`
varying vec2 vUv;
varying vec3 vWP;
varying vec3 vN;
void main() {
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWP = w.xyz;
  vN = mat3(modelMatrix) * normal;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;function Jl(e){let t={thrust:`float face = abs(dot(normalize(vN), normalize(cameraPosition - vWP))); float a = pow(1.0 - vUv.y, 3.2) * pow(face, 2.2) * (0.7 + 0.3 * vnoise(vec2(vUv.x * 14.0, vUv.y * 5.0 + uTime * 9.0))); vec3 c = mix(vec3(1.0, 0.16, 0.03), vec3(1.0, 0.48, 0.18), a) * a * 0.75;`,trail:`float s = 1.0 - abs(vUv.x * 2.0 - 1.0); float a = pow(1.0 - vUv.y, 1.7) * smoothstep(0.0, 0.9, s); vec3 c = mix(vec3(1.0, 0.16, 0.03), vec3(1.0, 0.55, 0.25), a) * a * 1.5;`,beam:`float s = 1.0 - abs(vUv.x * 2.0 - 1.0); float a = pow(1.0 - vUv.y, 2.4) * smoothstep(0.0, 1.0, s) * smoothstep(0.0, 0.04, vUv.y); vec3 c = vec3(1.0, 0.86, 0.66) * a * 0.09;`}[e];return new O({vertexShader:ql,fragmentShader:`varying vec2 vUv; varying vec3 vWP; varying vec3 vN; uniform float uAmount;\n${K}\nvoid main() { ${t} vec3 d = vWP - cameraPosition; float l = length(d); gl_FragColor = vec4(c * uAmount * airClear(cameraPosition, d / l, l), 1.0); }`,uniforms:{...G,uAmount:{value:1}},transparent:!0,depthWrite:!1,blending:2,side:2})}function Yl(){let e=document.createElement(`canvas`);e.width=512,e.height=256;let t=e.getContext(`2d`);t.fillStyle=`#0b6b35`,t.fillRect(0,0,512,158),t.strokeStyle=t.fillStyle=`#ffd23c`,t.lineWidth=5,t.strokeRect(9,9,494,140),t.textAlign=`center`,t.textBaseline=`middle`,t.font=`700 84px 'Arial Narrow', 'Roboto Condensed', Arial, sans-serif`,t.fillText(Ec.plate,256,84,460),t.fillStyle=`#050505`,t.fillRect(0,160,200,96),t.fillStyle=`#ff3b1c`,t.font=`700 76px Consolas, 'Courier New', monospace`,t.fillText(Ec.meter,100,212,184),t.fillStyle=`#0a3d22`,t.fillRect(204,160,308,96),t.fillStyle=`#f2b32a`,t.font=`700 70px 'Nirmala UI', 'Noto Sans Devanagari', 'Kohinoor Devanagari', sans-serif`,t.fillText(Ec.place,358,212,290);let n=new Ne(e);return n.colorSpace=me,n.anisotropy=4,n}function Xl(){let e=(0,j.useMemo)(()=>{let e=new Ie;e.name=`ride`;let t=new b(qr(),tl(`moving`));t.layers.enable(2);let n=new b(qr(),tl(`glass`));e.add(t,n);let r=Yl(),i=(t,n,i,a)=>{let o=new Ee(t,n),s=o.attributes.uv;for(let e=0;e<s.count;e++)s.setXY(e,i[0]+s.getX(e)*i[2],i[1]+s.getY(e)*i[3]);let c=new O({vertexShader:ql,fragmentShader:`varying vec2 vUv; varying vec3 vWP; uniform sampler2D uMap; uniform float uPower;\n${K}\nvoid main() { vec3 c = texture(uMap, vUv).rgb * uPower; gl_FragColor = vec4(airInline(c, vWP, cameraPosition), 1.0); }`,uniforms:{...G,uMap:{value:r},uPower:{value:a}}}),l=new b(o,c);return e.add(l),l},a=i(wc.size[0],wc.size[1],[0,98/256,1,158/256],.34);a.position.set(wc.at[0],wc.at[1],wc.at[2]-.0095),a.rotation.y=Math.PI;let o=i(Tc.size[0],Tc.size[1],[0,0,200/512,96/256],1.5);o.position.set(Tc.at[0],Tc.at[1],Tc.at[2]),o.rotation.y=Math.PI;let s=i(.46,.144,[204/512,0,308/512,96/256],.3);s.position.set(0,.555,wc.at[2]-.012),s.rotation.y=Math.PI;let c=Jl(`thrust`),l=Sc.map(([t,n,r])=>{let i=r>0?.13:.165,a=new v(i*1.05,i*.55,.52,20,1,!0),o=a.attributes.uv;for(let e=0;e<o.count;e++)o.setY(e,1-o.getY(e));let s=new b(a,c);return s.position.set(t,n-.31,r),e.add(s),s}),u=(t,n,r)=>{let i=new Ie;for(let e of[0,Math.PI/2]){let a=new oe;a.setAttribute(`position`,new k(new Float32Array([-n,0,0,n,0,0,r,0,1,-r,0,1]),3)),a.setAttribute(`uv`,new k(new Float32Array([0,0,1,0,1,1,0,1]),2)),a.setIndex([0,1,2,0,2,3]);let o=new b(a,t);o.rotation.z=e,o.frustumCulled=!1,i.add(o)}return e.add(i),i},d=Jl(`trail`),f=Sc.slice(1).map(([e,t,n])=>{let r=u(d,.15,.05);return r.position.set(e,t,n),r}),p=Jl(`beam`),m=u(p,.1,1.5);return m.position.set(Cc[0],Cc[1],Cc[2]+.06),m.scale.set(1,1,9),m.rotation.x=.05,{root:e,body:t,panes:n,words:r,thrust:c,trailMat:d,beamMat:p,trails:f,beam:m,flames:l}},[]);(0,j.useEffect)(()=>{let t=!1,n=tl(`moving`,!0);Rr.needs(jc(`ride`).then(({body:r,panes:i,baked:a})=>{if(!t){Mc(e.body,Is(r)),Mc(e.panes,Is(i));for(let t of[e.body.material,n])t.uniforms.uBaked.value=+!!a}})),Vi.plain.set(e.body,n);let r=aa(e.body,{where:`near`});return()=>{r(),t=!0,Vi.plain.delete(e.body),n.dispose()}},[e]),(0,j.useEffect)(()=>()=>{e.words.dispose(),e.root.traverse(e=>{let t=e;t.isMesh&&(t.geometry.dispose(),t.material.dispose())})},[e]);let t=(0,j.useRef)({prev:new T(NaN,0,0),yaw:Kl,pitch:0,roll:0,speed:0});return ye((n,r)=>{let{root:i}=e;if(i.visible=H.podVisible,!i.visible)return;let a=Math.min(Math.max(r,.001),.05),o=t.current,s=n.clock.elapsedTime,c=H.podPos;Number.isNaN(o.prev.x)&&o.prev.copy(c);let l=(c.x-o.prev.x)/a,u=(c.y-o.prev.y)/a,d=(c.z-o.prev.z)/a;o.prev.copy(c);let f=Math.hypot(l,d),p=Math.min(260,Math.hypot(f,u)),m=1-Math.exp(-4*a);o.speed+=(p-o.speed)*m;let h=Number.isNaN(H.podYaw)?f>1.2?Math.atan2(l,d):H.f<2.2?Kl:o.yaw:H.podYaw,g=Math.atan2(Math.sin(h-o.yaw),Math.cos(h-o.yaw));o.yaw+=g*(1-Math.exp(-(H.f<2.2?1.6:3.4)*a)),o.roll+=(D.clamp(-g*.55,-.42,.42)*Math.min(1,o.speed/10)-o.roll)*m,o.pitch+=(D.clamp(Math.min(o.speed,60)*.0032-(f>.5?Math.atan2(u,f)*.45:0),-.3,.26)-o.pitch)*m;let _=1-Math.min(1,o.speed/6);i.position.set(c.x,c.y+.035*Math.sin(s*1.7)*(.4+.6*_),c.z),i.rotation.set(o.pitch+.008*Math.sin(s*1.3)*_,o.yaw,o.roll+.013*Math.sin(s*1.05+1)*_,`YXZ`);let v=D.clamp(o.speed/45,0,1);e.thrust.uniforms.uAmount.value=.8+.5*v+.12*Math.sin(s*23)*Math.sin(s*7.1);let y=D.smoothstep(n.camera.position.distanceTo(i.position),60,700);for(let t of e.trails)t.visible=v>.04,t.scale.set(1+y*5,1+y*5,-(.4+v*13+y*26*v));e.trailMat.uniforms.uAmount.value=v*(1+y*2.2)}),(0,q.jsx)(`primitive`,{object:e.root})}function Zl(){let e=(0,j.useMemo)(()=>{let e=new Ie;e.name=`roof`;let t=new b(qr(),tl(`deck`)),n=new b(qr(),tl(`props`)),r=new b(qr(),tl(`props`,!0));r.layers.set(2),r.frustumCulled=!1;let i=new eo,{x0:a,x1:o,z0:s,z1:c}=Hn,l=$a(o-a,c-s,0,(a+o)/2,(s+c)/2);i.loft([{y:0,pts:l},{y:R.roofY-.12,pts:l}],{seed:.418,style:2,led:0});let u=new b(i.geometry(),ro());e.add(t,n,r,u);for(let e of[n,t,u])e.renderOrder=-4;return{root:e,floor:t,things:n,reflected:r,building:u}},[]);return(0,j.useEffect)(()=>{let t=!1;return Rr.needs(jc(`roof`).then(({deck:n,props:r,puddles:i,lamps:a,baked:o})=>{if(t)return;Mc(e.floor,Is(n)),Mc(e.things,Is(r));let s=new oe;for(let[t,n]of Object.entries(e.things.geometry.attributes))s.setAttribute(t,n);s.setIndex(new k(i,1)),Mc(e.reflected,s);let c=new T(2.4,R.roofY+1,7),l=e=>c.distanceTo(new T(...e.at));Zc(``,[]),Zc(`roof`,a.filter(e=>!e.aim).sort((e,t)=>l(e)-l(t))),Kc.uBaked.value=+!!o,sa()})),()=>{t=!0}},[e]),(0,j.useEffect)(()=>{let t=[aa(e.things,{where:`near`}),aa(e.building)];return()=>t.forEach(e=>e())},[e]),(0,j.useEffect)(()=>()=>{for(let t of[e.floor,e.things,e.reflected,e.building])t.geometry.dispose(),t.material.dispose()},[e]),ye(()=>{let t=H.f;e.floor.visible=e.things.visible=t<3.4||t>16.4,e.reflected.visible=t<2.35,Vi.on=t<2.35,Vi.on&&(Vi.y=R.roofY),Kc.uBody.value.set(H.figurePos.x,H.figurePos.y,H.figurePos.z,+!!H.figureVisible),Kc.uDrizzle.value=H.rain*G.uRain.value}),(0,q.jsx)(`primitive`,{object:e.root})}var Ql=(...e)=>e.forEach(e=>e.dispose());function $l({density:e,fogDensity:t}){let n=Math.round(620*e),{geometry:r,material:i}=(0,j.useMemo)(()=>{let e=new ke(1.2,.5,3.4),r=new E;r.index=e.index,r.setAttribute(`position`,e.getAttribute(`position`));let i=gt(33),a=new Float32Array(n*3),o=new Float32Array(n),s=new Float32Array(n),c=new Float32Array(n),l=new Float32Array(n);for(let e=0;e<n;e++){let t=i()<.5?0:1,n=Math.round((i()-.5)*30)*$n.step,r=80+Math.floor(i()*6)*32+(i()-.5)*4,u=i()<.5?-4:4,d=(Math.round(i()*28)-26)*$n.step;t===0?a.set([n+u,r,-900],e*3):a.set([0,r,d+u],e*3),o[e]=t,s[e]=(u>0?1:-1)*(18+i()*26),c[e]=i()*3600,l[e]=i()}return r.setAttribute(`aStart`,new f(a,3)),r.setAttribute(`aAxis`,new f(o,1)),r.setAttribute(`aSpeed`,new f(s,1)),r.setAttribute(`aOffset`,new f(c,1)),r.setAttribute(`aTint`,new f(l,1)),r.instanceCount=n,{geometry:r,material:new O({uniforms:{uTime:{value:0},uRange:{value:3600},uCyan:{value:L.cyan},uMagenta:{value:L.magenta},uIce:{value:L.ice},uDayUp:G.uDayUp,...Va(t)},vertexShader:`
        attribute vec3 aStart; attribute float aAxis; attribute float aSpeed; attribute float aOffset; attribute float aTint;
        uniform float uTime; uniform float uRange;
        varying float vFront; varying float vTint; varying vec3 vWP;
        void main() {
          vec3 p = position;
          float dir = sign(aSpeed);
          vFront = p.z * dir;
          if (aAxis > 0.5) p = vec3(p.z, p.y, p.x);
          float travel = mod(aOffset + uTime * aSpeed, uRange) - uRange * 0.5;
          vec3 wp = aStart + p;
          if (aAxis > 0.5) wp.x += travel; else wp.z += travel;
          vTint = aTint;
          vWP = wp;
          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        }
      `,fragmentShader:`
        uniform vec3 uCyan; uniform vec3 uMagenta; uniform vec3 uIce; uniform vec3 uDayUp;
        varying float vFront; varying float vTint; varying vec3 vWP;
        ${Ba}
        void main() {
          // Headlights ice/cyan, tail lights magenta — warm is reserved for the builder.
          vec3 body = vec3(0.03, 0.035, 0.09) + uDayUp * mix(vec3(0.5), vec3(0.12, 0.16, 0.24), step(0.45, vTint));
          vec3 head = mix(uIce, uCyan, step(0.6, vTint)) * 3.0;
          vec3 tail = uMagenta * 2.4;
          vec3 col = body;
          col = mix(col, head, smoothstep(1.3, 1.7, vFront));
          col = mix(col, tail, smoothstep(-1.3, -1.7, vFront));
          col = applyFog(col, vWP);
          gl_FragColor = vec4(col, 1.0);
        }
      `})}},[n,t]);return(0,j.useLayoutEffect)(()=>()=>Ql(r,i),[r,i]),ye((e,t)=>{i.uniforms.uTime.value+=t}),(0,q.jsx)(`mesh`,{geometry:r,material:i,frustumCulled:!1})}function eu({density:e}){let t=pe(e=>e.viewport.dpr),n=Math.round(140*e),{geometry:r,material:i}=(0,j.useMemo)(()=>{let e=gt(71),r=new Float32Array(n*3),i=new Float32Array(n);for(let t=0;t<n;t++)r.set([(e()-.5)*1400,70+e()*260,-100-e()*1300],t*3),i[t]=e();let a=new oe;return a.setAttribute(`position`,new k(r,3)),a.setAttribute(`aSeed`,new k(i,1)),{geometry:a,material:new O({transparent:!0,depthWrite:!1,blending:2,uniforms:{uTime:{value:0},uDpr:{value:t},uColor:{value:L.cyan}},vertexShader:`
        attribute float aSeed; uniform float uTime; uniform float uDpr; varying float vOn;
        void main() {
          float t = uTime * (0.1 + aSeed * 0.15) + aSeed * 50.0;
          vec3 p = position + vec3(cos(t) * 30.0, sin(t * 1.7) * 4.0, sin(t) * 30.0);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          vOn = 0.35 + 0.65 * step(0.7, fract(uTime * 0.9 + aSeed));
          gl_PointSize = (2.0 + vOn * 2.5) * uDpr * clamp(260.0 / -mv.z, 0.5, 3.0);
        }
      `,fragmentShader:`
        uniform vec3 uColor; varying float vOn;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d) * vOn;
          gl_FragColor = vec4(uColor * 2.0 * a, a);
        }
      `})}},[n,t]);return(0,j.useLayoutEffect)(()=>()=>Ql(r,i),[r,i]),ye((e,t)=>{i.uniforms.uTime.value+=t}),(0,q.jsx)(`points`,{geometry:r,material:i,frustumCulled:!1})}function tu(){let e=(0,j.useRef)(null),t=(0,j.useMemo)(()=>new O({transparent:!0,depthWrite:!1,blending:2,side:2,uniforms:{uAmt:{value:0},uColor:{value:L.cyan}},vertexShader:`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`
          uniform float uAmt; uniform vec3 uColor; varying vec2 vUv;
          void main() {
            float a = (1.0 - vUv.y) * uAmt * 0.6;
            gl_FragColor = vec4(uColor * 2.4 * a, a);
          }
        `}),[]);return(0,j.useLayoutEffect)(()=>()=>t.dispose(),[t]),ye(()=>{let n=I.cascade,r=n>0&&n<1?Math.sin(Math.min(1,n*3)*Math.PI):0;t.uniforms.uAmt.value=r,e.current&&(e.current.visible=r>.01)}),(0,q.jsx)(`mesh`,{ref:e,position:[z.center.x,z.height+600,z.center.z],material:t,children:(0,q.jsx)(`cylinderGeometry`,{args:[6,30,1200,24,1,!0]})})}var nu=$n.step/3,ru=`vec3 lampTint(float street) { return h11(street * 7.7 + 3.0) < 0.66 ? vec3(0.80, 0.92, 1.08) : vec3(1.15, 0.66, 0.30); }`,iu=`
varying vec3 vWP;
${K}
const float LAMP_GAP = ${nu.toFixed(4)};
${Oi}
${_l}
float lineAA(float d, float w, float px) { return (1.0 - smoothstep(w * 0.5, w * 0.5 + px, abs(d))) * min(1.0, w / px); }
${ru}
// Lamps along one street. t: distance along it, c: distance from its centre line.
void lamps(float t, float c, float street, vec3 V, vec3 n, float rough, vec3 axisT, vec3 axisC, inout vec3 dif, inout vec3 spec) {
  float j0 = floor(t / LAMP_GAP);
  vec3 tint = lampTint(street);
  float a = rough * rough;
  for (float k = -1.0; k <= 1.0; k += 1.0) {
    float j = j0 + k;
    if (h12(vec2(j, street)) < 0.05) continue; // one in twenty is out
    float side = mod(j, 2.0) < 0.5 ? 7.0 : -7.0;
    vec3 L = axisT * ((j + 0.5) * LAMP_GAP - t) + axisC * (side - c) + vec3(0.0, 8.4, 0.0);
    float d2 = dot(L, L);
    L /= sqrt(d2);
    float cosL = max(dot(n, L), 0.0);
    float cone = smoothstep(0.35, 0.85, L.y);
    float e = 1500.0 * cone / d2;
    dif += tint * e * cosL;
    vec3 H = normalize(L + V);
    float nh = max(dot(n, H), 0.0);
    float dn = nh * nh * (a * a - 1.0) + 1.0;
    float D = a * a / (3.14159 * dn * dn);
    spec += tint * e * D * schlick(0.03, max(dot(L, H), 0.0)) * 0.25 * cosL / max(max(V.y, cosL), 0.12);
  }
}
// From afar a street is a string of lamps and two rivers of cars: white coming, red going.
// t, c as above; dir: the street's direction, near: how much of this is wanted.
vec3 river(float t, float c, float street, float px, vec3 axisT, float busy) {
  float j = floor(t / LAMP_GAP), side = mod(j, 2.0) < 0.5 ? 7.0 : -7.0;
  vec2 o = vec2(t - (j + 0.5) * LAMP_GAP, c - side);
  float r = max(0.5, px * 0.62), r2 = r * r;
  vec3 s = lampTint(street) * exp(-dot(o, o) / r2) * step(0.05, h12(vec2(j, street))) * 9.0 / (3.1416 * r2);
  float going = c > 0.0 ? 1.0 : -1.0;       // which way this side of the road drives
  vec3 to = cameraPosition - vWP;
  float facing = dot(axisT * going, normalize(vec3(to.x, 0.0, to.z) + 1e-4));
  for (float lane = 0.0; lane < 2.0; lane++) {
    float at = t - going * uTime * (9.0 + 3.0 * lane), k = floor(at / 15.0);
    float h = h12(vec2(k, street * 3.0 + lane + going * 0.5 + 7.0));
    vec2 q = vec2(at - (k + 0.2 + 0.6 * fract(h * 37.0)) * 15.0, abs(c) - 2.2 - lane * 2.9);
    vec3 col = facing > 0.0 ? vec3(1.0, 0.96, 0.88) * 11.0 : vec3(1.0, 0.075, 0.045) * 6.0;
    s += col * (0.25 + 0.75 * abs(facing)) * exp(-dot(q, q) / r2) * step(h, busy) / (3.1416 * r2);
  }
  return s;
}
void main() {
  vec3 ray = vWP - cameraPosition;
  float range = length(ray);
  ray /= range;
  vec2 fw = max(fwidth(vWP.xz) * uFine, vec2(1e-3));
  float px = max(fw.x, fw.y);
  vec2 p = vWP.xz;
  vec2 s = floor(p / 80.0 + 0.5);
  vec2 c = p - s * 80.0;
  vec2 a = abs(c);
  bool sx = a.x < 11.0, sz = a.y < 11.0;
  bool cross = sx && sz;
  float reach = 1.0 - smoothstep(${1660 .toFixed(1)}, ${1820 .toFixed(1)}, length(p - vec2(0.0, -1150.0)));
  float behind = 1.0 - smoothstep(560.0, 760.0, length(p - vec2(0.0, 22.0)));
  float town = max(reach * step(p.y, 260.0), behind);

  vec4 cc = texture(uConcrete, p / 7.3);
  vec4 gr = texture(uGrime, p / 47.0);
  float road = (sx ? step(a.x, 7.2) : 0.0);
  road = max(road, sz ? step(a.y, 7.2) : 0.0);
  float across = sx ? c.x : c.y, along = sx ? p.y : p.x, toCross = sx ? a.y : a.x;
  float street = sx ? s.x + 100.0 : s.y + 300.0;

  vec3 alb = mix(vec3(0.115, 0.108, 0.105), vec3(0.052, 0.054, 0.060), road) * (0.6 + 0.75 * cc.g);
  float soft = clamp(px * 0.35, 0.0, 1.0);
  // Paint: dashed centre, edge lines, crossings; worn where wheels pass
  float worn = 0.45 + 0.55 * smoothstep(0.35, 0.65, gr.g);
  if (road > 0.5 && !cross) {
    float dash = mix(step(fract(along / 7.5), 0.42), 0.42, soft);
    float paint = lineAA(across, 0.16, px) * dash + lineAA(abs(across) - 6.6, 0.12, px);
    float zeb = step(11.8, toCross) * step(toCross, 15.2) * step(abs(across), 6.6) * mix(step(fract(across / 1.05), 0.5), 0.5, clamp(px, 0.0, 1.0));
    alb = mix(alb, vec3(0.52, 0.51, 0.48), clamp(paint + zeb, 0.0, 1.0) * worn);
  }
  // Water: deepest along the kerbs and in the wheel ruts' low spots
  float gutter = road > 0.5 ? smoothstep(5.6, 7.1, abs(across)) * 0.22 : 0.0;
  float lie = gr.a + (cc.r - 0.5) * 0.12 + gutter - (1.0 - uWet) * 0.34;
  float wet = mix(smoothstep(0.30, 0.56, lie), 0.75 * uWet, soft);
  float pool = mix(smoothstep(0.60, 0.66, lie), 0.16 * uWet * uWet, soft);
  alb *= (1.0 - 0.45 * wet) * mix(1.75, 1.0, uWet);
  float rough = mix(mix(0.62, 0.30, wet), 0.09, pool);
  vec3 n = normalize(vec3((cc.r - 0.5) * 0.10 * (1.0 - pool) * (1.0 - soft), 1.0, (cc.b - 0.5) * 0.10 * (1.0 - pool) * (1.0 - soft)));
  vec3 V = -ray;

  vec3 dif = vec3(0.0), spec = vec3(0.0);
  vec3 X = vec3(1.0, 0.0, 0.0), Z = vec3(0.0, 0.0, 1.0);
  if (px < 9.0) {
    if (sx) lamps(p.y, c.x, s.x + 100.0, V, n, rough, Z, X, dif, spec);
    if (sz) lamps(p.x, c.y, s.y + 300.0, V, n, rough, X, Z, dif, spec);
  } else if (sx || sz) dif += lampTint(street) * 7.0;
  // Shopfronts light the footpaths and spill across the road.
  if (sx || sz) {
    float edge = min(sx ? 11.0 - a.x : 99.0, sz ? 11.0 - a.y : 99.0);
    dif += streetTint(p) * (3.2 * exp(-max(edge, 0.0) / 2.6) + 0.55);
  } else dif += streetTint(p) * 0.35 * step(0.5, h12(floor(p / 6.0)));
  dif *= uGlow; spec *= uGlow;
  vec3 up = vec3(0.0, 1.0, 0.0);
  vec3 col = alb * (dif / 3.14159 + cityLamps(vWP, up) * 0.6 + dayLight(vWP, up)) + spec;
  vec3 R = reflect(ray, n);
  R.y = abs(R.y);
  vec3 seen = envAt(R, rough * 0.9);
  seen /= 1.0 + 0.25 * max(seen.r, max(seen.g, seen.b));
  // The picture of the city was taken on the rooftop: streets away from it, only its colours still hold.
  float away = smoothstep(70.0, 220.0, length(p - vec2(${R.center.x.toFixed(1)}, ${R.center.z.toFixed(1)})));
  if (away > 0.0) seen = mix(seen, (envAt(R, 0.75) * 0.55 + streetTint(p + R.xz * 30.0) * 0.05 * uGlow) * (0.35 + 0.65 * smoothstep(0.1, 0.8, R.y)), away * 0.85);
  // On the boulevard the road looks up between house fronts, not at the open skyline: it mirrors their screens instead.
  float canyon = (1.0 - smoothstep(24.0, 34.0, abs(p.x - ${Zn.x.toFixed(1)}))) * step(p.y, ${(Zn.z0+40).toFixed(1)}) * step(${Zn.z1.toFixed(1)}, p.y);
  if (canyon > 0.0) {
    seen = mix(seen, mix(uAirLow * 1.6 + streetTint(p + R.xz * 40.0) * 0.10 * uGlow, seen, smoothstep(0.4, 0.9, R.y)), canyon);
    float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))) + fract(uTime * 7.13));
    seen += screensIn(vWP, R, rough, j) * canyon;
  }
  col += seen * schlick(0.028, V.y) * mix(0.35, 1.0, wet);

  float afar = smoothstep(0.22, 0.6, px) * town * uGlow;
  if (afar > 0.0 && road > 0.5 && px < 14.0) {
    if (sx) col += river(p.y, c.x, s.x + 100.0, px, Z, abs(s.x) < 0.5 ? 0.75 : 0.18 + 0.4 * h11(s.x + 40.0)) * afar;
    if (sz) col += river(p.x, c.y, s.y + 300.0, px, X, 0.18 + 0.4 * h11(s.y + 90.0)) * afar;
  }

  // Past the towers: the plain, sprinkled with villages and highway lamps.
  if (town < 0.999) {
    vec3 far = vec3(0.0);
    vec3 land = vec3(0.0);
    if (uNight < 0.999) {
      // By day: fields, wheat and bare black soil, trees along their edges
      vec2 q = p / 150.0 + (vec2(vnoise(p * 0.0031), vnoise(p * 0.0031 + 57.0)) - 0.5) * 2.2;
      float tone = h12(floor(q) + 3.0);
      vec2 f = abs(fract(q) - 0.5);
      land = mix(vec3(0.150, 0.112, 0.074), tone < 0.62 ? vec3(0.070, 0.098, 0.034) : vec3(0.225, 0.180, 0.095), step(0.34, tone));
      land *= (0.75 + 0.5 * vnoise(p * 0.02)) * (1.0 - 0.45 * smoothstep(0.46, 0.49, max(f.x, f.y)));
      // The outskirts, too small to make out one by one
      land = mix(land, vec3(0.19, 0.175, 0.16), 0.75 * smoothstep(0.5, 0.75, vnoise(p * 0.0021 + 3.0) * 0.6 + vnoise(p * 0.0075 + 40.0) * 0.5));
      land *= dayLight(vWP, up);
    }
    for (float i = 0.0; i < 2.0; i++) {
      float cs = 41.0 + i * 78.0;
      vec2 q = p / cs + i * 13.7;
      // Nothing out here was laid out on a grid: bend it.
      q += (vec2(vnoise(q * 0.27), vnoise(q * 0.27 + 57.0)) - 0.5) * 3.0 + (vec2(vnoise(q * 0.9 + 9.0), vnoise(q * 0.9 + 81.0)) - 0.5) * 1.1;
      vec2 id = floor(q);
      vec2 o = (fract(q) - 0.10 - h22(id + 5.0) * 0.80) * cs;
      float r = max(1.1, px * 0.75);
      float near = smoothstep(0.50, 0.86, vnoise(p * 0.0021 * (1.0 + i) + 3.0) * 0.6 + vnoise(p * 0.0075 + 40.0) * 0.5);
      float odds = 0.04 + near * 0.40;
      float lit = step(1.0 - odds, h12(id)) * near;
      vec3 tone = h12(id + 9.0) < 0.62 ? vec3(1.15, 0.70, 0.36) : vec3(0.75, 0.90, 1.1);
      // Once a pixel covers a good part of a cell the lamps melt into their average glow.
      float melted = smoothstep(0.10, 0.24, px / cs);
      vec3 dots = tone * lit * exp(-dot(o, o) / (r * r)) * (1.21 / (r * r)) * 30.0 * (0.12 + 1.3 * pow(h12(id + 21.0), 2.5));
      far += mix(dots, vec3(1.0, 0.77, 0.64) * near * odds * 56.0 / (cs * cs), melted);
    }
    col = mix(far * uGlow + vec3(0.010, 0.009, 0.020) * uNight + land, col, town);
  }
  vec2 wave = cascadeAt(p);
  col += uCyan * wave.y * 2.4 + uCyan * wave.x * 0.02;
  float melt = smoothstep(1300.0, 3900.0, range);
  col = mix(col, horizonAt(ray), melt);
  col = airInline(col, vWP, cameraPosition);
  gl_FragColor = vec4(col, 1.0);
}
`,au=`
attribute vec4 aLane;  // x: street coordinate, y: axis (0 along z, 1 along x), z: speed (signed), w: start
attribute vec4 aLook;  // rgb paint, w: length scale
attribute float aPart; // 0 body, 1 glass, 2 head lamp, 3 tail lamp, 4 light on the road
uniform float uTime;
varying vec3 vWP;
varying vec3 vN;
varying vec3 vPaint;
varying vec2 vPool;
flat varying float vPart;
void main() {
  float dir = sign(aLane.z);
  vec3 p = position;
  p.z *= aLook.w;
  // Models face +z; turn them the way they drive.
  vec3 q = vec3(p.x * dir, p.y, p.z * dir);
  vec3 n = vec3(normal.x * dir, normal.y, normal.z * dir);
  bool parked = abs(aLane.z) < 0.01;
  float side = parked ? 6.0 * -dir : 3.1 * -dir + (fract(aLane.w * 7.13) - 0.5) * 2.4;
  float span = 3000.0;
  float t = mod(aLane.w * span + uTime * aLane.z, span) - 2560.0;
  vec3 wp;
  if (aLane.y < 0.5) { wp = vec3(aLane.x + side * 1.0 + q.x, q.y, t + q.z); }
  else { wp = vec3(t + 1060.0 + q.z, q.y, aLane.x - side + q.x); n = vec3(n.z, n.y, n.x); }
  vWP = wp; vN = n; vPaint = aLook.rgb; vPart = parked && aPart > 1.5 ? 0.0 : aPart; vPool = p.xz;
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
  // Parked: lights off, and not on a crossing
  float block = abs(fract((aLane.y < 0.5 ? wp.z : wp.x) / 80.0) - 0.5);
  if (parked && (aPart > 3.5 || block > 0.33)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  // No driving across Rajwada's square
  if (aLane.y > 0.5 && abs(aLane.x + 400.0) < 1.0 && abs(t + 1060.0 - ${V.x.toFixed(1)}) < 33.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
`,ou=`
varying vec3 vWP;
varying vec3 vN;
varying vec3 vPaint;
varying vec2 vPool;
flat varying float vPart;
${K}
void main() {
  if (length(vWP.xz - vec2(0.0, -1150.0)) > ${1760 .toFixed(1)}) discard;
  vec3 col;
  float alpha = 1.0;
  if (vPart > 3.5) {
    // Two overlapping beams on wet road
    vec2 q = vec2(abs(vPool.x) - 0.55, vPool.y - 2.2);
    float w = 0.55 + max(q.y, 0.0) * 0.16;
    alpha = exp(-q.x * q.x / (w * w)) * smoothstep(0.0, 1.6, q.y) * exp(-q.y * 0.16);
    col = vec3(0.95, 0.97, 1.05) * 0.85 * alpha;
    gl_FragColor = vec4(airInline(col, vWP, cameraPosition) * uGlow, 0.0);
    return;
  }
  vec3 n = normalize(vN);
  vec3 ray = normalize(vWP - cameraPosition);
  if (vPart > 2.5) col = vec3(2.6, 0.10, 0.07) * 3.2;
  else if (vPart > 1.5) col = vec3(1.0, 0.98, 0.92) * 15.0;
  else {
    vec3 alb = vPart > 0.5 ? vec3(0.02) : vPaint;
    vec3 irr = cityIrradiance(vWP + vec3(0.0, 1.0, 0.0), n) + vec3(0.9, 0.95, 1.05) * max(n.y, 0.0) * 0.9 * uGlow;
    col = alb * irr + envAt(reflect(ray, n), 0.12) * schlick(0.05, dot(-ray, n)) * 0.9;
  }
  gl_FragColor = vec4(airInline(col * mix(1.0, uGlow, step(1.5, vPart)), vWP, cameraPosition), 1.0);
}
`;function su(e,t,n,r,i,a,o,s=`110011`){let c=new ke(e,t,n).translate(r,i,a);return c.setIndex(Array.from(c.index.array).filter((e,t)=>s[Math.floor(t/6)]===`1`)),c.deleteAttribute(`uv`),c.setAttribute(`aPart`,new k(new Float32Array(c.getAttribute(`position`).count).fill(o),1)),c}function cu(){let e=new Ee(6,17).rotateX(-Math.PI/2).translate(0,.06,10.4);return e.deleteAttribute(`uv`),e.setAttribute(`aPart`,new k(new Float32Array(e.getAttribute(`position`).count).fill(4),1)),e}var lu=(e,t,n,r)=>[su(.34,.16,.06,e,t,n,2,`000010`),su(.34,.16,.06,-e,t,n,2,`000010`),su(.3,.16,.06,e,t+.06,r,3,`000001`),su(.3,.16,.06,-e,t+.06,r,3,`000001`)],uu=()=>ue([su(1.72,.62,4,0,.62,0,0,`111011`),su(1.5,.52,2,0,1.16,-.2,1),su(1.42,.06,1.8,0,1.44,-.2,0,`001000`),...lu(.62,.68,2.02,-2.02)]),du=()=>ue([su(1.26,.7,2.4,0,.72,0,0),su(1.2,.6,1.9,0,1.36,-.15,1),su(1.3,.1,2.2,0,1.7,-.15,0,`111011`),su(.24,.24,.06,0,.85,1.22,2,`000010`),su(.16,.12,.06,.45,.6,-1.22,3,`000001`),su(.16,.12,.06,-.45,.6,-1.22,3,`000001`)]);function fu(e,t,n,r,i){let a=gt(n),o=new E;o.index=e.index;for(let t of[`position`,`normal`,`aPart`])o.setAttribute(t,e.getAttribute(t));let s=new Float32Array(t*4),c=new Float32Array(t*4);for(let e=0;e<t;e++){let t=a()<.62?0:1,n=Math.round((a()+a()+a()-1.5)*13),i=t===0?(a()<.16?0:n)*$n.step:Math.round(-1-a()*27)*$n.step,o=e%3==0,l=a()<.5?-1:1,u=7+a()*8;s.set([i,t,o?l*1e-4:l*u,a()],e*4),c.set(r(a),e*4)}o.setAttribute(`aLane`,new f(s,4)),o.setAttribute(`aLook`,new f(c,4)),o.instanceCount=t;let l=new b(o,i);return l.frustumCulled=!1,l}function pu(e){let t=new v(.07,.11,8.6,5,1,!0).translate(0,4.3,0),n=new ke(1.7,.09,.09).translate(.8,8.55,0),r=new ke(.75,.08,.26).translate(1.65,8.5,0),i=(e,t)=>{let n=e.index?e.toNonIndexed():e;return n.deleteAttribute(`uv`),n.setAttribute(`aPart`,new k(new Float32Array(n.getAttribute(`position`).count).fill(t),1)),n},a=ue([i(t,0),i(n,0),i(r,1)]),o=[],s=new ve,c=new T(1,1,1),l=new T(0,1,0);for(let t=-12;t<=12;t++)for(let n=-36;n<=6;n++){let r=(n+.5)*nu,i=(n%2+2)%2<.5?1:-1,a=[[t*$n.step+i*8.65,r,i>0?Math.PI:0],[r,t*$n.step-400+i*8.65,i>0?Math.PI/2:-Math.PI/2]];for(let[t,n,r]of a){let i=Math.hypot(t-z.center.x,n-z.center.z)<150,a=Math.abs(t-R.center.x)<24&&Math.abs(n-R.center.z)<24,u=Math.abs(t-V.x)<30&&n<V.front.z+98&&n>V.front.z-2;i||a||u||o.length>=e||Math.hypot(t-120,n+260)>620||o.push(new re().compose(new T(t,0,n),s.setFromAxisAngle(l,r),c))}}let u=new O({uniforms:{...G},vertexShader:`
      attribute float aPart; varying vec3 vWP; varying vec3 vN; flat varying float vPart;
      void main() { vec4 w = instanceMatrix * vec4(position, 1.0); vWP = w.xyz; vN = mat3(instanceMatrix) * normal; vPart = aPart; gl_Position = projectionMatrix * viewMatrix * w; }
    `,fragmentShader:`
      varying vec3 vWP; varying vec3 vN; flat varying float vPart;
      ${K}
      void main() {
        vec3 col = vec3(0.10) * cityIrradiance(vWP, normalize(vN)) + vec3(0.86, 0.95, 1.05) * 16.0 * uGlow * step(0.5, vPart);
        gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
      }
    `}),d=new te(a,u,o.length);return o.forEach((e,t)=>d.setMatrixAt(t,e)),d.frustumCulled=!1,d}function mu(){let e={x0:V.x-29,x1:V.x+29,z0:V.front.z,z1:V.front.z+97},[t,n,r,i]=[-6500,6500,-7400,5600],a=[];for(let[o,s,c,l]of[[t,n,r,e.z0],[t,n,e.z1,i],[t,e.x0,e.z0,e.z1],[e.x1,n,e.z0,e.z1]])a.push(o,0,l,s,0,l,s,0,c,o,0,l,s,0,c,o,0,c);let o=new oe;return o.setAttribute(`position`,new k(new Float32Array(a),3)),o.setAttribute(`normal`,new k(new Float32Array(a.map((e,t)=>+(t%3==1))),3)),o}var hu=()=>new O({uniforms:{...G,...gl},vertexShader:`varying vec3 vWP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:iu}),gu=()=>new O({uniforms:{...G},vertexShader:au,fragmentShader:ou,transparent:!0,blending:5,blendSrc:201,blendDst:205});function _u({density:e}){let{group:t,vehicles:n,moving:r,posts:i,dispose:a}=(0,j.useMemo)(()=>{let t=new Ie,n=new b(mu(),hu());n.renderOrder=5;let r=gu(),i=[[.62,.62,.62],[.4,.42,.45],[.07,.07,.08],[.35,.04,.04],[.05,.1,.22]],a=fu(ue([uu(),cu()]),Math.round(1500*e),41,e=>[...i[Math.floor(e()**1.5*5)],.92+e()*.22],r),o=fu(ue([du(),cu()]),Math.round(420*e),57,()=>[.62,.42,.03,1],r),s=pu(Math.round(900*e));return a.renderOrder=o.renderOrder=6,t.add(n,a,o,s),t.name=`streets`,{group:t,vehicles:[a,o].map(e=>({g:e.geometry,all:e.geometry.instanceCount})),moving:[a,o],posts:s,dispose:()=>{for(let e of[n,a,o,s])e.geometry.dispose(),e.material.dispose()}}},[e]);return(0,j.useEffect)(()=>a,[a]),(0,j.useEffect)(()=>{let e=[aa(i,{where:`near`}),...r.map(e=>aa(e,{where:`near`,fragment:`flat varying float vPart; void main() { if (vPart > 1.5) discard; gl_FragColor = vec4(1.0); }`}))];return()=>e.forEach(e=>e())},[r,i]),ye(()=>{for(let e of n)e.g.instanceCount=Math.round(e.all*(.3+.7*bs.bustle))}),(0,q.jsx)(`primitive`,{object:t})}var vu=[.1,.08,.065,0],yu=[.2,.115,.075,0],bu=[.03,.03,.035,2],xu=[1,1,1,1],Su=[1,1,1,4],Cu=[.05,.05,.07,0];function wu(){let e=new va,t=gt(8);e.bar([0,0,0],[.12,2.6,.05],.46,vu),e.bar([.12,2.5,.05],[-.1,5.2,.1],.32,vu);let n=[[[0,6.5,0],2],[[1.6,5.3,.5],1.55],[[-1.5,5.5,-.7],1.6],[[.3,5.1,-1.7],1.45],[[-.3,5,1.7],1.5]];for(let[r]of n.slice(1))e.bar([.05,3.2+t()*.8,.05],[r[0]*.8,r[1]-.4,r[2]*.8],.16,vu);for(let r=0;r<92;r++){r===34&&e.mark();let[i,a]=n[r%n.length],o=1-1.75*t(),s=t()*Math.PI*2,c=Math.sqrt(Math.max(0,1-o*o)),l=new T(Math.cos(s)*c,o,Math.sin(s)*c),u=l.clone().multiplyScalar(a*(.72+.32*t())).add(new T(...i)),d=l.clone().add(new T(t()-.5,t()-.2,t()-.5).multiplyScalar(1.3)).normalize(),f=new T(t()-.5,t()-.5,t()-.5).cross(d).normalize().multiplyScalar(.78+.3*t()),p=d.clone().cross(f).normalize().multiplyScalar(.7+.3*t()),m=l.clone().multiplyScalar(.8).add(u.clone().sub(new T(0,5,0)).normalize().multiplyScalar(.5)).normalize(),h=.75+.5*t();e.tuft(u.toArray(),f.toArray(),p.toArray(),m.toArray(),[.046*h,.08*h,.032*h,3])}return e}function Tu(){let e=new va;for(let t=0;t<4;t++){let n=(t-1.5)*.82;for(let t of[-.62,.62])e.box([n,0,t],.12,.44,.46,bu);e.box([n,.28,-.42],.34,.42,.78,xu),e.box([n,.7,-.32],.27,.11,.84,bu),e.quad([n-.2,.34,.44],[n+.2,.34,.44],[n+.17,.98,.32],[n-.17,.98,.32],xu,!0),t===1&&e.mark(),e.box([n,.24,.08],.28,.08,.6,bu),e.bar([n-.32,1.02,.3],[n+.32,1.02,.3],.05,bu)}return e}function Eu(){let e=new va;for(let t of[-.09,.09])e.box([t,0,0],.13,.84,.16,Cu);return e.drum([0,.8,0],.17,.21,.6,Su,.06,Su,6),e.drum([0,1.5,.02],.085,.1,.2,yu,.05,[.012,.01,.01,0],6),e.mark(),e.bar([.24,1.36,0],[.22,1,.16],.09,Su),e.bar([-.24,1.36,0],[-.26,.86,.04],.09,Su),e.bar([.18,1,.16],[.08,2.1,.06],.025,[.2,.2,.2,5]),e.drum([.08,1.92,.06],.56,.5,.04,[1,1,1,5],.2,[1,1,1,5],9),e}var Du=`
attribute vec4 aSkin;
attribute vec2 aUv;
attribute vec4 iAt;    // x, z, turn, scale
attribute vec4 iLook;  // seed, 0 along z / 1 along x, street number for the lamps' colour, walking pace (m/s)
varying vec3 vWP;
varying vec3 vN;
varying vec4 vSkin;
varying vec2 vUv;
varying vec3 vLamp;
varying float vUp;
${K}
${ru}
const float GAP = ${nu.toFixed(4)};
void main() {
  float seed = iLook.x, s = iAt.w;
  vec3 p = position * s, n = normal;
  vec3 dye = 0.5 + 0.5 * cos(6.2832 * (fract(seed * 13.7) + vec3(0.0, 0.33, 0.67)));
  dye = mix(vec3(dot(dye, vec3(0.333))), dye, 0.55) * mix(0.05, 0.42, fract(seed * 5.31));
  vSkin = aSkin;
  float at = 0.0;
  // Umbrellas come out with the rain
  if (aSkin.w > 4.5) { p *= step(1.0 - 0.85 * uRain, fract(seed * 71.3)); vSkin.rgb = dye.gbr * 1.2 + 0.015; }
  else if (aSkin.w > 3.5) vSkin.rgb = dye + 0.02;
  else if (aSkin.w > 2.5) {
    float blow = 0.6 + 1.6 * length(uBreeze);
    p.xz += uBreeze * (0.05 + 0.05 * sin(uTime * 1.3 + seed * 20.0 + position.y)) * max(position.y - 3.0, 0.0) * 0.4;
    p += blow * vec3(sin(uTime * 0.9 + position.x * 1.3 + seed * 40.0), 0.0, cos(uTime * 0.7 + position.z * 1.1 + seed * 30.0)) * 0.035 * position.y * 0.3; vSkin.rgb *= mix(vec3(1.0), vec3(1.35, 1.0, 0.7), fract(seed * 9.3)) * uLeaf;
    // Some trees flower with the season, most thickly on top
    if (fract(seed * 5.77) < uBloom.w && h12(floor(position.xz * 1.7 + position.y * 0.9) + 0.5) < 0.42 + 0.08 * (position.y - 5.0)) vSkin.rgb = uBloom.rgb * (0.7 + 0.5 * fract(seed * 31.0 + position.x));
  }
  else if (aSkin.w > 0.5 && aSkin.w < 1.5) { vec3 q = 0.5 + 0.5 * cos(6.2832 * (fract(seed * 7.7 + floor(position.x / 0.82 + 2.0) * 0.37) + vec3(0.0, 0.33, 0.67))); float dull = fract(seed * 3.3 + floor(position.x / 0.82 + 2.0) * 0.61); vSkin.rgb = dull < 0.45 ? vec3(0.03 + 0.3 * step(0.25, dull)) : q * q * 0.22; }
  if (iLook.w > 0.0) {
    // Strolls the length of the block, in at one doorway and out at another
    float t = fract(seed * 17.0 + uTime * iLook.w / 50.0);
    at = (t - 0.5) * 50.0;
    p *= smoothstep(0.0, 0.012, t) * smoothstep(1.0, 0.988, t) * step(fract(seed * 23.1), uBustle);
    float step_ = sin(uTime * iLook.w * 4.4 + seed * 50.0);
    if (position.y < 0.82 && aSkin.w < 0.5) p.z += (position.x > 0.0 ? 1.0 : -1.0) * step_ * 0.2 * (0.84 - position.y) * s;
    p.y += abs(step_) * 0.03;
  }
  p.z += at;
  vec2 t = vec2(cos(iAt.z), sin(iAt.z));
  vWP = vec3(iAt.x + p.x * t.x + p.z * t.y, p.y, iAt.y - p.x * t.y + p.z * t.x);
  vN = vec3(n.x * t.x + n.z * t.y, n.y, -n.x * t.y + n.z * t.x);
  vUv = aUv; vUp = position.y;
  // The two nearest street lamps
  bool onX = iLook.y > 0.5;
  float along = onX ? vWP.x : vWP.z, across = (onX ? vWP.z : vWP.x) - (onX ? floor(iAt.y / 80.0 + 0.5) : floor(iAt.x / 80.0 + 0.5)) * 80.0;
  float j0 = floor(along / GAP - 0.5);
  vLamp = vec3(0.0);
  for (float k = 0.0; k < 2.0; k++) {
    float j = j0 + k;
    if (h12(vec2(j, iLook.z)) < 0.05) continue;
    vec3 L = vec3((mod(j, 2.0) < 0.5 ? 7.0 : -7.0) - across, 8.4 - vWP.y, (j + 0.5) * GAP - along);
    float d2 = dot(L, L) + 1.0;
    L /= sqrt(d2);
    vec3 m = onX ? vec3(vN.z, vN.y, vN.x) : vN;
    float c = aSkin.w > 2.5 && aSkin.w < 3.5 ? 0.12 + 0.30 * max(dot(m, L), 0.0) : max(dot(m, L), 0.0);
    vLamp += lampTint(iLook.z) * 1500.0 * smoothstep(0.35, 0.85, L.y) * c / d2 / 3.14159;
  }
  gl_Position = projectionMatrix * viewMatrix * vec4(vWP, 1.0);
}`,Ou=`
varying vec3 vWP;
varying vec3 vN;
varying vec4 vSkin;
varying vec2 vUv;
varying vec3 vLamp;
varying float vUp;
${K}
void main() {
  vec3 ray = normalize(vWP - cameraPosition), n = normalize(vN);
  float look = vSkin.w;
  vec3 alb = vSkin.rgb;
  float shade = 1.0, gloss = 0.3, rough = 0.4;
  if (look > 2.5 && look < 3.5) {
    // Leaves cut out of the patch: many small ones, fewer towards its edge
    vec2 q = vUv * 5.5, id = floor(q);
    float h = h12(id + floor(vWP.xz * 0.01) + vSkin.g * 900.0);
    float a = h * 6.2832;
    vec2 o = fract(q) - 0.5 - (h22(id + 3.0) - 0.5) * 0.35;
    o = vec2(o.x * cos(a) - o.y * sin(a), o.x * sin(a) + o.y * cos(a));
    float r = length(vUv - 0.5) * 2.0;
    if (length(o * vec2(1.0, 1.9)) > 0.60 - 0.34 * r * r || r > 1.05) discard;
    alb *= 0.65 + 0.7 * h;
    shade = 0.55 + 0.45 * smoothstep(3.6, 7.6, vUp); gloss = 0.5; rough = 0.3;
  } else if (look > 0.5 && look < 1.5) { gloss = 1.0; rough = 0.15; }
  vec3 E = cityIrradiance(vWP, n) * shade + vLamp * uGlow;
  // Sun shining through the leaves from behind
  if (look > 2.5 && look < 3.5) E += keyLight(vWP, -n) * vec3(0.55, 0.62, 0.25) * shade;
  vec3 col = alb * E * 1.15 + envAt(reflect(ray, n), rough) * schlick(0.04, abs(dot(ray, n))) * gloss * shade;
  gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
}`,ku=()=>new O({vertexShader:Du,fragmentShader:Ou,uniforms:{...G},side:2});function Au(e){let t=gt(9),n=[],r=[],i=[],a=dr.filter(t=>t.y<e).map(t=>({x:t.x,z:t.z,r:e*e-t.y*t.y})),o=V.square,s=(e,t)=>(e-z.center.x)**2+(t-z.center.z)**2>160**2&&!(Math.abs(e-R.center.x)<30&&Math.abs(t-R.center.z)<30)&&!(e>o.x0-6&&e<o.x1+6&&t<o.z0+3&&t>o.z1-3)&&!(Math.abs(t-B.position.z)<34&&Math.abs(e-B.position.x)<330)&&a.some(n=>(n.x-e)*(n.x-e)+(n.z-t)*(n.z-t)<n.r),c=(e,n,r,i,a,o,c,l,u=0)=>{s(n,r)?e.push({x:n,y:0,z:r,r:l,h:l*2,turn:o,scale:c,seed:t(),onX:i,street:a,pace:u}):t()};for(let e of[0,1])for(let a=-14;a<=14;a++){let o=e?(a-8)*$n.step:a*$n.step,s=o/$n.step+(e?300:100),l=!e&&o===Zn.x;for(let a=-14;a<5;a++)for(let u of[-1,1]){let d=a*$n.step+$n.step/2+(e?400:0),f=(t,n)=>e?[d+t,o+u*n]:[o+u*n,d+t];for(let i of l?[9.6,18.2]:[9.5])for(let a=0;a<6;a++){let o=-23+a*9.2+(t()-.5)*3,d=t(),p=e?u>0?0:Math.PI:u>0?Math.PI/2:-Math.PI/2;d<(l?.72:.5)?c(n,...f(o,i+(t()-.5)*.8),e,s,t()*6.283,.72+t()*.5,5):d<.86?c(r,...f(o,i-.6),e,s,p,1,2):t()}let p=l?9:4;for(let n=0;n<p;n++){let n=l?11+t()*11:8.2+t()*2.4,r=t()<.5?Math.PI:0;t()<.6?c(i,...f(0,n),e,s,(e?Math.PI/2:0)+r,.92+t()*.16,27,.9+t()*.6):c(i,...f((t()-.5)*50,n),e,s,t()*6.283,.92+t()*.16,1)}}}return{trees:n,rows:r,people:i}}function ju({quality:e}){let t=(0,j.useMemo)(()=>{let t=e.tier===`low`||e.isMobile,n=t?170:240,r=Au(n),i=ku(),a=new Ie;a.name=`kerbside`;let o=[],s=[[wu(),r.trees],[Tu(),r.rows],[Eu(),r.people]].flatMap(([e,t])=>{let n=e.attributes();return o.push(n),ya(n,[...t],{iAt:[4,e=>[e.x,e.z,e.turn,e.scale]],iLook:[4,e=>[e.seed,e.onX,e.street,e.pace]]},i,e.coarse,120)});for(let e of s)a.add(e.mesh);return{root:a,material:i,all:s,shared:o,near:n,light:t}},[e.isMobile,e.tier]);return(0,j.useEffect)(()=>()=>{for(let e of t.all)e.mesh.geometry.dispose();for(let e of t.shared)e.dispose();t.material.dispose()},[t]),(0,j.useEffect)(()=>oa(t.root,{where:`near`,fragment:`varying vec4 vSkin; varying vec2 vUv; void main() { if (vSkin.w > 2.5 && vSkin.w < 3.5) { vec2 o = fract(vUv * 5.5) - 0.5; if (length(o * vec2(1.0, 1.5)) > 0.5 || length(vUv - 0.5) > 0.46) discard; } gl_FragColor = vec4(1.0); }`}),[t]),ye(({camera:e})=>{for(let n of t.all)n.look(e.position,t.near+40,t.light?-1:80)}),(0,q.jsx)(`primitive`,{object:t.root})}var Mu=6360,Nu=6430,Pu=6360.6,Fu=[.005802,.013558,.0331],Iu=[65e-5,.001881,85e-6],Lu=.76,Ru=[1,.965,.9],zu=[.2,.19,.17],{max:Bu,min:Vu,sqrt:Hu,exp:Uu,sin:Wu,cos:Gu,PI:Ku,pow:qu,abs:Ju}=Math,Yu=24,Xu=64,Zu=12,Qu=20;function $u(e,t,n){let r=e*e*(t*t-1)+n*n;if(r<0)return-1;let i=Hu(r),[a,o]=[-e*t-i,-e*t+i];return a>0?a:o>0?o:-1}var ed=class{haze;through=new Float32Array(4608);many=new Float32Array(720);constructor(e){this.haze=e;let t=[0,0,0];for(let e=0;e<Yu;e++)for(let n=0;n<Xu;n++){let r=Mu+70*(e/23)**2;this.clear(r,this.muOf(n,r),t),this.through.set(t,(e*Xu+n)*3)}this.bounce()}muOf(e,t){let n=-Hu(Bu(0,1-(Mu/t)**2)),r=e/63;return n+(1-n)*r*r+1e-5}dens(e,t){let n=e-Mu;t.ray=Uu(-n/8),t.mie=this.haze*Uu(-n/1.4),t.ozone=Bu(0,1-Ju(n-25)/15)}clear(e,t,n){let r=$u(e,t,Nu),i={ray:0,mie:0,ozone:0},[a,o,s]=[0,0,0];for(let n=0;n<28;n++){let c=(n/28)**2,l=((n+1)/28)**2,u=(c+l)/2*r;this.dens(Hu(e*e+u*u+2*e*u*t),i);let d=(l-c)*r;a+=i.ray*d,o+=i.mie*d,s+=i.ozone*d}for(let e=0;e<3;e++)n[e]=Uu(-(Fu[e]*a+.0088*Ru[2-e]*o+Iu[e]*s))}sunThrough(e,t,n){let r=-Hu(Bu(0,1-(Mu/e)**2)),i=Bu(0,Vu(1,(t-r)/.0093+.5));if(i<=0)return void(n[0]=n[1]=n[2]=0);let a=Hu(Bu(0,(t-r)/(1-r)))*63,o=Hu(Bu(0,(e-Mu)/70))*23,s=Vu(62,a|0),c=Vu(22,o|0),[l,u]=[Vu(1,a-s),Vu(1,o-c)],d=this.through,f=(c*Xu+s)*3;for(let e=0;e<3;e++)n[e]=i*((d[f+e]*(1-l)+d[f+3+e]*l)*(1-u)+(d[f+192+e]*(1-l)+d[f+192+3+e]*l)*u)}manyAt(e,t,n){let r=Vu(1,Bu(0,t*.5+.5))*19,i=Vu(1,Bu(0,(e-Mu)/70))*11,a=Vu(18,r|0),o=Vu(10,i|0),[s,c]=[r-a,i-o],l=(o*Qu+a)*3,u=this.many;for(let e=0;e<3;e++)n[e]=(u[l+e]*(1-s)+u[l+3+e]*s)*(1-c)+(u[l+60+e]*(1-s)+u[l+60+3+e]*s)*c}bounce(){let e={ray:0,mie:0,ozone:0},t=[0,0,0],n=[];for(let e=0;e<5;e++)for(let t=0;t<6;t++){let r=1-(2*e+1)/5,i=Hu(1-r*r);n.push([i*Gu((t+.5)/6*Ku),r,i*Wu((t+.5)/6*Ku)])}for(let r=0;r<Zu;r++)for(let i=0;i<Qu;i++){let a=6360.02+r/11*69.9,o=i/19*2-1,s=[Hu(Bu(0,1-o*o)),o],c=[0,0,0],l=[0,0,0];for(let r of n){let n=$u(a,r[1],Mu),i=n>0?n:$u(a,r[1],Nu),o=[1,1,1];for(let n=0;n<12;n++){let u=((n+.5)/12)**2*i,d=(((n+1)/12)**2-(n/12)**2)*i,f=r[0]*u,p=a+r[1]*u,m=r[2]*u,h=Hu(f*f+p*p+m*m);this.dens(h,e),this.sunThrough(Bu(h,6360.01),(f*s[0]+p*s[1])/h,t);for(let n=0;n<3;n++){let r=Fu[n]*e.ray+.004*Ru[n]*e.mie,i=Fu[n]*e.ray+.0088*Ru[2-n]*e.mie+Iu[n]*e.ozone,a=Uu(-i*d),s=o[n]*r*(1-a)/Bu(i,1e-9);c[n]+=s*t[n]/(4*Ku),l[n]+=s,o[n]*=a}}if(n>0){let e=r[0]*i,n=a+r[1]*i,l=(e*s[0]+n*s[1])/Mu;this.sunThrough(6360.01,l,t);for(let e=0;e<3;e++)c[e]+=o[e]*t[e]*Bu(l,0)*zu[e]/Ku}}for(let e=0;e<3;e++)this.many[(r*Qu+i)*3+e]=c[e]/n.length/(1-Vu(l[e]/n.length,.95))}}look(e,t,n,r){let i=[Gu(e)*Gu(t),Wu(e),Gu(e)*Wu(t)],a=[Gu(n),Wu(n)],o=i[0]*a[0]+i[1]*a[1],s=3/(16*Ku)*(1+o*o),c=Lu,l=3/(8*Ku)*(1-c*c)*(1+o*o)/(2.5776*qu(1.5776-2*c*o,1.5)),u=$u(Pu,i[1],Mu),d=u>0?u:$u(Pu,i[1],Nu),f={ray:0,mie:0,ozone:0},p=[0,0,0],m=[0,0,0],h=[1,1,1];r[0]=r[1]=r[2]=0;for(let e=0;e<20;e++){let t=((e+.5)/20)**2*d,n=(((e+1)/20)**2-(e/20)**2)*d,o=i[0]*t,c=Pu+i[1]*t,u=i[2]*t,g=Hu(o*o+c*c+u*u),_=(o*a[0]+c*a[1])/g;this.dens(g,f),this.sunThrough(g,_,p),this.manyAt(g,_,m);for(let e=0;e<3;e++){let t=Fu[e]*f.ray,i=.004*Ru[e]*f.mie,a=t+.0088*Ru[2-e]*f.mie+Iu[e]*f.ozone,o=Uu(-a*n),c=p[e]*(t*s+i*l)+m[e]*(t+i);r[e]+=h[e]*c*(1-o)/Bu(a,1e-9),h[e]*=o}}}},td=e=>.2126*e[0]+.7152*e[1]+.0722*e[2],nd=([e,t,n])=>[e,t-.72*Bu(0,t-(e+n)/2),n],rd=5.2;function id(e,t){let n=t*Ku/180,r=new Float32Array(5280),i=[0,0,0];for(let t=0;t<40;t++)for(let a=0;a<33;a++)e.look((t/39)**2*(Ku/2)+.004,a/32*Ku,n,i),r.set([...nd(i),1],(t*33+a)*4);let a=[[0,1,0],[1,0,0],[0,0,1],[-1,0,0]].map(e=>({n:e,e:[0,0,0]}));for(let e=0;e<39;e++){let[t,n]=[(e/39)**2*(Ku/2),((e+1)/39)**2*(Ku/2)],i=(t+n)/2,o=(Wu(n)-Wu(t))*(Ku/32);for(let t=0;t<32;t++){let n=(t+.5)/32*Ku,s=(e*33+t)*4,c=[0,1,2].map(e=>(r[s+e]+r[s+4+e]+r[s+132+e]+r[s+132+4+e])/4),l=[Gu(i)*Gu(n),Wu(i),Gu(i)*Wu(n)];for(let{n:e,e:t}of a){let n=Bu(0,l[0]*e[0]+l[1]*e[1]+l[2]*e[2])+Bu(0,l[0]*e[0]+l[1]*e[1]-l[2]*e[2]);for(let e=0;e<3;e++)t[e]+=c[e]*n*o/Ku}}}let o=[0,0,0];e.sunThrough(Pu,Wu(n+.006),o);let s=o.map(e=>e/Ku),[c,l,u,d]=a.map(e=>e.e),f=s.map((e,t)=>e*Bu(0,Wu(n))+c[t]).map((e,t)=>e*zu[t]);for(let e of[l,u,d])for(let t=0;t<3;t++)e[t]+=f[t]*.4;let p=(td(s)*(.3+.7*Bu(0,Wu(n)))+td(c))/.27,m=rd/.27*qu(Bu(p,3e-5),-.47),h=e=>[e[0]*m,e[1]*m,e[2]*m];for(let e=0;e<r.length;e++)e%4!=3&&(r[e]*=m);let g=[2.5,6,10].map(t=>(e.sunThrough(Mu+t,Wu(n),o),h(o.map(e=>e/Ku)))),_=e=>{let t=[0,0,0];for(let n=2;n<8;n++)for(let i=0;i<3;i++)t[i]+=r[(n*33+e)*4+i]/6;return t};return{sunAlt:t,sky:r,sun:h(s),sunHigh:g,up:h(c),toward:h(l),side:h(u),away:h(d),down:h(f),near:[_(0),_(16),_(32)],gain:m}}var ad=`Bkg66BAyQkQPtSZBHphIGzutX5x7qTx5kMYoNz0yTThrQT6C6zdW9EAvp1FuB0dcXxGZrkoiJD+JCkvrA5Ykqk4bsdOdDFNIDTF7F1bM5K9p2lnpJY8g8FkbuVLcJ16W6vTf1V87e4gdq2IbstxmQGI7uoRDpmQaX5x7qWSKJ2wFEWUnbErM1mkdioXGrm3RTrs7y20czTkICW0cAjqvKG4lWGLanG4yxTtK/m8fuoRDpnAYIOw3vXAlmomWT3EwB1euvHEcUyTpRnJi/3XSV3KdKEx32nN2S8QZz3QvVlleq3SyHpMiRnQf97vZwnRa6j/sP3U1UbPVnXbCtEZTF3Yy5NlQr3YeR10ysnc2CUR35ncb0VBaLXc152Sw83fCnBZeIXilk6rdJHg8/Rrzfnlu0sma2nkcwAdr5nmYlDw9/XodfgFfKXonZgypMnrQ0z0/8nohhZZGzHqXWJ52aXrFi7vdEXpBQPJSvXvSdCE/OnwtDn65FHw7YYdfun0xSNlBOX52bGE7wn7YNAdoUH+nBjuT/38cKqb+JX8wZb86SX/K+FUcx4AYCWOzq4BEBxYzPIC7ogEfVIBU644dToA0lbM7z4GlwZH2s4EcyZybvIEepZsLxIEfuarU34ImqXUwUIMwrATVw4Sf2ucLDoTL4rx+yIQcAPbwJ4XZLbej6YU4535dTIUyTeMCWYVI805T1oYqjN1QMIaZFQpaVoYjLfagFYcu7mPEsYcgaCDRBYjWipS/vIkc13cwHYk+RbH58Ik0Jzun5olHz4IN54onfIHdt4omIcuB1Yo6N244HIqlBaOo8oon8z/sNIsqoavV44srYRSYHYs/YjyKz4smHIa63oyL3qcjCYynQg+qVYw/Y5QqGoxsvZ+owowczDQrL43L+3K3uY2MnIatnY0ezbr1yo0ct00+y43UVJ2BJo2Tu8OU1Y2849IYD47KN62/+o7Q7q58V46NU47Ky482YJ4w6Y9BTXJrpI8cojuY948aCbCQHo+QD71/Bo+mP6Z0xY8eujbE+JA/vrpiSpCUlAQhkpBwsYJzrJAbrFZv3ZBdAbLyLJBz+MTZ25CaC7Hf15EZWgKYFZEbDYuWD5GQWzp64pGEnylYLZI+zanKpZJP1LkHsZLEHRVwqJJO9O1NqpK9cShIIpIpqdIvQJIvXOgQ6ZJPFUQFIJLW0VBaLZI2SSrnOJMgXKNTnpMydqrc2pMfbq6a25M/Zswa4pNVfk/KC5Mp9Yl/NpMmm+UU+JOF2iAYTJR44EgEuJSqT/L7KpSIUSrK7JXRT4WD6JUt/roRuZUhseuM/5WUz0e+I5W+JmjQIZWCrzVTPpZoCMG71JaWoMu3E5YzCBfCMZZABjwSHpYfzIHV35a3B44M35aOoSf2Q5YlX2h1o5ZODXdJP5aklencypYmnEM/1ZcfNEsb3pcqCZt7NpdFyr3vxpdlxhjE+5fAfJOYw5chom4FO5jROogjn5ggr6MpZpg35cw6YJiW47PkyZgeINDEJ5ijEdn66piBLl91CJmWfXP46JmvIcO4y5nOAty+vJmWZD4izZqmvmPqMJrNjWXjrprNsXtgppou2Z8fxJoeFrVfsJrS3F9TRJpFAbhTI5o6AbhZNJvCfjalOpsgtkaRwpsn12V/SZtg5bZ1XZsmHcid2ZsnhzPmCZxfTjYv4JzE45yYo5xK67RVDZylTOL9KpyVMr5Ry5ynU/xobpyZzKMxxp0cV9fV/p0rF+VaZJ0csR+uxp1AZihrlp3U7K1U+Z2Sesp+Lp0t3U9rwp7JycPh+56Q/gbkK56ytjC3sZ4okUjpp55Hd5YN2p6iPrly3J4cYfSA6Z43pUICIJ7SuaAL3J/cbqTcU5+mvwuPvZ+Lojf06J8nvoIcUZ86G21lnKAqXHBGqKAp5sum2KCpfreCwqBbblOl3KCu3XfyFaAx2LnSr6Al078a8qCVOy0np6GNmOzGUqHPrzmX/KEhDUhXEqFdtlpaVqGGMs9uBKFS1ZAn/6E9CKRywKEgVhSNWqEjpl0hCaF24onVBKHQ6yA9N6LXwy+SFqJEtG3GqKLMCfJnD6Iptg9lwqLPGhQRKqJjd5O2xKIcLqLotaKOsKplyaIcl71sJ6N9U93ZoaNCYt3yV6OOuwg5UqNr82EjrKMfom1OIaNRxssO+aMpMgyF8aSmtG0IPaQ15shzL6QyCB2aBKQ7ySrDEaQm+UpG2KTfwlSmtKQgwaJhL6SRHNW5G6TPnngRL6S+77d3FKTCjfP9IqSPTPMFt6U6gBJW6aV6WKBxOaWTy8SgvqUhQ8r84aWoRVgQDabGUGcSDqZj+GvXF6Yvf/MmXqabwS9HG6aXPk5DH6ZU0qgf+6YuSrJbN6aOeuzQCKY6sCcd8qaOlDshDqYgG2plsqYqM3ux0qaQA7wa6qZMrj3s6qc8yJh/vqcgdANz86esRRi+tqcm2S3vz6cmxXj76qei4KNuzKfM4tbhoad+bBEoRaeykVKzIqeP+LPvyacdvsNwZ6djitgp7qeQ4k2GF6c9/ZoyK6e0lKb916e8zIMZqqjA8A5d9KicaSTXDKiLdjhE9qgnPT0T4KhhYklMMKg8pWARQ6gydWVzxqhWtlIAyqjfjGxu7qiXWH6CAqhpQxDTFamTf1y8tKkgEYs/mqmoXrTBw6m73Lqyqakodr3zo6mprPUyPKkpOB7FJqkovSg1IqkpAdzCFKlecH0aoalCLy46FqqVZ4fw/apWHJaOW6otE9/erKqvkwanTKoe36an1aohLcHDuKoqAvfk4aqsmmWvWapTNajvFao4FV3O0KogZ4fw/apk8qRlKapOIOdO6KpSeCMO4avUxTP5B6shC2gap6usYvirBKuOnRSatquH+idLIqsnmr+YKauQXD/a66tThX3zQ6uoCKleBqtBf9QdCauIUDR5A6wg6j80TayWjp2xAqwx4OB5PqzXoOIcNqxZ0RNN8ayk2yWM8qyK81NLxqyaTsGaDaw+1CTXDawpveQh4KyWBPQ49azWxjVrOq2svWAFva2qkK49G61N2L3aA6022b7iUK2o2e8UU61uWB5+T63avi7zGK2UTzshp62EhLMIrK3PX+fwka2W6esMJK1eCSiOPK1c6Fnxoa2jf8sU4a2XtM3mS62SYNyhFq0szt1/8q0yOvCDR60zOUy9m62aLXRNrK2RZUtBHa6BPU+JJ66Z8s+SSa5Awdd6Qq6ysCHMP66UEGn3U65PN244HK5kL6b8Dq5ML6b9Dq5MWbxuQa4gOTxN/K4adT5O4q6VTm8O6K7G/DCJ1K+UWWNXNK84n292rK9RKbDSAq8zF9NcGq+/AvwSQq+X4SfrLa83JHSpMK+aBpUgxK8d152Wj6/BV8HoKK8vOtPvY6+Lvy+zFq+Rjlyova95Hl/Bqa8oTHFqu69Q6nqaYq/UmadmJa8yNsT2Hq+og+4H/q8t2yfVo7CjvT1gt7BD7kNz0LCKTE3t2bAhSW0YxLA3gHA8DbAkCapGFrBiaa1upbChQsZG9LC3KC3aw7Cgs4b3urA3Vb/6NLC5csIN4rBJFwrBNrA/JSLG1rBmJSioIrArdDGo67Cf4jqOzbCkn0mb3bDfxYVqmbAj84VAY7AlGZVIwLAeH6KwurAtrAHwvrCZjWJLA7AsYWn9JLCsL5D1x7Cn/Jz097BYHKp01rAeXR9Y87GhEXmBsrEjiYMN/7E0LK7eQbEjnLDLj7GNrNTlMbGY5Vly+rEw/tNuAbGLLPenv7GYOiuFCLE1hF2FvrEyFmdg/rG23HYhrLGt/ISQuLEfUKb36rGXKAxusbIqYrX8K7Ixz+J3B7JnHzE7+7IdAFJr8rKYhM6e5rJIqQThwbJDR13SGbKelnn5DrJbft+MOrI0ORA2urOV+x4KS7N8hUad5LOcGlK+mLOa7I4cTrM/D6kt0LMu7/KEIbOd8C6fz7PH2T8cw7Ok3EjE0bMbdFLS1rNEEoKGtbMj4Kub4rMub9VPmLMvfD6tN7OjdlzJzbOQHWBsO7NeAWJgp7MgHcArBLM06c49xrMo3u8kwrOZavlq47Og8hX/ZrMxpEIU97O2qE1an7OBFdjcQ7PKbvgurbRaVRUG4rTP6R4MubT/b2CTobRAAG+3lrRVypxAyrQhaRgjMLQ0UV6X2LSxJo80TrRCAKtKU7RmzKxT5LQ2psdrmrSksM7GwLQojtoxK7Rae/Or7LTP4P/DCbRcwTJf+7Ujol3nKLWXfoHV3LVSMa6ruLWemcpuFbWe9srX97WfCubXQLWL8/DV/7Up8TX2VbWOfH1JCbXJtImvrrUh+MCOA7WIPNsTELUleyrnMrUzNSzbQ7UvxixH9rVTRoP6pLUh1smAPrXRnSGPRrZtF3mTCLYs/JgfyrYvz5m+SbZkEZy1ubYjGJ36zba5kqGbv7YgagiDIraiDVFAJrbMQrVltLbDbhIXSLYuWhx4ALYcsDQ4E7aloknh7rbBoFibkrZZOl1Yw7aJdpN4FrbKHKNgrLY7DuF+57YxH2bEq7YzS3X65bafwXna5rZHLph397Zm7OMqHLahu+eYU7b/NRHjOrdoMxlbnrc1bSBn3rdC5Ts2DbeRqqjNGbfUkBxRx7eYXxzqnrcsfSVmEreia1MMvrcg+HA1kLfQmn3+qLeMH4NZn7fQh6avobenWcwYyrc2cswNyLeqi9632bfW9O/IwbfPMR0DRrhjbEC4DbhCVUvE6bgmJmnj6riO7YBsDLiUfPX5tLiUH8U2uriYfdR1xLie7+d5JLhdge2wNbjEb/wACLhlUS3ZRLiRlznl9LiSBlzdwrg92qWZLLglht0P3Lhdg/wNP7gqJkW/HLklxkxN/7kxOYEcpLlUkak16LmYPKo6Jrmt2vJDjLlG3gWAWblAu0AWIbmEB1wdCLkyIbHczbnPqO3u9LmUyyiEzLmRBbqe3blO5PGK2bknPCgPIrks1080LblSPpiMQbk6dJMBz7rIoJdk8bq3Hcg4HbpgVu0gUbpO9/JQEbpkzjp2CLokxlR237p6urBaPLoxKyU/VbpblDw9/bpkn280NLqMnPS50bqTKPgT87qhLS+1H7s/sMN0ZbsoYsg/+bugSMmPp7skl9qXWbtGc92wK7ubs+QKo7tj4Pdm97vOkQO9o7tsUx5/NrtUfSaKRLssVCjv3rtcyZIB0btY1qupy7shPrClzrsi1rKsdLuLp9PPLrvoGOMHOLs+UeggRrsmJFSXu7skUrLCkbuceNg27rudOQyseryrWwwwQ7wrIRoovLwkLR1K7LwkhC3HtrxQMDGwOrysATFzDrxEZFlsPbzNu1/dELxAfm/R07zDOZqna7zCvBIGDbyS/T9VQbzeQoM0j7wm/4XROrxtxoymJ7xroJUyArw8OazoP7wrsbyw7bw6Ux1iDrxRiyO/wrx5AiY84bwnczHLEbw+9TaN87wfBVeqvLwbf4ncxrxH5YsGubwfS6Pqu7wqoN3uFryaz+tG7LwrMQs5C7ySVxoIDLwsjiaSALxsWC9yILxMLTKmILwlXlIUKbyip3HssLyavX7Hz7woM7Bg6LyO9OMP6LyMjfYbwrxcTfoSCbyd1iucR700bi2lDL0sMy9/Gb03RjRaXr010DhD7b0Yl2apc73GMrqG1b1a1LsOyb2fy85JwL1UE+jtVr1mVuvqW71UcOwvL71gRPD/0b0zHPyJPb0oCSjMIr0nBF3VBL0e5nvU/r2WsMl6NL3attdzUL09awpA1r0io2WqIL3Ms4X36L1YWqQoNb1R2zEG5L7TrE+yDL7BlF287L6MKn5Ipb4jHpoCib61g54Hwr4j1Kejbr42+6tS4r6GJdxu/r6RpAxvTr5DshXuA741qUWy3r4ajVwCq74niYD1pb5NcYllur678pjPr74+w6Z2w77ACbm77b41h8NKM76n3FbC+76T4WIqrr7Vo5Ulv75uK6Mf1b6gC7rjBb7I/ecI0b4t6eetGL6nsR+uxr86ESIOHL+ZSz2Dor9HvEL0Kb+YLkoWU7+HvlZqnr8nAFnOkb+mjGbPub9D/Jl2v79dhsF0pb9Ijwb1L78ktQdHrr8ybyVCRL+5gCtoH7+dqjOoDL8zrzeY7b8okD/Szb8g8V1NCL8uyYQ0KL+jaJZvxb8fjsGaHb8iD7ske780IMSLqL/G9cd7Nb9FW8jbGb8/k808Nr+wMdEs/r8q6u/ZQ7/anAV2pr8r2wawKb+JpReVDL+L8UIGzr+W+0m/578rEmw4Dr/Dy9GeGb+A9tHbGL+bSdXVzb8jMfs3yr8pDztyGr//b4wf+L8xRLR1Dr8qEjQ/+MBLOEaptMAwvFVSA8CvXHXzw8A9ELn54cBZHM2sN8Aj6daFbsAth+P8s8BFg/jx8sAj9vml4sDF3Ui9s8CO/k2D3MAj8Fah5MAjg6D5AsCaS+rKscBO1/lJIcBvNBQmvsDRhjt/DcAiAD/WHMBtpUwEK8CwBVX3ucAhkHjXLMBtRZ482MC+zLoiJcDCu7/vKsBZvPY3a8CCrfi80cCjWQBy98DVKwpOIcGQNCjK7sHVWEEBFcEhv3WzHME3bZnOx8EgIZs+uMEfeK/A5cFO0d3Z+MHXyu/5/8FYqAjKCsHIYi0e9cGEvEYQ5sGlpZyGE8E3Qah1CsFuktnILcG3Dt1wFcFSL+OhMcEn2u5HSsGYmgIT5cHYCBLOB8G6mS2pq8GeOUSIBsFE1FeexsGnOVzBBMGrH8pioMF5xM8UI8HI4DF2xMJUhTcf78IouFBK4MJlWleox8LUoVjdy8JIBGBUxcJz/nAkrsLUznJ1jcIfYbB54cI/T8DbAcI0bs1TaMKvudB+CsKnDx7q0cKVsjcSBMKpYmQ8JcKtbX7Bv8K0f5tNKsJWwOvDx8K73vH4PsK3APQ/0cIuWh2W5cJiniNQKcLNzigxXcLu2jRyTMIwEzVwAsK+gkhuA8KhS3jP+sJHcIHzt8Ijf69evMIrhPY83sKMH0I1FMIgfUPtU8IzAkWq0cIhk2FkScJN6mC/mMJv/GsgMsJEZ3eK38I1JNFsR8JYhu+bo8IvWi82FsNL0kfQEsOm5kyAvcNSBlS7yMMfo11Dr8MhFGx5/8Muf5/S+cNSkuI7DsNkIe17OMO97fxQ68Mu2UVuCsMykVHi2cMhN1Md28MtMWYHSsMzYm5MsMMmjXQzI8MzEZPUGMNi866B48OXROFw3MPTJ+wW0cM3zvyIAsNG+/+9osMqvQzLKsOf2h2YKcOh0yqZp8PXoDCr1cOUMT4fsMOgM2XfzMPCJ6Sjq8NF1dWHYMO2Kd0ptsNNZN3jUcNotOHU78OQGuX84MONFfBUPcMpQgNRNMQ3gBrcX8Q+Ez65N8SQ/mbIqMQrupj87MQ/Yqf6G8Q2irnUNMQvytRc2cTEItiPJ8Swk/ZiDcTPkPdERsRP2whsOsQjfh7cMcTOAkCh+8SsT1FFzsQp3X3BHMRpsI5EqcQl7444pMSH/sGlvsSXwt3mM8QnBfZvBcQmnAV0psRB8werRMQrrhXYZMRCUSW8U8RqkDh2L8SxO0ZX38Qt9k8TEcSyupeoScRGyqBTJsSuLKLa48QqHaSVy8QjYaYQwMQgEbrE+MRZyb1r2MSC//7GUcSsHjaJzcWqrUp6bcW6FWbEM8WOd54qG8V+Va6g3cWGLOHEQ8XPg/omEsWQqgBY58UtcSquqMXUKWGwNsWaIWZQY8V/4ZMT0cUl+pmwv8Ujc+drZcWgTDzdBcUnr2VR/sU8J269scXUaHLdqcXdL6/1E8Uyb8GH18WQUuWeIcXUZ+4vQsUoBu9dRsU7B/7+18UzmCa5xsWa0D5FJ8UwbmE628XRMGnNvcWqybycZsVcK9Q/IsUszdWY2MXXWQd1vsaTnSfvysaqGjpnBMYdoDse+cYfaFKY18bVQ2nkTMY1h6n728Yr2qxJ2MYirLvcvcYvu8k1IMaAJsxoxsafVs51XcY0md6JJsaFyu/5/8ZkH0UA9sYoe1x8W8anLmUQ/MZgk2tr7cYpwHQvy8aZknc4qsZp2YzIqsYqYJ0gGMaUkZ/FXcbRgKTqyMYyMNGc3MYrAPnDIcZD8wDi98aaCgMDN8Y46S2HR8Y2T1XV5cY6f3Y5p8aZh85P6cY8W9siMsbSMBSIBMeQAjue9ccYklHh2cdkGV229ceGzGLLysdfg3vUsscqt4niq8cjE6aw8ceXXalgPMdqD7x09Mc9FcDA+sdY/sn6BcdDEworVMeS3B9aHsc23B9aHsc2AiJWOMeh9ChyZcc1skCkHMdOGVRxuccbOXZvCsdTCXjZIMfY0KgTJceCS6vVrcdKm68Y9MdDT/FOScdK4jW0HsdCnU1Z2MfSak/9Rccw9VCn18cnFochx8cqUqd8wMdaD6lg28ctC8A3BscvTMFsDMeSk8Vup8cn9MXTw8eXh9V4J8dEHA32IsiajCn/3MglrzAdFchLbTRwDsg78z5Gpsibt0m+EshQIFD308iPPoiqr8gi9ZLatsiSz5MMXMjQPKv9uciOhrOq8MhhebgJNcg3NcOK2cjYE/YvR8ictAzqHciZDx1oJ8glpyrY3cglSUcTDsgZM02G2sgf7E3Cy8goB12IHsg0im8HrshljnHVq8jGJ4BoCcg/+oah9MitkoeUusif6JHETcjWGcl2VMipYc97AMhuKO/2Acgvmf/BI8jRexPN8MhTOCVpRsgpGEHC6sg38WFUWshVEacPz8iVAsDTF8iwOuAg0siLe+fNSMgmJTboFcgs40ld48hXjVUF/sjH1madBsi2SK4VkMjbNMRL88iRa9ASY8iBm9vfFMg9l+ZR5MghbxTLn8mRIhZW1skhZS/tFMmUpjGjFslBWF8FtckmIGT+1smO2mQ54MmkHIhGqcmbWZAa98nU5MDv1cmAqtHiKsmT1uFpDslMtebU9MlDQ+s9r8mcQevv/MksafI45cm7GPcQ4Mlz`,od=[[`Orion`,[[9,25,67,28,53,9,299,25],[53,56,6,67],[25,209,356,366],[209,762]]],[`Taurus`,[[26,293,385,341,257,12,171],[341,276,375],[145,293]]],[`Gemini`,[[46,808,165,148,231],[15,294,399,42],[808,400,15],[294,316,248]]],[`Auriga`,[[5,40,103,112,204,167,5]]],[`Canis Major`,[[0,45],[0,179,35,22,277,35,88],[0,780,590,559,780]]],[`Leo`,[[21,291,101,270,457,166],[101,95,62,242,21],[242,95]]],[`Virgo`,[[14,342,463,329,537],[342,255,138],[14,251,255]]],[`Boötes`,[[2,117,279,286,180,317,2],[2,110],[2,829]]],[`Saptarishi`,[[38,74,31,236,86,80,34,236]]],[`Cassiopeia`,[[73,66,90,109,253]]],[`Perseus`,[[384,158,33,174,150,541,140],[33,403,61,256]]],[`Pegasus`,[[91,84],[91,137],[91,259,297,82],[84,160],[84,283,492],[84,54,137]]],[`Andromeda`,[[54,225,55,72],[55,445,928]]],[`Aries`,[[105,48,337]]],[`Aquarius`,[[395,157,164,431,997,535],[164,615,377,526,230],[157,686]]],[`Cygnus`,[[18,64,466,189],[146,64,89,213]]],[`Lyra`,[[4,771,274,222,716,771]]],[`Aquila`,[[365,11,119,169,532],[11,250,271],[250,468,217]]],[`Sagittarius`,[[168,118,36,168],[118,135,208,51,239,100,36],[208,100],[208,118]]],[`Scorpius`,[[104,79,152],[79,153,13,136,75,188,333,240,39,181,83,24]]],[`Southern Cross`,[[19,23],[17,132]]]];function sd(){let e=Uint8Array.from(atob(ad),e=>e.charCodeAt(0)),t=new DataView(e.buffer);return Array.from({length:e.length/6},(n,r)=>{let i=t.getUint16(r*6,!0)/65535*2*Math.PI,a=t.getInt16(r*6+2,!0)/32767*(Math.PI/2);return{at:[Math.cos(a)*Math.cos(i),Math.cos(a)*Math.sin(i),Math.sin(a)],mag:e[r*6+4]/30-2,bv:e[r*6+5]/100-.5}})}var cd=`
uniform vec3 uCover;    // how high the noise must rise to be cloud: below 2 km, to 6 km, above
uniform vec2 uDrift;
uniform vec2 uWind;
float sfbm(vec2 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; a *= 0.5; }
  return s;
}
// Where a line of sight goes through each layer; the earth's curve keeps the far end finite.
vec2 through(vec3 d, float bend) { return d.xz / (max(d.y, 0.0) + bend); }
float lowHill(vec2 p) { return sfbm(p + (sfbm(p * 0.7 + 4.0) - 0.48) * 1.1); }
float midHill(vec2 p) { return sfbm(p + 40.0) * 0.72 + 0.28 * vnoise(p * 3.1 + sfbm(p) * 2.0); }
// High cloud is ice, combed out along the wind.
float highHill(vec2 p) {
  vec2 q = vec2(dot(p, uWind), dot(p, vec2(-uWind.y, uWind.x)));
  return sfbm(q * vec2(0.55, 2.0) + (vnoise(q * 0.8 + 11.0) - 0.5) * 2.2 + 80.0);
}
vec2 lowAt(vec3 d) { return through(d, 0.045) * 1.1 - uDrift; }
vec2 midAt(vec3 d) { return through(d, 0.06) * 1.7 - uDrift * 0.55; }
vec2 highAt(vec3 d) { return through(d, 0.09) * 0.95 - uDrift * 0.3; }
float cover(float hill, float at, float soft) { return smoothstep(at - soft, at + soft, hill); }
// Share of a star's light that comes through.
float clearAt(vec3 d) {
  return (1.0 - 0.99 * cover(lowHill(lowAt(d)), uCover.x, 0.05)) * (1.0 - 0.92 * cover(midHill(midAt(d)), uCover.y, 0.07)) * (1.0 - 0.6 * cover(highHill(highAt(d)), uCover.z, 0.12));
}
`,ld=`
uniform vec3 uMoonAt;
uniform vec3 uMoonGlow;
uniform vec3 uSunHigh[3];
uniform vec3 uSunDisc;
uniform float uDayOn;
${Oi}
${cd}
vec3 skyBase(vec3 d) {
  float h = max(d.y, 0.0);
  float west = 0.5 - 0.5 * d.z / max(length(d.xz), 1e-3);
  vec3 low = mix(vec3(0.034, 0.024, 0.072), vec3(0.120, 0.052, 0.128), west * west);
  vec3 mid = mix(vec3(0.018, 0.021, 0.064), vec3(0.036, 0.034, 0.112), west);
  vec3 top = vec3(0.0085, 0.0125, 0.042);
  vec3 c = mix(low, mid, smoothstep(0.0, 0.17, h));
  return mix(c, top, smoothstep(0.12, 0.62, h)) * uNight + daySky(d.xz, h);
}
// One layer of cloud laid over what is behind it. lit: how squarely its near side catches the light, 0–1.
vec3 lay(vec3 behind, vec3 d, float hill, float next, float at, float soft, float dense, vec3 sun, vec3 street, float km) {
  float a = cover(hill, at, soft);
  if (a < 0.004) return behind;
  float deep = smoothstep(at, at + 0.26, hill);
  float lit = clamp((hill - next) * 5.5 + 0.55, 0.0, 1.0);
  float ahead = max(dot(d, uSunAt), 0.0);
  // Day: thin edges glow, thick middles are grey underneath, and the rim near the sun shines
  vec3 c = sun * (mix(0.62, 0.20, deep) * mix(0.45, 1.15, lit) + pow(ahead, 14.0) * (1.0 - deep) * 1.1) + (uDayUp + uDayDown) * mix(0.62, 0.42, deep);
  // Night: the undersides hold violet and rose from the streets; moonlight rims them
  c += street * mix(0.35, 1.25, lit) * uNight + uMoonGlow * (mix(0.8, 0.25, deep) * mix(0.4, 1.0, lit) + 3.0 * pow(max(dot(d, uMoonAt), 0.0), 40.0) * (1.0 - deep));
  // Far cloud is seen through a great deal of air
  float away = exp(-km / (max(d.y, 0.0) + 0.02) / 46.0);
  return mix(behind, mix(behind, c, 0.25 + 0.75 * away), a * dense * smoothstep(0.0, 0.05, d.y));
}
vec3 skyAt(vec3 d) {
  float h = d.y;
  vec3 col = skyBase(d);
  // The moon, a little larger than life; its lit side faces the real sun
  float c = dot(d, uMoonAt);
  if (c > 0.98) {
    vec3 right = normalize(cross(uMoonAt, vec3(0.0, 1.0, 0.0)));
    vec3 up = cross(right, uMoonAt);
    vec2 q = vec2(dot(d, right), dot(d, up)) / 0.0128;
    float r2 = dot(q, q);
    vec3 n = vec3(q, sqrt(max(1.0 - r2, 0.0)));
    vec3 sun = vec3(dot(uSunAt, right), dot(uSunAt, up), -dot(uSunAt, uMoonAt));
    float disc = 1.0 - smoothstep(0.94, 1.03, r2);
    float seas = 0.72 + 0.28 * vnoise(q * 2.6 + 9.0) * vnoise(q * 5.3 + 2.0) * 1.8;
    float lit = pow(max(dot(n, sun), 0.0), 0.62);
    // Low down it reddens like the sun
    vec3 dim = exp(-vec3(0.012, 0.030, 0.075) / (max(uMoonAt.y, 0.0) + 0.035));
    vec3 m = vec3(1.0, 0.95, 0.86) * dim * (lit * 2.7 * seas + 0.02 * uNight);
    float full = 0.5 + 0.5 * dot(uSunAt, -uMoonAt);
    col += m * disc * mix(1.0, 0.45, uDayOn);
    col += vec3(0.85, 0.86, 1.0) * dim * exp(-max(sqrt(r2) - 0.9, 0.0) * mix(1.15, 0.42, full)) * (0.02 + 0.07 * full) * uNight;
  }
  // The sun
  float s = dot(d, uSunAt);
  if (s > 0.99 && h > -0.02) {
    float off = acos(min(s, 1.0)) / 0.0105;
    col += uSunDisc * (13.0 * (1.0 - smoothstep(0.92, 1.05, off)) + 0.35 * exp(-off * 0.42)) * smoothstep(-0.004, 0.004, h);
  }
  if (h > 0.0) {
    vec2 to = normalize(uSunAt.xz + vec2(1e-4, 0.0));
    vec2 look = uDayOn > 0.5 ? to * 0.13 : vec2(0.05, 0.16);
    if (uCover.z < 2.0) {
      vec2 p = highAt(d);
      float n = highHill(p);
      col = lay(col, d, n, n, uCover.z, 0.12, 0.62, uSunHigh[2], vec3(0.030, 0.028, 0.062), 9.0);
    }
    if (uCover.y < 2.0) {
      vec2 p = midAt(d);
      float n = midHill(p);
      col = lay(col, d, n, midHill(p + look), uCover.y, 0.07, 0.94, uSunHigh[1], vec3(0.052, 0.040, 0.095), 4.0);
    }
    if (uCover.x < 2.0) {
      vec2 p = lowAt(d);
      float n = lowHill(p);
      vec3 street = mix(vec3(0.155, 0.075, 0.20), vec3(0.055, 0.050, 0.130), smoothstep(0.05, 0.5, h)) * mix(0.6, 1.0, uGlow);
      col = lay(col, d, n, lowHill(p + look), uCover.x, 0.055, 0.985, uSunHigh[0], street, 1.3);
    }
  }
  col += uCyan * uCascade * exp(-abs(h) * 12.0) * 0.06;
  return col;
}
`,ud={uMoonAt:{value:new T(0,-1,0)},uMoonGlow:{value:new w(0,0,0)},uSunHigh:{value:[new w(0,0,0),new w(0,0,0),new w(0,0,0)]},uSunDisc:{value:new w(0,0,0)},uDayOn:{value:0},uCover:{value:new T(9,9,9)},uDrift:{value:new Me},uWind:{value:new Me(1,0)},uSeen:{value:4.9},uFigures:{value:0},uStarTurn:{value:new ne}},dd=()=>new O({side:1,depthWrite:!1,uniforms:{...G,...ud},vertexShader:`
        varying vec3 vDir;
        void main() {
          vDir = position;
          vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0);
          gl_Position = p.xyww;
        }
      `,fragmentShader:`
        varying vec3 vDir;
        ${K}
        ${ld}
        void main() {
          vec3 d = normalize(vDir);
          vec3 c = skyAt(d);
          c = airInline(c, cameraPosition + d * 4200.0, cameraPosition);
          gl_FragColor = vec4(c, 1.0);
        }
      `}),fd=6,pd=()=>new O({transparent:!0,depthWrite:!1,blending:2,uniforms:{...G,...ud},vertexShader:`
      attribute vec4 aStar; // brightness (magnitude), colour index, seed, 1: already in the scene's axes
      varying vec3 vCol;
      ${K}
      ${cd}
      uniform mat3 uStarTurn;
      uniform vec3 uMoonAt;
      uniform float uSeen;
      uniform float uFigures;
      void main() {
        vec3 d = normalize(aStar.w > 0.5 ? position : uStarTurn * position);
        // Eyes that look up get used to the dark: more stars, and brighter
        float faintest = uSeen + 0.9 * uFigures;
        float seen = smoothstep(faintest + 0.25, faintest - 0.7, aStar.x) * smoothstep(0.004, 0.10, d.y) * exp(-0.055 / (d.y + 0.05)) * step(dot(d, uMoonAt), 0.99990);
        if (seen < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vCol = vec3(0.0); return; }
        seen *= clearAt(d);
        // Steady planets, twinkling stars, more so low in the sky
        float shake = aStar.w > 0.5 ? 0.0 : mix(0.34, 0.12, smoothstep(0.1, 0.8, d.y));
        float tw = 1.0 + shake * sin(uTime * (3.0 + 5.0 * aStar.z) + aStar.z * 91.0) * sin(uTime * 1.7 + aStar.z * 37.0);
        float power = 1.15 * pow(10.0, -0.30 * (aStar.x - 1.0));
        vec3 blue = vec3(0.66, 0.78, 1.0), gold = vec3(1.0, 0.72, 0.44);
        power *= 1.0 + 3.0 * uFigures;
        vCol = mix(blue, mix(vec3(1.0, 0.97, 0.94), gold, smoothstep(0.45, 1.7, aStar.y)), smoothstep(-0.25, 0.45, aStar.y)) * seen * tw * power;
        vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(d, 1.0);
        gl_Position = p.xyww;
        gl_PointSize = 3.0 + 2.2 * clamp(2.0 - aStar.x, 0.0, 3.4) * 0.6 + uFigures;
      }
    `,fragmentShader:`
      varying vec3 vCol;
      void main() {
        vec2 q = gl_PointCoord * 2.0 - 1.0;
        float r = dot(q, q);
        gl_FragColor = vec4(vCol * max(exp(-r * 3.6) - 0.027, 0.0) * 1.3, 1.0);
      }
    `}),md=()=>new O({transparent:!0,depthWrite:!1,blending:2,uniforms:{...G,...ud},vertexShader:`
      varying float vUp;
      uniform mat3 uStarTurn;
      void main() {
        vec3 d = normalize(uStarTurn * position);
        vUp = d.y;
        vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(d, 1.0);
        gl_Position = p.xyww;
      }
    `,fragmentShader:`
      varying float vUp;
      uniform float uFigures;
      uniform float uNight;
      void main() { gl_FragColor = vec4(vec3(0.16, 0.24, 0.42) * uFigures * mix(3.2, 1.0, uNight) * smoothstep(0.02, 0.14, vUp), 1.0); }
    `});function hd(){let e=(0,j.useMemo)(()=>{let e=new Ie;e.name=`sky`;let t=new b(new ee(10,3),dd()),n=sd(),r=n.length+fd,i=new Float32Array(r*3),a=new Float32Array(r*4);n.forEach((e,t)=>{i.set(e.at,t*3),a.set([e.mag,e.bv,t*.618034%1,0],t*4)});for(let e=n.length;e<r;e++)a.set([99,.6,0,1],e*4);let o=new oe;o.setAttribute(`position`,new k(i,3)),o.setAttribute(`aStar`,new k(a,4));let s=new ce(o,pd()),c=[];for(let[,e]of od)for(let t of e)for(let e=1;e<t.length;e++)c.push(...n[t[e-1]].at,...n[t[e]].at);let l=new oe;l.setAttribute(`position`,new g(c,3));let u=new h(l,md());e.add(t,s,u);for(let[e,n]of[[t,10],[s,11],[u,12]])e.frustumCulled=!1,e.renderOrder=n;return t.layers.enable(2),s.layers.enable(2),{root:e,dome:t,stars:s,figures:u,first:n.length,at:o.getAttribute(`position`),star:o.getAttribute(`aStar`),ms:0}},[]);return(0,j.useEffect)(()=>()=>{for(let t of[e.dome,e.stars,e.figures])t.geometry.dispose(),t.material.dispose()},[e]),ye(()=>{let{ms:t}=bs;if(e.stars.visible=ud.uSeen.value>-5,e.figures.visible=ud.uFigures.value>.01,!e.stars.visible)return;let n=bs.station?Nn(bs.station,t):null,r=!!n&&n.sunlit&&n.alt>0;if(Math.abs(t-e.ms)<5e3&&!r&&e.star.getX(e.first+fd-1)>90)return;e.ms=t,ud.uStarTurn.value.set(...hn(t)),bs.planets.forEach((t,n)=>{e.at.setXYZ(e.first+n,...t.dir),e.star.setX(e.first+n,t.mag)});let i=e.first+fd-1;r&&e.at.setXYZ(i,...n.dir),e.star.setX(i,r?-3.4+5*Math.log10(Math.max(n.km,420)/500):99),e.at.needsUpdate=e.star.needsUpdate=!0}),(0,q.jsx)(`primitive`,{object:e.root})}var gd={photo:0},_d={street:.0016,everywhere:3e-4},vd=[.05,.064,.098],yd=(e,t,n=1)=>e.setRGB(t[0]*n,t[1]*n,t[2]*n),bd=e=>.2126*e[0]+.7152*e[1]+.0722*e[2];function xd(e,t=.484,n=.124){if(e<.015)return 9;let r=Math.min(.995,e),i=Math.sqrt(-2*Math.log(Math.min(r,1-r))),a=i-(2.30753+.27061*i)/(1+.99229*i+.04481*i*i);return t+n*(r<.5?a:-a)}function Sd(){let e=(0,j.useMemo)(()=>{let e=new Uint16Array(5280),t=new n(e,33,40,Oe,i);return t.minFilter=t.magFilter=we,{half:e,map:t,air:null,day:null,drift:new Me,haze:0,late:0,seen:null,date:0}},[]);return(0,j.useEffect)(()=>{Ms(),G.uSkyMap.value=e.map,Rr.needs(Promise.race([js(),new Promise(e=>setTimeout(e,2500))]));let t=window.setInterval(()=>void js(),6e4);return()=>window.clearInterval(t)},[e]),(0,j.useEffect)(()=>()=>e.map.dispose(),[e]),ye((t,n)=>{let r=Math.min(n,.1);Os(r);let i=bs,a=i.weather;(!e.air||Math.abs(e.air.haze-i.haze)>.25)&&(e.air=new ed(i.haze));let o=e.day?Math.abs(e.day.sunAlt-i.sun.alt):99;if(e.late-=r,i.sun.alt>-18&&e.late<0&&(o>(Math.abs(i.sun.alt)<8?.06:.2)||e.haze!==e.air.haze)){e.late=.05,e.day=id(e.air,i.sun.alt);for(let t=0;t<e.half.length;t++)e.half[t]=ge.toHalfFloat(Math.min(e.day.sky[t],900));e.map.needsUpdate=!0,e.haze=e.air.haze}let s=e.day,c=s?F(-17.5,-12,i.sun.alt):0,l=1-(1-a.low)*(1-.85*a.mid)*(1-.25*a.high),u=1-(1-a.low)*(1-.7*a.mid),d=1-.94*F(.45,1,l),f=(a.from+180)*Math.PI/180;e.drift.x+=Math.cos(f)*(a.wind+.6)*r*.0011,e.drift.y+=Math.sin(f)*(a.wind+.6)*r*.0011,ud.uDrift.value.copy(e.drift),ud.uCover.value.set(xd(a.low),xd(a.mid,.49,.107),xd(a.high,.486,.123)),ud.uWind.value.set(Math.cos(f),Math.sin(f)),W.uNight.value=i.night,W.uSunAt.value.set(...i.sun.dir);let p=Math.hypot(i.sun.dir[0],i.sun.dir[2])||1;W.uSunFlat.value.set(i.sun.dir[0]/p,i.sun.dir[2]/p),ud.uMoonAt.value.set(...i.moon.dir);let m=W.uKeyCol.value,h=i.sun.alt>-1.2,g=h?i.sun:i.moon;if(W.uKeyAt.value.set(g.dir[0],Math.max(g.dir[1],.022),g.dir[2]).normalize(),h&&s?yd(m,s.sun,d):yd(m,vd,i.moon.lit**1.4*F(1,14,i.moon.alt)*(1-F(-12,-7,i.sun.alt))*d),yd(ud.uMoonGlow.value,vd,h?0:1.6*i.moon.lit**1.4*F(-2,10,i.moon.alt)*(1-F(-12,-7,i.sun.alt))),s){let e=F(.5,1,l),t=(e,t)=>{let[r,a,o]=n(e,t),s=bd([r,a,o]),c=.62*F(2,20,i.sun.alt);return[r+(s*.98-r)*c,a+(s-a)*c,o+(s*1.08-o)*c]},n=(t,n)=>{let r=bd(t)+bd(s.sun)*.1;return[(t[0]+(r*.98-t[0])*e)*n,(t[1]+(r-t[1])*e)*n,(t[2]+(r*1.06-t[2])*e)*n]};yd(G.uDayUp.value,t(s.up,c)),yd(G.uDayDown.value,s.down,c*(1-.6*e)),yd(G.uDayToward.value,n(s.toward,c)),yd(G.uDaySide.value,t(s.side,c)),yd(G.uDayAway.value,t(s.away,c));let r=1-F(-1,7,i.sun.alt),a=[s.toward,s.side,s.away];s.near.forEach((e,t)=>{let[o,l,u]=nd(n(e.map((e,n)=>e+((a[t][n]+s.up[n])*.55-e)*.8*r),c)),d=bd([o,l,u]),f=.32*F(8,24,i.sun.alt);yd(W.uDayNear.value[t],[o+(d*1.03-o)*f,l+(d*1-l)*f,u+(d*.98-u)*f])}),s.sunHigh.forEach((e,t)=>yd(ud.uSunHigh.value[t],e,c)),ud.uSunDisc.value.setRGB(...s.sun.map(e=>e*d))}ud.uDayOn.value=c,G.uCloudShade.value.set(h?3.4*u*(1-u)*F(.02,.2,u)*(u>.5?1:F(0,.35,u)):0,e.drift.x*.8,e.drift.y*.8),ud.uSeen.value=4.9-9*F(-13,-3,i.sun.alt)-.9*i.moon.lit*F(0,30,i.moon.alt);let _=F(.7,1,a.humid),v=1-i.night;W.uAir.value.x=_d.street*(1-.74*v)*(1+.5*_)+.006*a.fog+.0012*Math.min(1,a.rain/3),W.uAir.value.y=130-30*a.fog,W.uAir.value.z=_d.everywhere*(1-.5*v)*(.8+.14*i.haze)+9e-4*a.fog;let y=I.ignition,b=.25+.75*y;W.uGlow.value=b*(.02+.98*i.lamps)+I.cascade*.35,G.uMains.value=y,G.uIgnite.value=y*(.35+.65*i.lamps),G.uAwake.value=i.awake,G.uWet.value=i.wet,G.uBustle.value=i.bustle,G.uStalls.value=i.stalls;let x=Math.min(1.6,a.wind/7)*(.8+.2*Math.sin(G.uTime.value*.7)+.15*Math.sin(G.uTime.value*1.9));if(G.uBreeze.value.set(Math.cos(f)*x,Math.sin(f)*x),Math.abs(i.ms-e.date)>6e5){e.date=i.ms;let t=as(i.ms);G.uLeaf.value.setRGB(...t.leaf),G.uBloom.value.set(...t.bloom,t.share),G.uTricolour.value=+!!us(i.ms)}G.uRain.value=F(.05,1.5,a.rain),G.uEnvGain.value=1-.6*i.night*(1-y),Wi.min=.55+(.075-.55)*F(0,.9,v),Wi.day=F(-7,3,i.sun.alt);let S=[e.air.haze,bd([G.uDayUp.value.r,G.uDayUp.value.g,G.uDayUp.value.b])+.02,m.r+.05,m.b+.05,i.lamps+.3,l+.4,i.wet+1,W.uKeyAt.value.x+3,W.uKeyAt.value.z+3],{seen:C}=e;(!C||S.some((e,t)=>Math.abs(e-C[t])>.09*C[t]))&&(e.seen=S,gd.photo++)},-2),null}var Cd=(e,t,n,r,i,a,o)=>({x:e,y:t,z:n,r:r.r*i,g:r.g*i,b:r.b*i,reach:a,soft:o});function wd(e){let t=[],n=[L.cyan,L.magenta,L.violet,L.blue];for(let r of e.signs){let e=new T(Math.sin(r.rotY),0,Math.cos(r.rotY)).multiplyScalar(8);t.push(Cd(r.position.x+e.x,r.position.y,r.position.z+e.z,n[r.color],Math.min(r.w*r.h,420)*2.6,170,10))}for(let e=-3;e<=3;e++)t.push(Cd(B.position.x+e*42,B.position.y+34,B.position.z+16,L.ice,1900,330,26));Jn.forEach((e,n)=>{for(let r of[60,160,260,340])t.push(Cd(e.x,r,e.z,Vn[n],1500,260,34))});for(let e=40;e<700;e+=70)t.push(Cd(z.center.x,e,z.center.z,L.cyan,1500,260,40));let r=[new w(.78,.9,1.1),new w(1.15,.72,.4),new w(.4,.95,1.05),new w(1,.42,.72),new w(.95,.86,.78)],i=gt(808);for(let e=-11;e<=11;e++)for(let n=-24;n<=3;n++){let a=i(),o=e===0;t.push(Cd(e*$n.step,5,n*$n.step,r[o?n&1?0:1:Math.floor(i()*5)],o?1500:420+900*a,o?120:104,26))}for(let n of e.screens){let e=ol(n),r=[Math.sin(n.rotY),Math.cos(n.rotY)],i=n.w+(n.wrap?.length??0);for(let a of[-.3,.3])t.push(Cd(n.position.x+r[0]*14+r[1]*a*n.w,n.position.y+n.h/2,n.position.z+r[1]*14-r[0]*a*n.w,e,i*n.h*.42,190,16))}return e.partnerRoofs.forEach(({position:e,rotY:n,tone:r})=>t.push(Cd(e.x+Math.sin(n)*12,e.y,e.z+Math.cos(n)*12,r,2200,170,18))),t}function Td({layout:e,quality:t}){let n=pe(e=>e.gl),r=pe(e=>e.scene),[a]=(0,j.useState)(t.isMobile||t.tier===`low`);(0,j.useEffect)(()=>{let e=ri(n,a);return Rr.needs(e.done),()=>e.dispose()},[n,a]);let o=(0,j.useMemo)(()=>Ir(wd(e)),[e]);(0,j.useEffect)(()=>(W.uVol.value=o,()=>o.dispose()),[o]);let s=(0,j.useMemo)(()=>{let[e,t]=[0,1].map(()=>new de(a?128:256,{type:i,generateMipmaps:!0,minFilter:m,magFilter:we})),n=new l(2,5200,e);return n.position.set(30,118,-250),{rt:e,next:t,cam:n,of:0,side:-1,wait:0}},[a]);(0,j.useEffect)(()=>()=>{s.rt.dispose(),s.next.dispose()},[s]);let c=(0,j.useRef)(0);(0,j.useEffect)(()=>{c.current=0,s.side=-1,G.uEnvOn.value=0},[s,e]);let u=e=>{let t=[G.uIgnite.value,W.uGlow.value,G.uMains.value,G.uEnvGain.value,W.uAir.value.w];G.uIgnite.value=.35+.65*bs.lamps,W.uGlow.value=.02+.98*bs.lamps,G.uMains.value=G.uEnvGain.value=W.uAir.value.w=1;let i=n.toneMapping,a=n.getRenderTarget();n.toneMapping=0,s.cam.children.length&&s.cam.coordinateSystem===n.coordinateSystem||(s.cam.coordinateSystem=n.coordinateSystem,s.cam.updateCoordinateSystem()),s.cam.updateMatrixWorld();for(let t of e)s.next.texture.generateMipmaps=t===5,n.setRenderTarget(s.next,t),n.clear(),n.render(r,s.cam.children[t]);n.setRenderTarget(a),n.toneMapping=i,[G.uIgnite.value,W.uGlow.value,G.uMains.value,G.uEnvGain.value,W.uAir.value.w]=t,e.includes(5)&&([s.rt,s.next]=[s.next,s.rt],G.uEnv.value=s.rt.texture,G.uEnvOn.value=1)};return ye((e,t)=>{G.uTime.value+=t,W.uAirTime.value=G.uTime.value,Rr.ready&&(c.current++,s.wait-=t,c.current===2?(s.of=gd.photo,u([0,1,2,3,4,5]),s.wait=1.5):s.side>=0?(u([s.side++]),s.side>5&&(s.side=-1,s.wait=1.2)):c.current>2&&gd.photo!==s.of&&s.wait<0&&(s.of=gd.photo,s.side=0));let n=bs.ms/1e3%3600-2160,r=n>0&&n<13?Math.min(n/4,1,(13-n)/4)*bs.lamps:0;G.uCascade.value=Math.max(I.cascade,r),G.uDistrict.value=H.districtTarget,G.uDistrictAmt.value=H.districtAmt},-1),null}var Ed=150,Dd=4,Od={uMany:{value:0},uLanterns:{value:0},uBirds:{value:0},uSoar:{value:0},uShow:{value:-1},uClear:{value:1},uAround:{value:new T},uDot:{value:3}},kd=()=>({...G,...Od}),Ad=`
attribute vec4 aRoof; // where the string is held, its length
attribute vec4 aKite; // seed, size, order, colour
uniform float uMany;
uniform float uClear;
// In the opening view nothing flies across the partners' signs.
float clearOf(vec3 at) {
  if (uClear < 0.5) return 1.0;
  vec4 c = projectionMatrix * viewMatrix * vec4(at, 1.0);
  vec2 p = c.xy / max(c.w, 0.1);
  p.x *= projectionMatrix[1][1] / projectionMatrix[0][0] / 1.7778;
  vec2 a = abs(p - vec2(-0.728, 0.365)) - vec2(0.135, 0.12), b = abs(p - vec2(0.745, 0.42)) - vec2(0.14, 0.12);
  return smoothstep(0.0, 0.05, min(max(a.x, a.y), max(b.x, b.y)));
}
vec3 kiteAt(float t) {
  float s = aKite.x * 61.0, L = aRoof.w;
  vec2 wind = uBreeze + vec2(0.02, 0.06);
  float blow = length(wind);
  float lie = 0.55 + 0.35 * exp(-blow * 1.4); // steep in a good wind, low in a weak one
  vec3 p = aRoof.xyz + L * vec3(wind / blow * lie, sqrt(1.0 - lie * lie)).xzy;
  float dive = pow(max(sin(t * 0.11 + s), 0.0), 24.0);
  p += L * vec3(sin(t * 0.42 + s) * 0.05 + sin(t * 1.3 + s * 2.0) * 0.012, sin(t * 0.61 + s * 1.7) * 0.035 - dive * 0.16, sin(t * 0.33 + s * 2.3) * 0.05);
  return p;
}
`;function jd(e){let t=gt(1501),n=e.towers.filter(e=>e.x>-430&&e.x<300&&e.z>-640&&e.z<-14&&e.h<130&&e.h>14),r=[],i=[];for(let e=0;e<Ed&&n.length;e++){let a=n.filter(e=>e.z>-230&&e.x>-190&&e.x<90),o=e%3==0&&a.length?a:n,s=o[Math.floor(t()*o.length)],c=Math.hypot(s.x-Un.x,s.z-Un.z),l=Math.max(36,Math.min(230,(Un.y+c*(.03+.31*t())-s.h)/.72));r.push(s.x+(t()-.5)*s.w*.7,s.h+1.2,s.z+(t()-.5)*s.d*.7,l),i.push(t(),1.7+t()*.8+c/120,(e+.5)/Ed,Math.floor(t()*6))}let a=(e,t=1)=>{let[n,a,o]=[[],[],[]];for(let e=0;e<r.length/4;e++)for(let s=0;s<t;s++)n.push(...r.slice(e*4,e*4+4)),a.push(...i.slice(e*4,e*4+4)),o.push(s);return e.setAttribute(`aRoof`,new f(new Float32Array(n),4)),e.setAttribute(`aKite`,new f(new Float32Array(a),4)),t>1&&e.setAttribute(`aLamp`,new f(new Float32Array(o),1)),e.instanceCount=o.length,e},o=new E;o.setAttribute(`position`,new g([0,.52,0,-.5,.05,-.09,0,-.5,0,0,.52,0,0,-.5,0,.5,.05,-.09,0,-.46,0,-.12,-.66,0,.12,-.66,0],3)),a(o);let s=new b(o,new O({side:2,uniforms:kd(),vertexShader:`
        uniform float uTime; uniform vec2 uBreeze;
        ${Ad}
        varying vec3 vWP; varying vec3 vN; varying vec2 vP; flat varying float vTone; flat varying float vHalf;
        void main() {
          vec3 at = kiteAt(uTime), hand = normalize(at - aRoof.xyz);
          vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), hand)), up = cross(hand, side);
          float a = sin(uTime * 1.1 + aKite.x * 40.0) * 0.35 + sin(uTime * 0.31 + aKite.x * 90.0) * 0.4;
          vec3 r = side * cos(a) + up * sin(a), q = up * cos(a) - side * sin(a);
          float size = aKite.y * step(aKite.z, uMany) * clearOf(at);
          vWP = at + (r * position.x + q * position.y + hand * position.z) * size;
          vN = hand; vP = position.xy; vTone = aKite.w; vHalf = sign(position.x + 1e-4);
          gl_Position = projectionMatrix * viewMatrix * vec4(vWP, 1.0);
        }`,fragmentShader:`
        ${K}
        varying vec3 vWP; varying vec3 vN; varying vec2 vP; flat varying float vTone; flat varying float vHalf;
        vec3 dye(float i) {
          return i < 0.5 ? vec3(0.80, 0.03, 0.06) : i < 1.5 ? vec3(0.95, 0.42, 0.01) : i < 2.5 ? vec3(0.02, 0.42, 0.24) : i < 3.5 ? vec3(0.04, 0.10, 0.62) : i < 4.5 ? vec3(0.86, 0.05, 0.36) : vec3(0.90, 0.70, 0.04);
        }
        void main() {
          float split = mod(vTone, 3.0);
          float other = split < 0.5 ? step(0.0, vP.x) : split < 1.5 ? step(vP.y, 0.05) : step(abs(vP.x) + abs(vP.y - 0.05), 0.22);
          vec3 alb = mix(dye(vTone), dye(mod(vTone + 2.0, 6.0)), other);
          if (vP.y < -0.5) alb = dye(mod(vTone + 4.0, 6.0));
          vec3 n = dot(vN, cameraPosition - vWP) < 0.0 ? -vN : vN;
          // Thin paper: whatever light falls on one side glows through on the other
          vec3 E = cityLamps(vWP, n) + skyLight(vWP, n) * 0.6 + skyLight(vWP, -n) * 0.4 + uKeyCol * abs(dot(vN, uKeyAt)) * 0.8;
          gl_FragColor = vec4(airInline(alb * E, vWP, cameraPosition), 1.0);
        }`})),c=new E;c.setAttribute(`position`,new g(Array.from({length:28},(e,t)=>[Math.ceil(t/2)/14,0,0]).flat(),3)),a(c);let l=new h(c,new O({transparent:!0,depthWrite:!1,uniforms:kd(),vertexShader:`
        uniform float uTime; uniform vec2 uBreeze;
        ${Ad}
        varying vec3 vWP; varying float vA;
        void main() {
          float t = position.x;
          vWP = mix(kiteAt(uTime), aRoof.xyz, t) - vec3(0.0, aRoof.w * 0.16 * t * (1.0 - t), 0.0);
          vec4 v = viewMatrix * vec4(vWP, 1.0);
          vA = step(aKite.z, uMany) * 0.55 * exp(v.z / 130.0);
          gl_Position = vA < 0.01 ? vec4(2.0) : projectionMatrix * v;
        }`,fragmentShader:`
        ${K}
        varying vec3 vWP; varying float vA;
        void main() { gl_FragColor = vec4(airInline(vec3(0.7) * (cityLamps(vWP, vec3(0.0, 1.0, 0.0)) + skyLight(vWP, vec3(0.0, 1.0, 0.0))), vWP, cameraPosition), vA); }`})),u=new E,d=new Ee(1,1);return u.index=d.index,u.setAttribute(`position`,d.getAttribute(`position`)),u.setAttribute(`uv`,d.getAttribute(`uv`)),a(u,Dd),[s,l,new b(u,new O({uniforms:kd(),vertexShader:`
        uniform float uTime; uniform vec2 uBreeze; uniform float uLanterns;
        ${Ad}
        attribute float aLamp;
        varying vec3 vWP; varying vec2 vUv; varying float vF;
        void main() {
          float t = 0.07 + aLamp * 0.075;
          vWP = mix(kiteAt(uTime), aRoof.xyz, t) - vec3(0.0, aRoof.w * 0.16 * t * (1.0 - t) + 0.4, 0.0);
          vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), cameraPosition - vWP));
          float on = uLanterns * step(aKite.z, uMany) * step(0.35, fract(aKite.x * 7.7)) * step(0.5, clearOf(vWP));
          vWP += (side * position.x * 0.62 + vec3(0.0, position.y * 0.8, 0.0)) * on;
          vUv = uv; vF = 0.8 + 0.2 * sin(uTime * 7.0 + aKite.x * 80.0 + aLamp * 2.0);
          gl_Position = on > 0.01 ? projectionMatrix * viewMatrix * vec4(vWP, 1.0) : vec4(2.0);
        }`,fragmentShader:`
        ${K}
        varying vec3 vWP; varying vec2 vUv; varying float vF;
        void main() {
          vec2 p = vUv - 0.5;
          if (abs(p.x) > 0.36 + 0.12 * p.y) discard;
          vec3 c = mix(vec3(4.6, 1.5, 0.28), vec3(9.0, 4.6, 1.3), exp(-dot(p + vec2(0.0, 0.18), p + vec2(0.0, 0.18)) * 22.0)) * vF;
          gl_FragColor = vec4(airInline(c, vWP, cameraPosition), 1.0);
        }`}))]}function Md(){let e=gt(77),t=new E;t.setAttribute(`position`,new g([0,0,.42,.05,0,0,0,0,-.5,0,0,.42,0,0,-.5,-.05,0,0,...[1,-1].flatMap(e=>[.02*e,0,.3,.5*e,0,.24,.02*e,0,-.26,.5*e,0,.24,.5*e,0,-.2,.02*e,0,-.26,.5*e,0,.24,1.05*e,0,-.2,.5*e,0,-.2])],3));let n=[],r=[];for(let t=0;t<4;t++){let i=t===1?22:13;for(let a=0;a<i;a++){let i=Math.ceil(a/2)*(a%2?1:-1);n.push(i*3.4+(e()-.5)*2.2,(e()-.5)*3.4,-Math.abs(i)*2.9+(e()-.5)*3,t),r.push(e(),t===1?2.1:3,0,0)}}for(let t=0;t<7;t++)n.push(-250+e()*380,112+e()*70,-90-e()*260,9),r.push(e(),3.4,26+e()*46,0);return t.setAttribute(`aAt`,new f(new Float32Array(n),4)),t.setAttribute(`aHow`,new f(new Float32Array(r),4)),t.instanceCount=n.length/4,new b(t,new O({side:2,uniforms:kd(),vertexShader:`
        attribute vec4 aAt; attribute vec4 aHow;
        uniform float uTime; uniform float uBirds; uniform float uSoar;
        varying vec3 vWP; flat varying float vGreen;
        void main() {
          float s = aHow.x, f = aAt.w, flap, size = aHow.y;
          vec3 at, dir;
          if (f > 8.0) {
            // A black kite circling on warm air, wings still
            float a = uTime * (0.16 + 0.05 * s) + s * 6.28;
            at = aAt.xyz + vec3(cos(a) * aHow.z, sin(uTime * 0.07 + s * 9.0) * 14.0, sin(a) * aHow.z);
            dir = vec3(-sin(a), 0.0, cos(a));
            flap = 0.16 + 0.05 * sin(uTime * 0.9 + s * 20.0);
            size *= step(s, uSoar);
          } else {
            // Flocks crossing the city, one after another
            float t = fract(uTime / 82.0 + f * 0.27 + 0.36);
            float way = f * 1.1 + 0.4;
            dir = normalize(vec3(cos(way) * (mod(f, 2.0) < 0.5 ? 1.0 : -1.0), 0.02, -0.35 * sin(way)));
            vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), dir));
            at = vec3(-50.0, 109.0 + f * 17.0, -130.0 - f * 55.0) + dir * (t - 0.5) * 860.0 + side * (aAt.x + sin(uTime * 0.4 + s * 8.0) * 0.8) + dir * aAt.z + vec3(0.0, aAt.y + sin(uTime * 0.7 + f) * 3.0, 0.0);
            flap = sin(uTime * (f == 1.0 ? 15.0 : 8.5) + s * 6.28 + aAt.z * 0.4) * 0.6 + 0.3;
            size *= step(fract(s * 5.3 + f * 0.37), uBirds);
          }
          vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), dir) + vec3(0.0, f > 8.0 ? -0.42 : 0.22 * sin(uTime * 0.5 + f * 2.0), 0.0)), up = cross(dir, side);
          float x = abs(position.x), bend = x > 0.5 ? 0.5 * flap + (x - 0.5) * flap * 0.35 : x * flap;
          vWP = at + (side * position.x + up * bend + dir * position.z) * size;
          vGreen = f == 1.0 ? 1.0 : 0.0;
          gl_Position = size > 0.0 ? projectionMatrix * viewMatrix * vec4(vWP, 1.0) : vec4(2.0);
        }`,fragmentShader:`
        ${K}
        varying vec3 vWP; flat varying float vGreen;
        void main() {
          vec3 alb = mix(vec3(0.045, 0.036, 0.03), vec3(0.06, 0.26, 0.04), vGreen);
          gl_FragColor = vec4(airInline(alb * (cityLamps(vWP, vec3(0.0, -1.0, 0.0)) + uDaySide + uKeyCol * 0.3), vWP, cameraPosition), 1.0);
        }`}))}function Nd(){let e=gt(2027),t=[],n=[];for(let r=0;r<12;r++)for(let i=0;i<190;i++){let i=e()*2-1,a=e()*Math.PI*2,o=Math.sqrt(1-i*i),s=.86+e()*.18;t.push(Math.cos(a)*o*s,i*s,Math.sin(a)*o*s),n.push(r,e())}let r=new oe;return r.setAttribute(`position`,new g(t,3)),r.setAttribute(`aWho`,new g(n,2)),new ce(r,new O({transparent:!0,depthWrite:!1,blending:2,uniforms:kd(),vertexShader:`
        attribute vec2 aWho;
        uniform float uShow; uniform vec3 uAround; uniform float uDot;
        varying vec3 vC;
        float h(float n) { return fract(sin(n * 127.1 + 11.7) * 43758.5453); }
        void main() {
          float T = 4.4 + h(aWho.x) * 1.2, when = uShow / T + h(aWho.x * 3.1);
          float n = floor(when), t = fract(when) * T, id = aWho.x * 17.0 + n * 5.3;
          vec3 c = uAround + vec3((h(id) - 0.5) * 620.0, 50.0 + h(id + 1.0) * 120.0, (h(id + 2.0) - 0.5) * 190.0);
          vec3 tone = h(id + 3.0) < 0.3 ? vec3(1.0, 0.42, 0.10) : h(id + 3.0) < 0.55 ? vec3(0.16, 0.85, 1.0) : h(id + 3.0) < 0.8 ? vec3(1.0, 0.16, 0.46) : vec3(1.0, 0.80, 0.36);
          float rise = 1.25, b = t - rise;
          vec3 p; float k;
          if (b < 0.0) {
            // Going up: only a few sparks trail the shell
            float back = aWho.y * 0.16;
            p = c - vec3(0.0, 150.0 * pow(1.0 - clamp((t - back) / rise, 0.0, 1.0), 1.7), 0.0);
            k = step(aWho.y, 0.10) * 4.0 * step(back, t);
            tone = vec3(1.0, 0.7, 0.4);
          } else {
            float R = 52.0 + h(id + 4.0) * 46.0;
            p = c + position * R * (1.0 - exp(-2.6 * b)) - vec3(0.0, 3.4 * b * b, 0.0);
            k = exp(-1.15 * b) * smoothstep(3.1, 2.0, b) * (b > 1.0 ? 0.45 + 0.9 * step(0.5, h(aWho.y * 91.0 + floor(b * 13.0))) : 1.0) * 46.0;
            tone = mix(tone, vec3(1.0, 0.93, 0.8), exp(-b * 5.0));
          }
          vC = tone * k * step(0.0, uShow) * step(0.0, n);
          vec4 v = viewMatrix * vec4(p, 1.0);
          gl_PointSize = clamp(uDot * 1500.0 / max(-v.z, 1.0), 2.4, 9.0);
          gl_Position = k > 0.01 ? projectionMatrix * v : vec4(2.0);
        }`,fragmentShader:`
        varying vec3 vC;
        void main() { vec2 p = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.05, length(p)); gl_FragColor = vec4(vC * a, a); }`}))}function Pd({city:e}){let t=pe(e=>e.gl),n=(0,j.useMemo)(()=>{let t=new Ie;t.name=`flyers`;let n=jd(e),r=Md(),i=Nd();for(let e of[...n,r,i])e.frustumCulled=!1,t.add(e);return{root:t,paper:n,flock:r,show:i,cheer:0,seen:0,look:new T}},[e]);return(0,j.useEffect)(()=>()=>{for(let e of[...n.paper,n.flock,n.show])e.geometry.dispose(),e.material.dispose()},[n]),ye(({camera:e,size:r},i)=>{let{ms:a,sun:o,weather:s,lights:c}=bs,l=F(-3,2,o.alt),u=ls(a)&&o.alt<3?1:0,d=1-F(.1,.8,s.rain);Od.uMany.value=Math.min(1,(cs(a)*Math.max(l,u*.8)+l*Math.min(60,c??0)/Ed)*d),Od.uLanterns.value=u*F(2,-4,o.alt),n.paper[0].visible=n.paper[1].visible=Od.uMany.value>0,n.paper[2].visible=Od.uLanterns.value>0&&Od.uMany.value>0,Od.uBirds.value=F(-5,-1,o.alt)*(1-F(11,19,o.alt))*d,Od.uSoar.value=F(18,34,o.alt)*d,n.flock.visible=Od.uBirds.value+Od.uSoar.value>.01,I.cheer!==n.seen&&(n.seen=I.cheer,n.cheer=9,e.getWorldDirection(n.look).setY(0).normalize(),Od.uAround.value.copy(e.position).addScaledVector(n.look,420).setY(e.position.y-20),Od.uShow.value=0),n.cheer-=i;let f=ds(a);n.cheer>0?Od.uShow.value+=i:f<600?(Od.uShow.value=f+6,Od.uAround.value.set(B.position.x+60,170,B.position.z-140)):Od.uShow.value=-1,n.show.visible=Od.uShow.value>=0,Od.uClear.value=+(H.f<.5&&r.width>r.height),Od.uDot.value=t.getPixelRatio()*r.height/810*1.9}),(0,q.jsx)(`primitive`,{object:n.root})}var Fd={there:!1,take:null,wait:0},Id=()=>Fd.there;function Ld(){return!Fd.there||Fd.take?Promise.resolve(null):new Promise(e=>{Fd.take=e,Fd.wait=0,window.setTimeout(()=>Fd.take===e&&Rd(null),7e3)})}function Rd(e){let{take:t}=Fd;Fd.take=null,t?.(e)}function zd(){let e=pe(e=>e.gl),t=(0,j.useRef)(!1);return(0,j.useEffect)(()=>(Fd.there=!0,()=>{Fd.there=!1,I.hold=-1,Rd(null)}),[]),ye(()=>{if(!Fd.take){t.current&&(t.current=!1,I.hold=-1,Wi.reset=!0);return}if(t.current||(t.current=!0,I.hold=0,Rn.on=!1,Rn.k=0,Wi.reset=!0),++Fd.wait<40)return;let n=e.domElement,r=document.createElement(`canvas`);r.width=n.width,r.height=n.height,r.getContext(`2d`).drawImage(n,0,0),Rd(r)},2),null}var Bd=null;function Vd(){return Bd??=(async()=>{try{let e=await fetch(`/api/visitor`,{signal:AbortSignal.timeout(6e3)}),t=e?.ok?await e.json():null;if(!t||typeof t.city!=`string`||!t.city||typeof t.lat!=`number`||typeof t.lon!=`number`)return null;let n=Ln(t.lat,t.lon);return{city:t.city,km:Math.round(n.km),bearing:n.az}}catch{return null}})()}var Hd=new T(.05,R.roofY,2.75),Ud=4,Wd={w:1024,h:172},Gd=1.36,Kd=.2286,qd=[[`Delhi`,28.61,77.21],[`Mumbai`,19.08,72.88],[`Bengaluru`,12.97,77.59]].map(([e,t,n])=>{let{km:r,az:i}=Ln(t,n);return{name:e,km:Math.round(r),bearing:i}});function Jd(e,t){let n=e.image,r=n.getContext(`2d`);r.fillStyle=`#0d5a3c`,r.fillRect(0,0,n.width,n.height),t.forEach((e,t)=>{let n=t*Wd.h,i=Yd(e.bearing);r.fillStyle=e.own?`#d8571b`:`#0b5539`,r.fillRect(0,n,Wd.w,Wd.h),r.save(),r.beginPath(),i?[[13,13],[Wd.w-96-4,13],[Wd.w-13-6,Wd.h/2],[Wd.w-96-4,Wd.h-13],[13,Wd.h-13]].forEach(([e,t],i)=>i?r.lineTo(e,n+t):r.moveTo(e,n+t)):[[Wd.w-13,13],[100,13],[19,Wd.h/2],[100,Wd.h-13],[Wd.w-13,Wd.h-13]].forEach(([e,t],i)=>i?r.lineTo(e,n+t):r.moveTo(e,n+t)),r.closePath(),r.lineWidth=7,r.strokeStyle=r.fillStyle=`#f3f6f1`,r.stroke(),r.textBaseline=`middle`;let a=`${e.km.toLocaleString(`en-IN`)} km`,[o,s]=i?[48,Wd.w-96-16]:[112,Wd.w-48];r.font=`600 88px Onest, 'Segoe UI', sans-serif`;let c=r.measureText(a).width,l=96,u=()=>r.font=`600 ${l}px Onest, 'Segoe UI', sans-serif`;for(u();l>44&&r.measureText(e.name).width>s-o-c-40;)l-=4,u();r.textAlign=`left`,r.fillText(e.name,o,n+Wd.h/2+5,s-o-c-30),r.font=`600 88px Onest, 'Segoe UI', sans-serif`,r.textAlign=`right`,r.fillText(a,s,n+Wd.h/2+5),r.restore()}),e.needsUpdate=!0}var Yd=e=>Math.cos(e*Math.PI/180)>=0;function Xd(e){let t=e*Math.PI/180,n=Math.atan2(-Math.sin(t),Math.abs(Math.cos(t)))*(Yd(e)?1:-1);return Math.max(-.72,Math.min(.72,n))+.2}function Zd(e,t){let n=96/Wd.w*Gd,r=new Ae;(t?[[0,0],[Gd-n,0],[Gd,Kd/2],[Gd-n,Kd],[0,Kd]]:[[0,0],[0,Kd],[-1.36+n,Kd],[-1.36,Kd/2],[-1.36+n,0]]).forEach(([e,t],n)=>n?r.lineTo(e,t):r.moveTo(e,t));let i=new p(r,{depth:.022,bevelEnabled:!1}),[a,o]=[i.getAttribute(`position`),i.getAttribute(`uv`)];for(let n=0;n<a.count;n++)o.setXY(n,t?a.getX(n)/Gd:1+a.getX(n)/Gd,1-(e+1-a.getY(n)/Kd)/Ud);return i.translate(t?-.1:.1,-.2286/2,.055),i}function Qd(){let e=(0,j.useMemo)(()=>{let e=document.createElement(`canvas`);e.width=Wd.w,e.height=Wd.h*Ud;let t=new Ne(e);t.colorSpace=me,t.anisotropy=8;let n=new Ie;n.name=`signpost`,n.position.copy(Hd);let r=new O({side:2,uniforms:{...G,uText:{value:t},uPlain:{value:0}},vertexShader:`varying vec3 vWP; varying vec3 vN; varying vec2 vUv; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWP = w.xyz; vN = mat3(modelMatrix) * normal; vUv = uv; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`
        ${K}
        uniform sampler2D uText; uniform float uPlain;
        varying vec3 vWP; varying vec3 vN; varying vec2 vUv;
        void main() {
          vec3 n = normalize(vN);
          if (dot(n, cameraPosition - vWP) < 0.0) n = -n;
          vec3 alb = uPlain > 0.5 ? vec3(0.20, 0.21, 0.21) : texture2D(uText, vUv).rgb * 0.82;
          // The string of bulbs to the right, and a sheet that throws light back to whoever looks at it
          vec3 lamp = vec3(1.0, 0.56, 0.24) * uGlow * (0.16 + 0.55 * max(dot(n, normalize(vec3(0.75, 0.35, 0.55))), 0.0));
          vec3 E = cityLamps(vWP, n) + lamp + dayLight(vWP, n) + (uPlain > 0.5 ? vec3(0.0) : vec3(0.16, 0.17, 0.2) * uGlow);
          gl_FragColor = vec4(airInline(alb * E, vWP, cameraPosition), 1.0);
        }`}),i=r.clone();i.uniforms={...r.uniforms,uPlain:{value:1}};let a=new b(new v(.036,.04,2.48,14).translate(0,1.24,0),i),o=new b(new v(.17,.2,.09,20).translate(0,.045,0),i),s=new b(new se(.05,14,10).translate(0,2.4899999999999998,0),i);return n.add(a,o,s),{root:n,sheet:t,material:r,plain:i,arms:[],still:[a,o,s]}},[]);return(0,j.useEffect)(()=>{let t=!1,n=e.still.map(e=>aa(e,{where:`near`})),r=r=>{if(!t){Jd(e.sheet,r);for(let t of e.arms)e.root.remove(t),t.geometry.dispose();e.arms=r.map((t,n)=>{let r=new b(Zd(n,Yd(t.bearing)),e.material);return r.position.y=2.3-n*.275,r.rotation.y=Xd(t.bearing),e.root.add(r),r}),n.forEach(e=>e()),n=[...e.still,...e.arms].map(e=>aa(e,{where:`near`}))}};return r(qd),Promise.race([document.fonts.load(`600 88px Onest`),new Promise(e=>setTimeout(e,4e3))]).catch(()=>{}).then(()=>(r(qd),Vd())).then(e=>e&&r(e.km<25?[{name:`You're home`,km:0,bearing:30,own:!0},...qd]:[{name:e.city,km:e.km,bearing:e.bearing,own:!0},...qd])),()=>{t=!0,n.forEach(e=>e());for(let t of[...e.still,...e.arms])t.geometry.dispose();e.sheet.dispose(),e.material.dispose(),e.plain.dispose()}},[e]),ye(()=>{e.root.visible=H.f<2.2}),(0,q.jsx)(`primitive`,{object:e.root})}function $d(){let e=(0,j.useMemo)(()=>{let e=sd();return{middles:od.map(([t,n])=>{let r=[0,0,0];for(let t of new Set(n.flat()))for(let n=0;n<3;n++)r[n]+=e[t].at[n];let i=Math.hypot(...r);return{name:t,dir:r.map(e=>e/i)}}),v:new T,ahead:new T,slow:0,at:[]}},[]);return ye(({camera:t},n)=>{if(ud.uFigures.value=Rn.k,Rn.k<.02)zn.length=0;else{if(e.slow-=n,e.slow<0||!e.at.length){e.slow=.25;let{ms:t,sun:n,moon:r,planets:i,station:a}=bs,o=hn(t);e.at=[{name:`Sun`,kind:`sun`,dir:n.dir},{name:`Moon`,kind:`moon`,dir:r.dir},...i.map(e=>({name:e.name,kind:`planet`,dir:e.dir})),...e.middles.map(e=>({name:e.name,kind:`figure`,dir:ln(o,e.dir)}))],a&&e.at.push({name:`Space station`,kind:`station`,dir:Nn(a,t).dir})}t.getWorldDirection(e.ahead),zn.length=0;for(let n of e.at){let r=e.ahead.dot(e.v.fromArray(n.dir));e.v.multiplyScalar(2e3).add(t.position).project(t),zn.push({name:n.name,kind:n.kind,x:e.v.x*.5+.5,y:.5-e.v.y*.5,seen:r>.2&&n.dir[1]>.05&&Math.abs(e.v.x)<1.05&&Math.abs(e.v.y)<1.05})}}}),null}var ef=`yugma_lit`,tf=null;function nf(){if(tf===null)try{tf=!!localStorage.getItem(ef)}catch{tf=!1}return tf}function rf(){tf=!0;try{localStorage.setItem(ef,String(Date.now()))}catch{}}var af=260;function of(e,t,n){let r=[e.x-Un.x,e.y-Un.y,e.z-Un.z],i=[Un.x,Un.y,Un.z];for(let e of n){if(e===t)continue;let n=[[e.x-e.w/2,e.x+e.w/2],[0,e.h+2],[e.z-e.d/2,e.z+e.d/2]],a=.03,o=.995;for(let e=0;e<3&&a<o;e++){let t=1/(r[e]||1e-9),[s,c]=[(n[e][0]-i[e])*t,(n[e][1]-i[e])*t];a=Math.max(a,Math.min(s,c)),o=Math.min(o,Math.max(s,c))}if(a<o)return!0}return!1}function sf(e){let t=gt(36),n=e.towers.filter(e=>e.z<0&&e.z>-760&&Math.abs(e.x-Un.x)<120-e.z*1.1),r=n.filter(e=>!e.rot&&e.z+e.d/2<-34&&e.z>-430&&e.h>40),i=[];for(let e=0;e<4200&&i.length<af&&r.length;e++){let e=r[Math.floor(t()*r.length)],a=Math.floor((e.w-2)/3.2),o=Math.floor(Math.min(e.h,175)/3.7)-2;if(a<2||o<4)continue;let s=new T(e.x+(Math.floor(t()*a)-(a-1)/2)*3.2,(Math.floor(t()*o)+1.55)*3.7,e.z+e.d/2+.14),[c,l]=[s.x-Un.x,Un.z-s.z],u=Math.atan2(c,l),d=Math.atan2(s.y-Un.y,Math.hypot(c,l));u<-.82||u>.4||d<-.3||d>.24||i.some(e=>e.at.distanceToSquared(s)<30)||of(s,e,n)||i.push({at:s,size:1+Math.max(0,l-150)/420})}return i}function cf({city:e}){let t=(0,j.useMemo)(()=>{let e=new E,t=new Ee(1,1);e.index=t.index,e.setAttribute(`position`,t.getAttribute(`position`)),e.instanceCount=0;let n=new b(e,new O({uniforms:{...G,uMine:{value:0}},vertexShader:`
          attribute vec4 aAt; attribute float aNo;
          varying vec3 vWP; varying vec2 vP; flat varying float vNo;
          void main() {
            vP = position.xy; vNo = aNo;
            vWP = aAt.xyz + vec3(position.x * 1.9, position.y * 2.1, 0.0) * aAt.w;
            gl_Position = projectionMatrix * viewMatrix * vec4(vWP, 1.0);
          }`,fragmentShader:`
          ${K}
          uniform float uMine;
          varying vec3 vWP; varying vec2 vP; flat varying float vNo;
          void main() {
            vec2 q = abs(vP);
            float frame = max(step(0.44, q.x), step(0.45, q.y)), bar = step(q.x, 0.02);
            // Somebody at a desk by the lamp
            float who = step(length((vP - vec2(0.16, -0.12)) * vec2(1.0, 0.9)), 0.10) + step(abs(vP.x - 0.16), 0.17) * step(vP.y, -0.22);
            float mine = step(vNo, 0.5) * uMine;
            vec3 glow = mix(vec3(2.5, 0.72, 0.17), vec3(3.4, 1.7, 0.5), exp(-length(vP - vec2(-0.2, 0.15)) * 3.0));
            glow *= (1.0 - 0.75 * min(who, 1.0)) * (1.0 - bar * 0.6) * (1.0 + mine * (0.6 + 0.6 * sin(uTime * 2.2)));
            vec3 col = mix(glow * max(uIgnite, 0.5) * mix(0.8, 1.15, uNight), vec3(0.05) * cityIrradiance(vWP, vec3(0.0, 0.0, 1.0)), frame);
            gl_FragColor = vec4(airInline(col, vWP, cameraPosition), 1.0);
          }`}));return n.name=`team windows`,n.frustumCulled=!1,n.visible=!1,{mesh:n,slots:0}},[e]);return(0,j.useEffect)(()=>()=>{t.mesh.geometry.dispose(),t.mesh.material.dispose()},[t]),ye(()=>{let n=+!!nf(),r=Math.max(bs.lights??0,n);if(t.mesh.visible=r>0,!r)return;let i=t.mesh.geometry;if(!t.slots){let n=sf(e);t.slots=n.length,i.setAttribute(`aAt`,new f(new Float32Array(n.flatMap(e=>[...e.at.toArray(),e.size])),4)),i.setAttribute(`aNo`,new f(new Float32Array(n.map((e,t)=>t)),1))}i.instanceCount=Math.min(t.slots,r),t.mesh.material.uniforms.uMine.value=n}),(0,q.jsx)(`primitive`,{object:t.mesh})}function lf(e){let t=new fe,n=qr(),r=qr([`position`]),a=new T,o=[Ul(),ro(),tl(`props`),hu(),tl(`deck`),tl(`glass`),dd(),tl(`props`,!0),Bc(),Bc(`mirrored`),Bc(`live`),Uc(),jl(!1,a),jl(!0,a),ku(),La(),kl(null),qa(),...jo(null,null),io(new w,1),Jl(`thrust`),gu()],s=ni(),l=[Vc(),Jl(`trail`),Jl(`beam`)],u=[ha(),ha(!0)].map(e=>new te(n,e,1)),d=new ce(n,pd());t.add(d,...s.map(e=>new b(r,e)),...u,...o.map(e=>new b(n,e)),...l.map(e=>new b(r,e)));let f=new c(1,1,{type:i}),p=e.toneMapping;e.toneMapping=0;let m=!1;return Wr(e,t,new ae,f,()=>m),e.toneMapping=p,()=>{m=!0,f.dispose(),n.dispose(),r.dispose(),u.forEach(e=>e.dispose());for(let e of[...s,...l,...o,...u.map(e=>e.material),d.material])e.dispose()}}var uf=new Set([]);function df({quality:e,reduced:t,onReady:n}){yr({reduced:t});let r=pe(e=>e.gl),i=(0,j.useMemo)(()=>lf(r),[r]);(0,j.useEffect)(()=>()=>void window.setTimeout(i),[i]);let a=(0,j.useMemo)(()=>Nr(e.density),[e.density]);return(0,q.jsxs)(q.Fragment,{children:[(0,q.jsx)(`color`,{attach:`background`,args:[L.night]}),(0,q.jsx)(Sd,{}),(0,q.jsx)(Td,{layout:a,quality:e}),!uf.has(`sky`)&&(0,q.jsx)(hd,{}),!uf.has(`ground`)&&(0,q.jsx)(_u,{density:e.density}),!uf.has(`kerbs`)&&(0,q.jsx)(ju,{quality:e}),!uf.has(`towers`)&&(0,q.jsx)(_a,{city:a}),!uf.has(`clutter`)&&(0,q.jsx)(za,{city:a,quality:e}),!uf.has(`signage`)&&(0,q.jsx)(Ja,{city:a}),!uf.has(`beacons`)&&(0,q.jsx)(Ha,{city:a}),!uf.has(`skyline`)&&(0,q.jsx)(_o,{}),!uf.has(`title`)&&(0,q.jsx)(Mo,{}),!uf.has(`palace`)&&(0,q.jsx)(Gc,{}),!uf.has(`rooftop`)&&(0,q.jsx)(Zl,{}),!uf.has(`platforms`)&&(0,q.jsx)(Il,{}),!uf.has(`signpost`)&&(0,q.jsx)(Qd,{}),!uf.has(`flyers`)&&(0,q.jsx)(Pd,{city:a}),!uf.has(`windows`)&&(0,q.jsx)(cf,{city:a}),(0,q.jsx)($d,{}),(0,q.jsx)(zd,{}),!uf.has(`figure`)&&(0,q.jsx)(Gl,{}),!uf.has(`figure`)&&(0,q.jsx)(Xl,{}),!uf.has(`traffic`)&&(0,q.jsx)($l,{density:e.density,fogDensity:1e-5}),!uf.has(`drones`)&&(0,q.jsx)(eu,{density:e.density}),(0,q.jsx)(tu,{}),!uf.has(`signs`)&&(0,q.jsx)(Al,{city:a,quality:e}),!uf.has(`partners`)&&(0,q.jsx)(Wo,{city:a}),!uf.has(`sun`)&&(0,q.jsx)(da,{quality:e}),!uf.has(`film`)&&(0,q.jsx)(Qi,{quality:e,reduced:t,onReady:n})]})}function ff(e,{ready:t,reduced:n,onSceneActive:r}){dt(()=>{let t=ct.utils.selector(e);if(!n){let e=t(`.cy-why__cap`),n=t(`.cy-why__ticks li`);if(e.length){let t=ct.timeline({scrollTrigger:{trigger:`#why`,start:`top top`,end:`+=${e.length*60}%`,pin:!0,scrub:.5,anticipatePin:1}});e.forEach((r,i)=>{i>0&&t.fromTo(r,{autoAlpha:0,y:40},{autoAlpha:1,y:0,duration:.3,ease:`power3.out`},i),n[i]&&t.fromTo(n[i],{"--k":0},{"--k":1,duration:.9,ease:`none`},i),i<e.length-1&&t.to(r,{autoAlpha:0,y:-30,duration:.25,ease:`power2.in`},i+.72)})}let r=t(`.cy-level`);if(r.length){let e=[...r].reverse();lt.create({trigger:`#timeline`,start:`top top`,end:`+=${r.length*28}%`,pin:!0,anticipatePin:1,onUpdate:t=>{let n=1+Math.floor(t.progress*(e.length-.6));e.forEach((e,t)=>{e.classList.toggle(`is-lit`,t<n),e.classList.toggle(`is-current`,t===n-1)})}})}}let i=t(`.cy-curtain`)[0];if(t(`[data-dim]`).forEach(e=>{let t=parseFloat(e.dataset.dim??`0`);lt.create({trigger:e,start:`top 60%`,end:`bottom 60%`,onToggle:e=>{e.isActive&&(t<.95&&r(!0),ct.to(i,{opacity:t,duration:n?0:.9,ease:`power2.inOut`,overwrite:!0,onComplete:()=>r(t<.95)}))}})}),ct.to(t(`.cy-hero__block, .cy-hero__cue, .cy-hero__count, .cy-sky`),{opacity:0,y:-30,ease:`none`,scrollTrigger:{trigger:`#top`,start:`top top`,end:`60% top`,scrub:!0}}),n){pf(t);return}let a=(e,n)=>{let r=t(e);r.length&&(ct.set(r,n),lt.batch(r,{start:`top 88%`,once:!0,onEnter:e=>{let t=e.filter(e=>e.getBoundingClientRect().bottom>0),n=e.filter(e=>!t.includes(e));n.length&&ct.set(n,{clearProps:`all`}),ct.to(t,{x:0,y:0,opacity:1,duration:1,ease:`power3.out`,stagger:Math.min(.07,.45/Math.max(1,t.length)),clearProps:`transform`})}}))};a(`[data-reveal="l"]`,{x:-50,opacity:0}),a(`[data-reveal="r"]`,{x:50,opacity:0}),a(`[data-reveal=""], [data-reveal]:not([data-reveal="l"]):not([data-reveal="r"])`,{y:30,opacity:0}),t(`[data-chars]`).forEach(e=>{ut.create(e,{type:`chars,words`,mask:`chars`,autoSplit:!0,onSplit:t=>ct.from(t.chars,{yPercent:110,duration:.9,ease:`power4.out`,stagger:.022,scrollTrigger:{trigger:e,start:`top 88%`,once:!0}})})}),t(`[data-count-to]`).forEach(e=>{let t=e.dataset.countTo??``,n=Number(t.replace(/[^\d]/g,``)),r=t.match(/^[^\d]*/)?.[0]??``,i={v:0};ct.to(i,{v:n,duration:2,ease:`power3.out`,scrollTrigger:{trigger:e,start:`top 85%`,once:!0},onUpdate:()=>{e.textContent=r+Math.round(i.v).toLocaleString(`en-US`)}})}),ct.fromTo(`.cy-credits`,{y:80},{y:-80,ease:`none`,scrollTrigger:{trigger:`#judges`,start:`top bottom`,end:`bottom top`,scrub:!0}})},{scope:e,dependencies:[n]}),dt(()=>{if(!t)return;let r=ct.utils.selector(e);n||ct.timeline({defaults:{ease:`power3.out`}}).from(r(`[data-hero]`),{opacity:0,y:24,duration:1.1,stagger:.1},1.2).from(`.cy-nav`,{opacity:0,y:-12,duration:.9},1.4)},{scope:e,dependencies:[t,n]})}function pf(e){e(`.cy-level`).forEach(e=>e.classList.add(`is-lit`))}var mf=`/assets/tall-dawn-C1LSuvpw.webp`,hf=`/assets/tall-day-B_B57t6x.webp`,gf=`/assets/tall-dusk-DSf0aYf9.webp`,_f=`/assets/tall-night-KIBjXT_e.webp`,vf=`/assets/wide-dawn-qJnxRdWI.webp`,yf=`/assets/wide-day-Cuv3ylmI.webp`,bf=`/assets/wide-dusk-Ca1qs-g_.webp`,xf=`/assets/wide-night-CEZDqyxu.webp`,Sf=[`January`,`February`,`March`,`April`,`May`,`June`,`July`,`August`,`September`,`October`,`November`,`December`],Cf=e=>Sf[Xo(e).getUTCMonth()],wf=e=>`${Xo(e).getUTCDate()} ${Cf(e)} ${Xo(e).getUTCFullYear()}, ${Qo(e)}`,Tf=e=>`${/^[aeiou]/.test(e)?`an`:`a`} ${e}`;function Ef({ms:e,sun:t,moon:n,weather:r,reported:i}){if(i&&r.rain>.15)return r.rain>2.5?`in heavy rain`:`in the rain`;if(i&&r.fog>.4)return`in the fog`;if(t.alt>-4&&t.alt<5)return t.az<180?`at sunrise`:`at sunset`;let a=i?1-(1-r.low)*(1-r.mid):0;return t.alt>=5?i?a>.5?`under a cloudy sky`:a>.2?`under a few clouds`:`under a clear sky`:`on a ${Cf(e)} ${t.az<180?`morning`:`afternoon`}`:n.alt>3&&n.lit>.02&&a<.7?`under ${Tf(An(n))}`:a>.5?`on a cloudy night`:i?`under the stars`:`on a ${Cf(e)} night`}var Df=e=>e.reported?`${Math.round(e.weather.temp)}°C, ${_s(e.weather,e.sun.alt>-4)}`:``,Of=(e,t)=>e<-6?`night`:e>9?`day`:Xo(t).getUTCHours()<12?`dawn`:`dusk`,kf={dawn:[vf,mf],day:[yf,hf],dusk:[bf,gf],night:[xf,_f]};function Af(){let[e,t]=kf[Of(bs.sun.alt,bs.ms)];return(0,q.jsxs)(`picture`,{className:`cy-standin`,"aria-hidden":!0,children:[(0,q.jsx)(`source`,{media:`(max-aspect-ratio: 82/100)`,srcSet:t}),(0,q.jsx)(`img`,{src:e,alt:``,decoding:`async`})]})}var jf=Ft();function Mf({registered:e=!1,className:t=`cy-link`,children:n}){let[r,i]=(0,j.useState)(!1),[a,o]=(0,j.useState)(null),[s,c]=(0,j.useState)(!1),[l,u]=(0,j.useState)(Id);(0,j.useEffect)(()=>{if(l)return;let e=window.setInterval(()=>u(Id()),1e3);return()=>window.clearInterval(e)},[l]);let d=(0,j.useRef)(null);if((0,j.useEffect)(()=>{if(a)return d.current?.showModal(),mt(!0),()=>{mt(!1),URL.revokeObjectURL(a.url)}},[a]),!l)return null;let f=async()=>{i(!0),c(!1);let t=await Je(()=>import(`./postcard-BFckxN-d.js`).then(t=>t.makePostcard(e)),__vite__mapDeps([0,1,2,3,4,5])).catch(()=>null);i(!1),c(!t),o(t)},p=async()=>{if(a)try{await navigator.share({files:[a.file],text:e?`I'm in for YUGMA 1.0, Indore. www.yugmahack.xyz`:`Indore right now, at YUGMA 1.0. www.yugmahack.xyz`})}catch{}},m=!!a&&typeof navigator.canShare==`function`&&navigator.canShare({files:[a.file]});return(0,q.jsxs)(q.Fragment,{children:[(0,q.jsx)(`button`,{type:`button`,className:t,onClick:()=>void f(),disabled:r,children:r?`Hold still…`:n}),s&&(0,q.jsx)(`span`,{className:`cy-postcard__sorry`,role:`alert`,children:`The picture didn't come out. Try once more.`}),r&&(0,q.jsx)(`div`,{className:`cy-shutter`,"aria-hidden":!0}),a&&(0,q.jsxs)(`dialog`,{ref:d,className:`cy-postcard`,"aria-label":`Your postcard`,onClose:()=>o(null),onClick:e=>e.target===d.current&&d.current?.close(),children:[(0,q.jsx)(`img`,{src:a.url,alt:a.alt}),(0,q.jsxs)(`div`,{className:`cy-postcard__row`,children:[m&&(0,q.jsx)(_t,{variant:`primary`,onClick:()=>void p(),children:`Share`}),m?(0,q.jsx)(`a`,{className:`cy-link`,href:a.url,download:a.file.name,children:`Save picture`}):(0,q.jsx)(_t,{href:a.url,download:a.file.name,variant:`primary`,children:`Save picture`}),(0,q.jsx)(`button`,{type:`button`,className:`cy-link`,onClick:()=>d.current?.close(),children:`Close`})]})]})]})}var Nf=36e5,Pf=24*Nf,Ff=0;function If(){return(0,j.useSyncExternalStore)(e=>Es(()=>{Ff++,e()}),()=>Ff,()=>0),bs}function Lf(e){let t=e=>e>14?`#8fb2d6`:e>4?`#d9b48a`:e>-3?`#e8784a`:e>-9?`#6a3d86`:`#12123a`;return`linear-gradient(90deg, ${Array.from({length:49},(n,r)=>`${t(On(e+r/48*Pf).alt)} ${(r/48*100).toFixed(1)}%`).join(`, `)})`}var Rf=e=>[`north`,`north-east`,`east`,`south-east`,`south`,`south-west`,`west`,`north-west`][Math.round(e/45)%8];function zf(){let e=If(),t=nt(),[n,r]=(0,j.useState)(!1),[i,a]=(0,j.useState)(!1),[o,s]=(0,j.useState)(!1),c=(0,j.useRef)(null),{ms:l,sun:u,moon:d,weather:f,reported:p}=e,m=u.alt>-4,h=Math.floor((l-Yo.shift)/6e5)*10*6e4,g=(0,j.useMemo)(()=>Lf(h),[h]),_=(0,j.useMemo)(()=>In(l),[Math.floor(l/Nf)]),v=(0,j.useMemo)(()=>e.station?Pn(e.station,h):null,[e.station,h]),y=Yo.live;(0,j.useEffect)(()=>{if(!o)return;let e=performance.now(),t=requestAnimationFrame(function n(r){Yo.shift+=Math.min(r-e,100)*3600,e=r,Yo.shift>=Pf?(Yo.shift=0,s(!1)):t=requestAnimationFrame(n)});return()=>cancelAnimationFrame(t)},[o]);let b=p?`${Math.round(f.temp)}°C, ${_s(f,m)}`:d.alt>3&&!m?An(d):m?`daylight`:`night`;return(0,q.jsxs)(`div`,{className:`cy-sky${n?` is-open`:``}`,children:[n&&(0,q.jsxs)(`div`,{className:`cy-sky__card`,id:`cy-sky-card`,children:[(0,q.jsx)(`p`,{className:`cy-sky__title`,children:y?`This is Indore, right now.`:`Indore at ${Qo(l)}.`}),(0,q.jsxs)(`p`,{className:`cy-sky__body`,children:[p?`The sun, moon, stars and clouds here are the ones over Indore.`:`The sun, moon and stars here are the ones over Indore. The clouds are the usual ones for ${Cf(l)}.`,!!e.lights&&` Every orange window is somebody who has registered.`]}),(0,q.jsxs)(`label`,{className:`cy-sky__time`,children:[(0,q.jsx)(`span`,{children:`Move the time`}),(0,q.jsx)(`input`,{type:`range`,min:0,max:Pf/6e4,step:5,value:Math.round(Yo.shift/6e4),"aria-valuetext":Qo(l),style:{backgroundImage:g},onChange:e=>{s(!1),Yo.shift=Number(e.target.value)*6e4}})]}),(0,q.jsxs)(`div`,{className:`cy-sky__row`,children:[(0,q.jsx)(`button`,{type:`button`,className:`cy-link`,onClick:()=>a(!0),children:`Look up`}),!t&&(0,q.jsx)(`button`,{type:`button`,className:`cy-link`,onClick:()=>s(e=>!e),children:o?`Stop`:`Play a day`}),(0,q.jsx)(Mf,{children:`Take a postcard`}),!y&&!o&&Yo.shift>0&&(0,q.jsx)(`button`,{type:`button`,className:`cy-link`,onClick:()=>Yo.shift=0,children:`Back to now`})]}),(0,q.jsxs)(`dl`,{className:`cy-sky__facts`,children:[(0,q.jsx)(`dt`,{children:`Sun`}),(0,q.jsxs)(`dd`,{children:[`up `,Qo(_.rise),`, down `,Qo(_.set)]}),(0,q.jsx)(`dt`,{children:`Moon`}),(0,q.jsxs)(`dd`,{children:[An(d),`, `,d.alt>0?`in the ${Rf(d.az)}`:`below the horizon`]}),e.station&&(0,q.jsxs)(q.Fragment,{children:[(0,q.jsx)(`dt`,{children:`Space station`}),(0,q.jsx)(`dd`,{children:v?`crosses the sky at ${Qo(v.top)}`:`no visible pass in the next 24 hours`})]})]}),p&&(0,q.jsx)(`p`,{className:`cy-sky__credit`,children:(0,q.jsx)(jt,{})})]}),(0,q.jsxs)(`button`,{ref:c,type:`button`,className:`cy-sky__chip`,"aria-expanded":n,"aria-controls":`cy-sky-card`,onClick:()=>r(e=>!e),children:[(0,q.jsx)(`i`,{"aria-hidden":!0,className:y?`is-live`:void 0}),(0,q.jsxs)(`span`,{children:[(0,q.jsxs)(`span`,{className:`cy-sky__place`,children:[y?`Indore now`:`Indore`,` · `]}),Qo(l),` · `,b]}),(0,q.jsx)(`svg`,{viewBox:`0 0 12 8`,width:`11`,height:`8`,"aria-hidden":!0,children:(0,q.jsx)(`path`,{d:`M1 7l5-5 5 5`,fill:`none`,stroke:`currentColor`,strokeWidth:`1.6`})})]}),i&&(0,q.jsx)(Bf,{onClose:()=>{a(!1),c.current?.focus({preventScroll:!0})}})]})}function Bf({onClose:e}){let{ms:t,sun:n,moon:r,planets:i}=If(),a=(0,j.useRef)(null),o=n.alt>-6;(0,j.useEffect)(()=>{let e=r.alt>12?r:[...i].filter(e=>e.alt>14).sort((e,t)=>e.mag-t.mag)[0];return Rn.az=e?.az??180,Rn.alt=Math.max(24,Math.min(58,e?.alt??40)),Rn.on=!0,mt(!0),document.documentElement.classList.add(`is-gazing`),()=>{Rn.on=!1,mt(!1),document.documentElement.classList.remove(`is-gazing`)}},[]),(0,j.useEffect)(()=>{let e=new Map,t=requestAnimationFrame(function n(){let r=a.current;if(r){let{clientWidth:t,clientHeight:n}=r;for(let i of zn){let a=e.get(i.name);if(!a){if(!i.seen)continue;a=document.createElement(`span`),a.className=`is-${i.kind}`,a.textContent=i.name,r.append(a),e.set(i.name,a)}a.style.opacity=i.seen?String(Rn.k):`0`,i.seen&&(a.style.transform=`translate(${(i.x*t).toFixed(1)}px, ${(i.y*n).toFixed(1)}px)`)}}t=requestAnimationFrame(n)});return()=>{cancelAnimationFrame(t),e.forEach(e=>e.remove())}},[]);let s=(0,j.useRef)(null);(0,j.useEffect)(()=>s.current?.focus(),[]);let c=(0,j.useRef)(null),l=[r.alt>2&&`the ${An(r)} in the ${Rf(r.az)}`,...i.filter(e=>e.alt>5).map(e=>`${e.name} in the ${Rf(e.az)}`)].filter(Boolean);return(0,jf.createPortal)((0,q.jsxs)(`div`,{ref:s,className:`cy cy-look`,role:`dialog`,"aria-modal":!0,"aria-label":`The sky above Indore at ${Qo(t)}`,tabIndex:-1,onKeyDown:t=>{let n={ArrowLeft:[-6,0],ArrowRight:[6,0],ArrowUp:[0,5],ArrowDown:[0,-5]};if(t.key===`Escape`)e();else if(n[t.key])Rn.turn(...n[t.key]);else return;t.preventDefault()},onPointerDown:e=>{e.target.closest(`button`)||(c.current={x:e.clientX,y:e.clientY},e.currentTarget.setPointerCapture(e.pointerId))},onPointerMove:e=>{if(!c.current)return;let t=68/window.innerHeight;Rn.turn((c.current.x-e.clientX)*t,(e.clientY-c.current.y)*t),c.current={x:e.clientX,y:e.clientY}},onPointerUp:()=>c.current=null,onPointerCancel:()=>c.current=null,children:[(0,q.jsx)(`div`,{className:`cy-look__names`,ref:a,"aria-hidden":!0}),(0,q.jsxs)(`p`,{className:`sr-only`,children:[l.length?`Up now: ${l.join(`, `)}.`:`No moon or planets are up now.`,` Use the arrow keys to look around.`]}),(0,q.jsxs)(`div`,{className:`cy-look__bar`,children:[(0,q.jsxs)(`p`,{children:[(0,q.jsxs)(`strong`,{children:[`Above Indore, `,Qo(t)]}),(0,q.jsx)(`span`,{children:o?`The stars are up there by day too, behind the light. Drag to look around.`:`Drag to look around.`})]}),(0,q.jsx)(_t,{variant:`primary`,onClick:e,children:`Back to the city`})]})]}),document.body)}function Vf(){let e=it(A.startISO);if(!A.dateAnnounced)return null;if(!A.timeAnnounced){let e=He();return(0,q.jsxs)(`p`,{className:`cy-hero__count cy-label`,"data-hero":!0,"aria-label":`${e} days until ${A.name}`,children:[(0,q.jsxs)(`span`,{children:[A.shortName,` begins in`]}),(0,q.jsxs)(`strong`,{className:`cy-tabular`,children:[e,` days`]})]})}return(0,q.jsxs)(`p`,{className:`cy-hero__count cy-label`,"data-hero":!0,"aria-label":`Time until hacking begins`,children:[(0,q.jsx)(`span`,{children:`Doors open in`}),(0,q.jsxs)(`strong`,{className:`cy-tabular`,children:[st(e.days,3),`d `,st(e.hours),`:`,st(e.minutes),`:`,st(e.seconds)]})]})}function Hf(){let e=it(A.registrationDeadlineISO);return e.done?(0,q.jsx)(`p`,{className:`cy-hero__reg cy-hero__reg--closed cy-label`,"data-hero":!0,role:`status`,children:`Registrations closed`}):(0,q.jsxs)(`p`,{className:`cy-hero__reg cy-label`,"data-hero":!0,children:[(0,q.jsx)(`span`,{children:`Registration closes in`}),(0,q.jsxs)(`strong`,{className:`cy-tabular`,"aria-hidden":!0,children:[st(e.days,2),`d `,st(e.hours),`h `,st(e.minutes),`m `,st(e.seconds),`s`]}),(0,q.jsxs)(`span`,{className:`sr-only`,children:[`Registration closes on `,A.registrationDeadline,` at 23:59 IST.`]})]})}var Uf=e=>{e.preventDefault(),ht(`partners`)};function Wf({live:e}){return(0,q.jsxs)(`section`,{id:`top`,className:`cy-hero`,"aria-labelledby":`cy-title`,children:[(0,q.jsxs)(`h1`,{id:`cy-title`,className:`sr-only`,children:[A.name,` — `,A.kind,` in `,A.location.city,`. `,A.tagline]}),(0,q.jsxs)(`a`,{className:`cy-hero__partner`,href:`#partners`,"aria-label":`Skillful × OSEN official collaboration partner`,onClick:Uf,children:[(0,q.jsx)(`span`,{className:`cy-hero__partner-label`,children:`In collaboration with`}),(0,q.jsxs)(`span`,{className:`cy-hero__partner-brand`,children:[(0,q.jsx)(`img`,{src:yt,alt:`Skillful`,width:760,height:230}),(0,q.jsx)(`span`,{"aria-hidden":!0,children:`×`}),(0,q.jsx)(`img`,{src:vt,alt:`OSEN`,width:760,height:252})]})]}),(0,q.jsx)(Vf,{}),(0,q.jsxs)(`div`,{className:`cy-hero__block`,children:[(0,q.jsxs)(`p`,{className:`cy-label cy-hero__kicker`,"data-hero":!0,children:[A.kind,` · `,A.dateLabel]}),(0,q.jsx)(`p`,{className:`cy-hero__tagline`,"data-hero":!0,children:A.tagline}),(0,q.jsxs)(`p`,{className:`cy-hero__venue`,"data-hero":!0,children:[A.location.hub,` `,(0,q.jsxs)(`span`,{className:`cy-dim`,children:[`· `,A.location.format,` · `,A.location.venue]})]}),(0,q.jsxs)(`p`,{className:`cy-hero__with`,"data-hero":!0,children:[(0,q.jsx)(`span`,{className:`cy-dim`,children:`In collaboration with`}),` `,(0,q.jsx)(`a`,{href:`#partners`,onClick:Uf,children:`Skillful × OSEN`})]}),(0,q.jsx)(Hf,{}),(0,q.jsxs)(`div`,{className:`cy-hero__actions`,"data-hero":!0,children:[(0,q.jsx)(_t,{variant:`primary`,onClick:()=>Nt(()=>ht(`register`)),children:`Register now`}),(0,q.jsx)(`button`,{type:`button`,className:`cy-link`,onClick:()=>ht(`intro`),children:`See the city`})]})]}),(0,q.jsxs)(`p`,{className:`cy-hero__cue cy-label`,"data-hero":!0,"aria-hidden":!0,children:[(0,q.jsx)(`i`,{}),` Scroll to step back`]}),e&&(0,q.jsx)(zf,{})]})}function Gf(){let[e,t,n]=Xe;return(0,q.jsx)(`section`,{id:`intro`,className:`cy-section cy-intro`,"data-dim":`0`,"aria-labelledby":`cy-intro-title`,children:(0,q.jsx)(`div`,{className:`cy-wrap cy-intro__grid`,children:(0,q.jsxs)(`div`,{className:`cy-panel cy-intro__panel`,"data-reveal":`r`,children:[(0,q.jsx)(`p`,{className:`cy-label cy-plate`,children:`The event`}),(0,q.jsxs)(`h2`,{id:`cy-intro-title`,className:`cy-h2`,"data-chars":!0,children:[`One person.`,(0,q.jsx)(`br`,{}),`A city-sized idea.`]}),(0,q.jsx)(`p`,{className:`cy-lead`,children:A.description}),(0,q.jsxs)(`dl`,{className:`cy-facts`,children:[(0,q.jsxs)(`div`,{children:[(0,q.jsx)(`dt`,{className:`cy-label`,children:`Build time`}),(0,q.jsxs)(`dd`,{children:[e.value,e.suffix]})]}),(0,q.jsxs)(`div`,{children:[(0,q.jsx)(`dt`,{className:`cy-label`,children:`Per team`}),(0,q.jsxs)(`dd`,{children:[t.prefix,t.value]})]}),(0,q.jsxs)(`div`,{children:[(0,q.jsx)(`dt`,{className:`cy-label`,children:`Early bird`}),(0,q.jsxs)(`dd`,{children:[n.prefix,n.value]})]}),(0,q.jsxs)(`div`,{children:[(0,q.jsx)(`dt`,{className:`cy-label`,children:`Format`}),(0,q.jsx)(`dd`,{children:A.location.format})]})]})]})})})}function Kf(){return(0,q.jsx)(`section`,{id:`why`,className:`cy-why`,"data-dim":`0`,"aria-labelledby":`cy-why-title`,children:(0,q.jsxs)(`div`,{className:`cy-why__stage`,children:[(0,q.jsxs)(`h2`,{id:`cy-why-title`,className:`cy-label cy-plate cy-why__kicker`,children:[`Why `,A.name.split(` `)[0]]}),(0,q.jsx)(`ol`,{className:`cy-why__captions`,children:St.map((e,t)=>(0,q.jsxs)(`li`,{className:`cy-why__cap`,"data-cap":t,children:[(0,q.jsx)(`p`,{className:`cy-why__fig`,children:xt(e)}),(0,q.jsx)(`h3`,{className:`cy-why__title`,children:e.title}),(0,q.jsx)(`p`,{className:`cy-why__body`,children:e.body})]},e.title))}),(0,q.jsx)(`ol`,{className:`cy-why__ticks`,"aria-hidden":!0,children:St.map(e=>(0,q.jsx)(`li`,{},e.title))})]})})}var qf=[`Helix`,`Turbine Crown`,`Ledger Needle`,`Pulse Ring`,`Floating Stack`,`Antenna Crown`],Jf=qf.length;function Yf(){let e=e=>()=>I.district=e,t=()=>I.district=-1,n=(0,j.useRef)(null);return(0,j.useEffect)(()=>{if(Ve.length||!n.current||at())return;let e=0,t=0,r=new IntersectionObserver(([n])=>{window.clearInterval(e),n.isIntersecting?e=window.setInterval(()=>I.district=t++%Jf,1400):I.district=-1});return r.observe(n.current),()=>{r.disconnect(),window.clearInterval(e),I.district=-1}},[]),Ve.length?(0,q.jsx)(`section`,{id:`tracks`,ref:n,className:`cy-section cy-tracks`,"data-dim":`0`,"aria-labelledby":`cy-tracks-title`,children:(0,q.jsx)(`div`,{className:`cy-wrap`,children:(0,q.jsxs)(`div`,{className:`cy-tracks__col`,children:[(0,q.jsxs)(`p`,{className:`cy-label cy-plate`,"data-reveal":`l`,children:[Ve.length,` tracks`]}),(0,q.jsx)(`h2`,{id:`cy-tracks-title`,className:`cy-h2`,"data-chars":!0,children:`Pick your district`}),(0,q.jsx)(`ul`,{className:`cy-districts`,onMouseLeave:t,children:Ve.map((n,r)=>(0,q.jsxs)(`li`,{className:`cy-district cy-district--${r%Jf}`,"data-reveal":`l`,children:[(0,q.jsxs)(`button`,{type:`button`,className:`cy-district__hit`,onMouseEnter:e(r),onFocus:e(r),onBlur:t,"aria-describedby":`cy-d-${n.id}`,children:[(0,q.jsx)(`span`,{className:`cy-district__code`,children:n.code}),(0,q.jsx)(`span`,{className:`cy-district__name`,children:n.name}),(0,q.jsx)(`span`,{className:`cy-district__landmark cy-label`,children:qf[r%Jf]})]}),(0,q.jsxs)(`div`,{className:`cy-district__detail`,id:`cy-d-${n.id}`,children:[(0,q.jsx)(`p`,{children:n.summary}),(0,q.jsx)(`p`,{className:`cy-label`,children:n.focus.join(` · `)})]})]},n.id))})]})})}):(0,q.jsx)(`section`,{id:`tracks`,ref:n,className:`cy-section cy-tracks`,"data-dim":`0`,"aria-labelledby":`cy-tracks-title`,children:(0,q.jsx)(`div`,{className:`cy-wrap`,children:(0,q.jsxs)(`div`,{className:`cy-tracks__col`,children:[(0,q.jsx)(`p`,{className:`cy-label cy-plate`,"data-reveal":`l`,children:`Problem statements`}),(0,q.jsx)(`h2`,{id:`cy-tracks-title`,className:`cy-h2`,"data-chars":!0,children:`Sealed for now`}),(0,q.jsx)(`p`,{className:`cy-lead cy-lead--sm`,"data-reveal":`l`,children:ze.tracks.body}),(0,q.jsxs)(`div`,{className:`cy-sealed`,"data-reveal":`l`,children:[(0,q.jsx)(`p`,{className:`cy-label cy-sealed__label`,children:`Decrypting`}),(0,q.jsx)(Rt,{length:22,className:`cy-sealed__cipher`}),(0,q.jsx)(It,{widths:[86,64,74]}),(0,q.jsx)(Lt,{})]})]})})})}function Xf(){let e=(0,j.useMemo)(()=>bt(),[]);return(0,q.jsx)(`section`,{id:`timeline`,className:`cy-section cy-timeline`,"data-dim":`0`,"aria-labelledby":`cy-timeline-title`,children:(0,q.jsx)(`div`,{className:`cy-wrap cy-timeline__grid`,children:(0,q.jsxs)(`div`,{className:`cy-timeline__col`,children:[(0,q.jsx)(`p`,{className:`cy-label cy-plate`,"data-reveal":`r`,children:A.dateLabel}),(0,q.jsx)(`h2`,{id:`cy-timeline-title`,className:`cy-h2`,"data-chars":!0,children:`The climb`}),(0,q.jsx)(`ol`,{className:`cy-levels`,children:[...e].reverse().map((t,n)=>{let r=e.length-n;return(0,q.jsxs)(`li`,{className:`cy-level ${t.now?`is-now`:``}`,"data-level":r,children:[(0,q.jsxs)(`span`,{className:`cy-level__num cy-label`,children:[`L`,String(r).padStart(2,`0`)]}),(0,q.jsxs)(`div`,{children:[(0,q.jsxs)(`time`,{className:`cy-label cy-level__when`,children:[t.now&&(0,q.jsx)(`i`,{className:`cy-live`,"aria-hidden":!0}),t.when]}),(0,q.jsx)(`h3`,{className:`cy-level__title`,children:t.title}),(0,q.jsx)(`p`,{className:`cy-level__detail`,children:t.detail})]})]},t.title)})})]})})})}function Zf(){return(0,q.jsx)(`section`,{id:`rewards`,className:`cy-section cy-rewards`,"data-dim":`0`,"aria-labelledby":`cy-rewards-title`,children:(0,q.jsx)(`div`,{className:`cy-wrap cy-rewards__grid`,children:(0,q.jsxs)(`div`,{className:`cy-panel cy-rewards__panel`,"data-reveal":`r`,children:[(0,q.jsx)(`p`,{className:`cy-label cy-plate`,children:A.prizeLabel}),(0,q.jsxs)(`h2`,{id:`cy-rewards-title`,className:`cy-rewards__pool`,children:[(0,q.jsxs)(`span`,{className:`sr-only`,children:[A.prizeLabel,`: `]}),A.prizePool]}),(0,q.jsxs)(`p`,{className:`cy-rewards__grand`,children:[(0,q.jsx)(`strong`,{children:A.prizePoolLong}),(0,q.jsxs)(`span`,{children:[A.prizeNote,`.`]})]}),(0,q.jsxs)(`div`,{className:`cy-sealed cy-sealed--ledger`,children:[(0,q.jsx)(`p`,{className:`cy-label cy-sealed__label`,children:ze.prizes.title}),(0,q.jsx)(`p`,{className:`cy-sealed__body`,children:ze.prizes.body}),(0,q.jsx)(It,{widths:[92,70,80,58]}),(0,q.jsx)(Lt,{})]}),(0,q.jsxs)(Pt,{to:Ke.path,className:`cy-link cy-rewards__how`,children:[`How winners are picked `,(0,q.jsx)(Mt,{})]})]})})})}var Qf=[{to:Ke.path,title:`Selection & winning criteria`,body:`The two rounds, and what each one is scored on.`},{to:Ue.path,title:`Join the team`,body:`Run Yugma with the core committee, or volunteer at the event.`},{to:Ge.path,title:`Sponsor Yugma`,body:`Back the prizes, set a challenge or send mentors.`},{to:qe.path,title:`Travel together`,body:`Meet builders coming to Indore from your city.`}];function $f(){return(0,q.jsx)(`section`,{id:`more`,className:`cy-section cy-more`,"data-dim":`0.6`,"aria-labelledby":`cy-more-title`,children:(0,q.jsxs)(`div`,{className:`cy-wrap`,children:[(0,q.jsx)(`h2`,{id:`cy-more-title`,className:`cy-h2`,"data-chars":!0,children:`Go deeper`}),(0,q.jsx)(`ul`,{className:`cy-more__list`,"data-reveal":!0,children:Qf.map(e=>(0,q.jsx)(`li`,{children:(0,q.jsxs)(Pt,{to:e.to,className:`cy-more__door`,children:[(0,q.jsx)(`span`,{className:`cy-more__title`,children:e.title}),(0,q.jsx)(`span`,{className:`cy-more__body`,children:e.body}),(0,q.jsx)(Mt,{})]})},e.to))})]})})}var ep=`yugma_cashfree_test_order`,tp=119;function np(e){try{localStorage.setItem(ep,JSON.stringify(e))}catch{}}function rp(){try{return JSON.parse(localStorage.getItem(ep)??`null`)}catch{return null}}async function ip(e,t){{await new Promise(e=>setTimeout(e,250));let t=e.teamStatus===`I have a team`&&Array.isArray(e.teamMembers)?1+e.teamMembers.length:1,n=tp*t,r=`TEST-${Date.now()}`;return np({orderId:r,totalAmount:n,pricePerMember:tp,memberCount:t}),console.info(`[form test mode] created order`,r,n),{orderId:r,paymentSessionId:`test-session`,environment:`sandbox`,returnUrl:`${window.location.origin}${window.location.pathname}`,memberCount:t,totalAmount:n,pricePerMember:tp}}}async function ap(e,t,n){{let t=rp();if(await new Promise(e=>setTimeout(e,250)),!t)throw Error(`Secure payment could not be opened.`);console.info(`[form test mode] paying test order`,t.orderId,e),window.location.assign(`${n}?cashfree_order_id=${encodeURIComponent(t.orderId)}#register`);return}}async function op(e){{await new Promise(e=>setTimeout(e,250));let t=rp();if(!t||t.orderId!==e)throw Error(`Could not verify payment status.`);return{orderId:e,orderStatus:`PAID`,orderAmount:t.totalAmount,orderCurrency:`INR`}}}var sp=[`Your build`,`Your team`,`Your plan`,`Confirm`],cp={fullName:``,role:``,teamStatus:``,teamName:``,phone:``,whatsapp:``,email:``,city:``,experience:``,heard:``,teamMembers:[],portfolio:``,linkedin:``,travel:``,idea:``,aid:``,terms:!1},lp=/^\S+@\S+\.\S+$/,up=/^https?:\/\//i;function dp(e,t,n){if(e.startsWith(`member:`)){let[,n,r]=e.split(`:`),i=t.teamMembers[Number(n)];return i?r===`name`?i.name.trim()?``:`Enter your teammate's name.`:r===`github`?up.test(i.github.trim())?``:`Enter their GitHub link, starting with https://.`:up.test(i.linkedin.trim())?``:`Enter their LinkedIn link, starting with https://.`:``}switch(e){case`fullName`:return t.fullName.trim()?``:`Enter your full name.`;case`email`:return t.email.trim()?lp.test(t.email.trim())?``:`Enter a valid email, like name@domain.com.`:`Enter your email address.`;case`phone`:return t.phone.trim()?``:`Enter your phone number.`;case`whatsapp`:return n||t.whatsapp.trim()?``:`Enter your WhatsApp number, or tick the box above.`;case`city`:return t.city.trim()?``:`Enter your city.`;case`role`:return t.role?``:`Pick your primary role.`;case`experience`:return t.experience?``:`Pick your hackathon experience.`;case`heard`:return t.heard?``:`Tell us how you heard about Yugma.`;case`teamStatus`:return t.teamStatus?``:`Pick your team status.`;case`teamName`:return t.teamStatus===`I have a team`&&!t.teamName.trim()?`Enter your team name.`:``;case`teamMembers`:return t.teamStatus===`I have a team`&&!t.teamMembers.length?`Add at least one teammate, or pick another team status.`:``;case`travel`:return t.travel?``:`Choose if you can travel to Indore.`;case`terms`:return t.terms?``:`Tick this box to continue.`;default:return``}}var fp=`yugma_cashfree_pending`,pp=864e5,mp=`registration-result`;function hp(){localStorage.removeItem(fp),sessionStorage.removeItem(fp)}function gp(){try{let e=JSON.parse(localStorage.getItem(fp)??sessionStorage.getItem(fp)??`null`);if(e&&Date.now()-(e.savedAt??Date.now())<pp)return e;hp()}catch{}return null}var _p=new Set;function vp(){let[e,t]=(0,j.useState)(cp),[n,r]=(0,j.useState)(0),[i,a]=(0,j.useState)({}),[o,s]=(0,j.useState)(!1),[c,l]=(0,j.useState)(``),[u,d]=(0,j.useState)(!1),[f,p]=(0,j.useState)(!1),[m,h]=(0,j.useState)(!0),g=(0,j.useRef)(null),_=(0,j.useRef)(null),[v]=(0,j.useState)(()=>{let e=new URLSearchParams(window.location.search),t=e.get(`cashfree_order_id`)||e.get(`order_id`),n=gp();return t&&n?.orderId===t?n:null}),[y,b]=(0,j.useState)(!1),[x]=(0,j.useState)(We),S=Re()===`loading`,C=async e=>{if(_p.has(e.orderId))return;_p.add(e.orderId),d(!0),l(``),b(!0);let t=!1;try{let n=await op(e.orderId);if(n.orderStatus!==`PAID`)throw b(!1),Error(`Payment was not completed. Your answers are still here, so you can try again.`);if(n.orderCurrency!==`INR`||n.orderAmount!==e.totalAmount)throw Error(`The paid amount could not be verified. Please contact Team Yugma.`);t=!0,await qt(`Participant`,{...e.values,cashfreeOrderId:e.orderId,paymentStatus:`PAID`,paymentAmount:e.totalAmount,pricePerMember:e.pricePerMember,paidMemberCount:e.memberCount,...n.partnerRef&&{partner_ref:n.partnerRef}}),hp(),window.history.replaceState({},document.title,`${window.location.pathname}${window.location.hash}`),b(!1),s(!0)}catch(n){l(t?`Your payment went through, but your details are not saved yet. Please don't pay again: try saving once more, or contact Team Yugma with order ${e.orderId}.`:n instanceof Error?n.message:`Could not verify your payment.`)}finally{_p.delete(e.orderId),d(!1)}};(0,j.useEffect)(()=>{v&&(t(v.values),r(sp.length-1),C(v))},[v]),(0,j.useEffect)(()=>{v&&!S&&ht(mp)},[v,S]),(0,j.useEffect)(()=>{let e=e=>{e.persisted&&p(!1)};return window.addEventListener(`pageshow`,e),()=>window.removeEventListener(`pageshow`,e)},[]),(0,j.useEffect)(()=>{o&&(rf(),at()||(I.cheer++,I.cascade<1&&ct.to(I,{cascade:1,duration:4.2,ease:`power1.out`})))},[o]);let w=e=>a(t=>{if(!e.some(e=>e in t))return t;let n={...t};return e.forEach(e=>delete n[e]),n}),T=t=>a(n=>{let r=dp(t,e,m);if(!r){if(!(t in n))return n;let e={...n};return delete e[t],e}return n[t]===r?n:{...n,[t]:r}}),E=(e,n)=>{t(t=>{let r={...t,[e]:n};return e===`phone`&&m&&(r.whatsapp=String(n)),r}),w(e===`phone`&&m?[`phone`,`whatsapp`]:[String(e)])},ee=e=>{h(e),e&&t(e=>({...e,whatsapp:e.phone})),w([`whatsapp`])},te=e=>{t(t=>({...t,teamStatus:e,teamName:e===`I have a team`?t.teamName:``,teamMembers:e===`I have a team`&&t.teamMembers.length===0?[{name:``,github:``,linkedin:``}]:e===`I have a team`?t.teamMembers:[]})),w(Object.keys(i).filter(e=>e===`teamStatus`||e===`teamName`||e===`teamMembers`||e.startsWith(`member:`)))},ne=(e,n,r)=>{t(t=>({...t,teamMembers:t.teamMembers.map((t,i)=>i===e?{...t,[n]:r}:t)})),w([`member:${e}:${n}`])},D=()=>{t(e=>e.teamMembers.length<4?{...e,teamMembers:[...e.teamMembers,{name:``,github:``,linkedin:``}]}:e),w([`teamMembers`])},re=e=>{t(t=>({...t,teamMembers:t.teamMembers.filter((t,n)=>n!==e)})),w(Object.keys(i).filter(e=>e.startsWith(`member:`)))},ie=()=>{let t=[];n===0&&(t=[`fullName`,`email`,`phone`,...m?[]:[`whatsapp`],`city`,`role`,`experience`,`heard`]),n===1&&(t=[`teamStatus`],e.teamStatus===`I have a team`&&(t.push(`teamName`),e.teamMembers.length||t.push(`teamMembers`),e.teamMembers.forEach((e,n)=>t.push(`member:${n}:name`,`member:${n}:github`,`member:${n}:linkedin`)))),n===2&&(t=[`travel`]),n===3&&(t=[`terms`]);let r={};return t.forEach(t=>{let n=dp(t,e,m);n&&(r[t]=n)}),a(r),!Object.keys(r).length||(requestAnimationFrame(()=>{(_.current?.querySelector(`input[aria-invalid="true"], textarea[aria-invalid="true"], select[aria-invalid="true"], .fm-field.is-invalid button`))?.focus()}),!1)},O=async()=>{if(!(f||u)){if(y&&v)return C(v);if(ie()){if(n<sp.length-1)a({}),r(e=>e+1),requestAnimationFrame(()=>g.current?.focus());else{l(``),p(!0);try{let t=await ip(e,x?.slug);localStorage.setItem(fp,JSON.stringify({orderId:t.orderId,values:e,memberCount:t.memberCount,totalAmount:t.totalAmount,pricePerMember:t.pricePerMember,savedAt:Date.now()})),await ap(t.paymentSessionId,t.environment,t.returnUrl)}catch(e){hp(),l(e instanceof Error?e.message:`Could not start secure payment.`),p(!1)}}}}},ae=()=>{a({}),r(e=>Math.max(0,e-1)),requestAnimationFrame(()=>g.current?.focus())},oe=e.teamStatus===`I have a team`?e.teamMembers.length+1:1,se=119*oe,ce=Object.keys(i).length;return(0,q.jsx)(`section`,{id:`register`,className:`cy-section cy-register cy-participant`,"data-dim":`0`,"aria-labelledby":`cy-participant-title`,children:(0,q.jsxs)(`div`,{className:`cy-wrap cy-register__grid`,children:[(0,q.jsxs)(`div`,{className:`cy-register__intro`,children:[(0,q.jsx)(`p`,{className:`cy-label cy-plate`,"data-reveal":`l`,children:`Start building / participant registration`}),(0,q.jsx)(`h2`,{id:`cy-participant-title`,className:`cy-register__title`,"data-chars":!0,children:`Your turn.`}),(0,q.jsx)(`p`,{className:`cy-lead`,"data-reveal":`l`,children:`Every participant fills this form individually. Early bird entry is ₹119 per person. Bring a team, find one, or go solo.`}),(0,q.jsxs)(`p`,{className:`cy-register__fine`,"data-reveal":`l`,children:[`Need travel support? Visit the `,(0,q.jsx)(Pt,{to:`/travel`,children:`travel page`}),`. Questions? Contact Team Yugma.`]})]}),(0,q.jsx)(`div`,{id:mp,className:`cy-panel cy-form-panel`,"data-reveal":`r`,children:o?(0,q.jsxs)(`div`,{className:`cy-done`,role:`status`,"aria-live":`polite`,children:[(0,q.jsx)(`p`,{className:`cy-label cy-plate cy-plate--warm`,children:`Application received`}),(0,q.jsx)(`h3`,{className:`cy-done__title`,children:`The city is yours.`}),(0,q.jsx)(`p`,{className:`cy-tally__body`,children:`We received your participant registration. The team will review it and contact you with the next steps.`}),(0,q.jsxs)(`p`,{className:`cy-tally__body`,children:[`One more orange window is lit in the skyline: yours. `,(0,q.jsx)(Mf,{registered:!0,className:`cy-link`,children:`Get your postcard`})]}),(0,q.jsxs)(`p`,{className:`cy-tally__body`,children:[`For updates, join the `,(0,q.jsx)(`a`,{href:`https://chat.whatsapp.com/KY5R7yE8KBNL6w9znNcm9c`,target:`_blank`,rel:`noopener noreferrer`,children:`WhatsApp group`}),`.`]})]}):(0,q.jsxs)(q.Fragment,{children:[x&&(0,q.jsxs)(`p`,{className:`cy-partner-ref`,children:[`Registering via `,(0,q.jsx)(`strong`,{children:x.name})]}),(0,q.jsxs)(`form`,{className:`fm-form cy-form`,ref:_,noValidate:!0,onSubmit:e=>{e.preventDefault(),O()},children:[(0,q.jsx)(Bt,{steps:sp,current:n,label:`Participant registration progress`,headingRef:g}),(0,q.jsxs)(Ht,{children:[n===0&&(0,q.jsxs)(q.Fragment,{children:[(0,q.jsxs)(Wt,{title:`About you`,children:[(0,q.jsx)(Vt,{id:`participant-fullName`,name:`fullName`,label:`Full name *`,value:e.fullName,onChange:e=>E(`fullName`,e.target.value),onBlur:()=>T(`fullName`),placeholder:`Ada Lovelace`,autoComplete:`name`,enterKeyHint:`next`,error:i.fullName}),(0,q.jsx)(Vt,{id:`participant-email`,name:`email`,label:`Email address *`,type:`email`,inputMode:`email`,autoComplete:`email`,value:e.email,onChange:e=>E(`email`,e.target.value),onBlur:()=>T(`email`),placeholder:`you@domain.com`,enterKeyHint:`next`,error:i.email})]}),(0,q.jsxs)(Wt,{title:`Contact`,children:[(0,q.jsx)(Vt,{id:`participant-phone`,name:`phone`,label:`Phone number *`,type:`tel`,inputMode:`tel`,autoComplete:`tel`,value:e.phone,onChange:e=>E(`phone`,e.target.value),onBlur:()=>T(`phone`),placeholder:`+91 00000 00000`,enterKeyHint:`next`,error:i.phone}),(0,q.jsx)(Vt,{id:`participant-city`,name:`city`,label:`City *`,autoComplete:`address-level2`,value:e.city,onChange:e=>E(`city`,e.target.value),onBlur:()=>T(`city`),placeholder:`Indore`,enterKeyHint:`next`,error:i.city}),(0,q.jsx)(Kt,{id:`participant-sameWhatsapp`,name:`sameWhatsapp`,full:!0,checked:m,onChange:ee,children:`WhatsApp number is the same as contact number`}),!m&&(0,q.jsx)(Vt,{full:!0,id:`participant-whatsapp`,name:`whatsapp`,label:`WhatsApp number *`,type:`tel`,inputMode:`tel`,autoComplete:`tel`,value:e.whatsapp,onChange:e=>E(`whatsapp`,e.target.value),onBlur:()=>T(`whatsapp`),placeholder:`+91 00000 00000`,enterKeyHint:`next`,error:i.whatsapp})]}),(0,q.jsxs)(Wt,{title:`Experience`,children:[(0,q.jsx)(Ut,{id:`participant-role`,name:`role`,label:`Primary role *`,options:[`Developer`,`Designer`,`Data / AI`,`Product`,`Student`,`Other`],value:e.role,onChange:e=>E(`role`,String(e)),onBlur:()=>T(`role`),error:i.role}),(0,q.jsx)(Ut,{id:`participant-experience`,name:`experience`,label:`Hackathon experience *`,options:[`First hackathon`,`1–3 hackathons`,`4 or more`],value:e.experience,onChange:e=>E(`experience`,String(e)),onBlur:()=>T(`experience`),error:i.experience}),(0,q.jsx)(Ut,{id:`participant-heard`,name:`heard`,label:`How did you hear about us? *`,options:[`Social Media`,`University`,`Friend / Referral`,`Other`],value:e.heard,onChange:e=>E(`heard`,String(e)),onBlur:()=>T(`heard`),error:i.heard})]})]}),n===1&&(0,q.jsx)(q.Fragment,{children:(0,q.jsxs)(Wt,{title:`Your team`,children:[(0,q.jsx)(Ut,{id:`participant-teamStatus`,name:`teamStatus`,label:`Team status *`,options:[`I have a team`,`Find me a team`,`Going solo`],value:e.teamStatus,onChange:e=>te(String(e)),onBlur:()=>T(`teamStatus`),error:i.teamStatus}),e.teamStatus===`I have a team`&&(0,q.jsx)(Vt,{full:!0,id:`participant-teamName`,name:`teamName`,label:`Team name *`,value:e.teamName,onChange:e=>E(`teamName`,e.target.value),onBlur:()=>T(`teamName`),placeholder:`Team name`,autoComplete:`organization`,enterKeyHint:`next`,error:i.teamName}),e.teamStatus===`I have a team`&&(0,q.jsxs)(`div`,{className:`fm-field fm-field--full fm-subgroup cy-teammates${i.teamMembers?` is-invalid`:``}`,children:[(0,q.jsx)(`p`,{className:`fm-subgroup__title`,children:`Teammates — maximum 5 people total`}),(0,q.jsx)(`p`,{className:`fm-hint`,children:`Add up to 4 teammates besides yourself. Every teammate needs GitHub and LinkedIn.`}),e.teamMembers.map((e,t)=>(0,q.jsxs)(`div`,{className:`cy-team-member`,children:[(0,q.jsxs)(`p`,{className:`cy-team-member__title`,children:[`Member `,t+2]}),(0,q.jsxs)(`div`,{className:`fm-grid`,children:[(0,q.jsx)(Vt,{full:!0,id:`participant-member-${t}-name`,label:`Name *`,value:e.name,onChange:e=>ne(t,`name`,e.target.value),onBlur:()=>T(`member:${t}:name`),placeholder:`Teammate name`,autoComplete:`off`,enterKeyHint:`next`,error:i[`member:${t}:name`]}),(0,q.jsx)(Vt,{id:`participant-member-${t}-github`,label:`GitHub URL *`,type:`url`,inputMode:`url`,autoComplete:`url`,value:e.github,onChange:e=>ne(t,`github`,e.target.value),onBlur:()=>T(`member:${t}:github`),placeholder:`https://github.com/you`,enterKeyHint:`next`,error:i[`member:${t}:github`]}),(0,q.jsx)(Vt,{id:`participant-member-${t}-linkedin`,label:`LinkedIn URL *`,type:`url`,inputMode:`url`,autoComplete:`url`,value:e.linkedin,onChange:e=>ne(t,`linkedin`,e.target.value),onBlur:()=>T(`member:${t}:linkedin`),placeholder:`https://linkedin.com/in/you`,enterKeyHint:`next`,error:i[`member:${t}:linkedin`]})]}),(0,q.jsx)(`button`,{type:`button`,className:`fm-back`,onClick:()=>re(t),children:`Remove teammate`})]},t)),i.teamMembers&&(0,q.jsx)(`p`,{className:`fm-error`,id:`participant-teamMembers-error`,children:i.teamMembers}),e.teamMembers.length<4&&(0,q.jsx)(`button`,{type:`button`,className:`fm-back cy-teammates__add`,onClick:D,children:`+ Add teammate`})]})]})}),n===2&&(0,q.jsxs)(q.Fragment,{children:[(0,q.jsxs)(Wt,{title:`Experience`,children:[(0,q.jsx)(Vt,{id:`participant-portfolio`,name:`portfolio`,label:`GitHub or portfolio URL — optional`,type:`url`,inputMode:`url`,autoComplete:`url`,value:e.portfolio,onChange:e=>E(`portfolio`,e.target.value),placeholder:`github.com/you`,enterKeyHint:`next`}),(0,q.jsx)(Vt,{id:`participant-linkedin`,name:`linkedin`,label:`LinkedIn profile — optional`,type:`url`,inputMode:`url`,autoComplete:`url`,value:e.linkedin,onChange:e=>E(`linkedin`,e.target.value),placeholder:`linkedin.com/in/you`,enterKeyHint:`next`})]}),(0,q.jsxs)(Wt,{title:`Your plan`,children:[(0,q.jsx)(Ut,{id:`participant-travel`,name:`travel`,label:`Can you travel to Indore? *`,options:[`I can travel to Indore`,`I really need an online option`],value:e.travel,onChange:e=>E(`travel`,String(e)),onBlur:()=>T(`travel`),error:i.travel}),(0,q.jsx)(Gt,{full:!0,id:`participant-idea`,name:`idea`,label:`Project idea — optional`,rows:4,value:e.idea,onChange:e=>E(`idea`,e.target.value),placeholder:`What would you like to build?`,autoComplete:`off`}),(0,q.jsx)(Ut,{id:`participant-aid`,name:`aid`,label:`Do you need financial aid? — optional`,options:[`Yes`,`No`],value:e.aid,onChange:e=>E(`aid`,String(e))})]})]}),n===3&&(0,q.jsxs)(Wt,{title:`Confirm`,children:[(0,q.jsxs)(`div`,{className:`cy-payment-summary fm-field--full`,children:[(0,q.jsx)(`p`,{className:`fm-label`,children:`Payment summary`}),(0,q.jsxs)(`div`,{className:`cy-payment-summary__rows`,children:[(0,q.jsx)(`span`,{children:`Registered members`}),(0,q.jsx)(`strong`,{children:oe}),(0,q.jsx)(`span`,{children:`Price per member`}),(0,q.jsx)(`strong`,{children:`₹119`}),(0,q.jsx)(`span`,{className:`cy-payment-summary__total-label`,children:`Total payable`}),(0,q.jsxs)(`strong`,{className:`cy-payment-summary__total`,children:[`₹`,se]})]}),(0,q.jsx)(`p`,{className:`fm-hint`,children:`One combined secure payment is collected for the whole team. Every member is charged equally at ₹119 per person. Your details are saved when you continue to payment.`})]}),(0,q.jsxs)(Kt,{id:`participant-terms`,name:`terms`,full:!0,checked:e.terms,onChange:e=>E(`terms`,e),onBlur:()=>T(`terms`),error:i.terms,children:[`I agree to the buildathon `,(0,q.jsx)(Pt,{to:`/code-of-conduct`,children:`code of conduct`}),` and event guidelines.`]})]})]}),ce>0&&(0,q.jsx)(`p`,{className:`fm-alert`,role:`alert`,children:`Please fix the highlighted fields before continuing.`}),c&&(0,q.jsx)(`p`,{className:`fm-alert`,role:`alert`,children:c}),(0,q.jsxs)(`div`,{className:`fm-nav`,children:[n>0?(0,q.jsx)(`button`,{type:`button`,className:`fm-back`,disabled:f||u||y,onClick:ae,children:`← Back`}):(0,q.jsx)(`span`,{}),(0,q.jsx)(_t,{type:`submit`,variant:`primary`,loading:f||u,disabled:f||u,children:f?`Submitting…`:u?`Checking payment`:y?`Try again`:n<sp.length-1?`Continue`:`Pay ₹${se} & submit`})]})]})]})})]})})}function yp(){return(0,q.jsx)(vp,{})}var bp=e({default:()=>wp}),xp=`https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=JetBrains+Mono:wght@400;500&family=Onest:wght@400;500;600&display=swap`,Sp=[`top`,`intro`,`why`,`tracks`,`timeline`,`rewards`,`judges`,`partners`,`organizers`,`more`,`register`,`faq`],Cp=e=>e;function wp(){ot(xp);let e=nt(),t=(0,j.useRef)(null),[n,r]=(0,j.useState)(!1),[i,a]=(0,j.useState)(!1),o=(0,j.useCallback)(()=>{a(!0),r(!0)},[]),s=Le(n),c=Ye(),[l,u]=(0,j.useState)(!0),d=tt(Sp),f=(0,j.useMemo)(()=>Ze().isMobile?{}:Qe()?{dpr:[1,1.25],samples:0,tier:`medium`}:{dpr:[1,1.5]},[]);(0,j.useEffect)(()=>{Bn(),document.title=Be.title;let e=window.setTimeout(()=>r(!0),9e3);return document.fonts?.ready.then(()=>lt.refresh()),()=>window.clearTimeout(e)},[]);let[p,m]=(0,j.useState)(!1),h=(0,j.useRef)(!1);return(0,j.useEffect)(()=>{let e=window.setTimeout(()=>m(!i),i?1400:4500);return()=>window.clearTimeout(e)},[i]),(0,j.useEffect)(()=>{if(s&&!i&&(h.current=!0),!s||!i)return;let t=e||h.current;ct.to(I,{ignition:1,duration:t?0:3.4,delay:t?0:.3,ease:`power2.inOut`})},[s,i,e]),(0,j.useEffect)(()=>{let e=document.documentElement,t=()=>e.style.setProperty(`--day`,F(-8,4,bs.sun.alt).toFixed(2));t();let n=Es(t);return()=>{n(),e.style.removeProperty(`--day`)}},[]),pt(!e),(0,j.useEffect)(()=>{if(c)return mt(!0),()=>mt(!1)},[c,e]),ft(fr,I),et(t),ff(t,{ready:s,reduced:e,onSceneActive:(0,j.useCallback)(e=>u(t=>t===e?t:e),[])}),(0,q.jsxs)(`div`,{className:`cy`,ref:t,children:[(0,q.jsx)($e,{className:i?`cy-canvas is-on`:`cy-canvas`,camera:{fov:42,position:[1.2,65.7,8]},onReady:o,selfReady:!0,ladder:Cp,active:l&&!(c&&n),qualityOverride:f,fallback:(0,q.jsx)(Af,{}),children:(t,n)=>(0,q.jsx)(df,{quality:t,reduced:e,onReady:n})}),p&&(0,q.jsx)(Af,{}),(0,q.jsx)(`div`,{className:`cy-shade`,"aria-hidden":!0}),(0,q.jsx)(kt,{}),(0,q.jsx)(Ot,{active:d}),(0,q.jsxs)(`main`,{children:[(0,q.jsx)(Wf,{live:i&&Id()}),(0,q.jsx)(Gf,{}),(0,q.jsx)(Kf,{}),(0,q.jsx)(Yf,{}),(0,q.jsx)(Xf,{}),(0,q.jsx)(Zf,{}),(0,q.jsx)(Dt,{}),(0,q.jsx)(Et,{}),(0,q.jsx)(Tt,{}),(0,q.jsx)($f,{}),(0,q.jsx)(yp,{}),(0,q.jsx)(zt,{})]}),(0,q.jsx)(At,{})]})}export{Ld as a,Xo as c,wp as default,Df as i,wf as n,bs as o,Ef as r,Yo as s,bp as t};