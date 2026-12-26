// חיבור לשרת, סנכרון החנות, עריכת טקסטים ותמונות, ווטסאפ והתקנה למסך הבית
// המפתח כאן ציבורי מטבעו. ההרשאות נאכפות בשרת (RLS ופונקציות)
const SB='https://neiduktpxmfgmpzfrleo.supabase.co',PK='sb_publishable_L4R8ethT7Ak75CbCCz3QAw_SzAw0J8S';
var ADMIN=null,EDIT=false;
const ls={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(+c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>+c/4).toString(16));
let secret=ls.get('doggo-id');const SECRET=()=>{if(!secret){secret=uuid();ls.set('doggo-id',secret)}return secret};
const API=(()=>{
  let au=null;try{au=JSON.parse(ls.get('doggo-auth')||'null')}catch{}
  const keep=a=>{au=a;a?ls.set('doggo-auth',JSON.stringify(a)):ls.del('doggo-auth')};let rf=null;
  async function raw(p,o={}){const c=new AbortController,t=setTimeout(()=>c.abort(),20000);try{return await fetch(SB+p,{...o,signal:c.signal})}catch{throw Error('offline')}finally{clearTimeout(t)}}
  async function err(r){let m='';try{const j=await r.json();m=j.message||j.error_description||j.msg||j.error||j.error_code||''}catch{}const e=Error(m||'http '+r.status);e.status=r.status;return e}
  const session=d=>({at:d.access_token,rt:d.refresh_token,ex:Date.now()+(d.expires_in-60)*1000,id:d.user?.id||au?.id,email:d.user?.email||au?.email});
  async function token(){if(!au)return null;if(Date.now()<au.ex)return au.at;
    rf=rf||(async()=>{const r=await raw('/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:PK,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:au.rt})});if(!r.ok){if(r.status<500)keep(null);throw await err(r)}keep(session(await r.json()));return au.at})().finally(()=>rf=null);return rf}
  async function call(p,m='GET',b,h={}){const t=await token(),r=await raw(p,{method:m,headers:{apikey:PK,...(t?{Authorization:'Bearer '+t}:{}),...(b!==undefined&&!(b instanceof Blob)?{'Content-Type':'application/json'}:{}),...h},body:b===undefined?undefined:b instanceof Blob?b:JSON.stringify(b)});if(!r.ok)throw await err(r);const x=await r.text();return x?JSON.parse(x):null}
  return{
    get auth(){return au},rpc:(f,a={})=>call('/rest/v1/rpc/'+f,'POST',a),get:q=>call('/rest/v1/'+q),
    ins:(t,b)=>call('/rest/v1/'+t,'POST',b,{Prefer:'return=representation'}),
    async upd(t,q,b){const r=await call(`/rest/v1/${t}?${q}`,'PATCH',b,{Prefer:'return=representation'});if(!r?.length)throw Error('forbidden');return r},
    del:(t,q)=>call(`/rest/v1/${t}?${q}`,'DELETE'),
    async login(email,password){const r=await raw('/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:PK,'Content-Type':'application/json'},body:JSON.stringify({email,password})});if(!r.ok)throw await err(r);keep(session(await r.json()))},
    async passwd(password){return call('/auth/v1/user','PUT',{password})},
    async logout(){try{await call('/auth/v1/logout?scope=local','POST',{})}catch{}keep(null)},
    async join(b){const r=await raw('/functions/v1/join',{method:'POST',headers:{apikey:PK,'Content-Type':'application/json'},body:JSON.stringify(b)});if(!r.ok)throw await err(r)},
    async upload(data){const b=await(await fetch(data)).blob(),n=`${Date.now().toString(36)}-${uuid().slice(0,8)}.${b.type==='image/webp'?'webp':b.type==='image/png'?'png':'jpg'}`;await call('/storage/v1/object/media/'+n,'POST',b,{'Content-Type':b.type,'cache-control':'max-age=31536000'});return SB+'/storage/v1/object/public/media/'+n}
  }})();
const ERR={closed:'ההזמנות עוד לא פתוחות. נשמח לראות אותך בקרוב',bad_name:'חסר שם',bad_phone:'מספר הטלפון לא תקין',bad_addr:'חסרה כתובת למשלוח',bad_method:'צורת הקבלה הזאת לא זמינה כרגע',too_many:'יותר מדי בקשות. נסו שוב עוד מעט',bad_items:'משהו בסל השתנה. בדקו אותו שוב',bad_coupon:'הקופון כבר לא בתוקף',no_points:'אין מספיק נקודות',cash_max:'הסכום גבוה מהמותר במזומן',price_changed:'המחיר התעדכן. בדקו את הסכום ושלחו שוב',bad_reward:'הפרס כבר לא זמין',cannot_cancel:'ההזמנה כבר בדרך, אי אפשר לבטל',changed:'ההזמנה כבר עודכנה על ידי מישהו אחר',forbidden:'אין לך הרשאה לפעולה הזאת',offline:'אין חיבור לאינטרנט. נסו שוב',bad_amount:'הכמות לא תקינה',self:'אי אפשר להסיר את עצמך',invite:'ההזמנה כבר נוצלה או שפג תוקפה. בקשו קישור חדש',email:'כתובת המייל לא תקינה',password:'הסיסמה צריכה לפחות 8 תווים, ושלא תהיה קלה לניחוש',exists:'המייל הזה כבר רשום. נסו להתחבר',server:'השרת לא הצליח. נסו שוב'};
function errT(e){const m=String(e?.message||'');if(m.startsWith('stock:'))return'לא נשאר מספיק במלאי: '+m.slice(6);if(m.startsWith('reward_min:'))return'צריך קנייה גדולה יותר בשביל: '+m.slice(11);if(/Invalid login|invalid_credentials/i.test(m))return'הקודים לא נכונים';if(/rate limit|too many/i.test(m)||e?.status===429)return'יותר מדי ניסיונות. נסו שוב בעוד כמה דקות';if(/weak|password/i.test(m))return'בחרו קוד שני אחר';if(/check constraint/.test(m))return'הערכים לא תקינים. מחיר המבצע חייב להיות נמוך מהמחיר';return ERR[m]||'משהו השתבש. נסו שוב'}
// ---------- סנכרון
let sig='',pulling=null;
const num0=p=>({...p,price:+p.price,sale:+p.sale,kg:+p.kg}),applyCats=()=>{const c=S.cfg.cats;if(c&&Object.keys(c).length){for(const k in CATS)delete CATS[k];Object.assign(CATS,c)}};
const pull=()=>pulling=pulling||(async()=>{try{
  const[st,pr_,rw,m]=await Promise.all([API.get('settings?select=data&id=eq.1'),API.get('products?select=*&order=pos,created_at'),API.get('rewards?select=*&order=pos'),secret?API.rpc('me',{p_secret:secret}):null]);
  Object.assign(S.cfg,st[0].data);S.products=pr_.map(num0);S.rewards=rw.map(r=>({...r,min:+r.min}));if(m){S.gold=m.gold;S.goldLed=m.ledger;S.orders=m.orders;S.tickets=m.tickets}else{S.gold=0;S.orders=[];S.goldLed=[];S.tickets=[]}
  applyCats();save();S.ready=true;S.off=false;const n=JSON.stringify([S.cfg,S.products,S.rewards,S.orders,S.gold,S.tickets]);if(n===sig)return false;sig=n;return true
}catch(e){S.off=true;return false}})().finally(()=>pulling=null);
const idle=()=>$('#sheet').hidden&&!document.querySelector('.win')&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'')&&!['bg','cards','race','checkout','admin','join'].includes(V);
async function refresh(){if(document.hidden)return;if(await pull()&&idle()){const y=scrollY;render();scrollTo(0,y)}}
async function whoami(){if(!API.auth)return ADMIN=null;try{const r=await API.get('admins?select=*&user_id=eq.'+API.auth.id);ADMIN=r[0]||null}catch(e){if(!API.auth)ADMIN=null}return ADMIN}
// ---------- ווטסאפ
const waN=p=>{let d=String(p||'').replace(/\D/g,'');if(d.startsWith('00'))d=d.slice(2);if(d.startsWith('0'))d='972'+d.slice(1);return d.length>=10?d:''},waNum=()=>waN(S.cfg.wa);
const waOpen=(n,t)=>{const a=document.createElement('a');a.href=`https://wa.me/${n||''}?text=${encodeURIComponent(t)}`;a.target='_blank';a.rel='noopener';document.body.append(a);a.click();a.remove()};
const orderTxt=o=>`היי, כאן ${o.name}. שלחתי הזמנה ${o.id} באפליקציית Doggo\n\n${o.items.map(i=>`• ${i.name} × ${i.qty}, ${nis(i.price*i.qty)}`).join('\n')}${o.rews.length?'\n'+o.rews.map(r=>`• פרס: ${r.name}`).join('\n'):''}\n\nסה״כ: ${nis(o.total)} במזומן${o.tender>o.total?`, אשלם ב־${nis(o.tender)}`:''}\n${o.method==='pickup'?'איסוף עצמי':'משלוח אל: '+o.addr}${o.rem?'\nהערה: '+o.rem:''}`;
// ---------- קטעי מסך
const closed=()=>S.off&&!S.products.length?'<p class="pan">לא הצלחנו להתחבר לחנות. בדקו את האינטרנט, וננסה שוב.</p>':S.ready&&!S.cfg.open?'<p class="pan soon"><b>ההזמנות ייפתחו בקרוב.</b><br>אפשר כבר להסתכל, לשחק ולהכיר.</p>':'';
const scanB=()=>S.products.some(p=>p.bar)?`<button type="button" class="btn m q" data-a="scan" aria-label="חיפוש לפי ברקוד">${ic('scan')}</button>`:'';
function termsView(){const b=S.cfg.biz||{},x=S.cfg.terms;return `<section class="pan leg"><h2>בית העסק</h2><p>${[b.name,b.hp&&'ח.פ. / ע.מ. '+b.hp,b.addr,b.phone,b.mail].filter(Boolean).map(esc).join('<br>')}</p></section>${x?`<section class="pan leg"><h2>תקנון</h2><p>${esc(x).replace(/\n/g,'<br>')}</p></section>`:''}<section class="pan leg"><h2>פרטיות</h2><p>כדי לטפל בהזמנה אנחנו שומרים את השם, הטלפון, הכתובת, פירוט ההזמנה וההערה שכתבת. המידע נשמר בשרת של החנות, ורק מנהלי החנות רואים אותו.<br><br>פרטי הכלב, התמונה שלו וההתקדמות במשחקים נשמרים רק במכשיר שלך. מספר מזהה אקראי במכשיר מקשר אותך להזמנות ולנקודות שלך.<br><br>שליחת הודעה בווטסאפ מעבירה את ההודעה דרך ווטסאפ, לפי התנאים שלהם. לעיון במידע או למחיקה שלו, פונים לחנות.</p></section>`}
Object.assign(ACT,{wachat(){waOpen(waNum(),'היי, יש לי שאלה')},waorder(id){waOpen(waNum(),orderTxt(ord(id)))},waprod(id){waOpen(waNum(),`היי, יש לי שאלה על ${Pd(id).name}`)},
editmode(){if(!ADMIN)return;EDIT=!EDIT;document.body.classList.toggle('editing',EDIT);if(EDIT&&['bg','cards','race','admin'].includes(V)&&(V==='admin'||ARG||S.bg||S.tk))go(V==='admin'?'home':'games');else{const y=scrollY;render();scrollTo(0,y)}toast(EDIT?'לחצו על עיפרון כדי לשנות':'העריכה הסתיימה')},
pent(v,b){const o=b._o,c=(S.cfg.texts||{})[o]??o;sheet(`<div class="row sp"><h2>עריכת טקסט</h2><button class="ic" data-a="shut" aria-label="סגירה">${ic('x')}</button></div><form data-f="pent"><label>הטקסט<textarea id="x-t" rows="3">${esc(c)}</textarea></label><p class="s" style="margin-top:8px">השינוי יופיע אצל כל הלקוחות, בכל מקום שבו כתוב הטקסט הזה.</p><div class="ctl" style="margin-top:14px"><button class="btn">שמירה</button>${c!==o?btn('pentback','חזרה למקור','q'):''}</div></form>`);PEN=o},
async pentback(){await setCfg(c=>{delete c.texts[PEN]})},
peni(k){PEN=k;const h=(S.cfg.imgs||{})[k];sheet(`<div class="row sp"><h2>${IMGN[k]}</h2><button class="ic" data-a="shut" aria-label="סגירה">${ic('x')}</button></div><img class="ipv" src="${esc(h||IMGD[k])}" alt=""><label class="btn w" style="margin-top:14px">בחירת תמונה מהטלפון<input type="file" id="x-i" accept="image/*" hidden></label>${h?`<div style="margin-top:10px">${btn('penib:'+k,'חזרה לתמונה המקורית','q w')}</div>`:''}${k==='hero'?'<p class="s" style="margin-top:10px">האנימציה מותאמת ללוגו המקורי. תמונה חדשה תוצג בלי תנועה.</p>':''}`)},
async penib(k){await setCfg(c=>{delete c.imgs[k]})}
});
let PEN='';FORM.pent=async()=>{const t=val('x-t').trim(),o=PEN;if(!t)return toast('הטקסט ריק');await setCfg(c=>{if(t===o)delete c.texts[o];else c.texts[o]=t})};
// קריאה, שינוי ושמירה של ההגדרות מול הגרסה העדכנית בשרת, כדי לא לדרוס מנהל אחר
async function setCfg(f,msg='נשמר ומופיע אצל הלקוחות'){try{const r=await API.get('settings?select=data,updated_at&id=eq.1'),d=r[0].data;d.texts=d.texts||{};d.imgs=d.imgs||{};d.biz=d.biz||{};f(d);await API.upd('settings','id=eq.1&updated_at=eq.'+encodeURIComponent(r[0].updated_at),{data:d,updated_at:new Date().toISOString()});for(const k in S.cfg)delete S.cfg[k];Object.assign(S.cfg,d);applyCats();save();shut();const y=scrollY;render();scrollTo(0,y);toast(msg);return true}catch(e){toast(errT(e));return false}}
// ---------- טקסטים ותמונות שניתן לערוך
const IMGN={hero:'תמונת מסך הבית',wordmark:'הלוגו למעלה',bg:'תמונת השש־בש',cards:'תמונת משחק הקלפים',race:'תמונת המרוץ'},IMGD={hero:'premium/logo.webp',wordmark:'premium/wordmark.webp',bg:'premium/backgammon.webp',cards:'premium/cards.webp',race:'premium/race.webp'};
const NOT='.pen,script,style,textarea,select,option,.tbl,.tkt,.cf,.prod .in,.edb,.line,.led,.adm,.leg,.cash,.food,.bal,.steps,.sum,#rt,#rb,.price,.ward,.lks';
function deco(root){
  const T_=S.cfg.texts||{},w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];while(w.nextNode())L.push(w.currentNode);
  for(const n of L){const t=n._o??n.data.trim();if(!t||!n.parentElement)continue;if(n._o===undefined)n._o=t;const r=T_[t];if(r!==undefined&&n.data.trim()!==r)n.data=n.data.replace(n.data.trim(),()=>r);
    if(EDIT&&/[א-תa-zA-Z]{2}/.test(t)&&!/\d/.test(t)&&!n.parentElement.closest(NOT)&&!n._p&&!t.includes(D().name)){const b=document.createElement('button');b.type='button';b.className='pen';b.dataset.a='pent';b._o=t;b.setAttribute('aria-label','עריכת הטקסט');b.innerHTML=ic('edit');n._p=1;n.after(b)}}
  const I=S.cfg.imgs||{};
  const pic=(e,k)=>{if(!e)return;if(e.tagName==='IMG'&&I[k]&&e.getAttribute('src')!==I[k])e.src=I[k];if(EDIT&&!e._p){e._p=1;const h=e.closest('button')||e.parentElement,b=document.createElement('button');b.type='button';b.className='pen ipen';b.dataset.a='peni:'+k;b.setAttribute('aria-label','החלפת '+IMGN[k]);b.innerHTML=ic('edit');if(getComputedStyle(h).position==='static')h.style.position='relative';h.append(b)}};
  pic(document.querySelector('.lhero>img'),'hero');pic(document.querySelector('.tlg img'),'wordmark');document.querySelectorAll('.bn-bg').forEach(e=>pic(e,'bg'));document.querySelectorAll('.bn-cd').forEach(e=>pic(e,'cards'));document.querySelectorAll('.bn-rc').forEach(e=>pic(e,'race'));
  const css=['bg','cards','race'].filter(k=>I[k]).map(k=>`.bn-${{bg:'bg',cards:'cd',race:'rc'}[k]}::before{content:"";position:absolute;inset:0;background:url("${String(I[k]).replace(/["\\\n]/g,'')}") center/cover!important;z-index:3}`).join('');let st=$('#ovr');if(!st){st=document.createElement('style');st.id='ovr';document.head.append(st)}if(st.textContent!==css)st.textContent=css}
const watch=new MutationObserver(()=>{watch.disconnect();try{['#top','#main','#nav'].forEach(q=>deco($(q)))}finally{see()}}),see=()=>['#top','#main','#nav'].forEach(q=>watch.observe($(q),{childList:true,subtree:true}));
const mount0=LogoFX.mount;LogoFX.mount=b=>{if(!(S.cfg.imgs||{}).hero)mount0(b)};
document.addEventListener('change',async e=>{if(e.target.id!=='x-i')return;const f=e.target.files[0];if(!f)return;toast('מעלים את התמונה');try{const u=await API.upload(await shrink(f,1400,PEN==='wordmark')),k=PEN;await setCfg(c=>{c.imgs[k]=u})}catch(er){toast(errT(er))}});
function shrink(file,mx,png){return new Promise((r,j)=>{const i=new Image,u=URL.createObjectURL(file);i.onload=()=>{const k=Math.min(1,mx/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);r(c.toDataURL(png?'image/png':'image/jpeg',.85))};i.onerror=()=>j(Error('img'));i.src=u})}
// ---------- התקנה למסך הבית
const UA=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),INAPP=/FBAN|FBAV|Instagram|Line\/|MicroMessenger|TikTok|musical_ly|; wv\)/i.test(UA)||(IOS&&!/Safari\//.test(UA)),STAND=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
let bip=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();bip=e;if(document.querySelector('.iov:not(.ios)'))andShow()});addEventListener('appinstalled',()=>{bip=null;closeInst();toast('Doggo מותקנת במסך הבית')});
const instCard=big=>STAND()||(!big&&ls.get('doggo-noinst'))?'':`<section class="inst"><img src="/icons/icon-192.png" alt="" width="64" height="64"><div><b>Doggo במסך הבית</b><small>פתיחה בלחיצה אחת, בלי חנות אפליקציות</small></div>${btn('install','התקנה','m')}${big?'':`<button class="ic nox" data-a="noinst" aria-label="הסתרה">${ic('x')}</button>`}</section>`;
const closeInst=()=>document.querySelectorAll('.iov').forEach(x=>x.remove());
const SH='<svg class="shr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>',AD='<svg class="shr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',DT='<b class="dts">•••</b>',ARR='<svg viewBox="0 0 60 110" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M30 8v86M8 70l22 26 22-26"/></svg>';
function iosHow(){const cr=/CriOS/.test(UA),ot=/FxiOS|EdgiOS|OPiOS/.test(UA),v=+(UA.match(/Version\/(\d+)/)?.[1]||0),pad=/iPad/.test(UA)||navigator.platform==='MacIntel';
  if(INAPP)return{at:'',s:[['פותחים את הקישור ב-Safari','מהתוך האפליקציה הזאת אי אפשר להתקין. העתיקו את הקישור, פתחו את Safari והדביקו.'.replace('מהתוך','מתוך'),''],],copy:1};
  if(cr||ot||pad)return{at:'tl',s:[['לוחצים על כפתור השיתוף','למעלה, ליד שורת הכתובת',SH],['גוללים ובוחרים "הוספה למסך הבית"','באנגלית: Add to Home Screen',AD],['לוחצים "הוספה"','והאייקון של Doggo מופיע במסך הבית','']]};
  if(v>=26)return{at:'br',s:[['לוחצים על שלוש הנקודות','למטה, בפינה של המסך',DT],['בוחרים "שיתוף"','אם לא רואים, גוללים בתפריט',SH],['בוחרים "הוספה למסך הבית"','אפשר שצריך ללחוץ קודם על "עוד". באנגלית: Add to Home Screen',AD],['לוחצים "הוספה"','והאייקון של Doggo מופיע במסך הבית','']]};
  return{at:'bc',s:[['לוחצים על כפתור השיתוף','למטה באמצע המסך',SH],['גוללים ובוחרים "הוספה למסך הבית"','באנגלית: Add to Home Screen',AD],['לוחצים "הוספה"','למעלה בפינה, והאייקון של Doggo מופיע במסך הבית','']]}}
let ist=0;function iosShow(){closeInst();const h=iosHow(),n=h.s.length,s=h.s[ist]||h.s[0],e=document.createElement('div');e.className='iov ios';e.innerHTML=`<div class="icd"><button class="ic icx" data-a="instx" aria-label="סגירה">${ic('x')}</button><img src="/icons/icon-192.png" alt="" width="76" height="76"><h2>התקנה באייפון</h2>${n>1?`<small>שלב ${ist+1} מתוך ${n}</small>`:''}<div class="ist">${s[2]?`<span class="ibg">${s[2]}</span>`:''}<b>${s[0]}</b><p>${s[1]}</p></div>${h.copy?btn('copylink','העתקת הקישור','w'):`<div class="ctl">${ist<n-1?btn('istn','עשיתי, הלאה'):btn('instx','סיימתי')}${ist?btn('istp','חזרה','q'):''}</div><div class="idt">${h.s.map((_,i)=>`<i class="${i===ist?'on':''}"></i>`).join('')}</div>`}</div>${ist===0&&h.at?`<div class="iar ${h.at}">${ARR}</div>`:''}`;document.body.append(e)}
function andShow(){closeInst();const e=document.createElement('div'),sam=/SamsungBrowser/.test(UA);e.className='iov';e.innerHTML=`<div class="icd"><button class="ic icx" data-a="instx" aria-label="סגירה">${ic('x')}</button><img src="/icons/icon-192.png" alt="" width="96" height="96"><h2>התקנת Doggo</h2>${INAPP?`<div class="ist"><b>פותחים בדפדפן</b><p>מתוך האפליקציה הזאת אי אפשר להתקין. העתיקו את הקישור ופתחו אותו ב-Chrome.</p></div>${btn('copylink','העתקת הקישור','w')}`:bip?`<p>לחיצה אחת, והאפליקציה במסך הבית.</p><button class="btn w big" id="ibtn" data-a="instgo">${ic('dl')}התקנה עכשיו</button>`:`<div class="ist"><span class="ibg">${sam?ic('dl'):'<b class="dts v">⋮</b>'}</span><b>${sam?'לוחצים על סמל ההתקנה בשורת הכתובת':'פותחים את תפריט הדפדפן'}</b><p>${sam?'או בתפריט למטה: "הוסף דף אל", ואז "מסך הבית".':'בפינה למעלה, ובוחרים "התקנת אפליקציה" או "הוספה למסך הבית".'}</p></div>${btn('instx','הבנתי','w')}`}</div>`;document.body.append(e)}
function install(){ist=0;if(STAND())return toast('האפליקציה כבר מותקנת');IOS?iosShow():andShow()}
Object.assign(ACT,{install,instx(){closeInst();setTimeout(hello,400)},istn(){ist++;iosShow()},istp(){ist--;iosShow()},noinst(){ls.set('doggo-noinst','1');render()},async instgo(){if(!bip)return andShow();const p=bip;bip=null;p.prompt();const r=await p.userChoice;if(r.outcome==='accepted')closeInst();else andShow()},
async copylink(){await copyT(location.origin+location.pathname+(location.pathname==='/'?'?install=1':''))}});
async function copyT(t,m='הקישור הועתק'){try{await navigator.clipboard.writeText(t);toast(m)}catch{sheet(`<h2>העתקה</h2><textarea rows="4" readonly dir="ltr" style="margin-top:12px">${esc(t)}</textarea><div style="margin-top:12px">${btn('shut','סגירה','w')}</div>`)}}
// ---------- הפעלה
async function start(){
  const q=new URLSearchParams(location.search),want=q.has('install');if(want)history.replaceState(null,'',location.pathname+location.hash);
  if(window.ADMINAPP&&!location.hash)history.replaceState(null,'','#admin');
  see();await Promise.race([whoami(),new Promise(r=>setTimeout(r,2500))]);boot();
  await pull();if(!['bg','cards','race','join'].includes(V)&&$('#sheet').hidden){const y=scrollY;render();scrollTo(0,y)}
  if(!want)setTimeout(hello,S.dogs.length?1900:0);
  if(want&&!STAND())setTimeout(install,window.ADMINAPP?300:600);
  setInterval(refresh,45000);document.addEventListener('visibilitychange',refresh);addEventListener('online',refresh);
  if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('/sw.js').catch(()=>{});
}
