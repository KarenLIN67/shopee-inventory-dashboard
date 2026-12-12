const {
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    SUPABASE_DEMO_EMAIL,
    SUPABASE_DEMO_PASSWORD,
} = process.env

if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY || !SUPABASE_DEMO_EMAIL || !SUPABASE_DEMO_PASSWORD) {
    throw new Error('請先填妥作品根目錄的 .env')
}

if (!SUPABASE_PUBLISHABLE_KEY.startsWith('sb_publishable_')) {
    throw new Error('SUPABASE_PUBLISHABLE_KEY 請填入 sb_publishable_ 開頭的公開金鑰')
}

const projectUrl = new URL(SUPABASE_URL)
if (projectUrl.protocol !== 'https:' || !projectUrl.hostname.endsWith('.supabase.co')) {
    throw new Error('請填入 Supabase Cloud 的 HTTPS Project URL')
}

const response = await fetch(new URL('/auth/v1/token?grant_type=password', projectUrl), {
    method: 'POST',
    headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        'Content-Type': 'application/json',
    },
    body: JSON.stringify({
        email: SUPABASE_DEMO_EMAIL,
        password: SUPABASE_DEMO_PASSWORD,
    }),
})

if (!response.ok) {
    throw new Error(`登入失敗（HTTP ${response.status}），請檢查練習帳號與公開金鑰`)
}

const { access_token: accessToken } = await response.json()
if (!accessToken) throw new Error('登入未回傳 access token')
console.log(accessToken)