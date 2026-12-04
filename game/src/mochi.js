// Mochi the mascot: an orange cat drawn on canvas, nothing more than a
// mascot — he cheers, naps and celebrates, but he is never the game itself.
// Moods: idle | happy | sleepy | excited | celebrate.
export function drawMochi(ctx, w, h, mood, t) {
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const ground = h * 0.86;
  const bounce = mood === 'happy' ? Math.abs(Math.sin(t * 0.012)) * 10
    : mood === 'excited' ? Math.abs(Math.sin(t * 0.02)) * 14
    : mood === 'celebrate' ? Math.abs(Math.sin(t * 0.016)) * 18 : 0;
  const bobY = -bounce;

  // Soft shadow.
  ctx.fillStyle = 'rgba(60,40,20,0.15)';
  ctx.beginPath();
  ctx.ellipse(cx, ground + 6, 62 - bounce * 0.4, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tail (wags faster when happy/excited).
  const wagSpeed = mood === 'sleepy' ? 0.0012 : mood === 'idle' ? 0.002 : 0.006;
  const wag = Math.sin(t * wagSpeed) * 14;
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 52, ground - 18);
  ctx.quadraticCurveTo(cx + 92, ground - 40 + wag, cx + 78, ground - 78 + wag);
  ctx.stroke();
  ctx.strokeStyle = '#f6a94c';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(cx + 52, ground - 18);
  ctx.quadraticCurveTo(cx + 88, ground - 38 + wag, cx + 76, ground - 72 + wag);
  ctx.stroke();

  // Body (sitting).
  ctx.fillStyle = '#f39c3d';
  ctx.beginPath();
  ctx.ellipse(cx, ground - 34 + bobY, 56, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly.
  ctx.fillStyle = '#fbe3c2';
  ctx.beginPath();
  ctx.ellipse(cx, ground - 26 + bobY, 34, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  // Paws.
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.ellipse(cx - 34, ground - 2 + bobY, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + 34, ground - 2 + bobY, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  if (mood === 'celebrate') {
    // Paws up in the air.
    ctx.beginPath();
    ctx.ellipse(cx - 46, ground - 84 + bobY, 13, 9, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 46, ground - 84 + bobY, 13, 9, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ears.
  const earY = ground - 96 + bobY;
  ctx.fillStyle = '#f39c3d';
  ctx.beginPath();
  ctx.moveTo(cx - 42, earY + 16);
  ctx.lineTo(cx - 48, earY - 22);
  ctx.lineTo(cx - 14, earY + 6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 42, earY + 16);
  ctx.lineTo(cx + 48, earY - 22);
  ctx.lineTo(cx + 14, earY + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f6b8c1';
  ctx.beginPath();
  ctx.moveTo(cx - 40, earY + 10);
  ctx.lineTo(cx - 44, earY - 12);
  ctx.lineTo(cx - 22, earY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 40, earY + 10);
  ctx.lineTo(cx + 44, earY - 12);
  ctx.lineTo(cx + 22, earY + 4);
  ctx.closePath();
  ctx.fill();

  // Head.
  ctx.fillStyle = '#f6a94c';
  ctx.beginPath();
  ctx.arc(cx, ground - 78 + bobY, 46, 0, Math.PI * 2);
  ctx.fill();
  // Stripes.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 18, ground - 118 + bobY);
  ctx.lineTo(cx - 14, ground - 106 + bobY);
  ctx.moveTo(cx, ground - 122 + bobY);
  ctx.lineTo(cx, ground - 109 + bobY);
  ctx.moveTo(cx + 18, ground - 118 + bobY);
  ctx.lineTo(cx + 14, ground - 106 + bobY);
  ctx.stroke();

  // Face.
  const eyeY = ground - 84 + bobY;
  if (mood === 'sleepy') {
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 26, eyeY);
    ctx.quadraticCurveTo(cx - 18, eyeY + 5, cx - 10, eyeY);
    ctx.moveTo(cx + 10, eyeY);
    ctx.quadraticCurveTo(cx + 18, eyeY + 5, cx + 26, eyeY);
    ctx.stroke();
    // Zzz.
    ctx.fillStyle = '#7a6a8a';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('z', cx + 52, eyeY - 18 + Math.sin(t * 0.002) * 4);
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('z', cx + 64, eyeY - 34);
  } else if (mood === 'happy' || mood === 'excited' || mood === 'celebrate') {
    // Happy closed eyes: ^ ^
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx - 18, eyeY + 2, 8, Math.PI, 0);
    ctx.arc(cx + 18, eyeY + 2, 8, Math.PI, 0);
    ctx.stroke();
  } else {
    // Open eyes, slow blink.
    const blink = (t % 3600) < 140 ? 0.25 : 1;
    ctx.fillStyle = '#3a2a18';
    ctx.beginPath();
    ctx.ellipse(cx - 18, eyeY, 5, 6 * blink, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 18, eyeY, 5, 6 * blink, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Nose + mouth.
  ctx.fillStyle = '#d96a7a';
  ctx.beginPath();
  ctx.moveTo(cx - 6, eyeY + 12);
  ctx.lineTo(cx + 6, eyeY + 12);
  ctx.lineTo(cx, eyeY + 19);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx, eyeY + 19);
  ctx.quadraticCurveTo(cx, eyeY + 26, cx - 8, eyeY + 25);
  ctx.moveTo(cx, eyeY + 19);
  ctx.quadraticCurveTo(cx, eyeY + 26, cx + 8, eyeY + 25);
  ctx.stroke();
  if (mood === 'excited' || mood === 'celebrate') {
    // Open happy mouth.
    ctx.fillStyle = '#8a3a3a';
    ctx.beginPath();
    ctx.ellipse(cx, eyeY + 28, 9, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Whiskers.
  ctx.strokeStyle = 'rgba(90,58,26,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 34, eyeY + 8);
  ctx.lineTo(cx - 62, eyeY + 2);
  ctx.moveTo(cx - 34, eyeY + 16);
  ctx.lineTo(cx - 60, eyeY + 18);
  ctx.moveTo(cx + 34, eyeY + 8);
  ctx.lineTo(cx + 62, eyeY + 2);
  ctx.moveTo(cx + 34, eyeY + 16);
  ctx.lineTo(cx + 60, eyeY + 18);
  ctx.stroke();
}
