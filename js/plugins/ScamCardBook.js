/*:
 * @target MZ
 * @plugindesc v0.3.1 防詐知識小卡冊｜小卡取得＋識詐小提醒、原有收藏及 KR/FV 紀錄
 * @author ScamCardBook
 * @orderAfter AntiScamKit
 * @orderAfter LearningLog
 *
 * @param introSwitch
 * @text 開場完成開關（0＝不限制）
 * @type switch
 * @default 20
 * @param buttonWidth
 * @text 小卡冊按鈕寬度
 * @type number
 * @min 120
 * @max 260
 * @default 180
 * @param buttonOffsetX
 * @text 按鈕向左額外偏移（像素）
 * @type number
 * @min 0
 * @default 0
 * @param card01
 * @text NO.01 小卡圖片（空白＝暫時卡面）
 * @type file
 * @dir img/pictures/
 * @default
 * @param card02
 * @text NO.02 小卡圖片（空白＝暫時卡面）
 * @type file
 * @dir img/pictures/
 * @default
 * @param card03
 * @text NO.03 小卡圖片（空白＝暫時卡面）
 * @type file
 * @dir img/pictures/
 * @default
 * @param card04
 * @text NO.04 小卡圖片（空白＝暫時卡面）
 * @type file
 * @dir img/pictures/
 * @default
 * @param card05
 * @text NO.05 小卡圖片（空白＝暫時卡面）
 * @type file
 * @dir img/pictures/
 * @default
 * @param card06
 * @text NO.06 小卡圖片（空白＝暫時卡面）
 * @type file
 * @dir img/pictures/
 * @default
 * @param card07
 * @text NO.07 小卡圖片（空白＝暫時卡面）
 * @type file
 * @dir img/pictures/
 * @default
 * @param card08
 * @text NO.08 小卡圖片（空白＝暫時卡面）
 * @type file
 * @dir img/pictures/
 * @default
 * @param card09
 * @text NO.09 小卡圖片（空白＝暫時卡面）
 * @type file
 * @dir img/pictures/
 * @default
 * @param card10
 * @text NO.10 小卡圖片（空白＝暫時卡面）
 * @type file
 * @dir img/pictures/
 * @default
 * @param card11
 * @text NO.11 小卡圖片（空白＝暫時卡面）
 * @type file
 * @dir img/pictures/
 * @default
 * @param card12
 * @text NO.12 小卡圖片（空白＝暫時卡面）
 * @type file
 * @dir img/pictures/
 * @default
 * @param card13
 * @text NO.13 小卡圖片（空白＝暫時卡面）
 * @type file
 * @dir img/pictures/
 * @default
 * @param info01
 * @text NO.01 小卡補充知識
 * @type struct<ScamCardInfo>
 * @default {"title": "演唱會讓票", "type": "假網拍詐騙", "method": "\"利用熱門票券供不應求，假借讓票要求預先匯款。\"", "warning": "\"催促搶票、預付訂金、僅提供票券截圖或視訊。\"", "verification": "\"自行搜尋主辦與官方售票平台，確認是否有認可轉讓方式；核對票券與交易資格。\"", "response": "\"不貿然私下匯款；無法確認時停止交易，有疑慮向165諮詢。\""}
 * @param info02
 * @text NO.02 小卡補充知識
 * @type struct<ScamCardInfo>
 * @default {"title": "租屋訂金", "type": "假租屋詐騙", "method": "\"以低於行情的租金吸引求租者，再以無法帶看或保留房源為由索取押金。\"", "warning": "\"未看房先付費、出租人身分不明、價格異常、催促匯款。\"", "verification": "\"實地看房，核實出租權及身分，確認租約與付款資訊，必要時向校方或可信來源諮詢。\"", "response": "\"不在未查證情況下支付押金或看房保證金；有疑慮保存證據、停止交易。\""}
 * @param info03
 * @text NO.03 小卡補充知識
 * @type struct<ScamCardInfo>
 * @default {"title": "二手書買家", "type": "假買家騙賣家", "method": "\"冒充買家或平台客服，聲稱交易失敗，以金流保障或驗證為由誘導賣家提供資料或轉帳。\"", "warning": "\"買家提供外部客服連結、索取網銀帳密、要求賣家先付款驗證。\"", "verification": "\"自行開啟原拍賣平台 App 或官方網站，向平台內客服確認交易及付款狀態。\"", "response": "\"不使用陌生連結登入網銀，不依不明客服指示付款，保留訊息、檢舉並尋求協助。\""}
 * @param info04
 * @text NO.04 小卡補充知識
 * @type struct<ScamCardInfo>
 * @default {"title": "學雜費通知", "type": "真實通知（非詐騙）", "method": "\"真實學校通知也可能被誤認為詐騙；外觀或寄件名稱本身不足以證明真偽。\"", "warning": "\"盲目刪除、未查證即轉傳、僅因看似官方而點連結。\"", "verification": "\"不依郵件連結登入，自行開啟校務系統或聯絡出納組，核對金額、期限與繳費方式。\"", "response": "\"確認後依官方程序辦理；無法確認時先向校方詢問，不忽略也不盲信。\""}
 * @param info05
 * @text NO.05 小卡補充知識
 * @type struct<ScamCardInfo>
 * @default {"title": "影城來電", "type": "解除分期付款詐騙", "method": "\"假冒商家客服，利用訂單資訊和扣款威脅，要求金融操作或個資。\"", "warning": "\"誤設分期、限時解除、要求操作 ATM、索取金融資料。\"", "verification": "\"掛斷後自行取得商家官方客服聯絡管道，必要時向165諮詢。\"", "response": "\"不依來電者指示操作 ATM 或網銀，不提供密碼或驗證碼，保留證據。\""}
 * @param info06
 * @text NO.06 小卡補充知識
 * @type struct<ScamCardInfo>
 * @default {"title": "包裹簡訊", "type": "釣魚簡訊詐騙", "method": "\"冒充物流通知，以地址不全及小額重新配送費誘導交付個資或金融資料。\"", "warning": "\"陌生連結、限時更新、30元小額費用、索取卡號或簡訊驗證碼。\"", "verification": "\"自行開啟原購物平台或物流官方 App，核對訂單及配送紀錄。\"", "response": "\"不點陌生連結、不提供驗證碼；若已提供金融資料，立即聯絡銀行並向165諮詢。\""}
 * @param info07
 * @text NO.07 小卡補充知識
 * @type struct<ScamCardInfo>
 * @default {"title": "接單兼職", "type": "假求職、接單刷單詐騙", "method": "\"以彈性工作和小額任務獎勵建立信任，再要求升級或墊付款。\"", "warning": "\"日賺高報酬、先付錢、升級經銷、出金前繳保證金。\"", "verification": "\"自行查公司登記、核實職缺及工作條件，必要時向165諮詢。\"", "response": "\"不為取得工作或提領款項而繳不明費用；停止投入、留存證據。\""}
 * @param info08
 * @text NO.08 小卡補充知識
 * @type struct<ScamCardInfo>
 * @default {"title": "家庭代工", "type": "假求職、騙取金融帳戶", "method": "\"利用家庭代工、補助及彈性工作，假借薪轉登記要求交付提款卡或身分資料。\"", "warning": "\"要求寄卡、提供密碼、異常入職補助、無法確認雇主身分。\"", "verification": "\"自行聯絡銀行確認薪轉程序，核對雇主，必要時向職涯中心或165詢問。\"", "response": "\"不交付提款卡或密碼，不任意傳送證件；若已交付金融卡，立即聯絡銀行及警方尋求協助。\""}
 * @param info09
 * @text NO.09 小卡補充知識
 * @type struct<ScamCardInfo>
 * @default {"title": "銀行來電", "type": "真實通知辨識", "method": "\"銀行可能主動確認異常交易，詐騙者也可能冒充銀行客服。\"", "warning": "\"要求密碼、驗證碼、操作ATM或不明匯款；僅憑來電名稱不能判定真假。\"", "verification": "\"掛斷後從自己持有的卡片、官方 App 或官網取得聯絡資訊，再主動確認。\"", "response": "\"不盲信，也不忽略異常交易；確認後儘速聯絡銀行處理。\""}
 * @param info10
 * @text NO.10 小卡補充知識
 * @type struct<ScamCardInfo>
 * @default {"title": "學長的投資群", "type": "假投資詐騙", "method": "\"利用熟人推薦、虛假帳面獲利與小額出金建立信任，再誘導加碼。\"", "warning": "\"異常穩定高報酬、VIP限額、催促加碼、出金前要求繳稅或保證金。\"", "verification": "\"自行查合法金融業者並核對平台、招募人與業者關係，必要時向165諮詢。\"", "response": "\"不因熟人推薦或出金紀錄而盲信，不繼續投入，不付不明提領費用；保留證據尋求協助。\""}
 * @param info11
 * @text NO.11 小卡補充知識
 * @type struct<ScamCardInfo>
 * @default {"title": "Ethan借錢", "type": "假交友、感情詐騙", "method": "\"長時間聊天、關心及陪伴建立情感信任，再以突發事故或親人住院要求借款。\"", "warning": "\"未曾見面、反覆推託視訊、突然借款、情感施壓及反覆要求金錢。\"", "verification": "\"以圖搜圖、獨立管道確認身分與所述事件，與可信任親友討論。\"", "response": "\"不因同情而貿然匯款、不任意提供個資，保留證據，必要時向165諮詢。\""}
 * @param info12
 * @text NO.12 小卡補充知識
 * @type struct<ScamCardInfo>
 * @default {"title": "暑假打工的機會", "type": "海外高薪求職詐騙", "method": "\"不合理高薪、低門檻及福利誘導海外工作，可能扣留證件、限制自由或強迫從事不法活動。\"", "warning": "\"高薪免經驗、包機票食宿、催促出國、雇主工作不明、要求提前交付護照。\"", "verification": "\"核對合法就業服務機構、海外雇主、工作地點、契約、工作簽證，必要時向165諮詢。\"", "response": "\"不輕易交付證件，不接受來源不明的出國安排，與可信任親友確認。\""}
 * @param info13
 * @text NO.13 小卡補充知識
 * @type struct<ScamCardInfo>
 * @default {"title": "刑事局來電", "type": "假冒檢警詐騙", "method": "\"冒充電信、警察或司法機關，以涉嫌犯罪製造恐懼，要求個資或存款。\"", "warning": "\"通訊軟體正式筆錄、監管帳戶、禁止告知親友、利用個資及威脅逮捕。\"", "verification": "\"掛斷，自行聯絡165或相關官方機關確認。\"", "response": "\"不交付個資或金融資料、不接受不明資金監管、不因施壓匯款；留證並求助。\""}
 *
 * @command grant
 * @text 取得防詐知識小卡
 * @desc 只收藏，不記 FV。若勾選立即展示，首次展示自動記 FV。
 * @arg cardId
 * @text 小卡編號
 * @type number
 * @min 1
 * @max 13
 * @default 1
 * @arg showNow
 * @text 立即展示小卡
 * @type boolean
 * @default true
 *
 * @command show
 * @text 顯示已取得小卡（學習回饋）
 * @desc 只在首次展示此卡時記 FV（system），並等待玩家關閉。
 * @arg cardId
 * @text 小卡編號
 * @type number
 * @min 1
 * @max 13
 * @default 1
 *
 * @command reward
 * @text 顯示小卡取得及學習回饋
 * @desc 自動收藏，左側顯示小卡、右側顯示補充知識，等待玩家關閉後繼續。首次展示自動記 FV（system）。
 * @arg cardId
 * @text 小卡編號
 * @type number
 * @min 1
 * @max 13
 * @default 1
 * @arg recordFV
 * @text 自動記錄首次回饋 FV
 * @desc 預設開啟。只有事件已另行記錄同一回饋時才關閉；不影響 KR。
 * @type boolean
 * @default true
 *
 * @command open
 * @text 開啟防詐知識小卡冊
 * @desc 事件自動開啟不記玩家 KR；玩家從右上角按鈕開啟才記。
 * @command visibility
 * @text 顯示／隱藏小卡冊按鈕
 * @arg visible
 * @text 顯示
 * @type boolean
 * @default true
 * @command reset
 * @text 重置小卡收藏
 * @desc 只清除小卡收藏，不會刪除 LearningLog 資料。新遊戲本身已自動重置。
 *
 * @help
 * 右上角按鈕配合 AntiScamKit v1.1 米白棕框 HUD。
 * 卡冊內頁、收藏及 KR 紀錄保持不變。新增「顯示小卡取得及學習回饋」。
 * 舊 grant（立即展示=true）與 show 同樣使用新版回饋畫面。
 * 請移除同一小卡／提醒的舊顯示圖片、顯示文字及手動 FV，避免重複。
 * 決策後果 FV 請保留。新命令的 FV 僅代表系統展示，不代表讀完。
 * 安裝於 AntiScamKit、LearningLog v0.2.0 下方。
 * 新遊戲自動清空收藏；開場完成後，在可自由移動時顯示按鈕。
 * 關卡結算後、切換關卡前，執行「取得防詐知識小卡」，立即展示=true。
 * 請在對話結束、手機畫面關閉、倒數停止後使用。
 * 首次回饋：FV / 首次查看NO.01小卡及識詐回饋 / system。
 * 玩家開冊：KR / 開啟防詐知識小卡冊 / player。
 * 玩家點卡：KR / 主動複習NO.01小卡 / player。
 * 不會自行修改 LearningLog 的關卡、作答、分數或錢包。
 * 每張卡的補充知識可在插件參數獨立編輯；左卡右文。
 * 詳細頁可用滑鼠滾輪、方向鍵、PageUp/PageDown 或上下箭頭捲動。
 * 13 張預設補充知識取自提供的 plugins.js；原有已設定的參數優先。
 * 卡片預設暫時卡面；將正式 PNG 放 img/pictures，再從參數選取。
 * 圖片建議直式 2:3 或 55:85 比例，原比例縮放。
 * 事件、倒數、手機畫面、成績卡期間暫停顯示開冊按鈕，以免干擾決策。
 * 小卡冊開啟時暫停地圖、角色、事件、倒數更新；LearningLog 照常同步。
 * 本版本不支援讀檔續接 LearningLog；正式研究請從新遊戲開始。
 * 鍵盤：方向鍵選卡，Enter 查看，Esc 返回；滑鼠可點卡與關閉。
 */
/*~struct~ScamCardInfo:
 * @param title
 * @text 小卡名稱
 * @type string
 * @default
 * @param type
 * @text 詐騙類型／情境類型
 * @type string
 * @default
 * @param method
 * @text 詐騙手法／情境說明
 * @type note
 * @default ""
 * @param warning
 * @text 關鍵警訊
 * @type note
 * @default ""
 * @param verification
 * @text 查證方式
 * @type note
 * @default ""
 * @param response
 * @text 正確應變方法
 * @type note
 * @default ""
 */
(() => {
    'use strict';
    const NAME = 'ScamCardBook', P = PluginManager.parameters(NAME);
    const COUNT = 13, WAIT = 'scamCardBook';
    const INTRO = Number(P.introSwitch ?? 20);
    const TITLES = ['演唱會讓票','租屋訂金','二手書買家','學雜費通知','影城來電','包裹簡訊','接單兼職','家庭代工','銀行來電','學長的投資群','Ethan借錢','海外高薪打工','刑事局來電'];
    const no = id => String(id).padStart(2, '0');
    const DEFAULT_INFO = {"1":{"title":"演唱會讓票","type":"假網拍詐騙","method":"\"利用熱門票券供不應求，假借讓票要求預先匯款。\"","warning":"\"催促搶票、預付訂金、僅提供票券截圖或視訊。\"","verification":"\"自行搜尋主辦與官方售票平台，確認是否有認可轉讓方式；核對票券與交易資格。\"","response":"\"不貿然私下匯款；無法確認時停止交易，有疑慮向165諮詢。\""},"2":{"title":"租屋訂金","type":"假租屋詐騙","method":"\"以低於行情的租金吸引求租者，再以無法帶看或保留房源為由索取押金。\"","warning":"\"未看房先付費、出租人身分不明、價格異常、催促匯款。\"","verification":"\"實地看房，核實出租權及身分，確認租約與付款資訊，必要時向校方或可信來源諮詢。\"","response":"\"不在未查證情況下支付押金或看房保證金；有疑慮保存證據、停止交易。\""},"3":{"title":"二手書買家","type":"假買家騙賣家","method":"\"冒充買家或平台客服，聲稱交易失敗，以金流保障或驗證為由誘導賣家提供資料或轉帳。\"","warning":"\"買家提供外部客服連結、索取網銀帳密、要求賣家先付款驗證。\"","verification":"\"自行開啟原拍賣平台 App 或官方網站，向平台內客服確認交易及付款狀態。\"","response":"\"不使用陌生連結登入網銀，不依不明客服指示付款，保留訊息、檢舉並尋求協助。\""},"4":{"title":"學雜費通知","type":"真實通知（非詐騙）","method":"\"真實學校通知也可能被誤認為詐騙；外觀或寄件名稱本身不足以證明真偽。\"","warning":"\"盲目刪除、未查證即轉傳、僅因看似官方而點連結。\"","verification":"\"不依郵件連結登入，自行開啟校務系統或聯絡出納組，核對金額、期限與繳費方式。\"","response":"\"確認後依官方程序辦理；無法確認時先向校方詢問，不忽略也不盲信。\""},"5":{"title":"影城來電","type":"解除分期付款詐騙","method":"\"假冒商家客服，利用訂單資訊和扣款威脅，要求金融操作或個資。\"","warning":"\"誤設分期、限時解除、要求操作 ATM、索取金融資料。\"","verification":"\"掛斷後自行取得商家官方客服聯絡管道，必要時向165諮詢。\"","response":"\"不依來電者指示操作 ATM 或網銀，不提供密碼或驗證碼，保留證據。\""},"6":{"title":"包裹簡訊","type":"釣魚簡訊詐騙","method":"\"冒充物流通知，以地址不全及小額重新配送費誘導交付個資或金融資料。\"","warning":"\"陌生連結、限時更新、30元小額費用、索取卡號或簡訊驗證碼。\"","verification":"\"自行開啟原購物平台或物流官方 App，核對訂單及配送紀錄。\"","response":"\"不點陌生連結、不提供驗證碼；若已提供金融資料，立即聯絡銀行並向165諮詢。\""},"7":{"title":"接單兼職","type":"假求職、接單刷單詐騙","method":"\"以彈性工作和小額任務獎勵建立信任，再要求升級或墊付款。\"","warning":"\"日賺高報酬、先付錢、升級經銷、出金前繳保證金。\"","verification":"\"自行查公司登記、核實職缺及工作條件，必要時向165諮詢。\"","response":"\"不為取得工作或提領款項而繳不明費用；停止投入、留存證據。\""},"8":{"title":"家庭代工","type":"假求職、騙取金融帳戶","method":"\"利用家庭代工、補助及彈性工作，假借薪轉登記要求交付提款卡或身分資料。\"","warning":"\"要求寄卡、提供密碼、異常入職補助、無法確認雇主身分。\"","verification":"\"自行聯絡銀行確認薪轉程序，核對雇主，必要時向職涯中心或165詢問。\"","response":"\"不交付提款卡或密碼，不任意傳送證件；若已交付金融卡，立即聯絡銀行及警方尋求協助。\""},"9":{"title":"銀行來電","type":"真實通知辨識","method":"\"銀行可能主動確認異常交易，詐騙者也可能冒充銀行客服。\"","warning":"\"要求密碼、驗證碼、操作ATM或不明匯款；僅憑來電名稱不能判定真假。\"","verification":"\"掛斷後從自己持有的卡片、官方 App 或官網取得聯絡資訊，再主動確認。\"","response":"\"不盲信，也不忽略異常交易；確認後儘速聯絡銀行處理。\""},"10":{"title":"學長的投資群","type":"假投資詐騙","method":"\"利用熟人推薦、虛假帳面獲利與小額出金建立信任，再誘導加碼。\"","warning":"\"異常穩定高報酬、VIP限額、催促加碼、出金前要求繳稅或保證金。\"","verification":"\"自行查合法金融業者並核對平台、招募人與業者關係，必要時向165諮詢。\"","response":"\"不因熟人推薦或出金紀錄而盲信，不繼續投入，不付不明提領費用；保留證據尋求協助。\""},"11":{"title":"Ethan借錢","type":"假交友、感情詐騙","method":"\"長時間聊天、關心及陪伴建立情感信任，再以突發事故或親人住院要求借款。\"","warning":"\"未曾見面、反覆推託視訊、突然借款、情感施壓及反覆要求金錢。\"","verification":"\"以圖搜圖、獨立管道確認身分與所述事件，與可信任親友討論。\"","response":"\"不因同情而貿然匯款、不任意提供個資，保留證據，必要時向165諮詢。\""},"12":{"title":"暑假打工的機會","type":"海外高薪求職詐騙","method":"\"不合理高薪、低門檻及福利誘導海外工作，可能扣留證件、限制自由或強迫從事不法活動。\"","warning":"\"高薪免經驗、包機票食宿、催促出國、雇主工作不明、要求提前交付護照。\"","verification":"\"核對合法就業服務機構、海外雇主、工作地點、契約、工作簽證，必要時向165諮詢。\"","response":"\"不輕易交付證件，不接受來源不明的出國安排，與可信任親友確認。\""},"13":{"title":"刑事局來電","type":"假冒檢警詐騙","method":"\"冒充電信、警察或司法機關，以涉嫌犯罪製造恐懼，要求個資或存款。\"","warning":"\"通訊軟體正式筆錄、監管帳戶、禁止告知親友、利用個資及威脅逮捕。\"","verification":"\"掛斷，自行聯絡165或相關官方機關確認。\"","response":"\"不交付個資或金融資料、不接受不明資金監管、不因施壓匯款；留證並求助。\""}};
    function decodeNote(value) {
        if(value==null)return '';
        const text=String(value);
        try { const decoded=JSON.parse(text); return typeof decoded==='string'?decoded:text; }
        catch(e){return text;}
    }
    function cardInfo(id) {
        const raw=P['info'+no(id)]; let obj;
        if(!raw) obj=DEFAULT_INFO[id]||{};
        else {try{obj=JSON.parse(raw)||{};}catch(e){obj={};console.warn('[ScamCardBook] 小卡補充知識格式錯誤',id);}}
        return {title:String(obj.title||TITLES[id-1]),type:String(obj.type||''),method:decodeNote(obj.method),warning:decodeNote(obj.warning),verification:decodeNote(obj.verification),response:decodeNote(obj.response)};
    }
    // Wrap by measured width; supports Chinese, explicit line breaks and long URLs.
    function wrapped(b,text,width,size){
        b.fontFace=$gameSystem.mainFontFace();b.fontSize=size;
        const result=[];
        for(const para of String(text).replace(/\r\n?/g,'\n').split('\n')){
            let line='';
            for(const ch of Array.from(para)){
                if(line&&b.measureTextWidth(line+ch)>width){result.push(line);line=ch.trimStart();}
                else line+=ch;
            }
            result.push(line);
        }
        return result;
    }
    const valid = id => Number.isInteger(id) && id >= 1 && id <= COUNT;
    const fresh = () => ({owned:[], presented:[], visible:true});
    function book() {
        if (!$gameSystem._scamCardBook) $gameSystem._scamCardBook = fresh();
        return $gameSystem._scamCardBook;
    }
    const _systemInit = Game_System.prototype.initialize;
    Game_System.prototype.initialize = function() { _systemInit.apply(this, arguments); this._scamCardBook = fresh(); };
    function record(code, detail, trigger) {
        try {
            if (!window.LearningLog || typeof window.LearningLog.log !== 'function') throw Error('LearningLog 未啟用');
            window.LearningLog.log(code, detail, trigger);
            return true;
        } catch (e) {
            console.error('[ScamCardBook] 學習紀錄失敗', e);
            return false;
        }
    }
    // Load privately rather than putting missing optional art in ImageManager's global cache.
    const art = new Map();
    function picture(id) {
        const file = String(P['card'+no(id)] || '').trim().replace(/\.png$/i, '');
        if (!file) return null;
        if (!art.has(file)) {
            try { art.set(file, Bitmap.load('img/pictures/'+Utils.encodeURI(file)+'.png')); }
            catch (e) { console.warn('[ScamCardBook] 卡面無法載入',file,e); art.set(file,null); }
        }
        return art.get(file);
    }
    function label(b, text, x,y,w,h, size=18, color='#ffffff', align='left') {
        b.fontFace=$gameSystem.mainFontFace(); b.fontSize=size; b.textColor=color;
        b.fontBold=false; b.outlineColor='rgba(0,0,0,0.55)'; b.outlineWidth=1;
        b.drawText(String(text),x,y,w,h,align);
    }
    function panel(b,x,y,w,h,edge='#7199d0',fill='#23354f') {
        b.fillRect(x,y,w,h,edge); b.fillRect(x+1,y+1,w-2,h-2,fill);
    }
    function drawArt(b,id,x,y,w,h,owned=true) {
        const pic = owned ? picture(id) : null;
        if (pic && pic.isReady() && pic.width>0 && pic.height>0) {
            const scale=Math.min(w/pic.width,h/pic.height), dw=Math.round(pic.width*scale),dh=Math.round(pic.height*scale);
            b.blt(pic,0,0,pic.width,pic.height,x+Math.floor((w-dw)/2),y+Math.floor((h-dh)/2),dw,dh);
            return;
        }
        // Neutral, replaceable test card, not a finished educational illustration.
        panel(b,x,y,w,h,owned?'#8eb6ed':'#56647a',owned?'#2b4669':'#202936');
        const sz=w>150?24:15;
        label(b,'NO.'+no(id),x+3,y+Math.round(h*.13),w-6,sz+8,sz,owned?'#b9d7ff':'#8994a4','center');
        if(w>150) {
            label(b,cardInfo(id).title,x+8,y+Math.round(h*.36),w-16,38,26,'#ffffff','center');
            label(b,pic&&pic.isError()?'圖片無法載入':'正式卡面待替換',x+6,y+Math.round(h*.66),w-12,32,17,'#c3d2e7','center');
        } else {
            label(b,owned?'◆':'未取得',x+2,y+Math.round(h*.48),w-4,24,owned?24:13,owned?'#9fc3ff':'#8b96a5','center');
        }
    }
    function hit(r,x,y){return r && x>=r.x && y>=r.y && x<r.x+r.w && y<r.y+r.h;}
    function box(x,y,w,h){return {x,y,w,h};}
    function layerOffset(){return [(Graphics.width-Graphics.boxWidth)/2,(Graphics.height-Graphics.boxHeight)/2];}
    function touchIn(win){const [ox,oy]=layerOffset();return [TouchInput.x-ox-win.x-win.padding,TouchInput.y-oy-win.y-win.padding];}
    class CardButton extends Window_Base {
        constructor(rect) { super(rect); this.opacity=0; this._stamp=''; this.refresh(); }
        updatePadding() { this.padding=0; }
        refresh() {
            const b=this.contents, n=book().owned.length, w=this.innerWidth, h=this.innerHeight;
            b.clear();
            const theme=window.AntiScam && window.AntiScam.hudTheme;
            if(!theme){ this.opacity=255; label(b,'知識小卡冊 '+n+'/'+COUNT,0,0,w,h,17,'#b4d3ff','center');return; }
            theme.panel(b,0,0,w,h);
            // Draw a small open-book icon (no extra assets needed).
            const c=b.context, x=10, y=Math.floor((h-20)/2)-1;
            c.save(); c.strokeStyle=theme.ink;c.fillStyle='#fffdf8';c.lineWidth=1.35;c.lineJoin='round';
            c.beginPath();c.moveTo(x+12,y+4);c.quadraticCurveTo(x+6,y,x,y+2);c.lineTo(x,y+18);c.quadraticCurveTo(x+6,y+16,x+12,y+20);c.quadraticCurveTo(x+18,y+16,x+24,y+18);c.lineTo(x+24,y+2);c.quadraticCurveTo(x+18,y,x+12,y+4);c.closePath();c.fill();c.stroke();
            c.beginPath();c.moveTo(x+12,y+4);c.lineTo(x+12,y+20);c.stroke();c.restore();b.baseTexture.update();
            theme.text(b,'知識小卡冊 '+n+'/'+COUNT,39,0,w-47,h-2,17,'center');
        }
        update() { super.update(); const k=String(book().owned.length); if(k!==this._stamp){this._stamp=k;this.refresh();} }
    }
    // Round 5: a single native decision entry, placed below the existing card book.
    const R5_ROUTES = Object.freeze({4:[1,1],3:[2,2],5:[3,1],11:[4,1],8:[5,3],9:[6,4],6:[7,3],7:[8,11],12:[9,2],10:[10,1],13:[11,2],14:[12,6],2:[13,1]});
    function decisionRoute(){
        const route=R5_ROUTES[$gameMap.mapId()];
        if(!route || !$gameSwitches.value(20) || $gameSwitches.value(51) || $gameSwitches.value(route[0]))return null;
        if(route[0]>1 && !$gameSwitches.value(route[0]-1))return null;
        return route;
    }
    function decisionReady(route){
        return !!(route && $gameSwitches.value(24+route[0]) && $gameSystem._asRound4Read?.[route[0]] &&
            $dataCommonEvents[76+route[0]]?.list && !$gameTemp.isCommonEventReserved());
    }
    function decisionAllowed(s){return buttonAllowed(s) && !s._scbInputGuard && !window.LearningLog?.panelOpen();}
    function startDecision(s,route){
        if(!decisionAllowed(s)||!decisionReady(route)||$gameMap.isEventRunning())return false;
        const ce=$dataCommonEvents[76+route[0]];
        $gameTemp.clearDestination();s._touchCount=0;s.menuCalling=false;
        // Preserve the source event context for native commands; do not log a synthetic exploration action.
        $gameMap._interpreter.setup(ce.list,route[1]);
        s._scbDecisionButton.hide();s._scbButton.hide();
        Input.clear();TouchInput.clear();SoundManager.playOk();return true;
    }
    class DecisionButton extends Window_Base {
        constructor(rect){super(rect);this.opacity=0;this._stamp=null;this.refresh(false);}
        updatePadding(){this.padding=0;}
        refresh(enabled){
            this._stamp=enabled;
            const b=this.contents,c=b.context,w=this.innerWidth,h=this.innerHeight;
            b.clear();c.save();
            function shape(x,y,width,height,r,fill){c.beginPath();if(c.roundRect)c.roundRect(x,y,width,height,r);else c.rect(x,y,width,height);c.fillStyle=fill;c.fill();}
            shape(1,3,w-2,h-3,10,'rgba(38,49,39,0.23)');
            shape(0,0,w-1,h-2,10,enabled?'#37634e':'#8b918a');
            const grad=c.createLinearGradient(0,3,0,h-5);
            grad.addColorStop(0,enabled?'#54856b':'#b6bcb4');grad.addColorStop(1,enabled?'#376a50':'#a0a89e');
            shape(3,3,w-7,h-8,7,grad);
            c.strokeStyle=enabled?'#e6f3e6':'#e0e5df';c.lineWidth=1.8;c.lineCap='round';c.lineJoin='round';
            const x=17,y=18;
            if(enabled){c.beginPath();c.moveTo(x-4,y);c.lineTo(x,y+4);c.lineTo(x+7,y-5);c.stroke();}
            else{c.strokeRect(x-4,y-1,11,9);c.beginPath();c.arc(x+1.5,y-1,4,Math.PI,0);c.stroke();}
            c.restore();b.baseTexture.update();
            const theme=window.AntiScam?.hudTheme;
            if(theme)theme.text(b,'做出決定',29,0,w-38,h-2,17,'center',enabled?'#fffdf6':'#424b43');
            else label(b,'做出決定',29,0,w-38,h-2,17,enabled?'#fffdf6':'#424b43','center');
        }
        setEnabled(enabled){if(this._stamp!==enabled)this.refresh(enabled);}
    }
    // Reward uses the same content, card image loader, and scroll controls as the book.
    const REWARD = {paper:'#fffcf5',edge:'#a38a75',ink:'#503e32',muted:'#6b594a',line:'#ddcdbb',soft:'#f4ebdf',accent:'#8b6e56',white:'#ffffff'};
    function roundPanel(b,x,y,w,h,r,fill,edge=null){
        if(w<=0||h<=0)return;
        const c=b.context; r=Math.max(0,Math.min(r,w/2,h/2));
        c.save();c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fillStyle=fill;c.fill();
        if(edge){c.strokeStyle=edge;c.lineWidth=2;c.stroke();}c.restore();b.baseTexture.update();
    }
    function rewardText(b,t,x,y,w,h,size=18,color=REWARD.ink,align='left',bold=false){
        b.fontFace=$gameSystem.mainFontFace();b.fontSize=size;b.fontBold=bold;b.textColor=color;b.outlineWidth=0;b.outlineColor='rgba(0,0,0,0)';
        b.drawText(String(t),x,y,w,h,align);b.fontBold=false;
    }
    function drawReward(o){
        const b=o.contents,w=o.innerWidth,h=o.innerHeight,C=REWARD,info=cardInfo(o.id);
        b.clear();o.rects=[];o.scrollUp=null;o.scrollDown=null;
        roundPanel(b,2,2,w-4,h-4,15,C.paper,C.edge);
        rewardText(b,'獲得防詐知識小卡',18,12,w-36,34,27,C.ink,'center',true);
        rewardText(b,'NO.'+no(o.id)+'｜'+info.title,18,46,w-36,25,19,C.muted,'center',true);
        b.fillRect(18,78,w-36,1,C.line);
        const top=90, footerY=h-51, warningH=o.warning?22:0, statusY=footerY-28-warningH, bottom=statusY-9;
        const left=Math.floor((w-46)*.36),rx=22+left+12,rw=w-rx-18,available=bottom-top;
        roundPanel(b,18,top,left,available,11,C.soft,C.line);
        // Fit full-resolution art without stretching; leave room for the card number.
        const aw=Math.max(1,left-20),ah=Math.max(1,available-40);
        drawArt(b,o.id,28,top+9,aw,ah,true);
        rewardText(b,'NO.'+no(o.id),22,top+available-30,left-8,23,16,C.muted,'center',true);
        roundPanel(b,rx,top,rw,available,11,C.white,C.line);
        const tx=rx+13,tw=rw-26;
        rewardText(b,'識詐小提醒',tx,top+8,tw,29,22,C.ink,'left',true);
        b.fillRect(tx,top+40,tw,1,C.line);
        const lines=[];
        const add=(text,heading=false,size=19)=>{if(!String(text).trim())return;b.fontBold=heading;for(const line of wrapped(b,text,tw-5,size))lines.push({text:line,heading,size});b.fontBold=false;};
        if(info.type)add('類型｜'+info.type,false,18);
        for(const [title,value] of [['情境說明',info.method],['關鍵警訊',info.warning],['查證方式',info.verification],['正確應對方式',info.response]]){
            if(!value.trim())continue;add(title,true,19);add(value);
        }
        if(![info.method,info.warning,info.verification,info.response].some(v=>v.trim()))add('補充知識待設定。');
        const y0=top+47,lineH=26,controlH=30;
        let rows=Math.max(1,Math.floor((available-52)/lineH));
        if(lines.length>rows)rows=Math.max(1,Math.floor((available-52-controlH)/lineH));
        o.maxScroll=Math.max(0,lines.length-rows);o.scroll=Math.min(o.maxScroll,Math.max(0,o.scroll));
        lines.slice(o.scroll,o.scroll+rows).forEach((line,i)=>rewardText(b,line.text,tx,y0+i*lineH,tw,lineH,line.size,line.heading?C.accent:C.ink,'left',line.heading));
        if(o.maxScroll>0){
            const y=bottom-30,bw=35;
            o.scrollUp=box(tx,y,bw,25);o.scrollDown=box(rx+rw-13-bw,y,bw,25);
            for(const [r,t,en] of [[o.scrollUp,'▲',o.scroll>0],[o.scrollDown,'▼',o.scroll<o.maxScroll]]){
                roundPanel(b,r.x,r.y,r.w,r.h,5,en?C.soft:C.paper,C.line);rewardText(b,t,r.x,r.y,r.w,r.h,15,en?C.ink:'#b9aa9b','center',true);
            }
            rewardText(b,`${o.scroll+1}–${Math.min(lines.length,o.scroll+rows)} / ${lines.length}  滾輪捲動`,tx+bw+3,y,tw-2*bw-6,25,14,C.muted,'center');
        }
        rewardText(b,'已收藏至防詐知識小卡冊（'+book().owned.length+'/'+COUNT+'）',18,statusY,w-36,24,18,C.muted,'center');
        if(o.warning)rewardText(b,o.warning,18,statusY+24,w-36,22,15,'#a64c3b','center');
        const bw=Math.min(w-36,220);o.footer=box(Math.floor((w-bw)/2),footerY,bw,38);
        roundPanel(b,o.footer.x,o.footer.y,bw,38,9,C.accent);rewardText(b,'繼續故事',o.footer.x,o.footer.y,bw,38,20,C.white,'center',true);
        o._artStamp=o.artStamp;
    }
    class CardOverlay extends Window_Base {
        constructor(rect, mode, id, warning='') {
            super(rect); this.mode=mode; if(mode==='reward')this.opacity=0; this.id=id||0; this.selected=Math.max(1,book().owned[0]||1); this.warning=warning; this.rects=[]; this.footer=null; this.scroll=0; this.maxScroll=0; this.scrollUp=null; this.scrollDown=null; this._artStamp=''; this.refresh();
        }
        get artStamp(){return book().owned.map(id=>{const p=picture(id);return id+':'+(p?(p.isReady()?'ready':p.isError()?'error':'loading'):'none');}).join('|');}
        refresh() {
            if(this.mode==='reward'){drawReward(this);return;}
            const b=this.contents, w=this.innerWidth, h=this.innerHeight; b.clear(); this.rects=[]; this.scrollUp=null; this.scrollDown=null;
            const listing=this.mode==='book';
            label(b,listing?'防詐知識小卡冊':this.mode==='reward'?'獲得防詐知識小卡':'防詐知識小卡',0,0,w,32,24,'#9fc3ff');
            if(listing) label(b,book().owned.length+' / '+COUNT,0,3,w,28,18,'#ffffff','right');
            b.fillRect(0,35,w,1,'#54749c');
            const warningHeight=this.warning?23:0, footY=h-40, bodyTop=43, bodyBottom=footY-8-warningHeight;
            if(listing){
                const cols=5, rw=Math.floor((w-8)/cols), rh=Math.floor((bodyBottom-bodyTop)/3);
                for(let id=1;id<=COUNT;id++){
                    const i=id-1,x=4+(i%cols)*rw+2,y=bodyTop+Math.floor(i/cols)*rh+2,cw=rw-4,ch=rh-4,owned=book().owned.includes(id);
                    this.rects.push(box(x,y,cw,ch));
                    panel(b,x,y,cw,ch,id===this.selected?'#b9d7ff':'#46566e',id===this.selected?'#355278':'#1f2d40');
                    const ah=Math.max(18,ch-30),aw=Math.max(12,Math.min(cw-8,Math.floor(ah*2/3)));
                    drawArt(b,id,x+Math.floor((cw-aw)/2),y+3,aw,ah,owned);
                    label(b,owned?cardInfo(id).title:'未取得',x+2,y+ch-25,cw-4,22,15,owned?'#ffffff':'#929dad','center');
                }
            } else {
                const available=Math.max(30,bodyBottom-bodyTop), left=Math.floor(w*.40), gap=14;
                const aw=Math.min(left-8,Math.floor(available*2/3)),ah=Math.floor(aw*1.5);
                drawArt(b,this.id,Math.floor((left-aw)/2),bodyTop+Math.max(0,Math.floor((available-ah)/2)),aw,ah,true);
                const rx=left+gap, rw=w-rx-2, pad=9;
                panel(b,rx,bodyTop,rw,available,'#54749c','rgba(18,29,46,0.65)');
                const info=cardInfo(this.id), tx=rx+pad, tw=rw-pad*2;
                const lines=[];
                const add=(text,color,size=18)=>{for(const line of wrapped(b,text,tw-3,size))lines.push({text:line,color,size});};
                add('NO.'+no(this.id)+' '+info.title,'#b5d2ff',22);
                if(info.type)add('類型｜'+info.type,'#b9c9df',17);
                for(const [title,value,color] of [['詐騙手法／情境說明',info.method,'#f0ce8b'],['關鍵警訊',info.warning,'#f2aaaa'],['查證方式',info.verification,'#a9cafa'],['正確應變方法',info.response,'#a1dbb6']]){
                    if(!value.trim())continue;
                    add('', '#ffffff',18);add(title,color,19);add(value,'#ffffff',18);
                }
                if(![info.method,info.warning,info.verification,info.response].some(v=>v.trim()))add('補充知識待設定。','#b9c9df');
                const lineH=27, controlsH=34, rows=Math.max(1,Math.floor((available-2*pad-controlsH)/lineH));
                this.maxScroll=Math.max(0,lines.length-rows);
                this.scroll=Math.min(this.maxScroll,Math.max(0,this.scroll));
                lines.slice(this.scroll,this.scroll+rows).forEach((line,i)=>label(b,line.text,tx,bodyTop+pad+i*lineH,tw,lineH,line.size,line.color));
                if(this.maxScroll>0){
                    const y=bodyTop+available-controlsH, bw=34;
                    this.scrollUp=box(tx,y,bw,27); this.scrollDown=box(rx+rw-pad-bw,y,bw,27);
                    for(const [r,t,enabled] of [[this.scrollUp,'▲',this.scroll>0],[this.scrollDown,'▼',this.scroll<this.maxScroll]]){
                        panel(b,r.x,r.y,r.w,r.h,'#799ac6',enabled?'#354d70':'#263449');label(b,t,r.x,r.y,r.w,r.h,16,enabled?'#ffffff':'#77869b','center');
                    }
                    label(b,`${this.scroll+1}–${Math.min(lines.length,this.scroll+rows)} / ${lines.length}`,tx+bw+4,y,tw-2*bw-8,27,15,'#b9c9df','center');
                }
            }
            if(this.warning) label(b,this.warning,0,footY-26,w,23,15,'#ffd166','center');
            const bw=Math.min(w,220);this.footer=box(Math.floor((w-bw)/2),footY,bw,38);
            panel(b,this.footer.x,this.footer.y,this.footer.w,this.footer.h,'#799ac6','#354d70');
            label(b,this.mode==='detail'?'返回小卡冊':this.mode==='reward'?'收下並繼續':'關閉小卡冊',this.footer.x,this.footer.y,bw,38,19,'#ffffff','center');
            this._artStamp=this.artStamp;
        }
        update() { super.update(); if(this.artStamp!==this._artStamp)this.refresh(); }
    }
    function currentMap(){const s=SceneManager._scene;return s instanceof Scene_Map?s:null;}
    function buttonAllowed(s){
        if(window.ScamRescue?.active())return false;
        return !!(s.isActive() && !SceneManager.isSceneChanging() && !s.isFading() && !s._scbOverlay && book().visible && (!INTRO || $gameSwitches.value(INTRO)) && !$gameMap.isEventRunning() && !$gameMessage.isBusy() && !$gameTimer.isWorking() && !$gamePlayer.isTransferring() && !s._antiPhone && !s._antiCard && !s._encounterEffectDuration && !(window.AntiScam && window.AntiScam.hudTheme && window.AntiScam.hudTheme.blocked(s)));
    }
    function openOverlay(s,mode,id=0,player=false,interpreter=null,recordFV=true){
        if(!s || s._scbOverlay) return false;
        if(mode==='reward' && !book().owned.includes(id)) return false;
        if(mode==='book' && player && !buttonAllowed(s)) return false;
        if($gameMessage.isBusy() || $gameTimer.isWorking() || s._antiPhone || s._antiCard) { console.warn('[ScamCardBook] 請先結束對話／倒數／手機或成績卡畫面');return false; }
        const layer=new WindowLayer(), [ox,oy]=layerOffset();layer.x=ox;layer.y=oy;
        const w=Math.min(mode==='reward'?792:740,Graphics.boxWidth-24),h=Math.min(mode==='reward'?600:554,Graphics.boxHeight-24);
        const overlay=new CardOverlay(new Rectangle(Math.floor((Graphics.boxWidth-w)/2),Math.floor((Graphics.boxHeight-h)/2),w,h),mode,id);
        const shade=new Sprite(new Bitmap(Graphics.width,Graphics.height));shade.bitmap.fillAll('rgba(0,0,0,0.60)');
        s.addChild(shade);s.addChild(layer);layer.addChild(overlay);
        s._scbOverlay=overlay;s._scbLayer=layer;s._scbShade=shade;s._scbOpeningGuard=true;
        if(s._scbButton)s._scbButton.hide();
        if(s._scbDecisionButton)s._scbDecisionButton.hide();
        if(s._antiScamHud)s._antiScamHud.hide();
        $gameTemp.clearDestination();s._touchCount=0;s.menuCalling=false;
        if(interpreter)interpreter.setWaitMode(WAIT);
        // Log only once per actual opening, not per frame, and never change current level.
        if(mode==='book'&&player&&!record('KR','開啟防詐知識小卡冊','player'))overlay.warning='學習紀錄未寫入，請通知研究者';
        if(mode==='reward'&&!book().presented.includes(id)){
            if(!recordFV||record('FV','首次查看NO.'+no(id)+'小卡及識詐回饋','system'))book().presented.push(id);
            else overlay.warning='學習紀錄未寫入，請通知研究者';
        }
        overlay.refresh();return true;
    }
    function closeOverlay(s){
        if(!s || !s._scbOverlay)return;
        const o=s._scbOverlay,l=s._scbLayer,d=s._scbShade;
        l.removeChild(o);s.removeChild(l);s.removeChild(d);
        o.destroy({children:true,texture:false,baseTexture:false});l.destroy();
        d.bitmap.destroy();d.destroy();
        s._scbOverlay=null;s._scbLayer=null;s._scbShade=null;
        $gameTemp.clearDestination();s._touchCount=0;s.menuCalling=false;
        // Block carry-over of the close key/click into the map.
        s._scbInputGuard=true;
    }
    function goBack(s){const o=s._scbOverlay;SoundManager.playCancel();if(o.mode==='detail'){o.mode='book';o.id=0;o.scroll=0;o.refresh();}else closeOverlay(s);}
    function choose(s,id){
        const o=s._scbOverlay;if(!valid(id)||!book().owned.includes(id)){SoundManager.playBuzzer();return;}
        o.mode='detail';o.id=id;o.selected=id;o.scroll=0;SoundManager.playOk();
        if(!record('KR','主動複習NO.'+no(id)+'小卡','player'))o.warning='學習紀錄未寫入，請通知研究者';
        o.refresh();
    }
    function scrollDetail(o,delta){
        const next=Math.max(0,Math.min(o.maxScroll,o.scroll+delta));
        if(next!==o.scroll){o.scroll=next;o.refresh();}
    }
    function updateOverlay(s){
        const o=s._scbOverlay;s._scbLayer.update();
        if(s._scbOpeningGuard){if(TouchInput.isPressed()||Input.isPressed('ok')||Input.isPressed('cancel')||Input.isPressed('menu'))return;s._scbOpeningGuard=false;Input.clear();TouchInput.clear();return;}
        if(Input.isTriggered('cancel')||Input.isTriggered('menu')||TouchInput.isCancelled()){goBack(s);return;}
        if(TouchInput.isTriggered()){
            const [x,y]=touchIn(o);
            if(hit(o.footer,x,y)){goBack(s);return;}
            if(o.mode!=='book'){if(hit(o.scrollUp,x,y))scrollDetail(o,-3);else if(hit(o.scrollDown,x,y))scrollDetail(o,3);return;}
            if(o.mode==='book'){
                const i=o.rects.findIndex(r=>hit(r,x,y));if(i>=0){o.selected=i+1;choose(s,i+1);if(o.mode==='book')o.refresh();}
            }
            return;
        }
        if(o.mode!=='book'){
            if(TouchInput.wheelY>=20||Input.isRepeated('down'))scrollDetail(o,1);
            else if(TouchInput.wheelY<=-20||Input.isRepeated('up'))scrollDetail(o,-1);
            else if(Input.isRepeated('pagedown'))scrollDetail(o,5);
            else if(Input.isRepeated('pageup'))scrollDetail(o,-5);
            if(Input.isTriggered('ok'))goBack(s);return;
        }
        let next=o.selected;
        if(Input.isRepeated('left'))next=Math.max(1,next-1);
        else if(Input.isRepeated('right'))next=Math.min(COUNT,next+1);
        else if(Input.isRepeated('up'))next=Math.max(1,next-5);
        else if(Input.isRepeated('down'))next=Math.min(COUNT,next+5);
        if(next!==o.selected){o.selected=next;SoundManager.playCursor();o.refresh();}
        if(Input.isTriggered('ok'))choose(s,o.selected);
    }
    const _buttons=Scene_Map.prototype.createButtons;
    Scene_Map.prototype.createButtons=function(){
        _buttons.apply(this,arguments);
        const right=this._menuButton?this._menuButton.x-8:Graphics.boxWidth-6;
        const w=Math.min(Math.max(120,Number(P.buttonWidth)||180),Math.max(120,right-4));
        const x=Math.max(0,right-w-Math.max(0,Number(P.buttonOffsetX)||0));
        this._scbButton=new CardButton(new Rectangle(x,6,w,40));
        this._scbButton.hide();this.addWindow(this._scbButton);
        this._scbDecisionButton=new DecisionButton(new Rectangle(x,51,w,40));
        this._scbDecisionButton.hide();this.addWindow(this._scbDecisionButton);
    };
    const _update=Scene_Map.prototype.update;
    Scene_Map.prototype.update=function(){
        if(this._scbOverlay){updateOverlay(this);return;}
        if(this._scbInputGuard){
            // Skip until the input used to close the modal is released, without advancing map time.
            if(TouchInput.isPressed()||Input.isPressed('ok')||Input.isPressed('cancel')||Input.isPressed('menu'))return;
            this._scbInputGuard=false;Input.clear();TouchInput.clear();return;
        }
        const d=this._scbDecisionButton,route=decisionRoute();
        if(d){
            d.visible=!!route&&decisionAllowed(this);d.setEnabled(decisionReady(route));
            if(d.visible&&TouchInput.isTriggered()){
                const [ox,oy]=layerOffset();
                if(hit(box(d.x,d.y,d.width,d.height),TouchInput.x-ox,TouchInput.y-oy)){
                    if(!startDecision(this,route)){ $gameTemp.clearDestination();this._touchCount=0;TouchInput.clear();SoundManager.playBuzzer(); }
                    return;
                }
            }
        }
        const b=this._scbButton;
        if(b){b.visible=buttonAllowed(this);if(b.visible&&TouchInput.isTriggered()){
            const [ox,oy]=layerOffset();if(hit(box(b.x,b.y,b.width,b.height),TouchInput.x-ox,TouchInput.y-oy)){
                if(openOverlay(this,'book',0,true)){SoundManager.playOk();return;}
            }
        }}
        _update.apply(this,arguments);
        if(b&&!this._scbOverlay)b.visible=buttonAllowed(this);
        if(d){const r=decisionRoute();d.visible=!!r&&decisionAllowed(this);d.setEnabled(decisionReady(r));}
    };
    const _terminate=Scene_Map.prototype.terminate;
    Scene_Map.prototype.terminate=function(){if(this._scbOverlay)closeOverlay(this);if(this._scbButton)this._scbButton.hide();if(this._scbDecisionButton)this._scbDecisionButton.hide();_terminate.apply(this,arguments);};
    const _wait=Game_Interpreter.prototype.updateWaitMode;
    Game_Interpreter.prototype.updateWaitMode=function(){if(this._waitMode===WAIT){const s=currentMap();if(s&&s._scbOverlay)return true;this._waitMode='';return false;}return _wait.apply(this,arguments);};
    function grant(id){id=Number(id);if(!valid(id))throw Error('小卡編號須為 1～13');if(!book().owned.includes(id)){book().owned.push(id);book().owned.sort((a,b)=>a-b);}return id;}
    function cmd(name,fn){PluginManager.registerCommand(NAME,name,function(args){try{fn.call(this,args||{});}catch(e){console.error('[ScamCardBook]',e);if(typeof alert==='function')alert('ScamCardBook：'+e.message);}});}
    function requiredOpen(mode,id,interpreter,recordFV=true){if(!openOverlay(currentMap(),mode,id,false,interpreter,recordFV))throw Error('無法開啟小卡畫面：請在地圖事件中結束對話、倒數及其他畫面後使用');}
    cmd('grant',function(a){const id=grant(a.cardId);if(a.showNow!=='false')requiredOpen('reward',id,this);});
    cmd('show',function(a){const id=Number(a.cardId);if(!valid(id)||!book().owned.includes(id))throw Error('尚未取得此小卡');requiredOpen('reward',id,this);});
    cmd('reward',function(a){const id=grant(a.cardId);requiredOpen('reward',id,this,a.recordFV!=='false');});
    cmd('open',function(){requiredOpen('book',0,this);});
    cmd('visibility',function(a){book().visible=a.visible!=='false';});
    cmd('reset',function(){ $gameSystem._scamCardBook=fresh(); });
    // Read-only convenience for development. All writes use plugin commands.
    window.ScamCardBook=Object.freeze({data:()=>JSON.parse(JSON.stringify(book()))});
})();
