const colors = [
  { name: 'CYAN', hex: '#38d9ff' },
  { name: 'PINK', hex: '#ff4fa3' },
  { name: 'YELLOW', hex: '#ffd447' },
  { name: 'PURPLE', hex: '#a78bfa' },
  { name: 'GREEN', hex: '#5ce0a0' },
  { name: 'ORANGE', hex: '#ff9855' }
];

const $ = id => document.getElementById(id);
let score = 0;
let time = 30;
let running = false;
let target = null;
let roundTimer = null;
let best = Number(localStorage.getItem('cws-color-dash-best') || 0);

$('bestScore').textContent = best;
$('roomLabel').textContent = 'SINGLE PLAYER · SOLO MODE';

function newRound() {
  target = colors[Math.floor(Math.random() * colors.length)];
  $('targetName').textContent = target.name;
  $('targetName').style.color = target.hex;

  const choices = [target];
  const others = colors.filter(color => color.name !== target.name);
  while (choices.length < 4) {
    const index = Math.floor(Math.random() * others.length);
    choices.push(others.splice(index, 1)[0]);
  }
  choices.sort(() => Math.random() - 0.5);

  $('tiles').innerHTML = choices.map(color =>
    `<button class="tile" aria-label="${color.name}" data-color="${color.name}" style="background:${color.hex}" disabled></button>`
  ).join('');

  document.querySelectorAll('.tile').forEach(tile => {
    tile.disabled = !running;
    tile.addEventListener('click', () => {
      if (!running) return;
      if (tile.dataset.color === target.name) {
        score++;
        $('score').textContent = score;
        $('message').textContent = 'Perfect! +1 point';
      } else {
        $('message').textContent = 'Oops! Keep going.';
      }
      newRound();
    });
  });
}

function startGame() {
  clearInterval(roundTimer);
  score = 0;
  time = 30;
  running = true;
  $('score').textContent = score;
  $('timer').textContent = time;
  $('message').textContent = 'Go! Find the matching color.';
  $('startRoundBtn').textContent = 'RESTART GAME';
  newRound();

  roundTimer = setInterval(() => {
    time--;
    $('timer').textContent = time;
    if (time <= 0) finishGame();
  }, 1000);
}

function finishGame() {
  running = false;
  clearInterval(roundTimer);
  document.querySelectorAll('.tile').forEach(tile => tile.disabled = true);
  $('targetName').textContent = 'TIME UP!';
  $('targetName').style.color = '#ffffff';

  if (score > best) {
    best = score;
    localStorage.setItem('cws-color-dash-best', String(best));
    $('bestScore').textContent = best;
    $('message').textContent = `New best score: ${score}! Amazing run!`;
  } else {
    $('message').textContent = `Game over! You scored ${score}. Best: ${best}.`;
  }
  $('startRoundBtn').textContent = 'PLAY AGAIN';
}

$('startRoundBtn').addEventListener('click', startGame);
newRound();
$('tiles').innerHTML = '';
$('targetName').textContent = 'READY?';
$('message').textContent = 'Press START GAME when you are ready.';
$('startRoundBtn').textContent = 'START GAME';
