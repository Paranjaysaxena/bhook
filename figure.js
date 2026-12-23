/* The person on the home screen. k is calories eaten / daily target:
   0 = hungry, about 1 = well fed and happy, above 1 = the belly grows, up to 1.8. Seen from the side so the belly shows. He starts fresh each day. */
const Figure = (() => {
  const mix = (a,b,t) => a+(b-a)*t, clamp = (x,a,b) => Math.max(a,Math.min(b,x));
  const at = (k,a,b,c) => k<=1 ? mix(a,b,Math.max(0,k)) : mix(b,c,clamp((k-1)/.8,0,1));   // thin, healthy, very full
  const f = n => n.toFixed(1);
  /* Side view, facing right, in white tones only. ink is the dark green behind him, used for thin lines */
  function draw(k,{woman=false,chew=false}={}) {
    k = clamp(k,0,1.8); const white = '#fff', soft = '#e4eee8', mid = '#c6d7cd', deep = '#9db5a8', ink = '#0a4a2f';
    const hungryBy = clamp(1-k/.4,0,1), overBy = clamp((k-1.05)/.35,0,1), bend = (a,b,c) => a*hungryBy+c*overBy+b*(1-hungryBy-overBy);
    const chest = at(k,13,17,31), belly = at(k,5,17,84), by = at(k,146,150,157), low = at(k,12,24,37), back = at(k,-15,-18,-30), seat = at(k,-17,-22,-37), leg = at(k,11,15,25), jaw = at(k,0,0,1), F = at(k,.92,1,1.13);
    const hungry = k<.3, happy = k>=.75 && k<=1.12, stuffed = k>1.45, line = (d,w=2,c=ink,o=1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${f(o)}"/>`;
    const front = `C${f(chest+3)} 98 ${f(chest+4)} 110 ${f(chest+1)} 120C${f(mix(chest,belly,.62))} ${f(by-at(k,20,21,34))} ${f(belly)} ${f(by-at(k,14,14,25))} ${f(belly)} ${f(by)}C${f(belly)} ${f(by+low*.8)} ${f(mix(14,belly,.62))} ${f(at(k,178,180,190))} ${f(at(k,11,15,24))} 184`;
    const body = `M7 88${front}L${f(seat*.8)} 186C${f(seat-3)} 180 ${f(seat-2)} 164 ${f(back+3)} 152C${f(back-1)} 136 ${f(back-6)} 116 ${f(at(k,-15,-17,-23))} 104Q-14 94 -8 88Z`;
    const limb = (x,c,sh) => `<path d="M${f(x)} 182V212" stroke="${c}" stroke-width="${f(leg)}"/><path d="M${f(x-leg*.55)} 221v-7q0 -4 4 -4h${f(leg*.75)}q2 5 9 6q6 1 6 5z" fill="${sh}"/>`;
    const thigh = (x,c) => `<path d="M${f(x-leg*.72)} 176H${f(x+leg*.8)}L${f(x+leg*.68)} 201H${f(x-leg*.68)}Z" fill="${c}"/>`;
    // the near arm: holds the stomach when hungry, hangs when well fed, rests on the belly when full
    const sx = at(k,-3,-3,-5), hx = bend(belly+1,3,belly*.72), hy = bend(150,171,by-at(k,14,14,26)), ex = bend(-17,-9,at(k,-10,-10,-2)), ey = bend(138,140,143), A = at(k,8,10,16);
    const arm = `<path d="M${f(sx)} 108Q${f(ex)} ${f(mix(108,ey,.6))} ${f(ex)} ${f(ey)}Q${f(ex+2)} ${f(mix(ey,hy,.7))} ${f(hx)} ${f(hy)}"`;
    const eye = stuffed ? line('M10 55q4 3 8 0',2.4) : `<ellipse class="blink" cx="14" cy="54" rx="2.300" ry="3.200" fill="${ink}"/>`;
    const mouth = chew ? `<ellipse class="chew" cx="17" cy="76" rx="5" ry="4" fill="${ink}"/>` : hungry ? line('M12 79q4 -5 9 -3') : happy ? `<path d="M9 73q6 2 13 0q0 8 -6 8t-7 -8z" fill="${ink}"/>` : stuffed ? `<ellipse cx="18" cy="76" rx="2.600" ry="2.600" fill="${ink}"/>` : line('M11 75q4 3 10 0');
    return `<g transform="translate(${f(at(k,0,-2,-26))} 0)"><ellipse cx="${f(at(k,2,4,20))}" cy="222" rx="${f(at(k,30,36,66))}" ry="5.500" fill="#06331f" opacity=".55"/>
    ${limb(at(k,4,5,8),mid,mid)}${limb(at(k,-5,-6,-10),soft,white)}${thigh(at(k,4,5,8),deep)}${thigh(at(k,-5,-6,-10),mid)}
    <g class="breathe"><path d="${body}" fill="${white}"/><clipPath id="bd"><path d="${body}"/></clipPath>
    <g clip-path="url(#bd)"><path d="M${f(back-12)} 90Q${f(back+13)} 140 ${f(seat+14)} 190H-60V90Z" fill="${soft}"/>
    ${overBy>0?`<path d="M${f(back)} ${f(181-overBy*3)}Q${f(belly*.45)} ${f(by+low*mix(1.05,.62,overBy))} ${f(belly+6)} ${f(by+low*mix(.95,.18,overBy))}V205H-60Z" fill="${mid}"/>${line(`M${f(back)} ${f(181-overBy*3)}Q${f(belly*.45)} ${f(by+low*mix(1.05,.62,overBy))} ${f(belly+6)} ${f(by+low*mix(.95,.18,overBy))}`,1.8,ink,.55)}`:line(`M${f(seat)} 180Q0 184 ${f(belly+6)} 178`,1.8,ink,.45)}</g>
    ${k>1.4?`<path d="M${f(belly*.93)} ${f(by+low*.42)}q-4 0 -4 4" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round" opacity=".7"/>`:''}
    ${arm} fill="none" stroke="${ink}" stroke-width="${f(A+3)}" stroke-linecap="round" opacity=".28"/>${arm} fill="none" stroke="${soft}" stroke-width="${f(A)}" stroke-linecap="round"/>
    <path d="M${f(sx)} 108Q${f(mix(sx,ex,.8))} 116 ${f(mix(sx,ex,.9))} 127" fill="none" stroke="${white}" stroke-width="${f(A+6)}" stroke-linecap="round"/>${line(`M${f(mix(sx,ex,.9)-A*.62)} 134q${f(A*.6)} 4 ${f(A*1.3)} 0`,1.8,ink,.45)}</g>
    <g class="head"><path d="M-9 78H8L${f(8+jaw*4)} 97Q0 102 -10 95Z" fill="${mid}"/><g transform="translate(0 60) scale(${F.toFixed(3)}) translate(0 -60)">
    ${woman?`<path d="M-8 28C-34 28 -30 66 -31 96Q-20 104 -9 96L-6 60Z" fill="${deep}"/>`:''}
    ${jaw>.15?`<ellipse cx="7" cy="${f(86+jaw*3)}" rx="${f(13+jaw*3)}" ry="${f(5+jaw*5)}" fill="${soft}"/>`:''}
    <path d="M-20 60C-24 34 -5 25 8 29C18 32 21 41 20 49L27.500 61Q28.500 65.500 22 66.500L23 71.500L21 74.500L22.500 78.500Q22 ${f(88+jaw*2)} 11 ${f(89+jaw*2)}L2 ${f(87+jaw*3)}C-12 88 -19 78 -20 60Z" fill="${white}"/>
    <path d="M-21 64C-28 34 -8 21 8 23C20 25 23 33 21 41C12 37 6 40 0 46C-3 50 -4 54 -5 58L-10 58L-11 70Q-19 72 -21 64Z" fill="${deep}"/>
    <path d="M-7 58q7 -4 7 3q0 6 -5 6" fill="${soft}" stroke="${ink}" stroke-width="1.600" stroke-linecap="round" opacity=".9"/>
    ${line(hungry?'M9 48L18 44':'M9 46Q14 43 19 46',2.4)}${eye}${mouth}${woman?'':`<path d="M9 71q7 -6 14 -3q-1 5 -14 3z" fill="${deep}"/>`}
    ${stuffed?`<path d="M-1 36q5 8 0 11q-5 -3 0 -11z" fill="${white}" stroke="${ink}" stroke-width="1" transform="translate(30 0)"/>`:''}</g></g>
    ${hungry?`<g class="growl" stroke="#fff" stroke-width="2.200" fill="none" stroke-linecap="round"><path d="M32 158q5 -4 0 -9t0 -9"/><path d="M41 155q4 -3 0 -7t0 -7"/></g>`:''}</g>`;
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
