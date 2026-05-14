import { useState, useEffect, useRef, useCallback, useMemo } from "react";

/* ══════════════════════════════════════════════════════════════
   PERSISTENT STORAGE HELPERS
══════════════════════════════════════════════════════════════ */
const SAVE_KEY = "verbmaster_v3";
const loadState = () => {
  try { return JSON.parse(localStorage.getItem(SAVE_KEY) || "{}"); } catch { return {}; }
};
const saveState = (obj) => {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(obj)); } catch {}
};

/* ══════════════════════════════════════════════════════════════
   FONTS & GLOBAL CSS
══════════════════════════════════════════════════════════════ */
const useFont = () => {
  useEffect(() => {
    if (document.getElementById("vmp-font")) return;
    const l = document.createElement("link");
    l.id = "vmp-font"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Crimson+Pro:ital,wght@0,300;0,400;0,600;1,400&family=Syne:wght@400;600;700;800&family=Fira+Code:wght@400;500&display=swap";
    document.head.appendChild(l);
  }, []);
};

const injectCSS = () => {
  if (document.getElementById("vmp-css")) return;
  const el = document.createElement("style");
  el.id = "vmp-css";
  el.textContent = `
:root {
  --bg: #080810;
  --bg2: #0f0f18;
  --card: #13131e;
  --card2: #1a1a28;
  --border: #252535;
  --border2: #303048;
  --text: #e2e0f0;
  --muted: #5a5870;
  --muted2: #8886a0;
  --accent: #e07a56;
  --accent2: #5b8ce8;
  --green: #3daa68;
  --red: #e05555;
  --gold: #d4a44c;
  --purple: #a06be8;
  --cyan: #3db8aa;
  --shadow: 0 2px 16px rgba(0,0,0,.6);
  --shadow-lg: 0 8px 40px rgba(0,0,0,.8);
  --r: 12px;
  --font: 'Syne', sans-serif;
  --serif: 'Crimson Pro', Georgia, serif;
  --mono: 'Fira Code', monospace;
}
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: var(--bg); color: var(--text); font-family: var(--font); min-height: 100vh; }
::-webkit-scrollbar { width: 4px; height: 4px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 4px; }
input, select, button, textarea { font-family: inherit; outline: none; }
select option { background: #1a1a28; }

@keyframes up   { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
@keyframes fade { from{opacity:0} to{opacity:1} }
@keyframes pop  { 0%{transform:scale(.88);opacity:0} 65%{transform:scale(1.03)} 100%{transform:scale(1);opacity:1} }
@keyframes shake{ 0%,100%{transform:translateX(0)} 25%{transform:translateX(-7px)} 75%{transform:translateX(7px)} }
@keyframes glow { 0%,100%{box-shadow:0 0 8px rgba(224,122,86,.3)} 50%{box-shadow:0 0 20px rgba(224,122,86,.6)} }
@keyframes highlight-pulse { 0%,100%{background:rgba(224,122,86,.2)} 50%{background:rgba(224,122,86,.45)} }

.aup   { animation: up   .42s cubic-bezier(.16,1,.3,1) both; }
.afade { animation: fade .3s ease both; }
.apop  { animation: pop  .36s cubic-bezier(.16,1,.3,1) both; }
.ashake{ animation: shake .36s ease; }

.btn {
  display:inline-flex; align-items:center; gap:6px;
  padding:8px 18px; border-radius:9px; border:1.5px solid transparent;
  font-size:13px; font-weight:700; cursor:pointer; white-space:nowrap;
  transition:all .17s cubic-bezier(.16,1,.3,1); font-family:var(--font);
  letter-spacing:.2px;
}
.btn:hover  { transform:translateY(-2px); filter:brightness(1.12); }
.btn:active { transform:scale(.96); }
.btn-p  { background:var(--accent); color:#fff; border-color:var(--accent); }
.btn-g  { background:transparent; color:var(--muted2); border-color:var(--border2); }
.btn-g:hover { background:var(--card2); color:var(--text); }
.btn-sm { padding:5px 12px; font-size:12px; }
.btn-xs { padding:3px 9px; font-size:11px; }

.card  { background:var(--card); border:1.5px solid var(--border); border-radius:var(--r); box-shadow:var(--shadow); }
.card2 { background:var(--card2); border:1.5px solid var(--border2); border-radius:var(--r); }
.chip  { display:inline-flex; align-items:center; padding:3px 9px; border-radius:20px; font-size:11px; font-weight:700; letter-spacing:.3px; }
.pill  { padding:5px 13px; border-radius:20px; font-size:12px; font-weight:700; border:1.5px solid var(--border2); background:transparent; color:var(--muted2); cursor:pointer; transition:all .15s; font-family:var(--font); }
.pill:hover { border-color:var(--accent); color:var(--accent); background:rgba(224,122,86,.07); }
.pill.on { background:var(--accent); color:#fff; border-color:var(--accent); }

.inp {
  background:#0c0c16; border:1.5px solid var(--border2); border-radius:9px;
  padding:10px 15px; font-size:14px; color:var(--text); width:100%;
  transition:border-color .15s, box-shadow .15s;
}
.inp:focus { border-color:var(--accent); box-shadow:0 0 0 3px rgba(224,122,86,.1); }

.nav-tab { padding:0 18px; height:52px; font-size:13px; font-weight:700; border:none; background:transparent; cursor:pointer; color:var(--muted); border-bottom:2px solid transparent; transition:color .15s,border-color .15s; font-family:var(--font); white-space:nowrap; letter-spacing:.2px; }
.nav-tab.on { color:var(--accent); border-bottom-color:var(--accent); }
.nav-tab:hover { color:var(--text); }

.word-span { cursor:pointer; padding:2px 4px; border-radius:4px; transition:all .18s; display:inline-block; }
.word-span:hover { background:rgba(224,122,86,.15); }
.word-span.highlighted { background:rgba(224,122,86,.3); color:var(--accent); font-weight:700; border-bottom:2px solid var(--accent); animation: highlight-pulse 1.5s ease infinite; }
.word-span.correct-hl  { background:rgba(61,170,104,.25); color:var(--green); font-weight:700; border-bottom:2px solid var(--green); }
.word-span.wrong-hl    { background:rgba(224,85,85,.2); color:var(--red); font-weight:700; text-decoration:line-through; }
`;
  document.head.appendChild(el);
};

/* ══════════════════════════════════════════════════════════════
   DATA LAYER
══════════════════════════════════════════════════════════════ */
const TENSES = [
  {id:"presente",        name:"Presente",             ar:"المضارع",        color:"#3daa68", usage:"العادات · الروتين · الحقائق",          markers:["siempre","cada día","ahora","hoy"]},
  {id:"indefinido",      name:"Pret. Indefinido",      ar:"الماضي البسيط",  color:"#e05555", usage:"حدث وانتهى في وقت محدد",              markers:["ayer","anoche","el año pasado","en 2020"]},
  {id:"imperfecto",      name:"Pret. Imperfecto",      ar:"الماضي المستمر", color:"#5b8ce8", usage:"عادات قديمة · وصف الماضي",            markers:["antes","de joven","cuando era niño"]},
  {id:"perfecto",        name:"Pret. Perfecto",        ar:"الماضي القريب",  color:"#a06be8", usage:"ما حدث اليوم أو مرة في الحياة",       markers:["hoy","esta semana","alguna vez","ya"]},
  {id:"futuro",          name:"Futuro Simple",         ar:"المستقبل",       color:"#d4a44c", usage:"ما سيحدث في المستقبل",               markers:["mañana","el próximo año","pronto"]},
  {id:"condicional",     name:"Condicional",            ar:"الشرطي",         color:"#e07a56", usage:"الرغبات · الاحتمالات",               markers:["me gustaría","podría","si tuviera"]},
  {id:"subjuntivo",      name:"Subjuntivo",             ar:"صيغة الشك",      color:"#3db8aa", usage:"بعد quiero que · espero que · ojalá",  markers:["espero que","ojalá","es importante"]},
  {id:"pluscuamperfecto",name:"Pluscuamperfecto",      ar:"الماضي البعيد",  color:"#5b6ee8", usage:"ما حدث قبل حدث آخر",                 markers:["ya había","cuando llegué","nunca había"]},
];
const TID = TENSES.reduce((a,t)=>{a[t.id]=t;return a;},{});
const PR = ["yo","tú","él/ella","nosotros","vosotros","ellos/ellas"];
const PR_AR = ["أنا","أنت","هو/هي","نحن","أنتم","هم"];

const VDB = {
  hablar:   {m:"يتحدث",    t:"r",g:"-ar",presente:["hablo","hablas","habla","hablamos","habláis","hablan"],indefinido:["hablé","hablaste","habló","hablamos","hablasteis","hablaron"],imperfecto:["hablaba","hablabas","hablaba","hablábamos","hablabais","hablaban"],perfecto:["he hablado","has hablado","ha hablado","hemos hablado","habéis hablado","han hablado"],futuro:["hablaré","hablarás","hablará","hablaremos","hablaréis","hablarán"],condicional:["hablaría","hablarías","hablaría","hablaríamos","hablaríais","hablarían"],subjuntivo:["hable","hables","hable","hablemos","habléis","hablen"],pluscuamperfecto:["había hablado","habías hablado","había hablado","habíamos hablado","habíais hablado","habían hablado"]},
  trabajar: {m:"يعمل",     t:"r",g:"-ar",presente:["trabajo","trabajas","trabaja","trabajamos","trabajáis","trabajan"],indefinido:["trabajé","trabajaste","trabajó","trabajamos","trabajasteis","trabajaron"],imperfecto:["trabajaba","trabajabas","trabajaba","trabajábamos","trabajabais","trabajaban"],perfecto:["he trabajado","has trabajado","ha trabajado","hemos trabajado","habéis trabajado","han trabajado"],futuro:["trabajaré","trabajarás","trabajará","trabajaremos","trabajaréis","trabajarán"],condicional:["trabajaría","trabajarías","trabajaría","trabajaríamos","trabajaríais","trabajarían"],subjuntivo:["trabaje","trabajes","trabaje","trabajemos","trabajéis","trabajen"],pluscuamperfecto:["había trabajado","habías trabajado","había trabajado","habíamos trabajado","habíais trabajado","habían trabajado"]},
  estudiar: {m:"يدرس",     t:"r",g:"-ar",presente:["estudio","estudias","estudia","estudiamos","estudiáis","estudian"],indefinido:["estudié","estudiaste","estudió","estudiamos","estudiasteis","estudiaron"],imperfecto:["estudiaba","estudiabas","estudiaba","estudiábamos","estudiabais","estudiaban"],perfecto:["he estudiado","has estudiado","ha estudiado","hemos estudiado","habéis estudiado","han estudiado"],futuro:["estudiaré","estudiarás","estudiará","estudiaremos","estudiaréis","estudiarán"],condicional:["estudiaría","estudiarías","estudiaría","estudiaríamos","estudiaríais","estudiarían"],subjuntivo:["estudie","estudies","estudie","estudiemos","estudiéis","estudien"],pluscuamperfecto:["había estudiado","habías estudiado","había estudiado","habíamos estudiado","habíais estudiado","habían estudiado"]},
  viajar:   {m:"يسافر",    t:"r",g:"-ar",presente:["viajo","viajas","viaja","viajamos","viajáis","viajan"],indefinido:["viajé","viajaste","viajó","viajamos","viajasteis","viajaron"],imperfecto:["viajaba","viajabas","viajaba","viajábamos","viajabais","viajaban"],perfecto:["he viajado","has viajado","ha viajado","hemos viajado","habéis viajado","han viajado"],futuro:["viajaré","viajarás","viajará","viajaremos","viajaréis","viajarán"],condicional:["viajaría","viajarías","viajaría","viajaríamos","viajaríais","viajarían"],subjuntivo:["viaje","viajes","viaje","viajemos","viajéis","viajen"],pluscuamperfecto:["había viajado","habías viajado","había viajado","habíamos viajado","habíais viajado","habían viajado"]},
  llamar:   {m:"يتصل",     t:"r",g:"-ar",presente:["llamo","llamas","llama","llamamos","llamáis","llaman"],indefinido:["llamé","llamaste","llamó","llamamos","llamasteis","llamaron"],imperfecto:["llamaba","llamabas","llamaba","llamábamos","llamabais","llamaban"],perfecto:["he llamado","has llamado","ha llamado","hemos llamado","habéis llamado","han llamado"],futuro:["llamaré","llamarás","llamará","llamaremos","llamaréis","llamarán"],condicional:["llamaría","llamarías","llamaría","llamaríamos","llamaríais","llamarían"],subjuntivo:["llame","llames","llame","llamemos","llaméis","llamen"],pluscuamperfecto:["había llamado","habías llamado","había llamado","habíamos llamado","habíais llamado","habían llamado"]},
  comprar:  {m:"يشتري",    t:"r",g:"-ar",presente:["compro","compras","compra","compramos","compráis","compran"],indefinido:["compré","compraste","compró","compramos","comprasteis","compraron"],imperfecto:["compraba","comprabas","compraba","comprábamos","comprabais","compraban"],perfecto:["he comprado","has comprado","ha comprado","hemos comprado","habéis comprado","han comprado"],futuro:["compraré","comprarás","comprará","compraremos","compraréis","comprarán"],condicional:["compraría","comprarías","compraría","compraríamos","compraríais","comprarían"],subjuntivo:["compre","compres","compre","compremos","compréis","compren"],pluscuamperfecto:["había comprado","habías comprado","había comprado","habíamos comprado","habíais comprado","habían comprado"]},
  comer:    {m:"يأكل",     t:"r",g:"-er",presente:["como","comes","come","comemos","coméis","comen"],indefinido:["comí","comiste","comió","comimos","comisteis","comieron"],imperfecto:["comía","comías","comía","comíamos","comíais","comían"],perfecto:["he comido","has comido","ha comido","hemos comido","habéis comido","han comido"],futuro:["comeré","comerás","comerá","comeremos","comeréis","comerán"],condicional:["comería","comerías","comería","comeríamos","comeríais","comerían"],subjuntivo:["coma","comas","coma","comamos","comáis","coman"],pluscuamperfecto:["había comido","habías comido","había comido","habíamos comido","habíais comido","habían comido"]},
  beber:    {m:"يشرب",     t:"r",g:"-er",presente:["bebo","bebes","bebe","bebemos","bebéis","beben"],indefinido:["bebí","bebiste","bebió","bebimos","bebisteis","bebieron"],imperfecto:["bebía","bebías","bebía","bebíamos","bebíais","bebían"],perfecto:["he bebido","has bebido","ha bebido","hemos bebido","habéis bebido","han bebido"],futuro:["beberé","beberás","beberá","beberemos","beberéis","beberán"],condicional:["bebería","beberías","bebería","beberíamos","beberíais","beberían"],subjuntivo:["beba","bebas","beba","bebamos","bebáis","beban"],pluscuamperfecto:["había bebido","habías bebido","había bebido","habíamos bebido","habíais bebido","habían bebido"]},
  aprender: {m:"يتعلم",    t:"r",g:"-er",presente:["aprendo","aprendes","aprende","aprendemos","aprendéis","aprenden"],indefinido:["aprendí","aprendiste","aprendió","aprendimos","aprendisteis","aprendieron"],imperfecto:["aprendía","aprendías","aprendía","aprendíamos","aprendíais","aprendían"],perfecto:["he aprendido","has aprendido","ha aprendido","hemos aprendido","habéis aprendido","han aprendido"],futuro:["aprenderé","aprenderás","aprenderá","aprenderemos","aprenderéis","aprenderán"],condicional:["aprendería","aprenderías","aprendería","aprenderíamos","aprenderíais","aprenderían"],subjuntivo:["aprenda","aprendas","aprenda","aprendamos","aprendáis","aprendan"],pluscuamperfecto:["había aprendido","habías aprendido","había aprendido","habíamos aprendido","habíais aprendido","habían aprendido"]},
  vivir:    {m:"يعيش",     t:"r",g:"-ir",presente:["vivo","vives","vive","vivimos","vivís","viven"],indefinido:["viví","viviste","vivió","vivimos","vivisteis","vivieron"],imperfecto:["vivía","vivías","vivía","vivíamos","vivíais","vivían"],perfecto:["he vivido","has vivido","ha vivido","hemos vivido","habéis vivido","han vivido"],futuro:["viviré","vivirás","vivirá","viviremos","viviréis","vivirán"],condicional:["viviría","vivirías","viviría","viviríamos","viviríais","vivirían"],subjuntivo:["viva","vivas","viva","vivamos","viváis","vivan"],pluscuamperfecto:["había vivido","habías vivido","había vivido","habíamos vivido","habíais vivido","habían vivido"]},
  escribir: {m:"يكتب",     t:"r",g:"-ir",presente:["escribo","escribes","escribe","escribimos","escribís","escriben"],indefinido:["escribí","escribiste","escribió","escribimos","escribisteis","escribieron"],imperfecto:["escribía","escribías","escribía","escribíamos","escribíais","escribían"],perfecto:["he escrito","has escrito","ha escrito","hemos escrito","habéis escrito","han escrito"],futuro:["escribiré","escribirás","escribirá","escribiremos","escribiréis","escribirán"],condicional:["escribiría","escribirías","escribiría","escribiríamos","escribiríais","escribirían"],subjuntivo:["escriba","escribas","escriba","escribamos","escribáis","escriban"],pluscuamperfecto:["había escrito","habías escrito","había escrito","habíamos escrito","habíais escrito","habían escrito"]},
  ser:      {m:"يكون (دائم)",  t:"i",g:"—",presente:["soy","eres","es","somos","sois","son"],indefinido:["fui","fuiste","fue","fuimos","fuisteis","fueron"],imperfecto:["era","eras","era","éramos","erais","eran"],perfecto:["he sido","has sido","ha sido","hemos sido","habéis sido","han sido"],futuro:["seré","serás","será","seremos","seréis","serán"],condicional:["sería","serías","sería","seríamos","seríais","serían"],subjuntivo:["sea","seas","sea","seamos","seáis","sean"],pluscuamperfecto:["había sido","habías sido","había sido","habíamos sido","habíais sido","habían sido"]},
  estar:    {m:"يكون (مؤقت)", t:"i",g:"—",presente:["estoy","estás","está","estamos","estáis","están"],indefinido:["estuve","estuviste","estuvo","estuvimos","estuvisteis","estuvieron"],imperfecto:["estaba","estabas","estaba","estábamos","estabais","estaban"],perfecto:["he estado","has estado","ha estado","hemos estado","habéis estado","han estado"],futuro:["estaré","estarás","estará","estaremos","estaréis","estarán"],condicional:["estaría","estarías","estaría","estaríamos","estaríais","estarían"],subjuntivo:["esté","estés","esté","estemos","estéis","estén"],pluscuamperfecto:["había estado","habías estado","había estado","habíamos estado","habíais estado","habían estado"]},
  tener:    {m:"يملك",     t:"i",g:"—",presente:["tengo","tienes","tiene","tenemos","tenéis","tienen"],indefinido:["tuve","tuviste","tuvo","tuvimos","tuvisteis","tuvieron"],imperfecto:["tenía","tenías","tenía","teníamos","teníais","tenían"],perfecto:["he tenido","has tenido","ha tenido","hemos tenido","habéis tenido","han tenido"],futuro:["tendré","tendrás","tendrá","tendremos","tendréis","tendrán"],condicional:["tendría","tendrías","tendría","tendríamos","tendríais","tendrían"],subjuntivo:["tenga","tengas","tenga","tengamos","tengáis","tengan"],pluscuamperfecto:["había tenido","habías tenido","había tenido","habíamos tenido","habíais tenido","habían tenido"]},
  ir:       {m:"يذهب",     t:"i",g:"—",presente:["voy","vas","va","vamos","vais","van"],indefinido:["fui","fuiste","fue","fuimos","fuisteis","fueron"],imperfecto:["iba","ibas","iba","íbamos","ibais","iban"],perfecto:["he ido","has ido","ha ido","hemos ido","habéis ido","han ido"],futuro:["iré","irás","irá","iremos","iréis","irán"],condicional:["iría","irías","iría","iríamos","iríais","irían"],subjuntivo:["vaya","vayas","vaya","vayamos","vayáis","vayan"],pluscuamperfecto:["había ido","habías ido","había ido","habíamos ido","habíais ido","habían ido"]},
  hacer:    {m:"يفعل",     t:"i",g:"—",presente:["hago","haces","hace","hacemos","hacéis","hacen"],indefinido:["hice","hiciste","hizo","hicimos","hicisteis","hicieron"],imperfecto:["hacía","hacías","hacía","hacíamos","hacíais","hacían"],perfecto:["he hecho","has hecho","ha hecho","hemos hecho","habéis hecho","han hecho"],futuro:["haré","harás","hará","haremos","haréis","harán"],condicional:["haría","harías","haría","haríamos","haríais","harían"],subjuntivo:["haga","hagas","haga","hagamos","hagáis","hagan"],pluscuamperfecto:["había hecho","habías hecho","había hecho","habíamos hecho","habéis hecho","habían hecho"]},
  poder:    {m:"يستطيع",   t:"i",g:"—",presente:["puedo","puedes","puede","podemos","podéis","pueden"],indefinido:["pude","pudiste","pudo","pudimos","pudisteis","pudieron"],imperfecto:["podía","podías","podía","podíamos","podíais","podían"],perfecto:["he podido","has podido","ha podido","hemos podido","habéis podido","han podido"],futuro:["podré","podrás","podrá","podremos","podréis","podrán"],condicional:["podría","podrías","podría","podríamos","podríais","podrían"],subjuntivo:["pueda","puedas","pueda","podamos","podáis","puedan"],pluscuamperfecto:["había podido","habías podido","había podido","habíamos podido","habíais podido","habían podido"]},
  querer:   {m:"يريد",     t:"i",g:"—",presente:["quiero","quieres","quiere","queremos","queréis","quieren"],indefinido:["quise","quisiste","quiso","quisimos","quisisteis","quisieron"],imperfecto:["quería","querías","quería","queríamos","queríais","querían"],perfecto:["he querido","has querido","ha querido","hemos querido","habéis querido","han querido"],futuro:["querré","querrás","querrá","querremos","querréis","querrán"],condicional:["querría","querrías","querría","querríamos","querríais","querrían"],subjuntivo:["quiera","quieras","quiera","queramos","queráis","quieran"],pluscuamperfecto:["había querido","habías querido","había querido","habíamos querido","habíais querido","habían querido"]},
  saber:    {m:"يعرف",     t:"i",g:"—",presente:["sé","sabes","sabe","sabemos","sabéis","saben"],indefinido:["supe","supiste","supo","supimos","supisteis","supieron"],imperfecto:["sabía","sabías","sabía","sabíamos","sabíais","sabían"],perfecto:["he sabido","has sabido","ha sabido","hemos sabido","habéis sabido","han sabido"],futuro:["sabré","sabrás","sabrá","sabremos","sabréis","sabrán"],condicional:["sabría","sabrías","sabría","sabríamos","sabríais","sabrían"],subjuntivo:["sepa","sepas","sepa","sepamos","sepáis","sepan"],pluscuamperfecto:["había sabido","habías sabido","había sabido","habíamos sabido","habíais sabido","habían sabido"]},
  venir:    {m:"يأتي",     t:"i",g:"—",presente:["vengo","vienes","viene","venimos","venís","vienen"],indefinido:["vine","viniste","vino","vinimos","vinisteis","vinieron"],imperfecto:["venía","venías","venía","veníamos","veníais","venían"],perfecto:["he venido","has venido","ha venido","hemos venido","habéis venido","han venido"],futuro:["vendré","vendrás","vendrá","vendremos","vendréis","vendrán"],condicional:["vendría","vendrías","vendría","vendríamos","vendríais","vendrían"],subjuntivo:["venga","vengas","venga","vengamos","vengáis","vengan"],pluscuamperfecto:["había venido","habías venido","había venido","habíamos venido","habíais venido","habían venido"]},
  decir:    {m:"يقول",     t:"i",g:"—",presente:["digo","dices","dice","decimos","decís","dicen"],indefinido:["dije","dijiste","dijo","dijimos","dijisteis","dijeron"],imperfecto:["decía","decías","decía","decíamos","decíais","decían"],perfecto:["he dicho","has dicho","ha dicho","hemos dicho","habéis dicho","han dicho"],futuro:["diré","dirás","dirá","diremos","diréis","dirán"],condicional:["diría","dirías","diría","diríamos","diríais","dirían"],subjuntivo:["diga","digas","diga","digamos","digáis","digan"],pluscuamperfecto:["había dicho","habías dicho","había dicho","habíamos dicho","habíais dicho","habían dicho"]},
  ver:      {m:"يرى",      t:"i",g:"—",presente:["veo","ves","ve","vemos","veis","ven"],indefinido:["vi","viste","vio","vimos","visteis","vieron"],imperfecto:["veía","veías","veía","veíamos","veíais","veían"],perfecto:["he visto","has visto","ha visto","hemos visto","habéis visto","han visto"],futuro:["veré","verás","verá","veremos","veréis","verán"],condicional:["vería","verías","vería","veríamos","veríais","verían"],subjuntivo:["vea","veas","vea","veamos","veáis","vean"],pluscuamperfecto:["había visto","habías visto","había visto","habíamos visto","habíais visto","habían visto"]},
  dar:      {m:"يعطي",     t:"i",g:"—",presente:["doy","das","da","damos","dais","dan"],indefinido:["di","diste","dio","dimos","disteis","dieron"],imperfecto:["daba","dabas","daba","dábamos","dabais","daban"],perfecto:["he dado","has dado","ha dado","hemos dado","habéis dado","han dado"],futuro:["daré","darás","dará","daremos","daréis","darán"],condicional:["daría","darías","daría","daríamos","daríais","darían"],subjuntivo:["dé","des","dé","demos","deis","den"],pluscuamperfecto:["había dado","habías dado","había dado","habíamos dado","habíais dado","habían dado"]},
  salir:    {m:"يخرج",     t:"i",g:"—",presente:["salgo","sales","sale","salimos","salís","salen"],indefinido:["salí","saliste","salió","salimos","salisteis","salieron"],imperfecto:["salía","salías","salía","salíamos","salíais","salían"],perfecto:["he salido","has salido","ha salido","hemos salido","habéis salido","han salido"],futuro:["saldré","saldrás","saldrá","saldremos","saldréis","saldrán"],condicional:["saldría","saldrías","saldría","saldríamos","saldríais","saldrían"],subjuntivo:["salga","salgas","salga","salgamos","salgáis","salgan"],pluscuamperfecto:["había salido","habías salido","había salido","habíamos salido","habíais salido","habían salido"]},
  poner:    {m:"يضع",      t:"i",g:"—",presente:["pongo","pones","pone","ponemos","ponéis","ponen"],indefinido:["puse","pusiste","puso","pusimos","pusisteis","pusieron"],imperfecto:["ponía","ponías","ponía","poníamos","poníais","ponían"],perfecto:["he puesto","has puesto","ha puesto","hemos puesto","habéis puesto","han puesto"],futuro:["pondré","pondrás","pondrá","pondremos","pondréis","pondrán"],condicional:["pondría","pondrías","pondría","pondríamos","pondríais","pondrían"],subjuntivo:["ponga","pongas","ponga","pongamos","pongáis","pongan"],pluscuamperfecto:["había puesto","habías puesto","había puesto","habíamos puesto","habíais puesto","habían puesto"]},
  dormir:   {m:"ينام",     t:"i",g:"—",presente:["duermo","duermes","duerme","dormimos","dormís","duermen"],indefinido:["dormí","dormiste","durmió","dormimos","dormisteis","durmieron"],imperfecto:["dormía","dormías","dormía","dormíamos","dormíais","dormían"],perfecto:["he dormido","has dormido","ha dormido","hemos dormido","habéis dormido","han dormido"],futuro:["dormiré","dormirás","dormirá","dormiremos","dormiréis","dormirán"],condicional:["dormiría","dormirías","dormiría","dormiríamos","dormiríais","dormirían"],subjuntivo:["duerma","duermas","duerma","durmamos","durmáis","duerman"],pluscuamperfecto:["había dormido","habías dormido","había dormido","habíamos dormido","habíais dormido","habían dormido"]},
  volver:   {m:"يعود",     t:"i",g:"—",presente:["vuelvo","vuelves","vuelve","volvemos","volvéis","vuelven"],indefinido:["volví","volviste","volvió","volvimos","volvisteis","volvieron"],imperfecto:["volvía","volvías","volvía","volvíamos","volvíais","volvían"],perfecto:["he vuelto","has vuelto","ha vuelto","hemos vuelto","habéis vuelto","han vuelto"],futuro:["volveré","volverás","volverá","volveremos","volveréis","volverán"],condicional:["volvería","volverías","volvería","volveríamos","volveríais","volverían"],subjuntivo:["vuelva","vuelvas","vuelva","volvamos","volváis","vuelvan"],pluscuamperfecto:["había vuelto","habías vuelto","había vuelto","habíamos vuelto","habíais vuelto","habían vuelto"]},
  entender: {m:"يفهم",     t:"i",g:"—",presente:["entiendo","entiendes","entiende","entendemos","entendéis","entienden"],indefinido:["entendí","entendiste","entendió","entendimos","entendisteis","entendieron"],imperfecto:["entendía","entendías","entendía","entendíamos","entendíais","entendían"],perfecto:["he entendido","has entendido","ha entendido","hemos entendido","habéis entendido","han entendido"],futuro:["entenderé","entenderás","entenderá","entenderemos","entenderéis","entenderán"],condicional:["entendería","entenderías","entendería","entenderíamos","entenderíais","entenderían"],subjuntivo:["entienda","entiendas","entienda","entendamos","entendáis","entiendan"],pluscuamperfecto:["había entendido","habías entendido","había entendido","habíamos entendido","habíais entendido","habían entendido"]},
  sentir:   {m:"يشعر",     t:"i",g:"—",presente:["siento","sientes","siente","sentimos","sentís","sienten"],indefinido:["sentí","sentiste","sintió","sentimos","sentisteis","sintieron"],imperfecto:["sentía","sentías","sentía","sentíamos","sentíais","sentían"],perfecto:["he sentido","has sentido","ha sentido","hemos sentido","habéis sentido","han sentido"],futuro:["sentiré","sentirás","sentirá","sentiremos","sentiréis","sentirán"],condicional:["sentiría","sentirías","sentiría","sentiríamos","sentiríais","sentirían"],subjuntivo:["sienta","sientas","sienta","sintamos","sintáis","sientan"],pluscuamperfecto:["había sentido","habías sentido","había sentido","habíamos sentido","habíais sentido","habían sentido"]},
  pedir:    {m:"يطلب",     t:"i",g:"—",presente:["pido","pides","pide","pedimos","pedís","piden"],indefinido:["pedí","pediste","pidió","pedimos","pedisteis","pidieron"],imperfecto:["pedía","pedías","pedía","pedíamos","pedíais","pedían"],perfecto:["he pedido","has pedido","ha pedido","hemos pedido","habéis pedido","han pedido"],futuro:["pediré","pedirás","pedirá","pediremos","pediréis","pedirán"],condicional:["pediría","pedirías","pediría","pediríamos","pediríais","pedirían"],subjuntivo:["pida","pidas","pida","pidamos","pidáis","pidan"],pluscuamperfecto:["había pedido","habías pedido","había pedido","habíamos pedido","habíais pedido","habían pedido"]},
  conocer:  {m:"يعرف شخصاً",t:"i",g:"—",presente:["conozco","conoces","conoce","conocemos","conocéis","conocen"],indefinido:["conocí","conociste","conoció","conocimos","conocisteis","conocieron"],imperfecto:["conocía","conocías","conocía","conocíamos","conocíais","conocían"],perfecto:["he conocido","has conocido","ha conocido","hemos conocido","habéis conocido","han conocido"],futuro:["conoceré","conocerás","conocerá","conoceremos","conoceréis","conocerán"],condicional:["conocería","conocerías","conocería","conoceríamos","conoceríais","conocerían"],subjuntivo:["conozca","conozcas","conozca","conozcamos","conozcáis","conozcan"],pluscuamperfecto:["había conocido","habías conocido","había conocido","habíamos conocido","habíais conocido","habían conocido"]},
  leer:     {m:"يقرأ",     t:"i",g:"—",presente:["leo","lees","lee","leemos","leéis","leen"],indefinido:["leí","leíste","leyó","leímos","leísteis","leyeron"],imperfecto:["leía","leías","leía","leíamos","leíais","leían"],perfecto:["he leído","has leído","ha leído","hemos leído","habéis leído","han leído"],futuro:["leeré","leerás","leerá","leeremos","leeréis","leerán"],condicional:["leería","leerías","leería","leeríamos","leeríais","leerían"],subjuntivo:["lea","leas","lea","leamos","leáis","lean"],pluscuamperfecto:["había leído","habías leído","había leído","habíamos leído","habíais leído","habían leído"]},
};
const VL = Object.keys(VDB);
const sh = a => [...a].sort(() => Math.random() - .5);
const rnd = a => a[Math.floor(Math.random() * a.length)];

/* ── SENTENCES data ─ */
const SENTENCES = [
  {es:"Ayer yo ___ (ir) al mercado y ___ (comprar) frutas.",answers:["fui","compré"],ar:"أمس ذهبتُ للسوق واشتريتُ فواكه.",tense:"indefinido"},
  {es:"Cuando era niño, siempre ___ (jugar) en el parque.",answers:["jugaba"],ar:"حين كنت طفلاً كنت دائماً ألعب في الحديقة.",tense:"imperfecto"},
  {es:"Esta semana yo ya ___ (terminar) el proyecto.",answers:["he terminado"],ar:"هذا الأسبوع انتهيتُ بالفعل من المشروع.",tense:"perfecto"},
  {es:"El próximo año nosotros ___ (viajar) a España.",answers:["viajaremos"],ar:"السنة القادمة سنسافر إلى إسبانيا.",tense:"futuro"},
  {es:"Si tuviera dinero, ___ (comprar/yo) una casa.",answers:["compraría"],ar:"لو كان عندي مال كنتُ سأشتري بيتاً.",tense:"condicional"},
  {es:"Espero que tú ___ (venir) a la fiesta esta noche.",answers:["vengas"],ar:"آمل أن تأتي إلى الحفلة الليلة.",tense:"subjuntivo"},
  {es:"Cuando llegué a casa, mis padres ya ___ (cenar).",answers:["habían cenado"],ar:"حين وصلتُ البيت كان والداي قد تعشّيا.",tense:"pluscuamperfecto"},
  {es:"Cada mañana ella ___ (desayunar) café con leche.",answers:["desayuna"],ar:"كل صباح هي تفطر قهوة بالحليب.",tense:"presente"},
  {es:"Anoche vosotros ___ (ver) una película muy buena.",answers:["visteis"],ar:"البارحة شاهدتم فيلماً جيداً.",tense:"indefinido"},
  {es:"De joven, mi abuelo ___ (trabajar) en una fábrica.",answers:["trabajaba"],ar:"في شبابه كان جدّي يعمل في مصنع.",tense:"imperfecto"},
  {es:"Hoy tú ___ (leer) tres artículos interesantes.",answers:["has leído"],ar:"اليوم قرأتَ ثلاثة مقالات مثيرة.",tense:"perfecto"},
  {es:"Mañana él ___ (hacer) los deberes por la tarde.",answers:["hará"],ar:"غداً سيعمل واجباته بعد الظهر.",tense:"futuro"},
  {es:"Me ___ (gustar) aprender idiomas nuevos.",answers:["gustaría"],ar:"كنتُ أودّ تعلّم لغات جديدة.",tense:"condicional"},
  {es:"Es importante que todos ___ (respetar) las normas.",answers:["respeten"],ar:"من المهم أن يحترم الجميع القواعد.",tense:"subjuntivo"},
  {es:"Nunca ___ (yo/ver) tanta gente en un lugar.",answers:["había visto"],ar:"لم أكن قد رأيتُ يوماً هذا العدد من الناس.",tense:"pluscuamperfecto"},
  {es:"Los domingos nosotros siempre ___ (comer) juntos.",answers:["comemos"],ar:"أيام الأحد نأكل دائماً معاً.",tense:"presente"},
  {es:"El año pasado ellos ___ (mudarse) a Valencia.",answers:["se mudaron"],ar:"العام الماضي انتقلوا للعيش في بلنسية.",tense:"indefinido"},
  {es:"Antes, yo ___ (vivir) en un pueblo pequeño.",answers:["vivía"],ar:"قبلاً كنتُ أعيش في قرية صغيرة.",tense:"imperfecto"},
  {es:"Esta mañana ellos ___ (salir) muy temprano.",answers:["han salido"],ar:"هذا الصباح خرجوا باكراً جداً.",tense:"perfecto"},
  {es:"La semana que viene vosotros ___ (empezar) las clases.",answers:["empezaréis"],ar:"الأسبوع القادم ستبدأون الدروس.",tense:"futuro"},
  {es:"Ojalá que ella ___ (poder) venir con nosotros.",answers:["pueda"],ar:"أتمنى أن تستطيع المجيء معنا.",tense:"subjuntivo"},
  {es:"Siempre que tengo tiempo, ___ (yo/leer) un libro.",answers:["leo"],ar:"كلما كان لديّ وقت أقرأ كتاباً.",tense:"presente"},
  {es:"Ayer nosotros ___ (estar) en la playa todo el día.",answers:["estuvimos"],ar:"أمس كنّا في الشاطئ طوال اليوم.",tense:"indefinido"},
  {es:"Cuando era joven, ella ___ (querer) ser actriz.",answers:["quería"],ar:"حين كانت شابة كانت تريد أن تصبح ممثلة.",tense:"imperfecto"},
];

/* ── PRONOUN exercise data ─ */
const PRONOUN_SENTENCES = [
  {sentence:"María y yo iremos al cine esta noche.",pronouns:["yo"],type:"sujeto",ar:"ماريا وأنا سنذهب للسينما الليلة."},
  {sentence:"¿Tú me prestarás tu cuaderno mañana?",pronouns:["me"],type:"complemento",ar:"هل ستعيرني دفترك غداً؟"},
  {sentence:"Ellos siempre se ven los fines de semana.",pronouns:["se"],type:"reflexivo",ar:"هم دائماً يرون بعضهم في عطل نهاية الأسبوع."},
  {sentence:"A nosotros nos encanta escuchar música.",pronouns:["nos"],type:"complemento",ar:"نحن نحب سماع الموسيقى."},
  {sentence:"Vosotros podéis llamarme cuando lleguéis.",pronouns:["me"],type:"complemento",ar:"يمكنكم الاتصال بي حين تصلوا."},
  {sentence:"Nosotros os contaremos todo después.",pronouns:["os"],type:"complemento",ar:"سنحكي لكم كل شيء بعدها."},
  {sentence:"Les daré las instrucciones cuando lleguen.",pronouns:["Les"],type:"complemento",ar:"سأعطيهم التعليمات حين يصلوا."},
  {sentence:"Él nos dijo que vendría más tarde.",pronouns:["nos"],type:"complemento",ar:"أخبرنا أنه سيأتي لاحقاً."},
  {sentence:"¿Tú me ayudas con este problema?",pronouns:["me"],type:"complemento",ar:"هل تساعدني في هذه المسألة؟"},
  {sentence:"Ella siempre se peina antes de salir.",pronouns:["se"],type:"reflexivo",ar:"هي دائماً تمشط شعرها قبل الخروج."},
  {sentence:"Lo vi ayer en el parque.",pronouns:["Lo"],type:"complemento",ar:"رأيتُه أمس في الحديقة."},
  {sentence:"Te llamé esta mañana pero no contestaste.",pronouns:["Te"],type:"complemento",ar:"اتصلتُ بك هذا الصباح لكنك لم ترد."},
  {sentence:"Nosotros nos levantamos temprano cada día.",pronouns:["nos"],type:"reflexivo",ar:"نحن نستيقظ باكراً كل يوم."},
  {sentence:"¿Le has dicho la verdad a tu madre?",pronouns:["Le"],type:"complemento",ar:"هل أخبرتَ أمك بالحقيقة؟"},
  {sentence:"Vosotros os conocéis desde hace años.",pronouns:["os"],type:"reflexivo",ar:"أنتم تعرفون بعضكم منذ سنوات."},
];

/* ── B1 EXERCISES (Español 6) ─ */
const B1_EXERCISES = [
  {type:"fill",instruction:"Elige entre SER o ESTAR:",sentence:"Mi hermana ___ médica y ahora ___ en el hospital.",answers:["es","está"],ar:"أختي طبيبة وهي الآن في المستشفى.",hint:"ser = صفة دائمة | estar = حالة مؤقتة"},
  {type:"fill",instruction:"Pretérito Indefinido vs Imperfecto:",sentence:"Cuando ___ (ser) niño, ___ (vivir) en Madrid. Un día ___ (mudarse) a Barcelona.",answers:["era","vivía","nos mudamos"],ar:"حين كنت طفلاً كنت أعيش في مدريد. يوماً انتقلنا إلى برشلونة.",hint:"عادة = imperfecto / حدث واحد = indefinido"},
  {type:"fill",instruction:"Completa con Subjuntivo:",sentence:"Quiero que tú ___ (venir) a cenar. Es importante que ___ (traer/tú) algo de beber.",answers:["vengas","traigas"],ar:"أريدك أن تأتي للعشاء. من المهم أن تحضر شيئاً للشرب.",hint:"بعد quiero que / es importante que → subjuntivo"},
  {type:"fill",instruction:"Perifrasis verbal:",sentence:"Mañana ___ (ir a / yo) estudiar. Hoy todavía ___ (tener que / yo) terminar el trabajo.",answers:["voy a","tengo que"],ar:"غداً سأدرس. اليوم لا يزال عليّ إنهاء العمل.",hint:"ir a + infinitivo = مستقبل | tener que = واجب"},
  {type:"fill",instruction:"Condicional:",sentence:"Si ___ (tener/yo) más tiempo, ___ (aprender/yo) chino. También ___ (viajar/yo) por Asia.",answers:["tuviera","aprendería","viajaría"],ar:"لو كان لديّ وقت أكثر لتعلمتُ الصينية وسافرتُ في آسيا.",hint:"Si + imperfecto subjuntivo + condicional"},
  {type:"fill",instruction:"Pluscuamperfecto:",sentence:"Cuando llegué, Juan ya ___ (irse). María todavía no ___ (comer).",answers:["se había ido","había comido"],ar:"حين وصلتُ كان خوان قد ذهب بالفعل. لم تكن ماريا قد أكلت بعد.",hint:"había + participio"},
  {type:"select",instruction:"Elige la opción correcta:",sentence:"No encuentro mis llaves. Las ___ en casa.",options:["habré dejado","habrá dejado","habré dejados"],answer:"habré dejado",ar:"لا أجد مفاتيحي. على الأرجح تركتُها في البيت.",hint:"futuro perfecto للتوقع"},
  {type:"select",instruction:"SER o ESTAR:",sentence:"La reunión ___ muy larga hoy.",options:["es","está","sea"],answer:"está",ar:"الاجتماع طويل جداً اليوم (حالة مؤقتة).",hint:"estar للحالات المؤقتة"},
  {type:"fill",instruction:"Cuando + tiempos:",sentence:"Siempre que ___ (llover), yo ___ (quedarse) en casa leyendo.",answers:["llueve","me quedo"],ar:"كلما أمطرت، أبقى في البيت أقرأ.",hint:"cuando + presente = presente"},
  {type:"fill",instruction:"Condicional compuesto:",sentence:"Si hubiera estudiado más, ___ (aprobar/yo) el examen.",answers:["habría aprobado"],ar:"لو كنتُ درستُ أكثر لكنتُ نجحتُ في الامتحان.",hint:"Si + pluscuamperfecto subj. + condicional compuesto"},
];

/* ══════════════════════════════════════════════════════════════
   SECTION CONFIG
══════════════════════════════════════════════════════════════ */
const SECS = [
  {id:"home",      label:"الرئيسية",     icon:"⌂"},
  {id:"table",     label:"التصريف",      icon:"⊞"},
  {id:"sentences", label:"جمل ناقصة",    icon:"✎"},
  {id:"quiz",      label:"اختبار",       icon:"◎"},
  {id:"cards",     label:"بطاقات",       icon:"⧉"},
  {id:"fill",      label:"أكمل الفراغ", icon:"◻"},
  {id:"b1",        label:"إسبانية 6",    icon:"★"},
  {id:"pronouns",  label:"الضمائر",     icon:"◑"},
];

/* ══════════════════════════════════════════════════════════════
   TOP NAV
══════════════════════════════════════════════════════════════ */
function Nav({ active, go, xp }) {
  return (
    <nav style={{ position:"sticky", top:0, zIndex:300, background:"rgba(8,8,16,.96)", backdropFilter:"blur(16px)", borderBottom:"1px solid var(--border)", display:"flex", alignItems:"center", overflowX:"auto", padding:"0 16px", gap:0 }}>
      <div style={{ fontFamily:"var(--serif)", fontSize:16, fontWeight:600, color:"var(--accent)", marginRight:12, whiteSpace:"nowrap", padding:"16px 0", flexShrink:0 }}>Verbos<span style={{fontSize:10,color:"var(--muted)",marginLeft:2}}>ES</span></div>
      {SECS.map(s => (
        <button key={s.id} className={`nav-tab ${active===s.id?"on":""}`} onClick={()=>go(s.id)} style={{flexShrink:0}}>
          <span style={{marginRight:4}}>{s.icon}</span>{s.label}
        </button>
      ))}
      <div style={{marginLeft:"auto",flexShrink:0,padding:"6px 12px",background:"rgba(224,122,86,.1)",borderRadius:20,fontSize:12,color:"var(--accent)",fontWeight:700,marginRight:0}}>⭐ {xp}</div>
    </nav>
  );
}

/* ══════════════════════════════════════════════════════════════
   HOME
══════════════════════════════════════════════════════════════ */
function Home({ go, xp, correct, streak }) {
  return (
    <div className="aup" style={{maxWidth:980,margin:"0 auto",padding:"28px 20px"}}>
      <div style={{display:"flex",gap:24,marginBottom:32,flexWrap:"wrap",alignItems:"center"}}>
        <div style={{flex:"1 1 300px"}}>
          <div style={{fontFamily:"var(--serif)",fontSize:36,fontWeight:300,lineHeight:1.15,color:"var(--text)"}}>تعلّم <em style={{color:"var(--accent)"}}>الأفعال الإسبانية</em><br/>بأسلوب احترافي</div>
          <p style={{color:"var(--muted2)",fontSize:13,marginTop:10,lineHeight:1.8,maxWidth:400}}>{VL.length} فعل كامل · 8 أزمنة · جمل ناقصة · اختبارات · بطاقات · تمارين إسبانية 6 · تدريب الضمائر</p>
          <div style={{display:"flex",gap:8,marginTop:16,flexWrap:"wrap"}}>
            <button className="btn btn-p" onClick={()=>go("quiz")}>ابدأ اختباراً ←</button>
            <button className="btn btn-g" onClick={()=>go("b1")}>إسبانية ٦ ★</button>
            <button className="btn btn-g" onClick={()=>go("pronouns")}>تدريب الضمائر</button>
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,flexShrink:0}}>
          {[["⭐",xp,"XP","var(--accent)"],["✅",correct,"صحيح","var(--green)"],["🔥",streak,"يوم","var(--red)"],["📚",VL.length,"فعل","var(--accent2)"]].map(([ic,v,l,c])=>(
            <div key={l} style={{background:"var(--card2)",border:"1px solid var(--border)",borderRadius:10,padding:"12px 16px",textAlign:"center",minWidth:80}}>
              <div style={{fontSize:18}}>{ic}</div>
              <div style={{fontSize:20,fontWeight:700,color:c,fontFamily:"var(--serif)"}}>{v}</div>
              <div style={{fontSize:10,color:"var(--muted)",marginTop:1}}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick access cards */}
      <div style={{fontSize:11,fontWeight:700,color:"var(--muted)",letterSpacing:1,marginBottom:12,textTransform:"uppercase"}}>الأقسام</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(170px,1fr))",gap:10,marginBottom:28}}>
        {SECS.filter(s=>s.id!=="home").map(s=>(
          <div key={s.id} className="card" onClick={()=>go(s.id)} style={{padding:"14px 16px",cursor:"pointer",transition:"all .18s",borderTop:`2px solid ${s.id==="b1"?"var(--gold)":s.id==="pronouns"?"var(--purple)":"var(--border2)"}`}}
            onMouseEnter={e=>{e.currentTarget.style.borderTopColor="var(--accent)";e.currentTarget.style.transform="translateY(-2px)";}}
            onMouseLeave={e=>{e.currentTarget.style.borderTopColor=s.id==="b1"?"var(--gold)":s.id==="pronouns"?"var(--purple)":"var(--border2)";e.currentTarget.style.transform="translateY(0)";}}>
            <div style={{fontSize:22,marginBottom:8}}>{s.icon}</div>
            <div style={{fontWeight:700,fontSize:13,color:"var(--text)"}}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{fontSize:11,fontWeight:700,color:"var(--muted)",letterSpacing:1,marginBottom:12,textTransform:"uppercase"}}>الأزمنة</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:8,marginBottom:28}}>
        {TENSES.map(t=>(
          <div key={t.id} className="card" onClick={()=>go("table")} style={{padding:"11px 14px",cursor:"pointer",borderRight:`3px solid ${t.color}`,transition:"transform .18s"}}
            onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"} onMouseLeave={e=>e.currentTarget.style.transform="translateY(0)"}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:3}}>
              <span style={{fontSize:12,fontWeight:700,color:t.color}}>{t.name}</span>
              <span className="chip" style={{background:`${t.color}20`,color:t.color}}>{t.ar}</span>
            </div>
            <div style={{fontSize:11,color:"var(--muted)"}}>{t.usage}</div>
          </div>
        ))}
      </div>

      <div style={{fontSize:11,fontWeight:700,color:"var(--muted)",letterSpacing:1,marginBottom:12,textTransform:"uppercase"}}>قائمة الأفعال ({VL.length})</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:6}}>
        {VL.map(v=>{const d=VDB[v];const c=d.t==="i"?"var(--red)":d.g==="-ar"?"var(--green)":d.g==="-er"?"var(--accent2)":"var(--gold)";return(
          <div key={v} className="card" style={{padding:"8px 12px",display:"flex",justifyContent:"space-between",alignItems:"center",gap:6}}>
            <div><div style={{fontFamily:"var(--mono)",fontSize:12,fontWeight:500}}>{v}</div><div style={{fontSize:10,color:"var(--muted)",marginTop:1}}>{d.m}</div></div>
            <span className="chip" style={{background:`${c}18`,color:c,fontSize:9}}>{d.t==="i"?"⚡شاذ":d.g}</span>
          </div>
        );})}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   TABLE
══════════════════════════════════════════════════════════════ */
function TableScreen({ savedSV, savedST, onSave }) {
  const [sv, setSV] = useState(savedSV||"hablar");
  const [st, setST] = useState(savedST||"presente");
  const save = (v, t) => { setSV(v); setST(t); onSave(v, t); };
  const d=VDB[sv]; const t=TID[st]; const forms=d?.[st]||[];
  return (
    <div className="aup" style={{maxWidth:980,margin:"0 auto",padding:"28px 20px"}}>
      <div style={{display:"flex",gap:12,marginBottom:20,flexWrap:"wrap",alignItems:"flex-end"}}>
        <div style={{flex:"1 1 180px"}}>
          <div style={{fontSize:10,fontWeight:700,color:"var(--muted)",marginBottom:4,textTransform:"uppercase",letterSpacing:.5}}>الفعل</div>
          <select className="inp" value={sv} onChange={e=>save(e.target.value,st)} style={{background:"#0c0c16"}}>
            {VL.map(v=><option key={v} value={v}>{v} — {VDB[v].m}</option>)}
          </select>
        </div>
        <div style={{flex:"1 1 180px"}}>
          <div style={{fontSize:10,fontWeight:700,color:"var(--muted)",marginBottom:4,textTransform:"uppercase",letterSpacing:.5}}>الزمن</div>
          <select className="inp" value={st} onChange={e=>save(sv,e.target.value)} style={{background:"#0c0c16"}}>
            {TENSES.map(t=><option key={t.id} value={t.id}>{t.name} — {t.ar}</option>)}
          </select>
        </div>
        <div style={{padding:"8px 14px",background:`${t?.color}15`,border:`1px solid ${t?.color}40`,borderRadius:8,fontSize:12,flexShrink:0}}>
          <span style={{color:t?.color,fontWeight:700}}>{t?.ar}</span>
          <span style={{color:"var(--muted)",marginRight:6}}> · {t?.usage}</span>
        </div>
      </div>

      <div className="card" style={{marginBottom:20,overflow:"hidden"}}>
        <div style={{padding:"11px 16px",background:`${t?.color}0e`,borderBottom:"1px solid var(--border)",display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
          <span style={{fontFamily:"var(--mono)",fontSize:18,fontWeight:600}}>{sv}</span>
          <span style={{color:"var(--muted)",fontSize:14}}>— {d?.m}</span>
          <span className="chip" style={{background:`${t?.color}20`,color:t?.color,marginRight:"auto"}}>{t?.name}</span>
          <span className="chip" style={{background:d?.t==="i"?"rgba(224,85,85,.12)":"rgba(61,170,104,.1)",color:d?.t==="i"?"var(--red)":"var(--green)"}}>{d?.t==="i"?"⚡ شاذ":`${d?.g} منتظم`}</span>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)"}}>
          {PR.map((p,i)=>(
            <div key={p} style={{padding:"14px 16px",borderBottom:i<3?"1px solid var(--border)":undefined,borderLeft:i%3!==0?"1px solid var(--border)":undefined}}>
              <div style={{fontSize:10,color:"var(--muted)",marginBottom:4}}>{p} · {PR_AR[i]}</div>
              <div style={{fontFamily:"var(--mono)",fontSize:18,fontWeight:500,color:t?.color}}>{forms[i]}</div>
            </div>
          ))}
        </div>
        <div style={{padding:"9px 16px",background:"var(--bg2)",borderTop:"1px solid var(--border)",fontSize:11,color:"var(--muted)"}}>
          💡 {t?.markers.join(" · ")}
        </div>
      </div>

      <div style={{fontSize:10,fontWeight:700,color:"var(--muted)",letterSpacing:1,marginBottom:10,textTransform:"uppercase"}}>جميع الأزمنة — {sv}</div>
      <div className="card" style={{overflow:"auto"}}>
        <table style={{width:"100%",borderCollapse:"collapse",minWidth:620,fontSize:11}}>
          <thead><tr style={{background:"var(--bg2)"}}>
            <th style={{padding:"7px 12px",textAlign:"right",color:"var(--muted)",fontWeight:700,borderBottom:"1px solid var(--border)",whiteSpace:"nowrap"}}>الزمن</th>
            {PR.map(p=><th key={p} style={{padding:"7px 9px",color:"var(--muted)",fontWeight:600,borderBottom:"1px solid var(--border)",textAlign:"center",whiteSpace:"nowrap"}}>{p}</th>)}
          </tr></thead>
          <tbody>
            {TENSES.map((tt,i)=>(
              <tr key={tt.id} style={{background:st===tt.id?`${tt.color}08`:i%2===0?"transparent":"rgba(255,255,255,.013)"}}>
                <td style={{padding:"7px 12px",borderBottom:"1px solid var(--border2)",borderRight:`3px solid ${tt.color}`}}>
                  <div style={{fontWeight:700,color:tt.color,fontSize:11}}>{tt.name}</div>
                  <div style={{fontSize:9,color:"var(--muted)"}}>{tt.ar}</div>
                </td>
                {(d[tt.id]||[]).map((f,j)=>(
                  <td key={j} style={{padding:"7px 9px",textAlign:"center",fontFamily:"var(--mono)",fontSize:11,color:st===tt.id?tt.color:"var(--text)",fontWeight:st===tt.id?"700":"400",borderBottom:"1px solid var(--border2)"}}>{f}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   SENTENCES — with persistent index
══════════════════════════════════════════════════════════════ */
function SentencesScreen({ onXP, savedIdx, onSaveIdx }) {
  const [idx, setIdx] = useState(savedIdx || 0);
  const [vals, setVals] = useState({});
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState({});
  const [totalOk, setTotalOk] = useState(0);
  const refs = useRef({});

  const s = SENTENCES[idx % SENTENCES.length];
  const t = TID[s.tense];

  const parts = useMemo(() => {
    const chunks=[]; let bi=0, last=0;
    const rx=/___/g; let m;
    while((m=rx.exec(s.es))!==null){
      if(m.index>last) chunks.push({type:"text",val:s.es.slice(last,m.index)});
      chunks.push({type:"blank",bi}); bi++; last=m.index+3;
    }
    if(last<s.es.length) chunks.push({type:"text",val:s.es.slice(last)});
    return chunks;
  },[s]);

  const check = () => {
    if(checked) return;
    const res={};let ok=0;
    s.answers.forEach((ans,i)=>{ const good=(vals[i]||"").trim().toLowerCase()===ans.toLowerCase(); res[i]=good; if(good)ok++; });
    setResults(res); setChecked(true);
    if(ok===s.answers.length){setTotalOk(v=>v+1);onXP(12);} else if(ok>0) onXP(4);
  };

  const next = () => {
    const ni=(idx+1)%SENTENCES.length; setIdx(ni); onSaveIdx(ni);
    setVals({}); setChecked(false); setResults({});
  };

  return (
    <div className="aup" style={{maxWidth:680,margin:"0 auto",padding:"28px 20px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <div><div style={{fontSize:10,fontWeight:700,color:"var(--muted)",letterSpacing:1,textTransform:"uppercase"}}>جمل ناقصة</div><div style={{fontSize:18,fontFamily:"var(--serif)",fontWeight:600}}>أكمل الفعل الصحيح</div></div>
        <div style={{display:"flex",gap:12}}><span style={{fontSize:12,color:"var(--green)",fontWeight:700}}>✓ {totalOk}</span><span style={{fontSize:12,color:"var(--muted)"}}>{(idx%SENTENCES.length)+1}/{SENTENCES.length}</span></div>
      </div>
      <div style={{display:"flex",gap:3,marginBottom:16}}>
        {SENTENCES.map((_,i)=><div key={i} style={{height:3,flex:1,borderRadius:2,background:i===idx%SENTENCES.length?"var(--accent)":i<idx%SENTENCES.length?"var(--green)":"var(--border2)"}}/>)}
      </div>
      <div style={{marginBottom:14,display:"inline-flex",gap:6,padding:"4px 12px",background:`${t?.color}12`,border:`1px solid ${t?.color}30`,borderRadius:20}}>
        <span style={{fontSize:11,fontWeight:700,color:t?.color}}>{t?.name}</span>
        <span style={{fontSize:11,color:"var(--muted)"}}>·</span>
        <span style={{fontSize:11,color:"var(--muted)"}}>{t?.ar}</span>
      </div>
      <div className="card" style={{padding:"20px 22px",marginBottom:14}}>
        <div style={{fontSize:15,direction:"ltr",lineHeight:2.4,display:"flex",flexWrap:"wrap",alignItems:"center",gap:2}}>
          {parts.map((chunk,ci)=>
            chunk.type==="text"
              ?<span key={ci} style={{fontFamily:"var(--serif)",fontSize:16}}>{chunk.val}</span>
              :<span key={ci} style={{display:"inline-flex",alignItems:"center",gap:3}}>
                <input type="text" value={vals[chunk.bi]||""} onChange={e=>setVals(v=>({...v,[chunk.bi]:e.target.value}))}
                  onKeyDown={e=>e.key==="Enter"&&(s.answers.every((_,i)=>vals[i]?.trim())?check():refs.current[chunk.bi+1]?.focus())}
                  ref={el=>refs.current[chunk.bi]=el} disabled={checked}
                  className={checked&&!results[chunk.bi]?"ashake":""}
                  style={{width:Math.max(80,(vals[chunk.bi]||"").length*9+24),padding:"2px 8px",borderRadius:6,fontSize:14,fontFamily:"var(--mono)",fontWeight:600,textAlign:"center",border:`2px solid ${checked?(results[chunk.bi]?"var(--green)":"var(--red)"):"var(--accent)"}`,background:checked?(results[chunk.bi]?"rgba(61,170,104,.1)":"rgba(224,85,85,.08)"):"rgba(224,122,86,.06)",color:checked?(results[chunk.bi]?"var(--green)":"var(--red)"):"var(--text)",outline:"none"}}
                  placeholder="___"
                />
                {checked&&!results[chunk.bi]&&<span style={{fontFamily:"var(--mono)",fontSize:12,color:"var(--green)",fontWeight:700}}>→{s.answers[chunk.bi]}</span>}
              </span>
          )}
        </div>
        <div style={{marginTop:10,paddingTop:10,borderTop:"1px solid var(--border)",fontSize:12,color:"var(--muted)",fontFamily:"var(--serif)",fontStyle:"italic"}}>{s.ar}</div>
      </div>
      {checked&&(
        <div className="afade card" style={{padding:"10px 16px",marginBottom:12,borderRight:`3px solid ${Object.values(results).every(Boolean)?"var(--green)":"var(--accent)"}`,background:Object.values(results).every(Boolean)?"rgba(61,170,104,.06)":"rgba(224,122,86,.06)"}}>
          <div style={{fontWeight:700,color:Object.values(results).every(Boolean)?"var(--green)":"var(--accent)",fontSize:13}}>{Object.values(results).every(Boolean)?"✓ ممتاز! +12 XP":`الصحيح: ${s.answers.join(" / ")}`}</div>
          <div style={{fontSize:11,color:"var(--muted)",marginTop:3}}>مؤشرات الزمن: <em>{t?.markers.join(" · ")}</em></div>
        </div>
      )}
      <div style={{display:"flex",gap:8}}>
        {!checked&&<button className="btn btn-p" onClick={check} disabled={!s.answers.every((_,i)=>vals[i]?.trim())}>تحقق ✓</button>}
        {checked&&<button className="btn btn-p" onClick={next}>التالية ←</button>}
        <button className="btn btn-g btn-sm" onClick={next}>تخطّى</button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   QUIZ — persistent
══════════════════════════════════════════════════════════════ */
function genMCQ(count=15, fV=null, fT=null) {
  const verbs=fV?.length?fV:VL, tenses=fT?.length?fT:TENSES.map(t=>t.id);
  const qs=[];
  for(let i=0;i<count;i++){
    const v=rnd(verbs),tid=rnd(tenses),vd=VDB[v];
    if(!vd?.[tid]){i--;continue;}
    const pi=Math.floor(Math.random()*6),correct=vd[tid][pi];
    const wp=[...vd[tid].filter((_,j)=>j!==pi)];
    const ov=rnd(verbs.filter(x=>x!==v));
    if(VDB[ov]?.[tid]) VDB[ov][tid].forEach(f=>wp.push(f));
    const opts=sh(wp.filter(f=>f!==correct)).slice(0,3);
    qs.push({v,tid,pron:PR[pi],parAr:PR_AR[pi],pi,correct,opts:sh([correct,...opts]),vm:VDB[v].m});
  }
  return qs;
}

function QuizScreen({ onXP, savedState, onSaveState }) {
  const init = savedState || { phase:"setup", cfg:{count:15,verbs:[],tenses:[]}, qs:[], idx:0, res:[], score:0 };
  const [phase,setPhase]=useState(init.phase==="play"?"play":"setup");
  const [cfg,setCfg]=useState(init.cfg);
  const [qs,setQs]=useState(init.qs);
  const [idx,setIdx]=useState(init.idx||0);
  const [sel,setSel]=useState(null);
  const [done,setDone]=useState(false);
  const [res,setRes]=useState(init.res||[]);
  const [shk,setShk]=useState(0);
  const [tl,setTl]=useState(20);
  const timerRef=useRef(null);

  const persist=(newState)=>onSaveState(newState);

  const start=()=>{
    const newQs=genMCQ(cfg.count,cfg.verbs.length?cfg.verbs:null,cfg.tenses.length?cfg.tenses:null);
    setQs(newQs);setIdx(0);setSel(null);setDone(false);setRes([]);setPhase("play");setTl(20);
    persist({phase:"play",cfg,qs:newQs,idx:0,res:[],score:0});
  };

  useEffect(()=>{
    if(phase!=="play"||done){clearInterval(timerRef.current);return;}
    setTl(20);
    timerRef.current=setInterval(()=>setTl(t=>{if(t<=1){clearInterval(timerRef.current);ans(null);return 0;}return t-1;}),1000);
    return()=>clearInterval(timerRef.current);
  },[phase,idx,done]);

  const ans=useCallback((opt)=>{
    if(done)return; clearInterval(timerRef.current);
    const q=qs[idx]; const ok=opt===q?.correct;
    if(!ok)setShk(k=>k+1);
    setSel(opt);setDone(true);
    const nr=[...res,{...q,chosen:opt,ok}];
    setRes(nr); if(ok)onXP(10);
    persist({phase:"play",cfg,qs,idx,res:nr,score:nr.filter(r=>r.ok).length});
  },[done,idx,qs,onXP,res,cfg]);

  const next=()=>{
    if(idx+1>=qs.length){setPhase("result");persist({phase:"setup",cfg,qs:[],idx:0,res,score:res.filter(r=>r.ok).length});return;}
    const ni=idx+1; setIdx(ni);setSel(null);setDone(false);
    persist({phase:"play",cfg,qs,idx:ni,res,score:res.filter(r=>r.ok).length});
  };
  const toggle=(key,val)=>setCfg(c=>({...c,[key]:c[key].includes(val)?c[key].filter(x=>x!==val):[...c[key],val]}));

  if(phase==="setup") return(
    <div className="aup" style={{maxWidth:680,margin:"0 auto",padding:"28px 20px"}}>
      <div style={{fontSize:10,fontWeight:700,color:"var(--muted)",letterSpacing:1,marginBottom:6,textTransform:"uppercase"}}>اختبار متعدد الخيارات</div>
      <div style={{fontSize:20,fontFamily:"var(--serif)",fontWeight:600,marginBottom:20}}>إعداد الاختبار</div>
      <div className="card" style={{padding:18,marginBottom:12}}>
        <div style={{fontSize:12,fontWeight:700,color:"var(--muted2)",marginBottom:8}}>عدد الأسئلة: <span style={{color:"var(--accent)"}}>{cfg.count}</span></div>
        <input type="range" min={5} max={40} value={cfg.count} onChange={e=>setCfg(c=>({...c,count:+e.target.value}))} style={{accentColor:"var(--accent)",width:"100%"}}/>
      </div>
      <div className="card" style={{padding:18,marginBottom:12}}>
        <div style={{fontSize:12,fontWeight:700,color:"var(--muted2)",marginBottom:10}}>الأزمنة <span style={{fontWeight:400}}>(فارغ = الكل)</span></div>
        <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
          {TENSES.map(t=>{const a=cfg.tenses.includes(t.id);return(<button key={t.id} className={`pill ${a?"on":""}`} onClick={()=>toggle("tenses",t.id)} style={a?{background:t.color,borderColor:t.color}:{}}>{t.ar}</button>);})}
        </div>
      </div>
      <div className="card" style={{padding:18,marginBottom:20}}>
        <div style={{fontSize:12,fontWeight:700,color:"var(--muted2)",marginBottom:10}}>الأفعال <span style={{fontWeight:400}}>(فارغ = الكل)</span></div>
        <div style={{display:"flex",flexWrap:"wrap",gap:5,maxHeight:130,overflowY:"auto"}}>
          {VL.map(v=>{const a=cfg.verbs.includes(v);return(<button key={v} className={`pill ${a?"on":""}`} onClick={()=>toggle("verbs",v)}>{v}</button>);})}
        </div>
      </div>
      <button className="btn btn-p" onClick={start} style={{width:"100%",justifyContent:"center",padding:"13px",fontSize:15}}>ابدأ ({cfg.count} سؤال) ←</button>
    </div>
  );

  if(phase==="result"){
    const ok=res.filter(r=>r.ok).length; const pct=Math.round((ok/res.length)*100);
    const gr=pct>=90?"ممتاز 🏆":pct>=70?"جيد جداً 🎯":pct>=50?"جيد 📈":"تمرّن أكثر 💪";
    const byT={};res.forEach(r=>{if(!byT[r.tid])byT[r.tid]={ok:0,n:0};byT[r.tid].n++;if(r.ok)byT[r.tid].ok++;});
    return(
      <div className="aup" style={{maxWidth:600,margin:"0 auto",padding:"28px 20px"}}>
        <div style={{textAlign:"center",marginBottom:24}}>
          <div style={{fontFamily:"var(--serif)",fontSize:68,fontWeight:300,color:"var(--accent)",lineHeight:1}}>{pct}%</div>
          <div style={{fontSize:18,fontWeight:700,marginTop:4}}>{gr}</div>
          <div style={{fontSize:13,color:"var(--muted)",marginTop:4}}>{ok} / {res.length}</div>
        </div>
        <div style={{marginBottom:20}}>
          {Object.entries(byT).map(([tid,{ok:o,n}])=>{const tt=TID[tid];const p=Math.round((o/n)*100);return(
            <div key={tid} style={{display:"flex",alignItems:"center",gap:10,marginBottom:7}}>
              <div style={{width:100,fontSize:11,color:tt?.color,fontWeight:700,textAlign:"right"}}>{tt?.ar}</div>
              <div style={{flex:1,height:5,background:"var(--border)",borderRadius:3,overflow:"hidden"}}><div style={{height:"100%",background:tt?.color,width:`${p}%`,transition:"width .8s"}}/></div>
              <div style={{width:32,fontSize:11,color:"var(--muted)"}}>{o}/{n}</div>
            </div>
          );})}
        </div>
        <div style={{maxHeight:200,overflowY:"auto",display:"flex",flexDirection:"column",gap:6,marginBottom:18}}>
          {res.filter(r=>!r.ok).map((r,i)=>(
            <div key={i} className="card" style={{padding:"9px 14px",borderRight:`3px solid var(--red)`}}>
              <div style={{fontSize:10,color:"var(--muted)",marginBottom:2}}>{TID[r.tid]?.name} · {r.pron}</div>
              <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
                <span style={{fontFamily:"var(--mono)",fontWeight:600}}>{r.v}</span>
                <span style={{fontSize:11,color:"var(--red)"}}>✗ {r.chosen||"وقت"}</span>
                <span style={{fontSize:11,color:"var(--green)"}}>✓ {r.correct}</span>
              </div>
            </div>
          ))}
        </div>
        <button className="btn btn-p" onClick={()=>setPhase("setup")} style={{width:"100%",justifyContent:"center"}}>اختبار جديد ←</button>
      </div>
    );
  }

  const q=qs[idx]; const t=TID[q.tid]; const score=res.filter(r=>r.ok).length;
  return(
    <div className="aup" style={{maxWidth:600,margin:"0 auto",padding:"28px 20px"}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
        <span style={{fontSize:11,color:"var(--muted)"}}>{idx+1}/{qs.length}</span>
        <span style={{fontSize:11,color:"var(--green)",fontWeight:700}}>✓ {score}</span>
        <span style={{fontSize:11,color:tl<=5?"var(--red)":"var(--muted)",fontWeight:700}}>⏱ {tl}s</span>
      </div>
      <div style={{height:3,background:"var(--border)",borderRadius:2,marginBottom:3,overflow:"hidden"}}><div style={{height:"100%",background:t?.color,width:`${(idx/qs.length)*100}%`,transition:"width .3s"}}/></div>
      <div style={{height:3,background:"var(--border)",borderRadius:2,marginBottom:20,overflow:"hidden"}}><div style={{height:"100%",background:tl>10?"var(--green)":tl>5?"var(--gold)":"var(--red)",width:`${(tl/20)*100}%`,transition:"width 1s linear"}}/></div>
      <div key={idx} className="card apop" style={{padding:"22px",marginBottom:16,textAlign:"center",borderTop:`2px solid ${t?.color}`}}>
        <div style={{display:"flex",gap:6,justifyContent:"center",marginBottom:14,flexWrap:"wrap"}}>
          <span className="chip" style={{background:`${t?.color}20`,color:t?.color}}>{t?.name}</span>
          <span className="chip" style={{background:"var(--card2)",color:"var(--muted2)"}}>{t?.ar}</span>
        </div>
        <div style={{fontFamily:"var(--serif)",fontSize:34,fontWeight:300,marginBottom:4}}>{q.v}</div>
        <div style={{fontSize:13,color:"var(--muted)",marginBottom:14}}>{q.vm}</div>
        <div style={{display:"inline-flex",alignItems:"center",gap:10,padding:"8px 18px",background:"var(--bg2)",borderRadius:10,border:"1px solid var(--border)"}}>
          <span style={{fontFamily:"var(--mono)",fontSize:15,fontWeight:600,color:t?.color}}>{q.pron}</span>
          <span style={{color:"var(--border)"}}>·</span>
          <span style={{fontSize:12,color:"var(--muted)"}}>{q.parAr}</span>
        </div>
      </div>
      <div key={shk} style={{display:"flex",flexDirection:"column",gap:7}}>
        {q.opts.map((opt,i)=>{
          const iC=opt===q.correct,iS=opt===sel;
          let bg="var(--card)",bord="var(--border)",col="var(--text)",cls="";
          if(done){if(iC){bg="rgba(61,170,104,.08)";bord="var(--green)";col="var(--green)";}else if(iS){bg="rgba(224,85,85,.08)";bord="var(--red)";col="var(--red)";cls="ashake";}}
          return(
            <button key={i+shk} className={cls} onClick={()=>ans(opt)} disabled={done}
              style={{padding:"11px 16px",background:bg,border:`1.5px solid ${bord}`,borderRadius:10,color:col,fontSize:14,cursor:done?"default":"pointer",display:"flex",alignItems:"center",gap:10,transition:"all .15s",fontFamily:"var(--mono)",fontWeight:500}}>
              <span style={{width:22,height:22,borderRadius:"50%",background:"var(--bg2)",border:`1px solid ${bord}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,flexShrink:0}}>
                {done?(iC?"✓":iS?"✗":String.fromCharCode(65+i)):String.fromCharCode(65+i)}
              </span>{opt}
            </button>
          );
        })}
      </div>
      {done&&(
        <div className="afade" style={{marginTop:12,textAlign:"center"}}>
          <div style={{fontSize:13,fontWeight:700,color:res[res.length-1]?.ok?"var(--green)":"var(--red)",marginBottom:8}}>{res[res.length-1]?.ok?"✓ صحيح! +10 XP":`✗ الصحيح: ${q.correct}`}</div>
          <button className="btn btn-p" onClick={next}>{idx+1>=qs.length?"النتائج":"التالي ←"}</button>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   CARDS — persistent
══════════════════════════════════════════════════════════════ */
function CardsScreen({ onXP, savedCI, savedFT, onSave }) {
  const all=useMemo(()=>{const c=[];VL.forEach(v=>TENSES.forEach(t=>{if(VDB[v][t.id])c.push({v,tid:t.id});}));return sh(c);},[]);
  const [ci,setCi]=useState(savedCI||0);
  const [fl,setFl]=useState(false);
  const [ft,setFt]=useState(savedFT||"all");
  const filtered=ft==="all"?all:all.filter(c=>c.tid===ft);
  const card=filtered[ci%Math.max(filtered.length,1)];
  const vd=card?VDB[card.v]:null; const t=card?TID[card.tid]:null;
  const next=knew=>{if(knew)onXP(5);setFl(false);const ni=(ci+1)%filtered.length;setTimeout(()=>{setCi(ni);onSave(ni,ft);},180);};
  if(!card)return null;
  return(
    <div className="aup" style={{maxWidth:560,margin:"0 auto",padding:"28px 20px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
        <div><div style={{fontSize:10,fontWeight:700,color:"var(--muted)",letterSpacing:1,textTransform:"uppercase"}}>بطاقات التعلم</div></div>
        <span style={{fontSize:11,color:"var(--muted)"}}>{(ci%filtered.length)+1}/{filtered.length}</span>
      </div>
      <div style={{display:"flex",gap:5,marginBottom:18,flexWrap:"wrap"}}>
        <button className={`pill ${ft==="all"?"on":""}`} onClick={()=>{setFt("all");setCi(0);setFl(false);onSave(0,"all");}}>الكل</button>
        {TENSES.map(tt=>(<button key={tt.id} className={`pill ${ft===tt.id?"on":""}`} onClick={()=>{setFt(tt.id);setCi(0);setFl(false);onSave(0,tt.id);}} style={ft===tt.id?{background:tt.color,borderColor:tt.color}:{}}>{tt.ar}</button>))}
      </div>
      <div onClick={()=>setFl(f=>!f)} style={{cursor:"pointer",perspective:1200,marginBottom:18,height:250}}>
        <div style={{position:"relative",height:"100%",transformStyle:"preserve-3d",transition:"transform .5s cubic-bezier(.4,0,.2,1)",transform:fl?"rotateY(180deg)":"rotateY(0)"}}>
          <div className="card" style={{position:"absolute",inset:0,backfaceVisibility:"hidden",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:24,borderTop:`3px solid ${t?.color}`}}>
            <span className="chip" style={{background:`${t?.color}20`,color:t?.color,marginBottom:14}}>{t?.name} · {t?.ar}</span>
            <div style={{fontFamily:"var(--mono)",fontSize:40,fontWeight:500,color:"var(--text)",marginBottom:6}}>{card.v}</div>
            <div style={{fontSize:14,color:"var(--muted)"}}>{vd?.m}</div>
            <div style={{fontSize:10,color:"var(--border)",marginTop:14}}>انقر ↻</div>
          </div>
          <div className="card" style={{position:"absolute",inset:0,backfaceVisibility:"hidden",transform:"rotateY(180deg)",padding:18,borderTop:`3px solid ${t?.color}`,overflow:"auto"}}>
            <div style={{fontSize:11,fontWeight:700,color:t?.color,marginBottom:12}}>{t?.name} — {card.v}</div>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <tbody>{PR.map((p,i)=>(
                <tr key={p} style={{borderBottom:"1px solid var(--border)"}}>
                  <td style={{padding:"5px 10px",fontSize:11,color:"var(--muted)"}}>{p} · {PR_AR[i]}</td>
                  <td style={{padding:"5px 10px",fontFamily:"var(--mono)",fontSize:13,fontWeight:500,color:t?.color}}>{vd?.[card.tid]?.[i]}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </div>
      {fl?(
        <div className="afade" style={{display:"flex",gap:10}}>
          <button className="btn btn-g" onClick={()=>next(false)} style={{flex:1,justifyContent:"center",borderColor:"var(--red)",color:"var(--red)"}}>لم أعرف</button>
          <button className="btn" onClick={()=>next(true)} style={{flex:1,justifyContent:"center",background:"var(--green)",color:"#fff",border:"none"}}>عرفت! +5 XP</button>
        </div>
      ):<div style={{textAlign:"center",fontSize:11,color:"var(--muted)"}}>انقر البطاقة لرؤية التصريف</div>}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   FILL — persistent
══════════════════════════════════════════════════════════════ */
function FillScreen({ onXP, savedIdx, onSaveIdx }) {
  const [qs]=useState(()=>{
    const items=[];
    VL.forEach(v=>TENSES.forEach(t=>PR.forEach((pron,pi)=>{
      const f=VDB[v]?.[t.id]?.[pi];if(!f)return;
      items.push({v,tid:t.id,pron,parAr:PR_AR[pi],pi,ans:f,mk:rnd(t.markers),vm:VDB[v].m});
    })));
    return sh(items).slice(0,120);
  });
  const [i,setI]=useState(savedIdx||0);const [inp,setInp]=useState("");const [st,setSt]=useState(null);
  const [hint,setHint]=useState(false);const [ok,setOk]=useState(0);
  const ref=useRef(null);
  useEffect(()=>ref.current?.focus(),[i]);
  const q=qs[i]; const t=TID[q.tid];
  const chk=()=>{if(!inp.trim()||st)return;const good=inp.trim().toLowerCase()===q.ans.toLowerCase();setSt(good?"ok":"ng");if(good){setOk(v=>v+1);onXP(8);}};
  const next=()=>{const ni=(i+1)%qs.length;setI(ni);onSaveIdx(ni);setInp("");setSt(null);setHint(false);};
  return(
    <div className="aup" style={{maxWidth:600,margin:"0 auto",padding:"28px 20px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
        <div><div style={{fontSize:10,fontWeight:700,color:"var(--muted)",letterSpacing:1,textTransform:"uppercase"}}>أكمل الفراغ</div><div style={{fontSize:18,fontFamily:"var(--serif)",fontWeight:600}}>اكتب التصريف الصحيح</div></div>
        <div style={{display:"flex",gap:10}}><span style={{fontSize:11,color:"var(--green)",fontWeight:700}}>✓ {ok}</span><span style={{fontSize:11,color:"var(--muted)"}}>{i+1}/{qs.length}</span></div>
      </div>
      <div className="card apop" key={i} style={{padding:"20px 22px",marginBottom:14,borderTop:`3px solid ${t?.color}`}}>
        <div style={{display:"flex",gap:6,marginBottom:12,flexWrap:"wrap",alignItems:"center"}}>
          <span className="chip" style={{background:`${t?.color}20`,color:t?.color}}>{t?.name}</span>
          <span className="chip" style={{background:"var(--card2)",color:"var(--muted2)"}}>{t?.ar}</span>
          <span style={{fontSize:10,color:"var(--muted)",marginRight:"auto"}}>🕐 <em>{q.mk}</em></span>
        </div>
        <div style={{textAlign:"center",padding:"8px 0"}}>
          <div style={{fontFamily:"var(--mono)",fontSize:32,fontWeight:500,marginBottom:4}}>{q.v}</div>
          <div style={{fontSize:12,color:"var(--muted)",marginBottom:12}}>{q.vm}</div>
          <div style={{display:"inline-flex",alignItems:"center",gap:10,padding:"9px 18px",background:"var(--bg2)",borderRadius:10,border:"1px solid var(--border)"}}>
            <span style={{fontFamily:"var(--mono)",fontSize:15,fontWeight:600,color:t?.color}}>{q.pron}</span>
            <span style={{color:"var(--border)"}}>·</span>
            <span style={{fontSize:11,color:"var(--muted)"}}>{q.parAr}</span>
            <span style={{color:"var(--border)"}}>→</span>
            <span style={{fontFamily:"var(--mono)",fontSize:15,fontWeight:700,color:st?(st==="ok"?"var(--green)":"var(--red)"):"var(--muted)"}}>{st?q.ans:"?"}</span>
          </div>
        </div>
        {hint&&!st&&<div style={{marginTop:12,padding:"7px 12px",background:"rgba(212,164,76,.08)",border:"1px solid rgba(212,164,76,.2)",borderRadius:8,fontSize:12,color:"var(--gold)",textAlign:"center"}}>💡 {q.ans.slice(0,Math.ceil(q.ans.length/2))}{"_".repeat(q.ans.length-Math.ceil(q.ans.length/2))}</div>}
      </div>
      {!st&&(
        <div style={{display:"flex",gap:8,marginBottom:8}}>
          <input ref={ref} className="inp" type="text" value={inp} onChange={e=>setInp(e.target.value)} onKeyDown={e=>e.key==="Enter"&&chk()} placeholder="اكتب التصريف..." style={{fontFamily:"var(--mono)",fontSize:14}}/>
          <button className="btn btn-p" onClick={chk}>تحقق</button>
        </div>
      )}
      {!st&&<button className="btn btn-g btn-xs" onClick={()=>setHint(true)}>💡 تلميح</button>}
      {st&&(
        <div className="afade">
          <div className="card" style={{padding:"10px 16px",marginBottom:10,borderRight:`3px solid ${st==="ok"?"var(--green)":"var(--red)"}`}}>
            <div style={{fontWeight:700,color:st==="ok"?"var(--green)":"var(--red)",fontSize:13,marginBottom:8}}>{st==="ok"?"✓ ممتاز! +8 XP":`✗ الصحيح: ${q.ans}`}</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:5}}>
              {PR.map((p,j)=>(
                <div key={p} style={{padding:"5px 8px",background:j===q.pi?`${t?.color}12`:"var(--bg2)",border:`1px solid ${j===q.pi?t?.color:"var(--border)"}`,borderRadius:6}}>
                  <div style={{fontSize:9,color:"var(--muted)"}}>{p}</div>
                  <div style={{fontFamily:"var(--mono)",fontSize:11,fontWeight:j===q.pi?700:400,color:j===q.pi?t?.color:"var(--text)"}}>{VDB[q.v]?.[q.tid]?.[j]}</div>
                </div>
              ))}
            </div>
          </div>
          <button className="btn btn-p" onClick={next}>التالي ←</button>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   B1 EXERCISES (إسبانية 6)
══════════════════════════════════════════════════════════════ */
function B1Screen({ onXP, savedIdx, onSaveIdx }) {
  const [idx,setIdx]=useState(savedIdx||0);
  const [vals,setVals]=useState({});
  const [sel,setSel]=useState(null);
  const [checked,setChecked]=useState(false);
  const [results,setResults]=useState({});
  const [totalOk,setTotalOk]=useState(0);
  const [showHint,setShowHint]=useState(false);

  const ex=B1_EXERCISES[idx%B1_EXERCISES.length];

  const parseFill=(sentence)=>{
    const chunks=[]; let bi=0, last=0; const rx=/___/g; let m;
    while((m=rx.exec(sentence))!==null){if(m.index>last)chunks.push({type:"text",val:sentence.slice(last,m.index)});chunks.push({type:"blank",bi});bi++;last=m.index+3;}
    if(last<sentence.length)chunks.push({type:"text",val:sentence.slice(last)});
    return chunks;
  };

  const check=()=>{
    if(checked)return;
    if(ex.type==="select"){
      const ok=sel===ex.answer;
      setResults({0:ok}); setChecked(true);
      if(ok){setTotalOk(v=>v+1);onXP(15);} 
    } else {
      const res={};let ok=0;
      ex.answers.forEach((ans,i)=>{const good=(vals[i]||"").trim().toLowerCase()===ans.toLowerCase();res[i]=good;if(good)ok++;});
      setResults(res);setChecked(true);
      if(ok===ex.answers.length){setTotalOk(v=>v+1);onXP(15);}else if(ok>0)onXP(5);
    }
  };

  const next=()=>{const ni=(idx+1)%B1_EXERCISES.length;setIdx(ni);onSaveIdx(ni);setVals({});setSel(null);setChecked(false);setResults({});setShowHint(false);};

  const allReady=ex.type==="select"?sel!==null:(ex.answers||[]).every((_,i)=>vals[i]?.trim());

  return(
    <div className="aup" style={{maxWidth:700,margin:"0 auto",padding:"28px 20px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
        <div>
          <div style={{fontSize:10,fontWeight:700,letterSpacing:1,textTransform:"uppercase",color:"var(--gold)"}}>إسبانية ٦ — تمارين المستوى B1</div>
          <div style={{fontSize:18,fontFamily:"var(--serif)",fontWeight:600}}>تمارين متقدمة</div>
        </div>
        <div style={{display:"flex",gap:12}}><span style={{fontSize:12,color:"var(--green)",fontWeight:700}}>✓ {totalOk}</span><span style={{fontSize:12,color:"var(--muted)"}}>{(idx%B1_EXERCISES.length)+1}/{B1_EXERCISES.length}</span></div>
      </div>
      <div style={{display:"flex",gap:4,marginBottom:16}}>{B1_EXERCISES.map((_,i)=><div key={i} style={{height:3,flex:1,borderRadius:2,background:i===idx%B1_EXERCISES.length?"var(--gold)":i<idx%B1_EXERCISES.length?"var(--green)":"var(--border2)"}}/>)}</div>

      <div style={{marginBottom:14,padding:"5px 14px",background:"rgba(212,164,76,.1)",border:"1px solid rgba(212,164,76,.3)",borderRadius:20,display:"inline-flex",alignItems:"center",gap:6}}>
        <span style={{fontSize:11,fontWeight:700,color:"var(--gold)"}}>📚 {ex.instruction}</span>
      </div>

      <div className="card" style={{padding:"20px 22px",marginBottom:14,borderTop:"2px solid var(--gold)"}}>
        {ex.type==="fill"?(
          <div style={{fontSize:15,direction:"ltr",lineHeight:2.5,display:"flex",flexWrap:"wrap",alignItems:"center",gap:2}}>
            {parseFill(ex.sentence).map((chunk,ci)=>
              chunk.type==="text"
                ?<span key={ci} style={{fontFamily:"var(--serif)",fontSize:16}}>{chunk.val}</span>
                :<span key={ci} style={{display:"inline-flex",alignItems:"center",gap:3}}>
                  <input type="text" value={vals[chunk.bi]||""} onChange={e=>setVals(v=>({...v,[chunk.bi]:e.target.value}))}
                    disabled={checked}
                    style={{width:Math.max(90,(vals[chunk.bi]||"").length*9+26),padding:"2px 8px",borderRadius:6,fontSize:13,fontFamily:"var(--mono)",fontWeight:600,textAlign:"center",border:`2px solid ${checked?(results[chunk.bi]?"var(--green)":"var(--red)"):"var(--gold)"}`,background:checked?(results[chunk.bi]?"rgba(61,170,104,.1)":"rgba(224,85,85,.08)"):"rgba(212,164,76,.06)",color:checked?(results[chunk.bi]?"var(--green)":"var(--red)"):"var(--text)",outline:"none"}}
                    placeholder="___"/>
                  {checked&&!results[chunk.bi]&&<span style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--green)",fontWeight:700}}>→{ex.answers[chunk.bi]}</span>}
                </span>
            )}
          </div>
        ):(
          <div>
            <div style={{fontFamily:"var(--serif)",fontSize:16,direction:"ltr",marginBottom:16,lineHeight:1.8}}>{ex.sentence}</div>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {ex.options.map((opt,i)=>{
                const iC=opt===ex.answer,iS=opt===sel;
                let bg="var(--card2)",bord="var(--border2)",col="var(--text)";
                if(checked){if(iC){bg="rgba(61,170,104,.1)";bord="var(--green)";col="var(--green)";}else if(iS){bg="rgba(224,85,85,.08)";bord="var(--red)";col="var(--red)";}}
                else if(iS){bg="rgba(212,164,76,.08)";bord="var(--gold)";}
                return(
                  <button key={i} onClick={()=>!checked&&setSel(opt)} disabled={checked}
                    style={{padding:"10px 16px",background:bg,border:`1.5px solid ${bord}`,borderRadius:9,color:col,fontSize:14,cursor:checked?"default":"pointer",textAlign:"left",fontFamily:"var(--mono)",transition:"all .15s",display:"flex",alignItems:"center",gap:10}}>
                    <span style={{width:20,height:20,borderRadius:"50%",background:"var(--bg2)",border:`1px solid ${bord}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,flexShrink:0}}>{checked?(iC?"✓":iS?"✗":String.fromCharCode(65+i)):String.fromCharCode(65+i)}</span>
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <div style={{marginTop:12,paddingTop:10,borderTop:"1px solid var(--border)",fontSize:12,color:"var(--muted)",fontFamily:"var(--serif)",fontStyle:"italic"}}>{ex.ar}</div>
      </div>

      {showHint&&!checked&&<div style={{marginBottom:12,padding:"9px 14px",background:"rgba(212,164,76,.07)",border:"1px solid rgba(212,164,76,.2)",borderRadius:8,fontSize:12,color:"var(--gold)"}}>💡 {ex.hint}</div>}

      {checked&&(
        <div className="afade card" style={{padding:"10px 16px",marginBottom:12,borderRight:`3px solid ${Object.values(results).every(Boolean)?"var(--green)":"var(--accent)"}`,background:Object.values(results).every(Boolean)?"rgba(61,170,104,.06)":"rgba(224,122,86,.05)"}}>
          <div style={{fontWeight:700,color:Object.values(results).every(Boolean)?"var(--green)":"var(--accent)",fontSize:13}}>{Object.values(results).every(Boolean)?"✓ ممتاز! +15 XP":`الصحيح: ${ex.type==="select"?ex.answer:(ex.answers||[]).join(" / ")}`}</div>
          <div style={{fontSize:11,color:"var(--muted)",marginTop:3}}>{ex.hint}</div>
        </div>
      )}

      <div style={{display:"flex",gap:8}}>
        {!checked&&<button className="btn btn-p" onClick={check} disabled={!allReady}>تحقق ✓</button>}
        {checked&&<button className="btn btn-p" onClick={next}>التالية ←</button>}
        {!checked&&<button className="btn btn-g btn-sm" onClick={()=>setShowHint(true)}>💡 تلميح</button>}
        <button className="btn btn-g btn-sm" onClick={next}>تخطّى</button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   PRONOUNS — subraya los pronombres (persistent)
══════════════════════════════════════════════════════════════ */
function PronounsScreen({ onXP, savedIdx, onSaveIdx }) {
  const [idx,setIdx]=useState(savedIdx||0);
  const [highlighted,setHighlighted]=useState(new Set());
  const [checked,setChecked]=useState(false);
  const [totalOk,setTotalOk]=useState(0);

  const ex=PRONOUN_SENTENCES[idx%PRONOUN_SENTENCES.length];
  const words=ex.sentence.split(/(\s+|(?=[¿?!.,])|(?<=[¿?!.,]))/);

  const typeInfo={sujeto:{label:"ضمير الفاعل",color:"var(--accent2)"},complemento:{label:"ضمير المفعول",color:"var(--accent)"},reflexivo:{label:"ضمير انعكاسي",color:"var(--purple)"}};
  const ti=typeInfo[ex.type];

  const toggleWord=(w)=>{
    if(checked)return;
    const clean=w.replace(/[¿?!.,]/g,"");
    if(!clean.trim())return;
    setHighlighted(h=>{const n=new Set(h);n.has(clean)?n.delete(clean):n.add(clean);return n;});
  };

  const check=()=>{
    if(checked)return;
    const hlArr=[...highlighted];
    const allCorrect=ex.pronouns.every(p=>hlArr.some(h=>h.toLowerCase()===p.toLowerCase()));
    const noExtra=hlArr.every(h=>ex.pronouns.some(p=>p.toLowerCase()===h.toLowerCase()));
    setChecked(true);
    if(allCorrect&&noExtra){setTotalOk(v=>v+1);onXP(12);}
    else onXP(3);
  };

  const next=()=>{const ni=(idx+1)%PRONOUN_SENTENCES.length;setIdx(ni);onSaveIdx(ni);setHighlighted(new Set());setChecked(false);};

  const getWordClass=(w)=>{
    const clean=w.replace(/[¿?!.,]/g,"");
    if(!checked){return highlighted.has(clean)?"highlighted":"";}
    const isHighlighted=highlighted.has(clean)||[...highlighted].some(h=>h.toLowerCase()===clean.toLowerCase());
    const isCorrect=ex.pronouns.some(p=>p.toLowerCase()===clean.toLowerCase());
    if(isCorrect&&isHighlighted)return"correct-hl";
    if(isCorrect&&!isHighlighted)return"correct-hl";
    if(!isCorrect&&isHighlighted)return"wrong-hl";
    return"";
  };

  return(
    <div className="aup" style={{maxWidth:680,margin:"0 auto",padding:"28px 20px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
        <div>
          <div style={{fontSize:10,fontWeight:700,letterSpacing:1,textTransform:"uppercase",color:"var(--purple)"}}>تمرين الضمائر</div>
          <div style={{fontSize:18,fontFamily:"var(--serif)",fontWeight:600}}>Subraya los pronombres</div>
        </div>
        <div style={{display:"flex",gap:12}}><span style={{fontSize:12,color:"var(--green)",fontWeight:700}}>✓ {totalOk}</span><span style={{fontSize:12,color:"var(--muted)"}}>{(idx%PRONOUN_SENTENCES.length)+1}/{PRONOUN_SENTENCES.length}</span></div>
      </div>
      <div style={{display:"flex",gap:4,marginBottom:16}}>{PRONOUN_SENTENCES.map((_,i)=><div key={i} style={{height:3,flex:1,borderRadius:2,background:i===idx%PRONOUN_SENTENCES.length?"var(--purple)":i<idx%PRONOUN_SENTENCES.length?"var(--green)":"var(--border2)"}}/>)}</div>

      {/* Theory reminder */}
      <div className="card2" style={{padding:"12px 16px",marginBottom:16,borderRight:`3px solid ${ti.color}`}}>
        <div style={{fontSize:11,fontWeight:700,color:ti.color,marginBottom:6}}>📌 {ti.label}</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,fontSize:11}}>
          <div><div style={{color:"var(--accent2)",fontWeight:700,marginBottom:3}}>Sujeto</div><div style={{color:"var(--muted)",lineHeight:1.6}}>yo · tú · él<br/>nosotros · vosotros · ellos</div></div>
          <div><div style={{color:"var(--accent)",fontWeight:700,marginBottom:3}}>Complemento</div><div style={{color:"var(--muted)",lineHeight:1.6}}>me · te · lo/la<br/>nos · os · los/les</div></div>
          <div><div style={{color:"var(--purple)",fontWeight:700,marginBottom:3}}>Reflexivo</div><div style={{color:"var(--muted)",lineHeight:1.6}}>me · te · se<br/>nos · os · se</div></div>
        </div>
      </div>

      <div className="card" style={{padding:"20px 22px",marginBottom:14,borderTop:`2px solid ${ti.color}`}}>
        <div style={{fontSize:11,color:ti.color,fontWeight:700,marginBottom:10}}>انقر على الضمير في الجملة:</div>
        <div style={{fontSize:18,direction:"ltr",lineHeight:2,display:"flex",flexWrap:"wrap",gap:0,alignItems:"center"}}>
          {words.map((w,i)=>{
            const clean=w.replace(/[¿?!.,]/g,"");
            const hasContent=clean.trim().length>0;
            const cls=hasContent?getWordClass(clean):"";
            return(
              <span key={i} className={hasContent?`word-span ${cls}`:""} onClick={()=>hasContent&&toggleWord(w)}
                style={{cursor:hasContent&&!checked?"pointer":"default",fontFamily:"var(--serif)",fontSize:17,whiteSpace:"pre"}}>
                {w}
              </span>
            );
          })}
        </div>
        <div style={{marginTop:12,paddingTop:10,borderTop:"1px solid var(--border)",fontSize:12,color:"var(--muted)",fontFamily:"var(--serif)",fontStyle:"italic"}}>{ex.ar}</div>
      </div>

      {!checked&&highlighted.size>0&&(
        <div style={{marginBottom:10,fontSize:11,color:"var(--muted)"}}>
          اخترت: {[...highlighted].map(h=><span key={h} style={{fontFamily:"var(--mono)",background:"rgba(224,122,86,.15)",color:"var(--accent)",padding:"1px 6px",borderRadius:4,marginRight:4}}>{h}</span>)}
        </div>
      )}

      {checked&&(
        <div className="afade card" style={{padding:"12px 16px",marginBottom:12,borderRight:`3px solid ${PRONOUN_SENTENCES[idx%PRONOUN_SENTENCES.length].pronouns.every(p=>[...highlighted].some(h=>h.toLowerCase()===p.toLowerCase()))?"var(--green)":"var(--accent)"}`}}>
          <div style={{fontWeight:700,fontSize:13,marginBottom:6,color:ex.pronouns.every(p=>[...highlighted].some(h=>h.toLowerCase()===p.toLowerCase()))?"var(--green)":"var(--accent)"}}>
            {ex.pronouns.every(p=>[...highlighted].some(h=>h.toLowerCase()===p.toLowerCase()))?"✓ ممتاز! +12 XP":`الضمائر الصحيحة: ${ex.pronouns.join(" + ")}`}
          </div>
          <div style={{display:"flex",gap:6,flexWrap:"wrap",alignItems:"center"}}>
            <span style={{fontSize:11,color:"var(--muted)"}}>النوع:</span>
            <span className="chip" style={{background:`${ti.color}20`,color:ti.color}}>{ti.label}</span>
            {ex.pronouns.map(p=><span key={p} className="chip" style={{background:"rgba(61,170,104,.12)",color:"var(--green)",fontFamily:"var(--mono)"}}>{p}</span>)}
          </div>
        </div>
      )}

      <div style={{display:"flex",gap:8}}>
        {!checked&&<button className="btn btn-p" onClick={check} disabled={highlighted.size===0}>تحقق ✓</button>}
        {checked&&<button className="btn btn-p" onClick={next}>التالية ←</button>}
        <button className="btn btn-g btn-sm" onClick={next}>تخطّى</button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   ROOT APP — full persistent state
══════════════════════════════════════════════════════════════ */
export default function App() {
  useFont();
  useEffect(() => { injectCSS(); }, []);

  const [appState, setAppState] = useState(() => {
    const saved = loadState();
    return {
      screen:   saved.screen   || "home",
      xp:       saved.xp       || 0,
      correct:  saved.correct  || 0,
      streak:   saved.streak   || 1,
      tableSV:  saved.tableSV  || "hablar",
      tableST:  saved.tableST  || "presente",
      sentIdx:  saved.sentIdx  || 0,
      fillIdx:  saved.fillIdx  || 0,
      cardCI:   saved.cardCI   || 0,
      cardFT:   saved.cardFT   || "all",
      quizSt:   saved.quizSt   || null,
      b1Idx:    saved.b1Idx    || 0,
      pronIdx:  saved.pronIdx  || 0,
    };
  });

  const update = (patch) => setAppState(prev => {
    const next = { ...prev, ...patch };
    saveState(next);
    return next;
  });

  const go = (screen) => update({ screen });
  const addXP = useCallback((n) => update({ xp: appState.xp + n, correct: appState.correct + (n >= 8 ? 1 : 0) }), [appState.xp, appState.correct]);

  return (
    <div style={{ minHeight:"100vh", background:"var(--bg)", color:"var(--text)" }}>
      <Nav active={appState.screen} go={go} xp={appState.xp} />
      <main style={{ paddingBottom:60 }}>
        {appState.screen==="home"      && <Home go={go} xp={appState.xp} correct={appState.correct} streak={appState.streak} />}
        {appState.screen==="table"     && <TableScreen savedSV={appState.tableSV} savedST={appState.tableST} onSave={(sv,st)=>update({tableSV:sv,tableST:st})} />}
        {appState.screen==="sentences" && <SentencesScreen onXP={addXP} savedIdx={appState.sentIdx} onSaveIdx={(i)=>update({sentIdx:i})} />}
        {appState.screen==="quiz"      && <QuizScreen onXP={addXP} savedState={appState.quizSt} onSaveState={(s)=>update({quizSt:s})} />}
        {appState.screen==="cards"     && <CardsScreen onXP={addXP} savedCI={appState.cardCI} savedFT={appState.cardFT} onSave={(ci,ft)=>update({cardCI:ci,cardFT:ft})} />}
        {appState.screen==="fill"      && <FillScreen onXP={addXP} savedIdx={appState.fillIdx} onSaveIdx={(i)=>update({fillIdx:i})} />}
        {appState.screen==="b1"        && <B1Screen onXP={addXP} savedIdx={appState.b1Idx} onSaveIdx={(i)=>update({b1Idx:i})} />}
        {appState.screen==="pronouns"  && <PronounsScreen onXP={addXP} savedIdx={appState.pronIdx} onSaveIdx={(i)=>update({pronIdx:i})} />}
      </main>
    </div>
  );
}