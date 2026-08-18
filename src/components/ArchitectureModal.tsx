import React, { useState } from 'react';
import { POSTGRES_TABLES, REDIS_CACHING_STRATEGY, API_ENDPOINTS } from '../data/schemaDocs';
import {
  Database,
  Server,
  Layers,
  Code2,
  Copy,
  Check,
  Zap,
  Globe,
  Lock,
  ArrowRight,
  Sparkles,
  Key,
  Shield,
  Smartphone,
  CreditCard,
} from 'lucide-react';

export const ArchitectureModal: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'architecture' | 'schema' | 'api' | 'algorithm'>('architecture');
  const [selectedTable, setSelectedTable] = useState<string>(POSTGRES_TABLES[0].tableName);
  const [copiedSql, setCopiedSql] = useState(false);

  const currentTable = POSTGRES_TABLES.find((t) => t.tableName === selectedTable) || POSTGRES_TABLES[0];

  const generateFullSqlDDL = (): string => {
    return POSTGRES_TABLES.map((t) => {
      const cols = t.columns.map((c) => `  ${c.name} ${c.type} ${c.constraints}`).join(',\n');
      const idxs = t.indices.join('\n');
      return `-- Table: ${t.tableName}\n-- ${t.description}\nCREATE TABLE IF NOT EXISTS ${t.tableName} (\n${cols}\n);\n\n${idxs}`;
    }).join('\n\n-- -----------------------------------------------------\n\n');
  };

  const copySqlToClipboard = () => {
    navigator.clipboard.writeText(generateFullSqlDDL());
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-6 space-y-6 pb-24 md:pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#818cf8]/15 border border-[#818cf8]/30 text-[#818cf8] text-xs font-bold mb-1.5">
            <Server className="w-3.5 h-3.5" />
            <span>Full-Stack Architecture & DB Schema</span>
          </div>
          <h2 className="text-2xl font-bold font-display text-white">
            System Design & API Specifications
          </h2>
          <p className="text-xs text-[#9ca3af]">
            PostgreSQL 16 relational data model, Redis caching, REST API routes, and Debt Simplification Engine
          </p>
        </div>

        <button
          onClick={copySqlToClipboard}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#00d68f] text-[#0a0c10] text-xs font-bold hover:bg-[#00ffaa] transition-all shadow-lg shadow-[#00d68f]/20 active:scale-95 cursor-pointer"
        >
          {copiedSql ? <Check className="w-4 h-4 stroke-[2.5]" /> : <Copy className="w-4 h-4 stroke-[2.5]" />}
          <span>{copiedSql ? 'Copied Full SQL DDL!' : 'Copy PostgreSQL DDL'}</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2 overflow-x-auto">
        {[
          { id: 'architecture', label: 'System Architecture', icon: Layers },
          { id: 'schema', label: 'PostgreSQL Schema (DDL)', icon: Database },
          { id: 'api', label: 'REST API Catalogue', icon: Globe },
          { id: 'algorithm', label: 'Debt Simplification Engine', icon: Sparkles },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? 'bg-[#00d68f] text-[#0a0c10] shadow-lg shadow-[#00d68f]/20'
                  : 'bg-[#161b26] border border-white/10 text-[#cbd5e1] hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ======================================================== */}
      {/* 1. SYSTEM ARCHITECTURE TAB */}
      {/* ======================================================== */}
      {activeTab === 'architecture' && (
        <section className="space-y-6">
          {/* Architecture Interactive Diagram */}
          <div className="bg-[#12161f] rounded-2xl p-6 border border-white/10 shadow-lg space-y-6">
            <h3 className="text-base font-bold font-display text-white">
              High-Level Multi-Tier Architecture
            </h3>

            {/* Visual Box Architecture */}
            <div className="flex flex-col items-center space-y-6 py-4">
              {/* Client Layer */}
              <div className="w-full max-w-md bg-[#161b26] border-2 border-white/15 rounded-2xl p-4 text-center shadow-lg">
                <span className="text-xs font-bold uppercase tracking-wider text-[#9ca3af] block">
                  Presentation Layer
                </span>
                <h4 className="text-base font-bold text-white mt-1 flex items-center justify-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#00d68f]" />
                  Client Apps (React Web + Mobile PWA)
                </h4>
                <p className="text-xs text-[#9ca3af] mt-0.5">
                  Responsive UI • Recharts Analytics • QR Generator • OCR Camera
                </p>
              </div>

              {/* Arrow */}
              <div className="flex items-center justify-center text-[#9ca3af]">
                <div className="w-0.5 h-6 bg-white/20" />
              </div>

              {/* Backend API Layer */}
              <div className="w-full max-w-lg bg-[#818cf8]/10 border-2 border-[#818cf8]/30 rounded-2xl p-5 text-center shadow-lg">
                <span className="text-xs font-bold uppercase tracking-wider text-[#818cf8] block">
                  Application Server
                </span>
                <h4 className="text-lg font-bold text-white mt-1 flex items-center justify-center gap-2">
                  <Server className="w-5 h-5 text-[#818cf8]" />
                  Backend REST API (Node.js + Express)
                </h4>
                <p className="text-xs text-[#cbd5e1] mt-1">
                  Auth Middleware • Min-Cash-Flow Balance Engine • Gemini OCR Parser • Multi-Currency Converter
                </p>
              </div>

              {/* Arrow Split */}
              <div className="w-full max-w-2xl flex items-center justify-between px-8 text-[#9ca3af]">
                <div className="w-0.5 h-6 bg-white/20" />
                <div className="w-0.5 h-6 bg-white/20" />
                <div className="w-0.5 h-6 bg-white/20" />
                <div className="w-0.5 h-6 bg-white/20" />
              </div>

              {/* 4 Downstream Systems */}
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. PostgreSQL */}
                <div className="bg-[#00d68f]/10 border-2 border-[#00d68f]/30 rounded-2xl p-4 text-center">
                  <Database className="w-6 h-6 text-[#00d68f] mx-auto mb-1" />
                  <h5 className="font-bold text-sm text-[#00d68f]">PostgreSQL 16</h5>
                  <p className="text-[11px] text-[#cbd5e1] mt-1">
                    Users, Groups, Expenses, Splits, Settlements
                  </p>
                </div>

                {/* 2. Redis */}
                <div className="bg-[#10b981]/10 border-2 border-[#10b981]/30 rounded-2xl p-4 text-center">
                  <Zap className="w-6 h-6 text-[#10b981] mx-auto mb-1" />
                  <h5 className="font-bold text-sm text-[#10b981]">Redis 7</h5>
                  <p className="text-[11px] text-[#cbd5e1] mt-1">
                    Cached Balance Graphs, Sessions, Live FX Rates
                  </p>
                </div>

                {/* 3. Payment APIs */}
                <div className="bg-[#f43f5e]/10 border-2 border-[#f43f5e]/30 rounded-2xl p-4 text-center">
                  <CreditCard className="w-6 h-6 text-[#f43f5e] mx-auto mb-1" />
                  <h5 className="font-bold text-sm text-[#f43f5e]">Payment APIs</h5>
                  <p className="text-[11px] text-[#cbd5e1] mt-1">
                    UPI Intent / QR, Venmo, PayPal.me, Stripe
                  </p>
                </div>

                {/* 4. Notifications */}
                <div className="bg-[#ec4899]/10 border-2 border-[#ec4899]/30 rounded-2xl p-4 text-center">
                  <Smartphone className="w-6 h-6 text-[#ec4899] mx-auto mb-1" />
                  <h5 className="font-bold text-sm text-[#ec4899]">Notifications</h5>
                  <p className="text-[11px] text-[#cbd5e1] mt-1">
                    Firebase FCM Push, SendGrid Email, Twilio SMS
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Redis Caching Rules Table */}
          <div className="bg-[#12161f] rounded-2xl p-6 border border-white/10 shadow-lg">
            <h3 className="text-base font-bold font-display text-white mb-3">
              Redis Caching & Invalidation Architecture
            </h3>
            <div className="space-y-3">
              {REDIS_CACHING_STRATEGY.map((item, idx) => (
                <div key={idx} className="p-3.5 bg-[#161b26] rounded-xl border border-white/10 text-xs">
                  <div className="flex justify-between items-center mb-1">
                    <code className="font-mono font-bold text-[#00d68f] bg-[#0a0c10] px-2 py-0.5 rounded border border-white/10">
                      {item.keyPattern}
                    </code>
                    <span className="text-[10px] font-bold bg-[#818cf8]/15 text-[#818cf8] px-2 py-0.5 rounded-full border border-[#818cf8]/30">
                      TTL: {item.ttl}
                    </span>
                  </div>
                  <p className="text-[#9ca3af] mt-1">{item.purpose}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ======================================================== */}
      {/* 2. POSTGRESQL SCHEMA (DDL) TAB */}
      {/* ======================================================== */}
      {activeTab === 'schema' && (
        <section className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Table List Selector */}
          <div className="md:col-span-4 space-y-2">
            <h4 className="text-xs font-bold text-[#9ca3af] uppercase tracking-wider mb-2">
              Database Tables ({POSTGRES_TABLES.length})
            </h4>
            {POSTGRES_TABLES.map((tbl) => (
              <button
                key={tbl.tableName}
                onClick={() => setSelectedTable(tbl.tableName)}
                className={`w-full text-left p-3 rounded-xl border transition-all text-xs cursor-pointer ${
                  selectedTable === tbl.tableName
                    ? 'border-[#00d68f] bg-[#00d68f]/15 text-[#00d68f] font-bold shadow-lg shadow-[#00d68f]/10'
                    : 'border-white/10 bg-[#12161f] text-[#cbd5e1] hover:bg-white/5'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-semibold">{tbl.tableName}</span>
                  <span className="text-[10px] text-[#9ca3af]">{tbl.columns.length} cols</span>
                </div>
                <p className="text-[11px] text-[#9ca3af] font-normal mt-0.5 line-clamp-1">
                  {tbl.description}
                </p>
              </button>
            ))}
          </div>

          {/* Table Detail & Fields */}
          <div className="md:col-span-8 bg-[#12161f] rounded-2xl p-6 border border-white/10 shadow-lg space-y-4">
            <div>
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-[#00d68f]" />
                <h3 className="text-lg font-bold font-display text-white">
                  Table: <code className="text-[#00d68f] font-mono">{currentTable.tableName}</code>
                </h3>
              </div>
              <p className="text-xs text-[#9ca3af] mt-1">{currentTable.description}</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[#9ca3af] uppercase tracking-wider font-semibold">
                    <th className="pb-2">Column Name</th>
                    <th className="pb-2">Type</th>
                    <th className="pb-2">Constraints</th>
                    <th className="pb-2">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {currentTable.columns.map((col) => (
                    <tr key={col.name} className="hover:bg-white/5">
                      <td className="py-2.5 font-mono font-bold text-white">{col.name}</td>
                      <td className="py-2.5 font-mono text-[#818cf8]">{col.type}</td>
                      <td className="py-2.5 text-[11px] text-[#f43f5e] font-mono">{col.constraints}</td>
                      <td className="py-2.5 text-[#9ca3af]">{col.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Indices */}
            <div className="pt-3 border-t border-white/10">
              <h5 className="text-[11px] font-bold text-[#9ca3af] uppercase tracking-wider mb-1.5">
                Indices & Foreign Keys
              </h5>
              <div className="space-y-1">
                {currentTable.indices.map((idx, i) => (
                  <code key={i} className="block text-[11px] font-mono text-[#00d68f] bg-[#00d68f]/10 p-2 rounded border border-[#00d68f]/20">
                    {idx}
                  </code>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ======================================================== */}
      {/* 3. REST API SPECIFICATIONS TAB */}
      {/* ======================================================== */}
      {activeTab === 'api' && (
        <section className="space-y-4">
          <div className="bg-[#12161f] rounded-2xl p-6 border border-white/10 shadow-lg">
            <h3 className="text-base font-bold font-display text-white mb-1">
              RESTful Endpoints Catalogue
            </h3>
            <p className="text-xs text-[#9ca3af] mb-4">
              All endpoints follow JSON API standards with JWT bearer auth headers
            </p>

            <div className="space-y-4">
              {API_ENDPOINTS.map((ep, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-white/10 bg-[#161b26] space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold font-mono ${
                        ep.method === 'GET'
                          ? 'bg-[#00d68f] text-[#0a0c10]'
                          : ep.method === 'POST'
                          ? 'bg-[#818cf8] text-[#0a0c10]'
                          : ep.method === 'DELETE'
                          ? 'bg-[#f43f5e] text-white'
                          : 'bg-[#f59e0b] text-[#0a0c10]'
                      }`}
                    >
                      {ep.method}
                    </span>
                    <code className="text-xs font-mono font-bold text-white">{ep.path}</code>
                    <span className="text-xs text-[#9ca3af] ml-auto font-medium">{ep.summary}</span>
                  </div>

                  <p className="text-xs text-[#cbd5e1]">{ep.description}</p>

                  {ep.requestBody && (
                    <div>
                      <span className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-wider block mb-1">
                        Request Body (JSON)
                      </span>
                      <pre className="text-[11px] font-mono bg-[#0a0c10] p-3 rounded-lg border border-white/10 overflow-x-auto text-[#cbd5e1]">
                        {ep.requestBody}
                      </pre>
                    </div>
                  )}

                  {ep.responseExample && (
                    <div>
                      <span className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-wider block mb-1">
                        Response Payload (200 OK / 201 Created)
                      </span>
                      <pre className="text-[11px] font-mono bg-[#0a0c10] text-[#00d68f] p-3 rounded-lg border border-white/10 overflow-x-auto">
                        {ep.responseExample}
                      </pre>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ======================================================== */}
      {/* 4. DEBT SIMPLIFICATION ALGORITHM */}
      {/* ======================================================== */}
      {activeTab === 'algorithm' && (
        <section className="bg-[#12161f] rounded-2xl p-6 border border-white/10 shadow-lg space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#00d68f]" />
            <h3 className="text-lg font-bold font-display text-white">
              Min-Cash-Flow Debt Simplification Mathematics
            </h3>
          </div>

          <p className="text-xs text-[#cbd5e1] leading-relaxed">
            In standard group expense accounting, if N members exchange money without optimization,
            the direct pairwise debt graph can grow to O(N²) separate transactions.
            SplitWisely implements a greedy bipartite matching algorithm that guarantees reducing the
            number of settlement transactions to at most N - 1, while preserving net balances to the cent.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-4">
            <div className="p-4 bg-[#161b26] rounded-xl border border-white/10">
              <h5 className="font-bold text-xs text-[#00d68f] mb-1">Step 1: Net Balance Sum</h5>
              <p className="text-[11px] text-[#9ca3af]">
                For every user i, calculate Net[i] = Sum(Paid) - Sum(Owed) ± Sum(Settled).
              </p>
            </div>

            <div className="p-4 bg-[#161b26] rounded-xl border border-white/10">
              <h5 className="font-bold text-xs text-[#00d68f] mb-1">Step 2: Partition Vertices</h5>
              <p className="text-[11px] text-[#9ca3af]">
                Partition into Creditors (Net &gt; 0) and Debtors (Net &lt; 0). Sort both lists descending.
              </p>
            </div>

            <div className="p-4 bg-[#161b26] rounded-xl border border-white/10">
              <h5 className="font-bold text-xs text-[#00d68f] mb-1">Step 3: Greedy Match</h5>
              <p className="text-[11px] text-[#9ca3af]">
                Match max(Creditor) with max(Debtor). Transfer min(debt, credit) and pop zeroed nodes.
              </p>
            </div>
          </div>

          <div className="p-4 bg-[#00d68f]/10 rounded-xl border border-[#00d68f]/30 text-xs text-[#00d68f]">
            <strong>Example in Trip to Iceland:</strong> 4 members racked up $1,250 in 4 different expenses.
            Without simplification, 6 separate peer-to-peer transfers are required.
            With SplitWisely's Min-Cash-Flow engine, only <strong>1 single transaction</strong> ($150.00 from Bob to Elena) completely clears the entire group balance sheet!
          </div>
        </section>
      )}
    </div>
  );
};
