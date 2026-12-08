/*:
 * @target MZ
 * @plugindesc v1.0 防詐大學｜F7 開發測試跳關（試玩專用、研究資料隔離）
 * @author OpenAI
 * @help
 * 安裝在插件列表最上方，必須在 AntiScamKit、LearningLog 之前。
 * 僅 RPG Maker MZ 編輯器試玩模式有效。標題畫面或地圖空閒時按 F7。
 * 每次跳關均建立新的測試遊戲，清除當前進度，不覆蓋原存檔。
 * 試玩期間停用 LearningLog / AntiScamKit 雲端回傳，LearningLog
 * 本機測試資料改用獨立前綴；匯出檔以 TEST 開頭。
 * 跳關後禁止存檔及自動存檔。被跳過的關卡不發卡、不計分。
 * 正式部署前建議關閉此插件。不能取代全流程或雲端正式測試。
 */
(() => {
    'use strict';
    if (!Utils.isOptionValid('test')) return;
    const NAME = 'ScamDebug';
    const enabled = $plugins.filter(p => p.status).map(p => p.name);
    const idx = enabled.indexOf(NAME);
    if (idx < 0 || ['LearningLog','AntiScamKit'].some(n => enabled.includes(n) && enabled.indexOf(n) < idx)) {
        throw new Error('ScamDebug 必須放在 LearningLog、AntiScamKit 之前。請調整插件順序後重新試玩。');
    }
    // These two plugins read their endpoint once, when their script executes.
    const oldParams = PluginManager.parameters;
    PluginManager.parameters = function(name) {
        const p = oldParams.call(this, name);
        return ['learninglog','antiscamkit'].includes(String(name).toLowerCase())
            ? Object.assign({}, p, {endpoint:'', classCode:'', ...(String(name).toLowerCase()==='learninglog'?{version:'debug-local-v1'}:{})}) : p;
    };
    // Restrict the storage redirect to the actual v3 LearningLog key prefix.
    const prefix='AntiScam.LearningLog.v2.', debugPrefix='AntiScam.ScamDebug.local.v1.';
    const keyFor = k => typeof k === 'string' && k.startsWith(prefix) ? debugPrefix+k.slice(prefix.length) : k;
    for (const method of ['getItem','setItem','removeItem']) {
        const original=Storage.prototype[method];
        Storage.prototype[method]=function(key,...args){return original.call(this,keyFor(key),...args);};
    }
    const testId=()=> 'TESTDBG_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7);
    const register=PluginManager.registerCommand;
    PluginManager.registerCommand=function(plugin, command, fn){
        if(plugin==='LearningLog'&&command==='start') {
            const orig=fn;
            fn=function(args){return orig.call(this,Object.assign({},args,{studentId:testId(),studentVariable:'0'}));};
        }
        return register.call(this,plugin,command,fn);
    };
    const stages=[null,['演唱會讓票',6,9],['租屋訂金',3,6],['二手書買家',8,10],['學雜費通知',2,10],['影城來電',6,10],['包裹簡訊',5,10],['社團辦公室',7,10],['家庭代工',7,9],['銀行來電',4,7],['學長的投資群',7,9],['Ethan借錢',6,9],['海外高薪打工',4,5],['刑事局來電',5,9]];
    const pad=n=>String(n).padStart(2,'0');
    const mapFor=n=>($dataMapInfos||[]).find(m=>m&&new RegExp('^'+pad(n)+'[-－–—_｜\\s]').test(m.name));
    let panel=null, pending=false, suppressUntilRelease=false, nextJump=null;
    function idle(){
        const s=SceneManager._scene;
        if(!s||!s.isActive()||SceneManager.isSceneChanging()||s.isBusy()||window.LearningLog?.panelOpen?.())return false;
        if(s instanceof Scene_Title)return true;
        return s instanceof Scene_Map && !$gameMap.isEventRunning() && !$gameMessage.isBusy() && !$gamePlayer.isTransferring() && !$gamePlayer.isMoving() && !$gameTimer.isWorking() && !s._scbOverlay && !s._antiCard && !s._antiPhone;
    }
    function clear(){Input.clear();TouchInput.clear();}
    function close(){if(panel)panel.remove();panel=null;clear();}
    function mapData(id){return new Promise((resolve,reject)=>{
        const req=new XMLHttpRequest();req.open('GET','data/Map'+String(id).padStart(3,'0')+'.json');req.overrideMimeType('application/json');req.timeout=8000;
        req.onload=()=>{try{if(req.status>=400)throw Error('HTTP '+req.status);resolve(JSON.parse(req.responseText));}catch(e){reject(e);}};
        req.onerror=req.ontimeout=()=>reject(Error('無法讀取地圖資料'));req.send();
    });}
    function validSpot(d,x,y){
        if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=d.width||y>=d.height)throw Error('出生座標超出地圖範圍。');
        if((d.events||[]).some(e=>e&&e.x===x&&e.y===y))throw Error('出生座標與事件重疊，請改選空地。');
        const flags=$dataTilesets[d.tilesetId]?.flags;
        if(!flags)throw Error('無法確認圖塊通行設定。');
        const tiles=[3,2,1,0].map(z=>d.data[(z*d.height+y)*d.width+x]);
        // MZ checks upper layers first, ignoring star tiles.
        if(!tiles.some(Boolean)||![1,2,4,8].some(bit=>{for(const t of tiles){const f=flags[t];if(f&16)continue;return !(f&bit);}return false;}))throw Error('出生座標可能不可通行，請改選空地。');
    }
    function validateProject(){
        const sw=$dataSystem.switches,v=$dataSystem.variables;
        for(let i=1;i<=13;i++)if(sw[i]!==`第${i}關完成`)throw Error('關卡完成開關編號與 v3 不同，已停止跳關。');
        if(sw[20]!=='開場完成'||sw[21]!=='帳戶遭警示'||sw[22]!=='個資已外洩'||sw[23]!=='留在接單群'||sw[24]!=='被騙出國'||v[1]!=='識詐分數'||v[2]!=='錢包'||v[34]!=='學生編號')throw Error('主要開關或變數與 v3 不同，已停止跳關。');
        if(!window.LearningLog?.start||!window.LearningLog?.level)throw Error('未找到相容的 LearningLog，請確認插件已啟用。');
    }
    function prepareGame(o){
        DataManager.setupNewGame();
        // New game objects reset all game switches, variables, self switches, card book and guidance.
        const v=(i,n)=>$gameVariables.setValue(i,n), s=(i,b)=>$gameSwitches.setValue(i,b);
        v(1,o.score);v(2,o.wallet);v(12,3);v(14,-1);v(34,99);
        if($dataSystem.variables[35]==='研究紀錄編號')v(35,99);
        for(let i=1;i<=13;i++)s(i,i<o.level);
        s(14,false);s(20,true);
        for(let i=21;i<=24;i++)s(i,o.flags[i-21]);
        // Skip the original opening even when jumping to level 1.
        const first=mapFor(1);
        if(first)$gameSelfSwitches.setValue([first.id,10,'A'],true);
        $gameSystem.disableSave();$gameTimer.stop();
        $gameMap.disableNameDisplay();
        LearningLog.start(testId());LearningLog.level(o.level);
        $gamePlayer.reserveTransfer(o.mapId,o.x,o.y,2,0);
    }
    // Keep the previous scene's termination on its own game objects.
    const createMap=Scene_Map.prototype.create;
    Scene_Map.prototype.create=function(){
        if(nextJump){const o=nextJump;nextJump=null;prepareGame(o);}
        return createMap.apply(this,arguments);
    };
    function jump(o){validateProject();nextJump=o;SceneManager.goto(Scene_Map);}
    function open(){
        if(panel||!idle())return;
        clear();
        const root=document.createElement('div');root.id='scam-debug-panel';root.style.cssText='position:fixed;inset:0;z-index:100010;background:#231b16d9;display:flex;align-items:center;justify-content:center;font:16px "Microsoft JhengHei",sans-serif;color:#594438;';
        root.innerHTML=`<div style="box-sizing:border-box;width:min(580px,94vw);max-height:94vh;overflow:auto;background:#fffaf1;border:3px solid #a38a75;border-radius:16px;padding:22px;box-shadow:0 8px 40px #0005">
        <h2 style="margin:0 0 5px;font-size:23px">防詐大學｜開發測試工具</h2><div style="font-size:13px;color:#846c59;margin-bottom:16px">F7 · 試玩限定 · 本機 TEST 紀錄 · 不上傳雲端</div>
        <label>測試關卡<select id="sd-level" style="display:block;width:100%;margin:6px 0 12px;padding:8px;font:inherit"></select></label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label>識詐分數<input id="sd-score" type="number" min="0" max="100" value="35"></label><label>生活費（元）<input id="sd-wallet" type="number" min="0" max="9999999" value="30000"></label><label>出生 X<input id="sd-x" type="number" min="0"></label><label>出生 Y<input id="sd-y" type="number" min="0"></label></div>
        <p style="margin:15px 0 6px;font-weight:bold">特殊劇情（可選）</p><div id="sd-flags" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"></div>
        <p id="sd-summary" style="background:#eee4d7;border-radius:8px;padding:10px;font-size:14px"></p>
        <p style="font-size:13px;margin:8px 0">跳關會重置本次遊戲，前置關卡只標為完成，不補分或發卡。測試遊戲禁止存檔。</p><p id="sd-error" style="color:#a32727;min-height:18px;font-size:14px" role="alert"></p>
        <div style="display:flex;gap:10px"><button id="sd-go" style="flex:2;background:#80634f;color:white">開始測試</button><button id="sd-cancel" style="flex:1;background:#eee4d7;color:#594438">取消</button></div></div>`;
        const q=id=>root.querySelector('#'+id), level=q('sd-level'), score=q('sd-score'), wallet=q('sd-wallet'), x=q('sd-x'), y=q('sd-y'), go=q('sd-go'), cancel=q('sd-cancel'), error=q('sd-error');
        root.querySelectorAll('input[type=number]').forEach(e=>e.style.cssText='display:block;box-sizing:border-box;width:100%;padding:7px;margin-top:4px;font:inherit;border:1px solid #bba795;border-radius:5px');
        root.querySelectorAll('button').forEach(e=>e.style.cssText+=';border:0;border-radius:8px;padding:12px;font:inherit;font-weight:bold;cursor:pointer');
        for(let i=1;i<=13;i++){const option=document.createElement('option');option.value=i;option.textContent=`第${i}關｜${stages[i][0]}`;level.append(option);}
        const flags=['帳戶遭警示','個資已外洩','留在接單群','被騙出國'].map((t,i)=>{const l=document.createElement('label'), c=document.createElement('input');c.type='checkbox';l.append(c,document.createTextNode(' '+t));q('sd-flags').append(l);return c;});
        const current=SceneManager._scene instanceof Scene_Map ? Number(($dataMapInfos[$gameMap.mapId()]?.name||'').slice(0,2)):4;
        level.value=String(current>=1&&current<=13?current:4);
        function selected(){const n=Number(level.value),m=mapFor(n);x.value=stages[n][1];y.value=stages[n][2];q('sd-summary').textContent=`地圖：${m?.name||'找不到對應地圖'}　｜　前 ${n-1} 關完成開關 ON`;error.textContent='';}
        selected();level.onchange=selected;
        cancel.onclick=()=>{if(!pending)close();};
        go.onclick=async()=>{if(pending)return;error.textContent='';pending=true;go.disabled=cancel.disabled=true;
            try{const n=Number(level.value),m=mapFor(n);if(!m)throw Error('找不到此關地圖，請確認地圖名稱以兩位數關卡編號開頭。');
                const vals=[score,wallet,x,y].map(e=>e.value===''?NaN:Number(e.value));const [a,b,c,d]=vals;
                if(!vals.every(Number.isSafeInteger)||a<0||a>100||b<0||b>9999999)throw Error('請輸入有效整數：分數 0～100、生活費 0～9,999,999。');
                validateProject();validSpot(await mapData(m.id),c,d);
                jump({level:n,mapId:m.id,x:c,y:d,score:a,wallet:b,flags:flags.map(f=>f.checked)});close();
            }catch(e){error.textContent=e.message;console.error('[ScamDebug]',e);}finally{pending=false;go.disabled=cancel.disabled=false;}
        };
        for(const type of ['keydown','keyup','mousedown','mouseup','touchstart','touchend','wheel','contextmenu'])root.addEventListener(type,e=>e.stopPropagation());
        panel=root;document.body.append(root);level.focus();
    }
    const update=SceneManager.updateScene;
    SceneManager.updateScene=function(){if(!panel)return update.apply(this,arguments);};
    window.addEventListener('keydown',e=>{
        if(e.key==='F7'){e.preventDefault();e.stopImmediatePropagation();suppressUntilRelease=true;if(!e.repeat){if(panel&&!pending)close();else if(!panel&&idle())open();else if(!panel)SoundManager.playBuzzer();}return;}
        if(panel&&(e.key==='Escape'||/^F\d+$/.test(e.key))){e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape'&&!pending){suppressUntilRelease=true;close();}}
    },true);
    window.addEventListener('keyup',e=>{if(e.key==='F7'||(suppressUntilRelease&&e.key==='Escape')){e.preventDefault();e.stopImmediatePropagation();suppressUntilRelease=false;clear();}},true);
})();
