/*:
 * @target MZ
 * @plugindesc v1.1 防詐大學｜生活費救援、靠近標籤、手持資料回顧
 * @orderAfter AntiScamKit
 * @orderAfter LearningLog
 * @orderAfter ScamCardBook
 * @orderAfter ScamPictureViewer
 * @help
 * 共用事件73：零元判斷。74：返回原關卡目的地。75：媽媽通話。76：手持資料回顧。
 * 事件備註 <nearLabel:01桌> <nearDistance:2> 顯示距離標籤。
 * 工讀中按 Shift 或點右上角查看手上物品。三種收入只記財務，不記學習行為。
 * 開關51–59、變數41–54已由本專案配置。
 */
(() => {
"use strict";
const v=i=>$gameVariables.value(i), s=i=>$gameSwitches.value(i);
const active=()=>!!($gameSwitches&&$gameSwitches.value(51)&&$gameMap&&[1,15].includes($gameMap.mapId()));
const choices=()=>[[1,52,"向家人求助（5,000元）"],[2,53,"咖啡廳工讀（3,000元）"],[3,54,"圖書館工讀（2,000元）"]].filter(x=>!s(x[1]));
function choose(interpreter){
  const opts=choices();opts.push([4,0,"暫不使用，繼續遊戲"]);
  $gameVariables.setValue(42,4);
  $gameMessage.setChoices(opts.map(x=>x[2]),-1,opts.length-1);
  $gameMessage.setChoiceBackground(0);
  $gameMessage.setChoicePositionType(1);
  $gameMessage.setChoiceCallback(n=>$gameVariables.setValue(42,opts[n]?.[0]||4));
  interpreter.setWaitMode("message");
}
function record(kind,amount,detail){
  try{window.LearningLog?.money(kind,amount,detail+"；救援觸發關卡="+(v(47)-1));}
  catch(err){console.warn("[ScamRescue] 財務紀錄不可用；遊戲收入已發放",err);}
}
function rememberTone(tone){$gameSystem._scamRescueReturnTone=(tone||$gameScreen.tone()).slice();}
function restoreTone(){$gameScreen.startTint($gameSystem._scamRescueReturnTone||[0,0,0,0],0);}
function resumeLevel(){
  try{window.LearningLog?.level(v(47));}catch(err){console.warn("[ScamRescue] 無法設定研究關卡",err);}
}
function held(){return active()&&(v(41)===1?v(54)>0:v(52)>0);}
function hudKey(){return active()?`rescue:${v(41)}:${v(51)}:${v(53)}:${v(50)}:${v(52)}`:"";}
function hudCols(){return v(41)===1?["咖啡廳工讀",`送餐 ${v(51)}/3`,"生活費 $"+Number(v(2)).toLocaleString("en-US")]:["圖書館工讀",`整理 ${v(53)}/4`,"生活費 $"+Number(v(2)).toLocaleString("en-US")];}
// R5 guidance only: use the existing switches, self switches, and carried-item variables.
function markerEvents(){
 if(!active())return [];
 const m=$gameMap.mapId(),done=id=>$gameSelfSwitches.value([m,id,'A']);
 let ids=[];
 if(m===1){
   if(!s(55)||v(51)>=3)ids=[2];
   else if(v(50)>0)ids=[4+v(50)];
   else ids=[[4,56],[8,57],[9,58]].filter(([id,sw])=>s(sw)&&!done(id)).map(([id])=>id);
 }else{
   if(!s(59)||v(53)>=4)ids=[2];
   else {ids=[3,4,5,6].filter(id=>!done(id));if(v(52)>0)ids.push(6+v(52));}
 }
 return ids.map(id=>$gameMap.event(id)).filter(e=>e&&!e._erased&&e.page());
}
function taskText(){
 if(!active())return '';
 if($gameMap.mapId()===1){
  const n=v(51);
  if(n>=3)return '找老闆領薪資（3/3）';
  if(!s(55))return '找咖啡廳老闆（0/3）';
  if(v(50)>0)return `送餐至0${v(50)}桌（${n}/3）`;
  const ready=markerEvents().length>0;
  return ready?`至亮起驚嘆號的櫃檯取餐（${n}/3）`:`等候下一份餐點（${n}/3）`;
 }
 const n=v(53),type=v(52),names=['','中文書區','英文書區','論文區','雜誌區'];
 if(n>=4)return '找管理員領薪資（4/4）';
 if(!s(59))return '找圖書館管理員（0/4）';
 return type>0?`還書至${names[type]}（${n}/4）`:`拾取地板書籍（已歸還${n}/4）`;
}
function canReview(sc){return active()&&held()&&sc.isActive()&&!SceneManager.isSceneChanging()&&!sc.isBusy()&&!sc.isFading()&&!$gameMap.isEventRunning()&&!$gameMessage.isBusy()&&!$gamePlayer.isTransferring()&&!sc._scbOverlay&&!sc._antiCard&&!sc._antiPhone;}
function review(sc){if(canReview(sc)&&!$gameTemp.isCommonEventReserved()){ $gameTemp.clearDestination();$gameTemp.reserveCommonEvent(76);return true;}return false;}
function makeBitmap(text,w,h,sz){
 const b=window.ScamFontFix?.createBitmap(w,h)||new Bitmap(w,h),c=b.context;
 c.fillStyle="#fffcf5";c.strokeStyle="#a38a75";c.lineWidth=2;
 c.beginPath();if(c.roundRect)c.roundRect(1,1,w-2,h-2,7);else c.rect(1,1,w-2,h-2);c.fill();c.stroke();
 b.fontFace=window.ScamFontFix?.fontFace||'"Microsoft JhengHei","Noto Sans TC",sans-serif';b.fontSize=sz;b.fontBold=false;b.outlineWidth=0;b.textColor="#594638";b.drawText(text,4,0,w-8,h,"center");b.baseTexture.update();return b;
}
function createLabel(e,label){
 const w=Math.max(68,label.length*17+16),sp=new Sprite(makeBitmap(label,w,27,16));
 sp.anchor.set(.5,1);sp.visible=false;return sp;
}
function updateLabels(sc){
 if(!active()){if(sc._rescueLabels)for(const x of sc._rescueLabels)x.sp.visible=false;return;}
 if(!sc._rescueLabels){
  sc._rescueLabels=[];
  // Add to scene after the windows; invisible while messages/pictures are active.
  for(const e of $gameMap.events()){
   const note=e.event().note||"",m=note.match(/<nearLabel:([^>]+)>/i);
   if(!m)continue;const distance=Number(note.match(/<nearDistance:(\d+)>/i)?.[1]||2);
   const sp=createLabel(e,m[1]);sc.addChild(sp);sc._rescueLabels.push({e,sp,distance});
  }
 }
 const quiet=!$gameMap.isEventRunning()&&!$gameMessage.isBusy()&&!$gamePlayer.isTransferring()&&!sc.isFading()&&!sc._antiCard&&!sc._scbOverlay;
 for(const {e,sp,distance} of sc._rescueLabels){
  const d=$gameMap.distance($gamePlayer.x,$gamePlayer.y,e.x,e.y);
  sp.x=Math.round(e.screenX());sp.y=Math.round(e.screenY()-$gameMap.tileHeight()*1.1);
  sp.visible=quiet&&!e._erased&&d<=distance;
 }
}
const oldUpdate=Scene_Map.prototype.update;
Scene_Map.prototype.update=function(){
 oldUpdate.apply(this,arguments);updateLabels(this);
 if(!this._rescueReview&&active()){
   const sp=new Sprite(makeBitmap("Shift / 查看手上物品",208,38,16));sp.x=Graphics.width-218;sp.y=6;sp.visible=false;this.addChild(sp);this._rescueReview=sp;
 }
 if(this._rescueReview)this._rescueReview.visible=canReview(this);
 if(canReview(this)&&Input.isTriggered("shift"))review(this);
};
const oldTouch=Scene_Map.prototype.processMapTouch;
Scene_Map.prototype.processMapTouch=function(){
 if(this._rescueReview?.visible&&canReview(this)&&TouchInput.isPressed()){
   const sp=this._rescueReview,x=TouchInput.x,y=TouchInput.y;
   if(x>=sp.x&&x<sp.x+208&&y>=sp.y&&y<sp.y+38){if(TouchInput.isTriggered())review(this);return;}
 }
 return oldTouch.apply(this,arguments);
};
window.ScamRescue=Object.freeze({active,available:()=>choices().length>0,choose,record,rememberTone,restoreTone,resumeLevel,hudKey,hudCols,markerEvents,taskText});
})();
