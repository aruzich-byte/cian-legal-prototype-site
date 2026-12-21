// Общие функции для выдачи и карточки
(function () {
  const pl = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
  const num = (n) => Math.round(n).toLocaleString('ru-RU');
  const area = (n) => `${String(n).replace('.', ',')} м²`;
  const roomsShort = (x) => (x.rooms ? `${x.rooms}-комн.` : 'Студия');
  const roomsWord = (x) => (x.rooms ? `${x.rooms}-комнатная ${x.isApartments ? 'апартаменты' : 'квартира'}` : x.isApartments ? 'апарт-студия' : 'студия');
  const lc = (s) => s[0].toLowerCase() + s.slice(1);

  // Описание объявления — собрано из параметров, по нему работает «Поиск по описанию»
  function describe(x) {
    if (x.description) return x.description.replace(/\n?(Код пользователя|Номер в базе):[^\n]*/g, '').trim();
    const g = x.legal, p = [];
    p.push(`Продаётся ${roomsWord(x)} ${area(x.area)} на ${x.floor} этаже ${x.floorsTotal}-этажного ${lc(x.material).replace(/ый$/, 'ого')} дома ${x.buildYear} года.`);
    if (g.low) p.push('Продаю срочно, цена ниже рынка.');
    p.push(x.repair === 'Без ремонта' ? 'Квартира без ремонта, можно сделать под себя.' : `${x.repair} ремонт, ${x.repairPhoto === 'good' ? 'всё в хорошем состоянии' : 'требует освежить'}.`);
    p.push(`Кухня ${area(x.kitchen)}${x.kitchenLiving ? ', объединена с гостиной' : ''}. ${x.bathroom === 'Несколько' ? 'Два санузла' : 'Санузел ' + lc(x.bathroom)}.${x.balcony ? ` Есть ${lc(x.balcony)}.` : ''}`);
    p.push(`Окна ${lc(x.view)}. Потолки ${String(x.ceiling).replace('.', ',')} м.`);
    p.push(`До метро «${x.metro}» ${x.metroMin} минут ${x.metroTransport === 'walk' ? 'пешком' : 'на транспорте'}.`);
    if (g.sale === 'free') p.push('Свободная продажа, документы готовы к сделке.');
    if (g.sale === 'alt') p.push('Альтернативная продажа: подбираем встречный вариант.');
    if (g.mort === true) p.push('Подходит под ипотеку.');
    if (x.isByHomeowner) p.push('Продаю сам, без посредников.');
    return p.join(' ');
  }
  window.U = { pl, num, area, roomsShort, roomsWord, describe };
})();
