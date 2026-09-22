/**
 * VECTRO INDUSTRIAL FLOW SYSTEMS - INTERACTIVE CONVEYOR ENGINE & TELEMETRY
 */

class ConveyorSimulator {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    
    this.speed = 2.0; // meters per second
    this.basePixelSpeed = 2.5;
    this.isRunning = true;
    this.isJamSimulated = false;
    this.diverterActive = false;
    this.totalSorted = 14280;
    this.sortedPerMin = 72;
    this.motorCurrent = 14.2; // Amps
    
    this.packages = [];
    this.rollers = [];
    this.lastTime = 0;
    this.spawnTimer = 0;
    this.spawnInterval = 75; // frames
    
    this.initCanvas();
    this.setupListeners();
    this.populateRollers();
    this.animate(0);
  }

  initCanvas() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = this.canvas.width = rect.width || 800;
    this.height = this.canvas.height = rect.height || 380;
    
    window.addEventListener('resize', () => {
      if (!this.canvas) return;
      const r = this.canvas.getBoundingClientRect();
      this.width = this.canvas.width = r.width || 800;
      this.height = this.canvas.height = r.height || 380;
      this.populateRollers();
    });
  }

  populateRollers() {
    this.rollers = [];
    const rollerSpacing = 24;
    const yTop = this.height * 0.35;
    const yBottom = this.height * 0.72;
    
    // Top conveyor line rollers
    for (let x = 40; x < this.width - 40; x += rollerSpacing) {
      this.rollers.push({ x, y: yTop, radius: 8, angle: 0, line: 'main' });
    }
    // Bottom return / sorting line rollers
    for (let x = 40; x < this.width - 40; x += rollerSpacing) {
      this.rollers.push({ x, y: yBottom, radius: 8, angle: 0, line: 'return' });
    }
  }

  setupListeners() {
    // Speed Slider
    const speedSlider = document.getElementById('simSpeedSlider');
    const speedVal = document.getElementById('simSpeedVal');
    if (speedSlider) {
      speedSlider.addEventListener('input', (e) => {
        this.speed = parseFloat(e.target.value);
        if (speedVal) speedVal.textContent = this.speed.toFixed(1) + ' m/s';
        this.updateTelemetry();
      });
    }

    // Diverter Toggle
    const diverterBtn = document.getElementById('simDiverterToggle');
    if (diverterBtn) {
      diverterBtn.addEventListener('click', () => {
        this.diverterActive = !this.diverterActive;
        diverterBtn.classList.toggle('active', this.diverterActive);
        diverterBtn.innerHTML = this.diverterActive 
          ? '<i data-lucide="git-branch"></i> DIVERTER: DIVERGE (LANE 2)' 
          : '<i data-lucide="git-commit"></i> DIVERTER: STRAIGHT (LANE 1)';
        if (window.lucide) window.lucide.createIcons();
      });
    }

    // Emergency Stop / Jam Injector
    const jamBtn = document.getElementById('simJamToggle');
    if (jamBtn) {
      jamBtn.addEventListener('click', () => {
        this.isJamSimulated = !this.isJamSimulated;
        const statusBadge = document.getElementById('simStatusBadge');
        if (this.isJamSimulated) {
          this.isRunning = false;
          jamBtn.classList.add('btn-danger');
          jamBtn.textContent = 'RESET SYSTEM (E-STOP ACTIVE)';
          if (statusBadge) {
            statusBadge.className = 'badge-tech badge-tech-orange';
            statusBadge.innerHTML = '<span class="status-pulse" style="background:#ef4444;box-shadow:0 0 8px #ef4444"></span> E-STOP TRIGGERED';
          }
        } else {
          this.isRunning = true;
          jamBtn.classList.remove('btn-danger');
          jamBtn.textContent = 'SIMULATE OBSTRUCTION';
          if (statusBadge) {
            statusBadge.className = 'badge-tech badge-tech-green';
            statusBadge.innerHTML = '<span class="status-pulse"></span> SYSTEM: OPERATIONAL';
          }
        }
      });
    }
  }

  spawnPackage() {
    const types = [
      { color: '#E47732', label: 'BOX-A', w: 38, h: 24, dest: 'lane1' },
      { color: '#D2A83E', label: 'TOTE-B', w: 46, h: 28, dest: 'lane2' },
      { color: '#596268', label: 'PACK-C', w: 32, h: 22, dest: 'lane1' }
    ];
    const picked = types[Math.floor(Math.random() * types.length)];
    this.packages.push({
      x: 30,
      y: this.height * 0.35 - picked.h - 8,
      w: picked.w,
      h: picked.h,
      color: picked.color,
      label: picked.label,
      targetLane: picked.dest,
      state: 'main_line',
      angle: 0
    });
  }

  updateTelemetry() {
    const throughputEl = document.getElementById('simThroughputVal');
    const motorEl = document.getElementById('simMotorVal');
    const sortedEl = document.getElementById('simSortedCount');
    
    if (this.isRunning) {
      const rate = Math.round(this.speed * 1800);
      if (throughputEl) throughputEl.textContent = rate.toLocaleString() + ' U/HR';
      if (motorEl) motorEl.textContent = (11.5 + this.speed * 1.8).toFixed(1) + ' A';
      if (sortedEl) sortedEl.textContent = this.totalSorted.toLocaleString();
    }
  }

  drawConveyorBed(y, label) {
    const ctx = this.ctx;
    const xStart = 30;
    const xEnd = this.width - 30;
    
    // Main rail beams
    ctx.strokeStyle = '#2d353b';
    ctx.lineWidth = 6;
    ctx.strokeRect(xStart, y - 12, xEnd - xStart, 24);

    // Frame side plates
    ctx.fillStyle = '#171b1e';
    ctx.fillRect(xStart, y - 10, xEnd - xStart, 20);

    // CAD Label
    ctx.fillStyle = '#596268';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText(label, xStart + 10, y - 18);
  }

  animate(timestamp) {
    requestAnimationFrame((t) => this.animate(t));
    
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Grid Overlay on canvas
    ctx.strokeStyle = 'rgba(89, 98, 104, 0.08)';
    ctx.lineWidth = 1;
    const gridSize = 25;
    for (let x = 0; x < this.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }
    for (let y = 0; y < this.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }

    const yMain = this.height * 0.35;
    const ySort = this.height * 0.72;

    // Draw conveyor tracks
    this.drawConveyorBed(yMain, 'ZONE-01: HIGH-SPEED INFEED LINE [SPEED 2.4 m/s]');
    this.drawConveyorBed(ySort, 'ZONE-02: SORTATION & RE-CIRCULATION RUNWAY');

    // Diverter chute / diagonal spur
    ctx.beginPath();
    ctx.strokeStyle = '#2d353b';
    ctx.lineWidth = 16;
    ctx.moveTo(this.width * 0.55, yMain + 10);
    ctx.lineTo(this.width * 0.75, ySort - 10);
    ctx.stroke();

    // Rollers
    const speedFactor = this.isRunning ? this.speed * 0.08 : 0;
    this.rollers.forEach(r => {
      r.angle += speedFactor;
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.rotate(r.angle);
      
      // Roller body
      ctx.fillStyle = '#3a444c';
      ctx.beginPath();
      ctx.arc(0, 0, r.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#111416';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Roller rotation indicator mark
      ctx.strokeStyle = '#E47732';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -r.radius + 2);
      ctx.lineTo(0, r.radius - 2);
      ctx.stroke();
      ctx.restore();
    });

    // Diverter Arm Gate
    const diverterX = this.width * 0.52;
    ctx.save();
    ctx.translate(diverterX, yMain);
    ctx.strokeStyle = this.diverterActive ? '#E47732' : '#596268';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    if (this.diverterActive) {
      ctx.lineTo(35, 20); // Open diverter angle
    } else {
      ctx.lineTo(35, -14); // Closed straight
    }
    ctx.stroke();
    ctx.restore();

    // Optical Photo-Eye Sensor Indicators
    const sensor1X = this.width * 0.25;
    const sensor2X = this.width * 0.50;
    
    // Sensor beam 1
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(sensor1X, yMain - 30);
    ctx.lineTo(sensor1X, yMain + 15);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(sensor1X - 3, yMain - 34, 6, 8);

    // Sensor beam 2 (Diverter check)
    ctx.strokeStyle = this.diverterActive ? 'rgba(228, 119, 50, 0.6)' : 'rgba(16, 185, 129, 0.4)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(sensor2X, yMain - 30);
    ctx.lineTo(sensor2X, yMain + 15);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = this.diverterActive ? '#E47732' : '#10b981';
    ctx.fillRect(sensor2X - 3, yMain - 34, 6, 8);

    // Spawn logic
    if (this.isRunning) {
      this.spawnTimer++;
      if (this.spawnTimer >= this.spawnInterval) {
        this.spawnPackage();
        this.spawnTimer = 0;
      }
    }

    // Move and Draw Packages
    for (let i = this.packages.length - 1; i >= 0; i--) {
      const p = this.packages[i];
      
      if (this.isRunning) {
        const moveDist = this.basePixelSpeed * (this.speed / 2.0);

        if (p.state === 'main_line') {
          p.x += moveDist;
          // Check diverter interaction
          if (this.diverterActive && p.x >= diverterX - 5 && p.x <= diverterX + 10) {
            p.state = 'diverging';
          }
        } else if (p.state === 'diverging') {
          p.x += moveDist * 0.85;
          p.y += moveDist * 0.65;
          if (p.y >= ySort - p.h - 8) {
            p.state = 'sort_line';
            p.y = ySort - p.h - 8;
          }
        } else if (p.state === 'sort_line') {
          p.x += moveDist * 0.9;
        }

        // Check if package reached end
        if (p.x > this.width - 40) {
          this.packages.splice(i, 1);
          this.totalSorted++;
          this.updateTelemetry();
          continue;
        }
      }

      // Draw Package Box
      ctx.save();
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(p.x, p.y, p.w, p.h);

      // Package Barcode / Label
      ctx.fillStyle = '#111416';
      ctx.font = '8px "JetBrains Mono", monospace';
      ctx.fillText(p.label, p.x + 4, p.y + p.h / 2 + 3);
      
      // Shadow under package
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.fillRect(p.x, p.y + p.h, p.w, 4);
      ctx.restore();
    }
  }
}

// Interactive Blueprint Hotspot System
function initBlueprintHotspots() {
  const hotspotData = {
    '1': {
      title: 'Heavy-Duty Drive Drum & Geared Motor',
      code: 'DRV-MOD-900',
      specs: [
        { label: 'Power Rating', val: '7.5 kW / 10.0 HP' },
        { label: 'Efficiency', val: 'IE4 Super Premium' },
        { label: 'Speed Range', val: '0.2 - 3.8 m/s (VFD Controlled)' },
        { label: 'Thermal Rating', val: 'Class F (-20°C to +55°C)' }
      ],
      desc: 'High-torque motorized drive pulley with integrated oil cooling, hardened helical gears, and direct Profinet encoder feedback for sub-millimeter positioning.'
    },
    '2': {
      title: 'Zero Pressure Accumulation (ZPA) Zone',
      code: 'ACC-ZPA-44',
      specs: [
        { label: 'Zone Control', val: 'Independent 24V DC Brushless' },
        { label: 'Sensor Type', val: 'Diffuse Optical Reflective' },
        { label: 'Zero Collision', val: 'True Contactless Staging' },
        { label: 'Energy Saving', val: 'Auto-sleep on Idle (65% reduction)' }
      ],
      desc: 'Intelligent motorized drive rollers (MDR) that communicate peer-to-peer to eliminate parcel impingement and line pile-ups during surges.'
    },
    '3': {
      title: 'High-Speed Cross-Belt & Pop-Up Diverter',
      code: 'DIV-POP-240',
      specs: [
        { label: 'Divert Speed', val: 'Up to 220 items / minute' },
        { label: 'Actuation', val: 'High-cycle Pneumatic / Servo' },
        { label: 'Angle', val: '30° / 45° / 90° Bi-directional' },
        { label: 'Package Weight', val: '0.1 kg to 65.0 kg' }
      ],
      desc: 'Precision steerable polyurethane rollers that divert parcels gently into sortation spurs without tumbling or impact damage.'
    },
    '4': {
      title: 'Laser Barcode & Dimensioner Array',
      code: 'SCN-DWS-6D',
      specs: [
        { label: 'Scan Rate', val: '6-Sided 360° Omnidirectional' },
        { label: 'Read Accuracy', val: '99.94% at 3.5 m/s' },
        { label: 'Volumetric', val: 'OIML / Legal-for-Trade certified' },
        { label: 'Bus Interface', val: 'EtherNet/IP, Modbus TCP, MQTT' }
      ],
      desc: 'High-speed overhead and under-belt vision array capturing weight, dimension, and 1D/2D data matrix codes at full line velocity.'
    },
    '5': {
      title: 'Turnkey PLC & SCADA Enclosure',
      code: 'CTL-ENC-UL508A',
      specs: [
        { label: 'Controller', val: 'Siemens S7-1500 / Allen-Bradley GuardLogix' },
        { label: 'Safety Rating', val: 'SIL 3 / PLe Cat 4' },
        { label: 'Enclosure Rating', val: 'NEMA 4X / IP66 Stainless Steel' },
        { label: 'HMI Screen', val: '15.6" Industrial Multi-touch IPC' }
      ],
      desc: 'Centralized master automation panel with redundant power, safety relays, remote telemetry gateway, and live diagnostics dashboard.'
    }
  };

  const pins = document.querySelectorAll('.hotspot-pin');
  const titleEl = document.getElementById('hotspotTitle');
  const codeEl = document.getElementById('hotspotCode');
  const specsEl = document.getElementById('hotspotSpecs');
  const descEl = document.getElementById('hotspotDesc');

  if (!pins.length || !titleEl) return;

  pins.forEach(pin => {
    pin.addEventListener('click', () => {
      pins.forEach(p => p.classList.remove('active'));
      pin.classList.add('active');

      const id = pin.getAttribute('data-hotspot');
      const data = hotspotData[id];
      if (!data) return;

      titleEl.textContent = data.title;
      if (codeEl) codeEl.textContent = '// ' + data.code;
      if (descEl) descEl.textContent = data.desc;

      if (specsEl) {
        specsEl.innerHTML = data.specs.map(s => `
          <tr>
            <td>${s.label}</td>
            <td>${s.val}</td>
          </tr>
        `).join('');
      }
    });
  });
}

// Interactive Throughput & Sizing Calculator
function initConveyorCalculator() {
  const calcForm = document.getElementById('conveyorCalcForm');
  if (!calcForm) return;

  const widthEl = document.getElementById('calcPkgWidth');
  const lengthEl = document.getElementById('calcPkgLength');
  const weightEl = document.getElementById('calcPkgWeight');
  const rateEl = document.getElementById('calcTargetRate');
  
  const recWidthEl = document.getElementById('recBeltWidth');
  const recSpeedEl = document.getElementById('recLineSpeed');
  const recPowerEl = document.getElementById('recMotorPower');
  const recTypeEl = document.getElementById('recConveyorType');

  function calculate() {
    const w = parseFloat(widthEl ? widthEl.value : 400) || 400; // mm
    const l = parseFloat(lengthEl ? lengthEl.value : 500) || 500; // mm
    const wt = parseFloat(weightEl ? weightEl.value : 15) || 15; // kg
    const rate = parseFloat(rateEl ? rateEl.value : 3000) || 3000; // units/hr

    // Sizing formulas
    const recommendedBeltWidth = Math.ceil((w + 100) / 50) * 50; // standard width increments
    const gap = 150; // mm minimum spacing
    const totalUnitPitch = (l + gap) / 1000; // meters
    const unitsPerSec = rate / 3600;
    const requiredSpeed = Math.max(0.4, Math.min(3.5, unitsPerSec * totalUnitPitch));
    
    // Motor power estimation (kW)
    const powerKW = ((wt * rate * 9.81 * 0.05 * 0.3) / 3600000 + 1.5).toFixed(1);

    let systemType = 'Modular Plastic Belt';
    if (wt > 50) systemType = 'Heavy-Duty Pallet Roller (CDLR)';
    else if (rate > 4500) systemType = 'Cross-Belt Sortation Loop';
    else if (wt < 25 && rate <= 3500) systemType = 'Zero Pressure MDR Roller';

    if (recWidthEl) recWidthEl.textContent = recommendedBeltWidth + ' mm';
    if (recSpeedEl) recSpeedEl.textContent = requiredSpeed.toFixed(2) + ' m/s';
    if (recPowerEl) recPowerEl.textContent = powerKW + ' kW (IE4)';
    if (recTypeEl) recTypeEl.textContent = systemType;
  }

  [widthEl, lengthEl, weightEl, rateEl].forEach(input => {
    if (input) input.addEventListener('input', calculate);
  });

  calculate();
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('conveyorCanvas')) {
    window.simInstance = new ConveyorSimulator('conveyorCanvas');
  }
  initBlueprintHotspots();
  initConveyorCalculator();
});
