import { supabase } from './supabase'

/**
 * Database helper functions for Rate Celebrities app
 */

// Vote functions
export async function recordVote(winnerId: string, loserId: string, voterId: string, category?: string) {
  const { data, error } = await supabase
    .from('votes')
    .insert({
      winner_id: winnerId,
      loser_id: loserId,
      voter_id: voterId,
      category: category || null,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getRecentVotes(limit: number = 50) {
  const { data, error } = await supabase
    .from('votes')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data
}

export async function getVotesByCelebrity(celebrityId: string) {
  const { data, error } = await supabase
    .from('votes')
    .select('*')
    .or(`winner_id.eq.${celebrityId},loser_id.eq.${celebrityId}`)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

// Celebrity stats functions
export async function getCelebrityStats(celebrityId: string) {
  const { data, error } = await supabase
    .from('celebrity_stats')
    .select('*')
    .eq('celebrity_id', celebrityId)
    .single()

  if (error && error.code !== 'PGRST116') throw error // PGRST116 = not found
  return data
}

export async function getLeaderboard(limit: number = 50, category?: string) {
  let query = supabase
    .from('celebrity_stats')
    .select('*')
    .order('total_votes', { ascending: false })
    .limit(limit)

  if (category && category !== 'All') {
    query = query.eq('category', category)
  }

  const { data, error } = await query

  if (error) throw error
  return data
}

export async function getLeaderboardByWinRate(limit: number = 50, minVotes: number = 10) {
  const { data, error } = await supabase
    .from('celebrity_stats')
    .select('*')
    .gte('total_votes', minVotes)
    .order('win_rate', { ascending: false })
    .order('total_votes', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data
}

export async function getCategoryLeaderboard(category: string, limit: number = 20) {
  const { data, error } = await supabase
    .from('celebrity_stats')
    .select('*')
    .eq('category', category)
    .order('total_votes', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data
}

// Comparison tracking functions
export async function recordComparisonShown(celeb1Id: string, celeb2Id: string) {
  // Normalize IDs (always store smaller first)
  const id1 = celeb1Id < celeb2Id ? celeb1Id : celeb2Id
  const id2 = celeb1Id < celeb2Id ? celeb2Id : celeb1Id

  const { data: existing } = await supabase
    .from('comparisons')
    .select('id, times_shown')
    .eq('celeb_id_1', id1)
    .eq('celeb_id_2', id2)
    .single()

  if (existing) {
    // Update existing
    const { data, error } = await supabase
      .from('comparisons')
      .update({
        times_shown: existing.times_shown + 1,
        last_shown: new Date().toISOString(),
      })
      .eq('id', existing.id)
      .select()
      .single()

    if (error) throw error
    return data
  } else {
    // Insert new
    const { data, error } = await supabase
      .from('comparisons')
      .insert({
        celeb_id_1: id1,
        celeb_id_2: id2,
        times_shown: 1,
        last_shown: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) throw error
    return data
  }
}

export async function getRarelyShownComparisons(limit: number = 50) {
  const { data, error } = await supabase
    .from('comparisons')
    .select('*')
    .or('last_shown.is.null,last_shown.lt.' + new Date(Date.now() - 3600000).toISOString())
    .order('last_shown', { ascending: true, nullsFirst: true })
    .limit(limit)

  if (error) throw error
  return data
}

// Statistics functions
export async function getOverallStats() {
  const { count: votesCount, error: votesError } = await supabase
    .from('votes')
    .select('id', { count: 'exact', head: true })

  if (votesError) throw votesError

  const { data: votesData, error: votersError } = await supabase
    .from('votes')
    .select('voter_id')

  if (votersError) throw votersError

  const uniqueVoters = new Set(votesData?.map(v => v.voter_id)).size

  const { count: celebsCount, error: celebsError } = await supabase
    .from('celebrity_stats')
    .select('celebrity_id', { count: 'exact', head: true })
    .gt('total_votes', 0)

  if (celebsError) throw celebsError

  return {
    totalVotes: votesCount || 0,
    uniqueVoters: uniqueVoters || 0,
    celebritiesWithVotes: celebsCount || 0,
  }
}

// User session functions
export async function updateUserSession(voterId: string) {
  const { data, error } = await supabase
    .from('user_sessions')
    .upsert({
      id: voterId,
      last_active: new Date().toISOString(),
    }, {
      onConflict: 'id',
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getUserVoteCount(voterId: string) {
  const { data, error } = await supabase
    .from('user_sessions')
    .select('votes_count')
    .eq('id', voterId)
    .single()

  if (error && error.code !== 'PGRST116') throw error
  return data?.votes_count || 0
}

