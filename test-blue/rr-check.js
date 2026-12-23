// Сверка площади и этажа из объявления с Росреестром в «Общей информации» (test-blue, 23.12, по просьбе Кати).
// Запускается после card-fill.js. Данные Росреестра в прототипе условные: в AREA только квартиры с расхождением,
// у остальных площадь совпадает. У 293994919 и 334860445 разница взята из описания продавца (с балконом и без).
(function () {
  const LIMIT = 5; // до 5 м² включительно — небольшая разница
  const AREA = {
    293994919: 15.9, 334860445: 37.8, 337679073: 43.9, 337503012: 23.9, 337597258: 31.4, 337617217: 83.2, 337715130: 53.1,
    337442247: 42.6, 337728312: 19.8, 337067308: 52.7, 336453403: 42.9, 332628634: 54.1, 335518025: 50.3, 336025873: 49.2,
    332322603: 47.9, 336802621: 57.2, 333416086: 33.6,
    300938893: 94.8, 336945308: 101.6, 326004260: 99.5, 315807176: 94.1, 337836119: 45.1, 330742695: 76.2, 331139883: 71.4, 336087978: 64.9,
  };
  const { area } = window.U, x = window.CUR, src = window.CUR_LEGAL.src;
  if (!src) return; // нет данных Росреестра — сверять не с чем
  const svg = (d) => `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${d}</svg>`;
  const DISC = '<circle cx="8" cy="8" r="8"/>', LINE = 'fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  const ICON = {
    // галочка и «i» — SuccessCircle и InformationCircle из Figma-библиотеки Icons
    same: svg('<path d="M0 8C0 3.6 3.6 0 8 0C12.4 0 16 3.6 16 8C16 12.4 12.4 16 8 16C3.6 16 0 12.4 0 8ZM12.7071 5.70711L11.2929 4.29289L7 8.58579L4.70711 6.29289L3.29289 7.70711L7 11.4142L12.7071 5.70711Z" fill-rule="evenodd" clip-rule="evenodd"/>'),
    near: svg(`${DISC}<path d="M4.3 6.7c1.2-1.3 2.4-1.3 3.7-.4s2.5.9 3.7-.4M4.3 10.3c1.2-1.3 2.4-1.3 3.7-.4s2.5.9 3.7-.4" stroke="#0054fd" ${LINE}/>`),
    diff: svg(`${DISC}<path d="M4.5 6.3h7M4.5 9.7h7M9.7 4 6.3 12" stroke="#fff" ${LINE}/>`),
    info: svg('<path d="M0 8C0 3.6 3.6 0 8 0C12.4 0 16 3.6 16 8C16 12.4 12.4 16 8 16C3.6 16 0 12.4 0 8ZM9 5C9 5.55228 8.55229 6 8 6C7.44772 6 7 5.55228 7 5C7 4.44772 7.44772 4 8 4C8.55229 4 9 4.44772 9 5ZM7 12L7 7H9L9 12H7Z" fill-rule="evenodd" clip-rule="evenodd"/>'),
  };
  const real = AREA[x.id] ?? x.area, d = Math.round(Math.abs(x.area - real) * 100) / 100;
  const kind = d === 0 ? 'same' : d <= LIMIT ? 'near' : 'diff';
  const CONTRACT = 'В договоре укажут площадь из Росреестра.';
  const plus = x.balcony === 'Лоджия' ? 'Продавец мог прибавить лоджию: Росреестр её не учитывает.' : 'Продавец мог прибавить балкон: Росреестр его не учитывает.';
  const why = {
    same: 'В договоре укажут эту же площадь',
    near: x.balcony ? `${plus} ${CONTRACT}`
      : `Так бывает, если продавец округлил площадь или квартиру измерили заново. ${CONTRACT}`,
    diff: `${x.balcony ? `${plus} Ещё площадь меняется` : 'Так бывает'} после перепланировки. Уточните у продавца, откуда разница. ${CONTRACT}`,
  }[kind];
  const CHECKS = {
    'Общая площадь': {
      kind, title: { same: 'Площадь совпадает с Росреестром', near: 'Площадь немного отличается', diff: 'Площадь отличается' }[kind],
      rows: [['В объявлении', area(x.area)], ['В Росреестре', area(real)], ...(d ? [['Разница', area(d)]] : [])], why,
    },
    'Этаж': { kind: 'same', title: 'Этаж совпадает с Росреестром', rows: [['В объявлении', String(x.floor)], ['В Росреестре', String(x.floor)]], why: '' },
  };
  const sheet = document.createElement('div');
  sheet.className = 'sheet'; sheet.id = 'rrsheet'; sheet.setAttribute('role', 'dialog');
  document.querySelector('#isheet').after(sheet);
  const close = () => sheet.classList.remove('on');
  const typo = (s) => s.replace(/(^|\s)(в|из|с|у|и|или|не) /gi, '$1$2\u00a0').replace(/(^|\s)(в|из|с|у|и|или|не) /gi, '$1$2\u00a0');
  const open = (c) => {
    sheet.setAttribute('aria-label', c.title);
    sheet.innerHTML = `<div><h2 style="margin:0">${typo(c.title)}</h2><div class="spec">${c.rows.map(([a, b]) => `<div class="row"><p>${typo(a)}</p><p>${b}</p></div>`).join('')}</div>`
      + (c.why ? `<p style="line-height:22px">${typo(c.why)}</p>` : '')
      + `<p class="s14 t2">Данные Росреестра на ${src.replace(' ', '\u00a0')}</p><button class="bigbtn">Понятно</button></div>`;
    sheet.querySelector('.bigbtn').onclick = close;
    sheet.classList.add('on');
  };
  sheet.onclick = (e) => { if (e.target === sheet) close(); };
  document.querySelectorAll('[data-module="general-info"] .row').forEach((row) => {
    const c = CHECKS[row.firstElementChild.textContent]; if (!c) return;
    const p = row.lastElementChild, b = document.createElement('button');
    b.className = `rr rr-${c.kind}`; b.setAttribute('aria-label', `${c.title}. Подробнее`);
    b.innerHTML = `<span class="rr-s">${ICON[c.kind]}</span><span class="rr-i">${ICON.info}</span>`;
    b.onclick = () => open(c);
    p.classList.add('rr-v'); p.append(b);
  });
})();
