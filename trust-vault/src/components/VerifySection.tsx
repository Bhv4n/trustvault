import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import {
  ShieldCheck,
  ShieldX,
  Upload,
  Hash,
  Loader2,
  ExternalLink,
  RotateCcw,
  FileSearch,
} from "lucide-react";
import { verifyDocument } from "../lib/api";
import type { VerifyDocumentResponse } from "../lib/api";

type VerifyState = "idle" | "loading" | "verified" | "tampered";

export function VerifySection() {
  const [mode, setMode] = useState<"file" | "hash">("file");
  const [hashInput, setHashInput] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [verifyState, setVerifyState] = useState<VerifyState>("idle");
  const [result, setResult] = useState<VerifyDocumentResponse | null>(null);

  const onDrop = useCallback((accepted: File[]) => {
    setFile(accepted[0] ?? null);
    setResult(null);
    setVerifyState("idle");
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    maxFiles: 1,
  });

  const handleVerify = async () => {
    const input = mode === "hash" ? hashInput.trim() : file;
    if (!input) return;

    setVerifyState("loading");
    try {
      const res = await verifyDocument(input);
      setResult(res);
      setVerifyState(res.verified ? "verified" : "tampered");
    } catch {
      setVerifyState("idle");
      toast.error("Verification failed. Please try again.");
    }
  };

  const reset = () => {
    setFile(null);
    setHashInput("");
    setVerifyState("idle");
    setResult(null);
  };

  const canVerify = mode === "hash" ? hashInput.trim().length > 10 : !!file;

  return (
    <section
      id="verify"
      className="py-24 px-6"
      style={{ background: "var(--color-vault-bg)" }}
    >
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="mb-12"
        >
          <div
            className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full text-xs font-medium border"
            style={{
              background: "var(--color-vault-accent-2)",
              borderColor: "rgba(28,107,69,0.2)",
              color: "var(--color-vault-accent)",
            }}
          >
            <FileSearch className="w-3.5 h-3.5" />
            Step 2 — Verify
          </div>
          <h2
            className="font-display leading-tight mb-3"
            style={{
              fontSize: "clamp(1.8rem, 4vw, 2.6rem)",
              color: "var(--color-vault-ink)",
            }}
          >
            Verify Authenticity
          </h2>
          <p style={{ color: "var(--color-vault-ink-3)", fontSize: "0.95rem" }}>
            Upload a file or paste its SHA-256 hash to instantly check whether
            it matches a blockchain record.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.1 }}
        >
          {/* Mode toggle */}
          <div
            className="inline-flex p-1 rounded-xl mb-6 gap-1"
            style={{ background: "var(--color-vault-border-2)" }}
          >
            {(["file", "hash"] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setResult(null); setVerifyState("idle"); }}
                className="px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                style={{
                  background: mode === m ? "var(--color-vault-card)" : "transparent",
                  color: mode === m ? "var(--color-vault-ink)" : "var(--color-vault-ink-3)",
                  boxShadow: mode === m ? "0 1px 6px rgba(0,0,0,0.08)" : "none",
                }}
              >
                {m === "file" ? "Upload File" : "Paste Hash"}
              </button>
            ))}
          </div>

          {/* Input area */}
          <div className="mb-5">
            {mode === "file" ? (
              <div
                {...getRootProps()}
                className="rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-3 py-12"
                style={{
                  borderColor: isDragActive ? "var(--color-vault-accent)" : "var(--color-vault-border)",
                  background: isDragActive ? "var(--color-vault-accent-2)" : "rgba(255,255,255,0.5)",
                }}
              >
                <input {...getInputProps()} />
                {file ? (
                  <div className="text-center">
                    <div
                      className="w-10 h-10 mx-auto mb-2 rounded-xl flex items-center justify-center"
                      style={{ background: "var(--color-vault-accent-2)" }}
                    >
                      <ShieldCheck className="w-5 h-5" style={{ color: "var(--color-vault-accent)" }} />
                    </div>
                    <p className="text-sm font-medium" style={{ color: "var(--color-vault-ink)" }}>
                      {file.name}
                    </p>
                    <p className="text-xs mt-1" style={{ color: "var(--color-vault-ink-3)" }}>
                      Click to change file
                    </p>
                  </div>
                ) : (
                  <div className="text-center">
                    <Upload className="w-8 h-8 mx-auto mb-2" style={{ color: "var(--color-vault-ink-3)" }} />
                    <p className="text-sm font-medium" style={{ color: "var(--color-vault-ink)" }}>
                      Drop your file here
                    </p>
                    <p className="text-xs mt-1" style={{ color: "var(--color-vault-ink-3)" }}>
                      or click to browse
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="relative">
                <Hash
                  className="absolute left-3.5 top-3.5 w-4 h-4"
                  style={{ color: "var(--color-vault-ink-3)" }}
                />
                <textarea
                  value={hashInput}
                  onChange={(e) => setHashInput(e.target.value)}
                  placeholder="Paste SHA-256 hash (64 hex characters)…"
                  rows={3}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border text-sm hash-text resize-none outline-none transition-colors"
                  style={{
                    borderColor: "var(--color-vault-border)",
                    background: "var(--color-vault-card)",
                    color: "var(--color-vault-ink)",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "var(--color-vault-accent)")}
                  onBlur={(e) => (e.target.style.borderColor = "var(--color-vault-border)")}
                />
              </div>
            )}
          </div>

          {/* Verify button */}
          <button
            onClick={handleVerify}
            disabled={!canVerify || verifyState === "loading"}
            className="w-full py-3.5 rounded-xl font-medium text-sm transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.99] mb-8"
            style={{
              background: "var(--color-vault-ink)",
              color: "var(--color-vault-bg)",
            }}
          >
            {verifyState === "loading" ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Checking Blockchain…
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                Verify Document
              </>
            )}
          </button>

          {/* Result */}
          <AnimatePresence>
            {(verifyState === "verified" || verifyState === "tampered") && result && (
              <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ type: "spring", stiffness: 200, damping: 22 }}
                className="rounded-2xl border p-6"
                style={{
                  background: verifyState === "verified"
                    ? "rgba(200,230,215,0.35)"
                    : "var(--color-vault-error-2)",
                  borderColor: verifyState === "verified"
                    ? "rgba(28,107,69,0.3)"
                    : "rgba(181,52,26,0.3)",
                }}
              >
                {/* Status icon + title */}
                <div className="flex items-center gap-3 mb-5">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.15 }}
                    className="w-12 h-12 rounded-full flex items-center justify-center"
                    style={{
                      background: verifyState === "verified"
                        ? "var(--color-vault-accent)"
                        : "var(--color-vault-error)",
                    }}
                  >
                    {verifyState === "verified" ? (
                      <ShieldCheck className="w-6 h-6 text-white" />
                    ) : (
                      <ShieldX className="w-6 h-6 text-white" />
                    )}
                  </motion.div>
                  <div>
                    <p
                      className="font-display text-lg font-semibold"
                      style={{
                        color: verifyState === "verified"
                          ? "var(--color-vault-accent)"
                          : "var(--color-vault-error)",
                      }}
                    >
                      {verifyState === "verified" ? "Document Verified ✓" : "Document Tampered ✗"}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--color-vault-ink-3)" }}>
                      {verifyState === "verified"
                        ? "Hash matches blockchain record"
                        : "No matching record found on blockchain"}
                    </p>
                  </div>
                </div>

                {/* On-chain details */}
                {result.onChain && (
                  <div className="space-y-3 mb-4">
                    <DetailRow label="File Name" value={result.onChain.fileName} />
                    <DetailRow label="Uploader" value={result.onChain.uploader} mono />
                    <DetailRow label="Registered" value={result.onChain.registeredAt} />
                    <DetailRow label="Document Hash" value={result.docHash} mono />
                  </div>
                )}

                {/* Links */}
                <div className="flex flex-wrap gap-3 mt-4">
                  {result.etherscanURL && (
                    <a
                      href={result.etherscanURL}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium transition-colors"
                      style={{ color: "var(--color-vault-accent)" }}
                    >
                      View on Etherscan <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  <button
                    onClick={reset}
                    className="inline-flex items-center gap-1.5 text-xs font-medium transition-colors"
                    style={{ color: "var(--color-vault-ink-3)" }}
                  >
                    <RotateCcw className="w-3 h-3" /> Verify Another
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

function DetailRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div
      className="flex justify-between gap-4 py-2 border-b"
      style={{ borderColor: "rgba(0,0,0,0.06)" }}
    >
      <span className="text-xs shrink-0" style={{ color: "var(--color-vault-ink-3)" }}>
        {label}
      </span>
      <span
        className={`text-xs text-right truncate ${mono ? "hash-text" : ""}`}
        style={{ color: "var(--color-vault-ink-2)", maxWidth: "65%" }}
      >
        {value}
      </span>
    </div>
  );
}
