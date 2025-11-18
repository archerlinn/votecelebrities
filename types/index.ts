export interface Celebrity {
  id: string
  name: string
  image: string
  category: string
  fameScore: number
  popularityScore: number
  rank: number
  slug: string
}

export interface Vote {
  id?: string
  winnerId: string
  loserId: string
  voterId: string
  category?: string
  createdAt?: string
}

export interface CelebrityStats {
  id: string
  name: string
  category: string
  totalVotes: number
  wins: number
  losses: number
  winRate: number
  eloRating: number
  lastUpdated?: string
}

export interface Comparison {
  celeb1: Celebrity
  celeb2: Celebrity
}

