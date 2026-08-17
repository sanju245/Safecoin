import React, { useState, useEffect, useCallback } from "react";
import { Copy, Check, ArrowRight, ShieldCheck, Search, LayoutDashboard, Wallet, ClipboardList, Lock, LogOut, RefreshCw, Pencil, Save, X, ChevronDown, ChevronUp, AlertCircle, MessageCircle, Send } from "lucide-react";

/* ---------------------------------------------------------
   USDT OTC DESK — futuristic security-desk aesthetic:
   near-black deep space navy, electric cyan + violet accent,
   glass panels, hairline glow borders, scan-line grid.
   Space Grotesk for display, IBM Plex Mono for data,
   IBM Plex Sans for body prose.
--------------------------------------------------------- */

const NAVY_900 = "#04070F";
const NAVY_800 = "#0A1220";
const NAVY_700 = "#1C2A44";
const PAPER = "#EAF2FF";
const PAPER_DIM = "#9FB2D4";
const ACCENT = "#00D9E8";
const ACCENT_DIM = "#0A2E33";
const VIOLET = "#7C5CFF";
const INK = "#04070F";
const GREEN = "#19E3A6";
const AMBER = "#FFB238";

const NETWORKS = [
  { id: "bep20", label: "BNB Smart Chain", tag: "BEP20", short: "BNB" },
  { id: "trc20", label: "TRON", tag: "TRC20", short: "TRX" },
  { id: "erc20", label: "Ethereum", tag: "ERC20", short: "ETH" },
];

const STATUS_META = {
  awaiting_deposit: { label: "Awaiting deposit", color: AMBER, order: 0 },
  proof_submitted: { label: "Proof submitted", color: AMBER, order: 1 },
  verifying: { label: "Verifying payment", color: ACCENT, order: 2 },
  paid: { label: "Payout sent", color: GREEN, order: 3 },
};

function fontStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Mono:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap');
      .f-mono { font-family: 'IBM Plex Mono', monospace; }
      .f-sans { font-family: 'IBM Plex Sans', sans-serif; }
      .f-display { font-family: 'Space Grotesk', 'IBM Plex Mono', monospace; }
      .app-bg {
        background:
          radial-gradient(circle at 15% 0%, rgba(124,92,255,0.16), transparent 45%),
          radial-gradient(circle at 90% 10%, rgba(0,217,232,0.14), transparent 40%),
          linear-gradient(180deg, #04070F 0%, #060B18 100%);
        position: relative;
      }
      .app-bg::before {
        content: '';
        position: fixed;
        inset: 0;
        pointer-events: none;
        background-image:
          linear-gradient(rgba(0,217,232,0.05) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,217,232,0.05) 1px, transparent 1px);
        background-size: 42px 42px;
        mask-image: radial-gradient(ellipse 80% 60% at 50% 0%, black 40%, transparent 100%);
        z-index: 0;
      }
      .glass-panel {
        background: linear-gradient(180deg, rgba(16,26,48,0.9), rgba(9,15,28,0.9));
        backdrop-filter: blur(10px);
        box-shadow: 0 0 0 1px rgba(0,217,232,0.06), 0 20px 40px -20px rgba(0,0,0,0.6);
      }
      .glow-border { box-shadow: 0 0 0 1px rgba(0,217,232,0.35), 0 0 24px -6px rgba(0,217,232,0.35); }
      @keyframes pulse-dot { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }
      .pulse-dot { animation: pulse-dot 2s ease-in-out infinite; }
    `}</style>
  );
}

function genId(prefix, len = 6) {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  const stamp = Date.now().toString(36).toUpperCase().slice(-4);
  return `${prefix}-${stamp}-${s}`;
}

async function storageGet(key, shared) {
  try {
    const r = await window.storage.get(key, shared);
    return r ? r.value : null;
  } catch (e) {
    return null;
  }
}
async function storageSet(key, value, shared) {
  try {
    await window.storage.set(key, value, shared);
    return true;
  } catch (e) {
    return false;
  }
}

const DEFAULT_ADDRESSES = { bep20: "", trc20: "", erc20: "" };

/* ---------------- shared bits ---------------- */

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="w-9 h-9 rounded-md flex items-center justify-center f-mono font-bold text-sm glow-border"
        style={{ background: `linear-gradient(135deg, ${ACCENT}, ${VIOLET})`, color: NAVY_900 }}
      >
        ₮
      </div>
      <div className="leading-tight">
        <div className="f-display font-semibold text-[16px] tracking-tight" style={{ color: PAPER }}>
          SAFE COIN
        </div>
        <div className="f-mono text-[9px] tracking-[0.2em]" style={{ color: PAPER_DIM }}>
          OTC SELL COUNTER · INDIA
        </div>
      </div>
    </div>
  );
}

function TrustStrip() {
  const points = [
    { icon: <ShieldCheck size={13} />, label: "No chargebacks" },
    { icon: <Wallet size={13} />, label: "Direct UPI / IMPS payout" },
    { icon: <Lock size={13} />, label: "Trusted Indian platform" },
  ];
  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {points.map((p, i) => (
        <div
          key={i}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md f-mono text-[10px] uppercase tracking-wide"
          style={{ background: ACCENT_DIM, color: ACCENT, border: `1px solid ${ACCENT}33` }}
        >
          {p.icon} {p.label}
        </div>
      ))}
    </div>
  );
}

function TrustBanner() {
  const points = [
    {
      title: "You're not paid by a stranger",
      body: "On open P2P marketplaces, your payout comes from whoever the buyer happens to be — and if that money is later traced to an unrelated scam, cyber cells can freeze the receiving account during investigation, even when the seller had no idea. It's the single most common reason Indian USDT sellers lose access to their bank accounts. With Safe Coin, every payout comes from our own verified business account, not an anonymous rotating counterparty.",
    },
    {
      title: "We never release on a screenshot",
      body: "A common P2P scam is a buyer sending a forged \"payment successful\" screenshot to get the seller to release crypto before any money has actually moved. Here it works in the opposite order: you send the USDT first, we confirm the deposit ourselves on the blockchain, and only then does your payout go out. There's nothing for a screenshot to trick.",
    },
    {
      title: "No card-style chargebacks",
      body: "Some P2P buyers pay through reversible methods — cards, wallets, cheques — then dispute or cancel the payment after the crypto is gone. We pay you by direct UPI / IMPS bank transfer, which doesn't carry that chargeback mechanism, and it's sent only after your deposit is already confirmed — there's nothing left for us to reverse, and nothing you're waiting to be paid for.",
    },
  ];
  return (
    <div className="rounded-lg p-5 mb-4 glass-panel" style={{ border: `1px solid ${NAVY_700}` }}>
      <div className="flex items-center gap-2 mb-1">
        <ShieldCheck size={16} color={ACCENT} />
        <div className="f-display text-[14px] font-semibold" style={{ color: PAPER }}>
          Why sellers trust Safe Coin
        </div>
      </div>
      <p className="f-sans text-[12.5px] mt-1 mb-4 leading-relaxed" style={{ color: PAPER_DIM }}>
        Most of the fear around selling USDT in India isn't really about price — it's about what
        happens after: frozen accounts, fake payment proof, or a payout that gets clawed back.
        Here's specifically how we avoid each of those.
      </p>
      <div className="space-y-3">
        {points.map((p, i) => (
          <div key={i} className="flex gap-3 pt-3 first:pt-0 first:mt-0 border-t first:border-t-0" style={{ borderColor: NAVY_700 }}>
            <div
              className="w-6 h-6 rounded shrink-0 flex items-center justify-center f-mono text-[11px] font-semibold"
              style={{ background: ACCENT_DIM, color: ACCENT }}
            >
              {i + 1}
            </div>
            <div>
              <div className="f-sans text-[13px] font-semibold" style={{ color: PAPER }}>{p.title}</div>
              <p className="f-sans text-[12.5px] mt-1 leading-relaxed" style={{ color: PAPER_DIM }}>{p.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatusPill({ status }) {
  const meta = STATUS_META[status] || STATUS_META.awaiting_deposit;
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded f-mono text-[11px] font-medium uppercase tracking-wide"
      style={{ background: `${meta.color}1A`, color: meta.color, border: `1px solid ${meta.color}55` }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: meta.color }} />
      {meta.label}
    </span>
  );
}

function CopyField({ value, mono = true }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  const legacyCopy = (text) => {
    const el = document.createElement("textarea");
    el.value = text;
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.focus();
    el.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(el);
    return ok;
  };

  const doCopy = async () => {
    setFailed(false);
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        ok = true;
      } else {
        ok = legacyCopy(value);
      }
    } catch (e) {
      ok = legacyCopy(value);
    }
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } else {
      setFailed(true);
      setTimeout(() => setFailed(false), 2000);
    }
  };

  return (
    <button
      onClick={doCopy}
      className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md border text-left transition-colors ${mono ? "f-mono" : "f-sans"}`}
      style={{ background: NAVY_900, borderColor: failed ? "#FF6B6B" : NAVY_700, color: PAPER }}
    >
      <span className="text-[12px] break-all">{value}</span>
      <span
        className="shrink-0 flex items-center gap-1 text-[11px] px-2 py-1 rounded"
        style={{
          background: copied ? `${GREEN}22` : failed ? "#FF6B6B22" : ACCENT_DIM,
          color: copied ? GREEN : failed ? "#FF6B6B" : ACCENT,
        }}
      >
        {copied ? <Check size={12} /> : failed ? <X size={12} /> : <Copy size={12} />}
        {copied ? "Copied" : failed ? "Copy failed — select manually" : "Copy"}
      </span>
    </button>
  );
}

/* ---------------- customer: new order ---------------- */

function NewOrderForm({ addresses, onCreated }) {
  const [amount, setAmount] = useState("");
  const [network, setNetwork] = useState("trc20");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [payoutMode, setPayoutMode] = useState("upi");
  const [upiId, setUpiId] = useState("");
  const [bankDetails, setBankDetails] = useState("");
  const [cdmDetails, setCdmDetails] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError("");
    if (!amount || Number(amount) <= 0) return setError("Enter the USDT amount you're selling.");
    if (!name.trim()) return setError("Enter your name.");
    if (!phone.trim()) return setError("Enter a phone number so we can reach you if needed.");
    if (payoutMode === "upi" && !upiId.trim()) return setError("Enter the UPI ID to receive payout.");
    if (payoutMode === "bank" && !bankDetails.trim()) return setError("Enter bank account details for payout.");
    if (payoutMode === "cdm" && !cdmDetails.trim()) return setError("Enter the bank account details for your direct deposit.");
    if (!addresses[network]) return setError("Deposit address for this network isn't set up yet — please try another network or contact us.");

    setBusy(true);
    const id = genId("OTC");
    const order = {
      id,
      createdAt: new Date().toISOString(),
      amountUsdt: amount,
      network,
      depositAddress: addresses[network],
      name: name.trim(),
      phone: phone.trim(),
      payoutMode,
      upiId: upiId.trim(),
      bankDetails: bankDetails.trim(),
      cdmDetails: cdmDetails.trim(),
      status: "awaiting_deposit",
      paymentRef: "",
      transactionId: "",
      payoutRef: "",
      history: [{ status: "awaiting_deposit", at: new Date().toISOString() }],
    };
    await storageSet(`order:${id}`, JSON.stringify(order), true);
    const idxRaw = await storageGet("order-index", true);
    const idx = idxRaw ? JSON.parse(idxRaw) : [];
    idx.unshift(id);
    await storageSet("order-index", JSON.stringify(idx), true);
    setBusy(false);
    onCreated(order);
  };

  const netMeta = NETWORKS.find((n) => n.id === network);

  return (
    <div className="rounded-lg border overflow-hidden glass-panel" style={{ borderColor: NAVY_700 }}>
      <div className="px-5 py-4 border-b" style={{ borderColor: NAVY_700 }}>
        <h2 className="f-mono text-[13px] tracking-widest uppercase" style={{ color: ACCENT }}>
          Sell USDT
        </h2>
        <p className="f-sans text-[13px] mt-1" style={{ color: "#B9C6DE" }}>
          Fill in your details, choose a network, and we'll show you a deposit address.
        </p>
      </div>

      <div className="p-5 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="f-mono text-[11px] uppercase tracking-wide" style={{ color: "#8FA3C7" }}>
              Amount (USDT)
            </label>
            <input
              type="number"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="mt-1 w-full f-mono px-3 py-2.5 rounded-md border outline-none focus:ring-2"
              style={{ background: NAVY_900, borderColor: NAVY_700, color: PAPER, "--tw-ring-color": ACCENT }}
            />
          </div>
          <div>
            <label className="f-mono text-[11px] uppercase tracking-wide" style={{ color: "#8FA3C7" }}>
              Network
            </label>
            <select
              value={network}
              onChange={(e) => setNetwork(e.target.value)}
              className="mt-1 w-full f-mono px-3 py-2.5 rounded-md border outline-none"
              style={{ background: NAVY_900, borderColor: NAVY_700, color: PAPER }}
            >
              {NETWORKS.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.short} · {n.tag}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="f-mono text-[11px] uppercase tracking-wide" style={{ color: "#8FA3C7" }}>
              Your name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full f-sans px-3 py-2.5 rounded-md border outline-none"
              style={{ background: NAVY_900, borderColor: NAVY_700, color: PAPER }}
            />
          </div>
          <div>
            <label className="f-mono text-[11px] uppercase tracking-wide" style={{ color: "#8FA3C7" }}>
              Phone
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full f-sans px-3 py-2.5 rounded-md border outline-none"
              style={{ background: NAVY_900, borderColor: NAVY_700, color: PAPER }}
            />
          </div>
        </div>

        <div>
          <label className="f-mono text-[11px] uppercase tracking-wide" style={{ color: "#8FA3C7" }}>
            Receive payout via
          </label>
          <div className="mt-1 grid grid-cols-3 gap-2">
            {[
              { id: "upi", label: "UPI" },
              { id: "bank", label: "Bank / IMPS" },
              { id: "cdm", label: "Direct Deposit" },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setPayoutMode(m.id)}
                className="f-mono text-[11px] uppercase tracking-wide py-2 px-1 rounded-md border leading-tight"
                style={{
                  background: payoutMode === m.id ? ACCENT : "transparent",
                  color: payoutMode === m.id ? NAVY_900 : "#B9C6DE",
                  borderColor: payoutMode === m.id ? ACCENT : NAVY_700,
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
          {payoutMode === "upi" && (
            <input
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="yourname@upi"
              className="mt-2 w-full f-mono px-3 py-2.5 rounded-md border outline-none"
              style={{ background: NAVY_900, borderColor: NAVY_700, color: PAPER }}
            />
          )}
          {payoutMode === "bank" && (
            <textarea
              value={bankDetails}
              onChange={(e) => setBankDetails(e.target.value)}
              placeholder="Account name, number, IFSC"
              rows={2}
              className="mt-2 w-full f-mono px-3 py-2.5 rounded-md border outline-none resize-none"
              style={{ background: NAVY_900, borderColor: NAVY_700, color: PAPER }}
            />
          )}
          {payoutMode === "cdm" && (
            <div className="mt-2 space-y-2">
              <p className="f-sans text-[12px] leading-relaxed" style={{ color: "#8FA3C7" }}>
                We deposit your payout in cash directly into your bank account using a Cash
                Deposit Machine (CDM) — no UPI or online transfer needed. Share the account it
                should go into.
              </p>
              <textarea
                value={cdmDetails}
                onChange={(e) => setCdmDetails(e.target.value)}
                placeholder="Account holder name, account number, IFSC, bank & branch (for CDM deposit)"
                rows={3}
                className="w-full f-mono px-3 py-2.5 rounded-md border outline-none resize-none"
                style={{ background: NAVY_900, borderColor: NAVY_700, color: PAPER }}
              />
            </div>
          )}
        </div>

        {error && (
          <div className="flex items-start gap-2 f-sans text-[13px]" style={{ color: "#FF9B7A" }}>
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            {error}
          </div>
        )}

        <button
          onClick={submit}
          disabled={busy}
          className="w-full flex items-center justify-center gap-2 f-mono text-[13px] uppercase tracking-wide py-3 rounded-md font-semibold transition-opacity disabled:opacity-60"
          style={{ background: ACCENT, color: NAVY_900 }}
        >
          {busy ? "Creating order…" : `Sell ${amount || "—"} USDT (${netMeta.short})`}
          {!busy && <ArrowRight size={15} />}
        </button>
      </div>
    </div>
  );
}

/* ---------------- customer: order detail (deposit -> proof -> txn id) ---------------- */

function OrderStub({ order, setOrder, refreshOrder }) {
  const [paymentRef, setPaymentRef] = useState(order.paymentRef || "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const netMeta = NETWORKS.find((n) => n.id === order.network);

  const submitProof = async () => {
    setError("");
    if (!paymentRef.trim()) return setError("Enter your payment reference / UTR / transaction note before continuing.");
    setBusy(true);
    const updated = {
      ...order,
      paymentRef: paymentRef.trim(),
      status: "proof_submitted",
      history: [...order.history, { status: "proof_submitted", at: new Date().toISOString() }],
    };
    await storageSet(`order:${order.id}`, JSON.stringify(updated), true);
    setOrder(updated);
    setBusy(false);
  };

  const confirmIPaid = async () => {
    setBusy(true);
    const txnId = genId("TXN", 8);
    const updated = {
      ...order,
      transactionId: txnId,
      status: "verifying",
      history: [...order.history, { status: "verifying", at: new Date().toISOString() }],
    };
    await storageSet(`order:${order.id}`, JSON.stringify(updated), true);
    setOrder(updated);
    setBusy(false);
  };

  return (
    <div className="rounded-lg border relative glass-panel" style={{ borderColor: NAVY_700 }}>
      <div className="px-5 py-4 flex items-center justify-between border-b border-dashed" style={{ borderColor: NAVY_700 }}>
        <div>
          <div className="f-mono text-[11px] uppercase tracking-widest" style={{ color: "#8FA3C7" }}>
            Order
          </div>
          <div className="f-mono text-[15px] font-semibold" style={{ color: PAPER }}>
            {order.id}
          </div>
        </div>
        <StatusPill status={order.status} />
      </div>

      <div className="px-5 py-4 grid grid-cols-2 gap-3 border-b" style={{ borderColor: NAVY_700 }}>
        <div>
          <div className="f-mono text-[10px] uppercase tracking-wide" style={{ color: "#8FA3C7" }}>Amount</div>
          <div className="f-mono text-[14px]" style={{ color: PAPER }}>{order.amountUsdt} USDT</div>
        </div>
        <div>
          <div className="f-mono text-[10px] uppercase tracking-wide" style={{ color: "#8FA3C7" }}>Network</div>
          <div className="f-mono text-[14px]" style={{ color: PAPER }}>{netMeta?.short} · {netMeta?.tag}</div>
        </div>
      </div>

      {order.status === "awaiting_deposit" && (
        <div className="p-5 space-y-4">
          <div>
            <div className="f-mono text-[11px] uppercase tracking-wide mb-1.5" style={{ color: ACCENT }}>
              Send USDT ({netMeta?.tag}) to this address
            </div>
            <CopyField value={order.depositAddress} />
            <p className="f-sans text-[12px] mt-2" style={{ color: "#8FA3C7" }}>
              Only send USDT on the {netMeta?.label} ({netMeta?.tag}) network. Sending on the wrong network may result in permanent loss of funds.
            </p>
          </div>

          <div className="pt-3 border-t border-dashed" style={{ borderColor: NAVY_700 }}>
            <label className="f-mono text-[11px] uppercase tracking-wide" style={{ color: "#8FA3C7" }}>
              Payment reference (UTR / tx note)
            </label>
            <p className="f-sans text-[12px] mt-1 mb-2" style={{ color: "#8FA3C7" }}>
              After sending, enter a reference for your transfer (e.g. the on-chain tx hash or a note) as proof of payment.
            </p>
            <textarea
              value={paymentRef}
              onChange={(e) => setPaymentRef(e.target.value)}
              rows={2}
              placeholder="e.g. tx hash, or note describing the payment"
              className="w-full f-mono text-[12px] px-3 py-2.5 rounded-md border outline-none resize-none"
              style={{ background: NAVY_900, borderColor: NAVY_700, color: PAPER }}
            />
            {error && (
              <div className="flex items-start gap-2 f-sans text-[13px] mt-2" style={{ color: "#FF9B7A" }}>
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                {error}
              </div>
            )}
            <button
              onClick={submitProof}
              disabled={busy}
              className="mt-3 w-full f-mono text-[13px] uppercase tracking-wide py-3 rounded-md font-semibold disabled:opacity-60"
              style={{ background: ACCENT, color: NAVY_900 }}
            >
              {busy ? "Submitting…" : "Submit payment proof"}
            </button>
          </div>
        </div>
      )}

      {order.status === "proof_submitted" && (
        <div className="p-5 space-y-3">
          <div className="rounded-md p-3 f-sans text-[13px]" style={{ background: `${AMBER}15`, color: AMBER, border: `1px solid ${AMBER}44` }}>
            Payment reference received. Once you've completed the transfer, confirm below to get your transaction ID.
          </div>
          <button
            onClick={confirmIPaid}
            disabled={busy}
            className="w-full f-mono text-[13px] uppercase tracking-wide py-3 rounded-md font-semibold disabled:opacity-60"
            style={{ background: ACCENT, color: NAVY_900 }}
          >
            {busy ? "Confirming…" : "I Paid"}
          </button>
        </div>
      )}

      {(order.status === "verifying" || order.status === "paid") && (
        <div className="p-5 space-y-3">
          <div>
            <div className="f-mono text-[11px] uppercase tracking-wide mb-1.5" style={{ color: ACCENT }}>
              Transaction ID — save this
            </div>
            <CopyField value={order.transactionId} />
          </div>
          {order.status === "verifying" ? (
            <div className="rounded-md p-3 f-sans text-[13px]" style={{ background: `${ACCENT}15`, color: ACCENT, border: `1px solid ${ACCENT}44` }}>
              We're verifying your deposit. Your payout will be sent to your {order.payoutMode === "upi" ? "UPI ID" : "bank account"} once confirmed. Use "Check status" with your order ID or transaction ID to track progress.
            </div>
          ) : (
            <div className="rounded-md p-3 f-sans text-[13px]" style={{ background: `${GREEN}15`, color: GREEN, border: `1px solid ${GREEN}44` }}>
              Payout sent{order.payoutRef ? ` — reference: ${order.payoutRef}` : ""}. Thanks for trading with Safe Coin.
            </div>
          )}
          <button
            onClick={refreshOrder}
            className="w-full flex items-center justify-center gap-1.5 f-mono text-[12px] uppercase tracking-wide py-2 rounded-md border"
            style={{ borderColor: NAVY_700, color: "#B9C6DE" }}
          >
            <RefreshCw size={13} /> Refresh status
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- customer: check status ---------------- */

function CheckStatus() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const check = async () => {
    setError("");
    setResult(null);
    const q = query.trim().toUpperCase();
    if (!q) return setError("Enter an order ID or transaction ID.");
    setBusy(true);
    let found = null;
    if (q.startsWith("OTC-")) {
      const raw = await storageGet(`order:${q}`, true);
      if (raw) found = JSON.parse(raw);
    }
    if (!found) {
      const idxRaw = await storageGet("order-index", true);
      const idx = idxRaw ? JSON.parse(idxRaw) : [];
      for (const id of idx) {
        const raw = await storageGet(`order:${id}`, true);
        if (raw) {
          const o = JSON.parse(raw);
          if (o.transactionId === q || o.id === q) {
            found = o;
            break;
          }
        }
      }
    }
    setBusy(false);
    if (!found) return setError("No order found for that ID.");
    setResult(found);
  };

  return (
    <div className="rounded-lg border overflow-hidden glass-panel" style={{ borderColor: NAVY_700 }}>
      <div className="px-5 py-4 border-b" style={{ borderColor: NAVY_700 }}>
        <h2 className="f-mono text-[13px] tracking-widest uppercase" style={{ color: ACCENT }}>
          Check status
        </h2>
        <p className="f-sans text-[13px] mt-1" style={{ color: "#B9C6DE" }}>
          Enter your order ID (OTC-...) or transaction ID (TXN-...).
        </p>
      </div>
      <div className="p-5 space-y-3">
        <div className="flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && check()}
            placeholder="OTC-XXXX-XXXXXX or TXN-XXXXXXXX"
            className="flex-1 f-mono px-3 py-2.5 rounded-md border outline-none"
            style={{ background: NAVY_900, borderColor: NAVY_700, color: PAPER }}
          />
          <button
            onClick={check}
            disabled={busy}
            className="px-4 rounded-md f-mono text-[12px] uppercase tracking-wide font-semibold flex items-center gap-1.5 disabled:opacity-60"
            style={{ background: ACCENT, color: NAVY_900 }}
          >
            <Search size={14} /> Check
          </button>
        </div>
        {error && (
          <div className="flex items-start gap-2 f-sans text-[13px]" style={{ color: "#FF9B7A" }}>
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            {error}
          </div>
        )}
        {result && (
          <div className="rounded-md p-4 space-y-2" style={{ background: NAVY_900, border: `1px solid ${NAVY_700}` }}>
            <div className="flex items-center justify-between">
              <span className="f-mono text-[13px]" style={{ color: PAPER }}>{result.id}</span>
              <StatusPill status={result.status} />
            </div>
            <div className="f-mono text-[12px]" style={{ color: "#8FA3C7" }}>{result.amountUsdt} USDT</div>
            {result.transactionId && (
              <div className="f-mono text-[11px]" style={{ color: "#8FA3C7" }}>Txn: {result.transactionId}</div>
            )}
            {result.status === "paid" && result.payoutRef && (
              <div className="f-mono text-[11px]" style={{ color: GREEN }}>Payout ref: {result.payoutRef}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- support ---------------- */

function SupportPage() {
  const handle = "Sanju2342";
  return (
    <div className="rounded-lg border overflow-hidden glass-panel" style={{ borderColor: NAVY_700 }}>
      <div className="px-5 py-4 border-b" style={{ borderColor: NAVY_700 }}>
        <h2 className="f-mono text-[13px] tracking-widest uppercase" style={{ color: ACCENT }}>
          Support
        </h2>
        <p className="f-sans text-[13px] mt-1" style={{ color: "#B9C6DE" }}>
          Stuck on an order, or have a question before you sell? Message us directly on Telegram.
        </p>
      </div>
      <div className="p-5 space-y-4">
        <div className="flex items-center gap-3 px-4 py-4 rounded-md" style={{ background: NAVY_900, border: `1px solid ${NAVY_700}` }}>
          <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: "#229ED9" }}>
            <Send size={18} color="#fff" />
          </div>
          <div>
            <div className="f-mono text-[10px] uppercase tracking-wide" style={{ color: "#8FA3C7" }}>Telegram</div>
            <div className="f-mono text-[15px] font-semibold" style={{ color: PAPER }}>@{handle}</div>
          </div>
        </div>
        <a
          href={`https://t.me/${handle}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 f-mono text-[13px] uppercase tracking-wide py-3 rounded-md font-semibold"
          style={{ background: ACCENT, color: NAVY_900 }}
        >
          <MessageCircle size={15} /> Message on Telegram
        </a>
        <p className="f-sans text-[12px]" style={{ color: "#8FA3C7" }}>
          Tip: have your order ID (OTC-...) or transaction ID (TXN-...) ready when you message — it helps us look up your order faster.
        </p>
      </div>
    </div>
  );
}

/* ---------------- admin ---------------- */

function AdminLogin({ onSuccess }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    let storedPin = await storageGet("admin-pin", true);
    if (!storedPin) {
      storedPin = "2580";
      await storageSet("admin-pin", storedPin, true);
    }
    setBusy(false);
    if (pin === storedPin) onSuccess();
    else setError("Incorrect PIN.");
  };

  return (
    <div className="max-w-sm mx-auto rounded-lg border p-6 glass-panel" style={{ borderColor: NAVY_700 }}>
      <div className="flex items-center gap-2 mb-4">
        <Lock size={16} color={ACCENT} />
        <h2 className="f-mono text-[13px] tracking-widest uppercase" style={{ color: ACCENT }}>
          Admin access
        </h2>
      </div>
      <input
        type="password"
        value={pin}
        onChange={(e) => setPin(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        placeholder="Enter PIN"
        className="w-full f-mono px-3 py-2.5 rounded-md border outline-none"
        style={{ background: NAVY_900, borderColor: NAVY_700, color: PAPER }}
      />
      {error && <div className="f-sans text-[13px] mt-2" style={{ color: "#FF9B7A" }}>{error}</div>}
      <button
        onClick={submit}
        disabled={busy}
        className="mt-3 w-full f-mono text-[13px] uppercase tracking-wide py-2.5 rounded-md font-semibold disabled:opacity-60"
        style={{ background: ACCENT, color: NAVY_900 }}
      >
        {busy ? "Checking…" : "Enter"}
      </button>
      <p className="f-sans text-[11px] mt-3" style={{ color: "#8FA3C7" }}>
        Default PIN is 2580. Change it from the Addresses tab after logging in.
      </p>
    </div>
  );
}

function AdminAddresses() {
  const [addresses, setAddresses] = useState(DEFAULT_ADDRESSES);
  const [editing, setEditing] = useState({});
  const [pin, setPin] = useState("");
  const [pinSaved, setPinSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const raw = await storageGet("addresses", true);
      setAddresses(raw ? JSON.parse(raw) : DEFAULT_ADDRESSES);
      setLoading(false);
    })();
  }, []);

  const save = async (netId, value) => {
    const updated = { ...addresses, [netId]: value };
    setAddresses(updated);
    await storageSet("addresses", JSON.stringify(updated), true);
    setEditing((e) => ({ ...e, [netId]: false }));
  };

  const savePin = async () => {
    if (!pin.trim()) return;
    await storageSet("admin-pin", pin.trim(), true);
    setPinSaved(true);
    setPin("");
    setTimeout(() => setPinSaved(false), 2000);
  };

  if (loading) return <div className="f-sans text-[13px]" style={{ color: "#8FA3C7" }}>Loading…</div>;

  return (
    <div className="space-y-4">
      <div className="rounded-lg border overflow-hidden glass-panel" style={{ borderColor: NAVY_700 }}>
        <div className="px-5 py-3 border-b" style={{ borderColor: NAVY_700 }}>
          <h3 className="f-mono text-[12px] uppercase tracking-widest" style={{ color: ACCENT }}>Deposit addresses</h3>
        </div>
        <div className="divide-y" style={{ borderColor: NAVY_700 }}>
          {NETWORKS.map((n) => (
            <div key={n.id} className="px-5 py-4" style={{ borderColor: NAVY_700 }}>
              <div className="flex items-center justify-between mb-2">
                <div className="f-mono text-[12px]" style={{ color: PAPER }}>{n.short} · {n.tag} <span style={{ color: "#8FA3C7" }}>({n.label})</span></div>
                {!editing[n.id] && (
                  <button onClick={() => setEditing((e) => ({ ...e, [n.id]: true }))} className="flex items-center gap-1 f-mono text-[11px]" style={{ color: ACCENT }}>
                    <Pencil size={12} /> Edit
                  </button>
                )}
              </div>
              {editing[n.id] ? (
                <EditableAddressRow initial={addresses[n.id]} onSave={(v) => save(n.id, v)} onCancel={() => setEditing((e) => ({ ...e, [n.id]: false }))} />
              ) : (
                <div className="f-mono text-[12px] px-3 py-2 rounded" style={{ background: NAVY_900, color: addresses[n.id] ? PAPER : "#8FA3C7", border: `1px solid ${NAVY_700}` }}>
                  {addresses[n.id] || "Not set"}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border p-5 glass-panel" style={{ borderColor: NAVY_700 }}>
        <h3 className="f-mono text-[12px] uppercase tracking-widest mb-3" style={{ color: ACCENT }}>Change admin PIN</h3>
        <div className="flex gap-2">
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="New PIN"
            className="flex-1 f-mono px-3 py-2.5 rounded-md border outline-none"
            style={{ background: NAVY_900, borderColor: NAVY_700, color: PAPER }}
          />
          <button onClick={savePin} className="px-4 rounded-md f-mono text-[12px] uppercase font-semibold" style={{ background: ACCENT, color: NAVY_900 }}>
            {pinSaved ? <Check size={14} /> : "Save"}
          </button>
        </div>
        <p className="f-sans text-[11px] mt-2" style={{ color: "#8FA3C7" }}>
          Note: this PIN gate is basic client-side protection, not full account security. Don't share the admin PIN.
        </p>
      </div>
    </div>
  );
}

function EditableAddressRow({ initial, onSave, onCancel }) {
  const [val, setVal] = useState(initial || "");
  return (
    <div className="flex gap-2">
      <input
        value={val}
        onChange={(e) => setVal(e.target.value)}
        autoFocus
        className="flex-1 f-mono text-[12px] px-3 py-2 rounded-md border outline-none"
        style={{ background: NAVY_900, borderColor: NAVY_700, color: PAPER }}
      />
      <button onClick={() => onSave(val)} className="px-3 rounded-md" style={{ background: GREEN }}>
        <Save size={14} color={PAPER} />
      </button>
      <button onClick={onCancel} className="px-3 rounded-md border" style={{ borderColor: NAVY_700 }}>
        <X size={14} color="#8FA3C7" />
      </button>
    </div>
  );
}

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [expanded, setExpanded] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const idxRaw = await storageGet("order-index", true);
    const idx = idxRaw ? JSON.parse(idxRaw) : [];
    const list = [];
    for (const id of idx) {
      const raw = await storageGet(`order:${id}`, true);
      if (raw) list.push(JSON.parse(raw));
    }
    setOrders(list);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const markPaid = async (order, payoutRef) => {
    const updated = {
      ...order,
      status: "paid",
      payoutRef: payoutRef.trim(),
      history: [...order.history, { status: "paid", at: new Date().toISOString() }],
    };
    await storageSet(`order:${order.id}`, JSON.stringify(updated), true);
    setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)));
  };

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="rounded-lg border overflow-hidden glass-panel" style={{ borderColor: NAVY_700 }}>
      <div className="px-5 py-3 border-b flex items-center justify-between" style={{ borderColor: NAVY_700 }}>
        <h3 className="f-mono text-[12px] uppercase tracking-widest" style={{ color: ACCENT }}>Orders ({filtered.length})</h3>
        <div className="flex items-center gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="f-mono text-[11px] px-2 py-1.5 rounded border outline-none"
            style={{ background: NAVY_900, borderColor: NAVY_700, color: PAPER }}
          >
            <option value="all">All</option>
            {Object.keys(STATUS_META).map((s) => (
              <option key={s} value={s}>{STATUS_META[s].label}</option>
            ))}
          </select>
          <button onClick={load} className="flex items-center gap-1 f-mono text-[11px] px-2 py-1.5 rounded border" style={{ borderColor: NAVY_700, color: "#B9C6DE" }}>
            <RefreshCw size={12} /> Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-5 f-sans text-[13px]" style={{ color: "#8FA3C7" }}>Loading orders…</div>
      ) : filtered.length === 0 ? (
        <div className="p-5 f-sans text-[13px]" style={{ color: "#8FA3C7" }}>No orders yet.</div>
      ) : (
        <div className="divide-y" style={{ borderColor: NAVY_700 }}>
          {filtered.map((o) => (
            <AdminOrderRow key={o.id} order={o} expanded={expanded === o.id} onToggle={() => setExpanded(expanded === o.id ? null : o.id)} onMarkPaid={markPaid} />
          ))}
        </div>
      )}
    </div>
  );
}

function AdminOrderRow({ order, expanded, onToggle, onMarkPaid }) {
  const [payoutRef, setPayoutRef] = useState("");
  const netMeta = NETWORKS.find((n) => n.id === order.network);

  return (
    <div>
      <button onClick={onToggle} className="w-full px-5 py-3 flex items-center justify-between text-left">
        <div className="flex items-center gap-3">
          <span className="f-mono text-[12px]" style={{ color: PAPER }}>{order.id}</span>
          <span className="f-mono text-[11px]" style={{ color: "#8FA3C7" }}>{order.amountUsdt} USDT · {netMeta?.short}</span>
        </div>
        <div className="flex items-center gap-3">
          <StatusPill status={order.status} />
          {expanded ? <ChevronUp size={14} color="#8FA3C7" /> : <ChevronDown size={14} color="#8FA3C7" />}
        </div>
      </button>
      {expanded && (
        <div className="px-5 pb-4 space-y-2 f-sans text-[13px]" style={{ color: "#B9C6DE" }}>
          <div className="grid grid-cols-2 gap-2 f-mono text-[12px]" style={{ color: "#8FA3C7" }}>
            <div>Name: <span style={{ color: PAPER }}>{order.name}</span></div>
            <div>Phone: <span style={{ color: PAPER }}>{order.phone}</span></div>
            <div>Payout: <span style={{ color: PAPER }}>{order.payoutMode === "upi" ? order.upiId : order.bankDetails}</span></div>
            <div>Deposit addr: <span style={{ color: PAPER }}>{order.depositAddress}</span></div>
          </div>
          {order.paymentRef && <div className="f-mono text-[12px]">Payment ref: <span style={{ color: PAPER }}>{order.paymentRef}</span></div>}
          {order.transactionId && <div className="f-mono text-[12px]">Txn ID: <span style={{ color: PAPER }}>{order.transactionId}</span></div>}

          {order.status !== "paid" ? (
            <div className="flex gap-2 pt-2">
              <input
                value={payoutRef}
                onChange={(e) => setPayoutRef(e.target.value)}
                placeholder="Payout UTR / reference"
                className="flex-1 f-mono text-[12px] px-3 py-2 rounded-md border outline-none"
                style={{ background: NAVY_900, borderColor: NAVY_700, color: PAPER }}
              />
              <button
                onClick={() => onMarkPaid(order, payoutRef)}
                className="px-3 rounded-md f-mono text-[11px] uppercase font-semibold flex items-center gap-1"
                style={{ background: GREEN, color: PAPER }}
              >
                <Check size={13} /> Mark paid
              </button>
            </div>
          ) : (
            <div className="f-mono text-[12px]" style={{ color: GREEN }}>Payout ref: {order.payoutRef || "—"}</div>
          )}
        </div>
      )}
    </div>
  );
}

function AdminDashboard({ onLogout }) {
  const [tab, setTab] = useState("orders");
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2">
          <TabButton active={tab === "orders"} onClick={() => setTab("orders")} icon={<ClipboardList size={14} />} label="Orders" />
          <TabButton active={tab === "addresses"} onClick={() => setTab("addresses")} icon={<Wallet size={14} />} label="Addresses" />
        </div>
        <button onClick={onLogout} className="flex items-center gap-1.5 f-mono text-[11px] px-3 py-1.5 rounded-md border" style={{ borderColor: NAVY_700, color: "#B9C6DE" }}>
          <LogOut size={13} /> Log out
        </button>
      </div>
      {tab === "orders" ? <AdminOrders /> : <AdminAddresses />}
    </div>
  );
}

function TabButton({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 f-mono text-[11px] uppercase tracking-wide px-3 py-1.5 rounded-md border"
      style={{
        background: active ? ACCENT : "transparent",
        color: active ? NAVY_900 : "#B9C6DE",
        borderColor: active ? ACCENT : NAVY_700,
      }}
    >
      {icon} {label}
    </button>
  );
}

/* ---------------- root ---------------- */

function isAdminPath() {
  try {
    return window.location.pathname.replace(/\/+$/, "").toLowerCase().endsWith("/sanjay");
  } catch (e) {
    return false;
  }
}

export default function App() {
  const adminOnly = isAdminPath();
  const [route, setRoute] = useState(adminOnly ? "admin" : "sell"); // sell | status | support | admin
  const [addresses, setAddresses] = useState(DEFAULT_ADDRESSES);
  const [order, setOrder] = useState(null);
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const raw = await storageGet("addresses", true);
      setAddresses(raw ? JSON.parse(raw) : DEFAULT_ADDRESSES);
      setLoading(false);
    })();
  }, []);

  if (adminOnly) {
    return (
      <div className="min-h-screen f-sans app-bg">
        {fontStyles()}
        <div className="max-w-xl mx-auto px-4 py-6 relative z-10">
          <div className="mb-6">
            <Logo />
          </div>
          {loading ? (
            <div className="f-sans text-[13px] text-center py-10" style={{ color: "#8FA3C7" }}>Loading…</div>
          ) : adminAuthed ? (
            <AdminDashboard onLogout={() => setAdminAuthed(false)} />
          ) : (
            <AdminLogin onSuccess={() => setAdminAuthed(true)} />
          )}
        </div>
      </div>
    );
  }

  const refreshOrder = async () => {
    if (!order) return;
    const raw = await storageGet(`order:${order.id}`, true);
    if (raw) setOrder(JSON.parse(raw));
  };

  return (
    <div className="min-h-screen f-sans app-bg">
      {fontStyles()}
      <div className="max-w-xl mx-auto px-4 py-6 relative z-10">
        <div className="flex items-center justify-between mb-6">
          <Logo />
          <div className="flex gap-1.5">
            <NavButton active={route === "sell"} onClick={() => { setRoute("sell"); }} icon={<Wallet size={13} />} label="Sell" />
            <NavButton active={route === "status"} onClick={() => setRoute("status")} icon={<Search size={13} />} label="Status" />
            <NavButton active={route === "support"} onClick={() => setRoute("support")} icon={<MessageCircle size={13} />} label="Support" />
          </div>
        </div>

        {loading ? (
          <div className="f-sans text-[13px] text-center py-10" style={{ color: "#8FA3C7" }}>Loading…</div>
        ) : route === "sell" ? (
          <>
            {order ? (
              <OrderStub order={order} setOrder={setOrder} refreshOrder={refreshOrder} />
            ) : (
              <>
                <NewOrderForm addresses={addresses} onCreated={setOrder} />
                <div className="mt-4">
                  <TrustStrip />
                  <TrustBanner />
                </div>
              </>
            )}
          </>
        ) : route === "status" ? (
          <CheckStatus />
        ) : route === "support" ? (
          <SupportPage />
        ) : null}

        {route === "sell" && order && (
          <button
            onClick={() => setOrder(null)}
            className="mt-4 f-mono text-[11px] uppercase tracking-wide flex items-center gap-1.5"
            style={{ color: "#8FA3C7" }}
          >
            <ArrowRight size={12} className="rotate-180" /> Start a new order
          </button>
        )}

        <div className="mt-10 flex items-center gap-1.5 justify-center f-mono text-[10px] uppercase tracking-widest" style={{ color: "#5A6E8F" }}>
          <ShieldCheck size={12} /> Verify deposits on-chain before marking any order as paid
        </div>
      </div>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 f-mono text-[11px] uppercase tracking-wide px-2.5 py-1.5 rounded-md"
      style={{ background: active ? ACCENT : "transparent", color: active ? NAVY_900 : "#8FA3C7" }}
    >
      {icon} {label}
    </button>
  );
}
