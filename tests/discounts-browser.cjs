const { chromium } = require('/usr/local/lib/node_modules/playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/local/bin/chromium', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const select = async (id, name) => {
      await page.locator('#' + id).click();
      await page.getByRole('option', { name, exact: true }).click();
    };
    const total = async expected => {
      await page.waitForFunction(value =>
        document.querySelector('[data-testid="total"]')?.textContent.replace(/\\s/g, '') === value + '₽', expected);
    };
    const openCalculator = async title => {
      const home = page.getByRole('button', { name: 'На главный экран', exact: true });
      if (await home.isVisible()) await home.click();
      const names = { 'Продажа': 'Расчёт комиссии при продаже', 'Покупка': 'Расчёт комиссии при покупке' };
      await page.getByRole('button', { name: names[title], exact: true }).click();
    };

    await page.goto('http://127.0.0.1:3000');
    await openCalculator('Продажа');
    await page.locator('#price').fill('5000000');
    await total('140000');

    const options = await page.getByRole('option').allTextContents();
    assert(options.some(value => value.includes('Ветеранам ВОВ - 3%')));
    assert(options.some(value => value.includes('Повторное обращение: 3-4 объекта в одном городе - 3%')));
    assert(options.some(value => value.includes('Повторное обращение: от 5 объектов в одном городе - 5%')));
    assert(!options.some(value => value.includes('По сертификатам переселенцев')));
    assert(!options.some(value => value.includes('встречную сделку')));
    assert(!options.some(value => value.includes('вторичного жилья')));

    await select('discount', 'Ветеранам ВОВ - 3%');
    await total('135800');
    assert((await page.getByTestId('discount-details').innerText()).includes('удостоверения ветерана ВОВ'));
    assert((await page.getByTestId('discount-applied').innerText()).includes('3%'));

    await select('discount', 'Повторное обращение: от 5 объектов в одном городе - 5%');
    await total('133000');
    const repeatDetails = await page.getByTestId('discount-details').innerText();
    assert(repeatDetails.includes('в течение года'));
    assert(repeatDetails.includes('в одном городе'));
    assert(repeatDetails.includes('братьям'));

    await openCalculator('Покупка');
    await page.locator('#price').fill('5000000');
    await select('discount', 'По сертификатам переселенцев из ДНР, ЛНР и Херсонской области - 10%');
    await total('66600');
    const certificateDetails = await page.getByTestId('discount-details').innerText();
    assert(certificateDetails.includes('Только для клиентов-покупателей'));
    assert(certificateDetails.includes('не суммируются'));

    await openCalculator('Продажа');
    await page.locator('#discount').click();
    assert.equal(await page.getByRole('option').filter({ hasText: 'По сертификатам переселенцев' }).count(), 0);
    await page.keyboard.press('Escape');

    for (const width of [320, 375, 414, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Горизонтальное переполнение при ширине ' + width);
    }
    assert.deepEqual(errors, []);
    console.log('Проверены новые скидки продажи и покупки, ограничения сертификата, расчёт сумм, ошибки браузера и мобильная вёрстка.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
