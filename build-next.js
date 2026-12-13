// Finds one preview image per page (its hero) and uses it in two places:
//  1. previews.json: page path -> small image, read by footer.js for the
//     hover preview in the Work archive.
//  2. The "next" link at the end of each case page gets a wide image of the
//     following project, written as static HTML between <!--next:start-->
//     and <!--next:end-->, so it works without JavaScript.
// Run after adding a case page, changing a hero image or the prev/next
// order: node build-next.js
const fs = require('fs');
const dir = process.argv[2] || __dirname;
const exists = p => p && p.startsWith('/') && fs.existsSync(dir + decodeURI(p.split('?')[0]));

// Returns { src, srcset } for a page, or null.
function preview(html) {
  const hero = (html.match(/<div class="cs-media-full[^"]*"[^>]*>([\s\S]*?)<\/div>/) || [])[1] || '';
  const pic = hero.match(/<picture>([\s\S]*?)<\/picture>/);
  if (pic) {
    const img = (pic[1].match(/<img[^>]*\ssrc="([^"]+)"/) || [])[1];
    const set = ((pic[1].match(/<source[^>]*srcset="([^"]+)"/) || [])[1] || '')
      .split(',').map(s => s.trim()).filter(s => /\s(640|1280)w$/.test(s) && exists(s.split(/\s+/)[0]));
    if (exists(img)) return { src: img, srcset: set.join(', ') };
  }
  const candidates = [
    (hero.match(/<img[^>]*\ssrc="([^"]+)"/) || [])[1],
    (hero.match(/<video[^>]*\sposter="([^"]+)"/) || [])[1],
    ((html.match(/<meta property="og:image" content="([^"]+)"/) || [])[1] || '').replace(/^https?:\/\/(www\.)?frederikfrede\.com/, ''),
    (html.match(/<main[\s\S]*?<img[^>]*\ssrc="(\/assets\/[^"]+)"/) || [])[1],
  ];
  const src = candidates.find(exists);
  return src ? { src, srcset: '' } : null;
}

const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));
const pages = {};
for (const f of files) pages['/' + f] = fs.readFileSync(`${dir}/${f}`, 'utf8');

const previews = {};
for (const [path, html] of Object.entries(pages)) {
  const p = preview(html);
  if (p) previews[path] = p;
}

// 1. previews.json: the smallest usable file per page
const small = {};
for (const [path, p] of Object.entries(previews)) {
  const s640 = p.srcset.split(',').map(s => s.trim()).find(s => /\s640w$/.test(s));
  small[path] = s640 ? s640.split(/\s+/)[0] : p.src;
}
fs.writeFileSync(`${dir}/previews.json`, JSON.stringify(small, null, 0) + '\n');

// 2. next-project image inside the "next" link
const esc = v => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
let count = 0, missing = [];
for (const [path, before] of Object.entries(pages)) {
  const html = before.replace(
    /(<a class="cs-nav-item next" href="([^"]+)">)([\s\S]*?)(\s*<\/a>)/,
    (all, open, href, inner, close) => {
      inner = inner.replace(/\s*<!--next:start-->[\s\S]*?<!--next:end-->/, '');
      const p = previews[href];
      if (!p) { missing.push(`${path} -> ${href}`); return open + inner + close; }
      const srcset = p.srcset ? ` srcset="${esc(p.srcset)}" sizes="100vw"` : '';
      const media = `<!--next:start--><span class="cs-nav-media"><img src="${esc(p.src)}"${srcset} alt="" loading="lazy" decoding="async"></span><!--next:end-->`;
      return `${open}${inner}\n    ${media}${close}`;
    }
  );
  if (html !== before) { fs.writeFileSync(dir + path, html); count++; }
}
console.log('previews:', Object.keys(small).length, 'of', files.length, 'pages');
console.log('pages updated:', count);
if (missing.length) console.log('next link without an image:\n  ' + missing.join('\n  '));
