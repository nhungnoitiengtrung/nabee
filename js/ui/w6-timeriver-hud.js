import{triggerLighthouseCelebration as N}from"./w2-lighthouse-tower.js?v=294";const o=n=>String(n||"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[x]);function E(){if(document.getElementById("w6TimeRiverStyles"))return;const n=document.createElement("style");n.id="w6TimeRiverStyles",n.textContent=`
    .w6-tr-bar{position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:28;display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;padding:6px 12px;border-radius:999px;background:linear-gradient(135deg,rgba(26,20,12,.92),rgba(48,34,18,.92));border:1px solid rgba(251,191,36,.48);box-shadow:0 8px 24px rgba(0,0,0,.42);color:#fef9ef;font-size:12.5px;backdrop-filter:blur(8px);max-width:94vw}
    .w6-tr-bar.hidden{display:none}
    .w6-tr-badge{font-weight:700;color:#fcd34d;display:inline-flex;align-items:center;gap:5px}
    .w6-tr-stat{color:#fde68a;font-size:12px;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.08)}
    .w6-tr-btn{border:none;border-radius:999px;padding:5px 11px;font-size:12px;font-weight:700;cursor:pointer;transition:transform .15s ease,filter .15s ease}
    .w6-tr-btn:hover{transform:translateY(-1px);filter:brightness(1.08)}
    .w6-tr-btn-etym{background:linear-gradient(135deg,#2dd4bf,#0d9488);color:#042f2e}
    .w6-tr-btn-quiz{background:linear-gradient(135deg,#f59e0b,#d97706);color:#1f1104}
    .w6-tr-btn-done{background:linear-gradient(135deg,#10b981,#059669);color:#fff}
    .w6-tr-overlay{position:fixed;inset:0;z-index:120;background:rgba(12,10,6,.8);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px}
    .w6-tr-modal{width:min(700px,96vw);max-height:86vh;overflow:auto;border-radius:18px;background:linear-gradient(180deg,#231a10,#15100a);border:1px solid rgba(251,191,36,.38);color:#fef9ef;padding:18px 20px;box-shadow:0 20px 50px rgba(0,0,0,.6)}
    .w6-tr-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px}
    .w6-tr-close{background:rgba(255,255,255,.12);border:none;color:#fff;width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:16px}
    .w6-tr-search{width:100%;padding:8px 12px;border-radius:10px;border:1px solid rgba(251,191,36,.35);background:rgba(255,255,255,.07);color:#fff;margin-bottom:10px;font-size:13px;box-sizing:border-box}
    .w6-hv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}
    .w6-hv-card{padding:9px 10px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(251,191,36,.16);display:flex;flex-direction:column;gap:3px}
    .w6-hv-top{display:flex;justify-content:space-between;align-items:center;gap:6px}
    .w6-hv-zh{font-size:18px;font-weight:800;color:#fde047}
    .w6-hv-reg{font-size:10.5px;padding:2px 6px;border-radius:999px;font-weight:700;background:rgba(245,158,11,.22);color:#fcd34d}
    .w6-hv-line{font-size:12.5px;color:#5eead4;font-weight:700}
    .w6-hv-vi{font-size:12px;color:#e7e5e4}
    .w6-hv-py{font-size:11.5px;color:#a8a29e;cursor:pointer;user-select:none}
    .w6-timeline{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 10px}
    .w6-tl-chip{padding:4px 9px;border-radius:999px;background:rgba(251,191,36,.15);border:1px solid rgba(251,191,36,.35);font-size:11.5px;color:#fde68a;font-weight:700}
    .w6-pair-box{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:6px;margin:8px 0 12px}
    .w6-pair-row{padding:7px 10px;border-radius:10px;background:rgba(255,255,255,.06);font-size:12px;line-height:1.45}
    .w6-q-box{padding:12px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(251,191,36,.18);margin-top:10px}
    .w6-opt-btn{display:block;width:100%;text-align:left;padding:9px 12px;margin-top:7px;border-radius:10px;border:1px solid rgba(251,191,36,.25);background:rgba(255,255,255,.05);color:#fef9ef;cursor:pointer;font-size:13px}
    .w6-opt-btn:hover{background:rgba(251,191,36,.16)}
    .w6-opt-btn.ok{background:rgba(16,185,129,.28);border-color:#34d399}
    .w6-opt-btn.bad{background:rgba(239,68,68,.26);border-color:#f87171}
  `,document.head.appendChild(n)}function L(n,x,{exp:v=0,coins:m=0,chests:T=0}={},g=null){v>0&&(n.state.rewards={...n.state.rewards||{},totalExp:Number(n.state.rewards?.totalExp||0)+v});const u=n.state.activity?.arcade||{coins:0,chests:0,chestProg:0,snacks:{bao:0,boba:0,tanghulu:0}};n.state.activity={...n.state.activity||{},arcade:{...u,coins:Number(u.coins||0)+m,chests:Number(u.chests||0)+T}},x?.save?.(n.state),g?.()}function M({game:n,storage:x,stage:v,fx:m,onChanged:T}={}){E();let g=null,u="w6_dokhau";const S=async()=>{if(g)return g;try{const r=await fetch("./content/world6/timeriver_study.json?v=337");g=r.ok?(await r.json())?.islands||{}:{}}catch{g={}}return g};let l=document.getElementById("w6TimeRiverBar");if(!l){l=document.createElement("div"),l.id="w6TimeRiverBar",l.className="w6-tr-bar hidden";const r=document.getElementById("worldTip");r?.parentNode?r.parentNode.insertBefore(l,r.nextSibling):document.body.appendChild(l)}const k={w6_dokhau:{flag:"w6_lh_1",prefix:"w6_dk_",icon:"\u26F5",cta:"\u23F3 Truy Nguy\xEAn & G\u1EA7n Ngh\u0129a",done:"\u2705 \u0110\xE3 Th\xF4ng \u0110\u1ED9 Kh\u1EA9u"},w6_giapcot:{flag:"w6_lh_2",prefix:"w6_gc_",icon:"\u{1F422}",cta:"\u{1F422} Gi\u1EA3i M\xE3 Gi\xE1p C\u1ED1t (H\u1EA3i \u0110\u0103ng #2)",done:"\u2705 \u0110\xE3 Th\xF4ng \xC2n Kh\u01B0"},w6_chungdinh:{flag:"w6_lh_3",prefix:"w6_cd_",icon:"\u{1F514}",cta:"\u{1F514} Gi\u1EA3i M\xE3 Kim V\u0103n (H\u1EA3i \u0110\u0103ng #3)",done:"\u2705 \u0110\xE3 Th\xF4ng Chu Mi\u1EBFu"},w6_tantrien:{flag:"w6_lh_4",prefix:"w6_tt_",icon:"\u{1F3DB}\uFE0F",cta:"\u{1F3DB}\uFE0F Th\u01B0 \u0110\u1ED3ng V\u0103n (H\u1EA3i \u0110\u0103ng #4)",done:"\u2705 \u0110\xE3 Th\xF4ng T\u1EA7n \u0110\xE0i"},w6_trucgian:{flag:"w6_lh_5",prefix:"w6_tg_",icon:"\u{1F4DC}",cta:"\u{1F4DC} L\u1EC7 Bi\u1EBFn Tr\xFAc Gi\u1EA3n (H\u1EA3i \u0110\u0103ng #5)",done:"\u2705 \u0110\xE3 Th\xF4ng H\xE1n Vi\u1EC7n"}};function $(r){const a=n.registry?.("item")?.all?.()||[],t=k[r]?.prefix||r;return a.filter(e=>e&&(e.topic===r||e.context?.topic===r||String(e.id||"").startsWith(t)))}function z(r){return n.state.flags?.[r]?!0:Array.isArray(n.state.story?.flags)&&n.state.story.flags.includes(r)}function C(r){n.state.flags={...n.state.flags||{},[r]:!0};const a=Array.isArray(n.state.story?.flags)?[...n.state.story.flags]:[];a.includes(r)||(a.push(r),n.state.story={...n.state.story||{},flags:a})}function q(r){document.getElementById("w6TimeRiverOverlay")?.remove();const a=$(r),t=document.createElement("div");t.id="w6TimeRiverOverlay",t.className="w6-tr-overlay",t.innerHTML=`
      <div class="w6-tr-modal">
        <div class="w6-tr-head">
          <div>
            <div style="font-weight:800;font-size:16px;color:#fcd34d">\u{1F9ED} La B\xE0n Ngu\u1ED3n Ch\u1EEF & T\u1EEB G\u1EA7n Ngh\u0129a</div>
            <div style="font-size:12px;color:#a8a29e">${a.length} t\u1EEB HSK 6 / C2 c\u1EE7a b\u1EBFn \u0111\xF2 n\xE0y \u2022 Ch\u1EA1m d\xF2ng phi\xEAn \xE2m \u0111\u1EC3 h\xE9 xem Pinyin</div>
          </div>
          <button class="w6-tr-close" id="w6TrClose">\u2715</button>
        </div>
        <input class="w6-tr-search" id="w6HvSearch" placeholder="T\xECm theo ch\u1EEF H\xE1n, \xE2m H\xE1n-Vi\u1EC7t ho\u1EB7c ngh\u0129a ti\u1EBFng Vi\u1EC7t..." />
        <div class="w6-hv-grid" id="w6HvGrid"></div>
      </div>`,document.body.appendChild(t),t.querySelector("#w6TrClose").onclick=()=>t.remove(),t.onclick=s=>{s.target===t&&t.remove()};const e=t.querySelector("#w6HvGrid"),p=(s="")=>{const c=s.trim().toLowerCase(),f=a.filter(i=>!c||[i.trad,i.context?.hanViet,i.meaning,i.context?.register].some(y=>String(y||"").toLowerCase().includes(c)));e.innerHTML=f.map(i=>`
        <div class="w6-hv-card">
          <div class="w6-hv-top">
            <span class="w6-hv-zh">${o(i.trad)}</span>
            <span class="w6-hv-reg">${o(i.context?.register||"HSK 6")}</span>
          </div>
          <div class="w6-hv-line">H\xE1n-Vi\u1EC7t: ${o(i.context?.hanViet||"\u2014")}</div>
          <div class="w6-hv-vi">${o(i.meaning)}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:2px">
            <span class="w6-hv-py" data-py="${o(i.pinyin||"")}">\u{1F441}\uFE0F H\xE9 xem Pinyin</span>
            <button type="button" class="w6-hv-spk" data-id="${o(i.id)}" style="background:rgba(45,212,191,.18);border:1px solid rgba(45,212,191,.4);color:#5eead4;border-radius:999px;padding:1px 8px;font-size:11px;cursor:pointer">\u{1F50A} Nghe</button>
          </div>
        </div>`).join(""),e.querySelectorAll(".w6-hv-py").forEach(i=>{i.onclick=()=>{i.textContent=`\u{1F4D6} ${i.dataset.py}`,i.style.color="#fde047"}}),e.querySelectorAll(".w6-hv-spk").forEach(i=>{i.onclick=()=>{new Audio(`./content/world6/audio/vocab/${i.dataset.id}.mp3`).play().catch(()=>{})}})};p(),t.querySelector("#w6HvSearch").oninput=s=>p(s.target.value)}async function H(r){const t=(await S())[r];if(!t)return;document.getElementById("w6TimeRiverOverlay")?.remove();const e=document.createElement("div");e.id="w6TimeRiverOverlay",e.className="w6-tr-overlay";let p=0,s=0,c=!1;const f=()=>{const i=(t.timeline||[]).map(d=>`<span class="w6-tl-chip">${o(d)}</span>`).join(""),y=(t.synonymPairs||[]).map(d=>`<div class="w6-pair-row"><b style="color:#fcd34d">${o(d.a)}</b> \u2194 <b style="color:#5eead4">${o(d.b)}</b><br><span style="color:#d6d3d1">${o(d.diff)}</span></div>`).join(""),b=t.questions[p];if(!b){const d=Math.ceil(t.questions.length*.75),h=s>=d,w=z(t.flag);h&&!w&&(C(t.flag),L(n,x,{exp:150,coins:50,chests:1},T),N?.({stage:v,fx:m,label:t.title}),_(r)),e.innerHTML=`<div class="w6-tr-modal">
          <div class="w6-tr-head"><div style="font-weight:800;font-size:17px;color:#fcd34d">${h?"\u{1F389} V\u01B0\u1EE3t Qua Th\u1EED Th\xE1ch Th\u1EDDi Quang!":"\u23F3 Ch\u01B0a \u0110\u1EA1t \u2014 Th\u1EED L\u1EA1i Nh\xE9!"}</div><button class="w6-tr-close" id="w6TrClose">\u2715</button></div>
          <p style="font-size:14px;line-height:1.6">B\u1EA1n tr\u1EA3 l\u1EDDi \u0111\xFAng <b>${s}/${t.questions.length}</b> c\xE2u.${h?w?" B\u1EA1n \u0111\xE3 ho\xE0n th\xE0nh th\u1EED th\xE1ch b\u1EBFn \u0111\xF2 n\xE0y tr\u01B0\u1EDBc \u0111\xF3.":" Nh\u1EADn ngay <b>+150 EXP, +50 Xu & +1 R\u01B0\u01A1ng</b>!":` C\u1EA7n \u0111\xFAng \xEDt nh\u1EA5t ${d}/${t.questions.length} c\xE2u \u0111\u1EC3 th\xF4ng b\u1EBFn \u0111\xF2 n\xE0y.`}</p>
          <button class="w6-tr-btn w6-tr-btn-etym" id="w6TrDone">\u0110\xF3ng</button>
        </div>`,e.querySelector("#w6TrClose").onclick=()=>e.remove(),e.querySelector("#w6TrDone").onclick=()=>e.remove();return}e.innerHTML=`<div class="w6-tr-modal">
        <div class="w6-tr-head">
          <div><div style="font-weight:800;font-size:15.5px;color:#fcd34d">${o(t.title)}</div><div style="font-size:12px;color:#a8a29e">${o(t.hanziTitle)}</div></div>
          <button class="w6-tr-close" id="w6TrClose">\u2715</button>
        </div>
        <div style="font-size:12.5px;color:#e7e5e4;margin-bottom:6px">${o(t.guide)}</div>
        ${i?`<div class="w6-timeline">${i}</div>`:""}
        ${y?`<div class="w6-pair-box">${y}</div>`:""}
        <div class="w6-q-box">
          <div style="font-size:11.5px;color:#5eead4;font-weight:700">${o(b.tag)} \u2022 C\xE2u ${p+1}/${t.questions.length}</div>
          <div style="font-size:14px;font-weight:700;margin-top:4px;line-height:1.5">${o(b.prompt)}</div>
          <div id="w6Opts">${b.options.map((d,h)=>`<button class="w6-opt-btn" data-i="${h}">${o(d)}</button>`).join("")}</div>
          <div id="w6Exp" style="font-size:12.5px;color:#fde68a;margin-top:8px"></div>
        </div>
      </div>`,e.querySelector("#w6TrClose").onclick=()=>e.remove(),c=!1,e.querySelectorAll(".w6-opt-btn").forEach(d=>{d.onclick=()=>{if(c)return;c=!0;const w=Number(d.dataset.i)===b.answer;w&&(s+=1),d.classList.add(w?"ok":"bad"),w||e.querySelector(`.w6-opt-btn[data-i="${b.answer}"]`)?.classList.add("ok"),e.querySelector("#w6Exp").innerHTML=`${w?"\u2705 Chu\u1EA9n x\xE1c!":"\u274C Ch\u01B0a \u0111\xFAng."} ${o(b.explain)} <button class="w6-tr-btn w6-tr-btn-etym" style="margin-left:8px" id="w6Next">Ti\u1EBFp \u2192</button>`,e.querySelector("#w6Next").onclick=()=>{p+=1,f()}}})};document.body.appendChild(e),e.onclick=i=>{i.target===e&&e.remove()},f()}function _(r){const a=typeof r=="string"?r:r?.id||n.state.world?.currentMapId||"w6_dokhau";if(u=a,!String(a).startsWith("w6_")){l.classList.add("hidden");return}const t=$(a),e=n.state.srs||{},p=t.filter(f=>Number(e[f.id]?.box||0)>=3).length,s=k[a]||{flag:"w6_lh_1",icon:"\u23F3",cta:"\u23F3 Th\u1EED Th\xE1ch Th\u1EDDi Quang",done:"\u2705 \u0110\xE3 Ho\xE0n Th\xE0nh"},c=z(s.flag);l.classList.remove("hidden"),l.innerHTML=`
      <span class="w6-tr-badge">\u23F3 Th\u1EDDi Quang Tr\u01B0\u1EDDng H\xE0</span>
      <span class="w6-tr-stat">${s.icon} ${p}/${t.length||40} t\u1EEB (HSK 6 / C2)</span>
      <button class="w6-tr-btn w6-tr-btn-etym" id="w6BtnEtym">\u{1F9ED} Ngu\u1ED3n Ch\u1EEF & G\u1EA7n Ngh\u0129a</button>
      <button class="w6-tr-btn ${c?"w6-tr-btn-done":"w6-tr-btn-quiz"}" id="w6BtnQuiz">${c?s.done:s.cta}</button>
    `,l.querySelector("#w6BtnEtym").onclick=()=>q(u),l.querySelector("#w6BtnQuiz").onclick=()=>H(u)}return{update:_,destroy:()=>l?.remove()}}export{M as initWorld6TimeRiverUI};
