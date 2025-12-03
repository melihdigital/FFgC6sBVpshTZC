document.addEventListener('DOMContentLoaded', () => {
    const OPTIONS_PER_QUESTION = 8;
    let MAX_ROUNDS = 10; // Will be updated by user input

    // --- UI TEXT (English Only) ---
    const uiStrings = {
        title: "Friendly Feud",
        roundLabel: "Round",
        start: "Start Game",
        showAnswers: "Show Answers",
        hideAnswers: "Hide Answers",
        roundPoints: "Round Points",
        pointsToRed: "Points to Red",
        pointsToBlue: "Points to Blue",
        redTeam: "Red Team",
        blueTeam: "Blue Team",
        hiddenAnswer: "Answer Hidden",
        emptySlot: "Empty slot",
        showAnswersModalTitle: "Prepare to reveal answers",
        showAnswersModalBody: "All answers will be shown. Non-admin players should close their eyes. The host can take a photo to remember the answers.",
        showAnswersModalConfirm: "Reveal",
        showAnswersModalCancel: "Cancel",
        noPointsAlert: "No points yet!",
        gameOver: "Game over! Well played!",
        gameOverTitle: "Game Over",
        gameOverBody: (winner) => `${winner}`,
        winnerRed: "Red Team wins!",
        winnerBlue: "Blue Team wins!",
        winnerTie: "It's a tie!",
        close: "Close",
        hostModalTitle: "Host Instructions",
        hostModalBody: "Please appoint a game host and form two teams. The host will view the answers, reveal correct guesses on the board, and mark strikes for incorrect answers.",
        continue: "Continue",
        notice: "Notice"
    };

    // --- QUESTIONS DATA ---
    let questionBank = [];
    let shuffledQuestions = [];
    let roundsTotal = MAX_ROUNDS;

    // --- STATE ---
    let currentRound = 1;
    let currentQuestionIndex = 0;
    let roundPoints = 0;
    let answersRevealedState = {};
    let adminPreviewActive = false;
    let teamRedName = "Red Team";
    let teamBlueName = "Blue Team";

    // --- DOM ELEMENTS ---
    const answersGrid = document.getElementById('answers-grid');
    const questionText = document.getElementById('question-text');
    const currentRoundSpan = document.getElementById('current-round');
    const roundTotalSpan = document.getElementById('round-total');
    const roundLabelEl = document.getElementById('round-label');
    const gameTitleEl = document.getElementById('game-title');
    const redScoreEl = document.getElementById('red-score');
    const blueScoreEl = document.getElementById('blue-score');
    const roundPointsTotalEl = document.getElementById('round-points-total');
    const showAnswersBtn = document.getElementById('show-answers-btn');

    const closeBtns = document.querySelectorAll('.close-btn');

    const redStrikesContainer = document.getElementById('red-strikes');
    const blueStrikesContainer = document.getElementById('blue-strikes');
    const pointsToRedBtn = document.getElementById('points-to-red');
    const pointsToBlueBtn = document.getElementById('points-to-blue');
    const roundPointsLabel = document.getElementById('round-points-label');

    const redTeamLabel = document.getElementById('red-team-label');
    const blueTeamLabel = document.getElementById('blue-team-label');

    const introOverlay = document.getElementById('intro-overlay');
    const startGameBtn = document.getElementById('start-game-btn');

    const introTitle = document.getElementById('intro-title');
    const introTagline = document.getElementById('intro-tagline');

    const showAnswersModal = document.getElementById('show-answers-modal');
    const showAnswersTitle = document.getElementById('show-answers-title');
    const showAnswersBody = document.getElementById('show-answers-body');
    const showAnswersConfirm = document.getElementById('show-answers-confirm');
    const showAnswersCancel = document.getElementById('show-answers-cancel');

    const gameOverModal = document.getElementById('game-over-modal');
    const gameOverTitle = document.getElementById('game-over-title');
    const gameOverBody = document.getElementById('game-over-body');
    const gameOverClose = document.getElementById('game-over-close');

    const hostInstructionModal = document.getElementById('host-instruction-modal');
    const hostModalTitle = document.getElementById('host-modal-title');
    const hostModalBody = document.getElementById('host-modal-body');
    const hostModalConfirm = document.getElementById('host-modal-confirm');

    const noPointsModal = document.getElementById('no-points-modal');
    const noPointsTitle = document.getElementById('no-points-title');
    const noPointsBody = document.getElementById('no-points-body');
    const noPointsClose = document.getElementById('no-points-close');

    // Setup Modals
    const setupRoundsModal = document.getElementById('setup-rounds-modal');
    const setupRoundsNextBtn = document.getElementById('setup-rounds-next');
    const roundsInput = document.getElementById('rounds-input');
    const maxQuestionsCountEl = document.getElementById('max-questions-count');

    const setupTeamsModal = document.getElementById('setup-teams-modal');
    const setupTeamsStartBtn = document.getElementById('setup-teams-start');
    const teamRedInput = document.getElementById('team-red-input');
    const teamBlueInput = document.getElementById('team-blue-input');


    init();

    async function init() {
        await loadQuestionsFiles();
        applyUIText();
        attachEventListeners();
        showIntroOverlay(true);

        // Update max rounds display based on loaded questions
        if (questionBank && questionBank.length > 0) {
            maxQuestionsCountEl.textContent = questionBank.length;
            roundsInput.max = questionBank.length;
            roundsInput.value = Math.min(5, questionBank.length);
        }
    }

    // --- DATA LOADING ---
    async function loadQuestionsFiles() {
        // Data is now loaded via script tags into global variables
        questionBank = window.QUESTIONS_EN || getEmbeddedEnglish();
    }

    function getEmbeddedEnglish() {
        return [
            {
                "id": 1,
                "question": "What are some parts of Santa's suit?",
                "answers": [
                    { "text": "Red Hat", "points": 30 },
                    { "text": "Red Suit/Coat", "points": 25 },
                    { "text": "Black Boots", "points": 15 },
                    { "text": "White Beard", "points": 12 },
                    { "text": "Black Belt", "points": 10 },
                    { "text": "Big Stomach", "points": 5 },
                    { "text": "Gloves/Mittens", "points": 2 },
                    { "text": "Glasses", "points": 1 }
                ]
            }
        ];
    }

    // --- UI ---
    function applyUIText() {
        introTitle.textContent = uiStrings.title;
        startGameBtn.textContent = uiStrings.start;

        gameTitleEl.textContent = uiStrings.title;
        roundLabelEl.textContent = uiStrings.roundLabel;
        showAnswersBtn.textContent = adminPreviewActive ? uiStrings.hideAnswers : uiStrings.showAnswers;
        roundPointsLabel.textContent = uiStrings.roundPoints;

        // Use dynamic team names
        pointsToRedBtn.textContent = `Points to ${teamRedName}`;
        pointsToBlueBtn.textContent = `Points to ${teamBlueName}`;
        redTeamLabel.textContent = teamRedName;
        blueTeamLabel.textContent = teamBlueName;

        showAnswersTitle.textContent = uiStrings.showAnswersModalTitle;
        showAnswersBody.textContent = uiStrings.showAnswersModalBody;
        showAnswersConfirm.textContent = uiStrings.showAnswersModalConfirm;
        showAnswersCancel.textContent = uiStrings.showAnswersModalCancel;
        gameOverTitle.textContent = uiStrings.gameOverTitle;
        gameOverClose.textContent = uiStrings.close;

        hostModalTitle.textContent = uiStrings.hostModalTitle;
        hostModalBody.textContent = uiStrings.hostModalBody;
        hostModalConfirm.textContent = uiStrings.continue;

        noPointsTitle.textContent = uiStrings.notice;
        noPointsClose.textContent = uiStrings.close;
    }

    // --- GAME LOGIC ---
    function prepareQuestionSet() {
        const available = questionBank || [];
        const copied = available.map(q => ({ ...q, answers: q.answers.map(a => ({ ...a })) }));

        // Use the user-selected MAX_ROUNDS
        shuffledQuestions = sampleArray(copied, MAX_ROUNDS);
        roundsTotal = Math.min(MAX_ROUNDS, shuffledQuestions.length);
        roundTotalSpan.textContent = roundsTotal;
        currentQuestionIndex = 0;
    }

    function resetGameState() {
        prepareQuestionSet();
        currentRound = 1;
        currentQuestionIndex = 0;
        roundPoints = 0;
        redScoreEl.textContent = '0';
        blueScoreEl.textContent = '0';
        resetStrikes();
        setAdminPreview(false);
        updateRoundLabel();
        updateRoundPointsDisplay();
        loadQuestion(currentQuestionIndex);
    }

    function loadQuestion(index) {
        if (!shuffledQuestions.length) {
            questionText.textContent = '';
            answersGrid.innerHTML = '';
            return;
        }
        if (index >= roundsTotal) {
            showGameOverModal();
            return;
        }
        const questionData = shuffledQuestions[index];
        questionText.textContent = questionData.question;
        answersGrid.innerHTML = '';
        roundPoints = 0;
        answersRevealedState = {};
        updateRoundPointsDisplay();
        resetStrikes();
        setAdminPreview(false);

        const answers = [...questionData.answers];
        while (answers.length < OPTIONS_PER_QUESTION) {
            answers.push({ text: uiStrings.emptySlot, points: 0, isBlank: true });
        }

        answers.forEach((answer, i) => {
            const card = createAnswerCard(answer, i + 1);
            answersGrid.appendChild(card);
            answersRevealedState[i] = false;
        });
    }

    function createAnswerCard(answer, rank) {
        const card = document.createElement('div');
        card.className = 'answer-card';
        card.dataset.answer = answer.text;
        card.dataset.points = answer.points;
        card.dataset.index = rank - 1;
        card.dataset.blank = answer.isBlank ? 'true' : 'false';

        card.innerHTML = `
            <div class="card-inner">
                <div class="card-front">
                    <span class="answer-rank">${rank}</span>
                    <span class="answer-text">${uiStrings.hiddenAnswer}</span>
                    <span class="answer-points">?</span>
                </div>
                <div class="card-back ${answer.isBlank ? 'blank' : ''}">
                    <span class="answer-rank">${rank}</span>
                    <span class="answer-text">${answer.text}</span>
                    <span class="answer-points">${answer.points}</span>
                </div>
            </div>
        `;
        return card;
    }

    function revealAnswer(card) {
        const index = card.dataset.index;
        if (answersRevealedState[index]) {
            return;
        }
        card.classList.remove('peek');
        card.classList.add('revealed');
        const points = parseInt(card.dataset.points, 10) || 0;
        const isBlank = card.dataset.blank === 'true';
        if (!isBlank) {
            roundPoints += points;
            updateRoundPointsDisplay();
        }
        answersRevealedState[index] = true;
    }

    function updateRoundPointsDisplay() {
        roundPointsTotalEl.textContent = roundPoints;
        triggerBumpAnimation(roundPointsTotalEl);
    }

    function triggerBumpAnimation(element) {
        element.classList.remove('bump');
        void element.offsetWidth;
        element.classList.add('bump');
        setTimeout(() => element.classList.remove('bump'), 400);
    }

    function setAdminPreview(isActive) {
        adminPreviewActive = isActive;
        showAnswersBtn.classList.toggle('active', adminPreviewActive);
        showAnswersBtn.setAttribute('aria-pressed', adminPreviewActive);
        showAnswersBtn.textContent = adminPreviewActive ? uiStrings.hideAnswers : uiStrings.showAnswers;

        const cards = answersGrid.querySelectorAll('.answer-card');
        cards.forEach(card => {
            const isRevealed = card.classList.contains('revealed');
            if (adminPreviewActive && !isRevealed) {
                card.classList.add('peek');
            } else if (!adminPreviewActive && card.classList.contains('peek') && !isRevealed) {
                card.classList.remove('peek');
            }
        });
    }

    function nextRound() {
        currentRound++;
        currentQuestionIndex++;
        if (currentRound > roundsTotal) {
            showGameOverModal();
            return;
        }
        updateRoundLabel();
        loadQuestion(currentQuestionIndex);
    }

    function showGameOverModal() {
        const redScore = parseInt(redScoreEl.textContent, 10) || 0;
        const blueScore = parseInt(blueScoreEl.textContent, 10) || 0;
        let winnerText;
        if (redScore > blueScore) winnerText = `${teamRedName} wins!`;
        else if (blueScore > redScore) winnerText = `${teamBlueName} wins!`;
        else winnerText = uiStrings.winnerTie;
        gameOverBody.textContent = uiStrings.gameOverBody(winnerText);
        toggleModal(gameOverModal, true);
    }

    function resetStrikes() {
        document.querySelectorAll('.strike').forEach(strike => {
            strike.classList.remove('active');
        });
    }

    function updateRoundLabel() {
        currentRoundSpan.textContent = currentRound;
    }

    function shuffleArray(arr) {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }
    function sampleArray(arr, count) {
        const shuffled = shuffleArray(arr);
        return shuffled.slice(0, Math.min(count, shuffled.length));
    }

    // --- UI HELPERS ---
    function toggleModal(modalEl, show) {
        modalEl.style.display = show ? 'block' : 'none';
    }

    function showIntroOverlay(show) {
        introOverlay.classList.toggle('hidden', !show);
    }

    // --- EVENT LISTENERS ---
    function attachEventListeners() {
        answersGrid.addEventListener('click', (e) => {
            const card = e.target.closest('.answer-card');
            const index = card ? card.dataset.index : null;
            if (card && !answersRevealedState[index]) {
                revealAnswer(card);
            }
        });

        [redStrikesContainer, blueStrikesContainer].forEach(container => {
            container.addEventListener('click', (e) => {
                if (e.target.classList.contains('strike') && !e.target.classList.contains('active')) {
                    e.target.classList.add('active');
                    const teamCard = e.target.closest('.team-card');
                    teamCard.classList.remove('shake');
                    void teamCard.offsetWidth;
                    teamCard.classList.add('shake');
                }
            });
        });

        showAnswersBtn.addEventListener('click', () => {
            if (adminPreviewActive) {
                setAdminPreview(false);
            } else {
                toggleModal(showAnswersModal, true);
            }
        });

        showAnswersConfirm.addEventListener('click', () => {
            toggleModal(showAnswersModal, false);
            setAdminPreview(true);
        });

        showAnswersCancel.addEventListener('click', () => {
            toggleModal(showAnswersModal, false);
        });

        // Start Game Flow
        startGameBtn.addEventListener('click', () => {
            // Attempt to enter fullscreen
            if (document.documentElement.requestFullscreen) {
                document.documentElement.requestFullscreen().catch(err => {
                    console.log(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
                });
            }
            // Open first setup modal
            toggleModal(setupRoundsModal, true);
        });

        // Setup Rounds Next
        setupRoundsNextBtn.addEventListener('click', () => {
            const inputVal = parseInt(roundsInput.value, 10);
            const maxVal = parseInt(roundsInput.max, 10) || 10;

            if (inputVal > 0 && inputVal <= maxVal) {
                MAX_ROUNDS = inputVal;
                toggleModal(setupRoundsModal, false);
                toggleModal(setupTeamsModal, true);
            } else {
                noPointsBody.textContent = `Please enter a number between 1 and ${maxVal}`;
                toggleModal(noPointsModal, true);
            }
        });

        // Setup Teams Start
        setupTeamsStartBtn.addEventListener('click', () => {
            const redName = teamRedInput.value.trim();
            const blueName = teamBlueInput.value.trim();

            if (redName) teamRedName = redName;
            if (blueName) teamBlueName = blueName;

            applyUIText(); // Update UI with new names

            toggleModal(setupTeamsModal, false);
            toggleModal(hostInstructionModal, true);
        });

        hostModalConfirm.addEventListener('click', () => {
            toggleModal(hostInstructionModal, false);
            showIntroOverlay(false);
            resetGameState();
        });

        closeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const modal = btn.closest('.modal');
                // Don't close setup modals with X if we want to enforce flow, 
                // but for now let's allow it (it just closes the modal, doesn't start game)
                toggleModal(modal, false);
            });
        });

        gameOverClose.addEventListener('click', () => {
            toggleModal(gameOverModal, false);
            showIntroOverlay(true);
        });

        noPointsClose.addEventListener('click', () => {
            toggleModal(noPointsModal, false);
        });

        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                // Prevent clicking outside to close setup modals to ensure flow
                if (e.target.id !== 'setup-rounds-modal' && e.target.id !== 'setup-teams-modal') {
                    e.target.style.display = 'none';
                }
            }
        });

        pointsToRedBtn.addEventListener('click', () => {
            if (roundPoints > 0) {
                const currentScore = parseInt(redScoreEl.textContent, 10);
                redScoreEl.textContent = currentScore + roundPoints;
                triggerBumpAnimation(redScoreEl);
                nextRound();
            } else {
                noPointsBody.textContent = uiStrings.noPointsAlert;
                toggleModal(noPointsModal, true);
            }
        });

        pointsToBlueBtn.addEventListener('click', () => {
            if (roundPoints > 0) {
                const currentScore = parseInt(blueScoreEl.textContent, 10);
                blueScoreEl.textContent = currentScore + roundPoints;
                triggerBumpAnimation(blueScoreEl);
                nextRound();
            } else {
                noPointsBody.textContent = uiStrings.noPointsAlert;
                toggleModal(noPointsModal, true);
            }
        });
    }

    function handleResize() {
        const container = document.querySelector('.game-container');
        if (!container) return;

        // Reset scale to measure real size
        container.style.transform = 'translate(-50%, -50%) scale(1)';

        requestAnimationFrame(() => {
            const containerWidth = container.offsetWidth;
            const containerHeight = container.offsetHeight;
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;

            const scaleX = (viewportWidth * 0.96) / containerWidth;
            const scaleY = (viewportHeight * 0.96) / containerHeight;
            const scale = Math.min(scaleX, scaleY);

            container.style.transform = `translate(-50%, -50%) scale(${scale})`;
        });
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    document.addEventListener('DOMContentLoaded', handleResize);
});