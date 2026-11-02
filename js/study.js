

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

        let remainingDailyIds =
        getDailyRemainingIds(progress);

        // 万が一すべての問題が回答済みステータスになっていた場合でも、
        // 学習画面を開いたときは本日の問題セットを最初から解けるようにリセットする
        if (remainingDailyIds.length === 0 &&
            progress.dailyChallenge &&
            Array.isArray(progress.dailyChallenge.questionIds) &&
            progress.dailyChallenge.questionIds.length > 0) {

            progress.dailyChallenge.dailyStatus = {};
            saveProgress(progress);
            remainingDailyIds = [...progress.dailyChallenge.questionIds];

        }

        studyQuestions = questions.filter(q =>

            remainingDailyIds.includes(q.id)

        );

        break;

    case "exam":

        function sampleQuestions(pool, n){

            return shuffleArray(pool).slice(0, Math.min(n, pool.length));

        }

        const examStrategy =
        sampleQuestions(
            questions.filter(q=>q.category==="ストラテジ系"),
            35
        );

        const examManagement =
        sampleQuestions(
            questions.filter(q=>q.category==="マネジメント系"),
            20
        );

        const examTechnology =
        sampleQuestions(
            questions.filter(q=>q.category==="テクノロジ系"),
            45
        );

        studyQuestions = shuffleArray([
            ...examStrategy,
            ...examManagement,
            ...examTechnology
        ]);

        break;

    default:

        break;

}

const isExamMode = studyMode === "exam";

let examAnswers = isExamMode ? [] : null;


if(studyQuestions.length===0){

    if (studyMode === "daily") {

        alert("🎉 本日の学習はすべて「理解できた」になりました！お疲れさまでした。");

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

const choiceArea =
document.getElementById("choiceArea");

const examArea =
document.getElementById("examArea");

const mistakeArea =
document.getElementById("mistakeArea");

const similarArea =
document.getElementById("similarArea");

const deepDiveArea =
document.getElementById("deepDiveArea");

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

// ===============================
// Initialize
// ===============================

const examTimerEl =
document.getElementById("examTimer");

let examTimerInterval = null;
let examRemainingSeconds = 120 * 60; // 120分（本番と同じ）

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

        const dailyTotal = progress.dailyChallenge.questionIds.length;
        const remainingCount = studyQuestions.length;
        const dailyDone = Math.max(0, dailyTotal - remainingCount);
        const questionNum = dailyDone + current + 1;

        if (dailyTotal > remainingCount) {

            number.textContent =
            `問題 ${questionNum} / ${dailyTotal} （残り ${remainingCount - current} 問）`;

        } else {

            number.textContent =
            `問題 ${questionNum} / ${dailyTotal}`;

        }

        progressBar.style.width =
        `${(dailyDone + current) / dailyTotal * 100}%`;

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
    const isCorrect = index === q.answer;

    sessionAnswered++;
    totalAnswered++;

    if(isCorrect){

        sessionCorrect++;
        correctCount++;

        result.className = "result correct";

        resultTitle.textContent = `⭕ 正解！　正解は【${correctLabel}】です`;

    }else{

        if(!progress.weakQuestions.includes(q.id)){

            progress.weakQuestions.push(q.id);

        }

        result.className = "result wrong";

        resultTitle.textContent = `❌ 不正解…　正解は【${correctLabel}】でした`;

    }

    const sessionRate = Math.round(sessionCorrect / sessionAnswered * 100);
    scoreText.textContent = `今回の正解: ${sessionCorrect} / ${sessionAnswered}（${sessionRate}%）`;

    // 理解度ボタンを押さずに「次の問題」へ進んでも未回答扱いにならないよう、
    // 4択回答時点で自動的に初期理解度（正解なら「理解できた」、不正解なら「苦手」）を記録する
    // （後から理解度ボタンを押した場合はそちらで上書きされる）
    const autoLevel = isCorrect ? "good" : "bad";

    if (studyMode === "daily") {

        if (!progress.dailyChallenge.dailyStatus) {

            progress.dailyChallenge.dailyStatus = {};

        }

        if (!(q.id in progress.dailyChallenge.dailyStatus)) {

            progress.dailyChallenge.dailyStatus[q.id] = autoLevel;

        }

    }

    if (!progress.understanding[q.id] || !isCorrect) {

        progress.understanding[q.id] = autoLevel;

    }

    const currentLevelToShow =
    studyMode === "daily"
        ? progress.dailyChallenge.dailyStatus[q.id]
        : progress.understanding[q.id];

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

        if (isLast) {

            nextBtn.textContent = isExamMode ? "採点結果を見る →" : "学習を完了する →";

        } else {

            nextBtn.textContent = "次の問題 →";

        }

    }

    // ===============================
    // 解説表示
    // ===============================

    if(typeof q.explanation === "string"){

        // 旧データ形式対応
        correctArea.textContent = q.explanation;

        choiceArea.innerHTML = "";
        examArea.innerHTML = "";
        mistakeArea.innerHTML = "";
        similarArea.innerHTML = "";
        deepDiveArea.innerHTML = "";

    }else{

        // 正解の理由
        correctArea.textContent =
        q.explanation.correct;

        // もっと詳しく（周辺知識・任意項目。正解の理由に続けて表示）
        deepDiveArea.innerHTML = "";

        if (q.explanation.deepDive) {

            q.explanation.deepDive.forEach(block=>{

                const wrapper =
                document.createElement("div");

                wrapper.className = "deepDiveBlock";

                if (block.heading) {

                    const h4 =
                    document.createElement("h4");

                    h4.textContent = block.heading;

                    wrapper.appendChild(h4);

                }

                if (block.text) {

                    const p =
                    document.createElement("p");

                    p.textContent = block.text;

                    wrapper.appendChild(p);

                }

                if (Array.isArray(block.list)) {

                    const ul =
                    document.createElement("ul");

                    block.list.forEach(item=>{

                        const li =
                        document.createElement("li");

                        li.textContent = item;

                        ul.appendChild(li);

                    });

                    wrapper.appendChild(ul);

                }

                deepDiveArea.appendChild(wrapper);

            });

        }

        // 各選択肢の解説
        choiceArea.innerHTML = "";

        q.explanation.choiceExplanation.forEach((item,i)=>{

            const div =
            document.createElement("div");

            div.className = "choiceExplanation";

            const label = CHOICE_LABELS[i] || (i + 1);

            div.innerHTML =
            `<strong>${label}.</strong> ${item}`;

            choiceArea.appendChild(div);

        });

        // 試験ポイント
        examArea.innerHTML = "";

        q.explanation.examPoint.forEach(point=>{

            const li =
            document.createElement("li");

            li.textContent = point;

            examArea.appendChild(li);

        });

        // よくある勘違い
        mistakeArea.textContent =
        q.explanation.mistake;

        // 類題
        similarArea.innerHTML = "";

        q.explanation.similar.forEach(item=>{

            const li =
            document.createElement("li");

            li.textContent = item;

            similarArea.appendChild(li);

        });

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

    if (studyMode === "daily" &&
        current >= studyQuestions.length) {

        // 1周したら、まだ1度も回答していない問題だけに絞り直す。
        // 「理解できた」以外（普通・苦手）を選んだ問題は、その日のうちに
        // 再度やり直す必要はない（翌日以降の復習対象にはなる）。
        const statusNow =
        (progress.dailyChallenge && progress.dailyChallenge.dailyStatus) || {};

        const idsInSession =
        studyQuestions.map(q => q.id);

        const stillRemaining =
        idsInSession.filter(id =>

            !(id in statusNow)

        );

        if (stillRemaining.length === 0) {

            alert("🎉 本日の学習は完了しました！お疲れさまでした。");

            location.href = "../index.html";

            return;

        }

        // まだ1度も回答していない問題が残っている場合も、
        // 続けて自動で次の周へ進まず、一度ホームに戻る。
        // 続きはホーム画面から改めて選んで再開できる。
        alert(

`ここまでお疲れさまでした！

残り ${stillRemaining.length} 問

続きはホーム画面の「今日の学習を続ける」から再開できます。`

        );

        location.href = "../index.html";

        return;

    }

    if (current >= studyQuestions.length) {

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
// Understanding Buttons
// ===============================

function setUnderstanding(level){

    const qId = studyQuestions[current].id;

    progress.understanding[qId] = level;

    // 「毎日の学習」は、他の機能で過去に「理解できた」にしていたかに
    // 関わらず、専用の記録（dailyStatus）で独立して管理する
    if (studyMode === "daily") {

        if (!progress.dailyChallenge.dailyStatus) {

            progress.dailyChallenge.dailyStatus = {};

        }

        progress.dailyChallenge.dailyStatus[qId] = level;

    }

    progress.lastStudy = new Date().toISOString();

    saveProgress(progress);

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

    if (!isCurrentQuestionAnswered) {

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
