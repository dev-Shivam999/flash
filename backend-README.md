# FlashGet Kids Backend - Express.js Server

A real-time Express.js backend server for FlashGet Kids child safety monitoring app. This server provides WebSocket communication, REST API endpoints, and real-time data sharing without requiring a database.

## 🚀 Features

### Real-time Communication
- **WebSocket Server**: Real-time bidirectional communication
- **No Database Required**: In-memory data storage for real-time sharing
- **Live Updates**: Instant data synchronization between Android app and web dashboard
- **Multi-client Support**: Multiple parents can monitor the same child

### API Endpoints
- **Child Management**: Profile, location, app usage tracking
- **Safety Features**: Emergency contacts, safety events, content filtering
- **Screen Mirroring**: WebRTC signaling for live screen sharing
- **Emergency Actions**: Remote emergency calls, messages, device locking

### Web Dashboard
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Real-time Monitoring**: Live updates without page refresh
- **Screen Mirroring**: View child's screen in real-time
- **Emergency Controls**: Quick emergency actions

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/flashget-kids/backend.git
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

   For development with auto-restart:
   ```bash
   npm run dev
   ```

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
PORT=3000
NODE_ENV=production
CORS_ORIGIN=*
```

### Server Configuration
The server runs on port 3000 by default. You can change this by setting the `PORT` environment variable.

## 📡 API Endpoints

### Child Management
- `GET /api/child/:childId/profile` - Get child profile
- `PUT /api/child/:childId/profile` - Update child profile
- `GET /api/child/:childId/location` - Get latest location
- `POST /api/child/:childId/location` - Update location

### App Usage
- `GET /api/child/:childId/app-usage` - Get app usage data
- `POST /api/child/:childId/app-usage` - Update app usage

### Safety Features
- `GET /api/child/:childId/safety-events` - Get safety events
- `POST /api/child/:childId/safety-events` - Create safety event
- `GET /api/child/:childId/emergency-contacts` - Get emergency contacts
- `POST /api/child/:childId/emergency-contacts` - Add emergency contact

### Screen Mirroring
- `POST /api/child/:childId/screen-mirroring/start` - Start screen mirroring
- `POST /api/child/:childId/screen-mirroring/stop` - Stop screen mirroring
- `GET /api/child/:childId/screen-mirroring/status` - Get mirroring status

### Emergency Actions
- `POST /api/child/:childId/emergency/call` - Initiate emergency call
- `POST /api/child/:childId/emergency/message` - Send emergency message
- `POST /api/child/:childId/emergency/lock-device` - Lock child's device

### System
- `GET /health` - Health check endpoint
- `GET /api/stats` - Server statistics

## 🔌 WebSocket Events

### Client to Server
- `register_child` - Register child device
- `register_parent` - Register parent dashboard
- `location_update` - Send location update
- `app_usage_update` - Send app usage update
- `safety_event` - Send safety event
- `webrtc_offer` - WebRTC offer for screen mirroring
- `webrtc_answer` - WebRTC answer
- `webrtc_ice_candidate` - ICE candidate
- `screen_frame` - Screen frame data
- `emergency_call` - Emergency call request
- `emergency_message` - Emergency message request

### Server to Client
- `child_status` - Child connection status
- `child_online` - Child came online
- `child_offline` - Child went offline
- `location_update` - Location data update
- `app_usage_update` - App usage update
- `safety_event` - Safety event notification
- `screen_mirroring_started` - Screen mirroring started
- `screen_mirroring_stopped` - Screen mirroring stopped
- `screen_frame` - Screen frame data
- `emergency_call` - Emergency call notification
- `emergency_message` - Emergency message notification

## 🌐 Web Dashboard

Access the web dashboard at: `http://localhost:3000`

### Features
- **Real-time Monitoring**: Live updates of child's activities
- **Screen Mirroring**: View child's screen without casting
- **Emergency Controls**: Quick emergency actions
- **Activity Feed**: Real-time activity log
- **Multi-child Support**: Monitor multiple children

## 🔒 Security Features

- **CORS Protection**: Configurable CORS settings
- **Input Validation**: Request data validation
- **Rate Limiting**: Prevent abuse (can be added)
- **Authentication**: JWT-based authentication (can be added)

## 📊 Real-time Data Storage

The server uses in-memory storage for real-time data sharing:

- **Children Map**: Active child devices and their data
- **Parents Map**: Connected parent dashboards
- **Locations Map**: Latest location data for each child
- **App Usage Map**: App usage history for each child
- **Safety Events Map**: Safety events for each child
- **Screen Mirroring Map**: Active screen mirroring sessions

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production
```bash
npm start
```

### Docker (Optional)
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 📱 Android App Integration

The Android app connects to this server using:

1. **Retrofit**: For REST API calls
2. **Socket.IO Client**: For WebSocket communication
3. **WebRTC**: For screen mirroring

### Connection Example
```kotlin
// WebSocket connection
val socket = IO.socket("http://localhost:3000")
socket.connect()

// Register child device
socket.emit("register_child", mapOf(
    "childId" to "child_001",
    "profile" to childProfile
))
```

## 🔧 Development

### Project Structure
```
├── server.js          # Main server file
├── package.json       # Dependencies and scripts
├── public/           # Static files
│   └── dashboard.html # Web dashboard
├── .env              # Environment variables
└── README.md         # This file
```

### Adding New Features
1. Add new API endpoints in `server.js`
2. Add WebSocket events for real-time updates
3. Update the web dashboard if needed
4. Test with the Android app

## 📈 Monitoring

### Health Check
```bash
curl http://localhost:3000/health
```

### Statistics
```bash
curl http://localhost:3000/api/stats
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**Note**: This server is designed for real-time child safety monitoring. Ensure compliance with local privacy laws and regulations when deploying.
