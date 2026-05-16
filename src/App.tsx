import { useState, useEffect } from "react";
import "./App.css";

type Entry = { id: string; date: string; amount: number; note: string };

const STORAGE = "grocery-entries";
const todayISO = () => new Date().toISOString().slice(0, 10);
const monthOf = (d: string) => d.slice(0, 7);

export default function App() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [date, setDate] = useState(todayISO());
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [viewMonth, setViewMonth] = useState(todayISO().slice(0, 7));

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE);
    if (saved) {
      try {
        const p = JSON.parse(saved);
        if (Array.isArray(p)) setEntries(p);
      } catch { /* ignore */ }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE, JSON.stringify(entries));
  }, [entries]);

  function addEntry(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(amount);
    if (!amt || amt <= 0) return;
    setEntries((es) => [
      ...es,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date,
        amount: Math.round(amt),
        note: note.trim().slice(0, 30),
      },
    ]);
    setAmount("");
    setNote("");
    setDate(todayISO());
  }

  function removeEntry(id: string) {
    setEntries((es) => es.filter((e) => e.id !== id));
  }

  const monthEntries = entries
    .filter((e) => monthOf(e.date) === viewMonth)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const monthTotal = monthEntries.reduce((s, e) => s + e.amount, 0);
  const uniqueDays = new Set(monthEntries.map((e) => e.date)).size;
  const dailyAvg = uniqueDays > 0 ? Math.round(monthTotal / uniqueDays) : 0;
  const monthCount = monthEntries.length;
  const allMonths = Array.from(new Set(entries.map((e) => monthOf(e.date))))
    .sort()
    .reverse();
  if (!allMonths.includes(viewMonth)) allMonths.unshift(viewMonth);

  return (
    <div className="page">
      <header className="topnav">
        <a href="https://ai-class-summer.vercel.app/portfolio" className="back">
          &lt; PORTFOLIO
        </a>
        <span className="meta">CASH ◆ RCPT ◆ AI 造物營</span>
      </header>

      <main className="container">
        <h1 className="page-title">
          MONTHLY<br />
          GROCERY<br />
          <span className="receipt-style">RECEIPT</span>
        </h1>
        <p className="page-sub">每天記一筆 ・ 看哪個月吃太多。</p>

        <div className="layout">
          {/* Form */}
          <form onSubmit={addEntry} className="entry-form">
            <div className="form-head">＋ NEW ENTRY</div>
            <div className="field">
              <label>DATE</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="field">
              <label>AMOUNT (NT$)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min={1}
                placeholder="185"
                required
              />
            </div>
            <div className="field">
              <label>NOTE (OPTIONAL)</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={30}
                placeholder="全家 / 菜市場 / 便當"
              />
            </div>
            <button
              type="submit"
              disabled={!amount || Number(amount) <= 0}
              className="submit"
            >
              ▸ RECORD
            </button>
          </form>

          {/* Receipt display */}
          <div className="receipt">
            <div className="receipt-head">
              <p className="store">AI MAKER FOOD MART</p>
              <p className="addr">@portfolio · est. 2025</p>
              <p className="addr">────────────────────</p>
            </div>

            <div className="month-select">
              <label>SELECT MONTH</label>
              <select value={viewMonth} onChange={(e) => setViewMonth(e.target.value)}>
                {allMonths.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>

            <div className="line">─────────────────────</div>

            <p className="receipt-month">📅 {viewMonth}</p>

            {monthEntries.length === 0 ? (
              <p className="empty">. . . NO RECORDS THIS MONTH . . .</p>
            ) : (
              <table className="items">
                <thead>
                  <tr>
                    <th className="th-date">DATE</th>
                    <th className="th-desc">DESC</th>
                    <th className="th-amt">AMT</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {monthEntries.map((e) => (
                    <tr key={e.id}>
                      <td>{e.date.slice(5)}</td>
                      <td className="desc">{e.note || "—"}</td>
                      <td className="amt">{e.amount.toLocaleString()}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => removeEntry(e.id)}
                          className="del"
                          aria-label="刪除"
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            <div className="line">─────────────────────</div>

            <div className="totals">
              <div className="total-row">
                <span>ITEMS</span>
                <span>{monthCount}</span>
              </div>
              <div className="total-row">
                <span>DAYS</span>
                <span>{uniqueDays}</span>
              </div>
              <div className="total-row">
                <span>DAILY AVG</span>
                <span>NT$ {dailyAvg.toLocaleString()}</span>
              </div>
              <div className="line">═════════════════════</div>
              <div className="total-row total-big">
                <span>TOTAL</span>
                <span>NT$ {monthTotal.toLocaleString()}</span>
              </div>
            </div>

            <p className="thanks">
              ★ THANK YOU FOR TRACKING ★<br />
              紀錄存在瀏覽器 ・ 換瀏覽器要重加
            </p>
          </div>
        </div>
      </main>

      <footer className="foot">
        <p>// 這個作品是 AI 做的 ・ 你的孩子上完 4 週課也能做出</p>
        <a href="https://ai-class-summer.vercel.app/#register" className="cta">
          ▸ AI 造物營
        </a>
      </footer>
    </div>
  );
}
