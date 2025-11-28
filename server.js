const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: { origin: "*" }
});

// Middleware
app.use(express.json());
app.use(express.static('public')); // Serves the HTML file

// Store last received data
let lastData = {
    temp: 0, humid: 0, 
    rain_digital: 1, vib_digital: 0, 
    accel_x: 0, accel_y: 0, accel_z: 0,
    base_lat: 0, base_lng: 0
};

// --- API ROUTE: Receive Data from ESP32 ---
app.post('/api/data', (req, res) => {
    const data = req.body;
    console.log('📡 Data In:', data);

    // Save and Broadcast
    lastData = data;
    io.emit('sensor_update', data);

    res.status(200).send('OK');
});

// --- WEBSOCKET: New Client Connection ---
io.on('connection', (socket) => {
    console.log('New Client Connected');
    // Send immediately so dashboard isn't empty
    socket.emit('sensor_update', lastData);
});

// Start Server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
});