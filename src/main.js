document.addEventListener('DOMContentLoaded', () => {
  const websiteBtn = document.querySelector('#website-btn');
  const instagramBtn = document.querySelector('#instagram-btn');
  const telegramBtn = document.querySelector('#telegram-btn');
  const websiteRipple = document.querySelector('#website-ripple');
  const targetAnchor = document.querySelector('#target-anchor');

  const buttons = [
    { el: websiteBtn, delay: 0, targetPos: '0 0.35 0.01', url: 'https://milliybrendagency.uz' },
    { el: instagramBtn, delay: 100, targetPos: '0.38 0.1 0.01', url: 'https://instagram.com/milliybrend_sam' },
    { el: telegramBtn, delay: 200, targetPos: '0.38 -0.15 0.01', url: 'https://t.me/MBreklam' }
  ];

  let idleAnimationId = null;
  let isTargetVisible = false;

  // --- Animation Helpers ---

  const animate = (el, property, to, duration, delay = 0, easing = 'easeOutQuad') => {
    if (!el) return;
    el.setAttribute('animation__' + property, {
      property: property,
      to: to,
      dur: duration,
      delay: delay,
      easing: easing,
      enabled: true
    });
  };

  const stopAnimations = (el) => {
    if (!el || !el.components) return;
    const components = Object.keys(el.components).filter(c => c.startsWith('animation__'));
    components.forEach(c => el.removeAttribute(c));
  };

  // --- Reveal Sequence (Premium: 400-500ms) ---

  const triggerReveal = () => {
    buttons.forEach((btn) => {
      if (!btn.el) return;

      // Reveal main button using scale transition (from 0.0001 to 1.0)
      animate(btn.el, 'scale', '1 1 1', 450, btn.delay, 'easeOutBack');

      // Fade in the material opacity directly on the element
      animate(btn.el, 'material.opacity', 0.9, 500, btn.delay, 'easeOutQuad');

      // Position correction (slight float up to finalPos)
      const finalY = parseFloat(btn.targetPos.split(' ')[1]);
      const startY = finalY - 0.05;
      const currentPos = btn.el.getAttribute('position') || { x: 0, y: 0, z: 0 };
      btn.el.setAttribute('position', { x: currentPos.x, y: startY, z: currentPos.z });
      animate(btn.el, 'position', btn.targetPos, 500, btn.delay, 'easeOutCubic');
    });

    // Start idle loop after reveal
    setTimeout(() => {
      if (isTargetVisible) startIdleLoop();
    }, 800);
  };

  // --- Exit Sequence (Clean) ---

  const triggerExit = () => {
    isTargetVisible = false;
    stopIdleLoop();

    buttons.forEach((btn) => {
      if (!btn.el) return;
      // "Hide" using scale modulation for better raycaster stability than visible=false
      animate(btn.el, 'scale', '0.0001 0.0001 0.0001', 250, 0, 'easeInQuad');
      animate(btn.el, 'material.opacity', 0, 200);
    });
  };

  // --- Idle Floating Animation (Extremely Subtle) ---

  const startIdleLoop = () => {
    if (idleAnimationId) return;
    const startTime = Date.now();

    const loop = () => {
      if (!isTargetVisible) return;

      const elapsed = Date.now() - startTime;
      buttons.forEach((btn, index) => {
        if (!btn.el) return;
        const phaseShift = index * 0.8;
        const individualFloat = Math.sin((elapsed / 2500) + phaseShift) * 0.005;

        const currentPos = btn.el.getAttribute('position');
        if (currentPos) {
          const targetY = parseFloat(btn.targetPos.split(' ')[1]);
          btn.el.setAttribute('position', {
            x: currentPos.x,
            y: targetY + individualFloat,
            z: currentPos.z
          });
        }
      });
      idleAnimationId = requestAnimationFrame(loop);
    };
    idleAnimationId = requestAnimationFrame(loop);
  };

  const stopIdleLoop = () => {
    if (idleAnimationId) {
      cancelAnimationFrame(idleAnimationId);
      idleAnimationId = null;
    }
  };

  // --- Interaction Feedback (Robust Fix: Immediate Link Opening) ---

  const setupInteractions = () => {
    buttons.forEach(btn => {
      if (!btn.el) return;

      // Mouse Events for debugging
      btn.el.addEventListener('mouseenter', () => console.log(`Hover start: ${btn.el.id}`));
      btn.el.addEventListener('mouseleave', () => console.log(`Hover end: ${btn.el.id}`));
      btn.el.addEventListener('mousedown', () => console.log(`Mousedown: ${btn.el.id}`));

      btn.el.addEventListener('click', (evt) => {
        if (!isTargetVisible) return;

        console.log(`CRITICAL: Button clicked: ${btn.el.id}`);

        // FIX: IMMEDIATELY open the link. 
        // Mobile browsers (Safari/Chrome) block windows.open if called from a timer/callback.
        window.open(btn.url, '_blank');

        // Tactile animation runs in parallel for visual satisfaction
        animate(btn.el, 'scale', '0.94 0.94 0.94', 100, 0, 'easeInQuad');
        setTimeout(() => {
          if (isTargetVisible && btn.el) {
            animate(btn.el, 'scale', '1 1 1', 120, 0, 'easeOutBack');
          }
        }, 100);
      });
    });
  };

  // --- Tracking Event Bindings ---

  if (targetAnchor) {
    targetAnchor.addEventListener('targetFound', () => {
      console.log('Premium AR Target Found');
      isTargetVisible = true;
      triggerReveal();
    });

    targetAnchor.addEventListener('targetLost', () => {
      console.log('Premium AR Target Lost');
      triggerExit();
    });
  }

  setupInteractions();
});
