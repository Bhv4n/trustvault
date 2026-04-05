import { Shield } from "lucide-react";

export function Footer() {
  return (
    <footer
      className="py-12 px-8 border-t"
      style={{
        borderColor: "var(--color-vault-border)",
        background: "var(--color-vault-bg)",
      }}
    >
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center"
            style={{ background: "var(--color-vault-accent)" }}
          >
            <Shield className="w-3 h-3 text-white" strokeWidth={2.5} />
          </div>
          <span
            className="font-display font-semibold text-sm"
            style={{ color: "var(--color-vault-ink)" }}
          >
            TrustVault
          </span>
        </div>

        <p className="text-xs" style={{ color: "var(--color-vault-ink-3)" }}>
          Blockchain-backed legal document integrity · Ethereum Sepolia
        </p>

        <div className="flex items-center gap-5">
          {["Upload", "Verify", "Dashboard"].map((label) => (
            <a
              key={label}
              href={`#${label.toLowerCase()}`}
              className="text-xs transition-colors"
              style={{ color: "var(--color-vault-ink-3)" }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.color = "var(--color-vault-ink)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = "var(--color-vault-ink-3)")
              }
            >
              {label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
