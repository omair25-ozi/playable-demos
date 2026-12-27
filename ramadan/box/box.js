// the box for other websites: #c=Town (or Town, Country) &k=night|green|paper &z=bar &s=8|9 first day in February &f= minutes earlier &m= minutes later &p= shows day p as an example
(function () {
  const $ = (i) => document.getElementById(i), q = new URLSearchParams(location.hash.slice(1)), num = (k, a, b) => { const v = parseInt(q.get(k), 10); return v >= a && v <= b ? v : 0; };
  const want = (q.get('c') || 'London').trim().toLowerCase(), C = CITIES.find((c) => (c[0] + ', ' + c[1]).toLowerCase() === want) || CITIES.find((c) => c[0].toLowerCase() === want);
  document.body.className = [{ green: 'green', paper: 'paper' }[q.get('k')] || '', q.get('z') === 'bar' ? 'bar' : ''].join(' ').trim();
  if (!C) { $('h').textContent = 'Ramadan 2027'; $('c').hidden = true; $('w').textContent = 'Find the times of your town'; $('n').textContent = 'Suhoor and iftar in ' + CITIES.length + ' towns'; $('a').href = '../cities/'; document.body.dataset.ok = 'no town'; return; }
  const [name, land, lat, lng, tz, method, hanafi, first] = C, town = name.replace(/ (Ontario|BC|Nova Scotia)$/, ''), desi = ['India', 'Pakistan', 'Bangladesh', 'Sri Lanka', 'Nepal'].includes(land), R = desi ? 'Ramzan' : 'Ramadan', S = desi ? 'Sehri' : 'Suhoor';
  const day1 = num('s', 8, 9) || first, start = '2027-02-0' + day1, M = PT.month({ lat, lng, tz, method, hanafi, adjust: { fajr: -num('f', 1, 20), maghrib: num('m', 1, 20) } }, start, 30), DAY = 864e5, T0 = Date.parse(start);
  const slug = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  $('a').href = '../' + slug + '/'; document.title = R + ' times, ' + town;
  const head = (a, b) => { $('h').innerHTML = ''; $('h').append(a, Object.assign(document.createElement('span'), { id: 't', textContent: b })); };
  const time = (el, h, pm) => { el.textContent = PT.hm(h); el.append(Object.assign(document.createElement('i'), { textContent: pm ? ' pm' : ' am' })); };
  const span = (m) => (m > 59 ? Math.floor(m / 60) + ' h ' : '') + (m % 60) + ' min';
  function draw() {
    const u = new Date(), off = PT.offset(tz, u.getUTCFullYear(), u.getUTCMonth() + 1, u.getUTCDate()); let l = new Date(Date.now() + off * 36e5); const p = num('p', 1, 30); if (p) l = new Date(T0 + (p - 1) * DAY + 15 * 36e5);
    const i = Math.floor((Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), l.getUTCDate()) - T0) / DAY), now = l.getUTCHours() * 60 + l.getUTCMinutes(); $('c').hidden = i > 29; $('ls').textContent = i < 0 ? 'First ' + S.toLowerCase() + ' ends' : S + ' ends'; $('li').textContent = i < 0 ? 'First iftar' : 'Iftar'; $('n').firstChild.hidden = i > 29; $('n').lastChild.textContent = i > 29 ? 'open' : 'whole month';
    if (i < 0) { time($('vs'), M[0].t.fajr); time($('vi'), M[0].t.maghrib, 1); head(R + ' 2027', town); $('w').textContent = (i === -1 ? 'Expected tomorrow' : 'Expected in ' + -i + ' days') + ', ' + ['Mon', 'Tue'][day1 - 8] + ' ' + day1 + ' Feb'; }
    else if (i < 30) {
      const t = M[i].t, f = PT.mins(t.fajr), m = PT.mins(t.maghrib); time($('vs'), t.fajr); time($('vi'), t.maghrib, 1); head(R + ' ' + (i + 1), town);
      $('w').textContent = now < f ? S + ' ends in ' + span(f - now) : now < m ? 'Iftar in ' + span(m - now) : i === 29 ? 'Eid is tomorrow' : i === 28 ? 'Eid tomorrow? Look for the new moon' : 'Tomorrow ' + S.toLowerCase() + ' ends ' + PT.hm(M[i + 1].t.fajr) + ' am';
      if (i === 29 && now >= f && now < m) $('w').textContent += ', if it is not Eid';
    } else if (i < 35) { head('Eid Mubarak', town); $('w').textContent = 'May your fasts be accepted'; }
    else { const n = Math.round((Date.UTC(2028, 0, 28) - (T0 + i * DAY)) / DAY); head(R + ' 2028', town); $('w').textContent = n > 0 ? 'Expected about 28 January 2028, in ' + n + ' days' : 'Ask your mosque for this year’s times'; }
    document.body.dataset.ok = i;
  }
  draw(); setInterval(draw, 20000);
})();
