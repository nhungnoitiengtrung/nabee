// js/ui/boss-modal.js — S49: Boss Exam Arena Modal Controller (List, Battle HP/Hearts, Certificate)
import { getBossStatuses, createBossExam, recordBossResult } from '../domain/boss.js';
import { createLocalCertificate } from '../domain/voucher.js';

export function mountBossArenaUI({
  game,
  bosses = [],
  npcs = [],
  petConfig = null,
  env = {},
  storage = null,
  onBossUpdated = () => {}
} = {}) {
  const $ = (id) => document.getElementById(id);
  const el = {
    modal: $('bossModal'),
    btnClose: $('btnCloseBoss'),
    listView: $('bossListView'),
    battleView: $('bossBattleView'),
    resultView: $('bossResultView'),
    bossList: $('bossList'),
    hudTitle: $('bossHudTitle'),
    hudHearts: $('bossHudHearts'),
    hudStep: $('bossHudStep'),
    hpFill: $('bossHpFill'),
    promptLabel: $('bossPromptLabel'),
    promptText: $('bossPromptText'),
    promptPinyin: $('bossPromptPinyin'),
    optionsGrid: $('bossOptionsGrid'),
    feedback: $('bossFeedback'),
    btnNext: $('btnBossNext'),
    resultTitle: $('bossResultTitle'),
    resultDesc: $('bossResultDesc'),
    certWrap: $('bossCertWrap'),
    certCode: $('bossCertCode'),
    btnCopyCert: $('btnCopyBossCert'),
    copyStatus: $('bossCopyStatus'),
    btnBackList: $('btnBossBackList')
  };

  const npcById = new Map(npcs.map((n) => [n.id, n]));
  let activeBoss = null;
  let activeExam = null;
  let lastResult = null;
  let answered = false;

  function showView(viewName) {
    el.listView?.classList.toggle('hidden', viewName !== 'list');
    el.battleView?.classList.toggle('hidden', viewName !== 'battle');
    el.resultView?.classList.toggle('hidden', viewName !== 'result');
  }

  function renderBossList() {
    if (!el.bossList) return;
    el.bossList.innerHTML = '';
    const statuses = getBossStatuses(bosses, game.state, petConfig);

    for (const st of statuses) {
      const b = st.boss;
      const guardian = npcById.get(b.guardianNpcId);
      const card = document.createElement('div');
      card.className = `boss-card${st.cleared ? ' cleared' : ''}${st.unlocked ? '' : ' locked'}`;

      const head = document.createElement('div');
      head.className = 'boss-card-head';

      if (guardian) {
        const img = document.createElement('img');
        img.className = 'boss-guardian-img';
        img.src = guardian.portrait || guardian.sprite;
        img.alt = guardian.name;
        head.appendChild(img);
      }

      const info = document.createElement('div');
      info.style.flex = '1';
      info.innerHTML =
        `<div class="quest-title">${b.name} (${b.hanziName})</div>` +
        `<div class="quest-giver">${b.rankLabel} • ${b.questionCount} câu • Đậu ≥ ${b.passPercent}%</div>`;
      head.appendChild(info);

      const desc = document.createElement('div');
      desc.className = 'quest-desc';
      desc.textContent = b.description;

      const foot = document.createElement('div');
      foot.className = 'quest-foot';

      const meta = document.createElement('span');
      meta.className = 'quest-reward-text';
      meta.textContent = st.cleared
        ? `✓ Đã vượt ải • Kỷ lục: ${st.bestPercent}%`
        : `Thưởng lần đầu: +${b.rewardExp} EXP`;
      foot.appendChild(meta);

      if (st.unlocked) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quest-claim-btn';
        btn.textContent = st.cleared ? '⚔️ Thi lại nâng kỷ lục' : '⚔️ Khiêu chiến';
        btn.addEventListener('click', () => startBattle(b));
        foot.appendChild(btn);
      } else {
        const lock = document.createElement('span');
        lock.className = 'quest-status-pill';
        lock.textContent = '🔒 Chưa đủ điều kiện mở ải';
        foot.appendChild(lock);
      }

      card.append(head, desc, foot);
      el.bossList.appendChild(card);
    }
  }

  function renderBattleTurn() {
    if (!activeExam || !activeBoss) return;
    const turn = activeExam.getCurrentQuestion();
    if (!turn) {
      showResult();
      return;
    }

    answered = false;
    el.hudTitle.textContent = `⚔️ ${activeBoss.name}`;
    el.hudHearts.textContent = '❤️'.repeat(turn.heartsLeft) + '🖤'.repeat(turn.maxHearts - turn.heartsLeft);
    el.hudStep.textContent = `Câu ${turn.index + 1}/${turn.total} • HP Boss: ${turn.bossHpPct}%`;
    el.hpFill.style.width = `${turn.bossHpPct}%`;

    const q = turn.question;
    el.promptLabel.textContent = q.prompt.label;
    el.promptText.textContent = q.prompt.text;
    el.promptPinyin.textContent = q.prompt.pinyin || '';
    el.feedback.classList.add('hidden');
    el.btnNext.classList.add('hidden');

    el.optionsGrid.innerHTML = '';
    for (const opt of q.options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => handleBattleChoice(btn, opt));
      el.optionsGrid.appendChild(btn);
    }
  }

  function handleBattleChoice(btnEl, selected) {
    if (answered || !activeExam) return;
    answered = true;
    lastResult = activeExam.submitAnswer(selected);

    for (const child of el.optionsGrid.children) {
      child.disabled = true;
      if (child.textContent === lastResult.expected) child.classList.add('correct');
      else if (child === btnEl && !lastResult.correct) child.classList.add('wrong');
    }

    el.hpFill.style.width = `${lastResult.bossHpPct}%`;
    el.hudHearts.textContent = '❤️'.repeat(lastResult.heartsLeft) + '🖤'.repeat(lastResult.maxHearts - lastResult.heartsLeft);
    el.feedback.className = `feedback-box ${lastResult.correct ? 'ok' : 'err'}`;
    el.feedback.textContent = lastResult.correct
      ? `✓ Chính xác! Boss còn ${lastResult.bossHpPct}% HP.`
      : `✗ Mất 1 tim! Đáp án đúng là "${lastResult.expected}".`;
    el.feedback.classList.remove('hidden');

    el.btnNext.textContent = lastResult.finished ? 'Xem kết quả khảo hạch →' : 'Câu tiếp theo →';
    el.btnNext.classList.remove('hidden');
  }

  function showResult() {
    if (!activeBoss || !lastResult) return;
    const rec = recordBossResult(game.state, activeBoss, lastResult, game.now());
    Object.assign(game.state, rec.nextState);
    if (storage) storage.save(game.state);

    el.copyStatus.textContent = '';
    if (lastResult.passed) {
      el.resultTitle.textContent = `🏆 Vượt ải ${activeBoss.name} thành công!`;
      el.resultDesc.textContent =
        `Đúng ${lastResult.correctCount}/${lastResult.total} câu (${lastResult.percent}%).` +
        (rec.grantedExp > 0 ? ` Nhận thưởng lần đầu +${rec.grantedExp} EXP!` : ` Kỷ lục cao nhất: ${rec.bestPercent}%.`);

      const cert = createLocalCertificate({
        playerId: game.state.playerId,
        bossId: activeBoss.id,
        certificateCode: activeBoss.certificateCode,
        percent: lastResult.percent,
        nowMs: game.now()
      });
      el.certCode.textContent = cert;
      el.certWrap.classList.remove('hidden');
    } else {
      el.resultTitle.textContent = lastResult.outOfHearts
        ? '💔 Hết tim rồi! Hãy ôn thêm rồi thử lại nhé!'
        : `📘 Chưa đạt ngưỡng đậu (${lastResult.percent}% < ${activeBoss.passPercent}%)`;
      el.resultDesc.textContent = `Bạn trả lời đúng ${lastResult.correctCount}/${lastResult.total} câu. Ôn lại vài lượt viên chữ vàng rồi quay lại khiêu chiến nhé!`;
      el.certWrap.classList.add('hidden');
    }

    showView('result');
    onBossUpdated({ boss: activeBoss, result: lastResult, grantedExp: rec.grantedExp });
  }

  function startBattle(boss) {
    activeBoss = boss;
    lastResult = null;
    const p = game.state.prefs || {};
    activeExam = createBossExam(game, boss, {
      scriptMode: p.scriptMode || 'trad',
      showZhuyin: Boolean(p.showZhuyin),
      env
    });
    showView('battle');
    renderBattleTurn();
  }

  function open() {
    renderBossList();
    showView('list');
    el.modal?.classList.remove('hidden');
  }

  function close() {
    el.modal?.classList.add('hidden');
  }

  function getAvailableCount() {
    return getBossStatuses(bosses, game.state, petConfig).filter((s) => s.unlocked && !s.cleared).length;
  }

  el.btnNext?.addEventListener('click', () => {
    if (lastResult?.finished) showResult();
    else renderBattleTurn();
  });

  el.btnCopyCert?.addEventListener('click', async () => {
    const code = el.certCode?.textContent || '';
    try {
      await navigator.clipboard.writeText(code);
      el.copyStatus.textContent = '✓ Đã sao chép mã chứng nhận!';
    } catch {
      el.copyStatus.textContent = 'Hãy bôi đen mã phía trên để sao chép thủ công nhé.';
    }
  });

  el.btnBackList?.addEventListener('click', () => {
    renderBossList();
    showView('list');
  });

  el.btnClose?.addEventListener('click', close);
  el.modal?.addEventListener('click', (ev) => {
    if (ev.target === el.modal) close();
  });

  return { open, close, getAvailableCount };
}
