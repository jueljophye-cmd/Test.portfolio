// ============================================================
// MAIN APPLICATION ENTRY POINT
// ============================================================

import './style.css';
import { initCursorEngine } from './cursor.js';
import { initSections } from './sections.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Custom Canvas Data Probe Cursor & Particle Trail
  initCursorEngine();

  // Initialize Section Micro-Interactions, Typewriter Engines & Easter Eggs
  initSections();

  console.log('%c[ JUEL JOPHY // NEURAL CONSOLE LOADED ]', 'color: #22d3ee; font-weight: bold;');
});
