import { useState } from 'react'
import {
  LayoutDashboard,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  ShoppingCart,
  Sun,
  Wallet,
} from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Separator } from '@/components/ui/separator'

const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    id: 'kasir',
    label: 'Kasir',
    icon: ShoppingCart,
  },
  {
    id: 'pendapatan',
    label: 'Pendapatan',
    icon: Wallet,
  },
]

function NavList({
  activePage,
  onNavigate,
  collapsed = false,
  cartCount = 0,
}) {
  return (
    <nav aria-label="Navigasi utama" className="flex flex-col gap-1">
      {!collapsed && (
        <p className="px-3 pb-1 text-xs font-medium text-muted-foreground">
          Menu utama
        </p>
      )}
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon
        const isActive = activePage === item.id
        const showCartBadge = item.id === 'kasir' && cartCount > 0

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            aria-current={isActive ? 'page' : undefined}
            aria-label={
              collapsed
                ? showCartBadge
                  ? `${item.label} (${cartCount} barang di keranjang)`
                  : item.label
                : undefined
            }
            title={collapsed ? item.label : undefined}
            className={cn(
              'relative flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              collapsed ? 'justify-center px-0' : 'justify-start',
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent'
            )}
          >
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute inset-y-2 left-0 w-1 rounded-r bg-primary-foreground"
              />
            )}
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span className="truncate">{item.label}</span>}
            {showCartBadge && !collapsed && (
              <span
                className={cn(
                  'ml-auto inline-flex min-w-6 items-center justify-center rounded-md px-1.5 py-0.5 text-xs font-semibold tabular-nums',
                  isActive
                    ? 'bg-primary-foreground text-primary'
                    : 'bg-primary text-primary-foreground'
                )}
              >
                {cartCount}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}

export function AppShell({
  activePage,
  onNavigate,
  theme,
  onToggleTheme,
  cartCount,
  children,
}) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleMobileNavigate = (pageId) => {
    onNavigate(pageId)
    setMobileMenuOpen(false)
  }

  const nextThemeLabel =
    theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'

  return (
    <div className="min-h-dvh bg-background text-foreground md:flex">
      <a href="#main-content" className="skip-link">
        Lewati ke konten utama
      </a>

      <aside
        aria-label="Bilah sisi aplikasi"
        className={cn(
          'hidden shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:sticky md:top-0 md:flex md:h-dvh',
          collapsed ? 'w-18' : 'w-60'
        )}
      >
        <div
          className={cn(
            'flex h-16 items-center border-b border-sidebar-border px-3',
            collapsed ? 'justify-center' : 'justify-between gap-2'
          )}
        >
          {!collapsed && (
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground"
              >
                KM
              </span>
              <span className="truncate text-sm font-semibold tracking-tight">
                Kotak Merah
              </span>
            </div>
          )}

          <Button
            type="button"
            variant="ghost"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-expanded={!collapsed}
            aria-label={
              collapsed ? 'Perluas bilah navigasi' : 'Ciutkan bilah navigasi'
            }
            className="size-11 shrink-0"
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="size-4" aria-hidden="true" />
            )}
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <NavList
            activePage={activePage}
            onNavigate={onNavigate}
            collapsed={collapsed}
            cartCount={cartCount}
          />
        </div>

        <div className="border-t border-sidebar-border p-3">
          <Button
            type="button"
            variant="outline"
            onClick={onToggleTheme}
            aria-label={nextThemeLabel}
            className={cn(
              'min-h-11 w-full',
              collapsed ? 'justify-center px-0' : 'justify-start gap-2.5 px-3'
            )}
          >
            {theme === 'dark' ? (
              <Sun className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <Moon className="size-4 shrink-0" aria-hidden="true" />
            )}
            {!collapsed && (
              <span className="truncate">
                {theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
              </span>
            )}
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b bg-background px-3 md:hidden">
          <div className="flex min-w-0 items-center gap-2">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11 gap-2 px-3"
                >
                  <Menu className="size-4" aria-hidden="true" />
                  <span>Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0">
                <SheetHeader className="border-b px-4 py-4 text-left">
                  <SheetTitle className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex size-8 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground"
                    >
                      KM
                    </span>
                    <span>Kotak Merah</span>
                  </SheetTitle>
                  <SheetDescription>
                    Pilih halaman kerja yang ingin dibuka.
                  </SheetDescription>
                </SheetHeader>
                <div className="p-3">
                  <NavList
                    activePage={activePage}
                    onNavigate={handleMobileNavigate}
                    cartCount={cartCount}
                  />
                </div>
                <Separator />
                <div className="p-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onToggleTheme}
                    className="min-h-11 w-full justify-start gap-2.5 px-3"
                  >
                    {theme === 'dark' ? (
                      <Sun className="size-4" aria-hidden="true" />
                    ) : (
                      <Moon className="size-4" aria-hidden="true" />
                    )}
                    <span>
                      {theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
                    </span>
                  </Button>
                </div>
              </SheetContent>
            </Sheet>

            <span className="truncate text-sm font-semibold">Kotak Merah</span>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={onToggleTheme}
            aria-label={nextThemeLabel}
            className="size-11 shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="size-4" aria-hidden="true" />
            ) : (
              <Moon className="size-4" aria-hidden="true" />
            )}
          </Button>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 outline-none sm:px-6 md:py-8"
        >
          {children}
        </main>
      </div>
    </div>
  )
}
