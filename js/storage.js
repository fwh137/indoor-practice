// Local persistence, IDs, original storage format, IndexedDB.
function read(k,fallback){if(k in memory)return memory[k];try{const a=localStorage.getItem(PREFIX+k);if(a!==null){memory[k]=JSON.parse(a);return memory[k]}}catch(e){}return fallback}
function write(k,v){if(IDS.has(k))return writeAnswer(k,v);memory[k]=v;try{localStorage.setItem(PREFIX+k,JSON.stringify(v));$('save').textContent='已儲存在此裝置';$('save').classList.remove('error');return true}catch(e){$('save').textContent='儲存失敗：請備份';$('save').classList.add('error');return false}}
// Local storage and GitHub sync, version 2. Never serialize the credential.
const API='https://api.github.com/repos/fwh137/indoor-practice', BRANCH='data', IDS=new Set(questions.map(q=>q.id));
const records=new Map(), conflicts=new Map(), persistErrors=new Set(), persistPending=new Set();
let db=null, ready=false, busy=false, queued=false, lastSync=0, token='', authBlocked=false, retryAt=0, lastPut=0, syncTimeout=null, localSeq=0;
try{token=sessionStorage.getItem('indoor-github-session')||''}catch(e){}
function validDoc(d){return !!d&&Array.isArray(d.pages)&&d.pages.length>0&&['','done','review'].includes(d.mark)&&d.pages.every(p=>['lines','grid','blank'].includes(p.kind)&&Array.isArray(p.strokes)&&p.strokes.every(s=>['pen','eraser'].includes(s.tool)&&['#172334','#2256b5','#b53131'].includes(s.color)&&[1.7,3,5].includes(s.width)&&Array.isArray(s.points)&&s.points.every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite))))}
const clone=v=>JSON.parse(JSON.stringify(v));
function localStatus(){const n=persistErrors.size;$('save').textContent=n?'本機儲存失敗，請備份':persistPending.size?'本機儲存中…':'已儲存在此裝置';$('save').classList.toggle('error',!!n)}
function store(r){const snapshot=clone(r), seq=++localSeq; r.persistSeq=seq; persistPending.add(r.id); localStatus();
 const done=ok=>{if(records.get(r.id)?.persistSeq!==seq)return;persistPending.delete(r.id);if(ok)persistErrors.delete(r.id);else persistErrors.add(r.id);localStatus()};
 if(db){try{const tx=db.transaction('answers','readwrite');tx.objectStore('answers').put(snapshot);tx.oncomplete=()=>done(true);tx.onabort=tx.onerror=()=>done(false)}catch(e){done(false)}}else{try{localStorage.setItem(PREFIX+'v2:'+r.id,JSON.stringify(snapshot));done(true)}catch(e){done(false)}}}
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open('indoor12600-v2',1);req.onupgradeneeded=()=>req.result.createObjectStore('answers',{keyPath:'id'});req.onsuccess=()=>resolve(req.result);req.onerror=req.onblocked=()=>reject(new Error('IndexedDB unavailable'))})}
async function initLocal(){let all=[];try{db=await openDB();all=await new Promise((resolve,reject)=>{const q=db.transaction('answers').objectStore('answers').getAll();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}catch(e){db=null}
 for(const r of all)if(IDS.has(r.id)&&validDoc(r.value)){records.set(r.id,r);memory[r.id]=r.value}
 for(const id of IDS){if(records.has(id))continue;let r=null;try{const v=localStorage.getItem(PREFIX+'v2:'+id);if(v)r=JSON.parse(v);if(!r||!validDoc(r.value)){const old=localStorage.getItem(PREFIX+id);const d=old&&JSON.parse(old);r=validDoc(d)?{id,value:d,base:null,dirty:true,rev:1}:null}}catch(e){}if(r&&validDoc(r.value)){records.set(id,r);memory[id]=r.value;store(r)}}
 ready=true;switchTo(114,'A',1);$('appMain').inert=false;localStatus();cloudStatus();if(token)syncAll();}
function writeAnswer(id,d){let r=records.get(id);if(!r)r={id,value:d,base:null,dirty:true,rev:0};r.value=d;r.dirty=true;r.rev++;records.set(id,r);memory[id]=d;store(r);cloudStatus();return true}
