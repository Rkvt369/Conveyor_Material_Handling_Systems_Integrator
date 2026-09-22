/**
 * VECTRO INDUSTRIAL FLOW SYSTEMS - MASTER UI SCRIPT
 * Features: Theme Switcher (Dark/Light), RTL Toggle,
 * Straight Navbar, Interactive Map, Dynamic Calculators, Modals.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // 1. Theme Switcher (Dark / Light)
  initThemeToggle();

  // 2. RTL Toggle (LTR / RTL)
  initRTLToggle();

  // 3. Live Telemetry Clock
  initTelemetryClock();

  // 4. Sticky Navbar
  initNavbar();

  // 5. Metric / Imperial Unit Conversion
  initUnitToggle();

  // 6. Animated Counters
  initCounters();

  // 7. Case Study Filter & Modal Viewer
  initCaseStudies();

  // 8. Project Enquiry RFQ Calculator (Contact Page)
  initRFQCalculator();

  // 9. Interactive Industrial Map (Contact Page)
  initIndustrialMap();

  // 10. Assessment Modal Form Simulation
  initAssessmentModal();

  // 11. Back to top button
  initBackToTop();
});

// ==========================================================================
// 1. THEME SWITCHER (DARK / LIGHT)
// ==========================================================================
function initThemeToggle() {
  const currentTheme = localStorage.getItem('vectro-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', currentTheme);
  document.documentElement.setAttribute('data-bs-theme', currentTheme);
  updateThemeIcons(currentTheme);

  const toggleBtns = document.querySelectorAll('.theme-toggle-btn');
  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const activeTheme = document.documentElement.getAttribute('data-theme') || 'dark';
      const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
      
      document.documentElement.setAttribute('data-theme', newTheme);
      document.documentElement.setAttribute('data-bs-theme', newTheme);
      localStorage.setItem('vectro-theme', newTheme);
      updateThemeIcons(newTheme);
    });
  });
}

function updateThemeIcons(theme) {
  const toggleBtns = document.querySelectorAll('.theme-toggle-btn');
  toggleBtns.forEach(btn => {
    if (theme === 'light') {
      btn.innerHTML = '<i data-lucide="moon" style="width:17px;height:17px;"></i>';
      btn.setAttribute('title', 'Switch to Dark Mode');
      btn.setAttribute('aria-label', 'Switch to Dark Mode');
    } else {
      btn.innerHTML = '<i data-lucide="sun" style="width:17px;height:17px;"></i>';
      btn.setAttribute('title', 'Switch to Light Mode');
      btn.setAttribute('aria-label', 'Switch to Light Mode');
    }
  });
  if (window.lucide) window.lucide.createIcons();
}

// ==========================================================================
// 2. RTL TOGGLE (LTR / RTL)
// ==========================================================================
function initRTLToggle() {
  const currentDir = localStorage.getItem('vectro-dir') || 'ltr';
  document.documentElement.setAttribute('dir', currentDir);
  updateRTLButtons(currentDir);

  const rtlBtns = document.querySelectorAll('.rtl-toggle-btn');
  rtlBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const activeDir = document.documentElement.getAttribute('dir') || 'ltr';
      const newDir = activeDir === 'ltr' ? 'rtl' : 'ltr';

      document.documentElement.setAttribute('dir', newDir);
      localStorage.setItem('vectro-dir', newDir);
      updateRTLButtons(newDir);
    });
  });
}

function updateRTLButtons(dir) {
  const rtlBtns = document.querySelectorAll('.rtl-toggle-btn');
  rtlBtns.forEach(btn => {
    if (dir === 'rtl') {
      btn.innerHTML = '<span style="font-weight:800;font-size:11px;">LTR</span>';
      btn.classList.add('active');
      btn.setAttribute('title', 'Switch to Left-to-Right (LTR)');
    } else {
      btn.innerHTML = '<span style="font-weight:800;font-size:11px;">RTL</span>';
      btn.classList.remove('active');
      btn.setAttribute('title', 'Switch to Right-to-Left (RTL)');
    }
  });
}

// ==========================================================================
// 3. TELEMETRY CLOCK
// ==========================================================================
function initTelemetryClock() {
  const clockEl = document.getElementById('telemetryClock');
  if (!clockEl) return;

  function update() {
    const now = new Date();
    const utcHours = String(now.getUTCHours()).padStart(2, '0');
    const utcMins = String(now.getUTCMinutes()).padStart(2, '0');
    const utcSecs = String(now.getUTCSeconds()).padStart(2, '0');
    clockEl.textContent = `UTC: ${utcHours}:${utcMins}:${utcSecs} | SYS_LATENCY: 1.2ms`;
  }
  update();
  setInterval(update, 1000);
}

// ==========================================================================
// 4. NAVBAR SCROLL
// ==========================================================================
function initNavbar() {
  const navbar = document.querySelector('.navbar-industrial');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      navbar.classList.add('sticky-nav');
    } else {
      navbar.classList.remove('sticky-nav');
    }
  });
}

// ==========================================================================
// 5. METRIC / IMPERIAL UNIT CONVERTER
// ==========================================================================
function initUnitToggle() {
  const unitToggles = document.querySelectorAll('.unit-toggle-btn');
  if (!unitToggles.length) return;

  unitToggles.forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-unit-mode');
      unitToggles.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      document.querySelectorAll('[data-metric]').forEach(el => {
        if (mode === 'imperial') {
          el.textContent = el.getAttribute('data-imperial');
        } else {
          el.textContent = el.getAttribute('data-metric');
        }
      });
    });
  });
}

// ==========================================================================
// 6. ANIMATED STAT COUNTERS
// ==========================================================================
function initCounters() {
  const counters = document.querySelectorAll('.counter-val');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseFloat(el.getAttribute('data-target'));
        const duration = 1800;
        const startTime = performance.now();
        const isDecimal = target % 1 !== 0;

        function updateCount(currentTime) {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const ease = 1 - Math.pow(1 - progress, 3);
          const currentVal = ease * target;

          el.textContent = isDecimal ? currentVal.toFixed(1) : Math.floor(currentVal).toLocaleString();

          if (progress < 1) {
            requestAnimationFrame(updateCount);
          } else {
            el.textContent = isDecimal ? target.toFixed(1) : target.toLocaleString();
          }
        }

        requestAnimationFrame(updateCount);
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.2 });

  counters.forEach(c => observer.observe(c));
}

// ==========================================================================
// 7. CASE STUDIES FILTERING & MODAL
// ==========================================================================
function initCaseStudies() {
  const filterBtns = document.querySelectorAll('.case-filter-btn');
  const caseCards = document.querySelectorAll('.case-item');

  if (filterBtns.length && caseCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.getAttribute('data-filter');
        caseCards.forEach(card => {
          if (filter === 'all' || card.getAttribute('data-category') === filter) {
            card.style.display = 'block';
            card.style.animation = 'fadeIn 0.3s ease';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  const modalTriggers = document.querySelectorAll('[data-bs-target="#caseDetailModal"]');
  const modalTitle = document.getElementById('modalCaseTitle');
  const modalIndustry = document.getElementById('modalCaseIndustry');
  const modalChallenge = document.getElementById('modalCaseChallenge');
  const modalSolution = document.getElementById('modalCaseSolution');
  const modalResults = document.getElementById('modalCaseResults');
  const modalSpecs = document.getElementById('modalCaseSpecs');

  const caseDataMap = {
    'case-1': {
      title: 'Mega-Hub Automated Parcel Sortation Loop (38,000 PPH)',
      industry: 'E-Commerce & 3PL Logistics',
      challenge: 'Peak holiday surge congestion causing 3.4-hour trailer dwell times and 1.8% package misroute rate at central sorting facility.',
      solution: 'Turnkey integration of 1.4 km high-speed dual cross-belt loop sorters, 28 dynamic optical barcode scanner tunnels, and redundant Siemens S7-1500 PLC control architecture.',
      results: '+310% sorting throughput capacity, 0.002% misroute error rate, trailer dwell time reduced to 28 minutes, 5.2-month full ROI amortization.',
      specs: [
        { key: 'Sorter Velocity', val: '2.8 m/s (550 fpm)' },
        { key: 'Total Conveyor Length', val: '1,420 meters' },
        { key: 'Total Divert Spurs', val: '86 Bi-directional Chutes' },
        { key: 'Motor Power Grid', val: '48 × 5.5 kW IE4 High-Efficiency' },
        { key: 'Communication Bus', val: 'PROFINET Real-Time + OPC UA' }
      ]
    },
    'case-2': {
      title: 'Heavy-Duty Automotive Body Skid Handling Line',
      industry: 'Automotive Manufacturing & Assembly',
      challenge: 'Moving 1,800 kg SUV frames through paint, oven curing (+180°C), and robotic welding cells with zero oil contamination and high positional repeatability.',
      solution: 'Custom heavy-duty zinc-galvanized Chain-Driven Live Roller (CDLR) conveyors and friction-drive shuttle transfer cars with precision laser positioning.',
      results: '99.98% operational uptime across 3 shifts, 42-second cycle time per chassis, zero lubrication spillage into clean paint shop.',
      specs: [
        { key: 'Maximum Payload', val: '2,500 kg per pallet' },
        { key: 'Operating Temp', val: '-10°C to +200°C' },
        { key: 'Positioning Tolerance', val: '±0.5 mm at robotic weld station' },
        { key: 'Safety Standard', val: 'ISO 13849-1 Cat 4 / PLe Certified' }
      ]
    },
    'case-3': {
      title: 'Sanitary Washdown SS316 Food Processing Conveyor',
      industry: 'Food & Beverage Processing',
      challenge: 'Strict USDA/FDA sanitary hygiene mandate requiring high-pressure 100 bar washdown with caustic foam chemicals and rapid modular belt teardown.',
      solution: 'Full stainless steel SS316 cantilevered frame construction, IP69K hygienic drum motors, open-profile antimicrobial modular plastic belting.',
      results: 'Sanitation teardown time reduced from 90 minutes to 18 minutes, zero bacterial harborage points, 22% reduction in water usage.',
      specs: [
        { key: 'Material Construction', val: 'AISI 316 Stainless Steel (Ra < 0.8µm)' },
        { key: 'Ingress Protection', val: 'IP69K Washdown & Steam Resistant' },
        { key: 'Belt Style', val: 'Hygienic Flush Grid Mod-Plastic' },
        { key: 'Certifications', val: 'FDA, USDA, 3-A Sanitary, EHEDG' }
      ]
    },
    'case-4': {
      title: 'Pharmaceutical Cleanroom Vial Transport & Inspection',
      industry: 'Pharmaceuticals & Life Sciences',
      challenge: 'Micro-vibration sensitive vaccine vial conveying through ISO Class 5 cleanroom with sterile laminar airflow requirements.',
      solution: 'Ultra-smooth anti-static polyurethane timing belt conveyors with magnetic linear guide rails and zero-particulate brushless DC servo drives.',
      results: 'Particle count compliant with ISO 14644-1 Class 5, zero vial tipping at 600 vials/min, seamless 21 CFR Part 11 batch traceability.',
      specs: [
        { key: 'Cleanroom Rating', val: 'ISO Class 5 (Fed Std 209E Class 100)' },
        { key: 'Belt Material', val: 'Anti-Static FDA TPU with Kevlar Core' },
        { key: 'Inspection Rate', val: '36,000 vials/hr high-speed vision' },
        { key: 'Software Compliance', val: '21 CFR Part 11 Audit Trail' }
      ]
    }
  };

  modalTriggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const caseId = trigger.getAttribute('data-case-id');
      const data = caseDataMap[caseId] || caseDataMap['case-1'];

      if (modalTitle) modalTitle.textContent = data.title;
      if (modalIndustry) modalIndustry.textContent = '// ' + data.industry;
      if (modalChallenge) modalChallenge.textContent = data.challenge;
      if (modalSolution) modalSolution.textContent = data.solution;
      if (modalResults) modalResults.textContent = data.results;

      if (modalSpecs) {
        modalSpecs.innerHTML = data.specs.map(s => `
          <div class="col-sm-6 mb-2">
            <div class="p-2 bg-surface border border-secondary rounded">
              <small class="text-secondary font-mono d-block">${s.key}</small>
              <strong class="text-white">${s.val}</strong>
            </div>
          </div>
        `).join('');
      }
    });
  });
}

// ==========================================================================
// 8. RFQ DYNAMIC BUDGET & TIMELINE ESTIMATOR
// ==========================================================================
function initRFQCalculator() {
  const systemType = document.getElementById('rfqSystemType');
  const lengthInput = document.getElementById('rfqConveyorLength');
  const speedSelect = document.getElementById('rfqSpeedRequirement');
  const automationLevel = document.getElementById('rfqAutomationLevel');
  
  const estBudget = document.getElementById('rfqEstBudget');
  const estTimeline = document.getElementById('rfqEstTimeline');
  const estPayback = document.getElementById('rfqEstPayback');

  if (!systemType || !estBudget) return;

  function recalculateRFQ() {
    const typeVal = systemType.value;
    const len = parseFloat(lengthInput ? lengthInput.value : 50) || 50;
    const autoVal = automationLevel ? automationLevel.value : 'standard';

    let baseCostPerMeter = 1200;
    let baseLeadWeeks = 6;
    let paybackMonths = 8;

    if (typeVal === 'sorter') {
      baseCostPerMeter = 2800;
      baseLeadWeeks = 10;
      paybackMonths = 5.2;
    } else if (typeVal === 'pallet') {
      baseCostPerMeter = 2200;
      baseLeadWeeks = 8;
      paybackMonths = 7.0;
    } else if (typeVal === 'roller') {
      baseCostPerMeter = 1100;
      baseLeadWeeks = 5;
      paybackMonths = 6.4;
    } else if (typeVal === 'custom') {
      baseCostPerMeter = 3400;
      baseLeadWeeks = 12;
      paybackMonths = 6.0;
    }

    if (autoVal === 'turnkey_scada') {
      baseCostPerMeter *= 1.35;
      baseLeadWeeks += 2;
    } else if (autoVal === 'robotics_integrated') {
      baseCostPerMeter *= 1.7;
      baseLeadWeeks += 4;
      paybackMonths = 4.8;
    }

    const totalEstimate = Math.round(len * baseCostPerMeter);
    const lowEst = (totalEstimate * 0.88 / 1000).toFixed(0);
    const highEst = (totalEstimate * 1.15 / 1000).toFixed(0);

    const calcWeeks = Math.round(baseLeadWeeks + (len / 100) * 1.5);

    estBudget.textContent = `$${lowEst}k – $${highEst}k USD`;
    if (estTimeline) estTimeline.textContent = `${calcWeeks} – ${calcWeeks + 3} Weeks`;
    if (estPayback) estPayback.textContent = `~${paybackMonths.toFixed(1)} Months`;
  }

  [systemType, lengthInput, speedSelect, automationLevel].forEach(el => {
    if (el) el.addEventListener('change', recalculateRFQ);
    if (el) el.addEventListener('input', recalculateRFQ);
  });

  recalculateRFQ();
}

// ==========================================================================
// 9. INTERACTIVE INDUSTRIAL MAP (LEAFLET / OPENSTREETMAP)
// ==========================================================================
function initIndustrialMap() {
  const mapContainer = document.getElementById('industrialMap');
  if (!mapContainer) return;

  // Check if Leaflet is loaded
  if (typeof L !== 'undefined') {
    const map = L.map('industrialMap', {
      center: [42.3314, -83.0458], // Detroit HQ
      zoom: 13,
      scrollWheelZoom: false
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Custom Icon
    const customIcon = L.divIcon({
      className: 'custom-map-pin',
      html: `<div style="background:#E47732;width:32px;height:32px;border-radius:50%;border:3px solid #fff;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:bold;box-shadow:0 0 15px rgba(228,119,50,0.6);font-size:12px;">V</div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    const marker = L.marker([42.3314, -83.0458], { icon: customIcon }).addTo(map);
    marker.bindPopup(`
      <div style="font-family:sans-serif;color:#111;">
        <strong style="color:#E47732;">VECTRO GLOBAL HQ &amp; LAB</strong><br>
        4800 Industrial Parkway, Detroit, MI<br>
        <span style="font-size:11px;color:#666;">24/7 Field Dispatch Active</span>
      </div>
    `).openPopup();

    // Map Hub Switchers
    window.switchMapHub = function(lat, lng, name, address) {
      map.setView([lat, lng], 13);
      marker.setLatLng([lat, lng]);
      marker.bindPopup(`
        <div style="font-family:sans-serif;color:#111;">
          <strong style="color:#E47732;">${name}</strong><br>
          ${address}<br>
          <span style="font-size:11px;color:#666;">Regional Integration Facility</span>
        </div>
      `).openPopup();
    };
  }
}

// ==========================================================================
// 10. ASSESSMENT & CONTACT FORM SUBMISSION
// ==========================================================================
function initAssessmentModal() {
  const forms = document.querySelectorAll('.assessment-ajax-form');
  forms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const origText = submitBtn.innerHTML;

      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span> Transmitting Data...`;

      setTimeout(() => {
        form.innerHTML = `
          <div class="text-center py-4">
            <div class="mb-3 text-success">
              <i data-lucide="check-circle" style="width: 56px; height: 56px;"></i>
            </div>
            <h4 class="text-primary font-heading">Enquiry Transmitted Successfully</h4>
            <p class="text-muted font-mono small">Reference ID: #VCT-ENG-${Math.floor(100000 + Math.random() * 900000)}</p>
            <p class="text-secondary">A senior Systems Integration Engineer has been assigned. You will receive a technical feasibility review and layout proposal within 24 business hours.</p>
            <button class="btn-industrial btn-cad-outline mt-3" data-bs-dismiss="modal">Close Console</button>
          </div>
        `;
        if (window.lucide) window.lucide.createIcons();
      }, 1000);
    });
  });
}

// ==========================================================================
// 11. BACK TO TOP
// ==========================================================================
function initBackToTop() {
  const btn = document.querySelector('.btn-back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      btn.classList.add('show');
    } else {
      btn.classList.remove('show');
    }
  });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
