/**
 * PM2 Ecosystem Configuration — FTIK UNISMU Backend
 * 
 * Install PM2: npm install -g pm2
 * Start:       pm2 start ecosystem.config.js
 * Reload:      pm2 reload ftik-backend
 * Stop:        pm2 stop ftik-backend
 * Logs:        pm2 logs ftik-backend
 * Startup:     pm2 startup && pm2 save
 */
module.exports = {
  apps: [
    {
      name:            "ftik-backend",
      script:          "./dist/server.js",        // compiled JS
      instances:       1,
      exec_mode:       "fork",
      watch:           false,
      max_memory_restart: "512M",
      
      // Restart policy
      restart_delay:   3000,
      max_restarts:    10,
      min_uptime:      "30s",

      // Environment — production
      env_production: {
        NODE_ENV:    "production",
        PORT:        5000,
      },

      // Logging
      out_file:    "./logs/pm2-out.log",
      error_file:  "./logs/pm2-error.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      merge_logs:  true,

      // Graceful shutdown
      kill_timeout: 5000,
      listen_timeout: 10000,
    },
  ],
};
