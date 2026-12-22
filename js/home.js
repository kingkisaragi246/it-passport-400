// ===============================
// Home
// ===============================

const progress = loadProgress();

// 「毎日の学習」の状態を、日付が変わっていれば更新する
if (typeof ensureDailyChallenge === "function" && typeof questions !== "undefined") {

    ensureDailyChallenge(progress, questions);

}

// 毎日の英語タスクの状態を、日付が変わっていれば更新する
if (typeof ensureDailyEnglish === "function") {

    ensureDailyEnglish(
        progress,
        typeof englishDailyQuestions !== "undefined" ? englishDailyQuestions : []
    );

}

// 毎日のタイピング練習の状態を、日付が変わっていれば更新する
if (typeof ensureDailyTyping === "function") {

    ensureDailyTyping(
        progress,
        typeof typingDailyQuestions !== "undefined" ? typingDailyQuestions : []
    );

}

// クラウド同期（設定されていれば、最新データが他端末にあった場合だけ再読み込み）
if (typeof syncOnLoad === "function") {

    syncOnLoad(() => location.reload());

}

// -------------------------------
// Buttons
// -------------------------------

const studyBtn =
document.getElementById("studyBtn");

const weakBtn =
document.getElementById("weakBtn");

const favoriteBtn =
document.getElementById("favoriteBtn");

const randomBtn =
document.getElementById("randomBtn");

// -------------------------------
// Study
// -------------------------------

if(studyBtn){

    studyBtn.onclick = ()=>{

        sessionStorage.setItem(
            "studyMode",
            "normal"
        );

        location.href =
        "pages/study.html";

    };

}

// -------------------------------
// Weak
// -------------------------------

if(weakBtn){

    weakBtn.onclick = ()=>{

        sessionStorage.setItem(
            "studyMode",
            "weak"
        );

        location.href =
        "pages/study.html";

    };

}

// -------------------------------
// Favorite
// -------------------------------

if(favoriteBtn){

    favoriteBtn.onclick = ()=>{

        sessionStorage.setItem(
            "studyMode",
            "favorite"
        );

        location.href =
        "pages/study.html";

    };

}

// -------------------------------
// Random
// -------------------------------

if(randomBtn){

    randomBtn.onclick = ()=>{

        sessionStorage.setItem(
            "studyMode",
            "random"
        );

        location.href =
        "pages/study.html";

    };

}

// -------------------------------
// Review（理解できた以外の復習）
// -------------------------------

const reviewBtn =
document.getElementById("reviewBtn");

if(reviewBtn){

    reviewBtn.onclick = ()=>{

        sessionStorage.setItem(
            "studyMode",
            "review"
        );

        location.href =
        "pages/study.html";

    };

}

// -------------------------------
// Spaced Repetition（間隔反復）
// -------------------------------

const srsBtn =
document.getElementById("srsBtn");

if(srsBtn){

    srsBtn.onclick = ()=>{

        sessionStorage.setItem(
            "studyMode",
            "srs"
        );

        location.href =
        "pages/study.html";

    };

}

// -------------------------------
// Mock Exam（模擬試験・問題数設定可）
// -------------------------------

const EXAM_COUNT_STORAGE_KEY = "itpassport400_exam_count";
const EXAM_SCOPE_STORAGE_KEY = "itpassport400_exam_scope";
const EXAM_SCOPE_LABELS = {
    all: "本番配分",
    "ストラテジ系": "ストラテジ系",
    "マネジメント系": "マネジメント系",
    "テクノロジ系": "テクノロジ系",
    calculation: "計算・数学問題",
    aiCloud: "AI・クラウド・最新動向",
    security: "セキュリティ重点"
};

const examCountInput = document.getElementById("examCountInput");
const examScopeSelect = document.getElementById("examScopeSelect");
const topExamBtn = document.getElementById("topExamBtn");
const topExamDesc = document.getElementById("topExamDesc");
const examBtn = document.getElementById("examBtn");

function getSavedExamCount() {
    try {
        const raw = parseInt(localStorage.getItem(EXAM_COUNT_STORAGE_KEY) || "100", 10);
        if (!isNaN(raw) && raw >= 10 && raw <= 100) return raw;
    } catch {
        // ignore
    }
    return 100;
}

function getSavedExamScope() {
    try {
        const raw = localStorage.getItem(EXAM_SCOPE_STORAGE_KEY) || "all";
        if (raw in EXAM_SCOPE_LABELS) return raw;
    } catch {
        // ignore
    }
    return "all";
}

function getExamPoolByScope(scope) {
    if (scope === "ストラテジ系" || scope === "マネジメント系" || scope === "テクノロジ系") {
        return questions.filter(q => q.category === scope);
    }
    if (scope === "calculation") {
        return typeof calculationQuestions !== "undefined"
            ? calculationQuestions
            : questions.filter(q => q.id >= 1201 && q.id <= 1299);
    }
    if (scope === "aiCloud") {
        const aiList = typeof aiCloudQuestions !== "undefined" ? aiCloudQuestions : [];
        const trendList = typeof latestTrendQuestions !== "undefined" ? latestTrendQuestions : [];
        const idSet = new Set([...aiList.map(q => q.id), ...trendList.map(q => q.id)]);
        return questions.filter(q => idSet.has(q.id) || q.subcategory === "AI・クラウド");
    }
    if (scope === "security") {
        return questions.filter(q => q.subcategory === "セキュリティ");
    }
    return questions;
}

function updateExamCountUI(count, scopeOverride) {
    const scope = scopeOverride || getSavedExamScope();
    const clamped = Math.max(10, Math.min(100, count));
    const poolSize = scope === "all" ? clamped : getExamPoolByScope(scope).length;
    const effectiveCount = scope === "all" ? clamped : Math.min(clamped, poolSize);
    const minutes = Math.max(10, Math.round(effectiveCount * 1.2));

    if (examCountInput) {
        examCountInput.value = clamped;
    }
    if (examScopeSelect) {
        examScopeSelect.value = scope;
    }
    if (topExamDesc) {
        const scopeLabel = EXAM_SCOPE_LABELS[scope] || "本番配分";
        topExamDesc.textContent = `${scopeLabel}（${effectiveCount}問・${minutes}分）`;
    }
}

function startMockExam() {
    const count = getSavedExamCount();
    const scope = getSavedExamScope();

    if (scope === "all") {
        const strategyNeed = Math.round(count * 0.35);
        const managementNeed = Math.round(count * 0.20);
        const technologyNeed = Math.max(1, count - strategyNeed - managementNeed);

        const strategyCount = getCategoryCount("ストラテジ系");
        const managementCount = getCategoryCount("マネジメント系");
        const technologyCount = getCategoryCount("テクノロジ系");

        if (strategyCount < strategyNeed || managementCount < managementNeed || technologyCount < technologyNeed) {
            alert(
                "模擬試験を実施するには、各分野に一定数以上の問題が必要です。\n" +
                `（ストラテジ系: ${strategyCount}/${strategyNeed}、マネジメント系: ${managementCount}/${managementNeed}、テクノロジ系: ${technologyCount}/${technologyNeed}）`
            );
            return;
        }
    } else {
        const pool = getExamPoolByScope(scope);
        if (pool.length === 0) {
            alert("選択した出題範囲の問題がありません。");
            return;
        }
    }

    sessionStorage.setItem("examQuestionCount", String(count));
    sessionStorage.setItem("examScope", scope);
    sessionStorage.setItem("studyMode", "exam");
    location.href = "pages/study.html";
}

if (examScopeSelect) {
    examScopeSelect.onchange = () => {
        const nextScope = examScopeSelect.value in EXAM_SCOPE_LABELS ? examScopeSelect.value : "all";
        try {
            localStorage.setItem(EXAM_SCOPE_STORAGE_KEY, nextScope);
        } catch {
            // ignore
        }
        updateExamCountUI(getSavedExamCount(), nextScope);
    };
}

if (examCountInput) {
    updateExamCountUI(getSavedExamCount(), getSavedExamScope());
    examCountInput.onchange = () => {
        const value = parseInt(examCountInput.value, 10);
        const clamped = !isNaN(value) ? Math.max(10, Math.min(100, value)) : 100;
        try {
            localStorage.setItem(EXAM_COUNT_STORAGE_KEY, String(clamped));
        } catch {
            // ignore
        }
        updateExamCountUI(clamped, getSavedExamScope());
    };
} else {
    updateExamCountUI(getSavedExamCount(), getSavedExamScope());
}

if (topExamBtn) {
    topExamBtn.onclick = startMockExam;
}

if (examBtn) {
    examBtn.onclick = startMockExam;
}

// -------------------------------
// Scenario-Only Practice（シナリオ問題だけ演習）
// -------------------------------

const scenarioBtn =
document.getElementById("scenarioBtn");

if(scenarioBtn){

    const scenarioCount =
    questions.filter(q => q.isScenario).length;

    if (scenarioCount === 0) {

        scenarioBtn.disabled = true;

    } else {

        scenarioBtn.querySelector("p").textContent =
        `「A社では〜」形式の応用問題（${scenarioCount}問）`;

        scenarioBtn.onclick = ()=>{

            sessionStorage.setItem(
                "studyMode",
                "scenario"
            );

            location.href =
            "pages/study.html";

        };

    }

}

// -------------------------------
// Game Modes（60秒タイムアタック / サバイバル）
// -------------------------------

const timeAttackBtn = document.getElementById("timeAttackBtn");
const timeAttackBestDesc = document.getElementById("timeAttackBestDesc");
const survivalBtn = document.getElementById("survivalBtn");
const survivalBestDesc = document.getElementById("survivalBestDesc");

if (timeAttackBtn) {
    const bestScore = progress.gameStats && progress.gameStats.timeAttackBestScore
        ? progress.gameStats.timeAttackBestScore
        : 0;
    if (timeAttackBestDesc && bestScore > 0) {
        timeAttackBestDesc.textContent = `60秒間で何問解けるか挑戦！（自己ベスト：${bestScore} pt）`;
    }
    timeAttackBtn.onclick = () => {
        sessionStorage.setItem("studyMode", "timeAttack");
        location.href = "pages/study.html";
    };
}

if (survivalBtn) {
    const bestCount = progress.gameStats && progress.gameStats.survivalBestCount
        ? progress.gameStats.survivalBestCount
        : 0;
    if (survivalBestDesc && bestCount > 0) {
        survivalBestDesc.textContent = `ライフ3（❤️❤️❤️）で限界まで挑戦！（自己ベスト：${bestCount} 問）`;
    }
    survivalBtn.onclick = () => {
        sessionStorage.setItem("studyMode", "survival");
        location.href = "pages/study.html";
    };
}

// -------------------------------
// Home Sound Toggle
// -------------------------------

const homeSoundToggleBtn = document.getElementById("homeSoundToggleBtn");

function updateHomeSoundToggleUI() {
    if (!homeSoundToggleBtn || typeof GameFX === "undefined") return;
    const muted = GameFX.isMuted();
    homeSoundToggleBtn.textContent = muted ? "🔇 効果音 OFF" : "🔊 効果音 ON";
    homeSoundToggleBtn.classList.toggle("muted", muted);
}

if (homeSoundToggleBtn && typeof GameFX !== "undefined") {
    updateHomeSoundToggleUI();
    homeSoundToggleBtn.onclick = () => {
        GameFX.toggleMute();
        updateHomeSoundToggleUI();
    };
}

// -------------------------------
// Category Study
// -------------------------------

const categoryButtons =
document.getElementById("categoryButtons");

if(categoryButtons){

    const categories = getCategoryList();

    categories.forEach(category=>{

        const total =
        getCategoryCount(category);

        const historyForCategory =
        progress.studyHistory.filter(h=>{

            const q = questions.find(x=>x.id===h.id);

            return q && q.category === category;

        });

        const answeredCount =
        historyForCategory.length;

        const correctCount =
        historyForCategory.filter(h=>h.correct).length;

        const rate =
        answeredCount === 0
        ? null
        : Math.round(correctCount / answeredCount * 100);

        // この分野で「理解できた」以外（普通・苦手・未評価ではない）の問題数
        const categoryReviewCount =
        questions.filter(q=>{

            if (q.category !== category) return false;

            const level = progress.understanding[q.id];

            return level === "normal" || level === "bad";

        }).length;

        const card =
        document.createElement("div");

        card.className = "menuCard categoryCard";

        const mainArea =
        document.createElement("div");

        mainArea.className = "categoryMainArea";

        mainArea.innerHTML =
        `<h3>${category}</h3>` +
        `<p>${total}問` +
        (rate === null ? "" : `　正答率${rate}%`) +
        `</p>`;

        mainArea.onclick = ()=>{

            sessionStorage.setItem(
                "studyMode",
                "category"
            );

            sessionStorage.setItem(
                "studyCategory",
                category
            );

            location.href =
            "pages/study.html";

        };

        card.appendChild(mainArea);

        if (categoryReviewCount > 0) {

            const reviewLink =
            document.createElement("button");

            reviewLink.className = "categoryReviewLink";

            reviewLink.textContent =
            `🔁 この分野を復習（${categoryReviewCount}問）`;

            reviewLink.onclick = (e)=>{

                e.stopPropagation();

                sessionStorage.setItem(
                    "studyMode",
                    "categoryReview"
                );

                sessionStorage.setItem(
                    "studyCategory",
                    category
                );

                location.href =
                "pages/study.html";

            };

            card.appendChild(reviewLink);

        }

        // -------------------------------
        // サブカテゴリ（分野内の細かい分類）の開閉トグル
        // -------------------------------

        const subcategories =
        getSubcategoryList(category);

        if (subcategories.length > 0) {

            const toggleBtn =
            document.createElement("button");

            toggleBtn.className = "subcategoryToggle";

            toggleBtn.textContent =
            `▼ 分野を絞り込む（${subcategories.length}分野）`;

            const subcategoryList =
            document.createElement("div");

            subcategoryList.className = "subcategoryList";

            subcategoryList.style.display = "none";

            subcategories.forEach(subcategory=>{

                const subTotal =
                getSubcategoryCount(category, subcategory);

                const subReviewCount =
                questions.filter(q=>{

                    if (q.category !== category) return false;
                    if (q.subcategory !== subcategory) return false;

                    const level = progress.understanding[q.id];

                    return level === "normal" || level === "bad";

                }).length;

                const subGroup =
                document.createElement("div");

                subGroup.className = "subcategoryGroup";

                const subBtn =
                document.createElement("button");

                subBtn.className = "subcategoryButton";

                subBtn.textContent =
                `${subcategory}（${subTotal}問）`;

                subBtn.onclick = (e)=>{

                    e.stopPropagation();

                    sessionStorage.setItem(
                        "studyMode",
                        "subcategory"
                    );

                    sessionStorage.setItem(
                        "studyCategory",
                        category
                    );

                    sessionStorage.setItem(
                        "studySubcategory",
                        subcategory
                    );

                    location.href =
                    "pages/study.html";

                };

                subGroup.appendChild(subBtn);

                if (subReviewCount > 0) {

                    const subReviewBtn =
                    document.createElement("button");

                    subReviewBtn.className = "subcategoryReviewButton";

                    subReviewBtn.textContent =
                    `🔁 復習（${subReviewCount}）`;

                    subReviewBtn.onclick = (e)=>{

                        e.stopPropagation();

                        sessionStorage.setItem(
                            "studyMode",
                            "subcategoryReview"
                        );

                        sessionStorage.setItem(
                            "studyCategory",
                            category
                        );

                        sessionStorage.setItem(
                            "studySubcategory",
                            subcategory
                        );

                        location.href =
                        "pages/study.html";

                    };

                    subGroup.appendChild(subReviewBtn);

                }

                subcategoryList.appendChild(subGroup);

            });

            toggleBtn.onclick = (e)=>{

                e.stopPropagation();

                const isHidden =
                subcategoryList.style.display === "none";

                subcategoryList.style.display =
                isHidden ? "flex" : "none";

                toggleBtn.textContent =
                (isHidden ? "▲ 分野を絞り込む（" : "▼ 分野を絞り込む（") +
                subcategories.length + "分野）";

            };

            card.appendChild(toggleBtn);
            card.appendChild(subcategoryList);

        }

        categoryButtons.appendChild(card);

    });

}

// -------------------------------
// Sync Code UI
// -------------------------------

const syncCodeDisplay =
document.getElementById("syncCodeDisplay");

const syncCodeInput =
document.getElementById("syncCodeInput");

const syncCodeButton =
document.getElementById("syncCodeButton");

const syncStatus =
document.getElementById("syncStatus");

if (syncCodeDisplay && typeof getSyncCode === "function") {

    syncCodeDisplay.textContent = getSyncCode();

}

if (syncCodeButton) {

    syncCodeButton.onclick = () => {

        const code = syncCodeInput.value.trim();

        if (code.length < 4) {

            syncStatus.textContent =
            "コードを正しく入力してください。";

            syncStatus.className = "syncStatus error";

            return;

        }

        syncStatus.textContent = "連携しています…";

        syncStatus.className = "syncStatus";

        relinkSyncCode(code, (found) => {

            syncCodeDisplay.textContent = getSyncCode();

            if (found) {

                syncStatus.textContent =
                "連携できました。この端末のデータを更新します。";

                setTimeout(()=>location.reload(), 1000);

            } else {

                syncStatus.textContent =
                "そのコードにはまだデータがありません。この端末のデータで新規開始します。";

                saveProgress(loadProgress());

            }

        });

    };

}

// -------------------------------
// Home Status
// -------------------------------

const homeQuestionCount =
document.getElementById("homeQuestionCount");

if(homeQuestionCount){

    homeQuestionCount.textContent =
    `${getQuestionCount()}問`;

}

// 「現在位置」は、シャッフルされたセッション内の一時的な位置ではなく、
// これまでに一度でも解答したことのある問題数（累計・重複なし）を表示する
function getUniqueAnsweredCount(){

    const answeredIds = new Set(

        progress.studyHistory.map(h => h.id)

    );

    return answeredIds.size;

}

const homeProgress =
document.getElementById("homeProgress");

if(homeProgress){

    homeProgress.textContent =
    `${getUniqueAnsweredCount()} / ${getQuestionCount()}`;

}

const homeCorrect =
document.getElementById("homeCorrect");

if(homeCorrect){

    homeCorrect.textContent =
    progress.correct;

}

const homeAnswered =
document.getElementById("homeAnswered");

if(homeAnswered){

    homeAnswered.textContent =
    progress.totalAnswered;

}

const homeRate =
document.getElementById("homeRate");

if(homeRate){

    homeRate.textContent =
    `${getCorrectRate()}%`;

}

const studyDays =
document.getElementById("studyDays");

if(studyDays){

    studyDays.textContent =
    getStudyDays();

}

const weakCount =
document.getElementById("weakCount");

if(weakCount){

    weakCount.textContent =
    progress.weakQuestions.length;

}

const favoriteCount =
document.getElementById("favoriteCount");

if(favoriteCount){

    favoriteCount.textContent =
    progress.favoriteQuestions.length;

}

const reviewCount =
document.getElementById("reviewCount");

if(reviewCount){

    reviewCount.textContent =
    Object.values(progress.understanding).filter(
        level => level === "normal" || level === "bad"
    ).length;

}

const srsCount =
document.getElementById("srsCount");

if(srsCount && typeof getDueSpacedRepetitionIds === "function"){

    srsCount.textContent =
    getDueSpacedRepetitionIds(progress, questions).length;

}

const homeLastStudy =
document.getElementById("homeLastStudy");

if(homeLastStudy){

    if(progress.lastStudy){

        homeLastStudy.textContent =
        new Date(
            progress.lastStudy
        ).toLocaleString("ja-JP");

    }else{

        homeLastStudy.textContent =
        "まだ学習していません";

    }

}

// -------------------------------
// Progress Bar
// -------------------------------

const homeProgressBar =
document.getElementById("homeProgressBar");

if(homeProgressBar){

    const percent =
        getQuestionCount() === 0
        ? 0
        : getUniqueAnsweredCount() /
          getQuestionCount() * 100;

    homeProgressBar.style.width =
    `${percent}%`;

}

// -------------------------------
// Daily Message
// -------------------------------

const dailyMessage =
document.getElementById("dailyMessage");

if(dailyMessage){

    const messages=[

        "今日も一歩ずつ頑張ろう！",

        "復習すると記憶が定着します。",

        "苦手問題を減らそう！",

        "継続は合格への近道です。",

        "今日もITパスポートを1問解こう！"

    ];

    const index =
    new Date().getDate()
    % messages.length;

    dailyMessage.textContent =
    messages[index];

}

// ===============================
// 毎日の学習（Daily Challenge）UI
// ===============================

const dailyChallengeCard =
document.getElementById("dailyChallengeCard");

if (dailyChallengeCard && progress.dailyChallenge) {

    function renderDailyChallenge() {

        const daily = progress.dailyChallenge;

        const remaining =
        typeof getDailyRemainingIds === "function"
            ? getDailyRemainingIds(progress)
            : [];

        const total = (daily.questionIds || []).length;
        const doneCount = total - remaining.length;
        const percent =
        total === 0 ? 0 : Math.round(doneCount / total * 100);

        const statusEl =
        document.getElementById("dailyChallengeStatus");

        const progressBarEl =
        document.getElementById("dailyChallengeProgressBar");

        const descEl =
        document.getElementById("dailyChallengeDesc");

        const btnEl =
        document.getElementById("dailyChallengeBtn");

        if (statusEl) {

            statusEl.textContent =
            `${doneCount} / ${total} 問`;

        }

        if (progressBarEl) {

            progressBarEl.style.width = `${percent}%`;

            progressBarEl.classList.toggle(

                "dailyChallengeProgressBarDone",
                remaining.length === 0

            );

        }

        const attempted =
        typeof hasDailyAttempted === "function"
            ? hasDailyAttempted(progress)
            : (doneCount > 0);

        const finishedFirstRound =
        typeof hasDailyFinishedFirstRound === "function"
            ? hasDailyFinishedFirstRound(progress)
            : false;

        if (descEl) {

            const pendingLabels =
            typeof getPendingDailyTaskLabels === "function"
                ? getPendingDailyTaskLabels(progress)
                : [];

            if (remaining.length === 0) {

                if (pendingLabels.length === 0) {

                    descEl.textContent = "🎉 本日選択しているタスクはすべて完了しました！お疲れさまでした。";

                } else {

                    descEl.textContent = `✅ ITパスポートの本日の問題は完了しました！残りのタスク（${pendingLabels.join("・")}）も完了するとカレンダーに「◎」がつきます。`;

                }

            } else if (finishedFirstRound) {

                descEl.textContent =
                `本日のタスク完了：${doneCount} / ${total} 問。間違えた ${remaining.length} 問はタスク完了に含まれていません。「もう一度解く」で間違えた ${remaining.length} 問だけが出題されます。`;

            } else if (attempted) {

                descEl.textContent =
                `本日のタスク完了：${doneCount} / ${total} 問（未正解の問題が残り ${remaining.length} 問あります）。`;

            } else {

                descEl.textContent =
                `3分野合計${daily.dailyQuestionCount || total || 10}問、その日に1度でも正解すればその問題はタスク完了となります。`;

            }

        }

        if (btnEl) {

            if (remaining.length === 0) {

                btnEl.textContent = "🔄 今日の課題を最初からもう一度解く";

            } else if (finishedFirstRound) {

                btnEl.textContent = `🔄 もう一度解く（間違えた ${remaining.length} 問）`;

            } else if (attempted) {

                btnEl.textContent = `今日の学習を続ける（残り ${remaining.length} 問）`;

            } else {

                btnEl.textContent = "今日の学習を始める";

            }

            btnEl.disabled = false;

            btnEl.onclick = () => {

                if (remaining.length === 0) {

                    daily.dailyStatus = {};
                    daily.solvedIds = [];
                    saveProgress(progress);

                }

                sessionStorage.setItem(
                    "studyMode",
                    "daily"
                );

                location.href =
                "pages/study.html";

            };

        }

    }

    renderDailyChallenge();

    // -------------------------------
    // 1日の問題数の設定
    // -------------------------------

    const dailyQuestionCountInput =
    document.getElementById("dailyQuestionCountInput");

    if (dailyQuestionCountInput) {

        dailyQuestionCountInput.value =
        progress.dailyChallenge.dailyQuestionCount || 10;

        dailyQuestionCountInput.onchange = () => {

            const value =
            parseInt(dailyQuestionCountInput.value, 10);

            if (!isNaN(value) && value >= 1) {

                setDailyQuestionCount(progress, value);

                if (typeof ensureDailyChallenge === "function" && typeof questions !== "undefined") {

                    ensureDailyChallenge(progress, questions);

                }

                renderDailyChallenge();
                if (typeof refreshCalendar === "function") {
                    refreshCalendar();
                }

            }

        };

    }

    // -------------------------------
    // 月間カレンダー
    // -------------------------------

    const calendarTitle =
    document.getElementById("calendarTitle");

    const calendarWeekdays =
    document.getElementById("calendarWeekdays");

    const calendarGrid =
    document.getElementById("calendarGrid");

    const calendarPrevBtn =
    document.getElementById("calendarPrevBtn");

    const calendarNextBtn =
    document.getElementById("calendarNextBtn");

    let refreshCalendar = () => {};

    if (calendarTitle && calendarGrid && typeof getMonthCalendarData === "function") {

        const now = new Date();

        let viewYear = now.getFullYear();
        let viewMonth = now.getMonth() + 1;

        const dayLabels =
        ["日", "月", "火", "水", "木", "金", "土"];

        function renderCalendar(){

            const data =
            getMonthCalendarData(progress, viewYear, viewMonth);

            calendarTitle.textContent =
            `${data.year}年${data.month}月`;

            calendarWeekdays.innerHTML =
            dayLabels.map(l=>`<span>${l}</span>`).join("");

            calendarGrid.innerHTML =
            data.cells.map(cell=>{

                if (!cell) {

                    return `<div class="calendarCell calendarCellEmpty"></div>`;

                }

                let markClass = "calendarCellNoData";
                let mark = "";

                if (cell.hasData || cell.isToday) {

                    if (cell.count === 0) {

                        markClass = "calendarCellNoData";
                        mark = "";

                    } else if (cell.cleared) {

                        markClass = "calendarCellCleared";
                        mark = "◎";

                    } else if (cell.isToday) {

                        if (cell.attempted) {

                            markClass = "calendarCellInProgress";
                            mark = "✏️";

                        } else {

                            markClass = "calendarCellNoData";
                            mark = "";

                        }

                    } else {

                        markClass = "calendarCellIncomplete";
                        mark = "△";

                    }

                }

                const todayClass =
                cell.isToday ? " calendarCellToday" : "";

                return (
                    `<div class="calendarCell ${markClass}${todayClass}">` +
                    `<div class="calendarCellDay">${cell.day}</div>` +
                    (cell.count > 0
                        ? `<div class="calendarCellCount">${cell.count}問</div><div class="calendarCellMark">${mark}</div>`
                        : ``
                    ) +
                    `</div>`
                );

            }).join("");

        }

        renderCalendar();
        refreshCalendar = renderCalendar;

        if (calendarPrevBtn) {

            calendarPrevBtn.onclick = () => {

                viewMonth--;

                if (viewMonth < 1) {

                    viewMonth = 12;
                    viewYear--;

                }

                renderCalendar();
        refreshCalendar = renderCalendar;

            };

        }

        if (calendarNextBtn) {

            calendarNextBtn.onclick = () => {

                viewMonth++;

                if (viewMonth > 12) {

                    viewMonth = 1;
                    viewYear++;

                }

                renderCalendar();

            };

        }

    }

    // -------------------------------
    // 🇬🇧 今日の英語タスク UI
    // -------------------------------

    const dailyEnglishSection =
    document.getElementById("dailyEnglishSection");

    if (dailyEnglishSection && typeof ensureDailyEnglish === "function") {

        const enPool =
        typeof englishDailyQuestions !== "undefined" ? englishDailyQuestions : [];

        const enById = {};
        enPool.forEach(q => {
            enById[q.id] = q;
        });

        const TRACK_UI_CONFIG = {
            it: {
                key: "it",
                label: "情報・IT英語",
                modalTitle: "💻 今日の情報・IT英語ミニ課題",
                startLabel: "💻 情報・IT英語を始める",
                continueLabel: "💻 情報・IT英語を続ける",
                retryAllLabel: "🔄 今日の情報・IT英語をもう一度解く",
                idleDesc: (n) => `IT略語×英単語・IT現場フレーズからバランスよく${n}問出題されます。`,
                doneDesc: "🎉 本日の情報・IT英語ミニ課題はすべて正解しました！",
                statusEl: document.getElementById("dailyEnglishItQuizStatus"),
                progressBarEl: document.getElementById("dailyEnglishItProgressBar"),
                descEl: document.getElementById("dailyEnglishItQuizDesc"),
                startBtn: document.getElementById("dailyEnglishItStartBtn"),
                countInput: document.getElementById("dailyEnglishItCountInput")
            },
            daily: {
                key: "daily",
                label: "日常英語",
                modalTitle: "💬 今日の日常英語ミニ課題",
                startLabel: "💬 日常英語を始める",
                continueLabel: "💬 日常英語を続ける",
                retryAllLabel: "🔄 今日の日常英語をもう一度解く",
                idleDesc: (n) => `日常・仕事会話フレーズと日常英会話表現からバランスよく${n}問出題されます。`,
                doneDesc: "🎉 本日の日常英語ミニ課題はすべて正解しました！",
                statusEl: document.getElementById("dailyEnglishDailyQuizStatus"),
                progressBarEl: document.getElementById("dailyEnglishDailyProgressBar"),
                descEl: document.getElementById("dailyEnglishDailyQuizDesc"),
                startBtn: document.getElementById("dailyEnglishDailyStartBtn"),
                countInput: document.getElementById("dailyEnglishDailyCountInput")
            }
        };

        const enOverallStatusEl = document.getElementById("dailyEnglishOverallStatus");
        const enChecklistStatusEl = document.getElementById("dailyEnglishChecklistStatus");
        const enChecklistEl = document.getElementById("dailyEnglishChecklist");
        const enChecklistInput = document.getElementById("dailyEnglishChecklistInput");
        const enChecklistAddBtn = document.getElementById("dailyEnglishChecklistAddBtn");

        const enModal = document.getElementById("englishQuizModal");
        const enModalTitleEl = document.getElementById("englishQuizModalTitle");
        const enModalCloseBtn = document.getElementById("englishQuizCloseBtn");
        const enModalBody = document.getElementById("englishQuizBody");

        function speakEnglishText(text) {

            if (!text || typeof window === "undefined" || !("speechSynthesis" in window)) {
                alert("お使いのブラウザは音声読み上げに対応していません。");
                return;
            }

            try {
                window.speechSynthesis.cancel();
                const utter = new SpeechSynthesisUtterance(text);
                utter.lang = "en-US";
                utter.rate = 0.92;
                window.speechSynthesis.speak(utter);
            } catch (e) {
                console.warn("英語音声の再生に失敗しました", e);
            }

        }

        function renderDailyEnglishTrack(cfg) {

            const tr = getEnglishTrackState(progress, cfg.key);
            if (!tr) return;

            const total = (tr.questionIds || []).length;
            const remaining = getDailyEnglishRemainingIds(progress, cfg.key);
            const solvedCount = total - remaining.length;
            const percent = total === 0 ? 0 : Math.round(solvedCount / total * 100);
            const attemptedCount = (tr.attemptedIds || []).length;
            const quizDone = isDailyEnglishTrackQuizComplete(progress, cfg.key);

            if (cfg.statusEl) {
                cfg.statusEl.textContent = `${solvedCount} / ${total} 問`;
            }

            if (cfg.progressBarEl) {
                cfg.progressBarEl.style.width = `${percent}%`;
                cfg.progressBarEl.classList.toggle("dailyChallengeProgressBarDone", quizDone);
            }

            if (cfg.descEl) {
                if (quizDone) {
                    cfg.descEl.textContent = cfg.doneDesc;
                } else if (attemptedCount >= total && remaining.length > 0) {
                    cfg.descEl.textContent = `完了：${solvedCount} / ${total} 問。間違えた ${remaining.length} 問だけ再挑戦できます。`;
                } else if (attemptedCount > 0) {
                    cfg.descEl.textContent = `完了：${solvedCount} / ${total} 問（未正解が残り ${remaining.length} 問あります）。`;
                } else {
                    cfg.descEl.textContent = cfg.idleDesc(total);
                }
            }

            if (cfg.startBtn) {
                if (quizDone) {
                    cfg.startBtn.textContent = cfg.retryAllLabel;
                } else if (attemptedCount >= total && remaining.length > 0) {
                    cfg.startBtn.textContent = `🔄 間違えた ${remaining.length} 問だけ再挑戦する`;
                } else if (attemptedCount > 0) {
                    cfg.startBtn.textContent = `${cfg.continueLabel}（残り ${remaining.length} 問）`;
                } else {
                    cfg.startBtn.textContent = cfg.startLabel;
                }
            }

            if (cfg.countInput) {
                cfg.countInput.value = tr.questionCount || 5;
            }

        }

        function renderDailyEnglish() {

            const en = progress.dailyChallenge && progress.dailyChallenge.english;
            if (!en) return;

            Object.values(TRACK_UI_CONFIG).forEach(cfg => {
                renderDailyEnglishTrack(cfg);
            });

            const itDone = isDailyEnglishTrackQuizComplete(progress, "it");
            const dailyDone = isDailyEnglishTrackQuizComplete(progress, "daily");
            const checklistDone = isDailyEnglishChecklistComplete(progress);
            const allEnglishDone = itDone && dailyDone && checklistDone;
            const completedStepCount = [itDone, dailyDone, checklistDone].filter(Boolean).length;

            if (enOverallStatusEl) {
                enOverallStatusEl.textContent = allEnglishDone
                    ? "✅ 英語タスク完了"
                    : `未完了（${completedStepCount} / 3）`;
                enOverallStatusEl.classList.toggle("done", allEnglishDone);
            }

            // 外部学習チェックリスト
            const items = Array.isArray(en.checklistItems) ? en.checklistItems : [];
            const checkedSet = new Set(Array.isArray(en.checkedIds) ? en.checkedIds : []);
            const checkedCount = items.filter(item => checkedSet.has(item.id)).length;

            if (enChecklistStatusEl) {
                enChecklistStatusEl.textContent = `${checkedCount} / ${items.length} 完了`;
            }

            if (enChecklistEl) {
                enChecklistEl.innerHTML = "";
                if (items.length === 0) {
                    const emptyLi = document.createElement("li");
                    emptyLi.className = "dailyEnglishChecklistNote";
                    emptyLi.textContent = "項目がありません。下の入力欄から追加できます。";
                    enChecklistEl.appendChild(emptyLi);
                } else {
                    items.forEach(item => {
                        const isChecked = checkedSet.has(item.id);
                        const li = document.createElement("li");
                        li.className = "dailyEnglishChecklistItem" + (isChecked ? " checked" : "");

                        const label = document.createElement("label");
                        label.className = "dailyEnglishChecklistLabel";

                        const cb = document.createElement("input");
                        cb.type = "checkbox";
                        cb.checked = isChecked;
                        cb.onchange = () => {
                            const wasCleared = typeof isDailyCleared === "function" && isDailyCleared(progress);
                            toggleDailyEnglishChecklistItem(progress, item.id);
                            const nowCleared = typeof isDailyCleared === "function" && isDailyCleared(progress);
                            if (typeof GameFX !== "undefined") {
                                if (!wasCleared && nowCleared) {
                                    GameFX.playFanfare();
                                    GameFX.launchConfetti(80);
                                    GameFX.showFloatingBadge("🎉 本日のタスク完全クリア！", "clear");
                                } else if (cb.checked) {
                                    GameFX.playClick();
                                }
                            }
                            renderDailyEnglish();
                            renderDailyChallenge();
                            refreshCalendar();
                        };

                        const textSpan = document.createElement("span");
                        textSpan.textContent = item.label;

                        label.appendChild(cb);
                        label.appendChild(textSpan);

                        const delBtn = document.createElement("button");
                        delBtn.type = "button";
                        delBtn.className = "dailyEnglishChecklistDeleteBtn";
                        delBtn.title = "この項目を削除";
                        delBtn.textContent = "✕";
                        delBtn.onclick = () => {
                            removeDailyEnglishChecklistItem(progress, item.id);
                            renderDailyEnglish();
                            renderDailyChallenge();
                            refreshCalendar();
                        };

                        li.appendChild(label);
                        li.appendChild(delBtn);
                        enChecklistEl.appendChild(li);
                    });
                }
            }

        }

        // 英語ミニ課題モーダル制御
        let activeTrackKey = "it";
        let enSessionIds = [];
        let enSessionIndex = 0;
        let enSessionWrongIds = [];
        let enSessionCombo = 0;

        function closeEnglishQuizModal() {
            if (typeof window !== "undefined" && "speechSynthesis" in window) {
                window.speechSynthesis.cancel();
            }
            if (enModal) {
                enModal.style.display = "none";
            }
            renderDailyEnglish();
            renderDailyChallenge();
            refreshCalendar();
        }

        function startEnglishQuizSession(trackKey, targetIds) {
            activeTrackKey = trackKey || "it";
            enSessionIds = [...targetIds];
            enSessionIndex = 0;
            enSessionWrongIds = [];
            enSessionCombo = 0;
            if (enModalTitleEl && TRACK_UI_CONFIG[activeTrackKey]) {
                enModalTitleEl.textContent = TRACK_UI_CONFIG[activeTrackKey].modalTitle;
            }
            if (enModal) {
                enModal.style.display = "flex";
            }
            renderEnglishQuizStep();
        }

        function renderEnglishQuizStep() {
            if (!enModalBody) return;

            const trackCfg = TRACK_UI_CONFIG[activeTrackKey] || TRACK_UI_CONFIG.it;

            if (enSessionIndex >= enSessionIds.length) {
                const remainingAfter = getDailyEnglishRemainingIds(progress, activeTrackKey);
                const retryTargets = enSessionWrongIds.length > 0 ? enSessionWrongIds : remainingAfter;
                const allDone = remainingAfter.length === 0;

                if (allDone && typeof GameFX !== "undefined") {
                    GameFX.playFanfare();
                    GameFX.launchConfetti(65);
                }

                enModalBody.innerHTML = "";
                const wrap = document.createElement("div");
                wrap.className = "englishQuizSummary";

                const h3 = document.createElement("h3");
                h3.textContent = allDone
                    ? `🎉 ${trackCfg.label}ミニ課題をクリアしました！`
                    : `今回の周回が終了しました（残り ${remainingAfter.length} 問）`;

                const p = document.createElement("p");
                p.textContent = allDone
                    ? `本日の${trackCfg.label}ミニ課題にすべて正解しました！お疲れさまでした。`
                    : `間違えた ${retryTargets.length} 問だけ続けて再挑戦できます。`;

                const actions = document.createElement("div");
                actions.className = "englishQuizActions";

                if (!allDone && retryTargets.length > 0) {
                    const retryBtn = document.createElement("button");
                    retryBtn.className = "primaryButton";
                    retryBtn.textContent = `🔄 間違えた ${retryTargets.length} 問だけ再挑戦`;
                    retryBtn.onclick = () => startEnglishQuizSession(activeTrackKey, retryTargets);
                    actions.appendChild(retryBtn);
                }

                const closeBtn = document.createElement("button");
                closeBtn.className = allDone ? "primaryButton" : "secondaryButton";
                closeBtn.textContent = "閉じる";
                closeBtn.onclick = closeEnglishQuizModal;
                actions.appendChild(closeBtn);

                wrap.appendChild(h3);
                wrap.appendChild(p);
                wrap.appendChild(actions);
                enModalBody.appendChild(wrap);
                return;
            }

            const qId = enSessionIds[enSessionIndex];
            const q = enById[qId];

            if (!q) {
                enSessionIndex++;
                renderEnglishQuizStep();
                return;
            }

            // 選択肢をシャッフル
            const shuffledChoices = q.choices
                .map((text, idx) => ({ text, isCorrect: idx === q.answer }))
                .sort(() => Math.random() - 0.5);

            enModalBody.innerHTML = "";

            const metaRow = document.createElement("div");
            metaRow.className = "englishQuizMetaRow";

            const catBadge = document.createElement("span");
            catBadge.className = "englishQuizCategoryBadge" + (activeTrackKey === "daily" ? " daily" : "");
            catBadge.textContent = q.category;

            const counter = document.createElement("span");
            counter.className = "englishQuizCounter";
            counter.textContent = `第 ${enSessionIndex + 1} / ${enSessionIds.length} 問`;

            metaRow.appendChild(catBadge);
            if (enSessionCombo >= 2) {
                const comboPill = document.createElement("span");
                comboPill.className = "englishQuizComboPill";
                comboPill.textContent = `🔥 ${enSessionCombo} COMBO`;
                metaRow.appendChild(comboPill);
            }
            metaRow.appendChild(counter);

            const qEl = document.createElement("p");
            qEl.className = "englishQuizQuestion";
            qEl.textContent = q.question;

            const choicesWrap = document.createElement("div");
            choicesWrap.className = "englishQuizChoices";

            const feedbackWrap = document.createElement("div");
            feedbackWrap.className = "englishQuizFeedback";
            feedbackWrap.style.display = "none";

            const choiceButtons = [];

            shuffledChoices.forEach((choice) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "englishQuizChoiceBtn";
                btn.textContent = choice.text;

                btn.onclick = () => {
                    choiceButtons.forEach((b, idx) => {
                        b.disabled = true;
                        if (shuffledChoices[idx].isCorrect) {
                            b.classList.add("correct");
                        }
                    });

                    if (choice.isCorrect) {
                        enSessionCombo++;
                        if (typeof updateBestCombo === "function") {
                            updateBestCombo(progress, enSessionCombo);
                        }
                        if (typeof GameFX !== "undefined") {
                            GameFX.playCorrect(enSessionCombo);
                            if (enSessionCombo >= 3) {
                                GameFX.showFloatingBadge(`🔥 ${enSessionCombo} COMBO!`, "combo");
                            }
                            if (enSessionCombo > 0 && enSessionCombo % 5 === 0) {
                                GameFX.launchConfetti(35);
                            }
                        }
                    } else {
                        enSessionCombo = 0;
                        if (typeof GameFX !== "undefined") {
                            GameFX.playWrong();
                        }
                        btn.classList.add("wrong");
                        if (!enSessionWrongIds.includes(q.id)) {
                            enSessionWrongIds.push(q.id);
                        }
                    }

                    markDailyEnglishAttempt(progress, activeTrackKey, q.id, choice.isCorrect);
                    renderDailyEnglish();
                    renderDailyChallenge();
                    refreshCalendar();

                    feedbackWrap.innerHTML = "";
                    feedbackWrap.style.display = "block";

                    const titleEl = document.createElement("p");
                    titleEl.className = "englishQuizFeedbackTitle " + (choice.isCorrect ? "correct" : "wrong");
                    titleEl.textContent = choice.isCorrect
                        ? ("⭕ 正解！" + (enSessionCombo >= 2 ? `（🔥 ${enSessionCombo}連続！）` : ""))
                        : "❌ 不正解…";

                    const speechRow = document.createElement("div");
                    speechRow.className = "englishQuizSpeechRow";

                    const speechTextEl = document.createElement("span");
                    speechTextEl.className = "englishQuizSpeechText";
                    speechTextEl.textContent = q.speechText;

                    const speakBtn = document.createElement("button");
                    speakBtn.type = "button";
                    speakBtn.className = "englishQuizSpeakBtn";
                    speakBtn.textContent = "🔊 発音を聴く";
                    speakBtn.onclick = () => speakEnglishText(q.speechText);

                    speechRow.appendChild(speechTextEl);
                    speechRow.appendChild(speakBtn);

                    const expEl = document.createElement("p");
                    expEl.className = "englishQuizExplanation";
                    expEl.textContent = q.explanation;

                    const actions = document.createElement("div");
                    actions.className = "englishQuizActions";

                    const nextBtn = document.createElement("button");
                    nextBtn.type = "button";
                    nextBtn.className = "primaryButton";
                    nextBtn.textContent =
                        enSessionIndex + 1 < enSessionIds.length ? "次の問題へ →" : "結果を見る";
                    nextBtn.onclick = () => {
                        if (typeof window !== "undefined" && "speechSynthesis" in window) {
                            window.speechSynthesis.cancel();
                        }
                        enSessionIndex++;
                        renderEnglishQuizStep();
                    };

                    actions.appendChild(nextBtn);

                    feedbackWrap.appendChild(titleEl);
                    feedbackWrap.appendChild(speechRow);
                    feedbackWrap.appendChild(expEl);
                    feedbackWrap.appendChild(actions);
                };

                choiceButtons.push(btn);
                choicesWrap.appendChild(btn);
            });

            enModalBody.appendChild(metaRow);
            enModalBody.appendChild(qEl);
            enModalBody.appendChild(choicesWrap);
            enModalBody.appendChild(feedbackWrap);
        }

        Object.values(TRACK_UI_CONFIG).forEach(cfg => {

            if (cfg.startBtn) {
                cfg.startBtn.onclick = () => {
                    const remaining = getDailyEnglishRemainingIds(progress, cfg.key);
                    if (remaining.length === 0) {
                        resetDailyEnglishQuizProgress(progress, cfg.key);
                        renderDailyEnglish();
                        renderDailyChallenge();
                        refreshCalendar();
                        const tr = getEnglishTrackState(progress, cfg.key);
                        startEnglishQuizSession(cfg.key, (tr && tr.questionIds) || []);
                    } else {
                        startEnglishQuizSession(cfg.key, remaining);
                    }
                };
            }

            if (cfg.countInput) {
                cfg.countInput.onchange = () => {
                    const value = parseInt(cfg.countInput.value, 10);
                    if (!isNaN(value) && value >= 1 && value <= 20) {
                        setDailyEnglishQuestionCount(progress, cfg.key, value, enPool);
                        renderDailyEnglish();
                        renderDailyChallenge();
                        refreshCalendar();
                    } else {
                        const tr = getEnglishTrackState(progress, cfg.key);
                        cfg.countInput.value = (tr && tr.questionCount) || 5;
                    }
                };
            }

        });

        if (enChecklistAddBtn && enChecklistInput) {
            const handleAddChecklist = () => {
                const val = enChecklistInput.value.trim();
                if (!val) return;
                addDailyEnglishChecklistItem(progress, val);
                enChecklistInput.value = "";
                renderDailyEnglish();
                renderDailyChallenge();
                refreshCalendar();
            };

            enChecklistAddBtn.onclick = handleAddChecklist;
            enChecklistInput.onkeydown = (e) => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddChecklist();
                }
            };
        }

        if (enModalCloseBtn) {
            enModalCloseBtn.onclick = closeEnglishQuizModal;
        }

        if (enModal) {
            enModal.onclick = (e) => {
                if (e.target === enModal) {
                    closeEnglishQuizModal();
                }
            };
        }

        renderDailyEnglish();

    }

    // -------------------------------
    // ⌨️ 今日のタイピング練習 UI
    // -------------------------------

    const dailyTypingSection =
    document.getElementById("dailyTypingSection");

    if (dailyTypingSection && typeof ensureDailyTyping === "function") {

        const tpPool =
        typeof typingDailyQuestions !== "undefined" ? typingDailyQuestions : [];

        const tpById = {};
        tpPool.forEach(q => {
            tpById[q.id] = q;
        });

        const tpOverallStatusEl = document.getElementById("dailyTypingOverallStatus");
        const tpStatusEl = document.getElementById("dailyTypingStatus");
        const tpProgressBarEl = document.getElementById("dailyTypingProgressBar");
        const tpDescEl = document.getElementById("dailyTypingDesc");
        const tpStartBtn = document.getElementById("dailyTypingStartBtn");
        const tpCountInput = document.getElementById("dailyTypingCountInput");

        const tpModal = document.getElementById("typingModal");
        const tpCloseBtn = document.getElementById("typingCloseBtn");
        const tpBody = document.getElementById("typingBody");

        function speakTypingText(text) {
            if (!text || typeof window === "undefined" || !("speechSynthesis" in window)) {
                return;
            }
            try {
                window.speechSynthesis.cancel();
                const utter = new SpeechSynthesisUtterance(text);
                utter.lang = "en-US";
                utter.rate = 0.92;
                window.speechSynthesis.speak(utter);
            } catch {
                // ignore
            }
        }

        function renderDailyTyping() {

            const tp = progress.dailyChallenge && progress.dailyChallenge.typing;
            if (!tp) return;

            const total = (tp.questionIds || []).length;
            const remaining = getDailyTypingRemainingIds(progress);
            const solvedCount = total - remaining.length;
            const percent = total === 0 ? 0 : Math.round(solvedCount / total * 100);
            const done = isDailyTypingComplete(progress);
            const bestWpmAll = (progress.gameStats && progress.gameStats.typingBestWpm) || 0;

            if (tpOverallStatusEl) {
                tpOverallStatusEl.textContent = done ? "✅ クリア" : "未完了";
                tpOverallStatusEl.classList.toggle("done", done);
            }

            if (tpStatusEl) {
                tpStatusEl.textContent = `${solvedCount} / ${total} 問`;
            }

            if (tpProgressBarEl) {
                tpProgressBarEl.style.width = `${percent}%`;
                tpProgressBarEl.classList.toggle("dailyChallengeProgressBarDone", done);
            }

            if (tpDescEl) {
                const statParts = [];
                if (tp.bestWpmToday > 0) statParts.push(`本日最高 ${tp.bestWpmToday} WPM（正確率 ${tp.bestAccuracyToday}%）`);
                if (bestWpmAll > 0) statParts.push(`自己ベスト ${bestWpmAll} WPM`);
                const statSuffix = statParts.length > 0 ? ` ｜ ${statParts.join(" / ")}` : "";

                if (done) {
                    tpDescEl.textContent = `🎉 本日のタイピング練習をクリアしました！${statSuffix}`;
                } else if (solvedCount > 0) {
                    tpDescEl.textContent = `完了：${solvedCount} / ${total} 問（残り ${remaining.length} 問）${statSuffix}`;
                } else {
                    tpDescEl.textContent = `IT英単語・現場フレーズ・日常表現から${total}問出題されます。${statSuffix}`;
                }
            }

            if (tpStartBtn) {
                if (done) {
                    tpStartBtn.textContent = "🔄 今日のタイピングをもう一度練習する";
                } else if (solvedCount > 0) {
                    tpStartBtn.textContent = `⌨️ タイピング練習を続ける（残り ${remaining.length} 問）`;
                } else {
                    tpStartBtn.textContent = "⌨️ タイピング練習を始める";
                }
            }

            if (tpCountInput) {
                tpCountInput.value = tp.questionCount || 10;
            }

        }

        // タイピング練習モーダル制御
        let tpSessionIds = [];
        let tpSessionIndex = 0;
        let tpSessionStartedAt = 0;
        let tpCorrectKeys = 0;
        let tpTotalKeys = 0;
        let tpCombo = 0;

        function closeTypingModal() {
            if (typeof window !== "undefined" && "speechSynthesis" in window) {
                window.speechSynthesis.cancel();
            }
            if (tpModal) {
                tpModal.style.display = "none";
            }
            renderDailyTyping();
            renderDailyChallenge();
            refreshCalendar();
        }

        function startTypingSession(targetIds) {
            tpSessionIds = [...targetIds];
            tpSessionIndex = 0;
            tpSessionStartedAt = Date.now();
            tpCorrectKeys = 0;
            tpTotalKeys = 0;
            tpCombo = 0;
            if (tpModal) {
                tpModal.style.display = "flex";
            }
            renderTypingStep();
        }

        function renderTypingStep() {
            if (!tpBody) return;

            if (tpSessionIndex >= tpSessionIds.length) {
                const elapsedMin = Math.max((Date.now() - tpSessionStartedAt) / 60000, 0.05);
                const wpm = Math.round((tpCorrectKeys / 5) / elapsedMin);
                const accuracy = tpTotalKeys === 0 ? 100 : Math.round((tpCorrectKeys / tpTotalKeys) * 100);
                const isNewBest = recordDailyTypingSessionStats(progress, wpm, accuracy);
                const bestWpmAll = (progress.gameStats && progress.gameStats.typingBestWpm) || wpm;

                if (typeof GameFX !== "undefined") {
                    GameFX.playFanfare();
                    GameFX.launchConfetti(65);
                }

                tpBody.innerHTML = "";
                const wrap = document.createElement("div");
                wrap.className = "englishQuizSummary";

                const h3 = document.createElement("h3");
                h3.textContent = "🎉 今日のタイピング練習をクリアしました！";

                const p = document.createElement("p");
                p.textContent =
                    `速度：${wpm} WPM${isNewBest ? " 🎉 NEW RECORD!" : ""} ／ 正確率：${accuracy}%` +
                    `\n自己ベスト：${bestWpmAll} WPM`;
                p.style.whiteSpace = "pre-line";

                const actions = document.createElement("div");
                actions.className = "englishQuizActions";

                const retryBtn = document.createElement("button");
                retryBtn.className = "secondaryButton";
                retryBtn.textContent = "🔄 最初からもう一度練習";
                retryBtn.onclick = () => {
                    resetDailyTypingProgress(progress);
                    renderDailyTyping();
                    renderDailyChallenge();
                    refreshCalendar();
                    startTypingSession(progress.dailyChallenge.typing.questionIds || []);
                };

                const closeBtn = document.createElement("button");
                closeBtn.className = "primaryButton";
                closeBtn.textContent = "閉じる";
                closeBtn.onclick = closeTypingModal;

                actions.appendChild(retryBtn);
                actions.appendChild(closeBtn);

                wrap.appendChild(h3);
                wrap.appendChild(p);
                wrap.appendChild(actions);
                tpBody.appendChild(wrap);
                return;
            }

            const qId = tpSessionIds[tpSessionIndex];
            const q = tpById[qId];

            if (!q) {
                tpSessionIndex++;
                renderTypingStep();
                return;
            }

            const target = q.text.toLowerCase();
            let typedLen = 0;

            tpBody.innerHTML = "";

            const statsRow = document.createElement("div");
            statsRow.className = "typingStatsRow";

            const catSpan = document.createElement("span");
            catSpan.textContent = `📂 ${q.category}`;

            const comboSpan = document.createElement("span");
            comboSpan.textContent = tpCombo >= 2 ? `🔥 ${tpCombo} COMBO` : "🎯 ノーミスで打とう";

            const countSpan = document.createElement("span");
            countSpan.textContent = `第 ${tpSessionIndex + 1} / ${tpSessionIds.length} 問`;

            statsRow.appendChild(catSpan);
            statsRow.appendChild(comboSpan);
            statsRow.appendChild(countSpan);

            const promptBox = document.createElement("div");
            promptBox.className = "typingPromptBox";

            const targetEl = document.createElement("div");
            targetEl.className = "typingTargetText";

            function renderTargetHighlight() {
                targetEl.innerHTML = "";

                const doneSpan = document.createElement("span");
                doneSpan.className = "typingCharDone";
                doneSpan.textContent = target.slice(0, typedLen);

                const currSpan = document.createElement("span");
                currSpan.className = "typingCharCurrent";
                const currChar = target.slice(typedLen, typedLen + 1);
                currSpan.textContent = currChar === " " ? "␣" : currChar;

                const restSpan = document.createElement("span");
                restSpan.className = "typingCharRest";
                restSpan.textContent = target.slice(typedLen + 1);

                targetEl.appendChild(doneSpan);
                if (currChar) targetEl.appendChild(currSpan);
                targetEl.appendChild(restSpan);
            }

            renderTargetHighlight();

            const meaningEl = document.createElement("p");
            meaningEl.className = "typingMeaning";
            meaningEl.textContent = q.meaning;

            const hintEl = document.createElement("p");
            hintEl.className = "typingHint";
            hintEl.textContent = `💡 ${q.hint}`;

            const speechRow = document.createElement("div");
            speechRow.className = "typingSpeechRow";

            const speakBtn = document.createElement("button");
            speakBtn.type = "button";
            speakBtn.className = "englishQuizSpeakBtn";
            speakBtn.textContent = "🔊 発音を聴く";
            speakBtn.onclick = () => speakTypingText(q.text);
            speechRow.appendChild(speakBtn);

            promptBox.appendChild(targetEl);
            promptBox.appendChild(meaningEl);
            promptBox.appendChild(hintEl);
            promptBox.appendChild(speechRow);

            const inputEl = document.createElement("input");
            inputEl.type = "text";
            inputEl.className = "typingInput";
            inputEl.autocomplete = "off";
            inputEl.autocapitalize = "off";
            inputEl.spellcheck = false;
            inputEl.placeholder = "上の英単語・フレーズをそのまま入力してください";

            const guideNote = document.createElement("p");
            guideNote.className = "typingGuideNote";
            guideNote.textContent = "※ 半角英数字モードで入力してください（ミスした文字は自動で止まります）";

            inputEl.oninput = () => {
                const rawVal = inputEl.value.toLowerCase();

                if (rawVal.length <= typedLen) {
                    inputEl.value = target.slice(0, typedLen);
                    return;
                }

                const nextChar = rawVal.charAt(typedLen);
                const expectedChar = target.charAt(typedLen);
                tpTotalKeys++;

                if (nextChar === expectedChar) {
                    tpCorrectKeys++;
                    typedLen++;
                    inputEl.value = target.slice(0, typedLen);
                    renderTargetHighlight();

                    if (typedLen >= target.length) {
                        tpCombo++;
                        markDailyTypingSolved(progress, q.id);

                        if (typeof GameFX !== "undefined") {
                            GameFX.playCorrect(tpCombo);
                            if (tpCombo >= 3) {
                                GameFX.showFloatingBadge(`🔥 ${tpCombo} COMBO!`, "combo");
                            }
                        }

                        renderDailyTyping();
                        renderDailyChallenge();
                        refreshCalendar();

                        inputEl.disabled = true;
                        setTimeout(() => {
                            tpSessionIndex++;
                            renderTypingStep();
                        }, 260);
                    } else if (typeof GameFX !== "undefined") {
                        GameFX.playClick();
                    }
                } else {
                    tpCombo = 0;
                    comboSpan.textContent = "🎯 ノーミスで打とう";
                    inputEl.value = target.slice(0, typedLen);
                    inputEl.classList.remove("shake");
                    void inputEl.offsetWidth;
                    inputEl.classList.add("shake");
                    if (typeof GameFX !== "undefined") {
                        GameFX.playWrong();
                    }
                }
            };

            tpBody.appendChild(statsRow);
            tpBody.appendChild(promptBox);
            tpBody.appendChild(inputEl);
            tpBody.appendChild(guideNote);

            setTimeout(() => inputEl.focus(), 30);
        }

        if (tpStartBtn) {
            tpStartBtn.onclick = () => {
                const remaining = getDailyTypingRemainingIds(progress);
                if (remaining.length === 0) {
                    resetDailyTypingProgress(progress);
                    renderDailyTyping();
                    renderDailyChallenge();
                    refreshCalendar();
                    startTypingSession(progress.dailyChallenge.typing.questionIds || []);
                } else {
                    startTypingSession(remaining);
                }
            };
        }

        if (tpCountInput) {
            tpCountInput.onchange = () => {
                const value = parseInt(tpCountInput.value, 10);
                if (!isNaN(value) && value >= 1 && value <= 30) {
                    setDailyTypingQuestionCount(progress, value, tpPool);
                    renderDailyTyping();
                    renderDailyChallenge();
                    refreshCalendar();
                } else {
                    tpCountInput.value = (progress.dailyChallenge.typing && progress.dailyChallenge.typing.questionCount) || 10;
                }
            };
        }

        if (tpCloseBtn) {
            tpCloseBtn.onclick = closeTypingModal;
        }

        if (tpModal) {
            tpModal.onclick = (e) => {
                if (e.target === tpModal) {
                    closeTypingModal();
                }
            };
        }

        renderDailyTyping();

    }

    // -------------------------------
    // ⚙️ 毎日のタスクに含める項目のチェック表
    // -------------------------------

    const dailyTaskConfigBody =
    document.getElementById("dailyTaskConfigBody");

    function applyDailyTaskExcludedStyles() {
        if (typeof getDailyEnabledTasks !== "function") return;
        const enabled = getDailyEnabledTasks(progress);

        const typingSec = document.getElementById("dailyTypingSection");
        if (typingSec) {
            typingSec.classList.toggle("dailyTaskExcluded", !enabled.typing);
        }

        const itQuizStatus = document.getElementById("dailyEnglishItQuizStatus");
        const itBlock = itQuizStatus ? itQuizStatus.closest(".dailyEnglishSubBlock") : null;
        if (itBlock) {
            itBlock.classList.toggle("dailyTaskExcluded", !enabled.englishIt);
        }

        const dailyQuizStatus = document.getElementById("dailyEnglishDailyQuizStatus");
        const dailyBlock = dailyQuizStatus ? dailyQuizStatus.closest(".dailyEnglishSubBlock") : null;
        if (dailyBlock) {
            dailyBlock.classList.toggle("dailyTaskExcluded", !enabled.englishDaily);
        }

        const chkStatus = document.getElementById("dailyEnglishChecklistStatus");
        const chkBlock = chkStatus ? chkStatus.closest(".dailyEnglishSubBlock") : null;
        if (chkBlock) {
            chkBlock.classList.toggle("dailyTaskExcluded", !enabled.englishChecklist);
        }
    }

    function renderDailyTaskConfigTable() {
        if (!dailyTaskConfigBody || typeof DAILY_TASK_DEFINITIONS === "undefined" || typeof getDailyEnabledTasks !== "function") {
            return;
        }

        const enabled = getDailyEnabledTasks(progress);
        dailyTaskConfigBody.innerHTML = "";

        DAILY_TASK_DEFINITIONS.forEach(def => {
            const tr = document.createElement("tr");

            const tdLabel = document.createElement("td");
            tdLabel.textContent = def.label;

            const tdCheck = document.createElement("td");
            const cb = document.createElement("input");
            cb.type = "checkbox";
            cb.className = "dailyTaskConfigCheckbox";
            cb.checked = Boolean(enabled[def.key]);

            cb.onchange = () => {
                const res = toggleDailyEnabledTask(progress, def.key, cb.checked);
                if (!res.ok) {
                    cb.checked = true;
                    alert("最低1つは毎日のタスクに含める必要があります。");
                    return;
                }
                applyDailyTaskExcludedStyles();
                renderDailyChallenge();
                if (typeof refreshCalendar === "function") {
                    refreshCalendar();
                }
            };

            tdCheck.appendChild(cb);
            tr.appendChild(tdLabel);
            tr.appendChild(tdCheck);
            dailyTaskConfigBody.appendChild(tr);
        });

        applyDailyTaskExcludedStyles();
    }

    renderDailyTaskConfigTable();

}


// -------------------------------
// 毎日の学習のリセット
// -------------------------------

const dailyChallengeResetBtn =
document.getElementById("dailyChallengeResetBtn");

const studyStatusResetBtn =
document.getElementById("studyStatusResetBtn");

if (studyStatusResetBtn && typeof resetStudyStatus === "function") {

    studyStatusResetBtn.onclick = () => {

        const confirmed = confirm(
"「学習状況」の記録（正答数・回答数・苦手問題・お気に入り・理解度・間隔反復・\n" +
"学習履歴・模擬試験の履歴・ゲームの自己ベスト）をすべてリセットします。\n\n" +
"※「毎日の学習」の記録・カレンダー・英語チェックリスト項目には影響しません。\n\n" +
"よろしいですか？"
        );

        if (!confirmed) {

            return;

        }

        resetStudyStatus(progress);

        alert("学習状況をリセットしました。");

        location.reload();

    };

}

if (dailyChallengeResetBtn && typeof resetDailyChallenge === "function") {

    dailyChallengeResetBtn.onclick = () => {

        const confirmed = confirm(

"「毎日の学習」の記録（今日の課題・カレンダーの履歴・3日間テストの状況）を\n" +
"すべて削除して、はじめからやり直します。\n\n" +
"※通常の学習・苦手問題・お気に入り・模擬試験の記録には影響しません。\n\n" +
"よろしいですか？"

        );

        if (!confirmed) {

            return;

        }

        resetDailyChallenge(progress);

        alert("「毎日の学習」の記録をリセットしました。");

        location.reload();

    };

}
// ===============================
// 分野別学習の出題数フィルタ（10問 / 20問 / 50問 / 全問）
// ===============================

const categoryCountFilter =
document.getElementById("categoryCountFilter");

if (categoryCountFilter) {

    const filterBtns =
    categoryCountFilter.querySelectorAll(".countFilterBtn");

    const savedLimit =
    sessionStorage.getItem("studyCountLimit") || "all";

    filterBtns.forEach(btn => {

        const limitVal = btn.getAttribute("data-limit");

        btn.classList.toggle("active", limitVal === savedLimit);

        btn.onclick = () => {

            sessionStorage.setItem("studyCountLimit", limitVal);

            filterBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

        };

    });

}

// ===============================
// 🔍 問題検索モーダル
// ===============================

const searchBtn =
document.getElementById("searchBtn");

const searchModal =
document.getElementById("searchModal");

const searchCloseBtn =
document.getElementById("searchCloseBtn");

const questionSearchInput =
document.getElementById("questionSearchInput");

const searchPracticeAllBtn =
document.getElementById("searchPracticeAllBtn");

const searchResultCount =
document.getElementById("searchResultCount");

const searchResultList =
document.getElementById("searchResultList");

let currentSearchMatchedIds = [];

if (searchBtn && searchModal) {

    searchBtn.onclick = () => {

        searchModal.style.display = "flex";

        if (questionSearchInput) {

            questionSearchInput.focus();

        }

    };

    if (searchCloseBtn) {

        searchCloseBtn.onclick = () => {

            searchModal.style.display = "none";

        };

    }

    searchModal.onclick = (e) => {

        if (e.target === searchModal) {

            searchModal.style.display = "none";

        }

    };

    if (questionSearchInput) {

        questionSearchInput.oninput = () => {

            const kw = questionSearchInput.value.trim();

            if (!kw) {

                currentSearchMatchedIds = [];
                searchResultCount.textContent = "キーワードを入力すると問題が表示されます";
                searchResultList.innerHTML = "";
                if (searchPracticeAllBtn) {
                    searchPracticeAllBtn.disabled = true;
                    searchPracticeAllBtn.textContent = "検索結果をまとめて解く";
                }
                return;

            }

            const matched = searchQuestions(kw);
            currentSearchMatchedIds = matched.map(q => q.id);

            searchResultCount.textContent =
            `「${kw}」の検索結果：${matched.length} 問`;

            if (searchPracticeAllBtn) {

                searchPracticeAllBtn.disabled = matched.length === 0;
                searchPracticeAllBtn.textContent =
                matched.length > 0
                    ? `検索結果をまとめて解く（${matched.length}問）`
                    : "検索結果をまとめて解く";

            }

            searchResultList.innerHTML = "";

            matched.slice(0, 50).forEach(q => {

                const item = document.createElement("div");
                item.className = "searchResultItem";

                const info = document.createElement("div");
                const meta = document.createElement("div");
                meta.className = "searchResultMeta";
                meta.textContent = q.subcategory
                    ? `${q.category} ＞ ${q.subcategory}`
                    : q.category;

                const qText = document.createElement("div");
                qText.className = "searchResultQuestion";
                qText.textContent = q.question;

                info.appendChild(meta);
                info.appendChild(qText);

                const singleBtn = document.createElement("button");
                singleBtn.className = "searchSingleBtn";
                singleBtn.textContent = "この問題を解く";
                singleBtn.onclick = () => {

                    sessionStorage.setItem(
                        "searchResultQuestionIds",
                        JSON.stringify([q.id])
                    );
                    sessionStorage.setItem("studyMode", "searchResults");
                    location.href = "pages/study.html";

                };

                item.appendChild(info);
                item.appendChild(singleBtn);
                searchResultList.appendChild(item);

            });

        };

    }

    if (searchPracticeAllBtn) {

        searchPracticeAllBtn.onclick = () => {

            if (currentSearchMatchedIds.length === 0) return;

            sessionStorage.setItem(
                "searchResultQuestionIds",
                JSON.stringify(currentSearchMatchedIds)
            );
            sessionStorage.setItem("studyMode", "searchResults");
            location.href = "pages/study.html";

        };

    }

}

// ===============================
// 📊 学習分析モーダル
// ===============================

const analyticsBtn =
document.getElementById("analyticsBtn");

const analyticsModal =
document.getElementById("analyticsModal");

const analyticsCloseBtn =
document.getElementById("analyticsCloseBtn");

const analyticsContent =
document.getElementById("analyticsContent");

function renderAnalyticsModal() {

    if (!analyticsContent) return;

    const totalQ = getQuestionCount();
    const understanding = progress.understanding || {};

    let goodCount = 0;
    let normalCount = 0;
    let badCount = 0;

    questions.forEach(q => {

        const lv = understanding[q.id];
        if (lv === "good") goodCount++;
        else if (lv === "normal") normalCount++;
        else if (lv === "bad") badCount++;

    });

    const unseenCount = Math.max(0, totalQ - goodCount - normalCount - badCount);

    // 1. 理解度内訳
    let html = `
    <div class="analyticsBlock">
        <h3>1. 全${totalQ}問の理解度バランス</h3>
        <div class="understandingBarRow">
            <div class="understandingStatCard statGood">
                😊 理解できた
                <strong>${goodCount}問 (${Math.round(goodCount / totalQ * 100)}%)</strong>
            </div>
            <div class="understandingStatCard statNormal">
                😐 普通
                <strong>${normalCount}問 (${Math.round(normalCount / totalQ * 100)}%)</strong>
            </div>
            <div class="understandingStatCard statBad">
                😢 苦手
                <strong>${badCount}問 (${Math.round(badCount / totalQ * 100)}%)</strong>
            </div>
            <div class="understandingStatCard statUnseen">
                📘 未評価・未学習
                <strong>${unseenCount}問 (${Math.round(unseenCount / totalQ * 100)}%)</strong>
            </div>
        </div>
    </div>
    `;

    // 2. 分野別の習得度＆正答率
    html += `<div class="analyticsBlock"><h3>2. 分野別の習得率（理解できた割合）と正答率</h3>`;

    const cats = getCategoryList();
    cats.forEach(cat => {

        const catQs = questions.filter(q => q.category === cat);
        const catTotal = catQs.length;
        const catGood = catQs.filter(q => understanding[q.id] === "good").length;
        const masteryPct = catTotal === 0 ? 0 : Math.round(catGood / catTotal * 100);

        const hist = progress.studyHistory.filter(h => {
            const q = questions.find(x => x.id === h.id);
            return q && q.category === cat;
        });
        const accText = hist.length === 0
            ? "未回答"
            : `正答率 ${Math.round(hist.filter(h => h.correct).length / hist.length * 100)}%`;

        html += `
        <div class="analyticsCategoryRow">
            <div class="analyticsCategoryHeader">
                <span>${cat}（${catGood} / ${catTotal}問 習得）</span>
                <span>習得率 ${masteryPct}% ｜ ${accText}</span>
            </div>
            <div class="analyticsBarBg">
                <div class="analyticsBarFill" style="width:${masteryPct}%"></div>
            </div>
        </div>
        `;

    });

    html += `</div>`;

    // 3. 模擬試験のスコア履歴
    const examHistory = (progress.examHistory || []).slice().reverse();
    html += `<div class="analyticsBlock"><h3>3. 模擬試験の受験履歴（直近）</h3>`;

    if (examHistory.length === 0) {

        html += `<p style="color:#666;font-size:14px;">まだ模擬試験の受験記録がありません。「📝 模擬試験（100問）」から挑戦してみましょう！</p>`;

    } else {

        html += `<div class="examHistoryList">`;
        examHistory.slice(0, 10).forEach(item => {

            const d = new Date(item.date);
            const dateStr = `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
            const badge = item.passed
                ? `<span class="examBadgePass">合格圏（${item.totalScore}点 / 1000点）</span>`
                : `<span class="examBadgeFail">あと一歩（${item.totalScore}点 / 1000点）</span>`;

            html += `
            <div class="examHistoryItem">
                <span>📅 ${dateStr}</span>
                ${badge}
            </div>
            `;

        });
        html += `</div>`;

    }

    html += `</div>`;

    analyticsContent.innerHTML = html;

}

if (analyticsBtn && analyticsModal) {

    analyticsBtn.onclick = () => {

        renderAnalyticsModal();
        analyticsModal.style.display = "flex";

    };

    if (analyticsCloseBtn) {

        analyticsCloseBtn.onclick = () => {

            analyticsModal.style.display = "none";

        };

    }

    analyticsModal.onclick = (e) => {

        if (e.target === analyticsModal) {

            analyticsModal.style.display = "none";

        }

    };

}
