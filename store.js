/* Bhook's database is the person's own Google Sheet. This file is the only one that talks to it.

   Two ways in, same behaviour:
     - inside Claude: the person's Google Sheets and Google Drive connectors
     - on a normal website: Google sign-in, limited to files Bhook itself creates (site-config.json holds the client id)
   Nothing about any particular sheet is in the code. A new sheet is built from sheet-template.json.

   Changes show at once, wait in an outbox kept in this browser, and are written by row id, so a retry never duplicates. */
const Store = (() => {
  const TEXT = s => "'" + String(s ?? ''), NUM = s => { const n = parseFloat(String(s ?? '').replace(/,/g,'')); return isFinite(n) ? n : 0; };
  const MEAL = {f:'Food',b:'Breakfast',l:'Lunch',s:'Snacks',d:'Dinner',x:'Supplements'}, SIZES = {S:'Small',M:'Normal',L:'Large'}, SUITS = ['Vegan','Vegetarian','Has egg','Meat or fish'];
  const back = (o,v) => Object.keys(o).find(k => o[k].toLowerCase() === String(v ?? '').trim().toLowerCase());
  const json = s => { try { return JSON.parse(s) || {}; } catch { return {}; } }, r3 = v => +(+v).toPrecision(3), mul = e => e.q * ({S:.7,L:1.4}[e.s] || 1);
  const PROFILE = [['country','Country','Sets nutrient targets, units and which foods come first'],['sex','Sex','m or f, for your calorie target'],['age','Age','Years'],['height','Height','cm'],['weight','Starting weight','kg. Newer weights are on the Weight tab'],['activity','Activity','1.25 mostly sitting to 1.7 very active'],['goal','Goal','lose, gentle, keep or gain'],['diet','What you eat','0 vegan, 1 vegetarian, 2 eggs, 3 everything'],['oil','Home cooking','0.6 light on oil, 1 normal, 1.5 heavy'],['target','Own calorie target','Empty means automatic']];

  /* Each table: tab, last column, column holding the id, and how a row is written and read */
  const T = {
    log:{tab:'Food log',gid:2,end:'Z',id:'G',
      row:e => [e.d,MEAL[e.m],TEXT(e.nm),TEXT(e.pt),e.q,SIZES[e.s],TEXT(e.i),TEXT(JSON.stringify({f:e.f,n:e.n,...(e.c?{c:1}:{}),...(e.ph?{ph:e.ph}:{}),...(e.o?{o:e.o}:{}),...(e.x?{x:e.x}:{}),t:e.t})),...e.n.map(v => r3(v*mul(e)))]},
    foods:{tab:'Food catalogue',gid:3,end:'Y',id:'X',
      row:f => [TEXT(f.name),TEXT(f.portion),TEXT(f.group),f.own||f.diet==null?'':SUITS[f.diet],...f.n.map(r3),f.own?'You':'Bhook average',TEXT(f.id),TEXT(JSON.stringify({...(f.own?{c:f.counted?1:0,...(f.ph?{ph:f.ph}:{}),...(f.about?{about:f.about}:{}),...(f.recipe?{r:f.recipe}:{})}:{}),...(f.usual?{o:f.usual}:{})}))]},
    combos:{tab:'Saved meals',gid:4,end:'D',id:'C',row:c => [TEXT(c.name),TEXT(c.items.map(e => e.nm).join(', ')),TEXT(c.id),TEXT(JSON.stringify(c.items))]},
    supps:{tab:'Supplements',gid:7,end:'F',id:'E',ready:null,row:s => [TEXT(s.name),TEXT(s.serving),s.per,TEXT(s.what),TEXT(s.id),TEXT(JSON.stringify({n:s.n,x:s.x,t:s.t,...(s.guess?{guess:1}:{}),...(s.note?{note:s.note}:{})}))]},
    weights:{tab:'Weight',gid:5,end:'B',id:'A',row:w => [w.d,w.kg]}
  };

  /* ---------- the two connections ---------- */
  const fail = (code,message) => Object.assign(Error(message||code),{code});
  function viaClaude(mcp) {
    const call = async (server,tool,args) => { const r = await mcp.callTool(server,tool,args); let p = r.payload; if (typeof p === 'string') p = json(p); return p?.content && !p.values ? p.content : p; };
    const S = (tool,args) => call('Google Sheets',tool,args);
    return {kind:'claude',
      get:async (id,range) => (await S('get_values',{spreadsheetId:id,range}))?.values || [],
      set:(id,range,values) => S('update_values',{spreadsheetId:id,range,values}),
      batch:(id,requests) => S('update_spreadsheet',{spreadsheetId:id,requests}),
      tabs:async id => ((await S('get_spreadsheet',{spreadsheetId:id,fields:['sheets.properties']}))?.sheets || []).map(s => s.properties),
      create:async title => (await call('Google Drive','create_file',{title,contentMimeType:'application/vnd.google-apps.spreadsheet'}))?.id};
  }
  function viaGoogle(clientId) {
    let token = null, until = 0, client;
    const lib = () => window.google?.accounts?.oauth2 ? Promise.resolve() : new Promise((ok,no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = ok; s.onerror = () => no(fail('offline')); document.head.append(s); });
    const api = async (url,opt={}) => {
      if (!token || Date.now() > until) throw fail('needs_reauth');
      let r; try { r = await fetch(url,{...opt,headers:{Authorization:'Bearer '+token,...(opt.body?{'Content-Type':'application/json'}:{})}}); } catch { throw fail('offline'); }
      if (r.ok) return r.status === 204 ? {} : r.json(); if (r.status === 401) { token = null; throw fail('needs_reauth'); }
      const m = (await r.json().catch(() => null))?.error?.message || ''; throw fail(r.status === 404 || r.status === 403 && !/rate|quota/i.test(m) ? 'gone' : r.status === 429 || r.status >= 500 || r.status === 403 ? 'server_unavailable' : 'tool_error',m);
    };
    const base = 'https://sheets.googleapis.com/v4/spreadsheets', R = encodeURIComponent;
    return {kind:'google',
      get signedIn() { return !!token && Date.now() < until; }, prepare:lib,
      async signIn() { await lib(); return new Promise((ok,no) => { client = google.accounts.oauth2.initTokenClient({client_id:clientId,scope:'https://www.googleapis.com/auth/drive.file',callback:r => { if (r.error) return no(fail('consent_required')); token = r.access_token; until = Date.now() + (r.expires_in-60)*1000; ok(); },error_callback:() => no(fail('consent_required'))}); client.requestAccessToken(); }); },
      find:async () => (await api('https://www.googleapis.com/drive/v3/files?pageSize=5&orderBy=createdTime&fields=files(id)&q='+R("appProperties has { key='bhook' and value='1' } and trashed=false"))).files?.[0]?.id || null,
      get:async (id,range) => (await api(`${base}/${R(id)}/values/${R(range)}`)).values || [],
      set:(id,range,values) => api(`${base}/${R(id)}/values/${R(range)}?valueInputOption=USER_ENTERED`,{method:'PUT',body:JSON.stringify({values})}),
      batch:(id,requests) => api(`${base}/${R(id)}:batchUpdate`,{method:'POST',body:JSON.stringify({requests})}),
      tabs:async id => (await api(`${base}/${R(id)}?fields=sheets.properties`)).sheets.map(s => s.properties),
      create:async title => (await api('https://www.googleapis.com/drive/v3/files?fields=id',{method:'POST',body:JSON.stringify({name:title,mimeType:'application/vnd.google-apps.spreadsheet',appProperties:{bhook:'1'}})})).id};
  }

  /* ---------- state ---------- */
  // phase: boot, unavailable, signin, welcome, setup, loading, ready, error
  const st = {phase:'boot',error:null,progress:0,step:'',cached:false,saving:false,pending:0,saveError:null,loadedAt:0,id:null,kind:null};
  let io = null, ptr = null, hooks = {}, out = null, timer = 0, tries = 0, flushing = false, loading = false;
  const tell = p => { Object.assign(st,p); st.pending = out ? Object.values(out).reduce((n,t) => n + Object.keys(t).length,0) : 0; hooks.status?.(st); };
  const ls = {get:k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },set:(k,v) => { try { localStorage.setItem(k,JSON.stringify(v)); return true; } catch { return false; } },del:k => { try { localStorage.removeItem(k); } catch {} }};
  const emptyOut = () => ({log:{},foods:{},combos:{},supps:{},weights:{},meta:{}}), keepOut = () => ls.set('bhook-out-'+(st.id||'new'),out);
  out = {...emptyOut(),...(ls.get('bhook-out-new')||{})};

  function explain(e) {
    const c = e?.code, m = String(e?.message||'');
    if (navigator.onLine === false || c === 'offline') return {code:'offline',title:'You’re offline',text:'Bhook will carry on when your connection is back.',act:'retry'};
    if (c === 'needs_reauth') return {code:c,title:'Google needs you to sign in again',text:st.kind==='google'?'Your sign-in lasts about an hour.':'Reconnect Google Sheets and Google Drive in Claude’s connector settings, then try again.',act:st.kind==='google'?'signin':'retry'};
    if (['server_not_connected','selection_required','server_not_found'].includes(c)) return {code:c,title:'Google Sheets isn’t connected',text:'Connect Google Sheets and Google Drive in Claude’s connector settings, then try again.',act:'retry'};
    if (['consent_required','not_in_manifest','approval_required','cancelled','not_granted'].includes(c)) return {code:c,title:'Bhook needs your permission',text:'Allow access to Google Sheets and Google Drive when asked. Bhook uses it only for its own sheet.',act:st.kind==='google'?'signin':'retry'};
    if (c === 'blocked_by_policy') return {code:c,title:'Google Sheets isn’t available here',text:'Your connector or its settings don’t allow Bhook to use it.',act:'retry'};
    if (c === 'notbhook') return {code:c,title:'That isn’t a Bhook sheet',text:'Open the sheet to check it, or make a new one.',act:'choose'};
    if (c === 'gone' || /not found|404|deleted|trash|permission|403|does not exist/i.test(m) && !/quota|rate/i.test(m)) return {code:'gone',title:'Your sheet can’t be opened',text:'It may be in the bin, or owned by another Google account. Restore it in Google Drive and try again, or use a different sheet.',act:'choose'};
    if (c === 'server_unavailable' || c === 'rate_limited' || c === 'upstream_error') return {code:'busy',title:'Google Sheets isn’t answering',text:'This is usually short. Try again in a moment.',act:'retry',soon:true};
    return {code:'other',title:'Something went wrong with your sheet',text:'Nothing is lost. Try again in a moment.',act:'retry'};
  }
  const crash = e => { console.warn('Bhook store',e?.code,e?.message); tell({phase:st.cached?'ready':'error',error:explain(e)}); };

  /* ---------- start, connect, set up ---------- */
  async function start(h) {
    hooks = h; tell({});
    if (window.claude?.use) {
      const [mcp,db] = await Promise.all([window.claude.use('mcp').catch(() => null),window.claude.use('db').catch(() => null)]);
      if (!mcp || !db) return tell({phase:'unavailable'});
      io = viaClaude(mcp); st.kind = 'claude'; const doc = db.doc('app/sheet');
      ptr = {get:async () => { for (let t=0;;t++) try { return (await doc.get()).data()?.id || null; } catch (e) { if (t || e?.code !== 'unavailable') throw e; await new Promise(r => setTimeout(r,900)); } },set:id => doc.set({id})};
    } else {
      const cfg = await fetch('site-config.json').then(r => r.ok ? r.json() : null).catch(() => null);
      if (!cfg?.googleClientId) return tell({phase:'unavailable'});
      io = viaGoogle(cfg.googleClientId); st.kind = 'google'; ptr = {get:async () => ls.get('bhook-sheet') || (io.signedIn ? io.find() : null),set:async id => ls.set('bhook-sheet',id)};
      io.prepare().catch(() => {}); const known = ls.get('bhook-sheet'); if (known) useCache(known); return tell({phase:st.cached?'ready':'signin',error:st.cached?explain({code:'needs_reauth'}):null});
    }
    open();
  }
  function useCache(id) {
    if (st.id !== id) { const o = ls.get('bhook-out-'+id); out = {...emptyOut(),...(o||{})}; const n = ls.get('bhook-out-new'); if (n) { for (const t in out) Object.assign(out[t],n[t]||{}); ls.del('bhook-out-new'); } st.id = id; keepOut(); }
    const c = ls.get('bhook-cache-'+id); if (c && !st.cached) { hooks.data(overlay(c)); tell({cached:true,phase:'ready'}); }
  }
  async function open() { tell({error:null,phase:st.cached?'ready':'loading',step:'Opening your sheet'}); let id; try { id = await ptr.get(); } catch (e) { return crash(e); } if (!id) return tell({phase:'welcome'}); useCache(id); await load(); }
  async function signIn() { try { await io.signIn(); } catch (e) { return crash(e); } tell({saveError:null}); await open(); schedule(300); }

  async function create() {
    tell({phase:'setup',error:null,progress:.05,step:'Creating a sheet in your Google Drive'});
    try { const tpl = await template(); let id = await ptr.get(); if (!id || st.replace) { id = await io.create(tpl.title); if (!id) throw fail('tool_error','No sheet id came back'); await ptr.set(id); st.replace = false; st.cached = false; } await build(id); useCache(id); await load(); } catch (e) { crash(e); }
  }
  const template = () => fetch('sheet-template.json').then(r => { if (!r.ok) throw fail('offline'); return r.json(); });
  async function build(id) {              // safe to run again after an interruption
    const tpl = await template(); tell({phase:'setup',progress:.2,step:'Copying the Bhook template'});
    if (!(await io.tabs(id)).some(t => t.title === 'Settings')) await io.batch(id,tpl.requests);
    // New sheets can start on GMT, which would make TODAY() in the summary wrong for part of the day
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone; if (timeZone) await io.batch(id,[{updateSpreadsheetProperties:{properties:{timeZone},fields:'timeZone'}}]).catch(() => {});
    for (const v of tpl.values) await io.set(id,v.range,v.values);
    const rows = buildFoods().map(T.foods.row), N = 180;
    for (let i=0;i<rows.length;i+=N) { tell({progress:.4+.5*i/rows.length,step:`Adding ${rows.length} foods`}); const p = rows.slice(i,i+N); await io.set(id,`'Food catalogue'!A${i+2}:Y${i+1+p.length}`,p); }
    tell({progress:.95,step:'Finishing up'}); await io.set(id,'Settings!A2:C12',[['Sheet version',tpl.version,'Used by Bhook. Please leave it'],...PROFILE.map(([k,l,w]) => [l,hooks.profile()[k] ?? '',w])]);
  }
  async function useSheet(link) {
    const id = String(link).match(/\/d\/([\w-]{20,})/)?.[1] || String(link).trim().match(/^[\w-]{20,}$/)?.[0]; if (!id) throw fail('badlink');
    tell({phase:'loading',error:null,step:'Checking that sheet'}); try { const v = await io.get(id,'Settings!A1:B2').catch(e => { throw /parse range/i.test(e?.message) ? fail('notbhook') : e; }); if (v[1]?.[0] !== 'Sheet version') throw fail('notbhook'); st.cached = false; await ptr.set(id); st.replace = false; useCache(id); await load(); } catch (e) { crash(e); }
  }
  const choose = () => { st.replace = true; tell({phase:'welcome',error:null}); };

  const keep = () => { st.replace = false; load(); };

  /* ---------- read ---------- */
  const DAYS = 130;
  async function chunk(id,tab,end,a,b) { try { return await io.get(id,`'${tab}'!A${a}:${end}${b}`); } catch (e) { if (e?.code !== 'response_too_large' || b-a < 20) throw e; const m = (a+b)>>1, x = await chunk(id,tab,end,a,m); while (x.length < m-a+1) x.push([]); return x.concat(await chunk(id,tab,end,m+1,b)); } }
  async function readLog(id) {
    const n = (await io.get(id,"'Food log'!A2:A")).length, cut = new Date(Date.now()-DAYS*864e5).toISOString().slice(0,10), rows = [];
    for (let hi=n+1; hi>=2; hi-=350) { const lo = Math.max(2,hi-349), part = await chunk(id,'Food log','H',lo,hi); part.forEach((r,i) => rows.push([lo+i,r])); const ds = part.map(r => r[0]).filter(Boolean).sort(); if (ds.length && ds.at(-1) < cut) break; }
    return rows;
  }
  async function readFoods(id) { const n = (await io.get(id,"'Food catalogue'!A2:A")).length, jobs = []; for (let a=2;a<n+2;a+=300) jobs.push(chunk(id,'Food catalogue','Y',a,Math.min(n+1,a+299))); return (await Promise.all(jobs)).flat(); }
  /* Sheets made before supplements existed get the tab the first time it is needed. Nothing else is touched. */
  async function readSupps(id) { try { const r = await io.get(id,'Supplements!A2:F'); return r; } catch (e) { if ((await io.tabs(id)).some(t => t.title === 'Supplements')) throw e; return []; } }
  async function ensureSupps(id) {
    if (T.supps.ready === id) return; const tabs = await io.tabs(id); let t = tabs.find(t => t.title === 'Supplements');
    if (!t) { const gid = Math.max(6,...tabs.map(t => t.sheetId))+1, h = {backgroundColor:{red:.055,green:.353,blue:.227},textFormat:{bold:true,foregroundColor:{red:1,green:1,blue:1}}};
      await io.batch(id,[{addSheet:{properties:{sheetId:gid,title:'Supplements',gridProperties:{rowCount:200,columnCount:6,frozenRowCount:1}}}},{repeatCell:{range:{sheetId:gid,startRowIndex:0,endRowIndex:1},cell:{userEnteredFormat:h},fields:'userEnteredFormat.backgroundColor,userEnteredFormat.textFormat'}}]);
      await io.set(id,'Supplements!A1:F1',[['Supplement','One serving','Servings a day','What’s in one serving','Supplement id','App data']]); t = {sheetId:gid}; }
    T.supps.gid = t.sheetId; T.supps.ready = id;
  }
  async function load() {
    if (loading) return; loading = true; const id = st.id; tell({error:null,phase:st.cached?'ready':'loading',step:'Reading your food log'});
    try {
      const set = await io.get(id,'Settings!A1:B12').catch(e => { if (/parse range/i.test(e?.message)) return []; throw e; });
      if (set[1]?.[0] !== 'Sheet version' || !set[1][1]) { if (set.length && set[1]?.[0] && set[1][0] !== 'Sheet version') throw fail('notbhook'); await build(id); loading = false; return load(); }
      const [log,foods,combos,weights,supps] = await Promise.all([readLog(id),readFoods(id),io.get(id,"'Saved meals'!A2:D"),io.get(id,'Weight!A2:B'),readSupps(id)]);
      if (id !== st.id) return; const d = {profile:{},log:{},foods:{},combos:{},supps:{},weights:{}};
      PROFILE.forEach(([k],i) => d.profile[k] = set[i+2]?.[1] ?? '');
      const builtin = Object.fromEntries(buildFoods().map(f => [f.id,f]));
      for (const r of foods) { if (!r[0]) continue; const own = r[22] !== 'Bhook average', x = json(r[24]), fid = r[23] || 'my-'+slug(r[0]), b = builtin[fid], su = SUITS.indexOf(r[3]);
        d.foods[fid] = {id:fid,name:r[0],portion:r[1]||'1 portion',group:own?'My foods':r[2],tags:b?.tags||'blsd',alias:b?.alias||'',counted:own?!!x.c:!!b?.counted,diet:su<0?(own?0:b?.diet??0):su,n:NUTRIENTS.map((_,i) => NUM(r[4+i])),...(own?{own:true,...(x.about?{about:String(x.about)}:{}),...(Array.isArray(x.r)?{recipe:x.r.filter(y => INGREDIENTS[y[0]]),raw:false}:{})}:{}),...(x.o?{usual:x.o}:{}),...(x.ph?{ph:x.ph}:{})}; }
      const names = Object.fromEntries(Object.values(d.foods).map(f => [f.name.toLowerCase(),f]));
      for (const [row,r] of log) { if (!/^\d{4}-\d\d-\d\d$/.test(r[0]||'') || !r[2]) continue; const x = json(r[7]); let e = {i:r[6],d:r[0],m:back(MEAL,r[1])||'f',nm:r[2],pt:r[3]||'',q:NUM(r[4])||1,s:back(SIZES,r[5])||'M',f:x.f,n:x.n,t:x.t||0,...(x.c?{c:1}:{}),...(x.ph?{ph:x.ph}:{}),...(x.o?{o:x.o}:{}),...(x.x?{x:x.x}:{})};
        if (!e.i || !Array.isArray(e.n)) { const f = names[e.nm.toLowerCase()]; if (!f) continue; e = {...e,i:e.i||'s'+row+Date.now().toString(36),f:f.id,n:f.n,pt:e.pt||f.portion,...(f.counted?{c:1}:{})}; await io.set(id,`'Food log'!A${row}:Z${row}`,[T.log.row(e)]); }  // a row typed straight into the sheet
        d.log[e.i] = e; }
      for (const r of combos) if (r[2]) { const it = json(r[3]); d.combos[r[2]] = {id:r[2],name:r[0],items:Array.isArray(it)?it:[]}; }
      for (const r of supps) if (r[0] && r[4]) { const x = json(r[5]); if (Array.isArray(x.n)) d.supps[r[4]] = {id:r[4],name:r[0],serving:r[1]||'1 serving',per:Math.max(1,Math.round(NUM(r[2]))||1),what:r[3]||'',n:x.n.map(NUM),x:x.x||{},t:x.t||0,...(x.guess?{guess:true}:{}),...(x.note?{note:String(x.note)}:{})}; }
      for (const r of weights) if (r[0] && NUM(r[1])) d.weights[r[0]] = {d:r[0],kg:NUM(r[1])};
      ls.set('bhook-cache-'+id,d) || ls.del('bhook-cache-'+id); hooks.data(overlay(d)); tell({phase:'ready',cached:true,loadedAt:Date.now(),error:null}); loading = false; schedule(200);
    } catch (e) { crash(e); } finally { loading = false; }
  }
  function overlay(d) { const o = structuredClone(d); for (const t of ['log','foods','combos','supps','weights']) for (const k in (o[t] ??= {},out[t])) out[t][k] ? o[t][k] = out[t][k] : delete o[t][k]; if (out.meta.profile) o.profile = out.meta.profile; return o; }

  /* ---------- write ---------- */
  function put(table,id,value) { out[table][id] = value === undefined ? null : value === null ? null : structuredClone(value); keepOut(); tell({}); schedule(1200); }
  function schedule(ms) { clearTimeout(timer); if (st.pending && st.id && st.loadedAt) timer = setTimeout(flush,ms); }
  async function flush() {
    clearTimeout(timer); if (flushing || !st.id || !st.pending) return; if (!st.loadedAt) return load(); flushing = true; tell({saving:true,saveError:null}); const id = st.id;
    try {
      for (const name in T) {
        const ops = Object.entries(out[name]); if (!ops.length) continue; if (name === 'supps') await ensureSupps(id); const t = T[name], wide = s => `'${t.tab}'!A${s}:${t.end}`;
        const col = c => io.get(id,`'${t.tab}'!${c}2:${c}`), [ids,first] = await Promise.all([col(t.id),t.id === 'A' ? [] : col('A')]);
        const at = {}; ids.forEach((r,i) => { if (r[0]) at[r[0]] = i+2; }); const done = [], add = [], del = [];
        for (const [k,v] of ops) { if (v && at[k]) { await io.set(id,wide(at[k])+at[k],[t.row(v)]); done.push([k,v]); } else if (v) add.push([k,v]); else { if (at[k]) del.push(at[k]-1); else done.push([k,v]); } }
        let next = Math.max(ids.length,first.length)+2;
        for (let i=0;i<add.length;i+=150) { const p = add.slice(i,i+150); await io.set(id,wide(next)+(next+p.length-1),p.map(x => t.row(x[1]))); next += p.length; done.push(...p); }
        if (del.length) { await io.batch(id,del.sort((a,b) => b-a).map(i => ({deleteDimension:{range:{sheetId:t.gid,dimension:'ROWS',startIndex:i,endIndex:i+1}}}))); done.push(...ops.filter(x => !x[1])); }
        for (const [k,v] of done) if (out[name][k] === v) delete out[name][k]; keepOut();
      }
      const m = {...out.meta};
      if (m.profile) await io.set(id,'Settings!B3:B12',PROFILE.map(([k]) => [k==='country'||k==='sex'||k==='goal'?TEXT(m.profile[k]):m.profile[k] ?? '']));
      if (m.targets) await io.set(id,'Summary!E6:E23',m.targets.map(v => [v]));
      for (const k in m) if (out.meta[k] === m[k]) delete out.meta[k]; keepOut(); tries = 0; ls.set('bhook-cache-'+id,hooks.snapshot()); tell({saving:false});
      if (st.pending) schedule(600);
    } catch (e) { console.warn('Bhook save',e?.code,e?.message); const x = explain(e); tell({saving:false,saveError:x}); if (x.soon && tries++ < 3) schedule(8000*tries); }
    finally { flushing = false; }
  }
  addEventListener('online',() => { if (st.error || !st.loadedAt) { if (io && st.id && (io.kind==='claude' || io.signedIn)) load(); } else flush(); });
  addEventListener('offline',() => tell({}));
  document.addEventListener('visibilitychange',() => { if (document.hidden) { if (st.pending) flush(); } else if (st.loadedAt && !st.pending && Date.now()-st.loadedAt > 12e4 && (io.kind==='claude' || io.signedIn)) load(); });
  return {start,open,signIn,create,choose,keep,useSheet,put,flush,retry:() => st.phase==='setup'||st.phase==='boot'||!st.id?open():st.error?load():flush(),st,get url() { return st.id && /^[\w-]+$/.test(st.id) ? `https://docs.google.com/spreadsheets/d/${st.id}/edit` : ''; }};
})();
