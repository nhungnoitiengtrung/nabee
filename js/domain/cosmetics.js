// js/domain/cosmetics.js — S43: Pure Cosmetics Wardrobe (Unlock Check, Equip/Unequip Aura & Title)

function normalizeState(cosmeticsState = {}) {
  return {
    unlockedIds: Array.isArray(cosmeticsState?.unlockedIds) ? [...cosmeticsState.unlockedIds] : [],
    equipped: {
      aura: cosmeticsState?.equipped?.aura || null,
      title: cosmeticsState?.equipped?.title || null
    }
  };
}

export function getCosmeticCatalog(cosmetics = [], cosmeticsState = {}) {
  const st = normalizeState(cosmeticsState);
  const unlockedSet = new Set(st.unlockedIds);

  return cosmetics.map((item) => ({
    item,
    unlocked: unlockedSet.has(item.id),
    equipped: st.equipped[item.slot] === item.id
  }));
}

export function equipCosmetic(cosmetics = [], cosmeticsState = {}, cosmeticId) {
  const st = normalizeState(cosmeticsState);
  const item = cosmetics.find((c) => c.id === cosmeticId);
  if (!item) return { ok: false, reason: 'not_found', nextCosmeticsState: st };
  if (!st.unlockedIds.includes(cosmeticId)) {
    return { ok: false, reason: 'locked', nextCosmeticsState: st };
  }

  const alreadyEquipped = st.equipped[item.slot] === cosmeticId;
  const nextEquippedId = alreadyEquipped ? null : cosmeticId;

  return {
    ok: true,
    slot: item.slot,
    equippedId: nextEquippedId,
    nextCosmeticsState: {
      unlockedIds: st.unlockedIds,
      equipped: {
        ...st.equipped,
        [item.slot]: nextEquippedId
      }
    }
  };
}

export function getEquippedEffects(cosmetics = [], cosmeticsState = {}) {
  const st = normalizeState(cosmeticsState);
  const unlockedSet = new Set(st.unlockedIds);

  const auraItem =
    st.equipped.aura && unlockedSet.has(st.equipped.aura)
      ? cosmetics.find((c) => c.id === st.equipped.aura && c.slot === 'aura') || null
      : null;

  const titleItem =
    st.equipped.title && unlockedSet.has(st.equipped.title)
      ? cosmetics.find((c) => c.id === st.equipped.title && c.slot === 'title') || null
      : null;

  return {
    auraItem,
    titleItem,
    auraClass: auraItem?.cssClass || null,
    titleText: titleItem?.titleText || null
  };
}
