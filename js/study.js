

// -------------------------------
// Progress
// -------------------------------

const progress = loadProgress();

const studyMode =
sessionStorage.getItem("studyMode") || "normal";

// クラウド同期（設定されていれば、最新データが他端末にあった場合だけ再読み込み）
// ただし、模擬試験（100問）の最中にリロードされると回答が消えてしまうため、
// 模擬試験モードのときは自動リロードを行わない。
if (typeof syncOnLoad === "function" && studyMode !== "exam") {

    syncOnLoad(() => location.reload());

}

// -------------------------------
// Choice Labels (IT Passport format)
// -------------------------------

const CHOICE_LABELS = ["ア", "イ", "ウ", "エ", "オ", "カ"];

// -------------------------------
// Shuffle Utilities
// -------------------------------

function shuffleArray(array){

    const result = [...array];

    for(let i=result.length-1;i>0;i--){

        const j = Math.floor(Math.random()*(i+1));

        [result[i],result[j]] = [result[j],result[i]];

    }

    return result;

}

function shuffleQuestionChoices(q){

    const indexOrder = shuffleArray(
        q.choices.map((_,i)=>i)
    );

    return {
        ...q,
        choices: indexOrder.map(i=>q.choices[i]),
        answer: indexOrder.indexOf(q.answer),
        explanation: {
            ...q.explanation,
            choiceExplanation: indexOrder.map(
                i=>q.explanation.choiceExplanation[i]
            )
        }
    };

}

// 選択肢の内容そのものを、問題ごとに用意された複数パターンからランダムに選ぶ
// （variants が用意されている問題のみ対象。無い問題は元のまま）
function pickQuestionVariant(q){

    if (!Array.isArray(q.variants) || q.variants.length === 0) {

        return q;

    }

    const pool = [
        {
            choices: q.choices,
            answer: q.answer,
            choiceExplanation: q.explanation.choiceExplanation,
            correct: q.explanation.correct
        },
        ...q.variants.map(v => ({ ...v, correct: null }))
    ];

    const picked =
        pool[Math.floor(Math.random() * pool.length)];

    // 元の（バリエーションではない）選択肢セットが選ばれた場合は、
    // 正式名称などを含む詳しい元の説明文をそのまま使う。
    // バリエーション側が選ばれた場合のみ、簡潔な選択肢解説から生成する。
    const correctText =
        picked.correct ||
        picked.choiceExplanation[picked.answer]
            .replace(/^(正解です。|○\s*正しい。|◯\s*正しい。)\s*/, "");

    return {
        ...q,
        choices: picked.choices,
        answer: picked.answer,
        explanation: {
            ...q.explanation,
            correct: correctText,
            choiceExplanation: picked.choiceExplanation
        }
    };

}

// -------------------------------
// Question List
// -------------------------------

let studyQuestions = [...questions];

switch(studyMode){

    case "weak":

        studyQuestions = questions.filter(q=>

            progress.weakQuestions.includes(q.id)

        );

        break;

    case "favorite":

        studyQuestions = questions.filter(q=>

            progress.favoriteQuestions.includes(q.id)

        );

        break;

    case "category":

        const studyCategory =
        sessionStorage.getItem("studyCategory");

        studyQuestions = questions.filter(q=>

            q.category === studyCategory

        );

        break;

    case "subcategory":

        const subStudyCategory =
        sessionStorage.getItem("studyCategory");

        const subStudySubcategory =
        sessionStorage.getItem("studySubcategory");

        studyQuestions = questions.filter(q=>

            q.category === subStudyCategory &&
            q.subcategory === subStudySubcategory

        );

        break;

    case "categoryReview":

        const reviewCategory =
        sessionStorage.getItem("studyCategory");

        studyQuestions = questions.filter(q=>{

            if (q.category !== reviewCategory) return false;

            const level = progress.understanding[q.id];

            return level === "normal" || level === "bad";

        });

        break;

    case "subcategoryReview":

        const reviewSubCategory =
        sessionStorage.getItem("studyCategory");

        const reviewSubSubcategory =
        sessionStorage.getItem("studySubcategory");

        studyQuestions = questions.filter(q=>{

            if (q.category !== reviewSubCategory) return false;

            if (q.subcategory !== reviewSubSubcategory) return false;

            const level = progress.understanding[q.id];

            return level === "normal" || level === "bad";

        });

        break;

    case "review":

        studyQuestions = questions.filter(q=>{

            const level = progress.understanding[q.id];

            return level === "normal" || level === "bad";

        });

        break;

    case "srs":

        const dueSrsIds =
        typeof getDueSpacedRepetitionIds === "function"
            ? getDueSpacedRepetitionIds(progress, questions)
            : [];

        studyQuestions = questions.filter(q =>

            dueSrsIds.includes(q.id)

        );

        break;

    case "examMistakes":

        const examMistakeIds =
        JSON.parse(sessionStorage.getItem("examMistakeIds") || "[]");

        studyQuestions = questions.filter(q=>

            examMistakeIds.includes(q.id)

        );

        break;

    case "random":

        studyQuestions = [...questions];

        break;

    case "timeAttack":

        const quickPool = questions.filter(q => !q.isScenario);
        studyQuestions = quickPool.length >= 20 ? [...quickPool] : [...questions];

        break;

    case "survival":

        studyQuestions = [...questions];

        break;

    case "scenario":

        studyQuestions = questions.filter(q =>

            q.isScenario === true

        );

        break;

    case "glossaryTerm":

        const glossaryTermIds =
        JSON.parse(

            sessionStorage.getItem("glossaryTermQuestionIds") || "[]"

        );

        studyQuestions = questions.filter(q =>

            glossaryTermIds.includes(q.id)

        );

        break;

    case "searchResults":

        const searchResultIds =
        JSON.parse(

            sessionStorage.getItem("searchResultQuestionIds") || "[]"

        );

        studyQuestions = questions.filter(q =>

            searchResultIds.includes(q.id)

        );

        break;

    case "daily":

        ensureDailyChallenge(progress, questions);

        const remainingDailyIds =
        getDailyRemainingIds(progress);

        studyQuestions = questions.filter(q =>

            remainingDailyIds.includes(q.id)

        );

        break;

    case "exam":

        function sampleQuestions(pool, n){

            return shuffleArray(pool).slice(0, Math.min(n, pool.length));

        }

        const rawExamCount = parseInt(
            sessionStorage.getItem("examQuestionCount") ||
            localStorage.getItem("itpassport400_exam_count") ||
            "100",
            10
        );
        const targetExamCount = !isNaN(rawExamCount)
            ? Math.max(10, Math.min(100, rawExamCount))
            : 100;

        const examScope =
            sessionStorage.getItem("examScope") ||
            localStorage.getItem("itpassport400_exam_scope") ||
            "all";

        if (examScope === "all") {

            const targetStrategy = Math.round(targetExamCount * 0.35);
            const targetManagement = Math.round(targetExamCount * 0.20);
            const targetTechnology = Math.max(1, targetExamCount - targetStrategy - targetManagement);

            const examStrategy =
            sampleQuestions(
                questions.filter(q=>q.category==="ストラテジ系"),
                targetStrategy
            );

            const examManagement =
            sampleQuestions(
                questions.filter(q=>q.category==="マネジメント系"),
                targetManagement
            );

            const examTechnology =
            sampleQuestions(
                questions.filter(q=>q.category==="テクノロジ系"),
                targetTechnology
            );

            studyQuestions = shuffleArray([
                ...examStrategy,
                ...examManagement,
                ...examTechnology
            ]);

        } else {

            let scopedPool = [];
            if (examScope === "ストラテジ系" || examScope === "マネジメント系" || examScope === "テクノロジ系") {
                scopedPool = questions.filter(q => q.category === examScope);
            } else if (examScope === "calculation") {
                scopedPool = typeof calculationQuestions !== "undefined"
                    ? calculationQuestions
                    : questions.filter(q => q.id >= 1201 && q.id <= 1299);
            } else if (examScope === "aiCloud") {
                const aiList = typeof aiCloudQuestions !== "undefined" ? aiCloudQuestions : [];
                const trendList = typeof latestTrendQuestions !== "undefined" ? latestTrendQuestions : [];
                const idSet = new Set([...aiList.map(q => q.id), ...trendList.map(q => q.id)]);
                scopedPool = questions.filter(q => idSet.has(q.id) || q.subcategory === "AI・クラウド");
            } else if (examScope === "security") {
                scopedPool = questions.filter(q => q.subcategory === "セキュリティ");
            } else {
                scopedPool = [...questions];
            }

            studyQuestions = sampleQuestions(scopedPool, targetExamCount);

        }

        break;

    default:

        break;

}

const isExamMode = studyMode === "exam";
const isTimeAttackMode = studyMode === "timeAttack";
const isSurvivalMode = studyMode === "survival";

let examAnswers = isExamMode ? [] : null;


if(studyQuestions.length===0){

    if (studyMode === "daily") {

        alert("🎉 本日のタスクはすべて完了（全問正解）しています！お疲れさまでした。");

    } else if (studyMode === "srs") {

        alert("🎉 今日の間隔反復（復習予定の問題）はありません！\n新しく解いた問題が 2日目・4日目・7日目・14日目に自動でここに追加されます。");

    } else {

        alert("問題がありません。");

    }

    location.href="../index.html";

    throw new Error("STOP_NO_QUESTIONS");

}

// 分野別・サブカテゴリ別学習で出題数の上限が指定されている場合、
// 未学習や理解度が「理解できた」以外の問題を優先して指定数に絞り込む
if (studyMode === "category" || studyMode === "subcategory") {

    const limitRaw = sessionStorage.getItem("studyCountLimit") || "all";
    const limitNum = parseInt(limitRaw, 10);

    if (!isNaN(limitNum) && limitNum > 0 && studyQuestions.length > limitNum) {

        const understandingMap = progress.understanding || {};

        const priorityPool = studyQuestions.filter(q =>
            understandingMap[q.id] !== "good"
        );
        const goodPool = studyQuestions.filter(q =>
            understandingMap[q.id] === "good"
        );

        const combined = [
            ...shuffleArray(priorityPool),
            ...shuffleArray(goodPool)
        ];

        studyQuestions = combined.slice(0, limitNum);

    }

}

// 出題順と選択肢の内容・順番を、開くたびに毎回シャッフルする
studyQuestions =
shuffleArray(studyQuestions)
    .map(pickQuestionVariant)
    .map(shuffleQuestionChoices);

// -------------------------------
// Current Status
// -------------------------------

// 問題は毎回シャッフルされるため、前回の「途中の位置」を引き継ぐ意味がない。
// どのモードでも必ず1問目から開始する。
let current = 0;

let correctCount =
progress.correct || 0;

let totalAnswered =
progress.totalAnswered || 0;

let sessionCorrect = 0;

let sessionAnswered = 0;

let isCurrentQuestionAnswered = false;
let currentQuestionAnswerCorrect = false;

// ゲーム要素の状態
let sessionCombo = 0;
let questionShownAt = Date.now();
let timeAttackRemainingSec = 60;
let timeAttackScore = 0;
let timeAttackTimerId = null;
let timeAttackFinished = false;
let survivalLives = 3;
const SURVIVAL_MAX_LIVES = 3;

// ===============================
// Elements
// ===============================

const number =
document.getElementById("questionNumber");

const category =
document.getElementById("category");

const text =
document.getElementById("questionText");

const choices =
document.getElementById("choices");

const nextBtn =
document.getElementById("nextBtn");

const result =
document.getElementById("result");

const resultTitle =
document.getElementById("resultTitle");

const correctArea =
document.getElementById("correctArea");

const beginnerArea =
document.getElementById("beginnerArea");

const rememberArea =
document.getElementById("rememberArea");

const deepDiveArea =
document.getElementById("deepDiveArea");

const choiceArea =
document.getElementById("choiceArea");

const mistakeSection =
document.getElementById("mistakeSection");

const mistakeArea =
document.getElementById("mistakeArea");

const understandGood =
document.getElementById("understandGood");

const understandNormal =
document.getElementById("understandNormal");

const understandBad =
document.getElementById("understandBad");

const scoreText =
document.getElementById("scoreText");

const progressBar =
document.getElementById("progressBar");

const questionCard =
document.getElementById("questionCard");

const dailyRoundSummary =
document.getElementById("dailyRoundSummary");

const dailySummaryBadge =
document.getElementById("dailySummaryBadge");

const dailySummaryTitle =
document.getElementById("dailySummaryTitle");

const dailySummaryCount =
document.getElementById("dailySummaryCount");

const dailySummaryProgressBar =
document.getElementById("dailySummaryProgressBar");

const dailySummaryDesc =
document.getElementById("dailySummaryDesc");

const dailyRetryBtn =
document.getElementById("dailyRetryBtn");

const dailyHomeBtn =
document.getElementById("dailyHomeBtn");

const comboBadgeEl = document.getElementById("comboBadge");
const bestComboBadgeEl = document.getElementById("bestComboBadge");
const survivalLivesBadgeEl = document.getElementById("survivalLivesBadge");
const timeAttackTimerBadgeEl = document.getElementById("timeAttackTimerBadge");
const timeAttackScoreBadgeEl = document.getElementById("timeAttackScoreBadge");
const soundToggleBtnEl = document.getElementById("soundToggleBtn");

function updateSoundToggleUI() {
    if (!soundToggleBtnEl || typeof GameFX === "undefined") return;
    const muted = GameFX.isMuted();
    soundToggleBtnEl.textContent = muted ? "🔇 効果音 OFF" : "🔊 効果音 ON";
    soundToggleBtnEl.classList.toggle("muted", muted);
}

if (soundToggleBtnEl && typeof GameFX !== "undefined") {
    updateSoundToggleUI();
    soundToggleBtnEl.onclick = () => {
        GameFX.toggleMute();
        updateSoundToggleUI();
    };
}

function updateGameHudUI() {
    if (comboBadgeEl) {
        comboBadgeEl.textContent = `🔥 ${sessionCombo} COMBO`;
        comboBadgeEl.classList.toggle("hot", sessionCombo >= 3 && sessionCombo < 5);
        comboBadgeEl.classList.toggle("superHot", sessionCombo >= 5);
    }

    if (bestComboBadgeEl) {
        const best = (progress.gameStats && typeof progress.gameStats.bestCombo === "number")
            ? progress.gameStats.bestCombo
            : 0;
        bestComboBadgeEl.textContent = `🏆 BEST: ${best}`;
    }

    if (isSurvivalMode && survivalLivesBadgeEl) {
        survivalLivesBadgeEl.style.display = "inline-flex";
        const hearts = "❤️".repeat(Math.max(0, survivalLives)) + "🤍".repeat(Math.max(0, SURVIVAL_MAX_LIVES - survivalLives));
        survivalLivesBadgeEl.textContent = hearts;
    }

    if (isTimeAttackMode) {
        if (timeAttackTimerBadgeEl) {
            timeAttackTimerBadgeEl.style.display = "inline-flex";
            timeAttackTimerBadgeEl.textContent = `⏱ ${timeAttackRemainingSec}秒`;
            timeAttackTimerBadgeEl.classList.toggle("urgent", timeAttackRemainingSec <= 10);
        }
        if (timeAttackScoreBadgeEl) {
            timeAttackScoreBadgeEl.style.display = "inline-flex";
            timeAttackScoreBadgeEl.textContent = `⭐ ${timeAttackScore} pt`;
        }
    }
}

function finishTimeAttack() {
    if (timeAttackFinished) return;
    timeAttackFinished = true;
    if (timeAttackTimerId) {
        clearInterval(timeAttackTimerId);
        timeAttackTimerId = null;
    }

    const isNewRecord = typeof updateTimeAttackRecord === "function"
        ? updateTimeAttackRecord(progress, timeAttackScore, sessionCorrect)
        : false;

    if (typeof GameFX !== "undefined") {
        GameFX.playFanfare();
        if (sessionCorrect > 0) {
            GameFX.launchConfetti(60);
        }
    }

    progress.correct = correctCount;
    progress.totalAnswered = totalAnswered;
    saveProgress(progress);

    const bestScore = (progress.gameStats && progress.gameStats.timeAttackBestScore) || timeAttackScore;
    alert(
        `⏱ タイムアップ！（60秒タイムアタック）\n\n` +
        `スコア：${timeAttackScore} pt${isNewRecord ? " 🎉 NEW RECORD!" : ""}\n` +
        `正解数：${sessionCorrect} / ${sessionAnswered} 問\n` +
        `自己ベスト：${bestScore} pt`
    );

    location.href = "../index.html";
}

function finishSurvival() {
    const isNewRecord = typeof updateSurvivalRecord === "function"
        ? updateSurvivalRecord(progress, sessionCorrect)
        : false;

    if (typeof GameFX !== "undefined") {
        if (sessionCorrect >= 5) {
            GameFX.playFanfare();
            GameFX.launchConfetti(55);
        }
    }

    progress.correct = correctCount;
    progress.totalAnswered = totalAnswered;
    saveProgress(progress);

    const bestCount = (progress.gameStats && progress.gameStats.survivalBestCount) || sessionCorrect;
    alert(
        `💀 ゲームオーバー！（サバイバルモード）\n\n` +
        `突破数：${sessionCorrect} 問${isNewRecord ? " 🎉 NEW RECORD!" : ""}\n` +
        `自己ベスト：${bestCount} 問`
    );

    location.href = "../index.html";
}

if (isTimeAttackMode) {
    timeAttackTimerId = setInterval(() => {
        timeAttackRemainingSec = Math.max(0, timeAttackRemainingSec - 1);
        updateGameHudUI();
        if (timeAttackRemainingSec <= 0) {
            finishTimeAttack();
        }
    }, 1000);
}

updateGameHudUI();

// ===============================
// ADHD・聴覚学習サポート機能
// （隠して思い出す / 音声読み上げ / 10分集中タイマー）
// ===============================

const RECALL_MODE_KEY = "itpassport400_recall_mode";
const AUTO_READ_KEY = "itpassport400_auto_read";
const READ_SPEED_KEY = "itpassport400_read_speed";
const READ_SPEED_OPTIONS = [0.9, 1.0, 1.25];

const recallModeToggleBtnEl = document.getElementById("recallModeToggleBtn");
const readQuestionBtnEl = document.getElementById("readQuestionBtn");
const autoReadToggleBtnEl = document.getElementById("autoReadToggleBtn");
const readSpeedBtnEl = document.getElementById("readSpeedBtn");
const readExplanationBtnEl = document.getElementById("readExplanationBtn");
const recallCoverEl = document.getElementById("recallCover");
const revealChoicesBtnEl = document.getElementById("revealChoicesBtn");
const focusTimerDisplayEl = document.getElementById("focusTimerDisplay");
const focusTimerBtnEl = document.getElementById("focusTimerBtn");

let recallModeEnabled = (() => {
    try {
        return localStorage.getItem(RECALL_MODE_KEY) === "1";
    } catch {
        return false;
    }
})();

let autoReadEnabled = (() => {
    try {
        return localStorage.getItem(AUTO_READ_KEY) === "1";
    } catch {
        return false;
    }
})();

let readSpeedIndex = (() => {
    try {
        const saved = parseFloat(localStorage.getItem(READ_SPEED_KEY) || "1.0");
        const idx = READ_SPEED_OPTIONS.indexOf(saved);
        return idx >= 0 ? idx : 1;
    } catch {
        return 1;
    }
})();

let cachedBestJaVoice = null;

function pickBestJapaneseVoice() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const jaVoices = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith("ja"));
    if (jaVoices.length === 0) return null;

    // より自然なニューラル／オンライン音声を優先
    const scoreVoice = (v) => {
        const name = (v.name || "").toLowerCase();
        let score = 0;
        if (name.includes("natural") || name.includes("online")) score += 100;
        if (name.includes("nanami")) score += 40;
        if (name.includes("keita")) score += 35;
        if (name.includes("aoi") || name.includes("mayu") || name.includes("shiori")) score += 30;
        if (name.includes("google")) score += 25;
        if (name.includes("kyoko") || name.includes("o-ren") || name.includes("otoya")) score += 20;
        if (!v.localService) score += 10;
        return score;
    };

    const sorted = [...jaVoices].sort((a, b) => scoreVoice(b) - scoreVoice(a));
    return sorted[0] || null;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
    cachedBestJaVoice = pickBestJapaneseVoice();
    window.speechSynthesis.onvoiceschanged = () => {
        cachedBestJaVoice = pickBestJapaneseVoice();
    };
}

function normalizeTextForSpeech(raw) {
    if (!raw) return "";
    return String(raw)
        .replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, "") // 絵文字・記号除去
        .replace(/＝/g, " イコール ")
        .replace(/=/g, " イコール ")
        .replace(/÷/g, " 割る ")
        .replace(/×/g, " かける ")
        .replace(/＋/g, " 足す ")
        .replace(/－/g, " 引く ")
        .replace(/→/g, " から ")
        .replace(/≦/g, " 以下 ")
        .replace(/≧/g, " 以上 ")
        .replace(/%/g, " パーセント")
        .replace(/[【】「」『』]/g, "、")
        .replace(/[（()）]/g, "、")
        .replace(/\s+/g, " ")
        .replace(/、+/g, "、")
        .trim();
}

function stopJapaneseSpeech() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }
}

function speakJapaneseText(textStr, silent = false) {
    if (!textStr || typeof window === "undefined" || !("speechSynthesis" in window)) {
        if (!silent) {
            alert("お使いのブラウザは音声読み上げに対応していません。");
        }
        return;
    }
    try {
        window.speechSynthesis.cancel();
        const cleaned = normalizeTextForSpeech(textStr);
        if (!cleaned) return;
        const utter = new SpeechSynthesisUtterance(cleaned);
        utter.lang = "ja-JP";
        const voice = cachedBestJaVoice || pickBestJapaneseVoice();
        if (voice) {
            cachedBestJaVoice = voice;
            utter.voice = voice;
        }
        utter.pitch = 1.0;
        utter.rate = READ_SPEED_OPTIONS[readSpeedIndex] || 1.0;
        window.speechSynthesis.speak(utter);
    } catch (e) {
        console.warn("音声読み上げに失敗しました", e);
    }
}

function applyRecallVisibility(showChoicesNow) {
    if (!recallCoverEl || !choices) return;
    if (recallModeEnabled && !showChoicesNow && !isCurrentQuestionAnswered) {
        recallCoverEl.style.display = "block";
        choices.style.display = "none";
    } else {
        recallCoverEl.style.display = "none";
        choices.style.display = "flex";
    }
}

function updateSupportBarUI() {
    if (recallModeToggleBtnEl) {
        recallModeToggleBtnEl.textContent = recallModeEnabled
            ? "🙈 隠して思い出す ON"
            : "🙈 隠して思い出す OFF";
        recallModeToggleBtnEl.classList.toggle("active", recallModeEnabled);
    }
    if (autoReadToggleBtnEl) {
        autoReadToggleBtnEl.textContent = autoReadEnabled
            ? "🎧 自動読み上げ ON"
            : "🎧 自動読み上げ OFF";
        autoReadToggleBtnEl.classList.toggle("active", autoReadEnabled);
    }
    if (readSpeedBtnEl) {
        const rate = READ_SPEED_OPTIONS[readSpeedIndex] || 1.0;
        readSpeedBtnEl.textContent = `⚡ ${rate}x`;
    }
}

if (recallModeToggleBtnEl) {
    recallModeToggleBtnEl.onclick = () => {
        recallModeEnabled = !recallModeEnabled;
        try {
            localStorage.setItem(RECALL_MODE_KEY, recallModeEnabled ? "1" : "0");
        } catch {
            // ignore
        }
        updateSupportBarUI();
        applyRecallVisibility(false);
    };
}

if (revealChoicesBtnEl) {
    revealChoicesBtnEl.onclick = () => {
        applyRecallVisibility(true);
        if (typeof GameFX !== "undefined") {
            GameFX.playClick();
        }
    };
}

if (readQuestionBtnEl) {
    readQuestionBtnEl.onclick = () => {
        const q = studyQuestions[current];
        if (q) {
            speakJapaneseText(q.question);
        }
    };
}

if (autoReadToggleBtnEl) {
    autoReadToggleBtnEl.onclick = () => {
        autoReadEnabled = !autoReadEnabled;
        try {
            localStorage.setItem(AUTO_READ_KEY, autoReadEnabled ? "1" : "0");
        } catch {
            // ignore
        }
        updateSupportBarUI();
        if (autoReadEnabled && studyQuestions[current] && !isCurrentQuestionAnswered) {
            speakJapaneseText(studyQuestions[current].question);
        } else if (!autoReadEnabled) {
            stopJapaneseSpeech();
        }
    };
}

if (readSpeedBtnEl) {
    readSpeedBtnEl.onclick = () => {
        readSpeedIndex = (readSpeedIndex + 1) % READ_SPEED_OPTIONS.length;
        try {
            localStorage.setItem(READ_SPEED_KEY, String(READ_SPEED_OPTIONS[readSpeedIndex]));
        } catch {
            // ignore
        }
        updateSupportBarUI();
    };
}

if (readExplanationBtnEl) {
    readExplanationBtnEl.onclick = () => {
        const q = studyQuestions[current];
        if (!q) return;
        const expText = typeof q.explanation === "string"
            ? q.explanation
            : (q.explanation && q.explanation.correct ? q.explanation.correct : "");
        if (expText) {
            speakJapaneseText(expText);
        }
    };
}

// 10分集中 → 5分休憩タイマー
const FOCUS_WORK_SEC = 600;
const FOCUS_BREAK_SEC = 300;
let focusPhase = "work"; // "work" | "break"
let focusRemainingSec = FOCUS_WORK_SEC;
let focusIntervalId = null;

function renderFocusTimer() {
    if (focusTimerDisplayEl) {
        const mins = String(Math.floor(focusRemainingSec / 60)).padStart(2, "0");
        const secs = String(focusRemainingSec % 60).padStart(2, "0");
        focusTimerDisplayEl.textContent =
            (focusPhase === "break" ? "☕ " : "") + `${mins}:${secs}`;
        focusTimerDisplayEl.classList.toggle("breakPhase", focusPhase === "break");
    }
    if (focusTimerBtnEl) {
        if (focusIntervalId) {
            focusTimerBtnEl.textContent = "⏸️ 一時停止";
            focusTimerBtnEl.classList.add("running");
        } else {
            focusTimerBtnEl.textContent = focusPhase === "break" ? "☕ 休憩スタート" : "⏱️ 10分集中";
            focusTimerBtnEl.classList.remove("running");
        }
    }
}

if (focusTimerBtnEl) {
    focusTimerBtnEl.onclick = () => {
        if (focusIntervalId) {
            clearInterval(focusIntervalId);
            focusIntervalId = null;
            renderFocusTimer();
            return;
        }
        focusIntervalId = setInterval(() => {
            focusRemainingSec = Math.max(0, focusRemainingSec - 1);
            renderFocusTimer();
            if (focusRemainingSec <= 0) {
                clearInterval(focusIntervalId);
                focusIntervalId = null;
                if (typeof GameFX !== "undefined") {
                    GameFX.playFanfare();
                }
                if (focusPhase === "work") {
                    alert("☕ 10分間おつかれさま！\n立ち上がって水を飲み、5分間休憩しましょう。");
                    focusPhase = "break";
                    focusRemainingSec = FOCUS_BREAK_SEC;
                } else {
                    alert("⏱️ 5分間の休憩が終わりました！次の10分集中を始めましょう。");
                    focusPhase = "work";
                    focusRemainingSec = FOCUS_WORK_SEC;
                }
                renderFocusTimer();
            }
        }, 1000);
        renderFocusTimer();
    };
}

updateSupportBarUI();
renderFocusTimer();

// ===============================
// Initialize
// ===============================

const examTimerEl =
document.getElementById("examTimer");

let examTimerInterval = null;
const examTotalMinutes = isExamMode ? Math.max(10, Math.round(studyQuestions.length * 1.2)) : 120;
let examRemainingSeconds = examTotalMinutes * 60; // 1問あたり1.2分（100問なら120分）

if (isExamMode && examTimerEl) {

    examTimerEl.style.display = "inline-flex";

    function updateExamTimerDisplay() {

        const mins = Math.floor(examRemainingSeconds / 60);
        const secs = examRemainingSeconds % 60;

        examTimerEl.textContent =
        `⏱ 残り時間 ${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

        if (examRemainingSeconds <= 600) {

            examTimerEl.classList.add("warning");

        }

    }

    updateExamTimerDisplay();

    examTimerInterval = setInterval(() => {

        examRemainingSeconds--;

        if (examRemainingSeconds <= 0) {

            clearInterval(examTimerInterval);
            examRemainingSeconds = 0;
            updateExamTimerDisplay();

            alert("⏰ 試験時間（120分）が終了しました。ここまでの回答で採点します。");
            finishExam();
            return;

        }

        updateExamTimerDisplay();

    }, 1000);

}

if(current >= studyQuestions.length){

    current = 0;

}

showQuestion();

function updateDailyHeaderProgress() {

    if (studyMode === "daily" && progress.dailyChallenge && progress.dailyChallenge.questionIds) {

        const dailyTotal = progress.dailyChallenge.questionIds.length;
        const solvedCount = typeof getDailySolvedCount === "function" ? getDailySolvedCount(progress) : 0;

        number.textContent =
        `問題 ${current + 1} / ${studyQuestions.length} （タスク完了: ${solvedCount} / ${dailyTotal}問）`;

        progressBar.style.width =
        dailyTotal === 0 ? "0%" : `${solvedCount / dailyTotal * 100}%`;

    }

}

function updateDailyNextButtonText() {

    if (studyMode !== "daily" || !nextBtn) return;

    const isLast = (current + 1) >= studyQuestions.length;

    if (!isLast) {

        nextBtn.textContent = "次の問題 →";
        return;

    }

    const stillRemaining = typeof getDailyRemainingIds === "function" ? getDailyRemainingIds(progress) : [];

    if (stillRemaining.length > 0) {

        nextBtn.textContent = "結果を見る（残り " + stillRemaining.length + " 問）→";

    } else {

        nextBtn.textContent = "🎉 本日の学習を完了する →";

    }

}

// ===============================
// Show Question
// ===============================

function showQuestion(){

    if(current >= studyQuestions.length){

        current = 0;

    }

    const q = studyQuestions[current];

    // デイリーモードでは設定された全体問題数に対する進捗を表示する
    if (studyMode === "daily" && progress.dailyChallenge && progress.dailyChallenge.questionIds) {

        updateDailyHeaderProgress();

    } else {

        number.textContent =
        `問題 ${current + 1} / ${studyQuestions.length}`;

        progressBar.style.width =
        `${current / studyQuestions.length * 100}%`;

    }

    const stars =
    "★".repeat(q.level);

    let categoryText =
    (q.subcategory
        ? `${q.category}　＞　${q.subcategory}`
        : q.category
    ) + `　${stars}`;

    // 「毎日の学習」では、この問題が何日目（何回目）の出題かを表示する
    // （同じ日に何周しても、その日1回分としてしかカウントされない）
    if (studyMode === "daily" && typeof getQuestionAppearanceCount === "function") {

        const appearanceCount =
        getQuestionAppearanceCount(progress, q.id);

        if (appearanceCount >= 2) {

            categoryText += `　（${appearanceCount}回目の出題）`;

        }

    }

    category.textContent = categoryText;

    text.textContent =
    q.question;

    choices.innerHTML = "";

    result.style.display = "none";

    // 理解度ボタンの選択状態を、この問題の記録に合わせてリセット・復元する
    // （毎日の学習では専用の記録を参照する）
    let savedLevel;

    if (studyMode === "daily") {

        savedLevel =
        ((progress.dailyChallenge && progress.dailyChallenge.dailyStatus) || {})[q.id];

    } else {

        savedLevel = progress.understanding[q.id];

    }

    [understandGood, understandNormal, understandBad].forEach(btn=>{

        if (btn) btn.classList.remove("selected");

    });

    if (savedLevel === "good" && understandGood) {

        understandGood.classList.add("selected");

    } else if (savedLevel === "normal" && understandNormal) {

        understandNormal.classList.add("selected");

    } else if (savedLevel === "bad" && understandBad) {

        understandBad.classList.add("selected");

    }

    q.choices.forEach((choice,index)=>{

        const button =
        document.createElement("button");

        button.className = "choice";

        const label = CHOICE_LABELS[index] || "";

        const labelSpan =
        document.createElement("span");
        labelSpan.className = "choiceLabel";
        labelSpan.textContent = label;

        const textSpan =
        document.createElement("span");
        textSpan.className = "choiceText";
        textSpan.textContent = choice;

        button.appendChild(labelSpan);
        button.appendChild(textSpan);

        button.onclick = ()=>{

            answer(index);

        };

        choices.appendChild(button);

    });

    isCurrentQuestionAnswered = false;
    currentQuestionAnswerCorrect = false;
    questionShownAt = Date.now();

    applyRecallVisibility(false);
    stopJapaneseSpeech();
    if (autoReadEnabled) {
        speakJapaneseText(q.question);
    }

    if (nextBtn) {

        nextBtn.disabled = true;
        nextBtn.textContent = "選択肢を選んでください";

    }

    const sessionRate =
    sessionAnswered === 0
        ? 0
        : Math.round(sessionCorrect / sessionAnswered * 100);

    scoreText.textContent =
    sessionAnswered === 0
        ? `今回の正解: 0 / 0`
        : `今回の正解: ${sessionCorrect} / ${sessionAnswered}（${sessionRate}%）`;

}

 // ===============================
// Answer
// ===============================

function answer(index){

    if (isCurrentQuestionAnswered) return;

    isCurrentQuestionAnswered = true;

    const q = studyQuestions[current];

    // -------------------------------
    // 模擬試験モード：正誤を記録したうえで、
    // 通常モードと同じように答え合わせを表示する
    // -------------------------------

    if (isExamMode) {

        examAnswers.push({
            id: q.id,
            category: q.category,
            correct: index === q.answer
        });

    }

    const buttons =
    document.querySelectorAll(".choice");

    // 二重回答防止
    buttons.forEach(button=>{

        button.disabled = true;

    });

    // 正解を緑表示
    buttons[q.answer].classList.add("correct");

    // 選択した答えが違う場合は赤表示
    if(index !== q.answer){

        buttons[index].classList.add("wrong");

    }

    // 結果表示
    result.style.display = "block";

    const correctLabel = CHOICE_LABELS[q.answer] || "";
    const isCorrect = (index === q.answer);
    currentQuestionAnswerCorrect = isCorrect;

    sessionAnswered++;
    totalAnswered++;

    const elapsedSec = (Date.now() - questionShownAt) / 1000;

    if(isCorrect){

        sessionCorrect++;
        correctCount++;
        sessionCombo++;

        if (typeof updateBestCombo === "function") {
            updateBestCombo(progress, sessionCombo);
        }

        if (isTimeAttackMode) {
            const speedBonus = elapsedSec <= 5 ? 50 : (elapsedSec <= 10 ? 20 : 0);
            const comboBonus = Math.min(sessionCombo - 1, 10) * 20;
            timeAttackScore += 100 + comboBonus + speedBonus;
        }

        if (typeof GameFX !== "undefined") {
            GameFX.playCorrect(sessionCombo);
            if (sessionCombo >= 3) {
                GameFX.showFloatingBadge(`🔥 ${sessionCombo} COMBO!`, "combo");
            } else if (elapsedSec <= 5) {
                GameFX.showFloatingBadge("⚡ LIGHTNING!", "speed");
            }
            if (sessionCombo > 0 && sessionCombo % 5 === 0) {
                GameFX.launchConfetti(35);
            }
        }

        result.className = "result correct";

        resultTitle.textContent = `⭕ 正解！　正解は【${correctLabel}】です` +
            (sessionCombo >= 2 ? `（🔥 ${sessionCombo}連続！）` : "");

    }else{

        sessionCombo = 0;

        if (isSurvivalMode) {
            survivalLives = Math.max(0, survivalLives - 1);
        }

        if (typeof GameFX !== "undefined") {
            GameFX.playWrong();
        }

        if(!progress.weakQuestions.includes(q.id)){

            progress.weakQuestions.push(q.id);

        }

        result.className = "result wrong";

        resultTitle.textContent = `❌ 不正解…　正解は【${correctLabel}】でした`;

    }

    updateGameHudUI();

    const sessionRate = Math.round(sessionCorrect / sessionAnswered * 100);
    scoreText.textContent = `今回の正解: ${sessionCorrect} / ${sessionAnswered}（${sessionRate}%）`;

    // 理解度ボタンを押さずに「次の問題」へ進んでも未回答扱いにならないよう、
    // 4択回答時点で自動的に初期理解度（正解なら「理解できた」、不正解なら「苦手」）を記録する
    // （後から理解度ボタンを押した場合はそちらで上書きされる）
    const autoLevel = isCorrect ? "good" : "bad";

    applyRecallVisibility(true);

    if (typeof updateSpacedRepetition === "function") {
        updateSpacedRepetition(progress, q.id, isCorrect, autoLevel);
    }

    if (studyMode === "daily") {

        if (!progress.dailyChallenge.dailyStatus) {

            progress.dailyChallenge.dailyStatus = {};

        }

        progress.dailyChallenge.dailyStatus[q.id] = autoLevel;

        // その日に1度でも4択で正解した時点で、その問題は本日のタスク完了とする
        if (isCorrect && typeof markDailyQuestionSolved === "function") {

            markDailyQuestionSolved(progress, q.id);

        }

        updateDailyHeaderProgress();

    }

    // 画面上の選択状態と内部の理解度（understanding）を常に一致させる。
    // 正解時は「理解できた（good）」が初期選択され、ユーザーが「普通」「苦手」を押せば即座に上書きされる。
    // （本日のタスク完了は solvedIds で独立管理されるため、正解後に「普通」「苦手」を押しても当日完了は維持され、別日に再出題される）
    progress.understanding[q.id] = autoLevel;

    const currentLevelToShow = progress.understanding[q.id];

    [understandGood, understandNormal, understandBad].forEach(btn => {
        if (btn) btn.classList.remove("selected");
    });

    if (currentLevelToShow === "good" && understandGood) {
        understandGood.classList.add("selected");
    } else if (currentLevelToShow === "normal" && understandNormal) {
        understandNormal.classList.add("selected");
    } else if (currentLevelToShow === "bad" && understandBad) {
        understandBad.classList.add("selected");
    }

    if (nextBtn) {

        nextBtn.disabled = false;

        const isLast = (current + 1) >= studyQuestions.length;

        if (isExamMode) {

            nextBtn.textContent = isLast ? "採点結果を見る →" : "次の問題 →";

        } else if (studyMode === "daily") {

            updateDailyNextButtonText();

        } else if (isSurvivalMode && survivalLives <= 0) {

            nextBtn.textContent = "結果を見る →";

        } else {

            nextBtn.textContent = isLast ? "学習を完了する →" : "次の問題 →";

        }

    }

    // ===============================
    // 解説表示（詳細化・試験ポイントと類題は削除）
    // ===============================

    if(typeof q.explanation === "string"){

        correctArea.textContent = q.explanation;
        if (beginnerArea) beginnerArea.innerHTML = "";
        if (rememberArea) rememberArea.innerHTML = "";
        if (deepDiveArea) deepDiveArea.innerHTML = "";
        choiceArea.innerHTML = "";
        mistakeArea.textContent = "";

    }else{

        // 1. 正解の理由
        correctArea.textContent = q.explanation.correct || "";

        // 初心者向けイメージ解説（beginner）
        if (beginnerArea) {

            beginnerArea.innerHTML = "";

            if (q.explanation.beginner) {

                const box = document.createElement("div");
                box.className = "beginnerBox";
                box.innerHTML = `<h4>💡 イメージでつかむ</h4><p>${q.explanation.beginner}</p>`;
                beginnerArea.appendChild(box);

            }

        }

        // 覚え方のポイント（remember）
        if (rememberArea) {

            rememberArea.innerHTML = "";

            if (q.explanation.remember) {

                const box = document.createElement("div");
                box.className = "rememberBox";
                box.innerHTML = `<h4>🔑 覚えるポイント</h4><p>${q.explanation.remember}</p>`;
                rememberArea.appendChild(box);

            }

        }

        // もっと詳しく（周辺知識・詳細解説 deepDive & related）
        if (deepDiveArea) {

            deepDiveArea.innerHTML = "";

            if (Array.isArray(q.explanation.deepDive)) {

                q.explanation.deepDive.forEach(block => {

                    const wrapper = document.createElement("div");
                    wrapper.className = "deepDiveBlock";

                    if (block.heading) {

                        const h4 = document.createElement("h4");
                        h4.textContent = `📚 ${block.heading}`;
                        wrapper.appendChild(h4);

                    }

                    if (block.text) {

                        const p = document.createElement("p");
                        p.textContent = block.text;
                        wrapper.appendChild(p);

                    }

                    if (Array.isArray(block.list)) {

                        const ul = document.createElement("ul");
                        block.list.forEach(item => {
                            const li = document.createElement("li");
                            li.textContent = item;
                            ul.appendChild(li);
                        });
                        wrapper.appendChild(ul);

                    }

                    deepDiveArea.appendChild(wrapper);

                });

            }

            // 関連キーワード
            if (Array.isArray(q.explanation.related) && q.explanation.related.length > 0) {

                const relDiv = document.createElement("div");
                relDiv.className = "relatedTermsWrap";
                relDiv.innerHTML = `<span class="relatedLabel">関連用語：</span>` +
                    q.explanation.related.map(t => `<span class="relatedTag">${t}</span>`).join("");
                deepDiveArea.appendChild(relDiv);

            }

        }

        // 2. 各選択肢の詳しい解説
        choiceArea.innerHTML = "";

        const choiceExps = q.explanation.choiceExplanation || [];

        q.choices.forEach((choiceText, i) => {

            const div = document.createElement("div");
            const label = CHOICE_LABELS[i] || (i + 1);
            const isThisAnswer = (i === q.answer);

            div.className = "choiceExplanation " + (isThisAnswer ? "isCorrectChoice" : "isWrongChoice");

            const badgeHtml = isThisAnswer
                ? `<span class="choiceExpBadge badgeCorrect">⭕ 正解</span>`
                : `<span class="choiceExpBadge badgeWrong">❌ 不正解</span>`;

            const expDetail = choiceExps[i] || (isThisAnswer ? "正解の選択肢です。" : "不正解の選択肢です。");

            div.innerHTML =
                `<div class="choiceExpHeader">` +
                    `<span class="choiceLabel">${label}</span>` +
                    `<div style="flex:1;">` +
                        `<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">` +
                            badgeHtml +
                            `<span class="choiceExpText">${choiceText}</span>` +
                        `</div>` +
                    `</div>` +
                `</div>` +
                `<div class="choiceExpDetail">${expDetail}</div>`;

            choiceArea.appendChild(div);

        });

        // 3. よくある勘違い
        if (mistakeArea) {

            if (q.explanation.mistake) {

                if (mistakeSection) mistakeSection.style.display = "block";
                mistakeArea.textContent = q.explanation.mistake;

            } else {

                if (mistakeSection) mistakeSection.style.display = "none";

            }

        }

    }

    // 解答後は「正解の理由」だけを自動で音声読み上げ（耳でも覚えるため）
    const correctReasonText = typeof q.explanation === "string"
        ? q.explanation
        : (q.explanation && q.explanation.correct ? q.explanation.correct : "");
    if (correctReasonText) {
        speakJapaneseText(correctReasonText, true);
    }

    // ===============================
    // 保存
    // ===============================

    progress.current = current;
progress.correct = correctCount;
progress.totalAnswered = totalAnswered;
progress.lastStudy = new Date().toISOString();

progress.studyHistory.push({
    id: q.id,
    correct: index === q.answer,
    level: progress.understanding[q.id] || null,
    date: new Date().toISOString()
});

if (progress.studyHistory.length > 5000) {
    progress.studyHistory.shift();
}

saveProgress(progress);

}

// ===============================
// Finish Exam（模擬試験の採点）
// ===============================

function finishExam(){

    if (examTimerInterval) {

        clearInterval(examTimerInterval);
        examTimerInterval = null;

    }

    // 時間切れ等で未回答の問題がある場合は不正解として補完する
    const answeredIds = new Set(examAnswers.map(a => a.id));
    studyQuestions.forEach(q => {

        if (!answeredIds.has(q.id)) {

            examAnswers.push({
                id: q.id,
                category: q.category,
                correct: false
            });

        }

    });

    const categories = ["ストラテジ系","マネジメント系","テクノロジ系"];

    const stats = {};

    categories.forEach(cat=>{

        const inCategory =
        examAnswers.filter(a=>a.category===cat);

        const correct =
        inCategory.filter(a=>a.correct).length;

        stats[cat] = {

            total: inCategory.length,

            correct: correct,

            score: inCategory.length===0
                ? 0
                : Math.round(correct / inCategory.length * 1000)

        };

    });

    const totalCorrect =
    examAnswers.filter(a=>a.correct).length;

    const incorrectIds =
    examAnswers.filter(a=>!a.correct).map(a=>a.id);

    const totalScore =
    examAnswers.length === 0
        ? 0
        : Math.round(totalCorrect / examAnswers.length * 1000);

    const passed =
    totalScore >= 600 &&
    categories.every(cat=> stats[cat].score >= 300);

    const examResult = {

        date: new Date().toISOString(),

        totalQuestions: examAnswers.length,

        totalCorrect: totalCorrect,

        totalScore: totalScore,

        passed: passed,

        stats: stats,

        incorrectIds: incorrectIds

    };

    sessionStorage.setItem(

        "examResult",

        JSON.stringify(examResult)

    );

    // 模擬試験の受験履歴として簡易保存
    progress.examHistory = progress.examHistory || [];

    progress.examHistory.push({

        date: examResult.date,

        totalScore: totalScore,

        passed: passed

    });

    if (progress.examHistory.length > 50) {

        progress.examHistory.shift();

    }

    saveProgress(progress);

    location.href = "result.html";

}


nextBtn.onclick = () => {

    stopJapaneseSpeech();
    current++;

    progress.current = current;
    progress.correct = correctCount;
    progress.totalAnswered = totalAnswered;
    progress.lastStudy = new Date().toISOString();

    saveProgress(progress);

    if (isExamMode) {

        if (current >= studyQuestions.length) {

            finishExam();

        } else {

            showQuestion();

        }

        return;

    }

    if (isSurvivalMode && survivalLives <= 0) {

        finishSurvival();
        return;

    }

    if (isTimeAttackMode && current >= studyQuestions.length) {

        finishTimeAttack();
        return;

    }

    if (studyMode === "daily" &&
        current >= studyQuestions.length) {

        showDailyRoundSummary();
        return;

    }

    if (current >= studyQuestions.length) {

        if (typeof GameFX !== "undefined") {
            GameFX.playFanfare();
            GameFX.launchConfetti(50);
        }

        const rate =
            sessionAnswered === 0
                ? 0
                : Math.round(sessionCorrect / sessionAnswered * 100);

        alert(
`🎉 学習終了！

今回の正答数：${sessionCorrect} / ${sessionAnswered} 問
今回の正答率：${rate}%`
        );

        progress.current = 0;
        progress.correct = correctCount;
        progress.totalAnswered = totalAnswered;

        saveProgress(progress);

        location.href = "../index.html";
        return;

    }

    showQuestion();

};

// ===============================
// Daily Round Summary (1周ごとの結果＆もう一度解く画面)
// ===============================

function showDailyRoundSummary() {

    const dailyTotal =
    (progress.dailyChallenge && progress.dailyChallenge.questionIds)
        ? progress.dailyChallenge.questionIds.length
        : 0;

    const remainingIds =
    typeof getDailyRemainingIds === "function" ? getDailyRemainingIds(progress) : [];

    const solvedCount = Math.max(0, dailyTotal - remainingIds.length);
    const percent = dailyTotal === 0 ? 0 : Math.round((solvedCount / dailyTotal) * 100);

    // サマリー要素が存在しない場合のフォールバック
    if (!dailyRoundSummary) {

        if (remainingIds.length === 0) {

            alert("🎉 本日のタスクはすべて完了しました！お疲れさまでした。");
            location.href = "../index.html";

        } else {

            studyQuestions = shuffleArray(
                questions.filter(q => remainingIds.includes(q.id))
            ).map(pickQuestionVariant).map(shuffleQuestionChoices);
            current = 0;
            showQuestion();

        }

        return;

    }

    if (questionCard) {

        questionCard.style.display = "none";

    }

    dailyRoundSummary.style.display = "block";

    if (dailySummaryCount) {

        dailySummaryCount.textContent = `${solvedCount} / ${dailyTotal} 問`;

    }

    if (dailySummaryProgressBar) {

        dailySummaryProgressBar.style.width = `${percent}%`;
        dailySummaryProgressBar.classList.toggle("cleared", remainingIds.length === 0);

    }

    if (remainingIds.length === 0) {

        if (typeof GameFX !== "undefined") {
            GameFX.playFanfare();
            GameFX.launchConfetti(70);
        }

        const pendingLabels =
        typeof getPendingDailyTaskLabels === "function"
            ? getPendingDailyTaskLabels(progress)
            : [];

        const allDailyDone = pendingLabels.length === 0;

        if (dailySummaryBadge) {

            dailySummaryBadge.textContent = allDailyDone
                ? "🎉 本日のタスク完了"
                : `✅ ITパスポート完了（残り：${pendingLabels.join("・")}）`;
            dailySummaryBadge.classList.add("cleared");

        }

        if (dailySummaryTitle) {

            dailySummaryTitle.textContent = allDailyDone
                ? "本日の学習をすべてクリアしました！"
                : "ITパスポートの本日の問題をクリアしました！";

        }

        if (dailySummaryDesc) {

            dailySummaryDesc.textContent = allDailyDone
                ? `選択した本日のタスク（ITパスポート全 ${dailyTotal} 問を含む）をすべて完了しました！\nカレンダーに「◎」が記録されました。お疲れさまでした！`
                : `ITパスポート全 ${dailyTotal} 問すべてに1度以上正解しました！\nホーム画面で残りのタスク（${pendingLabels.join("・")}）も完了すると、カレンダーに「◎」が記録されます。`;

        }

        if (dailyRetryBtn) {

            dailyRetryBtn.style.display = "none";

        }

        if (dailyHomeBtn) {

            dailyHomeBtn.textContent = "🏠 ホーム画面へ戻る";
            dailyHomeBtn.onclick = () => {
                location.href = "../index.html";
            };

        }

    } else {

        if (dailySummaryBadge) {

            dailySummaryBadge.textContent = `残り ${remainingIds.length} 問`;
            dailySummaryBadge.classList.remove("cleared");

        }

        if (dailySummaryTitle) {

            dailySummaryTitle.textContent =
            `今回の周回が終わりました（タスク完了：${solvedCount} / ${dailyTotal} 問）`;

        }

        if (dailySummaryDesc) {

            dailySummaryDesc.textContent =
            `間違えた ${remainingIds.length} 問はタスク完了に含まれていません。\n` +
            `「もう一度解く」を押すと、間違えた ${remainingIds.length} 問だけが出題されます。`;

        }

        if (dailyRetryBtn) {

            dailyRetryBtn.style.display = "block";
            dailyRetryBtn.textContent = `🔄 もう一度解く（間違えた ${remainingIds.length} 問）`;

            dailyRetryBtn.onclick = () => {

                const latestRemaining =
                typeof getDailyRemainingIds === "function" ? getDailyRemainingIds(progress) : remainingIds;

                studyQuestions = shuffleArray(
                    questions.filter(q => latestRemaining.includes(q.id))
                ).map(pickQuestionVariant).map(shuffleQuestionChoices);

                current = 0;
                sessionCorrect = 0;
                sessionAnswered = 0;
                progress.current = 0;
                saveProgress(progress);

                dailyRoundSummary.style.display = "none";
                if (questionCard) questionCard.style.display = "block";

                showQuestion();
                window.scrollTo({ top: 0, behavior: "smooth" });

            };

        }

        if (dailyHomeBtn) {

            dailyHomeBtn.textContent = "🏠 一旦ホーム画面へ戻る";
            dailyHomeBtn.onclick = () => {
                location.href = "../index.html";
            };

        }

    }

    window.scrollTo({ top: 0, behavior: "smooth" });

}

// ===============================
// Understanding Buttons
// ===============================

function setUnderstanding(level){

    const qId = studyQuestions[current].id;

    progress.understanding[qId] = level;

    // 「毎日の学習」では自己評価（普通・苦手など）を dailyStatus に記録する。
    // なお、本日のタスク完了判定は「その日に1度でも4択で正解したか（solvedIds）」で行うため、
    // 正解後に評価を「普通」や「苦手」にしても当日完了は維持され、別の日に復習として再出題される。
    if (studyMode === "daily") {

        if (!progress.dailyChallenge.dailyStatus) {

            progress.dailyChallenge.dailyStatus = {};

        }

        progress.dailyChallenge.dailyStatus[qId] = level;

    }

    progress.lastStudy = new Date().toISOString();

    if (typeof updateSpacedRepetition === "function") {
        updateSpacedRepetition(progress, qId, currentQuestionAnswerCorrect, level);
    } else {
        saveProgress(progress);
    }

    // クリックしたことが分かるよう、選択状態を見た目に反映する
    [understandGood, understandNormal, understandBad].forEach(btn=>{

        if (btn) btn.classList.remove("selected");

    });

    const selectedBtn =
        level === "good" ? understandGood :
        level === "normal" ? understandNormal :
        understandBad;

    if (selectedBtn) {

        selectedBtn.classList.add("selected");

    }

}

if (understandGood) {

    understandGood.onclick = () => {

        setUnderstanding("good");

    };

}

if (understandNormal) {

    understandNormal.onclick = () => {

        setUnderstanding("normal");

    };

}

if (understandBad) {

    understandBad.onclick = () => {

        setUnderstanding("bad");

        if (!progress.weakQuestions.includes(studyQuestions[current].id)) {

            progress.weakQuestions.push(
                studyQuestions[current].id
            );

            saveProgress(progress);

        }

    };

}

// ===============================
// Keyboard Shortcuts
// ===============================

document.addEventListener("keydown", (e) => {

    // 入力欄にフォーカスがある場合はショートカットを無効化
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea" || tag === "select") return;

    // 周回サマリー画面が表示されている間は問題用ショートカットを無効化
    if (dailyRoundSummary && dailyRoundSummary.style.display !== "none") return;

    if (!isCurrentQuestionAnswered) {

        if (recallCoverEl && recallCoverEl.style.display !== "none") {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                applyRecallVisibility(true);
            }
            return;
        }

        const keyMap = {
            "1": 0, "a": 0, "A": 0,
            "2": 1, "b": 1, "B": 1,
            "3": 2, "c": 2, "C": 2,
            "4": 3, "d": 3, "D": 3
        };

        if (e.key in keyMap) {

            const idx = keyMap[e.key];
            const choiceBtns = document.querySelectorAll(".choice");

            if (idx < choiceBtns.length) {

                e.preventDefault();
                answer(idx);

            }

        }

    } else {

        if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {

            if (nextBtn && !nextBtn.disabled) {

                e.preventDefault();
                nextBtn.click();

            }

        }

    }

});
