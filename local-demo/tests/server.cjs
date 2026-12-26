const { JSDOM } = require('jsdom'),
  assert = require('assert/strict')
const url = 'http://127.0.0.1:4176/'
async function main() {
  const { window: w } = await JSDOM.fromURL(url, {
    resources: 'usable',
    runScripts: 'dangerously',
    beforeParse(w) {
      w.fetch = (u, opts) => fetch(new URL(u, url), opts)
      w.TextEncoder = TextEncoder
      w.TextDecoder = TextDecoder
      w.structuredClone = structuredClone
      w.scrollTo = () => {}
      w.HTMLElement.prototype.scrollIntoView = () => {}
      w.HTMLDialogElement.prototype.showModal = function () {
        this.open = true
      }
      w.HTMLDialogElement.prototype.close = function () {
        this.open = false
        this.onclose?.()
      }
    },
  })
  try {
    const $ = (q) => w.document.querySelector(q)
    const wait = async (f) => {
      for (let i = 0; i < 150; i++) {
        if (f()) return
        await new Promise((r) => setTimeout(r, 30))
      }
      throw Error(w.document.querySelector('article').textContent.slice(0, 300))
    }
    await wait(() => $('#demoEmail'))
    $('#demoEmail').value = 'nina@example.test'
    $('#demoPass').value = 'test1234'
    await w.checkLogin14($('#demoLogin'))
    assert.equal(typeof w.teloAddress, 'function')
    const addr = '0x' + '1'.repeat(40)
    assert.equal(w.teloAddress(addr), addr)
    assert(!w.teloAddress('DEMO-1234'))
    w.sendDemo()
    $('[data-method="1"]').click()
    $('article form button').click()
    $('#hyPay').click()
    await wait(() => $('iframe')?.contentDocument.querySelector('main:not([hidden])'))
    const frame = $('iframe').contentDocument
    assert.equal(frame.querySelector('.amount').textContent, '₫260,000')
    assert.equal(frame.querySelector('.equiv').textContent, '10.00 USDC')
    frame.querySelector('.done').click()
    $('.summary').click()
    $('[data-receipt]').click()
    await wait(() => $('iframe')?.contentDocument.querySelector('main:not([hidden])'))
    console.log(
      'PASS server, PGlite demo login, Privy bridge build, VietQR payment and Activity receipt reopen',
    )
  } finally {
    w.close()
  }
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
