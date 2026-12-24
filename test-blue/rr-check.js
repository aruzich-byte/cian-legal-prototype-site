// Сверка площади и этажа из объявления с Росреестром в «Общей информации» (23.12, по просьбе Кати; с 24.12 во всех трёх прототипах).
// rrCheck(x, rr, src): x — объявление, rr — данные Росреестра (legal.js, registry), src — дата выписки. Без src пометок нет.
window.rrCheck = function (x, rr, src) {
  const LIMIT = 5; // до 5 м² включительно — небольшая разница
  const area = (n) => `${String(n).replace('.', ',')} м²`;
  document.querySelectorAll('#rrsheet,[data-module="general-info"] .rr').forEach((e) => e.remove());
  if (!src) return; // нет данных Росреестра — сверять не с чем
  // Значок везде «i», смысл несёт цвет: совпало — голубая (InfoButton дизайн-системы), расходится — активная синяя
  // (InformationCircle из библиотеки Icons). Разница до 5 м² и больше различается только текстом шторки.
  const svg = (d) => `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${d}</svg>`;
  const SOFT = svg('<circle cx="8" cy="8" r="8" fill="#e4f1ff"/><path d="M9 5a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM7 7h2v5H7z"/>');
  const ACTIVE = svg('<path d="M0 8C0 3.6 3.6 0 8 0C12.4 0 16 3.6 16 8C16 12.4 12.4 16 8 16C3.6 16 0 12.4 0 8ZM9 5C9 5.55228 8.55229 6 8 6C7.44772 6 7 5.55228 7 5C7 4.44772 7.44772 4 8 4C8.55229 4 9 4.44772 9 5ZM7 12L7 7H9L9 12H7Z" fill-rule="evenodd" clip-rule="evenodd"/>');
  const real = rr.area, d = Math.round(Math.abs(x.area - real) * 100) / 100;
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
    b.innerHTML = `<span class="rr-s">${c.kind === 'same' ? SOFT : ACTIVE}</span>`;
    b.onclick = () => open(c);
    p.classList.add('rr-v'); p.append(b);
  });
};
if (window.CUR) window.rrCheck(window.CUR, window.Legal.registry(window.CUR), window.CUR_LEGAL.src);
