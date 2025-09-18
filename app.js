(function() {
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const startBtn = $('#startBtn');
  const checkBtn = $('#checkBtn');
  const nextBtn = $('#nextBtn');
  const retryBtn = $('#retryBtn');

  const sectionConfig = $('#config');
  const sectionQuiz = $('#quiz');
  const sectionResult = $('#result');

  const questionText = $('#questionText');
  const optionsForm = $('#options');
  const feedback = $('#feedback');
  const progress = $('#progress');
  const timerEl = $('#timer');
  const scoreText = $('#scoreText');
  const reviewEl = $('#review');

  const questionCountInput = $('#questionCount');
  const shuffleOptionsInput = $('#shuffleOptions');

  $('#year').textContent = new Date().getFullYear();

  /**
   * 문제 데이터: 필요 시 이 배열에 문제를 추가/수정하세요.
   * 각 문제는 { id, question, options: [..], answerIndex, explanation? } 형태입니다.
   */
  const ALL_QUESTIONS = [
    {
      id: 'q-js-const',
      question: 'JavaScript에서 const로 선언한 변수의 특징으로 옳은 것은?',
      options: [
        '재할당이 불가능하다',
        '재선언이 가능하다',
        '블록 스코프가 아니다',
        '객체에 사용할 수 없다'
      ],
      answerIndex: 0,
      explanation: 'const는 재할당 불가, 블록 스코프를 가지며 객체에도 사용 가능.'
    },
    {
      id: 'q-html-semantic',
      question: '시맨틱 마크업과 가장 거리가 먼 요소는?',
      options: ['header', 'section', 'div', 'article'],
      answerIndex: 2,
      explanation: 'div는 의미 없는 컨테이너이며 시맨틱 정보가 없다.'
    },
    {
      id: 'q-css-specificity',
      question: 'CSS 선택자 우선순위가 높은 것부터 나열한 것은?',
      options: [
        'id > class > 요소',
        'class > id > 요소',
        '요소 > class > id',
        '요소 > id > class'
      ],
      answerIndex: 0
    },
    {
      id: 'q-web-http',
      question: 'HTTP 상태 코드 404는 무엇을 의미하는가?',
      options: ['인증 필요', '서버 오류', '찾을 수 없음', '리다이렉트'],
      answerIndex: 2
    },
    {
      id: 'q-git-stage',
      question: 'git add 명령의 역할은?',
      options: [
        '원격 저장소에 푸시',
        '작업 디렉토리 변경 취소',
        '변경사항을 스테이징 영역에 올림',
        '커밋 메시지 수정'
      ],
      answerIndex: 2
    }
  ];

  const state = {
    questions: [],
    currentIndex: 0,
    selectedIndex: null,
    score: 0,
    answered: false,
    // 선택: 타이머가 필요하면 durationSec을 설정하세요 (예: 30)
    durationSec: null,
    remainingSec: null,
    timerId: null
  };

  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  function pickRandom(array, count) {
    const copy = array.slice();
    shuffle(copy);
    return copy.slice(0, Math.min(count, copy.length));
  }

  function formatTime(sec) {
    if (sec == null) return '';
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  function startTimer() {
    if (!state.durationSec) { timerEl.textContent = ''; return; }
    state.remainingSec = state.durationSec;
    timerEl.textContent = formatTime(state.remainingSec);
    clearInterval(state.timerId);
    state.timerId = setInterval(() => {
      state.remainingSec -= 1;
      timerEl.textContent = formatTime(state.remainingSec);
      if (state.remainingSec <= 0) {
        clearInterval(state.timerId);
        revealAnswer();
        nextBtn.disabled = false;
      }
    }, 1000);
  }

  function renderQuestion() {
    const q = state.questions[state.currentIndex];
    progress.textContent = `문제 ${state.currentIndex + 1} / ${state.questions.length}`;
    questionText.textContent = q.question;
    optionsForm.innerHTML = '';
    feedback.textContent = '';
    feedback.className = 'feedback';
    state.selectedIndex = null;
    state.answered = false;
    nextBtn.disabled = true;

    let options = q.options.map((text, idx) => ({ text, idx }));
    if (shuffleOptionsInput.checked) options = shuffle(options);

    options.forEach((opt, i) => {
      const id = `opt-${state.currentIndex}-${i}`;
      const label = document.createElement('label');
      label.className = 'option';
      label.setAttribute('for', id);
      label.innerHTML = `
        <span class="letter">${String.fromCharCode(65 + i)}</span>
        <span>${opt.text}</span>
        <input type="radio" name="option" id="${id}" value="${opt.idx}" />
      `;
      optionsForm.appendChild(label);
    });

    optionsForm.addEventListener('change', onSelectChange, { once: true });
    startTimer();
  }

  function onSelectChange() {
    const selected = optionsForm.querySelector('input[name="option"]:checked');
    state.selectedIndex = selected ? Number(selected.value) : null;
  }

  function revealAnswer() {
    if (state.answered) return;
    state.answered = true;

    const q = state.questions[state.currentIndex];
    const chosen = state.selectedIndex;
    const correct = q.answerIndex;

    const labels = $$('#options .option');
    labels.forEach((label) => {
      const input = label.querySelector('input');
      const val = Number(input.value);
      if (val === correct) label.classList.add('correct');
      if (val === chosen && chosen !== correct) label.classList.add('wrong');
      input.disabled = true;
    });

    if (chosen === correct) {
      state.score += 1;
      feedback.textContent = '정답입니다!';
      feedback.classList.add('correct');
    } else {
      feedback.textContent = '오답입니다.' + (q.explanation ? ` (${q.explanation})` : '');
      feedback.classList.add('wrong');
    }

    clearInterval(state.timerId);
    nextBtn.disabled = false;
  }

  function showResult() {
    sectionQuiz.classList.add('hidden');
    sectionResult.classList.remove('hidden');
    scoreText.textContent = `점수: ${state.score} / ${state.questions.length} (${Math.round((state.score / state.questions.length) * 100)}%)`;
    reviewEl.innerHTML = state.questions.map((q, i) => {
      const isCorrect = getUserCorrectForIndex(i);
      return `
        <div class="option ${isCorrect ? 'correct' : 'wrong'}">
          <strong>${i + 1}. ${q.question}</strong>
          <span style="justify-self:end">정답: ${String.fromCharCode(65 + q.answerIndex)}</span>
        </div>
      `;
    }).join('');
  }

  function getUserCorrectForIndex(idx) {
    // 단순화: 현재 구현에서는 각 문제 채점이 끝나면 점수만 누적되므로,
    // 리뷰 섹션에서는 정답만 보여줍니다. 추후 필요시 사용자 선택을 저장해 확장하세요.
    // 여기서는 correctness를 유추할 수 없으므로 false로 가정하지 않고, null 처리 대신 정답만 표시.
    return null;
  }

  function nextQuestion() {
    if (!state.answered) {
      revealAnswer();
      return;
    }
    state.currentIndex += 1;
    if (state.currentIndex >= state.questions.length) {
      showResult();
      return;
    }
    renderQuestion();
  }

  function startQuiz() {
    const count = Math.max(1, Math.min(50, Number(questionCountInput.value || 5)));
    state.questions = pickRandom(ALL_QUESTIONS, count);
    state.currentIndex = 0;
    state.score = 0;
    state.selectedIndex = null;
    state.answered = false;
    clearInterval(state.timerId);

    sectionConfig.classList.add('hidden');
    sectionResult.classList.add('hidden');
    sectionQuiz.classList.remove('hidden');

    renderQuestion();
  }

  function resetQuiz() {
    sectionResult.classList.add('hidden');
    sectionConfig.classList.remove('hidden');
  }

  // Events
  startBtn.addEventListener('click', startQuiz);
  checkBtn.addEventListener('click', revealAnswer);
  nextBtn.addEventListener('click', nextQuestion);
  retryBtn.addEventListener('click', resetQuiz);
})();


