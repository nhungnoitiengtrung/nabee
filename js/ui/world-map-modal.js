function i(e){return String(e||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}const H=`
  <div class="wmap-coming">
    <strong>\u2601\uFE0F Th\u1EBF Gi\u1EDBi II \u2014 Qu\u1EA7n \u0110\u1EA3o V\xE2n H\u1EA3i (HSK 2 / TOCFL A2)</strong>
    <span>10 v\xF9ng \u0111\u1EA5t m\u1EDBi, 5 Linh Th\xFA V\xE2n H\u1EA3i &amp; C\xE1nh C\u1ED5ng Ph\xE1 Gi\u1EDBi s\u1EAFp m\u1EDF c\u1EEDa!</span>
  </div>`;function W({game:e,mapsConfig:o,onSelectMap:M}){const n=document.getElementById("worldMapModal"),L=document.getElementById("btnWorldMap");function l(){n?.classList.add("hidden")}function T(){if(!n||!o?.maps)return;const d=Object.entries(o.maps),p=e.state.world?.activeMapId||o.defaultMapId||"macvien",h=new Set(e.state.world?.visitedMaps||[p]),k=d.filter(([t])=>h.has(t)).length,q=o.title||"\u{1F5FA}\uFE0F B\u1EA3n \u0110\u1ED3 Th\u1EBF Gi\u1EDBi Ng\u0169 Linh Th\xFA",g=Array.isArray(e.state.story?.flags)?e.state.story.flags:[],b=g.includes("admin_unlimited"),I=t=>{for(const s of Object.values(o.maps||{})){const c=(s.portals||[]).find(a=>a.targetMap===t&&a.requiresFlag);if(c)return c.requiresFlag}return""},C=d.map(([t,s],c)=>{const a=t===p,w=I(t),m=Number(s?.requiresMinWords||0),y=Object.keys(e.state.srs||{}).length,f=m>0&&y<m&&!b,r=!!w&&!g.includes(w)&&!b||f,$=h.has(t),E=a?"here":r?"":$?"visited":"",A=a?"\u{1F4CD} \u0110ang \u1EDF \u0111\xE2y":f?`\u{1F512} Ph\xF3 b\u1EA3n (${y}/${m} t\u1EEB)`:r?"\u{1F512} Ch\u01B0a m\u1EDF ch\u1EB7ng":$?"\u2713 \u0110\xE3 gh\xE9":`#${c+1} Kh\xE1m ph\xE1`;return`
        <button type="button" class="wmap-tile ${a?"current":""} ${r?"is-locked-map":""}" data-map-id="${i(t)}" style="${r?"opacity:0.68;":""}">
          <div class="wmap-thumb-wrap">
            <img class="wmap-thumb" src="./${i(s.bg)}" alt="${i(s.name)}" loading="lazy" />
            <span class="wmap-badge ${E}">${A}</span>
          </div>
          <div class="wmap-info">
            <div class="wmap-name">${i(s.name)}</div>
            <div class="wmap-desc">${i(s.subtitle||"")}</div>
          </div>
        </button>`}).join("");n.innerHTML=`
      <div class="wmap-modal-card">
        <div class="wmap-head">
          <div>
            <h3 class="wmap-title">${i(q)}</h3>
            <p class="wmap-sub">\u0110\xE3 kh\xE1m ph\xE1 ${k}/${d.length} v\xF9ng \u0111\u1EA5t \u2022 Ch\u1EA1m v\xE0o b\u1EA5t k\u1EF3 b\u1EA3n \u0111\u1ED3 n\xE0o \u0111\u1EC3 d\u1ECBch chuy\u1EC3n ngay</p>
          </div>
          <button type="button" id="btnCloseWorldMap" class="quiz-close-btn">\u2715 \u0110\xF3ng</button>
        </div>
        <div class="wmap-grid">
          ${C}
          <div class="wmap-slot" data-slot="world-expansion"></div>
        </div>
      </div>`;const u=n.querySelector('[data-slot="world-expansion"]');u&&(e.bus?.listenerCount?.("worldmap:slot")>0?e.bus.emit("worldmap:slot",{slot:u,game:e,close:l}):u.innerHTML=H),n.querySelector("#btnCloseWorldMap")?.addEventListener("click",l),n.querySelectorAll("[data-map-id]").forEach(t=>{t.addEventListener("click",()=>{const s=t.getAttribute("data-map-id");l(),s&&s!==p&&M?.(s)})})}function v(){T(),n?.classList.remove("hidden")}return L?.addEventListener("click",v),n?.addEventListener("click",d=>{d.target===n&&l()}),{open:v,close:l}}export{W as mountWorldMapUI};
