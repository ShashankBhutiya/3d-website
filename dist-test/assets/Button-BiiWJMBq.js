import{Ot as e}from"./vendor-3d-B2h-In44.js";import{n as t}from"./vendor-react-Cx43Ll7-.js";function n(e){let t=e>>>0;return()=>{t|=0,t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var r=`
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
             mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
}
`,i=e(),a=(0,i.jsx)(`svg`,{viewBox:`0 0 20 12`,width:`18`,height:`11`,"aria-hidden":`true`,focusable:`false`,children:(0,i.jsx)(`path`,{d:`M0 6h18M13 1l5 5-5 5`,fill:`none`,stroke:`currentColor`,strokeWidth:`1.6`})});function o(e){let{variant:n=`primary`,size:r=`md`,block:o=!1,loading:s=!1,className:c,children:l,...u}=e,d=[`lk`,`lk--${n}`,r===`sm`?`lk--sm`:``,o?`lk--block`:``,s?`is-loading`:``,c??``].filter(Boolean).join(` `),f=(0,i.jsxs)(i.Fragment,{children:[(0,i.jsx)(`span`,{className:`lk__frame`,"aria-hidden":`true`}),(0,i.jsx)(`span`,{className:`lk__label`,children:(0,i.jsx)(`span`,{className:`lk__text`,children:l})}),(0,i.jsxs)(`span`,{className:`lk__cell`,"aria-hidden":`true`,children:[(0,i.jsxs)(`span`,{className:`lk__arrows`,children:[(0,i.jsx)(`span`,{className:`lk__arrow lk__arrow--out`,children:a}),(0,i.jsx)(`span`,{className:`lk__arrow lk__arrow--in`,children:a})]}),(0,i.jsx)(`span`,{className:`lk__spinner`})]})]});if(typeof u.to==`string`){let{to:e,...n}=u;return(0,i.jsx)(t,{to:e,...n,className:d,children:f})}if(typeof u.href==`string`){let{href:e,...t}=u;return(0,i.jsx)(`a`,{href:e,...t,className:d,children:f})}return(0,i.jsx)(`button`,{...u,className:d,children:f})}export{r as n,n as r,o as t};