/* The person on the home screen. k is calories eaten / daily target:
   0 = hungry, about 1 = well fed and happy, above 1 = the belly grows, up to 1.8. Seen from the side so the belly shows. He starts fresh each day. */
const Figure = (() => {
  const mix = (a,b,t) => a+(b-a)*t, clamp = (x,a,b) => Math.max(a,Math.min(b,x));
  const at = (k,a,b,c) => k<=1 ? mix(a,b,Math.max(0,k)) : mix(b,c,clamp((k-1)/.8,0,1));   // thin, healthy, very full
  const f = n => n.toFixed(1);
  /* Side view, facing right: flat colours, dark outline, big head */
  function draw(k,{woman=false,chew=false}={}) {
    k = clamp(k,0,1.8);
    const skin = '#fbd3b0', skin2 = '#eeb08a', blush = '#f08a78', ink = '#3b2116', hair = '#6b3e22', hair2 = '#8f5a34', shirt = '#2fa4e7', shirt2 = '#1b7fbd', jean = '#3b5ba9', jean2 = '#2a4283', shoe = '#e8433f', white = '#fff';
    const hungryBy = clamp(1-k/.4,0,1), overBy = clamp((k-1.05)/.35,0,1), bend = (a,b,c) => a*hungryBy+c*overBy+b*(1-hungryBy-overBy);
    const chest = at(k,14,19,31), belly = at(k,8,20,84), by = at(k,148,152,157), low = at(k,14,24,36), back = at(k,-16,-20,-31), seat = at(k,-18,-23,-37), leg = at(k,13,17,26), jaw = at(k,0,0,1), F = at(k,1.14,1.2,1.32);
    const hungry = k<.3, happy = k>=.75 && k<=1.12, stuffed = k>1.45, O = `stroke="${ink}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
    const line = (d,w=2.4,c=ink,o=1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${f(o)}"/>`;
    const front = `C${f(chest+3)} 104 ${f(chest+4)} 114 ${f(chest+1)} 123C${f(mix(chest,belly,.62))} ${f(by-at(k,18,20,33))} ${f(belly)} ${f(by-at(k,13,14,25))} ${f(belly)} ${f(by)}C${f(belly)} ${f(by+low*.8)} ${f(mix(15,belly,.62))} ${f(at(k,180,181,190))} ${f(at(k,13,17,25))} 186`;
    const body = `M8 97${front}L${f(seat*.8)} 188C${f(seat-3)} 182 ${f(seat-2)} 166 ${f(back+3)} 154C${f(back-1)} 140 ${f(back-6)} 122 ${f(at(k,-16,-19,-25))} 110Q-15 101 -8 97Z`;
    const shoeAt = (x,c) => `<path d="M${f(x-leg*.62)} 221v-9q0 -3 4 -3h${f(leg*.8)}q2 5 10 6q8 1 8 6z" fill="${c}" ${O}/><path d="M${f(x-leg*.62)} 221H${f(x+leg*.18+22)}" stroke="${white}" stroke-width="3.400"/>`;
    const legAt = (x,c) => `<path d="M${f(x-leg*.72)} 184H${f(x+leg*.6)}L${f(x+leg*.52)} 211H${f(x-leg*.52)}Z" fill="${c}" ${O}/>`;
    // near arm: holds the stomach when hungry, hangs when well fed, pats the belly when full
    const sx = at(k,-3,-4,-6), hx = bend(belly+1,4,belly*.7), hy = bend(154,172,by-at(k,14,14,27)), ex = bend(-20,-12,at(k,-11,-11,-3)), ey = bend(142,143,146), A = at(k,9,11.5,17);
    const armD = `M${f(sx)} 114Q${f(ex)} ${f(mix(114,ey,.6))} ${f(ex)} ${f(ey)}Q${f(ex+2)} ${f(mix(ey,hy,.7))} ${f(hx)} ${f(hy)}`, cuffX = mix(sx,ex,.92), cuffY = 131;
    const hem = `M${f(back-12)} ${f(181-overBy*3)}Q${f(belly*.45)} ${f(by+low*mix(1.1,.64,overBy))} ${f(belly+8)} ${f(by+low*mix(.95,.2,overBy))}`;
    const stroke = (d,c,w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const eye = stuffed ? line('M9 54q5 4 9 0',2.4) : `<g class="blink"><ellipse cx="14" cy="53" rx="5" ry="${hungry?5.4:6}" fill="${white}" stroke="${ink}" stroke-width="1.800"/><circle cx="16" cy="${hungry?54.5:53}" r="2.700" fill="${ink}"/><circle cx="17" cy="${hungry?53.4:51.8}" r=".9" fill="${white}"/></g>`;
    const mouth = chew ? `<ellipse class="chew" cx="15" cy="77" rx="5" ry="4.200" fill="#7a1f1c" stroke="${ink}" stroke-width="1.600"/>` : hungry ? line('M10 80q5 -6 10 -3') : happy ? `<path d="M6 73q8 3 15 0q0 10 -7 10t-8 -10z" fill="#7a1f1c" ${O} stroke-width="2"/><path d="M8 74.500q6 2 11.500 0l-.6 2.800q-5 1.600 -10 0z" fill="${white}"/>` : stuffed ? `<ellipse cx="16" cy="77" rx="3" ry="3" fill="#7a1f1c" stroke="${ink}" stroke-width="1.600"/>` : line('M8 75q6 5 12 0');
    return `<g transform="translate(${f(at(k,0,-2,-26))} 0)"><ellipse cx="${f(at(k,3,5,20))}" cy="223" rx="${f(at(k,34,40,68))}" ry="5" fill="#0b3b28" opacity=".22"/>
    ${legAt(at(k,5,6,9),jean2)}${shoeAt(at(k,5,6,9),'#c22f2e')}${legAt(at(k,-5,-6,-10),jean)}${shoeAt(at(k,-5,-6,-10),shoe)}
    <g class="breathe"><clipPath id="bd"><path d="${body}"/></clipPath><path d="${body}" fill="${shirt}"/>
    <g clip-path="url(#bd)"><path d="M${f(back-14)} 90Q${f(back+15)} 146 ${f(seat+16)} 194H-70V90Z" fill="${shirt2}"/>
    <path d="M-60 ${f(at(k,136,137,134))}Q${f(belly*.3)} ${f(at(k,141,143,150))} ${f(belly+20)} ${f(at(k,136,136,128))}" stroke="${white}" stroke-width="${f(at(k,8,9,13))}" fill="none"/>
    ${overBy>0?`<path d="${hem}V212H-70Z" fill="${skin}"/><path d="M${f(back-12)} 178L${f(back+14)} 180L${f(seat+20)} 192H-70Z" fill="${skin2}" opacity=".6"/>${line(hem)}`:''}
    <path d="M-70 ${f(at(k,182,183,188))}H${f(mix(30,46,overBy))}V200H-70Z" fill="${jean}"/>${line(`M-60 ${f(at(k,182,183,188))}H${f(mix(30,46,overBy))}`)}</g>
    <path d="${body}" fill="none" ${O}/>
    ${k>1.4?line(`M${f(belly*.9)} ${f(by+low*.46)}q-5 0 -5 4`,2.2):''}
    ${stroke(armD,ink,A+5.2)}${stroke(armD,skin,A)}<circle cx="${f(hx)}" cy="${f(hy)}" r="${f(A*.66)}" fill="${skin}" ${O}/>${stroke(armD,skin,A-.4)}
    ${stroke(`M${f(sx)} 114Q${f(mix(sx,ex,.8))} 121 ${f(cuffX)} ${cuffY}`,ink,A+10.4)}${stroke(`M${f(sx)} 114Q${f(mix(sx,ex,.8))} 121 ${f(cuffX)} ${cuffY}`,shirt,A+5.2)}</g>
    <g class="head"><path d="M-9 84H9L${f(9+jaw*5)} 101Q0 107 -11 100Z" fill="${skin2}" ${O}/><g transform="translate(0 88) scale(${F.toFixed(3)}) translate(-2 -88)">
    ${woman?`<path d="M-8 26C-38 26 -34 70 -34 98Q-20 107 -8 97L-6 60Z" fill="${hair}" ${O}/>`:''}
    ${jaw>.15?`<ellipse cx="6" cy="${f(86+jaw*3)}" rx="${f(14+jaw*3)}" ry="${f(5+jaw*5)}" fill="${skin}" ${O}/>`:''}
    <path d="M-20 60C-24 34 -5 25 8 29C19 32 22 41 21 49Q31 56 29.500 62Q28 67 21.500 66.500L22.500 71.500L21 74.500L22 78.500Q21 ${f(88+jaw*2)} 10 ${f(89+jaw*2)}L2 ${f(87.500+jaw*3)}C-12 88 -19 78 -20 60Z" fill="${skin}" ${O}/>
    <path d="M-19 66C-18 78 -11 86 2 87Q-8 80 -9 66Z" fill="${skin2}" opacity=".55"/><ellipse cx="7" cy="69" rx="4.500" ry="3.200" fill="${blush}" opacity="${f(clamp(k*.9,.15,.75))}"/>
    <path d="M-21 66C-30 32 -10 17 9 20C14 14 22 20 19 25C27 28 26 37 21 42C13 36 7 40 2 45C-2 50 -4 53 -5 59L-10 59L-11 71Q-19 74 -21 66Z" fill="${hair}" ${O}/>${line('M-13 41Q-6 29 8 28',3,hair2)}
    <path d="M-8 58q8 -4 8 3.500q0 6.500 -6 6" fill="${skin}" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
    ${line(hungry?'M8 45L19 41':'M8 43Q14 39 20 43',3,hair)}${eye}${woman?line('M18 49l3 -2',1.8):''}${mouth}
    ${stuffed?`<path d="M31 32q6 9 0 12q-6 -3 0 -12z" fill="#7fd0ff" stroke="${ink}" stroke-width="1.600"/>`:''}</g></g>
    ${hungry?`<g class="growl" stroke="${ink}" stroke-width="2.400" fill="none" stroke-linecap="round"><path d="M36 162q5 -4 0 -9t0 -9"/><path d="M45 159q4 -3 0 -7t0 -7"/></g>`:''}</g>`;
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
