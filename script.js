'use strict';

(function initMobileMenu() {
    const burger = document.querySelector('.burger');
    const navLinks = document.getElementById('navLinks');
    if (!burger || !navLinks) return;

    burger.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('open');
        burger.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
            burger.setAttribute('aria-expanded', 'false');
        });
    });
})();

(function initScrollAnimations() {
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.symptom-card').forEach((card, i) => {
        card.style.animationDelay = `${i * 0.15}s`;
        observer.observe(card);
    });
})();

(function initQuiz() {
    const questions = [
        { q: 'Как часто ты чувствуешь усталость без причины?', opts: ['Никогда', 'Редко', 'Часто', 'Постоянно'], scores: [0, 1, 2, 3] },
        { q: 'Насколько хорошо ты спишь?', opts: ['Отлично', 'Нормально', 'С трудом засыпаю', 'Практически не сплю'], scores: [0, 1, 2, 3] },
        { q: 'Как ты реагируешь на мелкие проблемы?', opts: ['Спокойно', 'Немного нервничаю', 'Раздражаюсь', 'Впадаю в панику'], scores: [0, 1, 2, 3] },
        { q: 'Есть ли у тебя хобби для разгрузки?', opts: ['Да, регулярно', 'Иногда', 'Почти нет', 'Нет совсем'], scores: [0, 1, 2, 3] },
        { q: 'Как часто ты общаешься с близкими?', opts: ['Каждый день', 'Несколько раз в неделю', 'Редко', 'Почти не общаюсь'], scores: [0, 1, 2, 3] }
    ];

    let currentQ = 0;
    let totalScore = 0;

    const quizContent = document.getElementById('quizContent');
    const progressBar = document.getElementById('progressBar');
    if (!quizContent || !progressBar) return;

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function renderQuestion() {
        const q = questions[currentQ];
        progressBar.style.width = `${(currentQ / questions.length) * 100}%`;

        const optionsHtml = q.opts.map((opt, i) =>
            `<button class="quiz-option" data-score="${q.scores[i]}" type="button">${escapeHtml(opt)}</button>`
        ).join('');

        quizContent.innerHTML = `
            <div class="quiz-question">${currentQ + 1}. ${escapeHtml(q.q)}</div>
            <div class="quiz-options">${optionsHtml}</div>
        `;

        quizContent.querySelectorAll('.quiz-option').forEach(btn => {
            btn.addEventListener('click', () => handleAnswer(btn));
        });
    }

    function handleAnswer(btn) {
        totalScore += parseInt(btn.dataset.score, 10);
        currentQ++;
        if (currentQ < questions.length) {
            renderQuestion();
        } else {
            showResult();
        }
    }

    function showResult() {
        progressBar.style.width = '100%';
        let level, advice, color;
        const maxScore = questions.length * 3;

        if (totalScore <= 4) {
            level = 'Низкий уровень стресса 🌱';
            advice = 'Отлично! Ты хорошо справляешься. Продолжай поддерживать баланс.';
            color = '#2d6a4f';
        } else if (totalScore <= 9) {
            level = 'Умеренный уровень ⚡';
            advice = 'Есть напряжение, но всё поправимо. Попробуй дыхательные техники и чек-лист привычек.';
            color = '#f4a261';
        } else {
            level = 'Высокий уровень 🔥';
            advice = 'Важно обратиться за поддержкой. Поговори с близким человеком или позвони на телефон доверия: 8-800-2000-122.';
            color = '#d62828';
        }

        quizContent.innerHTML = `
            <div class="quiz-result">
                <h3>${escapeHtml(level)}</h3>
                <div class="score-display" style="color:${color}">${totalScore} / ${maxScore}</div>
                <p>${escapeHtml(advice)}</p>
                <button class="btn" id="restartQuiz" type="button">Пройти заново</button>
            </div>
        `;

        document.getElementById('restartQuiz').addEventListener('click', () => {
            currentQ = 0;
            totalScore = 0;
            renderQuestion();
        });
    }

    renderQuestion();
})();

(function initBreathing() {
    const breathCircle = document.getElementById('breathCircle');
    const breathStart = document.getElementById('breathStart');
    const breathStop = document.getElementById('breathStop');
    if (!breathCircle || !breathStart || !breathStop) return;

    let breathTimeout;
    let isRunning = false;

    function breathCycle() {
        if (!isRunning) return;

        breathCircle.className = 'breath-circle inhale';
        breathCircle.textContent = 'Вдох (4 сек)';

        breathTimeout = setTimeout(() => {
            if (!isRunning) return;
            breathCircle.className = 'breath-circle hold';
            breathCircle.textContent = 'Задержка (7 сек)';

            breathTimeout = setTimeout(() => {
                if (!isRunning) return;
                breathCircle.className = 'breath-circle exhale';
                breathCircle.textContent = 'Выдох (8 сек)';

                breathTimeout = setTimeout(breathCycle, 8000);
            }, 7000);
        }, 4000);
    }

    function start() {
        isRunning = true;
        breathStart.disabled = true;
        breathStop.disabled = false;
        breathCycle();
    }

    function stop() {
        isRunning = false;
        clearTimeout(breathTimeout);
        breathCircle.className = 'breath-circle';
        breathCircle.textContent = 'Готов?';
        breathStart.disabled = false;
        breathStop.disabled = true;
    }

    breathStart.addEventListener('click', start);
    breathStop.addEventListener('click', stop);
})();

(function initFlipCards() {
    document.querySelectorAll('.flip-card').forEach(card => {
        const flip = () => card.classList.toggle('flipped');
        card.addEventListener('click', flip);
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                flip();
            }
        });
    });
})();

(function initChecklist() {
    const checklist = document.getElementById('checklist');
    const progressText = document.getElementById('checklistProgress');
    if (!checklist || !progressText) return;

    const checkboxes = checklist.querySelectorAll('input[type="checkbox"]');
    const total = checkboxes.length;

    function updateProgress() {
        const done = checklist.querySelectorAll('input:checked').length;
        progressText.textContent = `Выполнено: ${done} / ${total}`;
    }

    checkboxes.forEach(cb => {
        const saved = localStorage.getItem(`check_${cb.id}`);
        if (saved === 'true') {
            cb.checked = true;
            cb.closest('.checklist-item').classList.add('done');
        }
        cb.addEventListener('change', () => {
            try {
                localStorage.setItem(`check_${cb.id}`, cb.checked);
            } catch (e) {
                console.warn('localStorage недоступен:', e);
            }
            cb.closest('.checklist-item').classList.toggle('done', cb.checked);
            updateProgress();
        });
    });
    updateProgress();
})();

(function initForm() {
    const form = document.getElementById('contactForm');
    const formSuccess = document.getElementById('formSuccess');
    if (!form || !formSuccess) return;

    function sanitize(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function validateField(field) {
        const group = field.closest('.form-group');
        let valid = field.checkValidity();
        if (field.id === 'name' && field.value.trim().length < 2) valid = false;
        group.classList.toggle('invalid', !valid);
        return valid;
    }

    form.querySelectorAll('input, textarea').forEach(f => {
        f.addEventListener('blur', () => validateField(f));
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fields = form.querySelectorAll('input, textarea');
        let allValid = true;
        fields.forEach(f => {
            if (!validateField(f)) allValid = false;
        });

        if (allValid) {
            const data = {
                name: sanitize(document.getElementById('name').value),
                email: sanitize(document.getElementById('email').value),
                message: sanitize(document.getElementById('message').value)
            };
            console.log('Form data (sanitized):', data);

            formSuccess.style.display = 'block';
            form.reset();
            setTimeout(() => { formSuccess.style.display = 'none'; }, 5000);
        }
    });
})();