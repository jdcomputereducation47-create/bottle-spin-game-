
const playerCount = document.getElementById("playerCount");
const nameInputs = document.getElementById("nameInputs");
const saveNamesBtn = document.getElementById("saveNames");
const playerSeats = document.getElementById("playerSeats");
const bottle = document.getElementById("bottle");
const spinBtn = document.getElementById("spinBtn");
const resetBtn = document.getElementById("resetBtn");
const result = document.getElementById("result");
const historyBox = document.getElementById("history");

let players = [];
let history = [];
let currentRotation = 0;
let isSpinning = false;

const avatars = ["👦", "👧", "🧑", "👨", "👩", "🧔"];

// Initial players
function initializeGame() {
  const savedNames = JSON.parse(
    localStorage.getItem("bottlePlayerNames") || "null"
  );

  if (Array.isArray(savedNames) && savedNames.length >= 2 &&
      savedNames.length <= 6) {
    players = savedNames.map((name, index) => ({
      name: name,
      avatar: avatars[index % avatars.length]
    }));

    playerCount.value = String(players.length);
  } else {
    players = Array.from({ length: 6 }, (_, index) => ({
      name: `Player ${index + 1}`,
      avatar: avatars[index]
    }));
  }

  createNameInputs();
  createPlayerSeats();
  updateHistory();
}

// Create name input fields
function createNameInputs() {
  const count = Number(playerCount.value);
  nameInputs.innerHTML = "";

  for (let i = 0; i < count; i++) {
    const input = document.createElement("input");

    input.type = "text";
    input.maxLength = 18;
    input.placeholder = `Player ${i + 1} Name`;
    input.value = players[i]?.name || `Player ${i + 1}`;
    input.dataset.index = i;

    nameInputs.appendChild(input);
  }
}

// Create player seats around table
function createPlayerSeats() {
  playerSeats.innerHTML = "";

  const total = players.length;
  const radius = 43;

  players.forEach((player, index) => {
    const angle = index * (360 / total);
    const radians = angle * Math.PI / 180;

    const x = 50 + Math.sin(radians) * radius;
    const y = 50 - Math.cos(radians) * radius;

    const seat = document.createElement("div");
    seat.className = "player";
    seat.id = `player-${index}`;

    seat.style.left = `${x}%`;
    seat.style.top = `${y}%`;

    seat.innerHTML = `
      <span class="avatar">${player.avatar}</span>
      <span class="player-name"></span>
    `;

    seat.querySelector(".player-name").textContent = player.name;
    playerSeats.appendChild(seat);
  });
}

// Save player names and selected count
function savePlayerNames() {
  if (isSpinning) return;

  const inputs = nameInputs.querySelectorAll("input");
  const newPlayers = [];

  inputs.forEach((input, index) => {
    const name = input.value.trim();

    newPlayers.push({
      name: name || `Player ${index + 1}`,
      avatar: avatars[index % avatars.length]
    });
  });

  if (newPlayers.length < 2) {
    alert("At least 2 players are required!");
    return;
  }

  players = newPlayers;

  localStorage.setItem(
    "bottlePlayerNames",
    JSON.stringify(players.map(player => player.name))
  );

  createNameInputs();
  createPlayerSeats();
  resetGame();

  result.innerHTML = `
    <span class="result-icon">✅</span>
    <h2>Players Updated!</h2>
    <p>${players.length} players are ready. Press SPIN NOW!</p>
  `;
}

// Spin bottle
function spinBottle() {
  if (isSpinning || players.length < 2) return;

  isSpinning = true;
  spinBtn.disabled = true;
  saveNamesBtn.disabled = true;
  resetBtn.disabled = true;

  document.querySelectorAll(".player").forEach(seat => {
    seat.classList.remove("winner");
  });

  result.innerHTML = `
    <span class="result-icon">🌀</span>
    <h2>Bottle is Spinning...</h2>
    <p>Let's see who gets selected!</p>
  `;

  // Random final direction
  const total = players.length;
  const winnerIndex = Math.floor(Math.random() * total);

  // Each player has an equal section of the circle
  const playerAngle = winnerIndex * (360 / total);

  // Small random offset inside the winner's section
  const halfSection = 360 / total / 2;
  const offset = (Math.random() * 2 - 1) * (halfSection * 0.65);

  const finalAngle = playerAngle + offset;

  // Add multiple full rotations
  const fullSpins = 5 + Math.floor(Math.random() * 4);

  const normalizedCurrent = ((currentRotation % 360) + 360) % 360;
  const normalizedTarget = ((finalAngle % 360) + 360) % 360;

  const extraAngle =
    (normalizedTarget - normalizedCurrent + 360) % 360;

  const totalRotation = fullSpins * 360 + extraAngle;

  currentRotation += totalRotation;

  bottle.style.transform =
    `translate(-50%, -50%) rotate(${currentRotation}deg)`;

  // Show winner after animation
  setTimeout(() => {
    showWinner(winnerIndex);
  }, 5200);
}

// Show winner
function showWinner(winnerIndex) {
  const winner = players[winnerIndex];

  document.querySelectorAll(".player").forEach(seat => {
    seat.classList.remove("winner");
  });

  const winnerSeat = document.getElementById(`player-${winnerIndex}`);

  if (winnerSeat) {
    winnerSeat.classList.add("winner");
  }

  result.innerHTML = `
    <span class="result-icon">🏆</span>
    <h2>Congratulations!</h2>
    <p>The bottle selected <strong>${escapeHTML(winner.name)}</strong> 🎉</p>
  `;

  history.unshift({
    name: winner.name,
    time: new Date().toLocaleTimeString()
  });

  history = history.slice(0, 5);
  updateHistory();

  isSpinning = false;
  spinBtn.disabled = false;
  saveNamesBtn.disabled = false;
  resetBtn.disabled = false;
}

// Prevent HTML injection in result text
function escapeHTML(value) {
  return value.replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

// Update history
function updateHistory() {
  historyBox.innerHTML = "";

  if (history.length === 0) {
    historyBox.innerHTML =
      `<p class="empty-history">No spins yet</p>`;
    return;
  }

  history.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "history-item";

    const number = document.createElement("span");
    number.textContent = `${index + 1}.`;

    const name = document.createElement("strong");
    name.textContent = `🏆 ${item.name}`;

    const time = document.createElement("span");
    time.textContent = item.time;

    row.append(number, name, time);
    historyBox.appendChild(row);
  });
}

// Reset game
function resetGame() {
  if (isSpinning) return;

  currentRotation = 0;
  bottle.style.transition = "none";
  bottle.style.transform =
    "translate(-50%, -50%) rotate(0deg)";

  // Re-enable transition after resetting
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      bottle.style.transition =
        "transform 5s cubic-bezier(.12,.75,.12,1)";
    });
  });

  document.querySelectorAll(".player").forEach(seat => {
    seat.classList.remove("winner");
  });

  result.innerHTML = `
    <span class="result-icon">🎯</span>
    <h2>Ready to Play?</h2>
    <p>Press SPIN to find the winner!</p>
  `;

  spinBtn.disabled = players.length < 2;
}

// Change number of players
playerCount.addEventListener("change", () => {
  if (isSpinning) return;

  createNameInputs();
});

// Button events
saveNamesBtn.addEventListener("click", savePlayerNames);
spinBtn.addEventListener("click", spinBottle);
resetBtn.addEventListener("click", resetGame);

// Start game
initializeGame();
