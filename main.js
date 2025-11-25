const { app, BrowserWindow } = require('electron');
const path = require('path');
const express = require('express');
const https = require('https'); // Changed to https
const { Server } = require('socket.io');
const os = require('os');
const selfsigned = require('selfsigned');

// --- Configuration ---
const PORT = 3000;

// --- Express & Socket.io Setup ---
const expressApp = express();

// Generate self-signed certificate
const attrs = [{ name: 'commonName', value: 'localhost' }];
const pems = selfsigned.generate(attrs, { days: 365 });

const server = https.createServer({
    key: pems.private,
    cert: pems.cert
}, expressApp);

const io = new Server(server);

// Serve static files from 'public' directory
expressApp.use(express.static(path.join(__dirname, 'public')));

// Signaling logic
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // Identify if client is sender or receiver based on handshake query or event
    // For simplicity, we'll just broadcast signals to everyone else (1-to-1 assumption)
    
    socket.on('signal', (data) => {
        // Broadcast signal to the other peer (sender -> receiver or receiver -> sender)
        socket.broadcast.emit('signal', data);
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

// Get local IP addresses to display to the user
function getLocalIPs() {
    const ips = [];
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                ips.push(iface.address);
            }
        }
    }
    return ips.length > 0 ? ips : ['localhost'];
}

// --- Electron Setup ---
let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 720,
        backgroundColor: '#000000', // Black for OBS
        autoHideMenuBar: true, // Hide menu bar
        // Note: Windows requires .ico for best results. Please convert public/icon.svg to public/icon.ico
        icon: path.join(__dirname, 'public', 'icon.ico'),
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false, // For simpler IPC/require in renderer if needed, though we use socket.io
            backgroundThrottling: false // Keep playing video when minimized/background (important for OBS)
        }
    });

    // Load the local receiver page
    mainWindow.loadFile('index.html');

    // Open DevTools (optional, for debugging)
    // mainWindow.webContents.openDevTools();
}

app.whenReady().then(() => {
    // Start the server
    server.listen(PORT, '0.0.0.0', () => {
        const ips = getLocalIPs();
        const urls = ips.map(ip => `https://${ip}:${PORT}/sender.html`);
        console.log(`Server running at:`);
        urls.forEach(url => console.log(url));
        console.log('Note: You will see a security warning in the browser. Click "Advanced" -> "Proceed" to continue.');
        
        createWindow();
        
        // Send the URL to the renderer window once it's ready
        mainWindow.webContents.on('did-finish-load', () => {
            mainWindow.webContents.send('server-url', urls.join('<br>'));
        });
    });

    app.on('activate', function () {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

// Ignore self-signed certificate errors in Electron
app.commandLine.appendSwitch('ignore-certificate-errors');

app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') app.quit();
});
