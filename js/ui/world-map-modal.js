function i(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}const C=`
  <div class="wmap-coming">
    <strong>\u2601\uFE0F Th\u1EBF Gi\u1EDBi II \u2014 Qu\u1EA7n \u0110\u1EA3o V\xE2n H\u1EA3i (HSK 2 / TOCFL A2)</strong>
    <span>10 v\xF9ng \u0111\u1EA5t m\u1EDBi, 5 Linh Th\xFA V\xE2n H\u1EA3i &amp; C\xE1nh C\u1ED5ng Ph\xE1 Gi\u1EDBi s\u1EAFp m\u1EDF c\u1EEDa!</span>
  </div>`;function E({game:s,mapsConfig:l,onSelectMap:w}){const n=document.getElementById("worldMapModal"),f=document.getElementById("btnWorldMap");function o(){n?.classList.add("hidden")}function y(){if(!n||!l?.maps)return;const d=Object.entries(l.maps),p=s.state.world?.activeMapId||l.defaultMapId||"macvien",v=new Set(s.state.world?.visitedMaps||[p]),$=d.filter(([t])=>v.has(t)).length,L=l.title||"\u{1F5FA}\uFE0F B\u1EA3n \u0110\u1ED3 Th\u1EBF Gi\u1EDBi Ng\u0169 Linh Th\xFA",g=Array.isArray(s.state.story?.flags)?s.state.story.flags:[],M=g.includes("admin_unlimited"),T=t=>{for(const e of Object.values(l.maps||{})){const c=(e.portals||[]).find(a=>a.targetMap===t&&a.requiresFlag);if(c)return c.requiresFlag}return""},I=d.map(([t,e],c)=>{const a=t===p,h=T(t),r=!!h&&!g.includes(h)&&!M,b=v.has(t),q=a?"here":r?"":b?"visited":"",k=a?"\u{1F4CD} \u0110ang \u1EDF \u0111\xE2y":r?"\u{1F512} Ch\u01B0a m\u1EDF ch\u1EB7ng":b?"\u2713 \u0110\xE3 gh\xE9":`#${c+1} Kh\xE1m ph\xE1`;return`
        <button type="button" class="wmap-tile ${a?"current":""} ${r?"is-locked-map":""}" data-map-id="${i(t)}" style="${r?"opacity:0.68;":""}">
          <div class="wmap-thumb-wrap">
            <img class="wmap-thumb" src="./${i(e.bg)}" alt="${i(e.name)}" loading="lazy" />
            <span class="wmap-badge ${q}">${k}</span>
          </div>
          <div class="wmap-info">
            <div class="wmap-name">${i(e.name)}</div>
            <div class="wmap-desc">${i(e.subtitle||"")}</div>
          </div>
        </button>`}).join("");n.innerHTML=`
      <div class="wmap-modal-card">
        <div class="wmap-head">
          <div>
            <h3 class="wmap-title">${i(L)}</h3>
            <p class="wmap-sub">\u0110\xE3 kh\xE1m ph\xE1 ${$}/${d.length} v\xF9ng \u0111\u1EA5t \u2022 Ch\u1EA1m v\xE0o b\u1EA5t k\u1EF3 b\u1EA3n \u0111\u1ED3 n\xE0o \u0111\u1EC3 d\u1ECBch chuy\u1EC3n ngay</p>
          </div>
          <button type="button" id="btnCloseWorldMap" class="quiz-close-btn">\u2715 \u0110\xF3ng</button>
        </div>
        <div class="wmap-grid">
          ${I}
          <div class="wmap-slot" data-slot="world-expansion"></div>
        </div>
      </div>`;const u=n.querySelector('[data-slot="world-expansion"]');u&&(s.bus?.listenerCount?.("worldmap:slot")>0?s.bus.emit("worldmap:slot",{slot:u,game:s,close:o}):u.innerHTML=C),n.querySelector("#btnCloseWorldMap")?.addEventListener("click",o),n.querySelectorAll("[data-map-id]").forEach(t=>{t.addEventListener("click",()=>{const e=t.getAttribute("data-map-id");o(),e&&e!==p&&w?.(e)})})}function m(){y(),n?.classList.remove("hidden")}return f?.addEventListener("click",m),n?.addEventListener("click",d=>{d.target===n&&o()}),{open:m,close:o}}export{E as mountWorldMapUI};
