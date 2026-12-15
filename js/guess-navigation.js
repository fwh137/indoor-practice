// Year/form menu: 107 ABCD, 108–109 ABC, 110–114 ABC + mock, 115 six mock forms.
(() => {
  'use strict';
  const yearMenu = $('year'), formMenu = $('form');
  const yearLabels = {115:'115（猜題／仿學科）'};
  for (const y of [109,108,107,115]) {
    if ([...yearMenu.options].some(o=>o.value===String(y))) continue;
    const o=document.createElement('option');o.value=String(y);o.textContent=yearLabels[y]||String(y);
    if(y===115)yearMenu.insertBefore(o,yearMenu.firstChild);else yearMenu.append(o);
  }
  const originalOptions=[...formMenu.options].map(o=>({value:o.value,text:o.textContent}));
  function formOptions(y) {
    if (y===115) return ['MA','MB','MC','MSA','MSB','MSC'].map(value=>({value,text:`${value.startsWith('MS')?'仿學科 '+value.slice(2):'猜題 '+value.slice(1)} 卷｜AI 模擬`}));
    if (y<=109) return [...originalOptions.filter(o=>['A','B','C'].includes(o.value)),...(y===107?[{value:'D',text:'下午 D 卷'}]:[])];
    return originalOptions;
  }
  function setFormOptions(y) {
    const desired=formOptions(y), current=[...formMenu.options].map(o=>({value:o.value,text:o.textContent}));
    if (desired.length===current.length&&desired.every((o,i)=>o.value===current[i].value&&o.text===current[i].text)) return;
    formMenu.replaceChildren();
    for(const {value,text} of desired){const o=document.createElement('option');o.value=value;o.textContent=text;formMenu.append(o);}
  }
  const originalLabel=formLabel;
  formLabel=function(f){
    if(Number(year)===115&&f.startsWith('M'))return f.startsWith('MS')?'仿學科 '+f.slice(2):'猜題 '+f.slice(1);
    return originalLabel(f);
  };
  const originalSwitch=switchTo;
  switchTo=function(y,f,n){
    y=Number(y);if(![107,108,109,110,111,112,113,114,115].includes(y))return;
    const desired=formOptions(y);
    let chosen=f;
    if(y===115&&['A','B','C'].includes(chosen))chosen='M'+chosen;
    if(y!==115&&['MSA','MSB','MSC'].includes(chosen))chosen='M'+chosen.slice(2);
    if(y<=109&&/^M[ABC]$/.test(chosen))chosen=chosen.slice(1);
    if(!desired.some(o=>o.value===chosen))chosen=desired[0].value;
    if(!IDS.has(`${y}-${chosen}-${n}`))return;
    setFormOptions(y);originalSwitch(y,chosen,n);
    if(y===115){
      const q=questions.find(q=>q.id===key()),academic=chosen.startsWith('MS');
      $('mockType').textContent=(academic?'115 年仿學科・':'115 年猜題・')+q.type;
      $('referenceNote').textContent=academic?'依12600乙級公開學科題庫考點改寫為AI原創術科練習；非115年官方試題或標準答案。各題來源見下方 AI 作答稿。':'依110～114年歷屆題型整理之AI原創猜題；非115年正式試題、官方預測或標準答案。';
    }else if(y<=109){
      $('referenceNote').textContent='本題為公開歷屆原題（PDF裁切）。AI 作答稿供複習、非官方標準答案；歷年法規與施工規範可能變動，請核對現行官方規定。';
    }
  };
  const subtitle=document.querySelector('header h1 + small');
  if(subtitle)subtitle.textContent='107–115 年｜46 份試卷・230 大題（真題＋仿真＋115猜題／仿學科）';
})();
