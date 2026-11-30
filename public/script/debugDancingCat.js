/**
 * Controls the debug-only animated cat that bounces around the window.
 * Physic so ? I put it :)
 */
window.debugDancingCat = (() => {
  const catId = "debugDancingCat";
  const speedX = 270;
  const speedY = 220;
  let animationFrame = 0;
  let cat = null;
  let x = 12;
  let y = 0;
  let velocityX = speedX;
  let velocityY = -speedY;
  let previousTime = 0;

  /**
   * Moves the cat and reverses its direction when it reaches a viewport edge.
   *
   * @param {number} timestamp - Animation frame timestamp.
   */
  function animate(timestamp) {
    if (!cat || cat.hidden) {
      animationFrame = 0;
      return;
    }

    const elapsed = previousTime ? Math.min((timestamp - previousTime) / 1000, 0.05) : 0;
    previousTime = timestamp;

    const maxX = Math.max(0, window.innerWidth - cat.offsetWidth);
    const maxY = Math.max(0, window.innerHeight - cat.offsetHeight);
    x += velocityX * elapsed;
    y += velocityY * elapsed;

    if (x <= 0 || x >= maxX) {
      x = Math.max(0, Math.min(x, maxX));
      velocityX *= -1;
    }
    if (y <= 0 || y >= maxY) {
      y = Math.max(0, Math.min(y, maxY));
      velocityY *= -1;
    }

    cat.style.left = `${x}px`;
    cat.style.top = `${y}px`;
    animationFrame = window.requestAnimationFrame(animate);
  }

  /**
   * Clamps the cat back into the viewport after a resize.
   */
  function handleResize() {
    if (!cat || cat.hidden) return;

    x = Math.min(x, Math.max(0, window.innerWidth - cat.offsetWidth));
    y = Math.min(y, Math.max(0, window.innerHeight - cat.offsetHeight));
    cat.style.left = `${x}px`;
    cat.style.top = `${y}px`;
  }

  /**
   * Creates and starts the bouncing cat when debug mode is active.
   */
  function start() {
    if (localStorage.getItem("DEBUG_MODE") !== "true") return;

    cat = document.getElementById(catId);
    if (!cat) {
      cat = document.createElement("div");
      cat.id = catId;
      cat.className = "debug-dancing-cat";
      const image = document.createElement("img");
      image.src = "assets/dancingCat.gif";
      image.alt = "Dancing cat";
      image.addEventListener("load", handleResize, {once: true});
      cat.appendChild(image);
      document.body.appendChild(cat);
    }

    cat.hidden = false;
    x = Math.min(12, Math.max(0, window.innerWidth - cat.offsetWidth));
    y = Math.min(window.innerHeight * 0.58, Math.max(0, window.innerHeight - cat.offsetHeight));
    cat.style.left = `${x}px`;
    cat.style.top = `${y}px`;
    previousTime = 0;

    if (!animationFrame && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      animationFrame = window.requestAnimationFrame(animate);
    }
  }

  /**
   * Stops movement and hides the cat after a download ends.
   */
  function stop() {
    if (animationFrame) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    }
    if (cat) cat.hidden = true;
    previousTime = 0;
  }

  window.addEventListener("resize", handleResize);

  return {start, stop};
})();
