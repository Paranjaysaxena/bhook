/* The person on the home screen. k is calories eaten / daily target:
   0 = hungry, about 1 = well fed and happy, above 1 = the belly grows, up to 1.8. He starts fresh each day. */
const Figure = (() => {
  const mix = (a,b,t) => a+(b-a)*t, clamp = (x,a,b) => Math.max(a,Math.min(b,x));
  const at = (k,a,b,c) => k<=1 ? mix(a,b,Math.max(0,k)) : mix(b,c,clamp((k-1)/.8,0,1));   // thin, healthy, very full
  const f = n => n.toFixed(1);
  function draw(k,{woman=false,chew=false}={}) {
    k = clamp(k,0,1.8); const W = at(k,20,28,66), S = at(k,25,30,41), H = at(k,19,25,46), L = at(k,10,13,21), A = at(k,8,10.5,17), F = at(k,21,24.5,34), J = at(k,0,0,1);
    const skin = '#b9774b', dark = '#9c5f38', hair = '#221815', shirt = '#ef6a4c', shade = '#d4512f', shorts = '#234a73';
    // chest runs down to the hips; the belly is a round shape in front of it
    const w = at(k,20,27,46), cy = at(k,150,150,150), ry = at(k,20,27,46), over = clamp((k-1.12)*2.2,0,1);
    const chest = `M${f(-S)} 103C${f(-S-2)} 125 ${f(-w)} 135 ${f(-w)} 158L${f(-H)} 182Q0 188 ${f(H)} 182L${f(w)} 158C${f(w)} 135 ${f(S+2)} 125 ${f(S)} 103Q0 91 ${f(-S)} 103Z`;
    const belly = (dy,r) => `M${f(-W)} ${f(cy-dy)}C${f(-W)} ${f(cy-dy-r*1.05)} ${f(W)} ${f(cy-dy-r*1.05)} ${f(W)} ${f(cy-dy)}C${f(W)} ${f(cy-dy+r*1.12)} ${f(-W)} ${f(cy-dy+r*1.12)} ${f(-W)} ${f(cy-dy)}Z`;
    const arm = s => { const x = s*(S-3), e = s*(Math.max(S,W*.96)+at(k,5,7,6)), h = s*(Math.max(w,W*.93)+at(k,3,6,9)); return `<path d="M${f(x)} 109Q${f(s*(S+at(k,6,8,16)))} 120 ${f(e)} 145Q${f(e)} 158 ${f(h)} 170" fill="none" stroke="${s>0?dark:skin}" stroke-width="${f(A)}" stroke-linecap="round"/><path d="M${f(x)} 109Q${f(s*(S+at(k,4,6,13)))} 117 ${f(s*(S+at(k,5,7,19)))} 131" fill="none" stroke="${s>0?shade:shirt}" stroke-width="${f(A+6)}" stroke-linecap="round"/>`; };
    const leg = s => `<path d="M${f(s*H*.52)} 184V${212}" stroke="${s>0?dark:skin}" stroke-width="${f(L)}" stroke-linecap="round"/><path d="M${f(s*H*.52-L*.55)} 214h${f(L*1.1)}q${s*2+6} 1 ${s>0?8:2} 9h${f(-L*1.1-(s>0?8:2)-(s>0?0:8))}q-1 -8 ${s>0?0:2} -9z" fill="#f7f3ea"/>`;
    const hungry = k<.3, happy = k>=.75 && k<=1.12, full = k>1.12, stuffed = k>1.45, ey = 57, ex = F*.4;
    const eyes = stuffed ? [-1,1].map(s => `<path d="M${f(s*ex-5)} ${ey}q5 4 10 0" stroke="${hair}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join('') : `<g class="blink">${[-1,1].map(s => `<ellipse cx="${f(s*ex)}" cy="${ey}" rx="3" ry="${full?2.6:3.8}" fill="${hair}"/><circle cx="${f(s*ex+1)}" cy="${ey-1.4}" r="1" fill="#fff"/>`).join('')}</g>`;
    const brow = [-1,1].map(s => `<path d="M${f(s*(ex-5))} 47L${f(s*(ex+5))} ${hungry?51:49}" stroke="${hair}" stroke-width="2.6" stroke-linecap="round"/>`).join('');
    const mouth = chew ? `<ellipse class="chew" cx="0" cy="75" rx="6" ry="5" fill="#5d1f1a"/>` : hungry ? `<path d="M-7 78q7 -7 14 0" stroke="#5d1f1a" stroke-width="2.4" fill="none" stroke-linecap="round"/>` : happy ? `<path d="M-10 71h20q-2 11 -10 11t-10 -11z" fill="#5d1f1a"/><path d="M-8.500 71h17l-1 3.500h-15z" fill="#fff"/>` : stuffed ? `<ellipse cx="0" cy="76" rx="4" ry="3.200" fill="#5d1f1a"/>` : `<path d="M-8 73q8 ${full?5:8} 16 0" stroke="#5d1f1a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    const tash = woman ? '' : `<path d="M0 67q-6 -4 -12 2q7 2 12 0q5 2 12 0q-6 -6 -12 -2z" fill="${hair}"/>`;
    const id = 'bd'; // clip for the shaded side
    return `<ellipse cx="0" cy="224" rx="${f(at(k,34,42,72))}" ry="6" fill="#06331f" opacity=".55"/>
    ${woman?`<path d="M${f(-F-4)} 54Q${f(-F-8)} 98 ${f(-F+4)} 104H${f(F-4)}Q${f(F+8)} 98 ${f(F+4)} 54Z" fill="${hair}"/>`:''}
    ${leg(-1)}${leg(1)}<path d="M${f(-H)} 170H${f(H)}L${f(H*.52+L*.75)} 200H${f(2)}L0 188L-2 200H${f(-H*.52-L*.75)}Z" fill="${shorts}"/>
    <g class="breathe"><clipPath id="${id}"><path d="${chest}"/><path d="${belly(over*7,ry)}"/></clipPath>
    <path d="${chest}" fill="${shirt}"/>${over?`<path d="${belly(0,ry)}" fill="${skin}"/><path d="M-3.500 ${f(cy+ry*.72)}q3.500 3.500 7 0" stroke="${dark}" stroke-width="2.200" fill="none" stroke-linecap="round" opacity="${f(clamp((k-1.35)*4,0,1))}"/>`:''}
    <path d="${belly(over*7,ry)}" fill="${shirt}"/><path clip-path="url(#${id})" d="M${f(W*.4)} 90Q${f(W*.78)} 145 ${f(W*.25)} 200H99V90Z" fill="${shade}"/>
    ${k>1.05?`<path d="M${f(-W*.5)} ${f(cy-ry*.62)}Q0 ${f(cy-ry*.86)} ${f(W*.5)} ${f(cy-ry*.62)}" stroke="${shade}" stroke-width="2" fill="none" stroke-linecap="round" opacity="${f(clamp((k-1.05)*3,0,.8))}"/>`:''}${arm(-1)}${arm(1)}</g>
    <g class="head"><path d="M-9 78h18v20q-9 7 -18 0z" fill="${dark}"/>${J>.25?`<ellipse cx="0" cy="${f(84+J*3)}" rx="${f(F*.72)}" ry="${f(6+J*4)}" fill="${dark}"/>`:''}
    <circle cx="${f(-F)}" cy="61" r="5" fill="${skin}"/><circle cx="${f(F)}" cy="61" r="5" fill="${dark}"/>
    <path d="M${f(-F)} 54C${f(-F)} 26 ${f(F)} 26 ${f(F)} 54C${f(F+J*3)} 80 ${f(F*.55)} 90 0 90S${f(-F-J*3)} 80 ${f(-F)} 54Z" fill="${skin}"/>
    <path d="M${f(-F-1)} 53C${f(-F-3)} 22 ${f(-F*.2)} 20 6 22C${f(F)} 22 ${f(F+4)} 36 ${f(F+1)} 53C${f(F-2)} 44 ${f(F*.6)} 39 ${f(F*.1)} 40C${f(-F*.5)} 41 ${f(-F*.8)} 44 ${f(-F-1)} 53Z" fill="${hair}"/>
    ${brow}${eyes}<path d="M0 59q3 5 -1 6" stroke="${dark}" stroke-width="2" fill="none" stroke-linecap="round"/>${k>.6?[-1,1].map(s => `<circle cx="${f(s*F*.62)}" cy="69" r="${f(3.5+J*2)}" fill="#e0654a" opacity=".45"/>`).join(''):''}${mouth}${tash}
    ${stuffed?`<path d="M${f(F+7)} 40q5 8 0 11q-5 -3 0 -11z" fill="#8fd3ff"/>`:''}</g>
    ${hungry?`<g class="growl" stroke="#fff" stroke-width="2.200" fill="none" stroke-linecap="round" opacity=".85"><path d="M-46 146q-4 -4 0 -8t0 -8"/><path d="M46 146q4 -4 0 -8t0 -8"/></g>`:''}`;
  }
  let shown = null, frame = 0, chewUntil = 0;
  /* Moves smoothly from the last shape to the new one, chewing when food was just added */
  function show(g,k,opt={}) {
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches; cancelAnimationFrame(frame);
    if (shown===null || still || opt.jump) { shown = k; g.innerHTML = draw(k,opt); return; }
    const from = shown, t0 = performance.now(), ate = k > from + .001; if (Math.abs(k-from)<.001 && performance.now()>chewUntil) { g.innerHTML = draw(k,opt); return; }
    if (ate) chewUntil = t0+1500; const chewing = performance.now()<chewUntil, D = 1500;
    const go = now => { const t = clamp((now-t0)/D,0,1), e = t<.5?2*t*t:1-((-2*t+2)**2)/2; shown = mix(from,k,e); g.innerHTML = draw(shown,{...opt,chew:chewing && t<1}); if (t<1) frame = requestAnimationFrame(go); }; frame = requestAnimationFrame(go);
  }
  return {draw,show};
})();
if (typeof module !== 'undefined') module.exports = Figure;
