export const DRUMKIT_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity="0.4" />
    </filter>
  </defs>

  <!-- Drum Carpet -->
  <rect x="5" y="10" width="90" height="85" rx="4" fill="#111" stroke="#333" stroke-width="2" />
  
  <!-- Hardware lines (sleek silver) -->
  <path d="M 15 70 L 25 85 M 15 70 L 5 80 M 15 70 L 15 50" stroke="#888" stroke-width="2.5" stroke-linecap="round" />
  <path d="M 85 35 L 95 50 M 85 35 L 75 50 M 85 35 L 85 20" stroke="#888" stroke-width="2.5" stroke-linecap="round" />

  <!-- Kick Drum -->
  <g filter="url(#shadow)">
    <rect x="35" y="60" width="30" height="28" rx="2" fill="#222" stroke="#555" stroke-width="2" />
    <rect x="35" y="62" width="30" height="2" fill="#e74c3c" />
    <rect x="35" y="84" width="30" height="2" fill="#e74c3c" />
  </g>

  <!-- Floor Tom -->
  <g filter="url(#shadow)" transform="translate(72, 65)">
    <circle cx="0" cy="0" r="14" fill="#222" stroke="#555" stroke-width="2" />
    <circle cx="0" cy="0" r="11" fill="#1a1a1a" />
    <!-- Red Accent -->
    <circle cx="0" cy="0" r="12" fill="none" stroke="#e74c3c" stroke-width="1.5" stroke-dasharray="4 2" />
  </g>

  <!-- Rack Tom 1 -->
  <g filter="url(#shadow)" transform="translate(40, 42)">
    <circle cx="0" cy="0" r="11" fill="#222" stroke="#555" stroke-width="2" />
    <circle cx="0" cy="0" r="8" fill="#1a1a1a" />
    <circle cx="0" cy="0" r="9" fill="none" stroke="#e74c3c" stroke-width="1.5" stroke-dasharray="3 2" />
  </g>

  <!-- Rack Tom 2 -->
  <g filter="url(#shadow)" transform="translate(60, 42)">
    <circle cx="0" cy="0" r="11" fill="#222" stroke="#555" stroke-width="2" />
    <circle cx="0" cy="0" r="8" fill="#1a1a1a" />
    <circle cx="0" cy="0" r="9" fill="none" stroke="#e74c3c" stroke-width="1.5" stroke-dasharray="3 2" />
  </g>

  <!-- Snare Drum -->
  <g filter="url(#shadow)" transform="translate(25, 58)">
    <circle cx="0" cy="0" r="12" fill="#ddd" stroke="#888" stroke-width="2" />
    <circle cx="0" cy="0" r="9" fill="#f5f5f5" />
    <circle cx="0" cy="0" r="2" fill="#222" />
  </g>

  <!-- Hi-Hat (Sleek silver rings) -->
  <g filter="url(#shadow)" transform="translate(15, 70)">
    <circle cx="0" cy="0" r="11" fill="#2a2a2a" stroke="#aaa" stroke-width="1.5" />
    <circle cx="0" cy="0" r="8" fill="none" stroke="#aaa" stroke-width="1" />
    <circle cx="0" cy="0" r="4" fill="#e74c3c" />
  </g>

  <!-- Crash Cymbal -->
  <g filter="url(#shadow)" transform="translate(20, 28)">
    <circle cx="0" cy="0" r="15" fill="#2a2a2a" stroke="#aaa" stroke-width="1.5" />
    <circle cx="0" cy="0" r="11" fill="none" stroke="#aaa" stroke-width="1" />
    <circle cx="0" cy="0" r="7" fill="none" stroke="#aaa" stroke-width="1" />
    <circle cx="0" cy="0" r="4" fill="#3498db" />
  </g>

  <!-- Ride Cymbal -->
  <g filter="url(#shadow)" transform="translate(85, 35)">
    <circle cx="0" cy="0" r="17" fill="#2a2a2a" stroke="#aaa" stroke-width="1.5" />
    <circle cx="0" cy="0" r="13" fill="none" stroke="#aaa" stroke-width="1" />
    <circle cx="0" cy="0" r="9" fill="none" stroke="#aaa" stroke-width="1" />
    <circle cx="0" cy="0" r="4" fill="#3498db" />
  </g>

  <!-- Drum Throne -->
  <g filter="url(#shadow)" transform="translate(50, 90)">
    <circle cx="0" cy="0" r="9" fill="#222" stroke="#555" stroke-width="2" />
    <circle cx="0" cy="0" r="7" fill="#111" />
  </g>
</svg>`;

export const MONITOR_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity="0.4" />
    </filter>
  </defs>

  <g filter="url(#shadow)">
    <!-- Wedge Base -->
    <path d="M 10 85 L 90 85 L 75 15 L 25 15 Z" fill="#222" stroke="#555" stroke-width="2" stroke-linejoin="round" />
    <!-- Speaker Grill Area -->
    <path d="M 20 75 L 80 75 L 68 25 L 32 25 Z" fill="#111" />
    <!-- Grill texture lines -->
    <line x1="25" y1="35" x2="75" y2="35" stroke="#222" stroke-width="2" />
    <line x1="23" y1="45" x2="77" y2="45" stroke="#222" stroke-width="2" />
    <line x1="21" y1="55" x2="79" y2="55" stroke="#222" stroke-width="2" />
    <line x1="19" y1="65" x2="81" y2="65" stroke="#222" stroke-width="2" />
    
    <!-- Accent line matching mixer -->
    <rect x="40" y="80" width="20" height="3" fill="#e74c3c" rx="1.5" />
  </g>
</svg>`;

export const MIC_STAND_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity="0.4" />
    </filter>
  </defs>

  <g filter="url(#shadow)">
    <!-- Tripod Base -->
    <path d="M 50 85 L 25 100 M 50 85 L 75 100 M 50 85 L 50 70" stroke="#555" stroke-width="4" stroke-linecap="round" />
    
    <!-- Vertical Pole -->
    <line x1="50" y1="85" x2="50" y2="35" stroke="#888" stroke-width="5" stroke-linecap="round" />
    <circle cx="50" cy="55" r="4" fill="#3498db" /> <!-- Colored Adjustment knob -->
    
    <!-- Boom Arm -->
    <line x1="25" y1="60" x2="70" y2="15" stroke="#888" stroke-width="4" stroke-linecap="round" />
    <circle cx="50" cy="35" r="5" fill="#e74c3c" /> <!-- Colored Pivot joint -->
    
    <!-- Mic Clip -->
    <rect x="68" y="10" width="8" height="12" rx="2" fill="#222" transform="rotate(45 72 16)" />
    
    <!-- Microphone -->
    <g transform="rotate(45 80 8)">
      <rect x="76" y="5" width="8" height="18" rx="4" fill="#111" stroke="#555" stroke-width="1.5" />
      <!-- Mic Grill -->
      <path d="M 76 10 C 76 5, 84 5, 84 10 V 14 H 76 Z" fill="#ccc" />
      <line x1="76" y1="12" x2="84" y2="12" stroke="#555" stroke-width="1" />
    </g>
  </g>
</svg>`;

export const STAND_BOOM_SVG = MIC_STAND_SVG;

export const AMP_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity="0.4" />
    </filter>
  </defs>

  <g filter="url(#shadow)">
    <!-- Cab Frame -->
    <rect x="15" y="10" width="70" height="80" rx="4" fill="#222" stroke="#555" stroke-width="2" />
    <!-- Grill Cloth -->
    <rect x="20" y="30" width="60" height="55" rx="2" fill="#111" />
    <!-- Grill Texture -->
    <line x1="20" y1="40" x2="80" y2="40" stroke="#1a1a1a" stroke-width="2" />
    <line x1="20" y1="50" x2="80" y2="50" stroke="#1a1a1a" stroke-width="2" />
    <line x1="20" y1="60" x2="80" y2="60" stroke="#1a1a1a" stroke-width="2" />
    <line x1="20" y1="70" x2="80" y2="70" stroke="#1a1a1a" stroke-width="2" />
    <line x1="20" y1="80" x2="80" y2="80" stroke="#1a1a1a" stroke-width="2" />
    <!-- Control Panel -->
    <rect x="20" y="15" width="60" height="12" fill="#1a1a1a" rx="2" />
    <!-- Knobs -->
    <circle cx="25" cy="21" r="2.5" fill="#e74c3c" />
    <circle cx="33" cy="21" r="2.5" fill="#3498db" />
    <circle cx="41" cy="21" r="2.5" fill="#2ecc71" />
    <circle cx="49" cy="21" r="2.5" fill="#95a5a6" />
    <circle cx="57" cy="21" r="2.5" fill="#95a5a6" />
    <circle cx="65" cy="21" r="2.5" fill="#95a5a6" />
    <circle cx="73" cy="21" r="2.5" fill="#f1c40f" />
    <!-- Handle -->
    <path d="M 40 10 C 40 5, 60 5, 60 10" fill="none" stroke="#555" stroke-width="4" stroke-linecap="round" />
    <!-- Brand Logo Accent -->
    <rect x="42" y="35" width="16" height="4" rx="1" fill="#fff" />
  </g>
</svg>`;

export const KEYBOARD_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity="0.4" />
    </filter>
  </defs>

  <g filter="url(#shadow)">
    <!-- X-Stand -->
    <line x1="20" y1="10" x2="80" y2="90" stroke="#444" stroke-width="6" stroke-linecap="round" />
    <line x1="80" y1="10" x2="20" y2="90" stroke="#444" stroke-width="6" stroke-linecap="round" />
    <circle cx="50" cy="50" r="5" fill="#e74c3c" />
    
    <!-- Keyboard Body -->
    <rect x="5" y="30" width="90" height="40" rx="4" fill="#222" stroke="#555" stroke-width="2" />
    <!-- Control Panel Area -->
    <rect x="10" y="33" width="80" height="15" fill="#111" rx="2" />
    
    <!-- Screen -->
    <rect x="40" y="35" width="20" height="10" fill="#3498db" rx="1" />
    
    <!-- Pitch / Mod Wheels -->
    <rect x="12" y="35" width="4" height="10" fill="#2ecc71" rx="1" />
    <rect x="18" y="35" width="4" height="10" fill="#2ecc71" rx="1" />
    
    <!-- Knobs matching mixer -->
    <circle cx="28" cy="40" r="2.5" fill="#e74c3c" />
    <circle cx="34" cy="40" r="2.5" fill="#f1c40f" />
    <circle cx="70" cy="40" r="2.5" fill="#95a5a6" />
    <circle cx="76" cy="40" r="2.5" fill="#95a5a6" />
    <circle cx="82" cy="40" r="2.5" fill="#95a5a6" />

    <!-- Keys Area -->
    <rect x="10" y="52" width="80" height="15" fill="#fff" rx="1" />
    <!-- Keys Lines (Octaves) -->
    <path d="M 15 52 V 67 M 20 52 V 67 M 25 52 V 67 M 30 52 V 67 M 35 52 V 67 M 40 52 V 67 M 45 52 V 67 M 50 52 V 67 M 55 52 V 67 M 60 52 V 67 M 65 52 V 67 M 70 52 V 67 M 75 52 V 67 M 80 52 V 67 M 85 52 V 67" stroke="#ccc" stroke-width="1" />
    <!-- Black Keys -->
    <path d="M 13.5 52 V 60 M 18.5 52 V 60 M 28.5 52 V 60 M 33.5 52 V 60 M 38.5 52 V 60 M 53.5 52 V 60 M 58.5 52 V 60 M 68.5 52 V 60 M 73.5 52 V 60 M 78.5 52 V 60" stroke="#222" stroke-width="2.5" />
  </g>
</svg>`;

export const GUITAR_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity="0.4" />
    </filter>
  </defs>

  <g filter="url(#shadow)">
    <!-- Stand -->
    <path d="M 35 90 L 65 90 M 50 90 L 50 70" stroke="#444" stroke-width="4" stroke-linecap="round" />
    <path d="M 40 70 L 60 70 M 40 70 L 40 60 M 60 70 L 60 60" stroke="#444" stroke-width="3" fill="none" />
    
    <!-- Headstock -->
    <path d="M 46 15 L 44 5 L 50 2 L 54 15 Z" fill="#222" stroke="#555" stroke-width="1.5" />
    <circle cx="43" cy="6" r="1.5" fill="#3498db" />
    <circle cx="44" cy="10" r="1.5" fill="#3498db" />
    <circle cx="45" cy="14" r="1.5" fill="#3498db" />
    
    <!-- Neck -->
    <rect x="46" y="15" width="8" height="35" fill="#1a1a1a" stroke="#555" stroke-width="1.5" />
    <!-- Frets -->
    <path d="M 46 20 H 54 M 46 25 H 54 M 46 30 H 54 M 46 35 H 54 M 46 40 H 54 M 46 45 H 54" stroke="#555" stroke-width="1" />
    
    <!-- Body -->
    <path d="M 42 50 C 25 50, 15 70, 30 85 C 35 90, 65 90, 70 85 C 85 70, 75 50, 58 50 Z" fill="#222" stroke="#555" stroke-width="2" />
    <!-- Pickguard -->
    <path d="M 50 55 C 60 55, 65 70, 50 80 Z" fill="#111" stroke="#333" stroke-width="1" />
    
    <!-- Pickups -->
    <rect x="45" y="62" width="10" height="4" fill="#3498db" rx="1" />
    <rect x="45" y="70" width="10" height="4" fill="#3498db" rx="1" />
    <!-- Bridge -->
    <rect x="43" y="78" width="14" height="4" fill="#888" rx="1" />
    <!-- Knobs matching mixer -->
    <circle cx="58" cy="72" r="2.5" fill="#e74c3c" />
    <circle cx="62" cy="76" r="2.5" fill="#f1c40f" />
  </g>
</svg>`;

export const BASS_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity="0.4" />
    </filter>
  </defs>

  <g filter="url(#shadow)">
    <!-- Stand -->
    <path d="M 35 95 L 65 95 M 50 95 L 50 75" stroke="#444" stroke-width="4" stroke-linecap="round" />
    <path d="M 40 75 L 60 75 M 40 75 L 40 65 M 60 75 L 60 65" stroke="#444" stroke-width="3" fill="none" />

    <!-- Headstock -->
    <rect x="46" y="2" width="8" height="12" fill="#222" rx="2" stroke="#555" stroke-width="1.5" />
    <circle cx="43" cy="5" r="1.5" fill="#2ecc71" />
    <circle cx="43" cy="10" r="1.5" fill="#2ecc71" />
    <circle cx="57" cy="5" r="1.5" fill="#2ecc71" />
    <circle cx="57" cy="10" r="1.5" fill="#2ecc71" />

    <!-- Neck -->
    <rect x="46" y="14" width="8" height="40" fill="#1a1a1a" stroke="#555" stroke-width="1.5" />
    
    <!-- Body -->
    <path d="M 42 54 C 20 54, 15 80, 35 92 C 40 96, 60 96, 65 92 C 85 80, 80 54, 58 54 Z" fill="#222" stroke="#555" stroke-width="2" />
    <!-- Pickguard -->
    <path d="M 50 58 C 65 58, 70 78, 48 86 Z" fill="#111" stroke="#333" stroke-width="1" />
    
    <!-- Pickups -->
    <rect x="44" y="65" width="12" height="6" fill="#2ecc71" rx="1" />
    <circle cx="47" cy="68" r="1.5" fill="#111" />
    <circle cx="53" cy="68" r="1.5" fill="#111" />
    
    <!-- Bridge -->
    <rect x="43" y="85" width="14" height="4" fill="#888" rx="1" />
    <!-- Knobs -->
    <circle cx="60" cy="78" r="2.5" fill="#e74c3c" />
    <circle cx="64" cy="83" r="2.5" fill="#3498db" />
  </g>
</svg>`;

export const DI_BOX_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity="0.4" />
    </filter>
  </defs>

  <g filter="url(#shadow)">
    <!-- Main Box -->
    <rect x="25" y="20" width="50" height="60" rx="4" fill="#222" stroke="#555" stroke-width="2" />
    <!-- Corner bumpers -->
    <rect x="23" y="18" width="8" height="8" rx="2" fill="#e74c3c" />
    <rect x="69" y="18" width="8" height="8" rx="2" fill="#e74c3c" />
    <rect x="23" y="74" width="8" height="8" rx="2" fill="#e74c3c" />
    <rect x="69" y="74" width="8" height="8" rx="2" fill="#e74c3c" />
    
    <!-- Connectors -->
    <circle cx="35" cy="30" r="6" fill="#111" stroke="#888" stroke-width="2" />
    <circle cx="65" cy="30" r="6" fill="#111" stroke="#888" stroke-width="2" />
    
    <!-- Switches -->
    <rect x="45" y="55" width="10" height="15" fill="#111" rx="2" />
    <rect x="47" y="57" width="6" height="6" fill="#3498db" rx="1" />
    
    <!-- Branding/Label -->
    <rect x="35" y="42" width="30" height="4" fill="#f1c40f" rx="1" />
  </g>
</svg>`;

export const STAGE_BOX_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity="0.4" />
    </filter>
  </defs>

  <g filter="url(#shadow)">
    <!-- Chassis -->
    <rect x="10" y="20" width="80" height="60" rx="4" fill="#222" stroke="#555" stroke-width="2" />
    
    <!-- Handle -->
    <path d="M 5 35 C 0 35, 0 65, 5 65" fill="none" stroke="#e74c3c" stroke-width="4" stroke-linecap="round" />
    
    <!-- Rows of Connectors -->
    <!-- Row 1 -->
    <circle cx="25" cy="35" r="5" fill="#111" stroke="#3498db" stroke-width="1.5" />
    <circle cx="40" cy="35" r="5" fill="#111" stroke="#3498db" stroke-width="1.5" />
    <circle cx="55" cy="35" r="5" fill="#111" stroke="#3498db" stroke-width="1.5" />
    <circle cx="70" cy="35" r="5" fill="#111" stroke="#3498db" stroke-width="1.5" />
    
    <!-- Row 2 -->
    <circle cx="25" cy="50" r="5" fill="#111" stroke="#2ecc71" stroke-width="1.5" />
    <circle cx="40" cy="50" r="5" fill="#111" stroke="#2ecc71" stroke-width="1.5" />
    <circle cx="55" cy="50" r="5" fill="#111" stroke="#2ecc71" stroke-width="1.5" />
    <circle cx="70" cy="50" r="5" fill="#111" stroke="#2ecc71" stroke-width="1.5" />
    
    <!-- Row 3 -->
    <circle cx="25" cy="65" r="5" fill="#111" stroke="#f1c40f" stroke-width="1.5" />
    <circle cx="40" cy="65" r="5" fill="#111" stroke="#f1c40f" stroke-width="1.5" />
    <circle cx="55" cy="65" r="5" fill="#111" stroke="#f1c40f" stroke-width="1.5" />
    <circle cx="70" cy="65" r="5" fill="#111" stroke="#f1c40f" stroke-width="1.5" />
  </g>
</svg>`;

export const DJ_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity="0.4" />
    </filter>
  </defs>

  <g filter="url(#shadow)">
    <!-- Case -->
    <rect x="5" y="25" width="90" height="50" rx="4" fill="#222" stroke="#555" stroke-width="2" />
    
    <!-- Left CDJ -->
    <rect x="10" y="30" width="28" height="40" fill="#111" rx="2" stroke="#444" stroke-width="1" />
    <circle cx="24" cy="50" r="10" fill="#222" stroke="#888" stroke-width="2" />
    <circle cx="24" cy="50" r="3" fill="#e74c3c" />
    <rect x="12" y="32" width="24" height="6" fill="#3498db" rx="1" /> <!-- Screen -->
    
    <!-- Mixer Section -->
    <rect x="42" y="30" width="16" height="40" fill="#1a1a1a" rx="2" stroke="#444" stroke-width="1" />
    <!-- Faders -->
    <line x1="46" y1="50" x2="46" y2="65" stroke="#000" stroke-width="2" />
    <rect x="44" y="58" width="4" height="5" fill="#fff" rx="1" />
    <line x1="54" y1="50" x2="54" y2="65" stroke="#000" stroke-width="2" />
    <rect x="52" y="52" width="4" height="5" fill="#fff" rx="1" />
    <!-- EQ Knobs -->
    <circle cx="46" cy="35" r="1.5" fill="#e74c3c" />
    <circle cx="54" cy="35" r="1.5" fill="#e74c3c" />
    <circle cx="46" cy="40" r="1.5" fill="#3498db" />
    <circle cx="54" cy="40" r="1.5" fill="#3498db" />
    <circle cx="46" cy="45" r="1.5" fill="#2ecc71" />
    <circle cx="54" cy="45" r="1.5" fill="#2ecc71" />
    
    <!-- Right CDJ -->
    <rect x="62" y="30" width="28" height="40" fill="#111" rx="2" stroke="#444" stroke-width="1" />
    <circle cx="76" cy="50" r="10" fill="#222" stroke="#888" stroke-width="2" />
    <circle cx="76" cy="50" r="3" fill="#e74c3c" />
    <rect x="64" y="32" width="24" height="6" fill="#3498db" rx="1" /> <!-- Screen -->
  </g>
</svg>`;

export const MIXER_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity="0.4" />
    </filter>
  </defs>

  <g filter="url(#shadow)">
    <!-- Chassis -->
    <rect x="10" y="15" width="80" height="70" rx="4" fill="#222" stroke="#555" stroke-width="2" />
    
    <!-- Fader Area -->
    <rect x="15" y="50" width="70" height="30" fill="#111" rx="2" />
    
    <!-- Channels (1 to 6) -->
    <path d="M 20 55 V 75 M 30 55 V 75 M 40 55 V 75 M 50 55 V 75 M 60 55 V 75 M 70 55 V 75" stroke="#333" stroke-width="2" />
    
    <!-- Fader Caps -->
    <rect x="17" y="65" width="6" height="5" fill="#fff" rx="1" />
    <rect x="27" y="60" width="6" height="5" fill="#fff" rx="1" />
    <rect x="37" y="68" width="6" height="5" fill="#fff" rx="1" />
    <rect x="47" y="58" width="6" height="5" fill="#fff" rx="1" />
    <rect x="57" y="62" width="6" height="5" fill="#fff" rx="1" />
    <rect x="67" y="65" width="6" height="5" fill="#fff" rx="1" />
    
    <!-- Master Fader -->
    <path d="M 80 55 V 75" stroke="#333" stroke-width="2" />
    <rect x="77" y="60" width="6" height="5" fill="#e74c3c" rx="1" />
    
    <!-- Knobs Section -->
    <rect x="15" y="20" width="70" height="25" fill="#1a1a1a" rx="2" />
    
    <!-- Channel Knobs Array -->
    <!-- Ch1 -->
    <circle cx="20" cy="25" r="2.5" fill="#e74c3c" />
    <circle cx="20" cy="30" r="2.5" fill="#3498db" />
    <circle cx="20" cy="35" r="2.5" fill="#2ecc71" />
    <circle cx="20" cy="40" r="2.5" fill="#95a5a6" />
    <!-- Ch2 -->
    <circle cx="30" cy="25" r="2.5" fill="#e74c3c" />
    <circle cx="30" cy="30" r="2.5" fill="#3498db" />
    <circle cx="30" cy="35" r="2.5" fill="#2ecc71" />
    <circle cx="30" cy="40" r="2.5" fill="#95a5a6" />
    <!-- Ch3 -->
    <circle cx="40" cy="25" r="2.5" fill="#e74c3c" />
    <circle cx="40" cy="30" r="2.5" fill="#3498db" />
    <circle cx="40" cy="35" r="2.5" fill="#2ecc71" />
    <circle cx="40" cy="40" r="2.5" fill="#95a5a6" />
    <!-- Ch4 -->
    <circle cx="50" cy="25" r="2.5" fill="#e74c3c" />
    <circle cx="50" cy="30" r="2.5" fill="#3498db" />
    <circle cx="50" cy="35" r="2.5" fill="#2ecc71" />
    <circle cx="50" cy="40" r="2.5" fill="#95a5a6" />
    <!-- Master Knobs -->
    <circle cx="80" cy="25" r="3" fill="#e74c3c" />
    <circle cx="80" cy="35" r="3" fill="#f1c40f" />
  </g>
</svg>`;

export const POWER_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity="0.4" />
    </filter>
  </defs>
  <g filter="url(#shadow)">
    <rect x="25" y="15" width="50" height="70" rx="4" fill="#222" stroke="#555" stroke-width="2" />
    
    <!-- Connectors -->
    <circle cx="50" cy="30" r="10" fill="#111" stroke="#3498db" stroke-width="2" />
    <circle cx="50" cy="30" r="4" fill="#3498db" />
    <circle cx="50" cy="55" r="10" fill="#111" stroke="#e74c3c" stroke-width="2" />
    <circle cx="50" cy="55" r="4" fill="#e74c3c" />
    
    <!-- Status LED -->
    <rect x="35" y="75" width="30" height="4" fill="#2ecc71" rx="1" />
  </g>
</svg>`;

export const CARPET_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <!-- Rug Base -->
  <rect x="10" y="20" width="80" height="60" rx="4" fill="#111" stroke="#444" stroke-width="2" />
  <rect x="15" y="25" width="70" height="50" rx="2" fill="none" stroke="#555" stroke-width="1.5" stroke-dasharray="4 4" />
  <!-- Minimal accent -->
  <circle cx="50" cy="50" r="15" fill="none" stroke="#333" stroke-width="2" />
  <path d="M 45 50 L 55 50 M 50 45 L 50 55" stroke="#333" stroke-width="2" />
</svg>`;

export const RISER_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity="0.3" />
    </filter>
  </defs>
  <g filter="url(#shadow)">
    <rect x="5" y="5" width="90" height="90" rx="2" fill="#222" stroke="#555" stroke-width="2" />
    <rect x="10" y="10" width="80" height="80" fill="none" stroke="#444" stroke-width="1.5" />
    <!-- Connector dots -->
    <circle cx="15" cy="15" r="3" fill="#3498db" />
    <circle cx="85" cy="15" r="3" fill="#3498db" />
    <circle cx="15" cy="85" r="3" fill="#3498db" />
    <circle cx="85" cy="85" r="3" fill="#3498db" />
  </g>
</svg>`;

export const HORNS_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity="0.4" />
    </filter>
  </defs>
  <g filter="url(#shadow)">
    <!-- Horn bell -->
    <circle cx="30" cy="50" r="18" fill="#222" stroke="#f1c40f" stroke-width="2" />
    <circle cx="30" cy="50" r="6" fill="#111" />
    <!-- Horn body -->
    <path d="M 48 50 H 75 L 85 40 V 60 L 75 50" fill="#222" stroke="#f1c40f" stroke-width="2" />
    <!-- Valves -->
    <rect x="55" y="35" width="4" height="15" fill="#3498db" rx="1" />
    <rect x="62" y="35" width="4" height="15" fill="#e74c3c" rx="1" />
    <rect x="69" y="35" width="4" height="15" fill="#2ecc71" rx="1" />
  </g>
</svg>`;

export const MUSICIAN_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity="0.4" />
    </filter>
  </defs>
  <g filter="url(#shadow)">
    <!-- Head -->
    <circle cx="50" cy="30" r="15" fill="#2ecc71" stroke="#555" stroke-width="2" />
    <!-- Shoulders -->
    <path d="M 25 85 C 25 50, 75 50, 75 85" fill="#222" stroke="#555" stroke-width="2" />
  </g>
</svg>`;

export const GENERIC_INST_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity="0.4" />
    </filter>
  </defs>
  <g filter="url(#shadow)">
    <rect x="20" y="20" width="60" height="60" rx="4" fill="#222" stroke="#555" stroke-width="2" />
    <circle cx="50" cy="50" r="10" fill="#111" stroke="#3498db" stroke-width="2" />
    <path d="M 35 35 L 45 45 M 65 35 L 55 45 M 35 65 L 45 55 M 65 65 L 55 55" stroke="#555" stroke-width="3" stroke-linecap="round" />
  </g>
</svg>`;
