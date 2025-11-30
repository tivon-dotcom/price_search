import { supabase } from '@/lib/supabase'

export async function adminLogin(username: string, password: string): Promise<boolean> {
  try {
    // 使用 Supabase 认证功能
    const { data, error } = await supabase.auth.signInWithPassword({
      email: `${username}@admin.local`,
      password: password
    })

    if (error) {
      // 如果认证失败，尝试检查管理员表
      const { data: adminData, error: adminError } = await supabase
        .from('admins')
        .select('*')
        .eq('username', username)
        .single()

      if (adminError || !adminData) {
        return false
      }

      // 这里应该使用密码哈希验证，简化处理
      if (adminData.password_hash === password) {
        return true
      }
    }

    return !!data.user
  } catch (error) {
    console.error('管理员登录失败:', error)
    return false
  }
}

export async function adminLogout(): Promise<void> {
  try {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  } catch (error) {
    console.error('管理员登出失败:', error)
    throw error
  }
}

export async function checkAuth(): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    return !!user
  } catch (error) {
    console.error('检查认证状态失败:', error)
    return false
  }
}