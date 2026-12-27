const test = require('node:test');
const assert = require('node:assert/strict');
const {safeWebURL, normalizeClassicDraft, normalizeStudioDraft} = require('../draft-validation.js');

const classic = () => ({
  theme: 'theme-riso', layout: 'split', font: 'font-syne', showAvailable: true, showFooter: false,
  version: 'frontend', profile: {name:'A Designer', role:'Builder', bio:'Hello', location:'India', email:'a@example.com', github:'person', skills:['JavaScript']},
  projects: [{id:'p1', title:'App', description:'A web app', tags:['JS'], stars:2, year:2026, url:'https://example.com/project'}]
});
const studio = () => ({
  theme:'Light', radius:26, gap:18, font:'Arial',
  blocks:[{type:'link', title:'Website', url:'https://example.com'}, {type:'photo', title:'Cover', image:'hills.webp'}]
});

test('HTTP(S) project URLs survive; executable, malformed and credential URLs do not', () => {
  assert.equal(safeWebURL(' https://example.com/a '), 'https://example.com/a');
  assert.equal(safeWebURL('http://localhost:8000'), 'http://localhost:8000/');
  for (const value of ['javascript:alert(1)', 'data:text/html,x', '//example.com', 'https://', 'https://user:password@example.com','file:///tmp/a',null]) assert.equal(safeWebURL(value), '');
});

test('Classic preserves valid draft settings and user-authored text', () => {
  const draft=classic(), result=normalizeClassicDraft(draft);
  assert.deepEqual(result.profile, draft.profile);
  assert.equal(result.theme,draft.theme);
  assert.equal(result.layout,draft.layout);
  assert.equal(result.showFooter,false);
  assert.equal(result.projects[0].url,draft.projects[0].url);
  assert.equal(result.projects[0].stars,2);
});

test('Classic restricts raw rendering fields, generates safe unique IDs, and excludes unknown keys', () => {
  const draft=classic();
  draft.theme='" onmouseover="bad';
  draft.projects[0] = {...draft.projects[0], id:"p');alert(1);//", stars:'<img>', year:'<svg>', url:'javascript:alert(1)', extra:'ignored'};
  draft.projects.push({...draft.projects[0]});
  const result=normalizeClassicDraft(draft);
  assert.equal(result.theme,'theme-neo');
  for (const p of result.projects) {
    assert.match(p.id,/^[A-Za-z0-9_-]+$/);
    assert.equal(p.stars,0);
    assert.equal(p.year,null);
    assert.equal(p.url,'');
    assert.equal(Object.hasOwn(p,'extra'),false);
  }
  assert.notEqual(result.projects[0].id,result.projects[1].id);
});

test('Classic rejects malformed nested structure instead of corrupting an existing draft', () => {
  const draft=classic();
  draft.projects[0].tags = '<img>';
  assert.throws(()=>normalizeClassicDraft(draft));
  assert.throws(()=>normalizeClassicDraft(null));
  assert.throws(()=>normalizeClassicDraft({profile:{skills:[42]},projects:[]}));
});

test('Studio preserves legal URLs, safe bundled images, and supported data images', () => {
  const draft=studio();
  draft.blocks.push({type:'photo',title:'Uploaded image',image:'data:image/png;base64,AAAA'});
  const result=normalizeStudioDraft(draft);
  assert.equal(result.blocks[0].url,'https://example.com/');
  assert.equal(result.blocks[1].image,'hills.webp');
  assert.equal(result.blocks[2].image,draft.blocks[2].image);
});

test('Studio removes unsafe URLs and rejects untrusted structural fields and image sources', () => {
  const draft=studio();
  draft.blocks[0].url='javascript:alert(1)';
  assert.equal(normalizeStudioDraft(draft).blocks[0].url,'');
  draft.blocks[1].image='https://evil.example/a.jpg';
  assert.throws(()=>normalizeStudioDraft(draft));
  assert.throws(()=>normalizeStudioDraft({...studio(),theme:'__proto__'}));
  assert.throws(()=>normalizeStudioDraft({...studio(),radius:'0; bad'}));
  assert.throws(()=>normalizeStudioDraft({...studio(),blocks:[{type:'text" onclick="bad',title:'X'}]}));
});
