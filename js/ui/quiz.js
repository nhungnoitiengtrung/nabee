// js/ui/quiz.js — S21+S35: Mobile-First Quiz Modal & Backup UI Controller
import { encodeBackupString, decodeBackupString } from '../services/storage.js';

export function mountQuizUI({ game, session, audio, storage, onWorldRefresh } = {}) {
  const $ = (id) => document.getElementById(id);
  const el = {
    playerId: $('playerIdLabel'),
    expPill: $('expPill'),
    streakPill: $('streakPill'),
    duePill: $('duePill'),
    btnScript: $('btnScript'),
    btnZhuyin: $('btnZhuyin'),
    btnSlow: $('btnSlow'),
    btnMute: $('btnMute'),
    btnBackup: $('btnBackup'),
    quizModal: $('quizModal'),
    btnCloseQuiz: $('btnCloseQuiz'),
    quizView: $('quizView'),
    restView: $('restView'),
    modePill: $('modePill'),
    digestionPill: $('digestionPill'),
    promptLabel: $('promptLabel'),
    promptText: $('promptText'),
    promptPinyin: $('promptPinyin'),
    promptZhuyin: $('promptZhuyin'),
    btnSpeak: $('btnSpeak'),
    audioNote: $('audioNote'),
    optionsGrid: $('optionsGrid'),
    feedbackBox: $('feedbackBox'),
    btnNext: $('btnNext'),
    restTitle: $('restTitle'),
    restDesc: $('restDesc'),
    btnRefreshTurn: $('btnRefreshTurn'),
    backupModal: $('backupModal'),
    backupArea: $('backupArea'),
    backupStatus: $('backupStatus'),
    btnCopyBackup: $('btnCopyBackup'),
    btnRestoreBackup: $('btnRestoreBackup'),
    btnCloseBackup: $('btnCloseBackup')
  };

  let activeTurn = null;
  let answered = false;
  let singleOrbMode = false;

  function notifyWorld() {
    if (typeof onWorldRefresh === 'function') onWorldRefresh();
  }

  function syncPrefsUI() {
    const p = game.state.prefs;
    el.btnScript.textContent = p.scriptMode === 'trad' ? 'Phồn thể' : 'Giản thể';
    el.btnZhuyin.classList.toggle('active', Boolean(p.showZhuyin));
    el.btnSlow.textContent = p.slowAudio ? '0.8x Chậm' : '1.0x';
    el.btnSlow.classList.toggle('active', Boolean(p.slowAudio));
    el.btnMute.textContent = p.muted ? '🔇' : '🔊';
    audio.setMuted(Boolean(p.muted));
    audio.setSlowMode(Boolean(p.slowAudio));
  }

  function renderStats() {
    const r = game.state.rewards || {};
    const sum = session.getSummary();
    el.playerId.textContent = `ID: ${game.state.playerId}`;
    el.expPill.textContent = `✨ ${r.totalExp || 0} EXP`;
    el.streakPill.textContent = `🔥 ${r.streakDays || 0} ngày`;
    el.duePill.textContent = `💛 Ôn: ${sum.dueCount}`;
    el.digestionPill.textContent = `Từ mới còn: ${sum.digestion.remainingHourly}/lượt • ${sum.digestion.remainingDaily}/ngày`;
  }

  function speakCurrent() {
    if (!activeTurn || activeTurn.status !== 'ok') return;
    const res = audio.playItem(activeTurn.item);
    if (res.source === 'none') {
      el.audioNote.textContent = 'Chưa có file MP3 và trình duyệt thiếu giọng tiếng Trung.';
    } else if (res.source === 'muted') {
      el.audioNote.textContent = 'Đang tắt âm thanh.';
    } else {
      el.audioNote.textContent = res.source === 'mp3' ? 'Giọng đọc tự nhiên' : 'Giọng đọc trình duyệt';
    }
  }

  function renderTurn(preferredItemId = null) {
    answered = false;
    renderStats();
    const p = game.state.prefs;
    activeTurn = session.nextQuestion({
      scriptMode: p.scriptMode,
      showZhuyin: p.showZhuyin,
      preferredItemId
    });

    if (activeTurn.status !== 'ok') {
      el.quizView.classList.add('hidden');
      el.restView.classList.remove('hidden');
      if (activeTurn.status === 'digesting') {
        el.restTitle.textContent = 'Mặc Long đang no bụng tiêu hóa chữ!';
        el.restDesc.textContent =
          activeTurn.reason === 'hourly_digesting'
            ? `Học vừa đủ giúp nhớ sâu và không ngán. Quay lại sau khoảng ${activeTurn.waitMinutes} phút nữa nhé!`
            : 'Bạn đã đạt mục tiêu từ mới hôm nay rồi. Hẹn gặp lại ngày mai theo giờ Việt Nam nhé!';
      } else {
        el.restTitle.textContent = 'Tuyệt vời! Đã học hết kho từ hiện tại';
        el.restDesc.textContent = 'Không còn từ đến hạn ôn ngay lúc này. Quay lại khi đến lịch ôn SRS nhé!';
      }
      return;
    }

    el.restView.classList.add('hidden');
    el.quizView.classList.remove('hidden');
    el.feedbackBox.classList.add('hidden');
    el.btnNext.classList.add('hidden');
    el.audioNote.textContent = '';

    const q = activeTurn.question;
    el.modePill.textContent =
      activeTurn.mode === 'review' ? `💛 Ôn tập • Box ${activeTurn.box}` : '✨ Từ mới • Box 1';
    el.modePill.className = activeTurn.mode === 'review' ? 'pill amber' : 'pill jade';

    el.promptLabel.textContent = q.prompt.label;
    el.promptText.textContent = q.prompt.text;
    el.promptPinyin.textContent = q.prompt.pinyin || '';
    el.promptZhuyin.textContent = q.prompt.zhuyin || '';
    el.promptZhuyin.classList.toggle('hidden', !q.prompt.zhuyin);

    el.optionsGrid.innerHTML = '';
    for (const opt of q.options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => handleChoice(btn, opt));
      el.optionsGrid.appendChild(btn);
    }
  }

  function handleChoice(btnEl, selected) {
    if (answered || !activeTurn || activeTurn.status !== 'ok') return;
    answered = true;
    const res = session.submitAnswer(activeTurn, selected);

    for (const child of el.optionsGrid.children) {
      child.disabled = true;
      if (child.textContent === res.expected) child.classList.add('correct');
      else if (child === btnEl && !res.correct) child.classList.add('wrong');
    }

    // Reveal Pinyin & Zhuyin after answering for phonetic reinforcement without spoiling Hanzi recognition
    const rev = activeTurn.question.reveal;
    if (rev) {
      if (rev.pinyin) el.promptPinyin.textContent = rev.pinyin;
      if (rev.zhuyin) {
        el.promptZhuyin.textContent = rev.zhuyin;
        el.promptZhuyin.classList.remove('hidden');
      }
    }

    const ex = activeTurn.item.example;
    const exText = ex ? ` • VD: ${game.state.prefs.scriptMode === 'simp' ? ex.simp : ex.trad} (${ex.pinyin}) = ${ex.meaning}` : '';
    el.feedbackBox.className = `feedback-box ${res.correct ? 'ok' : 'err'}`;
    el.feedbackBox.textContent = res.correct
      ? `Chính xác! ${res.hint}${exText}`
      : `Chưa đúng! Đáp án là "${res.expected}". ${res.hint}${exText}`;
    el.feedbackBox.classList.remove('hidden');
    el.btnNext.textContent = singleOrbMode ? '✨ Về bản đồ nhặt chữ tiếp' : 'Từ tiếp theo →';
    el.btnNext.classList.remove('hidden');
    renderStats();
    notifyWorld();
  }

  function openModal(preferredItemId = null, { singleOrb = false } = {}) {
    singleOrbMode = Boolean(singleOrb);
    renderTurn(preferredItemId);
    if (el.quizModal) el.quizModal.classList.remove('hidden');
  }

  function closeModal() {
    if (el.quizModal) el.quizModal.classList.add('hidden');
    renderStats();
    notifyWorld();
  }

  el.btnSpeak.addEventListener('click', speakCurrent);
  el.btnNext.addEventListener('click', () => (singleOrbMode ? closeModal() : renderTurn()));
  el.btnRefreshTurn.addEventListener('click', () => {
    renderTurn();
    notifyWorld();
  });
  if (el.btnCloseQuiz) el.btnCloseQuiz.addEventListener('click', closeModal);
  if (el.quizModal) {
    el.quizModal.addEventListener('click', (ev) => {
      if (ev.target === el.quizModal) closeModal();
    });
  }

  el.btnScript.addEventListener('click', () => {
    game.state.prefs.scriptMode = game.state.prefs.scriptMode === 'trad' ? 'simp' : 'trad';
    game.bus.emit('prefs:updated', game.state.prefs);
    syncPrefsUI();
    renderTurn();
    notifyWorld();
  });

  el.btnZhuyin.addEventListener('click', () => {
    game.state.prefs.showZhuyin = !game.state.prefs.showZhuyin;
    game.bus.emit('prefs:updated', game.state.prefs);
    syncPrefsUI();
    renderTurn();
  });

  el.btnSlow.addEventListener('click', () => {
    game.state.prefs.slowAudio = !game.state.prefs.slowAudio;
    game.bus.emit('prefs:updated', game.state.prefs);
    syncPrefsUI();
  });

  el.btnMute.addEventListener('click', () => {
    game.state.prefs.muted = !game.state.prefs.muted;
    game.bus.emit('prefs:updated', game.state.prefs);
    syncPrefsUI();
  });

  el.btnBackup.addEventListener('click', () => {
    el.backupArea.value = encodeBackupString(game.state);
    el.backupStatus.textContent = 'Sao chép chuỗi trên gửi vào Cloud Zalo để chống mất dữ liệu iOS.';
    el.backupModal.classList.remove('hidden');
    el.backupArea.focus();
    el.backupArea.select();
  });

  el.btnCopyBackup.addEventListener('click', async () => {
    el.backupArea.select();
    try {
      await navigator.clipboard.writeText(el.backupArea.value);
      el.backupStatus.textContent = '✓ Đã sao chép! Hãy dán lưu vào Zalo hoặc Ghi chú.';
    } catch {
      el.backupStatus.textContent = 'Trình duyệt chặn tự copy — chuỗi đã bôi đen sẵn, bạn bấm Sao chép thủ công nhé.';
    }
  });

  el.btnRestoreBackup.addEventListener('click', () => {
    try {
      const restored = decodeBackupString(el.backupArea.value);
      Object.assign(game.state, restored);
      storage.save(game.state);
      syncPrefsUI();
      renderTurn();
      notifyWorld();
      el.backupStatus.textContent = `✓ Đã khôi phục tiến độ cho ID ${restored.playerId}!`;
    } catch (err) {
      el.backupStatus.textContent = `✗ Lỗi: ${err.message}`;
    }
  });

  el.btnCloseBackup.addEventListener('click', () => el.backupModal.classList.add('hidden'));

  syncPrefsUI();
  renderStats();

  return { openModal, closeModal, renderStats, renderTurn };
}
