// PM2 ecosystem config — https://pm2.keymetrics.io/docs/usage/application-declaration/
//
// Usage:
//   npm run build          # build the Next.js app first
//   pm2 start ecosystem.config.js
//   pm2 save               # auto-start on reboot
//   pm2 startup            # generate startup script

module.exports = {
  apps: [
    {
      name: 'nyx',
      script: 'node_modules/.bin/next',
      args: 'start',
      cwd: './',

      // Load .env.local automatically
      env_file: '.env.local',

      // Restart policy
      autorestart: true,
      watch: false,
      max_restarts: 10,
      restart_delay: 2000,

      // Logging
      out_file: './logs/out.log',
      error_file: './logs/error.log',
      merge_logs: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss',

      // Port (must match nginx proxy_pass)
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
}
