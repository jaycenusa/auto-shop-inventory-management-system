import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, Package, AlertTriangle, RotateCcw, Users,
  Bell, ChevronRight, ScanLine, ClipboardList,
} from "lucide-react";
import type { Part } from "./types/part";
import type { View } from "./types/view";
import type { CheckoutVehicle, ServiceOrder } from "./types/service-order";
import { getStatus } from "./utils/status";
import { fmtCurrency } from "./utils/pricing";
import { resolveAppMode, isDevPreviewHost } from "./utils/resolve-app-mode";
import { isMockDataSource } from "./utils/resolve-data-source";
import { SEED_ORDERS } from "./constant/seed_orders";
import type { AppMode } from "./types/app-mode";
import { Modal } from "./shared/modal";
import { Input } from "./shared/input";
import Dashboard from "./pages/dashboard";
import Inventory from "./pages/inventory";
import VinLookup from "./pages/vin-lookup";
import CustomerPage from "./pages/customer-page";
import CustomerPortal from "./pages/customer-portal";
import Orders from "./pages/orders";
import Alerts from "./components/alerts";
import Reorders from "./components/reorders";
import { CartHeaderButton } from "./components/cart-header-button";
import { CartPanel } from "./components/cart-panel";
import { CheckoutModal, OrderPlacedToast } from "./components/checkout-modal";
import { SiteBanner } from "./components/mode-switcher-banner";
import { LangCtx, CurrentLangCtx, createTranslator, useLang, usePartName, type Lang } from "./i18n/lang-context";
import { CartProvider, useCart } from "./hooks/cart-context";
import { PartsSyncProvider, usePartsSync } from "./hooks/parts-sync-context";
import { useDisplayParts } from "./hooks/use-display-parts";
import { useParts } from "./hooks/use-parts";
import { useCustomers } from "./hooks/use-customers";
import { useReorders } from "./hooks/use-reorders";
import { useAlerts } from "./hooks/use-alerts";
import { resolveViewRequestKeys } from "./hooks/resolve-view-request-keys";
import { matchPartForAlert, type StockAlert } from "./types/alert";
import { advanceOrders, cancelOrders, countPendingOrders, prependOrder } from "./utils/orders";
import { commitCartStock } from "./utils/stock";

function OwnerApp({
  onOpenCart,
  onCreateOrder,
  orders,
  onAdvanceOrder,
  onCancelOrder,
  ordersViewToken,
}: {
  onOpenCart: () => void
  onCreateOrder: (vehicle?: CheckoutVehicle | null) => void
  orders: ServiceOrder[]
  onAdvanceOrder: (id: string) => void
  onCancelOrder: (id: string) => void
  ordersViewToken: number
}) {
  const t = useLang();
  const partName = usePartName();
  const [view, setView] = useState<View>("dashboard");
  const [inventorySearch, setInventorySearch] = useState("");
  const [reorderTarget, setReorderTarget] = useState<Part | null>(null);
  const [reorderQty, setReorderQty] = useState("");
  const [reorderSubmitting, setReorderSubmitting] = useState(false);

  useEffect(() => {
    if (ordersViewToken > 0) setView("orders");
  }, [ordersViewToken]);

  const requestKeys = useMemo(() => resolveViewRequestKeys(view), [view]);

  const {
    parts,
    loading: partsLoading,
    error: partsError,
    create: createPart,
    update: updatePart,
  } = useParts({ requestKey: requestKeys.parts });
  const {
    customers,
    loading: customersLoading,
    error: customersError,
  } = useCustomers({ requestKey: requestKeys.customers });
  const {
    reorders,
    loading: reordersLoading,
    error: reordersError,
    create: createReorder,
    updateStatus: updateReorderStatus,
  } = useReorders({ requestKey: requestKeys.reorders });
  const {
    alerts,
    loading: alertsLoading,
    error: alertsError,
  } = useAlerts({ requestKey: requestKeys.alerts });

  const pendingCount = reorders.filter(r => r.status === "pending" || r.status === "ordered").length;
  const pendingOrderCount = countPendingOrders(orders);
  const displayParts = useDisplayParts(parts);
  const alertCount = displayParts.filter(p => getStatus(p) !== "ok").length;

  const activeLoading =
    (requestKeys.parts != null && partsLoading) ||
    (requestKeys.customers != null && customersLoading) ||
    (requestKeys.reorders != null && reordersLoading) ||
    (requestKeys.alerts != null && alertsLoading);

  const partsUnavailable = requestKeys.parts != null && !!partsError;
  const customersUnavailable = requestKeys.customers != null && !!customersError;
  const reordersUnavailable = requestKeys.reorders != null && !!reordersError;
  const alertsUnavailable = requestKeys.alerts != null && !!alertsError;

  function quickReorder(p: Part) {
    setReorderTarget(p);
    setReorderQty(p.reorderQty.toString());
  }

  async function submitQuickReorder() {
    if (!reorderTarget || reorderSubmitting) return;
    setReorderSubmitting(true);
    try {
      await createReorder({
        partId: reorderTarget.id,
        quantity: Number(reorderQty) || reorderTarget.reorderQty,
        supplier: reorderTarget.supplier,
        unitCost: reorderTarget.unitPrice,
        type: "manual",
      });
      setReorderTarget(null);
    } finally {
      setReorderSubmitting(false);
    }
  }

  const NAV = [
    { id: "dashboard" as View, label: t("navDashboard"), Icon: LayoutDashboard },
    { id: "vinlookup" as View, label: t("navVinLookup"), Icon: ScanLine },
    { id: "inventory" as View, label: t("navInventory"), Icon: Package },
    { id: "alerts" as View, label: t("navAlerts"), Icon: AlertTriangle },
    { id: "reorders" as View, label: t("navReorders"), Icon: RotateCcw },
    { id: "orders" as View, label: t("navOrders"), Icon: ClipboardList },
    { id: "customers" as View, label: t("navCustomers"), Icon: Users },
  ];

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden">
      {reorderTarget && (
        <Modal title={`${t("reorderCreateReorder")} — ${partName(reorderTarget.sku, reorderTarget.name)}`} onClose={() => setReorderTarget(null)}>
          <div className="space-y-4">
            <div className="bg-background border border-border p-3 text-xs font-mono text-muted-foreground space-y-1">
              <div>SKU: <span className="text-foreground">{reorderTarget.sku}</span></div>
              <div>{t("colSupplier")}: <span className="text-foreground">{reorderTarget.supplier}</span></div>
              <div>{t("reorderStockLabel")}: <span className="text-foreground">{reorderTarget.stock}</span> · {t("reorderThresholdLabel")}: <span className="text-foreground">{reorderTarget.threshold}</span></div>
              <div>{t("reorderCostLabel")}: <span className="text-[#c94318] font-semibold">{fmtCurrency(reorderTarget.unitPrice)}</span></div>
            </div>
            <Input label={t("colQty")} value={reorderQty} onChange={setReorderQty} type="number" />
            {reorderQty && (
              <p className="text-xs font-mono text-muted-foreground">
                {t("reorderTotalLabel")}: <span className="text-foreground font-semibold">{fmtCurrency(Number(reorderQty) * reorderTarget.unitPrice)}</span>
              </p>
            )}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => void submitQuickReorder()}
                disabled={reorderSubmitting}
                className="flex-1 py-2.5 bg-foreground text-primary-foreground text-[11px] font-mono font-semibold uppercase tracking-widest hover:bg-[#c94318] transition-colors disabled:opacity-40"
              >
                {t("reorderSubmit")}
              </button>
              <button onClick={() => setReorderTarget(null)} className="px-4 py-2.5 border border-border text-xs font-mono text-muted-foreground hover:text-foreground transition-colors">
                {t("cancel")}
              </button>
            </div>
          </div>
        </Modal>
      )}

      <aside className="w-56 shrink-0 flex flex-col min-h-0 bg-[#1a1714] border-r border-white/8">
        <div className="px-5 py-5 border-b border-white/8">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-[#c94318] flex items-center justify-center">
              <Package className="w-4 h-4 text-white" />
            </div>
            <div>
              <p style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-[15px] font-bold uppercase tracking-[0.15em] text-white leading-none">
                Auto Shop
              </p>
              <p className="text-[9px] font-mono uppercase tracking-widest text-white/40 mt-0.5">{t("ownerDashboard")}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 py-4 px-2">
          {NAV.map(({ id, label, Icon }) => {
            const badge = id === "alerts" ? alertCount : id === "reorders" ? pendingCount : id === "orders" ? pendingOrderCount : 0;
            const active = view === id;
            return (
              <button
                key={id}
                onClick={() => {
                  if (id === "inventory") setInventorySearch("");
                  setView(id);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 mb-0.5 text-left transition-colors ${active ? "bg-white/10 text-white" : "text-white/50 hover:text-white hover:bg-white/5"}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-[12px] font-mono uppercase tracking-widest flex-1">{label}</span>
                {badge > 0 && (
                  <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 ${id === "alerts" ? "bg-[#c94318] text-white" : "bg-white/20 text-white"}`}>
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-5 py-4 border-t border-white/8">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-white/10 flex items-center justify-center">
              <span className="text-[10px] font-bold text-white" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>AD</span>
            </div>
            <div>
              <p className="text-[11px] font-medium text-white">Admin User</p>
              <p className="text-[9px] font-mono text-white/40">admin@autoshop.io</p>
            </div>
          </div>
        </div>
      </aside>

      {/* VIN Lookup scrolls its own parts panel, so main must not also scroll. */}
      <main className={`flex-1 min-h-0 min-w-0 bg-background ${view === "vinlookup" ? "flex flex-col overflow-hidden" : "overflow-y-auto"}`}>
        <header className="sticky top-0 z-10 bg-background border-b border-border px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11px] font-mono text-muted-foreground">
            <span>Auto Shop</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground">{NAV.find(n => n.id === view)?.label}</span>
          </div>
          <div className="flex items-center gap-3">
            {alertCount > 0 && (
              <button
                onClick={() => setView("alerts")}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#c94318]/10 border border-[#c94318]/30 text-[#c94318] text-[11px] font-mono font-semibold hover:bg-[#c94318]/20 transition-colors"
              >
                <Bell className="w-3 h-3" />
                {alertCount} {t("dashAlerts").toLowerCase()}
              </button>
            )}
            <CartHeaderButton onOpen={onOpenCart} />
          </div>
        </header>

        {activeLoading && (
          <div className="flex items-center justify-center py-24 text-sm font-mono text-muted-foreground">
            Loading…
          </div>
        )}

        {!activeLoading && (
          <>
            {view === "dashboard" && (
              <Dashboard
                parts={displayParts}
                customers={customers}
                reorders={reorders}
                unavailable={{
                  parts: partsUnavailable,
                  customers: customersUnavailable,
                  reorders: reordersUnavailable,
                }}
                onNav={setView}
              />
            )}
            {view === "inventory" && (
              <Inventory
                parts={parts}
                unavailable={partsUnavailable}
                createPart={createPart}
                updatePart={updatePart}
                onQuickReorder={quickReorder}
                initialSearch={inventorySearch}
              />
            )}
            {view === "vinlookup" && (
              <VinLookup
                parts={parts}
                unavailable={partsUnavailable}
                onCreateOrder={onCreateOrder}
              />
            )}
            {view === "alerts" && (
              <Alerts
                alerts={alerts}
                parts={parts}
                unavailable={alertsUnavailable}
                onReorder={(alert: StockAlert) => {
                  const part = matchPartForAlert(parts, alert);
                  if (part) quickReorder(part);
                }}
                onOpenInventory={(query: string) => {
                  setInventorySearch(query);
                  setView("inventory");
                }}
              />
            )}
            {view === "reorders" && (
              <Reorders
                parts={parts}
                reorders={reorders}
                unavailable={{
                  parts: partsUnavailable,
                  reorders: reordersUnavailable,
                }}
                createReorder={createReorder}
                updateReorderStatus={updateReorderStatus}
              />
            )}
            {view === "orders" && (
              <Orders
                orders={orders}
                onAdvance={onAdvanceOrder}
                onCancel={onCancelOrder}
                onNewOrder={() => onCreateOrder()}
              />
            )}
            {view === "customers" && (
              <CustomerPage
                customers={customers}
                unavailable={customersUnavailable}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}

function CustomerModeApp({
  onOpenCart,
  onCreateOrder,
}: {
  onOpenCart: () => void
  onCreateOrder: (vehicle?: CheckoutVehicle | null) => void
}) {
  const { parts, loading, error } = useParts({ requestKey: "customer-portal" });

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm font-mono text-muted-foreground">
        Loading…
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 w-full overflow-y-auto">
      <CustomerPortal
        parts={parts}
        unavailable={!!error}
        onOpenCart={onOpenCart}
        onCreateOrder={onCreateOrder}
      />
    </div>
  );
}

function AppShell({
  activeMode,
  lang,
  setLang,
  canSwitchModes,
  onSwitchMode,
}: {
  activeMode: AppMode
  lang: Lang
  setLang: (lang: Lang) => void
  canSwitchModes: boolean
  onSwitchMode: () => void
}) {
  const { clear } = useCart()
  const { applyParts } = usePartsSync()
  const { customers } = useCustomers({
    requestKey: activeMode === 'owner' ? 'checkout' : null,
  })
  const [showCart, setShowCart] = useState(false)
  const [showCheckout, setShowCheckout] = useState(false)
  const [checkoutVehicle, setCheckoutVehicle] = useState<CheckoutVehicle | null>(null)
  const [orderPlaced, setOrderPlaced] = useState(false)
  // Orders live only in the browser; the demo site starts with sample orders.
  const [orders, setOrders] = useState<ServiceOrder[]>(() => (isMockDataSource() ? SEED_ORDERS : []))
  const [ordersViewToken, setOrdersViewToken] = useState(0)

  function openCart() {
    setShowCart(true)
  }

  function openCheckout(vehicle?: CheckoutVehicle | null) {
    setCheckoutVehicle(vehicle ?? null)
    setShowCart(false)
    setShowCheckout(true)
  }

  async function handleOrderSubmit(order: ServiceOrder) {
    const updated = await commitCartStock(order.items)
    applyParts(updated)
    setOrders(prev => prependOrder(prev, order))
    clear()
    setShowCheckout(false)
    setShowCart(false)
    setCheckoutVehicle(null)
    setOrderPlaced(true)
    window.setTimeout(() => setOrderPlaced(false), 4000)
    if (activeMode === "owner") setOrdersViewToken(n => n + 1)
  }

  return (
    <>
      {showCart && (
        <CartPanel onClose={() => setShowCart(false)} onCheckout={() => openCheckout(checkoutVehicle)} />
      )}
      {showCheckout && (
        <CheckoutModal
          customers={customers}
          mode={activeMode}
          prefillVehicle={checkoutVehicle}
          onClose={() => {
            setShowCheckout(false)
            setCheckoutVehicle(null)
          }}
          onSubmit={handleOrderSubmit}
        />
      )}
      {orderPlaced && <OrderPlacedToast />}

      <div className="flex flex-col h-dvh max-h-dvh min-h-0 w-full overflow-hidden" style={{ fontFamily: "'Barlow', sans-serif" }}>
        <SiteBanner
          mode={activeMode}
          lang={lang}
          setLang={setLang}
          allowModeSwitch={canSwitchModes}
          onSwitchMode={onSwitchMode}
          demoData={isMockDataSource()}
        />

        {activeMode === "customer" ? (
          <CustomerModeApp onOpenCart={openCart} onCreateOrder={openCheckout} />
        ) : (
          <OwnerApp
            onOpenCart={openCart}
            onCreateOrder={openCheckout}
            orders={orders}
            onAdvanceOrder={id => setOrders(os => advanceOrders(os, id))}
            onCancelOrder={id => setOrders(os => cancelOrders(os, id))}
            ordersViewToken={ordersViewToken}
          />
        )}
      </div>
    </>
  )
}

export default function App() {
  const canSwitchModes = isDevPreviewHost();
  const resolvedMode = resolveAppMode();
  const [mode, setMode] = useState<AppMode>(resolvedMode);
  const [lang, setLang] = useState<Lang>("en");

  const activeMode = canSwitchModes ? mode : resolvedMode;
  const t = createTranslator(lang);

  return (
    <LangCtx.Provider value={t}>
      <CurrentLangCtx.Provider value={lang}>
        <CartProvider>
          <PartsSyncProvider>
            <AppShell
              activeMode={activeMode}
              lang={lang}
              setLang={setLang}
              canSwitchModes={canSwitchModes}
              onSwitchMode={() => setMode(m => (m === "owner" ? "customer" : "owner"))}
            />
          </PartsSyncProvider>
        </CartProvider>
      </CurrentLangCtx.Provider>
    </LangCtx.Provider>
  );
}
