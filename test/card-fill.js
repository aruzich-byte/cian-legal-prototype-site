// Наполняет карточку (вёрстка из мобильного прототипа КО) данными объекта ?id=…
// Запускается до основного скрипта прототипа: тот рендерит блок «Юридическая чистота» из window.CUR_LEGAL.
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { pl, num, area, describe } = window.U;
  const id = new URLSearchParams(location.search).get('id');
  const ALL = window.LISTINGS;
  const x = ALL.find((l) => l.id === id) || ALL[0];
  window.CUR = x;
  window.CUR_LEGAL = { name: 'Объект', ...window.Legal.build(x) };
  const addr = `р-н ${x.district}, ${x.street}, ${x.house}, Санкт-Петербург`;
  window.CUR_ADDR = `Санкт-Петербург, ${x.street}, ${x.house}`;
  const roomsT = x.rooms ? `${x.rooms}-комн` : 'Студия';
  const kind = x.isApartments ? 'апартаменты' : 'квартира';
  const isOwner = x.sellerRole === 'Собственник';
  const role = isOwner ? 'Собственник' : x.sellerRole === 'Агентство' ? 'Агентство недвижимости' : 'Агент';
  document.title = `${x.rooms ? x.rooms + '-комн. ' + (x.isApartments ? 'апартаменты' : 'квартира') : 'Студия'}, ${area(x.area)} · ${x.street}`;

  // Аватар продавца: инициалы, фото агента из макета здесь не подходит
  const ini = x.seller.replace(/[«»]/g, '').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const ava = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" rx="48" fill="#e6f0ff"/><text x="48" y="58" font-family="-apple-system,Arial" font-size="34" font-weight="600" fill="#0661ec" text-anchor="middle">${ini}</text></svg>`);
  $$('img.ava').forEach((i) => (i.src = ava));

  // Галерея
  $('#gal').innerHTML = x.photos.map((p, i) => `<div class="slide"><img src="${p}" alt="Фото ${i + 1}"${i ? ' loading="lazy"' : ''}></div>`).join('');
  $('.cnt').innerHTML = `<span id="cur">1</span> из ${x.photos.length}`;
  if (!x.hasLayout) $('.galw .plan').remove();
  // Значок продавца
  const bdg = $('[data-module="badges"]');
  // Значок «Простая сделка» под фото — как на выдаче, только у простых сделок
  const simple = window.Legal.build(x).kind === 'simple';
  if (!x.superAgent) bdg.innerHTML = '';
  if (simple) bdg.insertAdjacentHTML('afterbegin', '<span class="badge">Простая сделка</span>');
  let typOn = false; try { typOn = sessionStorage.getItem('legalTestTypical') === '1' } catch (e) {}
  if (typOn && window.Legal.build(x).kind === 'typical') bdg.insertAdjacentHTML('afterbegin', '<span class="badge b">Типовая сделка</span>');
  if (!bdg.children.length) bdg.remove();
  // Цена
  const pr = $('[data-module="price"]');
  const ttl = pr.querySelector('p');
  if (x.title) ttl.textContent = x.title; else ttl.remove();
  pr.querySelector('.pr span').textContent = num(x.price) + ' ₽';
  pr.querySelector('.t2').textContent = num(Math.round(x.price / x.area)) + ' ₽/м²';
  $('#bid').placeholder = `Например, ${num(Math.round(x.price * 0.97 / 10000) * 10000)} ₽`;
  // Факты
  const f = $$('[data-module="offer-facts"] > div');
  f[0].innerHTML = `<b>${roomsT}</b><span>${kind}</span>`;
  f[1].innerHTML = `<b>${area(x.area)}</b><span>общая пл</span>`;
  f[2].innerHTML = `<b>${area(x.kitchen)}</b><span>кухня</span>`;
  f[3].innerHTML = `<b>${x.floor} из ${x.floorsTotal}</b><span>этаж</span>`;
  // Ипотека: 80% кредита на 30 лет под 5,5%
  const loan = x.price * 0.8, r = 0.055 / 12, n = 360, pay = (loan * r) / (1 - Math.pow(1 + r, -n));
  $('#tomort b').textContent = `Ипотека от ${num(Math.round(pay / 1000) * 1000)} ₽/мес`;
  // Расположение
  const loc = $('[data-module="location"]');
  loc.querySelector('.lnk').remove();
  const ap = loc.querySelector('.addr'); ap.firstChild.textContent = addr;
  const routes = $$('.route', loc);
  const color = '#' + (x.metroColor || '6f7888');
  routes[0].querySelector('svg').setAttribute('fill', color);
  routes[0].childNodes[1].textContent = x.metro;
  routes[0].querySelector('.t').lastChild.textContent = `${x.metroMin} мин`;
  routes.slice(x.metro ? 1 : 0).forEach((e) => e.remove());
  // Важно знать: собственники и обременения подставит блок, остальное — из объявления
  const hl = $$('[data-module="highlights"] .hl > div');
  hl[2].querySelector('p').textContent = x.material;
  hl[3].querySelector('p').textContent = `${x.buildYear} год постройки`;
  if (x.balcony) hl[4].querySelector('p').textContent = `1 ${x.balcony.toLowerCase()}`; else hl[4].remove();
  hl[5].querySelector('p').textContent = `Окна ${x.view.toLowerCase()}`;
  // Ледокол
  const ice = $('[data-module="icebreaker"]');
  ice.querySelector('.ice > p').textContent = isOwner ? 'Обсудите условия с собственником' : 'Обсудите условия с продавцом';
  ice.querySelector('.sell p').textContent = x.seller;
  const rate = ice.querySelector('.rate'); if (isOwner) rate.remove();
  const st = ice.querySelector('.s14'); st.innerHTML = 'Начните чат, пока продавец <span style="color:#2d960c">в сети</span>';
  // Мета
  const days = x.addedDaysAgo;
  const meta = $$('[data-module="meta"] p');
  meta[0].textContent = days === 0 ? 'Обновлено: сегодня в 09:09' : days === 1 ? 'Обновлено: вчера в 18:40' : `Обновлено: ${days} ${pl(days, 'день', 'дня', 'дней')} назад`;
  const views = 300 + ((+x.id) % 4700);
  meta[1].textContent = `${num(views)} ${pl(views, 'просмотр', 'просмотра', 'просмотров')}, ${12 + (+x.id % 140)} за сегодня`;
  meta[2].remove();
  // Описание
  $('#desc').textContent = describe(x);
  // Общая информация
  const setRow = (sec, label, val) => { const row = $$(`[data-module="${sec}"] .row`).find((r) => r.firstElementChild.textContent === label); if (!row) return; if (val == null) row.remove(); else row.lastElementChild.firstChild.textContent = val; };
  setRow('general-info', 'Общая площадь', area(x.area));
  setRow('general-info', 'Площадь комнат', area(x.living));
  setRow('general-info', 'Высота потолков', String(x.ceiling).replace('.', ',') + ' м');
  setRow('general-info', 'Балкон/лоджия', x.balcony ? `1 ${x.balcony.toLowerCase()}` : null);
  setRow('general-info', 'Продается с мебелью', x.repair === 'Без ремонта' ? 'Нет' : 'Да');
  setRow('general-info', 'Ремонт', { 'Косметический': 'Косметический', 'Евроремонт': 'Евро', 'Дизайнерский': 'Дизайнерский', 'Без ремонта': 'Без ремонта' }[x.repair]);
  setRow('general-info', 'Вид из окна', x.view);
  setRow('general-info', 'Санузел', x.bathroom === 'Несколько' ? '2' : x.bathroom === 'Совмещённый' ? '1 совм.' : '1 разд.');
  setRow('general-info', 'Жилая площадь', area(x.living));
  setRow('general-info', 'Кухня', area(x.kitchen));
  setRow('general-info', 'Этаж', `${x.floor} из ${x.floorsTotal}`);
  setRow('general-info', 'Стоимость за кв.м.', num(Math.round(x.price / x.area)) + ' ₽/м²');
  // О доме
  setRow('house-info', 'Год постройки', String(x.buildYear));
  setRow('house-info', 'Тип дома', x.material);
  setRow('house-info', 'Этажей в доме', String(x.floorsTotal));
  setRow('house-info', 'Лифт', x.lift === 'Нет' ? 'Нет' : x.lift === 'Обычный' ? '1 пасс.' : '1 пасс. 1 груз.');
  setRow('house-info', 'Парковка', x.parking);
  setRow('house-info', 'О подъезде', x.ramp ? 'Есть пандус' : 'Домофон');
  setRow('house-info', 'Индекс тепла', null);
  // Доступная среда
  const acc = $('[data-module="accessibility"]');
  if (!x.ramp && !x.wheelchair) acc.remove();
  else { const it = $$('.irow', acc); it.forEach((e, i) => { if (i >= (x.wheelchair ? 5 : 3)) e.remove(); }); }
  // Оценка
  const vb = $$('[data-module="valuation"] .val b span');
  vb[0].textContent = num(x.estimate) + ' ₽'; vb[1].textContent = num(x.price) + ' ₽';
  // Калькулятор
  $('#c-price').value = num(x.price); $('#c-first').value = num(Math.round(x.price / 2));
  // Контакты
  const cont = $('[data-module="contacts"]');
  $$('.sell p', cont)[1].textContent = x.seller;
  const cr = cont.querySelector('.rate'), cb = cont.querySelector('.badge');
  if (isOwner) cr.remove();
  if (!x.superAgent) cb.remove();
  $$('.sell p', cont)[0].textContent = isOwner ? 'Объект продаёт собственник' : 'Объект продаёт';
  // Чат и шторка контактов
  $('.chd b').textContent = x.seller;
  const mln = x.price >= 1e6 ? String(Math.round(x.price / 1e5) / 10).replace('.', ',') + '\u00a0млн\u00a0₽' : num(x.price) + '\u00a0₽';
  $('.cad b').textContent = `${x.rooms ? x.rooms + '-комн. ' + (x.isApartments ? 'апарт.' : 'кв.') : 'Студия'} · ${mln} · ${area(x.area)}`;
  const rt = document.querySelector('.route');
  if (x.metro && rt) {
    const w = rt.querySelector('.t svg');
    $('.cad .cm').innerHTML = rt.querySelector('svg').outerHTML + `<span>${x.metro}</span>` + (w ? w.outerHTML.replace('<svg', '<svg class="w"') : '') + `<span>${x.metroMin}\u00a0мин</span>`;
  } else $('.cad .cm').textContent = x.street;
  $('#sheet h2').textContent = x.seller;
  $('#sheet .t2').textContent = role + (x.superAgent ? ' · суперагент' : '') + ' · в сети';
  $('#chimg').src = x.photos[0]; $('#chava').src = ava;
  // Похожие объявления — соседние объекты из выдачи, по ним можно перейти
  let ids = []; try { ids = JSON.parse(sessionStorage.getItem('legalTestIds') || '[]'); } catch (e) {}
  const pool = (ids.length ? ids.map((i) => ALL.find((l) => l.id === i)).filter(Boolean) : ALL.filter((l) => l.rooms === 2 && l.price <= 15e6)).filter((l) => l.id !== x.id);
  const k = Math.max(0, pool.findIndex((l) => ALL.indexOf(l) > ALL.indexOf(x)));
  const sim = [...pool.slice(k), ...pool.slice(0, k)].slice(0, 4);
  const sn = $$('.snips .snip');
  sn.forEach((b, i) => {
    const s = sim[i]; if (!s) { b.remove(); return; }
    b.removeAttribute('data-toast');
    b.querySelector('img').src = s.photos[0];
    b.querySelector('b span').textContent = num(s.price) + ' ₽';
    b.children[2].textContent = `${s.rooms ? s.rooms + '-комн. кв.' : 'Студия'} ・ ${String(s.area).replace('.', ',')} м²`;
    b.querySelector('.m').lastChild.textContent = `${s.metroMin} мин`;
    b.onclick = () => location.replace('card.html?id=' + s.id);
  });
  // Назад — к выдаче (если открыт полный список или чат, их закрывает основной скрипт)
  const back = $('.hdr .ib[aria-label="Назад"]'); back.removeAttribute('data-toast');
  back.addEventListener('click', (e) => {
    if ($('#lsheet').classList.contains('on') || $('#chat').classList.contains('on')) { if ($('#chat').classList.contains('on')) $('#chat').classList.remove('on'); return; }
    location.href = 'search.html#results';
  });
})();
