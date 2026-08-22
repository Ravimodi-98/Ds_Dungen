import { GameLoop } from './engine/GameLoop';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  if (!canvas) return;

  canvas.width = 1000;
  canvas.height = 650;

  const game = new GameLoop(canvas);
  game.start();

  // Prevent default pinch/zoom gestures on mobile canvas
  canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
});
