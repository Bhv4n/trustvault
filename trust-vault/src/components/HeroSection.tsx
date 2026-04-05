import { motion } from "framer-motion";
import { ArrowDown, Lock, Zap, Globe } from "lucide-react";

const stats = [
  { icon: Lock, label: "Tamper-Proof", value: "SHA-256" },
  { icon: Zap, label: "Instant Verify", value: "< 2s" },
  { icon: Globe, label: "Blockchain", value: "Sepolia" },
];

export function HeroSection() {
  return (
    <section
      className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-24 pb-16 overflow-hidden"
      style={{ background: "var(--color-vault-bg)" }}
    >
      {/* Background rings */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        aria-hidden
      >
        {[520, 720, 920].map((size, i) => (
          <motion.div
            key={size}
            className="absolute rounded-full border"
            style={{
              width: size,
              height: size,
              borderColor: "rgba(28,107,69,0.07)",
            }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: i * 0.15, ease: "easeOut" }}
          />
        ))}
      </div>

      {/* Center glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        style={{
          width: 400,
          height: 400,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(28,107,69,0.09) 0%, transparent 70%)",
        }}
      />

      {/* Badge */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative mb-8 inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium border"
        style={{
          background: "var(--color-vault-accent-2)",
          borderColor: "rgba(28,107,69,0.25)",
          color: "var(--color-vault-accent)",
        }}
      >
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{
            background: "var(--color-vault-accent)",
            animation: "pulse-dot 2s infinite",
          }}
        />
        Powered by Ethereum Blockchain
      </motion.div>

      {/* Headline */}
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="relative font-display text-center leading-[1.08] tracking-tight mb-6"
        style={{
          fontSize: "clamp(2.8rem, 7vw, 5.5rem)",
          color: "var(--color-vault-ink)",
          maxWidth: 820,
        }}
      >
        Secure.{" "}
        <span style={{ color: "var(--color-vault-accent)", fontStyle: "italic" }}>
          Verify.
        </span>{" "}
        Trust.
      </motion.h1>

      {/* Subheading */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="relative text-center mb-10 leading-relaxed"
        style={{
          color: "var(--color-vault-ink-3)",
          maxWidth: 520,
          fontSize: "1.05rem",
        }}
      >
        A tamper-proof legal document vault. Every file is hashed, stored on
        IPFS, and registered immutably on the Ethereum blockchain.
      </motion.p>

      {/* CTAs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="relative flex flex-wrap gap-3 justify-center mb-16"
      >
        <a
          href="#upload"
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-medium text-sm transition-all duration-200 active:scale-95"
          style={{
            background: "var(--color-vault-ink)",
            color: "var(--color-vault-bg)",
            boxShadow: "0 4px 20px rgba(15,15,14,0.2)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-1px)";
            e.currentTarget.style.boxShadow = "0 6px 28px rgba(15,15,14,0.28)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 4px 20px rgba(15,15,14,0.2)";
          }}
        >
          Upload Document
        </a>
        <a
          href="#verify"
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-medium text-sm border transition-all duration-200 active:scale-95"
          style={{
            borderColor: "var(--color-vault-border)",
            color: "var(--color-vault-ink)",
            background: "rgba(255,255,255,0.6)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "var(--color-vault-ink-3)";
            e.currentTarget.style.background = "rgba(255,255,255,0.9)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "var(--color-vault-border)";
            e.currentTarget.style.background = "rgba(255,255,255,0.6)";
          }}
        >
          Verify a Document
        </a>
      </motion.div>

      {/* Stats row */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.45 }}
        className="relative flex flex-wrap gap-4 justify-center"
      >
        {stats.map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="flex items-center gap-3 px-5 py-3 rounded-2xl border"
            style={{
              background: "rgba(255,255,255,0.7)",
              borderColor: "var(--color-vault-border)",
              backdropFilter: "blur(8px)",
            }}
          >
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: "var(--color-vault-accent-2)" }}
            >
              <Icon
                className="w-4 h-4"
                style={{ color: "var(--color-vault-accent)" }}
              />
            </div>
            <div>
              <div
                className="text-xs"
                style={{ color: "var(--color-vault-ink-3)" }}
              >
                {label}
              </div>
              <div
                className="text-sm font-medium font-mono"
                style={{ color: "var(--color-vault-ink)" }}
              >
                {value}
              </div>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Scroll indicator */}
      <motion.a
        href="#upload"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="absolute bottom-8 flex flex-col items-center gap-1.5 cursor-pointer"
        style={{ color: "var(--color-vault-ink-3)" }}
      >
        <span className="text-xs tracking-widest uppercase" style={{ fontSize: "0.65rem" }}>
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 4, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowDown className="w-4 h-4" />
        </motion.div>
      </motion.a>
    </section>
  );
}
