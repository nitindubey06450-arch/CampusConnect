import express from "express"
import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";

import {createServer} from "node:http";
import {Server} from "socket.io";
import mongoose from "mongoose";
import userRoutes from "./routes/userRouter.js";

import {connectToSocket} from "./controllers/socketManager.js";   // to coonect the webrtc toa express 
import cors from "cors";

const envPath = path.resolve(import.meta.dirname, "../.env");
if (fs.existsSync(envPath) && typeof process.loadEnvFile === "function") {
    process.loadEnvFile(envPath);
}

// Local VPN/WARP DNS proxies can expose loopback to Node's c-ares resolver, breaking SRV lookups.
if (dns.getServers().every((serverIp) => serverIp === "127.0.0.1" || serverIp === "::1")) {
    dns.setServers(["1.1.1.1", "8.8.8.8"]);
}

const app = express();         // to connect the express 
const server = createServer(app);   // to link the webRTC to a express 
const io = connectToSocket(server);    // to connect the WEBRTC 
const PORT = process.env.PORT ||8080;

app.use(cors());
app.use (express.json({limit : "40kb"}));
app.use(express.urlencoded({limit :"40kb" , extended : true }));   // check (used to parse the data ?)

const FALLBACK_STUN_SERVERS = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun.cloudflare.com:3478" },
];

app.use("/api/v1/user" , userRoutes);

app.get("/api/v1/turn", async (req, res) => {
    const meteredDomain = process.env.METERED_DOMAIN;
    const meteredApiKey = process.env.METERED_API_KEY;

    if (!meteredDomain || !meteredApiKey) {
        return res.json({ iceServers: FALLBACK_STUN_SERVERS, turnEnabled: false });
    }

    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        const response = await fetch(
            `https://${meteredDomain}/api/v1/turn/credentials?apiKey=${encodeURIComponent(meteredApiKey)}`,
            { signal: controller.signal }
        );
        clearTimeout(timer);

        if (!response.ok) {
            throw new Error(`Metered returned ${response.status}`);
        }

        const turnServers = await response.json();
        if (Array.isArray(turnServers) && turnServers.length > 0) {
            return res.json({
                iceServers: [...FALLBACK_STUN_SERVERS, ...turnServers],
                turnEnabled: true,
            });
        }
    } catch (e) {
        console.log("TURN credential fetch failed, falling back to STUN:", e.message);
    }

    return res.json({ iceServers: FALLBACK_STUN_SERVERS, turnEnabled: false });
});

app.get("/home" , (req,res) => {
    return res.json({"hello" : "world"});
})

if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI environment variable is not defined");
}

const connectionDB = await mongoose.connect(process.env.MONGO_URI);
console.log(`Connected to DB : ${connectionDB.connection.host}`);

server.listen( PORT , ()=> {
    console.log(`server is listening port ${PORT} `);
})
