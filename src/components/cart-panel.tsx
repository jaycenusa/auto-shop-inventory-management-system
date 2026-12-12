import { ClipboardList, Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react'
import { useLang, usePartName } from '../i18n/lang-context'
import { useCart } from '../hooks/cart-context'
import { fmtCurrency } from '../utils/pricing'

export function CartPanel({
  onClose,
  onCheckout,
}: {
  onClose: () => void
  onCheckout: () => void
}) {
  const t = useLang()
  const partName = usePartName()
  const { items, removeItem, updateQty, total } = useCart()

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30" onClick={onClose} />
      <div
        role="dialog"
        aria-label={t('cartTitle')}
        className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-sm bg-card border-l border-border shadow-2xl flex flex-col"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-foreground" />
            <h3
              style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
              className="text-base font-semibold uppercase tracking-[0.12em] text-foreground"
            >
              {t('cartTitle')}
            </h3>
            {items.length > 0 && (
              <span className="text-[10px] font-mono bg-[#c94318] text-white px-1.5 py-0.5 font-bold">
                {items.length}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label={t('cancel')}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground">
              <ShoppingCart className="w-10 h-10 opacity-20" />
              <p className="font-mono text-sm">{t('cartEmpty')}</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {items.map(item => (
                <div key={item.partId} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground leading-tight">
                        {partName(item.sku, item.partName)}
                      </p>
                      <p className="text-[10px] font-mono text-muted-foreground mt-0.5">{item.sku}</p>
                    </div>
                    <button
                      onClick={() => removeItem(item.partId)}
                      aria-label={t('removeItem')}
                      className="text-muted-foreground hover:text-red-600 transition-colors shrink-0 mt-0.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 border border-border">
                      <button
                        onClick={() => updateQty(item.partId, item.quantity - 1)}
                        aria-label={`${t('updateQty')} -`}
                        className="w-7 h-7 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-mono text-foreground tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQty(item.partId, item.quantity + 1)}
                        aria-label={`${t('updateQty')} +`}
                        disabled={item.quantity >= item.catalogStock}
                        className="w-7 h-7 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-mono font-semibold text-foreground tabular-nums">
                      {fmtCurrency(item.quantity * item.unitServicePrice)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border px-5 py-4 shrink-0 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-widest">
                {t('cartSubtotal')}
              </span>
              <span
                style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                className="text-2xl font-bold text-foreground tabular-nums"
              >
                {fmtCurrency(total)}
              </span>
            </div>
            <button
              onClick={onCheckout}
              className="w-full py-3 bg-[#c94318] text-white text-[11px] font-mono font-semibold uppercase tracking-widest hover:bg-[#a33512] transition-colors flex items-center justify-center gap-2"
            >
              <ClipboardList className="w-3.5 h-3.5" />
              {t('checkout')}
            </button>
          </div>
        )}
      </div>
    </>
  )
}
