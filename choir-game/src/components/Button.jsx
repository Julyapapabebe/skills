// 큰 터치 영역(최소 56px)과 큰 글씨를 보장하는 공통 버튼
const VARIANTS = {
  primary:
    'bg-brand-700 text-white hover:bg-brand-800 active:bg-brand-800 shadow-md',
  secondary:
    'bg-white text-brand-700 ring-2 ring-brand-300 hover:bg-brand-50 active:bg-brand-100',
  success:
    'bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-700 shadow-md',
  ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 active:bg-slate-200',
  danger: 'bg-white text-red-600 ring-2 ring-red-200 hover:bg-red-50',
}

export default function Button({
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={[
        'inline-flex w-full items-center justify-center gap-2',
        'min-h-touch rounded-2xl px-6 py-3.5',
        'text-2xl font-bold transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-40',
        VARIANTS[variant] || VARIANTS.primary,
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </button>
  )
}
