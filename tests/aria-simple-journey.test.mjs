import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,readdirSync,existsSync} from 'node:fs';import {createHash} from 'node:crypto';
const read=f=>readFileSync(f,'utf8'),home=read('index.html'),nav=read('aria-site-nav.js'),flow=read('enterprise-workflow.html');
test('plain task-based routes cover all 28 pages, preserve original videos',()=>{const pages=readdirSync('.').filter(x=>x.endsWith('.html'));const match=nav.match(/const sections=(\{[^\n]+\})/);assert.ok(match);const group=JSON.parse(match[1].replace(/([a-z]+):/g,'"$1":').replaceAll("'",'"'));assert.deepEqual(Object.values(group).flat().sort(),pages.sort());assert.match(home,/class="btn primary" href="enterprise-workflow.html">Start here/);assert.match(home,/id="aria-film-local"/);assert.ok(home.indexOf('aria-film-local')<home.indexOf('id="founder-guide"'));assert.equal(createHash('sha256').update(readFileSync('assets/aria-founder-connect-guide.mp4')).digest('hex'),'7618f4706509450346407483c5fe7e3b43d20834483e6a05b026a31e14471665');for(const p of pages){assert.match(read(p),/aria-site-nav\.js\?v=aria421-founder/);assert.match(read(p),/aria-site-nav\.css\?v=aria421-founder/)}});
test('nontechnical chooser keeps technical internals behind a separate path',()=>{assert.match(flow,/Try a sample team/);assert.match(flow,/Review my AI team/);assert.match(flow,/Test my own agent/);assert.match(flow,/id="ew-connect" hidden/);assert.match(flow,/id="ew-roster-panel" hidden/);assert.match(flow,/id="ew-advanced-scenario"/);assert.match(flow,/Continue to team assessment \(optional\)/);assert.match(nav,/aria-unified-footer/);assert.match(nav,/Advanced tools & research/);assert.match(read('aria-explore.html'),/All examples, technical tools and research/);assert.match(read('agent-access.html'),/shreedha-a2a\.hrtechifyed\.workers\.dev/);assert.doesNotMatch(read('agent-access.html'),/shreedha-consulting\.hrtechifyed\.workers\.dev/)});

test('Home icon comes immediately before Simulation on both navigation bars',()=>{
 assert.ok(nav.includes("const links=[['Home','./'],['Simulation','ai-native-company.html#how-to-simulate']"));
 assert.ok(nav.includes("of [...links.slice(0,5),['More','#aria-all-pages']]"));
 assert.ok(nav.includes("a.setAttribute('aria-label','Home')"));
 assert.ok(nav.includes("simulation:['ai-native-company.html']"));
 assert.ok(nav.includes("brand.href='./'"));
 assert.ok(nav.includes("href.split(/[?#]/)[0]"));
 assert.ok(nav.includes("['home','simulation','assess','network'].includes(section)"));
});
