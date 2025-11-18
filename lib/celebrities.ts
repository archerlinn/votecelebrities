import { Celebrity } from '@/types'
import { supabase } from './supabase'

let celebritiesCache: Celebrity[] | null = null

export function clearCelebritiesCache() {
  celebritiesCache = null
}

export async function getCelebrities(): Promise<Celebrity[]> {
  try {
    // Load base celebrities from JSON
    const data = await import('@/data/yougov_people.json')
    const baseCelebrities = data.people.map((person: any) => ({
      id: person.url || person.name.toLowerCase().replace(/\s+/g, '_'),
      name: person.name,
      image: person.image,
      category: person.primaryType?.name || 'Unknown',
      fameScore: person.ratingData?.fame || 0,
      popularityScore: person.ratingData?.popularity || 0,
      rank: person.ratingData?.index || 0,
      slug: person.url || person.name.toLowerCase().replace(/\s+/g, '_'),
    }))

    // Load user-submitted celebrities from database
    try {
      const { data: userCelebrities, error } = await supabase
        .from('user_celebrities')
        .select('*')
        .eq('is_approved', true)

      if (!error && userCelebrities) {
        const userCelebs: Celebrity[] = userCelebrities.map((uc: any) => ({
          id: uc.celebrity_id,
          name: uc.name,
          image: uc.image,
          category: uc.category || 'Unknown',
          fameScore: 0,
          popularityScore: 0,
          rank: 0,
          slug: uc.celebrity_id,
        }))

        // Merge and deduplicate (user celebrities take precedence if ID matches)
        const existingIds = new Set(baseCelebrities.map(c => c.id))
        const newUserCelebs = userCelebs.filter(c => !existingIds.has(c.id))
        
        celebritiesCache = [...baseCelebrities, ...newUserCelebs]
      } else {
        celebritiesCache = baseCelebrities
      }
    } catch (dbError) {
      console.error('Error loading user celebrities:', dbError)
      // Fallback to base celebrities if DB fails
      celebritiesCache = baseCelebrities
    }

    return celebritiesCache || []
  } catch (error) {
    console.error('Error loading celebrities:', error)
    return []
  }
}

export function getCelebrityById(id: string): Promise<Celebrity | null> {
  return getCelebrities().then(celebrities => 
    celebrities.find(c => c.id === id || c.slug === id) || null
  )
}

export function getCelebritiesByCategory(category: string): Promise<Celebrity[]> {
  return getCelebrities().then(celebrities => 
    celebrities.filter(c => c.category === category)
  )
}

export function getRandomCelebrities(count: number = 2, excludeIds: string[] = []): Promise<Celebrity[]> {
  return getCelebrities().then(celebrities => {
    const available = celebrities.filter(c => !excludeIds.includes(c.id))
    const shuffled = [...available].sort(() => Math.random() - 0.5)
    return shuffled.slice(0, count)
  })
}

export async function getTotalCelebrityCount(): Promise<number> {
  try {
    const celebrities = await getCelebrities()
    return celebrities.length
  } catch (error) {
    console.error('Error getting total celebrity count:', error)
    // Fallback to base count
    return 3882
  }
}

