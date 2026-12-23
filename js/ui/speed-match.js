import{celebrateCorrect as A,teaseWrong as R}from"./celebrate-fx.js?v=168";function q(n){const r=[...n];for(let d=r.length-1;d>0;d--){const u=Math.floor(Math.random()*(d+1));[r[d],r[u]]=[r[u],r[d]]}return r}function H({game:n,storage:r,audio:d,stage:u,fx:C,onChanged:k}={}){const a=document.getElementById("speedMatchModal");let S=null,h=60,l=0,f=0,M=0,b=null,v=null,y=!1;function g(){return n.state.activity||(n.state.activity={}),n.state.activity.arcade||(n.state.activity.arcade={coins:15,chests:1,chestProg:0,snacks:{bao:1,boba:0,tanghulu:0},bestMatchScore:0}),n.state.activity.arcade}function I(){const e=n.registry("item").all().filter(i=>(i.trad||i.simp)&&i.meaning),c=new Set(Object.keys(n.state.srs||{})),s=e.filter(i=>c.has(i.id));return s.length>=6?s:e}function E(){S&&(clearInterval(S),S=null),y=!1}function x(){E(),a?.classList.add("hidden")}function T(){const e=a?.querySelector("#smBoard");if(!e)return;const c=q(I()).slice(0,4);M=c.length,b=null,v=null;const s=n.state.prefs?.scriptMode==="simp",i=q(c),p=q(c);e.innerHTML=`
      <div class="sm-col">
        ${i.map(t=>`
          <button type="button" class="sm-card sm-left" data-id="${t.id}">
            <span class="sm-hanzi">${s?t.simp||t.trad:t.trad||t.simp}</span>
            <span class="sm-py">${t.pinyin||""}</span>
          </button>`).join("")}
      </div>
      <div class="sm-col">
        ${p.map(t=>`
          <button type="button" class="sm-card sm-right" data-id="${t.id}">
            <span class="sm-mean">${t.meaning}</span>
          </button>`).join("")}
      </div>`;const m=()=>{if(!b||!v)return;const t=b,o=v,L=t.getAttribute("data-id")===o.getAttribute("data-id");if(b=null,v=null,L){f+=1;const z=10+Math.min(20,(f-1)*5);l+=z,t.classList.remove("selected"),o.classList.remove("selected"),t.classList.add("matched"),o.classList.add("matched"),t.disabled=!0,o.disabled=!0,M-=1,$(),M<=0&&(A(a.querySelector(".npc-modal-card"),`\u26A1 S\u1EA1ch b\u1EA3ng! +${z}`),setTimeout(()=>{y&&T()},340))}else f=0,t.classList.remove("selected"),o.classList.remove("selected"),t.classList.add("wrong"),o.classList.add("wrong"),R(a.querySelector(".npc-modal-card"),"\u{1F61C} Nh\u1EA7m c\u1EB7p r\u1ED3i!"),setTimeout(()=>{t.classList.remove("wrong"),o.classList.remove("wrong")},350),$()};e.querySelectorAll(".sm-left").forEach(t=>{t.addEventListener("click",()=>{if(!y||t.disabled)return;e.querySelectorAll(".sm-left.selected").forEach(L=>L.classList.remove("selected")),t.classList.add("selected"),b=t;const o=c.find(L=>L.id===t.getAttribute("data-id"));o&&d&&d.playItem(o,{lang:s?"zh-CN":"zh-TW"}),m()})}),e.querySelectorAll(".sm-right").forEach(t=>{t.addEventListener("click",()=>{!y||t.disabled||(e.querySelectorAll(".sm-right.selected").forEach(o=>o.classList.remove("selected")),t.classList.add("selected"),v=t,m())})})}function $(){const e=a?.querySelector("#smTime"),c=a?.querySelector("#smScore"),s=a?.querySelector("#smCombo");e&&(e.textContent=`\u23F1\uFE0F ${h}s`,e.classList.toggle("warn",h<=10)),c&&(c.textContent=`\u2B50 ${l}`),s&&(s.textContent=f>=2?`\u{1F525} x${f}`:"\u2728 x1")}function N(){E();const e=g(),c=Number(e.bestMatchScore||0),s=l>c;s&&(e.bestMatchScore=l);const i=Math.min(80,Math.max(10,Math.round(l/4))),p=Math.min(40,Math.max(5,Math.round(l/8))),m=l>=120?1:0;e.coins+=p,e.chests+=m,n.state.rewards=n.state.rewards||{},n.state.rewards.totalExp=(n.state.rewards.totalExp||0)+i,r?.save?.(n.state),k?.();const t=a?.querySelector("#smBody");t&&(t.innerHTML=`
        <div class="sm-result">
          <div style="font-size:44px;line-height:1;">${s?"\u{1F3C6}":"\u{1F389}"}</div>
          <h3 style="margin:6px 0 2px;color:#0f766e;">${s?"K\u1EF6 L\u1EE4C M\u1EDAI!":"H\u1EBFt gi\u1EDD r\u1ED3i!"}</h3>
          <div style="font-size:24px;font-weight:900;color:#0f172a;">${l} \u0111i\u1EC3m</div>
          <div style="font-size:12.5px;color:#475569;">K\u1EF7 l\u1EE5c cao nh\u1EA5t: <b>${e.bestMatchScore}</b> \u0111i\u1EC3m</div>
          <div class="chest-loot-banner" style="margin:10px 0;">
            \u{1F381} Th\u01B0\u1EDFng: <b>+${i} EXP</b> \u2022 <b>+${p} \u{1FA99} Xu M\u1EF1c</b>${m?" \u2022 <b>+1 \u{1F381} R\u01B0\u01A1ng B\xE1u!</b>":""}
          </div>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
            <button type="button" id="btnSmReplay" class="quick-study-btn">\u26A1 Ch\u01A1i l\u1EA1i 60s</button>
            <button type="button" id="btnSmDone" class="ctrl-btn">V\u1EC1 b\u1EA3n \u0111\u1ED3</button>
          </div>
        </div>`,t.querySelector("#btnSmReplay")?.addEventListener("click",B),t.querySelector("#btnSmDone")?.addEventListener("click",x)),A(a?.querySelector(".npc-modal-card"),s?"\u{1F3C6} K\u1EF6 L\u1EE4C M\u1EDAI!":`\u2B50 ${l} \u0111i\u1EC3m!`)}function B(){if(!a)return;E(),h=60,l=0,f=0,y=!0;const e=Number(g().bestMatchScore||0);a.innerHTML=`
      <div class="npc-modal-card sm-card-wrap" role="dialog" aria-modal="true" aria-label="N\u1ED1i C\u1EB7p Si\xEAu T\u1ED1c 60 Gi\xE2y">
        <div class="quiz-modal-head">
          <span class="brand-title" style="font-size:15px;">\u26A1 N\u1ED1i C\u1EB7p Si\xEAu T\u1ED1c 60s</span>
          <button type="button" id="btnCloseSm" class="quiz-close-btn">\u2715 \u0110\xF3ng</button>
        </div>
        <div id="smBody">
          <div class="sm-hud">
            <span id="smTime" class="sm-pill">\u23F1\uFE0F 60s</span>
            <span id="smScore" class="sm-pill jade">\u2B50 0</span>
            <span id="smCombo" class="sm-pill amber">\u2728 x1</span>
            <span class="sm-pill">\u{1F3C6} ${e}</span>
          </div>
          <div class="sm-hint">Ch\u1EA1m 1 ch\u1EEF H\xE1n b\xEAn tr\xE1i r\u1ED3i ch\u1EA1m ngh\u0129a ti\u1EBFng Vi\u1EC7t t\u01B0\u01A1ng \u1EE9ng b\xEAn ph\u1EA3i! (\u2265120 \u0111i\u1EC3m nh\u1EADn +1 \u{1F381} R\u01B0\u01A1ng)</div>
          <div id="smBoard" class="sm-board"></div>
        </div>
      </div>`,a.querySelector("#btnCloseSm")?.addEventListener("click",x),T(),S=setInterval(()=>{h-=1,$(),h<=0&&N()},1e3)}function P(){a&&(B(),a.classList.remove("hidden"))}function w(){const e=u?.layers?.root;if(!e||e.querySelector(".lucky-map-sprite"))return;const c=Math.random()<.5,s=document.createElement("button");s.type="button",s.className="lucky-map-sprite",s.style.top=`${26+Math.random()*34}%`,s.innerHTML=`<span class="lucky-ico">${c?"\u{1F431}":"\u{1F3EE}"}</span><span class="lucky-tag">${c?"M\xE8o Th\u1EA7n T\xE0i!":"\u0110\xE8n L\u1ED3ng V\xE0ng!"}</span>`,s.addEventListener("click",i=>{i.stopPropagation(),s.remove();const p=g(),m=Math.random()<.25;if(p.coins+=15,m&&(p.chests+=1),n.state.rewards=n.state.rewards||{},n.state.rewards.totalExp=(n.state.rewards.totalExp||0)+20,r?.save?.(n.state),k?.(),u?.celebrate?.(),u?.say?.(m?"\u{1F389} TR\xDANG L\u1EDAN! +1 \u{1F381} R\u01B0\u01A1ng B\xE1u, +15 \u{1FA99} Xu & +20 EXP!":"\u2728 B\u1EAFt \u0111\u01B0\u1EE3c l\u1ED9c! +15 \u{1FA99} Xu M\u1EF1c & +20 EXP!",3800),C&&u?.getPetScreenPos){const t=u.getPetScreenPos();C.spawnBurst(t.x,t.y,28,["#fbbf24","#fef08a","#f472b6","#34d399"])}}),e.appendChild(s),setTimeout(()=>s.remove(),17e3)}return setTimeout(w,22e3),setInterval(w,55e3),window.addEventListener("nabee:open-speed-match",P),{open:P,close:x,spawnLuckyEvent:w}}export{H as mountSpeedMatchAndLuckyEvent};
