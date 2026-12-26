const a = document.querySelector("article"),
      fmt = (n) =>
        n.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
    let balance = 1250,
      coinbase = 350;
    const wallets = ["Telo. wallet", "Coinbase Wallet"];
    const available = (i) => Math.round((i ? coinbase : balance) * 100);
    function adjust(i, delta) {
      const v = (available(i) + delta) / 100;
      if (i) coinbase = v;
      else balance = v;
    }
    const fx = [
      ["THB", "฿", 35, "🇹🇭 Thai baht"],
      ["MYR", "RM ", 4.4, "🇲🇾 Malaysian ringgit"],
      ["SGD", "S$ ", 1.3, "🇸🇬 Singapore dollar"],
    ];
    const entries = [];
    const thai = (opts) =>
      new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: "Asia/Bangkok" });
    const monthFmt = thai({ month: "long", year: "numeric" }),
      dateFmt = thai({ day: "numeric", month: "short", year: "numeric" }),
      timeFmt = thai({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    function money(c) {
      return fmt(c / 100) + " USDC";
    }
    function topupLines(k, credit, n = 0, principal = credit) {
      const fee = Math.round(principal / 100),
        network = k === 5 && credit < 20000 ? 30 : 0;
      const display = (x) =>
        k === 5
          ? money(x)
          : k === 3
            ? "USD " + fmt(x / 100)
            : fx[n][1] + fmt(x / 100);
      const rows = [
        ["Wallet credit", money(credit)],
        ["Telo. fee · 1%", display(fee)],
      ];
      if (k === 5)
        rows.push([
          "Demo network fee",
          network ? "$0.30 · 0.30 USDC" : "Waived · 0.00 USDC",
        ]);
      rows.push(["Total charged", display(principal + fee + network)]);
      return rows;
    }
    function record(
      type,
      title,
      value,
      detail,
      when = new Date(),
      source = "",
      meta = null,
    ) {
      const costs = meta?.costs || [];
      const symbol =
        type === 1
          ? "☕"
          : type === 2
            ? "↓"
            : value.startsWith("+")
              ? "↙"
              : "↗";
      const stamp = dateFmt.format(when) + " · " + timeFmt.format(when);
      const id = "detail-" + entries.length;
      const method =
        meta?.method ||
        (type === 1
          ? value.includes("฿")
            ? "PromptPay QR"
            : value.includes("RM")
              ? "DuitNow QR"
              : "PayNow QR"
          : type === 3
            ? "Telo. wallet transfer"
            : {
                Card: "Debit / credit card",
                "QR scan": "QR top-up",
                "Crypto address": "Crypto wallet address",
              }[detail]);
      const party = meta?.to || (type === 2 ? "You · Telo. wallet" : title);
      const role = type === 3 && value.startsWith("+") ? "Sender" : "Recipient";
      const html = `<div class=tx><button class=summary aria-expanded="false" aria-controls="${id}" onclick="toggleEntry(this)"><i aria-hidden=true>${symbol}</i><span><b>${title}</b><small>${stamp}</small></span><span><b>${value}</b><small>${detail}</small></span><svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 7l6 6 6-6" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><dl hidden id="${id}"><dt>${role}</dt><dd>${party}</dd>${source ? "<dt>Source</dt><dd>" + source + "</dd>" : ""}<dt>Method</dt><dd>${method}</dd>${meta?.mask ? "<dt>Demo ID</dt><dd>" + meta.mask + "</dd>" : ""}<dt>Bangkok time</dt><dd>${stamp}</dd>${type === 2 ? costs.map(([key, val]) => "<dt>" + key + "</dt><dd>" + val + "</dd>").join("") : "<dt>Telo. fee</dt><dd>0.00 USDC</dd>"}</dl></div>`;
      entries.unshift({ type, when, month: monthFmt.format(when), html });
      entries.sort((a, b) => b.when - a.when);
    }
    function toggleEntry(btn) {
      const panel = btn.nextElementSibling;
      panel.hidden = !panel.hidden;
      btn.setAttribute("aria-expanded", String(!panel.hidden));
      if (!panel.hidden) panel.scrollIntoView({ block: "nearest" });
    }
    const samples = [
      ["12-24 19:42", "Siam Coffee", 140, 0],
      ["12-24 12:16", "Riverside Kitchen", 525, 0],
      ["12-23 16:08", "Card", 250],
      ["12-21 10:33", "Alex Tan", -25],
      ["12-19 18:25", "Lotus Market", 315, 0],
      ["12-18 09:13", "Nina Lee", 40],
      ["12-16 12:07", "Bangkok Bites", 210, 0],
      ["12-14 16:32", "QR scan", 100],
      ["12-12 15:11", "Orchard Books", 26, 2],
      ["12-10 18:37", "Bay Bistro", 45.5, 2],
      ["12-07 09:25", "Kaya Corner", 7.8, 2],
      ["12-05 11:12", "Crypto address", 200],
      ["12-02 20:05", "Maya Lim", -36],
      ["11-29 15:34", "Merlion Gifts", 19.5, 2],
      ["11-27 08:10", "Harbour Coffee", 6.5, 2],
      ["11-24 13:26", "Alex Tan", 30],
      ["11-21 19:43", "Card", 150],
      ["11-19 11:15", "Bukit Bakery", 22, 1],
      ["11-17 14:38", "KL Market", 66, 1],
      ["11-12 16:40", "Maya Lim", -45],
      ["11-08 09:55", "QR scan", 100],
      ["11-05 18:26", "Penang Kitchen", 48.4, 1],
      ["11-01 10:18", "Island Ferry", 35.2, 1],
      ["10-30 13:23", "Garden Café", 17.6, 1],
      ["10-28 18:36", "Crypto address", 300],
      ["10-25 17:45", "Nina Lee", -20],
      ["10-21 11:27", "Canal Tours", 700, 0],
      ["10-19 08:35", "Siam Coffee", 105, 0],
      ["10-15 20:11", "Night Market", 455, 0],
      ["10-12 10:10", "Alex Tan", 50],
      ["10-08 09:14", "Card", 250],
      ["10-03 17:25", "Bamboo Spa", 875, 0],
      ["09-29 12:15", "Old Town Lunch", 245, 0],
      ["09-23 14:22", "River Taxi", 70, 0],
      ["09-18 10:41", "QR scan", 100],
      ["09-12 16:34", "Sunrise Snacks", 175, 0],
      ["09-02 09:20", "Card", 500],
    ];
    for (const [stamp, name, v, c] of samples) {
      const when = new Date("2026-" + stamp.replace(" ", "T") + ":00+07:00");
      if (c !== undefined)
        record(
          1,
          name,
          "−" + fx[c][1] + fmt(v),
          fmt(v / fx[c][2]) + " USDC",
          when,
        );
      else if (["Card", "Crypto address", "QR scan"].includes(name))
        record(2, "Wallet top-up", "+" + fmt(v) + " USDC", name, when, "", {
          costs: topupLines(
            name === "Card" ? 3 : name === "QR scan" ? 4 : 5,
            v * 100,
            0,
            name === "QR scan" ? v * 3500 : v * 100,
          ),
        });
      else
        record(
          3,
          name,
          (v > 0 ? "+" : "−") + fmt(Math.abs(v)) + " USDC",
          v > 0 ? "Received" : "Sent",
          when,
        );
    }
    function tabs(labels, n, fn) {
      return (
        "<div class=tabs>" +
        labels
          .map(
            (l, i) =>
              '<button aria-pressed="' +
              (i === n) +
              '" onclick="' +
              fn +
              "(" +
              i +
              ')">' +
              l +
              "</button>",
          )
          .join("") +
        "</div>"
      );
    }
    function list() {
      return entries
        .slice(0, 3)
        .map((e) => e.html)
        .join("");
    }
    function row(icon, title, sub, value, detail, color = "") {
      return (
        '<div class=row><i style="' +
        color +
        '">' +
        icon +
        "</i><div><b>" +
        title +
        "</b><small>" +
        sub +
        "</small></div><aside>" +
        value +
        "<small>" +
        detail +
        "</small></aside></div>"
      );
    }
    const paths = [
      "M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15M2 12H22",
      "M5 19L19 5M7 5H19V17",
      "M19 5L5 19M17 19H5V7",
      "M4 5H20V20H4ZM8 12H16M12 8V16",
      "M3 10L12 3L21 10V21H15V14H9V21H3Z",
      "M3 6H21V20H3ZM3 6L16 2V6M21 11H15V15H21",
      "M3 18V6M3 18H22M7 13L12 8L15 11L21 5",
      "M4 6H20M4 12H20M4 18H15",
    ];
    const icon = (n) =>
      '<i><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="' +
      paths[n] +
      '"/></svg></i>';
    const menu = (names, ids, actions) =>
      names
        .map(
          (name, j) =>
            '<button onclick="' +
            actions[j] +
            '()">' +
            icon(ids[j]) +
            name +
            "</button>",
        )
        .join("");
    const nav = document.querySelector("nav");
    paths.push("M16 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0Z");
    nav.innerHTML = menu(
      ["Home", "Wallet", "Scan", "Activity", "Profile"],
      [4, 5, 0, 7, 8],
      ["home", "wallet", "scan", "activity", "accountView"],
    );
    function select(n) {
      document.querySelector('.viewport').scrollTop=0;
      Array.from(nav.children).forEach(
        (b, j) => (b.className = n === j ? "on" : ""),
      );
    }
    function wallet() {
      select(1);
      a.innerHTML = `<h2>My wallets</h2><section class="hero primary"><div class=row><b>Telo. wallet</b><small>● Primary</small></div><h1>${fmt(balance)} <em>USDC</em></h1><small>Available for payments and transfers</small><button onclick="fund()">Top up</button></section><h2>External wallet</h2><section class=external><div class=row><i>C</i><div><b>Coinbase Wallet</b><small>Simulated connection</small></div></div><h1>${fmt(coinbase)} <em>USDC</em></h1><small>Available for payments and transfers</small></section><button style="margin-top:16px" onclick="moveFunds()">Transfer between wallets</button><h2>Telo. services</h2><section class=quick>${menu(["Scan & Pay", "Send", "Receive"], [0, 1, 2], ["scan", "sendDemo", "receiveDemo"])}</section>`;
    }

    function activity() {
      filterActivity(0, "");
    }
    let selectedMonth = "";
    function filterActivity(n, m = selectedMonth) {
      select(3);
      selectedMonth = m;
      const rows = entries.filter(
        (e) => (!n || e.type === n) && (!m || e.month === m),
      );
      const months = [...new Set(entries.map((e) => e.month))];
      a.innerHTML = `<div class=row><h2>Activity</h2><select aria-label="Activity month" onchange="filterActivity(${n},this.value)"><option value="">All months</option>${months.map((label) => "<option " + (label === m ? "selected" : "") + ">" + label + "</option>").join("")}</select></div>
 ${tabs(["All", "Payments", "Top-ups", "Transfers"], n, "filterActivity")}
 <div class=row style="margin-bottom:12px"><small>${rows.length} transaction${rows.length === 1 ? "" : "s"}</small><small>Bangkok time · UTC+7</small></div>
 <section class=ledger aria-live=polite>${rows.map((e) => e.html).join("") || '<h2>No matching transactions</h2><p>Choose a different month or transaction type.</p><button onclick="activity()">Clear filters</button>'}</section>`;
    }
    function quick() {
      return (
        "<section class=quick>" +
        menu(
          ["Scan & Pay", "Send", "Receive", "Top up"],
          [0, 1, 2, 3],
          ["scan", "sendDemo", "receiveDemo", "fund"],
        ) +
        "</section>"
      );
    }
    function home() {
      select(0);
      a.innerHTML = `<section class=hero><svg class="art" viewBox="0 0 360 180" aria-hidden="true"><defs><linearGradient id="metal" x2="25%" y2="100%"><stop offset="0.0" stop-color="#171910"/><stop offset="0.125" stop-color="#ffffff"/><stop offset="0.25" stop-color="#949691"/><stop offset="0.375" stop-color="#161a11"/><stop offset="0.5" stop-color="#eaffab"/><stop offset="0.625" stop-color="#ffffff"/><stop offset="0.75" stop-color="#151615"/><stop offset="0.875" stop-color="#454943"/><stop offset="1.0" stop-color="#ffffff"/></linearGradient></defs><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-62 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-48 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-34 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-20 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(-6 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(8 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(22 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(36 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(50 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(64 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><ellipse cx="312" cy="94" rx="39" ry="83" transform="rotate(78 312 94)" fill="none" stroke="url(#metal)" stroke-width="8"/><path fill="white" d="M240 12Q242 34 261 36Q242 37 240 60Q238 37 219 36Q238 34 240 12M266 126Q267 140 281 141Q267 142 266 156Q265 142 251 141Q265 140 266 126"/></svg><small>Telo. balance</small><h1>${fmt(balance)} <span style="font-size:.45em;letter-spacing:0">USDC</span></h1><small>Estimated value · Demo rates</small><div class=coins>${[fx[preferred],...fx.filter((_,i)=>i!==preferred)].map(([code, s, r]) => "<span><b>" + code + "</b><br>" + s + fmt(balance * r) + "</span>").join("")}</div></section>
${quick()}
<button class=rate onclick="rates()"><span>${fx[preferred][3]}<small>Demo rate</small></span><svg viewBox="0 0 90 34"><path fill="none" stroke="#00816e" stroke-width="2.5" d="M0 28L13 19L24 23L38 11L51 17L63 7L74 12L88 3"/></svg><span>1 USDC = ${fx[preferred][1]+fmt(fx[preferred][2])} &nbsp;›</span></button>
<h2>Recent activity <small style="float:right;font-weight:400">Bangkok time</small></h2><section class=ledger>${list()}</section>`;
    }
    let preferred=0;
const prefs={pin:true,bio:false,pay:true,login:true,news:false,language:'English',reset:false};
function accountView(){
 select(4);
 const [name,email,dob,country]=profile14();
 const group=(title,id,body)=>`<details><summary>${icon(id)}${title}</summary>${body}</details>`;
 const check=(key,title)=>`<label>${title}<input type=checkbox ${prefs[key]?'checked':''} onchange="prefs.${key}=this.checked"></label>`;
 a.innerHTML=`<div class=prefs><h2>Profile</h2>
 <div class=person><b>${name.split(' ').map(x=>x[0]).join('')}</b><div><strong>${name}</strong><small>✓ Verified · Demo account</small></div></div>
 <h2>Account</h2><section>
 ${group('Personal information',8,line('Name',name)+line('Email',email)+line('Born',dob)+line('Nationality',country)+'<p>Sample identity · Passport and selfie approved</p>')}
 ${group('Security',0,`<button onclick="askPin('change')">Change demo PIN</button><button class=secondary onclick="askPin('reset')">Reset demo PIN</button>`+check('bio','Biometric login')+`<button onclick="prefs.reset=true;this.textContent='Demo password reset ✓';this.disabled=true" ${prefs.reset?'disabled':''}>${prefs.reset?'Demo password reset ✓':'Simulate password reset'}</button><p>Demo controls only. Device security stays unchanged.</p>`)}
 ${group('Wallets & payment methods',5,line('Telo. wallet','Primary')+line('Coinbase','Demo link')+'<p>'+cards.join(' · ')+'</p><button onclick="wallet()">View wallets</button><p>Sample cards only</p>')}
 </section><h2>Preferences</h2><section>
 <button class=item onclick="rates()">${icon(6)}Travel rates</button>
 ${group('Currency & display',4,`<label>Preferred currency<select onchange="preferred=+this.value">${fx.map(([c],i)=>'<option value="'+i+'" '+(i===preferred?'selected':'')+'>'+c+'</option>').join('')}</select></label><p>Shown first on Home and selected in Travel rates.</p><label>Dark mode<input type=checkbox ${document.documentElement.classList.contains('light')?'':'checked'} onchange="toggleTheme()" id=darkPref></label><label>Language<select onchange="prefs.language=this.value">${['English','ไทย','Bahasa Melayu'].map(l=>'<option '+(l===prefs.language?'selected':'')+'>'+l+'</option>').join('')}</select></label><p>Demo preference only. Screens remain in English.</p>`)}
 ${group('Notifications',7,check('pay','Payments & transfers')+check('login','Sign-in alerts')+check('news','Offers')+'<p>No real alerts are sent.</p>')}
 </section><h2>Support</h2><section>
 ${group('Help & support',1,'<p>Checking a payment? Open Activity and tap a transaction for its details. For a pending verification, open View verification status on the locked home screen.</p><p>Offline demo · Live support unavailable</p>')}
 ${group('Privacy & data',8,'<p>Use sample details only. This demo uses no live identity checks or payment services. Logging out clears the session, settings and transaction changes.</p>')}
 </section><button class=exit onclick="logout14()">Log out</button></div>`;
}
    home();
    const cancel =
      '<button style="background:transparent" onclick="home()">Cancel</button>';
    let sampleIndex = 0;
    function readSample() {
      const sample = sampleIndex;
      sampleIndex = (sampleIndex + 1) % 3;
      startFlow(0, sample);
    }
    function scan() {
      select(2);
      let cells = "";
      for (let i = 0; i < 441; i++) {
        let x = i % 21,
          y = (i / 21) | 0;
        if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12))
          continue;
        if (Math.sin(i * 37 + sampleIndex * 7) > 0)
          cells += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
      }
      a.innerHTML = `<h2>Scan & Pay</h2><section class="hero scanner" style="text-align:center"><b>Center the merchant QR in the frame</b><div class=frame><svg style="position:static;display:block;background:white;margin:auto;width:80%;border-radius:12px" viewBox="-2 -2 25 25" fill="#103736">${cells}${["0 0", "14 0", "0 14"].map((p) => '<g transform="translate(' + p + ')"><path fill-rule="evenodd" d="M0 0H7V7H0Z M1 1H6V6H1Z M2 2H5V5H2Z"/></g>').join("")}</svg></div><small>Camera off · Demo sample ${sampleIndex + 1} of 3</small></section><p>Sample codes rotate after each scan.</p><button onclick="readSample()">Scan sample QR</button>${cancel}`;
    }
    function line(label, v) {
      return (
        "<div class=row><small>" + label + "</small><b>" + v + "</b></div>"
      );
    }
    const sheet = document.querySelector("dialog");
    const methods = ["Debit / Credit Card", "QR Scan", "Crypto Wallet Address"];
    const hints = [
      "Use a sample card",
      "Preview a scan without a camera",
      "Preview a USDC deposit address",
    ];
    function fund() {
      sheet.innerHTML =
        "<h2>Top up Telo.</h2><p>Choose a demo method</p>" +
        methods
          .map(
            (name, j) =>
              '<button aria-label="' +
              name +
              '" onclick="fundingPreview(' +
              j +
              ')">' +
              icon([3, 0, 5][j]) +
              "<span>" +
              name +
              "<small>" +
              hints[j] +
              "</small></span>›</button>",
          )
          .join("") +
        '<button onclick="sheet.close()">Cancel</button>';
      sheet.showModal();
    }
    function fundingPreview(j) {
      sheet.close();
      startFlow(3 + j, j === 1 ? 0 : 3);
    }
    function rates(n = preferred) {
      select(4);
      const [code, s, r, name] = fx[n];
      a.innerHTML = `<button class=pback onclick="accountView()">← Profile</button><h2>Travel rates</h2>${tabs(
        fx.map((f) => f[0]),
        n,
        "rates",
      )}<section class=hero><small>${name} · Demo rate</small><h1>${s + fmt(r)}</h1>per USDC</section><h2>Currency guide · ${code}</h2><section>${[5, 10, 20, 50, 100].map((v) => line(v + " USDC", s + fmt(v * r))).join("")}</section><p>Demo rates · No Telo. fee on payments or transfers.</p><button onclick="scan()">Scan & Pay</button>`;
    }
    function sendDemo() {
      routes(1);
    }
    function receiveDemo() {
      routes(2);
    }
    const rails = ["PromptPay", "DuitNow", "PayNow", "External crypto wallet"];
    const countries = ["🇹🇭 Thailand", "🇲🇾 Malaysia", "🇸🇬 Singapore"];
    const prefixes = ["+66 8•• •••", "+60 1•• •••", "+65 8•••"];
    const people = ["Narin P.", "Mei L.", "Jia T."];
    const shops = ["Mali Café", "Bukit Bakery", "Bay Bistro"];
    const networks = ["Base", "Ethereum", "Solana"];
    const titles = ["Scan & Pay", "Send", "Receive", ...methods];

    let draft, quoteData;
    function routes(k) {
      select(1);
      a.innerHTML = `<h2>${k === 1 ? "Send to" : "Receive via"}</h2><p>${k === 1 ? "Send USDC to a wallet or local currency to a linked bank account or e-wallet." : "Preview a USDC deposit or a local QR request."}</p><div class=routes>${[3, 0, 1, 2].map((n) => '<button aria-label="' + rails[n] + '" onclick="startFlow(' + k + "," + n + ')">' + icon(n === 3 ? 5 : k === 1 ? 1 : 0) + "<span>" + rails[n] + "<small>" + (n === 3 ? "USDC · Choose network" : countries[n] + " · " + fx[n][0] + " · " + (k === 1 ? "Mobile number" : "QR request")) + "</small></span>›</button>").join("")}</div><p>Simulation only. Never enter real account details.</p>${cancel}`;
    }
    function startFlow(k, n = 0) {
      draft = {
        k,
        n,
        source: 0,
        network: 0,
        id: n === 3 ? "DEMO-A4B2" : "4821",
        amount: n === 3 ? (k === 3 ? "100" : "25") : ["350", "44", "13"][n],
        card: 0,
      };
      editFlow();
    }
    function options(items, n) {
      return items
        .map(
          (v, i) =>
            '<option value="' +
            i +
            '" ' +
            (n === i ? "selected" : "") +
            ">" +
            v +
            "</option>",
        )
        .join("");
    }
    const cards = ["Visa •••• 4242", "Mastercard •••• 8080"];
    function editFlow() {
      quoteData = null;
      const { k, n, network, id, amount, card } = draft;
      select(k === 0 ? 2 : 1);
      const local = n < 3;
      let inputs = "";
      if (k === 3)
        inputs =
          "<label>Sample card<select name=card>" +
          options(cards, card) +
          "</select><small>Demo only · No card details needed</small></label>";
      else if (local) {
        if (k === 0)
          inputs = `<div class=detected><div><b>${shops[n]}</b><small>${rails[n]} QR · ${fx[n][0]}</small></div><span>✓ Detected</span></div>`;
        if (k === 4)
          inputs =
            "<label>QR method and currency<select name=rail>" +
            options(
              rails.slice(0, 3).map((r, i) => r + " QR · " + fx[i][0]),
              n,
            ) +
            "</select></label>";
        if (k === 1)
          inputs +=
            '<label>Test mobile · last 4 digits<input name=proxy maxlength=4 inputmode=numeric value="' +
            id +
            '"><small>' +
            prefixes[n] +
            " XXXX · Linked bank account or e-wallet</small></label>";
      } else {
        inputs =
          "<label>USDC network<select name=network>" +
          options(networks, network) +
          "</select></label>";
        if (k === 1)
          inputs +=
            '<label>Test wallet address<input name=proxy maxlength=13 value="' +
            id +
            '"><small>Use DEMO- followed by 4–8 letters or digits.</small></label>';
      }
      a.innerHTML = `<h2>${titles[k]}${k === 1 || k === 2 ? " · " + rails[n] : ""}</h2>${k < 2 ? "" : "<section class=hero><small>Telo. balance</small><h1 class=money>" + fmt(balance) + " USDC</h1></section>"}<p>Simulation only. Use test details. No funds move.${k === 5 ? " The $0.30 demo network fee is waived for credits of 200 USDC or more. The 1% Telo. fee still applies." : ""}</p><form autocomplete=off onsubmit="event.preventDefault();reviewFlow(this)" oninput="refreshQuote(this)">${k < 2 ? "<fieldset class=sources><legend>Pay from</legend>" + wallets.map((w, i) => '<label><input type=radio name=source value="' + i + '" ' + (i === draft.source ? "checked" : "") + "><span>" + w + "<small>" + money(available(i)) + "</small></span></label>").join("") + "</fieldset>" : ""}<section class=entry>${inputs}<label><span id=unit></span><input name=amount aria-label="Amount" inputmode=decimal maxlength=12 value="${amount}"></label></section><div id=preview aria-live=polite></div><p role=alert id=issues></p><button>Review</button></form>${k ? '<button class=secondary onclick="' + (k >= 3 ? "fund()" : "routes(" + k + ")") + '">Change method</button>' : ""}${cancel}`;
      refreshQuote(a.querySelector("form"));
    }
    function refreshQuote(form) {
      const f = form.elements,
        k = draft.k,
        n = Number(f.rail?.value ?? draft.n),
        net = Number(f.network?.value ?? draft.network),
        card = Number(f.card?.value ?? 0);
      const id = f.proxy?.value.trim().toUpperCase() || "",
        amount = f.amount.value.trim().replace(",", ".");
      const local = n < 3,
        out = k < 2,
        crypto = !local && k !== 3;
      const [code, s, r] = local ? fx[n] : ["USDC", "", 1];
      const method = local
        ? rails[n] + (k === 1 ? " mobile" : " QR")
        : crypto
          ? "USDC · " + networks[net]
          : "Card top-up";
      const mask = local
        ? k === 1
          ? prefixes[n] + " " + (/^\d{4}$/.test(id) ? id : "XXXX")
          : "QR •••• " + [3102, 6204, 9158][n]
        : crypto
          ? k === 1
            ? "DEMO-••••" +
              (/^DEMO-[A-Z0-9]{4,8}$/.test(id) ? id.slice(-4) : "")
            : "DEMO-" + networks[net].toUpperCase() + "-ONLY"
          : cards[card];
      const name =
        k === 0
          ? shops[n]
          : k === 1
            ? local
              ? people[n]
              : "External wallet"
            : k === 2
              ? local
                ? "Sample QR payer"
                : "External wallet"
              : "Wallet top-up";
      const label =
        k === 0
          ? "Sample merchant"
          : k === 1
            ? "Sample recipient"
            : k === 2
              ? "Sample sender"
              : "Destination";
      const recipient = k >= 3 ? "Telo. wallet" : name;
      const info =
        method +
        " · " +
        mask +
        "<br>" +
        label +
        " · " +
        recipient +
        (k === 1 ? " (unverified)" : "") +
        (local && k !== 1 ? " · Sample QR" : "");
      document.getElementById("unit").textContent =
        (k === 0
          ? "Merchant receives"
          : k === 1
            ? "Recipient gets"
            : k === 2
              ? "Request amount"
              : k === 4
                ? "Before fee"
                : k >= 3
                  ? "Wallet credit"
                  : "Amount") +
        " (" +
        code +
        ")";
      const box = document.getElementById("preview");
      box.innerHTML = k === 0 ? "Demo quote" : info;
      document.getElementById("issues").textContent = "";
      if (k === 1 && !(local ? /^\d{4}$/ : /^DEMO-[A-Z0-9]{4,8}$/).test(id))
        return (
          "Use " +
          (local ? "four test digits." : "a test address such as DEMO-B123.")
        );
      if (
        !/^(?:\d{1,8}(?:\.\d{1,2})?|\.\d{1,2})$/.test(amount) ||
        Number(amount) <= 0
      )
        return "Enter a positive amount with up to two decimal places.";
      const cents = Math.round(Number(amount) * 100),
        base = Math.round((cents * 100) / Math.round(r * 100)),
        total = base,
        costs =
          k >= 3 ? topupLines(k, base, n, cents) : [["Telo. fee", "0.00 USDC"]];
      if (!base) return "Enter an amount worth at least 0.01 USDC.";
      const fiat = s + fmt(cents / 100),
        rate = "1 USDC = " + s + fmt(r);
      box.innerHTML +=
        "<br>" +
        (local ? rate + "<br>" : "") +
        costs.map(([key, val]) => key + " · <b>" + val + "</b>").join("<br>") +
        (k < 3
          ? "<br><b>" +
            (out ? "You pay " : "Telo. receives ") +
            money(total) +
            "</b>"
          : "");
      const source = out ? Number(f.source.value) : 0;
      if (out && total > available(source))
        return "Insufficient funds in " + wallets[source] + ".";
      const data =
        (out ? line("Pay from", wallets[source]) : "") +
        line(label, recipient) +
        line("Demo method", method) +
        line(
          k === 3
            ? "Sample card"
            : local && k === 1
              ? "Test mobile"
              : crypto
                ? "Demo address"
                : "Sample QR",
          mask,
        ) +
        (local
          ? line(out ? "Local payout" : "Local amount", fiat + " " + code) +
            line("Demo rate", rate) +
            (k === 4 ? "" : line("Converted", money(base)))
          : "") +
        costs.map(([key, val]) => line(key, val)).join("");
      return {
        total,
        data,
        name,
        local,
        fiat,
        method,
        mask,
        costs,
        fields: { k, n, source, network: net, id, amount, card },
      };
    }
    function reviewFlow(form) {
      const q = refreshQuote(form);
      if (typeof q === "string") {
        document.getElementById("issues").textContent = q;
        return;
      }
      draft = q.fields;
      quoteData = q;
      renderFlow(false);
    }
    function renderFlow(done) {
      const { k } = draft,
        { total, data } = quoteData;
      select(k === 0 ? 2 : 1);
      a.innerHTML = `<h2>${done ? "Demo receipt" : "Review · " + titles[k]}</h2><section class=hero><small>${done ? (k < 2 ? "✓ Paid from " + wallets[draft.source] : "✓ Received in Telo.") : k < 2 ? "You pay" : k >= 3 ? "Wallet credit" : "You receive"}</small><h1 class=money>${money(total)}</h1></section><p>Simulation only · Sample identities are unverified.</p><section class=review>${data}${line(done ? "Wallet balance" : "Balance after", money(available(draft.source) + (done ? 0 : k < 2 ? -total : total)))}</section>${done ? '<button onclick="home()">Done</button><button class=secondary onclick="activity()">View activity</button>' : '<button onclick="completeFlow()">' + (k === 2 ? "Simulate receipt" : k >= 3 ? "Confirm demo top-up" : "Confirm demo payment") + '</button><button class=secondary onclick="editFlow()">Edit details</button>' + cancel}`;
    }
    function completeFlow(){askPin("pay",finishFlow)} function finishFlow() {
      if (!quoteData) return;
      const { k } = draft,
        { total, name, local, fiat, method, mask, costs } = quoteData;
      adjust(draft.source, k < 2 ? -total : total);
      const type = k === 0 ? 1 : k >= 3 ? 2 : 3;
      const sign = k < 2 ? "−" : "+";
      record(
        type,
        name,
        sign + (local && k !== 4 ? fiat : money(total)),
        local && k !== 4
          ? money(total)
          : k === 3
            ? "Card"
            : k === 4
              ? "QR scan"
              : k === 5
                ? "Crypto address"
                : k === 1
                  ? "Sent"
                  : "Received",
        new Date(),
        k < 2 ? wallets[draft.source] : "",
        { method, mask, costs },
      );
      renderFlow(true);
      quoteData = null;
    }
    let pendingMove = null;
    function moveFunds(from = 0, amount = "") {
      select(1);
      pendingMove = null;
      const side = (label, i) =>
        '<div class="pair row"><small>' +
        label +
        "</small><b>" +
        wallets[i] +
        "<small>" +
        money(available(i)) +
        "</small></b></div>";
      a.innerHTML = `<h2>Transfer between wallets</h2><section>${side("From", from)}<button class=swap onclick="moveFunds(${1 - from},document.getElementById('moveAmount').value)">⇅ Swap direction</button>${side("To", 1 - from)}</section><form onsubmit="event.preventDefault();reviewMove(${from},this.elements.amount.value)"><section class=entry><label>Amount (USDC)<input id=moveAmount name=amount inputmode=decimal maxlength=12 placeholder="0.00" autocomplete=off></label></section><p>Demo fee · 0.00 USDC. No conversion or blockchain transfer.</p><p id=issues role=alert></p><button>Review transfer</button></form><button class=secondary onclick="wallet()">Cancel</button>`;
      document.getElementById("moveAmount").value = amount;
    }
    function reviewMove(from, raw) {
      const value = raw.trim().replace(",", "."),
        cents = Math.round(Number(value) * 100),
        issue = document.getElementById("issues");
      if (!/^(?:\d{1,8}(?:\.\d{1,2})?|\.\d{1,2})$/.test(value) || cents < 1) {
        issue.textContent =
          "Enter a positive amount with up to two decimal places.";
        return;
      }
      if (cents > available(from)) {
        issue.textContent = "Insufficient funds in " + wallets[from] + ".";
        return;
      }
      pendingMove = { from, cents };
      moveReceipt(false, pendingMove);
    }
    function moveReceipt(done, { from, cents }) {
      select(1);
      const after = (i) =>
        money(available(i) + (done ? 0 : i === from ? -cents : cents));
      a.innerHTML = `<h2>${done ? "Demo transfer complete" : "Review transfer"}</h2><section class=hero><small>Between your wallets</small><h1 class=money>${money(cents)}</h1></section><section class=review>${line("From", wallets[from]) + line("To", wallets[1 - from]) + line("Demo fee", "0.00 USDC")}</section><h2>${done ? "Updated balances" : "Balances after transfer"}</h2><section class=review>${line(wallets[0], after(0)) + line(wallets[1], after(1))}</section>${done ? '<button onclick="wallet()">Back to wallet</button><button class=secondary onclick="activity()">View activity</button>' : '<button onclick="commitMove()">Confirm demo transfer</button><button class=secondary onclick="moveFunds(' + from + ",(" + cents + '/100).toFixed(2))">Edit transfer</button><button class=secondary onclick="wallet()">Cancel</button>'}`;
    }
    function commitMove(){askPin("pay",finishMove)} function finishMove() {
      if (!pendingMove) return;
      const move = pendingMove,
        { from, cents } = move;
      pendingMove = null;
      if (cents > available(from)) return moveFunds(from);
      adjust(from, -cents);
      adjust(1 - from, cents);
      record(
        3,
        from ? "Coinbase → Telo." : "Telo. → Coinbase",
        money(cents),
        "Between wallets",
        new Date(),
        wallets[from],
        {
          to: wallets[1 - from],
          method: "Wallet transfer",
          fee: 0,
          mask: "MOVE-" + (entries.length + 1),
        },
      );
      moveReceipt(true, move);
    }
