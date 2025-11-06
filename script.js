(function(){
  const display = document.getElementById('display');
  const keys = document.querySelector('.keys');

  let expr = '0';
  let justEvaluated = false;

  const isOp = (ch) => ['+','-','*','/'].includes(ch);

  const render = () => {
    const parts = expr.split(/([+\-*/])/).filter(p => p !== '');
    let lastIndex = parts.length - 1;
    const html = parts.map((p, idx) => {
      const spaced = isOp(p) ? ` ${p} ` : p;
      const cls = (idx === lastIndex) ? 'current' : 'muted';
      return `<span class="${cls}">${spaced}</span>`;
    }).join('');
    display.innerHTML = html || '<span class="current">0</span>';
  };

  const resetTo = (value) => {
    expr = value;
    justEvaluated = false;
    render();
  };

  const appendDigit = (d) => {
    if (justEvaluated && expr !== '0' && !isOp(expr.at(-1))) {
      expr = '0';
    }
    if (expr === '0' && d !== '.') {
      expr = d;
    } else {
      if (d === '.') {
        const lastChunk = expr.split(/([+\-*/])/).pop();
        if (lastChunk.includes('.')) { render(); return; }
        if (isOp(expr.at(-1))) expr += '0';
      }
      expr += d;
    }
    justEvaluated = false;
    render();
  };

  const appendOp = (op) => {
    if (expr === '0' && op !== '-') return;
    if (isOp(expr.at(-1))) {
      expr = expr.slice(0,-1) + op;
    } else {
      expr += op;
    }
    justEvaluated = false;
    render();
  };

  const clearAll = () => resetTo('0');

  const backspace = () => {
    if (justEvaluated) { clearAll(); return; }
    if (expr.length <= 1) { resetTo('0'); return; }
    expr = expr.slice(0,-1);
    if (expr === '' || expr === '-') expr = '0';
    render();
  };

  const equals = () => {
    const safe = expr.replace(/[^0-9+\-*/.]/g,'');
    if (isOp(safe.at(-1))) return;
    try{
      const result = Function(`"use strict";return (${safe})`)();
      expr = (Number.isFinite(result) ? String(result) : '0');
      if (/^\d+\.\d+$/.test(expr)) expr = String(+expr);
      justEvaluated = true;
      render();
    }catch(e){ }
  };

  keys.addEventListener('click', (e)=>{
    const btn = e.target.closest('button');
    if(!btn) return;
    if (btn.dataset.key !== undefined) { appendDigit(btn.dataset.key); return; }
    if (btn.dataset.op) { appendOp(btn.dataset.op); return; }
    const act = btn.dataset.act;
    if (act === 'clear') clearAll();
    else if (act === 'back') backspace();
    else if (act === 'equals') equals();
  });

  render();
})();