/* Shared draft trust boundary. Works in both static editors and node:test. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BentoDraft = api;
})(globalThis, function () {
  'use strict';
  const isRecord = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const check = (ok, message) => { if (!ok) throw new TypeError(message || 'Invalid portfolio draft'); };
  const asText = (value, fallback = '') => {
    if (value === undefined || value === null) return fallback;
    check(typeof value === 'string', 'Expected text in draft');
    return value;
  };
  const asTextList = v => {
    check(Array.isArray(v) && v.every(x => typeof x === 'string'), 'Expected list of text');
    return v.slice();
  };
  const choice = (value, options, fallback) => options.includes(value) ? value : fallback;
  const count = v => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? v : 0;
  const year = v => Number.isInteger(v) && v >= 1900 && v <= 2200 ? v : null;
  function safeWebURL(value) {
    if (typeof value !== 'string' || !/^https?:\/\//i.test(value.trim())) return '';
    try {
      const url = new URL(value.trim());
      return ['http:', 'https:'].includes(url.protocol) && url.hostname && !url.username && !url.password ? url.href : '';
    } catch { return ''; }
  }
  function normalizeClassicDraft(input) {
    check(isRecord(input) && isRecord(input.profile) && Array.isArray(input.projects));
    const p = input.profile;
    const profile = {};
    for (const field of ['name','role','location','bio','email','github']) profile[field] = asText(p[field]);
    profile.skills = asTextList(p.skills);
    const ids = new Set();
    const projects = input.projects.map((project, index) => {
      check(isRecord(project), 'Invalid project');
      let id = typeof project.id === 'string' && /^[A-Za-z0-9_-]+$/.test(project.id) ? project.id : 'imported-' + index;
      while (ids.has(id)) id += '-copy';
      ids.add(id);
      return {
        id, title: asText(project.title), description: asText(project.description),
        tags: asTextList(project.tags), stars: count(project.stars),
        updated: asText(project.updated), status: asText(project.status, 'Live'),
        metric: asText(project.metric), year: year(project.year),
        url: safeWebURL(project.url)
      };
    });
    return {
      theme: choice(input.theme, ['theme-neo','theme-y2k','theme-riso','theme-bauhaus','theme-retro'], 'theme-neo'),
      layout: choice(input.layout, ['bento','split','poster','zine'], 'bento'),
      font: choice(input.font, ['font-bricolage','font-jakarta','font-syne','font-space'], 'font-bricolage'),
      showAvailable: input.showAvailable === true, showFooter: input.showFooter !== false,
      version: choice(input.version, ['default','frontend','freelance','product'], 'default'),
      profile, projects
    };
  }
  const studioTypes = ['photo','profile','project','link','text','mail','map','tools'];
  const bundledImages = ['map.svg','avatar.webp','sound.webp','hills.webp','coast.webp','knot.webp'];
  function normalizeStudioDraft(input) {
    check(isRecord(input) && ['Light','Dark','Mint','Peach'].includes(input.theme));
    check(['Arial','Verdana','Georgia','Courier New',undefined].includes(input.font));
    const numeric = n => ((typeof n === 'number' || typeof n === 'string') && /^\d{1,2}$/.test(String(n)));
    check(numeric(input.radius) && numeric(input.gap) && Array.isArray(input.blocks));
    const blocks = input.blocks.map(b => {
      check(isRecord(b) && studioTypes.includes(b.type) && typeof b.title === 'string');
      const out = {};
      for (const key of ['type','title','bio','email','word','tools','url','image','status','size','brand']) {
        if (b[key] !== undefined) { check(typeof b[key] === 'string'); out[key] = b[key]; }
      }
      check([undefined,'wide','small','full'].includes(out.size));
      check([undefined,'github','linkedin'].includes(out.brand));
      check(!out.image || bundledImages.includes(out.image) || /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(out.image));
      check(out.type !== 'tools' || typeof out.tools === 'string');
      if (out.url !== undefined) out.url = safeWebURL(out.url);
      return out;
    });
    return {blocks, theme: input.theme, radius: Number(input.radius), gap: Number(input.gap), font: input.font || 'Arial'};
  }
  return { safeWebURL, normalizeClassicDraft, normalizeStudioDraft };
});
