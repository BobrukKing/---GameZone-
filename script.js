const pages = [...document.querySelectorAll('.page-section')];
const routeLinks = [...document.querySelectorAll('[data-route]')];
const menuToggle = document.querySelector('#menuToggle');
const mainNav = document.querySelector('#mainNav');

function navigate(route) {
	const target = document.querySelector(`[data-page="${route}"]`);
	if (!target) return;
	pages.forEach((page) => page.classList.toggle('active', page === target));
	document.querySelectorAll('.nav-link').forEach((link) => link.classList.toggle('active', link.dataset.route === route));
	mainNav.classList.remove('open');
	menuToggle.setAttribute('aria-expanded', 'false');
	window.scrollTo({ top: 0, behavior: 'smooth' });
}
routeLinks.forEach((link) => link.addEventListener('click', (event) => {
	const route = link.dataset.route;
	if (!route) return;
	event.preventDefault();
	history.pushState({ route }, '', `#${route}`);
	navigate(route);
}));
menuToggle.addEventListener('click', () => {
	const open = mainNav.classList.toggle('open');
	menuToggle.setAttribute('aria-expanded', String(open));
});
window.addEventListener('popstate', () => navigate(location.hash.slice(1) || 'home'));
navigate(location.hash.slice(1) || 'home');

const ticBoard = document.querySelector('#ticBoard');
const ticMessage = document.querySelector('#ticMessage');
const turnIndicator = document.querySelector('#turnIndicator');
const difficultyPicker = document.querySelector('#difficultyPicker');
const modeButtons = [...document.querySelectorAll('.mode-btn')];
const winningLines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
let ticState = Array(9).fill('');
let currentPlayer = 'X';
let ticOver = false;
let ticMode = 'friend';
let botDifficulty = 'easy';
let botTimer;
function getWinner(state) {
	const line = winningLines.find(([a, b, c]) => state[a] && state[a] === state[b] && state[a] === state[c]);
	return line ? { player: state[line[0]], line } : state.every(Boolean) ? { player: 'draw', line: [] } : null;
}
function renderTicBoard() {
	ticBoard.innerHTML = '';
	ticState.forEach((value, index) => {
		const cell = document.createElement('button');
		cell.type = 'button';
		cell.className = `tic-cell ${value.toLowerCase()}`;
		cell.disabled = Boolean(value) || ticOver || (ticMode === 'bot' && currentPlayer === 'O');
		cell.textContent = value;
		cell.setAttribute('aria-label', `Клітинка ${index + 1}${value ? `, ${value}` : ''}`);
		cell.addEventListener('click', () => makeTicMove(index));
		ticBoard.appendChild(cell);
	});
	turnIndicator.innerHTML = ticOver ? 'Гру завершено' : `Хід: <strong class="turn-${currentPlayer.toLowerCase()}">${currentPlayer}</strong><span>•</span> ${ticMode === 'bot' && currentPlayer === 'O' ? 'Бот думає' : ticMode === 'bot' ? 'Ти граєш за X' : `Гравець ${currentPlayer === 'X' ? '1' : '2'}`}`;
}
function finishTic(result) {
	ticOver = true;
	if (result.player === 'draw') ticMessage.textContent = 'Нічия! Поле заповнене.';
	else if (ticMode === 'bot') ticMessage.textContent = result.player === 'X' ? 'Ти переміг бота! 🎉' : 'Бот переміг. Спробуй ще раз!';
	else ticMessage.textContent = `Гравець ${result.player} переміг! 🎉`;
	ticMessage.classList.toggle('win', result.player === 'X' || (ticMode === 'friend' && result.player));
}
function makeTicMove(index, allowBot = false) {
	if (ticState[index] || ticOver || (ticMode === 'bot' && currentPlayer === 'O' && !allowBot)) return;
	ticState[index] = currentPlayer;
	const result = getWinner(ticState);
	if (result) finishTic(result);
	else {
		currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
		ticMessage.textContent = ticMode === 'bot' && currentPlayer === 'O' ? 'Бот обирає клітинку...' : `Хід гравця ${currentPlayer}`;
		if (ticMode === 'bot' && currentPlayer === 'O') makeBotMove();
	}
	renderTicBoard();
}
function emptyCells(state) { return state.map((value, index) => value ? null : index).filter((index) => index !== null); }
function randomBotMove() { const cells = emptyCells(ticState); return cells[Math.floor(Math.random() * cells.length)]; }
function winningMove(player) {
	return emptyCells(ticState).find((index) => { const trial = [...ticState]; trial[index] = player; return getWinner(trial)?.player === player; });
}
function mediumBotMove() { return winningMove('O') ?? winningMove('X') ?? randomBotMove(); }
function minimax(state, maximizing) {
	const result = getWinner(state);
	if (result?.player === 'O') return 10;
	if (result?.player === 'X') return -10;
	if (result?.player === 'draw') return 0;
	const scores = emptyCells(state).map((index) => { const trial = [...state]; trial[index] = maximizing ? 'O' : 'X'; return minimax(trial, !maximizing); });
	return maximizing ? Math.max(...scores) : Math.min(...scores);
}
function impossibleBotMove() {
	let bestScore = -Infinity;
	let bestMove = emptyCells(ticState)[0];
	emptyCells(ticState).forEach((index) => { const trial = [...ticState]; trial[index] = 'O'; const score = minimax(trial, false); if (score > bestScore) { bestScore = score; bestMove = index; } });
	return bestMove;
}
function makeBotMove() {
	if (ticOver || ticMode !== 'bot' || currentPlayer !== 'O') return;
	const move = botDifficulty === 'impossible' ? impossibleBotMove() : botDifficulty === 'medium' ? mediumBotMove() : randomBotMove();
	if (move !== undefined) makeTicMove(move, true);
}
function resetTic() {
	clearTimeout(botTimer); ticState = Array(9).fill(''); currentPlayer = 'X'; ticOver = false;
	ticMessage.className = 'game-message'; ticMessage.textContent = 'Зробіть свій перший хід'; renderTicBoard();
}
modeButtons.forEach((button) => button.addEventListener('click', () => {
	ticMode = button.dataset.mode;
	modeButtons.forEach((item) => item.classList.toggle('active', item === button));
	difficultyPicker.classList.toggle('visible', ticMode === 'bot');
	document.querySelector('#ticOpponentStat').textContent = ticMode === 'bot' ? '1' : '2';
	document.querySelector('#ticIntro').textContent = ticMode === 'bot' ? 'Обери складність і перевір, чи зможеш переграти систему.' : 'Двоє гравців. Одне поле. Нуль місця для помилок.';
	resetTic();
}));
document.querySelector('#botDifficulty').addEventListener('change', (event) => { botDifficulty = event.target.value; resetTic(); });
document.querySelector('#resetTic').addEventListener('click', resetTic);
renderTicBoard();

const guessInput = document.querySelector('#guessInput');
const guessHint = document.querySelector('#guessHint');
const guessOrb = document.querySelector('#guessOrb');
const attemptCount = document.querySelector('#attemptCount');
const attemptLimitLabel = document.querySelector('#attemptLimitLabel');
const guessPanel = document.querySelector('.guess-panel');
let secretNumber;
let attempts;
let attemptLimit;
function selectedLimit() { return Number(document.querySelector('input[name="attemptLimit"]:checked').value); }
function resetGuess() {
	secretNumber = Math.floor(Math.random() * 100) + 1; attempts = 0; attemptLimit = selectedLimit();
	attemptCount.textContent = '0'; attemptLimitLabel.textContent = attemptLimit || '∞'; document.querySelector('#guessLimitStat').textContent = attemptLimit || '∞';
	guessHint.textContent = 'Я загадав число. Твій хід.'; guessOrb.textContent = '?'; guessInput.value = '';
	guessInput.disabled = false; document.querySelector('#checkGuess').disabled = false; guessPanel.classList.remove('is-won', 'is-lost');
}
function endGuess(won) {
	guessInput.disabled = true; document.querySelector('#checkGuess').disabled = true; guessOrb.textContent = secretNumber;
	guessPanel.classList.add(won ? 'is-won' : 'is-lost'); guessHint.textContent = won ? `Влучив! Це було число ${secretNumber}. 🏆` : `Спроби закінчилися. Загадане число: ${secretNumber}.`;
}
function checkGuess() {
	const value = Number(guessInput.value);
	if (!value || value < 1 || value > 100) { guessHint.textContent = 'Введи число від 1 до 100.'; return; }
	attempts += 1; attemptCount.textContent = attempts;
	if (value === secretNumber) endGuess(true);
	else if (attemptLimit && attempts >= attemptLimit) endGuess(false);
	else { guessHint.textContent = value < secretNumber ? 'Загадане число БІЛЬШЕ ↑' : 'Загадане число МЕНШЕ ↓'; guessInput.select(); }
}
document.querySelectorAll('input[name="attemptLimit"]').forEach((input) => input.addEventListener('change', resetGuess));
document.querySelector('#checkGuess').addEventListener('click', checkGuess);
guessInput.addEventListener('keydown', (event) => { if (event.key === 'Enter') checkGuess(); });
document.querySelector('#resetGuess').addEventListener('click', resetGuess);
resetGuess();

const diceFaces = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
let diceRolling = false;
const diceCountSelect = document.querySelector('#diceCount');
const diceMaxScore = document.querySelector('#diceMaxScore');
function updateDiceMaxScore() {
	diceMaxScore.textContent = Number(diceCountSelect.value) * 6;
}
function makeDie(value, rolling = false) {
	const die = document.createElement('div'); die.className = `die${rolling ? ' rolling' : ''}`; die.setAttribute('aria-label', `Кубик: ${value}`);
	for (let index = 0; index < 9; index += 1) { const pip = document.createElement('span'); if (diceFaces[value].includes(index)) pip.className = 'pip'; die.appendChild(pip); }
	return die;
}
function rollDice() {
	if (diceRolling) return;
	diceRolling = true; const button = document.querySelector('#rollDice'); const panel = document.querySelector('.dice-panel'); const count = Number(document.querySelector('#diceCount').value);
	const values = Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1); const stage = document.querySelector('#diceStage');
	button.disabled = true; panel.classList.remove('result-ready'); stage.innerHTML = ''; values.forEach((value) => stage.appendChild(makeDie(value, true)));
	setTimeout(() => {
		const total = values.reduce((sum, value) => sum + value, 0);
		const maximum = count * 6;
		const ratio = total / maximum;
		const rating = ratio > .75 ? 'Гарний кидок!' : ratio < .25 ? 'Поганий кидок' : 'Нормальний кидок';
		stage.innerHTML = ''; values.forEach((value) => stage.appendChild(makeDie(value)));
		document.querySelector('#diceTotal').textContent = total;
		document.querySelector('#diceStatus').textContent = `Випало: ${values.join(' + ')}. ${rating}`;
		document.querySelector('#diceStatus').className = `dice-status ${rating === 'Гарний кидок!' ? 'status-good' : rating === 'Поганий кидок' ? 'status-bad' : 'status-normal'}`;
		panel.classList.add('result-ready'); button.disabled = false; diceRolling = false;
	}, 1450);
}
document.querySelector('#rollDice').addEventListener('click', rollDice);
diceCountSelect.addEventListener('change', updateDiceMaxScore);
updateDiceMaxScore();
document.querySelector('#diceStage').innerHTML = '<div class="die"><span class="pip"></span></div><div class="die"><span class="pip"></span><span class="pip"></span></div>';

const snakeCanvas = document.querySelector('#snakeCanvas');
const snakeContext = snakeCanvas.getContext('2d');
const snakeGridSize = 20;
const snakeCellSize = snakeCanvas.width / snakeGridSize;
let snake = [];
let snakeFood = { x: 14, y: 10 };
let snakeDirection = { x: 1, y: 0 };
let nextSnakeDirection = { x: 1, y: 0 };
let snakeScore = 0;
let snakeTimer;
let snakeRunning = false;
let snakeHighScore = Number(localStorage.getItem('gamezoneSnakeHighScore') || 0);
const snakeScoreEls = [document.querySelector('#snakeScore'), document.querySelector('#snakeScorePanel')];
const snakeHighEls = [document.querySelector('#snakeHighScore'), document.querySelector('#snakeHighPanel')];
function updateSnakeScores() { snakeScoreEls.forEach((element) => { element.textContent = snakeScore; }); snakeHighEls.forEach((element) => { element.textContent = snakeHighScore; }); }
function placeSnakeFood() { do { snakeFood = { x: Math.floor(Math.random() * snakeGridSize), y: Math.floor(Math.random() * snakeGridSize) }; } while (snake.some((part) => part.x === snakeFood.x && part.y === snakeFood.y)); }
function drawSnake() {
	snakeContext.fillStyle = '#030c20'; snakeContext.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height); snakeContext.strokeStyle = 'rgba(72, 152, 219, .09)'; snakeContext.lineWidth = 1;
	for (let index = 1; index < snakeGridSize; index += 1) { snakeContext.beginPath(); snakeContext.moveTo(index * snakeCellSize, 0); snakeContext.lineTo(index * snakeCellSize, snakeCanvas.height); snakeContext.stroke(); snakeContext.beginPath(); snakeContext.moveTo(0, index * snakeCellSize); snakeContext.lineTo(snakeCanvas.width, index * snakeCellSize); snakeContext.stroke(); }
	snakeContext.fillStyle = '#55e7ff'; snakeContext.shadowColor = '#55e7ff'; snakeContext.shadowBlur = 16; snakeContext.beginPath(); snakeContext.arc((snakeFood.x + .5) * snakeCellSize, (snakeFood.y + .5) * snakeCellSize, snakeCellSize * .3, 0, Math.PI * 2); snakeContext.fill(); snakeContext.shadowBlur = 0;
	snake.forEach((part, index) => { snakeContext.fillStyle = index === 0 ? '#b7fff5' : '#39d4ab'; snakeContext.shadowColor = '#39d4ab'; snakeContext.shadowBlur = index === 0 ? 14 : 7; snakeContext.fillRect(part.x * snakeCellSize + 2, part.y * snakeCellSize + 2, snakeCellSize - 4, snakeCellSize - 4); }); snakeContext.shadowBlur = 0;
}
function endSnake() { snakeRunning = false; clearInterval(snakeTimer); document.querySelector('#snakeStatus').textContent = `Game Over! Рахунок: ${snakeScore}. Натисни «Почати» ще раз.`; }
function snakeTick() {
	snakeDirection = nextSnakeDirection; const head = { x: snake[0].x + snakeDirection.x, y: snake[0].y + snakeDirection.y };
	const hitWall = head.x < 0 || head.y < 0 || head.x >= snakeGridSize || head.y >= snakeGridSize; const hitTail = snake.some((part) => part.x === head.x && part.y === head.y);
	if (hitWall || hitTail) { endSnake(); return; }
	snake.unshift(head);
	if (head.x === snakeFood.x && head.y === snakeFood.y) { snakeScore += 10; if (snakeScore > snakeHighScore) { snakeHighScore = snakeScore; localStorage.setItem('gamezoneSnakeHighScore', String(snakeHighScore)); } placeSnakeFood(); updateSnakeScores(); } else snake.pop();
	drawSnake();
}
function setSnakeDirection(direction) { const moves = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } }; const move = moves[direction]; if (!move || (move.x === -snakeDirection.x && move.y === -snakeDirection.y)) return; nextSnakeDirection = move; }
function startSnake() { clearInterval(snakeTimer); snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }]; snakeDirection = { x: 1, y: 0 }; nextSnakeDirection = { x: 1, y: 0 }; snakeScore = 0; placeSnakeFood(); snakeRunning = true; updateSnakeScores(); document.querySelector('#snakeStatus').textContent = 'Збирай енергію та не врізайся!'; drawSnake(); snakeTimer = setInterval(snakeTick, 125); }
document.querySelector('#snakeStart').addEventListener('click', startSnake);
document.querySelectorAll('[data-direction]').forEach((button) => button.addEventListener('click', () => setSnakeDirection(button.dataset.direction)));
document.addEventListener('keydown', (event) => {
	if (['INPUT', 'SELECT', 'TEXTAREA'].includes(event.target.tagName)) return;
	const directions = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', a: 'left', s: 'down', d: 'right' };
	const codeDirections = { KeyW: 'up', KeyA: 'left', KeyS: 'down', KeyD: 'right' };
	const direction = directions[event.key] || directions[event.key.toLowerCase()] || codeDirections[event.code];
	if (direction) { event.preventDefault(); setSnakeDirection(direction); }
});
updateSnakeScores(); snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }]; drawSnake();

let toastTimer;
document.querySelectorAll('[data-toast]').forEach((button) => button.addEventListener('click', () => { const toast = document.querySelector('#toast'); toast.textContent = button.dataset.toast; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2600); }));
document.querySelectorAll('.game-card').forEach((card) => { card.addEventListener('click', (event) => { if (!event.target.closest('button')) navigate(card.dataset.route); }); card.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); navigate(card.dataset.route); } }); });
