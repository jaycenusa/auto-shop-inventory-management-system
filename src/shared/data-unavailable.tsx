import { CloudOff } from "lucide-react";
import { useLang } from "../i18n/lang-context";

/** The customer portal paints on its own fixed palette instead of the theme. */
type Palette = "app" | "portal";

const TITLE_COLOR: Record<Palette, string> = {
  app: "text-foreground",
  portal: "text-[#1a1714]",
};

const MUTED_COLOR: Record<Palette, string> = {
  app: "text-muted-foreground",
  portal: "text-[#7a7269]",
};

/**
 * Shown in place of a table, list or chart whose data could not be loaded, so
 * a failed request reads as a failed request rather than an empty result.
 */
export function DataUnavailable({
  compact = false,
  palette = "app",
  className = "",
}: {
  /** Tighter spacing, for cards and side panels. */
  compact?: boolean;
  palette?: Palette;
  className?: string;
}) {
  const t = useLang();
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center text-center ${compact ? "gap-1 py-6" : "gap-2 py-16"} ${className}`}
    >
      <CloudOff className={`${compact ? "w-5 h-5" : "w-8 h-8"} ${MUTED_COLOR[palette]} opacity-50`} />
      <p
        style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
        className={`${compact ? "text-base" : "text-xl"} font-semibold uppercase tracking-wide ${TITLE_COLOR[palette]}`}
      >
        {t("dataUnavailable")}
      </p>
      <p className={`text-[11px] font-mono max-w-xs ${MUTED_COLOR[palette]}`}>
        {t("dataUnavailableHint")}
      </p>
    </div>
  );
}
