/* -------------------------------------------------------------
   TriviaVault JS Application Logic
   ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
    // API base URL (relative to serve from the same origin)
    const API_BASE = '/api';

    // Application State
    const state = {
        currentView: 'dashboard',
        quizzes: [],
        categories: ['all'],
        activeCategory: 'all',
        leaderboard: [],
        activeQuiz: null,
        gameplay: {
            username: 'TriviaPlayer',
            answers: [], // Array of { questionId, selectedOptionIndex }
            currentQuestionIndex: 0,
            timer: null,
            timeLeft: 15,
            totalSeconds: 15
        }
    };

    // DOM Elements
    const views = {
        dashboard: document.getElementById('view-dashboard'),
        play: document.getElementById('view-play'),
        result: document.getElementById('view-result'),
        create: document.getElementById('view-create')
    };

    const elements = {
        usernameInput: document.getElementById('username-input'),
        quizGrid: document.getElementById('quiz-grid'),
        categoryFilters: document.getElementById('category-filters'),
        leaderboardList: document.getElementById('leaderboard-list'),
        btnRefreshLeaderboard: document.getElementById('btn-refresh-leaderboard'),
        btnCreateQuizTrigger: document.getElementById('btn-create-quiz-trigger'),
        
        // Play Elements
        btnPlayBack: document.getElementById('btn-play-back'),
        timerText: document.getElementById('timer-text'),
        timerBar: document.getElementById('timer-bar'),
        questionProgressText: document.getElementById('question-progress-text'),
        questionProgressBar: document.getElementById('question-progress-bar'),
        questionText: document.getElementById('question-text'),
        optionsContainer: document.getElementById('options-container'),
        btnNextQuestion: document.getElementById('btn-next-question'),
        
        // Result Elements
        resultScoreRing: document.getElementById('result-score-ring'),
        resultScorePercent: document.getElementById('result-score-percent'),
        resultHeadline: document.getElementById('result-headline'),
        resultSummary: document.getElementById('result-summary'),
        statCorrect: document.getElementById('stat-correct'),
        statIncorrect: document.getElementById('stat-incorrect'),
        statPoints: document.getElementById('stat-points'),
        btnResultDashboard: document.getElementById('btn-result-dashboard'),
        btnResultRetry: document.getElementById('btn-result-retry'),
        reviewList: document.getElementById('review-list'),
        
        // Create Elements
        btnCreateBack: document.getElementById('btn-create-back'),
        btnCreateCancel: document.getElementById('btn-create-cancel'),
        btnAddQuestionField: document.getElementById('btn-add-question-field'),
        createQuestionsContainer: document.getElementById('create-questions-container'),
        createQuizForm: document.getElementById('create-quiz-form'),
        
        // Toast
        toast: document.getElementById('toast'),
        toastIcon: document.getElementById('toast-icon'),
        toastMessage: document.getElementById('toast-message')
    };

    // Initialize username from LocalStorage
    const savedUsername = localStorage.getItem('trivia_username');
    if (savedUsername) {
        state.gameplay.username = savedUsername;
        elements.usernameInput.value = savedUsername;
    }

    elements.usernameInput.addEventListener('change', (e) => {
        const value = e.target.value.trim() || 'TriviaPlayer';
        state.gameplay.username = value;
        localStorage.setItem('trivia_username', value);
        showToast(`Nickname updated to: ${value}`, 'success');
    });

    // -------------------------------------------------------------
    // View Management Routing
    // -------------------------------------------------------------
    function switchView(viewName) {
        Object.keys(views).forEach(key => {
            if (key === viewName) {
                views[key].classList.add('active');
            } else {
                views[key].classList.remove('active');
            }
        });
        state.currentView = viewName;
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // View-specific loading hooks
        if (viewName === 'dashboard') {
            loadDashboardData();
        }
    }

    // -------------------------------------------------------------
    // Toast Notification System
    // -------------------------------------------------------------
    let toastTimeout;
    function showToast(message, type = 'success') {
        clearTimeout(toastTimeout);
        elements.toastMessage.textContent = message;
        
        // Reset classes
        elements.toastIcon.className = 'fa-solid toast-icon';
        elements.toast.className = 'toast';
        
        if (type === 'success') {
            elements.toastIcon.classList.add('fa-circle-check', 'success');
        } else if (type === 'error') {
            elements.toastIcon.classList.add('fa-circle-xmark', 'error');
        } else {
            elements.toastIcon.classList.add('fa-circle-info', 'info');
        }

        elements.toast.classList.add('active');
        toastTimeout = setTimeout(() => {
            elements.toast.classList.remove('active');
        }, 3000);
    }

    // -------------------------------------------------------------
    // Dashboard: Quizzes and Leaderboard Loading
    // -------------------------------------------------------------
    async function loadDashboardData() {
        showQuizzesSkeleton();
        showLeaderboardSkeleton();

        try {
            await Promise.all([
                fetchQuizzes(),
                fetchCategories(),
                fetchLeaderboard()
            ]);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            showToast('Failed to connect to the backend server.', 'error');
        }
    }

    async function fetchQuizzes() {
        const response = await fetch(`${API_BASE}/quizzes`);
        if (!response.ok) throw new Error('Failed to fetch quizzes');
        state.quizzes = await response.json();
        renderQuizzes();
    }

    async function fetchCategories() {
        const response = await fetch(`${API_BASE}/quizzes/categories`);
        if (response.ok) {
            const backendCategories = await response.json();
            // deduplicate and update
            state.categories = ['all', ...backendCategories];
            renderCategoryFilters();
        }
    }

    async function fetchLeaderboard() {
        const response = await fetch(`${API_BASE}/leaderboard`);
        if (!response.ok) throw new Error('Failed to fetch leaderboard');
        state.leaderboard = await response.json();
        renderLeaderboard();
    }

    function showQuizzesSkeleton() {
        elements.quizGrid.innerHTML = `
            <div class="quiz-card-skeleton"></div>
            <div class="quiz-card-skeleton"></div>
            <div class="quiz-card-skeleton"></div>
        `;
    }

    function showLeaderboardSkeleton() {
        elements.leaderboardList.innerHTML = `
            <div class="leaderboard-skeleton" style="margin-bottom: 0.5rem;"></div>
            <div class="leaderboard-skeleton" style="margin-bottom: 0.5rem;"></div>
            <div class="leaderboard-skeleton"></div>
        `;
    }

    function renderQuizzes() {
        const filtered = state.activeCategory === 'all' 
            ? state.quizzes 
            : state.quizzes.filter(q => q.category.toLowerCase() === state.activeCategory.toLowerCase());

        if (filtered.length === 0) {
            elements.quizGrid.innerHTML = `
                <div class="no-data" style="grid-column: 1 / -1; padding: 3rem;">
                    <i class="fa-solid fa-folder-open" style="font-size: 3rem; margin-bottom: 1rem; color: var(--text-muted);"></i>
                    <p>No quizzes available in this category.</p>
                </div>
            `;
            return;
        }

        elements.quizGrid.innerHTML = filtered.map(quiz => `
            <div class="quiz-card">
                <div class="card-badges">
                    <span class="badge badge-category">${escapeHtml(quiz.category)}</span>
                    <span class="badge difficulty-${quiz.difficulty}">${quiz.difficulty}</span>
                </div>
                <h3>${escapeHtml(quiz.title)}</h3>
                <p>${escapeHtml(quiz.description || 'No description provided for this quiz.')}</p>
                <div class="card-meta">
                    <span class="q-count">
                        <i class="fa-solid fa-list-check"></i> ${quiz.numberOfQuestions} Questions
                    </span>
                    <div class="card-actions">
                        <button class="btn btn-sm btn-danger btn-delete-quiz" data-id="${quiz.id}" title="Delete Quiz">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                        <button class="btn btn-sm btn-primary btn-play-quiz" data-id="${quiz.id}">
                            Play <i class="fa-solid fa-play"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        // Attach listeners to buttons
        document.querySelectorAll('.btn-play-quiz').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const quizId = e.currentTarget.getAttribute('data-id');
                startQuizSession(quizId);
            });
        });

        document.querySelectorAll('.btn-delete-quiz').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const quizId = e.currentTarget.getAttribute('data-id');
                if (confirm('Are you sure you want to delete this quiz?')) {
                    deleteQuiz(quizId);
                }
            });
        });
    }

    async function deleteQuiz(id) {
        try {
            const response = await fetch(`${API_BASE}/quizzes/${id}`, { method: 'DELETE' });
            if (response.ok) {
                showToast('Quiz deleted successfully.', 'success');
                loadDashboardData();
            } else {
                showToast('Failed to delete the quiz.', 'error');
            }
        } catch (error) {
            console.error('Error deleting quiz:', error);
            showToast('Error deleting quiz.', 'error');
        }
    }

    function renderCategoryFilters() {
        elements.categoryFilters.innerHTML = state.categories.map(cat => {
            const displayCat = cat.charAt(0).toUpperCase() + cat.slice(1);
            const activeClass = state.activeCategory.toLowerCase() === cat.toLowerCase() ? 'active' : '';
            return `<button class="filter-btn ${activeClass}" data-category="${cat}">${escapeHtml(displayCat)}</button>`;
        }).join('');

        // Add filter click event
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                state.activeCategory = e.target.getAttribute('data-category');
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                renderQuizzes();
            });
        });
    }

    function renderLeaderboard() {
        if (state.leaderboard.length === 0) {
            elements.leaderboardList.innerHTML = `
                <div class="no-data">
                    <i class="fa-solid fa-circle-info" style="font-size: 1.5rem; margin-bottom: 0.5rem;"></i>
                    <p>No scores submitted yet. Be the first!</p>
                </div>
            `;
            return;
        }

        elements.leaderboardList.innerHTML = state.leaderboard.map((item, index) => {
            const rankClass = index < 3 ? `rank-${index + 1}` : '';
            return `
                <div class="leaderboard-item ${rankClass}">
                    <div class="rank-badge">${index + 1}</div>
                    <div class="player-info">
                        <span class="player-name">${escapeHtml(item.username)}</span>
                        <span class="player-quiz">${escapeHtml(item.quizTitle)}</span>
                    </div>
                    <span class="player-score-badge">${item.score}%</span>
                </div>
            `;
        }).join('');
    }

    // Refresh Leaderboard Button Click
    elements.btnRefreshLeaderboard.addEventListener('click', async () => {
        elements.btnRefreshLeaderboard.querySelector('i').classList.add('fa-spin');
        try {
            await fetchLeaderboard();
            showToast('Leaderboard updated.', 'success');
        } catch (e) {
            showToast('Failed to refresh leaderboard.', 'error');
        } finally {
            elements.btnRefreshLeaderboard.querySelector('i').classList.remove('fa-spin');
        }
    });

    // -------------------------------------------------------------
    // Quiz Gameplay Mechanics
    // -------------------------------------------------------------
    async function startQuizSession(quizId) {
        try {
            const response = await fetch(`${API_BASE}/quizzes/${quizId}`);
            if (!response.ok) {
                showToast('Could not load quiz questions.', 'error');
                return;
            }
            state.activeQuiz = await response.json();
            
            // Setup gameplay state
            state.gameplay.answers = [];
            state.gameplay.currentQuestionIndex = 0;
            state.gameplay.timeLeft = 15;
            state.gameplay.totalSeconds = 15;

            switchView('play');
            displayQuestion();
        } catch (error) {
            console.error('Error starting quiz session:', error);
            showToast('Error connecting to backend.', 'error');
        }
    }

    function displayQuestion() {
        // Clear previous timer
        clearInterval(state.gameplay.timer);

        const quiz = state.activeQuiz;
        const currentIdx = state.gameplay.currentQuestionIndex;
        const totalQuestions = quiz.questions.length;
        
        // Progress Bars Update
        elements.questionProgressText.textContent = `Question ${currentIdx + 1} of ${totalQuestions}`;
        elements.questionProgressBar.style.width = `${((currentIdx) / totalQuestions) * 100}%`;

        const question = quiz.questions[currentIdx];
        elements.questionText.textContent = question.text;

        // Render options
        elements.optionsContainer.innerHTML = '';
        question.options.forEach((opt, idx) => {
            const letter = String.fromCharCode(65 + idx); // A, B, C, D
            const optionBtn = document.createElement('button');
            optionBtn.className = 'option-btn';
            optionBtn.innerHTML = `
                <span class="option-prefix">${letter}</span>
                <span class="option-text">${escapeHtml(opt)}</span>
            `;
            optionBtn.addEventListener('click', () => handleOptionSelection(idx));
            elements.optionsContainer.appendChild(optionBtn);
        });

        // Setup timer
        state.gameplay.timeLeft = 15;
        elements.timerText.textContent = `${state.gameplay.timeLeft}s`;
        elements.timerBar.style.width = '100%';
        
        // Reset next button
        elements.btnNextQuestion.disabled = true;
        if (currentIdx === totalQuestions - 1) {
            elements.btnNextQuestion.innerHTML = `Finish Quiz <i class="fa-solid fa-flag-checkered"></i>`;
        } else {
            elements.btnNextQuestion.innerHTML = `Next Question <i class="fa-solid fa-chevron-right"></i>`;
        }

        startTimer();
    }

    function startTimer() {
        state.gameplay.timer = setInterval(() => {
            state.gameplay.timeLeft--;
            elements.timerText.textContent = `${state.gameplay.timeLeft}s`;
            
            const percentage = (state.gameplay.timeLeft / state.gameplay.totalSeconds) * 100;
            elements.timerBar.style.width = `${percentage}%`;

            if (state.gameplay.timeLeft <= 0) {
                clearInterval(state.gameplay.timer);
                handleTimeOut();
            }
        }, 1000);
    }

    function handleOptionSelection(selectedIndex) {
        clearInterval(state.gameplay.timer);
        
        // Save user answer
        const currentQuestion = state.activeQuiz.questions[state.gameplay.currentQuestionIndex];
        state.gameplay.answers.push({
            questionId: currentQuestion.id,
            selectedOptionIndex: selectedIndex
        });

        // Visually select the option
        const buttons = elements.optionsContainer.querySelectorAll('.option-btn');
        buttons.forEach((btn, idx) => {
            btn.disabled = true; // Lock interactions
            if (idx === selectedIndex) {
                btn.classList.add('correct-highlight'); // Highlight selected in violet
                btn.querySelector('.option-prefix').style.background = 'var(--primary-glow)';
            }
        });

        elements.btnNextQuestion.disabled = false;
    }

    function handleTimeOut() {
        showToast('Time is up!', 'info');
        
        // Save empty/wrong answer (-1)
        const currentQuestion = state.activeQuiz.questions[state.gameplay.currentQuestionIndex];
        state.gameplay.answers.push({
            questionId: currentQuestion.id,
            selectedOptionIndex: -1 // unanswered
        });

        // Lock options
        const buttons = elements.optionsContainer.querySelectorAll('.option-btn');
        buttons.forEach(btn => btn.disabled = true);

        elements.btnNextQuestion.disabled = false;
    }

    // Next Question Button Click Handler
    elements.btnNextQuestion.addEventListener('click', () => {
        const currentIdx = state.gameplay.currentQuestionIndex;
        const totalQuestions = state.activeQuiz.questions.length;

        if (currentIdx < totalQuestions - 1) {
            state.gameplay.currentQuestionIndex++;
            displayQuestion();
        } else {
            submitQuizResults();
        }
    });

    async function submitQuizResults() {
        clearInterval(state.gameplay.timer);
        
        const payload = {
            username: state.gameplay.username,
            answers: state.gameplay.answers
        };

        try {
            const response = await fetch(`${API_BASE}/quizzes/${state.activeQuiz.id}/submit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                showToast('Failed to submit results.', 'error');
                return;
            }

            const result = await response.json();
            renderQuizResults(result);
            switchView('result');
        } catch (error) {
            console.error('Error submitting quiz answers:', error);
            showToast('Connection to server lost. Could not compile score.', 'error');
        }
    }

    // -------------------------------------------------------------
    // Results Presentation & Animated Circle
    // -------------------------------------------------------------
    function renderQuizResults(result) {
        // Set values
        elements.resultScorePercent.textContent = `${result.score}%`;
        elements.resultSummary.textContent = `You scored ${result.correctAnswers} out of ${result.totalQuestions} questions correctly.`;
        elements.statCorrect.textContent = result.correctAnswers;
        elements.statIncorrect.textContent = result.totalQuestions - result.correctAnswers;
        elements.statPoints.textContent = `+${result.correctAnswers * 10}`;

        // Dynamic headline based on score
        if (result.score >= 90) {
            elements.resultHeadline.textContent = "Spectacular!";
        } else if (result.score >= 70) {
            elements.resultHeadline.textContent = "Great Job!";
        } else if (result.score >= 50) {
            elements.resultHeadline.textContent = "Passed!";
        } else {
            elements.resultHeadline.textContent = "Keep Practicing!";
        }

        // Animate SVG Radial Ring
        const ring = elements.resultScoreRing;
        const radius = ring.r.baseVal.value;
        const circumference = radius * 2 * Math.PI;
        
        ring.style.strokeDasharray = `${circumference} ${circumference}`;
        ring.style.strokeDashoffset = circumference;
        
        // Force reflow and set progress offset
        setTimeout(() => {
            const offset = circumference - (result.score / 100) * circumference;
            ring.style.strokeDashoffset = offset;
        }, 100);

        // Detailed reviews
        elements.reviewList.innerHTML = result.questionResults.map((qr, idx) => {
            const correctnessClass = qr.isCorrect ? 'correct-badge' : 'incorrect-badge';
            const icon = qr.isCorrect 
                ? '<i class="fa-solid fa-circle-check" style="color: var(--success)"></i>' 
                : '<i class="fa-solid fa-circle-xmark" style="color: var(--error)"></i>';
            
            return `
                <div class="review-item">
                    <div class="review-q-header" style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 0.75rem;">
                        <span style="font-weight: 700; color: var(--text-muted)">Question ${idx + 1}</span>
                        <span>${icon}</span>
                    </div>
                    <div class="review-q-text">${escapeHtml(qr.questionText)}</div>
                    <div class="review-options">
                        ${qr.options.map((opt, oIdx) => {
                            let itemClass = '';
                            if (oIdx === qr.correctOptionIndex) {
                                itemClass = 'correct';
                            } else if (oIdx === qr.selectedOptionIndex && !qr.isCorrect) {
                                itemClass = 'wrong';
                            }
                            return `<div class="review-option ${itemClass}">${escapeHtml(opt)}</div>`;
                        }).join('')}
                    </div>
                </div>
            `;
        }).join('');
    }

    elements.btnResultDashboard.addEventListener('click', () => switchView('dashboard'));
    elements.btnResultRetry.addEventListener('click', () => startQuizSession(state.activeQuiz.id));
    elements.btnPlayBack.addEventListener('click', () => {
        if (confirm('Are you sure you want to quit the quiz? Your current progress will be lost.')) {
            clearInterval(state.gameplay.timer);
            switchView('dashboard');
        }
    });

    // -------------------------------------------------------------
    // Quiz Creator / Editor Logic
    // -------------------------------------------------------------
    elements.btnCreateQuizTrigger.addEventListener('click', () => {
        resetCreateForm();
        switchView('create');
    });

    elements.btnCreateBack.addEventListener('click', () => switchView('dashboard'));
    elements.btnCreateCancel.addEventListener('click', () => switchView('dashboard'));

    elements.btnAddQuestionField.addEventListener('click', () => addQuestionBlock());

    function resetCreateForm() {
        elements.createQuizForm.reset();
        elements.createQuestionsContainer.innerHTML = '';
        addQuestionBlock(); // Start with one question field
    }

    function addQuestionBlock() {
        const count = elements.createQuestionsContainer.children.length;
        const block = document.createElement('div');
        block.className = 'question-editor-item';
        block.innerHTML = `
            <div class="question-editor-header">
                <span class="question-num">Question #${count + 1}</span>
                ${count > 0 ? `<button type="button" class="btn-remove-question"><i class="fa-solid fa-trash-can"></i> Remove</button>` : ''}
            </div>
            
            <div class="form-group">
                <label>Question Text <span class="required">*</span></label>
                <input type="text" class="question-text-input" required placeholder="e.g. Which of the following is not a primitive type in Java?">
            </div>
            
            <div class="options-editor-grid">
                <div class="option-editor-field">
                    <span class="opt-label">A</span>
                    <input type="text" class="opt-input" required placeholder="Option A">
                </div>
                <div class="option-editor-field">
                    <span class="opt-label">B</span>
                    <input type="text" class="opt-input" required placeholder="Option B">
                </div>
                <div class="option-editor-field">
                    <span class="opt-label">C</span>
                    <input type="text" class="opt-input" required placeholder="Option C">
                </div>
                <div class="option-editor-field">
                    <span class="opt-label">D</span>
                    <input type="text" class="opt-input" required placeholder="Option D">
                </div>
            </div>
            
            <div class="correct-select-field">
                <label>Correct Option:</label>
                <select class="correct-select" required>
                    <option value="0">Option A</option>
                    <option value="1">Option B</option>
                    <option value="2">Option C</option>
                    <option value="3">Option D</option>
                </select>
            </div>
        `;

        if (count > 0) {
            block.querySelector('.btn-remove-question').addEventListener('click', () => {
                block.remove();
                renumberQuestionBlocks();
            });
        }

        elements.createQuestionsContainer.appendChild(block);
    }

    function renumberQuestionBlocks() {
        const blocks = elements.createQuestionsContainer.querySelectorAll('.question-editor-item');
        blocks.forEach((block, idx) => {
            block.querySelector('.question-num').textContent = `Question #${idx + 1}`;
        });
    }

    elements.createQuizForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const title = document.getElementById('quiz-title').value.trim();
        const category = document.getElementById('quiz-category').value.trim();
        const difficulty = document.getElementById('quiz-difficulty').value;
        const description = document.getElementById('quiz-description').value.trim();

        // Build questions payload
        const questionBlocks = elements.createQuestionsContainer.querySelectorAll('.question-editor-item');
        const questions = [];

        let isValid = true;
        questionBlocks.forEach(block => {
            const text = block.querySelector('.question-text-input').value.trim();
            const optionInputs = block.querySelectorAll('.opt-input');
            const options = Array.from(optionInputs).map(opt => opt.value.trim());
            const correctOptionIndex = parseInt(block.querySelector('.correct-select').value);

            if (!text || options.some(o => !o)) {
                isValid = false;
            }

            questions.push({ text, options, correctOptionIndex });
        });

        if (!isValid || questions.length === 0) {
            showToast('Please fill in all question fields and options.', 'error');
            return;
        }

        const quizPayload = {
            title,
            category,
            difficulty,
            description,
            questions
        };

        try {
            const response = await fetch(`${API_BASE}/quizzes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(quizPayload)
            });

            if (response.status === 201) {
                showToast('Quiz created successfully!', 'success');
                switchView('dashboard');
            } else {
                showToast('Failed to save quiz. Check inputs.', 'error');
            }
        } catch (error) {
            console.error('Error saving quiz:', error);
            showToast('Error saving quiz to database.', 'error');
        }
    });

    // Helper: Escape HTML to prevent XSS injection in user nicknames/data
    function escapeHtml(unsafe) {
        if (!unsafe) return '';
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // Boot Application
    switchView('dashboard');
});
