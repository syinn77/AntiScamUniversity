/*:
 * @target MZ
 * @plugindesc v1.0 防詐大學｜全域高清文字與繁中字體
 * @author OpenAI
 * @help
 * 使用 2 倍畫布與視窗文字紋理；保留原本的遊戲解析度、格子及點擊座標。
 * Windows 優先使用微軟正黑體，其他平台依序使用可用的繁中字體。
 * 放在 AntiScamKit、ScamCardBook、ScamRescue 之前。
 * 不修改地圖、計分、學習紀錄、圖片原檔或任何事件。
 */
(() => {
    "use strict";
    const SCALE = 2;
    const FONT = '"Microsoft JhengHei", "Noto Sans TC", "PingFang TC", "Noto Sans CJK TC", sans-serif';
    // MZ 1.10 / PIXI 5: preserve logical screen and CSS size while increasing framebuffer density.
    const updateCanvas = Graphics._updateCanvas;
    Graphics._updateCanvas = function() {
        const renderer = this._app && this._app.renderer;
        if (!renderer || !this._canvas || this._width <= 0 || this._height <= 0) {
            return updateCanvas.apply(this, arguments);
        }
        const w = this._width, h = this._height;
        if (renderer.resolution !== SCALE || this._canvas.width !== w*SCALE ||
            this._canvas.height !== h*SCALE || renderer.screen.width !== w || renderer.screen.height !== h) {
            renderer.resolution = SCALE;
            renderer.resize(w,h);
        }
        if (renderer.plugins && renderer.plugins.interaction) renderer.plugins.interaction.resolution = SCALE;
        const st = this._canvas.style;
        st.zIndex = "1"; st.position = "absolute"; st.margin = "auto";
        st.top = st.left = st.right = st.bottom = "0";
        st.width = (w*this._realScale)+"px";
        st.height = (h*this._realScale)+"px";
        st.imageRendering = "auto";
    };
    // MZ's window clipping AlphaFilter otherwise renders at 1x.
    const createClientArea = Window.prototype._createClientArea;
    Window.prototype._createClientArea = function() {
        createClientArea.apply(this,arguments);
        for (const f of this._clientArea.filters || []) f.resolution = SCALE;
    };
    // A canvas-backed Bitmap with logical dimensions and 2x backing pixels.
    // Do not modify the dimensions of loaded picture/tile assets.
    function createBitmap(width,height) {
        const w=Math.max(1,Math.ceil(width)), h=Math.max(1,Math.ceil(height));
        const b=new Bitmap(w*SCALE,h*SCALE);
        if (!b.baseTexture || typeof b.baseTexture.setResolution !== "function") {
            b.destroy();
            return new Bitmap(w,h);
        }
        Object.defineProperties(b,{
            width:{configurable:true,get(){return this._canvas ? this._canvas.width/SCALE : 0;}},
            height:{configurable:true,get(){return this._canvas ? this._canvas.height/SCALE : 0;}},
            _scamHiDpi:{value:SCALE}
        });
        b.baseTexture.setResolution(SCALE);
        function setup() {
            b.context.setTransform(SCALE,0,0,SCALE,0,0);
            b.context.globalAlpha=b.paintOpacity/255;
            b.context.imageSmoothingEnabled=true;
            if ("imageSmoothingQuality" in b.context) b.context.imageSmoothingQuality="high";
        }
        setup();
        b.smooth=true; b.fontFace=FONT;
        b.resize=function(width,height) {
            const rw=Math.max(1,Math.ceil(width||0))*SCALE;
            const rh=Math.max(1,Math.ceil(height||0))*SCALE;
            this.canvas.width=rw;this.canvas.height=rh;
            this.baseTexture.setRealSize(rw,rh,SCALE);
            setup();
        };
        return b;
    }
    // Source coordinates of a high-density canvas need to be physical pixels.
    const blt=Bitmap.prototype.blt;
    Bitmap.prototype.blt=function(src,sx,sy,sw,sh,dx,dy,dw,dh){
        const r=src && src._scamHiDpi;
        if(r) return blt.call(this,src,sx*r,sy*r,sw*r,sh*r,dx,dy,dw||sw,dh||sh);
        return blt.apply(this,arguments);
    };
    for (const name of ["getPixel","getAlphaPixel"]) {
        const old=Bitmap.prototype[name];
        if(old) Bitmap.prototype[name]=function(x,y){
            const r=this._scamHiDpi||1;
            return old.call(this,Math.floor(x*r),Math.floor(y*r));
        };
    }
    const createContents=Window_Base.prototype.createContents;
    Window_Base.prototype.createContents=function(){
        createContents.apply(this,arguments);
        const original=this.contents;
        if(!original || this.contentsWidth()<=0 || this.contentsHeight()<=0) return;
        const b=createBitmap(this.contentsWidth(),this.contentsHeight());
        for(const k of ["fontFace","fontSize","fontBold","fontItalic","textColor","outlineColor","outlineWidth","paintOpacity"]) b[k]=original[k];
        this.contents=b;
        original.destroy();
    };
    Game_System.prototype.mainFontFace=function(){return FONT;};
    Game_System.prototype.numberFontFace=function(){return FONT;};
    const resetFont=Window_Base.prototype.resetFontSettings;
    Window_Base.prototype.resetFontSettings=function(){
        resetFont.apply(this,arguments);
        if(this.contents){
            this.contents.fontFace=FONT;
            this.contents.outlineWidth=2;
        }
    };
    // Canvas ignores a zero stroke width. Skip the stroke explicitly on custom UI.
    const outline=Bitmap.prototype._drawTextOutline;
    Bitmap.prototype._drawTextOutline=function(){
        if(this.outlineWidth>0) return outline.apply(this,arguments);
    };
    window.ScamFontFix=Object.freeze({fontFace:FONT,scale:SCALE,createBitmap});
})();
