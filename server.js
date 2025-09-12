const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// In-memory storage for real-time data (no database needed)
const realTimeData = {
    children: new Map(), // childId -> child data
    parents: new Map(),  // parentId -> parent data
    screenMirroring: new Map(), // childId -> mirroring session
    locations: new Map(), // childId -> location data
    appUsage: new Map(), // childId -> app usage data
    safetyEvents: new Map(), // childId -> safety events
    emergencyContacts: new Map() // childId -> emergency contacts
};

// Serve the web dashboard
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// REST API Endpoints
app.get('/api/child/:childId/profile', (req, res) => {
    const { childId } = req.params;
    const childData = realTimeData.children.get(childId);

    if (!childData) {
        return res.status(404).json({ error: 'Child not found' });
    }

    res.json(childData.profile);
});

app.put('/api/child/:childId/profile', (req, res) => {
    const { childId } = req.params;
    const profileData = req.body;

    if (!realTimeData.children.has(childId)) {
        realTimeData.children.set(childId, { profile: profileData, connected: false });
    } else {
        realTimeData.children.get(childId).profile = profileData;
    }

    // Broadcast profile update to connected parents
    io.to(`parent-${childId}`).emit('profile_updated', profileData);

    res.json(profileData);
});

app.get('/api/child/:childId/location', (req, res) => {
    const { childId } = req.params;
    const locationData = realTimeData.locations.get(childId);

    if (!locationData) {
        return res.status(404).json({ error: 'Location data not found' });
    }

    res.json(locationData);
});

app.post('/api/child/:childId/location', (req, res) => {
    const { childId } = req.params;
    const locationData = req.body;

    realTimeData.locations.set(childId, {
        ...locationData,
        timestamp: new Date().toISOString()
    });

    // Broadcast location update to parents
    io.to(`parent-${childId}`).emit('location_update', locationData);

    res.json(locationData);
});

app.get('/api/child/:childId/app-usage', (req, res) => {
    const { childId } = req.params;
    const appUsageData = realTimeData.appUsage.get(childId) || [];

    res.json(appUsageData);
});

app.post('/api/child/:childId/app-usage', (req, res) => {
    const { childId } = req.params;
    const usageData = req.body;

    if (!realTimeData.appUsage.has(childId)) {
        realTimeData.appUsage.set(childId, []);
    }

    const usageArray = realTimeData.appUsage.get(childId);
    usageArray.push({
        ...usageData,
        timestamp: new Date().toISOString()
    });

    // Keep only last 100 entries
    if (usageArray.length > 100) {
        usageArray.splice(0, usageArray.length - 100);
    }

    // Broadcast app usage update to parents
    io.to(`parent-${childId}`).emit('app_usage_update', usageData);

    res.json(usageData);
});

app.get('/api/child/:childId/safety-events', (req, res) => {
    const { childId } = req.params;
    const safetyEvents = realTimeData.safetyEvents.get(childId) || [];

    res.json(safetyEvents);
});

app.post('/api/child/:childId/safety-events', (req, res) => {
    const { childId } = req.params;
    const eventData = req.body;

    if (!realTimeData.safetyEvents.has(childId)) {
        realTimeData.safetyEvents.set(childId, []);
    }

    const eventsArray = realTimeData.safetyEvents.get(childId);
    eventsArray.push({
        ...eventData,
        timestamp: new Date().toISOString(),
        id: Date.now().toString()
    });

    // Keep only last 50 events
    if (eventsArray.length > 50) {
        eventsArray.splice(0, eventsArray.length - 50);
    }

    // Broadcast safety event to parents
    io.to(`parent-${childId}`).emit('safety_event', eventData);

    res.json(eventData);
});

app.get('/api/child/:childId/emergency-contacts', (req, res) => {
    const { childId } = req.params;
    const contacts = realTimeData.emergencyContacts.get(childId) || [];

    res.json(contacts);
});

app.post('/api/child/:childId/emergency-contacts', (req, res) => {
    const { childId } = req.params;
    const contactData = req.body;

    if (!realTimeData.emergencyContacts.has(childId)) {
        realTimeData.emergencyContacts.set(childId, []);
    }

    const contactsArray = realTimeData.emergencyContacts.get(childId);
    contactsArray.push({
        ...contactData,
        id: Date.now().toString()
    });

    res.json(contactData);
});

// Screen Mirroring API
app.post('/api/child/:childId/screen-mirroring/start', (req, res) => {
    const { childId } = req.params;
    const sessionId = `session_${Date.now()}`;

    const mirroringSession = {
        sessionId,
        childId,
        startTime: new Date().toISOString(),
        status: 'active',
        webSocketUrl: `wss://flashget-kids-webrtc.herokuapp.com/screen-mirroring/${sessionId}`
    };

    realTimeData.screenMirroring.set(childId, mirroringSession);

    // Notify parents that screen mirroring started
    io.to(`parent-${childId}`).emit('screen_mirroring_started', mirroringSession);

    res.json(mirroringSession);
});

app.post('/api/child/:childId/screen-mirroring/stop', (req, res) => {
    const { childId } = req.params;

    if (realTimeData.screenMirroring.has(childId)) {
        const session = realTimeData.screenMirroring.get(childId);
        session.status = 'stopped';
        session.endTime = new Date().toISOString();

        // Notify parents that screen mirroring stopped
        io.to(`parent-${childId}`).emit('screen_mirroring_stopped', session);

        realTimeData.screenMirroring.delete(childId);
    }

    res.json({ success: true });
});

app.get('/api/child/:childId/screen-mirroring/status', (req, res) => {
    const { childId } = req.params;
    const session = realTimeData.screenMirroring.get(childId);

    if (!session) {
        return res.json({ isActive: false });
    }

    res.json({
        isActive: session.status === 'active',
        sessionId: session.sessionId,
        startTime: session.startTime,
        duration: Date.now() - new Date(session.startTime).getTime()
    });
});

// Emergency API
app.post('/api/child/:childId/emergency/call', (req, res) => {
    const { childId } = req.params;

    // Broadcast emergency call to parents
    io.to(`parent-${childId}`).emit('emergency_call', {
        childId,
        timestamp: new Date().toISOString(),
        type: 'emergency_call'
    });

    res.json({ success: true, message: 'Emergency call initiated' });
});

app.post('/api/child/:childId/emergency/message', (req, res) => {
    const { childId } = req.params;
    const { message } = req.body;

    // Broadcast emergency message to parents
    io.to(`parent-${childId}`).emit('emergency_message', {
        childId,
        message,
        timestamp: new Date().toISOString(),
        type: 'emergency_message'
    });

    res.json({ success: true, message: 'Emergency message sent' });
});

app.post('/api/child/:childId/emergency/lock-device', (req, res) => {
    const { childId } = req.params;

    // Broadcast device lock command to child's device
    io.to(`child-${childId}`).emit('lock_device', {
        timestamp: new Date().toISOString(),
        type: 'lock_device'
    });

    res.json({ success: true, message: 'Device lock command sent' });
});

// WebSocket Connection Handling
io.on('connection', (socket) => {
    console.log('New connection:', socket.id);

    // Handle child device connections
    socket.on('register_child', (data) => {
        const { childId, profile } = data;

        socket.join(`child-${childId}`);
        realTimeData.children.set(childId, {
            profile: profile || { name: 'Unknown Child', age: 0 },
            connected: true,
            socketId: socket.id,
            lastSeen: new Date().toISOString()
        });

        console.log(`Child ${childId} connected`);

        // Notify parents that child is online
        io.to(`parent-${childId}`).emit('child_online', { childId, profile });
    });

    // Handle parent dashboard connections
    socket.on('register_parent', (data) => {
        const { childId, parentId } = data;

        socket.join(`parent-${childId}`);
        realTimeData.parents.set(parentId, {
            childId,
            connected: true,
            socketId: socket.id,
            lastSeen: new Date().toISOString()
        });

        console.log(`Parent ${parentId} connected for child ${childId}`);

        // Send current child status to parent
        const childData = realTimeData.children.get(childId);
        if (childData) {
            socket.emit('child_status', {
                childId,
                profile: childData.profile,
                connected: childData.connected,
                lastSeen: childData.lastSeen
            });
        }
    });

    // Handle location updates from child device
    socket.on('location_update', (data) => {
        const { childId, location } = data;

        realTimeData.locations.set(childId, {
            ...location,
            timestamp: new Date().toISOString()
        });

        // Broadcast to parents
        io.to(`parent-${childId}`).emit('location_update', location);
    });

    // Handle app usage updates from child device
    socket.on('app_usage_update', (data) => {
        const { childId, usage } = data;

        if (!realTimeData.appUsage.has(childId)) {
            realTimeData.appUsage.set(childId, []);
        }

        const usageArray = realTimeData.appUsage.get(childId);
        usageArray.push({
            ...usage,
            timestamp: new Date().toISOString()
        });

        // Keep only last 100 entries
        if (usageArray.length > 100) {
            usageArray.splice(0, usageArray.length - 100);
        }

        // Broadcast to parents
        io.to(`parent-${childId}`).emit('app_usage_update', usage);
    });

    // Handle safety events from child device
    socket.on('safety_event', (data) => {
        const { childId, event } = data;

        if (!realTimeData.safetyEvents.has(childId)) {
            realTimeData.safetyEvents.set(childId, []);
        }

        const eventsArray = realTimeData.safetyEvents.get(childId);
        eventsArray.push({
            ...event,
            timestamp: new Date().toISOString(),
            id: Date.now().toString()
        });

        // Keep only last 50 events
        if (eventsArray.length > 50) {
            eventsArray.splice(0, eventsArray.length - 50);
        }

        // Broadcast to parents
        io.to(`parent-${childId}`).emit('safety_event', event);
    });

    // Handle screen mirroring WebRTC signaling
    socket.on('webrtc_offer', (data) => {
        const { childId, offer } = data;

        // Forward offer to parents
        io.to(`parent-${childId}`).emit('webrtc_offer', { offer, childId });
    });

    socket.on('webrtc_answer', (data) => {
        const { childId, answer } = data;

        // Forward answer to child device
        io.to(`child-${childId}`).emit('webrtc_answer', { answer });
    });

    socket.on('webrtc_ice_candidate', (data) => {
        const { childId, candidate, target } = data; // target: 'child' or 'parent'

        if (target === 'parent') {
            io.to(`parent-${childId}`).emit('webrtc_ice_candidate', { candidate });
        } else {
            io.to(`child-${childId}`).emit('webrtc_ice_candidate', { candidate });
        }
    });

    // Handle screen frame data for mirroring
    socket.on('screen_frame', (data) => {
        const { childId, frameData } = data;

        // Forward screen frame to parents
        io.to(`parent-${childId}`).emit('screen_frame', { frameData });
    });

    // Handle emergency actions
    socket.on('emergency_call', (data) => {
        const { childId } = data;

        // Broadcast to parents
        io.to(`parent-${childId}`).emit('emergency_call', {
            childId,
            timestamp: new Date().toISOString()
        });
    });

    socket.on('emergency_message', (data) => {
        const { childId, message } = data;

        // Broadcast to parents
        io.to(`parent-${childId}`).emit('emergency_message', {
            childId,
            message,
            timestamp: new Date().toISOString()
        });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);

        // Find and update child/parent status
        for (const [childId, childData] of realTimeData.children) {
            if (childData.socketId === socket.id) {
                childData.connected = false;
                childData.lastSeen = new Date().toISOString();

                // Notify parents that child is offline
                io.to(`parent-${childId}`).emit('child_offline', { childId });
                break;
            }
        }

        for (const [parentId, parentData] of realTimeData.parents) {
            if (parentData.socketId === socket.id) {
                parentData.connected = false;
                parentData.lastSeen = new Date().toISOString();
                break;
            }
        }
    });
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        connectedChildren: Array.from(realTimeData.children.keys()).length,
        connectedParents: Array.from(realTimeData.parents.keys()).length,
        activeScreenMirroring: Array.from(realTimeData.screenMirroring.keys()).length
    });
});

// Get server statistics
app.get('/api/stats', (req, res) => {
    res.json({
        children: {
            total: realTimeData.children.size,
            connected: Array.from(realTimeData.children.values()).filter(c => c.connected).length
        },
        parents: {
            total: realTimeData.parents.size,
            connected: Array.from(realTimeData.parents.values()).filter(p => p.connected).length
        },
        screenMirroring: {
            active: realTimeData.screenMirroring.size,
            sessions: Array.from(realTimeData.screenMirroring.values())
        },
        data: {
            locations: realTimeData.locations.size,
            appUsage: Array.from(realTimeData.appUsage.values()).reduce((sum, arr) => sum + arr.length, 0),
            safetyEvents: Array.from(realTimeData.safetyEvents.values()).reduce((sum, arr) => sum + arr.length, 0)
        }
    });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`🚀 FlashGet Kids Server running on port ${PORT}`);
    console.log(`📱 Web Dashboard: http://localhost:${PORT}`);
    console.log(`🔌 WebSocket: ws://localhost:${PORT}`);
    console.log(`📊 Health Check: http://localhost:${PORT}/health`);
    console.log(`📈 Statistics: http://localhost:${PORT}/api/stats`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    server.close(() => {
        console.log('Process terminated');
    });
});

module.exports = { app, server, io, realTimeData };
