const canvas = document.getElementById('flow-lines');
const ctx = canvas.getContext('2d');

const travelers = [
  { el: document.getElementById('traveler1'), path: ['patient', 'ivr', 'staff', 'consultant'], progress: 0, segment: 0 },
  { el: document.getElementById('traveler2'), path: ['patient', 'asha', 'checker', 'appointment'], progress: 0, segment: 0 },
  { el: document.getElementById('traveler3'), path: ['patient', 'internet', 'registration', 'ai', 'pharmacy'], progress: 0, segment: 0 },
  { el: document.getElementById('traveler4'), path: ['patient', 'internet', 'registration', 'ai', 'appointment', 'hospital'], progress: 0, segment: 0 },
  { el: document.getElementById('traveler5'), path: ['patient', 'internet', 'registration', 'ai', 'appointment', 'video'], progress: 0, segment: 0 },
  { el: document.getElementById('traveler6'), path: ['patient', 'ivr'], progress: 0, segment: 0 },
  { el: document.getElementById('traveler7'), path: ['patient', 'asha'], progress: 0, segment: 0 }
];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function getNodeCenter(id) {
  const el = document.getElementById(id);
  const rect = el.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

const branchColors = {
  ivr: ['purple', 'violet'],
  asha: ['green', 'lime'],
  internet: ['orange', 'red'],
  default: ['cyan', 'blue']
};

const flows = [
  { from: 'patient', to: 'ivr', branch: 'ivr' },
  { from: 'patient', to: 'internet', branch: 'internet' },
  { from: 'patient', to: 'asha', branch: 'asha' },
  { from: 'ivr', to: 'staff', branch: 'ivr' },
  { from: 'staff', to: 'consultant', branch: 'ivr' },
  { from: 'staff', to: 'asha', branch: 'ivr', label: 'Mild' },
  { from: 'staff', to: 'consultant', branch: 'ivr', label: 'Severe' },
  { from: 'asha', to: 'checker', branch: 'asha' },
  { from: 'checker', to: 'appointment', branch: 'asha' },
  { from: 'checker', to: 'pharmacy', branch: 'asha', label: 'Mild' },      // NEW
  { from: 'internet', to: 'registration', branch: 'internet' },
  { from: 'registration', to: 'ai', branch: 'internet' },
  { from: 'ai', to: 'pharmacy', branch: 'internet', label: 'Mild' },       // NEW (tagged now)
  { from: 'ai', to: 'appointment', branch: 'internet' },
  { from: 'appointment', to: 'hospital', branch: 'internet' },
  { from: 'appointment', to: 'video', branch: 'internet' }
];

let dashOffset = 0;
const travelSpeed = 0.004;

function drawArrowhead(x, y, angle, color) {
  const size = 10;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-size, size / 2);
  ctx.lineTo(-size, -size / 2);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawFlows() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 10]);
  ctx.lineDashOffset = -dashOffset;

  flows.forEach(flow => {
    const start = getNodeCenter(flow.from);
    const end = getNodeCenter(flow.to);
    const [c1, c2] = branchColors[flow.branch] || branchColors.default;
    const grad = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
    grad.addColorStop(0, c1);
    grad.addColorStop(1, c2);
    ctx.strokeStyle = grad;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    const midX = (start.x + end.x) / 2;
    const midY = (start.y + end.y) / 2;
    ctx.quadraticCurveTo(midX, midY - 50, end.x, end.y);
    ctx.stroke();

    // moving arrow
    const t = ((Date.now() / 20) % 100) / 100;
    const x = start.x + (end.x - start.x) * t;
    const y = start.y + (end.y - start.y) * t;
    const angle = Math.atan2(end.y - start.y, end.x - start.x);
    drawArrowhead(x, y, angle, c2);

    // label
    if (flow.label) {
      ctx.save();
      ctx.font = 'bold 14px sans-serif';
      ctx.fillStyle = 'red'; // label color
      ctx.textAlign = 'center';
      ctx.fillText(flow.label, midX, midY - 60);
      ctx.restore();
    }
  });

  dashOffset += 2;
}

function animateTravelers() {
  travelers.forEach(traveler => {
    const path = traveler.path;
    if (traveler.segment >= path.length - 1) {
      traveler.segment = 0;
      traveler.progress = 0;
    }
    const fromNode = getNodeCenter(path[traveler.segment]);
    const toNode = getNodeCenter(path[traveler.segment + 1]);
    traveler.progress += travelSpeed;
    if (traveler.progress >= 1) {
      traveler.progress = 0;
      traveler.segment++;
      const el = document.getElementById(path[traveler.segment]);
      if (el) {
        el.classList.add('active-node');
        setTimeout(() => el.classList.remove('active-node'), 800);
      }
    }
    const x = fromNode.x + (toNode.x - fromNode.x) * traveler.progress;
    const y = fromNode.y + (toNode.y - fromNode.y) * traveler.progress;
    traveler.el.style.left = `${x}px`;
    traveler.el.style.top = `${y}px`;
  });
}

function loop() {
  drawFlows();
  animateTravelers();
  requestAnimationFrame(loop);
}

loop();
