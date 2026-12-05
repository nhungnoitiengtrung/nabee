// js/fx/presets.js — S32: Named Ambient Particle Presets Plugin (Plug-and-Play via registry)

export const fxPresetsPlugin = {
  name: 'fx:presets',
  install(game) {
    const reg = game.registry('fx');

    reg.register('ink_petals', {
      spawnRate: 0.08,
      colors: ['#6ee7b7', '#fde68a', '#cbd5e1'],
      spawn(w) {
        return {
          x: Math.random() * w,
          y: -6,
          vx: -0.35 - Math.random() * 0.45,
          vy: 0.45 + Math.random() * 0.55,
          r: 2.2 + Math.random() * 2.2,
          life: 0.9,
          decay: 0.0035
        };
      }
    });

    reg.register('cloud_sparkles', {
      spawnRate: 0.1,
      colors: ['#fde047', '#a7f3d0', '#ffffff'],
      spawn(w, h) {
        return {
          x: Math.random() * w,
          y: h + 6,
          vx: (Math.random() - 0.5) * 0.4,
          vy: -0.45 - Math.random() * 0.55,
          r: 2.0 + Math.random() * 2.4,
          life: 0.85,
          decay: 0.004
        };
      }
    });

    reg.register('golden_aura', {
      spawnRate: 0.14,
      colors: ['#fbbf24', '#fef08a', '#34d399'],
      spawn(w, h) {
        return {
          x: Math.random() * w,
          y: h * (0.3 + Math.random() * 0.6),
          vx: (Math.random() - 0.5) * 0.5,
          vy: -0.5 - Math.random() * 0.6,
          r: 2.4 + Math.random() * 2.2,
          life: 0.9,
          decay: 0.005
        };
      }
    });
  }
};
