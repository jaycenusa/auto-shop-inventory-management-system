import { AlertTriangle, Check, RotateCcw, Zap } from "lucide-react";
import type { Part } from "../types/part";
import { matchPartForAlert, type StockAlert } from "../types/alert";
import { useLang, usePartName } from "../i18n/lang-context";
import { DataUnavailable } from "../shared/data-unavailable";
import { fmtCurrency } from "../utils/pricing";

export default function Alerts({
  alerts,
  parts = [],
  unavailable = false,
  onReorder,
  onOpenInventory,
}: {
  alerts: StockAlert[];
  parts?: Part[];
  unavailable?: boolean;
  onReorder: (alert: StockAlert) => void;
  onOpenInventory: (query: string) => void;
}) {
  const t = useLang();
  const partName = usePartName();
  const visible = unavailable ? [] : alerts;
  const out = visible.filter(a => a.status === "out");
  const critical = visible.filter(a => a.status === "critical");
  const low = visible.filter(a => a.status === "low");

  const AlertGroup = ({ title, items, color, bgColor }: { title: string; items: StockAlert[]; color: string; bgColor: string }) => {
    if (items.length === 0) return null;
    return (
      <div>
        <div className={`flex items-center gap-3 px-4 py-3 ${bgColor} border border-border`}>
          <AlertTriangle className={`w-4 h-4 ${color}`} />
          <p style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className={`text-sm font-bold uppercase tracking-[0.12em] ${color}`}>
            {title} — {items.length}
          </p>
        </div>
        <div className="border border-t-0 border-border divide-y divide-border">
          {items.map(alert => {
            const part = matchPartForAlert(parts, alert);
            const meta = [alert.sku, part?.category, part?.location].filter(Boolean).join(" · ");
            return (
              <div key={`${alert.sku || alert.name}-${alert.status}-${alert.stock}`} className="flex items-center justify-between px-4 py-3.5 bg-card hover:bg-background transition-colors">
                <button
                  type="button"
                  onClick={() => onOpenInventory(alert.sku || alert.name)}
                  className="flex items-center gap-6 text-left min-w-0 hover:opacity-80 transition-opacity"
                >
                  <div>
                    <p className="text-sm font-semibold text-foreground">{partName(alert.sku, alert.name)}</p>
                    {meta && (
                      <p className="text-[10px] font-mono text-muted-foreground">{meta}</p>
                    )}
                  </div>
                  <div className="hidden sm:flex gap-4 text-xs font-mono">
                    <span className="text-muted-foreground">
                      {t("reorderStockLabel")}: <span className="text-foreground font-semibold">{alert.stock}</span> / {alert.threshold}
                    </span>
                    {part && (
                      <span className="text-muted-foreground">
                        {t("reorderCostLabel")}: <span className="text-[#c94318] font-semibold">{fmtCurrency(part.unitPrice)}</span>
                      </span>
                    )}
                  </div>
                </button>
                <div className="flex items-center gap-3">
                  {part?.autoReorder && (
                    <span className="text-[10px] font-mono text-violet-600 flex items-center gap-0.5">
                      <Zap className="w-2.5 h-2.5" />{t("statusAuto")}
                    </span>
                  )}
                  {part && (
                    <button
                      type="button"
                      onClick={() => onReorder(alert)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-foreground text-primary-foreground text-[11px] font-mono font-semibold uppercase tracking-widest hover:bg-[#c94318] transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" />
                      {t("alertsReorder")}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 sm:p-8">
      <div className="mb-6">
        {!unavailable && (
          <p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-1">
            {`${out.length + critical.length + low.length} ${t("alertsActive")}`}
          </p>
        )}
        <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-3xl sm:text-4xl font-bold uppercase tracking-tight text-foreground">
          {t("alertsTitle")}
        </h1>
      </div>

      {unavailable ? (
        <div className="bg-card border border-border">
          <DataUnavailable />
        </div>
      ) : out.length === 0 && critical.length === 0 && low.length === 0 ? (
        <div className="bg-card border border-border p-16 text-center">
          <Check className="w-8 h-8 text-emerald-500 mx-auto mb-3" />
          <p style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-xl font-semibold uppercase tracking-wide text-foreground">{t("alertsAllOK")}</p>
          <p className="text-sm text-muted-foreground mt-1 font-mono">{t("alertsNoPartsBelow")}</p>
        </div>
      ) : (
        <div className="space-y-6">
          <AlertGroup
            title={t("alertsOut")}
            items={out}
            color="text-red-700"
            bgColor="bg-red-50"
          />
          <AlertGroup
            title={t("alertsCritical")}
            items={critical}
            color="text-orange-700"
            bgColor="bg-orange-50"
          />
          <AlertGroup
            title={t("alertsLow")}
            items={low}
            color="text-amber-700"
            bgColor="bg-amber-50"
          />
        </div>
      )}
    </div>
  );
}
