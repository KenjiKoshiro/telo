'use strict';
/* TELO Protected Pay — Kleros Escrow V2 DEVNET test module.
   Arbitrum Sepolia (421614), EscrowUniversal devnet deployment, court 1 (1 juror).
   NOT Commerce Court. Test tokens have no monetary value.
   Deadline expiry releases funds to the SELLER — dispute must start before deadline. */
(function (root) {
  const ESCROW = '0xEc3984f38C3535aB272C94Eecf76CA67820a55a7';
  const USDC = '0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d';
  const CHAIN_HEX = '0x66eee'; // 421614
  const JUSTIN = '0x0Ba442E21c74Ca2B6C76D77531bcB921C1dE757f';
  const NINA = '0x4c1be75A968ff3ee61ba954838d1BC03717A27bd';
  const SEL = {
    createERC20: '0x688d8069', reimburse: '0xfe43a992', execute: '0xee22610b',
    propose: '0xb2b96792', feeBuyer: '0x2be6d005', feeSeller: '0x3bf54724',
    count: '0x2e7700f0', transactions: '0x9ace38c2',
    approve: '0x095ea7b3', balanceOf: '0x70a08231'
  };
  const word = (v) => BigInt(v).toString(16).padStart(64, '0');
  const addrWord = (a) => String(a).toLowerCase().replace(/^0x/, '').padStart(64, '0');
  function stringTail(s) {
    const bytes = new TextEncoder().encode(s);
    let hex = '';
    for (const b of bytes) hex += b.toString(16).padStart(2, '0');
    return word(bytes.length) + hex.padEnd(Math.ceil(hex.length / 64) * 64, '0');
  }
  const enc = {
    approve: (spender, amount) => SEL.approve + addrWord(spender) + word(amount),
    balanceOf: (a) => SEL.balanceOf + addrWord(a),
    createERC20: (deadline, token, amount, meta, buyer, seller) =>
      SEL.createERC20 + word(deadline) + addrWord(token) + word(amount) +
      word(6 * 32) + addrWord(buyer) + addrWord(seller) + stringTail(meta),
    reimburse: (id, amount) => SEL.reimburse + word(id) + word(amount),
    execute: (id) => SEL.execute + word(id),
    propose: (id, buyerAmount) => SEL.propose + word(id) + word(buyerAmount),
    feeBuyer: (id) => SEL.feeBuyer + word(id),
    feeSeller: (id) => SEL.feeSeller + word(id),
    count: () => SEL.count,
    transactions: (id) => SEL.transactions + word(id)
  };
  function decodeTransaction(hex) {
    const h = hex.replace(/^0x/, '');
    const w = (i) => h.slice(i * 64, i * 64 + 64);
    const addr = (i) => '0x' + w(i).slice(24);
    const num = (i) => BigInt('0x' + (w(i) || '0'));
    return {
      buyer: addr(0), seller: addr(1), amount: num(2),
      settlementBuyer: num(3), settlementSeller: num(4), deadline: num(5),
      disputeID: num(6), buyerFee: num(7), sellerFee: num(8),
      lastFeePaymentTime: num(9), status: Number(num(10)), token: addr(11)
    };
  }

  let mm = null, account = null;
  const req = (method, params) => mm.request({ method, params });
  async function connect() {
    mm = (window.ethereum?.providers || [window.ethereum]).find(
      (x) => x?.isMetaMask && !x.isBraveWallet && !x.isCoinbaseWallet) || window.ethereum;
    if (!mm) throw new Error('MetaMask not found');
    const accounts = await req('eth_requestAccounts', []);
    account = accounts[0];
    const chain = await req('eth_chainId', []);
    if (chain !== CHAIN_HEX) {
      await req('wallet_switchEthereumChain', [{ chainId: CHAIN_HEX }]);
    }
    return account;
  }
  async function balances() {
    const eth = BigInt(await req('eth_getBalance', [account, 'latest']));
    const usdcHex = await req('eth_call', [{ to: USDC, data: enc.balanceOf(account) }, 'latest']);
    return { eth, usdc: BigInt(usdcHex) };
  }
  const send = (to, data, value) =>
    req('eth_sendTransaction', [{ from: account, to, data, ...(value ? { value } : {}) }]);
  async function waitReceipt(hash) {
    for (let i = 0; i < 60; i++) {
      const r = await req('eth_getTransactionReceipt', [hash]);
      if (r) return r;
      await new Promise((res) => setTimeout(res, 2000));
    }
    throw new Error('Receipt timeout — check Arbiscan');
  }
  const otherWallet = () =>
    account && account.toLowerCase() === JUSTIN.toLowerCase() ? NINA : JUSTIN;

  async function createEscrow(amountUsdc, seller, meta) {
    const units = BigInt(Math.round(amountUsdc * 1e6));
    const deadline = Math.floor(Date.now() / 1000) + 2 * 3600;
    const approveHash = await send(USDC, enc.approve(ESCROW, units));
    await waitReceipt(approveHash);
    const createHash = await send(ESCROW,
      enc.createERC20(deadline, USDC, units, meta, account, seller));
    const receipt = await waitReceipt(createHash);
    const countHex = await req('eth_call', [{ to: ESCROW, data: enc.count() }, 'latest']);
    const id = BigInt(countHex) - 1n;
    return { approveHash, createHash, receipt, id, deadline, units };
  }
  async function readEscrow(id) {
    const hex = await req('eth_call', [{ to: ESCROW, data: enc.transactions(id) }, 'latest']);
    return decodeTransaction(hex);
  }
  const FEE_WEI = '0x' + (100000000000n).toString(16); // 0.0000001 ETH arbitration cost
  const api = {
    ESCROW, USDC, JUSTIN, NINA, enc, decodeTransaction, connect, balances,
    otherWallet, createEscrow, readEscrow,
    get account() { return account; },
    reimburse: (id, units) => send(ESCROW, enc.reimburse(id, units)),
    execute: (id) => send(ESCROW, enc.execute(id)),
    propose: (id, buyerUnits) => send(ESCROW, enc.propose(id, buyerUnits)),
    feeBuyer: (id) => send(ESCROW, enc.feeBuyer(id), FEE_WEI),
    feeSeller: (id) => send(ESCROW, enc.feeSeller(id), FEE_WEI)
  };
  root.TeloKleros = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
