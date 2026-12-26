'use strict'
// Local rails never receive a provider, a transaction object, or a database debit callback.
window.Hybrid = (() => {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
  const hash = (s) => /^0x[0-9a-f]{64}$/i.test(s)
  const short = (s) => s.slice(0, 7) + '…' + s.slice(-6)
  const stamp = (t) => dateFmt.format(t) + ' · ' + timeFmt.format(t)
  // Independent label definitions also let sample history render before the app's route constants initialize.
  const rails=['PromptPay','VietQR','PayNow','External crypto wallet'],
    countries=['Thailand','Vietnam','Singapore'],
    people=['Narin P.','Minh N.','Jia T.'],
    prefixes=['+66 8•• •••','+84 9•• •••','+65 8•••'],
    shops=['Mali Café','Hanoi Bakery','Bay Bistro']
  const storeKey = (i) => 'telo:v18:local-rails:' + i
  const list = (i) => {
    try {
      const data = JSON.parse(localStorage.getItem(storeKey(i)) || '[]')
      return data.filter(
        (r) =>
          [0, 1, 2].includes(r.n) &&
          /^\d{4}$/.test(r.digits) &&
          Number.isSafeInteger(r.time) &&
          Math.abs(r.time) < 8.64e15 &&
          /^DEMO-[0-9A-F]{12}$/.test(r.id) &&
          amountOK(r.n, r.amount),
      )
    } catch {
      return []
    }
  }
  const amountOK = (n, v) =>
    typeof v === 'string' &&
    (n === 1 ? /^[1-9]\d{0,11}$/ : /^(0|[1-9]\d{0,8})(\.\d{1,2})?$/).test(v) &&
    Number(v) > 0
  const format = (v, d = 2) =>
    Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
  function simulated(r) {
    const [code, symbol, rate] = fx[r.n],
      digits = r.n === 1 ? 0 : 2
    const local = symbol.trim() + format(r.amount, digits)
    const units = (Math.round((Number(r.amount) * 1e6) / rate) / 1e6)
      .toFixed(6)
      .replace(/(\.\d\d)0+$/, '$1')
      .replace(/(\.\d{3,}?)0+$/, '$1')
    return {
      demo: true,
      time: r.time,
      id: r.id,
      title: rails[r.n],
      party: r.qr ? (r.merchant || shops[r.n]) : people[r.n],
      target: r.qr ? 'Sample merchant QR' : prefixes[r.n] + ' ' + r.digits,
      local,
      code,
      rate: '1 USDC = ' + symbol.trim() + format(rate, digits),
      usdc: units + ' USDC',
      type: 1, seeded: !!r.seeded,
      out: true,
    }
  }
  // Synthetic, account-specific history only; no hash, ledger credit or blockchain request.
  function seedRows(i) {
    if(i!==0&&i!==1)return []
    const fixtures=i===0?[
      [0,'Mali Café','140',11,25,9],[2,'Orchard Tea','8.5',11,23,14],
      [1,'Hanoi Bakery','165000',11,21,11],[0,'Sunday Market','385',11,19,17],
      [2,'Bay Bistro','24.9',11,16,18],[1,'Da Nang Noodles','75000',11,11,8],
      [0,'River Books','580',10,27,16],[1,'Lotus Coffee','95000',10,18,10],
      [2,'Merlion Snacks','6.8',10,9,13],[0,'Chiang Mai Craft','270',9,23,15],
      [2,'Harbour Lunch','17.5',9,12,12],[1,'West Lake Tea','120000',8,28,10]
    ]:[
      [2,'Orchard Tea','6.5',11,24,15],[0,'River Market','455',11,20,18],
      [1,'Banh Mi House','142000',11,18,12],[0,'Jasmine Café','125',11,15,10],
      [2,'City Noodles','12.8',11,12,13],[1,'Saigon Coffee','68000',11,7,9],
      [2,'Bay Bistro','21.5',10,28,19],[0,'Garden Market','340',10,19,12],
      [1,'Hanoi Bakery','88000',10,9,8],[0,'Lotus Gifts','255',9,25,17],
      [1,'Riverside Cafe','110000',9,14,14],[2,'Harbour Tea','7.4',8,28,15]
    ]
    const key=n=>'DEMO-'+(0x21000000+i*100+n).toString(16).toUpperCase().padStart(12,'0')
    const rows=fixtures.map(([n,merchant,amount,month,day,hour],j)=>simulated({n,merchant,amount,qr:true,seeded:true,time:Date.UTC(2026,month,day,hour-7,12),id:key(j)}))
    for(const [j,title,gross,month,day] of [[12,'Debit / credit card',i===0?100:120,11,22],[13,'QR top-up',80,10,26],[14,'Crypto wallet top-up',220,9,10]]){
      const fee=Math.round(gross*1)/100, net=gross-fee
      rows.push({demo:true,seeded:true,type:2,out:false,id:key(j),title,party:'Sample wallet funding',target:'Fictional top-up',local:format(gross)+' USDC',usdc:format(net)+' USDC',code:'USDC',fee:format(fee)+' USDC',rate:'Not applicable',time:Date.UTC(2026,month,day,3,20)})
    }
    return rows
  }
  function receipt(row) {
    const dialog = document.createElement('dialog')
    dialog.className = 'hyReceipt'
    dialog.setAttribute('aria-label', 'Payment receipt')
    const frame = document.createElement('iframe')
    frame.title = 'Payment receipt'
    frame.onload = () => {
      if (!dialog.open) return
      frame.contentWindow.renderReceipt(
        {
          ...row,
          stamp: row.time ? stamp(row.time) + ' ICT' : 'Block ' + row.block,
          light: document.documentElement.classList.contains('light'),
        },
        () => dialog.close(),
      )
    }
    frame.src = '/receipt.html'
    dialog.append(frame)
    dialog.onclose = () => dialog.remove()
    document.body.append(dialog)
    dialog.showModal()
  }
  function methods() {
    a.innerHTML =
      '<div class=hy><h2>Send to</h2><p>Send test USDC to a wallet or simulate a local payment.</p><div class=routes>' +
      [3, 0, 2, 1]
        .map(
          (n) =>
            '<button data-method="' +
            n +
            '">' +
            icon(n === 3 ? 5 : 1) +
            '<span>' +
            rails[n] +
            '<small>' +
            (n === 3
              ? 'Test USDC · Arbitrum Sepolia'
              : countries[n] + ' · ' + fx[n][0] + ' · Mobile number') +
            '</small></span>›</button>',
        )
        .join('') +
      '</div><p>PromptPay, PayNow and VietQR are simulations. They only add an Activity entry.</p><button class=secondary id=hyEscrow>Protected payment · Kleros ›</button>' + (teloSettings.booking?'<button class=secondary id=hyBooking>Scheduled protected booking ›</button>':'') +
      cancel +
      '</div>'
    for (const b of a.querySelectorAll('[data-method]'))
      b.onclick = () => openTestnet(['prompt', 'viet', 'paynow', 'external'][b.dataset.method])
    a.querySelector('#hyEscrow').onclick = () => openProtected()
    const booking = a.querySelector('#hyBooking')
    if(booking)booking.onclick = () => openBookingChain()
  }
  const source = '<b>Pay from</b><div class=hySource><span>◉　Telo. wallet</span><small>USDC</small></div>'
  const reviewRows = (rows) =>
    '<section class=review>' +
    rows.map(([k, v]) => '<div class=row><span>' + esc(k) + '</span><b>' + esc(v) + '</b></div>').join('') +
    '</section>'
  function local(n, i, qr=false) {
    let digits = '4821',
      amount = ['350', '260000', '13'][n]
    const code = fx[n][0],
      title = rails[n]
    const warning = '<p>Simulation only · Use test details. No wallet debit or bank payment.</p>'
    const move = () => (document.querySelector('.viewport').scrollTop = 0)
    function edit() {
      move()
      a.innerHTML =
        '<div class=hy><h2>'+ (qr?'Scan & Pay · ':'Send · ') +
        title +
        '</h2>' +
        warning +
        source +
        '<form><section><label>Test mobile · last 4 digits<input id=hyDigits inputmode=numeric autocomplete=off maxlength=4 required pattern="[0-9]{4}"></label><small>' +
        prefixes[n] +
        ' XXXX · Linked bank account or e-wallet</small>' +
        '<label>Recipient gets (' +
        code +
        ')<input id=hyLocal inputmode="' +
        (n === 1 ? 'numeric' : 'decimal') +
        '" maxlength=12 required></label></section>' +
        '<div class=hyPreview aria-live=polite></div><button type=submit>Review</button></form><button class=secondary onclick="sendDemo()">Change method</button>' +
        cancel +
        '</div>'
      const form = a.querySelector('form'),
        phone = form.querySelector('#hyDigits'),
        value = form.querySelector('#hyLocal'),
        preview = form.querySelector('.hyPreview')
      if(qr){phone.parentElement.hidden=true;phone.parentElement.nextElementSibling.hidden=true} phone.value = digits
      value.value = amount
      function update() {
        digits = phone.value
        amount = value.value.trim()
        const error = !/^\d{4}$/.test(digits)
          ? 'Enter exactly four test digits.'
          : !amountOK(n, amount)
            ? n === 1
              ? 'Use positive whole dong.'
              : 'Enter a positive amount with up to two decimals.'
            : ''
        form.querySelector('button').disabled = !!error
        if (error) {
          preview.textContent = error
          return
        }
        const q = simulated({ n, digits, amount, qr })
        preview.textContent = [
          title + (qr?' · Merchant QR':' mobile · ') + (qr?'':q.target),
          (qr?'Sample merchant · ':'Sample recipient · ') + q.party + ' (simulation)',
          q.rate + ' · Demo rate',
          'Telo fee · 0.00 USDC',
          'You pay · ' + q.usdc + ' (simulated)',
        ].join('\n')
        return q
      }
      form.oninput = update
      update()
      form.onsubmit = (e) => {
        e.preventDefault()
        const q = update()
        if (q) review(q)
      }
    }
    function review(q) {
      move()
      a.innerHTML =
        '<div class=hy><h2>Review · '+(qr?'Scan & Pay':'Send')+'</h2><section class="hero ticket"><div class=routeName>' +
        q.party +
        '</div><small>You pay · Simulation</small><h1 class=money>' +
        q.usdc +
        '</h1></section>' +
        warning +
        reviewRows([
          ['Pay from', 'Telo. wallet'],
          [qr?'Sample merchant':'Sample recipient', q.party + ' (simulation)'],
          ['Method', title],
          [qr?'QR code':'Mobile', q.target],
          ['Recipient gets', q.local + ' ' + code],
          ['Demo rate', q.rate],
          ['Telo fee', '0.00 USDC'],
          ['Balance after', 'Unchanged'],
        ]) +
        '<p role=alert></p><button id=hyPay>Confirm demo payment</button><button id=hyEdit class=secondary>Edit details</button>' +
        cancel +
        '</div>'
      a.querySelector('#hyEdit').onclick = edit
      const pay = a.querySelector('#hyPay')
      pay.onclick = () => {
        if (pay.disabled || !pay.isConnected || !onChain || person14 !== i || !verified14) return
        pay.disabled = true
        const r = {
          n, qr,
          digits,
          amount,
          time: Date.now(),
          id: 'DEMO-' + crypto.randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase(),
        }
        try {
          localStorage.setItem(storeKey(i), JSON.stringify([r, ...list(i)].slice(0, 500)))
        } catch {
          a.querySelector('[role=alert]').textContent =
            'Activity could not be saved. Enable local storage and retry.'
          pay.disabled = false
          return
        }
        activity()
        Hybrid.receipt(simulated(r))
      }
    }
    edit()
  }
  function ledger(node, i, main = false) {
    let net = [],
      filter = 0,
      month = '',
      notice = ''
    function draw() {
      const rows = [...list(i).map(simulated), ...seedRows(i), ...net].sort((x, y) => y.time - x.time)
      const months = [...new Set(rows.filter((r) => r.time).map((r) => monthFmt.format(r.time)))]
      const shown = rows
        .filter(
          (r) => (!filter || filter === r.type) && (!month || (r.time && monthFmt.format(r.time) === month)),
        )
        .slice(0, main ? 3 : 600)
      node.innerHTML =
        (main
          ? ''
          : '<div class=row><h2>Activity</h2><select aria-label="Activity month"><option value="">All months</option>' +
            months.map((m) => '<option>' + m + '</option>').join('') +
            '</select></div><div class=tabs>' +
            ['All', 'Payments', 'Top-ups', 'Transfers']
              .map((x, j) => '<button aria-pressed="' + (filter === j) + '">' + x + '</button>')
              .join('') +
            '</div><small>' +
            shown.length +
            ' transactions · Bangkok time · UTC+7</small>') +
        '<section class="ledger hyLedger">' +
        (shown
          .map((r, j) => {
            const date = r.time ? stamp(r.time) : 'Block ' + r.block
            const info = r.demo
              ? [
                  [r.out?'Recipient':'Funding source', r.party + ' · ' + r.target],
                  ['Method', r.title + ' · Simulation'],
                  ['Rate', r.rate],
                  ['Wallet', 'No balance change'],[ 'Record',r.seeded?'Fictional sample history':'Simulated payment'],
                  ['Receipt ID', r.id],
                ]
              : [
                  [r.out ? 'To' : 'From', r.target],
                  ['Network', 'Arbitrum Sepolia'],
                  ['Status', 'Confirmed · Test USDC'],
                  ['Block', r.block],
                ]
            return (
              '<div class="tx ' +
              (r.out ? 'debit' : 'credit') +
              '"><button class=summary aria-expanded=false aria-controls="hyRow' +
              j +
              '" onclick="toggleEntry(this)"><i aria-hidden=true>' +
              (r.out ? '↗' : '↙') +
              '</i><span><b>' +
              esc(r.title) +
              '</b><small>' +
              esc(date) +
              '</small></span><span><b>' +
              ((r.out ? '-' : '+') + esc(r.demo?r.local:r.usdc)) +
              '</b><small>' +
              (r.demo ? (r.seeded?'Sample · ':'Simulated · ') + esc(r.usdc) : 'Testnet · Confirmed') +
              '</small></span><svg width="18" height="18" viewBox="0 0 20 20"><path d="M4 7l6 6 6-6" stroke="currentColor" fill="none" stroke-width="2"/></svg></button><dl hidden id="hyRow' +
              j +
              '">' +
              info.map(([k, v]) => '<dt>' + k + '</dt><dd>' + esc(v) + '</dd>').join('') +
              (!r.demo && hash(r.id)
                ? '<dt>Transaction</dt><dd><a target="_blank" rel="noopener noreferrer" href="https://sepolia.arbiscan.io/tx/' +
                  r.id +
                  '">' +
                  short(r.id) +
                  ' ↗</a></dd>'
                : '') +
              '<dt>Telo fee</dt><dd>'+esc(r.fee||'0.00 USDC')+'</dd><button class=secondary data-receipt="' +
              j +
              '">View receipt</button></dl></div>'
            )
          })
          .join('') || '<p>No matching transactions</p>') +
        '</section><small>' +
        esc(notice) +
        '</small>'
      if (!main) {
        const select = node.querySelector('select')
        select.value = month
        select.onchange = () => {
          month = select.value
          draw()
        }
        node.querySelectorAll('.tabs button').forEach(
          (b, j) =>
            (b.onclick = () => {
              filter = j
              draw()
            }),
        )
      }
      for (const b of node.querySelectorAll('[data-receipt]'))
        b.onclick = () => receipt(shown[b.dataset.receipt])
    }
    draw()
    return (data, msg) => {
      if (JSON.stringify(net) === JSON.stringify(data) && notice === msg) return
      net = data
      notice = msg
      draw()
    }
  }
  return { methods, local, source, reviewRows, receipt, ledger, short }
})()
