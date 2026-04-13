const gameState = {
    // 1. Meta & Progress
    player: {
        money: 500,
        popularityLevel: 1, // Levels 1-10
        popularityPoints: 0, // Points towards next level
        totalPoints: 0,
        ownerName: "Ben Beaver",
        innName: "The Busy Beaver"
    },

    // 2. The Calendar System
    time: {
        currentMonth: 1,
        currentSeason: "Spring", // Spring, Summer, Fall, Winter
        phase: "PREP", // PREP, SERVICE, or SUMMARY
    },

    inn: [{
            type: "KITCHEN",
            level: 1,
            status: "ready"
        },
        {
            type: "SEATING",
            level: 1,
            status: "empty"
        },
        {
            type: "EMPTY",
            level: 0,
            status: "locked"
        },
    ],

    // 5. Active Dynamics
    activeEvents: [], // IDs of active "Random Events"

    inventory: {
        crops: {
            wheat: 0,
            grapes: 0,
            potatoes: 0,
            coffeeBeans: 0
        }
    },

    // 6. Config/Constants (Optional: things that change as you level up)
    settings: {
        isMuted: false,
    }
};

function newGame() {
    // Reset game state to initial values
    gameState.player.money = 500;
    gameState.player.popularityLevel = 1;
    gameState.player.popularityPoints = 0;
    gameState.player.totalPoints = 0;
    gameState.time.currentMonth = 1;
    gameState.time.currentSeason = "Spring";
    gameState.time.phase = "PREP";
    gameState.inn = [{
            type: "KITCHEN",
            level: 1,
            status: "ready"
        },
        {
            type: "SEATING",
            level: 1,
            status: "empty"
        },
        {
            type: "EMPTY",
            level: 0,
            status: "locked"
        },
    ];
    gameState.activeEvents = [];
    gameState.inventory.crops = {
        wheat: 0,
        grapes: 0,
        potatoes: 0,
        coffeeBeans: 0
    };
    gameActive = true;
}

function saveGame() {
    const saveData = JSON.stringify(gameState);
    localStorage.setItem("beaverInnSave", saveData);
    showToast("Game saved successfully!", "success");
}

function loadGame() {
    const saveData = localStorage.getItem("beaverInnSave");
    if (saveData) {
        Object.assign(gameState, JSON.parse(saveData));
        showToast("Game loaded successfully!", "success");
    } else {
        showToast("No saved game found.", "error");
    }
}

function resetGame() {
    if (window.confirm("Are you sure you want to reset your game? This cannot be undone.")) {
        localStorage.removeItem("beaverInnSave");
        newGame();
        showToast("Game reset successfully!", "success");
        if (typeof setGameActive === 'function') {
            setGameActive(false);
        }
    }
}

