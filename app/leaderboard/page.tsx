'use client'

import { useEffect, useState } from 'react'
import { CelebrityStats } from '@/types'
import Link from 'next/link'
import { getCelebrities, clearCelebritiesCache } from '@/lib/celebrities'
import { UploadCelebrityModal } from '@/components/ui/UploadCelebrityModal'

interface LeaderboardItem extends CelebrityStats {
  name: string
  image: string
  category: string
}

export default function LeaderboardPage() {
  const [allCelebrities, setAllCelebrities] = useState<any[]>([])
  const [stats, setStats] = useState<CelebrityStats[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [itemsToShow, setItemsToShow] = useState(30)
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const itemsPerLoad = 30

  useEffect(() => {
    const loadData = async () => {
      // Load all celebrities
      const celebs = await getCelebrities()
      setAllCelebrities(celebs.map(c => ({
        ...c,
        url: c.slug,
        primaryType: { name: c.category }
      })))

      // Load stats from API
      try {
        const res = await fetch('/api/leaderboard')
        const data = await res.json()
        setStats(data)
      } catch (err) {
        console.error('Error loading leaderboard:', err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // Get all unique categories from celebrities
  const allCategories = Array.from(
    new Set(allCelebrities.map(c => c.category || 'Unknown'))
  ).filter(c => c !== 'Unknown').sort()

  const categories = ['All', ...allCategories]

  // Combine all celebrities with stats
  const combinedData: LeaderboardItem[] = allCelebrities.map(celeb => {
    const stat = stats.find(s => s.id === celeb.id || s.id === celeb.slug)
    return {
      id: celeb.id,
      name: celeb.name,
      image: celeb.image,
      category: celeb.category || 'Unknown',
      totalVotes: stat?.totalVotes || 0,
      wins: stat?.wins || 0,
      losses: stat?.losses || 0,
      winRate: stat?.winRate || 0,
      eloRating: stat?.eloRating || 1500,
    }
  })

  // Filter by category and search query
  const filteredData = combinedData.filter(item => {
    // Category filter
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory
    
    // Search filter
    const matchesSearch = !searchQuery || 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase())
    
    return matchesCategory && matchesSearch
  })

  // Sort by wins (votes where they were favorite), then by name
  const sortedData = [...filteredData].sort((a, b) => {
    if (b.wins !== a.wins) {
      return b.wins - a.wins
    }
    return a.name.localeCompare(b.name)
  })

  // Infinite scroll - show first N items
  const displayedData = sortedData.slice(0, itemsToShow)
  const hasMore = itemsToShow < sortedData.length

  // Reset items to show when category or search changes
  useEffect(() => {
    setItemsToShow(itemsPerLoad)
  }, [selectedCategory, searchQuery])

  // Infinite scroll - load more when reaching bottom
  useEffect(() => {
    if (!hasMore || isLoadingMore) return

    let timeoutId: NodeJS.Timeout | null = null

    const handleScroll = () => {
      // Throttle scroll events
      if (timeoutId) return
      
      timeoutId = setTimeout(() => {
        // Check if user is near bottom (within 200px)
        if (
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 200
        ) {
          setIsLoadingMore(true)
          // Simulate slight delay for smooth UX
          setTimeout(() => {
            setItemsToShow(prev => Math.min(prev + itemsPerLoad, sortedData.length))
            setIsLoadingMore(false)
          }, 300)
        }
        timeoutId = null
      }, 100)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (timeoutId) clearTimeout(timeoutId)
    }
  }, [hasMore, isLoadingMore, sortedData.length, itemsPerLoad])

  return (
    <main className="min-h-screen py-4 sm:py-6 md:py-8 lg:py-16">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Header */}
        <header className="mb-6 sm:mb-8">
          <div className="mb-4 sm:mb-6">
            <Link href="/" className="text-indigo-400 hover:text-indigo-300 mb-2 sm:mb-3 inline-block font-medium transition-colors text-sm sm:text-base">
              ← Back to Rating
            </Link>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent leading-tight">
              Leaderboard
            </h1>
            <p className="text-gray-400 font-medium text-sm sm:text-base">
              {searchQuery || selectedCategory !== 'All' ? (
                <>
                  {sortedData.length.toLocaleString()} {searchQuery ? (sortedData.length === 1 ? 'result' : 'results') : (sortedData.length === 1 ? 'celebrity' : 'celebrities')}
                  {selectedCategory !== 'All' && ` in ${selectedCategory}`}
                  {searchQuery && ` matching "${searchQuery}"`}
                </>
              ) : (
                "Discover people's favorite celebrities"
              )}
            </p>
          </div>

          {/* Search Bar */}
          <div className="mb-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="relative flex-1 max-w-2xl">
              <input
                type="text"
                placeholder="Search celebrities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 sm:py-3.5 pl-11 pr-10 bg-gray-800 border-2 border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 transition-all shadow-sm hover:shadow-md text-sm sm:text-base"
              />
              <svg
                className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="w-full sm:w-auto px-5 py-3 sm:py-3.5 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium text-sm sm:text-base hover:shadow-lg transition-all active:scale-95 touch-manipulation flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span className="hidden sm:inline">Don't see your favorite?</span>
              <span className="sm:hidden">Add Celebrity</span>
            </button>
          </div>

          {/* Category Filter */}
          <div className="mb-4 sm:mb-6">
            <div className="flex gap-1.5 sm:gap-2 flex-wrap">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 sm:px-4 md:px-5 py-1.5 sm:py-2 md:py-2.5 rounded-lg sm:rounded-xl font-medium text-xs sm:text-sm md:text-base transition-all duration-200 shadow-sm hover:shadow-md active:scale-95 touch-manipulation ${
                    selectedCategory === cat
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border-2 border-gray-700 hover:border-indigo-500'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Leaderboard */}
        {loading ? (
          <div className="flex items-center justify-center min-h-[300px] sm:min-h-[400px]">
            <div className="text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-400 font-medium text-sm sm:text-base">Loading leaderboard...</p>
            </div>
          </div>
        ) : displayedData.length === 0 ? (
          <div className="text-center py-12 sm:py-16">
            <p className="text-gray-400 text-base sm:text-lg mb-4 font-medium">No celebrities found!</p>
          </div>
        ) : (
          <>
            <div className="space-y-2 sm:space-y-3 md:space-y-4">
              {displayedData.map((item, index) => {
                const globalRank = index + 1
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-2 sm:gap-3 md:gap-4 p-3 sm:p-4 md:p-5 bg-gray-800/80 backdrop-blur-sm rounded-xl sm:rounded-2xl border-2 border-gray-700 hover:border-indigo-500/50 transition-all duration-300 shadow-sm hover:shadow-xl active:scale-[0.98] touch-manipulation"
                  >
                    <div className={`text-base sm:text-lg md:text-2xl font-bold w-8 sm:w-10 md:w-12 text-center flex-shrink-0 ${
                      globalRank <= 3 
                        ? 'bg-gradient-to-br from-yellow-500 to-orange-600 text-white rounded sm:rounded-lg py-0.5 sm:py-1' 
                        : 'text-gray-400'
                    }`}>
                      #{globalRank}
                    </div>
                    {item.image && (
                      <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full overflow-hidden border-2 sm:border-4 border-gray-800 shadow-lg relative flex-shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement
                            target.style.display = 'none'
                          }}
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm sm:text-base md:text-lg truncate text-gray-100 leading-tight">{item.name}</h3>
                      <p className="text-xs sm:text-sm text-gray-400 font-medium truncate">{item.category}</p>
                    </div>
                    <div className="flex items-center gap-3 sm:gap-4 md:gap-6 text-right flex-shrink-0">
                      <div>
                        <div className="text-sm sm:text-base md:text-lg font-bold text-gray-100">{item.totalVotes}</div>
                        <div className="text-[10px] sm:text-xs text-gray-400 font-medium">votes</div>
                      </div>
                      {item.totalVotes > 0 && (
                        <div>
                          <div className="text-sm sm:text-base md:text-lg font-bold text-pink-300">{item.winRate.toFixed(1)}%</div>
                          <div className="text-[10px] sm:text-xs text-gray-400 font-medium">win rate</div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Loading More Indicator */}
            {hasMore && (
              <div className="flex items-center justify-center py-8">
                {isLoadingMore ? (
                  <div className="flex items-center gap-3 text-gray-400">
                    <div className="w-6 h-6 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-sm font-medium">Loading more...</span>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-xs sm:text-sm text-gray-500">Scroll down to load more</p>
                  </div>
                )}
              </div>
            )}

            {/* End of list indicator */}
            {!hasMore && displayedData.length > 0 && (
              <div className="text-center py-8">
                <p className="text-sm text-gray-500">You've reached the end!</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Upload Modal */}
      <UploadCelebrityModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onSuccess={async () => {
          // Clear cache and reload celebrities
          clearCelebritiesCache()
          const celebs = await getCelebrities()
          setAllCelebrities(celebs.map(c => ({
            ...c,
            url: c.slug,
            primaryType: { name: c.category }
          })))
          // Reset items to show
          setItemsToShow(itemsPerLoad)
        }}
        existingCategories={categories}
      />
    </main>
  )
}
