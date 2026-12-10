/* ORVANTA · E.D.I.T.H. help desk. Rule-based, runs on the visitor's device; only reads this site's version files. */
(()=>{
"use strict";
const $=s=>document.querySelector(s);
const OFFICIAL='index.html#app';
const IG='https://ig.me/m/projectstark.in';
const APP={jarvis:{v:'',sha:''},ultron:{v:'',sha:''}};
let topic='General question',tried=[],busy=false;

/* live log */
const logEl=$('#log');
const ts=()=>new Date().toTimeString().slice(0,8);
function log(t,c){const d=document.createElement('div');const a=document.createElement('span');a.className='t';a.textContent=ts();const s=document.createElement('span');if(c)s.className=c;s.textContent=t;d.append(a,s);logEl.appendChild(d);logEl.scrollTop=logEl.scrollHeight;while(logEl.children.length>80)logEl.firstChild.remove()}
setInterval(()=>$('#clock').textContent=ts().slice(0,5),1000);

/* orb state */
function setState(s){window.orbMode=s;const l={standby:'Standby',thinking:'Thinking',speaking:'Speaking'}[s];$('#st').textContent=l;$('#orbState').textContent='● '+l;const c=$('#console');c.classList.toggle('think',s==='thinking');c.classList.toggle('speak',s==='speaking')}

/* official versions (same-site files only) */
function loadApp(k,f,id){return fetch(f+'?v='+Date.now(),{cache:'no-store',credentials:'omit'}).then(r=>r.json()).then(j=>{APP[k].v=String(j.version||'').replace(/[^0-9.]/g,'');APP[k].sha=String(j.sha256||'').toLowerCase().replace(/[^0-9a-f]/g,'');if(APP[k].v)$('#'+id+' em').textContent=APP[k].v}).catch(()=>{})}
const ready=Promise.all([loadApp('jarvis','jarvis-app.json','vj'),loadApp('ultron','ultron-app.json','vu')]).then(()=>log('official build records loaded (Jarvis v'+(APP.jarvis.v||'?')+', Ultron v'+(APP.ultron.v||'?')+')','g'));
const V=()=>APP.jarvis.v||'latest';

/* messages */
const msgs=$('#msgs');
function el(t,c,h){const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.textContent=h;return e}
const scroll=()=>{msgs.scrollTop=msgs.scrollHeight};
function userSay(t){msgs.appendChild(el('div','m me',t));scroll()}
function lockOpts(){msgs.querySelectorAll('.opt').forEach(b=>b.disabled=true)}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
async function typeInto(p,text){if(RM){p.textContent=text;return}for(let i=0;i<=text.length;i+=3){p.textContent=text.slice(0,i);if(i%30===0)scroll();await wait(9)}p.textContent=text}
async function say(o){
 busy=true;lockOpts();setState('thinking');
 const d=el('div','m bot');const dots=el('div','dots');dots.innerHTML='<i></i><i></i><i></i>';d.appendChild(dots);msgs.appendChild(d);scroll();
 await wait(380+Math.min(500,(o.lines||[]).join(' ').length*2));
 dots.remove();setState('speaking');window.orbPulse&&orbPulse();
 const b=el('div','bubble');d.appendChild(b);
 if(o.tag){const tg=el('span','tag mono '+o.tag);tg.appendChild(el('i'));tg.append({fact:'Verified fact',guide:'Guidance',alert:'Warning'}[o.tag]);b.appendChild(tg)}
 for(const [i,l] of (o.lines||[]).entries()){const p=el('p');if(i===0&&o.step)p.appendChild(el('span','step mono','Step '+o.step));const t=el('span');p.appendChild(t);b.appendChild(p);await typeInto(t,l)}
 if(o.tool){const tw=el('div','tool');b.appendChild(tw);o.tool(tw)}
 if(o.opts&&o.opts.length){const w=el('div','opts');o.opts.forEach(([lab,fn,cls])=>{const x=el('button','opt'+(cls?' '+cls:''),lab);x.type='button';x.onclick=()=>{lockOpts();userSay(lab);if(o.menu)tried=[];fn()};w.appendChild(x)});b.appendChild(w)}
 scroll();setState('standby');busy=false;
}
const fixed=next=>[['✓ That fixed it',done,'yes'],['Still not working',next]];
const back=()=>['Something else',menu];

/* flows */
function menu(){topic='General question';tried=[];
 say({menu:1,lines:['What do you need help with? Pick one, or describe it in your own words below.'],opts:[
  ['🎙️ It can\'t hear me',hear1],['📥 Can\'t install',install1],['🛡️ Is my app real?',verify],['📱 Will it work on my phone?',phone],
  ['⚠️ I got a suspicious message',scam],['🔵 The floating orb',orb1],['⏰ Reminders don\'t ring',remind1],['🐢 Slow / "lost connection"',slow1],
  ['🧠 Memory & privacy',memory],['👤 Talk to a human',human]]})}
function done(){log('resolved: '+topic,'g');tried.push('fixed');say({tag:'fact',lines:['Glad that\'s fixed. If anything else acts up, I\'m right here.'],opts:[back()]})}

function hear1(){topic='Assistant can\'t hear me / doesn\'t wake';log('flow: wake-word troubleshooter (5 steps)','a');
 say({tag:'fact',step:'1/5',lines:['Let\'s fix it. Is "Hands-free (always listening)" switched on inside the app?'],opts:[['Yes, it\'s on',hear2],['No / not sure',()=>{tried.push('turned on Hands-free');say({tag:'guide',lines:['Open Jarvis (or Ultron), switch on "Hands-free (always listening)", then say "Hey Jarvis" or "Hey Ultron".'],opts:fixed(hear2)})}]]})}
function hear2(){tried.push('microphone permission');say({tag:'fact',step:'2/5',lines:['It needs the microphone. Open Settings → Apps → Jarvis → Permissions → Microphone → Allow.'],opts:[...fixed(hear3),['Already allowed',hear3]]})}
function hear3(){tried.push('battery unrestricted');say({tag:'guide',step:'3/5',lines:['Android may be putting it to sleep to save battery. Settings → Apps → Jarvis → Battery → "Unrestricted" (some phones call it "Don\'t optimise").'],opts:fixed(hear4)})}
function hear4(){tried.push('said name close to phone');say({tag:'fact',step:'4/5',lines:['Say its name close to the phone at normal volume. A built-in guard ignores quiet, far-away voices so strangers in public can\'t wake it.','"Hey Jarvis" or "Hey Ultron" wakes it fastest. It only wakes on its own name.'],opts:fixed(hear5)})}
function hear5(){tried.push('checked version');say({tag:'fact',step:'5/5',lines:['Make sure you have the newest version: Jarvis v'+V()+(APP.ultron.v?', Ultron v'+APP.ultron.v:'')+'. If yours is older, download it again from this site. Your memory comes back automatically.'],opts:fixed(human)})}

function install1(){topic='Can\'t install the app';log('flow: install troubleshooter','a');
 say({lines:['What happens when you try to install?'],opts:[
  ['"Install blocked" / unknown apps',()=>{tried.push('allowed install from browser');say({tag:'fact',lines:['Android blocks apps from outside the Play Store until you allow it once. On the pop-up tap Settings → turn on "Allow from this source" for your browser → go back → Install.'],opts:fixed(install1)})}],
  ['"App not installed" error',()=>{tried.push('removed old copy, freed storage');say({tag:'fact',lines:['That usually means an old copy signed by someone else is on the phone, or storage is full.','Uninstall the old Jarvis/Ultron, free about 200 MB, then install again. If that old copy came from another website, Android blocked it to protect you.'],opts:fixed(verify)})}],
  ['Play Protect warning',()=>{tried.push('Play Protect warning');say({tag:'guide',lines:['Play Protect warns about apps it hasn\'t seen in the Play Store. First check your file is genuine (I can do that right here). If it is, tap "More details" → "Install anyway".'],opts:[['Check my file',verify],back()]})}],
  ['Download won\'t start / stops',()=>{tried.push('download in Chrome');say({tag:'guide',lines:['Use Chrome, keep about 200 MB free, and stay on the page until it finishes. The file is around 90 MB, so Wi-Fi is easier.'],opts:fixed(human)})}]]})}

function verify(){topic='Is my app genuine?';log('tool: on-device app checker','a');
 say({tag:'fact',lines:['Pick the Jarvis or Ultron file you downloaded (usually in Downloads). I\'ll fingerprint it right here and compare it with our official build. The file is never uploaded.'],tool:w=>{
  const lab=el('label','drop');lab.appendChild(el('b',null,'Choose the .apk file'));lab.appendChild(el('span','mono','Stays on your phone'));
  const inp=el('input');inp.type='file';inp.accept='.apk,application/vnd.android.package-archive';inp.hidden=true;lab.appendChild(inp);
  const bar=el('div','bar');bar.appendChild(el('i'));bar.hidden=true;w.append(lab,bar);
  inp.onchange=async()=>{const f=inp.files[0];if(!f)return;lockOpts();userSay('📦 '+f.name);bar.hidden=false;setState('thinking');
   log('reading '+(f.size/1048576).toFixed(1)+' MB on this device…','a');
   try{
    if(f.size>300*1048576)throw 0;
    const fr=new FileReader();fr.onprogress=e=>{if(e.lengthComputable)bar.firstChild.style.width=(e.loaded/e.total*80)+'%'};
    const buf=await new Promise((ok,no)=>{fr.onload=()=>ok(fr.result);fr.onerror=no;fr.readAsArrayBuffer(f)});
    const t0=performance.now();const h=await crypto.subtle.digest('SHA-256',buf);bar.firstChild.style.width='100%';
    const hex=[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('');
    log('sha-256 '+hex.slice(0,16)+'… in '+Math.round(performance.now()-t0)+' ms','a');await ready;
    const hit=APP.jarvis.sha&&hex===APP.jarvis.sha?'Jarvis v'+APP.jarvis.v:APP.ultron.sha&&hex===APP.ultron.sha?'Ultron v'+APP.ultron.v:null;
    if(hit){log('match: official '+hit,'g');tried.push('file verified genuine');
     say({tag:'fact',lines:['✅ Genuine. This is the official '+hit+', exactly as we published it. Safe to install.'],opts:[['How do I install it?',install1],back()]})}
    else{log('no match with the current official builds','r');tried.push('file did not match current build');
     say({tag:'alert',lines:['This file does not match our current official build.','If you downloaded it from this site a while ago, it may just be an older version: download it again. If it came from anywhere else (a DM, Telegram, another site), delete it and don\'t install it.'],opts:[['Get the official one',()=>location.href=OFFICIAL],back()]})}
   }catch(e){log('could not read the file','r');say({tag:'guide',lines:['I couldn\'t read that file on this phone. Try again from your Downloads folder, or use Chrome.'],opts:[['Try again',verify],back()]})}
  }}})}

async function phone(){topic='Will it work on my phone?';log('tool: phone check (reads browser info on this device)','a');
 const ua=navigator.userAgent;let os='',ver=0,bits='',model='';
 try{const u=navigator.userAgentData;if(u&&u.getHighEntropyValues){const h=await u.getHighEntropyValues(['platformVersion','bitness','model']);if(u.platform==='Android'){os='Android';ver=parseFloat(h.platformVersion)||0}bits=h.bitness||'';model=h.model||''}}catch(e){}
 if(!os){const m=ua.match(/Android\s([0-9.]+)/);if(m){os='Android';ver=parseFloat(m[1])}else if(/iPhone|iPad|iPod/.test(ua))os='iOS';else os='Computer'}
 log('detected: '+os+(ver?' '+ver:'')+(bits?' · '+bits+'-bit':'')+(model?' · '+model:''),'a');
 let lines,tag='fact';
 if(os==='iOS')lines=['You\'re on an iPhone or iPad. Jarvis and Ultron are Android-only for now, so they won\'t install here.'];
 else if(os==='Computer')lines=['You\'re on a computer. Open this page on your Android phone and I\'ll check it there.'];
 else if(ver&&ver<8)lines=['Your phone runs Android '+ver+'. Jarvis and Ultron need Android 8 or newer, so this phone is too old for them.'];
 else{lines=['✅ Android'+(ver?' '+ver:'')+(model?' ('+model+')':'')+' meets the Android 8+ requirement.'];
  if(bits==='32'){lines.push('Your phone reports 32-bit. The apps need a 64-bit phone, so they may not install.');tag='alert'}
  else if(bits==='64')lines.push('64-bit: good to go.');
  else{lines.push('Your browser doesn\'t tell me whether it\'s 64-bit. Almost every phone from 2019 onward is, but I can\'t confirm yours.');tag='guide'}}
 say({tag,lines,opts:[['Go to downloads',()=>location.href=OFFICIAL],back()]})}

function scam(){topic='Suspicious message';log('tool: scam check (runs on this device)','a');
 say({tag:'fact',lines:['Paste the message someone sent you. I\'ll check it here; it isn\'t sent anywhere.'],tool:w=>{
  const ta=el('textarea','ta');ta.placeholder='Paste the message…';ta.maxLength=3000;const go=el('button','act','Check it');go.type='button';w.append(ta,go);
  go.onclick=()=>{const t=ta.value.trim();if(!t)return;lockOpts();go.disabled=true;ta.disabled=true;userSay('Check this: "'+(t.length>90?t.slice(0,90)+'…':t)+'"');setState('thinking');
   const L=t.toLowerCase(),why=[];let s=0;
   [[/\b(otp|one.?time.?(pass|code)|verification code|pin|password|passcode|cvv)\b/,3,'Asks for an OTP, PIN or password. We never ask for these.'],
    [/(\bupi\b|paytm|phonepe|gpay|google pay|₹|\brs\.?\s?\d|\binr\b|payment|pay now|\bfee\b|charges|premium|activation|subscription|recharge|refund)/,3,'Talks about money. Jarvis and Ultron are free and we never charge.'],
    [/(\.apk\b|download (the )?(app|apk)|install (this|the) (app|file))/,1,'Pushes you to install an app file.'],
    [/(t\.me\/|telegram|whatsapp group|join (our|the) group|wa\.me)/,2,'Moves you to Telegram/WhatsApp. We only publish on our website.'],
    [/(urgent|immediately|within \d+ ?(min|hour)|expire|blocked|suspend|last chance|limited time|act now)/,1,'Uses pressure ("urgent", "will be blocked").'],
    [/(screen ?share|anydesk|teamviewer|quick ?support|remote access)/,3,'Asks to control or share your screen.'],
    [/(you (have )?won|lucky|reward|cashback|gift|prize|lottery)/,2,'Promises a prize or reward.'],
    [/(bit\.ly|tinyurl|cutt\.ly|is\.gd|shorturl|rb\.gy)/,2,'Uses a hidden short link.']
   ].forEach(([re,p,m])=>{if(re.test(L)){s+=p;why.push(m)}});
   (t.match(/https?:\/\/[^\s)]+/gi)||[]).forEach(u=>{let host='';try{host=new URL(u).hostname}catch(e){}if(host&&host!=='starkindustries-hq.github.io'&&!/(^|\.)instagram\.com$|(^|\.)ig\.me$/.test(host)){s+=2;why.push('Links to '+host+', which is not our official website.')}});
   if(/(stark|jarvis|ultron|friday)/.test(L)&&s>0)why.push('Uses our name, which scammers copy to look real.');
   log('scam score '+s+' ('+why.length+' signals)',s>=3?'r':'a');
   const v=s>=3?['alert','🚩 This looks like a SCAM. Don\'t reply, don\'t pay, don\'t install anything from it.']:s>0?['guide','⚠️ Be careful. Some things in it look suspicious.']:['guide','I found no common scam signs, but I can\'t be sure. When in doubt, download only from our website and never share an OTP.'];
   say({tag:v[0],lines:[v[1],...why.map(x=>'• '+x)],opts:[['Report it to ORVANTA',human],back()]})}}})}

function orb1(){topic='Floating orb';log('flow: floating orb','a');
 say({tag:'fact',lines:['The orb only appears when Hands-free is on and the app is in the background. What\'s happening?'],opts:[
  ['It doesn\'t show up',()=>{tried.push('Display over other apps');say({tag:'fact',lines:['Allow it to draw on screen: Settings → Apps → Jarvis → "Display over other apps" → Allow. Then say "floating orb on".'],opts:fixed(human)})}],
  ['It\'s stuck on screen',()=>{tried.push('force stop, update');say({tag:'fact',lines:['Open the app once; the orb hides when the app opens. If it\'s still there: Settings → Apps → Jarvis → Force stop, then open it again.','Updating to the newest version (v'+V()+') also helps.'],opts:fixed(human)})}],
  ['Wrong colour',()=>{tried.push('colour');say({tag:'fact',lines:['Blue is Jarvis and red is Ultron. If it\'s the wrong colour, force-stop both apps once and update to the newest version.'],opts:fixed(human)})}]]})}

function remind1(){topic='Reminders/alarms don\'t ring';log('flow: reminders','a');tried.push('alarms permission','battery unrestricted');
 say({tag:'fact',step:'1/2',lines:['Android needs two permissions for this. Settings → Apps → Jarvis → "Alarms & reminders" → Allow. Then Battery → "Unrestricted".'],opts:fixed(()=>say({tag:'guide',step:'2/2',lines:['Test it: say "remind me in 2 minutes to test". Some phones (Xiaomi, Oppo, Vivo, Realme) also need "Autostart" turned on for the app.'],opts:fixed(human)}))})}

function slow1(){topic='Slow / lost connection';log('flow: speed','a');
 say({tag:'fact',lines:['"My brain lost the connection" means it couldn\'t reach the internet, or our server was busy for a moment.','Check your data or Wi-Fi and ask again. Phone commands (open apps, alarms, torch) work even offline.'],opts:fixed(()=>{tried.push('checked internet');say({tag:'guide',lines:['Update to v'+V()+'. Answers go through our secure server, which can be busy at peak times. Wait a minute and try again. If it keeps happening, tell us.'],opts:fixed(human)})})})}

function memory(){topic='Memory & privacy';
 say({tag:'fact',lines:['Your assistant only remembers what you approve. It asks "Should I remember that?" first.','Memory is encrypted with a key tied to your phone. Reinstall on the same phone and it comes back; a new phone starts fresh. Our AI keys live in a locked server vault, never inside the app.'],opts:[back()]})}

function human(){log('handoff: summary prepared (no personal data)','a');
 const os=(navigator.userAgent.match(/Android\s([0-9.]+)/)||[])[1];
 const sum='ORVANTA support request (from E.D.I.T.H.)\nProblem: '+topic+'\nAlready tried: '+(tried.filter(x=>x!=='fixed').join(', ')||'nothing yet')+'\nPhone: '+(os?'Android '+os:'not detected')+'\nNewest on site: Jarvis v'+(APP.jarvis.v||'?')+', Ultron v'+(APP.ultron.v||'?');
 say({tag:'fact',lines:['I\'ll hand you to the ORVANTA team. Here\'s a summary so you don\'t have to explain again. It has no personal details. Copy it and send it to @projectstark.in on Instagram.'],tool:w=>{
  const p=el('div','sum',sum);const c=el('button','act','Copy summary');c.type='button';
  c.onclick=()=>{(navigator.clipboard?navigator.clipboard.writeText(sum):Promise.reject()).then(()=>{c.textContent='Copied ✓';log('summary copied to your clipboard','g')}).catch(()=>{const r=document.createRange();r.selectNodeContents(p);getSelection().removeAllRanges();getSelection().addRange(r)})};
  const a=el('a','pill mono','Open Instagram DM →');a.href=IG;a.target='_blank';a.rel='noopener noreferrer';
  w.append(p,c,a)},opts:[back()]})}

function about(){say({tag:'fact',lines:['ORVANTA Technologies (formerly Stark Industries) is an independent tech studio from India, founded by Binit and Mridul. It isn\'t affiliated with any film studio.','I\'m E.D.I.T.H., its support agent. There\'s no AI model on this page: I understand your words with simple rules running on your phone, so I can\'t see you and I can\'t control anything.'],opts:[back()]})}
function language(){say({tag:'fact',lines:['Jarvis and Ultron speak English and Hindi. To translate, say "translator mode to Hindi" (or another language), then "normal mode" to stop.'],opts:[back()]})}
function free(){say({tag:'fact',lines:['Yes, both apps are completely free. No subscription, no "premium version". Anyone asking you to pay is a scammer.'],opts:[['Check a message',scam],back()]})}
function wake(){say({tag:'fact',lines:['Switch on Hands-free in the app, then say its name: "Jarvis" or "Hey Jarvis", "Ultron" or "Hey Ultron". It only wakes on its own name.'],opts:[['It doesn\'t wake',hear1],back()]})}

/* on-device intent engine */
const INTENTS=[
 [hear1,'hear hearing listen listening mic microphone wake waking respond responding reply deaf voice sun sunta sunti suna awaz awaaz aawaz bolta jawab ignore ignores'],
 [install1,'install installing installed download downloading apk blocked unknown sources parse package play protect storage hota'],
 [verify,'real fake genuine original legit legitimate virus malware safe trusted official verify file hacked asli nakli'],
 [phone,'phone compatible compatibility supported android iphone ios mobile device chalega 64 bit samsung redmi oppo vivo realme'],
 [scam,'scam fraud message sms dm otp payment money upi telegram suspicious link sent whatsapp paise account'],
 [orb1,'orb floating bubble island dynamic circle overlay colour color'],
 [remind1,'remind reminder reminders alarm alarms timer ring ringing notification'],
 [slow1,'slow late lag delay connection internet brain lost error crash crashes crashing busy hang loading'],
 [memory,'memory remember forget data privacy private personal stored save reinstall encrypt'],
 [human,'human person team contact support talk report complain email founder'],
 [about,'who made built founder founders binit mridul company marvel edith'],
 [language,'hindi language english translate translator bhasha'],
 [free,'free cost price paid premium charge kitna'],
 [wake,'how use start hey handsfree hands']
].map(([f,w])=>[f,w.split(' ')]);
function lev(a,b){if(Math.abs(a.length-b.length)>1)return 9;const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]}
function classify(t){
 const w=t.toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(Boolean);
 let best=null,score=0,second=0;
 INTENTS.forEach(([f,k])=>{let s=0;w.forEach(x=>{if(k.includes(x))s+=1;else if(x.length>=5&&k.some(y=>y.length>=5&&lev(x,y)<=1))s+=.7});if(s>score){second=score;score=s;best=f}else if(s>second)second=s});
 return {f:score>0?best:null,conf:score?Math.min(.99,score/(score+second+.5)):0};
}
const NAMES={hear1:'hearing problem',install1:'install problem',verify:'app check',phone:'phone check',scam:'scam check',orb1:'floating orb',remind1:'reminders',slow1:'speed / connection',memory:'memory & privacy',human:'talk to a human',about:'about ORVANTA',language:'languages',free:'price',wake:'how to wake it'};
const personal=t=>/\b\d{10}\b|\b\d{4,6}\b|@[a-z0-9-]+\.[a-z]{2,}|password|passcode/i.test(t);
$('#form').addEventListener('submit',e=>{e.preventDefault();const q=$('#q');const t=q.value.trim().slice(0,300);if(!t||busy)return;q.value='';lockOpts();userSay(t);
 log('understanding on this device ('+t.split(/\s+/).length+' words) · 0 bytes sent','a');
 if(personal(t)){log('personal detail spotted: not stored','r');say({tag:'alert',lines:['You don\'t need to share numbers, codes or passwords with me, and I never store anything. Keep those private.']}).then(()=>route(t))}else route(t)});
function route(t){const r=classify(t);
 if(r.f&&r.conf>.3){tried=[];log('understood: '+(NAMES[r.f.name]||'topic')+' (confidence '+Math.round(r.conf*100)+'%)','g');r.f()}
 else{log('not sure what that means: asking instead of guessing','r');
  say({tag:'guide',lines:['I\'m not sure I understood that, and I\'d rather say so than guess. I only know about ORVANTA apps, installing them and staying safe. Which is closest?'],opts:[['It can\'t hear me',hear1],['Can\'t install',install1],['Is my app real?',verify],['Suspicious message',scam],['Talk to a human',human],['Something else',menu]]})}}

/* start */
let started=false;
function start(){if(started)return;started=true;log('E.D.I.T.H. started on this device','g');log('network: version files only · no cookies · no trackers','g');
 say({tag:'fact',lines:['Hi, I\'m E.D.I.T.H., ORVANTA\'s support agent. I run entirely on your phone: nothing you type leaves this page.']}).then(menu)}
new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){start();o.disconnect()}},{threshold:.25}).observe($('#console'));
$('#copyfp').onclick=e=>{const t=$('#fp').textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{e.target.textContent='Copied ✓';setTimeout(()=>e.target.textContent='Copy fingerprint',1600)}).catch(()=>{})};

/* dot-matrix orb with standby / thinking / speaking */
(()=>{const c=$('#orb'),x=c.getContext('2d');
 let W,H,D,R,P=[],t=0,pulse=0,intro=0,spd=1,glow=1;const N=innerWidth<700?900:1500;
 for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996;P.push([Math.cos(a)*r,y,Math.sin(a)*r])}
 const labels=['jarvis · online','ultron · online','vault · locked','privacy · 1.00'];
 function size(){D=Math.min(devicePixelRatio||1,2);W=c.width=c.offsetWidth*D;H=c.height=c.offsetHeight*D;R=Math.min(W,H)*.3}
 size();addEventListener('resize',size);window.orbPulse=()=>{pulse=1};window.orbMode='standby';
 let vis=true;new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(c);
 function frame(){requestAnimationFrame(frame);if(!vis)return;
  const m=window.orbMode,ts2=m==='thinking'?3.2:m==='speaking'?1.6:1,tg=m==='thinking'?1.5:m==='speaking'?1.3:1;spd+=(ts2-spd)*.05;glow+=(tg-glow)*.05;
  t+=RM?0:.0042*spd;intro=Math.min(1,intro+.012);pulse*=.94;x.clearRect(0,0,W,H);
  const talk=m==='speaking'&&!RM?Math.abs(Math.sin(t*40))*.035:0;
  const cx=W/2,cy=H*.5,ry=t*1.6,rx=.35+Math.sin(t*.7)*.12,e=1-Math.pow(1-intro,3),rr=R*(.55+.45*e)*(1+pulse*.06+talk);
  const g=x.createRadialGradient(cx,cy,0,cx,cy,rr*1.9);g.addColorStop(0,'rgba(255,170,60,'+(.16*glow)+')');g.addColorStop(1,'rgba(255,170,60,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
  const c1=Math.cos(ry),s1=Math.sin(ry),c2=Math.cos(rx),s2=Math.sin(rx),band=Math.sin(t*2.2);
  for(const p of P){let X=p[0]*c1-p[2]*s1,Z=p[0]*s1+p[2]*c1,Y=p[1]*c2-Z*s2;Z=p[1]*s2+Z*c2;
   const s=(Z+1.6)/2.6,a=(.2+.8*Math.max(0,(Z+1)/2))*e,hot=Math.abs(p[1]-band)<(m==='thinking'?.09:.05);
   x.fillStyle=hot?'rgba(255,200,120,'+Math.min(1,a+.4)+')':'rgba(255,'+(170+Z*40|0)+','+(80+Z*60|0)+','+a+')';
   const sz=(hot?2.1:1.5)*s*D;x.fillRect(cx+X*rr-sz/2,cy+Y*rr-sz/2,sz,sz)}
  x.strokeStyle='rgba(255,181,71,'+(.28*e*glow)+')';x.lineWidth=D;x.beginPath();x.ellipse(cx,cy,rr*1.45,rr*.32,-.25,0,Math.PI*2);x.stroke();
  const oa=t*3,ca=Math.cos(-.25),sa=Math.sin(-.25),ox=cx+Math.cos(oa)*rr*1.45*ca-Math.sin(oa)*rr*.32*sa,oy=cy+Math.cos(oa)*rr*1.45*sa+Math.sin(oa)*rr*.32*ca;
  x.fillStyle='#ffd08a';x.beginPath();x.arc(ox,oy,2.6*D,0,7);x.fill();
  x.font=(10*D)+'px JetBrains Mono, monospace';
  labels.forEach((l,i)=>{const a=t*.5+i*Math.PI/2,bx=cx+Math.cos(a)*rr*.95,by=cy+Math.sin(a)*rr*.8,bw=16*D,k=(Math.sin(t*4+i*2)+1)/2;if(k<.25||intro<1)return;const al=(k-.25)/.75*.85;
   x.strokeStyle='rgba(255,90,79,'+al+')';x.strokeRect(bx-bw/2,by-bw/2,bw,bw);x.fillStyle='rgba(255,90,79,'+al+')';x.fillText(l,bx+bw/2+6*D,by-bw/2+8*D)})}
 frame()})();

/* entrance */
(()=>{const h=$('#title'),nodes=[...h.childNodes];h.innerHTML='';let k=0;
 nodes.forEach(nd=>[...nd.textContent].forEach(ch=>{const sp=el('span','ch'+(nd.nodeType===1?' dot':''),ch);h.appendChild(sp);
  if(sp.animate&&!RM)sp.animate([{opacity:0,transform:'translateY(105%) rotateX(-60deg)'},{opacity:1,transform:'none'}],{duration:1200,delay:600+k*45,easing:'cubic-bezier(.16,1,.3,1)',fill:'forwards'});else sp.style.opacity=1;k++}));
 requestAnimationFrame(()=>document.body.classList.add('ready'));
 const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}}),{threshold:.08});
 document.querySelectorAll('.rv').forEach(e=>io.observe(e))})();

})();
