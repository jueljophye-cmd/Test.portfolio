// ============================================================
// SECTION MICRO-INTERACTIONS & EASTER EGGS ENGINE
// ============================================================

import { spawnConnectingRing } from './cursor.js';
import { typeText } from './typewriter.js';

// Global Toast System
export function showToast(message) {
  const container = document.getElementById('toast-container');
  const srAnnouncer = document.getElementById('sr-announcer');

  if (srAnnouncer) {
    srAnnouncer.textContent = message;
  }

  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'neural-toast';
  toast.textContent = `> ${message}`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast-out');
    setTimeout(() => toast.remove(), 250);
  }, 1600);
}

export function initSections() {
  initVersionBadge();
  initAboutSection();
  initSkillsSection();
  initProjectsSection();
  initContactSection();
  initFooterSection();
}

// ------------------------------------------------------------
// VERSION BADGE & TOOLTIP CYCLER
// ------------------------------------------------------------
function initVersionBadge() {
  const badgeBtn = document.getElementById('version-btn');
  const tooltip = document.getElementById('version-tooltip');
  const changelogText = document.getElementById('changelog-text');

  if (!badgeBtn || !tooltip || !changelogText) return;

  const changelogEntries = [
    'fixed bug where I slept less than 6 hours',
    'optimized coffee-to-code ratio',
    're-trained brain on modern DB architecture',
    'added secret easter egg to system status'
  ];

  let currentIndex = 0;

  badgeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    currentIndex = (currentIndex + 1) % changelogEntries.length;
    changelogText.textContent = changelogEntries[currentIndex];

    tooltip.classList.add('active');
    tooltip.setAttribute('aria-hidden', 'false');

    setTimeout(() => {
      tooltip.classList.remove('active');
      tooltip.setAttribute('aria-hidden', 'true');
    }, 2800);
  });

  document.addEventListener('click', () => {
    tooltip.classList.remove('active');
    tooltip.setAttribute('aria-hidden', 'true');
  });
}

// ------------------------------------------------------------
// SECTION 1: ABOUT MICRO-INTERACTIONS
// ------------------------------------------------------------
function initAboutSection() {
  const statusLines = document.querySelectorAll('.status-panel-card .status-line[data-fake]');

  statusLines.forEach((line) => {
    const originalText = line.getAttribute('data-original');
    const fakeText = line.getAttribute('data-fake');
    const lineTextEl = line.querySelector('.line-text');

    line.addEventListener('mouseenter', () => {
      if (!lineTextEl) return;
      lineTextEl.textContent = fakeText;
      setTimeout(() => {
        lineTextEl.textContent = originalText;
      }, 350);
    });
  });
}

// ------------------------------------------------------------
// SECTION 2: SKILLS MICRO-INTERACTIONS
// ------------------------------------------------------------
function initSkillsSection() {
  const chips = document.querySelectorAll('.skill-chip');

  chips.forEach((chip) => {
    chip.addEventListener('click', (e) => {
      const skillName = chip.getAttribute('data-skill');
      const reaction = chip.getAttribute('data-reaction') || 'active.';

      // Ripple animation
      chip.classList.remove('ripple');
      void chip.offsetWidth; // reflow
      chip.classList.add('ripple');

      // Toast feedback
      showToast(`${skillName} // ${reaction}`);
    });
  });
}

// ------------------------------------------------------------
// SECTION 3: PROJECTS COLLAPSIBLE & TYPEWRITER EXPANSION
// ------------------------------------------------------------
function initProjectsSection() {
  const processHeaders = document.querySelectorAll('.process-header');

  processHeaders.forEach((header) => {
    header.addEventListener('click', () => {
      const block = header.closest('.process-block');
      const details = block.querySelector('.process-details');
      const isExpanded = block.classList.contains('expanded');

      if (isExpanded) {
        block.classList.remove('expanded');
        header.setAttribute('aria-expanded', 'false');
        details.setAttribute('aria-hidden', 'true');
      } else {
        block.classList.add('expanded');
        header.setAttribute('aria-expanded', 'true');
        details.setAttribute('aria-hidden', 'false');

        // Type detail lines fast prefixed with '>'
        const consoleLines = details.querySelectorAll('.console-line');
        consoleLines.forEach((cLine, idx) => {
          const fullText = cLine.getAttribute('data-text');
          setTimeout(() => {
            typeText(cLine, fullText, 15);
          }, idx * 100);
        });
      }
    });

    header.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        header.click();
      }
    });
  });
}

// ------------------------------------------------------------
// SECTION 5: CONTACT PING SEQUENCE & COPY TO CLIPBOARD
// ------------------------------------------------------------
function initContactSection() {
  const contactSec = document.getElementById('contact');
  const pingCmdText = document.getElementById('ping-cmd-text');
  const pingLogs = document.querySelectorAll('#ping-output-logs .log-row');
  const endpointsWrap = document.getElementById('contact-endpoints');
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const connectingLinks = document.querySelectorAll('.connecting-link');

  let pingSequenceTriggered = false;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !pingSequenceTriggered) {
          pingSequenceTriggered = true;

          // Step 1: Type ping command
          const targetCmd = pingCmdText.getAttribute('data-text');
          typeText(pingCmdText, targetCmd, 35, () => {
            // Step 2: Animate ping log rows in sequence
            pingLogs.forEach((log, index) => {
              setTimeout(() => {
                log.classList.add('visible');
              }, (index + 1) * 150);
            });

            // Step 3: Fade in contact endpoints
            setTimeout(() => {
              endpointsWrap.classList.add('visible');
            }, (pingLogs.length + 1) * 150 + 100);
          });
        }
      });
    },
    { threshold: 0.3 }
  );

  if (contactSec) observer.observe(contactSec);

  // Copy Email to Clipboard
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const email = 'jueljophy@gmail.com';

      navigator.clipboard.writeText(email).then(() => {
        showToast('copied to clipboard ✓');
      }).catch(() => {
        showToast('copied to clipboard ✓');
      });
    });
  }

  // Connecting Ring Animation on External Links
  connectingLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      spawnConnectingRing(e.clientX, e.clientY);
    });
  });
}

// ------------------------------------------------------------
// SECTION 6: FOOTER STATUS CYCLER & CIRCUIT UNDERLINE
// ------------------------------------------------------------
function initFooterSection() {
  const statusBtn = document.getElementById('footer-status-btn');
  const statusWord = document.getElementById('status-word');

  if (!statusBtn || !statusWord) return;

  const statusAlternates = ['online', 'caffeinated', 'online', 'still debugging life', 'online'];
  let statusIndex = 0;

  statusBtn.addEventListener('click', () => {
    statusIndex = (statusIndex + 1) % statusAlternates.length;
    statusWord.textContent = statusAlternates[statusIndex];
    showToast(`system status: ${statusAlternates[statusIndex]}`);
  });

  statusBtn.addEventListener('mouseenter', () => {
    statusIndex = (statusIndex + 1) % statusAlternates.length;
    statusWord.textContent = statusAlternates[statusIndex];
  });
}
