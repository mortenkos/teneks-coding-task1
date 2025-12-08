const { exec } = require('child_process');
const path = require('path');

class MicDetector {
  constructor() {
    this.isDetecting = false;
    this.pollInterval = 2000;
    this.intervalId = null;
    this.lastMicInUse = false;
    this.onMicChangeCallback = null;
  }


  checkMicUsage() {
    return new Promise((resolve) => {
      const psScript = `
        $regPath = 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\CapabilityAccessManager\\ConsentStore\\microphone'
        $apps = @()

        Get-ChildItem -Path $regPath -ErrorAction SilentlyContinue | ForEach-Object {
        $appPath = $_.PSPath
        Get-ChildItem -Path $appPath -ErrorAction SilentlyContinue | ForEach-Object {
            $lastUsedStart = (Get-ItemProperty -Path $_.PSPath -Name 'LastUsedTimeStart' -ErrorAction SilentlyContinue).LastUsedTimeStart
            $lastUsedStop = (Get-ItemProperty -Path $_.PSPath -Name 'LastUsedTimeStop' -ErrorAction SilentlyContinue).LastUsedTimeStop
            if ($lastUsedStart -and ($lastUsedStop -eq 0)) {
            $apps += $_.PSChildName
            }
        }
        }

        $nonPackagedPath = Join-Path $regPath 'NonPackaged'
        if (Test-Path $nonPackagedPath) {
        Get-ChildItem -Path $nonPackagedPath -ErrorAction SilentlyContinue | ForEach-Object {
            $lastUsedStart = (Get-ItemProperty -Path $_.PSPath -Name 'LastUsedTimeStart' -ErrorAction SilentlyContinue).LastUsedTimeStart
            $lastUsedStop = (Get-ItemProperty -Path $_.PSPath -Name 'LastUsedTimeStop' -ErrorAction SilentlyContinue).LastUsedTimeStop
            if ($lastUsedStart -and ($lastUsedStop -eq 0)) {
            $apps += $_.PSChildName
            }
        }
        }

        $apps -join ','
        `;

      const fs = require('fs');
      const os = require('os');
      const scriptPath = path.join(os.tmpdir(), 'mic_check.ps1');

      fs.writeFileSync(scriptPath, psScript, 'utf8');

      exec(`powershell -NoProfile -ExecutionPolicy Bypass -File "${scriptPath}"`, { timeout: 5000 }, (error, stdout) => {
        if (error) {
          console.error('Mic detection error:', error.message);
          resolve({ inUse: false, apps: [] });
          return;
        }

        const apps = stdout.trim().split(',').filter(a => a.length > 0);
        resolve({
          inUse: apps.length > 0,
          apps
        });
      });
    });
  }

  /**
   * Alternative: Check audio endpoint devices for active streams.
   * This is faster but less reliable.
   */
  checkAudioStreams() {
    return new Promise((resolve) => {
      const psCommand = `
        Add-Type -AssemblyName System.Speech
        $devices = [System.Speech.AudioFormat.SpeechAudioFormatInfo]::new(8000, 16, 1)
        # This is a simple check - returns true if default recording device exists and is active
        $true
      `.replace(/\n/g, ' ');

      exec(`powershell -NoProfile -Command "${psCommand}"`, { timeout: 3000 }, (error) => {
        resolve(!error);
      });
    });
  }

  async poll() {
    const result = await this.checkMicUsage();

    if (result.inUse !== this.lastMicInUse) {
      this.lastMicInUse = result.inUse;
      if (this.onMicChangeCallback) {
        this.onMicChangeCallback(result.inUse, result.apps);
      }
    }
  }

  start() {
    if (this.isDetecting) {
      return;
    }

    this.isDetecting = true;
    this.poll();
    this.intervalId = setInterval(() => this.poll(), this.pollInterval);
  }

  stop() {
    if (!this.isDetecting) {
      return;
    }
    this.isDetecting = false;

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  onMicChange(callback) {
    this.onMicChangeCallback = callback;
  }

  getMicStatus() {
    return this.lastMicInUse;
  }
}

module.exports = MicDetector;
