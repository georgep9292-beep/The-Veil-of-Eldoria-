
export class GameControls {
  constructor(player) {
    this.player = player;
    this.createJoystick();
  }

  createJoystick() {
    const base = document.createElement('div');

    Object.assign(base.style, {
      position: 'fixed',
      left: '35px',
      bottom: '40px',
      width: '125px',
      height: '125px',
      borderRadius: '50%',
      background: 'rgba(220,210,180,0.2)',
      border: '2px solid rgba(220,210,180,0.6)',
      touchAction: 'none',
      zIndex: '1000'
    });

    const stick = document.createElement('div');

    Object.assign(stick.style, {
      position: 'absolute',
      width: '48px',
      height: '48px',
      left: '36px',
      top: '36px',
      borderRadius: '50%',
      background: 'rgba(220,210,180,0.8)',
      border: '2px solid #fff',
      pointerEvents: 'none'
    });

    base.appendChild(stick);
    document.body.appendChild(base);

    let activePointer = null;

    const move = event => {
      if (event.pointerId !== activePointer) return;

      const rect = base.getBoundingClientRect();

      let x = event.clientX - (rect.left + rect.width / 2);
      let y = event.clientY - (rect.top + rect.height / 2);

      const max = 38;
      const length = Math.hypot(x, y);

      if (length > max) {
        x = x / length * max;
        y = y / length * max;
      }

      stick.style.transform =
        `translate(${x}px, ${y}px)`;

      this.player.setJoystick(
        x / max,
        y / max
      );
    };

    base.addEventListener('pointerdown', event => {
      event.preventDefault();
      event.stopPropagation();

      if (activePointer !== null) return;

      activePointer = event.pointerId;
      base.setPointerCapture(activePointer);
      move(event);
    });

    base.addEventListener('pointermove', move);

    const release = event => {
      if (event.pointerId !== activePointer) return;

      activePointer = null;
      stick.style.transform = 'translate(0px, 0px)';
      this.player.setJoystick(0, 0);
    };

    base.addEventListener('pointerup', release);
    base.addEventListener('pointercancel', release);
  }
}
