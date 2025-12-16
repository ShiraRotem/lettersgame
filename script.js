// Letter-word mapping with emojis
// Each letter maps to [emoji, word] where the word starts with that letter
// Wrong options are generated dynamically by picking random words from other letters
const letterWords = {
    'A': ['🍎', 'Apple'],
    'B': ['🍌', 'Banana'],
    'C': ['🐱', 'Cat'],
    'D': ['🐕', 'Dog'],
    'E': ['🐘', 'Elephant'],
    'F': ['🦊', 'Fox'],
    'G': ['🦒', 'Giraffe'],
    'H': ['🐴', 'Horse'],
    'I': ['🍦', 'Icecream'],
    'J': ['🧃', 'Juice'],
    'K': ['🐨', 'Koala'],
    'L': ['🦁', 'Lion'],
    'M': ['🐒', 'Monkey'],
    'N': ['📓', 'Notebook'],
    'O': ['🐙', 'Octopus'],
    'P': ['🐧', 'Penguin'],
    'Q': ['👑', 'Queen'],
    'R': ['🐰', 'Rabbit'],
    'S': ['🐍', 'Snake'],
    'T': ['🐅', 'Tiger'],
    'U': ['🦄', 'Unicorn'],
    'V': ['🚐', 'Van'],
    'W': ['🐋', 'Whale'],
    'X': ['🎹', 'Xylophone'],
    'Y': ['🥛', 'Yogurt'],
    'Z': ['🦓', 'Zebra']
};

let currentLetter = '';
let currentOptions = [];
let correctIndex = 0;
let selectedIndex = 0;
let isGameActive = false;
let confettiAnimation = null;

const letterDisplay = document.getElementById('letterDisplay');
const optionsContainer = document.getElementById('optionsContainer');
const feedbackOverlay = document.getElementById('feedbackOverlay');
const xMark = document.getElementById('xMark');
const confettiCanvas = document.getElementById('confettiCanvas');
const ctx = confettiCanvas.getContext('2d');

// Set canvas size
function resizeCanvas() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Generate new letter and options
function generateNewLetter() {
    const letters = Object.keys(letterWords);
    const randomLetter = letters[Math.floor(Math.random() * letters.length)];
    currentLetter = randomLetter;
    
    const words = letterWords[randomLetter];
    const correctWord = [words[0], words[1]]; // Correct emoji and word
    
    // Get two random wrong options from other letters
    const otherLetters = letters.filter(l => l !== randomLetter);
    const wrongOptions = [];
    for (let i = 0; i < 2; i++) {
        const randomOtherLetter = otherLetters[Math.floor(Math.random() * otherLetters.length)];
        const otherWords = letterWords[randomOtherLetter];
        wrongOptions.push([otherWords[0], otherWords[1]]);
    }
    
    // Shuffle options
    currentOptions = [correctWord, ...wrongOptions];
    correctIndex = 0;
    for (let i = currentOptions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [currentOptions[i], currentOptions[j]] = [currentOptions[j], currentOptions[i]];
        if (j === correctIndex) correctIndex = i;
        else if (i === correctIndex) correctIndex = j;
    }
    
    selectedIndex = 0;
    displayLetter();
    displayOptions();
    isGameActive = true;
}

// Display the letter
function displayLetter() {
    letterDisplay.textContent = currentLetter;
    letterDisplay.style.animation = 'none';
    setTimeout(() => {
        letterDisplay.style.animation = 'bounce 0.5s ease';
    }, 10);
}

// Display options
function displayOptions() {
    optionsContainer.innerHTML = '';
    currentOptions.forEach((option, index) => {
        const button = document.createElement('div');
        button.className = 'option-button';
        button.setAttribute('data-index', index);
        if (index === selectedIndex) {
            button.classList.add('selected');
        }
        
        const emoji = document.createElement('div');
        emoji.className = 'option-emoji';
        emoji.textContent = option[0];
        
        const label = document.createElement('div');
        label.className = 'option-label';
        label.textContent = option[1];
        
        button.appendChild(emoji);
        button.appendChild(label);
        optionsContainer.appendChild(button);
    });
}

// Handle navigation
function navigate(direction) {
    if (!isGameActive) return;
    
    if (direction === 'left') {
        selectedIndex = (selectedIndex - 1 + currentOptions.length) % currentOptions.length;
    } else if (direction === 'right') {
        selectedIndex = (selectedIndex + 1) % currentOptions.length;
    }
    displayOptions();
}

// Say "Yay" using speech synthesis
function sayYay() {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance('Yay');
        utterance.rate = 1.0;
        utterance.pitch = 1.5; // Higher pitch for excitement
        utterance.volume = 1;
        speechSynthesis.speak(utterance);
    }
}

// Say "try again" using speech synthesis
function sayTryAgain() {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance('Try again');
        utterance.rate = 0.9; // Slightly slower for clarity
        utterance.pitch = 1.2; // Slightly higher pitch (more friendly)
        utterance.volume = 1;
        speechSynthesis.speak(utterance);
    }
}

// Handle selection
function selectOption() {
    if (!isGameActive) return;
    
    if (selectedIndex === correctIndex) {
        // Correct answer
        isGameActive = false;
        sayYay();
        showConfetti();
        setTimeout(() => {
            generateNewLetter();
        }, 2100); // 30% shorter: 3000ms * 0.7 = 2100ms
    } else {
        // Wrong answer
        sayTryAgain();
        showXMark(selectedIndex);
    }
}

// Show X mark
function showXMark(optionIndex) {
    feedbackOverlay.style.display = 'flex';
    xMark.style.display = 'block';
    
    setTimeout(() => {
        feedbackOverlay.style.display = 'none';
        xMark.style.display = 'none';
    }, 1000);
}

// Confetti animation
function showConfetti() {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFE66D', '#FF6B9D', '#C44569', '#F8B500', '#6C5CE7'];
    const confettiParticles = [];
    const particleCount = 150;
    
    for (let i = 0; i < particleCount; i++) {
        confettiParticles.push({
            x: Math.random() * confettiCanvas.width,
            y: -10,
            vx: (Math.random() - 0.5) * 4,
            vy: Math.random() * 3 + 2,
            color: colors[Math.floor(Math.random() * colors.length)],
            size: Math.random() * 10 + 5,
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 10
        });
    }
    
    function animate() {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        
        let activeParticles = 0;
        confettiParticles.forEach(particle => {
            if (particle.y < confettiCanvas.height) {
                activeParticles++;
                particle.x += particle.vx;
                particle.y += particle.vy;
                particle.vy += 0.1; // gravity
                particle.rotation += particle.rotationSpeed;
                
                ctx.save();
                ctx.translate(particle.x, particle.y);
                ctx.rotate(particle.rotation * Math.PI / 180);
                ctx.fillStyle = particle.color;
                ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
                ctx.restore();
            }
        });
        
        if (activeParticles > 0) {
            confettiAnimation = requestAnimationFrame(animate);
        } else {
            ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        }
    }
    
    animate();
}

// Keyboard event listeners
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        if (confettiAnimation) {
            cancelAnimationFrame(confettiAnimation);
            ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        }
        generateNewLetter();
    } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        navigate('left');
    } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        navigate('right');
    } else if (e.code === 'Enter') {
        e.preventDefault();
        selectOption();
    }
});

// Initialize game
generateNewLetter();

