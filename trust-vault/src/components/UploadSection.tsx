import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import {
  Upload,
  FileText,
  Hash,
  Loader2,
  CheckCircle2,
  ExternalLink,
  X,
  CloudUpload,
} from "lucide-react";
import { storeDocument, computeHashInBrowser } from "../lib/api";

type UploadState = "idle" | "hashing" | "uploading" | "done" | "error";

interface DocResult {
  fileName: string;
  docHash: string;
  txHash: string;
  ipfsCID: string | null;
  etherscanURL: string;
  createdAt: string;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(2)} MB`;
}

export function UploadSection() {
  const [file, setFile] = useState<File | null>(null);
  const [previewHash, setPreviewHash] = useState<string>("");
  const [state, setState] = useState<UploadState>("idle");
  const [result, setResult] = useState<DocResult | null>(null);

  const onDrop = useCallback(async (accepted: File[]) => {
    const f = accepted[0];
    if (!f) return;
    setFile(f);
    setResult(null);
    setState("hashing");
    const hash = await computeHashInBrowser(f);
    setPreviewHash(hash);
    setState("idle");
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
    },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024,
  });

  const handleStore = async () => {
    if (!file) return;
    setState("uploading");
    try {
      const res = await storeDocument(file);
      setResult({
        fileName: res.document.fileName,
        docHash: res.document.docHash,
        txHash: res.document.txHash,
        ipfsCID: res.document.ipfsCID,
        etherscanURL: res.document.etherscanURL,
        createdAt: res.document.createdAt,
      });
      setState("done");
      toast.success("Document stored on blockchain!");
    } catch (err: unknown) {
      setState("error");
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error ?? "Failed to store document";
      toast.error(msg);
    }
  };

  const reset = () => {
    setFile(null);
    setPreviewHash("");
    setState("idle");
    setResult(null);
  };

  return (
    <section
      id="upload"
      className="py-24 px-6"
      style={{ background: "var(--color-vault-surface)" }}
    >
      <div className="max-w-2xl mx-auto">
        {/* Section header */}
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
            <CloudUpload className="w-3.5 h-3.5" />
            Step 1 — Upload
          </div>
          <h2
            className="font-display leading-tight mb-3"
            style={{
              fontSize: "clamp(1.8rem, 4vw, 2.6rem)",
              color: "var(--color-vault-ink)",
            }}
          >
            Register a Document
          </h2>
          <p style={{ color: "var(--color-vault-ink-3)", fontSize: "0.95rem" }}>
            Drop any PDF, image, or Word file. We hash it locally, pin it to
            IPFS, and record the hash on Ethereum.
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {/* Done state */}
          {state === "done" && result ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-2xl border p-8"
              style={{
                background: "var(--color-vault-card)",
                borderColor: "rgba(28,107,69,0.25)",
                boxShadow: "0 0 0 4px var(--color-vault-accent-glow)",
              }}
            >
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: "var(--color-vault-accent-2)" }}
                  >
                    <CheckCircle2
                      className="w-5 h-5"
                      style={{ color: "var(--color-vault-accent)" }}
                    />
                  </div>
                  <div>
                    <div
                      className="font-medium text-sm"
                      style={{ color: "var(--color-vault-ink)" }}
                    >
                      Stored on Blockchain
                    </div>
                    <div
                      className="text-xs"
                      style={{ color: "var(--color-vault-ink-3)" }}
                    >
                      {result.fileName}
                    </div>
                  </div>
                </div>
                <button
                  onClick={reset}
                  className="p-1.5 rounded-lg transition-colors hover:bg-gray-100"
                >
                  <X className="w-4 h-4" style={{ color: "var(--color-vault-ink-3)" }} />
                </button>
              </div>

              <div className="space-y-4">
                <HashRow label="Document Hash" value={result.docHash} />
                <HashRow label="Transaction Hash" value={result.txHash} />
                {result.ipfsCID && (
                  <HashRow label="IPFS CID" value={result.ipfsCID} />
                )}
              </div>

              <a
                href={result.etherscanURL}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium transition-colors"
                style={{ color: "var(--color-vault-accent)" }}
              >
                View on Etherscan
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </motion.div>
          ) : (
            <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {/* Dropzone */}
              <div
                {...getRootProps()}
                className="rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200 mb-5"
                style={{
                  borderColor: isDragActive
                    ? "var(--color-vault-accent)"
                    : "var(--color-vault-border)",
                  background: isDragActive
                    ? "var(--color-vault-accent-2)"
                    : "rgba(255,255,255,0.5)",
                  padding: "3rem 2rem",
                }}
              >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center gap-3 text-center">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center"
                    style={{
                      background: isDragActive
                        ? "var(--color-vault-accent)"
                        : "var(--color-vault-border-2)",
                    }}
                  >
                    <Upload
                      className="w-5 h-5"
                      style={{
                        color: isDragActive
                          ? "white"
                          : "var(--color-vault-ink-3)",
                      }}
                    />
                  </div>
                  <div>
                    <p
                      className="font-medium text-sm mb-1"
                      style={{ color: "var(--color-vault-ink)" }}
                    >
                      {isDragActive
                        ? "Release to drop"
                        : "Drag & drop your file here"}
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: "var(--color-vault-ink-3)" }}
                    >
                      or{" "}
                      <span style={{ color: "var(--color-vault-accent)" }}>
                        browse files
                      </span>{" "}
                      — PDF, JPEG, PNG, DOCX up to 50MB
                    </p>
                  </div>
                </div>
              </div>

              {/* File preview */}
              <AnimatePresence>
                {file && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="rounded-xl border p-4 mb-5"
                    style={{
                      background: "var(--color-vault-card)",
                      borderColor: "var(--color-vault-border)",
                    }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-lg flex items-center justify-center"
                          style={{ background: "var(--color-vault-border-2)" }}
                        >
                          <FileText
                            className="w-4 h-4"
                            style={{ color: "var(--color-vault-ink-3)" }}
                          />
                        </div>
                        <div>
                          <p
                            className="text-sm font-medium truncate max-w-[220px]"
                            style={{ color: "var(--color-vault-ink)" }}
                          >
                            {file.name}
                          </p>
                          <p
                            className="text-xs"
                            style={{ color: "var(--color-vault-ink-3)" }}
                          >
                            {formatBytes(file.size)}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={reset}
                        className="p-1.5 rounded-lg transition-colors hover:bg-gray-100"
                      >
                        <X
                          className="w-4 h-4"
                          style={{ color: "var(--color-vault-ink-3)" }}
                        />
                      </button>
                    </div>

                    {/* Hash preview */}
                    {state === "hashing" ? (
                      <div
                        className="h-10 rounded-lg animate-shimmer"
                        style={{ background: "var(--color-vault-border-2)" }}
                      />
                    ) : previewHash ? (
                      <div
                        className="p-3 rounded-lg"
                        style={{ background: "var(--color-vault-bg)" }}
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <Hash
                            className="w-3.5 h-3.5"
                            style={{ color: "var(--color-vault-accent)" }}
                          />
                          <span
                            className="text-xs font-medium"
                            style={{ color: "var(--color-vault-ink-3)" }}
                          >
                            SHA-256 Preview
                          </span>
                        </div>
                        <p className="hash-text" style={{ color: "var(--color-vault-ink-2)" }}>
                          {previewHash}
                        </p>
                      </div>
                    ) : null}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit button */}
              <button
                onClick={handleStore}
                disabled={!file || state === "uploading" || state === "hashing"}
                className="w-full py-3.5 rounded-xl font-medium text-sm transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.99]"
                style={{
                  background:
                    file && state === "idle"
                      ? "var(--color-vault-ink)"
                      : "var(--color-vault-ink)",
                  color: "var(--color-vault-bg)",
                }}
              >
                {state === "uploading" ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Registering on Blockchain…
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Store on Blockchain
                  </>
                )}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function HashRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div>
      <p
        className="text-xs mb-1.5"
        style={{ color: "var(--color-vault-ink-3)" }}
      >
        {label}
      </p>
      <div
        className="p-3 rounded-lg flex items-start gap-2 cursor-pointer transition-colors"
        style={{ background: "var(--color-vault-bg)" }}
        onClick={copy}
        title="Click to copy"
      >
        <p className="hash-text flex-1" style={{ color: "var(--color-vault-ink-2)" }}>
          {value}
        </p>
        <span
          className="text-xs shrink-0 transition-colors"
          style={{ color: copied ? "var(--color-vault-accent)" : "var(--color-vault-ink-3)" }}
        >
          {copied ? "Copied!" : "Copy"}
        </span>
      </div>
    </div>
  );
}
