const mongoose = require('mongoose');
const dns = require('dns');

// Override DNS servers to public DNS (Google / Cloudflare) to ensure SRV record resolution works across local routers / ISPs that block SRV queries
try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
    console.warn('Could not set custom DNS servers:', e.message);
}

let connectionPromise = null;

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (connectionPromise) {
        return connectionPromise;
    }

    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/groc-eva';

    connectionPromise = mongoose
        .connect(mongoUri, {
            serverSelectionTimeoutMS: 8000,
            socketTimeoutMS: 45000,
        })
        .then((conn) => {
            console.log(`MongoDB Connected: ${conn.connection.host}`);
            return conn;
        })
        .catch((error) => {
            connectionPromise = null;
            console.error(`Error: ${error.message}`);
            if (!process.env.VERCEL) {
                process.exit(1);
            }
            throw error;
        });

    return connectionPromise;
};
module.exports = connectDB;