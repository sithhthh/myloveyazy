/**
 * MY CRISIS - Love Page JavaScript
 * Version: 2.0.0
 * Description: Advanced timer, animations, and interactive features
 * Author: Luna
 * Date: 17.06.2026
 */

'use strict';

// ============================================================
// Configuration
// ============================================================
const CONFIG = {
  // Start date for the love timer (June 17, 2026)
  startDate: new Date(2026, 5, 17, 0, 0, 0),
  
  // Particle effects
  particleCount: 25,
  particleMinSize: 2,
  particleMaxSize: 6,
  particleMinDuration: 3,
  particleMaxDuration: 6,
  
  // Whisper messages
  whisperMessages: [
    'រាល់ព្រឹក ខ្ញុំនឹកអ្នកមុនព្រះអាទិត្យរះទៅទៀត។',
    'ប្រសិនបើពេលវេលាគឺជាសមុទ្រ ខ្ញុំចង់ហែលជាមួយអ្នករហូតដល់ចុងបំផុត។',
    'អ្នកជាហេតុផលដែលធ្វើឱ្យថ្ងៃធម្មតាក្លាយជាថ្ងៃពិសេស។',
    'បេះដូងខ្ញុំចេះតែស្គាល់ផ្លូវទៅរកអ្នក ទោះវេលាណាក៏ដោយ។',
    'ខ្ញុំមិនត្រូវការអ្វីច្រើនទេ គ្រាន់តែដៃអ្នកនៅជិតខ្ញុំគ្រប់ពេល។',
    'អ្នកគឺជាកំណាព្យដែលខ្ញុំចង់អានរាល់ថ្ងៃ មិនចេះធុញទ្រាន់។',
    'ក្នុងចំណោមមនុស្សរាប់លាននាក់ បេះដូងខ្ញុំរកឃើញតែអ្នក។'
  ],
  
  // Animation durations (ms)
  fadeOutDuration: 450,
  overlayAnimationDuration: 500,
  
  // Timer update interval (ms)
  timerInterval: 1000,
  
  // Auto-save interval for letter (ms) - 0 to disable
  autoSaveInterval: 0
};

// ============================================================
// State Management
// ============================================================
const state = {
  isMusicPlaying: false,
  whisperIndex: 0,
  timerIntervalId: null,
  isInitialized: false,
  isExiting: false,
  isLetterOpen: false,
  lastInteraction: Date.now()
};

// ============================================================
// DOM Element Cache
// ============================================================
const DOM = {};

/**
 * Cache all DOM elements for better performance
 */
function cacheDOM() {
  const ids = [
    // Timer elements
    'timerYears', 'timerMonths', 'timerDays', 
    'timerHours', 'timerMinutes', 'timerSeconds',
    
    // Card & Overlays
    'mainCard', 'exitOverlay', 'letterOverlay',
    
    // Buttons
    'exitBtn', 'btnBack', 'letterTrigger', 
    'letterClose', 'musicToggle', 'whisperTrigger',
    
    // Other
    'whisperNote', 'whisperText', 'bgMusic', 'particles'
  ];
  
  ids.forEach(id => {
    DOM[id] = document.getElementById(id);
  });
}

// ============================================================
// Utility Functions
// ============================================================

/**
 * Pad a number with leading zeros
 * @param {number} num - Number to pad
 * @param {number} length - Desired length
 * @returns {string} Padded string
 */
function pad(num, length = 2) {
  return String(num).padStart(length, '0');
}

/**
 * Get a random number between min and max
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Random number
 */
function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

/**
 * Get a random integer between min and max
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Random integer
 */
function randomInt(min, max) {
  return Math.floor(randomBetween(min, max + 1));
}

/**
 * Debounce a function call
 * @param {Function} fn - Function to debounce
 * @param {number} delay - Delay in ms
 * @returns {Function} Debounced function
 */
function debounce(fn, delay = 300) {
  let timeoutId;
  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), delay);
  };
}

/**
 * Throttle a function call
 * @param {Function} fn - Function to throttle
 * @param {number} limit - Limit in ms
 * @returns {Function} Throttled function
 */
function throttle(fn, limit = 300) {
  let inThrottle = false;
  return function(...args) {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => { inThrottle = false; }, limit);
    }
  };
}

// ============================================================
// Timer Functions
// ============================================================

/**
 * Calculate time difference between now and start date
 * @param {Date} startDate - The start date
 * @returns {Object} Time difference object
 */
function calculateTimeDifference(startDate) {
  const now = new Date();
  let diff = Math.max(0, now - startDate);
  
  // Calculate each unit
  const msPerSecond = 1000;
  const msPerMinute = msPerSecond * 60;
  const msPerHour = msPerMinute * 60;
  const msPerDay = msPerHour * 24;
  const msPerMonth = msPerDay * 30.44; // Average month length
  const msPerYear = msPerDay * 365.25; // Account for leap years
  
  const years = Math.floor(diff / msPerYear);
  diff -= years * msPerYear;
  
  const months = Math.floor(diff / msPerMonth);
  diff -= months * msPerMonth;
  
  const days = Math.floor(diff / msPerDay);
  diff -= days * msPerDay;
  
  const hours = Math.floor(diff / msPerHour);
  diff -= hours * msPerHour;
  
  const minutes = Math.floor(diff / msPerMinute);
  diff -= minutes * msPerMinute;
  
  const seconds = Math.floor(diff / msPerSecond);
  
  return { years, months, days, hours, minutes, seconds };
}

/**
 * Update the timer display
 */
function updateTimer() {
  const time = calculateTimeDifference(CONFIG.startDate);
  
  // Update each timer element if it exists
  if (DOM.timerYears) DOM.timerYears.textContent = pad(time.years);
  if (DOM.timerMonths) DOM.timerMonths.textContent = pad(time.months);
  if (DOM.timerDays) DOM.timerDays.textContent = pad(time.days);
  if (DOM.timerHours) DOM.timerHours.textContent = pad(time.hours);
  if (DOM.timerMinutes) DOM.timerMinutes.textContent = pad(time.minutes);
  if (DOM.timerSeconds) DOM.timerSeconds.textContent = pad(time.seconds);
  
  // Update document title with time
  updateDocumentTitle(time);
}

/**
 * Update the document title with the love timer
 * @param {Object} time - Time difference object
 */
function updateDocumentTitle(time) {
  const title = document.title.split(' | ')[0];
  document.title = `${title} | ${time.days}ថ្ងៃ ${time.hours}:${pad(time.minutes)}:${pad(time.seconds)} 💕`;
}

/**
 * Start the timer interval
 */
function startTimer() {
  // Update immediately
  updateTimer();
  
  // Set interval for updates
  state.timerIntervalId = setInterval(updateTimer, CONFIG.timerInterval);
}

/**
 * Stop the timer interval
 */
function stopTimer() {
  if (state.timerIntervalId) {
    clearInterval(state.timerIntervalId);
    state.timerIntervalId = null;
  }
}

// ============================================================
// Particle Effects
// ============================================================

/**
 * Create floating particles
 */
function createParticles() {
  if (!DOM.particles) return;
  
  // Clear existing particles
  DOM.particles.innerHTML = '';
  
  const fragment = document.createDocumentFragment();
  
  for (let i = 0; i < CONFIG.particleCount; i++) {
    const particle = document.createElement('div');
    particle.classList.add('particle');
    
    // Random position
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.top = `${Math.random() * 100}%`;
    
    // Random animation properties
    const duration = randomBetween(CONFIG.particleMinDuration, CONFIG.particleMaxDuration);
    particle.style.animationDelay = `${Math.random() * duration}s`;
    particle.style.animationDuration = `${duration}s`;
    
    // Random size
    const size = randomBetween(CONFIG.particleMinSize, CONFIG.particleMaxSize);
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    
    // Random opacity
    particle.style.opacity = randomBetween(0.1, 0.4);
    
    fragment.appendChild(particle);
  }
  
  DOM.particles.appendChild(fragment);
}

/**
 * Refresh particles periodically
 */
function refreshParticles() {
  createParticles();
  setInterval(createParticles, 15000); // Refresh every 15 seconds
}

// ============================================================
// Overlay Management
// ============================================================

/**
 * Show exit overlay with animation
 */
function showExitOverlay() {
  if (state.isExiting) return;
  state.isExiting = true;
  
  // Fade out main card
  DOM.mainCard.classList.add('fade-out');
  
  // Show overlay after animation
  setTimeout(() => {
    DOM.exitOverlay.classList.add('show');
    // Focus back button
    if (DOM.btnBack) {
      DOM.btnBack.focus();
    }
  }, CONFIG.fadeOutDuration);
  
  // Pause music when exiting
  if (state.isMusicPlaying) {
    pauseMusic();
  }
  
  // Update state
  state.lastInteraction = Date.now();
}

/**
 * Hide exit overlay with animation
 */
function hideExitOverlay() {
  if (!state.isExiting) return;
  state.isExiting = false;
  
  // Hide overlay
  DOM.exitOverlay.classList.remove('show');
  
  // Show main card
  DOM.mainCard.classList.remove('fade-out');
  
  // Focus exit button
  if (DOM.exitBtn) {
    DOM.exitBtn.focus();
  }
  
  // Resume music if it was playing
  if (state.isMusicPlaying) {
    playMusic();
  }
  
  // Update state
  state.lastInteraction = Date.now();
}

/**
 * Show letter overlay with animation
 */
function showLetterOverlay() {
  if (state.isLetterOpen) return;
  state.isLetterOpen = true;
  
  // Show overlay
  DOM.letterOverlay.classList.add('show');
  
  // Prevent body scroll
  document.body.style.overflow = 'hidden';
  
  // Focus close button
  if (DOM.letterClose) {
    DOM.letterClose.focus();
  }
  
  // Update state
  state.lastInteraction = Date.now();
}

/**
 * Hide letter overlay with animation
 */
function hideLetterOverlay() {
  if (!state.isLetterOpen) return;
  state.isLetterOpen = false;
  
  // Hide overlay
  DOM.letterOverlay.classList.remove('show');
  
  // Restore body scroll
  document.body.style.overflow = '';
  
  // Focus letter trigger button
  if (DOM.letterTrigger) {
    DOM.letterTrigger.focus();
  }
  
  // Update state
  state.lastInteraction = Date.now();
}

// ============================================================
// Whisper Functions
// ============================================================

/**
 * Toggle whisper message visibility
 */
function toggleWhisper() {
  if (!DOM.whisperNote || !DOM.whisperText) return;
  
  const isShown = DOM.whisperNote.classList.contains('show');
  
  if (isShown) {
    // Hide whisper
    DOM.whisperNote.classList.remove('show');
  } else {
    // Show whisper with next message
    DOM.whisperText.textContent = CONFIG.whisperMessages[
      state.whisperIndex % CONFIG.whisperMessages.length
    ];
    state.whisperIndex++;
    DOM.whisperNote.classList.add('show');
    
    // Auto-hide after 8 seconds
    clearTimeout(state.whisperTimeout);
    state.whisperTimeout = setTimeout(() => {
      DOM.whisperNote.classList.remove('show');
    }, 8000);
  }
  
  state.lastInteraction = Date.now();
}

// ============================================================
// Music Functions
// ============================================================

/**
 * Play background music
 */
function playMusic() {
  if (!DOM.bgMusic) return;
  
  DOM.bgMusic.play()
    .then(() => {
      state.isMusicPlaying = true;
      updateMusicButtonState();
    })
    .catch((err) => {
      console.warn('🎵 មិនអាចចាក់សម្លេងបានទេ សូមពិនិត្យតំណ MP3៖', err.message);
      state.isMusicPlaying = false;
      updateMusicButtonState();
    });
}

/**
 * Pause background music
 */
function pauseMusic() {
  if (!DOM.bgMusic) return;
  
  DOM.bgMusic.pause();
  state.isMusicPlaying = false;
  updateMusicButtonState();
}

/**
 * Toggle music play/pause
 */
function toggleMusic() {
  if (state.isMusicPlaying) {
    pauseMusic();
  } else {
    playMusic();
  }
  
  state.lastInteraction = Date.now();
}

/**
 * Update music button UI state
 */
function updateMusicButtonState() {
  if (!DOM.musicToggle) return;
  
  if (state.isMusicPlaying) {
    DOM.musicToggle.classList.add('playing');
    DOM.musicToggle.setAttribute('aria-pressed', 'true');
    DOM.musicToggle.setAttribute('aria-label', 'បិទសម្លេងតន្ត្រី');
    DOM.musicToggle.setAttribute('title', 'បិទតន្ត្រី');
  } else {
    DOM.musicToggle.classList.remove('playing');
    DOM.musicToggle.setAttribute('aria-pressed', 'false');
    DOM.musicToggle.setAttribute('aria-label', 'បើកសម្លេងតន្ត្រី');
    DOM.musicToggle.setAttribute('title', 'បើកតន្ត្រី');
  }
}

// ============================================================
// Keyboard Shortcuts
// ============================================================

/**
 * Handle keyboard events
 * @param {KeyboardEvent} e - Keyboard event
 */
function handleKeyboard(e) {
  // Ignore if user is typing in an input
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  
  switch (e.key) {
    case 'Escape':
      handleEscapeKey(e);
      break;
      
    case 'Enter':
      handleEnterKey(e);
      break;
      
    case 'm':
    case 'M':
      handleMusicKey(e);
      break;
      
    case 'l':
    case 'L':
      handleLetterKey(e);
      break;
      
    case 'w':
    case 'W':
      handleWhisperKey(e);
      break;
      
    default:
      break;
  }
}

/**
 * Handle Escape key press
 * @param {KeyboardEvent} e - Keyboard event
 */
function handleEscapeKey(e) {
  // Close letter overlay if open
  if (state.isLetterOpen) {
    hideLetterOverlay();
    e.preventDefault();
    return;
  }
  
  // Close exit overlay if open
  if (state.isExiting) {
    hideExitOverlay();
    e.preventDefault();
    return;
  }
  
  // Show exit overlay if nothing is open
  showExitOverlay();
  e.preventDefault();
}

/**
 * Handle Enter key press
 * @param {KeyboardEvent} e - Keyboard event
 */
function handleEnterKey(e) {
  // Confirm exit on enter
  if (state.isExiting) {
    hideExitOverlay();
    e.preventDefault();
  }
}

/**
 * Handle Music toggle key (M)
 * @param {KeyboardEvent} e - Keyboard event
 */
function handleMusicKey(e) {
  // Only toggle if no overlays are open
  if (!state.isLetterOpen && !state.isExiting) {
    toggleMusic();
    e.preventDefault();
  }
}

/**
 * Handle Letter toggle key (L)
 * @param {KeyboardEvent} e - Keyboard event
 */
function handleLetterKey(e) {
  // Toggle letter overlay
  if (!state.isExiting) {
    if (state.isLetterOpen) {
      hideLetterOverlay();
    } else {
      showLetterOverlay();
    }
    e.preventDefault();
  }
}

/**
 * Handle Whisper toggle key (W)
 * @param {KeyboardEvent} e - Keyboard event
 */
function handleWhisperKey(e) {
  // Only toggle if no overlays are open
  if (!state.isLetterOpen && !state.isExiting) {
    toggleWhisper();
    e.preventDefault();
  }
}

// ============================================================
// Touch & Gesture Support
// ============================================================

/**
 * Handle swipe gestures on mobile
 */
function setupTouchSupport() {
  let touchStartY = 0;
  let touchStartX = 0;
  
  document.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });
  
  document.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    
    // Swipe down to close letter
    if (state.isLetterOpen && deltaY > 100 && Math.abs(deltaX) < Math.abs(deltaY)) {
      hideLetterOverlay();
    }
  });
}

// ============================================================
// Visibility Change Handler
// ============================================================

/**
 * Handle page visibility changes
 */
function setupVisibilityHandler() {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      // Page is hidden - pause music to save resources
      if (state.isMusicPlaying && DOM.bgMusic) {
        DOM.bgMusic.pause();
      }
    } else {
      // Page is visible again - resume music
      if (state.isMusicPlaying && DOM.bgMusic) {
        DOM.bgMusic.play().catch(() => {
          state.isMusicPlaying = false;
          updateMusicButtonState();
        });
      }
    }
  });
}

// ============================================================
// Event Listeners Setup
// ============================================================

/**
 * Setup all event listeners
 */
function setupEventListeners() {
  // Exit button
  if (DOM.exitBtn) {
    DOM.exitBtn.addEventListener('click', showExitOverlay);
  }
  
  // Back button
  if (DOM.btnBack) {
    DOM.btnBack.addEventListener('click', hideExitOverlay);
  }
  
  // Exit overlay click outside
  if (DOM.exitOverlay) {
    DOM.exitOverlay.addEventListener('click', (e) => {
      if (e.target === DOM.exitOverlay) {
        hideExitOverlay();
      }
    });
  }
  
  // Letter open button
  if (DOM.letterTrigger) {
    DOM.letterTrigger.addEventListener('click', showLetterOverlay);
  }
  
  // Letter close button
  if (DOM.letterClose) {
    DOM.letterClose.addEventListener('click', hideLetterOverlay);
  }
  
  // Letter overlay click outside
  if (DOM.letterOverlay) {
    DOM.letterOverlay.addEventListener('click', (e) => {
      if (e.target === DOM.letterOverlay) {
        hideLetterOverlay();
      }
    });
  }
  
  // Music toggle button
  if (DOM.musicToggle) {
    DOM.musicToggle.addEventListener('click', toggleMusic);
  }
  
  // Whisper trigger button
  if (DOM.whisperTrigger) {
    DOM.whisperTrigger.addEventListener('click', toggleWhisper);
  }
  
  // Keyboard shortcuts
  document.addEventListener('keydown', handleKeyboard);
  
  // Music ended event (fallback for loop)
  if (DOM.bgMusic) {
    DOM.bgMusic.addEventListener('ended', () => {
      if (state.isMusicPlaying) {
        DOM.bgMusic.play().catch(() => {
          state.isMusicPlaying = false;
          updateMusicButtonState();
        });
      }
    });
    
    // Music load error
    DOM.bgMusic.addEventListener('error', () => {
      console.warn('🎵 មិនអាចផ្ទុកឯកសារតន្ត្រីបានទេ');
      state.isMusicPlaying = false;
      updateMusicButtonState();
    });
  }
  
  // Handle window resize for particles
  window.addEventListener('resize', debounce(() => {
    createParticles();
  }, 500));
}

// ============================================================
// Console Welcome Message
// ============================================================

/**
 * Display welcome message in console
 */
function displayConsoleWelcome() {
  const styles = [
    'color: #c45c78',
    'font-size: 20px',
    'font-weight: bold',
    'font-family: "Dancing Script", cursive',
    'padding: 10px 0'
  ].join(';');
  
  console.log('%c💕 សូមស្វាគមន៍មកកាន់ទំព័រស្រលាញ់ - 17.06.2026 💕', styles);
  console.log('%c⌨️ ផ្លូវកាត់ក្តារចុច៖', 'font-weight: bold; color: #7a5566;');
  console.log('  %cM%c - បើក/បិទតន្ត្រី', 'font-weight: bold;', '');
  console.log('  %cL%c - បើក/បិទសំបុត្រស្រលាញ់', 'font-weight: bold;', '');
  console.log('  %cW%c - បង្ហាញសារសម្ងាត់', 'font-weight: bold;', '');
  console.log('  %cESC%c - ចាកចេញ/បិទ', 'font-weight: bold;', '');
  console.log('%c💝 ស្រលាញ់គ្នាជារៀងរហូត 💝', styles);
}

// ============================================================
// Performance Monitoring
// ============================================================

/**
 * Track page performance
 */
function trackPerformance() {
  if ('performance' in window && 'getEntriesByType' in performance) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        const perfEntries = performance.getEntriesByType('navigation');
        if (perfEntries.length > 0) {
          const navTiming = perfEntries[0];
          console.log('📊 ដំណើរការទំព័រ៖', {
            'DOM Ready': `${navTiming.domContentLoadedEventEnd.toFixed(0)}ms`,
            'Page Load': `${navTiming.loadEventEnd.toFixed(0)}ms`
          });
        }
      }, 0);
    });
  }
}

// ============================================================
// Error Handling
// ============================================================

/**
 * Global error handler
 */
function setupErrorHandler() {
  window.addEventListener('error', (e) => {
    console.error('❌ កំហុស៖', e.message);
    // Prevent timer from stopping on error
    if (!state.timerIntervalId) {
      startTimer();
    }
  });
  
  window.addEventListener('unhandledrejection', (e) => {
    console.error('❌ កំហុស Promise៖', e.reason);
  });
}

// ============================================================
// Initialization
// ============================================================

/**
 * Initialize the application
 */
function init() {
  // Prevent double initialization
  if (state.isInitialized) return;
  
  // Cache DOM elements
  cacheDOM();
  
  // Start timer
  startTimer();
  
  // Create particle effects
  createParticles();
  refreshParticles();
  
  // Setup event listeners
  setupEventListeners();
  
  // Setup touch support
  setupTouchSupport();
  
  // Setup visibility handler
  setupVisibilityHandler();
  
  // Setup error handler
  setupErrorHandler();
  
  // Track performance
  trackPerformance();
  
  // Display console welcome
  displayConsoleWelcome();
  
  // Mark as initialized
  state.isInitialized = true;
  
  // Log success
  console.log('✅ ទំព័រស្រលាញ់បានចាប់ផ្តើមដំណើរការដោយជោគជ័យ');
}

// ============================================================
// Cleanup
// ============================================================

/**
 * Cleanup resources before page unload
 */
function cleanup() {
  // Stop timer
  stopTimer();
  
  // Pause music
  if (state.isMusicPlaying && DOM.bgMusic) {
    DOM.bgMusic.pause();
  }
  
  // Clear timeouts
  if (state.whisperTimeout) {
    clearTimeout(state.whisperTimeout);
  }
  
  // Remove event listeners
  document.removeEventListener('keydown', handleKeyboard);
  
  // Log cleanup
  console.log('👋 ទំព័រស្រលាញ់បានបិទ');
}

// ============================================================
// Startup
// ============================================================

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Cleanup on page unload
window.addEventListener('beforeunload', cleanup);

// Cleanup on page hide (mobile)
window.addEventListener('pagehide', cleanup);

// ============================================================
// Public API (for external use)
// ============================================================

// Expose public methods
window.MyCrisisLove = {
  showLetter: showLetterOverlay,
  hideLetter: hideLetterOverlay,
  toggleMusic: toggleMusic,
  showWhisper: toggleWhisper,
  getTimeDiff: calculateTimeDifference,
  getState: () => ({ ...state }),
  version: '2.0.0'
};

// ============================================================
// End of script
// ============================================================