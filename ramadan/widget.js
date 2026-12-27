// the page where people choose their box and copy the line
const $ = (i) => document.getElementById(i), val = (n) => document.querySelector(`[name=${n}]:checked`).value, HOME = /github\.io$/.test(location.host) ? 'https://omair25-ozi.github.io/playable-demos/ramadan/' : new URL('../', location.href).href.replace(/#.*/, '');
const low = (s) => s.trim().toLowerCase(), find = (s) => CITIES.find((c) => low(c[0]) === low(s) || low(c[0] + ', ' + c[1]) === low(s));
const between = (e) => Math.min(20, Math.max(0, Math.floor(+e.value) || 0)), esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
let last = '';
function url(preview) {
  const c = find($('city').value); if (!c) return ''; const h = ['c=' + encodeURIComponent(c[0]).replace(/'/g, '%27')];
  if (val('k') !== 'night') h.push('k=' + val('k')); if (val('z') === 'bar') h.push('z=bar'); if ($('s').value) h.push('s=' + $('s').value); if (between($('fm'))) h.push('f=' + between($('fm'))); if (between($('mm'))) h.push('m=' + between($('mm')));
  if (preview && val('p') !== '0') h.push('p=' + val('p')); return 'box/#' + h.join('&');
}
function frame(src, bar, title) { return `<iframe src="${esc(src)}" title="${esc(title)}" ${bar ? 'width="100%" height="64"' : 'width="300" height="250"'} style="border:0;max-width:100%" loading="lazy"></iframe>`; }
function draw() {
  const c = find($('city').value), bar = val('z') === 'bar'; $('bad').hidden = !!c; $('copy').disabled = !c;
  if (!c) { $('bad').textContent = 'Choose a town from the list. If yours is missing, take the next big one and correct the minutes.'; $('code').value = ''; return; }
  const title = 'Suhoor and iftar times, ' + c[0]; $('code').value = frame(HOME + url(false), bar, title); $('say').textContent = '';
  const now = url(true); if (now !== last) { last = now; $('site').classList.toggle('wide', bar); $('fr').innerHTML = frame('../' + now, bar, title + ', preview').replace(' loading="lazy"', ''); }
}
$('cl').innerHTML = CITIES.map((c) => `<option value="${esc(c[0])}">${esc(c[1])}</option>`).join('');
$('f').addEventListener('input', draw); document.querySelectorAll('[name=p]').forEach((e) => e.addEventListener('input', draw)); $('city').addEventListener('focus', () => $('city').select());
$('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('code').value); $('say').textContent = 'Copied. Now paste it into your page.'; } catch (e) { $('code').focus(); $('code').select(); $('say').textContent = 'The line is marked. Copy it with Ctrl+C, or hold your finger on it.'; } });
const q = new URLSearchParams(location.hash.slice(1)); if (q.get('c') && find(q.get('c'))) $('city').value = find(q.get('c'))[0]; draw();
