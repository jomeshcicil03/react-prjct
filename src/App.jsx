import React, { useState, useEffect, useMemo } from "react";

export default function App() {
  const [user, setUser] = useState(localStorage.getItem("user"));
  const [page, setPage] = useState("dashboard");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  const [subscription, setSubscription] = useState(null);
  const [billing, setBilling] = useState([]);

  /* ---------------- LOAD DATA ---------------- */
  useEffect(() => {
    if (!user) return;

    setLoading(true);

    setTimeout(() => {
      setSubscription({
        plan: "Pro Plan",
        price: 15,
        status: "Active",
        renewal: "2026-04-01",
      });

      setBilling([
        { id: 1, date: "2026-03-01", amount: 15, plan: "Pro", status: "Paid", method: "Card", txn: "TXN123" },
        { id: 2, date: "2026-02-01", amount: 15, plan: "Pro", status: "Paid", method: "UPI", txn: "TXN456" },
        { id: 3, date: "2026-01-01", amount: 15, plan: "Pro", status: "Pending", method: "Card", txn: "TXN789" }
      ]);

      setLoading(false);
    }, 600);
  }, [user]);

  /* ---------------- AUTH ---------------- */
  const handleLogin = () => {
    if (email === "user@test.com" && password === "1234") {
      localStorage.setItem("user", email);
      setUser(email);
    } else {
      alert("Invalid credentials");
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  /* ---------------- FILTER ---------------- */
  const filteredBilling = useMemo(() => {
    return billing.filter((b) => {
      const matchesSearch =
        `${b.date} ${b.plan} ${b.method}`.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || b.status.toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [billing, search, statusFilter]);

  const total = useMemo(
    () => billing.reduce((sum, i) => sum + i.amount, 0),
    [billing]
  );

  const maxAmount = Math.max(...billing.map((b) => b.amount), 1);

  /* ---------------- LOGIN UI ---------------- */
  if (!user) {
    return (
      <>
        <style>{styles}</style>
        <div className="login">
          <div className="box">
            <h2>SaaS Login</h2>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
            <button onClick={handleLogin}>Login</button>
          </div>
        </div>
      </>
    );
  }

  /* ---------------- MAIN UI ---------------- */
  return (
    <>
      <style>{styles}</style>

      <div className="app">

        {/* SIDEBAR */}
        <aside className="sidebar">
          <h2>🚀 SaaS</h2>
          <button onClick={() => setPage("dashboard")}>Dashboard</button>
          <button onClick={() => setPage("billing")}>Billing</button>
          <button className="logout" onClick={logout}>Logout</button>
        </aside>

        {/* CONTENT */}
        <main className="content">

          {loading ? (
            <p>Loading...</p>
          ) : (
            <>
              {/* DASHBOARD */}
              {page === "dashboard" && (
                <>
                  <h1>Dashboard</h1>

                  <div className="grid">
                    <div className="card">
                      <h3>Subscription</h3>
                      <p><b>Plan:</b> {subscription?.plan}</p>
                      <p><b>Price:</b> ${subscription?.price}/month</p>
                      <p className="status">{subscription?.status}</p>
                    </div>

                    <div className="card highlight">
                      <h3>Total Spent</h3>
                      <h2>${total}</h2>
                    </div>
                  </div>

                  {/* CHART */}
                  <div className="card">
                    <h3>Monthly Spending</h3>
                    <div className="chart">
                      {billing.map((b) => (
                        <div
                          key={b.id}
                          className="bar"
                          style={{
                            height: `${(b.amount / maxAmount) * 120}px`
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* BILLING */}
              {page === "billing" && (
                <>
                  <h1>Billing</h1>

                  <div className="filters">
                    <input
                      placeholder="Search..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />

                    <select onChange={(e) => setStatusFilter(e.target.value)}>
                      <option value="all">All</option>
                      <option value="paid">Paid</option>
                      <option value="pending">Pending</option>
                    </select>
                  </div>

                  <div className="card">
                    {filteredBilling.length === 0 ? (
                      <p>No records found</p>
                    ) : (
                      <>
                        <div className="bill-header">
                          <span>Date</span><span>Plan</span><span>Amount</span>
                          <span>Status</span><span>Method</span><span>Txn</span><span>Invoice</span>
                        </div>

                        {filteredBilling.map((item) => (
                          <div key={item.id} className="bill-row">
                            <span>{item.date}</span>
                            <span>{item.plan}</span>
                            <span>${item.amount}</span>
                            <span className={item.status === "Paid" ? "paid" : "pending"}>
                              {item.status}
                            </span>
                            <span>{item.method}</span>
                            <span>{item.txn}</span>
                            <button onClick={() => setSelectedInvoice(item)}>View</button>
                          </div>
                        ))}

                        <div className="total">Total: ${total}</div>
                      </>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </main>
      </div>

      {/* MODAL */}
      {selectedInvoice && (
        <div className="modal">
          <div className="modal-box">
            <h3>Invoice</h3>
            <p>Date: {selectedInvoice.date}</p>
            <p>Amount: ${selectedInvoice.amount}</p>
            <p>Status: {selectedInvoice.status}</p>
            <p>Method: {selectedInvoice.method}</p>
            <button onClick={() => setSelectedInvoice(null)}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}

/* ---------------- CSS ---------------- */
const styles = `
body {margin:0;font-family:Segoe UI;background:#f4f6f9}
.app{display:flex}
.sidebar{width:220px;background:#0f172a;color:white;padding:20px;height:100vh}
.sidebar button{width:100%;margin:10px 0;padding:10px;border:none;background:#1e293b;color:white;border-radius:6px}
.logout{background:#dc2626}
.content{flex:1;padding:25px}
.grid{display:flex;gap:20px}
.card{background:white;padding:20px;border-radius:10px;margin-top:20px}
.highlight{background:#4f46e5;color:white;text-align:center}
.status{color:green}
.filters{display:flex;gap:10px;margin-bottom:10px}
.bill-header,.bill-row{display:grid;grid-template-columns:repeat(7,1fr);gap:10px}
.bill-row{padding:10px 0;border-bottom:1px solid #eee}
.paid{color:green}
.pending{color:orange}
.total{text-align:right;margin-top:10px}
.chart{display:flex;gap:10px;height:150px;align-items:flex-end}
.bar{width:30px;background:#06b6d4}
.login{display:flex;justify-content:center;align-items:center;height:100vh;background:#4f46e5}
.box{background:white;padding:30px;border-radius:10px}
.modal{position:fixed;top:0;left:0;width:100%;height:100%;background:#0008;display:flex;justify-content:center;align-items:center}
.modal-box{background:white;padding:20px;border-radius:10px}
`;