-- 产品表读取策略（允许匿名用户查询）
CREATE POLICY "Allow anonymous read access" ON products
    FOR SELECT USING (true);

-- 产品表写入策略（仅允许认证用户）
CREATE POLICY "Allow authenticated write access" ON products
    FOR ALL USING (auth.role() = 'authenticated');

-- 管理员表策略（仅允许认证用户）
CREATE POLICY "Allow authenticated admin access" ON admins
    FOR ALL USING (auth.role() = 'authenticated');