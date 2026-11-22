// ===============================
// Home
// ===============================

const progress = loadProgress();

// 「毎日の学習」の状態を、日付が変わっていれば更新する
if (typeof ensureDailyChallenge === "function" && typeof questions !== "undefined") {

    ensureDailyChallenge(progress, questions);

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
// Mock Exam（模擬試験）
// -------------------------------

const examBtn =
document.getElementById("examBtn");

if(examBtn){

    examBtn.onclick = ()=>{

        const strategyCount = getCategoryCount("ストラテジ系");
        const managementCount = getCategoryCount("マネジメント系");
        const technologyCount = getCategoryCount("テクノロジ系");

        if (strategyCount < 35 || managementCount < 20 || technologyCount < 45) {

            alert(
"模擬試験を実施するには、各分野に一定数以上の問題が必要です。\n" +
`（ストラテジ系: ${strategyCount}/35、マネジメント系: ${managementCount}/20、テクノロジ系: ${technologyCount}/45）`
            );

            return;

        }

        sessionStorage.setItem(
            "studyMode",
            "exam"
        );

        location.href =
        "pages/study.html";

    };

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

            if (remaining.length === 0) {

                descEl.textContent = "🎉 本日のタスクはすべて完了しました！お疲れさまでした。";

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

        if (calendarPrevBtn) {

            calendarPrevBtn.onclick = () => {

                viewMonth--;

                if (viewMonth < 1) {

                    viewMonth = 12;
                    viewYear--;

                }

                renderCalendar();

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

}


// -------------------------------
// 毎日の学習のリセット
// -------------------------------

const dailyChallengeResetBtn =
document.getElementById("dailyChallengeResetBtn");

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
