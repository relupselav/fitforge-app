import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://vjosbfvulxlvcwzimwcy.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZqb3NiZnZ1bHhsdmN3emltd2N5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg1Njc2MDAsImV4cCI6MjA2NDE0MzYwMH0.xdRz0-WtJuqvZk0FS5OF4g7gkh5uBq_-b9Q9jEAiP9Q'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)