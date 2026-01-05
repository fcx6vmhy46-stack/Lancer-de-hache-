// État du jeu
const gameState = {
    playerName: '',
    playerEmail: '',
    playerCity: '',
    score: 0,
    throwsLeft: 5,
    totalThrows: 5,
    throws: [],
    isPlaying: false
};

// Canvas et contexte
let canvas, ctx;
let target = {
    x: 0,
    y: 0,
    radius: 150,
    zones: [
        { radius: 30, points: 50, color: '#FFD700', label: 'BULLSEYE!' },
        { radius: 60, points: 40, color: '#FFA500', label: 'EXCELLENT!' },
        { radius: 90, points: 30, color: '#FF6B6B', label: 'TRÈS BIEN!' },
        { radius: 120, points: 20, color: '#4ECDC4', label: 'BIEN!' },
        { radius: 150, points: 10, color: '#95E1D3', label: 'PAS MAL!' }
    ]
};

// Initialisation
window.addEventListener('load', () => {
    canvas = document.getElementById('game-canvas');
    if (canvas) {
        ctx = canvas.getContext('2d');
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
    }
    
    loadLeaderboard();
});

function resizeCanvas() {
    const container = document.querySelector('.game-container');
    const size = Math.min(container.clientWidth, container.clientHeight) * 0.8;
    canvas.width = size;
    canvas.height = size;
    
    target.x = canvas.width / 2;
    target.y = canvas.height / 2;
    
    if (gameState.isPlaying) {
        drawTarget();
        drawThrows();
    }
}

function startGame() {
    const name = document.getElementById('player-name').value.trim();
    const email = document.getElementById('player-email').value.trim();
    const city = document.getElementById('player-city').value;
    
    if (!name) {
        alert('Veuillez entrer votre prénom');
        return;
    }
    
    if (!email || !isValidEmail(email)) {
        alert('Veuillez entrer une adresse email valide');
        return;
    }
    
    if (!city) {
        alert('Veuillez choisir votre ville');
        return;
    }
    
    gameState.playerName = name;
    gameState.playerEmail = email;
    gameState.playerCity = city;
    gameState.score = 0;
    gameState.throwsLeft = gameState.totalThrows;
    gameState.throws = [];
    gameState.isPlaying = true;
    
    showScreen('game-screen');
    updateUI();
    drawTarget();
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

function throwAxe() {
    if (gameState.throwsLeft <= 0) return;
    
    const btn = document.getElementById('throw-btn');
    btn.disabled = true;
    
    // Simulation du lancer avec animation
    setTimeout(() => {
        const hit = simulateThrow();
        gameState.throws.push(hit);
        gameState.score += hit.points;
        gameState.throwsLeft--;
        
        drawTarget();
        drawThrows();
        showHitFeedback(hit);
        updateUI();
        
        btn.disabled = false;
        
        if (gameState.throwsLeft === 0) {
            setTimeout(endGame, 1500);
        }
    }, 300);
}

function simulateThrow() {
    // Simulation réaliste avec dispersion
    const accuracy = 0.3 + Math.random() * 0.7; // 30-100% de précision
    const angle = Math.random() * Math.PI * 2;
    const distance = (1 - accuracy) * target.radius;
    
    const x = target.x + Math.cos(angle) * distance;
    const y = target.y + Math.sin(angle) * distance;
    
    // Calcul des points
    const distFromCenter = Math.sqrt(
        Math.pow(x - target.x, 2) + Math.pow(y - target.y, 2)
    );
    
    let points = 0;
    let label = 'RATÉ!';
    let color = '#999';
    
    for (const zone of target.zones) {
        if (distFromCenter <= zone.radius) {
            points = zone.points;
            label = zone.label;
            color = zone.color;
            break;
        }
    }
    
    return { x, y, points, label, color };
}

function drawTarget() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Fond bois
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Texture bois
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 2;
    for (let i = 0; i < 20; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * canvas.width, 0);
        ctx.lineTo(Math.random() * canvas.width, canvas.height);
        ctx.stroke();
    }
    
    // Zones de la cible (du plus grand au plus petit)
    for (let i = target.zones.length - 1; i >= 0; i--) {
        const zone = target.zones[i];
        ctx.fillStyle = zone.color;
        ctx.beginPath();
        ctx.arc(target.x, target.y, zone.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Bordure
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
    
    // Centre
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(target.x, target.y, 5, 0, Math.PI * 2);
    ctx.fill();
}

function drawThrows() {
    gameState.throws.forEach((hit, index) => {
        // Hache
        ctx.save();
        ctx.translate(hit.x, hit.y);
        
        // Manche
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(-3, 0, 6, 40);
        
        // Lame
        ctx.fillStyle = '#C0C0C0';
        ctx.beginPath();
        ctx.moveTo(-15, -5);
        ctx.lineTo(15, -5);
        ctx.lineTo(10, 5);
        ctx.lineTo(-10, 5);
        ctx.closePath();
        ctx.fill();
        
        // Bordure lame
        ctx.strokeStyle = '#808080';
        ctx.lineWidth = 1;
        ctx.stroke();
        
        // Numéro
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(index + 1, 0, 60);
        
        ctx.restore();
    });
}

function showHitFeedback(hit) {
    const feedback = document.getElementById('hit-feedback');
    feedback.textContent = `${hit.label} +${hit.points}`;
    feedback.style.color = hit.color;
    feedback.classList.add('show');
    
    setTimeout(() => {
        feedback.classList.remove('show');
    }, 1000);
}

function updateUI() {
    document.getElementById('current-score').textContent = gameState.score;
    document.getElementById('throws-left').textContent = gameState.throwsLeft;
}

function endGame() {
    gameState.isPlaying = false;
    
    // Affichage des résultats
    document.getElementById('final-score').textContent = gameState.score;
    document.getElementById('player-name-display').textContent = 
        `Bravo ${gameState.playerName} !`;
    
    // Calcul de la récompense
    const reward = calculateReward(gameState.score);
    displayReward(reward);
    
    // Sauvegarde du score
    saveScore();
    loadLeaderboard();
    
    showScreen('results-screen');
}

function calculateReward(score) {
    if (score >= 200) {
        return {
            level: 'legend',
            title: '🏆 LÉGENDE DU LANCER ! 🏆',
            message: 'Performance exceptionnelle ! Vous êtes un vrai bûcheron !',
            code: generatePromoCode('LEGEND'),
            discount: '30% de réduction sur votre prochaine session !',
            color: '#FFD700'
        };
    } else if (score >= 150) {
        return {
            level: 'expert',
            title: '🎯 EXPERT CONFIRMÉ ! 🎯',
            message: 'Excellent score ! Vous maîtrisez l\'art du lancer de hache !',
            code: generatePromoCode('EXPERT'),
            discount: '20% de réduction sur votre prochaine session !',
            color: '#FFA500'
        };
    } else if (score >= 100) {
        return {
            level: 'warrior',
            title: '⚔️ GUERRIER VALEUREUX ! ⚔️',
            message: 'Très bon score ! Vous avez du potentiel !',
            code: generatePromoCode('WARRIOR'),
            discount: '15% de réduction sur votre prochaine session !',
            color: '#FF6B6B'
        };
    } else if (score >= 50) {
        return {
            level: 'apprentice',
            title: '🪓 APPRENTI PROMETTEUR ! 🪓',
            message: 'Bon début ! Venez vous perfectionner chez nous !',
            code: generatePromoCode('APPRENTICE'),
            discount: '10% de réduction sur votre première session !',
            color: '#4ECDC4'
        };
    } else {
        return {
            level: 'beginner',
            title: '🌟 DÉBUTANT COURAGEUX ! 🌟',
            message: 'Tout le monde commence quelque part ! Venez essayer en vrai !',
            code: generatePromoCode('BEGINNER'),
            discount: '10% de réduction sur votre première session !',
            color: '#95E1D3'
        };
    }
}

function generatePromoCode(level) {
    const timestamp = Date.now().toString(36).toUpperCase();
    return `${level}${timestamp.slice(-6)}`;
}

function displayReward(reward) {
    const section = document.getElementById('reward-section');
    section.style.background = `linear-gradient(135deg, ${reward.color} 0%, ${adjustColor(reward.color, -20)} 100%)`;
    section.innerHTML = `
        <h3>${reward.title}</h3>
        <p>${reward.message}</p>
        <p style="margin-top: 15px;"><strong>${reward.discount}</strong></p>
        <div class="reward-code">${reward.code}</div>
        <p style="margin-top: 10px; font-size: 0.9rem;">
            Code envoyé par email à ${gameState.playerEmail}
        </p>
    `;
}

function adjustColor(color, amount) {
    return '#' + color.replace(/^#/, '').replace(/../g, 
        color => ('0' + Math.min(255, Math.max(0, parseInt(color, 16) + amount)).toString(16)).substr(-2)
    );
}

function saveScore() {
    const scores = getScores();
    scores.push({
        name: gameState.playerName,
        email: gameState.playerEmail,
        city: gameState.playerCity,
        score: gameState.score,
        timestamp: Date.now()
    });
    
    // Garder seulement les 50 meilleurs scores
    scores.sort((a, b) => b.score - a.score);
    scores.splice(50);
    
    localStorage.setItem('freres_jacks_scores', JSON.stringify(scores));
}

function getScores() {
    const data = localStorage.getItem('freres_jacks_scores');
    return data ? JSON.parse(data) : [];
}

function loadLeaderboard() {
    const scores = getScores();
    const today = new Date().setHours(0, 0, 0, 0);
    const todayScores = scores.filter(s => new Date(s.timestamp).setHours(0, 0, 0, 0) === today);
    
    const list = document.getElementById('leaderboard-list');
    if (!list) return;
    
    if (todayScores.length === 0) {
        list.innerHTML = '<p style="text-align: center; color: #999;">Aucun score aujourd\'hui. Soyez le premier !</p>';
        return;
    }
    
    list.innerHTML = todayScores.slice(0, 10).map((s, i) => `
        <div class="leaderboard-item">
            <span class="rank">#${i + 1}</span>
            <span class="name">${s.name}</span>
            <span class="score">${s.score}</span>
        </div>
    `).join('');
}

function shareScore() {
    const text = `J'ai fait ${gameState.score} points au jeu de lancer de hache des Frères Jacks ! 🪓 Essayez de me battre !`;
    const url = window.location.href;
    
    if (navigator.share) {
        navigator.share({
            title: 'Jeu de Lancer de Hache - Les Frères Jacks',
            text: text,
            url: url
        }).catch(() => {});
    } else {
        // Fallback: copier dans le presse-papiers
        const fullText = `${text}\n${url}`;
        navigator.clipboard.writeText(fullText).then(() => {
            alert('Texte copié ! Partagez-le sur vos réseaux sociaux !');
        }).catch(() => {
            alert('Partagez votre score :\n\n' + fullText);
        });
    }
}

function resetGame() {
    gameState.score = 0;
    gameState.throwsLeft = gameState.totalThrows;
    gameState.throws = [];
    gameState.isPlaying = false;
    
    showScreen('welcome-screen');
}
