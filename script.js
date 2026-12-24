/************************************************************
 * TAX404
 * Trade Bar Text Simplification Patch
 * (Removed "You" from "You Owe" / "You Collect" on player card
 *  outstanding debt trade button and aligned wording app-wide)
 *
 * Integrated user-supplied Endgame & Outstanding Debts code (2025-11-21).
 * - Functions showEndgame, collectOutstandingDebtors, showOutstandingDebtsPopup,
 *   getPropertyCap, clampCoins/Properties (+ debounced schedulers),
 *   loadEndgame, getTaxBracketMessage, getAuditRiskLevel,
 *   calculateFinalTaxes, openFinalDetailSheet, exitToSetup,
 *   restorePlayerNamesAndSetup already existed.
 * - Replaced originals with user-provided definitions (mostly identical).
 * - Kept QuickPad auto-close behavior when opening final detail sheet,
 *   and retained escapeHtml, popup, tooltip, donation logic.
 *
 * UPDATED (2025-11-21 POOF ANIMATION):
 * - Added visual "poof" of in-progress normal card streak blocks when
 *   Charity is selected and an active (partial) streak exists.
 *
 * UPDATED (2025-11-21 CLEAR DEBTS DIALOG TEXT REVISIONS):
 * - Clear Debts dialog button texts revised per user instructions.
 *
 * UPDATED (2025-11-21 QUICKPAD CLEAR BUTTON RENAME):
 * - QuickPad footer "Clear All" renamed to "Clear Debts".
 *
 * UPDATED (2025-11-21 CATEGORY THUMB CLEAR):
 * - Clicking category thumbnail toggles an X button overlay.
 * - X button clears that specific category debt (both directions).
 *
 * UPDATED (2025-11-21 HIDE X ON OUTSIDE CLICK):
 * - If user clicks anywhere outside a thumbnail (or its clear button),
 *   any visible X overlay is hidden.
 *
 * UPDATED (2025-11-21 CONDITIONAL CLEAR DEBTS BUTTON ENABLE):
 * - "Clear Debts" footer button in QuickPad is now disabled (greyed out)
 *   when there is NO debt (both directions zero) between the active player
 *   and the opponent column currently in focus (centered column).
 *   It becomes enabled only when at least one category has a non-zero debt.
 *
 * UPDATED (2025-11-21 THUMBNAIL CLICK ZERO-DEBT GUARD):
 * - If a category thumbnail is clicked and that category has zero net debt
 *   between the players, do NOT show the X overlay.
 *
 * UPDATED (2025-11-21 SCROLL ARROW INTRO):
 * - Added a translucent pulsing arrow indicating horizontal scroll hint
 *   for QuickPad when >2 players.
 *
 * UPDATED (2025-11-21 ARROWHEAD REVISION):
 * - Scroll hint changed to standalone thicker arrowhead (no circle, no tail).
 *
 * UPDATED (2025-11-21 ARROW SYMBOL REPLACEMENT):
 * - Scroll hint arrow uses ❯ character.
 *
 * UPDATED (2025-11-21 ARROW POSITION MOVE):
 * - Scroll hint arrow moved to the right side middle of the player column header box.
 *
 * UPDATED (2025-11-22 QUICKPAD HEADER DEBT BAR):
 * - QuickPad header debt bar now matches active player card visual intensity
 *   (non-dim) while remaining non-interactive (full width override).
 *
 * UPDATED (2025-11-22 POWER CARDS GROUP):
 * - Added hidden "Power Cards" group in QuickPad.
 * - Toggle button "Show/Hide Power Cards" added to column header.
 * - Toggling affects all opponent columns globally.
 * - Column height adjusts automatically.
 *
 * FIX (2025-11-22):
 * - Fixed syntax error in variable name `maxPropsAmong`.
 *
 * UPDATED (2025-11-22 REORDER POWER CARDS):
 * - Moved "Show/Hide Power Cards" button out of header to top of list.
 * - Reordered categories: Power Cards group now appears ABOVE Haggie when shown.
 *
 * UPDATED (2025-11-22 QUICKPAD HEADER SUBTITLE):
 * - Removed player name from title "Record Debts".
 * - Added subtitle line below title: "PlayerName ❮ ❯ OpponentName".
 * - Opponent name updates dynamically based on focused column.
 *
 * UPDATED (2025-11-23 REVERT):
 * - Removed JS Axis Locking.
 *
 * FIX (2025-11-23 HTML PLACEHOLDER FIX):
 * - Updated ensureSheetElements and ensurePopupElements to correctly
 *   populate empty placeholder divs found in static HTML.
 *
 * UPDATED (2025-11-23 BUTTON TEXT UPDATE):
 * - Replaced arrow symbols on QuickPad category buttons with dynamic text.
 * - Red button: "Borrow" (when <=0) or "Settle" (when >0).
 * - Green button: "Lend" (when >=0) or "Repay" (when <0).
 *
 * UPDATED (2025-11-23 TERMINOLOGY UPDATE):
 * - Changed status bar text from "Owe" to "Debt" and "Collect" to "Credit".
 * 
 * UPDATED (2025-11-23 SUBTITLE SYMBOL UPDATE):
 * - Changed subtitle separator from "❮ ❯" to "⇄".
 * - Utilized new CSS class .qp-arrow-sep for styling (thicker, beige).
 *
 * UPDATED (2025-11-24 TERMINOLOGY UPDATE):
 * - Changed status bar text from "Debt" to "Borrowed" and "Credit" to "Loaned".
 * 
 * UPDATED (2025-11-24 BUTTON TEXT UPDATE):
 * - Renamed QuickPad buttons: "Borrow" -> "Owe", "Lend" -> "Due".
 * 
 * UPDATED (2025-11-24 BUTTON COLOR UPDATE):
 * - "Settle" button changed to Blue.
 * - "Repay" button changed to Beige.
 * 
 * UPDATED (2025-11-24 STATUS BAR UPDATE):
 * - Changed status bar text: "Borrowed" -> "Owe", "Loaned" -> "Due".
 * 
 * UPDATED (2025-11-24 PROPERTY STACK PRICE):
 * - Added visual control for "Property Stack Price" (3-10, default 5).
 * 
 * UPDATED (2025-11-24 COLUMN HEADER SUBTITLE):
 * - Moved the "Player A ⇄ Player B" relationship text from the main header
 *   directly into each opponent column header.
 * 
 * UPDATED (2025-11-24 GRIP REMOVAL):
 * - Removed the "quick-pad-grip" (small horizontal line) from the header.
 * 
 * UPDATED (2025-11-24 TERMINOLOGY UPDATE):
 * - Changed "Due" to "Get" in QuickPad buttons and debt summary bars.
 * 
 * UPDATED (2025-11-24 CLEAR DEBTS POPUP UPDATE):
 * - Changed "collects" to "gets" in the green button on the Clear Debts dialog.
 * 
 * UPDATED (2025-11-24 SCROLL ARROW REMOVAL):
 * - Removed the pulsing scroll hint arrow from the outstanding debts sheet.
 * 
 * UPDATED (2025-11-24 BUTTON SWAP):
 * - Swapped the position of "Get/Repay" and "Owe/Settle" buttons in QuickPad.
 * 
 * UPDATED (2025-11-24 STATUS BAR SWAP):
 * - Swapped the position of "Get" and "Owe" segments in debt summary bars and column headers.
 * 
 * UPDATED (2025-11-24 COLORED ARROWS):
 * - Replaced "⇄" with colored arrows: Right (Red) and Left (Green).
 * 
 * UPDATED (2025-11-24 REVERT SWAP):
 * - Reverting button and status bar swap: "Owe/Settle" (Red) back to Left, "Get/Repay" (Green) back to Right.
 * 
 * UPDATED (2025-11-25 ACTIVE NAME COLOR):
 * - Highlighted the Active Player's name in QuickPad headers with gold (#d4af7f).
 * 
 * UPDATED (2025-11-25 HEADER ARROW CENTERING):
 * - Wrapped header names in spans to support grid layout for perfect arrow centering.
 * 
 * UPDATED (2025-11-25 SUMMARY CENTERING):
 * - Wrapped column summary separator `|` in a span to support grid layout for perfect centering.
 * 
 * UPDATED (2025-11-26 SELECTED COLUMN LOGIC):
 * - Implemented explicit column selection logic for QuickPad.
 * - On large screens, the "Clear Debts" button targets the selected column (clicked or tapped)
 *   rather than relying solely on the centered column.
 * - On mobile screens, scrolling still auto-selects the center column.
 ************************************************************/

const PLAYER_NAME_MAX = 10;
const MAX_PLAYERS = 7;
const MAX_TOTAL_COINS = 100;

let players = [];
let currentPlayerIndex = 0;

let timerInterval = null;
let timeLeft = 60;
let timerRunningState = true;

let disallowedNormalCards = [];
let lastPlayerNames = [];

let suppressScrollSelect = false;

let normalDonated = 0;
let powerDonated = 0;
let tempProgress = 0;
let tookCharityThisTurn = false;

let propertyStackPrice = 5; // Default Property Stack Price

/* Shared session: each phone owns one player and mirrors the table. */
let applyingRemote = false;
let sharedScreen = "none";
let sharedPhase = "";
let sharedClock = null;
let playerPublishTimer = null;

function isShared(){
  return !!(window.TaxSession && TaxSession.active);
}
function turnPlayerIndex(){
  if(isShared() && TaxSession.view){
    const view = TaxSession.view();
    const id = view && view.turn && view.turn.playerId;
    if(id){
      const i = players.findIndex(p => p && p.id === id);
      if(i >= 0) return i;
    }
  }
  return currentPlayerIndex;
}
function syncTurnIndex(){
  const idx = turnPlayerIndex();
  if(players[idx]) currentPlayerIndex = idx;
  return currentPlayerIndex;
}
function isLocalTurn(){
  if(!isShared()) return true;
  const p = players[turnPlayerIndex()];
  return !!(p && p.id && p.id === TaxSession.playerId);
}
function canControlTurn(){
  return !isShared() || isLocalTurn();
}
function sheetPlayerIndex(){
  if(isShared() && TaxSession.playerId){
    const i = players.findIndex(p => p && p.id === TaxSession.playerId);
    if(i >= 0) return i;
  }
  return currentPlayerIndex;
}
function publishLocalPlayer(){
  if(!isShared() || applyingRemote) return;
  if(playerPublishTimer){ clearTimeout(playerPublishTimer); playerPublishTimer = null; }
  const p = players.find(x => x && x.id === TaxSession.playerId);
  if(!p) return;
  const onTurn = players[currentPlayerIndex] && players[currentPlayerIndex].id === p.id;
  TaxSession.publishPlayer({
    name: p.name,
    joinedAt: p.joinedAt,
    streaks: p.streaks || 0,
    powerCards: p.powerCards || 0,
    progress: p.progress || 0,
    normalDonated: onTurn ? normalDonated : (p.normalDonated || 0),
    powerDonated: onTurn ? powerDonated : (p.powerDonated || 0),
    tookCharity: onTurn ? !!tookCharityThisTurn : !!p.tookCharity,
    coins: publishedCoinEntry(p),
    properties: publishedPropEntry(p),
    calculated: playerFiled(p) && !!p.calculated,
    left: false
  });
}
function schedulePlayerPublish(){
  if(!isShared() || applyingRemote) return;
  if(playerPublishTimer) clearTimeout(playerPublishTimer);
  playerPublishTimer = setTimeout(publishLocalPlayer, 70);
}
function publishDebtCell(a, b, cat){
  if(!isShared() || applyingRemote) return;
  if(!players[a] || !players[b] || !players[a].id || !players[b].id) return;
  TaxSession.publishDebt(players[a].id, players[b].id, cat, getNetDebtValue(a, b, cat));
}
function publishDebtPair(a, b){
  if(!isShared() || applyingRemote) return;
  debtCategories.forEach(cat => publishDebtCell(a, b, cat));
}

/* Debt Data */
// Original definition maintained for reference, but reordered in buildQuickPadContent
const debtCategoriesOriginal = [
  "Haggie","Stomp&Bray","Lawffy","Finnley","Hoobert","Droolski","Vinnie","Twiggles",
  "Mav","Clauseby","Buckley","Bugsy","Wiggy","Squeak","Beebo","Wally","Tillie","Moozy"
];

const powerCardCategories = [
  "Stomp&Bray","Lawffy","Finnley","Hoobert","Droolski","Vinnie","Twiggles"
];

/* 
   Reordered list logic:
   1. Power Cards
   2. Haggie (Money)
   3. Normal Cards
*/
function getReorderedCategories() {
  const others = debtCategoriesOriginal.filter(c => !powerCardCategories.includes(c) && c !== "Haggie");
  // Power Cards first, then Haggie, then others
  return [...powerCardCategories, "Haggie", ...others];
}

const debtCategories = getReorderedCategories(); // Use this for all logic now

const debtCategoryGroups = {
  "Money": ["Haggie"],
  "Power Cards": ["Stomp&Bray","Lawffy","Finnley","Hoobert","Droolski","Vinnie","Twiggles"],
  "Normal Cards": ["Mav","Clauseby","Buckley","Bugsy","Wiggy","Squeak","Beebo","Wally","Tillie","Moozy"]
};
let debtGroupCollapsed = {};
Object.keys(debtCategoryGroups).forEach(g => debtGroupCollapsed[g] = false);

let debts = [];
let totalAssetsForResults = 0;
let showPowerCardsGroup = false;

function ensureSheetElements(){
  // 1. Debt Sheet
  let d = document.getElementById('debtSheetOverlay');
  if(!d){
    d = document.createElement('div');
    d.id = 'debtSheetOverlay';
    document.body.appendChild(d);
  }
  // If the inner container is missing, inject it
  if(!document.getElementById('debtSheet')){
    d.innerHTML = '<div class="debt-sheet" id="debtSheet"></div>';
  }

  // 2. Final Detail Sheet
  let f = document.getElementById('finalDetailSheetOverlay');
  if(!f){
    f = document.createElement('div');
    f.id = 'finalDetailSheetOverlay';
    f.className = 'dimOverlay';
    document.body.appendChild(f);
  }
  if(!document.getElementById('finalDetailSheet')){
    f.innerHTML = '<div class="final-detail-sheet" id="finalDetailSheet"></div>';
  }

  // 3. Quick Pad
  let q = document.getElementById('quickPadOverlay');
  if(!q){
    q = document.createElement('div');
    q.id = 'quickPadOverlay';
    document.body.appendChild(q);
  }
  if(!document.getElementById('quickPad')){
    q.innerHTML = '<div class="quick-pad" id="quickPad"></div>';
  }
}
ensureSheetElements();

/* ---------- Utility ---------- */
function getImageName(name){
  return `Characters/${name.toLowerCase().replace(/&/g,"-").replace(/ /g,"-")}.png`;
}
function sumYouOwe(a,b){ return debtCategories.reduce((s,c)=>s+(debts[a][b][c]||0),0); }
function sumTheyOwe(a,b){ return debtCategories.reduce((s,c)=>s+(debts[b][a][c]||0),0); }
function aggregateTotals(idx){
  let owe=0, collect=0;
  for(let i=0;i<players.length;i++){
    if(i===idx) continue;
    owe += sumYouOwe(idx,i);
    collect += sumTheyOwe(idx,i);
  }
  return { owe, collect, net: collect - owe };
}

/* ---- Debt helpers ---- */
function normalizeCategory(a,b,cat){
  const you=debts[a][b][cat]||0;
  const they=debts[b][a][cat]||0;
  if(you>0 && they>0){
    if(you===they){ debts[a][b][cat]=0; debts[b][a][cat]=0; }
    else if(you>they){ debts[a][b][cat]=you-they; debts[b][a][cat]=0; }
    else { debts[b][a][cat]=they-you; debts[a][b][cat]=0; }
  }
}
function normalizePair(a,b){ debtCategories.forEach(cat=>normalizeCategory(a,b,cat)); }
function clearAllDebtsBetween(a,b){
  debtCategories.forEach(cat=>{
    debts[a][b][cat]=0; debts[b][a][cat]=0;
  });
}
function clearDirectional(a,b,direction){
  debtCategories.forEach(cat=>{
    if(direction==='a-b') debts[a][b][cat]=0;
    else debts[b][a][cat]=0;
  });
}
function clearSingleCategory(a,b,cat){
  debts[a][b][cat]=0;
  debts[b][a][cat]=0;
}

/* Net helpers */
function getNetDebtValue(a,b,cat){
  const youOwe = debts[a][b][cat]||0;
  const theyOwe = debts[b][a][cat]||0;
  if(youOwe>0) return -youOwe;
  if(theyOwe>0) return theyOwe;
  return 0;
}
function setNetDebtValue(a,b,cat,val){
  if(val===0){
    debts[a][b][cat]=0; debts[b][a][cat]=0;
  } else if(val>0){
    debts[b][a][cat]=val; debts[a][b][cat]=0;
  } else {
    debts[a][b][cat]=-val; debts[b][a][cat]=0;
  }
}

/* ---------- Donation visuals ---------- */
function resetDonationState(){
  normalDonated=0;
  powerDonated=0;
  tookCharityThisTurn=false;
  tempProgress = players[currentPlayerIndex] ? players[currentPlayerIndex].progress : 0;
  if(isShared()){
    const p = players[currentPlayerIndex];
    if(p){
      normalDonated = p.normalDonated || 0;
      powerDonated = p.powerDonated || 0;
      tookCharityThisTurn = !!p.tookCharity;
      tempProgress = p.progress || 0;
    }
  }
}
function computeDonationVisuals(){
  const idx = isShared() ? sheetPlayerIndex() : currentPlayerIndex;
  const p=players[idx] || { progress:0, streaks:0, powerCards:0 };
  const live = idx === currentPlayerIndex && canControlTurn();
  const prev = live ? tempProgress : (p.progress || 0);
  const donated = live ? normalDonated : 0;
  const power = live ? powerDonated : 0;
  const total=prev+donated;
  const remainder=total%5;
  const blocksToShow=(remainder===0 && total>0)?5:remainder;

  let prevLeft=0;
  if(total>0){
    const prevUsed=Math.min(prev,total-blocksToShow);
    prevLeft=prev-prevUsed;
    if(prevLeft<0) prevLeft=0;
    if(blocksToShow<prevLeft) prevLeft=blocksToShow;
  }
  const gold=prevLeft, gray=Math.max(0,blocksToShow-gold);
  const streaksThisTurn=Math.floor((prev+donated)/5);
  const breaksPreview=(p.streaks||0)+(p.powerCards||0)+power+streaksThisTurn;
  return { blocks: streakBlocksHtml(gold, gray), breaksPreview, gold, gray };
}
function streakBlocksHtml(gold, gray){
  let blocks="";
  for(let i=0;i<5;i++){
    if(i<gold) blocks += '<div class="donate-block progress-prev"></div>';
    else if(i<gold+gray) blocks += '<div class="donate-block progress-new"></div>';
    else blocks += '<div class="donate-block-empty"></div>';
  }
  return blocks;
}
function buildTaxBreaksHeader(value, interactive){
  const interactiveAttrs = interactive
    ? `data-interactive="1" tabindex="0" role="button" aria-haspopup="dialog" aria-expanded="false"`
    : "";
  return `
    <div class="tb-head${interactive ? " has-tooltip" : ""}" id="taxBreaksBadge" ${interactiveAttrs} aria-label="Tax breaks earned">
      <div class="tb-head-label">Tax Breaks Earned</div>
      <div class="tb-head-num" id="taxBreaksValue">${value}</div>
      ${ interactive ? `<div class="tb-tooltip" role="tooltip" id="taxBreaksTooltip" aria-hidden="true">
               Five normal cards earn 1 tax break.<br>
               Each power card counts as 1.
             </div>` : "" }
    </div>`;
}

/* ---------- Tax breaks badge ---------- */
/* ---------- Debt Summary Bars ---------- */
function debtTotalMarkup(label, n){
  const sign = n ? (label === "Receivables" ? "+" : "-") : "";
  return `<span class="ds-label">${label}</span><span class="ds-num">${sign}${n}</span>`;
}
function setDebtTotal(el, label, n){
  if(!el) return;
  el.innerHTML = debtTotalMarkup(label, n);
}
function buildDebtSummaryBar(idx=currentPlayerIndex, { interactive=true, idOverride=null } = {}){
  const { owe, collect } = aggregateTotals(idx);
  const idAttr = idOverride ? ` id="${idOverride}"` : (interactive ? ' id="debtSummaryBar"' : '');
  const oweHtml = debtTotalMarkup("Payables", owe);
  const collectHtml = debtTotalMarkup("Receivables", collect);
  if(interactive){
    return `
        <div class="debt-summary-bar debt-trade-bar"${idAttr} role="button" tabindex="0" aria-label="Receivables and payables">
        <div class="trade-seg seg-collect"><span class="ds-collect">${collectHtml}</span></div>
        <div class="trade-seg seg-owe"><span class="ds-owe">${oweHtml}</span></div>
      </div>`;
  } else {
    return `
      <div class="debt-summary-bar debt-trade-bar passive"${idAttr} aria-label="Receivables and payables">
        <div class="trade-seg seg-collect"><span class="ds-collect">${collectHtml}</span></div>
        <div class="trade-seg seg-owe"><span class="ds-owe">${oweHtml}</span></div>
      </div>`;
  }
}

/* ---------- Player card sections ---------- */
function sheetDebtWidget(kind, n, interactive){
  const pay = kind === "pay";
  const label = pay ? "Payables" : "Receivables";
  const sign = n ? (pay ? "-" : "+") : "";
  const tag = interactive ? "button" : "div";
  const type = interactive ? ' type="button"' : "";
  const id = interactive ? ` id="${pay ? "payablesBtn" : "receivablesBtn"}"` : "";
  const numId = interactive ? ` id="${pay ? "dockPayablesNum" : "dockReceivablesNum"}"` : "";
  return `<${tag}${type} class="sheet-debt ${pay ? "is-pay" : "is-rec"}"${id}>
    <span class="ds-label">${label}</span>
    <span class="ds-num"${numId}>${sign}${n}</span>
  </${tag}>`;
}
function playerSheetCard(name, inner, idx, interactive){
  const label = escapeHtml(name || "Player");
  const totals = (typeof idx === "number" && idx >= 0 && players[idx]) ? aggregateTotals(idx) : { owe: 0, collect: 0 };
  return `
    <section class="player-sheet-card" aria-label="${label}">
      <div class="sheet-name-row">
        ${sheetDebtWidget("rec", totals.collect, !!interactive)}
        <h2 class="player-sheet-name">${label}</h2>
        ${sheetDebtWidget("pay", totals.owe, !!interactive)}
      </div>
      ${inner}
    </section>`;
}
function buildInactiveCardSection(p, index){
  const breaksTotal = (p.streaks||0) + (p.powerCards||0);
  return `
    <div class="donation-section inactive">
      ${playerSheetCard(p && p.name, `
        ${buildTaxBreaksHeader(breaksTotal, false)}
      `, index, false)}
    </div>
  `;
}
function buildActiveCardSection(p){
  const { blocks, breaksPreview } = computeDonationVisuals();
  const powerShown = canControlTurn() ? powerDonated : 0;
  const idx = isShared() ? sheetPlayerIndex() : currentPlayerIndex;
  return `
    <div class="donation-section">
      ${buildPropertyStackPriceControl()}
      ${playerSheetCard(p && p.name, `
      ${buildTradeDock()}
      ${buildTaxBreaksHeader(breaksPreview, canControlTurn())}
      <div class="donation-bars">
        <div class="donate-label-inline">
          Normal Cards Donated
          <span class="info-icon has-tooltip" id="normalCardsInfo"
                data-interactive="1" tabindex="0" role="button"
                aria-haspopup="dialog" aria-expanded="false"
                aria-label="Normal Cards Donation Info">
            ⓘ
            <div class="tb-tooltip" role="tooltip" aria-hidden="true">
              Each streak (5 cards) = 1 Tax Break
            </div>
          </span>
        </div>
        <div class="donate-row buttons-row">
          <button type="button" id="minusNormal" class="btn-round alt" aria-label="Decrease normal donations">-</button>
          <div class="normal-cards-container" id="normalCardsContainer">${blocks}</div>
          <button type="button" id="plusNormal" class="btn-round" aria-label="Increase normal donations">+</button>
        </div>
        <div class="donate-label-inline" style="margin-top:0;">Power Cards or Haggies Donated</div>
        <div class="donate-row buttons-row">
          <button type="button" id="minusPower" class="btn-round alt" aria-label="Decrease power donations">-</button>
          <div class="power-circle-container">
            <div class="power-circle${powerShown===0?' zero':''}" id="powerCircle">${powerShown}</div>
          </div>
          <button type="button" id="plusPower" class="btn-round" aria-label="Increase power donations">+</button>
        </div>
        <button type="button" id="tookCharityBtn" class="donation-btn charity-circle" data-variant="primary" aria-pressed="false" aria-label="Took from Charity">Took<br>from<br>Charity</button>
      </div>
      `, idx, true)}
    </div>`;
}

/* ---------- Commit current player's donations ---------- */
function commitActivePlayerTurn(){
  const i=currentPlayerIndex;
  const p=players[i];
  if(!p) return;

  if(tookCharityThisTurn){
    if(p.progress>0) disallowedNormalCards[i]+=p.progress;
    p.progress=0;
  } else {
    const total=(p.progress||0)+normalDonated;
    const streaks=Math.floor(total/5);
    p.streaks=(p.streaks||0)+streaks;
    p.progress=total%5;
    p.powerCards=(p.powerCards||0)+powerDonated;
  }

  normalDonated=0;
  powerDonated=0;
  tookCharityThisTurn=false;
  tempProgress=p.progress;
  closeQuickPad();
}

/* ---------- Layout / Scroll ---------- */
function lockElementBox(el){
  if(!el || el.dataset.lockedSize) return;
  const w=el.offsetWidth, h=el.offsetHeight;
  el.style.boxSizing='border-box';
  el.style.width=w+'px';
  el.style.height=h+'px';
  el.dataset.lockedSize='1';
}
function setPlayerRowEdgePadding(){
  const row=document.getElementById('playerCardsRow');
  if(!row) return;
  const first=row.querySelector('.player-card'); if(!first) return;
  const pad=Math.max(16,(row.clientWidth/2)-(first.offsetWidth/2));
  row.style.paddingLeft=pad+'px';
  row.style.paddingRight=pad+'px';
}
function scrollToActiveCard(instant=false){
  setTimeout(()=>{
    const row=document.getElementById('playerCardsRow');
    const active=row?row.querySelector('.player-card.active'):null;
    if(active && row){
      const rr=row.getBoundingClientRect(), ar=active.getBoundingClientRect();
      const left=row.scrollLeft + (ar.left+ar.width/2)-(rr.left+rr.width/2);
      if(instant){
        const prev=row.style.scrollBehavior;
        row.style.scrollBehavior='auto';
        row.scrollTo({left});
        requestAnimationFrame(()=>row.style.scrollBehavior=prev);
      } else row.scrollTo({left,behavior:'smooth'});
    }
  },0);
}

/* ---------- Switching active card ---------- */
function applyActiveToCard(cardElem, playerIndex){
  currentPlayerIndex = playerIndex;
  resetDonationState();
  cardElem.classList.add('active');
  cardElem.classList.toggle('turn-locked', isShared() && !isLocalTurn());
  cardElem.classList.toggle('is-you', isShared() && players[playerIndex] && players[playerIndex].id === TaxSession.playerId);
  const inner=cardElem.querySelector('.player-card-inner');
  if(inner) inner.innerHTML = buildActiveCardSection(players[playerIndex]);
  bindTimerClick();
  attachDebtBarHandler();
  bindDonationControls();
  initInteractiveTooltips();
  updateDonationButtonsState();
  refreshOverviewOnly();
  resetDonationTimer();
  lockElementBox(cardElem.querySelector('#tookCharityBtn'));
  updateSessionBar();
}
function applyInactiveToCard(cardElem, playerIndex){
  cardElem.classList.remove('active');
  cardElem.classList.remove('turn-locked');
  const inner=cardElem.querySelector('.player-card-inner');
  if(inner) inner.innerHTML = buildInactiveCardSection(players[playerIndex], playerIndex);
}
function switchToIndex(nextIndex, center=false){
  if(nextIndex===currentPlayerIndex) return;
  if(isShared() && !applyingRemote) return;
  if(!(isShared() && applyingRemote)) commitActivePlayerTurn();
  const row=document.getElementById('playerCardsRow');
  if(!row) return;
  const cards=[...row.querySelectorAll('.player-card')];
  const oldCard=cards[currentPlayerIndex];
  const newCard=cards[nextIndex];
  if(oldCard) applyInactiveToCard(oldCard,currentPlayerIndex);
  if(newCard) applyActiveToCard(newCard,nextIndex);
  if(center) scrollToActiveCard(false);
}

/* ---------- Donation controls ---------- */
function updateDonationButtonsState(){
  const activeCard=document.querySelector('.player-card.active')||document;
  const minusN=activeCard.querySelector('#minusNormal');
  const plusN =activeCard.querySelector('#plusNormal');
  const minusP=activeCard.querySelector('#minusPower');
  const plusP =activeCard.querySelector('#plusPower');
  const charity=activeCard.querySelector('#tookCharityBtn');

  if(isShared() && !isLocalTurn()){
    [minusN,plusN,minusP,plusP,charity].forEach(el=>{
      if(!el) return;
      el.disabled = true;
      el.style.visibility = "visible";
      el.style.pointerEvents = "none";
    });
    return;
  }

  const disabled=tookCharityThisTurn;
  if(minusN) minusN.disabled = disabled || normalDonated===0;
  if(plusN)  plusN.disabled  = disabled || (normalDonated+tempProgress)>=20;
  if(minusP) minusP.disabled = disabled || powerDonated===0;
  if(plusP) plusP.disabled  = disabled || powerDonated>=20;

  [minusN,plusN,minusP,plusP].forEach(el=>{
    if(!el) return;
    el.style.visibility = 'visible';
    el.classList.toggle('is-charity-off', tookCharityThisTurn);
  });

  if(charity){
    lockElementBox(charity);
    charity.setAttribute('aria-pressed', tookCharityThisTurn? 'true':'false');
    charity.classList.toggle('danger', tookCharityThisTurn);
    charity.innerHTML='Took<br>from<br>Charity';

    const hasDonationEntry = (normalDonated > 0) || (powerDonated > 0);
    charity.disabled = hasDonationEntry;
    charity.classList.toggle('is-donate-off', hasDonationEntry);
    charity.style.visibility = 'visible';
    charity.style.pointerEvents = hasDonationEntry ? 'none' : 'auto';
    charity.setAttribute('aria-hidden', 'false');
  }
}
function bindDonationControls(){
  if(isShared() && !isLocalTurn()) return;
  const activeCard=document.querySelector('.player-card.active')||document;
  const minusN=activeCard.querySelector('#minusNormal');
  const plusN =activeCard.querySelector('#plusNormal');
  const minusP=activeCard.querySelector('#minusPower');
  const plusP =activeCard.querySelector('#plusPower');
  const charity=activeCard.querySelector('#tookCharityBtn');

  if(minusN) minusN.onclick=()=>{ if(!minusN.disabled && normalDonated>0){ normalDonated--; updateDonationDynamic(); } };
  if(plusN)  plusN.onclick =()=>{ if(!plusN.disabled && (normalDonated+tempProgress)<20){ normalDonated++; updateDonationDynamic(); } };
  if(minusP) minusP.onclick=()=>{ if(!minusP.disabled && powerDonated>0){ powerDonated--; updateDonationDynamic(); } };
  if(plusP) plusP.onclick =()=>{ if(!plusP.disabled && powerDonated<20){ powerDonated++; updateDonationDynamic(); } };

  if(charity) charity.onclick=()=>{
    if(charity.disabled) return;
    const wasCharity = tookCharityThisTurn;
    tookCharityThisTurn=!tookCharityThisTurn;

    if(!wasCharity && tookCharityThisTurn && tempProgress > 0){
      const container = activeCard.querySelector('#normalCardsContainer');
      if(container){
        const prevBlocks = container.querySelectorAll('.progress-prev');
        prevBlocks.forEach(b=>b.classList.add('poof-out'));
        setTimeout(()=>{
          if(tookCharityThisTurn){
            container.innerHTML = '<div class="donate-block-empty"></div>'.repeat(5);
          }
        },460);
      }
    } else if(wasCharity && !tookCharityThisTurn){
      updateDonationDynamic();
    }

    updateDonationButtonsState();
    schedulePlayerPublish();
  };
}
function updateDonationDynamic(){
  if(isShared() && !isLocalTurn()) return;
  const activeCard=document.querySelector('.player-card.active')||document;
  const { blocks, breaksPreview } = computeDonationVisuals();
  const blocksContainer=activeCard.querySelector('#normalCardsContainer');
  if(blocksContainer && !tookCharityThisTurn){
    blocksContainer.innerHTML=blocks;
  } else if(blocksContainer && tookCharityThisTurn){
    blocksContainer.innerHTML='<div class="donate-block-empty"></div>'.repeat(5);
  }
  const powerCircle=activeCard.querySelector('#powerCircle');
  if(powerCircle){
    powerCircle.textContent=powerDonated;
    powerCircle.classList.toggle('zero', powerDonated===0);
  }
  const badgeVal=activeCard.querySelector('#taxBreaksValue');
  const badge=activeCard.querySelector('#taxBreaksBadge');
  if(badgeVal){
    const cur=parseInt(badgeVal.textContent||'0',10);
    if(badge && breaksPreview>cur && !tookCharityThisTurn){
      badge.classList.remove('earned'); void badge.offsetWidth; badge.classList.add('earned');
      setTimeout(()=>badge && badge.classList.remove('earned'),480);
    }
    const shown = players[isShared() ? sheetPlayerIndex() : currentPlayerIndex] || { streaks:0, powerCards:0 };
    badgeVal.textContent= tookCharityThisTurn ? ((shown.streaks||0)+(shown.powerCards||0)+powerDonated) : breaksPreview;
  }
  updateDonationButtonsState();
  refreshOverviewOnly();
  schedulePlayerPublish();
}

/* ---------- Tooltip System ---------- */
function positionTooltip(trigger, tooltip){
  if(!trigger || !tooltip) return;
  tooltip.classList.remove('flip');
  tooltip.style.left='50%';
  tooltip.style.top='100%';
  tooltip.style.bottom='auto';
  tooltip.style.transform='translate(-50%,4px)';

  requestAnimationFrame(()=>{
    const margin=8;
    const tRect=trigger.getBoundingClientRect();
    const ttRect=tooltip.getBoundingClientRect();
    let shift=0;
    if(ttRect.left < margin) shift = margin - ttRect.left;
    else if(ttRect.right > window.innerWidth - margin) shift = (window.innerWidth - margin) - ttRect.right;

    const spaceBelow = window.innerHeight - tRect.bottom;
    const needed = ttRect.height + 18;
    let flipped=false;
    if(spaceBelow < needed){
      tooltip.classList.add('flip');
      tooltip.style.top='auto';
      tooltip.style.bottom='100%';
      flipped=true;
    }
    const ttRect2=tooltip.getBoundingClientRect();
    if(flipped && ttRect2.top < margin){
      tooltip.classList.remove('flip');
      tooltip.style.top='100%';
      tooltip.style.bottom='auto';
    }
    const translateBase = tooltip.classList.contains('flip') ? 'translate(-50%,-10px)' : 'translate(-50%,4px)';
    tooltip.style.transform = shift!==0 ? translateBase.replace('-50%', `calc(-50% + ${shift}px)`) : translateBase;
  });
}

function initInteractiveTooltips(){
  document.querySelectorAll('.tb-open').forEach(el=>{
    el.classList.remove('tb-open');
    el.setAttribute('aria-expanded','false');
    const tt=el.querySelector('.tb-tooltip');
    if(tt) tt.setAttribute('aria-hidden','true');
  });

  const activeScope = document.querySelector('.player-card.active');
  if(!activeScope) return;
  const triggers = activeScope.querySelectorAll('[data-interactive="1"].has-tooltip');
  let openTrigger = null;

  function close(trigger){
    if(!trigger) return;
    trigger.classList.remove('tb-open');
    trigger.setAttribute('aria-expanded','false');
    const t=trigger.querySelector('.tb-tooltip');
    if(t) t.setAttribute('aria-hidden','true');
    if(openTrigger===trigger) openTrigger=null;
  }
  function open(trigger){
    if(openTrigger && openTrigger!==trigger) close(openTrigger);
    const t=trigger.querySelector('.tb-tooltip');
    if(!t) return;
    trigger.classList.add('tb-open');
    trigger.setAttribute('aria-expanded','true');
    t.setAttribute('aria-hidden','false');
    positionTooltip(trigger,t);
    openTrigger=trigger;
  }
  function toggle(trigger){
    if(trigger.classList.contains('tb-open')) close(trigger); else open(trigger);
  }

  triggers.forEach(tr=>{
    tr.addEventListener('click', e=>{
      e.stopPropagation();
      toggle(tr);
    });
    tr.addEventListener('keydown', e=>{
      if(e.key==='Enter' || e.key===' '){
        e.preventDefault(); toggle(tr);
      } else if(e.key==='Escape'){
        close(tr);
      }
    });
  });

  document.addEventListener('click', e=>{
    if(openTrigger && !openTrigger.contains(e.target)) close(openTrigger);
  }, { capture:true });

  document.addEventListener('keydown', e=>{
    if(e.key==='Escape' && openTrigger) close(openTrigger);
  });

  window.addEventListener('resize', ()=>{
    if(openTrigger){
      const t=openTrigger.querySelector('.tb-tooltip');
      if(t) positionTooltip(openTrigger,t);
    }
  }, { passive:true });
}

/* ---------- Property Stack Price Logic ---------- */
function setPropertyStackPrice(val) {
  if(isShared() && !applyingRemote && !isLocalTurn()) return;
  const changed = propertyStackPrice !== val;
  propertyStackPrice = val;
  updatePSPVisuals();
  if(isShared() && !applyingRemote && window.TaxSession){
    TaxSession.publishPrice(val);
    if(changed) publishPriceNotice(val);
  }
}
function publishPriceNotice(price){
  const p = players[sheetPlayerIndex()];
  const notice = {
    id: "price-" + Date.now(),
    name: (p && p.name) || "A player",
    kind: "price",
    price: price
  };
  if(window.TaxSession && TaxSession.publishNotice) TaxSession.publishNotice(notice);
  else showTableNotice(tableNoticeText(notice), notice.id, notice.kind);
}

function updatePSPVisuals(){
  const boxes = document.querySelectorAll('.psp-box');
  boxes.forEach(b => {
    const v = parseInt(b.dataset.val, 10);
    if(v === propertyStackPrice) b.classList.add('selected');
    else b.classList.remove('selected');
  });
}

function buildPropertyStackPriceControl(){
  const opts = [3,4,5,6,7,8,9,10];
  const boxes = opts.map(n => {
    const sel = n === propertyStackPrice ? ' selected' : '';
    return `<div class="psp-box${sel}" data-val="${n}" onclick="setPropertyStackPrice(${n})">${n}</div>`;
  }).join('');
  
  const locked = isShared() && !isLocalTurn() ? " psp-locked" : "";
  return `
    <div class="property-stack-price-container${locked}">
      <div class="psp-label">Property Stack Price</div>
      <div class="psp-options">${boxes}</div>
    </div>
  `;
}

/* ---------- Render cards ---------- */
function bindOwnSheet(){
  bindTimerClick();
  attachDebtBarHandler();
  bindTradeDock();
  bindDonationControls();
  initInteractiveTooltips();
  updateDonationButtonsState();
  refreshOverviewOnly();
  resetDonationTimer();
  const card = document.querySelector(".own-sheet-row .player-card");
  if(card) lockElementBox(card.querySelector("#tookCharityBtn"));
}
function renderOwnSheet(rebuild){
  ensureSheetElements();
  syncTurnIndex();
  const idx = sheetPlayerIndex();
  const p = players[idx];
  if(!p) return;
  if(isLocalTurn()) resetDonationState();
  const locked = !isLocalTurn();
  const section = buildActiveCardSection(p);
  const mc = document.getElementById("mainGameContainer");
  if(!mc) return;
  const row = document.querySelector(".own-sheet-row");
  if(!rebuild && row){
    const card = row.querySelector(".player-card");
    if(card){
      card.dataset.index = String(idx);
      card.classList.add("active", "is-you");
      card.classList.toggle("turn-locked", locked);
      const inner = card.querySelector(".player-card-inner");
      if(inner) inner.innerHTML = section;
    }
    const psp = document.querySelector(".property-stack-price-container");
    if(psp) psp.classList.toggle("psp-locked", locked);
    bindOwnSheet();
    return;
  }
  const cardHtml = `
    <div class="player-card active${locked ? " turn-locked" : ""} is-you" data-index="${idx}">
      <div class="player-card-inner">${section}</div>
    </div>`;
  mc.innerHTML = `
    ${sessionBarHtml()}
    <div class="player-cards-scroll-container">
      <div class="player-cards-row own-sheet-row" id="playerCardsRow">${cardHtml}</div>
    </div>`;
  bindSessionBar();
  bindOwnSheet();
  paintEndgameButton();
  syncBrandDock();
}
function showPlayerCards(){
  debtPaintSeen = new Map();
  ensureSheetElements();
  if(isShared()){
    renderOwnSheet(true);
    return;
  }
  resetDonationState();
  let html='';
  for(let i=0;i<players.length;i++){
    const p=players[i];
    const section = i===currentPlayerIndex ? buildActiveCardSection(p) : buildInactiveCardSection(p,i);
    const active = i===currentPlayerIndex;
    const you = isShared() && p.id && TaxSession.playerId && p.id===TaxSession.playerId;
    const locked = active && isShared() && !you;
    html+=`
      <div class="player-card${active?' active':''}${locked?' turn-locked':''}${you?' is-you':''}" data-index="${i}">
        <div class="player-card-inner">${section}</div>
      </div>`;
  }
  const mc=document.getElementById('mainGameContainer');
  if(mc){
    mc.innerHTML=`
      ${sessionBarHtml()}
      <div class="player-cards-scroll-container">
        <div class="player-cards-row" id="playerCardsRow">${html}</div>
      </div>
      `;
  }
  bindSessionBar();
  setPlayerRowEdgePadding();
  scrollToActiveCard(true);
  setupCardScrollSync();
  setupPlayerCardClicks();
  bindTimerClick();
  attachDebtBarHandler();
  bindTradeDock();
  bindDonationControls();
  initInteractiveTooltips();
  updateDonationButtonsState();
  refreshOverviewOnly();
  resetDonationTimer();
  lockElementBox(document.querySelector('.player-card.active #tookCharityBtn'));
  paintEndgameButton();
}

/* ---------- Scroll & click selection ---------- */
function setupPlayerCardClicks(){
  setTimeout(()=>{
    const row=document.getElementById('playerCardsRow'); if(!row) return;
    [...row.querySelectorAll('.player-card')].forEach((card,i)=>{
      card.onclick=()=>{
        if(isShared()) return;
        if(i===currentPlayerIndex) return;
        suppressScrollSelect=true;
        switchToIndex(i,true);
        setTimeout(()=>suppressScrollSelect=false,250);
      };
    });
  },0);
}
function setupCardScrollSync(){
  let raf=null;
  const detect=()=>{
    const row=document.getElementById('playerCardsRow'); if(!row) return;
    if(isShared()) return;
    if(suppressScrollSelect) return;
    const cards=[...row.querySelectorAll('.player-card')];
    if(!cards.length) return;
    const rr=row.getBoundingClientRect();
    const center=rr.left+rr.width/2;
    let min=Infinity, idx=currentPlayerIndex;
    cards.forEach((c,i)=>{
      const r=c.getBoundingClientRect();
      const d=Math.abs(center-(r.left+r.width/2));
      if(d<min){ min=d; idx=i; }
    });
    if(idx!==currentPlayerIndex) switchToIndex(idx,false);
  };
  setTimeout(()=>{
    const row=document.getElementById('playerCardsRow'); if(!row) return;
    row.addEventListener('scroll',()=>{
      if(raf) cancelAnimationFrame(raf);
      raf=requestAnimationFrame(detect);
    },{passive:true});
  },0);
}

/* ---------- Debt summary refresh ---------- */
let debtPaintSeen = new Map();
function flashDebtButton(el){
  if(!el) return;
  el.dataset.debtFlashes = String((Number(el.dataset.debtFlashes) || 0) + 1);
  el.classList.remove("is-flashing");
  void el.offsetWidth;
  el.classList.add("is-flashing");
  const token = el.dataset.debtFlashes;
  const done = (ev)=>{
    if(ev.animationName !== "debtFlashPay" && ev.animationName !== "debtFlashRec") return;
    el.removeEventListener("animationend", done);
    el.removeEventListener("animationcancel", done);
    if(ev.type !== "animationend" || el.dataset.debtFlashes !== token) return;
    el.classList.remove("is-flashing");
  };
  el.addEventListener("animationend", done);
  el.addEventListener("animationcancel", done);
}
function paintDockDebts(){
  document.querySelectorAll(".player-card").forEach(card => {
    const idx = parseInt(card.dataset.index, 10);
    if(isNaN(idx)) return;
    const totals = aggregateTotals(idx);
    const payEl = card.querySelector(".sheet-debt.is-pay");
    const recEl = card.querySelector(".sheet-debt.is-rec");
    const pay = payEl && payEl.querySelector(".ds-num");
    const rec = recEl && recEl.querySelector(".ds-num");
    if(pay) pay.textContent = (totals.owe ? "-" : "") + totals.owe;
    if(rec) rec.textContent = (totals.collect ? "+" : "") + totals.collect;
    const key = (players[idx] && players[idx].id) || ("local-" + idx);
    const prev = debtPaintSeen.get(key);
    debtPaintSeen.set(key, { owe: totals.owe, collect: totals.collect });
    if(!prev) return;
    const mine = !isShared() || idx === sheetPlayerIndex();
    if(!mine) return;
    if(prev.owe !== totals.owe) flashDebtButton(payEl);
    if(prev.collect !== totals.collect) flashDebtButton(recEl);
  });
}
function refreshOverviewOnly(){
  paintDockDebts();
  const bar=document.getElementById('debtSummaryBar');
  if(bar){
    const { owe, collect } = aggregateTotals(isShared() ? sheetPlayerIndex() : currentPlayerIndex);
    const oweSpan=bar.querySelector('.ds-owe');
    const collectSpan=bar.querySelector('.ds-collect');
    setDebtTotal(oweSpan, "Payables", owe);
    setDebtTotal(collectSpan, "Receivables", collect);
  }

  document.querySelectorAll('.player-card').forEach(card=>{
    const idx = parseInt(card.dataset.index,10);
    if(isNaN(idx) || idx === currentPlayerIndex) return;
    const passiveBar = card.querySelector('.debt-summary-bar.passive');
    if(passiveBar){
      const { owe, collect } = aggregateTotals(idx);
      const oweSpan = passiveBar.querySelector('.ds-owe');
      const collectSpan = passiveBar.querySelector('.ds-collect');
      setDebtTotal(oweSpan, "Payables", owe);
      setDebtTotal(collectSpan, "Receivables", collect);
    }
  });

  updateQuickPadTotals();
  refreshTradeDockLabels();
  const outstanding = document.getElementById("outstandingOverlay");
  if(outstanding && outstanding.style.display === "flex") renderOutstandingList();
}

/* ---------- QuickPad ---------- */
let quickPadOpen=false;
let selectedQuickPadOpponent = null; // Explicitly tracked selection

let tradeCat = "Haggie";
let tradeOpponentIndex = 0;

function tradeActionLabels(net){
  return {
    left: net > 0 ? "Received" : net < 0 ? "Owe" : "Get",
    right: net < 0 ? "Paid" : net > 0 ? "Get" : "Owe"
  };
}
function tradeActionForLabel(label){
  return (label === "Get" || label === "Paid") ? "get" : "owe";
}
function tradeBadgeText(net){
  return net > 0 ? "+" + net : String(net);
}
function tradeBadgeMarkup(net){
  if(!net) return "";
  const side = net > 0 ? "is-get" : "is-owe";
  const text = tradeBadgeText(net);
  const wide = String(Math.abs(net)).length >= 3 ? " is-3" : "";
  return `<span class="trade-badge ${side}${wide}">${text}</span>`;
}
function paintTradeBadges(){
  const row = document.getElementById("tradeCharRow");
  if(!row) return;
  const me = isShared() ? sheetPlayerIndex() : currentPlayerIndex;
  if(!players[me] || !players[tradeOpponentIndex] || tradeOpponentIndex === me) return;
  row.querySelectorAll(".trade-char").forEach(btn=>{
    const cat = btn.dataset.cat;
    if(!cat) return;
    const net = getNetDebtValue(me, tradeOpponentIndex, cat);
    let badge = btn.querySelector(":scope > .trade-badge");
    if(!net){
      if(badge) badge.remove();
      return;
    }
    if(!badge){
      badge = document.createElement("span");
      badge.className = "trade-badge";
      btn.appendChild(badge);
    }
    const text = tradeBadgeText(net);
    badge.classList.toggle("is-get", net > 0);
    badge.classList.toggle("is-owe", net < 0);
    badge.classList.toggle("is-3", String(Math.abs(net)).length >= 3);
    badge.textContent = text;
  });
}
function tradePartnerIndexes(me){
  const partners = [];
  for(let i = 0; i < players.length; i++) if(i !== me) partners.push(i);
  if(!isShared() || isLocalTurn() || me !== sheetPlayerIndex()) return partners;
  const active = turnPlayerIndex();
  return partners.filter(i => i === active);
}
function tradeButtonClass(label){
  if(label === "Received") return "owe is-settle";
  if(label === "Paid") return "get is-repay";
  if(label === "Get") return "get";
  return "owe";
}
function quickPadButtonClass(label){
  if(label === "Received") return "qp-btn qp-collect qp-settle";
  if(label === "Paid") return "qp-btn qp-owe qp-repay";
  if(label === "Get") return "qp-btn qp-collect";
  return "qp-btn qp-owe";
}
function paintTradeButton(btn, label){
  if(!btn) return;
  btn.textContent = label;
  btn.className = "trade-btn " + tradeButtonClass(label);
  btn.dataset.action = tradeActionForLabel(label);
}
function outstandingPowerCategories(me, opponent){
  if(me == null || opponent == null || me === opponent) return [];
  if(!debts[me] || !debts[me][opponent] || !debts[opponent] || !debts[opponent][me]) return [];
  return powerCardCategories.filter(cat => getNetDebtValue(me, opponent, cat) !== 0);
}
function visibleTradeCategories(){
  const regular = debtCategories.filter(cat => !powerCardCategories.includes(cat));
  const me = isShared() ? sheetPlayerIndex() : currentPlayerIndex;
  const powers = showPowerCardsGroup
    ? powerCardCategories
    : outstandingPowerCategories(me, tradeOpponentIndex);
  return powers.concat(regular);
}
let tradePowerKey = "";
function visiblePowerKey(){
  const me = isShared() ? sheetPlayerIndex() : currentPlayerIndex;
  const powers = showPowerCardsGroup
    ? powerCardCategories
    : outstandingPowerCategories(me, tradeOpponentIndex);
  return (showPowerCardsGroup ? "all:" : "owed:") + tradeOpponentIndex + ":" + powers.join(",");
}
function tradeCharMarkup(cat, me){
  const on = cat === tradeCat ? " is-center" : "";
  const power = powerCardCategories.includes(cat) ? " is-power" : "";
  const net = getNetDebtValue(me, tradeOpponentIndex, cat);
  return `<button type="button" class="trade-char${on}${power}" data-cat="${escapeHtml(cat)}">
      <span class="trade-thumb">
        <img src="${getImageName(cat)}" alt="">
      </span>
      <span class="trade-name">${escapeHtml(cat)}</span>
      ${tradeBadgeMarkup(net)}
    </button>`;
}
function tradePowerToggleMarkup(){
  const label = showPowerCardsGroup ? "Hide Power Cards" : "Show Power Cards";
  const lines = showPowerCardsGroup ? "Hide<br>Power<br>Cards" : "Show<br>Power<br>Cards";
  return `<button type="button" class="trade-char trade-power-toggle" data-power-toggle="1" aria-pressed="${showPowerCardsGroup ? "true" : "false"}" aria-label="${label}">
      <span class="trade-power-label">${lines}</span>
    </button>`;
}
function tradeCharRowMarkup(me){
  tradePowerKey = visiblePowerKey();
  return tradePowerToggleMarkup() + visibleTradeCategories().map(cat => tradeCharMarkup(cat, me)).join("");
}
function bindTradeCharClicks(row){
  row.querySelectorAll(".trade-char").forEach(el=>{
    el.onclick = ()=>{
      if(el.dataset.powerToggle){
        togglePowerCardsGroup();
        return;
      }
      scrollTradeTo(row, el, true);
    };
  });
}
function refreshTradeCharRow(mode){
  const row = document.getElementById("tradeCharRow");
  if(!row) return;
  const me = isShared() ? sheetPlayerIndex() : currentPlayerIndex;
  if(!players[me] || !players[tradeOpponentIndex] || tradeOpponentIndex === me) return;
  row.innerHTML = tradeCharRowMarkup(me);
  bindTradeCharClicks(row);
  requestAnimationFrame(()=>{
    padTradeCharRow(row);
    const focus = mode === "reveal"
      ? row.querySelector(".trade-char.is-power")
      : row.querySelector('.trade-char[data-cat="' + tradeCat + '"]');
    if(!focus) return;
    scrollTradeTo(row, focus, mode === "reveal");
    markTradeCenter(row, focus);
    if(focus.dataset.cat) tradeCat = focus.dataset.cat;
    refreshTradeDockLabels();
  });
}
function syncOutstandingPowerCards(){
  const row = document.getElementById("tradeCharRow");
  if(!row || visiblePowerKey() === tradePowerKey) return;
  const me = isShared() ? sheetPlayerIndex() : currentPlayerIndex;
  const owed = outstandingPowerCategories(me, tradeOpponentIndex);
  if(!showPowerCardsGroup && powerCardCategories.includes(tradeCat) && !owed.includes(tradeCat)) tradeCat = "Haggie";
  refreshTradeCharRow("keep");
}
function buildTradeDock(){
  const me = isShared() ? sheetPlayerIndex() : currentPlayerIndex;
  const others = tradePartnerIndexes(me);
  if(!others.length) return "";
  if(!others.includes(tradeOpponentIndex)) tradeOpponentIndex = others[0];
  if(!debtCategories.includes(tradeCat)) tradeCat = "Haggie";
  else if(!showPowerCardsGroup && powerCardCategories.includes(tradeCat) && !outstandingPowerCategories(me, tradeOpponentIndex).includes(tradeCat)) tradeCat = "Haggie";
  const chars = tradeCharRowMarkup(me);
  const net = getNetDebtValue(me, tradeOpponentIndex, tradeCat);
  const labels = tradeActionLabels(net);
  return `
    <div class="trade-dock" id="tradeDock">
      <div class="trade-scroll" id="tradeCharRow">${chars}</div>
      ${tradePartnerRowHtml(others)}
      <div class="trade-actions">
        <button type="button" id="tradeGetBtn" class="trade-btn ${tradeButtonClass(labels.left)}" data-action="${tradeActionForLabel(labels.left)}">${labels.left}</button>
        <button type="button" id="tradeOweBtn" class="trade-btn ${tradeButtonClass(labels.right)}" data-action="${tradeActionForLabel(labels.right)}">${labels.right}</button>
      </div>
    </div>`;
}
function tradePartnerRowHtml(partners){
  if(partners.length === 1){
    const i = partners[0];
    return `<div class="trade-partner-lock" id="tradePlayerRow">${escapeHtml(players[i].name)}</div>`;
  }
  const people = partners.map(i=>{
    const on = i === tradeOpponentIndex ? " is-center" : "";
    return `<button type="button" class="trade-player${on}" data-opponent="${i}">${escapeHtml(players[i].name)}</button>`;
  }).join("");
  return `<div class="trade-scroll" id="tradePlayerRow">${people}</div>`;
}
function padTradeRow(row){
  const first = row.firstElementChild;
  if(!first || !row.clientWidth) return;
  const pad = Math.max(0, (row.clientWidth - first.offsetWidth) / 2);
  row.style.paddingLeft = pad + "px";
  row.style.paddingRight = pad + "px";
}
function padTradeCharRow(row){
  const toggle = row.querySelector(".trade-power-toggle");
  const chars = [...row.querySelectorAll(".trade-char[data-cat]")];
  const first = chars[0];
  const last = chars[chars.length - 1];
  if(!first || !row.clientWidth){
    padTradeRow(row);
    return;
  }
  const gap = parseFloat(getComputedStyle(row).columnGap || getComputedStyle(row).gap) || 0;
  const lead = toggle ? toggle.offsetWidth + gap : 0;
  const padLeft = Math.max(0, (row.clientWidth - first.offsetWidth) / 2 - lead);
  const padRight = Math.max(0, (row.clientWidth - last.offsetWidth) / 2);
  row.style.paddingLeft = padLeft + "px";
  row.style.paddingRight = padRight + "px";
}
function tradeItemCenter(row, el){
  const rowRect = row.getBoundingClientRect();
  const elRect = el.getBoundingClientRect();
  return row.scrollLeft + (elRect.left - rowRect.left) + elRect.width / 2;
}
function scrollTradeTo(row, el, smooth){
  if(!row || !el) return;
  const left = tradeItemCenter(row, el) - row.clientWidth / 2;
  row.scrollTo({ left: Math.max(0, left), behavior: smooth ? "smooth" : "auto" });
}
function markTradeCenter(row, el){
  row.querySelectorAll(".is-center").forEach(node => node.classList.remove("is-center"));
  el.classList.add("is-center");
}
function centeredTradeItem(row){
  const items = [...row.children].filter(el => !el.dataset.powerToggle);
  if(!items.length || !row.clientWidth) return null;
  const mid = row.scrollLeft + row.clientWidth / 2;
  let best = items[0];
  let dist = Infinity;
  items.forEach(el=>{
    const c = tradeItemCenter(row, el);
    const d = Math.abs(c - mid);
    if(d < dist){ dist = d; best = el; }
  });
  return best;
}
function watchTradeRow(row, onCenter){
  let raf = null;
  const detect = ()=>{
    const el = centeredTradeItem(row);
    if(!el) return;
    onCenter(el);
  };
  row.addEventListener("scroll", ()=>{
    if(raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(detect);
  }, { passive:true });
}
function bindPartnerClicks(row){
  if(!row || !row.classList.contains("trade-scroll")) return;
  row.querySelectorAll(".trade-player").forEach(el=>{
    el.onclick = ()=>{
      onTradePlayerCenter(el);
      scrollTradeTo(row, el, false);
    };
  });
}
function onTradePlayerCenter(el){
  const row = document.getElementById("tradePlayerRow");
  const idx = parseInt(el.dataset.opponent, 10);
  const me = isShared() ? sheetPlayerIndex() : currentPlayerIndex;
  if(!tradePartnerIndexes(me).includes(idx)) return;
  if(idx === tradeOpponentIndex && el.classList.contains("is-center")) return;
  tradeOpponentIndex = idx;
  if(row) markTradeCenter(row, el);
  refreshTradeDockLabels();
}
function watchTradePlayers(row){
  if(!row || !row.classList.contains("trade-scroll") || row.dataset.watched === "1") return;
  row.dataset.watched = "1";
  watchTradeRow(row, onTradePlayerCenter);
}
function renderTradePartnerRow(){
  const row = document.getElementById("tradePlayerRow");
  if(!row) return;
  syncTurnIndex();
  const me = isShared() ? sheetPlayerIndex() : currentPlayerIndex;
  const partners = tradePartnerIndexes(me);
  if(!partners.length) return;
  if(!partners.includes(tradeOpponentIndex)) tradeOpponentIndex = partners[0];
  const sig = partners.length === 1
    ? "lock:" + players[partners[0]].name
    : "scroll:" + partners.map(i => (i === tradeOpponentIndex ? "*" : "") + i).join(",");
  const lockName = partners.length === 1 ? players[partners[0]].name : "";
  const lockClean = partners.length === 1
    && row.classList.contains("trade-partner-lock")
    && row.childElementCount === 0
    && row.textContent.trim() === lockName;
  const scrollClean = partners.length > 1
    && row.classList.contains("trade-scroll")
    && [...row.querySelectorAll(".trade-player")].map(el => el.dataset.opponent).join(",") === partners.map(String).join(",");
  if(lockClean){
    row.dataset.sig = sig;
    return;
  }
  if(scrollClean){
    row.querySelectorAll(".trade-player").forEach(el=>{
      el.classList.toggle("is-center", parseInt(el.dataset.opponent, 10) === tradeOpponentIndex);
    });
    row.dataset.sig = sig;
    watchTradePlayers(row);
    return;
  }
  row.outerHTML = tradePartnerRowHtml(partners);
  const next = document.getElementById("tradePlayerRow");
  if(!next) return;
  next.dataset.sig = sig;
  bindPartnerClicks(next);
  watchTradePlayers(next);
  if(!next.classList.contains("trade-scroll")) return;
  requestAnimationFrame(()=>{
    padTradeRow(next);
    const oppEl = next.querySelector('.trade-player[data-opponent="' + tradeOpponentIndex + '"]');
    scrollTradeTo(next, oppEl, false);
    if(oppEl) markTradeCenter(next, oppEl);
  });
}
function refreshTradeDockLabels(){
  const owe = document.getElementById("tradeOweBtn");
  const get = document.getElementById("tradeGetBtn");
  renderTradePartnerRow();
  if(!owe || !get) return;
  const me = isShared() ? sheetPlayerIndex() : currentPlayerIndex;
  if(!players[me] || !players[tradeOpponentIndex] || tradeOpponentIndex === me) return;
  const net = getNetDebtValue(me, tradeOpponentIndex, tradeCat);
  const labels = tradeActionLabels(net);
  paintTradeButton(get, labels.left);
  paintTradeButton(owe, labels.right);
  paintTradeBadges();
  syncOutstandingPowerCards();
}
function applyTrade(a, b, cat, action){
  if(a < 0 || b < 0 || a === b || !cat || !players[a] || !players[b]) return;
  syncTurnIndex();
  const me = isShared() ? sheetPlayerIndex() : currentPlayerIndex;
  const other = a === me ? b : (b === me ? a : -1);
  if(other < 0 || !tradePartnerIndexes(me).includes(other)) return;
  let net = getNetDebtValue(a, b, cat);
  if(action === "owe") net--;
  else net++;
  setNetDebtValue(a, b, cat, net);
  normalizeCategory(a, b, cat);
  publishDebtCell(a, b, cat);
  refreshOverviewOnly();
}
function applyCenteredTrade(action){
  syncTurnIndex();
  const me = isShared() ? sheetPlayerIndex() : currentPlayerIndex;
  const partners = tradePartnerIndexes(me);
  if(!partners.includes(tradeOpponentIndex)) tradeOpponentIndex = partners[0];
  if(!partners.includes(tradeOpponentIndex)) return;
  applyTrade(me, tradeOpponentIndex, tradeCat, action);
}
function bindTradeDock(){
  const charRow = document.getElementById("tradeCharRow");
  const playerRow = document.getElementById("tradePlayerRow");
  if(!charRow || !playerRow) return;
  const syncChar = (el)=>{
    if(!el || el.dataset.powerToggle || !el.dataset.cat) return;
    if(el.dataset.cat === tradeCat && el.classList.contains("is-center")) return;
    tradeCat = el.dataset.cat;
    markTradeCenter(charRow, el);
    refreshTradeDockLabels();
  };
  watchTradeRow(charRow, syncChar);
  watchTradePlayers(playerRow);
  bindTradeCharClicks(charRow);
  bindPartnerClicks(playerRow);
  const owe = document.getElementById("tradeOweBtn");
  const get = document.getElementById("tradeGetBtn");
  if(owe) owe.onclick = ()=> applyCenteredTrade(owe.dataset.action || "owe");
  if(get) get.onclick = ()=> applyCenteredTrade(get.dataset.action || "get");
  requestAnimationFrame(()=>{
    padTradeCharRow(charRow);
    if(playerRow.classList.contains("trade-scroll")){
      padTradeRow(playerRow);
      const oppEl = playerRow.querySelector('.trade-player[data-opponent="' + tradeOpponentIndex + '"]');
      scrollTradeTo(playerRow, oppEl, false);
      if(oppEl) markTradeCenter(playerRow, oppEl);
    }
    const catEl = [...charRow.querySelectorAll(".trade-char")].find(el => el.dataset.cat === tradeCat);
    scrollTradeTo(charRow, catEl, false);
    if(catEl) markTradeCenter(charRow, catEl);
    refreshTradeDockLabels();
  });
}
function ensureOutstandingOverlay(){
  let el = document.getElementById("outstandingOverlay");
  if(el) return el;
  el = document.createElement("div");
  el.id = "outstandingOverlay";
  el.className = "dimOverlay";
  el.innerHTML = '<div class="outstanding-sheet" id="outstandingSheet"></div>';
  document.body.appendChild(el);
  el.addEventListener("click", (e)=>{ if(e.target === el) closeOutstanding(); });
  return el;
}
function closeOutstanding(){
  const el = document.getElementById("outstandingOverlay");
  if(el) el.style.display = "none";
}
function renderOutstandingList(){
  const sheet = document.getElementById("outstandingSheet");
  if(!sheet) return;
  syncTurnIndex();
  const me = isShared() ? sheetPlayerIndex() : currentPlayerIndex;
  const partners = tradePartnerIndexes(me);
  const groups = [];
  for(let i = 0; i < players.length; i++){
    if(i === me) continue;
    const owed = [];
    const owedToMe = [];
    debtCategories.forEach(cat=>{
      const net = getNetDebtValue(me, i, cat);
      if(!net) return;
      const row = { i, cat, net };
      if(net < 0) owed.push(row);
      else if(partners.includes(i)) owedToMe.push(row);
    });
    if(!owed.length && !owedToMe.length) continue;
    groups.push({ name: escapeHtml(players[i].name), owed, owedToMe });
  }
  const owe = aggregateTotals(me).owe;
  const rowHtml = (r)=>{
    const label = r.net > 0 ? "Received" : "Paid";
    const action = r.net > 0 ? "owe" : "get";
    const count = Math.abs(r.net);
    const signed = r.net > 0 ? "+" + count : "-" + count;
    const canAct = partners.includes(r.i);
    const button = canAct
      ? `<button type="button" class="trade-btn outstanding-action ${tradeButtonClass(label)}" data-action="${action}" data-opponent="${r.i}" data-cat="${escapeHtml(r.cat)}">${label}</button>`
      : "";
    const thumbImg = `<img src="${getImageName(r.cat)}" alt="">`;
    const thumb = canAct
      ? `<div class="outstanding-thumb">
          <button type="button" class="outstanding-thumb-btn" data-opponent="${r.i}" data-cat="${escapeHtml(r.cat)}" aria-label="${escapeHtml(r.cat)}">
            ${thumbImg}
          </button>
          <button type="button" class="outstanding-clear" data-opponent="${r.i}" data-cat="${escapeHtml(r.cat)}" aria-label="Clear ${escapeHtml(r.cat)}">✕</button>
        </div>`
      : `<div class="outstanding-thumb">${thumbImg}</div>`;
    return `<div class="outstanding-row ${r.net > 0 ? "is-get" : "is-owe"}">
      ${thumb}
      <div class="outstanding-copy">
        <strong>${escapeHtml(r.cat)}</strong>
      </div>
      <span class="outstanding-count ${r.net > 0 ? "is-plus" : "is-minus"}" aria-label="${r.net > 0 ? "plus" : "minus"} ${count}">${signed}</span>
      ${button}
    </div>`;
  };
  const body = groups.length ? groups.map(g=>`
    <section class="outstanding-player">
      <h4 class="outstanding-player-name">${g.name}</h4>
      ${g.owed.concat(g.owedToMe).map(rowHtml).join("")}
    </section>`).join("") : '<p class="outstanding-empty">No outstanding trades.</p>';
  sheet.innerHTML = `
    <div class="outstanding-head">
      <h3 class="lilita">Outstanding trades</h3>
      <button type="button" id="outstandingClose" class="btn-neutral styled-btn">Done</button>
    </div>
    <div class="outstanding-list">${body}</div>
    <button type="button" id="fileBankruptcyBtn" class="bankruptcy-btn"${owe > 0 ? "" : " disabled"}>File Bankruptcy</button>
    ${canUndoBankruptcy(me) ? `<button type="button" id="undoBankruptcyBtn" class="undo-bankruptcy-btn">Undo</button>` : ""}`;
  const closeBtn = document.getElementById("outstandingClose");
  if(closeBtn) closeBtn.onclick = closeOutstanding;
  const bankruptcyBtn = document.getElementById("fileBankruptcyBtn");
  if(bankruptcyBtn) bankruptcyBtn.onclick = fileBankruptcy;
  const undoBtn = document.getElementById("undoBankruptcyBtn");
  if(undoBtn) undoBtn.onclick = undoBankruptcy;
  sheet.onclick = (e)=>{
    const clearBtn = e.target.closest(".outstanding-clear");
    if(clearBtn){
      clearOutstandingCategory(me, parseInt(clearBtn.dataset.opponent, 10), clearBtn.dataset.cat);
      return;
    }
    const thumb = e.target.closest(".outstanding-thumb-btn");
    if(thumb){
      const wrap = thumb.closest(".outstanding-thumb");
      const open = wrap.classList.contains("show-clear");
      sheet.querySelectorAll(".outstanding-thumb.show-clear").forEach(el => el.classList.remove("show-clear"));
      if(!open) wrap.classList.add("show-clear");
      return;
    }
    sheet.querySelectorAll(".outstanding-thumb.show-clear").forEach(el => el.classList.remove("show-clear"));
    const actionBtn = e.target.closest(".outstanding-action");
    if(!actionBtn) return;
    applyTrade(me, parseInt(actionBtn.dataset.opponent, 10), actionBtn.dataset.cat, actionBtn.dataset.action);
  };
}
function clearOutstandingCategory(me, opponent, cat){
  if(!cat || !players[me] || !players[opponent]) return;
  if(!tradePartnerIndexes(me).includes(opponent)) return;
  clearSingleCategory(me, opponent, cat);
  publishDebtCell(me, opponent, cat);
  refreshOverviewOnly();
}
let pendingBankruptcy = null;
function canUndoBankruptcy(me){
  const p = players[me];
  return !!(pendingBankruptcy && p && pendingBankruptcy.playerId === p.id && pendingBankruptcy.cells.length);
}
function rememberWipedDebt(playerId, name, otherId, cat, amount){
  if(!pendingBankruptcy || pendingBankruptcy.playerId !== playerId){
    pendingBankruptcy = { playerId: playerId, name: name, cells: [] };
  }
  const existing = pendingBankruptcy.cells.find(c => c.id === otherId && c.cat === cat);
  if(existing) existing.amount += amount;
  else pendingBankruptcy.cells.push({ id: otherId, cat: cat, amount: amount });
}
function publishBankruptcyNotice(name, kind){
  const notice = { id: (kind || "bankruptcy") + "-" + Date.now(), name: name, kind: kind };
  if(isShared() && window.TaxSession && TaxSession.publishNotice) TaxSession.publishNotice(notice);
  else showTableNotice(tableNoticeText(notice), notice.id, notice.kind);
}
function tableNoticeText(n){
  if(!n || !n.name) return "";
  if(n.kind === "bankruptcy-denied") return n.name + "'s bankruptcy denied";
  if(n.kind === "bankruptcy") return n.name + " filed Bankruptcy";
  if(n.kind === "price" && n.price != null) return n.name + " changed the Property Stack Price to " + n.price;
  if(n.kind === "flip" && n.target) return n.name + " used Flip-Flop. " + n.target + "'s turn.";
  return "";
}
function fileBankruptcy(){
  const me = isShared() ? sheetPlayerIndex() : currentPlayerIndex;
  const p = players[me];
  if(!p) return;
  if(aggregateTotals(me).owe <= 0) return;
  pendingBankruptcy = null;
  let wiped = false;
  for(let i = 0; i < players.length; i++){
    if(i === me || !players[i] || !players[i].id) continue;
    debtCategories.forEach(cat=>{
      const amount = debts[me][i][cat] || 0;
      if(amount > 0){
        rememberWipedDebt(p.id, p.name || "A player", players[i].id, cat, amount);
        debts[me][i][cat] = 0;
        publishDebtCell(me, i, cat);
        wiped = true;
      }
    });
  }
  if(!wiped) return;
  refreshOverviewOnly();
  publishBankruptcyNotice(p.name || "A player", "bankruptcy");
}
function undoBankruptcy(){
  const me = isShared() ? sheetPlayerIndex() : currentPlayerIndex;
  const p = players[me];
  if(!canUndoBankruptcy(me) || !p) return;
  const cells = pendingBankruptcy.cells.slice();
  pendingBankruptcy = null;
  cells.forEach(cell=>{
    const i = players.findIndex(pl => pl && pl.id === cell.id);
    if(i < 0) return;
    debts[me][i][cell.cat] = (debts[me][i][cell.cat] || 0) + cell.amount;
    publishDebtCell(me, i, cell.cat);
  });
  refreshOverviewOnly();
  publishBankruptcyNotice(p.name || "A player", "bankruptcy-denied");
}
const seenNotices = {};
let noticeTimer = null;
function showTableNotice(text, id, kind){
  if(id && seenNotices[id]) return;
  if(id) seenNotices[id] = true;
  let el = document.getElementById("tableNotice");
  if(!el){
    el = document.createElement("div");
    el.id = "tableNotice";
    el.className = "table-notice";
    el.setAttribute("role", "status");
    el.onclick = hideTableNotice;
    document.body.appendChild(el);
  }
  el.classList.toggle("is-price", kind === "price");
  el.classList.toggle("is-flip", kind === "flip");
  el.textContent = text;
  el.classList.add("is-on");
  if(noticeTimer) clearTimeout(noticeTimer);
  noticeTimer = setTimeout(hideTableNotice, 5200);
}
function hideTableNotice(){
  const el = document.getElementById("tableNotice");
  if(el) el.classList.remove("is-on");
}
function showOutstandingTrades(){
  if(players.length < 2) return;
  ensureOutstandingOverlay();
  renderOutstandingList();
  document.getElementById("outstandingOverlay").style.display = "flex";
}
function attachDebtBarHandler(){
  ["payablesBtn", "receivablesBtn"].forEach(id => {
    const btn = document.getElementById(id);
    if(!btn || btn.dataset.bound) return;
    btn.dataset.bound = "1";
    btn.onclick = showOutstandingTrades;
  });
  const bar=document.getElementById('debtSummaryBar');
  if(!bar) return;
  const openList = ()=> showOutstandingTrades();
  bar.onclick=(e)=>{ e.preventDefault(); openList(); };
  bar.onkeydown=(e)=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openList(); } };
}

function openQuickPad(){
  if(quickPadOpen) return;
  ensureSheetElements();
  buildQuickPadContent();
  const overlay=document.getElementById('quickPadOverlay');
  const pad=document.getElementById('quickPad');
  overlay.style.display='flex';
  document.body.classList.add('modal-open');
  
  // Initialize selection
  selectedQuickPadOpponent = null;
  requestAnimationFrame(()=>{
    pad.classList.add('open');
    const centerIdx = getGeometricCenterColumnIndex();
    updateSelectedQuickPadColumn(centerIdx);
  });

  quickPadOpen=true;
  bindQuickPadEvents();
  bindTimerClick();
  updateTimerDisplays();
  updateQuickPadTotals();
  updateClearDebtsButtonState();
  // Removed call to updateQuickPadSubtitle()
}

function closeQuickPad(){
  if(!quickPadOpen) return;
  const overlay=document.getElementById('quickPadOverlay');
  const pad=document.getElementById('quickPad');
  if(pad) pad.classList.remove('open');
  document.body.classList.remove('modal-open');
  setTimeout(()=>{
    if(overlay) overlay.style.display='none';
    if(pad) pad.innerHTML='';
    quickPadOpen=false;
    selectedQuickPadOpponent = null;
  },380);
}

function togglePowerCardsGroup(){
  showPowerCardsGroup = !showPowerCardsGroup;
  if(!showPowerCardsGroup && powerCardCategories.includes(tradeCat)){
    const me = isShared() ? sheetPlayerIndex() : currentPlayerIndex;
    const owed = outstandingPowerCategories(me, tradeOpponentIndex);
    if(!owed.includes(tradeCat)) tradeCat = "Haggie";
  }
  const pad = document.getElementById('quickPad');
  if(pad){
    pad.querySelectorAll('.qp-cat-row.is-power-card').forEach(row => {
      row.style.display = showPowerCardsGroup ? 'grid' : 'none';
    });
    pad.querySelectorAll('.qp-toggle-btn').forEach(btn => {
      btn.textContent = showPowerCardsGroup ? "Hide Power Cards" : "Show Power Cards";
    });
  }
  refreshTradeCharRow(showPowerCardsGroup ? "reveal" : "keep");
}
if(typeof window!=='undefined') window.togglePowerCardsGroup=togglePowerCardsGroup;

function buildQuickPadContent(){
  const pad=document.getElementById('quickPad');
  if(!pad) return;
  const activeIdx=sheetPlayerIndex();
  const activeName=players[activeIdx].name;

  let columnsHtml='';
  for(let i=0;i<players.length;i++){
    if(i===activeIdx) continue;
    normalizePair(activeIdx,i);
    const owe = sumYouOwe(activeIdx,i);
    const collect = sumTheyOwe(activeIdx,i);

    let catRows='';
    debtCategories.forEach(cat=>{
      normalizeCategory(activeIdx,i,cat);
      const net=getNetDebtValue(activeIdx,i,cat);
      const stateClass = net>0?'positive': net<0?'negative':'neutral';
      const displayVal = net===0?'—': (net>0?`+${net}`:`${net}`);
      
      const isPower = powerCardCategories.includes(cat);
      const powerClass = isPower ? ' is-power-card' : '';
      const displayStyle = (isPower && !showPowerCardsGroup) ? 'style="display:none;"' : '';

      // Determine button labels based on net debt
      const labels = tradeActionLabels(net);
      const leftText = labels.left;
      const rightText = labels.right;
      const leftAction = tradeActionForLabel(leftText) === "get" ? "collect" : "owe";
      const rightAction = tradeActionForLabel(rightText) === "get" ? "collect" : "owe";

      catRows += `
        <div class="qp-cat-row ${stateClass}${powerClass}" ${displayStyle} data-opponent="${i}" data-cat="${cat}">
          <div class="qp-icon" data-opponent="${i}" data-cat="${escapeHtml(cat)}">
            <img src="${getImageName(cat)}" alt="${escapeHtml(cat)}">
            <button type="button" class="qp-clear-btn" aria-label="Clear debt for ${escapeHtml(cat)}" tabindex="-1">✕</button>
          </div>
          <div class="qp-name">${escapeHtml(cat)}</div>
          <div class="qp-value" data-value>${displayVal}</div>
          <div class="qp-actions">
            <button type="button" class="${quickPadButtonClass(leftText)}" data-side="left" data-action="${leftAction}" aria-label="${escapeHtml(leftText)} for ${escapeHtml(cat)}" data-opponent="${i}" data-cat="${cat}">${leftText}</button>
            <button type="button" class="${quickPadButtonClass(rightText)}" data-side="right" data-action="${rightAction}" aria-label="${escapeHtml(rightText)} for ${escapeHtml(cat)}" data-opponent="${i}" data-cat="${cat}">${rightText}</button>
          </div>
        </div>`;
    });

    const btnText = showPowerCardsGroup ? "Hide Power Cards" : "Show Power Cards";

    columnsHtml += `
      <div class="qp-column" data-opponent="${i}">
        <div class="qp-column-header">
          <h4 class="qp-opponent-name"><span class="qp-player-name active" style="color:#d4af7f">${escapeHtml(activeName)}</span> <span class="qp-arrow-sep"><span class="arrow-red">→</span><span class="arrow-green">←</span></span> <span class="qp-player-name">${escapeHtml(players[i].name)}</span></h4>
          <div class="qp-summary-line">
            <span class="collect">Get: ${collect}</span><span class="qp-sep">|</span><span class="owe">Owe: ${owe}</span>
          </div>
        </div>
        <div class="qp-category-list">
          <button class="qp-toggle-btn" onclick="togglePowerCardsGroup()">${btnText}</button>
          ${catRows}
        </div>
      </div>`;
  }

  const columnsClass = players.length === 2 ? 'quick-pad-columns single-opponent' : 'quick-pad-columns';
  const debtBarHeader = buildDebtSummaryBar(activeIdx,{interactive:false,idOverride:'quickPadDebtBar'});

  pad.innerHTML=`
    <div class="quick-pad-header">
      <h3 class="quick-pad-title">Record Debts</h3>
      <div class="quick-pad-timer" id="quickPadTimerDisplay" aria-label="Turn Timer (click to pause / resume)">${timeLeft}</div>
      ${debtBarHeader}
    </div>
    <div class="${columnsClass}" id="quickPadColumns">${columnsHtml}</div>
    <div class="quick-pad-footer">
      <button type="button" class="debt-footer-btn danger" id="quickPadClearBtn">Clear Debts</button>
      <button type="button" class="debt-footer-btn primary" id="quickPadDoneBtn">Done</button>
    </div>
  `;
}

/* ---------- Debt existence helper ---------- */
function hasAnyDebtBetween(a,b){
  if(a==null || b==null) return false;
  for(const cat of debtCategories){
    if((debts[a][b][cat]||0)>0 || (debts[b][a][cat]||0)>0) return true;
  }
  return false;
}

/* ---------- Clear Debts footer button state ---------- */
function updateClearDebtsButtonState(){
  if(!quickPadOpen) return;
  const btn=document.getElementById('quickPadClearBtn');
  if(!btn) return;
  
  // Use the explicitly selected opponent
  const opponentIndex = selectedQuickPadOpponent;

  if(opponentIndex==null){
    btn.disabled=true;
    return;
  }
  const active=sheetPlayerIndex();
  btn.disabled = !hasAnyDebtBetween(active,opponentIndex);
}

function bindQuickPadEvents(){
  const pad=document.getElementById('quickPad');
  if(!pad) return;
  const overlay=document.getElementById('quickPadOverlay');

  pad.querySelector('#quickPadDoneBtn').onclick=()=>{
    closeQuickPad();
    refreshOverviewOnly();
  };
  pad.querySelector('#quickPadClearBtn').onclick=showClearDebtsDialog;

  overlay.addEventListener('click', e=>{
    if(e.target.id==='quickPadOverlay'){ closeQuickPad(); }
  });

  pad.addEventListener('click', handleQuickPadClick);
  window.addEventListener('keydown', quickPadKeyHandler);

  const columns=document.getElementById('quickPadColumns');
  if(columns){
    let scrollRAF=null;
    columns.addEventListener('scroll', ()=>{
      if(scrollRAF) cancelAnimationFrame(scrollRAF);
      scrollRAF=requestAnimationFrame(()=>{
        // Logic for mobile scrolling updates:
        // If screen is small (< 768px), scroll updates selection to center column.
        // If screen is large, we keep the manually clicked selection unless it's unset.
        if (window.innerWidth < 768) {
          const centerIdx = getGeometricCenterColumnIndex();
          if (centerIdx !== null && centerIdx !== selectedQuickPadOpponent) {
            updateSelectedQuickPadColumn(centerIdx);
          }
        }
        updateClearDebtsButtonState();
        // Removed call to updateQuickPadSubtitle
      });
    }, { passive:true });
  }
}

let lastQuickPadOpponent=null; // Retain logic for click ops, but prioritize selectedQuickPadOpponent

/* ---------- QuickPad click handler ---------- */
function handleQuickPadClick(e){
  const pad=document.getElementById('quickPad');
  if(!pad) return;

  if(!e.target.closest('.qp-icon') && !e.target.closest('.qp-clear-btn')){
    pad.querySelectorAll('.qp-icon.show-clear').forEach(ic=>ic.classList.remove('show-clear'));
  }

  // Handle explicit column selection via click (for large screens)
  const clickedCol = e.target.closest('.qp-column');
  if (clickedCol) {
    const idx = parseInt(clickedCol.dataset.opponent, 10);
    if (!isNaN(idx) && idx !== selectedQuickPadOpponent) {
      updateSelectedQuickPadColumn(idx);
    }
  }

  /* Clear button */
  const clearBtn=e.target.closest('.qp-clear-btn');
  if(clearBtn){
    const icon=clearBtn.closest('.qp-icon');
    if(icon){
      const opponentIndex=parseInt(icon.dataset.opponent,10);
      const catRaw=icon.dataset.cat;
      const rowRef=icon.closest('.qp-cat-row');
      const cat=rowRef? rowRef.dataset.cat : catRaw;
      if(!isNaN(opponentIndex) && cat){
        clearSingleCategory(sheetPlayerIndex(), opponentIndex, cat);
        publishDebtCell(sheetPlayerIndex(), opponentIndex, cat);
        updateQuickPadRow(opponentIndex, cat);
        updateQuickPadColumnSummary(opponentIndex);
        updateQuickPadTotals();
        refreshOverviewOnly();
        icon.classList.remove('show-clear');
        updateClearDebtsButtonState();
      }
    }
    return;
  }

  /* Thumbnail toggle */
  const thumb=e.target.closest('.qp-icon');
  if(thumb){
    const opponentIndex=parseInt(thumb.dataset.opponent,10);
    const catRaw=thumb.dataset.cat;
    const rowRef=thumb.closest('.qp-cat-row');
    const cat=rowRef? rowRef.dataset.cat : catRaw;
    if(!isNaN(opponentIndex) && cat){
      const net=getNetDebtValue(sheetPlayerIndex(),opponentIndex,cat);
      if(net===0){
        thumb.classList.remove('show-clear');
        updateClearDebtsButtonState();
        return;
      }
    }
    if(thumb.classList.contains('show-clear')){
      thumb.classList.remove('show-clear');
    } else {
      pad.querySelectorAll('.qp-icon.show-clear').forEach(ic=>ic.classList.remove('show-clear'));
      thumb.classList.add('show-clear');
    }
    updateClearDebtsButtonState();
    return;
  }

  /* Adjust buttons */
  const btn=e.target.closest('.qp-btn');
  if(!btn) {
    updateClearDebtsButtonState();
    return;
  }
  const opponentIndex=parseInt(btn.dataset.opponent,10);
  const cat=btn.dataset.cat;
  const action=btn.dataset.action;
  if(isNaN(opponentIndex) || !cat || !action) {
    updateClearDebtsButtonState();
    return;
  }

  lastQuickPadOpponent=opponentIndex;
  const a=sheetPlayerIndex();
  const b=opponentIndex;
  let net=getNetDebtValue(a,b,cat);

  if(action==='owe') net--;
  else if(action==='collect') net++;

  setNetDebtValue(a,b,cat,net);
  normalizeCategory(a,b,cat);
  publishDebtCell(a,b,cat);
  updateQuickPadRow(b,cat);
  updateQuickPadColumnSummary(b);
  updateQuickPadTotals();
  refreshOverviewOnly();
  updateClearDebtsButtonState();
}

function quickPadKeyHandler(e){
  if(!quickPadOpen) return;
  if(e.key==='Escape') closeQuickPad();
}

function updateQuickPadRow(opponentIndex, cat){
  const pad=document.getElementById('quickPad');
  if(!pad) return;
  const row=pad.querySelector(`.qp-cat-row[data-opponent="${opponentIndex}"][data-cat="${cat}"]`);
  if(!row) return;
  const valEl=row.querySelector('[data-value]');
  const net=getNetDebtValue(sheetPlayerIndex(),opponentIndex,cat);
  const prevRaw=(valEl.textContent||'0').replace(/[^\d-]/g,'');
  const prev = prevRaw==='' ? 0 : parseInt(prevRaw,10);
  const displayVal = net===0?'—': (net>0?`+${net}`:`${net}`);
  valEl.textContent=displayVal;

  // Update button text dynamically
  const labels = tradeActionLabels(net);
  const leftBtn = row.querySelector('.qp-btn[data-side="left"]');
  const rightBtn = row.querySelector('.qp-btn[data-side="right"]');
  if(leftBtn) {
    leftBtn.textContent = labels.left;
    leftBtn.className = quickPadButtonClass(labels.left);
    leftBtn.dataset.action = tradeActionForLabel(labels.left) === "get" ? "collect" : "owe";
    leftBtn.setAttribute("aria-label", labels.left + " for " + cat);
  }
  if(rightBtn) {
    rightBtn.textContent = labels.right;
    rightBtn.className = quickPadButtonClass(labels.right);
    rightBtn.dataset.action = tradeActionForLabel(labels.right) === "get" ? "collect" : "owe";
    rightBtn.setAttribute("aria-label", labels.right + " for " + cat);
  }

  row.classList.remove('positive','negative','neutral','pulse-green','pulse-red');
  if(net>0){
    row.classList.add('positive');
    if(net>prev) { row.classList.add('pulse-green'); setTimeout(()=>row.classList.remove('pulse-green'),700); }
  } else if(net<0){
    row.classList.add('negative');
    if(net<prev) { row.classList.add('pulse-red'); setTimeout(()=>row.classList.remove('pulse-red'),700); }
  } else {
    row.classList.add('neutral');
    const icon=row.querySelector('.qp-icon');
    if(icon) icon.classList.remove('show-clear');
  }
  updateClearDebtsButtonState();
}

function rebuildQuickPadColumn(opponentIndex){
  const pad=document.getElementById('quickPad');
  if(!pad) return;
  const col=pad.querySelector(`.qp-column[data-opponent="${opponentIndex}"]`);
  if(!col) return;
  normalizePair(sheetPlayerIndex(),opponentIndex);
  const owe=sumYouOwe(sheetPlayerIndex(),opponentIndex);
  const collect=sumTheyOwe(sheetPlayerIndex(),opponentIndex);
  const headerSummary=col.querySelector('.qp-summary-line');
  if(headerSummary){
    headerSummary.innerHTML=`<span class="collect">Get: ${collect}</span><span class="qp-sep">|</span><span class="owe">Owe: ${owe}</span>`;
  }
  
  debtCategories.forEach(cat=>updateQuickPadRow(opponentIndex,cat));
  updateClearDebtsButtonState();
}

function updateQuickPadColumnSummary(opponentIndex){
  const pad=document.getElementById('quickPad');
  if(!pad) return;
  const col=pad.querySelector(`.qp-column[data-opponent="${opponentIndex}"]`);
  if(!col) return;
  const owe=sumYouOwe(sheetPlayerIndex(),opponentIndex);
  const collect=sumTheyOwe(sheetPlayerIndex(),opponentIndex);
  const headerSummary=col.querySelector('.qp-summary-line');
  if(headerSummary){
    headerSummary.innerHTML=`<span class="collect">Get: ${collect}</span><span class="qp-sep">|</span><span class="owe">Owe: ${owe}</span>`;
  }
  updateClearDebtsButtonState();
}
function updateQuickPadTotals(){
  if(!quickPadOpen) return;
  const bar=document.getElementById('quickPadDebtBar');
  if(!bar) return;
  const { owe, collect } = aggregateTotals(sheetPlayerIndex());
  const oweSpan=bar.querySelector('.ds-owe');
  const collectSpan=bar.querySelector('.ds-collect');
  setDebtTotal(oweSpan, "Payables", owe);
  setDebtTotal(collectSpan, "Receivables", collect);
  updateClearDebtsButtonState();
}

/* ---------- Clear Debts Dialog ---------- */
// Helper to find geometric center column (used for mobile & initialization)
function getGeometricCenterColumnIndex(){
  const container=document.getElementById('quickPadColumns');
  if(!container) return null;
  const cols=[...container.querySelectorAll('.qp-column')];
  if(!cols.length) return null;
  const cr=container.getBoundingClientRect();
  const center=cr.left+cr.width/2;
  let best=null, min=Infinity;
  cols.forEach(col=>{
    const r=col.getBoundingClientRect();
    const c=r.left+r.width/2;
    const d=Math.abs(center-c);
    if(d<min){ min=d; best=col; }
  });
  if(!best) return null;
  return parseInt(best.dataset.opponent,10);
}

// Update the visually selected column
function updateSelectedQuickPadColumn(idx) {
  if (idx === null || isNaN(idx)) return;
  selectedQuickPadOpponent = idx;
  
  const pad = document.getElementById('quickPad');
  if (!pad) return;
  
  // Update visual state
  const cols = pad.querySelectorAll('.qp-column');
  cols.forEach(col => {
    const colIdx = parseInt(col.dataset.opponent, 10);
    if (colIdx === idx) {
      col.classList.add('selected');
    } else {
      col.classList.remove('selected');
    }
  });
  
  updateClearDebtsButtonState();
}

function showClearDebtsDialog(){
  // Use the explicitly selected opponent
  const opponentIndex = selectedQuickPadOpponent;
  
  if(opponentIndex==null){
    customPopup("No opponent column selected.");
    return;
  }
  const me = sheetPlayerIndex();
  if(!hasAnyDebtBetween(me, opponentIndex)){
    return;
  }

  normalizePair(me,opponentIndex);
  const owe = sumYouOwe(me,opponentIndex);
  const collect = sumTheyOwe(me,opponentIndex);

  ensurePopupElements();
  const overlay=document.getElementById('customPopupOverlay');
  overlay.style.zIndex='2000';
  const msg=document.getElementById('customPopupMessage');
  const btnBox=document.getElementById('customPopupButtons');
  const activeName=players[me].name;
  const oppName=players[opponentIndex].name;

  const baseStyle = "flex:1 1 100%;font-size:1.02rem;padding:0.7rem 1.2rem;border-radius:14px;box-shadow:var(--shadow-sm);font-family:var(--font-display);letter-spacing:.3px;";
  const disabledStyle = "opacity:0.45;cursor:not-allowed;filter:grayscale(0.5);pointer-events:none;";

  const bothDisabled = (owe + collect <= 0);
  const styleBoth = `background:var(--color-accent);color:#232323;border:2px solid var(--color-accent);cursor:pointer;${baseStyle}${bothDisabled ? disabledStyle : ''}`;

  const getDisabled = (collect <= 0);
  const styleGet = `background:#1f5e30;color:#e9ffe9;border:2px solid #2f7d46;cursor:pointer;${baseStyle}${getDisabled ? disabledStyle : ''}`;

  const oweDisabled = (owe <= 0);
  const styleOwe = `background:#5a2525;color:#f5dede;border:2px solid #862d2d;cursor:pointer;${baseStyle}${oweDisabled ? disabledStyle : ''}`;

  const styleCancel = `background:#313131;color:#f1f1f1;border:2px solid #3a3a3a;cursor:pointer;${baseStyle}`;

  msg.innerHTML=`
    <h2 class="lilita" style="color:var(--color-accent);margin:0 0 .6rem;">Clear Debts</h2>
  `;
  btnBox.style.display = "flex";
  btnBox.innerHTML=`
    <button type="button" id="cddBothBtn" ${bothDisabled ? 'disabled' : ''} style="${styleBoth}">
      Between ${escapeHtml(activeName)} and ${escapeHtml(oppName)}
    </button>
    <button type="button" id="cddOppOwesBtn" ${getDisabled ? 'disabled' : ''} style="${styleGet}">
      ${escapeHtml(activeName)} gets from ${escapeHtml(oppName)}
    </button>
    <button type="button" id="cddYouOweBtn" ${oweDisabled ? 'disabled' : ''} style="${styleOwe}">
      ${escapeHtml(activeName)} owes ${escapeHtml(oppName)}
    </button>
    <button type="button" id="cddCancelBtn" style="${styleCancel}">
      Cancel
    </button>
  `;
  overlay.style.display='flex';
  document.getElementById('cddBothBtn').onclick=()=>{
    clearAllDebtsBetween(me,opponentIndex);
    publishDebtPair(me,opponentIndex);
    rebuildQuickPadColumn(opponentIndex);
    refreshOverviewOnly(); updateQuickPadTotals();
    overlay.style.display='none';
  };
  document.getElementById('cddOppOwesBtn').onclick=()=>{
    clearDirectional(me,opponentIndex,'b-a');
    publishDebtPair(me,opponentIndex);
    rebuildQuickPadColumn(opponentIndex);
    refreshOverviewOnly(); updateQuickPadTotals();
    overlay.style.display='none';
  };
  document.getElementById('cddYouOweBtn').onclick=()=>{
    clearDirectional(me,opponentIndex,'a-b');
    publishDebtPair(me,opponentIndex);
    rebuildQuickPadColumn(opponentIndex);
    refreshOverviewOnly(); updateQuickPadTotals();
    overlay.style.display='none';
  };
  document.getElementById('cddCancelBtn').onclick=()=>{ overlay.style.display='none'; };
}

/* ---------- Timer ---------- */
function bindTimerClick(){
  setTimeout(()=>{
    if(isShared() && !isLocalTurn()) return;
    const t=document.getElementById('playerTimer');
    if(t) t.onclick=handleTimerClick;
    const quickPadTimer=document.getElementById('quickPadTimerDisplay');
    if(quickPadTimer) quickPadTimer.onclick=handleTimerClick;
    const sheetTimer=document.getElementById('debtSheetTimerDisplay');
    if(sheetTimer) sheetTimer.onclick=handleTimerClick;
  },0);
}
function handleTimerClick(){
  if(isShared()){
    if(!isLocalTurn()) return;
    TaxSession.togglePause();
    timeLeft = TaxSession.timeLeft();
    updateTimerDisplays();
    return;
  }
  if(timeLeft===0){
    timeLeft=60; timerRunningState=true; startTimer();
  } else {
    timerRunningState=!timerRunningState;
    if(timerRunningState) startTimer(); else if(timerInterval) clearInterval(timerInterval);
  }
  updateTimerDisplays();
}
function startTimer(){
  if(timerInterval) clearInterval(timerInterval);
  timerInterval=setInterval(()=>{
    if(timerRunningState && timeLeft>0){
      timeLeft--;
      updateTimerDisplays();
      if(timeLeft<=0) timerRunningState=false;
    }
  },1000);
}
function updateTimerDisplays(){
  syncBrandDock();
  const quickPadTimer=document.getElementById('quickPadTimerDisplay');
  if(quickPadTimer) quickPadTimer.textContent=timeLeft;
  const sheetTimer=document.getElementById('debtSheetTimerDisplay');
  if(sheetTimer) sheetTimer.textContent=timeLeft;
}
function resetDonationTimer(){
  if(isShared()){
    timeLeft = TaxSession.timeLeft();
    updateTimerDisplays();
    ensureSharedClock();
    return;
  }
  if(timerInterval) clearInterval(timerInterval);
  timeLeft=60;
  timerRunningState=true;
  startTimer();
  updateTimerDisplays();
}
if(typeof window!=='undefined') window.resetDonationTimer=resetDonationTimer;

/* =========================================================
   Endgame & Outstanding Debts
   ========================================================= */
let endgameIntent = false;
let endgameWaitOpen = false;

function endgameVoteMap(gate){
  const src = (gate && gate.votes) || {};
  const out = {};
  Object.keys(src).forEach(id => {
    const vote = src[id];
    if (vote === true || (vote && vote.in)) out[id] = true;
  });
  return out;
}
function endgameAllReady(view){
  const gate = view && view.endgame;
  if(!gate || gate.closed) return false;
  const ids = (view.players || []).map(p => p && p.id).filter(Boolean);
  return ids.length > 0 && ids.every(id => endgameVoteMap(gate)[id]);
}
function paintEndgameButton(view){
  const btn = document.getElementById("endgameTaxesBtn");
  const quit = document.getElementById("quitBtn");
  if(!btn && !quit) return;
  const current = view || (isShared() && window.TaxSession ? TaxSession.view() : null);
  const gate = current && current.endgame;
  const waiting = !!(isShared() && gate && !gate.closed && endgameVoteMap(gate)[TaxSession.playerId]);
  if(btn){
    btn.textContent = waiting ? "Waiting for players..." : "Endgame Taxes";
    btn.disabled = waiting;
    btn.classList.toggle("is-waiting", waiting);
    if(waiting) btn.setAttribute("aria-disabled", "true");
    else btn.removeAttribute("aria-disabled");
  }
  if(quit){
    quit.textContent = "End Game";
    quit.disabled = waiting;
    quit.classList.toggle("is-waiting", waiting);
    if(waiting) quit.setAttribute("aria-disabled", "true");
    else quit.removeAttribute("aria-disabled");
  }
}
function dismissEndgameWait(){
  if(!endgameWaitOpen) return;
  endgameWaitOpen = false;
  const overlay = document.getElementById("customPopupOverlay");
  if(overlay && overlay.querySelector(".endgame-wait-list")) overlay.style.display = "none";
}
function showEndgameWaitPopup(view){
  ensurePopupElements();
  const overlay = document.getElementById("customPopupOverlay");
  const msg = document.getElementById("customPopupMessage");
  const btns = document.getElementById("customPopupButtons");
  if(!overlay || !msg || !btns || !view) return;
  const votes = endgameVoteMap(view.endgame);
  const playersNow = view.players || [];
  const readyCount = playersNow.filter(p => p && votes[p.id]).length;
  const rows = playersNow.map(p => {
    if(!p) return "";
    const ready = !!votes[p.id];
    const you = p.id === TaxSession.playerId ? " (you)" : "";
    return `<li class="${ready ? "is-ready" : ""}"><span>${escapeHtml(p.name || "Player")}${you}</span><span>${ready ? "Ready" : "Not yet"}</span></li>`;
  }).join("");
  msg.innerHTML = `
    <h2 class="lilita" style="color:var(--color-accent);margin:0 0 .55rem;">Waiting for players...</h2>
    <p style="font-size:1rem;line-height:1.35;margin:0 0 .75rem;">${readyCount} of ${playersNow.length} tapped Endgame Taxes. It starts when everyone has tapped. Cancel takes only you off this request.</p>
    <ul class="endgame-wait-list">${rows}</ul>`;
  btns.style.display = "flex";
  btns.innerHTML = `<button type="button" id="endgameWaitCancel" class="btn-neutral styled-btn">Cancel</button>`;
  const cancel = document.getElementById("endgameWaitCancel");
  if(cancel) cancel.onclick = () => {
    endgameIntent = false;
    TaxSession.withdrawEndgame();
  };
  overlay.style.display = "flex";
  endgameWaitOpen = true;
}
function beginSharedEndgame(){
  if(sharedPhase === "settle" || sharedPhase === "endgame" || sharedPhase === "results") return;
  const data = collectOutstandingDebtors();
  if(data.debtors.length){
    TaxSession.publishPhase("settle");
    return;
  }
  TaxSession.publishPhase("endgame");
}
function syncEndgameWait(view){
  if(!view) return;
  paintEndgameButton(view);
  if(view.phase !== "playing"){
    dismissEndgameWait();
    return;
  }
  const gate = view.endgame;
  if(!gate || gate.closed){
    endgameIntent = false;
    dismissEndgameWait();
    paintEndgameButton(view);
    return;
  }
  if(endgameIntent && !endgameVoteMap(gate)[TaxSession.playerId]){
    TaxSession.voteEndgame();
    return;
  }
  if(endgameAllReady(view)){
    endgameIntent = false;
    endgameWaitOpen = false;
    beginSharedEndgame();
    return;
  }
  if(endgameVoteMap(gate)[TaxSession.playerId]) showEndgameWaitPopup(view);
  else dismissEndgameWait();
}
function showEndgame(){
  if(isShared()){
    const view = TaxSession.view();
    if(view && view.phase === "settle"){
      showOutstandingDebtsPopup();
      return;
    }
    if(view && view.phase === "endgame"){
      loadEndgame();
      return;
    }
    if(!view || view.phase !== "playing") return;
    const gate = view.endgame;
    if(gate && !gate.closed && endgameVoteMap(gate)[TaxSession.playerId]){
      showEndgameWaitPopup(view);
      return;
    }
    if(isLocalTurn()){
      commitActivePlayerTurn();
      publishLocalPlayer();
    }
    endgameIntent = true;
    TaxSession.voteEndgame();
    return;
  }
  if(isLocalTurn()) commitActivePlayerTurn();
  const data = collectOutstandingDebtors();
  if(data.debtors.length === 0) loadEndgame();
  else showOutstandingDebtsPopup(data);
}

function collectOutstandingDebtors(){
  const map = new Map();
  for(let a=0; a<players.length; a++){
    for(let b=0; b<players.length; b++){
      if(a===b) continue;
      let total = 0;
      const cats = [];
      debtCategories.forEach(cat=>{
        const amt = debts[a][b][cat] || 0;
        if(amt > 0){
          total += amt;
          cats.push({ cat, amt });
        }
      });
      if(total > 0){
        if(!map.has(a)) map.set(a,{ debtorIndex:a, totalOwed:0, details:[] });
        const entry = map.get(a);
        entry.totalOwed += total;
        entry.details.push({ payeeIndex:b, total, categories:cats });
      }
    }
  }
  return { debtors: [...map.values()] };
}

let settleNetTimer = null;
let filingSent = false;
function signedMoney(n){
  if(n > 0) return "+$" + n;
  if(n < 0) return "-$" + Math.abs(n);
  return "$0";
}
function settlementsFor(me){
  const rows = [];
  for(let i = 0; i < players.length; i++){
    if(i === me || !players[i]) continue;
    let owe = 0;
    let get = 0;
    debtCategories.forEach(cat=>{
      owe += debts[me][i][cat] || 0;
      get += debts[i][me][cat] || 0;
    });
    if(!owe && !get) continue;
    rows.push({ name: players[i].name, owe, get, net: get - owe });
  }
  return rows;
}
function showOutstandingDebtsPopup(){
  ensurePopupElements();
  const overlay = document.getElementById('customPopupOverlay');
  const msg     = document.getElementById('customPopupMessage');
  const btns    = document.getElementById('customPopupButtons');
  const me = isShared() ? sheetPlayerIndex() : currentPlayerIndex;
  const rows = settlementsFor(me);
  const cards = rows.map(r=>{
    const netClass = r.net > 0 ? "is-get" : r.net < 0 ? "is-owe" : "is-even";
    const netText = r.net > 0
      ? `I am to get <strong>${signedMoney(r.net)}</strong>`
      : r.net < 0
        ? `<strong>${signedMoney(r.net)}</strong>`
        : `<strong>Settled $0</strong>`;
    return `
      <button type="button" class="settle-card" aria-pressed="false">
        <h4 class="settle-name">${escapeHtml(r.name)}</h4>
        <div class="settle-lines">
          <div class="settle-line"><span>I owe</span><span class="is-owe">${signedMoney(-r.owe)}</span></div>
          <div class="settle-line"><span>To receive</span><span class="is-get">${signedMoney(r.get)}</span></div>
        </div>
        <div class="settle-net ${netClass}" aria-live="polite">${netText}</div>
        <div class="settle-paid">Paid</div>
      </button>`;
  }).join("");
  const body = cards || '<p class="settle-empty">You have nothing to settle.</p>';

  filingSent = false;
  msg.innerHTML = `
    <h2 class="lilita" style="color:var(--color-accent);margin:0 0 .55rem;">Outstanding trades</h2>
    <p style="font-size:1rem; line-height:1.3; margin:0 0 .75rem;">What you owe each player and what they owe you. These net out. Tap each card once that trade is paid.</p>
    <div class="outstanding-wrapper">${body}</div>`;
  btns.style.display = "flex";
  btns.innerHTML = `
    <button type="button" id="outstandingProceedBtn" class="styled-btn" disabled>Proceed to Filing</button>`;
  overlay.style.display='flex';

  const proceed = document.getElementById('outstandingProceedBtn');
  const cardEls = [...msg.querySelectorAll(".settle-card")];
  function refreshProceed(){
    if(filingSent){
      proceed.disabled = true;
      proceed.textContent = "Waiting for players...";
      proceed.classList.add("is-waiting");
      return;
    }
    proceed.classList.remove("is-waiting");
    proceed.textContent = "Proceed to Filing";
    proceed.disabled = cardEls.some(card => !card.classList.contains("is-paid"));
  }
  cardEls.forEach(card => {
    card.addEventListener("click", () => {
      if(card.classList.contains("is-paid")) return;
      card.classList.add("is-paid");
      card.setAttribute("aria-pressed", "true");
      refreshProceed();
    });
  });
  refreshProceed();
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(settleNetTimer) clearTimeout(settleNetTimer);
  const reveal = ()=> cardEls.forEach(card=> card.classList.add("is-netted"));
  if(reduce) reveal();
  else settleNetTimer = setTimeout(reveal, 1100);
  proceed.onclick = ()=>{
    if(proceed.disabled || cardEls.some(card => !card.classList.contains("is-paid"))) return;
    if(settleNetTimer) clearTimeout(settleNetTimer);
    if(!isShared()){
      overlay.style.display='none';
      loadEndgame();
      return;
    }
    filingSent = true;
    refreshProceed();
    TaxSession.voteFiling();
  };
}
function syncFiling(view){
  if(!view || view.phase !== "settle") return;
  const filing = view.filing;
  if(filing && filing.closed) return;
  const votes = (filing && filing.votes) || {};
  const ids = (view.players || []).map(p => p && p.id).filter(Boolean);
  if(filingSent && !votes[TaxSession.playerId]){
    TaxSession.voteFiling();
    return;
  }
  if(ids.length && ids.every(id => votes[id])){
    TaxSession.publishPhase("endgame");
    return;
  }
  const proceed = document.getElementById("outstandingProceedBtn");
  if(proceed && votes[TaxSession.playerId]){
    filingSent = true;
    proceed.disabled = true;
    proceed.textContent = "Waiting for players...";
    proceed.classList.add("is-waiting");
  }
}

/* ---------- Endgame Input Cap Helpers ---------- */
function getPropertyCap(){
  return (players.length + 1) + players.length;
}

let coinsClampTimers = [];
let propsClampTimers = [];
const CLAMP_DELAY = 800;

function clampCoins(index){
  const changed = document.getElementById(`coins_${index}`);
  if(!changed) return;
  let raw = changed.value.trim();
  if(raw===''){ return; }
  let val = parseInt(raw,10);
  if(isNaN(val) || val<0) val=0;

  let sumOthers=0;
  for(let i=0;i<players.length;i++){
    if(i===index) continue;
    const el=document.getElementById(`coins_${i}`);
    let v=el ? parseInt(el.value,10) : (players[i] && players[i].coinEntry != null ? players[i].coinEntry : 0);
    if(isNaN(v)||v<0) v=0;
    sumOthers+=v;
  }
  const remaining = MAX_TOTAL_COINS - sumOthers;
  if(remaining<=0) val=0;
  else if(val>remaining) val=remaining;

  changed.value=String(val);
}

function clampProperties(index){
  const cap = getPropertyCap();
  const changed=document.getElementById(`props_${index}`);
  if(!changed) return;
  let raw=changed.value.trim();
  if(raw===''){ return; }
  let val=parseInt(raw,10);
  if(isNaN(val)) val=0;

  let sumOthers=0;
  for(let i=0;i<players.length;i++){
    if(i===index) continue;
    const el=document.getElementById(`props_${i}`);
    let v=el ? parseInt(el.value,10) : (players[i] && players[i].propEntry != null ? players[i].propEntry : 1);
    if(isNaN(v)||v<1) v=1;
    sumOthers+=v;
  }
  let remaining = cap - sumOthers;
  if(remaining < 1){
    val = 1;
  } else {
    if(val < 1) val = 1;
    if(val > remaining) val = remaining;
  }
  changed.value=String(val);
}

function clearEndgameClampTimers(){
  (coinsClampTimers || []).forEach(t => clearTimeout(t));
  (propsClampTimers || []).forEach(t => clearTimeout(t));
  coinsClampTimers = [];
  propsClampTimers = [];
}
function scheduleClampCoins(i){
  if(coinsClampTimers[i]) clearTimeout(coinsClampTimers[i]);
  coinsClampTimers[i]=setTimeout(()=>{ clampCoins(i); rememberEndgameEntry(i); }, CLAMP_DELAY);
}
function scheduleClampProps(i){
  if(propsClampTimers[i]) clearTimeout(propsClampTimers[i]);
  propsClampTimers[i]=setTimeout(()=>{ clampProperties(i); rememberEndgameEntry(i); }, CLAMP_DELAY);
}
function rememberEndgameEntry(i){
  const p = players[i];
  if(!p) return;
  const coinsEl=document.getElementById(`coins_${i}`);
  const propsEl=document.getElementById(`props_${i}`);
  if(coinsEl && !coinsEl.readOnly){
    p.coinEntry = coinsEl.value.trim()==='' ? null : parseInt(coinsEl.value, 10);
  }
  if(propsEl && !propsEl.readOnly){
    p.propEntry = propsEl.value.trim()==='' ? null : parseInt(propsEl.value, 10);
  }
  schedulePlayerPublish();
  refreshCalculateButton();
}

function resolvePlayerIndex(p){
  const idx = players.indexOf(p);
  if(idx !== -1) return idx;
  return players.findIndex(pp => pp && p && pp.name === p.name);
}

/* ---------- Load Endgame Input Screen ---------- */
function restoreSharedTable(view){
  if(!isShared()) return;
  const current = view || TaxSession.view();
  const seated = players.some(p => p && p.id === TaxSession.playerId);
  if(current && current.players && current.players.length && !seated) hydrateFromView(current);
  const root = document.getElementById("sharedRoot");
  if(root) root.style.display = "none";
  const mode = document.getElementById("modeBox");
  const setup = document.getElementById("playerSetupBox");
  if(mode) mode.style.display = "none";
  if(setup) setup.style.display = "none";
}
function publishedCoinEntry(p){
  if(!p) return null;
  if(p.calculated && p.filedCoinEntry != null) return p.filedCoinEntry;
  return p.coinEntry == null ? null : p.coinEntry;
}
function publishedPropEntry(p){
  if(!p) return null;
  if(p.calculated && p.filedPropEntry != null) return p.filedPropEntry;
  return p.propEntry == null ? null : p.propEntry;
}
function rememberFiledEntries(p){
  if(!p) return;
  p.filedCoinEntry = p.coinEntry;
  p.filedPropEntry = p.propEntry;
}
function localOwnsEndgameEntries(){
  if(!isShared()) return false;
  const i = sheetPlayerIndex();
  return !!document.getElementById("coins_" + i);
}
function playerFiled(p){
  if(!p) return false;
  if(p.calculated){
    const coins = publishedCoinEntry(p);
    const props = publishedPropEntry(p);
    return coins != null && props != null;
  }
  if(p.coinEntry == null || p.propEntry == null) return false;
  return !!(isShared() && sharedPhase === "results");
}
function localPlayerFiled(){
  if(!isShared()) return false;
  const p = players.find(x => x && x.id === TaxSession.playerId);
  return playerFiled(p);
}
function allPlayersFiled(){
  return players.length > 0 && players.every(playerFiled);
}
function refreshCalculateButton(){
  const btn = document.getElementById("calculateTaxesBtn");
  if(!btn || !isShared()) return;
  const i = sheetPlayerIndex();
  const coinsEl = document.getElementById("coins_" + i);
  const propsEl = document.getElementById("props_" + i);
  const ready = !!(coinsEl && propsEl && /^\d+$/.test(coinsEl.value.trim()) && /^\d+$/.test(propsEl.value.trim()));
  btn.disabled = !ready;
}
function loadEndgame(){
  if(isShared()) restoreSharedTable();
  if(isShared() && window.TaxSession && TaxSession.view) applySharedEntries(TaxSession.view());
  if(isShared() && sharedScreen==="endgame" && document.getElementById("coins_" + sheetPlayerIndex())){
    patchEndgameInputs();
    showEndgameOthers();
    showEndgameSummary();
    startEndgameSync();
    return;
  }
  sharedScreen = isShared() ? "endgame" : sharedScreen;
  if(timerInterval) clearInterval(timerInterval);
  timerRunningState=false;
  clearEndgameClampTimers();
  const cards = players.map((p,i)=>{
    const mine = !isShared() || p.id === TaxSession.playerId;
    if(!mine) return "";
    const coinVal = p.coinEntry == null ? "" : String(p.coinEntry);
    const propVal = p.propEntry == null ? "" : String(p.propEntry);
    return `
    <div class="endgame-card${isShared() ? " is-you" : ""}">
      <div class="endgame-card-name">${escapeHtml(p.name)}</div>
      <div class="endgame-fields">
        <label class="endgame-field" for="coins_${i}">
          <span>Haggleoffs</span>
          <input type="text" inputmode="numeric" pattern="[0-9]*" id="coins_${i}" aria-label="${escapeHtml(p.name)} Haggleoffs" value="${escapeHtml(coinVal)}">
        </label>
        <label class="endgame-field" for="props_${i}">
          <span>Properties</span>
          <input type="text" inputmode="numeric" pattern="[0-9]*" id="props_${i}" aria-label="${escapeHtml(p.name)} Properties" value="${escapeHtml(propVal)}">
        </label>
      </div>
    </div>`;
  }).join('');

  const lead = isShared()
    ? "Enter your Haggleoffs and Properties, then calculate. You can see results for everyone who has already calculated."
    : "Enter each player’s Haggleoffs and Properties.";

  document.getElementById('mainGameContainer').innerHTML=`
    ${sessionBarHtml()}
    <div class="calculatorBox">
      <h2 class="lilita" style="margin-top:0;">Endgame</h2>
      <p style="font-size:1rem;margin-top:-0.2rem;">${lead}</p>
      <div class="endgame-inputs${isShared() ? " solo" : ""}">${cards}</div>
      <button type="button" id="calculateTaxesBtn" class="styled-btn" onclick="calculateFinalTaxes()">Calculate Taxes</button>
      <div id="endgameOthers" hidden></div>
      <div id="finalSummary" style="display:none;"></div>
    </div>`;
  endgameOthersShown = "";
  endgameSummaryShown = "";
  bindSessionBar();

  players.forEach((_,i)=>{
    const coinsEl=document.getElementById(`coins_${i}`);
    const propsEl=document.getElementById(`props_${i}`);

    if(coinsEl && !coinsEl.readOnly){
      coinsEl.addEventListener('input',()=>{
        const pos=coinsEl.selectionStart;
        coinsEl.value=coinsEl.value.replace(/\D+/g,'');
        try{ coinsEl.setSelectionRange(pos,pos);}catch(e){}
        rememberEndgameEntry(i);
        scheduleClampCoins(i);
      });
      coinsEl.addEventListener('blur',()=>{ clampCoins(i); rememberEndgameEntry(i); });
    }
    if(propsEl && !propsEl.readOnly){
      propsEl.addEventListener('input',()=>{
        const pos=propsEl.selectionStart;
        propsEl.value=propsEl.value.replace(/\D+/g,'');
        try{ propsEl.setSelectionRange(pos,pos);}catch(e){}
        rememberEndgameEntry(i);
        scheduleClampProps(i);
      });
      propsEl.addEventListener('blur',()=>{ clampProperties(i); rememberEndgameEntry(i); });
    }
  });
  syncBrandDock();
  refreshCalculateButton();
  showEndgameOthers();
  showEndgameSummary();
  startEndgameSync();
}
function waitingEntryPills(p){
  const coins = p && p.coinEntry;
  const props = p && p.propEntry;
  if(coins == null && props == null) return "";
  return `<div class="fr2-pillrow">
    ${coins == null ? "" : `<span class="fr2-pill">Haggleoffs <span class="num">${coins}</span></span>`}
    ${props == null ? "" : `<span class="fr2-pill">Properties <span class="num">${props}</span></span>`}
  </div>`;
}
function waitingPlayerCard(p, i){
  return `
      <div class="fr2-card waiting" data-wait="${i}">
        <div class="fr2-name">${escapeHtml(p.name)}</div>
        <div class="fr2-wait-pills">${waitingEntryPills(p)}</div>
        <div class="fr2-wait">Waiting to calculate</div>
      </div>`;
}
let endgameOthersShown = "";
let endgameSummaryShown = "";
function openHmtStampKey(){
  const open = document.querySelector(".fr2-hmt-stamp.open");
  return open ? open.getAttribute("data-hmt") : null;
}
function restoreHmtStamp(key){
  if(key == null || key === "") return;
  document.querySelectorAll(".fr2-hmt-stamp").forEach(stamp=>{
    if(stamp.getAttribute("data-hmt") === key) stamp.classList.add("open");
  });
}
function showEndgameOthers(){
  const box = document.getElementById("endgameOthers");
  if(!box) return;
  if(!isShared() || localPlayerFiled()){
    box.hidden = true;
    box.innerHTML = "";
    endgameOthersShown = "";
    return;
  }
  const others = players.filter(p => p && p.id !== TaxSession.playerId);
  const anyFiled = others.some(playerFiled);
  const board = anyFiled ? resultsBoard() : null;
  const cards = others.map(p=>{
    if(board && playerFiled(p)) return resultPlayerCard(p, board);
    return waitingPlayerCard(p, players.indexOf(p));
  }).join("");
  const html = cards ? `<div class="fr2-grid">${cards}</div>` : "";
  box.hidden = !cards;
  if(endgameOthersShown !== html || (html && !box.firstElementChild)){
    const openKey = openHmtStampKey();
    box.innerHTML = html;
    endgameOthersShown = html;
    restoreHmtStamp(openKey);
    if(anyFiled){
      fitHmtResultNames();
      bindHmtNameFit();
    }
  }
}
function showEndgameSummary(){
  const summary = document.getElementById("finalSummary");
  if(!summary) return;
  if(isShared() && !localPlayerFiled()){
    summary.style.display = "none";
    summary.innerHTML = "";
    endgameSummaryShown = "";
    return;
  }
  if(!isShared()) return;
  const markup = buildResultsMarkup();
  summary.style.display = "block";
  if(endgameSummaryShown !== markup || !summary.querySelector(".fr2-wrapper")){
    const openKey = openHmtStampKey();
    summary.innerHTML = markup;
    endgameSummaryShown = markup;
    restoreHmtStamp(openKey);
    fitHmtResultNames();
    bindHmtNameFit();
  }
  syncBrandDock();
  maybePublishResultsPhase();
}

/* ---------- Tax Helpers ---------- */
function getTaxBracketMessage(coins,props){
  if(coins<=6 && props>3) return "Broke on paper, rich in acres.";
  if(coins<=6) return "Enjoy tax-free poverty.";
  if(coins<=14) return "The poor get crushed.";
  if(coins<=24) return "The middle class gets squeezed.";
  if(coins<=39) return "The rich barely feel it.";
  return "Wealth scales, burden doesn’t.";
}

function getAuditRiskLevel(p){
  const breaks = (p.streaks||0)+(p.powerCards||0);
  const income = p.coins || 1;
  const ratio = breaks/income;
  if(ratio>=1) return "Board Review Pending";
  if(ratio>=0.5) return "High";
  if(ratio>=0.3) return "Moderate";
  return "Low";
}

/* ---------- Final Results + Detail Sheet ---------- */
function computePlayerTax(pl, coins, propsRaw){
  const props = Math.max(1, propsRaw);
  pl.coins=coins; pl.properties=props;

  const bracketTax=coins<=6?0: coins<=14?3: coins<=24?5: coins<=39?8:10;
  const propertyTax=coins>6? pl.properties*(pl.properties>=4?2:1):0;
  const gross=bracketTax+propertyTax;
  const cap=Math.floor(coins*0.54);
  const capped=Math.min(gross,cap);

  const breaks=(pl.streaks||0)+(pl.powerCards||0);
  const taxBaseBeforeHMT = Math.max(0,capped - breaks);
  let taxBase = taxBaseBeforeHMT;

  pl.hmtApplied=false;
  pl.hmtPercent='';
  pl.hmtExplanation='';

  if(taxBase===0){
    if(coins>=40){
      taxBase=Math.floor(coins*0.10);
      pl.hmtApplied=true; pl.hmtPercent='10%';
      pl.hmtExplanation='Deductions reduced capped tax to zero; income ≥ 40 triggers 10% HMT.';
    } else if(coins>=30){
      taxBase=Math.floor(coins*0.05);
      pl.hmtApplied=true; pl.hmtPercent='5%';
      pl.hmtExplanation='Deductions reduced capped tax to zero; income 30–39 triggers 5% HMT.';
    }
  }

  pl.tax=Math.min(taxBase, coins);

  pl.bracketTax = bracketTax;
  pl.propertyTax = propertyTax;
  pl.grossTax = gross;
  pl.taxCeiling = cap;
  pl.cappedTax = capped;
  pl.breaks = breaks;
  pl.baseBeforeHMT = taxBaseBeforeHMT;
  pl.taxAvoidedCeiling = Math.max(0, gross - capped);
  pl.taxAvoidedDeductions = Math.max(0, capped - taxBaseBeforeHMT);
  pl.finalEffectiveRate = coins? (pl.tax/coins)*100 : 0;
  pl.preDeductionEffectiveRate = coins? (capped/coins)*100 : 0;
}
function knownEntryTotals(){
  let coins = 0;
  let props = 0;
  players.forEach(p=>{
    if(!p) return;
    if(p.coinEntry != null) coins += p.coinEntry;
    if(p.propEntry != null) props += Math.max(1, p.propEntry);
  });
  return { coins, props };
}
function entriesWithinCaps(){
  const totals = knownEntryTotals();
  if(totals.coins > MAX_TOTAL_COINS){
    customPopup(`Total Haggleoffs cannot exceed ${MAX_TOTAL_COINS}.`);
    return false;
  }
  const propCap = getPropertyCap();
  if(totals.props > propCap){
    customPopup(`Total Properties cannot exceed ${propCap} (Property Stack + Players).`);
    return false;
  }
  return true;
}
function maybePublishResultsPhase(){
  if(!isShared() || applyingRemote || !allPlayersFiled()) return;
  const view = TaxSession.view();
  if(view && view.phase === "results") return;
  TaxSession.publishPhase("results");
}
function hmtStampMarkup(percent){
  return `<span class="fr2-hmt-mark"><span class="fr2-hmt-line">HMT</span><span class="fr2-hmt-line rate">${percent}</span></span>`;
}
function resultNameTextBox(name){
  const range = document.createRange();
  range.selectNodeContents(name);
  return range.getBoundingClientRect();
}
function resultBoxesOverlap(a, b, gap){
  return !(a.right < b.left - gap || a.left > b.right + gap || a.bottom < b.top + 2 || a.top > b.bottom - 2);
}
function fitHmtResultNames(){
  document.querySelectorAll(".fr2-card").forEach(card=>{
    const name = card.querySelector(".fr2-name");
    const stamp = card.querySelector(".fr2-hmt-stamp");
    if(!name) return;
    name.style.fontSize = "";
    if(!stamp || card.offsetParent === null) return;
    const ribbon = card.querySelector(".fr2-place");
    const cardBox = card.getBoundingClientRect();
    let size = parseFloat(getComputedStyle(name).fontSize) || 30;
    while(size > 14){
      const text = resultNameTextBox(name);
      const hitsStamp = resultBoxesOverlap(text, stamp.getBoundingClientRect(), 8);
      const hitsRibbon = ribbon ? resultBoxesOverlap(text, ribbon.getBoundingClientRect(), 6) : false;
      const hitsEdge = text.left < cardBox.left + 14 || text.right > cardBox.right - 14;
      if(!hitsStamp && !hitsRibbon && !hitsEdge) break;
      size -= 1;
      name.style.fontSize = size + "px";
    }
  });
}
function bindHmtNameFit(){
  if(bindHmtNameFit.bound) return;
  bindHmtNameFit.bound = true;
  window.addEventListener("resize", fitHmtResultNames);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(fitHmtResultNames);
}
function placeOrdinal(place){
  const n = Number(place) || 0;
  const mod100 = n % 100;
  const mod10 = n % 10;
  let suffix = "th";
  if(mod100 < 11 || mod100 > 13){
    if(mod10 === 1) suffix = "st";
    else if(mod10 === 2) suffix = "nd";
    else if(mod10 === 3) suffix = "rd";
  }
  return { n, suffix, label: n + suffix };
}
function resultsBoard(){
  const filed = players.filter(playerFiled);
  const waiting = players.filter(p => p && !playerFiled(p));
  const complete = waiting.length === 0 && filed.length === players.length && players.length > 0;

  filed.forEach(pl => computePlayerTax(pl, publishedCoinEntry(pl), publishedPropEntry(pl)));

  let winners = [];
  let landlordMode = false;
  if(complete){
    const nets=filed.map(p=>p.coins-p.tax);
    const maxNet=Math.max(...nets);
    const primaryCandidates = filed.filter(p => (p.coins - p.tax) === maxNet);
    const propTieBreakUsed = primaryCandidates.length > 1;
    if(primaryCandidates.length > 1){
      const maxPropsAmong = Math.max(...primaryCandidates.map(p=>p.properties));
      winners = primaryCandidates.filter(p=>p.properties === maxPropsAmong);
    } else {
      winners = primaryCandidates;
    }
    landlordMode = propTieBreakUsed && winners.length === 1;
  }

  totalAssetsForResults=filed.reduce((s,p)=>s+p.coins+p.properties,0)||1;
  filed.forEach(p=>{
    p.netSharePercent = ((p.coins+p.properties)/totalAssetsForResults)*100;
  });

  const sorted=[...filed].sort((a,b)=>{
    const netDiff = (b.coins - b.tax) - (a.coins - a.tax);
    if(netDiff!==0) return netDiff;
    const propDiff = b.properties - a.properties;
    if(propDiff!==0) return propDiff;
    return 0;
  });

  const places = new Map();
  let place = 1;
  sorted.forEach((p, placeIndex)=>{
    if(placeIndex > 0){
      const prev = sorted[placeIndex - 1];
      const tied = (p.coins - p.tax) === (prev.coins - prev.tax) && p.properties === prev.properties;
      if(!tied) place += 1;
    }
    places.set(p, place);
  });

  return { filed, waiting, complete, winners, landlordMode, sorted, places };
}
function resultPlayerCard(p, board){
  const net=p.coins-p.tax;
  const eff=p.coins?Math.round((p.tax/p.coins)*100):0;
  const breaks=(p.streaks||0)+(p.powerCards||0);
  const share=p.netSharePercent;
  const barPct=Math.min(100,share);
  const isWinner = board.complete && board.winners.some(w => w === p || (w && p && w.name === p.name));
  const tie = board.winners.length > 1;
  const msg=getTaxBracketMessage(p.coins,p.properties);
  const winnerClass = isWinner ? (board.landlordMode ? 'landlord' : 'winner') : '';
  const badgeLabel = isWinner ? (board.landlordMode ? 'LANDLORD' : (tie ? 'SHAREHOLDER' : 'WINNER')) : '';
  const idxForMore = players.indexOf(p);
  const ordinal = placeOrdinal(board.places.get(p) || 1);

  return `
      <div class="fr2-card ${winnerClass}">
        <div class="fr2-place" aria-label="${ordinal.label} place">
          <span class="fr2-place-num">${ordinal.n}</span><span class="fr2-place-suffix">${ordinal.suffix}</span>
        </div>
        ${p.hmtApplied ? `<button type="button" class="fr2-hmt-stamp ${p.hmtPercent==='5%'?'p5':'p10'}" data-hmt="${idxForMore}" data-tip="HMT stands for &quot;Haggie Minimum Tax”. It is a penalty tax only on the rich and wealthy who have reduced their tax bill to zero-because even loopholes have limits!" aria-label="${p.hmtPercent} HMT. Show description">${hmtStampMarkup(p.hmtPercent)}</button>` : ''}
        ${isWinner?`<div class="fr2-badge">${badgeLabel}</div>`:''}
        <div class="fr2-name">${escapeHtml(p.name)}</div>
        <div class="fr2-pillrow">
          <span class="fr2-pill">Haggleoffs <span class="num">${p.coins}</span></span>
          <span class="fr2-pill">Properties <span class="num">${p.properties}</span></span>
        </div>
        <div class="fr2-pillrow">
          <span class="fr2-pill deductions">Tax Breaks <span class="num">${breaks}</span></span>
          <span class="fr2-pill">Tax Rate <span class="num">${eff}%</span></span>
        </div>
        <div class="fr2-bar"><div class="fill${tie?' tie':''}" style="width:${barPct}%"></div></div>
        <div class="fr2-pillrow">
          <span class="fr2-pill tax">Taxes Owed <span class="num">${p.tax}</span></span>
          <span class="fr2-pill net">Net Income <span class="num">${net}</span></span>
        </div>
        <div class="fr2-lines">
          <div class="fr2-line"><span class="label">Audit Risk:</span> <span class="value">${getAuditRiskLevel(p)}</span></div>
        </div>
        <div class="fr2-quote">${msg}</div>
        <div class="fr2-netshare">Market Share: ${Math.round(barPct)}%</div>
        <a href="#" class="fr2-more" onclick="showTaxBreakdown(${idxForMore}); return false;">More Info</a>
      </div>`;
}
function buildResultsMarkup(){
  const board = resultsBoard();
  const { filed, waiting, complete, winners, landlordMode, sorted } = board;

  let ribbon;
  if(!complete){
    ribbon = `<div class="fr2-ribbon waiting"><span>${filed.length} of ${players.length} filed</span></div>`;
  } else if(winners.length===1){
    ribbon = landlordMode
      ? `<div class="fr2-ribbon landlord"><span class="emoji">🏆</span><span>${escapeHtml(winners[0].name)} Landlord</span></div>`
      : `<div class="fr2-ribbon"><span class="emoji">🏆</span><span>${escapeHtml(winners[0].name)} Wins!</span></div>`;
  } else {
    ribbon = `<div class="fr2-ribbon co"><span class="emoji">🏆</span><span>${winners.map(w=>escapeHtml(w.name)).join(', ')} Shareholders</span></div>`;
  }

  let cards='';
  sorted.forEach(p=>{
    cards += resultPlayerCard(p, board);
  });
  waiting.forEach(p=>{
    cards += waitingPlayerCard(p, players.indexOf(p));
  });

  const note = complete
    ? ""
    : `<p class="fr2-wait-note">Cards fill in for everyone as each player calculates taxes.</p>`;
  const exit = complete
    ? `<button type="button" onclick="exitToSetup()" class="styled-btn" style="max-width:220px;margin:.65rem auto 0;display:block;">EXIT</button>`
    : "";

  return `
    <div class="fr2-wrapper">
      ${ribbon}
      ${note}
      <div class="fr2-grid">${cards}</div>
      ${exit}
    </div>`;
}
let resultsMarkupShown = "";
function renderFinalResults(){
  if(isShared()) restoreSharedTable();
  if(timerInterval) clearInterval(timerInterval);
  timerRunningState=false;
  clearEndgameClampTimers();
  const markup = buildResultsMarkup();
  const main=document.getElementById('mainGameContainer');
  if(!main) return;
  const alreadyShowing = sharedScreen === "results" && resultsMarkupShown === markup && main.querySelector(".fr2-wrapper");
  sharedScreen = "results";
  if(!alreadyShowing){
    const openKey = openHmtStampKey();
    resultsMarkupShown = markup;
    main.innerHTML=`
    ${sessionBarHtml()}
    <div class="calculatorBox">
      <h2 class="lilita" style="margin-top:0;">Final Results</h2>
      <div id="finalSummary">${markup}</div>
    </div>`;
    restoreHmtStamp(openKey);
    bindSessionBar();
    syncBrandDock();
    fitHmtResultNames();
    bindHmtNameFit();
  }
  startEndgameSync();
  maybePublishResultsPhase();
}
function calculateFinalTaxes(){
  if(isShared()){
    if(applyingRemote){
      renderFinalResults();
      return;
    }
    const i = sheetPlayerIndex();
    clampCoins(i);
    clampProperties(i);
    rememberEndgameEntry(i);
    const p = players[i];
    if(!p || p.coinEntry == null || p.propEntry == null){
      customPopup("Enter your Haggleoffs and Properties.");
      return;
    }
    if(!entriesWithinCaps()) return;
    p.calculated = true;
    rememberFiledEntries(p);
    publishLocalPlayer();
    if(!document.getElementById("coins_" + i)) loadEndgame();
    showEndgameSummary();
    maybePublishResultsPhase();
    return;
  }

  const summary=document.getElementById('finalSummary');
  if(!summary) return;
  summary.style.display='none'; summary.innerHTML='';

  for(let i=0;i<players.length;i++){
    const c=document.getElementById(`coins_${i}`);
    const pr=document.getElementById(`props_${i}`);
    if(!c || !pr || !/^\d+$/.test(c.value.trim()) || !/^\d+$/.test(pr.value.trim())){
      customPopup("Use only whole non-negative numbers.");
      return;
    }
  }

  const totalCoins = players.reduce((s,_,i)=>{
    const el=document.getElementById(`coins_${i}`);
    return s + (el && /^\d+$/.test(el.value)? parseInt(el.value,10):0);
  },0);
  if(totalCoins > MAX_TOTAL_COINS){
    customPopup(`Total Haggleoffs cannot exceed ${MAX_TOTAL_COINS}.`);
    return;
  }

  const propCap = getPropertyCap();
  const totalProps = players.reduce((s,_,i)=>{
    const el=document.getElementById(`props_${i}`);
    let v = el && /^\d+$/.test(el.value)? parseInt(el.value,10):0;
    if(v < 1) v = 1;
    return s + v;
  },0);
  if(totalProps > propCap){
    customPopup(`Total Properties cannot exceed ${propCap} (Property Stack + Players).`);
    return;
  }

  players.forEach((pl,i)=>{
    const coins=+document.getElementById(`coins_${i}`).value.trim();
    const propsRaw=+document.getElementById(`props_${i}`).value.trim();
    pl.coinEntry = coins;
    pl.propEntry = Math.max(1, propsRaw);
    pl.calculated = true;
    rememberFiledEntries(pl);
    computePlayerTax(pl, coins, propsRaw);
  });

  summary.style.display='block';
  summary.innerHTML=buildResultsMarkup();
  fitHmtResultNames();
  bindHmtNameFit();
  syncBrandDock();
}

function closeHmtStamps(except){
  document.querySelectorAll(".fr2-hmt-stamp").forEach(stamp=>{
    if(stamp === except) return;
    stamp.classList.remove("open");
    if(document.activeElement === stamp) stamp.blur();
  });
}
function bindHmtStamps(){
  if(bindHmtStamps.bound) return;
  bindHmtStamps.bound = true;
  document.addEventListener("click", e=>{
    const stamp = e.target.closest(".fr2-hmt-stamp");
    if(!stamp){
      closeHmtStamps();
      return;
    }
    e.preventDefault();
    const open = stamp.classList.contains("open");
    closeHmtStamps(stamp);
    if(open){
      stamp.classList.remove("open");
      stamp.blur();
    } else {
      stamp.classList.add("open");
    }
  });
  document.addEventListener("keydown", e=>{
    if(e.key === "Escape") closeHmtStamps();
  });
}
bindHmtStamps();
function showTaxBreakdown(i){ openFinalDetailSheet(i); }

function openFinalDetailSheet(i){
  ensureSheetElements();
  const p=players[i];
  if(!p) return;
  const overlay=document.getElementById('finalDetailSheetOverlay');
  const sheet=document.getElementById('finalDetailSheet');

  if(quickPadOpen) closeQuickPad();

  const net = p.coins - p.tax;
  const msg = getTaxBracketMessage(p.coins,p.properties);
  const audit = getAuditRiskLevel(p);
  const breaks = p.breaks ?? ((p.streaks||0)+(p.powerCards||0));
  const effBefore = p.preDeductionEffectiveRate || (p.coins? (p.cappedTax/p.coins*100):0);
  const effAfter = p.finalEffectiveRate || (p.coins? (p.tax/p.coins*100):0);
  const share = p.netSharePercent ?? ((p.coins+p.properties)/(totalAssetsForResults||1)*100);

  let propertyTaxExplanation='';
  if(p.coins<=6){
    propertyTaxExplanation='Income ≤ 6: no property tax.';
  } else if(p.properties>=4){
    propertyTaxExplanation=`${p.properties} properties @2 each (4+ property surcharge).`;
  } else {
    propertyTaxExplanation=`${p.properties} properties @1 each.`;
  }

  const lines = [
    { label:'Gross Income', val:p.coins },
    { label:'Properties', val:p.properties },
    { label:'Tax Breaks Earned', val:breaks },
    { label:'Earnings Bracket Tax', val:p.bracketTax },
    { label:'Property Tax', val:p.propertyTax, extra:propertyTaxExplanation },
    { label:'Gross Tax (Bracket + Property)', val:p.grossTax },
    { label:'Tax Ceiling (54% of Income)', val:p.taxCeiling },
    { label:'Tax Avoided (Ceiling)', val:p.taxAvoidedCeiling, color:'#19a43c' },
    { label:'Deductions Applied', val:breaks },
    { label:'Tax Avoided (Deductions)', val:p.taxAvoidedDeductions, color:'#19a43c' },
    ...(p.hmtApplied ? [{ label:`HMT Applied (${p.hmtPercent})`, val:p.tax, extra:p.hmtExplanation, color:'#dc143c' }] : []),
    { label:'Effective Rate Before Deductions', val: effBefore.toFixed(1)+'%' },
    { label:'Effective Rate After Deductions', val: effAfter.toFixed(1)+'%' },
    { label:'Final Taxes Owed', val:p.tax, color:'#dc143c' },
    { label:'Net Income', val:net, color:'#19a43c' },
    { label:'Audit Risk', val:audit },
    { label:'Market Share', val: Math.round(share) + '%' }
  ];

  const detailRows = lines.map(l=>{
    const valueColor = l.color || 'var(--color-accent)';
    return `
    <div class="detail-line" style="display:flex;justify-content:space-between;align-items:flex-start;gap:.8rem;padding:.4rem .55rem;border:1px solid #363636;border-radius:10px;background:#272727;">
      <div style="font-family:var(--font-display);letter-spacing:.4px;color:#e4e4e4;font-size:.85rem;line-height:1.2;">
        ${l.label}${l.extra?`<div style="margin-top:.25rem;font-size:.65rem;color:#bbb;letter-spacing:.3px;">${l.extra}</div>`:''}
      </div>
      <div style="font-family:var(--font-display);color:${valueColor};font-size:.9rem;white-space:nowrap;">${l.val}</div>
    </div>`;
  }).join('');

  sheet.innerHTML=`
    <div class="final-detail-sheet-header">
      <div class="final-detail-sheet-grip"></div>
      <h3 class="final-detail-sheet-title lilita" style="margin:.6rem 0 .2rem;font-size:1.25rem;">${escapeHtml(p.name)} – Detailed Filing</h3>
    </div>
    <div class="final-detail-body" style="padding:.25rem .15rem .5rem .15rem;display:flex;flex-direction:column;gap:.6rem;">
      <div class="section-block" style="display:flex;flex-direction:column;gap:.6rem;">
        ${detailRows}
      </div>
      <div class="message-block" style="margin-top:.2rem;padding:.65rem .7rem;border:1px solid #3a3a3a;border-radius:12px;background:#232323;">
        <div style="font-family:var(--font-display);font-size:1rem;color:#d4af7f;letter-spacing:.5px;">${msg}</div>
      </div>
    </div>
    <div style="display:flex;gap:.75rem;flex-wrap:wrap;margin-top:.4rem;">
      <button type="button" class="debt-footer-btn primary" style="flex:1 1 140px;" id="closeFinalDetailBtn">Done</button>
    </div>
  `;

  overlay.style.display='flex';
  document.body.classList.add('modal-open');
  requestAnimationFrame(()=>sheet.classList.add('open'));

  const close = ()=>{
    sheet.classList.remove('open');
    document.body.classList.remove('modal-open');
    setTimeout(()=>{ overlay.style.display='none'; sheet.innerHTML=''; },380);
  };
  document.getElementById('closeFinalDetailBtn').onclick=close;
  overlay.addEventListener('click', e=>{
    if(e.target.id==='finalDetailSheetOverlay') close();
  }, { once:true });
  const escHandler=(e)=>{ if(e.key==='Escape'){ close(); window.removeEventListener('keydown',escHandler);} };
  window.addEventListener('keydown',escHandler);
}

/* ---------- Exit & reset after final results ---------- */
function exitToSetup(){
  if(isShared()){
    sharedScreen = "thanks";
    if(timerInterval) clearInterval(timerInterval);
    closeQuickPad();
    const main=document.getElementById('mainGameContainer');
    if(main){
      main.innerHTML=`
        ${sessionBarHtml()}
        <div class="exit-screen-wrapper">
          <h2>Thank you for Haggleoffing...</h2>
          <p>Your mediocre filings slipped into the shredder before the Haggie Revenue Service could audit a single page. Haggleoff again?</p>
          <button type="button" id="playAgainBtn" class="styled-btn" style="max-width:240px;">Play Again</button>
        </div>`;
      bindSessionBar();
      document.getElementById('playAgainBtn').onclick=restorePlayerNamesAndSetup;
      syncBrandDock();
    }
    return;
  }
  lastPlayerNames=players.map(p=>p.name);
  players=[]; debts=[]; disallowedNormalCards=[];
  currentPlayerIndex=0;
  if(timerInterval) clearInterval(timerInterval);
  timerRunningState=true; timeLeft=60;
  closeQuickPad();
  const main=document.getElementById('mainGameContainer');
  if(main){
    main.innerHTML=`
      <div class="exit-screen-wrapper">
        <h2>Thank you for Haggleoffing...</h2>
        <p>Your mediocre filings slipped into the shredder before the Haggie Revenue Service could audit a single page. Haggleoff again?</p>
        <button type="button" id="playAgainBtn" class="styled-btn" style="max-width:240px;">Play Again</button>
      </div>`;
    document.getElementById('playAgainBtn').onclick=restorePlayerNamesAndSetup;
  }
}
function restorePlayerNamesAndSetup(){
  propertyStackPrice = 5;
  updatePSPVisuals();
  if(isShared()){
    TaxSession.playAgain();
    return;
  }
  const setupBox=document.getElementById('playerSetupBox');
  const fields=document.getElementById('playerInputFields');
  if(!setupBox||!fields) return;
  fields.innerHTML='';
  const names=lastPlayerNames.length>=2? lastPlayerNames : ['Player 1','Player 2'];
  names.forEach((n,i)=>{
    if(i>=MAX_PLAYERS) return;
    const input=document.createElement('input');
    input.type='text'; input.name='playerName'; input.maxLength=PLAYER_NAME_MAX;
    input.placeholder=`Player ${i+1}${i<2?' (required)':''}`;
    input.required=i<2; input.value=n.slice(0,PLAYER_NAME_MAX);
    fields.appendChild(input);
  });
  while(fields.querySelectorAll('input').length<2){
    const idx=fields.querySelectorAll('input').length+1;
    const input=document.createElement('input');
    input.type='text'; input.name='playerName'; input.maxLength=PLAYER_NAME_MAX;
    input.placeholder=`Player ${idx} (required)`; input.required=true;
    fields.appendChild(input);
  }
  setupBox.style.display='block';
  document.getElementById('mainGameContainer').innerHTML='';
  updateAddPlayerButtonAppearance();
  window.scrollTo({top:0,behavior:'smooth'});
}

/* ---------- Popup system ---------- */
function ensurePopupElements(){
  let overlay = document.getElementById('customPopupOverlay');
  if(!overlay){
    overlay = document.createElement('div');
    overlay.id = 'customPopupOverlay';
    overlay.className = 'dimOverlay';
    document.body.appendChild(overlay);
  }
  
  // Fix: Check for inner content (the wrapper) rather than the message div alone
  if(!document.getElementById('customPopupBox')){
    overlay.innerHTML = `
      <div class="popupBox" id="customPopupBox">
        <div id="customPopupMessage"></div>
        <div id="customPopupButtons" style="display:flex; gap:.6rem; flex-wrap:wrap; justify-content:center; margin-top:0.9rem;">
          <button type="button" id="customPopupYes" class="styled-btn">OK</button>
          <button type="button" id="customPopupNo" class="btn-neutral styled-btn">No</button>
        </div>
      </div>`;
  }
}

function resetStandardPopupButtons(){
  const btnBox=document.getElementById('customPopupButtons');
  if(btnBox){
    btnBox.style.display = "flex";
    btnBox.innerHTML=`
      <button type="button" id="customPopupYes" class="styled-btn">OK</button>
      <button type="button" id="customPopupNo" class="btn-neutral styled-btn">No</button>`;
  }
}
function customPopup(message, callback, isHtml=false, yesText="Yes", noText="No", okOnly=false){
  ensurePopupElements();
  resetStandardPopupButtons();
  const overlay=document.getElementById('customPopupOverlay');
  const msg=document.getElementById('customPopupMessage');
  const yes=document.getElementById('customPopupYes');
  const no=document.getElementById('customPopupNo');
  
  // Should be safe now that ensurePopupElements populates the DOM
  if(msg) {
    msg.innerHTML=isHtml? message : message.replace(/\n/g,"<br>");
  }
  
  overlay.style.display='flex';
  
  if(typeof callback!== 'function'){
    if(yes) { yes.textContent='OK'; yes.onclick=()=>overlay.style.display='none'; }
    if(no) { no.style.display='none'; }
  } else if(okOnly){
    if(yes) { yes.textContent='OK'; yes.onclick=()=>{ overlay.style.display='none'; callback(); }; }
    if(no) { no.style.display='none'; }
  } else {
    if(yes) { yes.textContent=yesText; yes.onclick=()=>{ overlay.style.display='none'; callback(true); }; }
    if(no) { 
      no.textContent=noText; 
      no.style.display='inline-block';
      no.onclick=()=>{ overlay.style.display='none'; callback(false); }; 
    }
  }
}

/* ---------- Setup form ---------- */
document.getElementById('playerForm')?.addEventListener('submit', e=>{
  e.preventDefault();
  let names=[...e.target.querySelectorAll("input[name='playerName']")].map(i=>i.value.trim().slice(0,PLAYER_NAME_MAX));
  if(names.some(n=>n.length>PLAYER_NAME_MAX)){
    customPopup(`Player names must be ${PLAYER_NAME_MAX} characters or fewer.`);
    return;
  }
  names=names.filter(Boolean);
  if(names.length<2){ customPopup("At least two players required."); return; }
  if(names.length>MAX_PLAYERS){
    customPopup(`Maximum ${MAX_PLAYERS} players allowed.`);
    return;
  }
  players=names.map(n=>({ name:n, streaks:0, powerCards:0, progress:0, coins:0, properties:0, tax:0 }));
  disallowedNormalCards=Array(players.length).fill(0);
  debts=Array(players.length).fill(null).map(()=>Array(players.length).fill(null).map(()=>{
    const o={}; debtCategories.forEach(c=>o[c]=0); return o;
  }));
  lastPlayerNames=names.slice();
  document.getElementById('playerSetupBox').style.display='none';
  const msg=`<span style="font-family:'Roboto';color:#f1f1f1;font-size:1rem;">Reloading resets your progress.</span><br><br>
  <span style="font-family:'Roboto';color:#f1f1f1;font-size:1rem;">After each player is dealt 1 free property during the game setup, place at the center of the table </span>
  <span style="color:#d4af7f;font-size:1rem;">Property Stack size: ${players.length+1}</span>`;
  customPopup(msg, ()=>showPlayerCards(), true,"Yes","No", true);
});

/* ---------- Add Player helper ---------- */
function updateAddPlayerButtonAppearance(){
  const btn=document.getElementById('addPlayerBtn');
  if(!btn) return;
  const count = document.querySelectorAll('#playerInputFields input[name="playerName"]').length;
  if(count >= MAX_PLAYERS){
    btn.classList.add('add-player-maxed');
    btn.setAttribute('aria-disabled','true');
  } else {
    btn.classList.remove('add-player-maxed');
    btn.removeAttribute('aria-disabled');
  }
}

function addPlayerField(){
  const container = document.getElementById('playerInputFields');
  if(!container) return;
  const inputs = container.querySelectorAll('input[name="playerName"]');
  if(inputs.length >= MAX_PLAYERS){
    customPopup("Haggleoff's legal limit is 7 players. Unless y'all are planning to unionize.", null, false, "", "", true);
    updateAddPlayerButtonAppearance();
    return;
  }
  const nextIndex = inputs.length + 1;
  const input=document.createElement('input');
  input.type='text';
  input.name='playerName';
  input.maxLength=PLAYER_NAME_MAX;
  const required = nextIndex <= 2;
  input.placeholder = nextIndex <= 2 ? `Player ${nextIndex} (required)` : `Player ${nextIndex} (optional)`;
  input.required = required;
  container.appendChild(input);
  input.focus({preventScroll:false});
  updateAddPlayerButtonAppearance();
}
if(typeof window!=='undefined') window.addPlayerField=addPlayerField;

/* ---------- Escape HTML helper ---------- */
function escapeHtml(str){
  return String(str).replace(/[&<>"']/g,s=>{
    switch(s){
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      case "'": return '&#39;';
      default: return s;
    }
  });
}

/* ---------- Global helper ---------- */
window.dismissDisclaimer=function(){
  document.getElementById('disclaimerOverlay').style.display='none';
  ensurePopupElements();
  ensureSheetElements();
  const invite = pendingInviteCode();
  if(invite){
    inviteRouted = true;
    showSharedJoinName(invite, true);
    return;
  }
  showSharedChooser();
};

/* ---------- Shared session UI ---------- */
function turnCaption(){
  const cur = players[currentPlayerIndex];
  const mine = !!(cur && isShared() && cur.id === TaxSession.playerId);
  let turn = "In sync";
  if(sharedScreen === "play" || sharedScreen === "booting"){
    turn = mine ? "Your turn" : (cur ? cur.name + "'s turn" : "In sync");
  } else if(sharedScreen === "results" || sharedScreen === "thanks") turn = "Filed";
  return { turn: turn, mine: mine };
}
function sessionBarHtml(){
  if(!isShared() || sharedScreen === "endgame" || sharedScreen === "play" || sharedScreen === "booting" || sharedScreen === "results" || sharedScreen === "thanks") return "";
  const cap = turnCaption();
  const live = TaxSession.status === "connected";
  const link = live ? "" : (TaxSession.status === "reconnecting" ? "Reconnecting…" : "Connecting…");
  return `
    <div class="session-bar" id="sessionBar">
      <div class="session-meta">
        <span id="sessionTurnLabel"${cap.mine ? ' class="is-yours"' : ""}>${escapeHtml(cap.turn)}</span>
        <span class="session-link pending" id="sessionLinkLabel"${live ? " hidden" : ""}>${link}</span>
      </div>
      <button type="button" id="sessionLeaveBtn" class="btn-neutral styled-btn session-leave">Leave</button>
    </div>`;
}
function gameTimerVisible(){
  if(isShared()) return sharedScreen === "play" || sharedScreen === "booting";
  return !!document.querySelector("#playerCardsRow .player-card");
}
function gameHasStarted(){
  if(isShared()) return sharedScreen === "play" || sharedScreen === "booting" || sharedScreen === "endgame" || sharedScreen === "results" || sharedScreen === "thanks";
  return !!document.querySelector("#playerCardsRow .player-card, #coins_0, .fr2-wrapper, .exit-screen-wrapper");
}
function syncGameChrome(){
  document.body.classList.toggle("game-started", gameHasStarted());
}
function syncBrandDock(){
  const play = document.getElementById("playDock");
  const dock = document.getElementById("brandDock");
  const timer = document.getElementById("playerTimer");
  if(!play || !timer) return;
  const playing = gameTimerVisible();
  play.hidden = !playing;
  if(dock) dock.hidden = !playing;
  document.body.classList.toggle("is-playing", playing);
  const sharedPlay = playing && isShared();
  play.classList.toggle("is-timer-only", playing && !sharedPlay);
  const flip = document.getElementById("flipFlopBtn");
  const turnWrap = document.getElementById("dockTurn");
  if(flip) flip.hidden = !sharedPlay;
  if(turnWrap) turnWrap.hidden = !sharedPlay;
  const onTurn = sharedPlay && sharedScreen === "play" && isLocalTurn();
  const endBtn = document.getElementById("endTurnBtn");
  if(endBtn){
    endBtn.hidden = !onTurn;
    if(!endBtn.dataset.bound){
      endBtn.dataset.bound = "1";
      endBtn.onclick = sharedEndTurn;
    }
  }
  const quit = document.getElementById("quitBtn");
  if(quit){
    quit.hidden = !(sharedScreen === "play" && isShared() && !isLocalTurn());
    if(!quit.dataset.bound){
      quit.dataset.bound = "1";
      quit.onclick = showEndgame;
    }
  }
  ["payablesBtn", "receivablesBtn"].forEach(id => {
    const btn = document.getElementById(id);
    if(!btn || btn.dataset.bound) return;
    btn.dataset.bound = "1";
    btn.onclick = showOutstandingTrades;
  });
  if(playing) paintDockDebts();
  syncGameChrome();
  if(!playing) return;
  timer.textContent = timeLeft;
  const locked = isShared() && !isLocalTurn();
  timer.classList.toggle("turn-locked", locked);
  timer.onclick = locked ? null : handleTimerClick;
  const cap = turnCaption();
  const dockTurn = document.getElementById("dockTurnLabel");
  if(dockTurn){
    dockTurn.textContent = cap.turn;
    dockTurn.classList.toggle("is-yours", cap.mine);
  }
  const dockLink = document.getElementById("dockLinkLabel");
  if(dockLink && isShared()){
    const live = TaxSession.status === "connected";
    dockLink.textContent = live ? "" : (TaxSession.status === "reconnecting" ? "Reconnecting…" : "Connecting…");
    dockLink.hidden = live;
    dockLink.classList.toggle("pending", !live);
  }
}
function updateSessionBar(){
  if(!isShared()) return;
  syncTurnIndex();
  renderTradePartnerRow();
  const cap = turnCaption();
  const turnEl = document.getElementById("sessionTurnLabel");
  if(turnEl){
    turnEl.textContent = cap.turn;
    turnEl.classList.toggle("is-yours", cap.mine);
  }
  const linkEl = document.getElementById("sessionLinkLabel");
  if(linkEl){
    const live = TaxSession.status === "connected";
    linkEl.textContent = live ? "" : (TaxSession.status === "reconnecting" ? "Reconnecting…" : "Connecting…");
    linkEl.hidden = live;
    linkEl.classList.toggle("pending", !live);
  }
  syncBrandDock();
}
function bindSessionBar(){
  const btn = document.getElementById("sessionLeaveBtn");
  if(btn) btn.onclick = leaveSharedSession;
  const flip = document.getElementById("flipFlopBtn");
  if(flip) flip.onclick = showFlipFlopPicker;
}
function showFlipFlopPicker(){
  if(!isShared() || sharedScreen !== "play") return;
  syncTurnIndex();
  const choices = players.filter(p => p && p.id);
  if(!choices.length) return;
  const buttons = choices.map(p => `<button type="button" class="styled-btn flip-choice" data-id="${escapeHtml(p.id)}">${escapeHtml(p.name)}</button>`).join("");
  customPopup(
    `<h2 class="lilita" style="color:var(--color-accent);margin:0 0 .35rem;">Flip-Flop</h2><p style="font-family:'Roboto',sans-serif;font-size:1rem;line-height:1.35;margin:0 0 .85rem;">Choose who plays next. Turns then go the other way around the table. Choosing the player who has the turn ends that turn and starts a new one.</p><div class="flip-choices">${buttons}</div>`,
    function(){},
    true,
    "Flip-Flop",
    "Cancel"
  );
  const yes = document.getElementById("customPopupYes");
  if(yes) yes.style.display = "none";
  const cancel = document.getElementById("customPopupNo");
  if(cancel) cancel.classList.add("flip-cancel");
  document.querySelectorAll(".flip-choice").forEach(choice => {
    choice.onclick = () => {
      const overlay = document.getElementById("customPopupOverlay");
      if(overlay) overlay.style.display = "none";
      applyFlipFlop(choice.dataset.id);
    };
  });
}
function restartLocalTurn(){
  pendingBankruptcy = null;
  syncTurnIndex();
  commitActivePlayerTurn();
  const me = players[currentPlayerIndex];
  if(me){
    me.normalDonated = 0;
    me.powerDonated = 0;
    me.tookCharity = false;
  }
  updateDonationDynamic();
  publishLocalPlayer();
  timeLeft = window.TaxSession ? TaxSession.timeLeft() : 60;
  updateTimerDisplays();
}
function applyFlipFlop(id){
  if(!isShared() || sharedScreen !== "play") return;
  const target = players.find(p => p && p.id === id);
  if(!target) return;
  const wasMyTurn = isLocalTurn();
  if(wasMyTurn){
    pendingBankruptcy = null;
    syncTurnIndex();
    commitActivePlayerTurn();
    const me = players[currentPlayerIndex];
    if(me){
      me.normalDonated = 0;
      me.powerDonated = 0;
      me.tookCharity = false;
    }
    publishLocalPlayer();
  }
  const res = TaxSession.flipFlop(id);
  if(!res || !res.ok) return;
  if(wasMyTurn && target.id === TaxSession.playerId) updateDonationDynamic();
  const actor = players.find(p => p && p.id === TaxSession.playerId);
  TaxSession.publishNotice({
    id: "flip-" + TaxSession.playerId + "-" + Date.now(),
    name: (actor && actor.name) || "A player",
    target: target.name || "A player",
    kind: "flip"
  });
}
function ensureSharedClock(){
  if(sharedClock) return;
  sharedClock = setInterval(()=>{
    if(!isShared() || sharedScreen !== "play") return;
    const left = TaxSession.timeLeft();
    if(left !== timeLeft){
      timeLeft = left;
      updateTimerDisplays();
    }
  }, 250);
}
function sharedEndTurn(){
  if(!isShared() || !isLocalTurn()) return;
  pendingBankruptcy = null;
  const outstanding = document.getElementById("outstandingOverlay");
  if(outstanding && outstanding.style.display === "flex") renderOutstandingList();
  syncTurnIndex();
  commitActivePlayerTurn();
  const me = players[currentPlayerIndex];
  if(me){
    me.normalDonated = 0;
    me.powerDonated = 0;
    me.tookCharity = false;
  }
  publishLocalPlayer();
  const dir = window.TaxSession && TaxSession.playDirection ? TaxSession.playDirection() : 1;
  const next = players[(currentPlayerIndex + dir + players.length) % players.length];
  if(next && next.id) TaxSession.publishTurn(next.id);
}
function closeModalSurfaces(){
  const overlay = document.getElementById("customPopupOverlay");
  if(overlay) overlay.style.display = "none";
  if(typeof quickPadOpen !== "undefined" && quickPadOpen) closeQuickPad();
  closeOutstanding();
  const fin = document.getElementById("finalDetailSheetOverlay");
  if(fin) fin.style.display = "none";
  document.body.classList.remove("modal-open");
}
function docToPlayer(d){
  return {
    id: d.id,
    name: d.name,
    joinedAt: d.joinedAt || 0,
    streaks: d.streaks || 0,
    powerCards: d.powerCards || 0,
    progress: d.progress || 0,
    normalDonated: d.normalDonated || 0,
    powerDonated: d.powerDonated || 0,
    tookCharity: !!d.tookCharity,
    coins: 0,
    properties: 0,
    tax: 0,
    coinEntry: d.coins == null ? null : d.coins,
    propEntry: d.properties == null ? null : d.properties,
    calculated: !!d.calculated,
    filedCoinEntry: d.calculated && d.coins != null ? d.coins : null,
    filedPropEntry: d.calculated && d.properties != null ? d.properties : null
  };
}
function emptyDebtMatrix(n){
  return Array(n).fill(null).map(()=>Array(n).fill(null).map(()=>{
    const o = {};
    debtCategories.forEach(c => { o[c] = 0; });
    return o;
  }));
}
function rebuildDebtMatrix(view){
  const n = players.length;
  debts = emptyDebtMatrix(n);
  const idToI = {};
  players.forEach((p,i)=>{ if(p && p.id) idToI[p.id] = i; });
  (view.debts || []).forEach(cell=>{
    const ia = idToI[cell.a];
    const ib = idToI[cell.b];
    if(ia == null || ib == null) return;
    setNetDebtValue(ia, ib, cell.cat, cell.net || 0);
  });
}
function hydrateFromView(view){
  const order = (view.seats && view.seats.length) ? view.seats : view.players.map(p => p.id);
  const docs = order.map(id => view.players.find(p => p.id === id)).filter(Boolean);
  players = docs.map(docToPlayer);
  disallowedNormalCards = Array(players.length).fill(0);
  propertyStackPrice = view.price || 5;
  applyingRemote = true;
  try { rebuildDebtMatrix(view); }
  finally { applyingRemote = false; }
  const idx = players.findIndex(p => view.turn && p.id === view.turn.playerId);
  currentPlayerIndex = idx >= 0 ? idx : 0;
  resetDonationState();
  if(timerInterval){ clearInterval(timerInterval); timerInterval = null; }
}
function patchInactiveCard(i){
  const card = document.querySelector('.player-card[data-index="' + i + '"]');
  if(!card || card.classList.contains("active")) return;
  const p = players[i];
  if(!p) return;
  const badge = card.querySelector("#taxBreaksValue");
  if(badge) badge.textContent = String((p.streaks || 0) + (p.powerCards || 0));
}
function applySharedEntries(view){
  if(!view || !view.players) return;
  view.players.forEach(doc=>{
    const p = players.find(x => x && x.id === doc.id);
    if(!p) return;
    if(doc.id === TaxSession.playerId && (playerPublishTimer || localOwnsEndgameEntries())) return;
    p.coinEntry = doc.coins == null ? null : doc.coins;
    p.propEntry = doc.properties == null ? null : doc.properties;
    p.calculated = !!doc.calculated;
    p.filedCoinEntry = p.calculated && p.coinEntry != null ? p.coinEntry : null;
    p.filedPropEntry = p.calculated && p.propEntry != null ? p.propEntry : null;
  });
}
function endgameFieldNext(current, next){
  if(!current) return;
  if(document.activeElement === current && !current.readOnly) return;
  if(current.value !== next) current.value = next;
}
function patchEndgameInputs(){
  players.forEach((p, i)=>{
    endgameFieldNext(document.getElementById("coins_" + i), p.coinEntry == null ? "" : String(p.coinEntry));
    endgameFieldNext(document.getElementById("props_" + i), p.propEntry == null ? "" : String(p.propEntry));
  });
  showEndgameOthers();
  refreshCalculateButton();
}
let endgameSyncTimer = null;
function stopEndgameSync(){
  if(endgameSyncTimer){ clearInterval(endgameSyncTimer); endgameSyncTimer = null; }
}
function startEndgameSync(){
  if(!isShared()) return;
  if(endgameSyncTimer) return;
  const announce = ()=>{
    if(sharedScreen !== "endgame" && sharedScreen !== "results"){ stopEndgameSync(); return; }
    if(playerPublishTimer) return;
    if(window.TaxSession && TaxSession.announcePlayer) TaxSession.announcePlayer();
  };
  endgameSyncTimer = setInterval(announce, 1000);
}
function patchPlayers(view){
  view.players.forEach(doc=>{
    const i = players.findIndex(p => p.id === doc.id);
    if(i < 0) return;
    const p = players[i];
    p.streaks = doc.streaks || 0;
    p.powerCards = doc.powerCards || 0;
    p.progress = doc.progress || 0;
    p.normalDonated = doc.normalDonated || 0;
    p.powerDonated = doc.powerDonated || 0;
    p.tookCharity = !!doc.tookCharity;
    const filingLocally = doc.id === TaxSession.playerId && (playerPublishTimer || localOwnsEndgameEntries());
    if(!filingLocally){
      p.coinEntry = doc.coins == null ? null : doc.coins;
      p.propEntry = doc.properties == null ? null : doc.properties;
      p.calculated = !!doc.calculated;
      p.filedCoinEntry = p.calculated && p.coinEntry != null ? p.coinEntry : null;
      p.filedPropEntry = p.calculated && p.propEntry != null ? p.propEntry : null;
    } else if(doc.calculated){
      p.calculated = true;
      if(p.filedCoinEntry == null) p.filedCoinEntry = doc.coins == null ? p.coinEntry : doc.coins;
      if(p.filedPropEntry == null) p.filedPropEntry = doc.properties == null ? p.propEntry : doc.properties;
    }
    if(doc.name) p.name = doc.name;
    if(doc.id === TaxSession.playerId) return;
    if(document.querySelector(".own-sheet-row")) return;
    if(sharedScreen === "play" && i === currentPlayerIndex){
      applyingRemote = true;
      normalDonated = p.normalDonated;
      powerDonated = p.powerDonated;
      tookCharityThisTurn = p.tookCharity;
      tempProgress = p.progress || 0;
      try { updateDonationDynamic(); }
      finally { applyingRemote = false; }
    } else if(sharedScreen === "play"){
      patchInactiveCard(i);
    }
  });
  if(sharedScreen === "endgame"){
    patchEndgameInputs();
    showEndgameSummary();
  }
  if(sharedScreen === "results") renderFinalResults();
  if(sharedScreen === "play") refreshOverviewOnly();
}
function applySharedDebts(view){
  applyingRemote = true;
  try { rebuildDebtMatrix(view); }
  finally { applyingRemote = false; }
  if(sharedScreen !== "play") return;
  refreshOverviewOnly();
  if(quickPadOpen){
    players.forEach((_, i)=>{
      if(i === sheetPlayerIndex()) return;
      debtCategories.forEach(cat => updateQuickPadRow(i, cat));
      updateQuickPadColumnSummary(i);
    });
  }
}
function applySharedTurn(view){
  if(!view || !view.turn) return;
  const idx = players.findIndex(p => p.id === view.turn.playerId);
  if(idx < 0) return;
  timeLeft = TaxSession.timeLeft();
  if(document.querySelector(".own-sheet-row") && sharedScreen === "play"){
    const changed = idx !== currentPlayerIndex;
    currentPlayerIndex = idx;
    if(changed) renderOwnSheet(false);
    else {
      updateTimerDisplays();
      updateSessionBar();
    }
    const outstanding = document.getElementById("outstandingOverlay");
    if(outstanding && outstanding.style.display === "flex") renderOutstandingList();
    ensureSharedClock();
    return;
  }
  const row = document.getElementById("playerCardsRow");
  const active = row ? row.querySelector(".player-card.active") : null;
  const activeIdx = active ? parseInt(active.dataset.index, 10) : currentPlayerIndex;
  if(sharedScreen === "play" && row && activeIdx !== idx){
    currentPlayerIndex = activeIdx;
    applyingRemote = true;
    try { switchToIndex(idx, true); }
    finally { applyingRemote = false; }
  } else {
    currentPlayerIndex = idx;
    updateTimerDisplays();
    updateSessionBar();
  }
  ensureSharedClock();
}
function applySharedPrice(n){
  if(n == null) return;
  if(n === propertyStackPrice){
    updatePSPVisuals();
    return;
  }
  applyingRemote = true;
  try { setPropertyStackPrice(n); }
  finally { applyingRemote = false; }
}
function commitSharedTurnForPhaseChange(){
  if(!isShared() || !isLocalTurn() || sharedScreen !== "play") return;
  commitActivePlayerTurn();
  const me = players[currentPlayerIndex];
  if(me){
    me.normalDonated = 0;
    me.powerDonated = 0;
    me.tookCharity = false;
  }
  publishLocalPlayer();
}
function beginSharedPlay(){
  if(sharedScreen === "play" && document.getElementById("playerCardsRow")) return;
  const view = window.TaxSession ? TaxSession.view() : null;
  if(view && view.turn){
    const idx = players.findIndex(p => p.id === view.turn.playerId);
    if(idx >= 0) currentPlayerIndex = idx;
  }
  closeModalSurfaces();
  sharedScreen = "play";
  showPlayerCards();
  ensureSharedClock();
}
function confirmTableSetup(){
  const res = TaxSession.publishReady();
  if(!res || !res.ok) return;
  beginSharedPlay();
}
function showTableSetupPopup(){
  const me = players.find(p => p.id === TaxSession.playerId);
  const isHost = TaxSession.view().hostId === TaxSession.playerId;
  const msg = `<span style="font-family:'Roboto';color:#f1f1f1;font-size:1rem;">This phone keeps ${escapeHtml(me ? me.name + "'s" : "your")} sheet. The rest of the table updates on its own.</span><br><br>
    <span style="font-family:'Roboto';color:#f1f1f1;font-size:1rem;">After each player is dealt 1 free property during the game setup, place at the center of the table </span>
    <span style="color:#d4af7f;font-size:1rem;">Property Stack size: ${players.length + 1}</span>` +
    (isHost ? `<br><br><span style="font-family:'Roboto';color:#d7d7d7;font-size:.95rem;">Tap OK when the stack is on the table. That continues the game for everyone.</span>` : "");
  if(isHost){
    customPopup(msg, confirmTableSetup, true, "OK", "No", true);
    return;
  }
  customPopup(msg, function(){}, true, "OK", "No", true);
  const yes = document.getElementById("customPopupYes");
  const no = document.getElementById("customPopupNo");
  if(yes) yes.style.display = "none";
  if(no) no.style.display = "none";
  const box = document.getElementById("customPopupButtons");
  if(box && !document.getElementById("tableWaitNote")){
    const note = document.createElement("p");
    note.id = "tableWaitNote";
    note.className = "room-code-caption";
    note.textContent = "Waiting for the host to continue.";
    box.appendChild(note);
  }
}
function bootSharedGame(view){
  hydrateFromView(view);
  const root = document.getElementById("sharedRoot");
  if(root) root.style.display = "none";
  if(view.ready){
    beginSharedPlay();
    return;
  }
  sharedScreen = "booting";
  syncBrandDock();
  showTableSetupPopup();
}
function removeLobbyPlayer(id){
  if(!window.TaxSession || !TaxSession.removePlayer) return;
  const res = TaxSession.removePlayer(id);
  const err = document.getElementById("lobbyError");
  if(res && !res.ok && err) err.textContent = res.error || "Couldn't remove that player.";
}
function moveLobbyPlayer(id, dir){
  if(!window.TaxSession || !TaxSession.view || !TaxSession.setPlayOrder) return;
  const view = TaxSession.view();
  if(view.hostId !== view.playerId || view.phase !== "lobby") return;
  const ids = view.players.map(p => p.id);
  const i = ids.indexOf(id);
  const j = i + dir;
  if(i < 0 || j < 0 || j >= ids.length) return;
  const next = ids.slice();
  const swap = next[i];
  next[i] = next[j];
  next[j] = swap;
  TaxSession.setPlayOrder(next);
}
function updateLobbyList(view){
  const list = document.getElementById("lobbyPlayers");
  if(!list) return;
  const isHost = view.hostId === view.playerId;
  const upArrow = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.2 13.2 12H2.8Z" fill="currentColor"/></svg>`;
  list.innerHTML = view.players.map((p, i)=>{
    const you = p.id === view.playerId;
    const host = p.id === view.hostId;
    const tags = [];
    if(you) tags.push("you");
    if(host) tags.push("host");
    const tag = tags.length ? " (" + tags.join(", ") + ")" : "";
    const up = isHost && i > 0
      ? `<button type="button" class="lobby-move" data-move="up" data-id="${escapeHtml(p.id)}" aria-label="Move ${escapeHtml(p.name)} up">${upArrow}</button>`
      : "";
    const remove = isHost && !host
      ? `<button type="button" class="lobby-remove" data-id="${escapeHtml(p.id)}" aria-label="Remove ${escapeHtml(p.name)}"><span aria-hidden="true">×</span></button>`
      : (isHost && view.players.length > 1 ? `<span class="lobby-remove-slot" aria-hidden="true"></span>` : "");
    const moves = up ? `<span class="lobby-moves">${up}</span>` : "";
    return `<div class="lobby-player${you ? " is-you" : ""}">${remove}<span class="lobby-order">${i + 1}</span><span class="presence-dot${p.online ? " on" : ""}"></span><span class="lobby-name">${escapeHtml(p.name)}${escapeHtml(tag)}</span>${moves}</div>`;
  }).join("");
  const orderLabel = document.getElementById("lobbyOrderLabel");
  if(orderLabel){
    orderLabel.textContent = isHost ? "Order of play. First goes first." : "Order of play";
  }
  const hint = document.getElementById("lobbyHint");
  const start = document.getElementById("startSharedBtn");
  if(start){
    start.style.display = isHost ? "" : "none";
    start.disabled = view.players.length < 2;
  }
  if(hint){
    if(!isHost){
      hint.textContent = "Waiting for the host to start.";
    } else if(view.players.length < 2){
      hint.textContent = "Waiting for the rest of the table…";
    } else {
      hint.textContent = view.players.length + " players ready.";
    }
  }
}
function showSharedLobby(view){
  sharedScreen = "lobby";
  closeQuickPad();
  const main = document.getElementById("mainGameContainer");
  if(main) main.innerHTML = "";
  const mode = document.getElementById("modeBox");
  const setup = document.getElementById("playerSetupBox");
  if(mode) mode.style.display = "none";
  if(setup) setup.style.display = "none";
  const root = document.getElementById("sharedRoot");
  if(!root) return;
  root.style.display = "block";
  if(root.dataset.code !== view.code || !document.getElementById("lobbyPlayers")){
    root.dataset.code = view.code;
    root.innerHTML = `
      <div class="calculatorBox">
        <h2 class="lilita">Game code</h2>
        <p class="room-code-caption">Everyone else enters this code, or opens your invite link.</p>
        <div class="room-code-row">
          <div class="room-code" id="lobbyCode">${escapeHtml(view.code)}</div>
          <button type="button" id="copyCodeBtn" class="btn-neutral styled-btn">Copy Code</button>
        </div>
        <div class="shared-actions">
          <button type="button" id="inviteBtn" class="btn-neutral styled-btn">Invite</button>
        </div>
        <p class="room-code-caption" id="lobbyOrderLabel">Order of play</p>
        <div class="lobby-players" id="lobbyPlayers"></div>
        <p class="room-code-caption" id="lobbyHint"></p>
        <div class="shared-actions">
          <button type="button" id="startSharedBtn" class="styled-btn">Start Game</button>
          <button type="button" id="leaveLobbyBtn" class="btn-neutral styled-btn">Leave</button>
        </div>
        <p class="shared-error" id="lobbyError"></p>
      </div>`;
    document.getElementById("copyCodeBtn").onclick = async ()=>{
      const btn = document.getElementById("copyCodeBtn");
      try {
        await navigator.clipboard.writeText(view.code);
        if(btn) btn.textContent = "Copied";
        setTimeout(()=>{ if(btn) btn.textContent = "Copy Code"; }, 1200);
      } catch(e) {
        if(btn) btn.textContent = view.code;
      }
    };
    document.getElementById("inviteBtn").onclick = ()=> shareInviteLink(view.code);
    document.getElementById("startSharedBtn").onclick = ()=>{
      const res = TaxSession.startGame();
      const err = document.getElementById("lobbyError");
      if(res && !res.ok && err) err.textContent = res.error || "Need two players.";
    };
    document.getElementById("leaveLobbyBtn").onclick = leaveSharedSession;
    document.getElementById("lobbyPlayers").onclick = (e)=>{
      const remove = e.target.closest("button.lobby-remove");
      if(remove){
        removeLobbyPlayer(remove.dataset.id);
        return;
      }
      const btn = e.target.closest("button.lobby-move");
      if(!btn || btn.disabled) return;
      moveLobbyPlayer(btn.dataset.id, -1);
    };
  }
  updateLobbyList(view);
  syncBrandDock();
}
function leaveSharedSession(){
  const inGame = sharedScreen === "play" || sharedScreen === "booting" || sharedScreen === "endgame" || sharedScreen === "results" || sharedScreen === "thanks";
  if(inGame){
    customPopup("Leave this game on your phone? The table keeps your scores.", function(yes){
      if(yes) finishLeaveShared();
    }, false, "Leave", "Stay");
    return;
  }
  finishLeaveShared();
}
function droppedFromLobby(){
  if(sharedScreen === "none" || sharedScreen === "leaving") return;
  sharedScreen = "leaving";
  finishLeaveShared("The host removed you from this game.");
}
function finishLeaveShared(notice){
  const finish = ()=>{
    sharedScreen = "none";
    sharedPhase = "";
    players = [];
    debts = [];
    currentPlayerIndex = 0;
    if(timerInterval){ clearInterval(timerInterval); timerInterval = null; }
    const root = document.getElementById("sharedRoot");
    if(root){ root.style.display = "none"; root.innerHTML = ""; delete root.dataset.code; }
    const main = document.getElementById("mainGameContainer");
    if(main) main.innerHTML = "";
    closeModalSurfaces();
    showSharedChooser();
    if(notice) customPopup(notice);
  };
  Promise.resolve(TaxSession.leave()).then(finish, finish);
}
function showSharedChooser(){
  const root = document.getElementById("sharedRoot");
  if(!root) return;
  const main = document.getElementById("mainGameContainer");
  if(main && sharedScreen !== "play" && sharedScreen !== "endgame" && sharedScreen !== "results") main.innerHTML = "";
  root.style.display = "block";
  root.innerHTML = `
    <div class="calculatorBox">
      <h2 class="lilita">Join the table</h2>
      <p class="setup-lead">Start a game and read the code out loud, or enter a code to take your own seat.</p>
      <div class="shared-actions">
        <button type="button" id="sharedCreatePick" class="styled-btn">Start a Game</button>
        <button type="button" id="sharedJoinPick" class="btn-neutral styled-btn">Join with a Code</button>
        <button type="button" id="sharedRejoinBtn" class="btn-neutral styled-btn" style="display:none;">Rejoin</button>
      </div>
    </div>`;
  syncBrandDock();
  document.getElementById("sharedCreatePick").onclick = ()=> showSharedNameForm("create");
  document.getElementById("sharedJoinPick").onclick = ()=> showSharedNameForm("join");
  const rejoinBtn = document.getElementById("sharedRejoinBtn");
  if(rejoinBtn) rejoinBtn.onclick = rejoinSharedGame;
  refreshRejoinButton();
}
function cleanSharedCodeInput(value){
  return String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5);
}
let inviteRouted = false;
function inviteCodeFromLocation(){
  try {
    const raw = new URL(location.href).searchParams.get("join") || "";
    const code = cleanSharedCodeInput(raw);
    return code.length === 5 ? code : "";
  } catch(e) {
    return "";
  }
}
function pendingInviteCode(){
  if(inviteRouted) return "";
  return inviteCodeFromLocation();
}
function inviteLink(code){
  const url = new URL(location.href);
  url.hash = "";
  url.search = "";
  url.searchParams.set("join", code);
  return url.toString();
}
function clearInviteParam(){
  try {
    const url = new URL(location.href);
    if(!url.searchParams.has("join")) return;
    url.searchParams.delete("join");
    history.replaceState(null, "", url.pathname + url.search + url.hash);
  } catch(e) { /* the page can keep working without rewriting the address */ }
}
async function shareInviteLink(code){
  const btn = document.getElementById("inviteBtn");
  const link = inviteLink(code);
  if(navigator.share){
    const data = { title: "Join my Haggleoff game", text: "Join my Haggleoff game", url: link };
    const withUrl = navigator.canShare ? navigator.canShare(data) : false;
    try {
      await navigator.share(withUrl ? data : { title: data.title, text: "Join my Haggleoff game: " + link });
      return;
    } catch(e) {
      if(e && e.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(link);
    if(btn) btn.textContent = "Copied";
    setTimeout(()=>{ if(btn) btn.textContent = "Invite"; }, 1200);
  } catch(e) {
    const err = document.getElementById("lobbyError");
    if(err) err.textContent = link;
  }
}
function showSharedNameForm(mode){
  if(mode === "join"){
    showSharedJoinCode("");
    return;
  }
  const root = document.getElementById("sharedRoot");
  root.style.display = "block";
  root.innerHTML = `
    <form class="calculatorBox" id="sharedEntryForm" autocomplete="off">
      <h2 class="lilita">Start a Game</h2>
      <p class="setup-lead">Enter your name. Everyone else joins with the code and keeps their own sheet.</p>
      <input type="text" id="sharedName" maxlength="10" placeholder="Your name" aria-label="Your name" required>
      <p class="shared-error" id="sharedError"></p>
      <div class="shared-actions">
        <button type="submit" class="styled-btn is-go" id="sharedSubmit">Create Game</button>
        <button type="button" class="btn-neutral styled-btn" id="sharedFormBack">Back</button>
      </div>
    </form>`;
  document.getElementById("sharedFormBack").onclick = showSharedChooser;
  const nameInput = document.getElementById("sharedName");
  nameInput.focus();
  document.getElementById("sharedEntryForm").onsubmit = async (e)=>{
    e.preventDefault();
    const err = document.getElementById("sharedError");
    const btn = document.getElementById("sharedSubmit");
    const name = nameInput.value;
    if(btn) btn.disabled = true;
    if(err) err.textContent = "Opening a table…";
    const res = await TaxSession.create(name);
    if(btn) btn.disabled = false;
    if(!res || !res.ok){
      if(err) err.textContent = (res && res.error) || "Something went wrong.";
      return;
    }
    if(err) err.textContent = "";
    if(sharedScreen === "none"){
      const view = TaxSession.view();
      sharedPhase = "";
      onSharedUpdate("snapshot", view);
    }
  };
}
function showSharedJoinCode(existingCode){
  const root = document.getElementById("sharedRoot");
  const cleaned = cleanSharedCodeInput(existingCode);
  const boxes = [0,1,2,3,4].map(i =>
    `<input type="text" class="code-box${cleaned[i] ? " is-filled" : ""}" maxlength="5" inputmode="text" autocapitalize="characters" autocomplete="${i === 0 ? "one-time-code" : "off"}" spellcheck="false" enterkeyhint="${i === 4 ? "done" : "next"}" aria-label="Character ${i + 1} of the game code" value="${escapeHtml(cleaned[i] || "")}">`
  ).join("");
  root.style.display = "block";
  root.innerHTML = `
    <form class="calculatorBox" id="sharedEntryForm" autocomplete="off">
      <h2 class="lilita">Join a Game</h2>
      <p class="setup-lead">Enter the code from the host's phone.</p>
      <div class="code-boxes" id="codeBoxes" role="group" aria-label="Game code">${boxes}</div>
      <input type="hidden" id="sharedCode" value="${escapeHtml(cleaned)}">
      <p class="shared-error" id="sharedError"></p>
      <div class="shared-actions">
        <button type="submit" class="styled-btn" id="sharedSubmit" disabled>Continue</button>
        <button type="button" class="btn-neutral styled-btn" id="sharedFormBack">Back</button>
      </div>
    </form>`;
  document.getElementById("sharedFormBack").onclick = showSharedChooser;
  const inputs = [...document.querySelectorAll("#codeBoxes .code-box")];
  const hidden = document.getElementById("sharedCode");
  const submit = document.getElementById("sharedSubmit");
  function paint(code){
    const next = cleanSharedCodeInput(code);
    inputs.forEach((el, i)=>{
      el.value = next[i] || "";
      el.classList.toggle("is-filled", !!next[i]);
    });
    hidden.value = next;
    submit.disabled = next.length !== 5;
    return next;
  }
  function focusAt(i){
    const el = inputs[Math.max(0, Math.min(inputs.length - 1, i))];
    el.focus();
    el.select();
  }
  function valuesFrom(except){
    return inputs.map((el, idx)=> idx === except ? "" : cleanSharedCodeInput(el.value).slice(0, 1));
  }
  function applyPaste(start, text){
    const chunk = cleanSharedCodeInput(text);
    if(!chunk) return;
    if(chunk.length >= 5){
      paint(chunk);
      focusAt(4);
      return;
    }
    const values = valuesFrom(-1);
    chunk.split("").forEach((ch, offset)=>{
      if(start + offset < values.length) values[start + offset] = ch;
    });
    paint(values.join(""));
    focusAt(Math.min(start + chunk.length, 4));
  }
  inputs.forEach((el, i)=>{
    el.addEventListener("input", ()=>{
      const raw = cleanSharedCodeInput(el.value);
      if(raw.length > 1){
        applyPaste(i, raw);
        return;
      }
      const values = valuesFrom(i);
      values[i] = raw;
      paint(values.join(""));
      if(raw && i < inputs.length - 1) focusAt(i + 1);
    });
    el.addEventListener("keydown", (e)=>{
      if(e.key === "Backspace"){
        if(el.value) return;
        if(i === 0) return;
        e.preventDefault();
        const values = valuesFrom(-1);
        values[i - 1] = "";
        paint(values.join(""));
        focusAt(i - 1);
        return;
      }
      if(e.key === "ArrowLeft" && i > 0){
        e.preventDefault();
        focusAt(i - 1);
      } else if(e.key === "ArrowRight" && i < inputs.length - 1){
        e.preventDefault();
        focusAt(i + 1);
      }
    });
    el.addEventListener("paste", (e)=>{
      const text = e.clipboardData && e.clipboardData.getData("text");
      if(!text) return;
      e.preventDefault();
      applyPaste(i, text);
    });
    el.addEventListener("focus", ()=> el.select());
  });
  paint(cleaned);
  focusAt(cleaned.length >= 5 ? 4 : cleaned.length);
  document.getElementById("sharedEntryForm").onsubmit = (e)=>{
    e.preventDefault();
    const code = cleanSharedCodeInput(hidden.value);
    if(code.length !== 5){
      submit.disabled = true;
      focusAt(code.length);
      return;
    }
    showSharedJoinName(code);
  };
}
function showSharedJoinName(code, fromInvite){
  const root = document.getElementById("sharedRoot");
  root.style.display = "block";
  const lead = fromInvite
    ? "This link already has the game code. Enter your name and you're in."
    : "Enter your name. This phone keeps your sheet.";
  root.innerHTML = `
    <form class="calculatorBox" id="sharedEntryForm" autocomplete="off">
      <h2 class="lilita">Join a Game</h2>
      <p class="setup-lead">${lead}</p>
      <p class="room-code-caption">Code ${escapeHtml(code)}</p>
      <input type="text" id="sharedName" maxlength="10" placeholder="Your name" aria-label="Your name" required>
      <p class="shared-error" id="sharedError"></p>
      <div class="shared-actions">
        <button type="submit" class="styled-btn" id="sharedSubmit" disabled>Join</button>
        <button type="button" class="btn-neutral styled-btn" id="sharedFormBack">Back</button>
      </div>
    </form>`;
  document.getElementById("sharedFormBack").onclick = ()=>{
    if(fromInvite){
      showSharedChooser();
      return;
    }
    showSharedJoinCode(code);
  };
  const nameInput = document.getElementById("sharedName");
  const submit = document.getElementById("sharedSubmit");
  function syncJoin(){
    submit.disabled = nameInput.value.trim().length === 0;
  }
  nameInput.addEventListener("input", syncJoin);
  syncJoin();
  nameInput.focus();
  document.getElementById("sharedEntryForm").onsubmit = async (e)=>{
    e.preventDefault();
    const err = document.getElementById("sharedError");
    const name = nameInput.value.trim();
    if(!name){
      submit.disabled = true;
      nameInput.focus();
      return;
    }
    submit.disabled = true;
    if(err) err.textContent = "Looking for that game…";
    const res = await TaxSession.join(code, name);
    if(!res || !res.ok){
      syncJoin();
      if(err) err.textContent = (res && res.error) || "Something went wrong.";
      return;
    }
    if(err) err.textContent = "";
    if(sharedScreen === "none"){
      const view = TaxSession.view();
      sharedPhase = "";
      onSharedUpdate("snapshot", view);
    }
  };
}
function handleSharedPhase(view){
  const phase = view.phase;
  if(phase === "lobby"){
    endgameIntent = false;
    closeModalSurfaces();
    showSharedLobby(view);
    return;
  }
  if(phase === "playing"){
    if(sharedScreen === "play"){
      const overlay = document.getElementById("customPopupOverlay");
      if(overlay && overlay.style.display !== "none" && overlay.querySelector("#outstandingProceedBtn")){
        if(settleNetTimer) clearTimeout(settleNetTimer);
        overlay.style.display = "none";
      }
      applySharedTurn(view);
      applySharedPrice(view.price);
      syncEndgameWait(view);
      return;
    }
    if(sharedScreen === "booting"){
      if(view.ready) beginSharedPlay();
      return;
    }
    bootSharedGame(view);
    return;
  }
  if(phase === "settle"){
    endgameIntent = false;
    if(sharedScreen !== "play" && sharedScreen !== "booting") bootSharedGame(view);
    commitSharedTurnForPhaseChange();
    if(quickPadOpen) closeQuickPad();
    const data = collectOutstandingDebtors();
    if(!data.debtors.length) TaxSession.publishPhase("endgame");
    else showOutstandingDebtsPopup(data);
    return;
  }
  if(phase === "endgame"){
    endgameIntent = false;
    commitSharedTurnForPhaseChange();
    closeModalSurfaces();
    loadEndgame();
    return;
  }
  if(phase === "results"){
    closeModalSurfaces();
    applySharedEntries(view);
    loadEndgame();
    showEndgameSummary();
  }
}
function onSharedUpdate(reason, view){
  if(!view) return;
  if(view.code && view.playerId) clearInviteParam();
  if(reason === "notice"){
    const n = view.notice;
    const text = tableNoticeText(n);
    if(text) showTableNotice(text, n.id, n.kind);
    return;
  }
  if(reason === "flip-away"){
    if(isLocalTurn() && sharedScreen === "play"){
      pendingBankruptcy = null;
      commitActivePlayerTurn();
      const me = players[currentPlayerIndex];
      if(me){
        me.normalDonated = 0;
        me.powerDonated = 0;
        me.tookCharity = false;
      }
      publishLocalPlayer();
    }
    return;
  }
  if(reason === "flip-restart"){
    if(isLocalTurn() && sharedScreen === "play") restartLocalTurn();
    return;
  }
  if(reason === "presence" || reason === "status"){
    updateSessionBar();
    if(sharedScreen === "lobby") updateLobbyList(view);
    return;
  }
  if(view.phase !== sharedPhase){
    sharedPhase = view.phase;
    handleSharedPhase(view);
    return;
  }
  if(view.phase === "settle" && (reason === "filing" || reason === "snapshot")){
    syncFiling(view);
    return;
  }
  if(view.phase === "lobby"){
    const stillSeated = view.players.some(p => p.id === view.playerId);
    if(!stillSeated){
      droppedFromLobby();
      return;
    }
    if(sharedScreen !== "lobby") showSharedLobby(view);
    else updateLobbyList(view);
    return;
  }
  if(view.phase === "playing" && sharedScreen === "booting"){
    if(reason === "player" || reason === "snapshot") patchPlayers(view);
    if(reason === "debt" || reason === "snapshot") applySharedDebts(view);
    if(reason === "price" || reason === "snapshot") applySharedPrice(view.price);
    if(view.turn){
      const idx = players.findIndex(p => p.id === view.turn.playerId);
      if(idx >= 0) currentPlayerIndex = idx;
      timeLeft = TaxSession.timeLeft();
    }
    if(view.ready) beginSharedPlay();
    return;
  }
  if(view.phase === "playing" && sharedScreen === "play"){
    if(reason === "player" || reason === "snapshot") patchPlayers(view);
    if(reason === "debt" || reason === "snapshot") applySharedDebts(view);
    if(reason === "turn" || reason === "snapshot" || reason === "start" || reason === "ready") applySharedTurn(view);
    if(reason === "price" || reason === "snapshot") applySharedPrice(view.price);
    updateSessionBar();
    if(reason === "endgame" || reason === "snapshot" || reason === "player") syncEndgameWait(view);
    else paintEndgameButton(view);
    return;
  }
  if((view.phase === "endgame" || view.phase === "results") && (reason === "player" || reason === "snapshot")) patchPlayers(view);
}
function refreshRejoinButton(){
  const btn = document.getElementById("sharedRejoinBtn");
  if(!btn || !window.TaxSession) return;
  const seat = TaxSession.savedSeat();
  if(seat){
    btn.style.display = "";
    btn.textContent = "Rejoin " + seat.code + " as " + seat.name;
  } else {
    btn.style.display = "none";
  }
}
async function rejoinSharedGame(){
  const btn = document.getElementById("sharedRejoinBtn");
  if(btn) btn.disabled = true;
  const res = await TaxSession.rejoin();
  if(btn) btn.disabled = false;
  if(!res || !res.ok){
    customPopup((res && res.error) || "Couldn't rejoin that game.");
    refreshRejoinButton();
  }
}
function initSharedEntry(){
  if(window.TaxSession) TaxSession.onUpdate = onSharedUpdate;
  syncGameChrome();
}
initSharedEntry();

/* Legacy placeholder */
function closeDebtSheet(){}

/* ---------- Expose key methods ---------- */
window.openQuickPad=openQuickPad;
window.showEndgame=showEndgame;
window.loadEndgame=loadEndgame;
window.calculateFinalTaxes=calculateFinalTaxes;
window.showTaxBreakdown=showTaxBreakdown;
window.exitToSetup=exitToSetup;
window.restorePlayerNamesAndSetup=restorePlayerNamesAndSetup;
window.setPropertyStackPrice=setPropertyStackPrice;