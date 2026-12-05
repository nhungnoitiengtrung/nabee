// js/world/portal-layer.js — S34: Interactive Map Portals (Mac Vien <-> Van Dinh)

export function createPortalLayer(layerEl, opts = {}) {
  const onTravel = typeof opts.onTravel === 'function' ? opts.onTravel : () => {};

  function render(portals = []) {
    layerEl.innerHTML = '';
    const frag = document.createDocumentFragment();

    portals.forEach((portal) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'world-portal';
      btn.style.left = `${portal.x}%`;
      btn.style.top = `${portal.y}%`;
      btn.dataset.targetMap = portal.targetMap || '';
      btn.setAttribute('aria-label', `Dịch chuyển: ${portal.label}`);

      const ring = document.createElement('span');
      ring.className = 'portal-ring';
      ring.textContent = '✦';

      const label = document.createElement('span');
      label.className = 'portal-label';
      label.textContent = portal.label;

      btn.append(ring, label);
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        onTravel(portal);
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
