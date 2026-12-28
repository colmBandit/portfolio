{
  const $ = id => document.getElementById(id);

  // Nairobi time in the contact section
  const clock = document.querySelector('[data-clock]');
  const tick = () => {
    clock.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Nairobi', hour: '2-digit', minute: '2-digit' }).format(new Date());
  };
  tick();
  setInterval(tick, 15000);

  // The contract: the deposit moves, the final payment stays until someone decides
  const PRICE = 200000;
  const SAVED = { dep: 40, fin: 60 };
  let dep = 50, fin = 60, approved = false;
  const words = pct => `${pct}% (KSh ${(PRICE * pct / 100).toLocaleString('en-US')})`;

  const draw = () => {
    const total = dep + fin, ok = total === 100, same = dep === SAVED.dep && fin === SAVED.fin;
    for (const [name, pct, label] of [['dep', dep, 'Deposit'], ['fin', fin, 'Final']]) {
      const isNew = pct !== SAVED[name];
      $(`${name}-text`).textContent = words(pct);
      $(`${name}-text`).className = isNew ? 'new' : '';
      $(`bar-${name}`).textContent = pct >= 25 ? `${label} ${pct}%` : `${pct}%`;
      $(`bar-${name}`).className = isNew ? 'new' : '';
      $(`bar-${name}`).style.width = `${pct / 1.5}%`;
    }
    $('dep').value = dep;
    $('dep-out').textContent = `${dep}%`;
    $('verdict').className = ok ? '' : 'bad';
    $('verdict').textContent = ok
      ? 'The payments add up to 100%.'
      : `⚠ The payments add up to ${total}%. The final payment still says ${fin}%.`;
    $('use').hidden = ok;
    $('use').textContent = `Use ${100 - dep}% for the final payment`;
    $('approve').hidden = approved;
    $('approve').setAttribute('aria-disabled', !ok);
    if (!approved) $('stamp').textContent = !ok ? 'Approve stays off until the sums agree.' : same ? 'This is the wording you started from.' : '';
  };

  const change = () => { approved = false; draw(); };
  $('dep').addEventListener('input', e => { dep = Number(e.target.value); change(); });
  $('use').addEventListener('click', () => { fin = 100 - dep; change(); $('approve').focus(); });
  $('approve').addEventListener('click', async () => {
    if (dep + fin !== 100) return;
    const text = document.querySelector('.paper').innerText, at = dep;
    let print = '';
    try {
      const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      print = [...new Uint8Array(bytes)].slice(0, 6).map(b => b.toString(16).padStart(2, '0')).join('');
    } catch { /* no hashing on an insecure page: the stamp goes without it */ }
    if (dep !== at || dep + fin !== 100) return;
    approved = true;
    draw();
    $('stamp').textContent = `Approved${print ? `, fingerprint ${print}` : ''}. Move the deposit again and this approval no longer applies.`;
  });
  draw();
}
