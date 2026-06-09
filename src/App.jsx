import { useEffect, useState } from 'react'

const CATEGORIES = [
  "beauty",
  "fragrances",
  "furniture",
  "groceries",
  "home-decoration",
  "kitchen-accessories",
  "laptops",
  "mens-shirts",
  "mens-shoes",
  "mens-watches",
  "mobile-accessories",
  "motorcycle",
  "skin-care",
  "smartphones",
  "sports-accessories",
  "sunglasses",
  "tablets",
  "tops",
  "vehicle",
  "womens-bags",
  "womens-dresses",
  "womens-jewellery",
  "womens-shoes",
  "womens-watches"
]

const QUICK_CATEGORIES = ["smartphones", "laptops", "skin-care", "beauty", "sunglasses"]
const DEFAULT_CATEGORY = "smartphones"

function formatCategory(category) {
  if (!category) {
    return 'Curated selection'
  }

  return category
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function formatPrice(price) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(price ?? 0)
}

function normalizeProducts(items) {
  return (items ?? []).map((item, index) => {
    const imageSet = Array.isArray(item.images) && item.images.length > 0
      ? item.images
      : [item.thumbnail].filter(Boolean)

    return {
      id: item.id ?? `${item.title ?? 'product'}-${index}`,
      title: item.title ?? 'Untitled product',
      category: formatCategory(item.category),
      price: item.price ?? 0,
      thumbnail: item.thumbnail ?? imageSet[0] ?? '',
      images: imageSet,
      brand: item.brand ?? 'Editorial pick',
      rating: typeof item.rating === 'number' ? item.rating : 4.5,
      stock: typeof item.stock === 'number' ? item.stock : 18,
      discountPercentage:
        typeof item.discountPercentage === 'number' ? item.discountPercentage : null,
      description: item.description ?? 'Selected from the live catalog for a product-led browse experience.',
    }
  })
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(mediaQuery.matches)

    update()
    mediaQuery.addEventListener('change', update)

    return () => mediaQuery.removeEventListener('change', update)
  }, [])

  return reduced
}

function GridSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="product-shell overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.03]">
          <div className="aspect-[4/5] animate-pulse bg-white/[0.05]" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-24 rounded-full bg-white/[0.08]" />
            <div className="h-7 w-3/4 rounded-full bg-white/[0.08]" />
            <div className="h-4 w-full rounded-full bg-white/[0.06]" />
            <div className="h-4 w-2/3 rounded-full bg-white/[0.06]" />
          </div>
        </div>
      ))}
    </div>
  )
}

function StatusPanel({ error, onRetry, activeCategory, products, loading }) {
  if (error) {
    return (
      <div role="alert" className="rounded-[24px] border border-rose-400/35 bg-rose-500/10 p-5 text-sm text-rose-50 shadow-[0_24px_80px_rgba(255,60,60,0.12)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-white">The live catalog could not be loaded.</p>
            <p className="mt-1 text-sm text-rose-100/80">Try fetching the {formatCategory(activeCategory)} category again.</p>
          </div>
          <button
            type="button"
            onClick={() => onRetry(activeCategory)}
            className="cursor-pointer rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white transition-all duration-300 hover:bg-white/16 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            Retry fetch
          </button>
        </div>
      </div>
    )
  }

  return (
    <div aria-live="polite" className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-white/10 bg-white/[0.03] px-5 py-4 text-sm text-white/78 shadow-[0_20px_70px_rgba(0,0,0,0.25)]">
      <p>
        {loading ? 'Refreshing the current selection.' : <>Showing <span className="font-semibold text-white nums-tabular">{products.length}</span> items in the <span className="font-semibold text-cyan-400">{formatCategory(activeCategory)}</span> category.</>}
      </p>
      <p className="text-sm text-white/60">Source: DummyJSON API</p>
    </div>
  )
}

function FeaturedPanel({ product, loading, onOpenProduct }) {
  if (loading || !product) {
    return (
      <div className="hero-panel relative overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.04] p-6">
        <div className="h-[28rem] animate-pulse rounded-[26px] bg-white/[0.05]" />
      </div>
    )
  }

  return (
    <section className="hero-panel relative overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.04] p-4 shadow-[0_28px_80px_rgba(0,0,0,0.35)]">
      <div className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top,rgba(120,255,240,0.18),transparent_68%)]" />
      <div className="relative overflow-hidden rounded-[26px] border border-white/10 bg-black/30">
        <img src={product.thumbnail} alt={product.title} className="h-[28rem] w-full object-cover object-center" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_15%,rgba(4,6,11,0.2)_45%,rgba(4,6,11,0.88)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
          <p className="text-xs uppercase tracking-[0.14em] text-cyan-400">Featured selection</p>
          <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-[24rem]">
              <h2 className="font-display text-3xl leading-tight text-white">{product.title}</h2>
              <p className="mt-3 max-w-[34ch] text-sm leading-6 text-white/78">{product.description}</p>
            </div>
            <div className="flex flex-col items-start sm:items-end gap-3 shrink-0">
              <p className="font-display text-3xl text-white nums-tabular">{formatPrice(product.price)}</p>
              <button
                type="button"
                onClick={() => onOpenProduct(product)}
                className="cursor-pointer rounded-full bg-cyan-400 hover:bg-cyan-300 px-5 py-2.5 text-sm font-semibold text-black transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                Inspect product
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function ProductCard({ product, reducedMotion, onOpenProduct, isFeatured }) {
  const [tiltStyle, setTiltStyle] = useState({
    transform: 'perspective(1400px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
  })
  const [spotlightStyle, setSpotlightStyle] = useState({
    background: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.08), transparent 45%)',
    opacity: 0.12,
  })
  const [activeImage, setActiveImage] = useState(0)

  const currentImage = product.images[activeImage] ?? product.thumbnail
  const secondaryImageCount = Math.min(product.images.length, 4)

  const updateTilt = (event) => {
    if (reducedMotion || window.matchMedia('(pointer: coarse)').matches) {
      return
    }

    const bounds = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - bounds.left
    const y = event.clientY - bounds.top
    const rotateY = ((x / bounds.width) - 0.5) * 8
    const rotateX = (0.5 - (y / bounds.height)) * 8

    setTiltStyle({
      transform: `perspective(1400px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.006, 1.006, 1.006)`,
    })

    setSpotlightStyle({
      background: `radial-gradient(circle 220px at ${x}px ${y}px, rgba(34, 211, 238, 0.16), transparent 75%)`,
      opacity: 0.7,
    })
  }

  const resetTilt = () => {
    setTiltStyle({
      transform: 'perspective(1400px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
    })
    setSpotlightStyle({
      background: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.08), transparent 45%)',
      opacity: 0.12,
    })
  }

  const cardContainerClasses = isFeatured
    ? "product-shell group relative overflow-hidden rounded-[30px] border border-white/10 bg-[#11131a]/92 text-white shadow-[0_35px_90px_rgba(0,0,0,0.42)] xl:col-span-2"
    : "product-shell group relative overflow-hidden rounded-[30px] border border-white/10 bg-[#11131a]/92 text-white shadow-[0_35px_90px_rgba(0,0,0,0.42)]";

  const cardInnerClasses = isFeatured
    ? "product-card relative flex h-full flex-col md:flex-row transition-spring"
    : "product-card relative flex h-full flex-col transition-spring";

  const mediaClasses = isFeatured
    ? "relative md:w-[46%] md:border-r md:border-b-0 border-b border-white/10 bg-black/30 overflow-hidden"
    : "relative aspect-[4/5] overflow-hidden border-b border-white/10 bg-black/30";

  return (
    <article
      className={cardContainerClasses}
      onMouseMove={updateTilt}
      onMouseLeave={resetTilt}
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),transparent_22%)]" />
      <div className={cardInnerClasses} style={tiltStyle}>
        <div className="pointer-events-none absolute inset-0 rounded-[30px]" style={spotlightStyle} />

        {/* Media Window */}
        <div className={mediaClasses}>
          <div className="absolute left-4 top-4 z-20 rounded-full border border-white/12 bg-black/50 px-3 py-1.5 text-xs text-white/85 backdrop-blur-sm">
            {product.category}
          </div>
          {product.discountPercentage ? (
            <div className="absolute right-4 top-4 z-20 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-xs text-cyan-200 backdrop-blur-sm">
              Save {Math.round(product.discountPercentage)}%
            </div>
          ) : null}

          <img
            src={currentImage}
            alt={product.title}
            className="h-full w-full object-cover object-center transition-transform duration-500 motion-reduce:transition-none group-hover:scale-[1.02]"
          />

          {!isFeatured ? (
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-[linear-gradient(180deg,transparent,rgba(4,6,11,0.86))] p-4">
              <div>
                <p className="text-xs tracking-[0.08em] text-white/60">{product.brand}</p>
                <h2 className="mt-1 font-display text-2xl leading-tight text-white">{product.title}</h2>
              </div>
              <p className="font-display text-2xl text-white nums-tabular">{formatPrice(product.price)}</p>
            </div>
          ) : null}
        </div>

        {/* Content Box */}
        <div className="flex flex-1 flex-col justify-between gap-6 p-6">
          {isFeatured ? (
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-cyan-400">{product.brand}</p>
                  <h2 className="mt-1.5 font-display text-3xl leading-tight text-white">{product.title}</h2>
                </div>
                <p className="font-display text-3xl text-white shrink-0 nums-tabular">{formatPrice(product.price)}</p>
              </div>
              <p className="mt-4 text-sm leading-6 text-white/78">{product.description}</p>
            </div>
          ) : (
            <p className="line-clamp-2 text-sm leading-6 text-white/78">{product.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/74">
            <span className="inline-flex items-center gap-2">
              <StarIcon />
              <span className="nums-tabular">{product.rating.toFixed(1)}</span> rating
            </span>
            <span className="nums-tabular">{product.stock} available</span>
          </div>

          <div className="flex items-center justify-between gap-4 mt-auto">
            <div className="flex items-center gap-2">
              {product.images.slice(0, secondaryImageCount).map((image, index) => (
                <button
                  key={`${product.id}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={`cursor-pointer overflow-hidden rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${activeImage === index ? 'border-cyan-400' : 'border-white/12 hover:border-white/35'}`}
                  aria-label={`Show image ${index + 1} for ${product.title}`}
                >
                  <img src={image} alt="" className="h-9 w-9 object-cover" />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onOpenProduct(product)}
              className="cursor-pointer rounded-full border border-white/16 bg-white/[0.06] hover:bg-white/[0.12] px-4 py-2 text-sm font-medium text-white transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              Open details
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

function ProductDialog({ product, onClose }) {
  const [activeImage, setActiveImage] = useState(0)

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  if (!product) {
    return null
  }

  const currentImage = product.images[activeImage] ?? product.thumbnail

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 px-4 py-8 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-dialog-title"
        className="relative max-h-full w-full max-w-5xl overflow-auto rounded-[32px] border border-white/10 bg-[#0c0f16] p-4 shadow-[0_40px_120px_rgba(0,0,0,0.55)] sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 cursor-pointer rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] px-3 py-2 text-sm text-white transition-all duration-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          Close
        </button>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            <div className="overflow-hidden rounded-[26px] border border-white/10 bg-black/30">
              <img src={currentImage} alt={product.title} className="h-[24rem] w-full object-cover object-center sm:h-[30rem]" />
            </div>
            <div className="flex flex-wrap gap-3">
              {product.images.map((image, index) => (
                <button
                  key={`${product.id}-dialog-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={`cursor-pointer overflow-hidden rounded-[18px] border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${activeImage === index ? 'border-cyan-400' : 'border-white/15 hover:border-white/35'}`}
                  aria-label={`Show image ${index + 1} for ${product.title}`}
                >
                  <img src={image} alt="" className="h-20 w-20 object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 p-2 sm:p-4">
            <div>
              <p className="text-sm text-cyan-400 uppercase tracking-[0.08em]">{product.category}</p>
              <h2 id="product-dialog-title" className="mt-3 font-display text-4xl leading-tight text-white">
                {product.title}
              </h2>
              <p className="mt-4 text-base leading-7 text-white/80">{product.description}</p>
            </div>

            <div className="grid gap-3 grid-cols-3">
              <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                <p className="text-sm text-white/60">Price</p>
                <p className="mt-2 font-display text-2xl text-white nums-tabular">{formatPrice(product.price)}</p>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                <p className="text-sm text-white/60">Rating</p>
                <p className="mt-2 font-display text-2xl text-white nums-tabular">{product.rating.toFixed(1)}</p>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                <p className="text-sm text-white/60">Stock</p>
                <p className="mt-2 font-display text-2xl text-white nums-tabular">{product.stock}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] border border-white/10 bg-white/[0.03] p-5">
              <div>
                <p className="text-sm text-white/60">Brand</p>
                <p className="mt-1 text-lg text-white font-semibold">{product.brand}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full bg-cyan-400 hover:bg-cyan-300 px-5 py-3 text-sm font-medium text-black transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                Continue browsing
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current text-cyan-400">
      <path d="M12 2.75 14.86 8.54l6.39.93-4.62 4.5 1.09 6.36L12 17.32 6.28 20.33l1.09-6.36-4.62-4.5 6.39-.93L12 2.75Z" />
    </svg>
  )
}

function App() {
  const reducedMotion = useReducedMotion()
  const [selectedCategory, setSelectedCategory] = useState(DEFAULT_CATEGORY)
  const [activeCategory, setActiveCategory] = useState(DEFAULT_CATEGORY)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadProducts(categoryName) {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(`https://dummyjson.com/products/category/${categoryName}`, { signal: controller.signal })

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }

        const payload = await response.json()
        const normalized = normalizeProducts(payload?.products)

        setProducts(normalized)
        setSelectedProduct((current) => {
          if (!current) {
            return null
          }

          return normalized.find((item) => item.id === current.id) ?? null
        })
      } catch (requestError) {
        if (requestError.name === 'AbortError') {
          return
        }

        setProducts([])
        setSelectedProduct(null)
        setError(`Unable to load products for the ${formatCategory(categoryName)} category right now.`)
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadProducts(activeCategory)

    return () => controller.abort()
  }, [activeCategory])

  const applyCategory = (nextValue) => {
    setSelectedCategory(nextValue)
    setActiveCategory(nextValue)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    applyCategory(selectedCategory)
  }

  const leadProduct = products[0] ?? null

  return (
    <>
      {/* Accessibility Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only fixed left-4 top-4 z-50 rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-black shadow-lg"
      >
        Skip to content
      </a>

      <main id="main-content" className="min-h-screen overflow-x-hidden px-4 py-4 text-white sm:px-6 lg:px-8">
        <div className="mx-auto flex min-h-[calc(100vh-2rem)] max-w-7xl flex-col gap-8 rounded-[36px] border border-white/10 bg-black/15 p-5 shadow-[0_40px_120px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:p-8 lg:p-10">
          
          {/* Elegant Top Header with Breadcrumbs */}
          <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-6">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-white/50">
              <span>Catalog</span>
              <span>/</span>
              <span>Categories</span>
              <span>/</span>
              <span className="text-cyan-400 font-semibold">{formatCategory(activeCategory)}</span>
            </div>
            <p className="text-xs text-white/40 uppercase tracking-[0.14em]">Vite + React 19 + Tailwind v4</p>
          </header>

          <section className="grid gap-8 xl:grid-cols-[0.92fr_1.08fr] xl:items-stretch">
            <div className="flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <span className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-300">
                  Concept storefront
                </span>
                <div className="max-w-2xl space-y-4">
                  <h1 className="font-display text-5xl leading-none tracking-[-0.04em] text-white sm:text-6xl lg:text-[5.3rem]">
                    Products with presence, not a wall of inventory.
                  </h1>
                  <p className="max-w-[40rem] text-base leading-7 text-white/76 sm:text-lg">
                    Browse live products filtered dynamically by category. Select from the curated list, swap the view instantly, and open any product detail in place.
                  </p>
                </div>
              </div>

              {/* Category Selector Form */}
              <form onSubmit={handleSubmit} className="rounded-[30px] border border-white/10 bg-white/[0.02] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.22)]">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                  <label className="flex-1">
                    <span className="mb-3 block text-sm text-white/70">Select Category</span>
                    <select
                      value={selectedCategory}
                      onChange={(event) => setSelectedCategory(event.target.value)}
                      className="w-full rounded-2xl border border-white/12 bg-neutral-900/90 text-white px-4 py-3 text-base outline-none transition-all duration-300 focus:border-cyan-400"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat} className="bg-neutral-900 text-white">
                          {formatCategory(cat)}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="submit"
                    className="cursor-pointer rounded-2xl bg-white hover:bg-cyan-100 text-black px-5 py-3 text-sm font-semibold transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Load Category
                  </button>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/5 pt-4">
                  <span className="mr-2 text-xs uppercase tracking-[0.1em] text-white/50">Quick picks</span>
                  {QUICK_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => applyCategory(cat)}
                      className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${activeCategory === cat ? 'border-white/40 bg-white text-black' : 'border-white/14 bg-white/[0.02] text-white/78 hover:border-white/30 hover:text-white'}`}
                    >
                      {formatCategory(cat)}
                    </button>
                  ))}
                </div>
              </form>
            </div>

            <FeaturedPanel product={leadProduct} loading={loading} onOpenProduct={setSelectedProduct} />
          </section>

          <StatusPanel error={error} onRetry={applyCategory} activeCategory={activeCategory} products={products} loading={loading} />

          {/* Catalog Section */}
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/5 pb-4">
              <div>
                <h2 className="font-display text-3xl tracking-[-0.04em] text-white">Current selection</h2>
                <p className="mt-1 max-w-[38rem] text-sm leading-6 text-white/60">
                  Open any item for a closer look. The first item features an expanded showcase overview.
                </p>
              </div>
            </div>

            {loading ? <GridSkeleton /> : null}

            {!loading && !error && products.length === 0 ? (
              <div className="rounded-[30px] border border-white/10 bg-white/[0.03] p-10 text-center text-white/70">
                <p className="font-display text-2xl text-white">No products returned for this category.</p>
                <p className="mt-2 text-sm">Please try another selection.</p>
              </div>
            ) : null}

            {!loading && !error && products.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    reducedMotion={reducedMotion}
                    onOpenProduct={setSelectedProduct}
                    isFeatured={index === 0}
                  />
                ))}
              </div>
            ) : null}
          </section>

          {/* Modern Footer with Strategic Legal Links */}
          <footer className="mt-auto border-t border-white/10 pt-8 pb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-xs text-white/40 uppercase tracking-[0.14em]">
            <p>© {new Date().getFullYear()} Cinematic Retail Showcase.</p>
            <div className="flex gap-6">
              <a href="#privacy" className="hover:text-cyan-400 transition-colors duration-200">Privacy Policy</a>
              <a href="#terms" className="hover:text-cyan-400 transition-colors duration-200">Terms of Service</a>
              <a href="#cookies" className="hover:text-cyan-400 transition-colors duration-200">Cookie Preferences</a>
            </div>
          </footer>
        </div>
      </main>

      <ProductDialog key={selectedProduct?.id ?? 'empty'} product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </>
  )
}

export default App
