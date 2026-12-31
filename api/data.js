// Structured data tabs + Q4 2026 seed for My Family Budget (batch 2, card fee batch 3).
//
// Tabs in the same spreadsheet as Expenses: Portfolio, Savings, Recurring,
// Manual, Meta, Cards. Created with headers if missing. Every seeded row
// carries an as-of date and a source, so stale figures are visible.
//
// Seeding is idempotent: every seeded row has a deterministic ID and is
// only inserted when that ID is not already present. Running the seed
// twice adds nothing the second time. Nothing is overwritten silently.
//
// Auth: same as every other endpoint — requireAuth + same-origin cors.
// No new environment variables: GOOGLE_SHEET_ID + GOOGLE_SERVICE_ACCOUNT.
const { requireAuth, cors } = require('./_auth');

const SHEET_ID = process.env.GOOGLE_SHEET_ID;

const TABS = {
  Portfolio: ['ID', 'Holding', 'Platform', 'Units', 'AvgCost', 'Currency', 'Ticker', 'ValueILS', 'AsOf', 'Source', 'Group', 'Note'],
  Savings: ['ID', 'Account', 'Owner', 'Balance', 'MonthlyDeposit', 'AsOf', 'Source', 'Group', 'Note'],
  Recurring: ['ID', 'Name', 'Amount', 'Frequency', 'AnchorMonth', 'DueDay', 'Category', 'Type', 'AsOf', 'Source'],
  Manual: ['ID', 'Item', 'Value', 'AsOf', 'Source'],
  Meta: ['ID', 'Section', 'LastReconciled', 'Source', 'ConfirmedByIsaac', 'Note'],
  Cards: ['ID', 'Issuer', 'Last4', 'Kind', 'ChargeDay', 'MonthlyFee', 'FeeStatus', 'Phone', 'CallScript', 'NegotiationLog', 'AsOf', 'Source'],
};
const MAX_ROW_CELLS = 20;
const MAX_CELL_LEN = 2000;

// ── Seed rows (exact figures only, each with as-of + source) ──────────────
const SEED = {
  Cards: [
    ['card-2231', 'Cal', '2231', 'Credit card (Diners/CashPro)', 10, 0, 'Fee waived (₪0 on Q4 2026 statements) — check waiver expiry', '03-572-6444 (Cal)', 'Card ending 2231. I want the card fee cancelled in full. If you cannot, cancel the card today. Please confirm in writing either way.', '', '2026-12-30', 'Q4 2026 statements in Drive; Isaac 2026-12-30'],
    ['card-3721', 'Cal', '3721', 'Credit card (Visa HTZ)', 10, 0, 'Fee waived (₪0 on Q4 2026 statements) — check waiver expiry', '03-572-6444 (Cal)', 'Card ending 3721. I want the card fee cancelled in full. If you cannot, cancel the card today. Please confirm in writing either way.', '', '2026-12-30', 'Q4 2026 statements in Drive; Isaac 2026-12-30'],
    ['card-4646', 'Isracard', '4646', 'Credit card', 10, 17.90, 'Cancellation requested 2026-12-30 — fee only waived if spending over ₪500/month, Isaac declined. Cellcom moving to card 2231.', '*6272 / 03-6364400', 'Card ending 4646. I want the card fee cancelled in full, with no spending condition. If you cannot, cancel the card today. Please confirm in writing either way.', '2026-12-30: Isaac called Isracard; waiver offered only if spending over ₪500/month; he told them to cancel the card (unused, Rami Levy paid by debit). Cancellation department to call within two business days; if unreachable they cancel anyway.', '2026-12-30', 'Q4 2026 statements (Cellcom + ₪17,90 fee); Isaac call 2026-12-30'],
    // Batch 4: Isaac confirmed 2026-12-31 the ₪7,90/month fee IS his 8771
    // debit card, not negotiable unless cancelled. Existing sheets get the
    // confirmed wording via upsert-on-load in index.html, only from the
    // batch-3 UNCONFIRMED state or the original seed state.
    ['card-8771', 'Bank debit', '8771', 'Debit card', '', 7.90, 'Bank debit fee ₪7,90/month on the 8771 debit card — not negotiable unless cancelled (Isaac confirmed 31 Dec 2026). Pays arnona/electric/gas and Rami Levy.', '*2407 (Hapoalim)', '', '2026-12-31: Isaac reported ₪7,90/month bank debit fee, not negotiable unless cancel; confirmed same day it is the 8771 debit card.', '2026-12-31', 'Isaac 2026-12-31 (fee and card confirmed)'],
  ],
  Recurring: [
    ['rec-rent', 'Rent', 3800, 'monthly', '2026-10', 1, '🏠 Housing', 'bank', '2026-12-30', 'Bank confirmation letters Nov/Dec 2026 in Drive'],
    ['rec-vaad', 'Vaad Bayit', 400, 'bimonthly', '2026-11', 1, '🏠 Housing', 'bim', '2026-12-30', 'Vaad Nov-Dec 2026 payment in Drive'],
    ['rec-gemel-yitsy', 'Kupat Gemel — Yitsy', 600, 'monthly', '2026-10', '', '💰 Savings', 'reg', '2026-12-30', 'Standing order; Isaac confirmed ran all Q4 2026'],
    ['rec-gemel-shulamit', 'Kupat Gemel — Shulamit', 600, 'monthly', '2026-10', '', '💰 Savings', 'reg', '2026-12-30', 'Standing order; Isaac confirmed ran all Q4 2026'],
    ['rec-gemel-ayala', 'Kupat Gemel — Ayala', 600, 'monthly', '2026-10', '', '💰 Savings', 'reg', '2026-12-30', 'Standing order; Isaac confirmed ran all Q4 2026 (girls kept separate)'],
    ['rec-gemel-meital', 'Kupat Gemel — Meital', 600, 'monthly', '2026-10', '', '💰 Savings', 'reg', '2026-12-30', 'Standing order; Isaac confirmed ran all Q4 2026 (girls kept separate)'],
    ['rec-psagot', 'Psagot monthly plan (Invesco 600 + More 300 + SCHD 300)', 1200, 'monthly', '2026-12', '', '💰 Savings', 'reg', '2026-12-30', 'Isaac confirmed first ran December 2026'],
  ],
  Manual: [
    ['manual-hapoalim', 'Hapoalim balance', 2000, '2026-12-27', 'Isaac 2026-12-27 (after ₪1.000 electric bill); Isaac updates on the 11th data day'],
  ],
  Meta: [
    ['meta-q4-2026', 'Expenses Q4 2026', '2026-12-30', 'q4-2026-reconciliation.md from Drive documents', 'Partial', 'Oct documented ₪10.326,00 excl. rent (no bank letter); Nov ₪16.851,44; Dec ₪13.998,75; savings Oct/Nov ₪2.400, Dec ₪3.600'],
    ['meta-portfolio', 'Portfolio', '2026-12-24', 'Holdings tracker 2026-12-24 (Mizrahi/Psagot screenshots)', 'Yes', 'Seeded 2026-12-30 at Isaac request: Mizrahi bonds+ETFs, Psagot VWRP/SCHD/More/Invesco, cash buffers, England reserve. Hapoalim cross-ref only (Manual tab).'],
    ['meta-savings', 'Savings', '2026-12-30', 'Isaac confirmed mapping + balances 2026-12-30; Harel PDFs Oct-Nov 2026 in Drive', 'Yes', 'Harel gemel mapped by account last-4 (Meital 2584, Isaac (Yitsy) 5667, Ayala 5730, Shulamit 7562; adult accounts are separate, in each name, same shared goal), Shulamit and Yitsy ₪95.443, Ayala ₪49.535, Meital ₪36.952 at 2026-12-30 (three separate figures, no all-four total), ₪600/month each. Pension + keren hishtalmut full picture remains Oct/Nov 2026, labelled as-of.'],
    ['meta-harel-dec-screenshot', 'Harel gemel Dec screenshot', '2026-12-30', 'Isaac confirmed mapping + balances 2026-12-30', 'Yes', 'Mapping resolved 2026-12-30: the three accounts in the 2026-12-24 screenshot (₪85.326 / ₪49.157 / ₪36.669, total ₪171.151) were Isaac (Yitsy) (ending 5667), Ayala (5730) and Meital (2584). Shulamit (7562) was the fourth account, not in that screenshot total. Balances updated to 2026-12-30 in Savings tab.'],
    ['meta-cards', 'Cards', '2026-12-30', 'Q4 statements + Isaac Isracard call', 'Yes', '4646 cancellation requested; Cellcom to move to 2231'],
  ],
  Portfolio: [
    // Mizrahi investments — screenshots 2026-12-23/24, holdings tracker
    ['pf-rabobank', 'Rabobank 4.55% bond (matures 30 Aug 2029)', 'Mizrahi', 25000, 103.83, 'GBP', 'XS0228265574', 103789.39, '2026-12-23', 'Holdings tracker 2026-12-24 (Mizrahi screenshot)', 'Investments', 'Nominal GBP 25,000; price 98.32; value £24.579,50. Hold to maturity / transfer in kind if confirmed.'],
    ['pf-rabobank-accrued', 'Rabobank accrued interest', 'Mizrahi', '', '', 'GBP', 'XS0228265574', 1592.25, '2026-12-23', 'Holdings tracker 2026-12-24', 'Investments', '£377,08 accrued; not a separate holding, resets when coupon pays.'],
    ['pf-goldman', 'Goldman Sachs 3.125% bond (matures 25 Jul 2029)', 'Mizrahi', 25000, 98.33, 'GBP', 'XS1859424902', 99686.08, '2026-12-23', 'Holdings tracker 2026-12-24 (Mizrahi screenshot)', 'Investments', 'Nominal GBP 25,000; price 94.43; value £23.607,75. Hold to maturity / transfer in kind if confirmed.'],
    ['pf-goldman-accrued', 'Goldman Sachs accrued interest', 'Mizrahi', '', '', 'GBP', 'XS1859424902', 1418.96, '2026-12-23', 'Holdings tracker 2026-12-24', 'Investments', '£336,04 accrued; not a separate holding, resets when coupon pays.'],
    ['pf-is15', 'iShares IS15 £ Corp Bond 0-5yr ETF', 'Mizrahi', 295, 102.13, 'GBP', 'IE00B5L65R35', 126111.32, '2026-12-24', 'Holdings tracker 2026-12-24 (Mizrahi screenshot)', 'Investments', 'Price 101.24; value £29.865,80. Transfer in kind to Psagot planned.'],
    ['pf-vusa', 'Vanguard S&P 500 VUSA ETF', 'Mizrahi', 93, 107.25, 'GBP', 'IE00B3XXRP09', 43043.91, '2026-12-24', 'Holdings tracker 2026-12-24 (Mizrahi screenshot)', 'Investments', 'Price 109.61; value £10.193,70. Transfer in kind to Psagot planned.'],
    ['pf-cnx1', 'iShares Nasdaq CNX1 ETF', 'Mizrahi', 7, 1320.70, 'GBP', 'IE00B53SZB19', 37163.52, '2026-12-24', 'Holdings tracker 2026-12-24 (Mizrahi screenshot)', 'Investments', 'Price £1.257,30; value £8.801,10. Transfer in kind to Psagot planned.'],
    // Psagot holdings — screenshots 2026-12-24
    ['pf-vwrp', 'Vanguard FTSE All-World VWRP', 'Psagot', 67, 146.16, 'GBP', 'VWRP.L', 40350, '2026-12-24', 'Holdings tracker 2026-12-24 (Psagot screenshot)', 'Investments', 'Price £141,54; value £9.556,88, ILS value approx. at ~4,22 ₪/£.'],
    ['pf-schd', 'SCHD Schwab US Dividend Equity ETF', 'Psagot', 2, 35.41, 'USD', 'SCHD', 228, '2026-12-24', 'Holdings tracker 2026-12-24 (Psagot screenshot)', 'Investments', 'Price $34,51; value $69,02, ILS approx. Monthly ₪300 accumulated, bought quarterly.'],
    ['pf-more', 'More Liquidity Management Money Market', 'Psagot', 274, 109.40, 'ILS (agorot)', '5139324', 299.98, '2026-12-24', 'Holdings tracker 2026-12-24 (Psagot screenshot)', 'Investments', 'Price 109,48 agorot. Buffer money, not growth. Monthly ₪300.'],
    ['pf-invesco', 'Invesco FTSE All-World UCITS ETF', 'Psagot', 20, 2914, 'ILS (agorot)', '1209220 / IE000716YHJ7', 598.40, '2026-12-24', 'Holdings tracker 2026-12-24 (Psagot screenshot)', 'Investments', 'Price 2.992 agorot. Monthly ₪600; lump sum planned.'],
    // Buffers / cash
    ['pf-mizrahi-current', 'Mizrahi current account', 'Mizrahi', '', '', 'ILS', '', 131639.36, '2026-12-24', 'Holdings tracker 2026-12-24 (Mizrahi screenshot)', 'Buffers & cash', 'Includes ₪20.000 set aside for Shulamit keren hishtalmut 2027 and lump sum awaiting deployment.'],
    ['pf-psagot-cash', 'Psagot cash', 'Psagot', '', '', 'ILS/USD/GBP', '', 832, '2026-12-24', 'Holdings tracker 2026-12-24 (Psagot screenshot)', 'Buffers & cash', 'ILS ₪315 + USD $0,42 + GBP £122,06; ILS total approx.'],
    ['pf-england-barclays', 'England reserve (Barclays)', 'Barclays UK', 26000, '', 'GBP', '', 109800, '2026-12-24', 'Holdings tracker 2026-12-24 (Isaac confirmed ~£26.000)', 'Buffers & cash', 'Approx. £26.000 at ~4,22 ₪/£. Passive emergency reserve.'],
    ['pf-hapoalim-xref', 'Hapoalim buffer (see Manual tab)', 'Hapoalim', '', '', 'ILS', '', '', '2026-12-27', 'Manual tab: Isaac 2026-12-27', 'Buffers & cash', 'Cross-reference only, value intentionally blank here to avoid double-counting. Manual tab holds ₪2.000 as of 2026-12-27; Isaac updates on the 11th.'],
  ],
  Savings: [
    // Harel kupat gemel lehashkaa — mapped by account last-4, balances 2026-12-30
    ['sav-gemel-isaac', 'Isaac (Yitsy) — Harel gemel, shared goal with Shulamit, ending 5667', 'Isaac (Yitsy)', 85984, 600, '2026-12-30', 'Isaac confirmed mapping + balances 2026-12-30', 'Harel kupat gemel — Isaac & Shulamit combined (separate accounts, shared goal)', 'History: ₪83.595 at 2026-10-12 (S&P 500 track ₪28.739 + equities track ₪54.856); ₪85.326 in 2026-12-24 screenshot. Management fee 0,6%.'],
    ['sav-gemel-shulamit', 'Shulamit — Harel gemel, shared goal with Isaac, ending 7562', 'Shulamit', 9459, 600, '2026-12-30', 'Isaac confirmed mapping + balances 2026-12-30', 'Harel kupat gemel — Isaac & Shulamit combined (separate accounts, shared goal)', 'History: ₪8.149,29 at 2026-11-01. Fourth account, not in the 2026-12-24 three-account screenshot total. Management fee 0,6%.'],
    ['sav-gemel-ayala', 'Harel kupat gemel lehashkaa (account ending 5730)', 'Ayala', 49535, 600, '2026-12-30', 'Isaac confirmed mapping + balances 2026-12-30', 'Harel kupat gemel — girls (separate)', 'History: ₪41.560 at 2026-10-12; ₪49.157 in 2026-12-24 screenshot. Girls money: kept separate from Isaac portfolio and ratings (Isaac rule 2026-12-24).'],
    ['sav-gemel-meital', 'Harel kupat gemel lehashkaa (account ending 2584)', 'Meital', 36952, 600, '2026-12-30', 'Isaac confirmed mapping + balances 2026-12-30', 'Harel kupat gemel — girls (separate)', 'History: ₪35.229 at 2026-10-12; ₪36.669 in 2026-12-24 screenshot. Girls money: kept separate from Isaac portfolio and ratings (Isaac rule 2026-12-24).'],
    // Full picture: pension + keren hishtalmut (Oct-Nov 2026 documents)
    ['sav-pension-harel', 'Harel comprehensive pension (inactive, previous jobs)', 'Isaac', 583521, '', '2026-10-14', 'Drive Oct 2026 pension summary (holdings tracker)', 'Pension & keren hishtalmut (full picture)', 'Deposit fee 1,5%, accumulation fee 0,05%, return shown 7,43%. Current pension runs through payslip.'],
    ['sav-hishtalmut-meitav-1', 'Keren hishtalmut Meitav (inactive)', 'Isaac', 113681, '', '2026-10-14', 'Drive Oct 2026 summary (holdings tracker)', 'Pension & keren hishtalmut (full picture)', 'Management fee 0,45%. Consolidation planned 2027.'],
    ['sav-hishtalmut-meitav-2', 'Keren hishtalmut Meitav (inactive)', 'Isaac', 56996, '', '2026-10-14', 'Drive Oct 2026 summary (holdings tracker)', 'Pension & keren hishtalmut (full picture)', 'Management fee 0,45%. Consolidation planned 2027.'],
    ['sav-hishtalmut-harel', 'Keren hishtalmut Harel (inactive)', 'Isaac', 12613, '', '2026-10-14', 'Drive Oct 2026 summary (holdings tracker)', 'Pension & keren hishtalmut (full picture)', 'Management fee 0,6%. Consolidation planned 2027.'],
    ['sav-hishtalmut-more', 'Keren hishtalmut More (active)', 'Isaac', 1551, '', '2026-10-14', 'Drive Oct 2026 summary (holdings tracker)', 'Pension & keren hishtalmut (full picture)', 'Management fee 0,69%.'],
    ['sav-hishtalmut-migdal', 'Keren hishtalmut Migdal (owner to confirm)', 'Unconfirmed — likely Shulamit', 20700, '', '2026-11-01', 'Drive Nov 2026 balance doc (holdings tracker)', 'Pension & keren hishtalmut (full picture)', 'Withdrawable from 31 Oct 2032; fee shown 0%. Owner unconfirmed; Shulamit 2026 deposit ₪20.566 to Migdal on 2026-11-06 may be this account — confirm mapping.'],
  ],
};

// Q4 2026 expense lines for the Expenses tab: [id, month, name, amount, datePaid, category, type]
// Exact figures from q4-2026-reconciliation.md. October rent is included
// but labelled honestly: known recurring, no bank confirmation letter, and
// NOT part of the documented October subtotal of ₪10.326,00.
const Q4_EXPENSES = [
  // October 2026 — documented ₪10.326,00 + rent (undocumented) + savings ₪2.400
  ['q4-2026-10-card-2231', '2026-10', 'Card 2231 statement (charged 10/10)', 6343.30, '2026-10-10', '💳 Credit Card', 'cc'],
  ['q4-2026-10-card-3721', '2026-10', 'Card 3721 statement (charged 10/10)', 3350.88, '2026-10-10', '💳 Credit Card', 'cc'],
  ['q4-2026-10-card-4646', '2026-10', 'Card 4646 Isracard (total inferred from repayment line — confirm)', 535.67, '2026-10-11', '💳 Credit Card', 'cc'],
  ['q4-2026-10-gas', '2026-10', 'Gas (period 07/26-08/26, due 05/10)', 96.15, '2026-10-05', '🔥 Gas', 'bim'],
  ['q4-2026-10-rent', '2026-10', 'Rent (known recurring — no bank confirmation letter in Drive)', 3800, '2026-10-01', '🏠 Housing', 'bank'],
  ['q4-2026-10-savings-gemel', '2026-10', 'Kupat gemel savings ₪600 x 4', 2400, '2026-10-01', '💰 Savings', 'reg'],
  // November 2026 — documented ₪16.851,44 + savings ₪2.400
  ['q4-2026-11-rent', '2026-11', 'Rent', 3800, '2026-11-01', '🏠 Housing', 'bank'],
  ['q4-2026-11-fee-rent', '2026-11', 'Bank transfer fee (rent)', 1.75, '2026-11-01', '🏦 Bank Fees', 'bank'],
  ['q4-2026-11-vaad', '2026-11', 'Vaad bayit (covers Nov-Dec)', 400, '2026-11-01', '🏠 Housing', 'bim'],
  ['q4-2026-11-fee-vaad', '2026-11', 'Bank transfer fee (vaad)', 1.75, '2026-11-01', '🏦 Bank Fees', 'bank'],
  ['q4-2026-11-arnona', '2026-11', 'Arnona + guard + water + sewage (debit 8771)', 1851.90, '2026-11-01', '🏢 Arnona', 'bim'],
  ['q4-2026-11-electric', '2026-11', 'Electric (21/08-26/10, debit 8771)', 1222.54, '2026-11-01', '💡 Electricity', 'bim'],
  ['q4-2026-11-gas', '2026-11', 'Gas (period 09/26-10/26, due 27/11)', 113.82, '2026-11-27', '🔥 Gas', 'bim'],
  ['q4-2026-11-card-2231', '2026-11', 'Card 2231 statement final (charged 10/11)', 3761.38, '2026-11-10', '💳 Credit Card', 'cc'],
  ['q4-2026-11-card-3721', '2026-11', 'Card 3721 statement final (charged 10/11)', 5157.26, '2026-11-10', '💳 Credit Card', 'cc'],
  ['q4-2026-11-card-4646', '2026-11', 'Card 4646 Isracard (Cellcom 523,14 + fee 17,90)', 541.04, '2026-11-10', '💳 Credit Card', 'cc'],
  ['q4-2026-11-savings-gemel', '2026-11', 'Kupat gemel savings ₪600 x 4', 2400, '2026-11-01', '💰 Savings', 'reg'],
  // December 2026 — documented ₪13.998,75 + savings ₪3.600
  ['q4-2026-12-rent', '2026-12', 'Rent', 3800, '2026-12-03', '🏠 Housing', 'bank'],
  ['q4-2026-12-fee-rent', '2026-12', 'Bank transfer fee (rent)', 1.75, '2026-12-03', '🏦 Bank Fees', 'bank'],
  ['q4-2026-12-card-2231', '2026-12', 'Card 2231 statement (charged 10/12)', 5271.30, '2026-12-10', '💳 Credit Card', 'cc'],
  ['q4-2026-12-card-3721', '2026-12', 'Card 3721 statement (charged 10/12)', 4398.61, '2026-12-10', '💳 Credit Card', 'cc'],
  ['q4-2026-12-card-4646', '2026-12', 'Card 4646 Isracard (Cellcom 509,19 + fee 17,90)', 527.09, '2026-12-10', '💳 Credit Card', 'cc'],
  ['q4-2026-12-savings-gemel', '2026-12', 'Kupat gemel savings ₪600 x 4', 2400, '2026-12-01', '💰 Savings', 'reg'],
  ['q4-2026-12-savings-psagot', '2026-12', 'Psagot monthly plan (first run)', 1200, '2026-12-01', '💰 Savings', 'reg'],
];

// Pure helper (unit-tested): which seed rows are missing given existing IDs.
function missingRows(seedRows, existingIds) {
  const have = new Set(existingIds || []);
  return (seedRows || []).filter(r => !have.has(r[0]));
}

function validateRow(tab, row) {
  if (!TABS[tab]) return 'Unknown tab';
  if (!Array.isArray(row) || row.length === 0 || row.length > MAX_ROW_CELLS) return 'Row must be an array of 1-' + MAX_ROW_CELLS + ' cells';
  if (!row[0] || typeof row[0] !== 'string' || row[0].length > 100) return 'First cell must be a short ID string';
  for (const c of row) {
    if (c !== null && typeof c !== 'string' && typeof c !== 'number') return 'Cells must be strings or numbers';
    if (typeof c === 'string' && c.length > MAX_CELL_LEN) return 'Cell too long';
    if (typeof c === 'number' && !isFinite(c)) return 'Cell must be a finite number';
  }
  return null;
}

function getSheets() {
  const { google } = require('googleapis'); // lazy: keeps module importable in local tests
  const credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT);
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  return google.sheets({ version: 'v4', auth });
}

async function ensureTab(sheets, tab) {
  const meta = await sheets.spreadsheets.get({ spreadsheetId: SHEET_ID });
  const exists = (meta.data.sheets || []).some(s => s.properties.title === tab);
  if (!exists) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: { requests: [{ addSheet: { properties: { title: tab } } }] },
    });
  }
  const head = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID, range: `${tab}!A1:Z1`,
  });
  const existingHead = (head.data.values && head.data.values[0]) || [];
  if (existingHead.length < TABS[tab].length) {
    await sheets.spreadsheets.values.update({
      spreadsheetId: SHEET_ID,
      range: `${tab}!A1`,
      valueInputOption: 'RAW',
      requestBody: { values: [TABS[tab]] },
    });
  }
}

async function readRows(sheets, tab) {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID, range: `${tab}!A2:Z10000`,
  });
  return res.data.values || [];
}

async function appendRows(sheets, tab, rows) {
  if (!rows.length) return;
  await sheets.spreadsheets.values.append({
    spreadsheetId: SHEET_ID,
    range: `${tab}!A:Z`,
    valueInputOption: 'RAW',
    requestBody: { values: rows },
  });
}

async function seedAll(sheets) {
  const result = {};
  for (const tab of Object.keys(TABS)) {
    await ensureTab(sheets, tab);
    const existing = (await readRows(sheets, tab)).map(r => r[0]);
    const missing = missingRows(SEED[tab], existing);
    await appendRows(sheets, tab, missing);
    result[tab] = { added: missing.length, skipped: SEED[tab].length - missing.length };
  }
  // Q4 expenses into the existing Expenses tab (same idempotent rule).
  const expRows = await readRows(sheets, 'Expenses');
  const missingExp = missingRows(Q4_EXPENSES, expRows.map(r => r[0]));
  await appendRows(sheets, 'Expenses', missingExp.map(r => [...r, '']));
  result.ExpensesQ4 = { added: missingExp.length, skipped: Q4_EXPENSES.length - missingExp.length };
  return result;
}

async function handler(req, res) {
  cors(req, res, 'GET, POST, OPTIONS');
  res.setHeader('Content-Type', 'application/json');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (!requireAuth(req, res)) return;

  try {
    const sheets = getSheets();
    const body = req.body || {};
    const action = req.method === 'GET' ? req.query.action : (body.action || req.query.action);

    if (req.method === 'GET' && action === 'get') {
      const tab = req.query.tab;
      if (!TABS[tab]) return res.status(400).json({ error: 'Unknown tab' });
      await ensureTab(sheets, tab);
      const rows = await readRows(sheets, tab);
      const headers = TABS[tab];
      return res.status(200).json({
        tab, headers,
        rows: rows.map(r => Object.fromEntries(headers.map((h, i) => [h, r[i] === undefined ? '' : r[i]]))),
      });
    }

    if (req.method === 'POST' && action === 'seed') {
      const result = await seedAll(sheets);
      return res.status(200).json({ success: true, result });
    }

    if (req.method === 'POST' && action === 'upsert') {
      const tab = body.tab;
      const err = validateRow(tab, body.row);
      if (err) return res.status(400).json({ error: err });
      await ensureTab(sheets, tab);
      const rows = await readRows(sheets, tab);
      const idx = rows.findIndex(r => r[0] === body.row[0]);
      if (idx === -1) {
        await appendRows(sheets, tab, [body.row]);
        return res.status(200).json({ success: true, inserted: true });
      }
      await sheets.spreadsheets.values.update({
        spreadsheetId: SHEET_ID,
        range: `${tab}!A${idx + 2}`,
        valueInputOption: 'RAW',
        requestBody: { values: [body.row] },
      });
      return res.status(200).json({ success: true, updated: true });
    }

    return res.status(400).json({ error: 'Unknown action' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}

module.exports = handler;
module.exports._test = { TABS, SEED, Q4_EXPENSES, missingRows, validateRow };
