import { execFile } from 'node:child_process'

export default function lessonToken() {
    return {
        name: 'lesson-token',
        apply: 'serve',
        configureServer(server) {
            server.middlewares.use('/__ch04/access-token', (request, response) => {
                const send = (status, body) => {
                    response.writeHead(status, {
                        'Content-Type': 'application/json; charset=utf-8',
                        'Cache-Control': 'no-store',
                    })
                    response.end(JSON.stringify(body))
                }

                if (request.method !== 'POST') {
                    response.setHeader('Allow', 'POST')
                    return send(405, { message: '請使用 POST。' })
                }

                const isLoopback = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(
                    request.socket.remoteAddress,
                )
                const origin = request.headers.origin ?? ''
                const isLocalOrigin = /^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(origin)
                if (!isLoopback || !isLocalOrigin || origin !== `http://${request.headers.host}`) {
                    return send(403, { message: '請從本機 Vite 頁面操作。' })
                }

                execFile(
                    process.execPath,
                    ['--env-file=.env', 'src/scripts/get-supabase-token.mjs'],
                    { cwd: server.config.root, timeout: 15_000 },
                    (error, stdout) => {
                        const token = stdout.trim()
                        if (error || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token)) {
                            return send(502, { message: '取不到 token。請檢查 .env，或在終端機執行登入指令查看錯誤。' })
                        }
                        send(200, { access_token: token })
                    },
                )
            })
        },
    }
}