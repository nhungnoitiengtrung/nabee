// js/domain/questions/picker.js — S16: Generic Question Plugin Selector (Zero Hardcoding)

export function pickQuestionPlugin(game, item, box = 1, env = {}) {
  const plugins = game.registry('question').all();
  const matching = plugins
    .filter((q) => typeof q.supports === 'function' && q.supports(item, box, env))
    .sort((a, b) => (b.priority || 0) - (a.priority || 0) || String(a.id).localeCompare(String(b.id)));
  return matching[0] || null;
}

export function buildQuestion(game, item, box = 1, ctx = {}) {
  const plugin = pickQuestionPlugin(game, item, box, ctx.env || {});
  if (!plugin) {
    throw new Error(`No question plugin supports item '${item?.id}' at box ${box}`);
  }
  return plugin.build(item, ctx);
}
