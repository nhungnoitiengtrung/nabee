// js/ui/quests-modal.js — S44: Side Quests & Cosmetics Wardrobe Modal Controller
import { getQuestStatuses, countClaimableQuests, claimQuestReward } from '../domain/quests.js';
import { getCosmeticCatalog, equipCosmetic, getEquippedEffects } from '../domain/cosmetics.js';

const AURA_CLASSES = ['aura-jade-ink', 'aura-peach-blossom', 'aura-cloud-gold'];

export function mountQuestsAndWardrobeUI({
  game,
  quests = [],
  cosmetics = [],
  npcs = [],
  petConfig = null,
  storage = null,
  onChanged = () => {}
} = {}) {
  const $ = (id) => document.getElementById(id);
  const el = {
    modal: $('questsModal'),
    btnClose: $('btnCloseQuests'),
    tabQuests: $('tabQuestsBtn'),
    tabCosmetics: $('tabCosmeticsBtn'),
    questList: $('questList'),
    cosmeticList: $('cosmeticList'),
    statusMsg: $('questsStatusMsg')
  };

  const npcById = new Map(npcs.map((n) => [n.id, n]));
  const cosById = new Map(cosmetics.map((c) => [c.id, c]));
  let activeTab = 'quests';

  function setStatus(msg) {
    if (!el.statusMsg) return;
    el.statusMsg.textContent = msg || '';
    el.statusMsg.classList.toggle('hidden', !msg);
  }

  function renderQuests() {
    if (!el.questList) return;
    el.questList.innerHTML = '';
    const statuses = getQuestStatuses(quests, game.state, petConfig);

    for (const st of statuses) {
      const q = st.quest;
      const card = document.createElement('div');
      card.className = `quest-card${st.claimable ? ' claimable' : ''}${st.claimed ? ' claimed' : ''}`;

      const giver = npcById.get(q.giverNpcId);
      const cos = q.rewardCosmeticId ? cosById.get(q.rewardCosmeticId) : null;

      const head = document.createElement('div');
      head.className = 'quest-head';
      head.innerHTML = `<span class="quest-title">${q.title}</span><span class="quest-giver">${giver ? giver.name : ''}</span>`;

      const desc = document.createElement('div');
      desc.className = 'quest-desc';
      desc.textContent = q.description;

      const track = document.createElement('div');
      track.className = 'quest-progress-track';
      const fill = document.createElement('div');
      fill.className = 'quest-progress-fill';
      fill.style.width = `${st.progress.pct}%`;
      track.appendChild(fill);

      const foot = document.createElement('div');
      foot.className = 'quest-foot';

      const reward = document.createElement('span');
      reward.className = 'quest-reward-text';
      reward.textContent = cos
        ? `Thưởng: +${q.rewardExp} EXP • ${cos.badge} ${cos.name}`
        : `Thưởng: +${q.rewardExp} EXP`;
      foot.appendChild(reward);

      if (st.claimable) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quest-claim-btn';
        btn.textContent = '🎁 Nhận thưởng';
        btn.addEventListener('click', () => {
          const res = claimQuestReward(quests, game.state, q.id, petConfig);
          if (!res.ok) return;
          Object.assign(game.state, res.nextState);
          if (storage) storage.save(game.state);
          setStatus(
            res.unlockedCosmeticId
              ? `🎉 Đã nhận +${res.grantedExp} EXP và mở khóa ngoại trang mới!`
              : `🎉 Đã nhận +${res.grantedExp} EXP!`
          );
          renderQuests();
          renderCosmetics();
          onChanged({ claimedQuest: res.quest, grantedExp: res.grantedExp });
        });
        foot.appendChild(btn);
      } else {
        const pill = document.createElement('span');
        pill.className = 'quest-status-pill';
        pill.textContent = st.claimed ? '✓ Đã nhận' : `${st.progress.current}/${st.progress.target}`;
        foot.appendChild(pill);
      }

      card.append(head, desc, track, foot);
      el.questList.appendChild(card);
    }
  }

  function renderCosmetics() {
    if (!el.cosmeticList) return;
    el.cosmeticList.innerHTML = '';
    const catalog = getCosmeticCatalog(cosmetics, game.state.cosmetics);

    for (const entry of catalog) {
      const c = entry.item;
      const card = document.createElement('div');
      card.className = `cosmetic-card${entry.unlocked ? '' : ' locked'}${entry.equipped ? ' equipped' : ''}`;

      const head = document.createElement('div');
      head.className = 'cosmetic-head';
      const slotLabel = c.slot === 'aura' ? 'Hào quang' : 'Danh hiệu';
      head.innerHTML = `<span class="cosmetic-title">${c.badge} ${c.name}</span><span class="cosmetic-slot">${slotLabel}</span>`;

      const desc = document.createElement('div');
      desc.className = 'cosmetic-desc';
      desc.textContent = c.description;

      const foot = document.createElement('div');
      foot.className = 'quest-foot';

      if (entry.unlocked) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `ctrl-btn${entry.equipped ? ' active' : ''}`;
        btn.textContent = entry.equipped ? '✓ Đang đeo (bấm để tháo)' : '✨ Trang bị cho Mặc Long';
        btn.addEventListener('click', () => {
          const res = equipCosmetic(cosmetics, game.state.cosmetics, c.id);
          if (!res.ok) return;
          game.state.cosmetics = res.nextCosmeticsState;
          if (storage) storage.save(game.state);
          setStatus(res.equippedId ? `✨ Đã trang bị ${c.name}!` : `Đã tháo ${c.name}.`);
          renderCosmetics();
          onChanged({ equipped: true });
        });
        foot.appendChild(btn);
      } else {
        const lock = document.createElement('span');
        lock.className = 'quest-status-pill';
        lock.textContent = '🔒 Hoàn thành nhiệm vụ để mở khóa';
        foot.appendChild(lock);
      }

      card.append(head, desc, foot);
      el.cosmeticList.appendChild(card);
    }
  }

  function switchTab(tab) {
    activeTab = tab === 'cosmetics' ? 'cosmetics' : 'quests';
    el.tabQuests?.classList.toggle('active', activeTab === 'quests');
    el.tabCosmetics?.classList.toggle('active', activeTab === 'cosmetics');
    el.questList?.classList.toggle('hidden', activeTab !== 'quests');
    el.cosmeticList?.classList.toggle('hidden', activeTab !== 'cosmetics');
  }

  function open(tab = 'quests') {
    setStatus('');
    renderQuests();
    renderCosmetics();
    switchTab(tab);
    el.modal?.classList.remove('hidden');
  }

  function close() {
    el.modal?.classList.add('hidden');
  }

  function applyPetCosmetics(petWrapEl) {
    if (!petWrapEl) return;
    const fx = getEquippedEffects(cosmetics, game.state.cosmetics);
    for (const cls of AURA_CLASSES) petWrapEl.classList.remove(cls);
    if (fx.auraClass) petWrapEl.classList.add(fx.auraClass);

    let titleEl = petWrapEl.querySelector('.pet-title-pill');
    if (fx.titleText) {
      if (!titleEl) {
        titleEl = document.createElement('div');
        titleEl.className = 'pet-title-pill';
        petWrapEl.appendChild(titleEl);
      }
      titleEl.textContent = fx.titleText;
    } else if (titleEl) {
      titleEl.remove();
    }
  }

  function getClaimableCount() {
    return countClaimableQuests(quests, game.state, petConfig);
  }

  el.tabQuests?.addEventListener('click', () => switchTab('quests'));
  el.tabCosmetics?.addEventListener('click', () => switchTab('cosmetics'));
  el.btnClose?.addEventListener('click', close);
  el.modal?.addEventListener('click', (ev) => {
    if (ev.target === el.modal) close();
  });

  return { open, close, getClaimableCount, applyPetCosmetics };
}
