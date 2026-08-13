let currentPlayer = 'X';
const cells = document.querySelectorAll('.cell');
let gameActive = true;
let guessedNumber;

function initGame() {
    if (!guessedNumber) {
        guessedNumber = Math.floor(Math.random() * 9) + 1;
    }
}

initGame();

function handleClick(event) {
    const cellIndex = Array.from(cells).indexOf(event.target);
    if (event.target.textContent !== '' || !gameActive) return;

    event.target.textContent = currentPlayer;
    checkWin();
    switchPlayer();
}

function switchPlayer() {
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
}

function checkWin() {
    const winningCombinations = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    winningCombinations.forEach(combination => {
        if (
            cells[combination[0]].textContent === currentPlayer &&
            cells[combination[1]].textContent === currentPlayer &&
            cells[combination[2]].textContent === currentPlayer
        ) {
            alert(`Виграє ${currentPlayer}!`);
            gameActive = false;
        }
    });
}

document.querySelector('#restart').addEventListener('click', () => {
    cells.forEach(cell => cell.textContent = '');
    currentPlayer = 'X';
    gameActive = true;
});

// Вгадай число
const guessInput = document.querySelector('#guessInput');
const guessButton = document.querySelector('#guessButton');
const resultDiv = document.querySelector('#result');
let isGuessFinished = false;

function resetGuessGame() {
    guessedNumber = Math.floor(Math.random() * 9) + 1;
    guessInput.value = '';
    guessInput.disabled = false;
    resultDiv.textContent = '';
    guessButton.textContent = 'Перевірити';
    isGuessFinished = false;
    guessInput.focus();
}

guessButton.addEventListener('click', function() {
    if (isGuessFinished) {
        resetGuessGame();
        return;
    }

    const userGuess = Number(guessInput.value);

    if (!guessInput.value || !Number.isInteger(userGuess) || userGuess < 1 || userGuess > 9) {
        resultDiv.textContent = 'Введіть число від 1 до 9.';
        guessInput.value = '';
        guessInput.focus();
        return;
    }

    guessInput.disabled = true;

    if (userGuess === guessedNumber) {
        resultDiv.textContent = 'Вгадав! Правильне число.';
    } else {
        resultDiv.textContent = `Не вгадав. Загадане число: ${guessedNumber}.`;
    }

    guessButton.textContent = 'Перезапустити';
    isGuessFinished = true;
});

function generateDice() {
    const diceResult = Math.floor(Math.random() * 6) + 1;
    document.querySelector('#diceResult').textContent = `Результат: ${diceResult}`;
}

resetGuessGame();