/*:
 * @target MZ
 * @plugindesc v0.2.2 防詐大學｜學習行為紀錄（雲端測試版）
 * @author LearningLog
 * @param version
 * @text 遊戲版本
 * @type string
 * @default dev-0.2
 *
 * @param endpoint
 * @text Apps Script 網頁應用程式網址
 * @type string
 * @default
 * @param classCode
 * @text 測試班級代碼
 * @type string
 * @default
 * @param interval
 * @text 自動上傳秒數（0=停用）
 * @type number
 * @min 0
 * @default 30
 * @param hotkey
 * @text 資料管理快捷鍵（例如 F8，空白停用）
 * @type string
 * @default F8
 *
 * @command start
 * @text 開始新遊玩紀錄
 * @desc 正常遊戲只在確認學號後執行一次。
 * @arg studentId
 * @text 學號（直接指定）
 * @type string
 * @default A000000000
 * @arg studentVariable
 * @text 學號變數（0=使用上方文字）
 * @type variable
 * @default 0
 *
 * @command requestStudentId
 * @text 輸入學號
 * @desc 開啟文字輸入框，驗證格式後將學號存入變數。
 * @arg studentVariable
 * @text 學號變數
 * @type variable
 * @default 34
 *
 * @command level
 * @text 設定目前關卡
 * @arg level
 * @text 關卡編號
 * @type number
 * @min 1
 * @max 13
 * @default 1
 *
 * @command log
 * @text 記錄學習行為
 * @desc AD/RD 請使用「記錄決策」；提示真正呈現時才記 HU。
 * @arg code
 * @text 行為編碼
 * @type select
 * @option EX 場景探索與互動
 * @value EX
 * @option IV 查看情境資訊
 * @value IV
 * @option CI 線索檢視
 * @value CI
 * @option VE 進行查證
 * @value VE
 * @option HU 接收學習提示
 * @value HU
 * @option FV 查看學習回饋
 * @value FV
 * @option KR 主動複習
 * @value KR
 * @default IV
 * @arg detail
 * @text 具體行為內容
 * @type string
 * @default
 * @arg trigger
 * @text 觸發方式
 * @type select
 * @option 玩家主動操作
 * @value player
 * @option 系統呈現／強制操作
 * @value system
 * @default player
 *
 * @command decision
 * @text 記錄決策
 * @desc 每次作答只呼叫一次。重試前先使用「開始重試」。
 * @arg code
 * @text 決策類型
 * @type select
 * @option AD 適當決策
 * @value AD
 * @option RD 風險決策
 * @value RD
 * @default AD
 * @arg choice
 * @text 原始選項代號
 * @type string
 * @default A
 * @arg detail
 * @text 選項文字／內容
 * @type string
 * @default
 * @arg score
 * @text 原始得分（未指定則留空）
 * @type string
 * @default
 * @arg trigger
 * @text 觸發方式
 * @type select
 * @option 玩家主動操作
 * @value player
 * @option 系統判定
 * @value system
 * @default player
 *
 * @command auxDecision
 * @text 記錄室友協助決策
 * @arg result
 * @text 室友結果
 * @type select
 * @option 未提醒
 * @value 0
 * @option 提醒
 * @value 1
 * @option 陪同查證
 * @value 2
 * @default 0
 * @arg detail
 * @text 選項文字／內容
 * @type string
 * @default
 *
 * @command retry
 * @text 開始重試
 * @desc 同一關前次已有決策才可進入下一次作答；不清除已接收提示。
 *
 * @command export
 * @text 匯出本機紀錄 ZIP
 * @desc 下載本次紀錄；未開始新遊玩時可匯出上一次本機紀錄。
 *
 * @command upload
 * @text 上傳待同步資料
 * @command check
 * @text 開啟資料管理面板
 * @command endLevel
 * @text 完成目前關卡並上傳
 * @command finish
 * @text 結束遊戲並檢查上傳
 * @arg score
 * @text 遊戲總分（空白=未提供）
 * @type string
 * @default
 * @arg balance
 * @text 剩餘生活費（空白=未提供）
 * @type string
 * @default
 * @arg scoreVariable
 * @text 總分變數（0=手填）
 * @type variable
 * @default 0
 * @arg balanceVariable
 * @text 生活費變數（0=手填）
 * @type variable
 * @default 0
 * @command money
 * @text 記錄資金變動
 * @arg kind
 * @text 資金類別
 * @type select
 * @option 受騙損失
 * @value loss
 * @option 父母援助
 * @value parents
 * @option 餐廳工讀
 * @value restaurant
 * @option 圖書館工讀
 * @value library
 * @option 任務獎勵
 * @value reward
 * @option 投資小額出金
 * @value withdrawal
 * @default loss
 * @arg amount
 * @text 實際變動金額（損失填負值）
 * @type string
 * @default 0
 * @arg amountVariable
 * @text 實際變動金額變數（0=手填）
 * @type variable
 * @default 0
 * @arg requestedVariable
 * @text 原定金額變數（0=不附加）
 * @type variable
 * @default 0
 * @arg detail
 * @text 備註
 * @type string
 * @default
 * @help
 * 測試版：請搭配同版 Code.gs 與安裝說明。正式研究前須實測。
 * 不變更原遊戲分數、金錢或倒數；事件中須自行埋設指令。
 * 本機保存所有紀錄；快捷鍵或地圖空閒時的資料管理按鈕開啟面板。標題可補傳上次本機資料；不支援遊戲讀檔續接。
 * 正式學號格式為 A 加 9 位數字。開發測試插件僅在本機隔離模式接受 TESTDBG_ 編號。
 */
(() => {
 'use strict';
 const name='LearningLog', p=PluginManager.parameters(name), version=String(p.version||'dev-0.2'), endpoint=String(p.endpoint||'').trim(), classCode=String(p.classCode||'').trim();
 const prefix='AntiScam.LearningLog.v2.', codes=new Set(['EX','IV','CI','VE','HU','AD','RD','FV','KR']);
 const columns=['event_id','student_id','session_id','version','sequence','timestamp','level','attempt','kind','code','detail','trigger','hint_seen','verification_type','first_verification_type','choice','score','amount','money_kind','balance'];
 let session=null, currentLevel=0, busy=false, pendingFull=new Set(), panel=null, status='尚未檢查', verified=null, storageOK=true;
 const id=()=>typeof crypto!=='undefined' && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2);
 const fail=m=>{throw Error(m);};
 const clone=x=>JSON.parse(JSON.stringify(x));
 function save(){if(!session)return;try{localStorage.setItem(prefix+session.session_id,JSON.stringify(session));localStorage.setItem(prefix+'last',session.session_id);storageOK=true;}catch(e){storageOK=false;status='本機寫入失敗，請立即下載備份';console.error(e);}render();}
 function last(){if(session)return session;const k=localStorage.getItem(prefix+'last');if(!k)fail('尚無紀錄');return JSON.parse(localStorage.getItem(prefix+k));}
 function normalizeStudentId(student){return String(student??'').trim().toUpperCase();}
 function isStudentId(student){return /^A[0-9]{9}$/.test(student);}
 function start(student){const raw=String(student??'').trim(), sid=version==='debug-local-v1'&&!endpoint&&!classCode&&/^TESTDBG_[A-Za-z0-9_]+$/.test(raw)?raw:normalizeStudentId(raw);if(!isStudentId(sid)&&!(version==='debug-local-v1'&&!endpoint&&!classCode&&/^TESTDBG_[A-Za-z0-9_]+$/.test(sid)))fail('學號須為 A 開頭加 9 位數字');session={student_id:sid,session_id:id(),version,started_at:new Date().toISOString(),levels:{},events:[],acked:[],completed:[]};currentLevel=0;verified=null;status='新遊玩';save();append('start');return session.session_id;}
 function selfAssessment(phase,value){
  if(!session||!['pre','post'].includes(phase)||![1,2,3,4].includes(Number(value)))fail('自評格式錯誤');
  if(session.events.some(r=>r.kind==='self_assessment'&&r.detail===phase))return;
  append('self_assessment',{detail:phase,choice:['','非常可能','有可能','應該不會','絕對不會'][Number(value)],score:'',trigger:'player'});
  void sync(false);
 }
 function state(){if(!session||!currentLevel)fail('先開始紀錄並設定關卡');return session.levels[currentLevel];}
 function level(n){if(!session)fail('先開始新遊玩');n=Number(n);if(!Number.isInteger(n)||n<1||n>13)fail('關卡需為1–13');currentLevel=n;session.levels[n] ||= {attempt:1,hintSeen:false,decided:false,firstVerification:''};save();}
 function append(kind,fields={}){if(!session)fail('先開始新遊玩');const s=session.levels[currentLevel],seq=session.events.length+1;
 const r={event_id:session.session_id+':'+seq,student_id:session.student_id,session_id:session.session_id,version:session.version,sequence:seq,timestamp:new Date().toISOString(),level:currentLevel,attempt:s?.attempt||0,kind,code:'',detail:'',trigger:'system',hint_seen:s?.hintSeen||false,verification_type:'',first_verification_type:s?.firstVerification||'',choice:'',score:'',amount:'',money_kind:'',balance:'',...fields};session.events.push(r);verified=null;save();return clone(r);}
 function log(code,detail='',trigger='player'){const s=state();if(!codes.has(code)||['AD','RD'].includes(code))fail('行為編碼錯誤，決策請用專用指令');if(!['player','system'].includes(trigger))fail('觸發方式錯誤');if(code==='HU')s.hintSeen=true;let v='';if(code==='VE'){v=trigger==='system'?'system':s.hintSeen?'hint_after':'self_initiated';if(trigger==='player'&&!s.firstVerification)s.firstVerification=v;}return append('behavior',{code,detail:String(detail),trigger,verification_type:v});}
 function num(x){if(String(x??'').trim()==='')return '';const n=Number(x);if(!Number.isFinite(n))fail('數值格式錯誤');return n;}
 function decision(code,choice,detail='',score='',trigger='player'){const s=state();if(!['AD','RD'].includes(code)||!['player','system'].includes(trigger)||!String(choice||'').trim())fail('決策參數錯誤');if(s.decided)fail('本次已作答，重試前請先使用開始重試');score=num(score);s.decided=true;return append('behavior',{code,choice:String(choice),detail:String(detail),score,trigger});}
 function auxDecision(j,detail){const s=state();if(currentLevel!==11||s.attempt!==1||s.auxDecided||![0,1,2].includes(j))fail('室友決策已記錄或不適用');s.auxDecided=true;return append('behavior',{code:j===0?'RD':'AD',choice:'ROOM_'+String.fromCharCode(65+j),detail:'phase=roommate; result='+j+'; '+detail,score:'',trigger:'player'});}
 function retry(){const s=state();if(!s.decided)fail('尚未作答');s.attempt++;s.decided=false;append('retry');}
 function money(kind,amount,detail=''){state();amount=num(amount);if(!['loss','parents','restaurant','library','reward','withdrawal'].includes(kind)||amount===''||(kind==='loss'?amount>0:amount<0))fail('資金類別或正負值錯誤');return append('money',{money_kind:kind,amount,detail:String(detail),balance:typeof $gameVariables!=='undefined'?$gameVariables.value(2):''});}
 function endLevel(){state();if(!session.completed.includes(currentLevel)){session.completed.push(currentLevel);append('level_end');}void sync(false);}
 function finish(score='',balance=''){if(!session)fail('尚無遊玩');if(!session.events.some(r=>r.kind==='finish'))append('finish',{score:num(score),balance:num(balance)});show();void sync(true);}
 async function request(records){if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)||!classCode)fail('請設定 /exec 網址與班級代碼');const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),25000);try{const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({classCode,records}),redirect:'follow',credentials:'omit',signal:ctrl.signal});if(!res.ok)fail('HTTP '+res.status);const out=await res.json();if(!out.ok||!Array.isArray(out.ack))fail(out.error||'雲端未確認');return {ack:new Set(out.ack),number:out.sessionNumber};}finally{clearTimeout(timer);}}
 function storeSession(d){
  try{localStorage.setItem(prefix+d.session_id,JSON.stringify(d));storageOK=true;}
  catch(e){storageOK=false;status='本機寫入失敗，請立即下載備份';console.error(e);}
 }
 function pendingSessions(){
  const list=[];
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i);
   if(!k||!k.startsWith(prefix)||k===prefix+'last')continue;
   try{const d=JSON.parse(localStorage.getItem(k));if(d&&Array.isArray(d.events)&&Array.isArray(d.acked)&&d.events.length>d.acked.length)list.push(d);}catch(e){}
  }
  return list;
 }
 async function sync(full=false, older=false, requested=null){
  if(!endpoint||!classCode){status='尚未連線至雲端，請下載 ZIP 備份';render();return;}
  let target;
  try{target=requested?(session?.session_id===requested?session:JSON.parse(localStorage.getItem(prefix+requested))):older?null:last();}catch(e){}
  if(!requested&&!target)target=pendingSessions()[0];
  if(busy){if(full&&target)pendingFull.add(target.session_id);return;}
  if(!target){status='沒有待補傳的紀錄';render();return;}
  if(session&&target.session_id===session.session_id)target=session;
  busy=true;verified=null;status=full?'正在核對學習紀錄…':'正在同步…';render();
  const snapshot=target.events.slice(), prior=new Set(target.acked), confirmed=new Set();
  try{
   const rows=full?snapshot:snapshot.filter(r=>!prior.has(r.event_id));
   for(let i=0;i<rows.length;i+=80){
    const batch=rows.slice(i,i+80), out=await request(batch);
    if(Number.isInteger(out.number)&&out.number>0)target.session_number=out.number;
    for(const r of batch){if(!out.ack.has(r.event_id))fail('雲端未確認 '+r.event_id);prior.add(r.event_id);confirmed.add(r.event_id);}
    target.acked=[...prior];storeSession(target);
   }
   if(full&&confirmed.size===snapshot.length&&target.events.length===snapshot.length){verified={sessionId:target.session_id,count:snapshot.length};status=target.session_id===last().session_id?'雲端核對成功（'+snapshot.length+' 筆）':'先前遊玩資料核對成功';}
   else status=target.events.length===prior.size?'待傳資料已成功儲存':'有新增資料，待下次同步';
  }catch(e){status='尚未確認完整上傳：'+e.message+'；可補傳或下載備份';console.warn('[LearningLog]',e);}
  finally{busy=false;storeSession(target);render();if(pendingFull.size){const next=pendingFull.values().next().value;pendingFull.delete(next);void sync(true,true,next);}}
 }
 async function syncPending(){
  if(busy)return;
  const pending=pendingSessions();
  for(const d of pending){
   // Current scene is never switched while older records are uploaded.
   if(session&&d.session_id===session.session_id){await sync(false);continue;}
   await sync(false,true,d.session_id);
  }
 }
 function cell(v){let s=String(v??'');if(typeof v==='string'&&/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
 function csv(rows){return '\uFEFF'+[columns.join(','),...rows.map(r=>columns.map(k=>cell(r[k])).join(','))].join('\r\n');}
 function sequences(d){return [...new Set(d.events.map(r=>r.level).filter(Boolean))].map(l=>l+': '+d.events.filter(r=>r.level===l&&r.code).map(r=>r.code).join(' ')).join('\n');}
 // ZIP STORE (no compression), UTF-8; no external libraries.
 function zip(files){const enc=new TextEncoder(),parts=[],central=[];let off=0,cs=0;function crc(a){let c=0xffffffff;for(const b of a){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}function header(n){const a=new Uint8Array(n),v=new DataView(a.buffer);return [a,(o,x)=>v.setUint16(o,x,true),(o,x)=>v.setUint32(o,x,true)];}for(const [filename,text] of Object.entries(files)){const f=enc.encode(filename),a=enc.encode(text),c=crc(a),[h,w,d]=header(30),[z,x,y]=header(46);d(0,0x04034b50);w(4,20);w(6,2048);w(12,33);d(14,c);d(18,a.length);d(22,a.length);w(26,f.length);y(0,0x02014b50);x(4,20);x(6,20);x(8,2048);x(14,33);y(16,c);y(20,a.length);y(24,a.length);x(28,f.length);y(42,off);parts.push(h,f,a);central.push(z,f);off+=h.length+f.length+a.length;cs+=z.length+f.length;}const [e,w,d]=header(22);d(0,0x06054b50);w(8,Object.keys(files).length);w(10,Object.keys(files).length);d(12,cs);d(16,off);return new Blob([...parts,...central,e],{type:'application/zip'});}
 function backup(){const d=last(),r=d.events,blob=zip({'behavior_log.csv':csv(r.filter(x=>x.code)),'decision_log.csv':csv(r.filter(x=>['AD','RD'].includes(x.code))),'financial_log.csv':csv(r.filter(x=>x.kind==='money')),'game_result.csv':csv(r.filter(x=>x.kind==='finish')),'self_assessment.csv':csv(r.filter(x=>x.kind==='self_assessment')),'behavior_sequence.txt':sequences(d),'raw_data.json':JSON.stringify(d,null,2),'upload_status.json':JSON.stringify({acked:d.acked,verified:verified,local:r.length,status},null,2)});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=d.student_id+'_'+(d.session_number?'第'+String(d.session_number).padStart(2,'0')+'次':'待確認_'+d.session_id)+'_學習歷程.zip';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);return blob;}

 // UI only: no change to event IDs, CSV columns, upload payload or study scoring.
 let entry=null, closeGuard=0, studentDialog=null;
 function clearGameInput(){
  if(typeof Input!=='undefined')Input.clear();
  if(typeof TouchInput!=='undefined')TouchInput.clear();
 }
 function stopGameEvents(el){
  // MZ listens for mouse/touch on document; keep controls out of the game input.
  for(const type of ['pointerdown','pointerup','pointermove','mousedown','mouseup','mousemove','touchstart','touchmove','touchend','touchcancel','wheel','click','contextmenu','keydown','keyup']){
   el.addEventListener(type,e=>e.stopPropagation());
  }
 }
 // Student ID entry is a DOM form so desktop and mobile use their normal keyboard.
 function requestStudentId(interpreter, variableId){
  if(studentDialog)fail('學號輸入視窗已開啟');
  const variable=Number(variableId);
  if(!Number.isInteger(variable)||variable<1||variable>=$dataSystem.variables.length)fail('學號變數設定錯誤');
  clearGameInput();if(entry)entry.style.display='none';
  const root=document.createElement('div');root.id='as-student-id';
  root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','as-student-title');
  root.style.cssText='position:fixed;top:0;left:0;right:auto;bottom:auto;width:100vw;height:100vh;margin:0;z-index:100000;box-sizing:border-box;background:rgba(32,28,24,.68);display:flex;flex-direction:column;overflow:auto;overscroll-behavior:contain;padding:14px;padding:max(14px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));font:16px/1.5 "PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif;color:#594438;touch-action:pan-y;';
  stopGameEvents(root);
  const form=document.createElement('form');form.style.cssText='box-sizing:border-box;width:100%;max-width:420px;min-width:0;flex:0 0 auto;margin:auto;background:#fffaf2;border:2px solid #a58b75;border-radius:16px;padding:clamp(14px,3vw,24px);box-shadow:0 12px 36px #0005;display:grid;gap:10px;';
  form.noValidate=true;
  const h=document.createElement('h2');h.id='as-student-title';h.textContent='請輸入你的學號';h.style.cssText='margin:0;text-align:center;font-size:22px;color:#315c49;';
  const desc=document.createElement('p');desc.textContent='學號將用於記錄本次遊戲的學習歷程。';desc.style.margin='0';
  const label=document.createElement('label');label.htmlFor='as-student-input';label.textContent='學號（A 開頭＋9 位數字）';label.style.fontWeight='bold';
  const input=document.createElement('input');input.id='as-student-input';input.type='text';input.name='student_id';input.autocomplete='off';input.autocapitalize='characters';input.spellcheck=false;input.setAttribute('autocorrect','off');input.setAttribute('enterkeyhint','next');input.setAttribute('inputmode','text');input.setAttribute('aria-describedby','as-student-error');
  input.placeholder='A + 9 位數字';input.style.cssText='box-sizing:border-box;width:100%;min-height:48px;padding:10px 12px;border:2px solid #a58b75;border-radius:8px;background:#fff;color:#242d28;font:600 20px/1.3 sans-serif;user-select:text;-webkit-user-select:text;touch-action:manipulation;';
  const previous=normalizeStudentId($gameVariables.value(variable));if(isStudentId(previous))input.value=previous;
  const err=document.createElement('div');err.id='as-student-error';err.setAttribute('aria-live','polite');err.style.cssText='min-height:1.5em;color:#a52e2e;font-size:14px;';
  const button=document.createElement('button');button.type='submit';button.textContent='下一步：確認學號';button.style.cssText='box-sizing:border-box;min-height:46px;background:#38644e;color:#fffaf2;border:1px solid #31513d;border-radius:8px;font:700 17px/1.3 inherit;font-family:inherit;font-size:17px;font-weight:700;cursor:pointer;touch-action:manipulation;';
  // Desktop/NW.js: use the full layout viewport, not visualViewport (which can
  // lag behind window resize). On mobile follow the visible rectangle when the
  // on-screen keyboard opens. Set BOTH dimensions explicitly on every resize.
  const mobile=typeof Utils!=='undefined'&&Utils.isMobileDevice();
  const viewport=mobile?window.visualViewport:null;
  let fitFrame=0;
  function fit(){
   const w=window.innerWidth||document.documentElement.clientWidth;
   const h=window.innerHeight||document.documentElement.clientHeight;
   const v=viewport&&viewport.width>0&&viewport.height>0?viewport:null;
   const x=v?Math.max(0,Math.min(v.offsetLeft,w-1)):0;
   const y=v?Math.max(0,Math.min(v.offsetTop,h-1)):0;
   root.style.left=x+'px';root.style.top=y+'px';
   root.style.width=Math.max(1,v?Math.min(v.width,w-x):w)+'px';
   root.style.height=Math.max(1,v?Math.min(v.height,h-y):h)+'px';
  }
  function scheduleFit(){fit();if(fitFrame)cancelAnimationFrame(fitFrame);fitFrame=requestAnimationFrame(()=>{fitFrame=0;if(studentDialog===root)fit();});}
  function close(){if(studentDialog!==root)return;window.removeEventListener('resize',scheduleFit);window.removeEventListener('orientationchange',scheduleFit);if(viewport){viewport.removeEventListener('resize',scheduleFit);viewport.removeEventListener('scroll',scheduleFit);}if(fitFrame)cancelAnimationFrame(fitFrame);input.blur();root.remove();studentDialog=null;clearGameInput();closeGuard=2;}
  form.addEventListener('submit',e=>{e.preventDefault();if(studentDialog!==root)return;const sid=normalizeStudentId(input.value);input.value=sid;if(!isStudentId(sid)){err.textContent='學號格式不正確，請輸入 A 開頭加 9 位數字。';input.setAttribute('aria-invalid','true');input.focus();return;} $gameVariables.setValue(variable,sid);close();});
  input.addEventListener('input',()=>{err.textContent='';input.removeAttribute('aria-invalid');});
  form.append(h,desc,label,input,err,button);root.appendChild(form);studentDialog=root;document.body.appendChild(root);window.addEventListener('resize',scheduleFit);window.addEventListener('orientationchange',scheduleFit);if(viewport){viewport.addEventListener('resize',scheduleFit);viewport.addEventListener('scroll',scheduleFit);}scheduleFit();
  interpreter.setWaitMode('asStudentId');
  // Desktop gets keyboard focus. On mobile, tapping the field opens the keyboard.
  if(!mobile)input.focus({preventScroll:true});
 }
 function hasLocal(){
  try { const d=last();return !!(d&&Array.isArray(d.events)); }catch(e){return false;}
 }
 function manualAllowed(){
  const s=SceneManager._scene;
  if(!s||!s.isStarted()||!s.isActive()||SceneManager.isSceneChanging()||s.isFading())return false;
  if(s instanceof Scene_Title)return hasLocal();
  if(!(s instanceof Scene_Map)||!session)return false;
  return !$gameMap.isEventRunning()&&!$gameMessage.isBusy()&&!$gameTimer.isWorking()&&!$gamePlayer.isTransferring()
    &&!s._scbOverlay&&!s._antiPhone&&!s._antiCard&&!s._scbInputGuard
    &&!(window.AntiScam?.hudTheme?.blocked(s));
 }
 function installStyles(){
  if(document.getElementById('as-log-mobile-style'))return;
  const style=document.createElement('style');style.id='as-log-mobile-style';
  style.textContent=`
   #as-log-panel{position:fixed;inset:0;z-index:99999;background:#101827f5;color:#fff;box-sizing:border-box;display:flex;overflow:auto;overscroll-behavior:contain;padding:12px;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));font:16px/1.45 "PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif;touch-action:pan-y;}
   #as-log-panel .as-log-dialog{margin:auto;width:min(100%,760px);box-sizing:border-box;background:#202c3c;border:1px solid #62748b;border-radius:12px;padding:14px;display:grid;gap:10px;}
   #as-log-panel h2{font-size:clamp(18px,3.5vw,24px);line-height:1.3;margin:0;text-align:center;}
   #as-log-panel .as-log-grid{display:grid;gap:10px;min-width:0;}
   #as-log-panel pre{font:inherit;white-space:pre-wrap;overflow-wrap:anywhere;margin:0;min-width:0;padding:10px;border-radius:8px;background:#111b29;}
   #as-log-panel .as-log-actions{display:grid;gap:8px;align-content:start;min-width:0;}
   #as-log-panel button,#as-log-entry{box-sizing:border-box;min-height:44px;border:1px solid #a4b5ca;border-radius:7px;background:#edf1f6;color:#172331;font:600 16px/1.3 "PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif;padding:8px 12px;touch-action:manipulation;cursor:pointer;white-space:normal;}
   #as-log-panel button:first-child{background:#41658a;color:#fff;}
   #as-log-panel button:disabled{opacity:.55;cursor:default;}
   #as-log-panel .as-log-note{font-size:13px;line-height:1.4;color:#c7d4e3;margin:0;overflow-wrap:anywhere;}
   #as-log-entry{position:fixed;z-index:20;background:#fffaf2;color:#705846;border:1.5px solid #a58b75;border-radius:6px;box-shadow:0 1px 3px #52392833;font-weight:700;display:none;max-width:none;min-height:0;padding:0 4px;white-space:nowrap;line-height:1.1;}
   @media (orientation:landscape) and (min-width:560px){
    #as-log-panel .as-log-grid{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);}
   }
   @media (max-height:400px){#as-log-panel .as-log-dialog{padding:10px;gap:6px;}#as-log-panel .as-log-actions{gap:5px;}#as-log-panel pre{font-size:14px;}}
  `;
  document.head.appendChild(style);
 }
 function updateEntry(){
  if(!entry){
   installStyles();entry=document.createElement('button');entry.type='button';entry.id='as-log-entry';
   entry.setAttribute('aria-label','開啟學習歷程資料管理');stopGameEvents(entry);
   entry.onclick=()=>{if(manualAllowed())show();};
   document.body.appendChild(entry);
  }
  const canvas=Graphics._canvas;
  const allowed=!panel&&!studentDialog&&canvas&&manualAllowed();
  if(!allowed){entry.style.display='none';return;}
  const r=canvas.getBoundingClientRect();
  entry.style.display='block';
  entry.textContent='⚙';entry.title='學習資料管理';
  // Anchor to the actual scaled game canvas, not to the logical 816×624 coordinates.
  const scale=r.width/Math.max(1,Graphics.width);
  const title=SceneManager._scene instanceof Scene_Title;
  const inset=Math.max(6,Math.round(12*scale));
  entry.style.width=Math.max(24,Math.round(36*scale))+'px';
  entry.style.height=Math.max(24,Math.round(36*scale))+'px';
  entry.style.fontSize=Math.max(15,Math.round(24*scale))+'px';
  entry.style.right=Math.max(0,Math.round(window.innerWidth-r.right+inset))+'px';
  entry.style.bottom=Math.max(0,Math.round(window.innerHeight-r.bottom+inset))+'px';
 }
 function render(){
  if(!panel)return;let d;try{d=last();}catch{}
  panel.querySelector('pre').textContent=d?`${isStudentId(d.student_id)?'學號':'研究編號'}：${d.student_id}\n遊玩次數：${d.session_number?'第 '+String(d.session_number).padStart(2,'0')+' 次':'待雲端確認'}\n遊玩狀態：${d.completed.length===13&&d.events.some(r=>r.kind==='finish')?'完整通關':'尚未完成'}\n本機紀錄：${d.events.length} 筆\n後端確認筆數：${d.acked.length} 筆\n本次完整核對：${verified?.sessionId===d.session_id&&verified.count===d.events.length?'通過（後端回覆）':'未確認'}\n待上傳：${d.events.length-d.acked.length} 筆\n完成關卡：${d.completed.length}/13\n本機儲存：${storageOK?'正常':'失敗，請立即匯出'}\n${status}`:'尚無遊玩資料';
  for(const b of panel.querySelectorAll('button[data-sync]'))b.disabled=busy||!d;
  panel.querySelector('button[data-backup]').disabled=!d;
  const c=panel.querySelector('button[data-close]');c.disabled=false;c.textContent=busy?'關閉（繼續同步）':'關閉';
 }
 function closePanel(){
  if(!panel)return;
  panel.remove();panel=null;clearGameInput();closeGuard=2;
 }
 function show(){
  if(panel){render();return;}
  installStyles();clearGameInput();if(entry)entry.style.display='none';
  panel=document.createElement('div');panel.id='as-log-panel';
  panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','as-log-title');stopGameEvents(panel);
  const dialog=document.createElement('div');dialog.className='as-log-dialog';
  const h=document.createElement('h2');h.id='as-log-title';h.textContent='學習歷程資料管理';
  const grid=document.createElement('div');grid.className='as-log-grid';
  const pre=document.createElement('pre');pre.setAttribute('aria-live','polite');
  const actions=document.createElement('div');actions.className='as-log-actions';
  function btn(label,fn,kind){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset[kind]='1';b.onclick=()=>{try{fn();}catch(e){status=e.message;render();}};actions.appendChild(b);}
  btn('逐筆核對並補傳全部資料',()=>sync(true),'sync');
  btn('補傳待同步資料',()=>sync(false),'sync');
  btn('補傳先前遊玩資料',()=>syncPending(),'sync');
  btn('下載 ZIP 備份',backup,'backup');
  btn('關閉',closePanel,'close');
  const note=document.createElement('p');note.className='as-log-note';
  note.textContent=SceneManager._scene instanceof Scene_Title?'上次本機資料可補傳或備份，但不能恢復遊戲進度。請由研究者操作。':'本面板供資料檢查、補傳與備份使用。同步時可關閉視窗繼續遊戲，請勿關閉遊戲程式或網頁。確認筆數以後端回覆為準。';
  grid.append(pre,actions);dialog.append(h,grid,note);panel.appendChild(dialog);document.body.appendChild(panel);
  panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closePanel();}});
  render();
 }
 // Freeze the whole scene while the modal is open, including all map plugins/timers.
 // Event commands that open the final panel retain their existing interpreter wait mode.
 const _updateScene=SceneManager.updateScene;
 SceneManager.updateScene=function(){
  if(panel||studentDialog){if(entry)entry.style.display='none';return;}
  if(closeGuard>0){closeGuard--;clearGameInput();return;}
  _updateScene.apply(this,arguments);updateEntry();
 };
 const cmd=(n,fn)=>PluginManager.registerCommand(name,n,function(a){try{fn.call(this,a);}catch(e){status=e.message;console.error('[LearningLog]',e);if(typeof alert==='function')alert('LearningLog: '+e.message);}});
 const arg=(a,key,vkey)=>Number(a[vkey])>0?$gameVariables.value(Number(a[vkey])):a[key];
 cmd('requestStudentId',function(a){requestStudentId(this,a.studentVariable);});cmd('start',a=>start(arg(a,'studentId','studentVariable')));cmd('level',a=>level(a.level));cmd('log',a=>log(a.code,a.detail,a.trigger||'player'));cmd('decision',a=>decision(a.code,a.choice,a.detail,a.score,a.trigger||'player'));cmd('auxDecision',a=>auxDecision(Number(a.result),a.detail));cmd('retry',retry);cmd('export',backup);cmd('upload',()=>sync(false));cmd('check',function(){show();this.setWaitMode('asLogPanel');});cmd('endLevel',endLevel);cmd('finish',function(a){finish(arg(a,'score','scoreVariable'),arg(a,'balance','balanceVariable'));this.setWaitMode('asLogPanel');});cmd('money',a=>money(a.kind,arg(a,'amount','amountVariable'),String(a.detail||'')+(Number(a.requestedVariable)>0?'; requested='+$gameVariables.value(Number(a.requestedVariable)):'')));
 const _wait=Game_Interpreter.prototype.updateWaitMode;
 Game_Interpreter.prototype.updateWaitMode=function(){if(this._waitMode==='asStudentId'){if(studentDialog)return true;this._waitMode='';clearGameInput();return false;}if(this._waitMode==='asLogPanel'){if(panel)return true;this._waitMode='';Input.clear();TouchInput.clear();return false;}return _wait.apply(this,arguments);};
 const key=String(p.hotkey??'F8');document.addEventListener('keydown',e=>{if(!studentDialog&&key&&e.key===key&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();if(panel||manualAllowed())show();}},true);
 const interval=Number(p.interval??30);if(interval>0&&endpoint&&classCode)setInterval(()=>{if(!busy)void syncPending();},Math.max(10,interval)*1000);
 window.addEventListener('online',()=>{if(!busy)void syncPending();});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!busy)void syncPending();});
 window.LearningLog=Object.freeze({start,selfAssessment,level,log,decision,auxDecision,retry,money,endLevel,finish,sync,show,backup,panelOpen:()=>!!panel,data:()=>clone(last()),csv:()=>csv(last().events),zip});
})();
