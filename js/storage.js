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

        studyHistory: [],

        lastStudy: null,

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

            appearanceLog: {}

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

        // 存在しない問題IDを除去した結果、設定問題数より少なくなっている場合は不足分を補充する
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
        // その日に全問1度でも正解したか（solvedIdsに含まれるか）で判定する。
        const cleared =
        daily.questionIds.every(id => solvedSet.has(id));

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

// 本日の学習で、すでに1問以上回答したか（まだ一切手をつけていないかの判定）
function hasDailyAttempted(progress) {

    const daily = progress.dailyChallenge;

    if (!daily) {

        return false;

    }

    const solved = ensureDailySolvedIds(progress);
    const statusKeys = Object.keys(daily.dailyStatus || {});

    return solved.length > 0 || statusKeys.length > 0;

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

// 今日の分がすべてタスク完了（全問1度以上正解）になっているか
function isDailyComplete(progress) {

    return getDailyRemainingIds(progress).length === 0;

}

// 今日の分が、カレンダー上で「クリア（◎）」と表示すべき状態かどうか。
// 本日の全問が1度以上正解（タスク完了）していれば「◎」。
function isDailyCleared(progress) {

    const daily = progress.dailyChallenge;

    if (!daily || !daily.questionIds || daily.questionIds.length === 0) {

        return false;

    }

    const solvedSet = new Set(ensureDailySolvedIds(progress));

    return daily.questionIds.every(id => solvedSet.has(id));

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

// 「毎日の学習」に関する記録（今日の課題、履歴、カレンダー、出題プール、
// 3日間テストなど）だけをすべて初期状態に戻す。
// 通常学習・苦手問題・お気に入り・模擬試験など、他の学習記録には一切影響しない。
function resetDailyChallenge(progress) {

    const preservedCount =
    progress.dailyChallenge && progress.dailyChallenge.dailyQuestionCount
        ? progress.dailyChallenge.dailyQuestionCount
        : DAILY_DEFAULT_TOTAL;

    progress.dailyChallenge =
    defaultProgress().dailyChallenge;

    progress.dailyChallenge.dailyQuestionCount = preservedCount;

    saveProgress(progress);

    return progress;

}
