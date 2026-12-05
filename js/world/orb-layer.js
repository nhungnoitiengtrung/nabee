// js/world/orb-layer.js — S34: Floating Word Orbs (Gold Review / Jade New) -> Open Quiz

export function createOrbLayer(layerEl, opts = {}) {
  const onSelect = typeof opts.onSelect === 'function' ? opts.onSelect : () => {};

  function render(orbs = []) {
    layerEl.innerHTML = '';
    const frag = document.createDocumentFragment();

    orbs.forEach((orb, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const kind = orb.kind === 'review' ? 'review' : 'new';
      btn.className = `word-orb orb-${kind}`;
      btn.style.left = `${orb.x}%`;
      btn.style.top = `${orb.y}%`;
      btn.style.animationDelay = `${(idx * 0.45).toFixed(2)}s`;
      btn.dataset.orbId = orb.orbId || '';
      btn.dataset.itemId = orb.itemId || '';
      btn.dataset.kind = kind;
      btn.setAttribute(
        'aria-label',
        kind === 'review' ? `Ôn tập chữ ${orb.label}` : `Học chữ mới ${orb.label}`
      );

      const hanzi = document.createElement('span');
      hanzi.className = 'orb-hanzi';
      hanzi.textContent = orb.label;

      const badge = document.createElement('span');
      badge.className = 'orb-kind-tag';
      badge.textContent = kind === 'review' ? 'Ôn' : 'Mới';

      btn.append(hanzi, badge);
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        btn.classList.add('is-opening');
        onSelect(orb, btn);
      });

      frag.appendChild(btn);
    });

    layerEl.appendChild(frag);
  }

  function clear() {
    layerEl.innerHTML = '';
  }

  return { render, clear, destroy: clear };
}
