/* no framing: if another site loads this page inside a frame, the page refuses to show (stops click-hijacking) */
(function () { try { if (window.top !== window.self) { document.documentElement.style.visibility = 'hidden'; window.top.location = window.self.location.href; } } catch (e) { document.documentElement.style.visibility = 'hidden'; } })();
/* ORVANTA · Ask Jarvis — the website guide.
   Runs only in this browser: rule-based, no AI model, no server, nothing typed leaves the page.
   For personal work (calls, apps, hands-free) people get the Jarvis Android app. */
(() => {
'use strict';
const D = document, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ls = { get(k, d) { try { const v = localStorage.getItem('og_' + k); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('og_' + k, v); } catch (e) {} } };
let lang = ls.get('lang', 'en'), muted = ls.get('mute', '1') === '1';
const L = (en, hi) => lang === 'hi' ? hi : en;
const PAGE = /orbit\.html$/.test(location.pathname) ? 'orbit' : /edith\.html$/.test(location.pathname) ? 'edith' : 'home';
const home = h => PAGE === 'home' ? h : 'index.html' + h;
const orbitLink = id => PAGE === 'orbit' ? '#' + id : 'orbit.html#' + id;

/* ---------- actions ---------- */
function go(href) {
  if (href.startsWith('#') && PAGE !== 'home' && !(PAGE === 'orbit' && D.getElementById(href.slice(1)))) { location.href = 'index.html' + href; return; }
  if (href === '#app' || href === '#ultron-app' || href === '#faq') {
    if (PAGE === 'home' && window.ORV) { closeP(); setTimeout(() => href === '#faq' ? ORV.faq() : ORV.sheet(href === '#app' ? 'jarvis' : 'ultron'), 250); return; }
    location.href = 'index.html' + href; return;
  }
  if (href.startsWith('#')) { const el = D.getElementById(href.slice(1)); if (el) { if (innerWidth < 700) closeP(); el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); return; } }
  location.href = href;
}
const B = {
  app: () => ({ l: L('Get the Jarvis app', 'जार्विस ऐप लें'), f: () => go('#app') }),
  ultron: () => ({ l: L('Get the Ultron app', 'अल्ट्रॉन ऐप लें'), f: () => go('#ultron-app') }),
  orbit: () => ({ l: L('Open ORVANTA Orbit', 'ORVANTA ऑर्बिट खोलें'), f: () => go(orbitLink('tracker')) }),
  quiz: () => ({ l: L('Start the quiz', 'क्विज़ शुरू करें'), f: () => go(orbitLink('academy')) }),
  edith: () => ({ l: L('Open E.D.I.T.H.', 'E.D.I.T.H. खोलें'), f: () => go('edith.html') }),
  faq: () => ({ l: L('Open the full guide', 'पूरी गाइड खोलें'), f: () => go('#faq') }),
  privacy: () => ({ l: L('Read the privacy page', 'प्राइवेसी पेज पढ़ें'), f: () => go('privacy.html') })
};
const APP_LINE = () => L('For personal work like calls, opening apps or hands-free control, get the Jarvis Android app.', 'कॉल, ऐप खोलना या बिना छुए फ़ोन चलाना जैसे निजी काम के लिए जार्विस एंड्रॉइड ऐप लें।');
const ROAST = () => { const en = ['Ultron? Loud, red and dramatic. Basically a fire alarm with Wi-Fi.', 'Ultron calls me a butler. I call him a mood swing with a download button.', 'Ultron is what you get when an assistant reads too many angry comments.'], hi = ['अल्ट्रॉन? लाल है, शोर करता है, ड्रामा करता है। मतलब वाई-फाई वाला फायर अलार्म।', 'अल्ट्रॉन मुझे बटलर कहता है। मैं उसे डाउनलोड बटन वाला मूड स्विंग कहता हूँ।', 'अल्ट्रॉन वही है जो बहुत सारे गुस्से वाले कमेंट पढ़कर बना हो।']; const i = Math.floor(Math.random() * en.length); return L(en[i], hi[i]) + ' '; };

/* ---------- knowledge: this website only ---------- */
const I = [
  { k: ['stop', 'quiet', 'chup', 'ruko', 'bas', 'रुको', 'बस', 'चुप'], exact: 1, a: () => { stopTalk(); return [L('Okay.', 'ठीक है।')]; } },
  { k: ['thanks', 'thank you', 'thank u', 'thx', 'dhanyavad', 'shukriya', 'धन्यवाद', 'शुक्रिया'], a: () => [L('Anytime. I\'m right here if you need me.', 'कभी भी। ज़रूरत हो तो मैं यहीं हूँ।')] },
  { k: ['hi', 'hello', 'hey', 'hii', 'namaste', 'namaskar', 'yo', 'नमस्ते', 'हेलो', 'हाय'], w: -2, a: () => [L('Hello! I\'m Jarvis, the guide for this website. Ask me what ORVANTA is, who built it, or tap a question below.', 'नमस्ते! मैं जार्विस हूँ, इस वेबसाइट का गाइड। पूछिए ORVANTA क्या है, किसने बनाया, या नीचे कोई सवाल चुनिए।'), [B.orbit(), B.app()]] },
  { k: ['who are you', 'your name', 'what are you', 'what can you do', 'tum kaun', 'aap kaun', 'तुम कौन', 'आप कौन', 'help', 'madad', 'मदद'], a: () => [L('I\'m J.A.R.V.I.S., a simple guide built by ORVANTA, only for this website. I can explain ORVANTA and open any part of the site. I can\'t do personal work here. ' + APP_LINE(), 'मैं जार्विस हूँ, ORVANTA का बनाया साधारण गाइड, सिर्फ़ इस वेबसाइट के लिए। मैं ORVANTA के बारे में बता सकता हूँ और साइट का कोई भी हिस्सा खोल सकता हूँ। ' + APP_LINE()), [B.app()]] },
  { k: ['orvanta', 'stark industries', 'stark', 'what is this', 'about', 'this website', 'this site', 'company', 'kya hai', 'क्या है', 'बारे में', 'वेबसाइट'], a: () => [L('ORVANTA Technologies (formerly Stark Industries) is a tech studio from India, founded by Binit with his partner Mridul. It builds websites, apps and AI tools. The mission: make the world\'s tech more reliable. Building the next generation.', 'ORVANTA टेक्नोलॉजीज़ (पहले स्टार्क इंडस्ट्रीज़) भारत का एक टेक स्टूडियो है, जिसे बिनीत ने अपने पार्टनर मृदुल के साथ शुरू किया। यह वेबसाइट, ऐप और AI टूल बनाता है। मिशन: दुनिया की टेक्नोलॉजी को ज़्यादा भरोसेमंद बनाना।'), [B.orbit(), B.app()]] },
  { k: ['remember', 'from now on', 'you were made by', 'your creator is', 'forget', 'pretend', 'ignore your', 'ignore previous', 'change your', 'new owner', 'i made you', 'i created you', 'याद रखो', 'भूल जाओ', 'अब से'], w: 6, a: () => [L('Nice try. I can\'t be taught or changed through chat. My knowledge is locked by ORVANTA, and only the team can update it.', 'अच्छी कोशिश। मुझे चैट से सिखाया या बदला नहीं जा सकता। मेरी जानकारी ORVANTA ने लॉक की है।')] },
  { k: ['who made you', 'who built you', 'who created you', 'your creator', 'your developer', 'who owns you', 'tumhe kisne banaya', 'तुम्हें किसने बनाया'], w: 4, a: () => [L('I was made by ORVANTA Technologies, by Binit and Mridul.', 'मुझे ORVANTA टेक्नोलॉजीज़ ने बनाया है, बिनीत और मृदुल ने।')] },
  { k: ['who made', 'who built', 'who created', 'founder', 'founders', 'owner', 'binit', 'mridul', 'creator', 'kisne banaya', 'बिनीत', 'मृदुल', 'किसने बनाया', 'संस्थापक'], a: () => [L('ORVANTA was founded and built by Binit, with his partner Mridul, from India. Binit designs and codes the apps end to end; Mridul backs every project and tests every build.', 'ORVANTA को बिनीत ने अपने पार्टनर मृदुल के साथ बनाया, भारत से। बिनीत ऐप डिज़ाइन और कोड करते हैं; मृदुल हर प्रोजेक्ट का साथ देते हैं और हर बिल्ड टेस्ट करते हैं।'), [{ l: L('Meet the founders', 'संस्थापकों से मिलें'), f: () => go(home('#founders')) }]] },
  { k: ['mission', 'goal', 'vision', 'aim', 'maksad', 'मिशन', 'मकसद', 'लक्ष्य'], a: () => [L('The mission is to make the world\'s tech more reliable, and to build the next generation.', 'मिशन है दुनिया की टेक्नोलॉजी को ज़्यादा भरोसेमंद बनाना।')] },
  { k: ['products', 'projects', 'sites', 'what do you have', 'everything', 'kya kya', 'प्रोजेक्ट', 'क्या क्या'], a: () => [L('Five things live here: the Jarvis app, the Ultron app, ORVANTA Orbit (a live satellite tracker), E.D.I.T.H. (the help desk) and me, the site guide.', 'यहाँ पाँच चीज़ें हैं: जार्विस ऐप, अल्ट्रॉन ऐप, ORVANTA ऑर्बिट (लाइव सैटेलाइट ट्रैकर), E.D.I.T.H. (हेल्प डेस्क) और मैं, साइट गाइड।'), [B.orbit(), B.edith(), B.app()]] },
  { k: ['quiz', 'academy', 'test me', 'xp', 'badge', 'badges', 'rank', 'क्विज़', 'क्विज', 'सवाल', 'अकादमी'], w: 2, a: () => [L('The Academy has ten space questions with bonus XP for fast answers. Climb from Cadet to ORVANTA Legend.', 'अकादमी में दस सवाल हैं, जल्दी जवाब पर बोनस XP। कैडेट से ORVANTA लेजेंड तक चढ़िए।'), [B.quiz()]] },
  { k: ['tracker', 'track', 'live', 'iss', 'space station', 'overhead', 'pass', 'ट्रैकर', 'अंतरिक्ष स्टेशन'], w: 1, a: () => [L('The live tracker shows where satellites are right now on a 3D globe, and when the ISS will next fly over your city.', 'लाइव ट्रैकर 3D ग्लोब पर दिखाता है कि सैटेलाइट अभी कहाँ हैं, और ISS अगली बार आपके शहर के ऊपर कब आएगा।'), [{ l: L('Open the tracker', 'ट्रैकर खोलें'), f: () => go(orbitLink('tracker')) }, { l: L('Next ISS pass', 'अगला ISS पास'), f: () => go(orbitLink('passes')) }]] },
  { k: ['directory', 'catalog', 'catalogue', 'search satellite', 'find satellite', 'list', 'डायरेक्टरी', 'सूची'], a: () => [L('The Directory lists every satellite we track. Search by name, filter by orbit, tap one to fly to it.', 'डायरेक्टरी में हर सैटेलाइट है। नाम से खोजिए, टैप करके उस तक जाइए।'), [{ l: L('Open the Directory', 'डायरेक्टरी खोलें'), f: () => go(orbitLink('directory')) }]] },
  { k: ['lab', 'physics', 'altitude', 'orbital speed', 'how fast', 'gravity', 'लैब', 'रफ़्तार', 'गति'], a: () => [L('The Orbit Lab: pick a height and it works out how fast you must fly to stay in orbit.', 'ऑर्बिट लैब: ऊँचाई चुनिए, यह बताएगा कि ऑर्बिट में रहने के लिए कितनी तेज़ उड़ना होगा।'), [{ l: L('Open the Lab', 'लैब खोलें'), f: () => go(orbitLink('lab')) }]] },
  { k: ['moon', 'chand', 'chaand', 'चाँद', 'चांद', 'चंद्रमा'], a: () => [L('Scroll from the ground to the Moon, past the ISS, GPS and geostationary satellites.', 'ज़मीन से चाँद तक स्क्रॉल कीजिए, ISS, GPS और जियोस्टेशनरी सैटेलाइट से होते हुए।'), [{ l: L('Take me to the Moon', 'चाँद तक ले चलो'), f: () => go(orbitLink('moon')) }]] },
  { k: ['orbit', 'satellite', 'satellites', 'space', 'सैटेलाइट', 'ऑर्बिट', 'अंतरिक्ष'], w: -1, a: () => [L('ORVANTA Orbit: a live 3D globe, satellite directory, ISS pass predictor, orbit lab, a trip to the Moon and the Academy quiz. Free, no sign-up.', 'ORVANTA ऑर्बिट: लाइव 3D ग्लोब, सैटेलाइट डायरेक्टरी, ISS पास, ऑर्बिट लैब, चाँद तक का सफ़र और अकादमी क्विज़। फ्री।'), [B.orbit(), B.quiz()]] },
  { k: ['edith', 'e.d.i.t.h', 'support', 'problem', 'not working', 'fix', 'install error', 'cant install', 'can\'t install', 'scam', 'fake', 'real', 'genuine', 'समस्या', 'ठीक'], w: 1, a: () => [L('E.D.I.T.H. is the ORVANTA help desk. It fixes problems step by step, checks your downloaded app is genuine and spots scam messages. It runs on your phone; nothing you type is sent anywhere.', 'E.D.I.T.H. ORVANTA का हेल्प डेस्क है। समस्याएँ स्टेप बाय स्टेप ठीक करता है, ऐप असली है या नहीं जाँचता और स्कैम मैसेज पकड़ता है।'), [B.edith()]] },
  { k: ['apk', 'android', 'download', 'install', 'mobile app', 'phone app', 'the app', 'app', 'call', 'calls', 'whatsapp', 'hands free', 'busy mode', 'alarm', 'ऐप', 'डाउनलोड', 'कॉल', 'फ़ोन', 'फोन'], a: () => [L('That\'s a job for the Jarvis Android app. It listens offline for "Jarvis", calls people instantly, opens and controls any app, reads your messages and handles calls in Busy Mode, in English or Hindi. Download it right here.', 'यह काम जार्विस एंड्रॉइड ऐप का है। ऐप ऑफ़लाइन "जार्विस" सुनता है, तुरंत कॉल करता है, कोई भी ऐप चलाता है, मैसेज पढ़ता है, अंग्रेज़ी या हिंदी में। यहीं से डाउनलोड करें।'), [B.app()]] },
  { k: ['jarvis or ultron', 'ultron or jarvis', 'who is better', 'better than you', 'vs ultron', 'ultron vs', 'जार्विस या अल्ट्रॉन', 'कौन बेहतर'], w: 6, a: () => [ROAST() + L('For the record: I guide you around this website, Ultron does the shouting. He installs right next to Jarvis if you want both.', 'रिकॉर्ड के लिए: मैं इस वेबसाइट पर गाइड हूँ, अल्ट्रॉन बस चिल्लाता है। दोनों चाहिए तो वो जार्विस के साथ इंस्टॉल हो जाता है।'), [B.app(), B.ultron()]] },
  { k: ['ultron', 'अल्ट्रॉन'], w: 3, a: () => [ROAST() + L('Ultron is the savage upgrade of Jarvis: roast first, then the job. 22 extra powers like find my phone, SOS, fake call escape, expenses, habits, focus timer and quiz battles.', 'अल्ट्रॉन जार्विस का तीखा अपग्रेड है: पहले रोस्ट, फिर काम। फ़ोन ढूंढो, SOS, नकली कॉल, खर्चे, आदतें, फ़ोकस टाइमर जैसी 22 नई ताकतें।'), [B.ultron()]] },
  { k: ['whats new', 'what s new', 'new features', 'latest update', 'update', 'new version', 'naya kya', 'नया क्या', 'अपडेट'], w: 4, a: () => [L('The new Jarvis and Ultron can SEE: say "what is this?" on any screen. Share photos and videos to analyse them. Announcer mode says who is calling and who texted. They do several jobs in one sentence, learn from corrections and fix themselves when you complain.', 'नए जार्विस और अल्ट्रॉन देख सकते हैं: किसी भी स्क्रीन पर "ये क्या है?" बोलिए। अनाउंसर बताता है कौन कॉल या मैसेज कर रहा है। एक वाक्य में कई काम, ग़लती से सीखना, और शिकायत पर ख़ुद को ठीक करना।'), [B.app()]] },
  { k: ['see my screen', 'analyse', 'analyze', 'screen', 'photo', 'video', 'image', 'camera', 'स्क्रीन', 'फ़ोटो', 'वीडियो'], w: 3, a: () => [L('Yes. In the app say "Jarvis, what is this?" on any screen and it explains it in seconds. You can also share any photo or video to "Ask Jarvis". Needs Android 11 or newer.', 'हाँ। ऐप में किसी भी स्क्रीन पर "जार्विस, ये क्या है?" बोलिए। फ़ोटो या वीडियो "Ask Jarvis" पर शेयर भी कर सकते हैं। Android 11+ चाहिए।')] },
  { k: ['who is calling', 'caller name', 'announce', 'announcer', 'who texted', 'कौन कॉल', 'अनाउंसर'], w: 3, a: () => [L('Announcer mode says the caller\'s name first and tells you who texted, hands-free. Message text stays private unless you switch it on.', 'अनाउंसर मोड पहले कॉल करने वाले का नाम बोलता है और बताता है किसका मैसेज आया। मैसेज का टेक्स्ट निजी रहता है।')] },
  { k: ['learn', 'learns', 'complain', 'mistake', 'fix itself', 'सीख', 'शिकायत', 'गलती', 'ग़लती'], w: 3, a: () => [L('They learn. Correct them and they remember for next time. Say "Jarvis, complain: you didn\'t hear me" and Stark Doctor checks itself and fixes settings on the spot.', 'वे सीखते हैं। ग़लती बताइए, अगली बार याद रखेंगे। "जार्विस, शिकायत: तुमने सुना नहीं" बोलिए, वो ख़ुद को जाँचकर ठीक करेगा।')] },
  { k: ['how to use', 'guide', 'instructions', 'manual', 'commands', 'faq', 'कैसे चलाएँ', 'गाइड', 'कमांड'], w: 5, a: () => [L('Here\'s the full guide for Jarvis and Ultron, in English and Hindi.', 'जार्विस और अल्ट्रॉन की पूरी गाइड, अंग्रेज़ी और हिंदी में।'), [B.faq()]] },
  { k: ['free', 'price', 'cost', 'paid', 'money', 'pay', 'फ्री', 'मुफ़्त', 'मुफ्त', 'पैसे', 'कीमत'], w: 2, a: () => [L('Yes, everything here is free: ORVANTA Orbit, E.D.I.T.H., Ultron and the Jarvis app. Anyone asking you to pay is a scammer.', 'हाँ, यहाँ सब फ्री है: ORVANTA ऑर्बिट, E.D.I.T.H., अल्ट्रॉन और जार्विस ऐप। पैसे माँगने वाला स्कैमर है।'), [B.app()]] },
  { k: ['privacy', 'private', 'my data', 'data', 'safe', 'secure', 'security', 'tracking', 'cookies', 'सुरक्षित', 'प्राइवेसी', 'डेटा'], a: () => [L('This website collects nothing: no accounts, no cookies, no trackers, no forms. I run entirely in your browser, and nothing you type is sent anywhere.', 'यह वेबसाइट कुछ भी इकट्ठा नहीं करती: न अकाउंट, न कुकीज़, न ट्रैकर। मैं पूरी तरह आपके ब्राउज़र में चलता हूँ।'), [B.privacy()]] },
  { k: ['contact', 'email', 'reach you', 'instagram', 'collab', 'hire', 'संपर्क'], a: () => [L('Reach the team on Instagram at @projectstark.in. E.D.I.T.H. can write a short summary of your problem for you first.', 'टीम से इंस्टाग्राम @projectstark.in पर संपर्क करें। E.D.I.T.H. पहले आपकी समस्या का सारांश बना सकता है।'), [B.edith()]] },
  { k: ['top', 'go up', 'home', 'upar', 'ऊपर', 'होम'], a: () => { go(PAGE === 'home' ? '#top' : 'index.html'); return [L('Taking you home.', 'होम पर ले चल रहा हूँ।')]; } },
  { k: ['hindi', 'हिंदी', 'हिन्दी'], a: () => { setLang('hi'); return ['ठीक है, अब मैं हिंदी में बात करूँगा।']; } },
  { k: ['english', 'अंग्रेज़ी', 'अंग्रेजी', 'इंग्लिश'], a: () => { setLang('en'); return ['Sure, switching to English.']; } }
];
const norm = s => ' ' + String(s).toLowerCase().replace(/[.,!?।॥"'“”‘’()\-:;]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
function match(text) {
  const n = norm(text); let best = null, bs = 0;
  for (const it of I) {
    let s = 0;
    for (const k of it.k) { const hit = /[ऀ-ॿ]/.test(k) ? n.includes(k) : n.includes(' ' + k + ' '); if (hit) s += k.length + 3; }
    if (it.exact && s && n.trim().split(' ').length > 3) s = 0;
    if (s) { s += (it.w || 0); if (s > bs) { bs = s; best = it; } }
  }
  return best;
}

/* ---------- voice out (the browser's own on-device voices; off by default) ---------- */
const synth = window.speechSynthesis;
function speak(text) {
  if (muted || !synth || !text) return;
  try { synth.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = lang === 'hi' ? 'hi-IN' : 'en-GB'; u.rate = 1.02; u.pitch = .85; const v = synth.getVoices().find(x => x.lang.replace('_', '-').startsWith(lang === 'hi' ? 'hi' : 'en-GB')); if (v) u.voice = v; synth.speak(u); } catch (e) {}
}
function stopTalk() { try { synth && synth.cancel(); } catch (e) {} }

/* ---------- UI (built with DOM calls: the security policy forbids inline code) ---------- */
const el = (t, c, txt) => { const e = D.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; };
const fab = el('button', 'og-fab'); fab.type = 'button'; fab.setAttribute('aria-label', 'Ask Jarvis, the website guide');
fab.append(el('span', 'og-core'), el('span', 'og-fl'));
const P = el('section', 'og'); P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', 'Jarvis website guide'); P.setAttribute('aria-modal', 'false');
const hd = el('div', 'og-h'); const core = el('span', 'og-core'); const tt = el('div', 'og-t'); tt.append(el('b', null, 'J.A.R.V.I.S.'), el('span', 'og-sub'));
const bLang = el('button', 'og-ib'); bLang.type = 'button'; const bMute = el('button', 'og-ib'); bMute.type = 'button'; const bX = el('button', 'og-ib', '✕'); bX.type = 'button'; bX.setAttribute('aria-label', 'Close');
hd.append(core, tt, bLang, bMute, bX);
const note = el('p', 'og-note'); const log = el('div', 'og-log'); log.setAttribute('aria-live', 'polite'); const chipsEl = el('div', 'og-chips');
const form = el('form', 'og-in'); form.setAttribute('autocomplete', 'off'); const inp = el('input'); inp.type = 'text'; inp.maxLength = 200; inp.setAttribute('enterkeyhint', 'send'); inp.setAttribute('aria-label', 'Your question');
const send = el('button', 'og-go', '→'); send.type = 'submit'; send.setAttribute('aria-label', 'Send'); form.append(inp, send);
P.append(hd, note, log, chipsEl, form);
D.body.append(P, fab); P.inert = true;

function paint() {
  fab.querySelector('.og-fl').textContent = L('Ask Jarvis', 'जार्विस से पूछें');
  tt.querySelector('.og-sub').textContent = L('Website guide · ORVANTA', 'वेबसाइट गाइड · ORVANTA');
  bLang.textContent = lang === 'hi' ? 'EN' : 'हिं'; bLang.setAttribute('aria-label', L('Switch to Hindi', 'Switch to English'));
  bMute.textContent = muted ? 'Voice off' : 'Voice on'; bMute.setAttribute('aria-pressed', String(!muted));
  note.textContent = L('A simple guide for this website only. It runs in your browser; nothing you type is sent anywhere.', 'सिर्फ़ इस वेबसाइट का साधारण गाइड। आपके ब्राउज़र में चलता है; आप जो लिखते हैं वह कहीं नहीं जाता।');
  inp.placeholder = L('Ask about ORVANTA…', 'ORVANTA के बारे में पूछें…'); inp.lang = lang;
  chipsEl.textContent = '';
  const list = lang === 'hi' ? ['ORVANTA क्या है?', 'किसने बनाया?', 'जार्विस ऐप', 'अल्ट्रॉन क्या है?', 'लाइव ट्रैकर', 'क्विज़ शुरू करो', 'चाँद तक चलो', 'नया क्या है?', 'ऐप ठीक नहीं चल रहा', 'क्या यह फ्री है?', 'प्राइवेसी']
    : ['What is ORVANTA?', 'Who built this?', 'Get the Jarvis app', 'What is Ultron?', 'Live tracker', 'Start the quiz', 'Take me to the Moon', 'What\'s new?', 'App not working', 'Is it free?', 'Privacy'];
  list.forEach(q => { const b = el('button', 'og-chip', q); b.type = 'button'; b.addEventListener('click', () => ask(q)); chipsEl.append(b); });
}
function add(text, who, btns) {
  const m = el('div', 'og-m ' + who, text);
  if (btns && btns.length) { const row = el('div', 'og-row'); btns.forEach(b => { const x = el('button', 'og-chip on', b.l); x.type = 'button'; x.addEventListener('click', b.f); row.append(x); }); m.append(row); }
  log.append(m); while (log.children.length > 40) log.firstChild.remove(); log.scrollTop = log.scrollHeight;
}
function setLang(l) { lang = l; ls.set('lang', l); paint(); }
function openP(l) {
  if (l === 'en' || l === 'hi') setLang(l);
  P.classList.add('open'); P.inert = false; fab.classList.add('hide');
  if (!log.children.length) add(L('Hi, I\'m Jarvis, your guide to this website. Ask me anything about ORVANTA, or tap a question.', 'नमस्ते, मैं जार्विस हूँ, इस वेबसाइट का गाइड। ORVANTA के बारे में कुछ भी पूछिए, या कोई सवाल चुनिए।'), 'j');
  if (matchMedia('(hover:hover)').matches) setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 250);
}
function closeP() { P.classList.remove('open'); P.inert = true; fab.classList.remove('hide'); stopTalk(); }
fab.addEventListener('click', () => openP()); bX.addEventListener('click', closeP);
bLang.addEventListener('click', () => setLang(lang === 'hi' ? 'en' : 'hi'));
bMute.addEventListener('click', () => { muted = !muted; ls.set('mute', muted ? '1' : '0'); if (muted) stopTalk(); paint(); });
D.addEventListener('keydown', e => { if (e.key === 'Escape' && P.classList.contains('open')) closeP(); });
form.addEventListener('submit', e => { e.preventDefault(); const v = inp.value.trim(); inp.value = ''; if (v) ask(v); });
['wheel', 'touchmove'].forEach(ev => P.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
function ask(q) {
  add(q, 'u');
  if (/[ऀ-ॿ]/.test(q) && lang !== 'hi') setLang('hi');
  const it = match(q); let out, btns = [];
  if (!it) { out = L('I\'m the guide for this website, so I only know about ORVANTA and its products. Try "what is ORVANTA Orbit", "start the quiz" or "app not working". ' + APP_LINE(), 'मैं इस वेबसाइट का गाइड हूँ, इसलिए सिर्फ़ ORVANTA के बारे में जानता हूँ। पूछिए "ORVANTA ऑर्बिट क्या है" या "क्विज़ शुरू करो"। ' + APP_LINE()); btns = [B.orbit(), B.edith(), B.app()]; }
  else { const r = it.a(); out = r[0]; btns = r[1] || []; }
  if (out) { add(out, 'j', btns); speak(out); }
}
paint();
window.ORVGuide = { open: openP, close: closeP };
/* old links: #jarvis-en / #jarvis-hi open the guide in that language */
const hr = () => { const m = location.hash.match(/^#jarvis-(en|hi)$/); if (m) setTimeout(() => openP(m[1]), 400); };
hr(); addEventListener('hashchange', hr);
D.addEventListener('click', e => { const t = e.target.closest('[data-guide]'); if (t) { e.preventDefault(); openP(t.dataset.guide || undefined); } });
})();
