import { useMemo, useState, type ReactNode } from 'react'
import {
  CalendarDays, Car, ClipboardList, Minus, Plus, ShoppingCart, Users, Wallet, X,
} from 'lucide-react'
import { useCart } from '../hooks/cart-context'
import { useLang, usePartName } from '../i18n/lang-context'
import { Input } from '../shared/input'
import { Modal } from '../shared/modal'
import type { AppMode } from '../types/app-mode'
import type { CartItem } from '../types/cart'
import type { Customer } from '../types/customer'
import type { CheckoutVehicle, ServiceOrder } from '../types/service-order'
import { CAR_BRANDS } from '../constant/vehicles'
import { cartSubtotal, removeCartItem, updateCartQty } from '../utils/cart'
import { fmtCurrency } from '../utils/pricing'

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

function nextOrderId(): string {
  return `ORD-${Date.now().toString(36).toUpperCase()}`
}

function SectionHeader({ icon: Icon, title }: { icon: typeof ShoppingCart; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <Icon className="w-3.5 h-3.5 text-[#c94318]" />
      <p
        style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
        className="text-sm font-semibold uppercase tracking-[0.12em] text-foreground"
      >
        {title}
      </p>
    </div>
  )
}

function NotesField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">{label}</label>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        className="bg-input-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring transition-colors font-mono resize-y min-h-16"
      />
    </div>
  )
}

export function CheckoutModal({
  customers,
  mode,
  prefillVehicle,
  onClose,
  onSubmit,
}: {
  customers: Customer[]
  mode: AppMode
  prefillVehicle?: CheckoutVehicle | null
  onClose: () => void
  onSubmit: (order: ServiceOrder) => void | Promise<void>
}) {
  const t = useLang()
  const partName = usePartName()
  const { items } = useCart()
  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    vin: prefillVehicle?.vin ?? '',
    brand: prefillVehicle?.make || 'Toyota',
    model: prefillVehicle?.model ?? '',
    year: prefillVehicle?.year || '2024',
    orderDate: todayIso(),
    serviceDate: '',
    serviceNotes: '',
    isReserve: false,
    deposit: '0',
    balanceDueDate: '',
  })
  const [cartItems, setCartItems] = useState<CartItem[]>(items)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const orderTotal = useMemo(() => cartSubtotal(cartItems), [cartItems])
  const deposit = Number(form.deposit) || 0
  const orderBalance = form.isReserve ? Math.max(0, orderTotal - deposit) : orderTotal

  function setField<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  function selectCustomer(id: string) {
    const customer = customers.find(c => c.id === id)
    if (!customer) return
    setForm(prev => ({
      ...prev,
      customerName: customer.name,
      customerPhone: customer.phone,
      customerEmail: customer.email,
    }))
  }

  async function submit() {
    if (!form.customerName.trim() || cartItems.length === 0 || submitting) return
    setSubmitting(true)
    setSubmitError(null)
    try {
      await onSubmit({
        id: nextOrderId(),
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone.trim(),
        customerEmail: form.customerEmail.trim(),
        vin: form.vin.trim(),
        brand: form.brand,
        model: form.model.trim(),
        year: form.year,
        orderDate: form.orderDate,
        serviceDate: form.serviceDate,
        serviceNotes: form.serviceNotes.trim(),
        items: cartItems,
        isReserve: form.isReserve,
        deposit,
        balanceDueDate: form.balanceDueDate,
        total: orderTotal,
        createdBy: mode,
        status: 'pending',
      })
    } catch {
      setSubmitError(t('orderStockUpdateFailed'))
    } finally {
      setSubmitting(false)
    }
  }

  const brandOptions: string[] = [...CAR_BRANDS].filter(brand => brand !== 'Unknown')

  return (
    <Modal title={t('orderFormTitle')} onClose={onClose} wide>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-5">
          <div>
            <SectionHeader icon={ShoppingCart} title={t('sectionItems')} />
            {cartItems.length === 0 ? (
              <p className="text-sm text-muted-foreground font-mono">{t('cartEmpty')}</p>
            ) : (
              <div className="space-y-2">
                {cartItems.map(item => (
                  <div key={item.partId} className="flex items-center gap-2 bg-background border border-border p-2.5">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">
                        {partName(item.sku, item.partName)}
                      </p>
                      <p className="text-[10px] font-mono text-muted-foreground">
                        {item.sku} · {fmtCurrency(item.unitServicePrice)} {t('each')}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 border border-border">
                      <button
                        onClick={() => setCartItems(cs => updateCartQty(cs, item.partId, item.quantity - 1))}
                        className="w-6 h-6 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      >
                        <Minus className="w-2.5 h-2.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-mono text-foreground">{item.quantity}</span>
                      <button
                        onClick={() => setCartItems(cs => updateCartQty(cs, item.partId, item.quantity + 1))}
                        disabled={item.quantity >= item.catalogStock}
                        className="w-6 h-6 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-2.5 h-2.5" />
                      </button>
                    </div>
                    <span className="text-xs font-mono font-semibold text-foreground w-16 text-right tabular-nums">
                      {fmtCurrency(item.quantity * item.unitServicePrice)}
                    </span>
                    <button
                      onClick={() => setCartItems(cs => removeCartItem(cs, item.partId))}
                      className="text-muted-foreground hover:text-red-600 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                <div className="flex justify-between pt-1 border-t border-border">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">
                    {t('cartSubtotal')}
                  </span>
                  <span
                    style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                    className="text-xl font-bold text-[#c94318] tabular-nums"
                  >
                    {fmtCurrency(orderTotal)}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div>
            <SectionHeader icon={Car} title={t('sectionVehicle')} />
            <div className="space-y-3">
              <Input label={t('fieldVin')} value={form.vin} onChange={v => setField('vin', v)} placeholder="1HGBH41JXMN109186" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">
                    {t('fieldBrand')}
                  </label>
                  <select
                    value={form.brand}
                    onChange={e => setField('brand', e.target.value)}
                    className="bg-input-background border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring appearance-none"
                  >
                    {brandOptions.map(brand => (
                      <option key={brand} value={brand}>{brand}</option>
                    ))}
                    {form.brand && !brandOptions.includes(form.brand) && (
                      <option value={form.brand}>{form.brand}</option>
                    )}
                  </select>
                </div>
                <Input label={t('fieldModel')} value={form.model} onChange={v => setField('model', v)} placeholder="Camry" />
              </div>
              <Input label={t('fieldYear')} value={form.year} onChange={v => setField('year', v)} type="number" placeholder="2024" />
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <SectionHeader icon={Users} title={t('sectionCustomer')} />
            {mode === 'owner' && customers.length > 0 && (
              <div className="mb-3">
                <label className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground block mb-1">
                  {t('selectExistingCustomer')}
                </label>
                <select
                  onChange={e => selectCustomer(e.target.value)}
                  defaultValue=""
                  className="w-full bg-input-background border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring appearance-none"
                >
                  <option value="">— {t('selectExistingCustomer')} —</option>
                  {customers.filter(c => c.status === 'active').map(c => (
                    <option key={c.id} value={c.id}>{c.name} — {c.company}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="space-y-3">
              <Input label={t('fieldCustomerName')} value={form.customerName} onChange={v => setField('customerName', v)} placeholder="Marcus Webb" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input label={t('fieldCustomerPhone')} value={form.customerPhone} onChange={v => setField('customerPhone', v)} placeholder="+1 555-0000" />
                <Input label={t('fieldCustomerEmail')} value={form.customerEmail} onChange={v => setField('customerEmail', v)} placeholder="email@example.com" type="email" />
              </div>
            </div>
          </div>

          <div>
            <SectionHeader icon={CalendarDays} title={t('sectionSchedule')} />
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input label={t('fieldOrderDate')} value={form.orderDate} onChange={v => setField('orderDate', v)} type="date" />
                <Input label={t('fieldServiceDate')} value={form.serviceDate} onChange={v => setField('serviceDate', v)} type="date" />
              </div>
              <NotesField
                label={t('fieldServiceNotes')}
                value={form.serviceNotes}
                onChange={v => setField('serviceNotes', v)}
                placeholder={t('serviceNotesPlaceholder')}
              />
            </div>
          </div>

          <div>
            <SectionHeader icon={Wallet} title={t('sectionPayment')} />
            <button
              type="button"
              onClick={() => setField('isReserve', !form.isReserve)}
              className="flex items-center gap-2 cursor-pointer select-none mb-3"
            >
              <span className={`w-9 h-5 flex items-center border transition-colors ${form.isReserve ? 'bg-[#c94318] border-[#c94318]' : 'bg-muted border-border'}`}>
                <span className={`w-4 h-4 bg-white transition-transform mx-0.5 ${form.isReserve ? 'translate-x-4' : 'translate-x-0'}`} />
              </span>
              <span className="text-sm font-medium text-foreground">{t('reserveToggle')}</span>
            </button>
            {form.isReserve && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input label={t('fieldDeposit')} value={form.deposit} onChange={v => setField('deposit', v)} type="number" />
                  <Input label={t('fieldBalanceDue')} value={form.balanceDueDate} onChange={v => setField('balanceDueDate', v)} type="date" />
                </div>
                <div className="bg-background border border-border p-3 text-xs font-mono space-y-1">
                  <div className="flex justify-between text-muted-foreground">
                    <span>{t('cartSubtotal')}</span>
                    <span className="text-foreground">{fmtCurrency(orderTotal)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>{t('fieldDeposit')}</span>
                    <span className="text-emerald-600">− {fmtCurrency(deposit)}</span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-1 font-semibold">
                    <span className="text-muted-foreground">{t('fieldRemainingBalance')}</span>
                    <span className="text-[#c94318]">{fmtCurrency(orderBalance)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {submitError && (
        <p className="pt-3 text-sm font-mono text-red-600">{submitError}</p>
      )}

      <div className="flex gap-3 pt-4 mt-2 border-t border-border">
        <button
          onClick={() => void submit()}
          disabled={!form.customerName.trim() || cartItems.length === 0 || submitting}
          className="flex-1 py-3 bg-foreground text-primary-foreground text-[11px] font-mono font-semibold uppercase tracking-widest hover:bg-[#c94318] transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <ClipboardList className="w-4 h-4" />
          {submitting ? t('orderPlacing') : t('placeOrder')}
        </button>
        <button
          onClick={onClose}
          className="px-5 py-3 border border-border text-xs font-mono text-muted-foreground hover:text-foreground transition-colors"
        >
          {t('cancel')}
        </button>
      </div>
    </Modal>
  )
}

export function OrderPlacedToast({ children }: { children?: ReactNode }) {
  const t = useLang()
  return (
    <div className="fixed bottom-6 right-6 z-50 bg-[#1a1714] text-white px-4 py-3 text-[11px] font-mono uppercase tracking-widest shadow-xl">
      {children ?? t('orderPlacedSuccess')}
    </div>
  )
}
