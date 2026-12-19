import{celebrateCorrect as V}from"./celebrate-fx.js?v=168";import{createGiftCodeService as Q}from"../services/gift-codes.js?v=202";const _=[{id:"tiktok",icon:"\u{1F3B5}",name:"TikTok",handle:"@nhungnoitiengtrung",url:"https://www.tiktok.com/@nhungnoitiengtrung",cls:"soc-tiktok"},{id:"facebook",icon:"\u{1F4D8}",name:"Facebook",handle:"@nhungnoitiengtrung",url:"https://www.facebook.com/nhungnoitiengtrung",cls:"soc-fb"},{id:"youtube",icon:"\u25B6\uFE0F",name:"YouTube",handle:"@nhungnoitiengtrung",url:"https://www.youtube.com/@nhungnoitiengtrung",cls:"soc-yt"}],C=["\u{1F451} Ch\xE0o m\u1EEBng \xC2n Nh\xE2n tr\u1EDF l\u1EA1i! H\xE0o quang Ng\u0169 S\u1EAFc \u0111ang t\u1ECFa s\xE1ng r\u1EF1c r\u1EE1 c\xF9ng b\u1EA1n h\xF4m nay \u2728","\u{1F9CB} C\u1EA3m \u01A1n \xC2n Nh\xE2n \u0111\xE3 m\u1EDDi C\xF4 Nhung tr\xE0 s\u1EEFa! Linh Th\xFA tr\xE0n \u0111\u1EA7y linh kh\xED \u0111\u1EC3 \u0111\u1ED3ng h\xE0nh c\xF9ng b\u1EA1n \u{1F308}","\u2728 \xC2n Nh\xE2n H\u1ECDc Vi\u1EC7n \u0111\xE3 gh\xE9 th\u0103m! Ch\xFAc b\u1EA1n h\u1ECDc th\u1EADt vui v\xE0 s\u1EDBm chinh ph\u1EE5c \u0111\u1EC9nh cao H\xE1n t\u1EF1 \u{1F451}"],f=t=>String(t||"").replace(/[&<>"']/g,h=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[h]);function S(t){return Array.isArray(t?.story?.flags)&&t.story.flags.includes("supporter_vip")}function P({game:t,storage:h,stage:m,fx:M,supaClient:w=null,onChanged:$=()=>{}}={}){const x=Q({client:w}),s=document.getElementById("supporterModal"),L=document.getElementById("btnSupportAuthor"),E=document.getElementById("btnFooterBrand");let g="",l="",u="",v=!1,c=!1,d=!1;function H(){return t.state.activity=t.state.activity||{},t.state.activity.arcade||(t.state.activity.arcade={coins:0,chests:0,chestProg:0,snacks:{bao:0,boba:0,tanghulu:0}}),t.state.activity.arcade}function I(e){if(!e)return;const n=S(t.state)&&!t.state.prefs?.supporterAuraHidden;e.classList.toggle("is-supporter",n);let o=e.querySelector(".pet-vip-crown");n?o||(o=document.createElement("div"),o.className="pet-vip-crown",o.textContent="\u{1F451} \xC2n Nh\xE2n",e.appendChild(o)):o&&o.remove()}function q(){if(!S(t.state))return!1;const e=C[Math.floor(Math.random()*C.length)];if(m?.celebrate?.(),m?.say?.(e,4600),M&&m?.getPetScreenPos){const n=m.getPetScreenPos();M.spawnBurst(n.x,n.y,26,["#fbbf24","#f472b6","#38bdf8","#34d399","#a78bfa"])}return!0}function b(){s?.classList.add("hidden")}async function A(e){if(c||!x)return;g=String(e||"").trim().toUpperCase(),l="",u="",v=!1,c=!0,a();const n=await x.redeemCode(t.state.playerId,g);if(c=!1,!n?.ok){v=n?.reason==="auth_required",u=n?.message||"Kh\xF4ng th\u1EC3 ki\u1EC3m tra m\xE3 l\xFAc n\xE0y.",a();return}const o=H(),r=[],p=Math.max(0,Number(n.coins||0)),i=Math.max(0,Number(n.chests||0)),k=Math.max(0,Number(n.exp||0)),N=Math.max(0,Number(n.rename_tickets||0));if(p>0&&(o.coins+=p,r.push(`+${p} \u{1FA99} Xu`)),i>0&&(o.chests+=i,r.push(`+${i} \u{1F381} R\u01B0\u01A1ng`)),k>0&&(t.state.rewards=t.state.rewards||{},t.state.rewards.totalExp=(t.state.rewards.totalExp||0)+k,r.push(`+${k} \u2728 EXP`)),N>0&&(t.state.player={...t.state.player||{},renameTickets:Number(t.state.player?.renameTickets||0)+N},r.push(`+${N} \u270F\uFE0F V\xE9 \u0110\u1ED5i T\xEAn`)),n.grant_flag){const G=new Set([...t.state.story?.flags||[],String(n.grant_flag)]);t.state.story={...t.state.story||{},flags:[...G]},n.grant_flag==="supporter_vip"&&(t.state.prefs={...t.state.prefs||{},supporterAuraHidden:!1},r.unshift("\u{1F308} H\xE0o Quang Ng\u0169 S\u1EAFc & \u{1F451} Danh hi\u1EC7u \xC2n Nh\xE2n v\u0129nh vi\u1EC5n"))}h?.save?.(t.state),g="",l=`\u{1F389} \u0110\xE3 k\xEDch ho\u1EA1t <b>${f(n.code)}</b>: ${r.join(" \u2022 ")||"Th\xE0nh c\xF4ng!"}`;const T=document.getElementById("btnChestShop");T&&o&&(T.textContent=o.chests>0?`\u{1F381} (${o.chests})`:`\u{1FA99} ${o.coins}`,T.classList.toggle("has-chest",o.chests>0)),$(),a(),V(s?.querySelector(".supporter-modal-card"),"\u{1F451} Tri \xC2n Th\xE0nh C\xF4ng!"),q()}function B(){const e=document.createElement("div");e.className="momo-zoom-overlay",e.innerHTML=`
      <div class="momo-zoom-inner">
        <img src="./assets/momo-qr.webp" alt="M\xE3 QR MoMo H\xE0 Th\u1ECB Nhung" />
        <button type="button" class="quiz-close-btn">\u2715 \u0110\xF3ng \u1EA3nh ph\xF3ng to</button>
      </div>`,e.addEventListener("click",()=>e.remove()),document.body.appendChild(e)}function a(){if(!s)return;const e=S(t.state),n=!!t.state.prefs?.supporterAuraHidden,r=`UNGHO ${t.state.playerId||"NB-GUEST"}`,p=_.map(i=>`
      <a class="social-brand-card ${i.cls}" href="${i.url}" target="_blank" rel="noopener noreferrer">
        <span class="soc-ico">${i.icon}</span>
        <span class="soc-meta">
          <strong>${i.name}</strong>
          <small>${i.handle}</small>
        </span>
        <span class="soc-arrow">\u2197</span>
      </a>`).join("");s.innerHTML=`
      <div class="npc-modal-card supporter-modal-card" role="dialog" aria-modal="true" aria-label="\u1EE6ng h\u1ED9 C\xF4 Nhung & K\xEAnh Nhung n\xF3i ti\u1EBFng Trung">
        <div class="quiz-modal-head">
          <span class="brand-title" style="font-size:15px;">\u{1F9CB} G\xF3c Tri \xC2n &amp; @nhungnoitiengtrung</span>
          <button type="button" id="btnCloseSupporter" class="quiz-close-btn">\u2715 \u0110\xF3ng</button>
        </div>

        <div class="supporter-intro">
          <strong>Nabee \u2014 H\u1ECDc Vi\u1EC7n Ng\u0169 Linh Th\xFA</strong> \u0111\u01B0\u1EE3c x\xE2y d\u1EF1ng mi\u1EC5n ph\xED gi\xFAp b\u1EA1n y\xEAu th\xEDch ti\u1EBFng Trung m\u1ED7i ng\xE0y. Theo d\xF5i k\xEAnh ch\xEDnh th\u1EE9c c\u1EE7a C\xF4 Nhung \u0111\u1EC3 nh\u1EADn b\xE0i h\u1ECDc m\u1EDBi &amp; M\u1EADt M\xE3 qu\xE0 t\u1EB7ng nh\xE9!
        </div>

        <div class="social-brand-grid">${p}</div>

        <div class="momo-donate-grid">
          <div class="momo-qr-col">
            <button type="button" id="btnZoomMomoQr" class="momo-qr-btn" title="B\u1EA5m \u0111\u1EC3 ph\xF3ng to m\xE3 QR">
              <img src="./assets/momo-qr.webp" alt="QR MoMo HA THI NHUNG" class="momo-qr-img" />
              <span class="momo-qr-hint">\u{1F50D} Ch\u1EA1m \u1EA3nh \u0111\u1EC3 ph\xF3ng to</span>
            </button>
          </div>
          <div class="momo-info-col">
            <div class="momo-kicker">\u{1F9CB} M\u1EDDi C\xF4 Nhung 1 ly tr\xE0 s\u1EEFa</div>
            <p class="momo-desc">Qu\xE9t \u0111\u01B0\u1EE3c b\u1EB1ng <strong>MoMo</strong> ho\u1EB7c <strong>m\u1ECDi \u1EE9ng d\u1EE5ng Ng\xE2n h\xE0ng (VietQR / Napas 247)</strong>. M\u1ECDi \u0111\xF3ng g\xF3p \u0111\u1EC1u gi\xFAp duy tr\xEC server &amp; v\u1EBD th\xEAm Linh Th\xFA Th\u1EBF Gi\u1EDBi II!</p>
            <div class="momo-memo-box">
              <span class="momo-memo-lbl">N\u1ED9i dung chuy\u1EC3n kho\u1EA3n (\u0111\u1EC3 nh\u1EADn M\xE3 Tri \xC2n):</span>
              <div class="momo-memo-row">
                <code>${f(r)}</code>
                <button type="button" id="btnCopyMemo" class="ctrl-btn ${d?"active":""}">${d?"\u2713 \u0110\xE3 ch\xE9p":"\u{1F4CB} Ch\xE9p"}</button>
              </div>
            </div>
            <div class="supporter-perks-box">
              <div class="perks-title">\u{1F451} \u0110\u1EB7c quy\u1EC1n \xC2n Nh\xE2n (xuy\xEAn su\u1ED1t m\u1ECDi Th\u1EBF Gi\u1EDBi)</div>
              <ul>
                <li>\u{1F308} <strong>H\xE0o Quang Ng\u0169 S\u1EAFc</strong> xoay quanh Linh Th\xFA tr\xEAn m\u1ECDi b\u1EA3n \u0111\u1ED3</li>
                <li>\u{1F451} <strong>V\u01B0\u01A1ng Mi\u1EC7n &amp; Danh hi\u1EC7u \xC2n Nh\xE2n</strong> n\u1ED5i b\u1EADt tr\xEAn Linh Th\xFA</li>
                <li>\u{1F4AC} <strong>L\u1EDDi ch\xE0o tri \xE2n &amp; ph\xE1o hoa</strong> m\u1ED7i khi v\xE0o h\u1ECDc + Xu &amp; R\u01B0\u01A1ng</li>
              </ul>
            </div>
          </div>
        </div>

        ${e?`
          <div class="supporter-vip-active">
            <span>\u{1F451} <strong>B\u1EA1n \u0111ang l\xE0 \xC2n Nh\xE2n H\u1ECDc Vi\u1EC7n!</strong> \u0110\u1EB7c quy\u1EC1n \xE1p d\u1EE5ng v\u0129nh vi\u1EC5n c\u1EA3 Th\u1EBF Gi\u1EDBi I &amp; II.</span>
            <button type="button" id="btnToggleVipAura" class="ctrl-btn ${n?"":"active"}">${n?"\u2728 B\u1EADt h\xE0o quang":"\u{1F308} \u0110ang b\u1EADt h\xE0o quang"}</button>
          </div>`:""}

        <div class="gift-code-box supporter-code-box">
          <div class="gift-code-title">\u{1F451} Nh\u1EADp M\xE3 Tri \xC2n \xC2n Nh\xE2n <span class="gift-code-sub">Nh\u1EAFn m\xE3 giao d\u1ECBch qua TikTok / Facebook @nhungnoitiengtrung \u0111\u1EC3 nh\u1EADn m\xE3</span></div>
          <form id="supporterCodeForm" class="gift-code-form">
            <input id="supporterCodeInput" class="gift-code-input" type="text" maxlength="32" autocomplete="off" placeholder="Nh\u1EADp M\xE3 Tri \xC2n c\u1EE7a b\u1EA1n..." value="${f(g)}" ${c?"disabled":""} />
            <button type="submit" class="gift-code-btn" ${c?"disabled":""}>${c?"\u23F3 \u0110ang ki\u1EC3m tra...":"\u{1F451} K\xEDch ho\u1EA1t"}</button>
          </form>
          ${l?`<div class="chest-loot-banner" style="margin-top:6px;">${l}</div>`:""}
          ${u?`<div class="gift-code-err">\u26A0\uFE0F ${f(u)}${v?' <button type="button" id="btnVipLoginNow" class="ctrl-btn active" style="margin-left:4px;padding:3px 8px;font-size:11px;">\u2601\uFE0F \u0110\u0103ng nh\u1EADp Gmail</button>':""}</div>`:""}
        </div>
      </div>`,s.querySelector("#btnCloseSupporter")?.addEventListener("click",b),s.querySelector("#btnZoomMomoQr")?.addEventListener("click",B),s.querySelector("#btnCopyMemo")?.addEventListener("click",async()=>{try{await navigator.clipboard?.writeText?.(r)}catch{}d=!0,a(),setTimeout(()=>{d=!1,s.classList.contains("hidden")||a()},2200)}),s.querySelector("#btnToggleVipAura")?.addEventListener("click",()=>{t.state.prefs={...t.state.prefs||{},supporterAuraHidden:!t.state.prefs?.supporterAuraHidden},h?.save?.(t.state),$(),a()}),s.querySelector("#btnVipLoginNow")?.addEventListener("click",()=>{b(),document.getElementById("btnAccount")?.click()}),s.querySelector("#supporterCodeForm")?.addEventListener("submit",i=>{i.preventDefault(),A(s.querySelector("#supporterCodeInput")?.value||"")})}function y(){l="",u="",d=!1,a(),s?.classList.remove("hidden")}return L?.addEventListener("click",y),E?.addEventListener("click",y),s?.addEventListener("click",e=>{e.target===s&&b()}),{open:y,close:b,applySupporterAura:I,maybeGreetSupporter:q}}export{P as initSupporterUI,S as isSupporter};
