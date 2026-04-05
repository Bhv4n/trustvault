import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  LayoutGrid,
  ExternalLink,
  FileText,
  Clock,
  RefreshCw,
  Inbox,
} from "lucide-react";
import { listDocuments } from "../lib/api";
import type { StoreDocumentResponse } from "../lib/api";

type Doc = StoreDocumentResponse["document"];

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string; label: string }> = {
    stored: {
      bg: "var(--color-vault-accent-2)",
      color: "var(--color-vault-accent)",
      label: "Stored",
    },
    processing: {
      bg: "#fef3c7",
      color: "#92400e",
      label: "Processing",
    },
    failed: {
      bg: "var(--color-vault-error-2)",
      color: "var(--color-vault-error)",
      label: "Failed",
    },
  };
  const s = map[status] ?? map.processing;
  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
      style={{ background: s.bg, color: s.color }}
    >
      {s.label}
    </span>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatBytes(bytes: number) {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(2)} MB`;
}

function DocCard({ doc, index }: { doc: Doc; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      className="rounded-2xl border p-5 flex flex-col gap-4 transition-shadow hover:shadow-md"
      style={{
        background: "var(--color-vault-card)",
        borderColor: "var(--color-vault-border)",
      }}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-9 h-9 shrink-0 rounded-xl flex items-center justify-center"
            style={{ background: "var(--color-vault-border-2)" }}
          >
            <FileText
              className="w-4 h-4"
              style={{ color: "var(--color-vault-ink-3)" }}
            />
          </div>
          <div className="min-w-0">
            <p
              className="text-sm font-medium truncate"
              style={{ color: "var(--color-vault-ink)" }}
            >
              {doc.fileName}
            </p>
            <p className="text-xs" style={{ color: "var(--color-vault-ink-3)" }}>
              {formatBytes(doc.fileSize)}
            </p>
          </div>
        </div>
        <StatusBadge status={doc.status} />
      </div>

      {/* Hash */}
      <div
        className="rounded-xl p-3"
        style={{ background: "var(--color-vault-bg)" }}
      >
        <p className="text-xs mb-1" style={{ color: "var(--color-vault-ink-3)" }}>
          SHA-256
        </p>
        <p className="hash-text" style={{ color: "var(--color-vault-ink-2)" }}>
          {doc.docHash}
        </p>
      </div>

      {/* Footer row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Clock className="w-3 h-3" style={{ color: "var(--color-vault-ink-3)" }} />
          <span className="text-xs" style={{ color: "var(--color-vault-ink-3)" }}>
            {formatDate(doc.createdAt)}
          </span>
        </div>
        {doc.txHash && (
          <a
            href={doc.etherscanURL ?? `https://sepolia.etherscan.io/tx/${doc.txHash}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium transition-colors"
            style={{ color: "var(--color-vault-accent)" }}
          >
            Etherscan
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </motion.div>
  );
}

function SkeletonCard() {
  return (
    <div
      className="rounded-2xl border p-5 space-y-4"
      style={{
        background: "var(--color-vault-card)",
        borderColor: "var(--color-vault-border)",
      }}
    >
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl animate-shimmer" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3.5 w-2/3 rounded animate-shimmer" />
          <div className="h-3 w-1/3 rounded animate-shimmer" />
        </div>
      </div>
      <div className="h-14 rounded-xl animate-shimmer" />
      <div className="h-3 w-1/4 rounded animate-shimmer" />
    </div>
  );
}

export function DashboardSection() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchDocs = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await listDocuments(undefined, 12);
      setDocs(res.documents);
      setTotal(res.total);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  return (
    <section
      id="dashboard"
      className="py-24 px-6"
      style={{ background: "var(--color-vault-surface)" }}
    >
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="flex items-end justify-between mb-12 flex-wrap gap-4"
        >
          <div>
            <div
              className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full text-xs font-medium border"
              style={{
                background: "var(--color-vault-accent-2)",
                borderColor: "rgba(28,107,69,0.2)",
                color: "var(--color-vault-accent)",
              }}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Step 3 — Dashboard
            </div>
            <h2
              className="font-display leading-tight mb-2"
              style={{
                fontSize: "clamp(1.8rem, 4vw, 2.6rem)",
                color: "var(--color-vault-ink)",
              }}
            >
              Document Vault
            </h2>
            {!loading && (
              <p style={{ color: "var(--color-vault-ink-3)", fontSize: "0.9rem" }}>
                {total} document{total !== 1 ? "s" : ""} registered on blockchain
              </p>
            )}
          </div>

          <button
            onClick={fetchDocs}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm transition-colors"
            style={{
              borderColor: "var(--color-vault-border)",
              color: "var(--color-vault-ink-3)",
              background: "var(--color-vault-card)",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = "var(--color-vault-ink)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = "var(--color-vault-ink-3)")
            }
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </motion.div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : error ? (
          <div
            className="rounded-2xl border p-12 text-center"
            style={{
              background: "var(--color-vault-card)",
              borderColor: "var(--color-vault-border)",
            }}
          >
            <p className="text-sm mb-4" style={{ color: "var(--color-vault-ink-3)" }}>
              Unable to load documents. Make sure the backend is running.
            </p>
            <button
              onClick={fetchDocs}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm border transition-colors"
              style={{
                borderColor: "var(--color-vault-border)",
                color: "var(--color-vault-ink)",
              }}
            >
              <RefreshCw className="w-3.5 h-3.5" /> Try again
            </button>
          </div>
        ) : docs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border p-16 text-center"
            style={{
              background: "var(--color-vault-card)",
              borderColor: "var(--color-vault-border)",
            }}
          >
            <Inbox
              className="w-10 h-10 mx-auto mb-4"
              style={{ color: "var(--color-vault-border)" }}
            />
            <p
              className="font-display text-xl mb-2"
              style={{ color: "var(--color-vault-ink)" }}
            >
              No documents yet
            </p>
            <p className="text-sm" style={{ color: "var(--color-vault-ink-3)" }}>
              Upload your first document to see it here.
            </p>
            <a
              href="#upload"
              className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-full text-sm font-medium transition-all"
              style={{
                background: "var(--color-vault-ink)",
                color: "var(--color-vault-bg)",
              }}
            >
              Upload Document
            </a>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {docs.map((doc, i) => (
              <DocCard key={doc._id} doc={doc} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
