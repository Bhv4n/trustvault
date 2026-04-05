import { motion } from "framer-motion";
import { Shield } from "lucide-react";

export function Navbar() {
  return (
    <motion.nav
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4"
      style={{
        background: "rgba(240,237,230,0.82)",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(218,214,205,0.6)",
      }}
    >
      {/* Logo */}
      <a href="/" className="flex items-center gap-2.5 group">
        <div
          className="w-7 h-7 rounded-md flex items-center justify-center"
          style={{ background: "var(--color-vault-accent)" }}
        >
          <Shield className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
        </div>
        <span
          className="font-display font-semibold tracking-tight"
          style={{ fontSize: "1.05rem", color: "var(--color-vault-ink)" }}
        >
          TrustVault
        </span>
      </a>

      {/* Nav links */}
      <div className="hidden md:flex items-center gap-8">
        {["Upload", "Verify", "Dashboard"].map((label) => (
          <a
            key={label}
            href={`#${label.toLowerCase()}`}
            className="text-sm transition-colors duration-200"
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

      {/* CTA */}
      <a
        href="#upload"
        className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200"
        style={{
          background: "var(--color-vault-ink)",
          color: "var(--color-vault-bg)",
        }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.background = "var(--color-vault-ink-2)")
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.background = "var(--color-vault-ink)")
        }
      >
        Get Started
      </a>
    </motion.nav>
  );
}
