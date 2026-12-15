// 115-only guess / academic-inspired paper selection; historical forms unchanged.
(() => {
  'use strict';
  const guessYear = 115;
  // 舊猜題 ID 不變；新增 MSA、MSB、MSC 仿學科卷，保持 mock 顯示與儲存相容。
  const yearMenu = $('year');
  if (![...yearMenu.options].some(o => o.value === String(guessYear))) {
    const opt = document.createElement('option');
    opt.value = String(guessYear); opt.textContent = '115（猜題／仿學科）';
    yearMenu.insertBefore(opt, yearMenu.firstChild);
  }
  const formMenu = $('form');
  const originalOptions = [...formMenu.options].map(o => ({value:o.value,text:o.textContent}));
  function setFormOptions(isGuess) {
    const desired = isGuess ? ['MA','MB','MC','MSA','MSB','MSC'] : originalOptions.map(o=>o.value);
    const current = [...formMenu.options].map(o=>o.value);
    if (desired.join('|') === current.join('|')) return;
    formMenu.replaceChildren();
    for (const value of desired) {
      const o = document.createElement('option');
      o.value = value;
      o.textContent = isGuess ? `${value.startsWith('MS') ? '仿學科 '+value.slice(2) : '猜題 '+value.slice(1)} 卷｜AI 模擬` :
        originalOptions.find(old=>old.value===value).text;
      formMenu.append(o);
    }
  }
  const originalLabel = formLabel;
  formLabel = function(f) {
    return Number(year) === guessYear && f.startsWith('M') ? (f.startsWith('MS') ? '仿學科 '+f.slice(2) : '猜題 '+f.slice(1)) : originalLabel(f);
  };
  const originalSwitch = switchTo;
  switchTo = function(y, f, n) {
    const isGuess = Number(y) === guessYear;
    setFormOptions(isGuess);
    let chosen = f;
    if (isGuess && ['A','B','C'].includes(chosen)) chosen = 'M' + chosen;
    if (!isGuess && ['MSA','MSB','MSC'].includes(chosen)) chosen = 'M' + chosen.slice(2);
    if (![...formMenu.options].some(o=>o.value===chosen)) chosen = formMenu.options[0].value;
    if (!IDS.has(`${Number(y)}-${chosen}-${n}`)) return;
    originalSwitch(y, chosen, n);
    if (isGuess) {
      const q = questions.find(q => q.id === key());
      const academic = chosen.startsWith('MS');
      $('mockType').textContent = (academic ? '115 年仿學科・' : '115 年猜題・') + q.type;
      $('referenceNote').textContent = academic ? '依12600乙級公開學科題庫考點改寫為AI原創術科練習；非115年官方試題或標準答案。各題來源見下方 AI 作答稿。' : '依110～114年歷屆題型整理之AI原創猜題；非115年正式試題、官方預測或標準答案。';
    }
  };

  const subtitle = document.querySelector('header h1 + small');
  if (subtitle) subtitle.textContent = '110–115 年｜36 份試卷・180 大題（真題＋仿真＋115猜題／仿學科）';
})();
