import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://buyvhhqpjdabczwcjdat.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ1eXZoaHFwamRhYmN6d2NqZGF0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY3NjQ3NTUsImV4cCI6MjA5MjM0MDc1NX0.eM-a8NY7KhFosA17q9n1ZhOCmmoTZ_nObNPQceTrH_U')

async function test() {
  const { data, error } = await supabase.from('users').select('*')
  console.log('Users Data length:', data ? data.length : 0)
  console.log('Users Data:', data)
  console.log('Users Error:', error)
}
test()
