// gameState object is now in gameState.js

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
    setupModal.style.display = 'none';
    updateUI();
});

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.remove(), 3000);
}

function updateUI() {
    // Update Stats
    document.getElementById('money').innerText = `Money: $${gameState.player.money}`;
    document.getElementById('popularity').innerText = `Popularity: ${gameState.player.popularityLevel}`;
    document.getElementById('popularity-points').innerText = `Popularity Points: ${gameState.player.popularityPoints}/${getXPForNextLevel(gameState.player.popularityLevel)}`;
    // Update Inn Info (using the new unique IDs)
    document.getElementById('display-inn-name').innerText = `Inn Name: ${gameState.player.innName}`;
    document.getElementById('display-owner-name').innerText = `Owner: ${gameState.player.ownerName}`;
    const portraitImg = document.getElementById('display-portrait');
    portraitImg.src = `images/${gameState.player.portrait}.png`;
    portraitImg.alt = `${gameState.player.portrait} portrait`;
    document.getElementById('display-portrait').src = `images/${gameState.player.portrait}.png`;
}
