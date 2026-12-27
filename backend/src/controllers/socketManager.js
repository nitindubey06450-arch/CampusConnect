import { Server } from "socket.io";

let connections = {};
let messages = {};
let timeOnline = {};
let usernames = {};

const normalizeRoomKey = (path) => {
    const cleaned = String(path || "").replace(/^\/+|\/+$/g, "");
    return cleaned || "default";
};

export const connectToSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"],
        },
    });

    io.on("connection", (socket) => {
        console.log("SOMETHING CONNECTED:", socket.id);

        socket.on("join-call", (path, username) => {
            const roomKey = normalizeRoomKey(path);
            const displayName = String(username || "").trim() || "Guest";
            usernames[socket.id] = displayName;

            if (connections[roomKey] === undefined) {
                connections[roomKey] = [];
            }
            if (!connections[roomKey].includes(socket.id)) {
                connections[roomKey].push(socket.id);
            }

            timeOnline[socket.id] = new Date();

            const roomNames = {};
            for (const id of connections[roomKey]) {
                roomNames[id] = usernames[id] || "Guest";
            }

            for (let a = 0; a < connections[roomKey].length; a++) {
                io.to(connections[roomKey][a]).emit(
                    "user-joined",
                    socket.id,
                    connections[roomKey],
                    roomNames
                );
            }

            if (messages[roomKey] !== undefined) {
                for (let a = 0; a < messages[roomKey].length; ++a) {
                    io.to(socket.id).emit(
                        "chat-message",
                        messages[roomKey][a]["data"],
                        messages[roomKey][a]["sender"],
                        messages[roomKey][a]["socket-id-sender"]
                    );
                }
            }
        });

        socket.on("signal", (toId, message) => {
            io.to(toId).emit("signal", socket.id, message);
        });

        socket.on("chat-message", (data, sender) => {
            const [matchingRoom, found] = Object.entries(connections).reduce(
                ([room, isFound], [roomKey, roomValue]) => {
                    if (!isFound && roomValue.includes(socket.id)) {
                        return [roomKey, true];
                    }
                    return [room, isFound];
                },
                ["", false]
            );

            if (found === true) {
                if (messages[matchingRoom] === undefined) {
                    messages[matchingRoom] = [];
                }

                const cleanText = String(data || "").trim();
                const cleanSender = String(sender || usernames[socket.id] || "Guest").trim() || "Guest";
                if (!cleanText) return;

                messages[matchingRoom].push({
                    sender: cleanSender,
                    data: cleanText,
                    "socket-id-sender": socket.id,
                });
                console.log("message", matchingRoom, ":", cleanSender, cleanText);

                connections[matchingRoom].forEach((elem) => {
                    io.to(elem).emit("chat-message", cleanText, cleanSender, socket.id);
                });
            }
        });

        socket.on("disconnect", () => {
            delete timeOnline[socket.id];
            delete usernames[socket.id];

            for (const [k, v] of Object.entries(connections)) {
                if (v.includes(socket.id)) {
                    for (let a = 0; a < connections[k].length; ++a) {
                        if (connections[k][a] !== socket.id) {
                            io.to(connections[k][a]).emit("user-left", socket.id);
                        }
                    }

                    const index = connections[k].indexOf(socket.id);
                    if (index !== -1) {
                        connections[k].splice(index, 1);
                    }

                    if (connections[k].length === 0) {
                        delete connections[k];
                    }
                    break;
                }
            }
        });
    });

    return io;
};
