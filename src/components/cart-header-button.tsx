import { ShoppingCart } from 'lucide-react'
import { useLang } from '../i18n/lang-context'
import { useCart } from '../hooks/cart-context'

export function CartHeaderButton({
  onOpen,
  variant = 'owner',
}: {
  onOpen: () => void
  variant?: 'owner' | 'portal'
}) {
  const t = useLang()
  const { count } = useCart()

  if (variant === 'portal') {
    return (
      <button
        onClick={onOpen}
        aria-label={t('cartTitle')}
        className="flex items-center gap-2 px-4 py-2.5 bg-[#c94318] text-white text-[11px] font-mono font-semibold uppercase tracking-widest hover:bg-[#a33512] transition-colors relative"
      >
        <ShoppingCart className="w-4 h-4" />
        <span className="hidden sm:inline">{t('cartTitle')}</span>
        {count > 0 && (
          <span className="absolute -top-2 -right-2 w-5 h-5 bg-white text-[#c94318] rounded-full flex items-center justify-center text-[10px] font-bold">
            {count}
          </span>
        )}
      </button>
    )
  }

  return (
    <button
      onClick={onOpen}
      aria-label={t('cartTitle')}
      className="relative flex items-center gap-1.5 px-2 sm:px-3 py-1.5 border border-border text-[11px] font-mono text-foreground hover:border-[#c94318] hover:text-[#c94318] transition-colors"
    >
      <ShoppingCart className="w-3.5 h-3.5" />
      <span className="hidden sm:inline">{t('cartTitle')}</span>
      {count > 0 && (
        <span className="absolute -top-2 -right-2 w-4 h-4 bg-[#c94318] text-white rounded-full flex items-center justify-center text-[9px] font-bold">
          {count}
        </span>
      )}
    </button>
  )
}
