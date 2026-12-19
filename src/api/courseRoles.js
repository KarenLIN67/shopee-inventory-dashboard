import { requestData } from './http.js'

export async function getCourseRole() {
    const { data } = await requestData('rpc/course_role')
    if (!['admin', 'seller'].includes(data)) throw new Error('無法讀取課程角色。')
    return data
}

export async function listCourseUsers() {
    const { data } = await requestData('rpc/course_users')
    if (!Array.isArray(data)) throw new Error('帳號列表格式有誤。')
    return data
}