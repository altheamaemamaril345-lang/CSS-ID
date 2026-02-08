// script.js - Complete and fixed version for Dark Mario NC2 Quest

// Global variables
let userData = {};
let quizScore = 0;
let hangmanWins = 0;
let currentQuestionIndex = 0;
let score = 0; // For quiz internal tracking
let hangmanWord = '';
let guessedLetters = [];
let wrongGuesses = 0;
const maxWrong = 6;
const hangmanWords = ['monitor', 'keyboard', 'mouse', 'printer', 'thermalpaste', 'cmos', 'crimping']; // Tool-based words

// Combined window.onload to avoid conflicts and initialize everything
window.onload = function() {
    console.log('Page loaded - initializing...'); // Debug log

    // Check if user is already logged in
    const storedUserData = JSON.parse(localStorage.getItem('userData'));
    if (storedUserData) {
        userData = storedUserData;
        displayUserInfo(userData);
        hidePopup();
        // Load saved scores
        quizScore = parseInt(localStorage.getItem('quizScore')) || 0;
        hangmanWins = parseInt(localStorage.getItem('hangmanWins')) || 0;
        updateScoreDisplay();
    } else {
        showPopup();
    }

    // Initialize quiz
    loadQuiz();

    // Initialize hangman
    startHangman();

    // Shadow clouds animation (from original)
    const clouds = document.querySelector('.shadow-clouds');
    if (clouds) {
        for (let i = 0; i < 5; i++) {
            const cloud = document.createElement('div');
            cloud.className = 'shadow-cloud';
            cloud.style.left = Math.random() * 100 + '%';
            cloud.style.animationDelay = Math.random() * 10 + 's';
            clouds.appendChild(cloud);
        }
    }

    // Attach quiz submit event
    const submitBtn = document.getElementById('submit');
    if (submitBtn) {
        submitBtn.addEventListener('click', function() {
            const selected = document.querySelector('input[name="answer"]:checked');
            if (selected) {
                const selectedValue = parseInt(selected.value);
                const currentQuestion = quizQuestions[currentQuestionIndex];
                const labels = document.querySelectorAll('.answers li label');
                
                // Disable submit button temporarily
                submitBtn.disabled = true;
                
                // Create feedback element
                const feedback = document.createElement('p');
                feedback.id = 'feedback';
                feedback.style.fontWeight = 'bold';
                feedback.style.marginTop = '10px';
                
                if (selectedValue === currentQuestion.answer) {
                    // Correct: highlight green
                    selected.nextElementSibling.style.color = 'green';
                    selected.nextElementSibling.style.fontWeight = 'bold';
                    submitBtn.textContent = 'Correct! Next...';
                    feedback.textContent = `Correct! The right answer is: ${currentQuestion.options[currentQuestion.answer]}`;
                    feedback.style.color = 'green';
                    score++;
                } else {
                    // Wrong: highlight selected red, correct green
                    selected.nextElementSibling.style.color = 'red';
                    selected.nextElementSibling.style.fontWeight = 'bold';
                    labels[currentQuestion.answer].style.color = 'green';
                    labels[currentQuestion.answer].style.fontWeight = 'bold';
                    submitBtn.textContent = 'Wrong! Next...';
                    feedback.textContent = `Wrong! The right answer is: ${currentQuestion.options[currentQuestion.answer]}`;
                    feedback.style.color = 'red';
                }
                
                // Insert feedback
                document.querySelector('.answers').appendChild(feedback);
                
                // Auto-proceed after 3 seconds
                setTimeout(() => {
                    currentQuestionIndex++;
                    loadQuiz();
                }, 3000);
            } else {
                alert('Please select an answer before submitting.');
            }
        });
    } else {
        console.error('Submit button not found in HTML');
    }

    console.log('Initialization complete'); // Debug log
};

// Navigation function (handles sidebar buttons)
function showSection(sectionId) {
    console.log('Attempting to show section: ' + sectionId); // Debug log
    const sections = document.querySelectorAll('.section');
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        sections.forEach(sec => sec.classList.remove('active'));
        targetSection.classList.add('active');
        console.log('Section shown: ' + sectionId); // Debug log
    } else {
        console.error('Section not found: ' + sectionId);
        alert('Section not found: ' + sectionId); // Fallback alert
    }
}

// Tool jump animation
function jumpTool(card) {
    if (card) {
        card.classList.add('jump');
        setTimeout(() => card.classList.remove('jump'), 1000);
    }
}

// Search lessons
function searchLessons() {
    const query = document.getElementById('search-input').value.toLowerCase();
    const tools = document.querySelectorAll('.tool-card');
    tools.forEach(tool => {
        const name = tool.getAttribute('data-name');
        if (name && name.includes(query)) {
            tool.style.display = 'block';
        } else {
            tool.style.display = 'none';
        }
    });
}

// Quiz questions (20 NC2-related)
const quizQuestions = [
    { question: "What is the primary function of a computer monitor?", options: ["Input data", "Display output", "Store data", "Process commands"], answer: 1 },
    { question: "Which device is used to input text into a computer?", options: ["Mouse", "Keyboard", "Printer", "Scanner"], answer: 1 },
    { question: "What does a mouse primarily control on the screen?", options: ["Text input", "Cursor movement", "Printing", "Sound output"], answer: 1 },
    { question: "What type of output does a printer produce?", options: ["Digital", "Audio", "Hard copy", "Video"], answer: 2 },
    { question: "What is VirtualBox used for in a computer lab?", options: ["Web browsing", "Running virtual machines", "Editing photos", "Playing games"], answer: 1 },
    { question: "Which tool is essential for connecting peripherals to a computer?", options: ["USB port", "Monitor", "Keyboard", "Printer"], answer: 0 },
    { question: "What does RAM stand for in computer terms?", options: ["Random Access Memory", "Read And Modify", "Remote Access Module", "Rapid Access Machine"], answer: 0 },
    { question: "Which component is responsible for processing data in a computer?", options: ["Hard drive", "CPU", "Monitor", "Keyboard"], answer: 1 },
    { question: "What is the purpose of a graphics card?", options: ["Store files", "Render images and videos", "Input text", "Print documents"], answer: 1 },
    { question: "Which device converts digital signals to analog for speakers?", options: ["Sound card", "Network card", "Video card", "Motherboard"], answer: 0 },
    { question: "What is the main function of an operating system?", options: ["Play games", "Manage hardware and software", "Browse the internet", "Edit documents"], answer: 1 },
    { question: "Which tool is used to connect multiple computers in a lab?", options: ["Router", "Printer", "Mouse", "Keyboard"], answer: 0 },
    { question: "What does BIOS stand for?", options: ["Basic Input Output System", "Binary Integrated Operating Software", "Built-In Operating System", "Broadband Internet Output Service"], answer: 0 },
    { question: "Which storage device is non-volatile?", options: ["RAM", "Hard drive", "Cache", "Registers"], answer: 1 },
    { question: "What is the role of a firewall in a computer lab?", options: ["Speed up internet", "Block unauthorized access", "Print documents", "Store data"], answer: 1 },
    { question: "Which protocol is used for secure web browsing?", options: ["HTTP", "HTTPS", "FTP", "SMTP"], answer: 1 },
    { question: "What does CPU stand for?", options: ["Central Processing Unit", "Computer Personal Unit", "Control Processing Utility", "Central Power Unit"], answer: 0 },
    { question: "Which tool is used to diagnose network issues?", options: ["Ping", "Print", "Scan", "Type"], answer: 0 },
    { question: "What is the purpose of antivirus software?", options: ["Speed up computer", "Protect against malware", "Edit videos", "Browse websites"], answer: 1 },
    { question: "Which component connects all parts of a computer?", options: ["Power supply", "Motherboard", "Fan", "Case"], answer: 1 }
];

function loadQuiz() {
    if (currentQuestionIndex < quizQuestions.length) {
        const currentQuestion = quizQuestions[currentQuestionIndex];
        const questionText = document.getElementById('question-text');
        const aText = document.getElementById('a_text');
        const bText = document.getElementById('b_text');
        const cText = document.getElementById('c_text');
        const dText = document.getElementById('d_text');
        if (questionText && aText && bText && cText && dText) {
            questionText.textContent = currentQuestion.question;
            aText.textContent = currentQuestion.options[0];
            bText.textContent = currentQuestion.options[1];
            cText.textContent = currentQuestion.options[2];
            dText.textContent = currentQuestion.options[3];
            // Clear selections and styles
            document.querySelectorAll('input[name="answer"]').forEach(input => {
                input.checked = false;
                input.nextElementSibling.style.color = '';
                input.nextElementSibling.style.fontWeight = '';
            });
            // Clear feedback
            const feedback = document.getElementById('feedback');
            if (feedback) feedback.remove();
            // Re-enable submit
            const submitBtn = document.getElementById('submit');
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Submit';
            }
        } else {
            console.error('Quiz elements not found in HTML');
        }
    } else {
        // Quiz finished
        quizScore = score; // Update global score
        updateScoreDisplay();
        localStorage.setItem('quizScore', quizScore);
        showScorePopup(quizScore);
    }
}

// Show score popup with clickable score and restart
function showScorePopup(finalScore) {
    const popup = document.getElementById('score-popup');
    const content = document.getElementById('popup-content');
    if (!popup || !content) {
        console.error('Score popup elements not found');
        return;
    }

    // Initially show only the score, make it clickable
    content.innerHTML = `
        <p id="score-display-popup" style="cursor: pointer; font-size: 24px; color: #ffd700;">Your Score: ${finalScore} / 20</p>
    `;
    popup.style.display = 'block';

    // Add click event to the score to reveal the message and button
    document.getElementById('score-display-popup').addEventListener('click', function() {
        // Determine the message based on score
        let message = "";
        if (finalScore >= 18) {
            message = "Excellent! You're a tool master!";
        } else if (finalScore >= 15) {
            message = "Good job! Keep practicing.";
        } else if (finalScore >= 10) {
            message = "Not bad, but review the tools.";
        } else {
            message = "You need more practice with the tools.";
        }

        // Update content with message and restart button
        content.innerHTML = `
            <p style="font-size: 18px; color: #fff;">${message}</p>
            <button onclick="restartQuiz()" style="background: #333; color: #fff; padding: 10px; border: none; cursor: pointer;">Restart Quiz</button>
        `;
    });
}

function restartQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    document.getElementById('score-popup').style.display = 'none';
    loadQuiz();
}

// Hangman game functions
function startHangman() {
    hangmanWord = hangmanWords[Math.floor(Math.random() * hangmanWords.length)];
    guessedLetters = [];
    wrongGuesses = 0;
    updateHangmanDisplay();
    drawHangman();
    const feedback = document.getElementById('feedback');
    if (feedback) feedback.textContent = '';
}

function makeGuess() {
    const input = document.getElementById('guess-input');
    const letter = input.value.toLowerCase();
    input.value = '';
    if (!letter || guessedLetters.includes(letter)) return;

    guessedLetters.push(letter);
    if (hangmanWord.includes(letter)) {
        updateHangmanDisplay();
        if (isWordGuessed()) {
            hangmanWins++;
            updateScoreDisplay();
            localStorage.setItem('hangmanWins', hangmanWins);
            document.getElementById('feedback').textContent = 'You win! Word: ' + hangmanWord;
        }
    } else {
        wrongGuesses++;
        drawHangman();
        if (wrongGuesses >= maxWrong) {
            document.getElementById('feedback').textContent = 'You lose! Word: ' + hangmanWord;
        }
    }
}

function updateHangmanDisplay() {
    const display = hangmanWord.split('').map(letter => guessedLetters.includes(letter) ? letter : '_').join(' ');
    const wordDisplay = document.getElementById('word-display');
    if (wordDisplay) wordDisplay.textContent = display;
}

function isWordGuessed() {
    return hangmanWord.split('').every(letter => guessedLetters.includes(letter));
}

function drawHangman() {
    const canvas = document.getElementById('hangman-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;

    // Draw gallows
    ctx.beginPath();
    ctx.moveTo(50, 250);
    ctx.lineTo(150, 250);
    ctx.moveTo(100, 250);
    ctx.lineTo(100, 50);
    ctx.lineTo(200, 50);
    ctx.lineTo(200, 80);
    ctx.stroke();

    // Draw body parts based on wrong guesses
    if (wrongGuesses > 0) { // Head
        ctx.beginPath();
        ctx.arc(200, 100, 20, 0, Math.PI * 2);
        ctx.stroke();
    }
    if (wrongGuesses > 1) { // Body
        ctx.beginPath();
        ctx.moveTo(200, 120);
        ctx.lineTo(200, 180);
        ctx.stroke();
    }
    if (wrongGuesses > 2) { // Left arm
        ctx.beginPath();
        ctx.moveTo(200, 140);
        ctx.lineTo(180, 160);
        ctx.stroke();
    }
    if (wrongGuesses > 3) { // Right arm
        ctx.beginPath();
        ctx.moveTo(200, 140);
        ctx.lineTo(220, 160);
        ctx.stroke();
    }
    if (wrongGuesses > 4) { // Left leg
        ctx.beginPath();
        ctx.moveTo(200, 180);
        ctx.lineTo(180, 200);
        ctx.stroke();
    }
    if (wrongGuesses > 5) { // Right leg
        ctx.beginPath();
        ctx.moveTo(200, 180);
        ctx.lineTo(220, 200);
        ctx.stroke();
    }
}

// User form handling (popup on load)
document.getElementById('user-form').addEventListener('submit', function(e) {
    e.preventDefault();
    userData = {
        name: document.getElementById('user-name').value,
        strand: document.getElementById('user-strand').value,
        grade: document.getElementById('user-grade').value,
        section: document.getElementById('user-section').value
    };
    localStorage.setItem('userData', JSON.stringify(userData));
    displayUserInfo(userData);
    hidePopup();
    updateScoreDisplay();
});

function displayUserInfo(data) {
    document.getElementById('display-name').textContent = data.name;
    document.getElementById('display-strand').textContent = data.strand;
    document.getElementById('display-grade').textContent = data.grade;
    document.getElementById('display-section').textContent = data.section;
    document.getElementById('user-info').style.display = 'block';
}

function logout() {
    localStorage.removeItem('userData');
    localStorage.removeItem('quizScore');
    localStorage.removeItem('hangmanWins');
    document.getElementById('user-info').style.display = 'none';
    showPopup();
}

function showPopup() {
    document.getElementById('user-popup').style.display = 'block';
}

function hidePopup() {
    document.getElementById('user-popup').style.display = 'none';
}

// Update score display in sidebar
function updateScoreDisplay() {
    const display = document.getElementById('score-display');
    if (display) {
        display.textContent = `Score: Quiz: ${quizScore}/20 | Hangman: ${hangmanWins} Wins`;
    }
}