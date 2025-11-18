import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const name = formData.get('name') as string
    const imageFile = formData.get('image') as File
    const category = formData.get('category') as string

    // Validation
    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }
    if (!imageFile || !(imageFile instanceof File)) {
      return NextResponse.json({ error: 'Image file is required' }, { status: 400 })
    }
    if (!category || !category.trim()) {
      return NextResponse.json({ error: 'Category is required' }, { status: 400 })
    }

    // Validate file type
    if (!imageFile.type.startsWith('image/')) {
      return NextResponse.json({ error: 'File must be an image' }, { status: 400 })
    }

    // Validate file size (max 5MB)
    if (imageFile.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'Image size must be less than 5MB' }, { status: 400 })
    }

    // Generate celebrity_id from name (same format as existing celebrities)
    const celebrityId = name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')

    // Check if celebrity already exists
    const { data: existing } = await supabase
      .from('user_celebrities')
      .select('celebrity_id')
      .eq('celebrity_id', celebrityId)
      .single()

    if (existing) {
      return NextResponse.json({ error: 'This celebrity already exists' }, { status: 400 })
    }

    // Generate unique filename
    const fileExt = imageFile.name.split('.').pop()
    const fileName = `${celebrityId}_${Date.now()}.${fileExt}`
    const filePath = `celebrities/${fileName}`

    // Convert File to Buffer for Node.js compatibility
    const arrayBuffer = await imageFile.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Upload image to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('celebrities')
      .upload(filePath, buffer, {
        contentType: imageFile.type,
        upsert: false,
      })

    if (uploadError) {
      console.error('Error uploading image:', uploadError)
      return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 })
    }

    // Get public URL for the uploaded image
    const { data: urlData } = supabase.storage
      .from('celebrities')
      .getPublicUrl(filePath)

    const imageUrl = urlData.publicUrl

    // Insert into user_celebrities table
    const { data, error } = await supabase
      .from('user_celebrities')
      .insert({
        celebrity_id: celebrityId,
        name: name.trim(),
        image: imageUrl,
        category: category.trim(),
        is_approved: true, // Auto-approve for now
      })
      .select()
      .single()

    if (error) {
      console.error('Error inserting celebrity:', error)
      // Try to delete the uploaded file if database insert fails
      await supabase.storage.from('celebrities').remove([filePath])
      return NextResponse.json({ error: 'Failed to add celebrity' }, { status: 500 })
    }

    // Initialize stats for this celebrity
    await supabase
      .from('celebrity_stats')
      .upsert({
        celebrity_id: celebrityId,
        name: name.trim(),
        category: category.trim(),
        total_votes: 0,
        wins: 0,
        losses: 0,
        win_rate: 0,
        elo_rating: 1500,
      }, {
        onConflict: 'celebrity_id',
      })

    return NextResponse.json({ success: true, data }, { status: 201 })
  } catch (error: any) {
    console.error('Error in POST /api/celebrities:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('user_celebrities')
      .select('*')
      .eq('is_approved', true)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching celebrities:', error)
      return NextResponse.json({ error: 'Failed to fetch celebrities' }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 200 })
  } catch (error: any) {
    console.error('Error in GET /api/celebrities:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

