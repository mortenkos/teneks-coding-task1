Floating Timer App - Product Requirements Document
Version: 1.0
Date: December 5, 2025
Platform: Electron (macOS & Windows)
Project Code: TASK 1

1. Product Overview
1.1 Purpose
A minimalist floating timer application that displays a persistent, always-on-top timer bar for tracking time durations. The app provides a simple start/stop interface for basic time tracking without recording capabilities.
1.2 Target Platforms

macOS: 10.13 (High Sierra) and above
Windows: Windows 10 and above


2. Core Features
2.1 Floating Bar Window

Position: Top of the screen (centered by default)
Behavior: Always on top of all windows
Size: Fixed dimensions (approximately 400px width × 60px height)
Draggable: Yes - user can reposition the bar anywhere on screen
Position Persistence: No - resets to default position on app restart
Resizable: No

2.2 Timer Functionality

Default State: Timer shows "0:00" when app launches
Format: MM:SS (minutes:seconds)
Behavior:

Starts counting from 0:00 when START button is clicked
Continues counting while active
Stops at current time when STOP button is clicked
Resets to 0:00 when app is closed



2.3 User Interface Elements
┌─────────────────────────────────────────────┐
│  TASK 1    ⏱ Recording   MM:SS   [START] ❌ │
└─────────────────────────────────────────────┘
Components:

App Name: "TASK 1" (left-aligned)
Status Indicator: Shows "Recording" with microphone icon when timer is active
Timer Display: MM:SS format (center)
START Button: Green/primary color, toggles to STOP when active
Close Button: X icon (right side) - exits application

2.4 Button States

START Button:

Idle State: Shows "START" text
Active State: Changes to "STOP" with red/danger color
Action on Click:

If idle → Start timer
If active → Stop timer (but keep app open)




Close Button (X):

Action: Completely exit the application
Behavior: Timer resets, no data saved




3. Technical Requirements
3.1 Technology Stack

Framework: Electron (latest stable version)
Frontend: HTML, CSS, JavaScript (or React/TypeScript if preferred)
Build Tools: electron-builder for packaging
Node.js: v16 or higher

3.2 Window Configuration
javascript{
  width: 400,
  height: 60,
  frame: false,              // Frameless window
  transparent: true,         // Or use dark background
  alwaysOnTop: true,         // Stay above all windows
  resizable: false,          // Fixed size
  movable: true,             // User can drag
  skipTaskbar: true,         // Optional: hide from taskbar
  webPreferences: {
    nodeIntegration: false,
    contextIsolation: true
  }
}
3.3 Timer Logic

Update Interval: 1 second (1000ms)
State Management:

isRunning: boolean
startTime: timestamp
elapsedSeconds: integer


Display Update: Real-time updates every second while running

3.4 Drag Functionality

Implement draggable region using -webkit-app-region: drag CSS
Ensure buttons are not draggable (-webkit-app-region: no-drag)


4. UI/UX Specifications
4.1 Visual Design
Color Scheme:

Background: Dark (similar to screenshot) - #1a1a2e or similar
Text: White/Light gray for high contrast
START Button: Green (#4CAF50) or blue (#2196F3)
STOP Button: Red (#f44336)
Close Button: Light red/gray

Typography:

Font: System default or modern sans-serif (Inter, SF Pro, Segoe UI)
Timer Display: Monospace font for consistent digit width
Font Sizes:

App name: 14px
Timer: 18-20px (bold)
Buttons: 12-14px



4.2 Layout
cssDisplay: flex
Padding: 12px 16px
Border-radius: 8-12px (rounded corners)
Box-shadow: 0 4px 8px rgba(0,0,0,0.3) (subtle shadow)
4.3 Animations (Optional)

Smooth button hover states
Recording indicator pulse/blink animation
Button color transitions (0.2s ease)


5. Technical Architecture
5.1 File Structure
floating-timer-app/
├── package.json
├── main.js                 # Electron main process
├── preload.js             # Preload script (if needed)
├── src/
│   ├── index.html         # Main window HTML
│   ├── styles.css         # Styling
│   └── renderer.js        # Timer logic & UI updates
├── assets/
│   └── icons/             # App icons
└── build/                 # Electron-builder config
5.2 Main Process (main.js)
Responsibilities:

Create frameless, always-on-top window
Handle window lifecycle
Handle close events
Platform-specific configurations

5.3 Renderer Process (renderer.js)
Responsibilities:

Timer state management
UI updates (every second)
Button click handlers
Start/stop logic

5.4 Key Functions
javascript// Timer Management
function startTimer()
function stopTimer()
function updateTimerDisplay()
function formatTime(seconds) // Convert to MM:SS

// UI Updates
function toggleButtonState()
function showRecordingIndicator()
function hideRecordingIndicator()

// Window Events
function handleDragStart()
function handleClose()

6. Platform-Specific Considerations
6.1 macOS

Window Controls: Custom close button (native controls hidden)
Transparency: Use vibrancy effect for modern look (optional)
Permissions: None required (no recording)
DMG Installer: For distribution

6.2 Windows

Window Controls: Custom close button (native controls hidden)
Snap Behavior: Disable window snapping
Taskbar: Can be hidden using skipTaskbar: true
NSIS Installer: For distribution


7. Development Phases
Phase 1: Core Setup (Day 1-2)

 Initialize Electron project
 Create frameless window with basic HTML
 Implement always-on-top functionality
 Add draggable region

Phase 2: Timer Logic (Day 2-3)

 Implement timer state management
 Add start/stop functionality
 Create MM:SS formatter
 Add display update loop

Phase 3: UI Implementation (Day 3-4)

 Style the floating bar
 Create button components
 Add recording indicator
 Implement button state changes

Phase 4: Polish & Testing (Day 4-5)

 Test on macOS
 Test on Windows
 Fix platform-specific issues
 Add hover states and animations
 Performance optimization

Phase 5: Build & Package (Day 5)

 Configure electron-builder
 Create app icons
 Build for macOS (DMG)
 Build for Windows (EXE)
 Test installers


8. Testing Requirements
8.1 Functional Testing

 Timer starts correctly and counts seconds
 Timer stops and maintains current value
 Timer resets on app close
 START/STOP button toggles properly
 Close button exits application
 Window is draggable
 Window stays on top of all apps

8.2 Cross-Platform Testing

 Test on macOS (multiple versions if possible)
 Test on Windows 10
 Test on Windows 11
 Verify UI consistency across platforms
 Test with multiple monitors
 Test with different screen resolutions

8.3 Performance Testing

 Timer accuracy (should not drift)
 CPU usage while idle (<1%)
 CPU usage while running (<2%)
 Memory footprint (<50MB)
 No memory leaks during long sessions


9. Future Enhancements (Not in Scope)

Session history/logging
Position persistence
Auto-start on system boot
System tray integration
Keyboard shortcuts
Multiple timers
Data export
Themes/customization
Actual recording functionality


10. Dependencies
10.1 Core Dependencies
json{
  "electron": "^latest",
  "electron-builder": "^latest"
}
10.2 Optional Dependencies

TypeScript (for type safety)
React (if component-based UI preferred)
Tailwind CSS (for rapid styling)


11. Build Configuration Example
package.json (excerpt)
json{
  "name": "floating-timer",
  "version": "1.0.0",
  "main": "main.js",
  "scripts": {
    "start": "electron .",
    "build:mac": "electron-builder --mac",
    "build:win": "electron-builder --win",
    "build:all": "electron-builder --mac --win"
  },
  "build": {
    "appId": "com.yourcompany.floatingtimer",
    "productName": "Floating Timer",
    "mac": {
      "category": "public.app-category.productivity",
      "target": ["dmg"]
    },
    "win": {
      "target": ["nsis"]
    }
  }
}

12. Success Criteria

✅ App launches and displays floating bar
✅ Timer starts and counts accurately
✅ Timer stops on button click
✅ App exits completely when closed
✅ Window is draggable
✅ Window stays on top of all applications
✅ Works on both macOS and Windows
✅ Builds create working installers


Appendix A: Quick Start Code Snippet
Basic Timer Logic
javascriptlet isRunning = false;
let startTime = null;
let elapsedSeconds = 0;
let timerInterval = null;

function startTimer() {
  if (!isRunning) {
    isRunning = true;
    startTime = Date.now() - (elapsedSeconds * 1000);
    timerInterval = setInterval(updateTimer, 1000);
    updateUI('running');
  }
}

function stopTimer() {
  if (isRunning) {
    isRunning = false;
    clearInterval(timerInterval);
    updateUI('stopped');
  }
}

function updateTimer() {
  elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
  displayTime(elapsedSeconds);
}

function displayTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  document.getElementById('timer').textContent = 
    `${minutes}:${secs.toString().padStart(2, '0')}`;
}

