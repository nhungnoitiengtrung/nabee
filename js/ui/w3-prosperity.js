import{triggerLighthouseCelebration as z}from"./w2-lighthouse-tower.js?v=294";const q=3,s=r=>String(r||"").replace(/[&<>"']/g,w=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[w]);function E(r,w,{coins:v=0,chests:b=0}={},g=null){const c=r.state.activity?.arcade||{coins:0,chests:0,chestProg:0,snacks:{bao:0,boba:0,tanghulu:0}};r.state.activity={...r.state.activity||{},arcade:{...c,coins:Number(c.coins||0)+v,chests:Number(c.chests||0)+b}},w?.save?.(r.state),g?.()}function P(r,w){const v=document.querySelector(".world-bg");if(!v)return;const b=w?100:Math.max(0,Math.min(100,Number(r||0))),g=Math.round(92*(1-b/100)),c=Math.round(14*(1-b/100));v.style.transition="filter 0.85s ease",v.style.filter=g>0?`grayscale(${g}%) sepia(${c}%)`:"none"}function H({game:r,storage:w,stage:v,fx:b,onChanged:g}={}){let c=null;const O=async()=>{if(c)return c;try{const n=await fetch("./content/world3/scroll_retell.json?v=303");c=n.ok?(await n.json())?.scrolls||{}:{}}catch{c={}}return c};let i=document.getElementById("w3ProsperityBar");if(!i){i=document.createElement("div"),i.id="w3ProsperityBar",i.className="w3-prosperity-bar hidden";const n=document.getElementById("worldTip");n?.parentNode?n.parentNode.insertBefore(i,n):document.body.appendChild(i)}async function T({mapId:n,mapData:u,lh:m,viewDiaryOnly:M=!1}){const a=(await O())[n];if(!a)return;document.getElementById("w3RoleplayOverlay")?.remove();const e=document.createElement("div");e.id="w3RoleplayOverlay",e.className="w3-rp-overlay",document.body.appendChild(e);const h=()=>e.remove(),$=(l=!1)=>{e.innerHTML=`
        <div class="w3-rp-card w3-diary-card" role="dialog" aria-modal="true">
          <div class="w3-rp-head">
            <div>
              <h3 class="w3-rp-title">\u{1F4D6} ${s(a.chapterTitle)}</h3>
              <p class="w3-rp-sub">${l?"\u2728 \u0110\xE3 kh\xF4i ph\u1EE5c 100% s\u1EAFc m\xE0u \u0111o\u1EA1n tranh (+50 Xu & +1 R\u01B0\u01A1ng B\xE1u)!":"Trang Nh\u1EADt K\xFD H\xE0nh Tr\xECnh \u0111\xE3 l\u01B0u trong S\u01A1n H\xE0 H\u1ECDa Quy\u1EC3n."}</p>
            </div>
            <button type="button" class="w3-rp-close" id="w3RpClose" aria-label="\u0110\xF3ng">\u2715</button>
          </div>
          <div class="w3-diary-paper">
            <p class="w3-diary-zh">${s(a.diaryEntryZh)}</p>
            <p class="w3-diary-vi">${s(a.diaryEntryVi)}</p>
          </div>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
            <button type="button" class="w3-pro-cta w3-diary-done" id="w3DiaryOk">\u{1F3A8} Ng\u1EAFm Tranh \u0110\u1EE7 M\xE0u</button>
            <button type="button" class="w3-pro-cta" id="w3DiaryReplay" style="background:linear-gradient(135deg,#a7f3d0,#34d399);">\u{1F504} Ch\u01A1i l\u1EA1i K\u1EC3 L\u1EA1i</button>
          </div>
        </div>`,e.querySelector("#w3RpClose").onclick=h,e.querySelector("#w3DiaryOk").onclick=h,e.querySelector("#w3DiaryReplay").onclick=()=>T({mapId:n,mapData:u,lh:m,viewDiaryOnly:!1}),e.onclick=t=>{t.target===e&&h()}};if(M){$(!1);return}const o=[...a.orderPuzzle?.sentences||[]],L=[o[2],o[0],o[3],o[1]].filter(Boolean);let f=[];const x=()=>{const l=`w3_lh_${m.index||1}`,t=new Set(r.state.story?.flags||[]),d=!t.has(l);d?(t.add(l),r.state.story={...r.state.story||{},flags:[...t]},E(r,w,{coins:50,chests:1},g)):w?.save?.(r.state),P(100,!0),z({lhIndex:m.index||1,mapName:u.name,label:"H\u1ECDa Quy\u1EC3n Kh\xF4i Ph\u1EE5c M\xE0u",icon:"\u{1F3A8}",stage:v,fx:b}),N(u),$(d)},R=l=>{const t=(a.fillCloze||[])[l];if(!t){x();return}let d=!1;e.innerHTML=`
        <div class="w3-rp-card" role="dialog" aria-modal="true">
          <div class="w3-rp-head">
            <div>
              <h3 class="w3-rp-title">\u{1F4DC} ${s(a.chapterTitle)}</h3>
              <p class="w3-rp-sub">${s(t.prompt)}</p>
            </div>
            <button type="button" class="w3-rp-close" id="w3RpClose" aria-label="\u0110\xF3ng">\u2715</button>
          </div>
          <div class="w3-rp-prompt">
            ${a.npcPortrait?`<img class="w3-rp-portrait" src="./${s(a.npcPortrait)}" alt="T\u1EEB H\xE0 Kh\xE1ch" />`:""}
            <div>
              <div class="w3-rp-zh">${s(t.sentenceZh)}</div>
              <div class="w3-rp-py">${s(t.sentencePy)}</div>
              <div class="w3-rp-vi">${s(t.sentenceVi)}</div>
            </div>
          </div>
          <div class="w3-rp-opts">
            ${t.options.map((p,C)=>`
              <button type="button" class="w3-rp-opt" data-idx="${C}">
                <span class="w3-rp-opt-zh">${s(p.zh)} <small style="font-weight:500;opacity:.85">(${s(p.py)})</small></span>
                <span class="w3-rp-opt-vi">${s(p.vi)}</span>
              </button>`).join("")}
          </div>
          <div class="w3-rp-fb hidden" id="w3RpFeedback"></div>
        </div>`,e.querySelector("#w3RpClose").onclick=h,e.onclick=p=>{p.target===e&&h()};const y=e.querySelector("#w3RpFeedback");e.querySelectorAll(".w3-rp-opt").forEach(p=>{p.onclick=()=>{if(d)return;const C=t.options[Number(p.dataset.idx)];y.textContent=C.fb||"",y.classList.remove("hidden"),C.correct?(d=!0,p.classList.add("is-right"),setTimeout(()=>R(l+1),950)):p.classList.add("is-wrong")}})},k=()=>{e.innerHTML=`
        <div class="w3-rp-card" role="dialog" aria-modal="true">
          <div class="w3-rp-head">
            <div>
              <h3 class="w3-rp-title">\u{1F4DC} ${s(a.chapterTitle)}</h3>
              <p class="w3-rp-sub">${s(a.intro)}</p>
            </div>
            <button type="button" class="w3-rp-close" id="w3RpClose" aria-label="\u0110\xF3ng">\u2715</button>
          </div>
          <span class="w3-rp-step">${s(a.orderPuzzle.prompt)}</span>
          <div class="w3-rp-opts" id="w3OrderList">
            ${L.map(t=>{const d=f.indexOf(t.id),y=d>=0;return`
                <button type="button" class="w3-rp-opt ${y?"is-right":""}" data-sid="${s(t.id)}" ${y?"disabled":""}>
                  <span class="w3-rp-opt-zh">${y?"\u2460\u2461\u2462\u2463"[d]+" ":""}${s(t.zh)}</span>
                  <span class="w3-rp-opt-py">${s(t.py)}</span>
                  <span class="w3-rp-opt-vi">${s(t.vi)}</span>
                </button>`}).join("")}
          </div>
          <div class="w3-rp-fb hidden" id="w3OrderFb"></div>
        </div>`,e.querySelector("#w3RpClose").onclick=h,e.onclick=t=>{t.target===e&&h()};const l=e.querySelector("#w3OrderFb");e.querySelectorAll("#w3OrderList .w3-rp-opt").forEach(t=>{t.onclick=()=>{const d=t.dataset.sid,y=o[f.length];d===y?.id?(f.push(d),f.length===o.length?(l.textContent="\u2728 \u0110\xFAng tr\xECnh t\u1EF1 th\u1EDDi gian r\u1ED3i! Sang b\u01B0\u1EDBc \u0111i\u1EC1n t\u1EEB b\u1ECB Phai M\u1EF1c nh\xE9!",l.classList.remove("hidden"),setTimeout(()=>R(0),800)):k()):(t.classList.add("is-wrong"),l.textContent=a.orderPuzzle?.hint||`\u{1F4A1} Ch\u01B0a \u0111\xFAng th\u1EE9 t\u1EF1 c\xE2u #${f.length+1}! H\xE3y \u0111\u1ECDc k\u1EF9 m\u1ED1c th\u1EDDi gian v\xE0 tr\xECnh t\u1EF1 di\u1EC5n bi\u1EBFn c\xE2u chuy\u1EC7n nh\xE9.`,l.classList.remove("hidden"))}})};k()}function N(n){const u=n?.lighthouse;if(!u){i.classList.add("hidden"),P(100,!0);return}const m=new Set(Object.keys(n.topicWeights||{})),M=(r.registry("item")?.all?.()||[]).filter(t=>m.size===0||m.has(t.topic)),S=M.length;if(!S){i.classList.add("hidden");return}const a=r.state.srs||{},e=M.filter(t=>Number(a[t.id]?.box||0)>=q).length,h=Math.max(10,Math.min(100,Number(u.masteryPct||70))),$=Math.max(1,Math.ceil(S*h/100)),o=Math.min(100,Math.round(e/$*100)),L=r.state.world?.activeMapId||Object.keys(n.topicWeights||{})[0]||"",f=`w3_lh_${u.index||1}`,x=new Set(r.state.story?.flags||[]),R=x.has("admin_unlimited"),k=x.has(f),l=R||o>=100;if(P(o,k),i.classList.remove("hidden"),i.classList.toggle("is-sealed",k),k){const t=String(n.name||"H\u1ECDa Quy\u1EC3n").replace(/^[^\p{L}]+/u,"").split("(")[0].trim();i.innerHTML=`<span class="w3-pro-tier">\u{1F3A8} Tranh \u0110\u1EE7 M\xE0u</span><span class="w3-pro-txt">${s(t)} 100% (${e}/${S} t\u1EEB)</span><button type="button" class="w3-pro-cta" id="w3BtnDiary">\u{1F4D6} Xem Nh\u1EADt K\xFD</button>`,i.querySelector("#w3BtnDiary").onclick=()=>T({mapId:L,mapData:n,lh:u,viewDiaryOnly:!0})}else l?(i.innerHTML=`<span class="w3-pro-tier">\u{1F58C}\uFE0F Phai M\u1EF1c \xB7 ${o}%</span><span class="w3-pro-txt">\u0110\xE3 \u0111\u1EE7 s\u1EAFc m\xE0u (${e}/${$})</span><button type="button" class="w3-pro-cta" id="w3BtnRetell">\u{1F4DC} K\u1EC3 L\u1EA1i &amp; Vi\u1EBFt Nh\u1EADt K\xFD</button>`,i.querySelector("#w3BtnRetell").onclick=()=>T({mapId:L,mapData:n,lh:u,viewDiaryOnly:!1})):i.innerHTML=`<span class="w3-pro-tier">\u{1F58C}\uFE0F Phai M\u1EF1c</span><span class="w3-pro-txt">T\xF4 m\xE0u tranh ${o}% (${e}/${$} t\u1EEB 3 sao+)</span><span class="w3-pro-track"><span class="w3-pro-fill" style="width:${o}%"></span></span>`}return{update:N}}export{H as initWorld3ProsperityUI};
