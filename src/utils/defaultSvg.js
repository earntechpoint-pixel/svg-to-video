export const DEFAULT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
  <defs>
    <radialGradient id="bg" cx="50%" cy="50%" r="70%">
      <stop offset="0%" stop-color="#0f0f3a"/>
      <stop offset="100%" stop-color="#000008"/>
    </radialGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="4" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <filter id="softGlow">
      <feGaussianBlur stdDeviation="8" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="800" height="600" fill="url(#bg)"/>

  <!-- Orbiting rings -->
  <g transform="translate(400, 300)">
    <!-- Outer ring -->
    <ellipse cx="0" cy="0" rx="200" ry="60" fill="none"
      stroke="rgba(0,212,255,0.15)" stroke-width="1">
      <animateTransform attributeName="transform" type="rotate"
        from="0" to="360" dur="8s" repeatCount="indefinite"/>
    </ellipse>

    <!-- Middle ring -->
    <ellipse cx="0" cy="0" rx="140" ry="140" fill="none"
      stroke="rgba(139,92,246,0.2)" stroke-width="1.5">
      <animateTransform attributeName="transform" type="rotate"
        from="60" to="420" dur="12s" repeatCount="indefinite"/>
    </ellipse>

    <!-- Inner ring -->
    <ellipse cx="0" cy="0" rx="80" ry="30" fill="none"
      stroke="rgba(0,255,136,0.25)" stroke-width="1">
      <animateTransform attributeName="transform" type="rotate"
        from="0" to="-360" dur="5s" repeatCount="indefinite"/>
    </ellipse>
  </g>

  <!-- Orbital dots on outer ring -->
  <circle r="5" fill="#00d4ff" filter="url(#glow)">
    <animateMotion dur="8s" repeatCount="indefinite">
      <mpath href="#outerPath"/>
    </animateMotion>
    <animate attributeName="opacity" values="0.4;1;0.4" dur="8s" repeatCount="indefinite"/>
  </circle>
  <path id="outerPath" d="M 400,300 m -200,0 a 200,60 0 1,1 400,0 a 200,60 0 1,1 -400,0" fill="none"/>

  <!-- Pulsing core -->
  <circle cx="400" cy="300" r="12" fill="#00d4ff" opacity="0.9" filter="url(#softGlow)">
    <animate attributeName="r" values="10;16;10" dur="2s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.7;1;0.7" dur="2s" repeatCount="indefinite"/>
  </circle>

  <!-- Core inner -->
  <circle cx="400" cy="300" r="5" fill="white">
    <animate attributeName="opacity" values="0.8;1;0.8" dur="1s" repeatCount="indefinite"/>
  </circle>

  <!-- Floating particles -->
  <circle cx="200" cy="150" r="2" fill="#8b5cf6" opacity="0.6">
    <animate attributeName="cy" values="150;130;150" dur="3s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.3;0.8;0.3" dur="3s" repeatCount="indefinite"/>
  </circle>
  <circle cx="600" cy="200" r="3" fill="#00ff88" opacity="0.5">
    <animate attributeName="cy" values="200;180;200" dur="4s" repeatCount="indefinite"/>
    <animate attributeName="cx" values="600;615;600" dur="4s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.2;0.7;0.2" dur="4s" repeatCount="indefinite"/>
  </circle>
  <circle cx="150" cy="400" r="2.5" fill="#00d4ff" opacity="0.4">
    <animate attributeName="cy" values="400;380;400" dur="5s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.2;0.6;0.2" dur="5s" repeatCount="indefinite"/>
  </circle>
  <circle cx="650" cy="450" r="2" fill="#ff6b35" opacity="0.5">
    <animate attributeName="cy" values="450;470;450" dur="3.5s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.3;0.7;0.3" dur="3.5s" repeatCount="indefinite"/>
  </circle>
  <circle cx="350" cy="100" r="3" fill="#ff2d78" opacity="0.4">
    <animate attributeName="cx" values="350;365;350" dur="6s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.2;0.6;0.2" dur="6s" repeatCount="indefinite"/>
  </circle>

  <!-- Scanning line -->
  <line x1="0" y1="0" x2="800" y2="0" stroke="rgba(0,212,255,0.08)" stroke-width="1.5">
    <animate attributeName="y1" values="0;600;0" dur="6s" repeatCount="indefinite"/>
    <animate attributeName="y2" values="0;600;0" dur="6s" repeatCount="indefinite"/>
  </line>

  <!-- Grid lines -->
  <g opacity="0.04" stroke="#00d4ff" stroke-width="0.5">
    <line x1="0" y1="100" x2="800" y2="100"/>
    <line x1="0" y1="200" x2="800" y2="200"/>
    <line x1="0" y1="300" x2="800" y2="300"/>
    <line x1="0" y1="400" x2="800" y2="400"/>
    <line x1="0" y1="500" x2="800" y2="500"/>
    <line x1="100" y1="0" x2="100" y2="600"/>
    <line x1="200" y1="0" x2="200" y2="600"/>
    <line x1="300" y1="0" x2="300" y2="600"/>
    <line x1="400" y1="0" x2="400" y2="600"/>
    <line x1="500" y1="0" x2="500" y2="600"/>
    <line x1="600" y1="0" x2="600" y2="600"/>
    <line x1="700" y1="0" x2="700" y2="600"/>
  </g>

  <!-- Title text -->
  <text x="400" y="520" text-anchor="middle"
    font-family="monospace" font-size="11" letter-spacing="4"
    fill="rgba(0,212,255,0.5)" font-weight="300">
    SVG ANIMATION STUDIO
    <animate attributeName="opacity" values="0.3;0.7;0.3" dur="3s" repeatCount="indefinite"/>
  </text>
</svg>`;
