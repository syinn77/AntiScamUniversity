/*:
 * @target MZ
 * @plugindesc 防詐大學 13關遊戲流程整合（開發試玩版）
 * @author OpenAI
 * @help 保留原始結算，新增情境閱讀、一次性結算、跨關損失、反思重試與研究備份。
 * 本插件不連結外部網站，不收集真實金融資料。請使用新遊戲試玩。
 */
(()=>{
 'use strict';
 const current=()=>({4:1,3:2,5:3,11:4,8:5,9:6,6:7,7:8,12:9,10:10,13:11,14:12,2:13})[$gameMap.mapId()]||1;
 const all=()=>($gameSystem._asFlow ||= {levels:{},used:{}});
 const state=(n=current())=>(all().levels[n] ||= {phase:'new',attempt:1,first:null,delayed:false,settled:false});
 const val=i=>Number($gameVariables.value(i))||0;
 const set=(i,v)=> $gameVariables.setValue(i,v);
 const log=(code,detail,trigger='player')=>LearningLog.log(code,/(^|; )phase=/.test(detail)?detail:`phase=${current()===12&&state().attempt===2?'reflection':'main'}; ${detail}`,trigger);
 function choose(n,j,b){const s=state(n);if(s.phase!=='explore')throw Error('決策狀態不正確');const choice=String.fromCharCode(65+j);LearningLog.decision(b.score>0?'AD':'RD',choice,`phase=${s.attempt===2?'reflection':'main'}; ${b.choice}; requested=${b.loss==='all'?val(2):b.loss}`,b.score,'player');s.phase='locked';if(!s.first){s.first={...b,choice,requested:b.loss==='all'?Math.max(0,val(2)):b.loss};for(const f of b.flags)$gameSwitches.setValue(f,true);if(b.missed)set(11,val(11)+1);set(20+n,b.score);}}
 function prepare(n){const s=state(n);if(!s.first||s.settled)throw Error('重複結算或尚未選擇');s.settled=true;s.requested=Math.max(0,Number(s.first.requested)||0);s.before=Math.max(0,val(2));s.actual=Math.min(s.before,s.requested);set(8,s.first.score);set(9,s.actual);set(10,s.first.dimension);set(20+n,s.first.score);set(14,-1);$gameSwitches.setValue(14,false);$gameTimer.stop();}
 function money(n){const s=state(n);if(s.moneyDone)return;s.moneyDone=true;const actual=s.before-val(2);if(actual!==s.actual)throw Error('結算金額不一致');if(actual>0)LearningLog.money('loss',-actual,`Q${n}; choice=${s.first.choice}; requested=${s.requested}; actual=${actual}`);}
 function delayed(){const s=state(11);if(s.delayed)return;s.delayed=true;const a=Math.min(2000,Math.max(0,val(2)));set(2,val(2)-a);if(a>0)LearningLog.money('loss',-a,`source_level=7; occurred_level=11; phase=delayed; requested=2000; actual=${a}`);}
 function used(k){return !!all().used[k];}
 function rescue(k,a){if(used(k))return;all().used[k]=true;set(2,val(2)+a);LearningLog.money(k,a,`Q${current()}; 一次性生活費援助`);}
 let overlay=null, guard=0;
 function picture(interpreter,file,code,detail,trigger){
  if(overlay)throw Error('已有圖片正在顯示');
  const root=document.createElement('div');overlay=root;root.className='as-evidence';root.style.cssText='position:fixed;inset:0;z-index:90000;background:#101827ef;color:#fff;display:flex;align-items:center;justify-content:center;font:16px sans-serif;';
  const box=document.createElement('div');box.style.cssText='width:min(94vw,780px);height:min(94vh,650px);box-sizing:border-box;background:#233753;border:2px solid #9bb8dc;border-radius:12px;display:flex;flex-direction:column;padding:12px;gap:8px;';
  const title=document.createElement('div');title.textContent=detail;title.style.cssText='font-weight:600;text-align:center;font-size:18px';
  const body=document.createElement('div');body.style.cssText='flex:1;min-height:0;overflow:auto;text-align:center;background:#101827;border-radius:6px;';
  const img=document.createElement('img');img.alt='遊戲模擬資料';img.style.cssText='display:block;margin:0 auto;max-width:100%;max-height:100%;object-fit:contain;';
  const status=document.createElement('div');status.textContent='載入中…';status.style.cssText='text-align:center;font-size:14px';
  const row=document.createElement('div');row.style.cssText='display:flex;justify-content:center;gap:12px;';let zoom=false;
  function button(label,fn){const b=document.createElement('button');b.textContent=label;b.style.cssText='padding:8px 20px;background:#486b98;border:1px solid #a5bfdb;border-radius:6px;color:#fff;font:16px sans-serif';b.onclick=fn;row.append(b);return b;}
  button('放大／還原',()=>{zoom=!zoom;img.style.maxWidth=zoom?'none':'100%';img.style.maxHeight=zoom?'none':'100%';img.style.width=zoom?'100%':'auto';img.style.height='auto';});
  const close=()=>{if(overlay!==root)return;root.remove();overlay=null;document.removeEventListener('keydown',key,true);Input.clear();TouchInput.clear();guard=10;};
  const key=e=>{if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)close();}else if(e.key==='F6'){e.preventDefault();e.stopImmediatePropagation();}};
  button('返回／繼續',close);img.onload=()=>{if(overlay!==root)return;status.textContent='遊戲情境圖片・可放大閱讀（不連結外部網站）';log(code,detail,trigger);};img.onerror=()=>{status.textContent='圖片載入失敗：'+file+'；可返回繼續，未記為閱讀。';img.style.display='none';};
  body.append(img);box.append(title,body,status,row);root.append(box);document.body.append(root);document.addEventListener('keydown',key,true);img.src='img/pictures/'+encodeURIComponent(file)+'.png';interpreter.setWaitMode('asEvidence');
 }
 const wait=Game_Interpreter.prototype.updateWaitMode;
 Game_Interpreter.prototype.updateWaitMode=function(){if(this._waitMode==='asEvidence'){if(overlay)return true;if(guard>0){guard--;return true;}this._waitMode='';return false;}if(this._waitMode==='asLogPanel'){if(LearningLog.panelOpen())return true;this._waitMode='';Input.clear();TouchInput.clear();return false;}return wait.apply(this,arguments);};
 // No stale saves: research session is tied to a new play-through.
 const newgame=DataManager.setupNewGame;DataManager.setupNewGame=function(){newgame.apply(this,arguments);$gameSystem.disableSave();};
 window.ASFlow={state,log,picture,choose,prepare,money,delayed,rescue,used};
})();
