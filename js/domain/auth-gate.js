// js/domain/auth-gate.js — Cổng đăng nhập sau khu tân thủ Mặc Viên & tiến độ hướng dẫn tân thủ

export const DEFAULT_TRIAL_WORD_CAP = 6;
export const STARTER_MAP_ID = 'macvien';

export function isPlayerSignedIn(state, cloudSession = null) {
  if (cloudSession && (cloudSession.userId || cloudSession.email)) return true;
  return Boolean(state?.account?.email);
}

export function getStarterProgress(state, cloudSession = null) {
  const hasPet = Boolean(state?.player?.characterId);
  const learnedWords = Object.keys(state?.srs || {}).length;
  const tutorialDone = learnedWords >= 3;
  const signedIn = isPlayerSignedIn(state, cloudSession);

  const steps = [
    { id: 'pet', label: 'Chọn Linh Thú', done: hasPet },
    { id: 'learn3', label: `Học 3 chữ đầu (${Math.min(learnedWords, 3)}/3)`, done: tutorialDone },
    { id: 'signin', label: 'Đăng nhập đi tiếp', done: signedIn }
  ];

  let nextHint = '';
  if (!hasPet) nextHint = 'Bước 1/3: Chọn Linh Thú Bản Mệnh ở Thiên Địa Giao Giới.';
  else if (!tutorialDone) nextHint = `Bước 2/3: Chạm viên chữ trên sân Mặc Viên để học ${3 - learnedWords} chữ nữa.`;
  else if (!signedIn) nextHint = 'Bước 3/3: Hoàn thành tân thủ! Đăng nhập để lên Vân Đỉnh & mở khóa Đấu Boss.';

  return {
    hasPet,
    learnedWords,
    tutorialDone,
    signedIn,
    allDone: hasPet && tutorialDone && signedIn,
    steps,
    nextHint
  };
}

export function checkAccessGate(action, state, { cloudSession = null, targetMap = '', trialWordCap = DEFAULT_TRIAL_WORD_CAP } = {}) {
  if (isPlayerSignedIn(state, cloudSession)) {
    return { allowed: true, reason: '' };
  }

  if (action === 'portal' && targetMap && targetMap !== STARTER_MAP_ID) {
    return {
      allowed: false,
      reason: '🔒 Bạn đã sẵn sàng rời khu tân thủ Mặc Viên! Hãy đăng nhập để mở cổng lên Vân Đỉnh Thư Viện và lưu tiến độ.'
    };
  }

  if (action === 'boss') {
    return {
      allowed: false,
      reason: '⚔️ Đấu Boss chỉ mở cho học viên đã đăng nhập để ghi nhận thành tích & chứng nhận.'
    };
  }

  if (action === 'study_new') {
    const learnedCount = Object.keys(state?.srs || {}).length;
    if (learnedCount >= trialWordCap) {
      return {
        allowed: false,
        reason: `✨ Bạn đã hoàn thành ${trialWordCap} từ trải nghiệm tân thủ tại Mặc Viên! Đăng nhập miễn phí để tiếp tục học 150+ từ và tiến hóa Linh Thú.`
      };
    }
  }

  return { allowed: true, reason: '' };
}
