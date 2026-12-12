import { useEffect, useMemo, useState } from "react";
import {
  Car, ChevronDown, ClipboardList, FileText, Mail, Phone, Plus, ShoppingCart, Users, Wallet,
} from "lucide-react";
import { useLang, usePartName } from "../i18n/lang-context";
import type { TranslationKey } from "../i18n/translations";
import type { OrderStatus, OrderStatusFilter, ServiceOrder } from "../types/service-order";
import { OrderStatusBadge } from "../utils/badge";
import {
  canCancelOrder,
  countActiveOrders,
  filterOrders,
  ORDER_STATUS_FILTERS,
} from "../utils/orders";
import { fmtCurrency } from "../utils/pricing";
import {
  ORDER_PAGE_SIZE,
  ORDER_PAGE_SIZE_OPTIONS,
  paginateItems,
} from "../utils/pagination";

const STATUS_LABEL: Record<OrderStatus, TranslationKey> = {
  pending: "orderStatusPending",
  confirmed: "orderStatusConfirmed",
  "in-service": "orderStatusInService",
  completed: "orderStatusCompleted",
  cancelled: "orderStatusCancelled",
};

const ACTION_LABEL: Record<OrderStatus, TranslationKey | null> = {
  pending: "actionConfirm",
  confirmed: "actionStartService",
  "in-service": "actionComplete",
  completed: null,
  cancelled: null,
};

export default function Orders({
  orders,
  onAdvance,
  onCancel,
  onNewOrder,
}: {
  orders: ServiceOrder[]
  onAdvance: (id: string) => void
  onCancel: (id: string) => void
  onNewOrder: () => void
}) {
  const t = useLang();
  const partName = usePartName();
  const [filterStatus, setFilterStatus] = useState<OrderStatusFilter>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(ORDER_PAGE_SIZE);

  const filtered = filterOrders(orders, filterStatus);
  const paged = useMemo(
    () => paginateItems(filtered, page, pageSize),
    [filtered, page, pageSize],
  );
  const activeCount = countActiveOrders(orders);

  useEffect(() => {
    if (page !== paged.page) setPage(paged.page);
  }, [page, paged.page]);

  return (
    <div className="p-4 sm:p-8">
      <div className="flex items-end justify-between mb-6 flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-1">
            {orders.length} {t("ordersCountTotal")} · {activeCount} {t("ordersCountActive")}
          </p>
          <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-3xl sm:text-4xl font-bold uppercase tracking-tight text-foreground">
            {t("ordersTitle")}
          </h1>
        </div>
        <button
          type="button"
          onClick={onNewOrder}
          className="flex items-center gap-2 px-4 py-2.5 bg-foreground text-primary-foreground text-[11px] font-mono font-semibold uppercase tracking-widest hover:bg-[#c94318] transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />{t("newOrderBtn")}
        </button>
      </div>

      <div className="flex gap-1 flex-wrap mb-5">
        {ORDER_STATUS_FILTERS.map(status => (
          <button
            key={status}
            type="button"
            onClick={() => { setFilterStatus(status); setPage(1); }}
            className={`px-3 py-1.5 text-[10px] font-mono font-semibold uppercase tracking-widest transition-colors border ${filterStatus === status ? "bg-foreground text-primary-foreground border-foreground" : "bg-card border-border text-muted-foreground hover:text-foreground"}`}
          >
            {status === "all" ? t("ordersAll") : t(STATUS_LABEL[status])}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-card border border-border p-16 text-center">
          <ClipboardList className="w-8 h-8 text-muted-foreground mx-auto mb-3 opacity-30" />
          <p className="text-muted-foreground font-mono text-sm">{t("noOrdersYet")}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {paged.items.map(order => {
            const isExpanded = expandedId === order.id;
            const actionKey = ACTION_LABEL[order.status];
            return (
              <div key={order.id} className="bg-card border border-border overflow-hidden">
                <button
                  type="button"
                  className="w-full flex items-center gap-4 px-5 py-4 text-left cursor-pointer hover:bg-background transition-colors"
                  aria-expanded={isExpanded}
                  onClick={() => setExpandedId(isExpanded ? null : order.id)}
                >
                  <div className="shrink-0">
                    <p className="text-[10px] font-mono text-muted-foreground">{order.id}</p>
                    <p className="text-[10px] font-mono text-muted-foreground">{order.orderDate}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground">{order.customerName}</p>
                    <p className="text-[11px] font-mono text-muted-foreground">
                      {order.year} {order.brand} {order.model} · VIN: {order.vin || "—"}
                    </p>
                  </div>
                  <div className="hidden md:flex items-center gap-4 text-xs font-mono text-muted-foreground shrink-0">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest">{t("colServiceDate")}</p>
                      <p className="text-foreground">{order.serviceDate || "—"}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-widest">{t("colItems")}</p>
                      <p className="text-foreground">
                        {order.items.length} {t(order.items.length === 1 ? "ordersItem" : "ordersItems")}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-widest">{t("colTotal")}</p>
                      <p style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-lg font-bold text-foreground">
                        {fmtCurrency(order.total)}
                      </p>
                    </div>
                    {order.isReserve && (
                      <div>
                        <p className="text-[10px] uppercase tracking-widest">{t("colDeposit")}</p>
                        <p className="text-emerald-600 font-semibold">{fmtCurrency(order.deposit)}</p>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <OrderStatusBadge status={order.status} />
                    <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-border px-5 py-4 bg-background grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1">
                          <ShoppingCart className="w-3 h-3" />{t("sectionItems")}
                        </p>
                        <div className="space-y-1.5">
                          {order.items.map(item => (
                            <div key={`${order.id}-${item.partId}`} className="flex items-center justify-between text-sm">
                              <span className="text-foreground">
                                {partName(item.sku, item.partName)}{" "}
                                <span className="text-muted-foreground font-mono text-[11px]">×{item.quantity}</span>
                              </span>
                              <span className="font-mono font-semibold text-foreground tabular-nums">
                                {fmtCurrency(item.quantity * item.unitServicePrice)}
                              </span>
                            </div>
                          ))}
                          <div className="flex justify-between border-t border-border pt-1.5 font-semibold">
                            <span className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">{t("colTotal")}</span>
                            <span style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-xl text-[#c94318] tabular-nums">
                              {fmtCurrency(order.total)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1">
                          <Car className="w-3 h-3" />{t("sectionVehicle")}
                        </p>
                        <div className="text-xs font-mono text-muted-foreground space-y-0.5">
                          <div>{t("fieldVin")}: <span className="text-foreground">{order.vin || "—"}</span></div>
                          <div>{t("fieldBrand")}: <span className="text-foreground">{order.brand} {order.model} ({order.year})</span></div>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1">
                          <Users className="w-3 h-3" />{t("sectionCustomer")}
                        </p>
                        <div className="text-xs font-mono text-muted-foreground space-y-0.5">
                          <div className="text-foreground font-semibold text-sm">{order.customerName}</div>
                          <div className="flex items-center gap-1"><Phone className="w-3 h-3" />{order.customerPhone}</div>
                          <div className="flex items-center gap-1"><Mail className="w-3 h-3" />{order.customerEmail}</div>
                        </div>
                      </div>
                      {order.isReserve && (
                        <div>
                          <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1">
                            <Wallet className="w-3 h-3" />{t("sectionPayment")}
                          </p>
                          <div className="text-xs font-mono space-y-0.5">
                            <div className="text-muted-foreground">
                              {t("fieldDeposit")}: <span className="text-emerald-600 font-semibold">{fmtCurrency(order.deposit)}</span>
                            </div>
                            <div className="text-muted-foreground">
                              {t("fieldRemainingBalance")}:{" "}
                              <span className="text-[#c94318] font-semibold">{fmtCurrency(Math.max(0, order.total - order.deposit))}</span>
                            </div>
                            {order.balanceDueDate && (
                              <div className="text-muted-foreground">
                                {t("fieldBalanceDue")}: <span className="text-foreground">{order.balanceDueDate}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                      {order.serviceNotes && (
                        <div>
                          <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-1 flex items-center gap-1">
                            <FileText className="w-3 h-3" />{t("fieldServiceNotes")}
                          </p>
                          <p className="text-xs text-muted-foreground leading-relaxed">{order.serviceNotes}</p>
                        </div>
                      )}
                      <div className="flex gap-2 pt-1">
                        {actionKey && (
                          <button
                            type="button"
                            onClick={() => onAdvance(order.id)}
                            className="flex-1 py-2 bg-foreground text-primary-foreground text-[10px] font-mono font-semibold uppercase tracking-widest hover:bg-[#c94318] transition-colors"
                          >
                            {t(actionKey)}
                          </button>
                        )}
                        {canCancelOrder(order.status) && (
                          <button
                            type="button"
                            onClick={() => onCancel(order.id)}
                            className="px-3 py-2 border border-border text-[10px] font-mono text-muted-foreground hover:text-red-600 hover:border-red-300 transition-colors"
                          >
                            {t("actionCancel")}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {filtered.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 mt-5">
          <p className="text-[11px] font-mono text-muted-foreground">
            {t("paginationShowing")} {paged.rangeStart}–{paged.rangeEnd} {t("paginationOf")} {paged.total}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
              {t("ordersPerPage")}
              <select
                value={pageSize}
                aria-label={t("ordersPerPage")}
                onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
                className="bg-card border border-border px-2 py-1.5 text-xs font-mono text-foreground focus:outline-none"
              >
                {ORDER_PAGE_SIZE_OPTIONS.map(size => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </label>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage(paged.page - 1)}
                disabled={paged.page <= 1}
                className="px-3 py-1.5 text-[10px] font-mono font-semibold uppercase tracking-widest border border-border bg-card text-muted-foreground hover:text-foreground disabled:opacity-40 disabled:hover:text-muted-foreground transition-colors"
              >
                {t("paginationPrevious")}
              </button>
              <p className="px-3 text-[11px] font-mono text-muted-foreground tabular-nums">
                {t("paginationPage")} {paged.page} {t("paginationOf")} {paged.totalPages}
              </p>
              <button
                type="button"
                onClick={() => setPage(paged.page + 1)}
                disabled={paged.page >= paged.totalPages}
                className="px-3 py-1.5 text-[10px] font-mono font-semibold uppercase tracking-widest border border-border bg-card text-muted-foreground hover:text-foreground disabled:opacity-40 disabled:hover:text-muted-foreground transition-colors"
              >
                {t("paginationNext")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
