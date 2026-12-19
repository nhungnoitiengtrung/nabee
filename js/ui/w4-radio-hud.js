import{triggerLighthouseCelebration as $}from"./w2-lighthouse-tower.js?v=294";const i=e=>String(e||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]),N={w4_vanthanhtram:1,w4_thanbao:2,w4_trabien:3,w4_daihoc:4,w4_vandoan:5,w4_nhantam:6,w4_lucdinh:7,w4_quangcao:8,w4_quangbathap:9,w4_congnghi:10};function C(){if(document.getElementById("w4RadioStyles"))return;const e=document.createElement("style");e.id="w4RadioStyles",e.textContent=`
    .w4-radio-bar{position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:28;display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;padding:6px 12px;border-radius:999px;background:linear-gradient(135deg,rgba(24,24,48,.92),rgba(42,32,74,.92));border:1px solid rgba(167,139,250,.48);box-shadow:0 8px 24px rgba(0,0,0,.38);color:#f5f3ff;font-size:12.5px;backdrop-filter:blur(8px);max-width:94vw}
    .w4-radio-bar.hidden{display:none}
    .w4-rd-badge{font-weight:700;color:#fde68a}
    .w4-rd-btn{border:none;border-radius:999px;padding:5px 12px;font-size:12px;font-weight:700;cursor:pointer;background:linear-gradient(135deg,#8b5cf6,#ec4899);color:#fff}
    .w4-rd-btn.done{background:linear-gradient(135deg,#10b981,#059669)}
    .w4-rd-overlay{position:fixed;inset:0;z-index:120;background:rgba(10,10,24,.78);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px}
    .w4-rd-modal{width:min(680px,96vw);max-height:86vh;overflow:auto;border-radius:18px;background:linear-gradient(180deg,#1e1b3a,#131129);border:1px solid rgba(167,139,250,.38);color:#f5f3ff;padding:18px 20px;box-shadow:0 20px 50px rgba(0,0,0,.58)}
    .w4-rd-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px}
    .w4-rd-close{background:rgba(255,255,255,.12);border:none;color:#fff;width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:16px}
    .w4-rd-audio{width:100%;margin:8px 0;border-radius:10px}
    .w4-rd-transcript{padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);font-size:13px;line-height:1.55;margin:8px 0;display:none}
    .w4-rd-transcript.open{display:block}
    .w4-rd-claim{padding:12px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(167,139,250,.22);margin-top:10px}
    .w4-rd-actions{display:flex;gap:8px;margin-top:10px}
    .w4-rd-pick{flex:1;padding:9px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;font-weight:700;cursor:pointer}
    .w4-rd-pick.ok{background:rgba(16,185,129,.32);border-color:#34d399}
    .w4-rd-pick.bad{background:rgba(239,68,68,.3);border-color:#f87171}
  `,document.head.appendChild(e)}function S(e,c,b){e.state.rewards={...e.state.rewards||{},totalExp:Number(e.state.rewards?.totalExp||0)+120};const l=e.state.activity?.arcade||{coins:0,chests:0,chestProg:0,snacks:{bao:0,boba:0,tanghulu:0}};e.state.activity={...e.state.activity||{},arcade:{...l,coins:Number(l.coins||0)+40,chests:Number(l.chests||0)+1}},c?.save?.(e.state),b?.()}function B({game:e,storage:c,stage:b,fx:l,onChanged:R}={}){C();let p=null,v="w4_vanthanhtram";const T=async()=>{if(p)return p;try{const n=await fetch("./content/world4/radio_factcheck.json?v=323");p=n.ok?(await n.json())?.broadcasts||{}:{}}catch{p={}}return p};let r=document.getElementById("w4RadioBar");if(!r){r=document.createElement("div"),r.id="w4RadioBar",r.className="w4-radio-bar hidden";const n=document.getElementById("worldTip");n?.parentNode?n.parentNode.insertBefore(r,n.nextSibling):document.body.appendChild(r)}async function _(n){const o=(await T())[n];if(!o)return;document.getElementById("w4RadioOverlay")?.remove();const m=`w4_lh_${N[n]||1}`,g=o.claims||[];let h=0,f=0,x=!1;const t=document.createElement("div");t.id="w4RadioOverlay",t.className="w4-rd-overlay",document.body.appendChild(t),t.onclick=a=>{a.target===t&&t.remove()};const k=()=>{const a=g[h];if(!a){const d=f>=Math.max(1,Math.ceil(g.length*.66)),s=!!e.state.flags?.[m];d&&!s&&(e.state.flags={...e.state.flags||{},[m]:!0},S(e,c,R),$?.({stage:b,fx:l,label:o.title}),y(n)),t.innerHTML=`<div class="w4-rd-modal">
          <div class="w4-rd-head"><div style="font-weight:800;font-size:16px;color:#fde68a">${d?"\u{1F4FB} Ki\u1EC3m Ch\u1EE9ng Th\xE0nh C\xF4ng!":"\u{1F4FB} Ch\u01B0a \u0110\u1EA1t \u2014 Nghe L\u1EA1i Nh\xE9!"}</div><button class="w4-rd-close" id="w4RdClose">\u2715</button></div>
          <p style="font-size:14px;line-height:1.6">B\u1EA1n ki\u1EC3m ch\u1EE9ng \u0111\xFAng <b>${f}/${g.length}</b> nh\u1EADn \u0111\u1ECBnh.${d?s?" B\u1EA1n \u0111\xE3 ho\xE0n th\xE0nh t\u1EADp n\xE0y tr\u01B0\u1EDBc \u0111\xF3.":" Nh\u1EADn ngay <b>+120 EXP, +40 Xu & +1 R\u01B0\u01A1ng</b>!":" H\xE3y nghe k\u1EF9 l\u1EA1i b\u1EA3n tin Nabee FM \u0111\u1EC3 ph\xE2n bi\u1EC7t tin th\u1EADt v\xE0 H\u01B0 Ng\xF4n."}</p>
          <button class="w4-rd-btn" id="w4RdDone">\u0110\xF3ng</button>
        </div>`,t.querySelector("#w4RdClose").onclick=()=>t.remove(),t.querySelector("#w4RdDone").onclick=()=>t.remove();return}t.innerHTML=`<div class="w4-rd-modal">
        <div class="w4-rd-head">
          <div style="font-weight:800;font-size:15.5px;color:#fde68a">${i(o.title)}</div>
          <button class="w4-rd-close" id="w4RdClose">\u2715</button>
        </div>
        <audio class="w4-rd-audio" controls preload="metadata" src="./content/world4/audio/vocab/${i(o.audioId)}.mp3"></audio>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="w4-rd-btn" style="background:rgba(255,255,255,.14)" id="w4ToggleZh">\u{1F4DC} Hi\u1EC7n/\u1EA8n L\u1EDDi Ti\u1EBFng Trung</button>
          <button class="w4-rd-btn" style="background:rgba(255,255,255,.14)" id="w4ToggleVi">\u{1F1FB}\u{1F1F3} Hi\u1EC7n/\u1EA8n B\u1EA3n D\u1ECBch</button>
        </div>
        <div class="w4-rd-transcript" id="w4TrZh">${i(o.transcriptZh)}</div>
        <div class="w4-rd-transcript" id="w4TrVi">${i(o.transcriptVi)}</div>
        <div class="w4-rd-claim">
          <div style="font-size:11.5px;color:#c4b5fd;font-weight:700">\u{1F50D} Ki\u1EC3m Ch\u1EE9ng H\u01B0 Ng\xF4n \u2022 Nh\u1EADn \u0111\u1ECBnh ${h+1}/${g.length}</div>
          <div style="font-size:15px;font-weight:700;margin-top:5px">${i(a.claimZh)}</div>
          <div style="font-size:12.5px;color:#cbd5e1;margin-top:3px">${i(a.claimVi)}</div>
          <div class="w4-rd-actions">
            <button class="w4-rd-pick" data-v="true">\u2705 Tin Th\u1EADt (\u771F\u5BE6)</button>
            <button class="w4-rd-pick" data-v="false">\u{1F6AB} H\u01B0 Ng\xF4n (\u865B\u8A00)</button>
          </div>
          <div id="w4RdFb" style="font-size:12.5px;color:#fde68a;margin-top:9px"></div>
        </div>
      </div>`,t.querySelector("#w4RdClose").onclick=()=>t.remove(),t.querySelector("#w4ToggleZh").onclick=()=>t.querySelector("#w4TrZh").classList.toggle("open"),t.querySelector("#w4ToggleVi").onclick=()=>t.querySelector("#w4TrVi").classList.toggle("open"),x=!1,t.querySelectorAll(".w4-rd-pick").forEach(d=>{d.onclick=()=>{if(x)return;x=!0;const s=d.dataset.v===String(a.verdict);s&&(f+=1),d.classList.add(s?"ok":"bad"),t.querySelector("#w4RdFb").innerHTML=`${s?"\u2705 Chu\u1EA9n x\xE1c!":"\u274C Ch\u01B0a \u0111\xFAng."} ${i(a.evidenceVi||a.hintVi||"")} <button class="w4-rd-btn" style="margin-left:8px" id="w4Next">Ti\u1EBFp \u2192</button>`,t.querySelector("#w4Next").onclick=()=>{h+=1,k()}}})};k()}function y(n){const w=typeof n=="string"?n:n?.id||e.state.world?.currentMapId||"w4_vanthanhtram";v=w;const o=N[w];if(!o){r.classList.add("hidden");return}const u=!!e.state.flags?.[`w4_lh_${o}`];r.classList.remove("hidden"),r.innerHTML=`
      <span class="w4-rd-badge">\u{1F4FB} \u0110\xE0i Nabee FM #${o}</span>
      <button class="w4-rd-btn ${u?"done":""}" id="w4RdOpen">${u?"\u2705 \u0110\xE3 Ki\u1EC3m Ch\u1EE9ng H\u01B0 Ng\xF4n":"\u{1F3A7} Nghe B\u1EA3n Tin & Ki\u1EC3m Ch\u1EE9ng"}</button>
    `,r.querySelector("#w4RdOpen").onclick=()=>_(v)}return{update:y,destroy:()=>r?.remove()}}export{B as initWorld4RadioUI};
