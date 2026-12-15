// Run only after all scripts and question banks have loaded.
initLocal().catch(()=>{$('save').textContent='本機初始化失敗，請重新整理';$('save').classList.add('error')});
