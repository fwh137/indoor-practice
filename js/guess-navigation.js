// 115-only guess paper selection; historical forms unchanged.
(() => {
  'use strict';
  const guessYear = 115;
  // 115 年沒有正式歷屆題；仍使用 MA、MB、MC ID，以保持原有 mock 顯示機制。
  const yearMenu = $('year');
  if (![...yearMenu.options].some(o => o.value === String(guessYear))) {
    const opt = document.createElement('option');
    opt.value = String(guessYear); opt.textContent = '115（猜題）';
    yearMenu.insertBefore(opt, yearMenu.firstChild);
  }
  const formMenu = $('form');
  const originalOptions = [...formMenu.options].map(o => ({value:o.value,text:o.textContent}));
  function setFormOptions(isGuess) {
    const desired = isGuess ? ['MA','MB','MC'] : originalOptions.map(o=>o.value);
    const current = [...formMenu.options].map(o=>o.value);
    if (desired.join('|') === current.join('|')) return;
    formMenu.replaceChildren();
    for (const value of desired) {
      const o = document.createElement('option');
      o.value = value;
      o.textContent = isGuess ? `猜題 ${value.slice(1)} 卷｜AI 模擬` :
        originalOptions.find(old=>old.value===value).text;
      formMenu.append(o);
    }
  }
  const originalLabel = formLabel;
  formLabel = function(f) {
    return Number(year) === guessYear && f.startsWith('M') ? '猜題 ' + f.slice(1) : originalLabel(f);
  };
  const originalSwitch = switchTo;
  switchTo = function(y, f, n) {
    const isGuess = Number(y) === guessYear;
    setFormOptions(isGuess);
    let chosen = f;
    if (isGuess && ['A','B','C'].includes(chosen)) chosen = 'M' + chosen;
    if (![...formMenu.options].some(o=>o.value===chosen)) chosen = formMenu.options[0].value;
    if (!IDS.has(`${Number(y)}-${chosen}-${n}`)) return;
    originalSwitch(y, chosen, n);
    if (isGuess) {
      const q = questions.find(q => q.id === key());
      $('mockType').textContent = '115 年猜題・' + q.type;
      $('referenceNote').textContent = '依110～114年歷屆題型整理之AI原創猜題；非115年正式試題、官方預測或標準答案。';
    }
  };

  const subtitle = document.querySelector('header h1 + small');
  if (subtitle) subtitle.textContent = '110–115 年｜33 份試卷・165 大題（真題＋仿真＋115猜題）';
})();
