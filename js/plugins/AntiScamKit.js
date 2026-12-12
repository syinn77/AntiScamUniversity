//=============================================================================
// AntiScamKit.js
//=============================================================================
/*:
 * @target MZ
 * @plugindesc v1.5 防詐大學｜高清 HUD、五頁式學期成果報告
 * @author Echo1
 *
 * @param endpoint
 * @text 回傳網址
 * @desc Google Apps Script 網頁應用程式網址。留空則不回傳任何資料。
 * @default
 *
 * @param classCode
 * @text 班級代碼
 * @desc 隨資料一起回傳，用來區分班級。可留空。
 * @default
 *
 * @param showMenuButton
 * @text 顯示原生右上選單按鈕
 * @type boolean
 * @default false
 * @desc 關閉時仍可使用 Esc 或滑鼠右鍵開啟原生選單。
 *
 * @param hideForPictures
 * @text 顯示情境圖片時隱藏 HUD
 * @type boolean
 * @default true
 *
 * @param autoQ01Guidance
 * @text 第一關自動更新任務
 * @type boolean
 * @default true
 * @desc Q01_室友、Q01_手機存在於地圖時，依開關25與手機自開關A更新引導。
 *
 * @command setTask
 * @text 設定目前任務文字
 * @desc 設定本地圖及目前關卡的HUD任務；不影響驚嘆號。
 * @arg text
 * @text 任務文字
 * @type string
 * @default 查看手機通知
 * @desc 不用輸入「目前任務：」；留空恢復自動任務文字。
 *
 * @command setMarker
 * @text 指定任務驚嘆號
 * @desc 在本地圖指定事件反覆顯示驚嘆號，不影響HUD文字。
 * @arg eventId
 * @text 事件編號
 * @type number
 * @min 0
 * @default 0
 * @desc 0＝執行此指令的地圖事件；其他數字＝地圖事件ID。
 *
 * @command hideMarker
 * @text 隱藏任務驚嘆號
 * @desc 停止本地圖目前關卡的自動及指定任務驚嘆號；不影響一般氣球圖示。
 *
 * @command autoMarker
 * @text 恢復自動驚嘆號
 * @desc 恢復依事件備註與第一關劇情進度判斷，不影響任務文字。
 *
 * @command resetGuidance
 * @text 恢復自動任務引導
 * @desc 清除本地圖目前關卡的自訂任務文字和驚嘆號設定。
 *
 * @help
 * 米白棕框 HUD：保留原本變數、開關、計分與所有 AntiScam API。
 * 搭配同版 ScamCardBook.js，兩者沿用原本插件名稱及順序。
 * 預設 816×624；右上原生選單圖示隱藏，Esc／右鍵仍可使用。
 * 原生顯示圖片、手機、成績卡及上方文字期間暫隱資訊列。
 * 1. 計時器歸零時若正在顯示選項，會自動選擇變數 14（逾時選項）指定的選項，
 *    並打開開關 14（逾時）。變數 14 為 -1 時不作用。最後 5 秒會播放心跳聲。
 * 2. 地圖畫面左上角固定顯示：第幾關、識詐分數、錢包、目前要找誰（開關 20 開啟後才顯示）。
 *    自動目標來自事件備註 <target:名字>。第一關對話完成後停止室友驚嘆號。
 * 6. 新增任務引導插件命令：任務文字、指定/隱藏/恢復驚嘆號、恢復自動引導。
 *    設定依地圖及關卡保存；換關不沿用。舊存檔可直接讀取，未設定時自動模式。
 *    第一關 Q01_室友、Q01_手機存在時，開關25開啟後任務變為查看手機通知，
 *    手機自開關A開啟後變為決定如何回覆賣家。其他關卡沿用原有引導。
 *    原生「顯示氣球圖示」不受控制；已開始播放的氣球會自然結束。
 * 3. AntiScam.showPhone(名稱, 訊息, "msg" 或 "call") 顯示手機畫面，
 *    AntiScam.hidePhone() 關閉。
 * 4. AntiScam.showCard() 開啟五頁式成果報告；搭配新版共用事件71。
 *    成果報告使用獨立繁中字體、無描邊及 2 倍內部繪製解析度。
 *    Enter／左右鍵翻頁，末頁可點選小卡回顧或按 Shift，Enter 完成。
 *    AntiScam.hideCard() 關閉；resumeCard() 回到原頁；reportAction() 回傳操作。
 * 5. AntiScam.submit() 把匿名作答結果 POST 到「回傳網址」，不含姓名或個資。
 */
(() => {
    const params = PluginManager.parameters("AntiScamKit");
    const endpoint = String(params["endpoint"] || "").trim();
    const classCode = String(params["classCode"] || "");
    const STAGES = 13;
    const TIMEOUT_VAR = 14, TIMEOUT_SW = 14;
    const SW_INTRO = 20, SW_FROZEN = 21, SW_SOLD = 24;
    const DIMS = [[3, "金流安全"], [4, "查證來源"], [5, "抗壓"], [6, "報酬判斷"], [7, "個資帳戶"], [13, "真偽判斷"]];
    const v = id => $gameVariables.value(id);
    const s = id => $gameSwitches.value(id);
    const scene = () => SceneManager._scene;
    const fontFace = () => $gameSystem.mainFontFace();

    // ---- 倒數：逾時自動選擇＋最後 5 秒心跳聲 ----
    const _onExpire = Game_Timer.prototype.onExpire;
    Game_Timer.prototype.onExpire = function() {
        if ($gameParty.inBattle()) { _onExpire.call(this); return; }
        const idx = v(TIMEOUT_VAR);
        const win = scene() && scene()._choiceListWindow;
        if ($gameMessage.isChoice() && idx >= 0 && win && win.isOpen()) {
            $gameSwitches.setValue(TIMEOUT_SW, true);
            $gameMessage.onChoice(idx);
            win._messageWindow.terminateMessage();
            win.deactivate();
            win.close();
        }
        this.stop();
    };
    const _timerUpdate = Game_Timer.prototype.update;
    Game_Timer.prototype.update = function(sceneActive) {
        const before = this._frames;
        _timerUpdate.call(this, sceneActive);
        if (this._working && this._frames !== before && this._frames > 0 &&
            this._frames <= 300 && this._frames % 60 === 0) {
            AudioManager.playSe({ name: "Electrocardiogram", volume: 90, pitch: 100, pan: 0 });
        }
    };

    // ---- 任務引導：地圖／關卡限定，舊存檔延遲初始化 ----
    function currentStage() {
        let done = 0;
        for (let i = 1; i <= STAGES; i++) if (s(i)) done++;
        return Math.min(done + 1, STAGES);
    }
    function guidanceKey() {
        return $gameMap && $gameSystem ? `${$gameMap.mapId()}:${currentStage()}` : null;
    }
    function guidance(create = false) {
        const key = guidanceKey();
        if (!key) return null;
        if (!$gameSystem._antiScamGuidanceV12) {
            if (!create) return null;
            $gameSystem._antiScamGuidanceV12 = {};
        }
        const states = $gameSystem._antiScamGuidanceV12;
        if (!states[key] && create) states[key] = {};
        return states[key] || null;
    }
    function eventByName(name) {
        if (!$gameMap || !$dataMap) return null;
        return $gameMap.events().find(e => e.event() && e.event().name === name) || null;
    }
    function q01Phone() {
        if (params.autoQ01Guidance === "false" || currentStage() !== 1 || s(1)) return null;
        return eventByName("Q01_室友") && eventByName("Q01_手機") || null;
    }
    function q01DialogueDone() { return !!q01Phone() && s(25); }
    function validEvent(e) {
        return e && !e._erased && e.event() && e.page() && e.list() && e.list().length > 1;
    }
    function targetEvent() {
        if (!$gameMap || !$dataMap) return null;
        const skipRoommate = q01DialogueDone();
        return $gameMap.events().find(e => {
            if (!validEvent(e)) return false;
            const d = e.event();
            return /<target:(.+?)>/.test(d.note || "") &&
                !(skipRoommate && d.name === "Q01_室友");
        }) || null;
    }
    function targetName() {
        const e = targetEvent();
        return e ? e.event().note.match(/<target:(.+?)>/)[1] : "";
    }
    function taskText() {
        if (window.ScamRescue?.active()) return window.ScamRescue.taskText();
        if (s(13)) return "學期結束";
        const n=stageMaps[$gameMap.mapId()];
        if(n && !s(n) && s(24+n)) return $gameSystem._asRound4Read?.[n] ? '探索線索或點「做出決定」' : '先查看主要情境資料';
        const state = guidance();
        if (state && state.task) return state.task;
        const phone = q01Phone();
        if (phone && s(25)) {
            return $gameSelfSwitches.value([$gameMap.mapId(), phone.eventId(), "A"])
                ? "決定如何回覆賣家" : "查看手機通知";
        }
        const target = targetName();
        return target ? "找" + target + "說話" : "探索場景";
    }
    const stageMaps={4:1,3:2,5:3,11:4,8:5,9:6,6:7,7:8,12:9,10:10,13:11,14:12,2:13};
    function markerEvents() {
        if (!s(SW_INTRO) || !$gameMap) return [];
        if(window.ScamRescue?.active()) return window.ScamRescue.markerEvents();
        const n=stageMaps[$gameMap.mapId()];
        if (!n || s(n)) return [];
        if (!s(24+n)) { const e=targetEvent(); return e?[e]:[]; }
        const primaryId=({4:1,3:2,5:1,11:1,8:3,9:4,6:3,7:11,12:2,10:1,13:2,14:6,2:1})[$gameMap.mapId()];
        return $gameMap.events().filter(e=>validEvent(e) && e.page().trigger===0 &&
          ((!$gameSystem._asRound4Read?.[n] && e.eventId()===primaryId) ||
          e.list().some(c=>c.code===357 && c.parameters[0]==="LearningLog" &&
              c.parameters[1]==="log" && ["IV","CI","VE","HU"].includes(c.parameters[3]?.code))));
    }
    PluginManager.registerCommand("AntiScamKit", "setTask", function(args) {
        const state = guidance(true);
        if (state) state.task = String(args.text || "").trim().replace(/^目前任務[：:]\s*/, "");
    });
    PluginManager.registerCommand("AntiScamKit", "setMarker", function(args) {
        const state = guidance(true);
        if (!state) return;
        const raw = Number(args.eventId || 0);
        const id = raw === 0 ? this.eventId() : raw;
        if (!Number.isInteger(id) || id <= 0 || !$gameMap.event(id)) {
            console.warn("AntiScamKit: 任務驚嘆號事件ID無效", id);
            return;
        }
        state.markerMode = "manual";
        state.eventId = id;
    });
    PluginManager.registerCommand("AntiScamKit", "hideMarker", function() {
        const state = guidance(true);
        if (state) { state.markerMode = "off"; delete state.eventId; }
    });
    PluginManager.registerCommand("AntiScamKit", "autoMarker", function() {
        const state = guidance(true);
        if (state) { delete state.markerMode; delete state.eventId; }
    });
    PluginManager.registerCommand("AntiScamKit", "resetGuidance", function() {
        const key = guidanceKey();
        if (key && $gameSystem._antiScamGuidanceV12) delete $gameSystem._antiScamGuidanceV12[key];
    });
    // 只控制插件自動要求的驚嘆號；不干涉原生氣球指令。
    const _mapUpdate = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        _mapUpdate.call(this);
        if(this._antiCard){handleReport(this);return;}
        this._antiTick = (this._antiTick || 0) + 1;
        if (this._antiTick % 12 === 0 && $gameMap && !$gameMap.isEventRunning() &&
            !$gameMessage.isBusy() && !HUD.blocked(this)) {
            for (const e of markerEvents()) if (!e.isBalloonPlaying()) $gameTemp.requestBalloon(e, 1);
        }
    };

    // ---- 米白棕框 HUD：僅讀取遊戲狀態，不修改分數或金錢 ----
    const HUD = Object.freeze({
        margin: 10, height: 40, gap: 5,
        ink: "#5f4d40", border: "#a38a75", paper: "#fffcf5",
        panel(b, x, y, w, h) {
            roundRect(b, x + 1, y + 2, w - 2, h - 1, 10, "rgba(82,57,40,0.20)");
            roundRect(b, x, y, w - 1, h - 2, 10, HUD.border);
            roundRect(b, x + 3, y + 3, w - 7, h - 8, 7, HUD.paper);
        },
        font(b, size = 18, color = HUD.ink) {
            b.fontFace = fontFace(); b.fontSize = size; b.fontBold = true;
            b.textColor = color; b.outlineColor = "rgba(0,0,0,0)"; b.outlineWidth = 0;
        },
        text(b, text, x, y, w, h, size = 18, align = "left", color = HUD.ink) {
            HUD.font(b, size, color);
            b.drawText(String(text), x, y, w, h, align);
        },
        // A native picture can be used for evidence or feedback, without changing its event.
        blocked(sc) {
            if (!sc) return true;
            if (sc._antiPhone || sc._antiCard || sc._scbOverlay) return true;
            if ($gameMessage.isBusy() && $gameMessage.positionType() === 0) return true;
            if (params.hideForPictures !== "false" && $gameScreen &&
                $gameScreen._pictures.some(p => p && p.name() && p.opacity() > 0)) return true;
            return false;
        }
    });
    // Keep the original menu command available on keyboard/right click.
    const _createMenuButton = Scene_Map.prototype.createMenuButton;
    Scene_Map.prototype.createMenuButton = function() {
        if (params.showMenuButton === "true") _createMenuButton.apply(this, arguments);
    };
    class Window_AntiScamHud extends Window_Base {
        initialize(rect) {
            super.initialize(rect);
            this.opacity = 0;
            this._key = "";
            this.hide();
            this.refresh();
        }
        updatePadding() { this.padding = 0; }
        stage() {
            return currentStage();
        }
        update() {
            super.update();
            const sc = scene();
            this.visible = s(SW_INTRO) && !HUD.blocked(sc);
            const key = [this.stage(), v(1), v(2), s(SW_FROZEN), taskText(), s(13), window.ScamRescue?.hudKey()].join("|");
            if (key !== this._key) { this._key = key; this.refresh(); }
        }
        refresh() {
            const b = this.contents, w = this.innerWidth, h = HUD.height;
            b.clear();
            const frozen = s(SW_FROZEN);
            const cols = window.ScamRescue?.active() ? window.ScamRescue.hudCols() : ["第 " + this.stage() + "/" + STAGES + " 關", "識詐 " + v(1) + " 分",
                (frozen ? "帳戶凍結 $" : "生活費 $") + v(2).toLocaleString("en-US")];
            HUD.panel(b, 0, 0, w, h);
            const fractions = [0.29, 0.30, 0.41];
            let x = 6;
            const usable = w - 12;
            cols.forEach((t, i) => {
                const cw = Math.floor(usable * fractions[i]);
                HUD.text(b, t, x, 0, cw, h - 2, 18, "center", i === 2 && frozen ? "#a04d43" : HUD.ink);
                x += cw;
            });
            const task = "目前任務：" + taskText();
            HUD.font(b);
            const tw = Math.min(w, Math.max(160, Math.ceil(b.measureTextWidth(task)) + 28));
            HUD.panel(b, 0, h + HUD.gap, tw, h);
            HUD.text(b, task, 13, h + HUD.gap, tw - 26, h - 2);
        }
    }
    const _createAllWindows = Scene_Map.prototype.createAllWindows;
    Scene_Map.prototype.createAllWindows = function() {
        _createAllWindows.apply(this, arguments);
        const width = Math.min(374, Math.floor(Graphics.boxWidth * 0.58));
        this._antiScamHud = new Window_AntiScamHud(new Rectangle(HUD.margin, 6, width, HUD.height * 2 + HUD.gap));
        this.addWindow(this._antiScamHud);
    };

    // ---- 文字換行（依實際字寬） ----
    function wrapLines(bitmap, text, maxWidth) {
        const lines = [];
        let line = "";
        for (const ch of String(text)) {
            if (ch === "\n") { lines.push(line); line = ""; continue; }
            if (bitmap.measureTextWidth(line + ch) > maxWidth && line) {
                lines.push(line);
                line = "";
            }
            line += ch;
        }
        if (line) lines.push(line);
        return lines;
    }
    function roundRect(bitmap, x, y, w, h, r, color) {
        const c = bitmap.context;
        c.save();
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(x + r, y);
        c.arcTo(x + w, y, x + w, y + h, r);
        c.arcTo(x + w, y + h, x, y + h, r);
        c.arcTo(x, y + h, x, y, r);
        c.arcTo(x, y, x + w, y, r);
        c.closePath();
        c.fill();
        c.restore();
        bitmap.baseTexture.update();
    }

    // ---- 手機畫面 ----
    const PHONE_W = 320, PHONE_H = 300;
    function drawPhone(bitmap, name, text, kind) {
        bitmap.clear();
        bitmap.fontFace = fontFace();
        bitmap.outlineWidth = 0;
        const call = kind === "call";
        roundRect(bitmap, 0, 0, PHONE_W, PHONE_H + 40, 26, "#1c1e24");
        roundRect(bitmap, 10, 10, PHONE_W - 20, PHONE_H + 20, 18, "#eceff4");
        roundRect(bitmap, 10, 10, PHONE_W - 20, 58, 18, call ? "#2e9e5b" : "#3478f6");
        bitmap.fillRect(10, 44, PHONE_W - 20, 24, call ? "#2e9e5b" : "#3478f6");
        // 頭貼
        bitmap.drawCircle(42, 39, 20, "#ffffff");
        bitmap.fontSize = 20;
        bitmap.textColor = call ? "#2e9e5b" : "#3478f6";
        bitmap.drawText(String(name).charAt(0), 22, 25, 40, 28, "center");
        bitmap.textColor = "#ffffff";
        bitmap.fontSize = 18;
        bitmap.drawText(name, 70, 14, PHONE_W - 90, 26, "left");
        bitmap.fontSize = 13;
        bitmap.drawText(call ? "通話中 00:" + String(12 + (name.length * 7) % 40) : "剛剛・訊息", 70, 40, PHONE_W - 90, 20, "left");
        // 對話泡泡
        bitmap.fontSize = 17;
        const lh = 23, bw = PHONE_W - 60;
        const lines = wrapLines(bitmap, text, bw - 24).slice(0, 8);
        const bh = lines.length * lh + 18;
        roundRect(bitmap, 24, 80, bw, bh, 12, "#ffffff");
        bitmap.textColor = "#22252b";
        lines.forEach((line, i) => bitmap.drawText(line, 36, 89 + i * lh, bw - 24, lh, "left"));
    }
    function removeSprite(key) {
        const sc = scene();
        if (sc && sc[key]) {
            if (sc[key].parent) sc[key].parent.removeChild(sc[key]);
            sc[key].bitmap.destroy();
            sc[key].destroy();
            sc[key] = null;
        }
    }


    // ---- 學期成果報告 v1.4（原始計分唯讀；高清文字） ----
    function tierName(score) {
        return score >= 85 ? "校園防詐達人" : score >= 65 ? "識詐守護者" :
            score >= 45 ? "識詐探索者" : "識詐見習生";
    }
    const REPORT = {
        ink:"#584638", muted:"#806d5b", paper:"#fffaf1", line:"#d6c5b2",
        accent:"#93765b", green:"#52734e", red:"#a34e40", soft:"#f1e7d9",
        titles:["學期結束","學期學習成果","六大識詐面向","選擇與後果","自我評估與反思"],
        tips:[
            "付款前確認交易對象與商品，使用可信的付款方式。",
            "自行取得官方入口或電話，不依對方提供的管道查證。",
            "遇到催促、恐嚇或情感壓力，先停止操作再思考。",
            "高報酬不等於可靠，先確認公司、資格及工作內容。",
            "不交出帳密、驗證碼、提款卡或不必要的證件資料。",
            "不要一律相信或拒絕通知，透過官方管道確認真偽。"
        ]
    };
    // Only the report uses this font stack; the game and HUD keep their fonts.
    // Quoted CSS family names also support systems without Noto Sans installed.
    const REPORT_SCALE = 2;
    const REPORT_FONT = window.ScamFontFix?.fontFace || '"Microsoft JhengHei", "Noto Sans TC", "PingFang TC", sans-serif';
    function reportFont(c,size,bold=false) {
        c.font = `${bold ? 600 : 400} ${size}px ${REPORT_FONT}`;
    }
    function reportText(b,t,x,y,w,h,size=20,align="left",color=REPORT.ink,bold=false) {
        const c=b.context;
        c.save();
        try {
            reportFont(c,size,bold);
            c.fillStyle=color;
            c.textAlign=align;
            c.textBaseline="middle";
            // Direct Canvas text: no RPG Maker outline or game-font inheritance.
            const tx=align==="center"?x+w/2:align==="right"?x+w:x;
            c.fillText(String(t),tx,y+h/2,w);
        } finally { c.restore(); }
    }
    function reportLines(b,t,x,y,w,size=19,lh=27,color=REPORT.ink,max=5) {
        const c=b.context;
        let lines;
        c.save();
        try {
            reportFont(c,size);
            lines=wrapLines({measureTextWidth: str=>c.measureText(str).width},t,w);
        } finally { c.restore(); }
        lines.slice(0,max).forEach((line,i)=>reportText(b,line,x,y+i*lh,w,lh,size,"left",color));
    }
    function reportPanel(b,x,y,w,h,color=REPORT.soft) {
        roundRect(b,x,y,w,h,11,REPORT.line);
        roundRect(b,x+1,y+1,w-2,h-2,10,color);
    }
    function reportButton(b,label,x,y,w,active=true,filled=false) {
        if(!active) return;
        reportPanel(b,x,y,w,42,filled?REPORT.accent:REPORT.paper);
        reportText(b,label,x+4,y,w-8,42,18,"center",filled?"#ffffff":REPORT.ink,true);
    }
    function reportCount() {
        try { return new Set(window.ScamCardBook.data().owned.filter(i=>i>=1&&i<=13)).size; }
        catch(e) { return null; }
    }
    function reportFeedback(score) {
        if(score>=85) return "本次表現穩健。持續保持查證習慣，並將防詐知識分享給身邊的人。";
        if(score>=65) return "你已具備一定警覺。遇到疑慮時，除了拒絕，也可主動查證與通報。";
        if(score>=45) return "部分情境仍有風險。回顧下頁的面向建議，練習在決策之前查證。";
        return "這次的選擇提供了練習機會。遇到金錢或個資要求，先停止操作並尋求可信協助。";
    }
    function reportRiskRows() {
        const room = !s(11)?"尚未完成室友情境":
            v(15)===2?"陪同撥打165，室友保住3萬元":
            v(15)===1?"提醒室友，暫時避開詐騙":"未出聲提醒，室友損失3萬元";
        return [
            ["個資外洩",s(22),"曾提供敏感資料","未觸發個資外洩"],
            ["接單群組",s(23),"曾留在群組，觸發延遲風險","未觸發留群後果"],
            ["帳戶警示",s(21),"曾交付提款卡，帳戶遭警示","未觸發帳戶警示"],
            ["海外求職",s(24),"曾面臨重大風險，已閱讀後果","未觸發海外重大風險"],
            ["室友結果",s(11)&&v(15)===0,room,room]
        ];
    }
    function drawCard(b,page,art) {
        const W=816,H=624,score=Number(v(1)),p=REPORT, count=reportCount();
        b.gradientFillRect(0,0,W,H,"#ead8c2","#d7bda2",true);
        roundRect(b,22,18,772,588,17,p.line);
        roundRect(b,24,20,768,584,15,p.paper);
        reportText(b,"防詐大學  /  學期成果",44,30,580,26,17,"left",p.muted,true);
        reportText(b,String(page+1).padStart(2,"0")+" / 05",675,30,96,26,17,"right",p.muted);
        reportText(b,p.titles[page],44,61,728,43,30,"left",p.ink,true);
        b.fillRect(44,109,728,1,p.line);
        if(page===0) {
            if(art&&art.isReady()) b.blt(art,0,0,art.width,art.height,44,124,728,258);
            else { reportPanel(b,44,124,728,258,"#ead8c2"); }
            reportText(b,"不知不覺，這個學期也走到了尾聲。",44,397,728,36,24,"center",p.ink,true);
            reportText(b,"從日常交易到打工、投資與交友，你走過了 13 個生活情境。",44,440,728,30,20,"center");
            reportText(b,"每一次選擇，都是認識風險與保護自己的機會。",44,472,728,30,20,"center");
            reportText(b,"一起來看看這學期的學習成果吧！",44,504,728,30,20,"center",p.muted);
        } else if(page===1) {
            reportPanel(b,44,125,728,163);
            reportText(b,"最終識詐分數",64,136,688,27,19,"center",p.muted);
            reportText(b,score+" / 100",64,167,688,58,48,"center",score>=65?p.green:score>=45?p.ink:p.red,true);
            reportText(b,"稱號："+tierName(score),64,231,688,36,26,"center",p.ink,true);
            const done=Array.from({length:13},(_,i)=>s(i+1)).filter(Boolean).length;
            const cards=[["剩餘生活費","$"+Number(v(2)).toLocaleString("en-US"),s(21)?"帳戶遭警示":"起始 $30,000"],
                ["完成關卡",done+" / 13","生活情境"],["防詐知識小卡",count===null?"—":count+" / 13","已取得"],
                ["隱藏後果",v(16)+" / 5","觸發項目"]];
            cards.forEach((a,i)=>{
                let x=44+i%2*370,y=300+Math.floor(i/2)*85;
                reportPanel(b,x,y,358,76,p.paper);
                reportText(b,a[0],x+12,y+5,150,25,17,"left",p.muted);
                reportText(b,a[1],x+145,y+5,201,34,26,"right",p.ink,true);
                reportText(b,a[2],x+12,y+42,334,25,16,"left",i===0&&s(21)?p.red:p.muted);
            });
            reportText(b,"救援收入：$"+Number(v(48)).toLocaleString("en-US")+"　｜　使用 "+v(49)+" / 3 次",56,474,704,27,18,"left",p.green,true);
            reportLines(b,reportFeedback(score),56,503,704,16,19,p.ink,2);
        } else if(page===2) {
            const vals=DIMS.map(([id])=>Number(v(id)));
            // Same symmetric scale for all six; expands when any actual value exceeds 10.
            const scale=Math.max(10,...vals.map(Math.abs));
            reportText(b,"各項能力表現  ·  左為負分，右為正分",44,119,728,26,17,"left",p.muted);
            reportText(b,"−"+scale,224,145,65,20,15,"left",p.muted);
            reportText(b,"0",342,145,36,20,15,"center",p.muted);
            reportText(b,"+"+scale,429,145,65,20,15,"right",p.muted);
            DIMS.forEach(([id,label],i)=>{
                const y=171+i*56,val=vals[i],c=val<=0?p.red:val>=7?p.green:p.ink;
                if(i%2===0)roundRect(b,44,y-3,728,51,6,"#f6eee3");
                reportText(b,label,55,y,150,27,20,"left",p.ink,true);
                const bx=224,bw=270,cx=bx+bw/2,len=Math.abs(val)/scale*bw/2;
                b.fillRect(bx,y+8,bw,12,"#e1d5c5");
                if(val!==0)b.fillRect(val<0?cx-len:cx,y+8,len,12,c);
                b.fillRect(cx-1,y+4,2,20,p.muted);
                reportText(b,(val>0?"+":"")+val,504,y,80,27,20,"right",c,true);
                reportText(b,val<=0?"需要注意":val>=7?"強項":"持續練習",590,y,166,27,17,"right",c,true);
                reportText(b,p.tips[i],55,y+28,704,21,16,"left",p.muted);
            });
            reportText(b,vals.every(x=>x>=7)?"六項能力都是你的強項。請繼續保持查證習慣。":"看看自己的強項，也找出可以繼續練習的地方。",44,511,728,24,16,"left",p.muted);
        } else if(page===3) {
            reportText(b,"本次觸發 "+v(16)+" / 5 項隱藏後果",44,120,728,34,23,"left",p.ink,true);
            reportRiskRows().forEach((r,i)=>{
                let y=162+i*62;
                reportPanel(b,44,y,728,55,i%2===0?p.soft:p.paper);
                reportText(b,r[0],58,y+4,175,26,20,"left",p.ink,true);
                reportText(b,r[1]?r[2]:r[3],225,y+4,390,44,18,"left",p.ink);
                let status=r[1]?"已觸發":i===4&&s(11)&&v(15)===1?"已提醒":i===4&&!s(11)?"未完成":i===4&&v(15)===2?"已協助":"未觸發";
                reportText(b,status,620,y+4,135,44,18,"right",r[1]?p.red:p.green,true);
            });
            reportText(b,"放棄或錯過的機會："+v(11)+" 次",44,478,728,31,21,"left",p.ink,true);
            reportText(b,"有時候，安全的選擇也需要放棄一些看似吸引人的機會。",44,511,728,24,17,"left",p.muted);
        } else if(page===4) {
            const self=["未作答","非常可能","有可能","應該不會","絕對不會"][v(12)]||"未作答";
            reportPanel(b,44,125,358,145);
            reportPanel(b,414,125,358,145);
            reportText(b,"開場自評｜受騙可能性",52,139,342,32,19,"center",p.muted);
            reportText(b,self,52,182,342,53,31,"center",p.ink,true);
            reportText(b,"結束自評｜受騙可能性",422,139,342,32,19,"center",p.muted);
            reportText(b,["未作答","非常可能","有可能","應該不會","絕對不會"][v(55)]||"未作答",422,182,342,53,31,"center",p.ink,true);
            reportLines(b,"還記得學期開始時的看法嗎？經歷這些情境後，你是否有了不同的想法？",55,286,704,21,32,p.ink,3);
            reportLines(b,"這是你在遊戲中的決策表現，不代表真實生活中的受騙機率。",55,356,704,18,25,p.muted,3);
            reportPanel(b,44,421,728,101);
            reportText(b,"把這三個動作帶回日常生活",56,429,704,30,20,"center",p.ink,true);
            reportText(b,"先停  ·  先掛斷  ·  自行查證或撥 165",56,464,704,42,26,"center",p.green,true);
        }
        b.fillRect(44,544,728,1,p.line);
        reportButton(b,"上一頁",44,554,120,page>0);
        if(page===4) {
            reportButton(b,"回顧小卡 (Shift)",294,554,214,count!==null);
            reportButton(b,"完成遊戲",602,554,170,true,true);
        } else {
            reportText(b,"← / →  翻頁　Enter  繼續",176,554,414,42,16,"center",p.muted);
            reportButton(b,"下一頁",602,554,170,true,true);
        }
    }
    function renderReport(sc) {
        if(!sc||!sc._antiCard)return;
        const b=sc._antiCard.bitmap,c=b.context;
        // Clear the whole physical bitmap before applying logical coordinates.
        c.save();
        try {
            c.setTransform(1,0,0,1,0,0);
            b.clear();
            c.setTransform(REPORT_SCALE,0,0,REPORT_SCALE,0,0);
            c.imageSmoothingEnabled=true;
            if ("imageSmoothingQuality" in c) c.imageSmoothingQuality="high";
            drawCard(b,sc._antiReport.page,sc._antiReport.art);
        } finally { c.restore(); }
        b.baseTexture.update();
    }
    function showReport(reset) {
        const sc=scene(); if(!sc)return;
        removeSprite("_antiCard");
        if(reset||!sc._antiReport)sc._antiReport={page:0,action:"",guard:true,art:ImageManager.loadPicture("ED_01_SemesterEnd")};
        const r=sc._antiReport; r.action="";r.guard=true;
        const bitmap=new Bitmap(816*REPORT_SCALE,624*REPORT_SCALE);
        bitmap.smooth=true;
        const sp=new Sprite(bitmap);
        // Keep identical logical display size and touch hitboxes.
        sp.scale.x=Graphics.width/bitmap.width;sp.scale.y=Graphics.height/bitmap.height;
        sc.addChild(sp);sc._antiCard=sp;
        if(sc._antiScamHud)sc._antiScamHud.hide();
        if(sc._scbButton)sc._scbButton.hide();
        renderReport(sc);
        if(!r.art.isReady())r.art.addLoadListener(()=>{if(scene()===sc&&sc._antiReport===r&&sc._antiCard&&r.page===0)renderReport(sc);});
    }
    function handleReport(sc) {
        const r=sc._antiReport;if(!sc._antiCard||!r||r.action)return;
        if(r.guard) {
            if(TouchInput.isPressed()||["ok","cancel","left","right","shift"].some(k=>Input.isPressed(k)))return;
            r.guard=false;return;
        }
        let action="";
        if(TouchInput.isTriggered()) {
            const x=TouchInput.x*816/Graphics.width,y=TouchInput.y*624/Graphics.height;
            if(y>=554&&y<=596) {
                if(x>=44&&x<=164&&r.page>0)action="back";
                else if(x>=602&&x<=772)action=r.page===4?"finish":"next";
                else if(r.page===4&&x>=294&&x<=508&&reportCount()!==null)action="book";
            }
        } else if(Input.isTriggered("left")||Input.isTriggered("cancel"))action="back";
        else if(Input.isTriggered("ok")||Input.isTriggered("right"))action=r.page===4?(Input.isTriggered("ok")?"finish":""):"next";
        else if(r.page===4&&Input.isTriggered("shift")&&reportCount()!==null)action="book";
        if(action==="back"&&r.page>0){r.page--;renderReport(sc);}
        else if(action==="next"&&r.page<4){r.page++;renderReport(sc);}
        else if(action==="book"||action==="finish")r.action=action;
    }

    window.AntiScam = {
        hudTheme: HUD,
        showPhone(name, text, kind) {
            const sc = scene();
            if (!sc || !sc._spriteset) return;
            if (!sc._antiPhone) {
                const sp = new Sprite(window.ScamFontFix?.createBitmap(PHONE_W, PHONE_H + 40) || new Bitmap(PHONE_W, PHONE_H + 40));
                sp.x = Math.floor((Graphics.width - PHONE_W) / 2) + 40;
                sp.y = 6;
                sc._spriteset.addChild(sp);
                sc._antiPhone = sp;
            }
            drawPhone(sc._antiPhone.bitmap, String(name), String(text), kind);
        },
        hidePhone() { removeSprite("_antiPhone"); },
        showCard() { showReport(true); },
        resumeCard() { showReport(false); },
        reportAction() { const sc=scene(); return sc&&sc._antiReport?sc._antiReport.action:""; },
        hideCard() { removeSprite("_antiCard"); },
        submit() {
            if (!endpoint) return;
            const data = {
                classCode,
                selfAssess: v(12), score: v(1), wallet: v(2), missed: v(11),
                frozen: s(SW_FROZEN), sold: s(SW_SOLD), roommate: v(15), hidden: v(16),
                dims: DIMS.map(d => v(d[0])),
                choices: Array.from({ length: STAGES }, (_, i) => v(21 + i))
            };
            try {
                fetch(endpoint, {
                    method: "POST", mode: "no-cors",
                    headers: { "Content-Type": "text/plain;charset=utf-8" },
                    body: JSON.stringify(data)
                }).catch(() => {});
            } catch (e) { /* ignore */ }
        }
    };
})();
