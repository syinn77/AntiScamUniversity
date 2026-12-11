/*:
 * @target MZ
 * @plugindesc v1.1.1 防詐大學｜情境圖片閱讀器：適應畫面、放大、拖曳、捲動
 * @author AntiScam University
 * @orderAfter AntiScamKit
 * @orderAfter LearningLog
 * @orderAfter ScamCardBook
 * @orderAfter AntiScamFlow
 *
 * @command Open
 * @text 開啟圖片閱讀模式
 * @desc 閱讀已用「顯示圖片」設定的圖片；關閉後才繼續事件。
 *
 * @arg pictureId
 * @text 圖片編號
 * @type number
 * @min 1
 * @max 100
 * @default 1
 *
 * @arg title
 * @text 閱讀器標題
 * @type string
 * @default 情境資料
 *
 * @arg primaryLevel
 * @text 主要情境關卡（0=一般圖片）
 * @type number
 * @min 0
 * @max 13
 * @default 0
 *
 * @help
 * ScamPictureViewer.js v1.1.1
 * 使用方式：
 *  1. 顯示圖片（例如 #1，Q01_Ticket）。
 *  2. 插件命令 → ScamPictureViewer → 開啟圖片閱讀模式。
 *     圖片編號填 1；標題可自行命名。
 *  3. 消除圖片 #1。
 * 不需要另外加入「閱讀完成後，按下確定鍵」或等待框數。
 * 閱讀器使用原始圖片，不受顯示圖片的縮放、透明度或著色影響。
 * 100% 代表適應畫面；可放大至 400%（相對於適應畫面）。
 * 滾輪放大縮小、Shift+滾輪上下捲動；拖曳圖片或使用捲軸。
 * 方向鍵移動、+/- 縮放、0 適應畫面、Enter/Esc 關閉。
 * 手機：雙指縮放、單指拖曳；保留原本按鈕操作。
 * 僅支援地圖事件，請勿由並行處理事件重複呼叫。
 * 此插件不記錄學習行為、不修改圖片或遊戲變數；主要情境成功顯示並關閉時記住解鎖狀態。
 * LearningLog 的 IV/CI/VE 等指令仍由劇情事件設定。
 */
(() => {
    "use strict";
    const PLUGIN = "ScamPictureViewer";
    const WAIT = "scamPictureViewer";
    // 首次劇情呈現與主動重看使用相同素材；皆可解鎖，不改動 LearningLog。
    const PRIMARY_PICTURES = Object.freeze({
        Q01_Post: 1,
        Q02_Post: 2,
        Q03_Chat: 3,
        Q04_Mail: 4,
        Q05_Calling: 5,
        Q06_SMS: 6,
        Q07_Ad: 7,
        Q08_Ad: 8,
        Q09_Call: 9,
        Q10_Group: 10,
        Q11_Chat: 11,
        Q12_Ad: 12,
        Q13_Call: 13
    });
    function primaryLevelFor(args, pictureName) {
        const explicit = Number(args.primaryLevel || 0);
        if (Number.isInteger(explicit) && explicit >= 1 && explicit <= 13) return explicit;
        return Object.prototype.hasOwnProperty.call(PRIMARY_PICTURES, pictureName) ? PRIMARY_PICTURES[pictureName] : 0;
    }
    let active = null;
    let guard = 0;
    const held = new Set();
    const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

    function el(tag, css, content) {
        const e = document.createElement(tag);
        if (css) e.style.cssText = css;
        if (content !== undefined) e.textContent = content;
        return e;
    }
    function clearInput() {
        if (typeof Input !== "undefined") Input.clear();
        if (typeof TouchInput !== "undefined") TouchInput.clear();
        if (typeof $gameTemp !== "undefined" && $gameTemp) $gameTemp.clearDestination();
    }
    function sync(s) {
        const target = Graphics._canvas || document.getElementById("gameCanvas");
        if (!target) return;
        const r = target.getBoundingClientRect();
        const w = Graphics.width, h = Graphics.height;
        if (w <= 0 || h <= 0 || r.width <= 0 || r.height <= 0) return;
        const sig = [r.left,r.top,r.width,r.height,w,h].join(",");
        if (s.geometry === sig) return;
        s.geometry = sig;
        Object.assign(s.root.style, {
            left: r.left+"px", top:r.top+"px", width:w+"px", height:h+"px",
            transform:"scale("+(r.width/w)+","+(r.height/h)+")"
        });
        if (s.ready) layout(s, s.zoom);
    }
    function updateButtons(s) {
        s.percent.textContent = s.zoom+"%";
        s.minus.disabled = !s.ready || s.zoom <= 100;
        s.plus.disabled = !s.ready || s.zoom >= 400;
        s.fit.disabled = !s.ready || s.zoom === 100;
    }
    function layout(s, zoom, px, py) {
        if (!s.ready) return;
        const v = s.view, c = s.image, stage = s.stage;
        px = px === undefined ? v.clientWidth/2 : px;
        py = py === undefined ? v.clientHeight/2 : py;
        const oldW = parseFloat(c.style.width) || c.width;
        const oldH = parseFloat(c.style.height) || c.height;
        const rx = clamp((v.scrollLeft + px - c.offsetLeft)/oldW,0,1);
        const ry = clamp((v.scrollTop + py - c.offsetTop)/oldH,0,1);
        s.zoom = clamp(Math.round(zoom), 100, 400);
        const base = Math.min(1, Math.max(1,v.clientWidth-32)/c.width,
                                  Math.max(1,v.clientHeight-32)/c.height);
        const w = Math.max(1,Math.round(c.width*base*s.zoom/100));
        const h = Math.max(1,Math.round(c.height*base*s.zoom/100));
        stage.style.width = Math.max(v.clientWidth,w+24)+"px";
        stage.style.height = Math.max(v.clientHeight,h+24)+"px";
        c.style.width = w+"px";
        c.style.height = h+"px";
        c.style.cursor = s.zoom>100 ? "grab" : "default";
        if (s.zoom === 100) {
            v.scrollLeft=0; v.scrollTop=0;
        } else {
            v.scrollLeft = c.offsetLeft + rx*w - px;
            v.scrollTop = c.offsetTop + ry*h - py;
        }
        updateButtons(s);
    }
    function zoomBy(s, delta, px, py) {
        layout(s, s.zoom+delta, px,py);
    }
    function close(s=active, completed=true) {
        if (!s || active!==s) return;
        // Round 4: a successfully displayed primary image unlocks the final choice, including the first story display.
        if (completed && s.ready && !s.failed && s.primaryLevel && $gameSystem) {
            $gameSystem._asRound4Read ||= {};
            $gameSystem._asRound4Read[s.primaryLevel] = true;
        }
        active=null;
        s.root.remove();
        guard=2;
        clearInput();
    }
    function poll(s) {
        if (s.ready || s.failed) return;
        if (s.bitmap.isError()) {
            s.failed=true;
            s.status.textContent="無法讀取圖片："+s.name+"。請關閉後檢查 img/pictures/ 檔名。";
            return;
        }
        if (!s.bitmap.isReady()) return;
        try {
            const b=s.bitmap, c=s.image;
            if (!b.width || !b.height) throw new Error("圖片尺寸為零");
            c.width=b.width; c.height=b.height;
            c.getContext("2d").drawImage(b.canvas,0,0);
            s.status.remove();
            s.stage.appendChild(c);
            s.ready=true;
            layout(s,100);
        } catch(e) {
            s.failed=true;
            s.status.textContent="圖片無法顯示，請關閉後確認素材。";
            console.error(PLUGIN,e);
        }
    }
    function open(interpreter, args) {
        const id=Number(args.pictureId || 1);
        if (!(SceneManager._scene instanceof Scene_Map)) {
            console.warn(PLUGIN+": 請從地圖事件使用。"); return;
        }
        if (active) {
            console.warn(PLUGIN+": 已有閱讀器開啟，略過重複指令。"); return;
        }
        const pic=Number.isInteger(id) && id>=1 && id<=100 ? $gameScreen.picture(id) : null;
        if (!pic || !pic.name()) {
            console.warn(PLUGIN+": 圖片 #"+id+" 尚未顯示。請先設定「顯示圖片」。");
            $gameMessage.add("圖片尚未準備好，請確認事件的圖片編號。");
            interpreter.setWaitMode("message"); return;
        }
        const root=el("div",[
            "position:fixed","z-index:10000","transform-origin:top left","box-sizing:border-box",
            "display:flex","flex-direction:column","overflow:hidden","padding:10px","gap:8px",
            "background:#392f29","color:#705846","font-family:'Microsoft JhengHei','Noto Sans TC',sans-serif",
            "font-size:17px","user-select:none","-webkit-user-select:none","touch-action:auto"
        ].join(";"));
        root.setAttribute("role","dialog");
        root.setAttribute("aria-modal","true");
        root.setAttribute("aria-label","情境圖片閱讀器");
        const bar=el("div","flex:0 0 48px;display:flex;align-items:center;gap:8px;padding:4px 9px;box-sizing:border-box;background:#fffaf2;border:3px solid #a58b75;border-radius:12px");
        const heading=el("div","flex:1;min-width:0;font-weight:bold;font-size:19px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis",String(args.title||"情境資料"));
        const btncss="font:inherit;font-weight:bold;color:#705846;background:#fffdf7;border:1.5px solid #ac927b;border-radius:7px;padding:5px 10px;min-height:30px;cursor:pointer;white-space:nowrap";
        function button(label,fn) {
            const b=el("button",btncss,label); b.type="button";
            b.addEventListener("click",e=>{e.preventDefault();fn();}); return b;
        }
        const primaryLevel=primaryLevelFor(args, pic.name());
        const s={root,scene:SceneManager._scene,name:pic.name(),zoom:100,ready:false,failed:false,
                 primaryLevel:Number.isInteger(primaryLevel) && primaryLevel>=1 && primaryLevel<=13 ? primaryLevel : 0,
                 bitmap:ImageManager.loadPicture(pic.name()),image:el("canvas","display:block;flex:none;max-width:none;max-height:none;touch-action:none;image-rendering:auto;box-shadow:0 3px 12px #0005")};
        s.minus=button("－",()=>zoomBy(s,-25));
        s.plus=button("＋",()=>zoomBy(s,25));
        s.percent=el("span","min-width:58px;text-align:center;font-weight:bold;font-variant-numeric:tabular-nums","100%");
        s.fit=button("適應畫面",()=>layout(s,100));
        const quit=button("關閉 ✕",()=>close(s));
        quit.style.background="#eadbcc";
        bar.append(heading,s.minus,s.percent,s.plus,s.fit,quit);
        s.view=el("div","flex:1;min-height:0;position:relative;overflow:auto;background:#55483e;border:2px solid #a58b75;border-radius:10px;overscroll-behavior:contain;touch-action:none;scrollbar-gutter:stable");
        s.stage=el("div","position:relative;display:flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:100%;min-height:100%");
        s.status=el("div","padding:24px;color:#fff7eb;text-align:center;max-width:90%","正在載入圖片…");
        s.stage.appendChild(s.status); s.view.appendChild(s.stage);
        const foot=el("div","flex:0 0 32px;display:flex;align-items:center;justify-content:center;box-sizing:border-box;background:#fffaf2;border:2px solid #a58b75;border-radius:9px;font-size:14px;white-space:nowrap",(navigator.maxTouchPoints>0 ? "雙指：縮放　單指：拖曳　點擊關閉返回" : "滾輪：縮放　拖曳／方向鍵：移動　Shift＋滾輪：捲動　Enter／Esc：關閉"));
        root.append(bar,s.view,foot);
        // Do not let browser events reach MZ's document-level input listeners.
        for (const type of ["mousedown","mousemove","mouseup","click","dblclick","touchstart","touchmove","touchend","touchcancel","pointerdown","pointermove","pointerup","pointercancel","contextmenu","wheel"]) {
            root.addEventListener(type,e=>{
                e.stopPropagation();
                if(type==="contextmenu")e.preventDefault();
            },{passive:false});
        }
        s.view.addEventListener("wheel",e=>{
            if (!s.ready) return;
            e.preventDefault();
            if (e.shiftKey) {
                s.view.scrollTop += e.deltaY; return;
            }
            if(!e.deltaY)return;
            const r=s.view.getBoundingClientRect();
            zoomBy(s,e.deltaY<0?25:-25,
                (e.clientX-r.left)*s.view.offsetWidth/Math.max(1,r.width),
                (e.clientY-r.top)*s.view.offsetHeight/Math.max(1,r.height));
        },{passive:false});
        let drag=null;
        s.image.addEventListener("pointerdown",e=>{
            if (e.pointerType!=="mouse" || e.button!==0 || s.zoom<=100) return;
            e.preventDefault();
            const r=s.view.getBoundingClientRect();
            drag={id:e.pointerId,x:e.clientX,y:e.clientY,l:s.view.scrollLeft,t:s.view.scrollTop,
                  sx:s.view.offsetWidth/Math.max(1,r.width),sy:s.view.offsetHeight/Math.max(1,r.height)};
            s.image.setPointerCapture(e.pointerId);
            s.image.style.cursor="grabbing";
        });
        s.image.addEventListener("pointermove",e=>{
            if (!drag || drag.id!==e.pointerId)return;
            s.view.scrollLeft=drag.l-(e.clientX-drag.x)*drag.sx;
            s.view.scrollTop=drag.t-(e.clientY-drag.y)*drag.sy;
        });
        function endDrag(e){
            if (!drag || drag.id!==e.pointerId)return;
            drag=null;s.image.style.cursor=s.zoom>100?"grab":"default";
        }
        for(const type of ["pointerup","pointercancel","lostpointercapture"])s.image.addEventListener(type,endDrag);
        // Mobile gestures: use local game coordinates, not physical screen pixels.
        let gesture=null;
        function touchPoints(e) {
            const v=s.view, r=v.getBoundingClientRect();
            return Array.from(e.touches)
                .filter(t=>v.contains(t.target))
                .sort((a,b)=>a.identifier-b.identifier)
                .slice(0,2)
                .map(t=>({
                    id:t.identifier,
                    x:(t.clientX-r.left)*v.offsetWidth/Math.max(1,r.width)-v.clientLeft,
                    y:(t.clientY-r.top)*v.offsetHeight/Math.max(1,r.height)-v.clientTop
                }));
        }
        function measure(points) {
            if(!points.length)return null;
            const a=points[0], b=points[1];
            return b?{key:a.id+":"+b.id,x:(a.x+b.x)/2,y:(a.y+b.y)/2,
                      d:Math.hypot(a.x-b.x,a.y-b.y)}:
                     {key:String(a.id),x:a.x,y:a.y,d:0};
        }
        function resetGesture(e) {
            const p=measure(touchPoints(e));
            gesture=p?{...p,zoom:s.zoom,geometry:s.geometry}:null;
        }
        s.view.addEventListener("touchstart",e=>{
            if(e.cancelable)e.preventDefault();
            resetGesture(e);
        },{passive:false});
        s.view.addEventListener("touchmove",e=>{
            if(e.cancelable)e.preventDefault();
            if(!s.ready)return;
            const p=measure(touchPoints(e));
            if(!p){gesture=null;return;}
            if(!gesture||gesture.key!==p.key||gesture.geometry!==s.geometry){
                gesture={...p,zoom:s.zoom,geometry:s.geometry};
                return;
            }
            let zoom=gesture.zoom;
            if(p.d>0&&gesture.d>0){
                zoom=clamp(zoom*p.d/gesture.d,100,400);
                layout(s,zoom,gesture.x,gesture.y);
            }
            if(s.zoom>100){
                s.view.scrollLeft+=gesture.x-p.x;
                s.view.scrollTop+=gesture.y-p.y;
            }
            gesture={...p,zoom,geometry:s.geometry};
        },{passive:false});
        s.view.addEventListener("touchend",resetGesture,{passive:false});
        s.view.addEventListener("touchcancel",()=>{gesture=null;},{passive:false});
        // Prevent Safari's own page zoom only while gesturing over the picture.
        for(const type of ["gesturestart","gesturechange","gestureend"]){
            s.view.addEventListener(type,e=>{
                if(e.cancelable)e.preventDefault();
                e.stopPropagation();
            },{passive:false});
        }
        active=s; guard=0; clearInput();
        document.body.appendChild(root);
        sync(s);updateButtons(s);poll(s);
        interpreter.setWaitMode(WAIT);
    }
    // Handle keys before RPG Maker's document listeners. Close on release,
    // so the same Enter/Esc press cannot advance the next message.
    window.addEventListener("keydown",e=>{
        const s=active, k=e.code||e.key;
        if(!s && !held.has(k))return;
        held.add(k);
        e.stopImmediatePropagation();e.preventDefault();
        if(!s)return;
        switch(e.key){
            case "+": case "=": zoomBy(s,25);break;
            case "-": case "_": zoomBy(s,-25);break;
            case "0": layout(s,100);break;
            case "ArrowUp": s.view.scrollTop-=48;break;
            case "ArrowDown": s.view.scrollTop+=48;break;
            case "ArrowLeft": s.view.scrollLeft-=48;break;
            case "ArrowRight": s.view.scrollLeft+=48;break;
            case "PageUp": s.view.scrollTop-=s.view.clientHeight*.8;break;
            case "PageDown": s.view.scrollTop+=s.view.clientHeight*.8;break;
        }
    },true);
    window.addEventListener("keyup",e=>{
        const k=e.code||e.key, wasHeld=held.delete(k);
        if(!active && !wasHeld)return;
        e.stopImmediatePropagation();e.preventDefault();
        if(active && wasHeld && (e.key==="Enter" || e.key==="Escape"))close();
    },true);
    window.addEventListener("blur",()=>{if(active || held.size){held.clear();clearInput();}});
    const _wait=Game_Interpreter.prototype.updateWaitMode;
    Game_Interpreter.prototype.updateWaitMode=function(){
        if(this._waitMode===WAIT){
            if(active || guard>0)return true;
            this._waitMode="";return false;
        }
        return _wait.apply(this,arguments);
    };
    const _update=Scene_Map.prototype.update;
    Scene_Map.prototype.update=function(){
        if(active && active.scene===this){
            sync(active);poll(active);return;
        }
        if(guard>0){guard--;clearInput();return;}
        return _update.apply(this,arguments);
    };
    const _terminate=Scene_Map.prototype.terminate;
    Scene_Map.prototype.terminate=function(){
        if(active && active.scene===this)close(active, false);
        return _terminate.apply(this,arguments);
    };
    PluginManager.registerCommand(PLUGIN,"Open",function(args){open(this,args||{});});
})();
