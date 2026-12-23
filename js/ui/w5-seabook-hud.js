import{triggerLighthouseCelebration as C}from"./w2-lighthouse-tower.js?v=294";const a=o=>String(o||"").replace(/[&<>"']/g,f=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[f]);function H(){if(document.getElementById("w5SeabookStyles"))return;const o=document.createElement("style");o.id="w5SeabookStyles",o.textContent=`
    .w5-seabook-bar{position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:28;display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;padding:6px 12px;border-radius:999px;background:linear-gradient(135deg,rgba(12,35,52,.92),rgba(23,58,78,.92));border:1px solid rgba(110,211,207,.45);box-shadow:0 8px 24px rgba(0,0,0,.35);color:#f3f9fb;font-size:12.5px;backdrop-filter:blur(8px);max-width:94vw}
    .w5-seabook-bar.hidden{display:none}
    .w5-sb-badge{font-weight:700;color:#ffe082;display:inline-flex;align-items:center;gap:5px}
    .w5-sb-stat{color:#bfe8e7;font-size:12px;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.08)}
    .w5-sb-btn{border:none;border-radius:999px;padding:5px 11px;font-size:12px;font-weight:700;cursor:pointer;transition:transform .15s ease,filter .15s ease}
    .w5-sb-btn:hover{transform:translateY(-1px);filter:brightness(1.08)}
    .w5-sb-btn-hv{background:linear-gradient(135deg,#2dd4bf,#0ea5e9);color:#06202e}
    .w5-sb-btn-style{background:linear-gradient(135deg,#f59e0b,#f97316);color:#1f1104}
    .w5-sb-btn-done{background:linear-gradient(135deg,#10b981,#059669);color:#fff}
    .w5-sb-overlay{position:fixed;inset:0;z-index:120;background:rgba(6,18,28,.76);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px}
    .w5-sb-modal{width:min(680px,96vw);max-height:86vh;overflow:auto;border-radius:18px;background:linear-gradient(180deg,#0f293d,#0a1d2c);border:1px solid rgba(125,211,252,.35);color:#f0f9ff;padding:18px 20px;box-shadow:0 20px 50px rgba(0,0,0,.55)}
    .w5-sb-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px}
    .w5-sb-close{background:rgba(255,255,255,.12);border:none;color:#fff;width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:16px}
    .w5-sb-search{width:100%;padding:8px 12px;border-radius:10px;border:1px solid rgba(125,211,252,.35);background:rgba(255,255,255,.08);color:#fff;margin-bottom:10px;font-size:13px;box-sizing:border-box}
    .w5-hv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(195px,1fr));gap:8px}
    .w5-hv-card{padding:9px 10px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);display:flex;flex-direction:column;gap:3px}
    .w5-hv-top{display:flex;justify-content:space-between;align-items:center;gap:6px}
    .w5-hv-zh{font-size:18px;font-weight:800;color:#fef08a}
    .w5-hv-reg{font-size:10.5px;padding:2px 6px;border-radius:999px;font-weight:700}
    .w5-hv-reg.formal{background:rgba(245,158,11,.22);color:#fcd34d}
    .w5-hv-reg.spoken{background:rgba(56,189,248,.22);color:#7dd3fc}
    .w5-hv-reg.neutral{background:rgba(148,163,184,.22);color:#cbd5e1}
    .w5-hv-line{font-size:12.5px;color:#5eead4;font-weight:700}
    .w5-hv-vi{font-size:12px;color:#e2e8f0}
    .w5-hv-py{font-size:11.5px;color:#94a3b8;cursor:pointer;user-select:none}
    .w5-pair-box{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:6px;margin:10px 0 14px}
    .w5-pair-row{padding:7px 10px;border-radius:10px;background:rgba(255,255,255,.06);font-size:12.5px;display:flex;justify-content:space-between;gap:8px}
    .w5-q-box{padding:12px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);margin-top:10px}
    .w5-opt-btn{display:block;width:100%;text-align:left;padding:9px 12px;margin-top:7px;border-radius:10px;border:1px solid rgba(148,163,184,.3);background:rgba(255,255,255,.06);color:#f8fafc;cursor:pointer;font-size:13px}
    .w5-opt-btn:hover{background:rgba(56,189,248,.18)}
    .w5-opt-btn.ok{background:rgba(16,185,129,.28);border-color:#34d399}
    .w5-opt-btn.bad{background:rgba(239,68,68,.26);border-color:#f87171}
  `,document.head.appendChild(o)}function N(o,f,{exp:x=0,coins:y=0,chests:m=0}={},g=null){x>0&&(o.state.rewards={...o.state.rewards||{},totalExp:Number(o.state.rewards?.totalExp||0)+x});const h=o.state.activity?.arcade||{coins:0,chests:0,chestProg:0,snacks:{bao:0,boba:0,tanghulu:0}};o.state.activity={...o.state.activity||{},arcade:{...h,coins:Number(h.coins||0)+y,chests:Number(h.chests||0)+m}},f?.save?.(o.state),g?.()}function L({game:o,storage:f,stage:x,fx:y,onChanged:m}={}){H();let g=null,h="w5_dothu";const T=async()=>{if(g)return g;try{const i=await fetch("./content/world5/seabook_study.json?v=332");g=i.ok?(await i.json())?.islands||{}:{}}catch{g={}}return g};let l=document.getElementById("w5SeabookBar");if(!l){l=document.createElement("div"),l.id="w5SeabookBar",l.className="w5-seabook-bar hidden";const i=document.getElementById("worldTip");i?.parentNode?i.parentNode.insertBefore(l,i.nextSibling):document.body.appendChild(l)}const k={w5_dothu:{flag:"w5_lh_1",prefix:"w5_dt_",icon:"\u2693",cta:"\u2696\uFE0F V\u0103n Phong \u66F8\u9762\u8A9E & \u0110\u1ECDc L\u01B0\u1EDBt",done:"\u2705 \u0110\xE3 Th\xF4ng V\u0103n Phong"},w5_thidao:{flag:"w5_lh_2",prefix:"w5_td_",icon:"\u{1F3EE}",cta:"\u{1F3EE} C\u1EA3m Th\u1EE5 Th\u01A1 \u0110\u01B0\u1EDDng & \xDD T\u01B0\u1EE3ng",done:"\u2705 \u0110\xE3 Kh\xF4i Ph\u1EE5c H\u1ED3n Th\u01A1"},w5_sudao:{flag:"w5_lh_3",prefix:"w5_sd_",icon:"\u{1F4DC}",cta:"\u{1F4DC} T\xE1ch S\u1EF1 Ki\u1EC7n & L\u1EDDi B\xECnh",done:"\u2705 \u0110\xE3 Kh\u1EA3o Ch\u1EE9ng S\u1EED Th\u1EF1c"},w5_bachgia:{flag:"w5_lh_4",prefix:"w5_bg_",icon:"\u{1F3DB}\uFE0F",cta:"\u{1F98B} Gi\u1EA3i M\xE3 \u1EA8n D\u1EE5 & L\u1EADp Lu\u1EADn",done:"\u2705 \u0110\xE3 Th\xF4ng T\u01B0 Bi\u1EC7n"},w5_loidai:{flag:"w5_lh_5",prefix:"w5_ld_",icon:"\u2694\uFE0F",cta:"\u2694\uFE0F N\u1ED1i Th\xE0nh Ng\u1EEF L\xF4i \u0110\xE0i",done:"\u2705 \u0110\xE3 Th\xF4ng N\u1ED1i Th\xE0nh Ng\u1EEF"},w5_hikhuc:{flag:"w5_lh_6",prefix:"w5_hk_",icon:"\u{1F3AD}",cta:"\u{1F3AD} C\u1EA3m Th\u1EE5 Ng\u1EEF Kh\xED & Tho\u1EA1i K\u1ECBch",done:"\u2705 \u0110\xE3 Th\xF4ng Ng\u1EEF Kh\xED"},w5_khoapho:{flag:"w5_lh_7",prefix:"w5_kp_",icon:"\u{1F52C}",cta:"\u{1F52C} \u0110\u1ECDc S\u1ED1 Li\u1EC7u & Nh\xE2n Qu\u1EA3",done:"\u2705 \u0110\xE3 Th\xF4ng Th\u1EF1c Ch\u1EE9ng"},w5_thuongdao:{flag:"w5_lh_8",prefix:"w5_cm_",icon:"\u{1F4DC}",cta:"\u{1F4DC} Soi \u0110i\u1EC1u Kho\u1EA3n H\u1EE3p \u0110\u1ED3ng",done:"\u2705 \u0110\xE3 Th\xF4ng Th\u01B0\u01A1ng \u0110\u1EA1o"},w5_thutrung:{flag:"w5_lh_9",prefix:"w5_tt_",icon:"\u{1F41B}",cta:"\u{1F41B} Ph\u1EE5c H\u1ED3i Ng\u1EEF C\u1EA3nh (Boss 2)",done:"\u2705 \u0110\xE3 Ph\xE1 T\u1ED5 Th\u01B0 Tr\xF9ng"},w5_tangkinh:{flag:"w5_lh_10",prefix:"w5_tk_",icon:"\u{1F3EF}",cta:"\u{1F3EF} T\u1ED5ng H\u1EE3p B\xE1ch Gia (H\u1EA3i \u0110\u0103ng #10)",done:"\u2705 \u0110\xE3 Khai M\u1EDF Trang \u6587"}};function _(i){const c=o.registry?.("item")?.all?.()||[],e=k[i]?.prefix||i;return c.filter(t=>t&&(t.topic===i||t.context?.topic===i||String(t.id||"").startsWith(e)))}function $(i){document.getElementById("w5SeabookOverlay")?.remove();const c=_(i),e=document.createElement("div");e.id="w5SeabookOverlay",e.className="w5-sb-overlay",e.innerHTML=`
      <div class="w5-sb-modal">
        <div class="w5-sb-head">
          <div>
            <div style="font-weight:800;font-size:16px;color:#ffe082">\u{1F9ED} La B\xE0n G\u1EE3i \xDD H\xE1n-Vi\u1EC7t & V\u0103n Phong</div>
            <div style="font-size:12px;color:#94a3b8">${c.length} t\u1EEB HSK 5 / C1 c\u1EE7a h\xF2n \u0111\u1EA3o n\xE0y \u2022 Ch\u1EA1m d\xF2ng phi\xEAn \xE2m \u0111\u1EC3 h\xE9 xem Pinyin</div>
          </div>
          <button class="w5-sb-close" id="w5SbClose">\u2715</button>
        </div>
        <input class="w5-sb-search" id="w5HvSearch" placeholder="T\xECm theo ch\u1EEF H\xE1n, \xE2m H\xE1n-Vi\u1EC7t ho\u1EB7c ngh\u0129a ti\u1EBFng Vi\u1EC7t..." />
        <div class="w5-hv-grid" id="w5HvGrid"></div>
      </div>`,document.body.appendChild(e),e.querySelector("#w5SbClose").onclick=()=>e.remove(),e.onclick=s=>{s.target===e&&e.remove()};const t=e.querySelector("#w5HvGrid"),b=(s="")=>{const p=s.trim().toLowerCase(),w=c.filter(n=>!p||[n.trad,n.context?.hanViet,n.meaning,n.context?.register].some(d=>String(d||"").toLowerCase().includes(p)));t.innerHTML=w.map(n=>{const d=n.context?.register||"\u4E2D\u6027",r=d.includes("\u66F8")?"formal":d.includes("\u53E3")?"spoken":"neutral";return`<div class="w5-hv-card">
          <div class="w5-hv-top">
            <span class="w5-hv-zh">${a(n.trad)}</span>
            <span class="w5-hv-reg ${r}">${a(d)}</span>
          </div>
          <div class="w5-hv-line">H\xE1n-Vi\u1EC7t: ${a(n.context?.hanViet||"\u2014")}</div>
          <div class="w5-hv-vi">${a(n.meaning)}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:2px">
            <span class="w5-hv-py" data-py="${a(n.pinyin||"")}">\u{1F441}\uFE0F H\xE9 xem Pinyin</span>
            <button type="button" class="w5-hv-spk" data-id="${a(n.id)}" style="background:rgba(45,212,191,.18);border:1px solid rgba(45,212,191,.4);color:#5eead4;border-radius:999px;padding:1px 8px;font-size:11px;cursor:pointer">\u{1F50A} Nghe</button>
          </div>
        </div>`}).join(""),t.querySelectorAll(".w5-hv-py").forEach(n=>{n.onclick=()=>{n.textContent=`\u{1F4D6} ${n.dataset.py}`,n.style.color="#fde047"}}),t.querySelectorAll(".w5-hv-spk").forEach(n=>{n.onclick=()=>{new Audio(`./content/world5/audio/vocab/${n.dataset.id}.mp3`).play().catch(()=>{})}})};b(),e.querySelector("#w5HvSearch").oninput=s=>b(s.target.value)}async function z(i){const e=(await T())[i];if(!e)return;document.getElementById("w5SeabookOverlay")?.remove();const t=document.createElement("div");t.id="w5SeabookOverlay",t.className="w5-sb-overlay";let b=0,s=0,p=!1;const w=()=>{const n=(e.stylePairs||[]).map(r=>`<div class="w5-pair-row"><span>\u{1F4AC} ${a(r.spoken)}</span><span>\u2192 <b style="color:#fcd34d">${a(r.formal)}</b> (${a(r.hanViet)})</span></div>`).join(""),d=e.questions[b];if(!d){const r=s>=Math.ceil(e.questions.length*.75),u=!!o.state.flags?.[e.flag];r&&!u&&(o.state.flags={...o.state.flags||{},[e.flag]:!0},N(o,f,{exp:120,coins:40,chests:1},m),C?.({stage:x,fx:y,label:e.title}),S(i)),t.innerHTML=`<div class="w5-sb-modal">
          <div class="w5-sb-head"><div style="font-weight:800;font-size:17px;color:#ffe082">${r?"\u{1F389} V\u01B0\u1EE3t Qua Th\u1EED Th\xE1ch V\u0103n Phong!":"\u{1F4DA} Ch\u01B0a \u0110\u1EA1t \u2014 Th\u1EED L\u1EA1i Nh\xE9!"}</div><button class="w5-sb-close" id="w5SbClose">\u2715</button></div>
          <p style="font-size:14px;line-height:1.6">B\u1EA1n tr\u1EA3 l\u1EDDi \u0111\xFAng <b>${s}/${e.questions.length}</b> c\xE2u.${r?u?" B\u1EA1n \u0111\xE3 nh\u1EADn th\u01B0\u1EDFng \u0111\u1EA3o n\xE0y tr\u01B0\u1EDBc \u0111\xF3.":" Nh\u1EADn ngay <b>+120 EXP, +40 Xu & +1 R\u01B0\u01A1ng</b>!":" C\u1EA7n \u0111\xFAng \xEDt nh\u1EA5t 3/4 c\xE2u \u0111\u1EC3 th\xF4ng v\u0103n phong \u0111\u1EA3o n\xE0y."}</p>
          <button class="w5-sb-btn w5-sb-btn-hv" id="w5SbDone">\u0110\xF3ng</button>
        </div>`,t.querySelector("#w5SbClose").onclick=()=>t.remove(),t.querySelector("#w5SbDone").onclick=()=>t.remove();return}t.innerHTML=`<div class="w5-sb-modal">
        <div class="w5-sb-head">
          <div><div style="font-weight:800;font-size:15.5px;color:#ffe082">${a(e.title)}</div><div style="font-size:12px;color:#94a3b8">${a(e.hanziTitle)}</div></div>
          <button class="w5-sb-close" id="w5SbClose">\u2715</button>
        </div>
        <div style="font-size:12.5px;color:#cbd5e1;margin-bottom:6px">${a(e.guide)}</div>
        <div class="w5-pair-box">${n}</div>
        <div class="w5-q-box">
          <div style="font-size:11.5px;color:#5eead4;font-weight:700">${a(d.tag)} \u2022 C\xE2u ${b+1}/${e.questions.length}</div>
          <div style="font-size:14px;font-weight:700;margin-top:4px;line-height:1.5">${a(d.prompt)}</div>
          <div id="w5Opts">${d.options.map((r,u)=>`<button class="w5-opt-btn" data-i="${u}">${a(r)}</button>`).join("")}</div>
          <div id="w5Exp" style="font-size:12.5px;color:#fde68a;margin-top:8px"></div>
        </div>
      </div>`,t.querySelector("#w5SbClose").onclick=()=>t.remove(),p=!1,t.querySelectorAll(".w5-opt-btn").forEach(r=>{r.onclick=()=>{if(p)return;p=!0;const v=Number(r.dataset.i)===d.answer;v&&(s+=1),r.classList.add(v?"ok":"bad"),v||t.querySelector(`.w5-opt-btn[data-i="${d.answer}"]`)?.classList.add("ok"),t.querySelector("#w5Exp").innerHTML=`${v?"\u2705 Chu\u1EA9n x\xE1c!":"\u274C Ch\u01B0a \u0111\xFAng."} ${a(d.explain)} <button class="w5-sb-btn w5-sb-btn-hv" style="margin-left:8px" id="w5Next">Ti\u1EBFp \u2192</button>`,t.querySelector("#w5Next").onclick=()=>{b+=1,w()}}})};document.body.appendChild(t),t.onclick=n=>{n.target===t&&t.remove()},w()}function S(i){const c=typeof i=="string"?i:i?.id||o.state.world?.currentMapId||"w5_dothu";if(h=c,!String(c).startsWith("w5_")){l.classList.add("hidden");return}const e=_(c),t=o.state.srs||{},b=e.filter(w=>Number(t[w.id]?.box||0)>=3).length,s=k[c]||{flag:"w5_lh_1",icon:"\u{1F4DA}",cta:"\u2696\uFE0F Th\u1EED Th\xE1ch Th\u01B0 H\u1EA3i",done:"\u2705 \u0110\xE3 Ho\xE0n Th\xE0nh"},p=!!o.state.flags?.[s.flag];l.classList.remove("hidden"),l.innerHTML=`
      <span class="w5-sb-badge">\u{1F4DA} B\xE1ch Gia Th\u01B0 H\u1EA3i</span>
      <span class="w5-sb-stat">${s.icon} ${b}/${e.length||40} t\u1EEB (\u1EA9n Pinyin)</span>
      <button class="w5-sb-btn w5-sb-btn-hv" id="w5BtnHv">\u{1F9ED} G\u1EE3i \xDD H\xE1n-Vi\u1EC7t</button>
      <button class="w5-sb-btn ${p?"w5-sb-btn-done":"w5-sb-btn-style"}" id="w5BtnStyle">${p?s.done:s.cta}</button>
    `,l.querySelector("#w5BtnHv").onclick=()=>$(h),l.querySelector("#w5BtnStyle").onclick=()=>z(h)}return{update:S,destroy:()=>l?.remove()}}export{L as initWorld5SeabookUI};
