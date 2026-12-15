// Existing answer IDs are reused, never copied. Topic mode traverses real exam items only.
(() => {
  'use strict';
  const dialog=$('hfDialog'), list=$('hfList');
  let session=null, moving=false, filtered=[];
  const originalNav=nav, originalSwitch=switchTo, normalPrev=$('prev').onclick, normalNext=$('next').onclick;
  const realIds=new Set(questions.filter(q=>!q.mock).map(q=>q.id));
  const validItem=item=>realIds.has(item[0]);
  const mark=id=>load(id).mark||'';
  const unique=ids=>[...new Set(ids)];
  const shortId=id=>id.replace(/-([1-5])$/,'$1');
  const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;return node;};
  function button(text,fn,cls){const b=el('button',text,cls);b.type='button';b.onclick=fn;return b;}
  function updateMode(){
    $('hfModeBar').hidden=!session;$('qnav').hidden=!!session;$('progress').hidden=!!session;
    if(!session){$('prev').textContent='← 上一題';$('next').textContent='下一題 →';return;}
    const done=session.ids.filter(id=>mark(id)==='done').length;
    $('hfModeTitle').textContent='高頻練習｜'+session.title;
    $('hfModeProgress').textContent=`第 ${session.index+1} / ${session.ids.length} 題・已完成 ${done} 題（沿用歷屆作答紀錄）`;
    $('prev').textContent='← 本組上一題';$('next').textContent='本組下一題 →';
    $('prev').disabled=session.index===0;$('next').disabled=session.index===session.ids.length-1;
  }
  nav=function(){originalNav();updateMode();};
  function endMode(refresh=true){session=null;updateMode();if(refresh&&ready&&doc)originalNav();}
  switchTo=function(y,f,n){
    if(session&&!moving)endMode(false);
    originalSwitch(y,f,n);
  };
  function jump(index){
    if(!session||index<0||index>=session.ids.length)return;
    const id=session.ids[index],q=questions.find(q=>q.id===id);
    if(!q||q.mock){endMode();return;}
    session.index=index;moving=true;
    try{switchTo(q.year,q.form,q.num);}finally{moving=false;}
    updateMode();
  }
  function start(title,ids,from){
    const queue=unique(ids.filter(id=>realIds.has(id)));if(!queue.length)return;
    let index=from?queue.indexOf(from):queue.findIndex(id=>mark(id)!=='done');
    if(index<0)index=0;
    session={title,ids:queue,index};if(dialog.open)dialog.close();
    jump(index);
  }
  $('prev').onclick=()=>session?jump(session.index-1):normalPrev();
  $('next').onclick=()=>session?jump(session.index+1):normalNext();
  $('hfExit').onclick=()=>endMode();
  $('hfReturn').onclick=()=>{endMode();open();};
  function matches(topic,entry,query){
    if(!query)return true;
    const text=[topic.title,topic.note,...entry,shortId(entry[0])].join(' ').toLowerCase().replace(/\s/g,'');
    return text.includes(query);
  }
  function selection(){
    const query=$('hfSearch').value.toLowerCase().trim().replace(/\s/g,'');
    const level=$('hfLevel').value,pending=$('hfPending').checked;
    return highFrequencyTopics.filter(t=>level==='all'||t.level===level)
      .map(t=>({topic:t,items:t.items.filter(i=>matches(t,i,query)&&(!pending||(validItem(i)&&mark(i[0])!=='done')))}))
      .filter(g=>g.items.length)
      .sort((a,b)=>Number(b.topic.level==='high')-Number(a.topic.level==='high')||
        new Set(b.topic.items.map(i=>i[0].split('-')[0])).size-new Set(a.topic.items.map(i=>i[0].split('-')[0])).size);
  }
  function renderIndex(){
    filtered=selection();list.replaceChildren();
    const ids=unique(filtered.flatMap(g=>g.items.filter(validItem).map(i=>i[0])));
    $('hfSummary').textContent=`${filtered.length} 個考點・${ids.length} 道不重複站內真題・已完成 ${ids.filter(id=>mark(id)==='done').length} 題`;
    $('hfStartAll').disabled=!ids.length;
    if(!filtered.length){list.append(el('div','沒有符合條件的題目，請調整搜尋或篩選。','hf-empty'));return;}
    for(const {topic,items} of filtered){
      const inside=items.filter(validItem).map(i=>i[0]);
      const card=el('article',null,'hf-card'),head=el('div',null,'hf-card-head');
      head.append(el('h3',topic.title),el('span',topic.level==='high'?'高相似':'同考點',`hf-pill ${topic.level==='high'?'hf-high':''}`));
      card.append(head,el('p',topic.note,'hf-note'));
      const meta=el('div',null,'hf-card-meta'),years=new Set(topic.items.map(i=>i[0].split('-')[0])).size;
      meta.append(el('small',`涉及 ${years} 個年度・站內完成 ${inside.filter(id=>mark(id)==='done').length}/${inside.length}`,'muted'));
      const startButton=button('練習本組',()=>start(topic.title,inside),'primary');
      startButton.disabled=!inside.length;meta.append(startButton);card.append(meta);
      const rows=el('div',null,'hf-item-list');
      for(const entry of items){
        const [id,label,url]=entry,insideSite=validItem(entry);
        if(!insideSite&&!url)continue;
        const b=insideSite?button(null,()=>start(topic.title,inside,id),'hf-item'):el('a',null,'hf-item');
        if(!insideSite){b.href=url;b.target='_blank';b.rel='noopener noreferrer';}
        const state=insideSite?mark(id):'external';
        b.append(el('span',shortId(id),'hf-id'),el('span',label,'hf-item-text'),
          el('span',state==='done'?'✓ 完成':state==='review'?'☆ 待複習':state==='external'?'原卷 ↗':'未完成','hf-item-state '+state));
        rows.append(b);
      }
      card.append(rows);list.append(card);
    }
  }
  function open(){renderIndex();if(!dialog.open)dialog.showModal();}
  $('hfOpen').onclick=open;$('hfClose').onclick=()=>dialog.close();
  $('hfSearch').addEventListener('input',renderIndex);
  $('hfLevel').onchange=renderIndex;$('hfPending').onchange=renderIndex;
  $('hfStartAll').onclick=()=>start('目前篩選考點',filtered.flatMap(g=>g.items.filter(validItem).map(i=>i[0])));
})();
