class Particle {
  constructor(x, y, color, size) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.size = size;
    this.velocity = {
      x: Math.random() * 6 - 3,
      y: Math.random() * 6 - 3
    };
    this.alpha = 1;
    this.decay = Math.random() * 0.015 + 0.005;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.restore();
  }

  update() {
    this.x += this.velocity.x;
    this.y += this.velocity.y;
    this.velocity.y += 0.05;
    this.alpha -= this.decay;
    this.size *= 0.99;
  }
}

class Firework {
  constructor(x, y, targetY, color, dynamic = false) {
    this.x = x;
    this.y = y;
    this.targetY = targetY;
    this.color = color;
    this.dynamic = dynamic;
    this.particles = [];
    this.rocketParticles = [];
    this.exploded = false;
    this.rocketSpeed = 5 + Math.random() * 5;
  }

  createRocketParticles() {
    for (let i = 0; i < 20; i++) {
      const particle = new Particle(
        this.x,
        this.y,
        this.color,
        Math.random() * 2 + 1
      );
      particle.velocity = {
        x: Math.random() * 2 - 1,
        y: Math.random() * 2 + 3
      };
      this.rocketParticles.push(particle);
    }
  }

  createExplosionParticles() {
    const particleCount = 200;
    const hue = Math.random() * 360;
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const speed = Math.random() * 5 + 2;
      const size = Math.random() * 3 + 1;
      const color = this.dynamic ? `hsl(${hue}, 50%, 50%)` : this.color;
      const particle = new Particle(this.x, this.y, color, size);
      particle.velocity = {
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed
      };
      this.particles.push(particle);
    }
  }

  update(ctx) {
    if (!this.exploded) {
      this.y -= this.rocketSpeed;
      this.createRocketParticles();
      if (this.y <= this.targetY) {
        this.exploded = true;
        this.createExplosionParticles();
      }
    }

    this.rocketParticles = this.rocketParticles.filter(
      particle => particle.alpha > 0
    );
    this.rocketParticles.forEach(particle => {
      particle.update();
      particle.draw(ctx);
    });

    this.particles = this.particles.filter(particle => particle.alpha > 0);
    this.particles.forEach(particle => {
      particle.update();
      particle.draw(ctx);
    });
  }

  isFinished() {
    return (
      this.exploded &&
      this.particles.length === 0 &&
      this.rocketParticles.length === 0
    );
  }
}

class FireworksDisplay {
  constructor() {
    this.canvas = document.getElementById('fireworksCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.fireworks = [];
    this.params = {
      color: '#ffffff',
      launch: () => {
        const x = Math.random() * this.canvas.width;
        const targetY = Math.random() * this.canvas.height * 0.3;
        this.createFirework(
          x,
          this.canvas.height,
          targetY,
          this.params.color,
          false
        );
      }
    };
  }

  init() {
    this.resizeCanvas();
    this.setupEventListeners();
    this.startAnimation();
    this.launchFireworks();
  }

  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  createFirework(x, y, targetY, color, dynamic = false) {
    const firework = new Firework(x, y, targetY, color, dynamic);
    this.fireworks.push(firework);
  }

  animate() {
    const gradient = this.ctx.createRadialGradient(
      this.canvas.width / 2,
      this.canvas.height / 2,
      0,
      this.canvas.width / 2,
      this.canvas.height / 2,
      Math.max(this.canvas.width, this.canvas.height)
    );
    gradient.addColorStop(0, '#00111a');
    gradient.addColorStop(1, '#000000');

    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.fireworks = this.fireworks.filter(firework => !firework.isFinished());
    this.fireworks.forEach(firework => firework.update(this.ctx));

    requestAnimationFrame(() => this.animate());
  }

  launchFireworks() {
    setInterval(() => {
      const x = Math.random() * this.canvas.width;
      const targetY = Math.random() * this.canvas.height * 0.3;
      this.createFirework(x, this.canvas.height, targetY, null, true);
    }, 800);
  }

  setupEventListeners() {
    window.addEventListener('resize', () => this.resizeCanvas());
    this.canvas.addEventListener('click', e => {
      const x = e.clientX;
      const targetY = Math.random() * this.canvas.height * 0.3;
      this.createFirework(
        x,
        this.canvas.height,
        targetY,
        this.params.color,
        false
      );
    });
  }

  startAnimation() {
    this.animate();
  }
}

function initFireworks() {
  const display = new FireworksDisplay();
  display.init();
}

document.addEventListener('DOMContentLoaded', initFireworks);
