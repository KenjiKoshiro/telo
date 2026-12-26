const { JSDOM } = require('jsdom'),
  fs = require('node:fs'),
  assert = require('node:assert/strict')
const base = process.argv[2] || require('node:path').resolve(__dirname, '..')
const read = (f) => fs.readFileSync(base + '/' + f, 'utf8')
const dom = new JSDOM(read('index.html'), { url: 'http://127.0.0.1:4176/', runScripts: 'outside-only' })
const w = dom.window,
  d = w.document,
  $ = (q) => d.querySelector(q)
w.HTMLElement.prototype.scrollIntoView = () => {}
w.HTMLDialogElement.prototype.showModal = function () {
  this.open = true
}
const me = '0x' + '1'.repeat(40),
  peer = '0x' + '2'.repeat(40),
  to = '0x' + '3'.repeat(40),
  hash = '0x' + 'a'.repeat(64)
const token = '0x75faf114eafb1bdbe2f0316df893fd58ce46aa4d'
let result = 'success',
  sent = 0,
  tx,
  rc = null,
  amount = 20000000n,
  approve,
  screen
w.teloSettings = { users: [me, peer], appId: 'test' }
w.person14 = 0
w.verified14 = true
w.travelers = [
  ['Justin', 'a'],
  ['Nina', 'b'],
]
w.snapshot = { wallet: { balance: 1250, external_demo: 175 }, transactions: [] }
w.askPin = (m, cb) => (approve = cb)
w.marketView = { mount: () => () => {} }
w.teloAddress = (s) => (/^0x[a-f0-9]{40}$/.test(s) ? s : null)
w.protectedCard = () => ''
w.TeloKleros = { ESCROW: '0x' + '6'.repeat(40) }
for (const f of ['wallet-api.js', 'hybrid.js', 'chain.js']) w.eval(read(f))
w.Hybrid.receipt = (r) => (screen = r)
const wait = () => new Promise((resolve) => setTimeout(resolve, 25))
async function run() {
  new (require('node:vm').Script)($('#wallet14').textContent).runInContext(dom.getInternalVMContext())
  for (const [id, title] of [
    [0, 'PromptPay'],
    [2, 'PayNow'],
    [1, 'VietQR'],
  ]) {
    w.sendDemo()
    assert.equal(d.querySelectorAll('[data-method]').length, 4)
    assert($('#hyEscrow'));assert(!$('#hyBooking'));assert(!/Keep payment protected until the service is delivered/.test($('article').textContent))
    assert(!/Send to Telo|Coinbase/.test($('article').textContent))
    $('[data-method="' + id + '"]').click()
    assert(!/Coinbase/.test($('article').textContent))
    const change = (el, value) => {
      el.value = value
      el.dispatchEvent(new w.Event('input', { bubbles: true }))
    }
    change($('#hyDigits'), '48')
    assert($('form button').disabled)
    change($('#hyDigits'), '4821')
    $('form button').click()
    assert($('#hyEdit'))
    $('#hyEdit').click()
    $('form button').click()
    const btn = $('#hyPay')
    btn.click()
    btn.click()
    assert.equal(screen.title, title)
    assert.equal(screen.usdc, '10.00 USDC')
    assert.equal(sent, 0)
  }
  assert.equal(d.querySelectorAll('.hyLedger .tx').length, 18)
  const demo = screen
  w.person14 = 1
  w.activity()
  assert.equal(d.querySelectorAll('.hyLedger .tx').length, 15)
  w.person14 = 0
  console.log('PASS local rails, validation, edit, no debit, duplicate guard, profile isolation')
  const rpc = {
    request: async ({ method, params }) => {
      switch (method) {
        case 'eth_chainId':
          return '0x66eee'
        case 'eth_accounts':
          return [me]
        case 'eth_call':
          return params[0].data.startsWith('0x313ce567') ? '0x6' : '0x' + amount.toString(16)
        case 'eth_getBalance':
          return '0x100000000000000'
        case 'eth_gasPrice':
          return '0x1000'
        case 'eth_getBlockByNumber':
          return { baseFeePerGas: '0x900', timestamp: Math.floor(Date.now() / 1000) }
        case 'eth_blockNumber':
          return '0x510'
        case 'eth_getLogs':
          return rc?.logs || []
        case 'eth_estimateGas':
          return '0x10000'
        case 'eth_getTransactionReceipt':
          return rc
        default:
          throw Error(method)
      }
    },
  }
  const word = (x) => '0x' + x.slice(2).padStart(64, '0')
  w.teloPrivy.update({
    ready: true,
    walletReady: true,
    authenticated: true,
    userId: 'tester',
    wallet: {
      address: me,
      walletClientType: 'privy',
      connectorType: 'embedded',
      getEthereumProvider: async () => rpc,
    },
    sendTransaction: async (t) => {
      if (result === 'reject') throw Object.assign(Error('Rejected'), { code: 4001 })
      if (result === 'revert') {
        rc = { status: '0x0', from: me, to: token, transactionHash: hash, blockNumber: '0x510', logs: [] }
        return { hash }
      }
      sent++
      tx = t
      amount -= 1250000n
      rc = {
        status: '0x1',
        from: me,
        to: token,
        transactionHash: hash,
        blockNumber: '0x510',
        logs: [
          {
            blockNumber: '0x510',
            transactionHash: hash,
            logIndex: '0x0',
            address: token,
            data: word('0x' + (1250000).toString(16)),
            topics: [
              '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef',
              word(me),
              word(to),
            ],
          },
        ],
      }
      return { hash }
    },
  })
  w.sendDemo()
  $('[data-method="0"]').click()
  $('form button').click()
  $('#hyPay').click()
  await wait()
  assert.equal(sent, 0)
  assert.equal(amount, 20000000n)
  assert.equal(screen.title, 'PromptPay')
  // Three QR samples rotate even with the real wallet connected; no signer, no debit.
  for(const [title,merchant] of [['PromptPay','Mali Café'],['PayNow','Bay Bistro'],['VietQR','Hanoi Bakery']]){
    w.scan()
    assert.match($('article').textContent,/Scan sample QR/)
    w.readSample()
    assert($('#hyDigits').parentElement.hidden)
    assert($('article').textContent.includes(merchant))
    $('form button').click()
    const button=$('#hyPay')
    button.click();button.click();await wait()
    assert.equal(screen.title,title);assert.equal(screen.party,merchant)
    assert.equal(screen.target,'Sample merchant QR')
    assert.equal(sent,0);assert.equal(amount,20000000n)
  }
  w.scan();assert.match($('article').textContent,/Demo sample 1 of 3/)
  w.activity();await wait()
  assert.equal(d.querySelectorAll('.hyLedger .tx').length,22)
  console.log('PASS QR cycle, merchant auto-detection, no signer/debit, one record per payment')
  w.sendDemo()
  $('[data-method="3"]').click()
  await wait()
  assert.equal($('#amountNet').textContent, '20.00')
  $('#recipientNet').value = me
  $('#unitsNet').value = '1.25'
  $('#reviewNet').click()
  await wait()
  assert($('#quoteNet').hidden)
  $('#recipientNet').value = to
  $('#reviewNet').click()
  await wait()
  assert(!$('#quoteNet').hidden, $('#errorNet').textContent)
  assert($('#detailsNet').textContent.includes('18.75'))
  $('#signNet').click()
  assert.equal(sent, 0)
  approve()
  await wait()
  assert.equal(sent, 1, $('#errorNet').textContent)
  assert.equal(screen.id, hash)
  assert.equal(tx.to.toLowerCase(), token)
  assert.equal(tx.data.slice(34, 74), to.slice(2))
  assert.equal($('#amountNet').textContent, '18.75')
  const net = screen
  const scoped = await w.teloPrivy.provider(0, false, { to, units: 1250000n })
  const params = [
    { ...tx, chainId: '0x66eee', value: '0x0', data: tx.data.replace(to.slice(2), peer.slice(2)) },
  ]
  await assert.rejects(scoped.request({ method: 'eth_sendTransaction', params }), /Invalid test transfer/)
  params[0].data = tx.data.slice(0, -1) + '9'
  await assert.rejects(scoped.request({ method: 'eth_sendTransaction', params }), /Invalid test transfer/)
  assert.equal(sent, 1)
  console.log('PASS approved recipient and amount binding')
  w.activity()
  await wait()
  assert.equal(d.querySelectorAll('.hyLedger .tx').length, 23)
  $('.tabs button:nth-child(2)').click()
  assert.equal(d.querySelectorAll('.hyLedger .tx').length, 19)
  $('.tabs button:nth-child(4)').click()
  assert.equal(d.querySelectorAll('.hyLedger .tx').length, 1)
  console.log(
    'PASS external validation, PIN, signer, confirmed receipt, balance refresh, history dedup and filters',
  )
  for (const row of [demo, net]) {
    const receipt = new JSDOM(read('receipt.html'), { runScripts: 'outside-only' })
    const win = receipt.window
    win.eval(read('receipt.js'))
    win.renderReceipt({ ...row, stamp: 'Test time' }, () => {})
    assert(win.document.querySelector('main').textContent.includes(row.usdc))
    assert.equal(win.document.querySelector('.badge').textContent, row.demo ? 'Demo only' : 'Testnet')
    assert(!win.document.body.textContent.includes('Siam Coffee'))
    win.close()
  }
  console.log('PASS dynamic receipts')
  for (result of ['reject', 'revert']) {
    screen = null
    w.openTestnet('external')
    await wait()
    $('#recipientNet').value = to
    $('#unitsNet').value = '0.5'
    $('#reviewNet').click()
    await wait()
    $('#signNet').click()
    approve()
    await wait()
    assert.equal(screen, null)
    assert.equal(sent, 1)
    assert.match($('#statusNet').textContent, /Rejected|Failed/)
  }
  console.log('PASS rejection and revert do not show a successful receipt')
  // Verify the Profile connection works without exposing the old wallet card.
  const profile=documentProfile()
  function documentProfile(){const root=d.createElement('section');root.id='privyProfile';$('article').append(root);return root}
  w.mountPrivyProfile()
  assert.match(profile.textContent,/Connected/)
  assert(profile.textContent.includes(me))
  assert.match(profile.textContent,/Sign out of Privy/)
  w.home();await wait();assert(!$('#net .netState details'))
  console.log('PASS Privy account status and sign out moved to Profile')
}
run()
  .catch((e) => {
    console.log(e.stack)
    process.exitCode = 1
  })
  .finally(() => w.close())
