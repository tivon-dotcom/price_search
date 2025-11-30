部署说明（不含敏感信息）

概述
- 本项目为前端静态站点（Vite 构建），后端使用 Supabase，无需在目标服务器启动 Node 后端。
- 目标：将构建产物部署至 Nginx，替换当前站点。

本地构建
1. 在项目根目录执行：
   - node ./node_modules/vite/bin/vite.js build
2. 构建结果位于 `dist/`。

部署到服务器（Linux/Ubuntu，Nginx）
1. 将 `dist/` 目录打包：
   - tar -czf dist.tar.gz dist
2. 使用安全方式上传（推荐 SFTP/WinsCP 或 scp+ssh key）。示例（占位变量）：
   - scp -P <PORT> dist.tar.gz <USER>@<HOST>:/tmp/
3. 连接到服务器执行以下命令（占位变量需替换）：
   - sudo bash -c 'set -e
     if ! command -v nginx >/dev/null 2>&1; then apt-get update && apt-get install -y nginx; fi
     mkdir -p /var/www/price-query
     rm -rf /var/www/price-query/*
     tar -xzf /tmp/dist.tar.gz -C /var/www/price-query
     cp -f /etc/nginx/sites-available/price-query.conf /etc/nginx/sites-available/price-query.conf.bak 2>/dev/null || true
     cat >/etc/nginx/sites-available/price-query.conf <<CONF
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name _;
    root /var/www/price-query/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|svg|woff2?)$ {
        expires 7d;
        access_log off;
    }
}
CONF
     ln -sf /etc/nginx/sites-available/price-query.conf /etc/nginx/sites-enabled/price-query.conf
     rm -f /etc/nginx/sites-enabled/default
     nginx -t
     systemctl restart nginx
   '

Windows 用户（图形化）
- 使用 WinSCP：
  1) 新建会话（SFTP），主机名为 <HOST>，端口 <PORT>，用户名 <USER>。
  2) 上传 `dist/` 或 `dist.tar.gz` 到服务器 `/tmp/`。
  3) 使用 WinSCP 的“打开终端”或 PuTTY 登录后执行上面的 Nginx 配置命令。

注意
- 站点为前端静态文件，替换当前根站点将覆盖旧内容；建议先备份 `/etc/nginx/sites-available/` 与 `/var/www` 原有目录。
- 不要将任何实际的服务器凭据写入仓库；脚本与文档仅使用占位变量。

