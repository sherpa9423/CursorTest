const getEnvValue = (key: 'NEXT_PUBLIC_SUPABASE_URL' | 'NEXT_PUBLIC_SUPABASE_ANON_KEY') => {
  const value = process.env[key]

  if (!value) {
    throw new Error(`${key} 환경변수가 설정되지 않았습니다.`)
  }

  return value
}

export const getSupabaseEnv = () => {
  return {
    url: getEnvValue('NEXT_PUBLIC_SUPABASE_URL'),
    anonKey: getEnvValue('NEXT_PUBLIC_SUPABASE_ANON_KEY'),
  }
}
