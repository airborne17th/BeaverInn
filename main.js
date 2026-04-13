// gameState object is now in gameState.js
var gameActive = false;
let crops = [{
        name: "Wheat",
        numPlanted: 0,
        image: "wheat.png",
    },
    {
        name: "Grapes",
        numPlanted: 0,
        image: "grapes.png",
    },
    {
        name: "Potatoes",
        numPlanted: 0,
        image: "potatoes.png",
    },
    {
        name: "Coffee Beans",
        numPlanted: 0,
        image: "coffee_beans.png",
    }
]

let rooms = [{
        name: "Kitchen",
        level: 1
    },
    {
        name: "Seating Area",
        level: 1
    },
    {
        name: "Gambling Den",
        level: 0
    },
    {
        name: "Performaing Stage",
        level: 0
    },
    {
        name: "Bar",
        level: 0
    }
]

let fields = [{
    name: "Field 1",
    crop: null,
}]

let eventsList = [{
        name: "Health Inspector",
        description: "A health inspector visits your inn. If your kitchen is level 2 or higher, you impress them and gain popularity. Otherwise, you lose money.",
        effect: function() {
            const kitchen = rooms.find(r => r.name === "Kitchen");
            if (kitchen.level >= 2) {
                addPopularity(20);
                console.log("Health inspector impressed! Gained popularity.");
            } else {
                gameState.player.money -= 50;
                console.log("Health inspector disappointed! Lost money.");
            }
        }
    }, 
    {
        name: "Local Festival",
        description: "A local festival brings in more customers. If your seating area is level 2 or higher, you can accommodate them and gain popularity. Otherwise, you miss out on potential customers.",
        effect: function() {
            const seating = rooms.find(r => r.name === "Seating Area");
            if (seating.level >= 2) {
                addPopularity(30);
                console.log("Festival success! Gained popularity.");
            } else {
                console.log("Festival missed! No change.");
            }
        }
    },
    {
        name: "Sunny Week",
        description: "A sunny week increases crop yields. If you have crops planted, you gain extra money from selling them.",
        effect: function() {
            let totalRevenue = 0;
            for (const field of fields) {
                if (field.crop) {
                    totalRevenue += field.crop.numPlanted * 10; // Example revenue calculation
                }
            }
            gameState.player.money += totalRevenue;
            console.log(`Sunny week! Gained $${totalRevenue}.`);
        }
    }

];

function getXPForNextPopularityLevel(level) {
    const base = 100;
    const scaling = 1.12;

    return Math.floor(base * Math.pow(scaling, level - 1));
}

function addPopularity(points) {
    const player = gameState.player;

    player.popularityPoints += points;
    player.totalPoints += points;

    let required = getXPForNextLevel(player.popularityLevel);

    while (player.popularityPoints >= required) {
        player.popularityPoints -= required;
        player.popularityLevel++;

        console.log("Level Up! Now level:", player.popularityLevel);

        required = getXPForNextLevel(player.popularityLevel);
    }
}

function calculateXPFromService(customersServed, qualityMultiplier) {
    return Math.floor(customersServed * 10 * qualityMultiplier);
}


// Add this to your main.js
const setupForm = document.getElementById('setup-form');
const setupModal = document.getElementById('setup-modal');

setupForm.addEventListener('submit', (e) => {
    e.preventDefault(); // Prevents page reload

    // 1. Get data from the form
    const owner = document.getElementById('owner-name').value;
    const inn = document.getElementById('inn-name').value;
    const selectedPortrait = document.querySelector('input[name="portrait"]:checked').value;

    // 2. Update gameState
    gameState.player.ownerName = owner;
    gameState.player.innName = inn;
    gameState.player.portrait = selectedPortrait;

    // 3. Close the modal and refresh the UI
    setGameActive(true);
    updateUI();
});

// ============================================
// ROOMS VISUALIZATION & DISPLAY
// ============================================

function toggleRoomsView() {
    const roomsContainer = document.getElementById('rooms-container');
    roomsContainer.classList.toggle('hidden');
    
    if (!roomsContainer.classList.contains('hidden')) {
        renderRoomsList();
        drawRoomsCanvas();
    }
}

function renderRoomsList() {
    const roomsList = document.getElementById('rooms-list');
    roomsList.innerHTML = '';

    const roomsSection = document.createElement('div');
    roomsSection.innerHTML = '<div class="section-title">Rooms</div>';
    roomsList.appendChild(roomsSection);

    rooms.forEach((room) => {
        const roomItem = document.createElement('div');
        roomItem.className = 'room-item';

        let status = 'locked';
        let statusClass = 'status-locked';
        if (room.level > 0) {
            status = 'ready';
            statusClass = 'status-ready';
        }

        roomItem.innerHTML = `
            <div class="room-name">${room.name}</div>
            <div class="room-level">Level: ${room.level}</div>
            <div class="room-status ${statusClass}">Status: ${status}</div>
        `;

        roomsList.appendChild(roomItem);
    });

    const fieldsSection = document.createElement('div');
    fieldsSection.innerHTML = '<div class="section-title">Fields</div>';
    roomsList.appendChild(fieldsSection);

    fields.forEach((field) => {
        const fieldItem = document.createElement('div');
        fieldItem.className = 'room-item field-item';

        let status = 'empty';
        let statusClass = 'status-empty';
        let cropName = 'None';
        if (field.crop) {
            status = 'planted';
            statusClass = 'status-ready';
            cropName = field.crop.name;
        }

        fieldItem.innerHTML = `
            <div class="room-name">${field.name}</div>
            <div class="room-level">Crop: ${cropName}</div>
            <div class="room-status ${statusClass}">Status: ${status}</div>
        `;

        roomsList.appendChild(fieldItem);
    });
}

function drawRoomsCanvas() {
    const canvas = document.getElementById('rooms-canvas');
    const ctx = canvas.getContext('2d');

    canvas.width = canvas.offsetWidth || 600;
    canvas.height = canvas.offsetHeight || 500;

    ctx.fillStyle = '#0f0f0f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#222';
    ctx.lineWidth = 1;
    const gridSize = 40;
    for (let i = 0; i <= canvas.width; i += gridSize) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
    }
    for (let i = 0; i <= canvas.height; i += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
    }

    const roomWidth = 80;
    const roomHeight = 60;
    const padding = 20;
    const spacing = 20;
    let startX = padding;
    let startY = padding;
    let currentX = startX;
    let currentY = startY;
    const maxPerRow = Math.max(1, Math.floor((canvas.width - padding) / (roomWidth + spacing)));

    rooms.forEach((room, index) => {
        if (currentX + roomWidth + padding > canvas.width) {
            currentX = startX;
            currentY += roomHeight + 30;
        }

        let fillColor = '#333';
        let borderColor = '#666';
        let textColor = '#999';
        if (room.level > 0) {
            fillColor = '#1a5f1a';
            borderColor = '#4caf50';
            textColor = '#fff';
        }

        ctx.fillStyle = fillColor;
        ctx.fillRect(currentX, currentY, roomWidth, roomHeight);

        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(currentX, currentY, roomWidth, roomHeight);

        ctx.fillStyle = textColor;
        ctx.font = 'bold 11px Arial';
        ctx.textAlign = 'center';

        const lines = room.name.split(' ');
        const textY = currentY + roomHeight / 2 - (lines.length - 1) * 6;
        lines.forEach((line, lineIndex) => {
            ctx.fillText(line, currentX + roomWidth / 2, textY + lineIndex * 12);
        });

        ctx.fillStyle = '#5f9bff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(`L${room.level}`, currentX + roomWidth - 5, currentY + roomHeight - 5);

        currentX += roomWidth + spacing;
    });

    const rowsUsed = Math.ceil(rooms.length / maxPerRow);
    const fieldsStartY = startY + rowsUsed * (roomHeight + 30) + 40;
    currentX = startX;
    currentY = fieldsStartY;

    fields.forEach((field) => {
        if (currentX + roomWidth + padding > canvas.width) {
            currentX = startX;
            currentY += roomHeight + 30;
        }

        let fillColor = '#2a2a3a';
        let borderColor = '#556b8a';
        let textColor = '#fff';
        let label = 'Empty';
        if (field.crop) {
            fillColor = '#3e5d7a';
            borderColor = '#84a9d0';
            label = field.crop.name;
        }

        ctx.fillStyle = fillColor;
        ctx.fillRect(currentX, currentY, roomWidth, roomHeight);

        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(currentX, currentY, roomWidth, roomHeight);

        ctx.fillStyle = textColor;
        ctx.font = 'bold 11px Arial';
        ctx.textAlign = 'center';

        ctx.fillText(field.name, currentX + roomWidth / 2, currentY + 22);
        ctx.font = '10px Arial';
        ctx.fillText(label, currentX + roomWidth / 2, currentY + 38);

        ctx.fillStyle = '#5f9bff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(field.crop ? 'P' : 'E', currentX + roomWidth - 5, currentY + roomHeight - 5);

        currentX += roomWidth + spacing;
    });

    const legendX = padding;
    const legendY = canvas.height - 80;

    ctx.fillStyle = '#1a5f1a';
    ctx.fillRect(legendX, legendY, 15, 15);
    ctx.strokeStyle = '#4caf50';
    ctx.lineWidth = 1;
    ctx.strokeRect(legendX, legendY, 15, 15);
    ctx.fillStyle = '#aaa';
    ctx.fillText('Active Rooms', legendX + 25, legendY + 12);

    ctx.fillStyle = '#333';
    ctx.fillRect(legendX + 140, legendY, 15, 15);
    ctx.strokeStyle = '#666';
    ctx.strokeRect(legendX + 140, legendY, 15, 15);
    ctx.fillStyle = '#aaa';
    ctx.fillText('Locked/Unavailable', legendX + 160, legendY + 12);

    ctx.fillStyle = '#3e5d7a';
    ctx.fillRect(legendX + 340, legendY, 15, 15);
    ctx.strokeStyle = '#84a9d0';
    ctx.strokeRect(legendX + 340, legendY, 15, 15);
    ctx.fillStyle = '#aaa';
    ctx.fillText('Planted Fields', legendX + 365, legendY + 12);

    ctx.fillStyle = '#2a2a3a';
    ctx.fillRect(legendX + 520, legendY, 15, 15);
    ctx.strokeStyle = '#556b8a';
    ctx.strokeRect(legendX + 520, legendY, 15, 15);
    ctx.fillStyle = '#aaa';
    ctx.fillText('Empty Fields', legendX + 545, legendY + 12);
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.remove(), 3000);
}

function updateUI() {
    // Update Stats
    const moneyEl = document.getElementById('money');
    const popularityEl = document.getElementById('popularity');
    const popularityPointsEl = document.getElementById('popularity-points');

    if (moneyEl) moneyEl.innerText = `Money: $${gameState.player.money}`;
    if (popularityEl) popularityEl.innerText = `Popularity: ${gameState.player.popularityLevel}`;
    if (popularityPointsEl) popularityPointsEl.innerText = `Popularity Points: ${gameState.player.popularityPoints}/${getXPForNextLevel(gameState.player.popularityLevel)}`;

    const innNameEl = document.getElementById('inn-name');
    const ownerNameEl = document.getElementById('owner-name');
    if (innNameEl) innNameEl.innerText = `Inn Name: ${gameState.player.innName}`;
    if (ownerNameEl) ownerNameEl.innerText = `Owner: ${gameState.player.ownerName}`;

    const portraitImg = document.getElementById('display-portrait');
    if (portraitImg) {
        portraitImg.src = `images/${gameState.player.portrait}.png`;
        portraitImg.alt = `${gameState.player.portrait} portrait`;
    }
}

function setGameActive(active) {
    gameActive = active;
    const controls = document.getElementById('gameControls');
    const displayArea = document.getElementById('displayGameArea');
    const stats = document.getElementById('stats');
    const innInfo = document.getElementById('innInfo');
    const roomsContainer = document.getElementById('rooms-container');

    if (active) {
        setupModal.style.display = 'none';
        if (controls) controls.classList.remove('hidden');
        if (displayArea) displayArea.classList.remove('hidden');
        if (stats) stats.classList.remove('hidden');
        if (innInfo) innInfo.classList.remove('hidden');
    } else {
        setupModal.style.display = 'block';
        if (controls) controls.classList.add('hidden');
        if (displayArea) displayArea.classList.add('hidden');
        if (stats) stats.classList.add('hidden');
        if (innInfo) innInfo.classList.add('hidden');
        if (roomsContainer) roomsContainer.classList.add('hidden');
    }
}

setGameActive(false);