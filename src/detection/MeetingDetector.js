const activeWin = require('active-win');

class MeetingDetector {
  constructor() {
    this.isDetecting = false;
    this.pollInterval = 1500;
    this.intervalId = null;
    this.inMeeting = false;
    this.consecutiveDetections = 0;
    this.consecutiveNonDetections = 0;
    this.currentPlatform = null;
    this.onStartCallback = null;
    this.onEndCallback = null;
    this.failureCount = 0;

    this.micActive = false;
    this.onMicStatusCallback = null;
    this.requireMicForMeeting = true; // Set to false to use app-only detection

    const BROWSER_PROCESSES = ['chrome.exe', 'msedge.exe', 'microsoft edge', 'firefox.exe', 'opera.exe', 'brave.exe'];
    this.rules = {
      zoom: {
        processNames: ['zoom.exe', 'cpthost.exe'],
        windowTitlePatterns: [
          /^Zoom Meeting$/i,
          /Zoom Meeting ID:/i,
          /Zoom \| participant/i,
          /zoom webinar/i
        ]
      },
      zoomBrowser: {
        processNames: BROWSER_PROCESSES,
        windowTitlePatterns: [
          /^[^|]+('s)? Zoom Meeting/i,
          /app\.zoom\.us\/wc\/join/i,
          /zoom workplace.*\| zoom/i
        ]
      },
      teams: {
        processNames: ['teams.exe', 'ms-teams.exe'],
        windowTitlePatterns: [
          /\| Microsoft Teams$/i,
          /meeting in progress/i,
          /call in progress/i,
          /^meeting -/i,
          /^call with/i,
          /\d+ participant/i,
          /presenting/i
        ]
      },
      teamsBrowser: {
        processNames: BROWSER_PROCESSES,
        windowTitlePatterns: [
          /teams\.microsoft\.com.*\| Microsoft Teams$/i,
          /\| Microsoft Teams.*\d+:\d+/i,
          /meeting \| Microsoft Teams/i,
          /call \| Microsoft Teams/i
        ]
      },
      googleMeet: {
        processNames: BROWSER_PROCESSES,
        windowTitlePatterns: [
          /^Meet - [a-z]{3}-[a-z]{4}-[a-z]{3}/i,  // "Meet - swv-yhgf-unb"
          /meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}/i,
          /\| Google Meet$/i,
          /^Meet -.*participant/i,
          /presenting to everyone/i
        ]
      }
    };
  }

  async detect() {
    try {
      const window = await activeWin();
      if (!window) {
        return { detected: false };
      }

      const processName = window.owner.name.toLowerCase();
      const windowTitle = window.title || '';

      for (const [platform, rule] of Object.entries(this.rules)) {
        const processMatch = rule.processNames.some(p =>
          processName.includes(p.toLowerCase().replace('.exe', ''))
        );

        if (!processMatch) {
          continue;
        }

        const titleMatch = rule.windowTitlePatterns.some(pattern =>
          pattern.test(windowTitle)
        );

        if (processMatch && titleMatch) {
          return {
            detected: true,
            platform,
            windowTitle,
            processName: window.owner.name
          };
        }
      }

      return { detected: false };
    } catch (error) {
      this.failureCount++;
      console.error(`Detection error (${this.failureCount} failures):`, error);

      if (this.failureCount > 10) {
        console.warn('Detection experiencing persistent errors. Check active-window compatibility.');
      }

      return { detected: false };
    }
  }

  async poll() {
    const result = await this.detect();
    const appDetected = result.detected;
    const meetingActive = this.isMeetingActive(appDetected);

    if (meetingActive) {
      this.consecutiveDetections++;
      this.consecutiveNonDetections = 0;
      this.failureCount = 0;

      if (this.consecutiveDetections >= 1 && !this.inMeeting) {
        this.inMeeting = true;
        this.currentPlatform = result.platform;
        const micInfo = this.requireMicForMeeting ? ' (mic active)' : '';
        console.log(`Meeting detected: ${result.platform} - "${result.windowTitle}"${micInfo}`);

        if (this.onStartCallback) {
          this.onStartCallback(result.platform);
        }
      }
    } else {
      this.consecutiveNonDetections++;

      if (this.inMeeting && this.consecutiveNonDetections >= 1) {
        console.log(`Meeting ended: ${this.currentPlatform}`);
        this.inMeeting = false;
        this.consecutiveDetections = 0;
        this.currentPlatform = null;

        if (this.onEndCallback) {
          this.onEndCallback();
        }
      }

      if (!this.inMeeting) {
        this.consecutiveDetections = 0;
      }
    }
  }

  start() {
    if (this.isDetecting) {
      console.log('Detection already running');
      return;
    }

    console.log('Starting meeting detection...');
    this.isDetecting = true;
    this.intervalId = setInterval(() => this.poll(), this.pollInterval);
    this.poll();
  }

  stop() {
    if (!this.isDetecting) {
      return;
    }

    console.log('Stopping meeting detection...');
    this.isDetecting = false;

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    this.inMeeting = false;
    this.consecutiveDetections = 0;
    this.consecutiveNonDetections = 0;
    this.currentPlatform = null;
  }

  onMeetingStart(callback) {
    this.onStartCallback = callback;
  }

  onMeetingEnd(callback) {
    this.onEndCallback = callback;
  }
  
  addPlatform(name, processNames, windowTitlePatterns) {
    this.rules[name] = { processNames, windowTitlePatterns };
    console.log(`Added detection rule for platform: ${name}`);
  }

  getState() {
    return {
      isDetecting: this.isDetecting,
      inMeeting: this.inMeeting,
      currentPlatform: this.currentPlatform,
      consecutiveDetections: this.consecutiveDetections,
      micActive: this.micActive,
      requireMicForMeeting: this.requireMicForMeeting
    };
  }

  setMicStatus(isActive) {
    this.micActive = isActive;
    if (this.onMicStatusCallback) {
      this.onMicStatusCallback(isActive);
    }
  }

  onMicStatusChange(callback) {
    this.onMicStatusCallback = callback;
  }

  setRequireMic(require) {
    this.requireMicForMeeting = require;
  }

  isMeetingActive(appDetected) {
    if (!appDetected) {
      return false;
    }
    if (!this.requireMicForMeeting) {
      return true;
    }
    return this.micActive;
  }
}

module.exports = MeetingDetector;
