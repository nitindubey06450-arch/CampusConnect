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

app.use("/api/v1/user" , userRoutes);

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
