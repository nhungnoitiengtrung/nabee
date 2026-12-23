import{getDojoPackForMap as G,buildScrambleRound as X,checkScrambleAnswer as K,buildErrorRound as U,pickVoiceReaction as _}from"../domain/grammar-dojo.js?v=263";function Q(){let i=document.getElementById("grammarDojoModal");return i||(i=document.createElement("div"),i.id="grammarDojoModal",i.className="modal-backdrop hidden",i.innerHTML=`
    <div class="modal-card dojo-card">
      <div class="dojo-header">
        <div class="dojo-portrait-wrap">
          <img id="dojoPortrait" class="dojo-portrait" src="assets/npcs/w2_ngokhong_portrait.webp" alt="T\xF4n Ng\u1ED9 Kh\xF4ng" />
          <span id="dojoReactBadge" class="dojo-react-badge"></span>
        </div>
        <div class="dojo-title-wrap">
          <div class="dojo-title">\u{1F412} L\xF2 Luy\u1EC7n Ng\u1EEF Ph\xE1p B\u1EF1a</div>
          <div id="dojoScopeBadge" class="dojo-scope-badge"></div>
        </div>
        <button id="btnCloseDojo" class="btn-icon-close" type="button" aria-label="\u0110\xF3ng">\u2715</button>
      </div>
      <div id="dojoIntroBubble" class="dojo-intro-bubble"></div>
      <div class="dojo-tabs">
        <button class="dojo-tab active" data-tab="lessons" type="button">\u{1F4D6} B\xED K\xEDp B\u1EF1a</button>
        <button class="dojo-tab" data-tab="scramble" type="button">\u{1F9E9} Gh\xE9p C\xE2u</button>
        <button class="dojo-tab" data-tab="error" type="button">\u{1F528} \u0110\u1EADp L\u1ED7i Sai</button>
      </div>
      <div id="dojoBody" class="dojo-body"></div>
    </div>`,document.body.appendChild(i),i)}function Y({game:i,dojoData:D=null,audio:E=null,storage:R=null,onRewarded:P=()=>{}}={}){const d=Q(),s=d.querySelector("#dojoBody"),I=d.querySelector("#dojoScopeBadge"),z=d.querySelector("#dojoIntroBubble"),$=d.querySelector("#dojoPortrait"),j=d.querySelector("#dojoReactBadge"),T=[...d.querySelectorAll(".dojo-tab")];let a=null;const N={};let p=[],u=0,g=0,k=0,r=[],l=!1,b=[],v=0,m=0,x=0,S=!1;const L=()=>i.state.prefs?.scriptMode||"trad",w=o=>E?.playItem({id:`dojo_${o.slice(0,6)}`,trad:o,simp:o},{lang:"zh-TW"});function y(o){if(!a)return{id:"",text:""};const t=a.voices?.[o]||[],e=t.length>1?t.filter(c=>c.id!==N[o]):t,n=e.length?e[Math.floor(Math.random()*e.length)]:_(a,o,0);return N[o]=n.id,n.id&&E?.playUrl(`content/world2/audio/vocab/${n.id}.mp3?v=263`),z.textContent=`\u{1F412} "${n.text}"`,$.classList.remove("is-laughing","is-hyped"),j.classList.remove("show","ok"),$.offsetWidth,o==="wrong"?($.classList.add("is-laughing"),j.textContent="\u{1F602} HAHAHA!",j.classList.add("show")):(o==="ok"||o==="win")&&($.classList.add("is-hyped"),j.textContent=o==="win"?"\u{1F3C6} \u0110\u1EC8NH!":"\u{1F525} CHU\u1EA8N!",j.classList.add("show","ok")),n}const B=(o,t)=>{const e=i.state.rewards||(i.state.rewards={totalExp:0,exp:0});e.totalExp=Number(e.totalExp||0)+o,e.exp=Number(e.exp||0)+o;const n=i.state.world2||(i.state.world2={});n.exp=Number(n.exp||0)+o,R?.save(i.state),P({exp:o,label:t})};function C(o){T.forEach(t=>t.classList.toggle("active",t.dataset.tab===o)),o==="lessons"?W():o==="scramble"?M():o==="error"&&H()}function W(){if(!a)return;const o=L()==="simp";s.innerHTML=(a.lessons||[]).map(t=>{const e=o&&t.exampleSimp?t.exampleSimp:t.exampleTrad,n=t.example2Trad?o&&t.example2Simp?t.example2Simp:t.example2Trad:"";return`
        <div class="dojo-lesson-card">
          <div class="dojo-lesson-head"><span class="dojo-badge">${t.badge}</span><strong>${t.title}</strong></div>
          <div class="dojo-formula">\u26A1 ${t.formula}</div>
          <div class="dojo-bua">${t.buaExplain}</div>
          <div class="dojo-example">
            <div><div class="dojo-ex-zh">${e}</div><div class="dojo-ex-py">${t.examplePinyin} \u2014 <em>${t.exampleMeaning}</em></div></div>
            <button class="dojo-speak-btn" data-zh="${e}" type="button" title="Nghe v\xED d\u1EE5 1">\u{1F50A}</button>
          </div>
          ${n?`<div class="dojo-example"><div><div class="dojo-ex-zh">${n}</div><div class="dojo-ex-py">${t.example2Pinyin} \u2014 <em>${t.example2Meaning}</em></div></div><button class="dojo-speak-btn" data-zh="${n}" type="button" title="Nghe v\xED d\u1EE5 2">\u{1F50A}</button></div>`:""}
          <div class="dojo-trap">
            <div>\u274C <span class="dojo-wrong-txt">${t.trapWrong}</span></div>
            <div>\u2705 <span class="dojo-right-txt">${t.trapRight}</span></div>
            <div class="dojo-trap-note">\u{1F4A1} ${t.trapNote}</div>
          </div>
          ${t.quickTip?`<div class="dojo-quick-tip">\u{1F9E0} <strong>M\u1EB9o nh\u1EDB nhanh:</strong> ${t.quickTip}</div>`:""}
        </div>`}).join(""),s.querySelectorAll(".dojo-speak-btn").forEach(t=>{t.onclick=()=>w(t.dataset.zh||"")})}function M(){p=X(a,{scriptMode:L(),seed:Date.now(),count:5}),u=0,g=0,k=0,r=[],l=!1,f()}function f(){if(u>=p.length){const e=g>=4?35:20;B(e,"Gh\xE9p C\xE2u B\u1EAFt Y\xEAu");const n=y("win");s.innerHTML=`
        <div class="dojo-finish">
          <div class="dojo-finish-emoji">\u{1F3C6}\u{1F412}\u{1F9CB}</div>
          <h3>Ho\xE0n th\xE0nh Gh\xE9p C\xE2u B\u1EAFt Y\xEAu!</h3>
          <p>\u0110\xFAng <strong>${g}/${p.length}</strong> c\xE2u \u2022 B\u1ECB L\xE3o T\xF4n c\u01B0\u1EDDi <strong>${k}</strong> l\u1EA7n \u2022 Nh\u1EADn <strong>+${e} EXP</strong>!</p>
          <div class="dojo-finish-roast">"${n.text}"</div>
          <button id="btnDojoRetrySc" class="btn-primary" type="button">\u{1F504} Ch\u01A1i v\xE1n m\u1EDBi</button>
        </div>`,s.querySelector("#btnDojoRetrySc").onclick=M;return}const o=p[u],t=new Set(r.map(e=>e.key));s.innerHTML=`
      <div class="dojo-q-progress">C\xE2u ${u+1}/${p.length} \u2022 \u2705 \u0110\xFAng: ${g} \u2022 \u{1F602} B\u1ECB c\u01B0\u1EDDi: ${k}</div>
      <div class="dojo-q-prompt">\u{1F1FB}\u{1F1F3} Gh\xE9p c\xE2u: <strong>${o.meaning}</strong></div>
      <div class="dojo-q-hint">\u{1F4A1} ${o.hint}</div>
      <div class="dojo-answer-slot">
        ${r.length?r.map((e,n)=>`<button class="dojo-tile chosen" data-rm="${n}" type="button">${e.text}</button>`).join(""):'<span class="dojo-placeholder">B\u1EA5m v\xE0o c\xE1c th\u1EBB b\xEAn d\u01B0\u1EDBi \u0111\u1EC3 gh\xE9p c\xE2u...</span>'}
      </div>
      <div class="dojo-tiles-pool">
        ${o.tiles.map(e=>`<button class="dojo-tile ${t.has(e.key)?"used":""}" data-key="${e.key}" type="button" ${t.has(e.key)?"disabled":""}>${e.text}</button>`).join("")}
      </div>
      <div id="dojoFeedback" class="dojo-feedback hidden"></div>
      <div class="dojo-actions">
        <button id="btnScReset" class="btn-secondary" type="button">\u21A9\uFE0F X\u1EBFp l\u1EA1i</button>
        <button id="btnScCheck" class="btn-primary" type="button" ${r.length!==o.answerTokens.length?"disabled":""}>\u26A1 Ch\u1ED1t c\xE2u!</button>
      </div>`,s.querySelectorAll(".dojo-tile[data-key]").forEach(e=>{e.onclick=()=>{if(l)return;const n=o.tiles.find(c=>c.key===e.dataset.key);n&&(r.push(n),f())}}),s.querySelectorAll(".dojo-tile[data-rm]").forEach(e=>{e.onclick=()=>{l||(r.splice(Number(e.dataset.rm),1),f())}}),s.querySelector("#btnScReset").onclick=()=>{l||(r=[],f())},s.querySelector("#btnScCheck").onclick=()=>{if(l)return;l=!0;const e=K(r.map(q=>q.text),o.answerTokens);e?g++:k++;const n=y(e?"ok":"wrong"),c=s.querySelector("#dojoFeedback");c.className=`dojo-feedback ${e?"ok":"bad"}`,c.innerHTML=`<div><strong>${e?"\u2705 Chu\u1EA9n kh\xF4ng c\u1EA7n ch\u1EC9nh!":"\u{1F602} B\u1ECB L\xE3o T\xF4n c\u01B0\u1EDDi r\u1ED3i!"}</strong> ${n.text}</div>
        <div class="dojo-fb-ans">\u0110\xE1p \xE1n: <strong>${o.answerText}</strong> (${o.pinyin}) <button id="btnScSpeakAns" class="dojo-listen-ans-btn" type="button">\u{1F50A} Nghe c\xE2u chu\u1EA9n</button></div>
        <button id="btnScNext" class="btn-primary" style="margin-top:8px;" type="button">${u+1<p.length?"C\xE2u ti\u1EBFp theo \u27A1\uFE0F":"Xem k\u1EBFt qu\u1EA3 \u{1F3C6}"}</button>`,s.querySelector("#btnScSpeakAns").onclick=()=>w(o.answerText),s.querySelector("#btnScNext").onclick=()=>{u++,r=[],l=!1,f()}}}function H(){b=U(a,{scriptMode:L(),seed:Date.now()+7,count:5}),v=0,m=0,x=0,S=!1,A()}function A(){if(v>=b.length){const t=m>=4?35:20;B(t,"\u0110\u1EADp L\u1ED7i Sai");const e=y("win");s.innerHTML=`
        <div class="dojo-finish">
          <div class="dojo-finish-emoji">\u{1F528}\u{1F412}\u{1F525}</div>
          <h3>Ho\xE0n th\xE0nh \u0110\u1EADp L\u1ED7i Sai!</h3>
          <p>Ph\xE1 b\u1EABy <strong>${m}/${b.length}</strong> c\xE2u \u2022 B\u1ECB L\xE3o T\xF4n c\u01B0\u1EDDi <strong>${x}</strong> l\u1EA7n \u2022 Nh\u1EADn <strong>+${t} EXP</strong>!</p>
          <div class="dojo-finish-roast">"${e.text}"</div>
          <button id="btnDojoRetryErr" class="btn-primary" type="button">\u{1F504} \u0110\u1EADp ti\u1EBFp v\xE1n m\u1EDBi</button>
        </div>`,s.querySelector("#btnDojoRetryErr").onclick=H;return}const o=b[v];s.innerHTML=`
      <div class="dojo-q-progress">C\xE2u ${v+1}/${b.length} \u2022 \u2705 Ph\xE1 b\u1EABy: ${m} \u2022 \u{1F602} B\u1ECB c\u01B0\u1EDDi: ${x}</div>
      <div class="dojo-err-box">\u274C C\xE2u l\u1ED7i: <strong>${o.wrongText}</strong></div>
      <div class="dojo-q-prompt">\u{1F412} ${o.question}</div>
      <div class="dojo-err-opts">
        ${o.options.map((t,e)=>`<button class="dojo-err-opt" data-idx="${e}" type="button">${t.text}</button>`).join("")}
      </div>
      <div id="dojoErrFeedback" class="dojo-feedback hidden"></div>`,s.querySelectorAll(".dojo-err-opt").forEach(t=>{t.onclick=()=>{if(S)return;S=!0;const e=!!o.options[Number(t.dataset.idx)]?.correct;e?m++:x++;const n=y(e?"ok":"wrong"),c=o.options.find(h=>h.correct);s.querySelectorAll(".dojo-err-opt").forEach((h,F)=>{h.disabled=!0,o.options[F].correct?h.classList.add("correct"):h===t&&h.classList.add("wrong")});const q=s.querySelector("#dojoErrFeedback");q.className=`dojo-feedback ${e?"ok":"bad"}`,q.innerHTML=`<div><strong>${e?"\u2705 \u0110\u1EADp tr\xFAng tim \u0111en!":"\u{1F602} B\u1ECB L\xE3o T\xF4n c\u01B0\u1EDDi r\u1ED3i!"}</strong> ${n.text}</div>
          <div class="dojo-fb-ans">\u{1F4A1} ${o.explain} ${c?'<button id="btnErrSpeakAns" class="dojo-listen-ans-btn" type="button">\u{1F50A} Nghe c\xE2u chu\u1EA9n</button>':""}</div>
          <button id="btnErrNext" class="btn-primary" style="margin-top:8px;" type="button">${v+1<b.length?"C\xE2u ti\u1EBFp theo \u27A1\uFE0F":"Xem k\u1EBFt qu\u1EA3 \u{1F3C6}"}</button>`,c&&(s.querySelector("#btnErrSpeakAns").onclick=()=>w(c.text)),s.querySelector("#btnErrNext").onclick=()=>{v++,S=!1,A()}}})}return T.forEach(o=>{o.onclick=()=>C(o.dataset.tab)}),d.querySelector("#btnCloseDojo").onclick=()=>d.classList.add("hidden"),d.onclick=o=>{o.target===d&&d.classList.add("hidden")},{open(o){return a=G(D,o),a?(I.textContent=`\u{1F5FA}\uFE0F ${a.vocabScopeLabel}`,d.classList.remove("hidden"),y("open"),C("lessons"),!0):!1},close:()=>d.classList.add("hidden")}}export{Y as mountGrammarDojoUI};
