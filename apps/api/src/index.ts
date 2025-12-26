import dotenv from 'dotenv';
import { app } from './app';

dotenv.config();

// Start server - listen on all interfaces (0.0.0.0) to allow connections from mobile devices
const PORT = Number(process.env.PORT) || 3001;

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 API server running on http://localhost:${PORT}`);
    console.log(`📱 Access from mobile: http://YOUR_LOCAL_IP:${PORT}`);
    console.log(`   Find your IP: ipconfig getifaddr en0 (macOS)`);
  });
}
