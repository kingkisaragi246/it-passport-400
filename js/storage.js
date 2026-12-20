// ===============================
// Storage
// ===============================

const STORAGE_KEY = "itpassport400_progress";

// -------------------------------
// 初期データ
// -------------------------------

function defaultProgress() {

    return {

        current: 0,

        correct: 0,

        totalAnswered: 0,

        weakQuestions: [],

        favoriteQuestions: [],

        understanding: {},

        spacedRepetition: {},

        studyHistory: [],

        lastStudy: null,

        gameStats: {

            bestCombo: 0,

            timeAttackBestScore: 0,

            timeAttackBestCount: 0,

            survivalBestCount: 0,

            typingBestWpm: 0

        },

        dailyChallenge: {

            date: null,

            questionIds: [],

            usedPool: {},

            dailyStatus: {},

            solvedIds: [],

            history: [],

            dailyQuestionCount: 10,

            reviewIds: [],

            isCarryover: false,

            appearanceLog: {},

            english: {

                date: null,

                tracks: {

                    it: {

                        questionCount: 5,

                        questionIds: [],

                        solvedIds: [],

                        attemptedIds: [],

                        usedPool: {}

                    },

                    daily: {

                        questionCount: 5,

                        questionIds: [],

                        solvedIds: [],

                        attemptedIds: [],

                        usedPool: {}

                    }

                },

                checklistItems: [

                    { id: "chk_listen", label: "英語音声を聴く・発音する（5分）" },

                    { id: "chk_output", label: "英語で話す・書く（AI英会話やメモなど 5分）" }

                ],

                checkedIds: []

            },

            typing: {

                date: null,

                questionCount: 10,

                questionIds: [],

                solvedIds: [],

                usedPool: {},

                bestWpmToday: 0,

                bestAccuracyToday: 0

            },

            enabledTasks: {

                it: true,

                englishIt: true,

                englishDaily: true,

                englishChecklist: true,

                typing: true

            }

        }

    };

}

// -------------------------------
// 読み込み
// -------------------------------

function loadProgress() {

    const saved =
        localStorage.getItem(STORAGE_KEY);

    if (!saved) {

        const progress =
            defaultProgress();

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(progress)
        );

        return progress;

    }

    try {

        const progress =
            JSON.parse(saved);

        return {

            ...defaultProgress(),

            ...progress

        };

    } catch {

        const progress =
            defaultProgress();

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(progress)
        );

        return progress;

    }

}

// -------------------------------
// 保存
// -------------------------------

function saveProgress(progress) {

    progress.updatedAt = Date.now();

    localStorage.setItem(

        STORAGE_KEY,

        JSON.stringify(progress)

    );

    if (typeof pushProgressToCloud === "function") {

        pushProgressToCloud(progress);

    }

}

// -------------------------------
// 全削除
// -------------------------------

function resetProgress() {

    localStorage.removeItem(

        STORAGE_KEY

    );

}

// -------------------------------
// 苦手問題追加
// -------------------------------

function addWeakQuestion(id) {

    const progress =
        loadProgress();

    if (!progress.weakQuestions.includes(id)) {

        progress.weakQuestions.push(id);

        saveProgress(progress);

    }

}

// -------------------------------
// 苦手問題削除
// -------------------------------

function removeWeakQuestion(id) {

    const progress =
        loadProgress();

    progress.weakQuestions =
        progress.weakQuestions.filter(

            q => q !== id

        );

    saveProgress(progress);

}

// -------------------------------
// お気に入り追加
// -------------------------------

function addFavorite(id) {

    const progress =
        loadProgress();

    if (!progress.favoriteQuestions.includes(id)) {

        progress.favoriteQuestions.push(id);

        saveProgress(progress);

    }

}

// -------------------------------
// お気に入り削除
// -------------------------------

function removeFavorite(id) {

    const progress =
        loadProgress();

    progress.favoriteQuestions =
        progress.favoriteQuestions.filter(

            q => q !== id

        );

    saveProgress(progress);

}

// -------------------------------
// 理解度保存
// -------------------------------

function saveUnderstanding(id, level) {

    const progress = loadProgress();

    progress.understanding[id] = level;

    progress.lastStudy =
        new Date().toISOString();

    saveProgress(progress);

}

// -------------------------------
// 学習履歴追加
// -------------------------------

function addStudyHistory(id, correct) {

    const progress =
        loadProgress();

progress.studyHistory.push({

    id,

    correct,

    level:
        progress.understanding[id] || null,

    date:
        new Date().toISOString()

});

    if (progress.studyHistory.length > 5000) {

        progress.studyHistory.shift();

    }

    saveProgress(progress);

}

// -------------------------------
// 正答率
// -------------------------------

function getCorrectRate() {

    const progress =
        loadProgress();

    if (progress.totalAnswered === 0) {

        return 0;

    }

    return Math.round(

        progress.correct /

        progress.totalAnswered *

        100

    );

}

// -------------------------------
// 学習日数
// -------------------------------

function getStudyDays() {

    const progress =
        loadProgress();

    const days = new Set();

    progress.studyHistory.forEach(item => {

        days.add(

            item.date.substring(0, 10)

        );

    });

    return days.size;

}

// ===============================
// 毎日の学習（Daily Challenge）
// ===============================

const DAILY_CATEGORIES =
["ストラテジ系", "マネジメント系", "テクノロジ系"];

// 1日の問題数の初期値（利用者が自由に変更できる）
const DAILY_DEFAULT_TOTAL = 10;

// 1日の中で「前日までに間違えた問題」の復習に充てる最大数
const DAILY_REVIEW_MAX = 5;

function todayDateString() {

    const d = new Date();

    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    return `${y}-${m}-${day}`;

}

// 合計問題数を3分野へできるだけ均等に振り分ける
// （割り切れない分はテクノロジ系→ストラテジ系の順に多めに配分する）
function splitTotalAcrossCategories(total) {

    const base = Math.floor(total / 3);

    let remainder = total - base * 3;

    const counts = {

        "ストラテジ系": base,

        "マネジメント系": base,

        "テクノロジ系": base

    };

    const order = ["テクノロジ系", "ストラテジ系", "マネジメント系"];

    for (let i = 0; i < remainder; i++) {

        counts[order[i % order.length]]++;

    }

    return counts;

}

// 指定分野から、「理解できた（good）」以外の問題を優先して指定数選ぶ
// （未学習・普通・苦手の問題のみを対象とし、すべて理解できた場合のみ全体から補充する）
function pickDailyQuestionsForCategory(category, count, usedPool, allQuestions, excludeIds, understanding) {

    if (count <= 0) {

        return { picked: [], poolWasReset: false };

    }

    const categoryQuestions =
    allQuestions.filter(q =>
        q.category === category &&
        !(excludeIds || []).includes(q.id)
    );

    const understandingMap = understanding || {};

    // 「理解できた（good）」にした問題は翌日以降の再出題対象から外す
    const notGoodQuestions =
    categoryQuestions.filter(q => understandingMap[q.id] !== "good");

    const usedIds =
    usedPool[category] || [];

    const unusedNotGood =
    notGoodQuestions.filter(q => !usedIds.includes(q.id));

    let poolWasReset = false;
    let picked = [];

    if (unusedNotGood.length >= count) {

        const shuffled = [...unusedNotGood].sort(() => Math.random() - 0.5);
        picked = shuffled.slice(0, count);

    } else if (notGoodQuestions.length >= count) {

        // 未出題の「理解できた以外」が足りなければ、まず未出題をすべて採用し、
        // 残りを「理解できた以外」全体から補充してプールをリセットする
        poolWasReset = true;

        const firstPart = [...unusedNotGood].sort(() => Math.random() - 0.5);
        const firstIds = new Set(firstPart.map(q => q.id));
        const restPool = notGoodQuestions
            .filter(q => !firstIds.has(q.id))
            .sort(() => Math.random() - 0.5);

        picked = [...firstPart, ...restPool].slice(0, count);

    } else {

        // この分野の問題をほぼすべて「理解できた」にした場合のみ、やむを得ず全体から補充
        poolWasReset = true;

        const firstPart = [...notGoodQuestions].sort(() => Math.random() - 0.5);
        const firstIds = new Set(firstPart.map(q => q.id));
        const fallbackPool = categoryQuestions
            .filter(q => !firstIds.has(q.id))
            .sort(() => Math.random() - 0.5);

        picked = [...firstPart, ...fallbackPool].slice(0, count);

    }

    return { picked, poolWasReset };

}

// 「今日」の状態を確認し、必要であれば1日分の問題を用意する。
// 前日までに終わらなかった問題が残っている場合は、それを最優先で今日の課題とし、
// 新しい問題には手をつけない（すべて終わってから新しい問題に進む）。
// allQuestions（questions配列）を渡して呼び出す
function ensureDailyChallenge(progress, allQuestions) {

    if (!progress.dailyChallenge) {

        progress.dailyChallenge = defaultProgress().dailyChallenge;

    }

    if (!progress.dailyChallenge.dailyStatus) {

        progress.dailyChallenge.dailyStatus = {};

    }

    const daily = progress.dailyChallenge;

    if (typeof daily.dailyQuestionCount !== "number" || daily.dailyQuestionCount < 1) {

        daily.dailyQuestionCount = DAILY_DEFAULT_TOTAL;

    }

    // 現在の問題一覧（allQuestions）に実在する問題IDの集合を作成し、
    // 削除されたデータファイル等の「存在しない問題ID（幽霊ID）」をすべて除去する
    const validIdSet = new Set((allQuestions || []).map(q => q.id));

    if (validIdSet.size > 0) {

        if (Array.isArray(progress.weakQuestions)) {
            progress.weakQuestions = progress.weakQuestions.filter(id => validIdSet.has(id));
        }

        if (Array.isArray(progress.favoriteQuestions)) {
            progress.favoriteQuestions = progress.favoriteQuestions.filter(id => validIdSet.has(id));
        }

        if (progress.understanding && typeof progress.understanding === "object") {
            Object.keys(progress.understanding).forEach(idKey => {
                if (!validIdSet.has(Number(idKey))) {
                    delete progress.understanding[idKey];
                }
            });
        }

        if (Array.isArray(daily.questionIds)) {
            daily.questionIds = daily.questionIds.filter(id => validIdSet.has(id));
        }

        if (Array.isArray(daily.solvedIds)) {
            daily.solvedIds = daily.solvedIds.filter(id => validIdSet.has(id));
        }

        if (daily.dailyStatus && typeof daily.dailyStatus === "object") {
            Object.keys(daily.dailyStatus).forEach(idKey => {
                if (!validIdSet.has(Number(idKey))) {
                    delete daily.dailyStatus[idKey];
                }
            });
        }

    }

    const today = todayDateString();

    if (daily.date === today) {

        // 過去の日付の dailyStatus がリセットされずに残っていた場合（statusDate不一致）は
        // 今日まだ解いていない問題が完了扱いになるのを防ぐため即座にクリアする
        if (daily.statusDate !== today) {

            daily.dailyStatus = {};
            daily.solvedIds = [];
            daily.statusDate = today;
            saveProgress(progress);

        } else {

            ensureDailySolvedIds(progress);

        }

        // 問題リストが空になっている場合や、設定問題数と異なり未回答の場合は再生成する
        const isEmpty =
        !Array.isArray(daily.questionIds) || daily.questionIds.length === 0;

        const countMismatch =
        !isEmpty && daily.questionIds.length !== daily.dailyQuestionCount;

        const nothingAnsweredYet =
        isEmpty || daily.questionIds.every(id =>
            !(id in (daily.dailyStatus || {})) &&
            !(daily.solvedIds || []).includes(id)
        );

        if (isEmpty || (countMismatch && nothingAnsweredYet)) {

            daily.date = null;

            return ensureDailyChallenge(progress, allQuestions);

        }

        // 設定問題数と今日の問題リスト数が異なる場合、回答済みを優先して即座に増減する
        if (daily.questionIds.length < daily.dailyQuestionCount && validIdSet.size > 0) {

            const shortage = daily.dailyQuestionCount - daily.questionIds.length;
            const excludeSet = new Set(daily.questionIds);
            const uMap = progress.understanding || {};
            const notGoodCandidates = (allQuestions || []).filter(
                q => !excludeSet.has(q.id) && uMap[q.id] !== "good"
            );
            const fallbackCandidates = (allQuestions || []).filter(
                q => !excludeSet.has(q.id) && uMap[q.id] === "good"
            );
            const candidates = [
                ...notGoodCandidates.sort(() => Math.random() - 0.5),
                ...fallbackCandidates.sort(() => Math.random() - 0.5)
            ];
            const addedIds = candidates.slice(0, shortage).map(q => q.id);

            daily.questionIds.push(...addedIds);
            saveProgress(progress);

        } else if (daily.questionIds.length > daily.dailyQuestionCount) {

            const solvedSet = new Set(daily.solvedIds || []);
            const statusMap = daily.dailyStatus || {};
            const prioritized = [
                ...daily.questionIds.filter(id => solvedSet.has(id)),
                ...daily.questionIds.filter(id => !solvedSet.has(id) && (id in statusMap)),
                ...daily.questionIds.filter(id => !solvedSet.has(id) && !(id in statusMap))
            ];
            daily.questionIds = prioritized.slice(0, daily.dailyQuestionCount);
            const keptSet = new Set(daily.questionIds);
            daily.solvedIds = (daily.solvedIds || []).filter(id => keptSet.has(id));
            Object.keys(statusMap).forEach(idKey => {
                if (!keptSet.has(Number(idKey))) {
                    delete statusMap[idKey];
                }
            });
            saveProgress(progress);

        }

        return progress;

    }

    const dailyStatus = daily.dailyStatus || {};

    // -------------------------------
    // 前回分を履歴へ記録し、未消化分を把握する
    // （初回は date が null なのでスキップ）
    // 問題数の設定が途中で変わっても、その日に実際に取り組んだ問題数（count）を
    // そのまま履歴として残すので、カレンダー上の過去の記録は変化しない。
    // -------------------------------

    let carryoverIds = [];

    if (daily.date && daily.questionIds.length > 0) {

        ensureDailySolvedIds(progress);
        const solvedSet = new Set(daily.solvedIds || []);

        // 「その日のタスクをクリアした（カレンダーに◎がつく）」かどうかは、
        // 毎日のタスクとして有効（enabledTasks）に設定されている項目すべてが完了したかで判定する。
        const enabled = getDailyEnabledTasks(progress);
        const itCleared = !enabled.it || daily.questionIds.every(id => solvedSet.has(id));

        let englishCleared = true;
        if (daily.english && daily.english.date === daily.date) {
            if (daily.english.tracks && typeof daily.english.tracks === "object") {
                const itTr = daily.english.tracks.it;
                const itQIds = itTr && Array.isArray(itTr.questionIds) ? itTr.questionIds : [];
                const itSolved = new Set(itTr && Array.isArray(itTr.solvedIds) ? itTr.solvedIds : []);
                const enItDone = !enabled.englishIt || (itQIds.length > 0 && itQIds.every(id => itSolved.has(id)));

                const dTr = daily.english.tracks.daily;
                const dQIds = dTr && Array.isArray(dTr.questionIds) ? dTr.questionIds : [];
                const dSolved = new Set(dTr && Array.isArray(dTr.solvedIds) ? dTr.solvedIds : []);
                const enDailyDone = !enabled.englishDaily || (dQIds.length > 0 && dQIds.every(id => dSolved.has(id)));

                const enItems = Array.isArray(daily.english.checklistItems) ? daily.english.checklistItems : [];
                const enChecked = new Set(Array.isArray(daily.english.checkedIds) ? daily.english.checkedIds : []);
                const enCheckDone = !enabled.englishChecklist || enItems.every(item => enChecked.has(item.id));

                englishCleared = enItDone && enDailyDone && enCheckDone;
            } else {
                const enQIds = Array.isArray(daily.english.questionIds) ? daily.english.questionIds : [];
                const enSolved = new Set(Array.isArray(daily.english.solvedIds) ? daily.english.solvedIds : []);
                const enQuizDone = !(enabled.englishIt || enabled.englishDaily) || (enQIds.length > 0 && enQIds.every(id => enSolved.has(id)));
                const enItems = Array.isArray(daily.english.checklistItems) ? daily.english.checklistItems : [];
                const enChecked = new Set(Array.isArray(daily.english.checkedIds) ? daily.english.checkedIds : []);
                const enCheckDone = !enabled.englishChecklist || enItems.every(item => enChecked.has(item.id));
                englishCleared = enQuizDone && enCheckDone;
            }
        }

        let typingCleared = true;
        if (enabled.typing && daily.typing && daily.typing.date === daily.date) {
            const tpQIds = Array.isArray(daily.typing.questionIds) ? daily.typing.questionIds : [];
            const tpSolved = new Set(Array.isArray(daily.typing.solvedIds) ? daily.typing.solvedIds : []);
            typingCleared = tpQIds.length > 0 && tpQIds.every(id => tpSolved.has(id));
        }

        const cleared = itCleared && englishCleared && typingCleared;

        const dayOfWeek =
        new Date(daily.date + "T00:00:00").getDay();

        daily.history.push({

            date: daily.date,

            dayOfWeek: dayOfWeek,

            count: daily.questionIds.length,

            cleared: cleared,

            questionIds: [...daily.questionIds]

        });

        if (daily.history.length > 90) {

            daily.history.shift();

        }

        // 前回分のうち、その日に1度も回答しておらず、かつ「理解できた（good）」になっていない未着手問題だけを繰り越す
        // （間違えた問題や「普通」にした問題は、繰り越しではなく翌日以降の復習枠から出題される）
        const uMapPrev = progress.understanding || {};
        carryoverIds =
        daily.questionIds.filter(id =>
            !(id in dailyStatus) && !solvedSet.has(id) && uMapPrev[id] !== "good"
        );

    }

    daily.date = today;
    daily.statusDate = today;
    daily.dailyStatus = {};
    daily.solvedIds = [];

    if (!daily.usedPool) {

        daily.usedPool = {};

    }

    const totalCount = daily.dailyQuestionCount;

    const understanding = progress.understanding || {};

    // -------------------------------
    // 1. 前回の未消化分（繰り越し：正解できなかった問題）がある場合、最優先で今日の課題に含める
    // （設定問題数を超える場合は設定問題数分までに制限する）
    // -------------------------------
    let selectedCarryover = [];
    if (carryoverIds.length > 0) {
        selectedCarryover = carryoverIds.slice(0, totalCount);
    }

    // -------------------------------
    // 2. 設定された問題数に満たない場合、「普通」または「苦手」と評価された問題の復習を
    // 最大5問まで組み込む（これにより、正解したけど「普通」にした問題は他の日にもう一度出題される）
    // -------------------------------
    const neededAfterCarryover = totalCount - selectedCarryover.length;

    const selfAssessedNotGood =
    Object.keys(understanding).filter(id =>

        understanding[id] === "normal" ||
        understanding[id] === "bad"

    ).map(id => Number(id));

    const mistakePool =
    [...new Set([

        ...(progress.weakQuestions || []),
        ...selfAssessedNotGood

    ])].filter(id =>

        understanding[id] !== "good" &&
        !selectedCarryover.includes(id) &&
        validIdSet.has(id)

    );

    const shuffledMistakes =
    [...mistakePool].sort(() => Math.random() - 0.5);

    const reviewCount =
    Math.min(DAILY_REVIEW_MAX, neededAfterCarryover, shuffledMistakes.length);

    const reviewIds =
    shuffledMistakes.slice(0, reviewCount);

    // -------------------------------
    // 3. それでもまだ設定問題数に満たない場合、残りを3分野へ均等に振り分けて新規問題で埋める。
    // これにより、前日の繰り越し有無にかかわらず常に指定した問題数ちょうどのタスクが生成される。
    // -------------------------------
    const remainingCount =
    neededAfterCarryover - reviewIds.length;

    const categoryCounts =
    splitTotalAcrossCategories(remainingCount);

    let newQuestionIds = [...selectedCarryover, ...reviewIds];
    const excludeIds = [...newQuestionIds];

    DAILY_CATEGORIES.forEach(category => {

        if (!daily.usedPool[category]) {

            daily.usedPool[category] = [];

        }

        const { picked, poolWasReset } =
        pickDailyQuestionsForCategory(
            category,
            categoryCounts[category],
            daily.usedPool,
            allQuestions,
            excludeIds,
            understanding
        );

        if (poolWasReset) {

            daily.usedPool[category] = [];

        }

        picked.forEach(q => {

            daily.usedPool[category].push(q.id);

            newQuestionIds.push(q.id);

            excludeIds.push(q.id);

        });

    });

    daily.questionIds = newQuestionIds;

    daily.reviewIds = reviewIds;

    daily.isCarryover = false;

    recordDailyAppearances(daily);

    saveProgress(progress);

    return progress;

}

// その日出題された問題について、「その日に初めて出題された」場合だけ
// 出現履歴（何日目に出たか）に日付を記録する。
// 同じ日に複数回（周回）出題されても、1日につき1回しかカウントしない。
function recordDailyAppearances(daily) {

    if (!daily.appearanceLog) {

        daily.appearanceLog = {};

    }

    daily.questionIds.forEach(id => {

        if (!daily.appearanceLog[id]) {

            daily.appearanceLog[id] = [];

        }

        if (!daily.appearanceLog[id].includes(daily.date)) {

            daily.appearanceLog[id].push(daily.date);

        }

    });

}

// 指定した問題が、毎日の学習の中でこれまで何日分（何回目）出題されたかを返す
function getQuestionAppearanceCount(progress, questionId) {

    const daily = progress.dailyChallenge;

    if (!daily || !daily.appearanceLog || !daily.appearanceLog[questionId]) {

        return 0;

    }

    return daily.appearanceLog[questionId].length;

}

// 1日の問題数を変更する（次回の新しい1日分から反映される）
function setDailyQuestionCount(progress, count) {

    if (!progress.dailyChallenge) {

        progress.dailyChallenge = defaultProgress().dailyChallenge;

    }

    const parsed = parseInt(count, 10);

    if (!isNaN(parsed) && parsed >= 1) {

        progress.dailyChallenge.dailyQuestionCount = parsed;

        saveProgress(progress);

    }

    return progress;

}

// 本日1度でも正解した問題IDリスト（solvedIds）を安全に初期化・同期する
function ensureDailySolvedIds(progress) {

    const daily = progress && progress.dailyChallenge;

    if (!daily) {

        return [];

    }

    if (!Array.isArray(daily.solvedIds)) {

        const dailyStatus = daily.dailyStatus || {};
        daily.solvedIds = (daily.questionIds || []).filter(id => {
            const st = dailyStatus[id];
            return st === "good" || st === "normal";
        });

    }

    return daily.solvedIds;

}

// その日に1度でも4択で正解した時点でタスク完了済みとして記録する
function markDailyQuestionSolved(progress, questionId) {

    const solvedIds = ensureDailySolvedIds(progress);

    if (!solvedIds.includes(questionId)) {

        solvedIds.push(questionId);

    }

    return solvedIds;

}

// 今日の問題のうち、その日にまだ1度も正解していない問題のID一覧
// （その日に1度でも正解すれば、評価が普通や苦手であっても本日のタスクとしては完了扱いとなる）
function getDailyRemainingIds(progress) {

    const daily = progress.dailyChallenge;

    if (!daily || !daily.questionIds) {

        return [];

    }

    const solvedSet = new Set(ensureDailySolvedIds(progress));

    return daily.questionIds.filter(id => !solvedSet.has(id));

}

// 本日のタスク完了済み（1度以上正解）の問題数
function getDailySolvedCount(progress) {

    const daily = progress.dailyChallenge;

    if (!daily || !daily.questionIds) {

        return 0;

    }

    const solvedSet = new Set(ensureDailySolvedIds(progress));

    return daily.questionIds.filter(id => solvedSet.has(id)).length;

}

// 本日の学習で、すでに1問以上回答したか（ITパスポートまたは英語に着手済みか）
function hasDailyAttempted(progress) {

    const daily = progress.dailyChallenge;

    if (!daily) {

        return false;

    }

    const enabled = getDailyEnabledTasks(progress);

    if (enabled.it) {
        const solved = ensureDailySolvedIds(progress);
        const statusKeys = Object.keys(daily.dailyStatus || {});
        if (solved.length > 0 || statusKeys.length > 0) {
            return true;
        }
    }

    const en = daily.english;
    if (en) {
        if (enabled.englishIt && en.tracks && en.tracks.it) {
            if ((en.tracks.it.attemptedIds || []).length > 0 || (en.tracks.it.solvedIds || []).length > 0) {
                return true;
            }
        }
        if (enabled.englishDaily && en.tracks && en.tracks.daily) {
            if ((en.tracks.daily.attemptedIds || []).length > 0 || (en.tracks.daily.solvedIds || []).length > 0) {
                return true;
            }
        }
        if (enabled.englishChecklist && (en.checkedIds || []).length > 0) {
            return true;
        }
    }

    if (enabled.typing && hasDailyTypingAttempted(progress)) {
        return true;
    }

    return false;

}

// 本日の1周目（すべての問題への最低1回の回答）が終わっているか
function hasDailyFinishedFirstRound(progress) {

    const daily = progress.dailyChallenge;

    if (!daily || !daily.questionIds || daily.questionIds.length === 0) {

        return false;

    }

    const dailyStatus = daily.dailyStatus || {};
    const solvedSet = new Set(ensureDailySolvedIds(progress));

    return daily.questionIds.every(id =>
        (id in dailyStatus) || solvedSet.has(id)
    );

}

// 今日のITパスポート分がすべてタスク完了（全問1度以上正解）になっているか
function isDailyComplete(progress) {

    const daily = progress.dailyChallenge;

    if (!daily || !daily.questionIds || daily.questionIds.length === 0) {

        return false;

    }

    return getDailyRemainingIds(progress).length === 0;

}

// 今日の分が、カレンダー上で「クリア（◎）」と表示すべき状態かどうか。
// 有効（enabledTasks）に選択された項目すべてを完了していれば「◎」。
function isDailyCleared(progress) {

    const enabled = getDailyEnabledTasks(progress);

    if (enabled.it && !isDailyComplete(progress)) return false;
    if (enabled.englishIt && !isDailyEnglishTrackQuizComplete(progress, "it")) return false;
    if (enabled.englishDaily && !isDailyEnglishTrackQuizComplete(progress, "daily")) return false;
    if (enabled.englishChecklist && !isDailyEnglishChecklistComplete(progress)) return false;
    if (enabled.typing && !isDailyTypingComplete(progress)) return false;

    return Object.values(enabled).some(Boolean);

}

// 直近7日分の履歴（今日を含む）を、月曜始まりで並べて返す
function getWeeklyTable(progress) {

    const daily = progress.dailyChallenge;

    const history = daily ? daily.history : [];

    const today = todayDateString();

    const todayEntry = {

        date: today,

        dayOfWeek: new Date().getDay(),

        count: daily ? daily.questionIds.length : 0,

        cleared: isDailyCleared(progress),

        isToday: true

    };

    const combined = [...history, todayEntry];

    // 直近7日分だけを日付順に返す
    return combined.slice(-7);

}

// -------------------------------
// 月間カレンダー（毎日の学習）
// -------------------------------

// year, month は省略時は「今月」。month は1〜12。
// 各日について { day, date, count, cleared, isToday, hasData } の配列を、
// カレンダーの週構成（先頭・末尾の空白セルも含む）で返す。
function getMonthCalendarData(progress, year, month) {

    const now = new Date();

    const targetYear =
    typeof year === "number" ? year : now.getFullYear();

    const targetMonth =
    typeof month === "number" ? month : now.getMonth() + 1;

    const daily = progress.dailyChallenge;

    const history = daily ? daily.history : [];

    const today = todayDateString();

    const historyByDate = {};

    history.forEach(h => {

        historyByDate[h.date] = h;

    });

    if (daily && daily.date === today) {

        historyByDate[today] = {

            date: today,

            count: daily.questionIds.length,

            cleared: isDailyCleared(progress),

            attempted: hasDailyAttempted(progress)

        };

    }

    const firstDay =
    new Date(targetYear, targetMonth - 1, 1);

    const daysInMonth =
    new Date(targetYear, targetMonth, 0).getDate();

    const startWeekday =
    firstDay.getDay();

    const cells = [];

    // 月初の曜日調整用の空白セル
    for (let i = 0; i < startWeekday; i++) {

        cells.push(null);

    }

    for (let d = 1; d <= daysInMonth; d++) {

        const y = targetYear;
        const m = String(targetMonth).padStart(2, "0");
        const dd = String(d).padStart(2, "0");
        const dateStr = `${y}-${m}-${dd}`;

        const entry = historyByDate[dateStr];

        cells.push({

            day: d,

            date: dateStr,

            count: entry ? entry.count : 0,

            cleared: entry ? entry.cleared : false,

            attempted: entry ? (entry.attempted !== undefined ? entry.attempted : true) : false,

            hasData: !!entry,

            isToday: dateStr === today

        });

    }

    return {

        year: targetYear,

        month: targetMonth,

        cells: cells

    };

}

// -------------------------------
// 毎日の学習のリセット
// -------------------------------

// 「毎日の学習」に関する記録（今日の課題、履歴、カレンダー、英語タスクなど）
// だけをすべて初期状態に戻す。
// 通常学習・苦手問題・お気に入り・模擬試験など、他の学習記録には一切影響しない。
function resetDailyChallenge(progress) {

    const preservedCount =
    progress.dailyChallenge && progress.dailyChallenge.dailyQuestionCount
        ? progress.dailyChallenge.dailyQuestionCount
        : DAILY_DEFAULT_TOTAL;

    const oldEn = progress.dailyChallenge && progress.dailyChallenge.english;
    const preservedCounts = {};
    DAILY_ENGLISH_TRACK_KEYS.forEach(trackKey => {
        const tr = oldEn && oldEn.tracks && oldEn.tracks[trackKey];
        const count = tr && typeof tr.questionCount === "number"
            ? tr.questionCount
            : (oldEn && typeof oldEn.questionCount === "number" ? oldEn.questionCount : DAILY_ENGLISH_DEFAULT_COUNT);
        preservedCounts[trackKey] = Math.max(DAILY_ENGLISH_MIN_COUNT, Math.min(DAILY_ENGLISH_MAX_COUNT, count));
    });

    const preservedChecklist =
    oldEn && Array.isArray(oldEn.checklistItems)
        ? oldEn.checklistItems.map(item => ({ id: item.id, label: item.label }))
        : DEFAULT_ENGLISH_CHECKLIST_ITEMS.map(item => ({ id: item.id, label: item.label }));

    const oldTp = progress.dailyChallenge && progress.dailyChallenge.typing;
    const preservedTypingCount =
    oldTp && typeof oldTp.questionCount === "number" && oldTp.questionCount >= DAILY_TYPING_MIN_COUNT && oldTp.questionCount <= DAILY_TYPING_MAX_COUNT
        ? oldTp.questionCount
        : DAILY_TYPING_DEFAULT_COUNT;

    progress.dailyChallenge =
    defaultProgress().dailyChallenge;

    progress.dailyChallenge.dailyQuestionCount = preservedCount;
    DAILY_ENGLISH_TRACK_KEYS.forEach(trackKey => {
        progress.dailyChallenge.english.tracks[trackKey].questionCount = preservedCounts[trackKey];
    });
    progress.dailyChallenge.english.checklistItems = preservedChecklist;
    progress.dailyChallenge.typing.questionCount = preservedTypingCount;
    progress.dailyChallenge.enabledTasks = getDailyEnabledTasks(progress);

    saveProgress(progress);

    return progress;

}

// ===============================
// 毎日の英語タスク（Daily English）
// ===============================

const DAILY_ENGLISH_DEFAULT_COUNT = 5;
const DAILY_ENGLISH_MIN_COUNT = 1;
const DAILY_ENGLISH_MAX_COUNT = 20;
const DAILY_ENGLISH_TRACK_KEYS = ["it", "daily"];

const DEFAULT_ENGLISH_CHECKLIST_ITEMS = [
    { id: "chk_listen", label: "英語音声を聴く・発音する（5分）" },
    { id: "chk_output", label: "英語で話す・書く（AI英会話やメモなど 5分）" }
];

function getDefaultEnglishTrackState(questionCount) {

    const count = (typeof questionCount === "number" && questionCount >= DAILY_ENGLISH_MIN_COUNT && questionCount <= DAILY_ENGLISH_MAX_COUNT)
        ? questionCount
        : DAILY_ENGLISH_DEFAULT_COUNT;

    return {

        questionCount: count,
        questionIds: [],
        solvedIds: [],
        attemptedIds: [],
        usedPool: {}

    };

}

function getDefaultEnglishState() {

    return {

        date: null,
        tracks: {
            it: getDefaultEnglishTrackState(DAILY_ENGLISH_DEFAULT_COUNT),
            daily: getDefaultEnglishTrackState(DAILY_ENGLISH_DEFAULT_COUNT)
        },
        checklistItems: DEFAULT_ENGLISH_CHECKLIST_ITEMS.map(item => ({
            id: item.id,
            label: item.label
        })),
        checkedIds: []

    };

}

function getEnglishTrackCategories(trackKey, trackPool) {

    if (typeof ENGLISH_DAILY_TRACKS !== "undefined" && ENGLISH_DAILY_TRACKS[trackKey] && Array.isArray(ENGLISH_DAILY_TRACKS[trackKey].categories)) {
        return ENGLISH_DAILY_TRACKS[trackKey].categories;
    }

    if (Array.isArray(trackPool) && trackPool.length > 0) {
        return [...new Set(trackPool.map(q => q.category))];
    }

    return trackKey === "it"
        ? ["IT略語×英単語", "IT現場フレーズ"]
        : ["日常・仕事会話フレーズ", "日常英会話・基本表現"];

}

function getEnglishTrackPool(englishPool, trackKey) {

    const pool = Array.isArray(englishPool)
        ? englishPool
        : (typeof englishDailyQuestions !== "undefined" ? englishDailyQuestions : []);

    return pool.filter(q => {
        if (q.track) return q.track === trackKey;
        const cats = getEnglishTrackCategories(trackKey);
        return cats.includes(q.category);
    });

}

// トラック内のジャンルに問題数をバランスよく配分する
function splitEnglishCountAcrossCategories(total, categories) {

    const cats = categories && categories.length > 0
        ? categories
        : ["IT略語×英単語", "IT現場フレーズ"];

    const base = Math.floor(total / cats.length);
    const remainder = total - base * cats.length;
    const counts = {};

    cats.forEach((cat, idx) => {

        counts[cat] = base + (idx < remainder ? 1 : 0);

    });

    return counts;

}

function pickEnglishQuestionsBalanced(totalCount, usedPool, englishPool, categoriesOverride) {

    if (!Array.isArray(englishPool) || englishPool.length === 0) {

        return [];

    }

    const categories = Array.isArray(categoriesOverride) && categoriesOverride.length > 0
        ? categoriesOverride
        : [...new Set(englishPool.map(q => q.category))];

    const counts = splitEnglishCountAcrossCategories(totalCount, categories);
    const pickedIds = [];
    const pickedSet = new Set();

    categories.forEach(cat => {

        const need = counts[cat] || 0;
        if (need <= 0) return;

        if (!Array.isArray(usedPool[cat])) {
            usedPool[cat] = [];
        }

        const catQuestions = englishPool.filter(q => q.category === cat);
        const unused = catQuestions.filter(q => !usedPool[cat].includes(q.id));

        let chosen = [];

        if (unused.length >= need) {

            chosen = [...unused].sort(() => Math.random() - 0.5).slice(0, need);

        } else {

            const firstPart = [...unused].sort(() => Math.random() - 0.5);
            const firstSet = new Set(firstPart.map(q => q.id));
            const rest = catQuestions
                .filter(q => !firstSet.has(q.id))
                .sort(() => Math.random() - 0.5);

            chosen = [...firstPart, ...rest].slice(0, need);
            usedPool[cat] = [];

        }

        chosen.forEach(q => {

            if (!pickedSet.has(q.id)) {
                pickedIds.push(q.id);
                pickedSet.add(q.id);
                if (!usedPool[cat].includes(q.id)) {
                    usedPool[cat].push(q.id);
                }
            }

        });

    });

    // 万一不足があればトラック全体から補充
    if (pickedIds.length < totalCount) {

        const restAll = englishPool
            .filter(q => !pickedSet.has(q.id))
            .sort(() => Math.random() - 0.5);

        restAll.slice(0, totalCount - pickedIds.length).forEach(q => {
            pickedIds.push(q.id);
            pickedSet.add(q.id);
        });

    }

    return pickedIds.sort(() => Math.random() - 0.5);

}

function getEnglishTrackState(progress, trackKey) {

    const en = progress && progress.dailyChallenge && progress.dailyChallenge.english;
    if (!en || !en.tracks || typeof en.tracks !== "object") return null;

    return en.tracks[trackKey] || null;

}

// 本日の英語タスク状態を安全に初期化・マイグレーション・日付更新する
function ensureDailyEnglish(progress, englishPool) {

    if (!progress.dailyChallenge) {

        progress.dailyChallenge = defaultProgress().dailyChallenge;

    }

    let changed = false;

    if (!progress.dailyChallenge.english || typeof progress.dailyChallenge.english !== "object") {

        progress.dailyChallenge.english = getDefaultEnglishState();
        changed = true;

    }

    const en = progress.dailyChallenge.english;
    const pool = Array.isArray(englishPool)
        ? englishPool
        : (typeof englishDailyQuestions !== "undefined" ? englishDailyQuestions : []);
    const today = todayDateString();

    // 旧構造（tracks未導入）からのマイグレーション
    if (!en.tracks || typeof en.tracks !== "object") {

        const legacyCount = (typeof en.questionCount === "number" && en.questionCount >= DAILY_ENGLISH_MIN_COUNT && en.questionCount <= DAILY_ENGLISH_MAX_COUNT)
            ? en.questionCount
            : DAILY_ENGLISH_DEFAULT_COUNT;

        en.tracks = {
            it: getDefaultEnglishTrackState(legacyCount),
            daily: getDefaultEnglishTrackState(legacyCount)
        };

        const poolMap = {};
        pool.forEach(q => {
            poolMap[q.id] = q;
        });

        const resolveTrack = (qId) => {
            const q = poolMap[qId];
            if (q && q.track) return q.track;
            if (q && getEnglishTrackCategories("daily").includes(q.category)) return "daily";
            return "it";
        };

        if (en.date === today) {
            if (Array.isArray(en.solvedIds)) {
                en.solvedIds.forEach(id => {
                    const trKey = resolveTrack(id);
                    if (!en.tracks[trKey].solvedIds.includes(id)) {
                        en.tracks[trKey].solvedIds.push(id);
                    }
                });
            }
            if (Array.isArray(en.attemptedIds)) {
                en.attemptedIds.forEach(id => {
                    const trKey = resolveTrack(id);
                    if (!en.tracks[trKey].attemptedIds.includes(id)) {
                        en.tracks[trKey].attemptedIds.push(id);
                    }
                });
            }
        }

        if (en.usedPool && typeof en.usedPool === "object") {
            Object.keys(en.usedPool).forEach(cat => {
                const trKey = getEnglishTrackCategories("daily").includes(cat) ? "daily" : "it";
                if (Array.isArray(en.usedPool[cat])) {
                    en.tracks[trKey].usedPool[cat] = [...en.usedPool[cat]];
                }
            });
        }

        delete en.questionCount;
        delete en.questionIds;
        delete en.solvedIds;
        delete en.attemptedIds;
        delete en.usedPool;
        changed = true;

    } else {
        // 念のため不要な旧プロパティが残っていれば削除
        ["questionCount", "questionIds", "solvedIds", "attemptedIds", "usedPool"].forEach(legacyKey => {
            if (legacyKey in en) {
                delete en[legacyKey];
                changed = true;
            }
        });
    }

    if (!Array.isArray(en.checklistItems)) {

        en.checklistItems = DEFAULT_ENGLISH_CHECKLIST_ITEMS.map(item => ({
            id: item.id,
            label: item.label
        }));
        changed = true;

    }

    if (!Array.isArray(en.checkedIds)) {

        en.checkedIds = [];
        changed = true;

    }

    // 存在しないチェック項目IDを掃除
    const validChkSet = new Set(en.checklistItems.map(item => item.id));
    const prevChkLen = en.checkedIds.length;
    en.checkedIds = en.checkedIds.filter(id => validChkSet.has(id));
    if (en.checkedIds.length !== prevChkLen) changed = true;

    const isNewDay = en.date !== today;
    if (isNewDay) {
        en.date = today;
        en.checkedIds = [];
        changed = true;
    }

    DAILY_ENGLISH_TRACK_KEYS.forEach(trackKey => {

        if (!en.tracks[trackKey] || typeof en.tracks[trackKey] !== "object") {
            en.tracks[trackKey] = getDefaultEnglishTrackState(DAILY_ENGLISH_DEFAULT_COUNT);
            changed = true;
        }

        const tr = en.tracks[trackKey];

        if (typeof tr.questionCount !== "number" || tr.questionCount < DAILY_ENGLISH_MIN_COUNT || tr.questionCount > DAILY_ENGLISH_MAX_COUNT) {
            tr.questionCount = DAILY_ENGLISH_DEFAULT_COUNT;
            changed = true;
        }

        if (!Array.isArray(tr.questionIds)) {
            tr.questionIds = [];
            changed = true;
        }

        if (!Array.isArray(tr.solvedIds)) {
            tr.solvedIds = [];
            changed = true;
        }

        if (!Array.isArray(tr.attemptedIds)) {
            tr.attemptedIds = [];
            changed = true;
        }

        if (!tr.usedPool || typeof tr.usedPool !== "object") {
            tr.usedPool = {};
            changed = true;
        }

        const trackPool = getEnglishTrackPool(pool, trackKey);
        const trackCategories = getEnglishTrackCategories(trackKey, trackPool);
        const validTrackIdSet = new Set(trackPool.map(q => q.id));

        if (validTrackIdSet.size > 0) {
            const prevLen = tr.questionIds.length;
            tr.questionIds = tr.questionIds.filter(id => validTrackIdSet.has(id));
            tr.solvedIds = tr.solvedIds.filter(id => validTrackIdSet.has(id));
            tr.attemptedIds = tr.attemptedIds.filter(id => validTrackIdSet.has(id));
            if (tr.questionIds.length !== prevLen) changed = true;
        }

        if (isNewDay) {
            tr.solvedIds = [];
            tr.attemptedIds = [];
            tr.questionIds = trackPool.length > 0
                ? pickEnglishQuestionsBalanced(tr.questionCount, tr.usedPool, trackPool, trackCategories)
                : [];
            changed = true;
        } else if (trackPool.length > 0) {
            const isEmpty = tr.questionIds.length === 0;
            const countMismatch = tr.questionIds.length !== tr.questionCount;
            const nothingAnsweredYet = tr.attemptedIds.length === 0 && tr.solvedIds.length === 0;

            if (isEmpty || (countMismatch && nothingAnsweredYet)) {
                tr.questionIds = pickEnglishQuestionsBalanced(tr.questionCount, tr.usedPool, trackPool, trackCategories);
                changed = true;
            }
        }

    });

    if (changed) {

        saveProgress(progress);

    }

    return progress;

}

function setDailyEnglishQuestionCount(progress, trackKey, count, englishPool) {

    ensureDailyEnglish(progress, englishPool);

    const parsed = parseInt(count, 10);
    if (isNaN(parsed)) return progress;

    const tr = getEnglishTrackState(progress, trackKey);
    if (!tr) return progress;

    const clamped = Math.max(DAILY_ENGLISH_MIN_COUNT, Math.min(DAILY_ENGLISH_MAX_COUNT, parsed));
    tr.questionCount = clamped;

    const trackPool = getEnglishTrackPool(englishPool, trackKey);
    const trackCategories = getEnglishTrackCategories(trackKey, trackPool);

    if (trackPool.length > 0) {

        if (tr.attemptedIds.length === 0 && tr.solvedIds.length === 0) {

            tr.questionIds = pickEnglishQuestionsBalanced(tr.questionCount, tr.usedPool, trackPool, trackCategories);

        } else if (tr.questionIds.length < tr.questionCount) {

            const shortage = tr.questionCount - tr.questionIds.length;
            const excludeSet = new Set(tr.questionIds);
            const candidates = trackPool
                .filter(q => !excludeSet.has(q.id))
                .sort(() => Math.random() - 0.5);
            candidates.slice(0, shortage).forEach(q => {
                tr.questionIds.push(q.id);
            });

        } else if (tr.questionIds.length > tr.questionCount) {

            const solvedSet = new Set(tr.solvedIds || []);
            const attemptedSet = new Set(tr.attemptedIds || []);
            const prioritized = [
                ...tr.questionIds.filter(id => solvedSet.has(id)),
                ...tr.questionIds.filter(id => !solvedSet.has(id) && attemptedSet.has(id)),
                ...tr.questionIds.filter(id => !solvedSet.has(id) && !attemptedSet.has(id))
            ];
            tr.questionIds = prioritized.slice(0, tr.questionCount);
            const keptSet = new Set(tr.questionIds);
            tr.solvedIds = (tr.solvedIds || []).filter(id => keptSet.has(id));
            tr.attemptedIds = (tr.attemptedIds || []).filter(id => keptSet.has(id));

        }

    }

    saveProgress(progress);

    return progress;

}

function markDailyEnglishAttempt(progress, trackKey, questionId, isCorrect) {

    ensureDailyEnglish(progress);
    const tr = getEnglishTrackState(progress, trackKey);
    if (!tr) return progress;

    if (!tr.attemptedIds.includes(questionId)) {

        tr.attemptedIds.push(questionId);

    }

    if (isCorrect && !tr.solvedIds.includes(questionId)) {

        tr.solvedIds.push(questionId);

    }

    progress.lastStudy = new Date().toISOString();
    saveProgress(progress);

    return progress;

}

function resetDailyEnglishQuizProgress(progress, trackKey) {

    ensureDailyEnglish(progress);
    const tr = getEnglishTrackState(progress, trackKey);
    if (!tr) return progress;

    tr.solvedIds = [];
    tr.attemptedIds = [];
    saveProgress(progress);

    return progress;

}

function getDailyEnglishRemainingIds(progress, trackKey) {

    const tr = getEnglishTrackState(progress, trackKey);
    if (!tr || !Array.isArray(tr.questionIds)) return [];

    const solvedSet = new Set(Array.isArray(tr.solvedIds) ? tr.solvedIds : []);
    return tr.questionIds.filter(id => !solvedSet.has(id));

}

function getDailyEnglishSolvedCount(progress, trackKey) {

    const tr = getEnglishTrackState(progress, trackKey);
    if (!tr || !Array.isArray(tr.questionIds)) return 0;

    const solvedSet = new Set(Array.isArray(tr.solvedIds) ? tr.solvedIds : []);
    return tr.questionIds.filter(id => solvedSet.has(id)).length;

}

function isDailyEnglishTrackQuizComplete(progress, trackKey) {

    const tr = getEnglishTrackState(progress, trackKey);
    if (!tr || !Array.isArray(tr.questionIds) || tr.questionIds.length === 0) {

        return false;

    }

    return getDailyEnglishRemainingIds(progress, trackKey).length === 0;

}

function isDailyEnglishQuizComplete(progress) {

    return DAILY_ENGLISH_TRACK_KEYS.every(trackKey =>
        isDailyEnglishTrackQuizComplete(progress, trackKey)
    );

}

function isDailyEnglishChecklistComplete(progress) {

    const en = progress && progress.dailyChallenge && progress.dailyChallenge.english;
    if (!en || !Array.isArray(en.checklistItems)) {

        return false;

    }

    const checkedSet = new Set(Array.isArray(en.checkedIds) ? en.checkedIds : []);
    return en.checklistItems.every(item => checkedSet.has(item.id));

}

function isDailyEnglishComplete(progress) {

    return isDailyEnglishQuizComplete(progress) && isDailyEnglishChecklistComplete(progress);

}

function hasDailyEnglishAttempted(progress) {

    const en = progress && progress.dailyChallenge && progress.dailyChallenge.english;
    if (!en) return false;

    const checked = Array.isArray(en.checkedIds) ? en.checkedIds.length : 0;
    if (checked > 0) return true;

    return DAILY_ENGLISH_TRACK_KEYS.some(trackKey => {
        const tr = en.tracks && en.tracks[trackKey];
        if (!tr) return false;
        const attempted = Array.isArray(tr.attemptedIds) ? tr.attemptedIds.length : 0;
        const solved = Array.isArray(tr.solvedIds) ? tr.solvedIds.length : 0;
        return attempted > 0 || solved > 0;
    });

}

function toggleDailyEnglishChecklistItem(progress, itemId) {

    ensureDailyEnglish(progress);
    const en = progress.dailyChallenge.english;

    if (en.checkedIds.includes(itemId)) {

        en.checkedIds = en.checkedIds.filter(id => id !== itemId);

    } else {

        en.checkedIds.push(itemId);

    }

    progress.lastStudy = new Date().toISOString();
    saveProgress(progress);

    return progress;

}

function addDailyEnglishChecklistItem(progress, label) {

    ensureDailyEnglish(progress);
    const trimmed = String(label || "").trim();
    if (!trimmed) return progress;

    const en = progress.dailyChallenge.english;
    const newId = "chk_" + Date.now() + "_" + Math.floor(Math.random() * 1000);

    en.checklistItems.push({
        id: newId,
        label: trimmed
    });

    saveProgress(progress);

    return progress;

}

function removeDailyEnglishChecklistItem(progress, itemId) {

    ensureDailyEnglish(progress);
    const en = progress.dailyChallenge.english;

    en.checklistItems = en.checklistItems.filter(item => item.id !== itemId);
    en.checkedIds = en.checkedIds.filter(id => id !== itemId);

    saveProgress(progress);

    return progress;

}

// ===============================
// ゲーム統計（コンボ・タイムアタック・サバイバル）
// ===============================

function ensureGameStats(progress) {

    if (!progress.gameStats || typeof progress.gameStats !== "object") {

        progress.gameStats = {
            bestCombo: 0,
            timeAttackBestScore: 0,
            timeAttackBestCount: 0,
            survivalBestCount: 0,
            typingBestWpm: 0
        };

    }

    if (typeof progress.gameStats.bestCombo !== "number") progress.gameStats.bestCombo = 0;
    if (typeof progress.gameStats.timeAttackBestScore !== "number") progress.gameStats.timeAttackBestScore = 0;
    if (typeof progress.gameStats.timeAttackBestCount !== "number") progress.gameStats.timeAttackBestCount = 0;
    if (typeof progress.gameStats.survivalBestCount !== "number") progress.gameStats.survivalBestCount = 0;
    if (typeof progress.gameStats.typingBestWpm !== "number") progress.gameStats.typingBestWpm = 0;

    return progress.gameStats;

}

function updateBestCombo(progress, combo) {

    const stats = ensureGameStats(progress);

    if (combo > stats.bestCombo) {

        stats.bestCombo = combo;
        saveProgress(progress);
        return true;

    }

    return false;

}

function updateTimeAttackRecord(progress, score, correctCount) {

    const stats = ensureGameStats(progress);
    let updated = false;

    if (score > stats.timeAttackBestScore) {
        stats.timeAttackBestScore = score;
        updated = true;
    }

    if (correctCount > stats.timeAttackBestCount) {
        stats.timeAttackBestCount = correctCount;
        updated = true;
    }

    if (updated) {
        saveProgress(progress);
    }

    return updated;

}

function updateSurvivalRecord(progress, clearedCount) {

    const stats = ensureGameStats(progress);

    if (clearedCount > stats.survivalBestCount) {

        stats.survivalBestCount = clearedCount;
        saveProgress(progress);
        return true;

    }

    return false;

}

function updateTypingBestWpm(progress, wpm) {

    const stats = ensureGameStats(progress);

    if (typeof wpm === "number" && wpm > stats.typingBestWpm) {

        stats.typingBestWpm = wpm;
        saveProgress(progress);
        return true;

    }

    return false;

}

// ===============================
// 毎日のタイピング練習（Daily Typing）
// ===============================

const DAILY_TYPING_DEFAULT_COUNT = 10;
const DAILY_TYPING_MIN_COUNT = 1;
const DAILY_TYPING_MAX_COUNT = 30;

function getDefaultTypingState() {

    return {

        date: null,
        questionCount: DAILY_TYPING_DEFAULT_COUNT,
        questionIds: [],
        solvedIds: [],
        usedPool: {},
        bestWpmToday: 0,
        bestAccuracyToday: 0

    };

}

function pickTypingQuestionsBalanced(totalCount, usedPool, typingPool) {

    if (!Array.isArray(typingPool) || typingPool.length === 0) {

        return [];

    }

    const categories = typeof TYPING_DAILY_CATEGORIES !== "undefined"
        ? TYPING_DAILY_CATEGORIES
        : [...new Set(typingPool.map(q => q.category))];

    return pickEnglishQuestionsBalanced(totalCount, usedPool, typingPool, categories);

}

function ensureDailyTyping(progress, typingPool) {

    if (!progress.dailyChallenge) {

        progress.dailyChallenge = defaultProgress().dailyChallenge;

    }

    let changed = false;

    if (!progress.dailyChallenge.typing || typeof progress.dailyChallenge.typing !== "object") {

        progress.dailyChallenge.typing = getDefaultTypingState();
        changed = true;

    }

    const tp = progress.dailyChallenge.typing;

    if (typeof tp.questionCount !== "number" || tp.questionCount < DAILY_TYPING_MIN_COUNT || tp.questionCount > DAILY_TYPING_MAX_COUNT) {

        tp.questionCount = DAILY_TYPING_DEFAULT_COUNT;
        changed = true;

    }

    if (!Array.isArray(tp.questionIds)) {

        tp.questionIds = [];
        changed = true;

    }

    if (!Array.isArray(tp.solvedIds)) {

        tp.solvedIds = [];
        changed = true;

    }

    if (!tp.usedPool || typeof tp.usedPool !== "object") {

        tp.usedPool = {};
        changed = true;

    }

    if (typeof tp.bestWpmToday !== "number") {

        tp.bestWpmToday = 0;
        changed = true;

    }

    if (typeof tp.bestAccuracyToday !== "number") {

        tp.bestAccuracyToday = 0;
        changed = true;

    }

    const pool = Array.isArray(typingPool)
        ? typingPool
        : (typeof typingDailyQuestions !== "undefined" ? typingDailyQuestions : []);

    const validTpIdSet = new Set(pool.map(q => q.id));

    if (validTpIdSet.size > 0) {

        const prevLen = tp.questionIds.length;
        tp.questionIds = tp.questionIds.filter(id => validTpIdSet.has(id));
        tp.solvedIds = tp.solvedIds.filter(id => validTpIdSet.has(id));
        if (tp.questionIds.length !== prevLen) changed = true;

    }

    const today = todayDateString();

    if (tp.date !== today) {

        tp.date = today;
        tp.solvedIds = [];
        tp.bestWpmToday = 0;
        tp.bestAccuracyToday = 0;
        tp.questionIds = pool.length > 0
            ? pickTypingQuestionsBalanced(tp.questionCount, tp.usedPool, pool)
            : [];
        changed = true;

    } else if (pool.length > 0) {

        const isEmpty = tp.questionIds.length === 0;
        const countMismatch = tp.questionIds.length !== tp.questionCount;
        const nothingSolvedYet = tp.solvedIds.length === 0;

        if (isEmpty || (countMismatch && nothingSolvedYet)) {

            tp.questionIds = pickTypingQuestionsBalanced(tp.questionCount, tp.usedPool, pool);
            changed = true;

        }

    }

    if (changed) {

        saveProgress(progress);

    }

    return progress;

}

function setDailyTypingQuestionCount(progress, count, typingPool) {

    ensureDailyTyping(progress, typingPool);

    const parsed = parseInt(count, 10);
    if (isNaN(parsed)) return progress;

    const clamped = Math.max(DAILY_TYPING_MIN_COUNT, Math.min(DAILY_TYPING_MAX_COUNT, parsed));
    const tp = progress.dailyChallenge.typing;

    tp.questionCount = clamped;

    const pool = Array.isArray(typingPool)
        ? typingPool
        : (typeof typingDailyQuestions !== "undefined" ? typingDailyQuestions : []);

    if (pool.length > 0) {

        if (tp.solvedIds.length === 0) {

            tp.questionIds = pickTypingQuestionsBalanced(tp.questionCount, tp.usedPool, pool);

        } else if (tp.questionIds.length < tp.questionCount) {

            const shortage = tp.questionCount - tp.questionIds.length;
            const excludeSet = new Set(tp.questionIds);
            const candidates = pool
                .filter(q => !excludeSet.has(q.id))
                .sort(() => Math.random() - 0.5);
            candidates.slice(0, shortage).forEach(q => {
                tp.questionIds.push(q.id);
            });

        } else if (tp.questionIds.length > tp.questionCount) {

            const solvedSet = new Set(tp.solvedIds || []);
            const prioritized = [
                ...tp.questionIds.filter(id => solvedSet.has(id)),
                ...tp.questionIds.filter(id => !solvedSet.has(id))
            ];
            tp.questionIds = prioritized.slice(0, tp.questionCount);
            const keptSet = new Set(tp.questionIds);
            tp.solvedIds = (tp.solvedIds || []).filter(id => keptSet.has(id));

        }

    }

    saveProgress(progress);

    return progress;

}

function markDailyTypingSolved(progress, questionId) {

    ensureDailyTyping(progress);
    const tp = progress.dailyChallenge.typing;

    if (!tp.solvedIds.includes(questionId)) {

        tp.solvedIds.push(questionId);

    }

    progress.lastStudy = new Date().toISOString();
    saveProgress(progress);

    return progress;

}

function recordDailyTypingSessionStats(progress, wpm, accuracy) {

    ensureDailyTyping(progress);
    const tp = progress.dailyChallenge.typing;
    const stats = ensureGameStats(progress);

    let isNewBestWpm = false;

    if (typeof wpm === "number" && wpm > tp.bestWpmToday) {
        tp.bestWpmToday = wpm;
    }

    if (typeof accuracy === "number" && accuracy > tp.bestAccuracyToday) {
        tp.bestAccuracyToday = accuracy;
    }

    if (typeof wpm === "number" && wpm > stats.typingBestWpm) {
        stats.typingBestWpm = wpm;
        isNewBestWpm = true;
    }

    saveProgress(progress);

    return isNewBestWpm;

}

function resetDailyTypingProgress(progress) {

    ensureDailyTyping(progress);
    const tp = progress.dailyChallenge.typing;

    tp.solvedIds = [];
    saveProgress(progress);

    return progress;

}

function getDailyTypingRemainingIds(progress) {

    const tp = progress && progress.dailyChallenge && progress.dailyChallenge.typing;
    if (!tp || !Array.isArray(tp.questionIds)) return [];

    const solvedSet = new Set(Array.isArray(tp.solvedIds) ? tp.solvedIds : []);
    return tp.questionIds.filter(id => !solvedSet.has(id));

}

function isDailyTypingComplete(progress) {

    const tp = progress && progress.dailyChallenge && progress.dailyChallenge.typing;
    if (!tp || !Array.isArray(tp.questionIds) || tp.questionIds.length === 0) {

        return false;

    }

    return getDailyTypingRemainingIds(progress).length === 0;

}

function hasDailyTypingAttempted(progress) {

    const tp = progress && progress.dailyChallenge && progress.dailyChallenge.typing;
    if (!tp) return false;

    return Array.isArray(tp.solvedIds) && tp.solvedIds.length > 0;

}

// ===============================
// 間隔反復（1→2→4→7→14日目ルール）
// ===============================

const SRS_STEP_OFFSETS = [1, 2, 3, 7];

function addDaysToDateString(dateStr, days) {

    const base = new Date(dateStr + "T00:00:00");
    base.setDate(base.getDate() + days);

    const y = base.getFullYear();
    const m = String(base.getMonth() + 1).padStart(2, "0");
    const d = String(base.getDate()).padStart(2, "0");

    return `${y}-${m}-${d}`;

}

function updateSpacedRepetition(progress, questionId, isCorrect, level) {

    if (!progress.spacedRepetition || typeof progress.spacedRepetition !== "object") {

        progress.spacedRepetition = {};

    }

    const today = todayDateString();
    const key = String(questionId);
    const currentEntry = progress.spacedRepetition[key];

    if (!isCorrect || level === "bad") {

        progress.spacedRepetition[key] = {
            step: 0,
            nextDate: addDaysToDateString(today, SRS_STEP_OFFSETS[0]),
            lastReviewDate: today
        };

    } else {

        const prevStep = currentEntry && typeof currentEntry.step === "number"
            ? currentEntry.step
            : -1;
        const nextStep = Math.min(prevStep + 1, SRS_STEP_OFFSETS.length - 1);
        const offsetDays = SRS_STEP_OFFSETS[nextStep];

        progress.spacedRepetition[key] = {
            step: nextStep,
            nextDate: addDaysToDateString(today, offsetDays),
            lastReviewDate: today
        };

    }

    saveProgress(progress);

    return progress.spacedRepetition[key];

}

function getDueSpacedRepetitionIds(progress, allQuestions) {

    if (!progress || !progress.spacedRepetition || typeof progress.spacedRepetition !== "object") {

        return [];

    }

    const today = todayDateString();
    const validIdSet = Array.isArray(allQuestions)
        ? new Set(allQuestions.map(q => q.id))
        : null;

    const dueIds = [];

    Object.keys(progress.spacedRepetition).forEach(key => {

        const qId = Number(key);
        const entry = progress.spacedRepetition[key];

        if (!entry || !entry.nextDate) return;
        if (validIdSet && !validIdSet.has(qId)) return;

        if (entry.nextDate <= today) {
            dueIds.push(qId);
        }

    });

    return dueIds;

}

// -------------------------------
// 学習状況のみをリセット
// （毎日の学習・英語・タイピング・カレンダーは維持）
// -------------------------------

function resetStudyStatus(progress) {

    const fresh = defaultProgress();

    progress.current = 0;
    progress.correct = 0;
    progress.totalAnswered = 0;
    progress.weakQuestions = [];
    progress.favoriteQuestions = [];
    progress.understanding = {};
    progress.spacedRepetition = {};
    progress.studyHistory = [];
    progress.lastStudy = null;
    progress.examHistory = [];
    progress.gameStats = fresh.gameStats;

    saveProgress(progress);

    return progress;

}

// ===============================
// 毎日のタスクに含める項目の選択設定
// ===============================

const DAILY_TASK_DEFINITIONS = [
    { key: "it", label: "ITパスポート（本日の問題）" },
    { key: "englishIt", label: "情報・IT英語ミニ課題" },
    { key: "englishDaily", label: "日常英語ミニ課題" },
    { key: "englishChecklist", label: "外部学習チェックリスト" },
    { key: "typing", label: "タイピング練習" }
];

function getDefaultEnabledTasks() {
    return {
        it: true,
        englishIt: true,
        englishDaily: true,
        englishChecklist: true,
        typing: true
    };
}

function getDailyEnabledTasks(progress) {

    const raw = progress && progress.dailyChallenge && progress.dailyChallenge.enabledTasks;
    const defaults = getDefaultEnabledTasks();

    if (!raw || typeof raw !== "object") {
        return defaults;
    }

    const result = {};
    DAILY_TASK_DEFINITIONS.forEach(def => {
        result[def.key] = raw[def.key] !== undefined ? Boolean(raw[def.key]) : true;
    });

    if (!Object.values(result).some(Boolean)) {
        result.it = true;
    }

    return result;

}

function toggleDailyEnabledTask(progress, taskKey, checked) {

    if (!progress.dailyChallenge) {
        progress.dailyChallenge = defaultProgress().dailyChallenge;
    }

    const current = getDailyEnabledTasks(progress);
    const nextValue = Boolean(checked);

    if (!nextValue) {
        const activeCount = Object.values(current).filter(Boolean).length;
        if (activeCount <= 1 && current[taskKey]) {
            return { ok: false, enabled: current };
        }
    }

    current[taskKey] = nextValue;
    progress.dailyChallenge.enabledTasks = current;
    saveProgress(progress);

    return { ok: true, enabled: current };

}

function getPendingDailyTaskLabels(progress) {

    const enabled = getDailyEnabledTasks(progress);
    const pending = [];

    if (enabled.it && !isDailyComplete(progress)) pending.push("ITパスポート");
    if (enabled.englishIt && !isDailyEnglishTrackQuizComplete(progress, "it")) pending.push("情報・IT英語");
    if (enabled.englishDaily && !isDailyEnglishTrackQuizComplete(progress, "daily")) pending.push("日常英語");
    if (enabled.englishChecklist && !isDailyEnglishChecklistComplete(progress)) pending.push("外部学習チェックリスト");
    if (enabled.typing && !isDailyTypingComplete(progress)) pending.push("タイピング練習");

    return pending;

}
