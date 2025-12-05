(() => {
  const timerEl = document.getElementById('timer');
  const startStopBtn = document.getElementById('startStopBtn');
  const actionLabel = startStopBtn.querySelector('.action-label');
  const actionDot = startStopBtn.querySelector('.action-dot');
  const statusText = document.querySelector('.status-text');
  const closeBtn = document.getElementById('closeBtn');

  let isRunning = false;
  let startTime = 0;
  let elapsedSeconds = 0;
  let intervalId = null;

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderTimer = () => {
    timerEl.textContent = formatTime(elapsedSeconds);
  };

  const tick = () => {
    elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
    renderTimer();
  };

  const setRunningUI = (running) => {
    startStopBtn.classList.toggle('running', running);
    actionLabel.textContent = running ? 'Stop' : 'Start';
    statusText.textContent = running ? 'Recording' : 'Idle';
    statusText.style.color = running ? '#d1d5db' : '#9ca3af';
    actionDot.style.background = '#fff';
    actionDot.style.boxShadow = running
      ? '0 0 0 4px rgba(255, 255, 255, 0.2)'
      : '0 0 0 4px rgba(255, 255, 255, 0.15)';
  };

  const startTimer = () => {
    if (isRunning) return;
    isRunning = true;
    startTime = Date.now() - elapsedSeconds * 1000;
    intervalId = setInterval(tick, 1000);
    tick();
    setRunningUI(true);
  };

  const stopTimer = () => {
    if (!isRunning) return;
    isRunning = false;
    clearInterval(intervalId);
    intervalId = null;
    setRunningUI(false);
  };

  startStopBtn.addEventListener('click', () => {
    if (isRunning) {
      stopTimer();
    } else {
      startTimer();
    }
  });

  closeBtn.addEventListener('click', () => {
    if (window.electronAPI?.closeApp) {
      window.electronAPI.closeApp();
    } else {
      window.close();
    }
  });

  renderTimer();
  setRunningUI(false);
})();
