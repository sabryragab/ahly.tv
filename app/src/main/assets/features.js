/* ================= v7: family, worship and viewing extras ================= */
/* Built into index.html by scripts/build_tv.py. Keep to old-WebView JavaScript. */

/* ---------- small UI kit: full-screen pages, pop-ups, rows, keyboard ---------- */
const FX=[];
const fxEl=el("div",{class:"fx",id:"fx"});fxEl.hidden=true;
const popEl=el("div",{class:"pop",id:"pop"});popEl.hidden=true;
document.body.append(fxEl,popEl);
const fxOn=()=>!fxEl.hidden||!popEl.hidden;
const tx=(cls,t)=>el("div",{class:cls,text:t});
const btn=(t,fn,pri)=>{const b=el("button",{class:"fxb"+(pri?" pri":""),"data-nav":"",text:t});b.onclick=fn;return b};
const bar=(...k)=>el("div",{class:"fxbar"},...k);
const panel=(...k)=>el("div",{class:"fxp"},...k);
function row(title,sub,right,fn,cls){const b=el("button",{class:"fxl"+(cls?" "+cls:""),"data-nav":""},el("span",{class:"t"},el("b",{text:title}),sub?el("small",{text:sub}):null),el("span",{class:"r",text:right||""}));b.onclick=fn||function(){};return bx(b)}
const onOff=v=>v?"مفعّل":"مقفول";
function fxFocus(i){setTimeout(()=>{const root=popEl.hidden?fxEl:popEl,L=root.querySelectorAll("[data-nav]");if(!L.length)return;const n=L[Math.max(0,Math.min(i||0,L.length-1))];focusEl(n)},0)}
function fxDraw(){const v=FX[FX.length-1];if(!v)return;const L=Array.prototype.slice.call(fxEl.querySelectorAll("[data-nav]")),i=L.indexOf(document.activeElement),sc=$("#fx-b")?$("#fx-b").scrollTop:0;
  const body=el("div",{class:"fxbody "+(v.cls||""),id:"fx-b"});
  fxEl.className="fx "+(v.full||"");fxEl.replaceChildren(v.title?el("div",{class:"fxh"},el("h2",{text:v.title}),el("span",{id:"fx-sub",text:v.sub||""})):el("span"),body);
  v.render(body,v);if(!fxEl.querySelector("[data-nav]"))(body.querySelector(".fxp")||body).append(bar(btn("رجوع",fxClose,1)));body.scrollTop=sc;if(popEl.hidden)fxFocus(i>=0?i:v.first||0)}
function fxOpen(v){if(!FX.length)fxOpen.back=document.activeElement;FX.push(v);fxEl.hidden=false;fxDraw();return v}
function fxClose(){const v=FX.pop();if(!v)return false;if(v.onClose)v.onClose();
  if(FX.length){fxDraw();return true}fxEl.hidden=true;fxEl.replaceChildren();const b=fxOpen.back;setTimeout(()=>{if(b&&document.body.contains(b)&&visible(b))focusEl(b);else focusView()},0);return true}
function fxCloseAll(){while(FX.length)fxClose()}
const fxTop=()=>FX[FX.length-1];
const fxRedraw=id=>{const v=fxTop();if(v&&v.id===id)fxDraw()};
fxEl.addEventListener("focusin",e=>{const t=e.target;if(t.scrollIntoViewIfNeeded)t.scrollIntoViewIfNeeded(false);else t.scrollIntoView(false)});

let popNow=null;const popQ=[];
function pop(o){if(popNow){popQ.push(o);return}popNow=o;if(popEl.hidden)pop.back=document.activeElement;popEl.hidden=false;popEl.className="pop "+(o.side?"side":"");
  popEl.replaceChildren(el("div",{class:"popc"},o.kicker?tx("k",o.kicker):null,tx("h",o.title),o.sub?tx("s",o.sub):null,
    o.body||null,bar(...(o.btns||[["تمام",null,1]]).map(b=>btn(b[0],()=>{popClose();if(b[1])b[1]()},b[2])))));
  fxFocus(o.first||0);hideSaver();softChime();
  clearTimeout(pop.t);if(o.ms)pop.t=setTimeout(popClose,o.ms)}
function popClose(){if(!popNow)return false;popNow=null;clearTimeout(pop.t);popEl.hidden=true;popEl.replaceChildren();
  if(popQ.length){pop(popQ.shift());return true}
  const b=pop.back;setTimeout(()=>{if(!fxEl.hidden)fxFocus(0);else if(b&&document.body.contains(b)&&visible(b))focusEl(b);else focusView()},0);return true}

const KB_AR="ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي".split(" "),KB_EN="abcdefghijklmnopqrstuvwxyz".split(""),KB_NUM="1234567890".split("");
function keyboard(get,set){let lang="ar";const box=el("div",{class:"fxkb"});
  const draw=()=>{const keys=(lang==="ar"?KB_AR:KB_EN).concat(KB_NUM);
    box.replaceChildren(...keys.map(k=>btn(k,()=>set(get()+k))),
      el("div",{class:"wide"},btn("مسافة",()=>set(get()+" ")),btn("مسح",()=>set(get().slice(0,-1))),btn(lang==="ar"?"EN":"عربي",()=>{lang=lang==="ar"?"en":"ar";draw();fxFocus(0)})))};
  draw();return box}
const busy=()=>inPlayer||!$("#player").hidden;
const playing=()=>busy()||!$("#radio").paused||!$("#zk-audio").paused;
const idle=()=>!busy()&&$("#adhan").hidden&&$("#nowp").hidden&&$("#guest").hidden&&$("#black").hidden&&$("#pl-panel").hidden&&!fxOn();
const dayKey=d=>{const x=cityYMD(city.tz,d||new Date());return x.y+"-"+x.m+"-"+x.d};
const once=k=>{const f=store.get("once",{}),d=dayKey();if(f[k]===d)return false;Object.keys(f).forEach(x=>{if(f[x]!==d)delete f[x]});f[k]=d;store.set("once",f);return true};
const playNative=(list,i)=>{channels=list;playChannel(i)};
function stopAll(){stopRadio();stopZkAudio();lvStop();if(!$("#player").hidden)closePlayer();if(bridge&&bridge.closePlayer)bridge.closePlayer();inPlayer=false}

/* ---------- 3. search everything ---------- */
const norm=s=>String(s||"").toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي");
let freeCh=null;
function loadFree(){if(freeCh)return Promise.resolve(freeCh);return Promise.all(FREE.slice(0,3).map(p=>loadPl(p).catch(()=>[]))).then(a=>{const seen={};freeCh=[].concat(...a).filter(c=>{if(seen[c.url])return false;seen[c.url]=1;return true});return freeCh})}
async function loadIptvAll(){if(!userPl.length)return;if(!loaded.ip){loaded.ip=1;await ipOpen()}
  let n=0;while(IP.loading&&n++<60)await new Promise(r=>setTimeout(r,500));
  for(const s of ["movie","series"]){await ipEnsureSec(s);let m=0;while(IP.secLoad===s&&m++<120)await new Promise(r=>setTimeout(r,500))}}
function openInIptv(c){fxCloseAll();if(c.kind==="live"){playNative([c],0);return}
  if(loaded.ip&&view==="iptv"){ipDetail(c);return}IP.pend=c;show("iptv")}
function openSearch(start){const S={q:start||"",st:"جاري التحميل…"};
  const results=()=>{const box=$("#sr-res");if(!box)return;const q=norm(S.q.trim());
    if(q.length<2){box.replaceChildren(tx("fxnote",S.st||"اكتب حرفين على الأقل"));return}
    const A=ipAll(),has=c=>norm(c.name||c.t).indexOf(q)>=0,pick=(L,n)=>{const o=[];for(let i=0;i<L.length&&o.length<n;i++)if(has(L[i]))o.push(L[i]);return o};
    const lib=[];if(LIB)LIB.libs.forEach(l=>l.shelves.forEach(sh=>sh.items.forEach(it=>lib.push({it,all:sh.items,t:it.t,lib:l.t}))));
    const groups=[["القنوات",pick(A.filter(c=>c.kind==="live").concat(freeCh||[]),6),c=>row(cleanName(c.name),c.group||"مباشر","▶",()=>{fxCloseAll();playNative([c],0)})],
      ["الأفلام",pick(A.filter(c=>c.kind==="movie"),6),c=>row(cleanName(c.name),c.group||"","فيلم",()=>openInIptv(c))],
      ["المسلسلات",pick(A.filter(c=>c.kind==="series"),6),c=>row(cleanName(c.name),c.group||"","مسلسل",()=>openInIptv(c))],
      ["المكتبة",pick(lib,6),x=>row(x.t,x.lib,"▶",()=>{fxCloseAll();libOpen(x.it,x.all)})]];
    const out=[];groups.forEach(g=>{if(g[1].length)out.push(tx("fxsec",g[0]),...g[1].map(g[2]))});
    if(!out.length)out.push(tx("fxnote",S.st||"مفيش نتايج"));else if(S.st)out.push(tx("fxnote",S.st));box.replaceChildren(...out)};
  const set=v=>{S.q=v;const i=$("#sr-q");if(i&&i.value!==v)i.value=v;results()};
  fxOpen({id:"search",title:"بحث في كل حاجة",sub:"أو اكتب من الموبايل",cls:"two",render(b){const inp=el("input",{id:"sr-q","data-nav":"",placeholder:"اكتب اسم…"});inp.value=S.q;inp.oninput=()=>set(inp.value);
    b.append(panel(inp,keyboard(()=>S.q,set)),el("div",{class:"fxscroll",id:"sr-res"}));results()}});
  if(!loaded.lb){loaded.lb=1;libLoad().then(results,()=>{})}
  loadFree().then(results);loadIptvAll().then(()=>{S.st="";results()},()=>{S.st="";results()})}

/* ---------- 5. new episodes of favourite series ---------- */
const newEps=()=>store.get("newEps",[]);
async function checkEpisodes(force){if(store.get("epsOn",true)===false)return;const pl=userPl.find(x=>x.id===store.get("ipPl",""))||userPl[0];const x=pl&&xtOf(pl);if(!x)return;
  if(!force&&store.get("epsDay","")===dayKey())return;store.set("epsDay",dayKey());
  const fav=favs.filter(f=>f.sid||/^xt-series:/.test(f.url||"")).slice(0,15),seen=store.get("epsSeen",{}),out=newEps();
  for(const f of fav){const sid=f.sid||f.url.split(":")[1];
    try{const j=await xtGet(x,"get_series_info","&series_id="+sid),E=j.episodes||{};let n=0;Object.keys(E).forEach(s=>n+=(E[s]||[]).length);
      if(seen[sid]!=null&&n>seen[sid]){const i=out.findIndex(o=>o.sid===sid);if(i>=0)out.splice(i,1);out.unshift({sid,name:f.name,logo:f.logo||"",url:f.url,add:n-seen[sid]})}seen[sid]=n}catch(e){}
    await new Promise(r=>setTimeout(r,1500))}
  store.set("epsSeen",seen);store.set("newEps",out.slice(0,20));store.set("epsAt",Date.now());
  if(out.length&&once("epsPop")&&idle()&&view==="home")pop({kicker:"حلقات جديدة",title:cleanName(out[0].name),sub:out.length>1?"و"+arNum(out.length-1)+" مسلسلات تانية":"",btns:[["شوفها",openEpisodes,1],["بعدين"]],ms:20000})}
function openEpisodes(){fxOpen({id:"eps",title:"حلقات جديدة",sub:"من المسلسلات اللي في المفضلة",render(b){const L=newEps();
  if(!L.length)b.append(tx("fxnote","مفيش حلقات جديدة. ضيف مسلسلات للمفضلة وهنبلّغك لما تنزل حلقة."));
  L.forEach(s=>b.append(row(cleanName(s.name),arNum(s.add)+" حلقة جديدة","▶",()=>{store.set("newEps",newEps().filter(o=>o.sid!==s.sid));openInIptv({kind:"series",sid:s.sid,name:s.name,logo:s.logo,url:s.url})})));
  b.append(row("تنبيه الحلقات الجديدة","فحص مرة في اليوم",onOff(store.get("epsOn",true)),()=>{store.set("epsOn",!store.get("epsOn",true));fxDraw()}),
    row("افحص دلوقتي","",store.get("epsAt",0)?"آخر فحص "+fmtTime(store.get("epsAt",0)):"",()=>{toast("بيفحص…");checkEpisodes(true).then(()=>{fxRedraw("eps")})}))}})}

/* ---------- 6. sleep timer for everything ---------- */
function setSleep(min,afterEp){sleepMin=min;sleepAt=min?Date.now()+min*6e4:0;setSleep.warned=false;$("#radio").volume=1;$("#dim").style.opacity="0";
  if(bridge&&bridge.stopAfterEpisode)bridge.stopAfterEpisode(!!afterEp);store.set("afterEp",!!afterEp);renderSleep();renderNwSleep();
  toast(afterEp?"هيقف بعد ما الحلقة تخلص":min?"هيقف بعد "+arNum(min)+" دقيقة":"مؤقت النوم اتقفل")}
function openSleep(){const ae=store.get("afterEp",false);const opts=[["مقفول",0],["بعد ١٥ دقيقة",15],["بعد ٣٠ دقيقة",30],["بعد ساعة",60],["بعد ساعتين",120]];
  fxOpen({id:"sleep",title:"مؤقت النوم",sub:"التشغيل يقف لوحده",render(b){opts.forEach(o=>b.append(row(o[0],"",(!ae&&sleepMin===o[1])?"✓":"",()=>{setSleep(o[1]);fxClose()})));
    b.append(row("بعد ما الحلقة تخلص","للمسلسلات والمكتبة",ae?"✓":"",()=>{setSleep(0,true);fxClose()}))}})}

/* ---------- 7. recording live channels ---------- */
const recState=()=>{try{return bridge&&bridge.recStatus?JSON.parse(bridge.recStatus()):{}}catch(e){return{}}};
const recList=()=>{try{return bridge&&bridge.recList?JSON.parse(bridge.recList()):[]}catch(e){return[]}};
function recStart(c,min){if(!bridge||!bridge.recStart){toast("التسجيل بيشتغل من تطبيق الشاشة بس");return}
  const e=bridge.recStart(cleanName(c.name),c.url,min);if(e)toast(e);else toast("بدأ التسجيل");setTimeout(()=>fxRedraw("rec"),1500)}
function openRecord(){fxOpen({id:"rec",title:"التسجيلات",sub:"محتاج مساحة فاضية، والقناة بتسحب اتصال من اشتراكك",render(b){const s=recState();
  if(s.on)b.append(panel(tx("fxbig2","● بيسجّل: "+s.name),tx("fxnote",arNum(Math.floor(s.sec/60))+" دقيقة · "+arNum(Math.round(s.bytes/1048576))+" ميجا"),bar(btn("وقّف التسجيل",()=>{bridge.recStop();setTimeout(fxDraw,800)},1),btn("تحديث",fxDraw))));
  else{if(s.error)b.append(tx("fxnote","آخر تسجيل وقف: "+s.error));
    const L=favs.concat(recent,store.get("ipRecent",[])).filter(c=>c.url&&!c.sid&&!/\.(mp4|mkv|avi)$/i.test(c.url)&&!/^(xt-series|file):/.test(c.url)),seen={};
    b.append(tx("fxsec","سجّل قناة (من المفضلة وآخر المشاهدة)"));
    L.filter(c=>{if(seen[c.url])return false;seen[c.url]=1;return true}).slice(0,8).forEach(c=>b.append(row(cleanName(c.name),"","● سجّل",()=>pop({title:"مدة التسجيل",sub:cleanName(c.name),btns:[["نص ساعة",()=>recStart(c,30),1],["ساعة",()=>recStart(c,60)],["ساعتين",()=>recStart(c,120)],["إلغاء"]]}))));
    if(!L.length)b.append(tx("fxnote","شغّل قناة أو ضيفها للمفضلة الأول عشان تظهر هنا."))}
  const R=recList();if(R.length)b.append(tx("fxsec","المحفوظ"));
  R.forEach((r,i)=>b.append(row(r.n,r.date+" · "+arNum(Math.round(r.size/1048576))+" ميجا","▶",()=>pop({title:r.n,btns:[["تشغيل",()=>{fxCloseAll();playNative(R.map(x=>({name:x.n,url:x.u})),i)},1],["حذف",()=>{bridge.recDelete(r.path);fxRedraw("rec")}],["رجوع"]]}))))}})}

/* ---------- 9 + 11. mushaf and daily portion ---------- */
const PAGES=__PAGES__;
const SURA=()=>QL?QL.suwar:[];
const pageOf=(s,a)=>{let p=1;for(let i=0;i<PAGES.length;i++){const x=PAGES[i];if(x[0]<s||(x[0]===s&&x[1]<=a))p=i+1;else break}return p};
async function quranReady(){await Promise.all([loadQuran().catch(()=>{}),loadQText()])}
const MSIZE=[2.1,2.6,3.2],MPAPER=[["كريمي","cream"],["أبيض","white"],["ليلي","night"]];
let repAy=null;
function playFrom(s,a,times){repAy=times?{s,a,left:times-1}:null;playSurah(curRec(),s,true);let n=0;
  const t=setInterval(()=>{if(++n>60){clearInterval(t);return}if(!qSeg||!qNow||qNow.n!==s)return;clearInterval(t);const g=qSeg.find(x=>x.k===a);if(g&&a>1)$("#radio").currentTime=g.s;if(repAy){repAy.from=g?g.s:0;const nx=qSeg.find(x=>x.k===a+1);repAy.to=nx?nx.s:0}},300)}
(function(){const au=$("#radio");au.addEventListener("timeupdate",()=>{const v=fxTop();if(!v||v.id!=="mushaf"||!qSeg||!qNow)return;
  if(repAy&&repAy.to&&qNow.n===repAy.s&&au.currentTime>=repAy.to){if(repAy.left>0){repAy.left--;au.currentTime=repAy.from}else{repAy=null;au.pause()}return}
  let i=0;while(i+1<qSeg.length&&qSeg[i+1].s<=au.currentTime+.15)i++;const k=qSeg[i].k;
  Array.prototype.forEach.call(fxEl.querySelectorAll(".ay"),n=>n.classList.toggle("now",+n.dataset.s===qNow.n&&+n.dataset.a===k))})})();
async function openMushaf(o){o=o||store.get("mpos",{s:1,a:1});try{await quranReady()}catch(e){toast("المصحف مش متاح دلوقتي");return}
  const S={page:o.page||pageOf(o.s,o.a),s:o.s||PAGES[(o.page||1)-1][0],a:o.a||PAGES[(o.page||1)-1][1],wird:!!o.wird};
  const go=d=>{S.page=Math.max(1,Math.min(604,S.page+d));S.s=PAGES[S.page-1][0];S.a=PAGES[S.page-1][1];store.set("mpos",{s:S.s,a:S.a});fxDraw();setTimeout(()=>{const f=fxEl.querySelector(".ay");if(f)focusEl(f)},30)};
  fxOpen({id:"mushaf",full:"mus",cls:"two",title:"",render(b){const st=PAGES[S.page-1],en=PAGES[S.page]||[115,1],size=store.get("msize",1),paper=store.get("mpaper",0),bm=store.get("bm",null);
    const sheet=el("div",{class:"sheet fxscroll "+MPAPER[paper][1]});sheet.style.fontSize=MSIZE[size]+"vw";let s=st[0],a=st[1],flow=null;
    while(s<en[0]||(s===en[0]&&a<en[1])){const T=QTX[s-1];if(!flow||a===1){if(a===1)sheet.append(tx("sname","سورة "+(SURA()[s-1]||arNum(s))));if(a===1&&s!==1&&s!==9)sheet.append(tx("basm",BSM));flow=el("div",{class:"flow"});sheet.append(flow)}
      const sv=s,av=a,q=el("button",{class:"ay"+(s===S.s&&a===S.a?" here":""),"data-nav":"",text:T[a-1]+" \uFD3F"+arNum(a)+"\uFD3E"});q.dataset.s=s;q.dataset.a=a;
      q.onfocus=()=>{S.s=sv;S.a=av;store.set("mpos",{s:sv,a:av});const h=$("#m-here");if(h)h.textContent="سورة "+(SURA()[sv-1]||"")+" · آية "+arNum(av)};q.onclick=()=>playFrom(sv,av);flow.append(q," ");
      a++;if(a>T.length){a=1;s++;flow=null;if(s>114)break}}
    const side=panel(tx("fxbig2","صفحة "+arNum(S.page)),el("div",{class:"fxnote",id:"m-here",text:"سورة "+(SURA()[S.s-1]||"")+" · آية "+arNum(S.a)}),
      row("▶ تشغيل","من الآية المختارة","",()=>playFrom(S.s,S.a)),row("إيقاف","","",()=>{repAy=null;$("#radio").pause()}),
      row("تكرار الآية","","٣ مرات",()=>playFrom(S.s,S.a,3)),
      row("حجم الخط","",["صغير","وسط","كبير"][size],()=>{store.set("msize",(size+1)%3);fxDraw()}),
      row("لون الصفحة","",MPAPER[paper][0],()=>{store.set("mpaper",(paper+1)%3);fxDraw()}),
      row("علامة هنا","","",()=>{store.set("bm",{s:S.s,a:S.a});toast("اتحفظت العلامة");fxDraw()}),
      bm?row("روح للعلامة","",(SURA()[bm.s-1]||"")+" "+arNum(bm.a),()=>{S.page=pageOf(bm.s,bm.a);go(0)}):null,
      row("الصفحة اللي بعدها","","◀",()=>go(1)),row("الصفحة اللي قبلها","","▶",()=>go(-1)),row("اختار سورة","","",()=>openSurahs(n=>{fxClose();S.page=pageOf(n,1);go(0)})),
      S.wird?row("خلصت الورد","","✓",()=>{wirdDone();fxClose()}):null);
    b.append(sheet,side)}});
  setTimeout(()=>{const f=fxEl.querySelector(".ay.here")||fxEl.querySelector(".ay");if(f)focusEl(f)},60)}
function openSurahs(pick){fxOpen({id:"surahs",title:"اختار السورة",cls:"grid4",render(b){for(let i=1;i<=114;i++)b.append(btn(arNum(i)+" · "+(SURA()[i-1]||""),()=>pick(i)))}})}

const wird=()=>Object.assign({page:1,per:4,khatma:1,days:{},remind:true},store.get("wird",{}));
const wirdSave=w=>store.set("wird",w);
function wirdDone(){const w=wird();if(w.days[dayKey()]){toast("ورد النهارده متسجل قبل كده");return}w.days[dayKey()]=1;w.page+=w.per;
  if(w.page>604){w.page=1;w.khatma++;pop({kicker:"ما شاء الله",title:"ختمت القرآن",sub:"تقبّل الله منك. الختمة اللي بعدها بدأت."})}else toast("تقبّل الله ✓");wirdSave(w);fxRedraw("wird")}
function openWird(){fxOpen({id:"wird",title:"وردي اليومي",cls:"two",render(b){const w=wird(),end=Math.min(604,w.page+w.per-1),done=!!w.days[dayKey()],p=PAGES[w.page-1];
  $("#fx-sub").textContent="الختمة رقم "+arNum(w.khatma);
  const week=el("div",{class:"week"});for(let i=6;i>=0;i--){const d=new Date(Date.now()-i*864e5);week.append(el("span",{class:w.days[dayKey(d)]?"on":"",text:w.days[dayKey(d)]?"✓":"·"}))}
  const name=el("div",{class:"fxnote"});quranReady().then(()=>{name.textContent="سورة "+(SURA()[p[0]-1]||"")+" · صفحة "+arNum(w.page)},()=>{});
  b.append(panel(tx("fxsec",done?"ورد النهارده خلص ✓":"ورد النهارده"),tx("fxbig2","من صفحة "+arNum(w.page)+" لصفحة "+arNum(end)),name,el("div",{class:"prog"},el("i",{style:"width:"+Math.round(100*(w.page-1)/604)+"%"})),tx("fxnote","خلصت "+arNum(Math.round(100*(w.page-1)/604))+"٪ من الختمة"),
      bar(btn("▶ اقرأ",()=>openMushaf({page:w.page,wird:true}),1),btn("استماع",()=>quranReady().then(()=>{playSurah(curRec(),p[0])})),btn("تم ✓",wirdDone))),
    el("div",{class:"fxscroll"},row("الورد","صفحات في اليوم",arNum(w.per),()=>{const o=[1,2,4,5,10,20];w.per=o[(o.indexOf(w.per)+1)%o.length];wirdSave(w);fxDraw()}),
      row("تختم بعد","على حسب الورد الحالي",arNum(Math.ceil((605-w.page)/w.per))+" يوم"),
      row("تذكير يومي","بعد صلاة الفجر",onOff(w.remind),()=>{w.remind=!w.remind;wirdSave(w);fxDraw()}),
      row("ابدأ من صفحة","لو بادئ ختمة قبل كده",arNum(w.page),()=>{w.page=w.page+20>604?1:w.page+20;wirdSave(w);fxDraw()}),
      tx("fxsec","آخر ٧ أيام"),week))}})}

/* ---------- 10. iqama: minutes per prayer and a full-screen countdown ---------- */
let iqShown="";
function iqamaTick(ms){if(!iqOn||!store.get("iqFull",true)||!today.fajr)return;
  for(const k of ORDER){if(k==="sunrise")continue;const at=today[k]+iqMin(k)*6e4;
    if(ms>=today[k]+2*6e4&&ms<at){const key=dayKey()+k;if(iqShown!==key&&idle()&&$("#saver").hidden){iqShown=key;openIqama(k,at)}}}
  const v=fxTop();if(v&&v.id==="iqama"){const r=Math.max(0,Math.ceil((v.at-ms)/1000)),n=$("#iq-n");if(n)n.textContent="\u202A"+arNum(Math.floor(r/60),2)+":"+arNum(r%60,2)+"\u202C";if(!r){fxClose();pop({title:"حان وقت إقامة صلاة "+PNAMES[v.k],ms:60000})}}}
function openIqama(k,at){fxOpen({id:"iqama",full:"center",k,at,title:"",render(b){b.append(tx("fxnote big","الإقامة لصلاة "+PNAMES[k]+" بعد"),el("div",{class:"fxhuge",id:"iq-n"}),tx("fxsec","استعدّ للصلاة"),bar(btn("إغلاق",fxClose,1)))}})}
function openIqamaSet(){fxOpen({id:"iqset",title:"الإقامة",render(b){["fajr","dhuhr","asr","maghrib","isha"].forEach(k=>b.append(row(PNAMES[k],"دوس عشان تزوّد ٥ دقايق",arNum(iqMin(k))+" دقيقة",()=>{const m=store.get("iqMin",{}),v=iqMin(k);m[k]=v>=40?5:v+5;store.set("iqMin",m);fxDraw()})));
  b.append(row("عدّاد الإقامة","",onOff(iqOn),()=>{$("#iq-tog").onclick();fxDraw()}),row("العدّاد على الشاشة كلها","بعد الأذان بدقيقتين",onOff(store.get("iqFull",true)),()=>{store.set("iqFull",!store.get("iqFull",true));fxDraw()}))}})}

/* ---------- 12. Ramadan ---------- */
function ramadanDays(){let d=new Date(),i=0;const h=hijri(d);if(h&&h.m===9)d=new Date(d.getTime()-(h.d-1)*864e5);else{while(i++<400){const x=hijri(d);if(x&&x.m===9&&x.d===1)break;d=new Date(d.getTime()+864e5)}}
  const out=[];for(let n=0;n<30;n++){const x=new Date(d.getTime()+n*864e5),hh=hijri(x);if(!hh||hh.m!==9)break;out.push({date:x,h:hh,t:prayerTimes(city,x)})}return out}
function openRamadan(){const days=ramadanDays();fxOpen({id:"ramadan",title:"رمضان كريم",sub:days.length?"رمضان "+arNum(days[0].h.y)+" · "+city.n:"",render(b){
  const now=Date.now(),h=hijri(new Date()),inR=h&&h.m===9,left=t=>{const r=Math.max(0,t-now);return arNum(Math.floor(r/36e5))+":"+arNum(Math.floor(r/6e4)%60,2)};
  if(inR){const ift=now<today.maghrib?today.maghrib:tomorrow.maghrib,im=(now<today.fajr-6e5?today.fajr:tomorrow.fajr)-6e5;
    b.append(el("div",{class:"duo"},panel(tx("fxsec","باقي على الإفطار"),tx("fxbig",left(ift)),tx("fxnote","المغرب "+fmtTime(ift))),panel(tx("fxsec","باقي على الإمساك"),tx("fxbig",left(im)),tx("fxnote","الإمساك "+fmtTime(im)))))}
  else if(days.length){const n=Math.ceil((days[0].date.getTime()-now)/864e5);b.append(panel(tx("fxsec","باقي على رمضان"),tx("fxbig",arNum(n)+" يوم")))}
  b.append(bar(btn("الختمة",openWird,1),btn("أذكار المساء",()=>{fxCloseAll();zkSet="pm";show("azkar");zkLoad();renderZk()}),btn("مسلسلات رمضان",()=>openSearch("رمضان"))));
  const line=(c,cls,fn)=>{const q=el("button",{class:"imk "+cls,"data-nav":""},...c.map(x=>el("span",{text:x})));q.onclick=fn||function(){};return bx(q)};
  b.append(el("div",{class:"imk hd"},el("span",{class:"bx"},...["اليوم","الإمساك","الفجر","المغرب","العشاء"].map(t=>el("span",{text:t})))));
  days.forEach(d=>b.append(line([arNum(d.h.d)+" رمضان",fmtTime(d.t.fajr-6e5),fmtTime(d.t.fajr),fmtTime(d.t.maghrib),fmtTime(d.t.isha)],dayKey(d.date)===dayKey()?"on":"")))}})}

/* ---------- 13. reminders ---------- */
const REM=[["kahf","سورة الكهف","ليلة ويوم الجمعة",1],["fast","صيام الاثنين والخميس","الليلة اللي قبلها",1],["white","الأيام البيض","١٣ و١٤ و١٥ من كل شهر هجري",1],["hour","ساعة الإجابة","قبل مغرب الجمعة",0],["ashura","عاشوراء وعرفة","قبلها بيوم",1],["salawat","الصلاة على النبي","كل ساعة يوم الجمعة",0]];
const remOn=k=>{const s=store.get("rem",{});return s[k]!==undefined?!!s[k]:!!(REM.find(r=>r[0]===k)||[])[3]};
function openReminders(){fxOpen({id:"rem",title:"التذكيرات",render(b){REM.forEach(r=>b.append(row(r[1],r[2],onOff(remOn(r[0])),()=>{const s=store.get("rem",{});s[r[0]]=!remOn(r[0]);store.set("rem",s);fxDraw()})))}})}
function remind(k,title,sub,btns){if(!once("rem:"+k))return;if(busy()){notify(title);return}pop({kicker:"تذكير",title,sub,btns:btns||[["تمام",null,1]],ms:60000})}
function remindTick(now){if(!today.fajr||$("#adhan").hidden===false)return;const ms=now.getTime(),wd=weekday(now),h=hijri(now)||{},night=ms>=today.isha&&ms<today.isha+2*36e5,day=ms>=today.sunrise&&ms<today.dhuhr;
  if(remOn("kahf")&&wd==="Fri"&&day)remind("kahf","سورة الكهف","النهارده الجمعة",[["استمع",()=>{show("quran");playSurah(curRec(),18)},1],["اقرأ",()=>openMushaf({s:18,a:1})],["بعدين"]]);
  if(remOn("fast")&&night&&(wd==="Sun"||wd==="Wed"))remind("fast","بكرة "+(wd==="Sun"?"الاثنين":"الخميس")+"، صيام مستحب","السحور قبل الفجر "+fmtTime(tomorrow.fajr));
  if(remOn("white")&&night&&(h.d===12||h.d===13||h.d===14))remind("white","بكرة من الأيام البيض","السحور قبل الفجر "+fmtTime(tomorrow.fajr));
  if(remOn("ashura")&&night&&((h.m===1&&h.d===8)||(h.m===12&&h.d===8)))remind("ashura",h.m===1?"بكرة تاسوعاء، وبعده عاشوراء":"بكرة يوم عرفة","صيامه سنّة");
  if(remOn("hour")&&wd==="Fri"&&ms>=today.maghrib-36e5&&ms<today.maghrib)remind("hour","ساعة إجابة يوم الجمعة","آخر ساعة قبل المغرب، أكثروا من الدعاء");
  if(remOn("salawat")&&wd==="Fri"&&ms>today.fajr&&ms<today.maghrib&&now.getMinutes()===0)remind("sal"+now.getHours(),"اللهم صلِّ وسلم على نبينا محمد","");
  const w=wird();if(w.remind&&!w.days[dayKey()]&&ms>today.fajr+30*6e4&&ms<today.dhuhr&&store.get("wird",null))remind("wird","ورد النهارده","من صفحة "+arNum(w.page),[["اقرأ",()=>openMushaf({page:w.page,wird:true}),1],["بعدين"]])}

/* ---------- 14. children's lock ---------- */
const lock=()=>Object.assign({pin:"",views:[],kids:false,limit:0,settings:true},store.get("lock",{}));
const lockSave=l=>store.set("lock",l);
let unlockUntil=0,pinBuf="",pinCb=null;
const KIDS_OK=["home","quran","lib","more"];
function lockedView(v){const l=lock();if(!l.pin||Date.now()<unlockUntil||v==="home")return false;if(l.kids)return KIDS_OK.indexOf(v)<0;return l.views.indexOf(v)>=0||(l.settings&&v==="settings")}
function askPin(title,cb){pinBuf="";pinCb=cb;fxOpen({id:"pin",full:"center",title:"",render(b){
  const dots=el("div",{class:"dots",id:"pin-dots"},...[0,1,2,3].map(()=>el("span")));
  b.append(tx("fxbig2",title),tx("fxnote","من أرقام الريموت أو من الأزرار دي"),dots,el("div",{class:"keypad"},...["1","2","3","4","5","6","7","8","9","0"].map(n=>btn(arNum(+n),()=>pinKey(n)))),bar(btn("مسح",()=>{pinBuf=pinBuf.slice(0,-1);pinDots()}),btn("رجوع",fxClose)))},onClose(){pinCb=null}})}
function pinDots(){Array.prototype.forEach.call(fxEl.querySelectorAll("#pin-dots span"),(n,i)=>n.textContent=i<pinBuf.length?"●":"")}
function pinKey(n){if(pinBuf.length>=4)return;pinBuf+=n;pinDots();if(pinBuf.length===4){const cb=pinCb,v=pinBuf;setTimeout(()=>{if(cb)cb(v)},200)}}
function needPin(then){const l=lock();if(!l.pin){then();return}askPin("اكتب الرقم السري",v=>{if(v===l.pin){unlockUntil=Date.now()+10*6e4;fxClose();then()}else{pinBuf="";pinDots();toast("الرقم غلط")}})}
function applyKids(){const l=lock();document.documentElement.classList.toggle("kids",!!(l.pin&&l.kids));if(loaded.lb&&LIB)libRender()}
function openLock(){const draw=()=>fxOpen({id:"lock",title:"قفل الأطفال",sub:"الفتح بيفضل ١٠ دقايق",render(b){const l=lock(),up=o=>{lockSave(Object.assign(l,o));applyKids();fxDraw()};
  b.append(row("الرقم السري","٤ أرقام",l.pin?"تغيير":"حدّد رقم",()=>askPin("اكتب رقم سري جديد",v=>{lockSave(Object.assign(lock(),{pin:v}));unlockUntil=Date.now()+10*6e4;fxClose();toast("اتحفظ الرقم السري");applyKids()})));
  if(!l.pin){b.append(tx("fxnote","حدّد رقم سري الأول عشان القفل يشتغل."));return}
  b.append(row("وضع الأطفال","القرآن وكرتون إسلامي والطفل المسلم بس",onOff(l.kids),()=>up({kids:!l.kids})),
    row("وقت المشاهدة في وضع الأطفال","بعده التشغيل يقف",l.limit?arNum(l.limit)+" دقيقة":"من غير حد",()=>{const o=[0,30,60,90,120,180];up({limit:o[(o.indexOf(l.limit)+1)%o.length]})}),
    row("قفل الإعدادات","",onOff(l.settings),()=>up({settings:!l.settings})),tx("fxsec","أقسام مقفولة"));
  ALL_TABS.filter(t=>["home","settings","more"].indexOf(t[0])<0).forEach(t=>b.append(row(t[1],"",l.views.indexOf(t[0])>=0?"🔒 مقفول":"مفتوح",()=>{const v=l.views.slice(),i=v.indexOf(t[0]);if(i>=0)v.splice(i,1);else v.push(t[0]);up({views:v})})));
  b.append(row("إلغاء الرقم السري","يفتح كل حاجة","",()=>up({pin:"",views:[],kids:false})))}});
  needPin(draw)}
function kidsTick(){const l=lock();if(!(l.pin&&l.kids&&l.limit))return;const d=store.get("kidsT",{}),k=dayKey();if(d.day!==k){d.day=k;d.min=0}
  if(playing()&&Date.now()>=unlockUntil){d.min++;store.set("kidsT",d)}
  if(d.min>=l.limit&&playing()&&Date.now()>=unlockUntil){stopAll();pop({title:"وقت المشاهدة خلص النهارده",sub:"نكمل بكرة إن شاء الله"})}}

/* ---------- 15. a profile per person ---------- */
const profiles=()=>store.get("profiles",[]);
function setProfile(id){store.set("profile",id);location.reload()}
function openProfiles(){fxOpen({id:"prof",full:"center",title:"",render(b){const cur=store.get("profile",""),L=[{id:"",n:"الرئيسي"}].concat(profiles());
  b.append(tx("fxbig2","مين بيتفرج؟"),el("div",{class:"faces"},...L.map(p=>{const q=btn(p.n.charAt(0),()=>{if(p.id===cur){fxClose();return}if(p.id===""&&lock().kids)needPin(()=>setProfile(p.id));else setProfile(p.id)});q.className="face"+(p.id===cur?" pri":"");return el("div",{},q,tx("fxnote",p.n))})),
    bar(btn("+ إضافة",()=>nameDialog("اسم الشخص",n=>{const P=profiles();if(P.length>=5){toast("أقصى حاجة ٥ غير الرئيسي");return}P.push({id:"p"+Date.now(),n});store.set("profiles",P);fxDraw()})),
      cur?btn("حذف الملف الحالي",()=>{store.set("profiles",profiles().filter(p=>p.id!==cur));setProfile("")}):null),
    tx("fxnote","لكل واحد مفضلته وآخر مشاهداته وورده"))}})}
function nameDialog(title,cb){let v="";const set=x=>{v=x;const i=$("#nm-q");if(i&&i.value!==x)i.value=x};
  fxOpen({id:"name",title,cls:"one",render(b){const inp=el("input",{id:"nm-q","data-nav":""});inp.value=v;inp.oninput=()=>{v=inp.value};
    b.append(panel(inp,keyboard(()=>v,set),bar(btn("حفظ",()=>{const n=v.trim();if(!n){toast("اكتب الاسم");return}fxClose();cb(n)},1),btn("إلغاء",fxClose))))}})}

/* ---------- 16. family album ---------- */
const photos=()=>{try{return bridge&&bridge.photos?JSON.parse(bridge.photos()):[]}catch(e){return[]}};
function qrEl(text){const d=el("div",{class:"qr"});if(window.qrcode){const q=qrcode(0,"M");q.addData(text);q.make();d.innerHTML=q.createImgTag(6,8)}return d}
const phoneHint=(sub)=>{const u=phoneUrl();return panel(tx("fxsec",sub),u?qrEl(u):null,tx("fxnote ltr",u||"وصّل الشاشة بالواي فاي"),tx("fxnote","صوّر الرمز بالموبايل وهو على نفس الواي فاي"))};
function openAlbum(){fxOpen({id:"album",title:"ألبوم العيلة",cls:"two",render(b){const P=photos();$("#fx-sub").textContent=arNum(P.length)+" صورة";
  const g=el("div",{class:"fxscroll album"},...P.map((u,i)=>{const q=el("button",{class:"ph","data-nav":""},el("img",{alt:"",src:u}));q.onclick=()=>pop({title:"الصورة",btns:[["اعرض",()=>slideshow(P,i),1],["امسحها",()=>{bridge.photoDelete(u);fxRedraw("album")}],["رجوع"]]});return q}));
  if(!P.length)g.append(tx("fxnote","لسه مفيش صور. ابعتها من الموبايل من تبويب «الصور»."));
  const side=phoneHint("ضيف صور من الموبايل");if(P.length)side.append(bar(btn("▶ عرض الصور",()=>slideshow(P,0),1),btn("استخدمها في التوقف",()=>{store.set("saverBg","family");toast("هتظهر في شاشة التوقف")})));
  b.append(g,side)}})}
function slideshow(P,i){let n=i,t=0;fxOpen({id:"slides",full:"photo",title:"",render(b){const img=el("img",{alt:"",src:P[n%P.length]});const q=el("button",{class:"slide","data-nav":""},img);q.onclick=()=>{n++;img.src=P[n%P.length]};b.append(q);clearInterval(t);t=setInterval(()=>{n++;img.src=P[n%P.length]},8000)},onClose(){clearInterval(t)}})}

/* ---------- 17. messages from the phone ---------- */
window.onFamilyMsg=function(from,text){from=String(from||"").slice(0,30);text=String(text||"").slice(0,200);if(!text)return "no";
  const L=store.get("msgs",[]);L.unshift({from,text,t:Date.now()});store.set("msgs",L.slice(0,20));hideSaver();
  if(busy()){if(bridge&&bridge.notify)bridge.notify((from?from+": ":"")+text)}
  pop({kicker:from?"رسالة من "+from:"رسالة",title:text,btns:[["تمام",null,1],["اقرأها بصوت",()=>{if(bridge&&bridge.speak)bridge.speak(text)}]],ms:120000});return "ok"};
function openMessages(){fxOpen({id:"msgs",title:"رسايل العيلة",cls:"two",render(b){const L=store.get("msgs",[]);
  const g=el("div",{class:"fxscroll"},...L.map(m=>row(m.text,m.from||"",fmtTime(m.t),()=>window.onFamilyMsg(m.from,m.text))));if(!L.length)g.append(tx("fxnote","مفيش رسايل لسه."));
  b.append(g,phoneHint("ابعت رسالة من الموبايل"))}})}

/* ---------- 18. occasions ---------- */
const bdays=()=>store.get("bdays",[]);
window.onBirthday=function(n,d){const m=String(d||"").match(/(\d{1,2})-(\d{1,2})$/);if(!n||!m)return "no";const L=bdays().filter(x=>x.n!==n);L.push({n:String(n).slice(0,30),m:+m[1],d:+m[2]});store.set("bdays",L);toast("اتضاف عيد ميلاد "+n);fxRedraw("occ");return "ok"};
function greet(title,sub){fxOpen({id:"greet",full:"center party",title:"",render(b){b.append(tx("stars","✦  ✦  ✦"),tx("fxhuge",title),tx("fxbig2",sub),bar(btn("شكراً",fxClose,1)))}})}
function occasionToday(){const h=hijri(new Date())||{},p=cityYMD(city.tz,new Date());
  if(h.m===10&&h.d===1)return["عيد مبارك","تقبّل الله منا ومنكم"];if(h.m===12&&h.d===10)return["عيد أضحى مبارك","تقبّل الله منا ومنكم"];if(h.m===9&&h.d===1)return["رمضان كريم","كل عام وأنتم بخير"];
  const b=bdays().find(x=>x.m===p.m&&x.d===p.d);if(b)return["كل سنة وانت طيب","يا "+b.n];return null}
function occasionTick(){if(!store.get("occOn",true)||view!=="home"||!idle()||!$("#saver").hidden)return;const o=occasionToday();if(o&&once("occ"))greet(o[0],o[1])}
function openOccasions(){fxOpen({id:"occ",title:"المناسبات",cls:"two",render(b){const g=el("div",{class:"fxscroll"},
    row("رسايل المناسبات","العيدين وأول رمضان وأعياد الميلاد",onOff(store.get("occOn",true)),()=>{store.set("occOn",!store.get("occOn",true));fxDraw()}),row("جرّب الشكل","","",()=>greet("عيد مبارك","تقبّل الله منا ومنكم")),tx("fxsec","أعياد الميلاد"),
    ...bdays().map(x=>row(x.n,arNum(x.d)+" / "+arNum(x.m),"حذف",()=>{store.set("bdays",bdays().filter(y=>y.n!==x.n));fxDraw()})));
  b.append(g,phoneHint("ضيف عيد ميلاد من الموبايل"))}})}

/* ---------- 19. phone: browse and play ---------- */
let phoneList=[];
window.phoneBrowse=function(kind,q){q=norm(q);let L;
  if(userPl.length&&!loaded.ip){loaded.ip=1;ipOpen()}
  if(kind==="movie"||kind==="series"){if(IP.xt&&!IP.xtDone[kind]){ipEnsureSec(kind);return JSON.stringify({wait:1})}L=ipAll().filter(c=>c.kind===kind)}
  else{L=ipAll().filter(c=>c.kind==="live").concat(favs.filter(f=>!f.sid),freeCh||[]);if(!freeCh)loadFree()}
  if(IP.loading)return JSON.stringify({wait:1});
  const out=[],seen={};for(let i=0;i<L.length&&out.length<60;i++){const c=L[i];if(seen[c.url]||(q&&norm(c.name).indexOf(q)<0))continue;seen[c.url]=1;out.push(c)}
  phoneList=out;return JSON.stringify({items:out.map(c=>({n:cleanName(c.name),g:c.group||""}))})};
window.phonePlay=function(i){const c=phoneList[+i];if(!c)return "no";if(lockedView("iptv"))return "no";hideSaver();if(busy()&&bridge&&bridge.closePlayer){bridge.closePlayer();inPlayer=false}
  setTimeout(()=>{if(!c.kind||c.kind==="live")playNative([c],0);else openInIptv(c)},busy()?800:0);return "ok"};

/* ---------- 20. scheduled playing ---------- */
const sched=()=>store.get("sched",null)||[{id:1,type:"radio",t:"06:00",on:false},{id:2,type:"azkar",t:"asr",on:false},{id:3,type:"kahf",t:"09:00",days:"fri",on:false}];
const SN={radio:"إذاعة القرآن الكريم",azkar:"أذكار المساء",kahf:"سورة الكهف",ch:""};
const TIMES=["fajr","05:00","06:00","07:00","08:00","09:00","10:00","12:00","14:00","asr","17:00","maghrib","19:00","20:00","21:00","22:00"];
const timeName=t=>PNAMES[t]?"بعد "+PNAMES[t]:fmtTime(new Date(2000,0,1,+t.split(":")[0],+t.split(":")[1]).getTime());
const clockName=t=>{if(PNAMES[t])return"بعد "+PNAMES[t];const h=+t.split(":")[0];return arNum(h%12||12)+":"+arNum(+t.split(":")[1],2)+(h<12?" الصبح":" بالليل")};
function runSched(s){const go=()=>{if(s.type==="radio"){const r=RSRC.find(x=>x.id==="quran")||RSRC[0];loadRadio(r).then(L=>{if(L.length){playRadio(Object.assign({quiet:true},L[0]));clearTimeout(runSched.t);runSched.t=setTimeout(stopRadio,36e5)}},()=>{})}
    else if(s.type==="azkar"){zkSet="pm";show("azkar");zkLoad();renderZk();zkAuto=true;zkPlay()}else if(s.type==="kahf"){show("quran");playSurah(curRec(),18)}else if(s.url)playNative([{name:s.name,url:s.url}],0)};
  const name=s.name||SN[s.type];if(playing())pop({kicker:"حان الموعد",title:name,sub:"تحب نشغّلها دلوقتي؟",btns:[["شغّل",()=>{stopAll();setTimeout(go,800)},1],["لا"]],ms:60000});else{hideSaver();toast("تشغيل تلقائي: "+name);go()}}
function schedTick(now){const ms=now.getTime(),p=parts(city.tz,now,{hour:"2-digit",minute:"2-digit",hour12:false}),hm=("0"+(+p.hour%24)).slice(-2)+":"+("0"+(+p.minute)).slice(-2);
  sched().forEach(s=>{if(!s.on||(s.days==="fri"&&weekday(now)!=="Fri")||(s.days==="thu"&&weekday(now)!=="Thu"))return;
    const due=PNAMES[s.t]?(ms>=today[s.t]+20*6e4&&ms<today[s.t]+21*6e4):hm===s.t;if(due&&$("#adhan").hidden&&once("sch"+s.id))runSched(s)})}
function openSchedule(){fxOpen({id:"sched",title:"التشغيل التلقائي",sub:"التطبيق لازم يكون مفتوح",render(b){const L=sched(),save=()=>{store.set("sched",L);fxDraw()};
  L.forEach(s=>b.append(row(s.name||SN[s.type],(s.days==="fri"?"الجمعة":s.days==="thu"?"الخميس":"كل يوم")+" · "+clockName(s.t),onOff(s.on),()=>pop({title:s.name||SN[s.type],sub:clockName(s.t),btns:[[s.on?"اقفله":"فعّله",()=>{s.on=!s.on;save()},1],["غيّر الوقت",()=>{s.t=TIMES[(TIMES.indexOf(s.t)+1)%TIMES.length];s.on=true;save()}],["غيّر اليوم",()=>{s.days=s.days==="fri"?"thu":s.days==="thu"?"":"fri";save()}],["جرّب",()=>{fxCloseAll();runSched(s)}],["امسح",()=>{L.splice(L.indexOf(s),1);save()}]]}))));
  b.append(tx("fxsec","موعد جديد من المفضلة"));
  const seen={};const mine=favs.concat(recent).filter(c=>c.url&&!c.sid&&!seen[c.url]&&(seen[c.url]=1)).slice(0,6);
  if(!mine.length)b.append(tx("fxnote","ضيف قناة أو إذاعة للمفضلة الأول عشان تظهر هنا."));
  mine.forEach(c=>b.append(row(cleanName(c.name),"","+",()=>{L.push({id:Date.now(),type:"ch",name:cleanName(c.name),url:c.url,t:"20:00",on:true});save()})))}})}

/* ---------- 21. screensaver pictures ---------- */
const SBG=[["","من غير صور"],["haram","الحرمين والمناظر"],["family","صور العيلة"]];
let sbgT=0,sbgI=0;
function saverPictures(){clearInterval(sbgT);const mode=store.get("saverBg",""),sv=$("#saver");sv.style.backgroundImage="";sv.classList.remove("pic");if(!mode)return;
  const fam=mode==="family"?photos():[],L=fam.length?fam:BGS.map(x=>x.f);if(!L.length)return;sv.classList.add("pic");
  const next=()=>{if(sv.hidden){clearInterval(sbgT);return}sv.style.backgroundImage="linear-gradient(rgba(0,0,0,.45),rgba(0,0,0,.6)),url('"+L[sbgI++%L.length]+"')"};
  sbgI=Math.floor(Math.random()*L.length);sv.hidden=false;next();sbgT=setInterval(next,60000)}

/* ---------- 22. backup and restore ---------- */
const BK_SKIP=/^(once|fired|wx:|net|kidsT|epsDay|msgs)/;
function backupData(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.indexOf("ahlytv:")===0&&!BK_SKIP.test(k.slice(7)))o[k]=localStorage.getItem(k)}return JSON.stringify({app:"ahlytv",at:Date.now(),data:o})}
function backupRestore(text,pass){let t=String(text||"");if(t.indexOf("AHLYBK1:")===0){if(!pass||!bridge||!bridge.decrypt)return "الملف محتاج الرقم السري";t=bridge.decrypt(t,pass);if(!t)return "الرقم السري غلط أو الملف تالف"}
  let j;try{j=JSON.parse(t)}catch(e){return "الملف ده مش نسخة احتياطية"}if(!j||j.app!=="ahlytv"||!j.data)return "الملف ده مش نسخة احتياطية";
  Object.keys(j.data).forEach(k=>{if(k.indexOf("ahlytv:")===0)localStorage.setItem(k,j.data[k])});setTimeout(()=>location.reload(),1500);toast("اترجعت النسخة ✓");return ""}
let bkCode="",bkPass="";
const sealed=()=>{const d=backupData();return bkPass&&bridge&&bridge.encrypt?bridge.encrypt(d,bkPass):d};
/* the phone may read or replace the backup only while this page is open and with the code shown on it */
let bkTries=0;
const codeOk=c=>{const v=fxTop();if(!v||v.id!=="backup"||!bkCode)return false;if(c===bkCode)return true;if(++bkTries>=5){bkCode="";toast("الكود اتلغى بعد محاولات غلط كتير")}return false};
window.backupExport=code=>codeOk(String(code))?sealed():"";
window.backupImport=(code,text,pass)=>{if(!codeOk(String(code)))return "افتح صفحة النسخة الاحتياطية على الشاشة واكتب الكود اللي عليها";return backupRestore(text,pass)||"ok"};
function openBackup(){const open=()=>{bkCode=String(100000+Math.floor(Math.random()*9e5));bkTries=0;fxOpen({id:"backup",title:"النسخة الاحتياطية",sub:"المفضلة والإعدادات وقوايم IPTV",cls:"two",onClose(){bkCode="";bkPass=""},render(b){
  const save=usb=>{if(!bridge||!bridge.saveBackup){toast("بيشتغل من تطبيق الشاشة");return}const e=bridge.saveBackup(sealed(),usb);toast(e||"اتحفظت ✓")};
  const load=usb=>{const t=bridge&&bridge.loadBackup?bridge.loadBackup(usb):"";if(!t){toast("مفيش نسخة محفوظة");return}const go=p=>{const e=backupRestore(t,p);if(e)toast(e)};
    if(t.indexOf("AHLYBK1:")===0)askPin("رقم النسخة السري",v=>{fxClose();go(v)});else go("")};
  const g=el("div",{class:"fxscroll"},tx("fxsec","احفظ"),
    row("رقم سري للملف","لازم لو هتنقل النسخة برّه الشاشة",bkPass?"●●●●":"من غير",()=>askPin("رقم سري للنسخة (٤ أرقام)",v=>{bkPass=v;fxClose()})),
    row("على الشاشة","ملف واحد",bridge&&bridge.backupAt?bridge.backupAt(false):"",()=>{save(false);fxDraw()}),row("على فلاشة","",bridge&&bridge.backupAt?bridge.backupAt(true):"",()=>{save(true);fxDraw()}),
    row("تلقائي كل أسبوع","على ذاكرة الشاشة",onOff(store.get("bkAuto",true)),()=>{store.set("bkAuto",!store.get("bkAuto",true));fxDraw()}),
    tx("fxsec","استرجع"),row("من الشاشة","","",()=>load(false)),row("من الفلاشة","","",()=>load(true)));
  const side=phoneHint("من الموبايل: تبويب «نسخة»");side.append(tx("fxsec","كود الموبايل"),tx("fxbig",bkCode),tx("fxnote","الملف فيه بيانات اشتراكك، ما تبعتهوش لحد"));b.append(g,side)}})};
  needPin(open)}
function autoBackup(){if(!store.get("bkAuto",true)||!bridge||!bridge.saveBackup)return;const w=Math.floor(Date.now()/6048e5);if(store.get("bkWeek",0)===w)return;if(!bridge.saveBackup(backupData(),false))store.set("bkWeek",w)}

/* ---------- 4. match pop-up ---------- */
function matchTick(ms){const m=matchInfo;if(!m||!m.when||!store.get("matchPop",true))return;const left=m.when.getTime()-ms;if(left<=0||left>10*6e4||!idle()||!once("matchpop"))return;
  const c=store.get("matchCh",null);pop({kicker:"ماتش الأهلي بعد "+arNum(Math.ceil(left/6e4))+" دقايق",title:"الأهلي × "+m.opp,sub:c?cleanName(c.name):"حدّد قناة الماتش مرة واحدة من «المزيد»",
    btns:c?[["▶ افتح القناة",()=>playNative([c],0),1],["تجاهل"]]:[["اختار القناة",openMatch,1],["تجاهل"]],ms:9*6e4})}
function openMatch(){fxOpen({id:"match",title:"تنبيه ماتش الأهلي",sub:matchInfo&&matchInfo.when?"الماتش الجاي ضد "+matchInfo.opp+" · "+dates(matchInfo.when)+" "+clockStr(matchInfo.when):"",render(b){const c=store.get("matchCh",null),seen={};
  b.append(row("التنبيه","قبل الماتش بـ١٠ دقايق",onOff(store.get("matchPop",true)),()=>{store.set("matchPop",!store.get("matchPop",true));fxDraw()}),tx("fxsec","قناة الماتش: من المفضلة وآخر المشاهدة"));
  favs.concat(recent,store.get("ipRecent",[])).filter(x=>x.url&&!x.sid&&!seen[x.url]&&(seen[x.url]=1)).slice(0,10).forEach(x=>b.append(row(cleanName(x.name),"",c&&c.url===x.url?"✓":"",()=>{store.set("matchCh",{name:x.name,url:x.url,logo:x.logo||""});fxDraw()})));
  b.append(row("ابحث عن قناة","","",()=>openSearch("")))}})}

/* ---------- the «more» page ---------- */
const MORE=[["المشاهدة",[["بحث في كل حاجة",()=>openSearch("")],["حلقات جديدة",openEpisodes],["مؤقت النوم",openSleep],["التسجيلات",openRecord],["ماتش الأهلي",openMatch],["تشغيل تلقائي",openSchedule]]],
  ["العبادة",[["المصحف",()=>openMushaf()],["وردي اليومي",openWird],["رمضان",openRamadan],["الإقامة",openIqamaSet],["التذكيرات",openReminders]]],
  ["العيلة",[["مين بيتفرج",openProfiles],["قفل الأطفال",openLock],["ألبوم الصور",openAlbum],["رسايل العيلة",openMessages],["المناسبات",openOccasions]]],
  ["الإعدادات",[["ريموت الموبايل",()=>openAddPanel()],["صور شاشة التوقف",openSaverPics],["نسخة احتياطية",openBackup]]]];
function openSaverPics(){fxOpen({id:"sbg",title:"صور شاشة التوقف",render(b){SBG.forEach(o=>b.append(row(o[1],"",store.get("saverBg","")===o[0]?"✓":"",()=>{store.set("saverBg",o[0]);fxDraw()})));b.append(row("جرّب شاشة التوقف","","",()=>{fxCloseAll();showSaver()}))}})}
(function renderMore(){const sec=$("#v-more");if(!sec)return;MORE.forEach(g=>{sec.append(el("h3",{text:g[0]}),el("div",{class:"moreg"},...g[1].map(x=>{const q=el("button",{class:"moret","data-nav":"",text:x[0]});q.onclick=x[1];return q})))})})();

/* ---------- hooks into the rest of the app ---------- */
const showBase=show;
show=function(v){if(lockedView(v)){needPin(()=>{showBase(v);setTimeout(enterView,30)});return}showBase(v)};
const sleepBase=sleepNow;
sleepNow=function(){stopAll();sleepBase();store.set("afterEp",false)};
const saverBase=showSaver;
showSaver=function(){if(fxOn()&&!(fxTop()&&fxTop().id==="slides"))fxCloseAll();saverBase();saverPictures()};
const adhanBase=showAdhan;
showAdhan=function(k,noHaram){popClose();fxCloseAll();adhanBase(k,noHaram)};
$("#adhan-mute").onclick=()=>{const a=$("#adhan-audio");a.muted=!a.muted;$("#adhan-mute").textContent=a.muted?"رجّع الصوت":"كتم الصوت"};
let sec=0;
setInterval(()=>{const now=new Date(),ms=now.getTime();sec++;
  try{iqamaTick(ms);
    if(sleepAt&&!setSleep.warned&&sleepAt-ms<6e4&&sleepAt-ms>0){setSleep.warned=true;if(busy()){if(bridge&&bridge.notify)bridge.notify("التشغيل هيقف بعد دقيقة")}else pop({title:"لسه صاحي؟",sub:"التشغيل هيقف بعد دقيقة",btns:[["كمّل ربع ساعة",()=>setSleep(15),1],["سيبه يقف"]],ms:55000})}
    if(sec%5===0){matchTick(ms);occasionTick();if(!$("#adhan").hidden)return;remindTick(now);schedTick(now)}
    if(sec%60===0){kidsTick();autoBackup()}
    if(sec===40||sec%3600===0)checkEpisodes(false)}catch(e){console.error(e)}},1000);
applyKids();
