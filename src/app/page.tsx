'use client';

import { useState, useMemo } from 'react';

function Input({ label, value, onChange, suffix, prefix }: { label: string; value: number; onChange: (v: number) => void; suffix?: string; prefix?: string }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ fontSize: 13, color: '#888', display: 'block', marginBottom: 4 }}>{label}</label>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {prefix && <span style={{ color: '#666', fontSize: 14 }}>{prefix}</span>}
        <input
          type="number"
          value={value}
          onChange={e => onChange(parseFloat(e.target.value) || 0)}
          style={{ width: '100%', padding: 10, borderRadius: 6, border: '1px solid #333', background: '#111', color: '#f1f1f1', fontSize: 14, boxSizing: 'border-box' }}
        />
        {suffix && <span style={{ color: '#666', fontSize: 14 }}>{suffix}</span>}
      </div>
    </div>
  );
}

function Metric({ label, value, color, sub }: { label: string; value: string; color?: string; sub?: string }) {
  return (
    <div style={{ background: '#111', borderRadius: 12, padding: 20, border: '1px solid #222', textAlign: 'center' }}>
      <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 700, color: color || '#f1f1f1' }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: '#666', marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

export default function Home() {
  const [mau, setMau] = useState(50000);
  const [downloads, setDownloads] = useState(10000);
  const [conversionRate, setConversionRate] = useState(3);
  const [monthlyPrice, setMonthlyPrice] = useState(9.99);
  const [yearlyPrice, setYearlyPrice] = useState(48);
  const [yearlyPct, setYearlyPct] = useState(70);
  const [churnRate, setChurnRate] = useState(8);
  const [cac, setCac] = useState(2);
  const [appleCut, setAppleCut] = useState(30);

  const metrics = useMemo(() => {
    const monthlyConverts = (downloads * conversionRate) / 100;
    const yearlyConverts = monthlyConverts * (yearlyPct / 100);
    const monthlyConvertsOnly = monthlyConverts - yearlyConverts;

    const netFactor = 1 - appleCut / 100;
    const netMonthly = monthlyPrice * netFactor;
    const netYearly = yearlyPrice * netFactor;

    // Monthly Revenue
    const monthlySubRevenue = monthlyConvertsOnly * netMonthly;
    const yearlySubRevenue = yearlyConverts * (netYearly / 12); // amortized monthly
    const mrr = monthlySubRevenue + yearlySubRevenue;
    const arr = mrr * 12;

    // LTV (simplified: revenue / churn)
    const avgMonthlyRevPerSub = (monthlyConvertsOnly * netMonthly + yearlyConverts * netYearly / 12) / Math.max(monthlyConverts, 1);
    const avgLifetimeMonths = churnRate > 0 ? 100 / churnRate : 100;
    const ltv = avgMonthlyRevPerSub * avgLifetimeMonths;

    // ARPU (per download)
    const arpu = downloads > 0 ? mrr / downloads : 0;

    // ARPPU (per paying user)
    const arppu = monthlyConverts > 0 ? mrr / monthlyConverts : 0;

    // Break-even
    const breakEvenMonths = arppu > 0 && cac > 0 ? cac / arppu : 0;

    // Paying users estimate
    const payingUsers = Math.round(mau * conversionRate / 100);

    // Total monthly revenue from existing base
    const totalMRR = payingUsers * avgMonthlyRevPerSub;

    return {
      mrr: totalMRR,
      arr: totalMRR * 12,
      ltv,
      arpu,
      arppu,
      breakEvenMonths,
      payingUsers,
      monthlyConverts: Math.round(monthlyConverts),
      avgLifetimeMonths: Math.round(avgLifetimeMonths * 10) / 10,
    };
  }, [mau, downloads, conversionRate, monthlyPrice, yearlyPrice, yearlyPct, churnRate, cac, appleCut]);

  const fmt = (n: number) => n >= 1000 ? `$${(n / 1000).toFixed(1)}K` : `$${n.toFixed(0)}`;
  const fmtFull = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 20px' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>💰 App Revenue Calculator</h1>
      <p style={{ color: '#888', marginBottom: 32 }}>Calculate LTV, ARPU, MRR, and break-even for your subscription app</p>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 32 }}>
        <div>
          <h3 style={{ fontSize: 16, marginBottom: 16, marginTop: 0 }}>📊 Inputs</h3>
          <Input label="Monthly Active Users" value={mau} onChange={setMau} />
          <Input label="New Downloads / Month" value={downloads} onChange={setDownloads} />
          <Input label="Free → Paid Conversion" value={conversionRate} onChange={setConversionRate} suffix="%" />
          <Input label="Monthly Price" value={monthlyPrice} onChange={setMonthlyPrice} prefix="$" />
          <Input label="Yearly Price" value={yearlyPrice} onChange={setYearlyPrice} prefix="$" />
          <Input label="% Choosing Yearly" value={yearlyPct} onChange={setYearlyPct} suffix="%" />
          <Input label="Monthly Churn Rate" value={churnRate} onChange={setChurnRate} suffix="%" />
          <Input label="Customer Acquisition Cost" value={cac} onChange={setCac} prefix="$" />
          <Input label="App Store Commission" value={appleCut} onChange={setAppleCut} suffix="%" />
        </div>

        <div>
          <h3 style={{ fontSize: 16, marginBottom: 16, marginTop: 0 }}>📈 Results</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
            <Metric label="MRR" value={fmtFull(metrics.mrr)} color="#22c55e" sub="Monthly Recurring Revenue" />
            <Metric label="ARR" value={fmtFull(metrics.arr)} color="#3b82f6" sub="Annual Recurring Revenue" />
            <Metric label="LTV" value={`$${metrics.ltv.toFixed(2)}`} color="#a855f7" sub={`Avg ${metrics.avgLifetimeMonths} months`} />
            <Metric label="ARPPU" value={`$${metrics.arppu.toFixed(2)}`} sub="Avg Rev Per Paying User/mo" />
            <Metric label="Paying Users" value={metrics.payingUsers.toLocaleString()} sub={`${conversionRate}% of MAU`} />
            <Metric label="New Subs/mo" value={metrics.monthlyConverts.toLocaleString()} sub={`${conversionRate}% of downloads`} />
            <Metric label="Break-even" value={metrics.breakEvenMonths > 0 ? `${metrics.breakEvenMonths.toFixed(1)} mo` : 'N/A'} color={metrics.breakEvenMonths < 3 ? '#22c55e' : '#f59e0b'} sub={`CAC: $${cac}`} />
            <Metric label="LTV/CAC" value={cac > 0 ? `${(metrics.ltv / cac).toFixed(1)}x` : 'N/A'} color={metrics.ltv / cac > 3 ? '#22c55e' : metrics.ltv / cac > 1 ? '#f59e0b' : '#ef4444'} sub={metrics.ltv / cac > 3 ? 'Healthy' : metrics.ltv / cac > 1 ? 'Acceptable' : 'Unsustainable'} />
          </div>

          <div style={{ background: '#111', borderRadius: 12, padding: 20, border: '1px solid #222' }}>
            <h4 style={{ fontSize: 14, marginTop: 0, color: '#888' }}>💡 Benchmarks</h4>
            <ul style={{ fontSize: 13, color: '#aaa', lineHeight: 2, paddingLeft: 20 }}>
              <li><strong>LTV/CAC ratio:</strong> 3x+ is healthy, &lt;1x means you're losing money</li>
              <li><strong>Monthly churn:</strong> 5-8% is typical for consumer apps</li>
              <li><strong>Conversion rate:</strong> 2-5% is normal for freemium apps</li>
              <li><strong>Break-even:</strong> Under 3 months is excellent</li>
              <li><strong>Apple/Google cut:</strong> 30% first year, 15% after (Small Business Program)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
