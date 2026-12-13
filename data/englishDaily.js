// ===============================
// 毎日の英語ミニ課題データ（全80問）
// 2トラック × 各40問（4ジャンル × 各20問）：
//  [it]    1. IT略語×英単語
//          2. IT現場フレーズ
//  [daily] 3. 日常・仕事会話フレーズ
//          4. 日常英会話・基本表現
// ===============================

const ENGLISH_DAILY_TRACKS = {
    it: {
        key: "it",
        label: "情報・IT英語",
        categories: ["IT略語×英単語", "IT現場フレーズ"]
    },
    daily: {
        key: "daily",
        label: "日常英語",
        categories: ["日常・仕事会話フレーズ", "日常英会話・基本表現"]
    }
};

const ENGLISH_DAILY_CATEGORIES = [
    "IT略語×英単語",
    "IT現場フレーズ",
    "日常・仕事会話フレーズ",
    "日常英会話・基本表現"
];

const englishDailyQuestions = [
    // ===============================
    // 1. IT略語×英単語（20問）
    // ===============================
    {
        id: "en_001",
        track: "it",
        category: "IT略語×英単語",
        question: "「NDA」は何の略で、どんな意味ですか？",
        speechText: "Non-Disclosure Agreement",
        choices: [
            "Non-Disclosure Agreement（秘密保持契約）",
            "Network Data Access（ネットワークデータアクセス）",
            "New Development Area（新規開発領域）",
            "Next Digital Action（次世代デジタル施策）"
        ],
        answer: 0,
        explanation: "NDA = Non-Disclosure Agreement（秘密保持契約）。disclose は「開示する」、agreement は「契約・合意」という意味です。"
    },
    {
        id: "en_002",
        track: "it",
        category: "IT略語×英単語",
        question: "「SLA」は何の略で、どんな意味ですか？",
        speechText: "Service Level Agreement",
        choices: [
            "Service Level Agreement（サービス品質保証合意）",
            "System Login Account（システムログインアカウント）",
            "Software License Audit（ソフトウェアライセンス監査）",
            "Security Log Analysis（セキュリティログ分析）"
        ],
        answer: 0,
        explanation: "SLA = Service Level Agreement。サービスの稼働率や対応時間などの品質基準を、提供者と利用者の間で合意する文書です。"
    },
    {
        id: "en_003",
        track: "it",
        category: "IT略語×英単語",
        question: "「ROI」は何の略で、どんな意味ですか？",
        speechText: "Return on Investment",
        choices: [
            "Return on Investment（投資利益率）",
            "Rate of Internet（インターネット普及率）",
            "Risk of Information（情報リスク）",
            "Record of Income（収入記録）"
        ],
        answer: 0,
        explanation: "ROI = Return on Investment。投資した費用に対してどれだけ利益（return）が得られたかを示す指標です。investment は「投資」。"
    },
    {
        id: "en_004",
        track: "it",
        category: "IT略語×英単語",
        question: "「KPI」は何の略で、どんな意味ですか？",
        speechText: "Key Performance Indicator",
        choices: [
            "Key Performance Indicator（重要業績評価指標）",
            "Knowledge Process Input（知識プロセス入力）",
            "Keep Personal Information（個人情報保護）",
            "Key Program Interface（主要プログラム連携）"
        ],
        answer: 0,
        explanation: "KPI = Key Performance Indicator。目標達成の進み具合を測るための重要な数値指標です。indicator は「指標・目印」。"
    },
    {
        id: "en_005",
        track: "it",
        category: "IT略語×英単語",
        question: "「SaaS」は何の略で、どんな意味ですか？",
        speechText: "Software as a Service",
        choices: [
            "Software as a Service（サービスとしてのソフトウェア）",
            "System and Application Security（システムとアプリの安全性）",
            "Storage as a Server（サーバーとしての記憶装置）",
            "Simple Access and Support（簡易アクセスとサポート）"
        ],
        answer: 0,
        explanation: "SaaS = Software as a Service。ソフトをPCにインストールせず、インターネット経由でサービスとして利用する形態です。"
    },
    {
        id: "en_006",
        track: "it",
        category: "IT略語×英単語",
        question: "「API」は何の略で、どんな意味ですか？",
        speechText: "Application Programming Interface",
        choices: [
            "Application Programming Interface（アプリ同士をつなぐ窓口）",
            "Automatic Process Index（自動処理インデックス）",
            "Advanced Personal Identity（高度な個人認証）",
            "Active Public Internet（公開インターネット回線）"
        ],
        answer: 0,
        explanation: "API = Application Programming Interface。interface は「接点・窓口」。異なるソフトやサービス同士がデータや機能をやり取りする仕組みです。"
    },
    {
        id: "en_007",
        track: "it",
        category: "IT略語×英単語",
        question: "「MVP」はIT開発の文脈では何の略ですか？",
        speechText: "Minimum Viable Product",
        choices: [
            "Minimum Viable Product（実用最小限の製品）",
            "Most Valuable Program（最も高価なプログラム）",
            "Main Virtual Platform（主要仮想基盤）",
            "Mobile Version Plan（モバイル版計画）"
        ],
        answer: 0,
        explanation: "MVP = Minimum Viable Product。minimum は「最小限の」、viable は「実行可能な」。最小限の機能で素早く出して市場の反応を確かめる考え方です。"
    },
    {
        id: "en_008",
        track: "it",
        category: "IT略語×英単語",
        question: "「PoC」は何の略で、どんな意味ですか？",
        speechText: "Proof of Concept",
        choices: [
            "Proof of Concept（概念実証）",
            "Point of Control（制御ポイント）",
            "Plan of Cost（コスト計画）",
            "Process of Coding（コーディング手順）"
        ],
        answer: 0,
        explanation: "PoC = Proof of Concept。proof は「証明」、concept は「構想・概念」。新しい技術やアイデアが実現できるか試作して検証することです。"
    },
    {
        id: "en_009",
        track: "it",
        category: "IT略語×英単語",
        question: "「UX」は何の略で、どんな意味ですか？",
        speechText: "User Experience",
        choices: [
            "User Experience（ユーザー体験）",
            "Universal Extension（汎用拡張機能）",
            "Update Exchange（更新データの交換）",
            "User Execution（ユーザー実行権限）"
        ],
        answer: 0,
        explanation: "UX = User Experience。experience は「体験・経験」。製品やサービスを使ったときにユーザーが感じる使いやすさや満足感全体を指します。"
    },
    {
        id: "en_010",
        track: "it",
        category: "IT略語×英単語",
        question: "「UI」は何の略で、どんな意味ですか？",
        speechText: "User Interface",
        choices: [
            "User Interface（ユーザーとの接点・画面や操作部）",
            "Unit Information（単位情報）",
            "Unique Identifier（一意の識別子）",
            "Upload Index（アップロード一覧）"
        ],
        answer: 0,
        explanation: "UI = User Interface。ボタンの配置や画面デザインなど、ユーザーとシステムが直接やり取りする接点のことです。"
    },
    {
        id: "en_011",
        track: "it",
        category: "IT略語×英単語",
        question: "「CRM」は何の略で、どんな意味ですか？",
        speechText: "Customer Relationship Management",
        choices: [
            "Customer Relationship Management（顧客関係管理）",
            "Cloud Resource Monitor（クラウドリソース監視）",
            "Central Record Memory（中央記録メモリ）",
            "Cost Reduction Method（コスト削減手法）"
        ],
        answer: 0,
        explanation: "CRM = Customer Relationship Management。customer（顧客）との relationship（関係）を管理し、満足度や売上を高める仕組みです。"
    },
    {
        id: "en_012",
        track: "it",
        category: "IT略語×英単語",
        question: "「ERP」は何の略で、どんな意味ですか？",
        speechText: "Enterprise Resource Planning",
        choices: [
            "Enterprise Resource Planning（企業資源計画）",
            "Error Recovery Process（エラー復旧処理）",
            "External Request Protocol（外部要求プロトコル）",
            "Electronic Report Page（電子レポート画面）"
        ],
        answer: 0,
        explanation: "ERP = Enterprise Resource Planning。enterprise（企業）のヒト・モノ・カネといった resource（資源）を統合管理する考え方・システムです。"
    },
    {
        id: "en_013",
        track: "it",
        category: "IT略語×英単語",
        question: "「B2B」は何の略で、どんな取引形態ですか？",
        speechText: "Business to Business",
        choices: [
            "Business to Business（企業間取引）",
            "Back to Basic（基本への回帰）",
            "Browser to Backend（ブラウザとサーバー通信）",
            "Buyer to Bank（購入者と銀行の決済）"
        ],
        answer: 0,
        explanation: "B2B = Business to Business。英語では「to」を同じ発音の「2」で表すことがあります。企業対企業の取引を指します。"
    },
    {
        id: "en_014",
        track: "it",
        category: "IT略語×英単語",
        question: "「FAQ」は何の略で、どんな意味ですか？",
        speechText: "Frequently Asked Questions",
        choices: [
            "Frequently Asked Questions（よくある質問）",
            "Fast Access Queue（高速アクセス待ち行列）",
            "File Archive Quality（ファイル圧縮品質）",
            "First Action Query（初回操作クエリ）"
        ],
        answer: 0,
        explanation: "FAQ = Frequently Asked Questions。frequently は「頻繁に」、asked は「尋ねられた」。よく寄せられる質問と回答のまとめです。"
    },
    {
        id: "en_015",
        track: "it",
        category: "IT略語×英単語",
        question: "「URL」は何の略で、どんな意味ですか？",
        speechText: "Uniform Resource Locator",
        choices: [
            "Uniform Resource Locator（Web上の住所）",
            "User Request Link（ユーザー要求リンク）",
            "Universal Read List（共通閲覧リスト）",
            "Update Reference Log（更新参照ログ）"
        ],
        answer: 0,
        explanation: "URL = Uniform Resource Locator。locator は「場所を示すもの（locate＝場所を特定する）」。Webページなどの場所を表す住所です。"
    },
    {
        id: "en_016",
        track: "it",
        category: "IT略語×英単語",
        question: "「OS」は何の略で、どんな意味ですか？",
        speechText: "Operating System",
        choices: [
            "Operating System（基本ソフトウェア）",
            "Online Service（オンラインサービス）",
            "Open Storage（共有ストレージ）",
            "Output Signal（出力信号）"
        ],
        answer: 0,
        explanation: "OS = Operating System。operate は「動かす・操作する」。Windows や macOS、iOS など、コンピュータ全体を動かす土台となるソフトです。"
    },
    {
        id: "en_017",
        track: "it",
        category: "IT略語×英単語",
        question: "「IoT」は何の略で、どんな意味ですか？",
        speechText: "Internet of Things",
        choices: [
            "Internet of Things（モノのインターネット）",
            "Information of Technology（技術情報）",
            "Input of Terminal（端末の入力）",
            "Index of Traffic（通信量指標）"
        ],
        answer: 0,
        explanation: "IoT = Internet of Things。家電や車など身近な「モノ（things）」がインターネットにつながり、情報をやり取りする仕組みです。"
    },
    {
        id: "en_018",
        track: "it",
        category: "IT略語×英単語",
        question: "「VPN」は何の略で、どんな意味ですか？",
        speechText: "Virtual Private Network",
        choices: [
            "Virtual Private Network（仮想専用線）",
            "Verified Public Node（認証済み公開ノード）",
            "Visual Program Name（画面プログラム名）",
            "Volume Protection Number（容量保護番号）"
        ],
        answer: 0,
        explanation: "VPN = Virtual Private Network。virtual は「仮想の」、private は「専用の」。公衆回線上に暗号化された安全な専用トンネルを作ります。"
    },
    {
        id: "en_019",
        track: "it",
        category: "IT略語×英単語",
        question: "「MFA」は何の略で、どんな意味ですか？",
        speechText: "Multi-Factor Authentication",
        choices: [
            "Multi-Factor Authentication（多要素認証）",
            "Main File Access（主要ファイルアクセス）",
            "Mobile Function App（モバイル機能アプリ）",
            "Managed Folder Area（管理フォルダ領域）"
        ],
        answer: 0,
        explanation: "MFA = Multi-Factor Authentication。multi は「複数の」、factor は「要素」、authentication は「認証」。パスワード＋スマホ認証などの組み合わせです。"
    },
    {
        id: "en_020",
        track: "it",
        category: "IT略語×英単語",
        question: "「BCP」は何の略で、どんな意味ですか？",
        speechText: "Business Continuity Plan",
        choices: [
            "Business Continuity Plan（事業継続計画）",
            "Basic Cloud Platform（基本クラウド基盤）",
            "Backup Copy Process（バックアップ複製処理）",
            "Budget Control Policy（予算管理方針）"
        ],
        answer: 0,
        explanation: "BCP = Business Continuity Plan。continuity は「継続性（continue の名詞形）」。災害や障害が起きても重要な業務を続けるための計画です。"
    },

    // ===============================
    // 2. IT現場フレーズ（20問）
    // ===============================
    {
        id: "en_021",
        track: "it",
        category: "IT現場フレーズ",
        question: "「We will deploy the new version tonight.」の意味はどれですか？",
        speechText: "We will deploy the new version tonight.",
        choices: [
            "今夜、新しいバージョンを本番環境へ反映（デプロイ）します。",
            "今夜、新しいバージョンの開発を中止します。",
            "今夜、古いデータをすべて削除します。",
            "今夜、新しいパソコンを購入します。"
        ],
        answer: 0,
        explanation: "deploy は「配置する・展開する」。IT現場では、開発したシステムやアプリをサーバーに反映して使える状態にすることを指します。"
    },
    {
        id: "en_022",
        track: "it",
        category: "IT現場フレーズ",
        question: "「Let's roll back to the previous version.」の意味はどれですか？",
        speechText: "Let's roll back to the previous version.",
        choices: [
            "前のバージョンに戻しましょう。",
            "次のバージョンへ進みましょう。",
            "パスワードを変更しましょう。",
            "画面を下にスクロールしましょう。"
        ],
        answer: 0,
        explanation: "roll back は「元に戻す」、previous は「前の」。不具合が出たときに直前の安定状態へ戻す操作をロールバックと言います。"
    },
    {
        id: "en_023",
        track: "it",
        category: "IT現場フレーズ",
        question: "「The deadline is next Friday.」の意味はどれですか？",
        speechText: "The deadline is next Friday.",
        choices: [
            "締め切りは来週の金曜日です。",
            "会議は来週の金曜日です。",
            "発売日は来週の金曜日です。",
            "メンテナンスは来週の金曜日です。"
        ],
        answer: 0,
        explanation: "deadline は「締め切り・期限」。プロジェクト管理や日々の業務で最もよく使われる基本単語のひとつです。"
    },
    {
        id: "en_024",
        track: "it",
        category: "IT現場フレーズ",
        question: "「Please back up your data before updating.」の意味はどれですか？",
        speechText: "Please back up your data before updating.",
        choices: [
            "更新する前にデータのバックアップを取ってください。",
            "更新したあとにデータを削除してください。",
            "データを印刷してから提出してください。",
            "更新中は電源を切ってください。"
        ],
        answer: 0,
        explanation: "back up（動詞）で「バックアップを取る」、before updating で「更新する前に」という意味になります。"
    },
    {
        id: "en_025",
        track: "it",
        category: "IT現場フレーズ",
        question: "「We found the root cause of the issue.」の意味はどれですか？",
        speechText: "We found the root cause of the issue.",
        choices: [
            "その問題の根本原因を見つけました。",
            "その問題の担当者を変えました。",
            "その問題を来月に延期しました。",
            "その問題の予算を増やしました。"
        ],
        answer: 0,
        explanation: "root は「根」、cause は「原因」、issue は「問題・課題」。合わせて root cause で「根本原因」という意味になります。"
    },
    {
        id: "en_026",
        track: "it",
        category: "IT現場フレーズ",
        question: "「Access denied.」と画面に表示されたときの意味はどれですか？",
        speechText: "Access denied.",
        choices: [
            "アクセスが拒否されました。",
            "アクセスが完了しました。",
            "アクセスが遅延しています。",
            "アクセス履歴が保存されました。"
        ],
        answer: 0,
        explanation: "deny は「拒否する・否定する」。権限がないフォルダやページを開こうとしたときに表示される定番エラーメッセージです。"
    },
    {
        id: "en_027",
        track: "it",
        category: "IT現場フレーズ",
        question: "「Can you reproduce the bug?」の意味はどれですか？",
        speechText: "Can you reproduce the bug?",
        choices: [
            "そのバグを再現できますか？",
            "そのバグを無視できますか？",
            "そのバグを報告できますか？",
            "そのバグを隠せますか？"
        ],
        answer: 0,
        explanation: "reproduce は「再現する・複製する」。障害調査では、同じ手順で不具合がもう一度起きるか（再現性）の確認がとても重要です。"
    },
    {
        id: "en_028",
        track: "it",
        category: "IT現場フレーズ",
        question: "「The server is currently down for maintenance.」の意味はどれですか？",
        speechText: "The server is currently down for maintenance.",
        choices: [
            "サーバーは現在メンテナンスのため停止中です。",
            "サーバーは現在とても高速に動いています。",
            "サーバーの容量がもうすぐいっぱいです。",
            "サーバーの交換が先ほど終わりました。"
        ],
        answer: 0,
        explanation: "currently は「現在」、be down は「停止している」、maintenance は「保守・メンテナンス」という意味です。"
    },
    {
        id: "en_029",
        track: "it",
        category: "IT現場フレーズ",
        question: "「This feature is out of scope.」の意味はどれですか？",
        speechText: "This feature is out of scope.",
        choices: [
            "この機能は対象範囲外です。",
            "この機能は最優先で実装します。",
            "この機能はすでに完成しています。",
            "この機能は無料で使えます。"
        ],
        answer: 0,
        explanation: "feature は「機能」、scope は「範囲」。out of scope は「今回のプロジェクトや契約の範囲外」という意味でよく使われます。"
    },
    {
        id: "en_030",
        track: "it",
        category: "IT現場フレーズ",
        question: "「Could you review my pull request?」の意味はどれですか？",
        speechText: "Could you review my pull request?",
        choices: [
            "私のプルリクエストをレビューしていただけますか？",
            "私のパソコンを修理していただけますか？",
            "私の休暇申請を承認していただけますか？",
            "私のパスワードをリセットしていただけますか？"
        ],
        answer: 0,
        explanation: "review は「確認・精査する」。GitHubなどの開発現場で、書いたコードの変更（pull request）をチェックしてもらう定番表現です。"
    },
    {
        id: "en_031",
        track: "it",
        category: "IT現場フレーズ",
        question: "「Please clear your browser cache.」の意味はどれですか？",
        speechText: "Please clear your browser cache.",
        choices: [
            "ブラウザのキャッシュを削除してください。",
            "ブラウザを新しくインストールしてください。",
            "ブラウザのウィンドウを閉じてください。",
            "ブラウザの言語設定を変更してください。"
        ],
        answer: 0,
        explanation: "clear は「消去する」、cache は「一時保存データ（キャッシュ）」。画面が更新されないときの定番の案内フレーズです。"
    },
    {
        id: "en_032",
        track: "it",
        category: "IT現場フレーズ",
        question: "「We need to fix this bug as soon as possible.」の意味はどれですか？",
        speechText: "We need to fix this bug as soon as possible.",
        choices: [
            "できるだけ早くこのバグを修正する必要があります。",
            "このバグは来月まで放置しても大丈夫です。",
            "このバグの原因をまだ探す必要はありません。",
            "このバグを新しい機能として追加する必要があります。"
        ],
        answer: 0,
        explanation: "fix は「修正する」、as soon as possible（ASAP）は「できるだけ早く」という頻出表現です。"
    },
    {
        id: "en_033",
        track: "it",
        category: "IT現場フレーズ",
        question: "「Please check the error log.」の意味はどれですか？",
        speechText: "Please check the error log.",
        choices: [
            "エラーログを確認してください。",
            "エラー画面を閉じてください。",
            "エラーの件数を予想してください。",
            "エラーメッセージを翻訳してください。"
        ],
        answer: 0,
        explanation: "log は「記録・履歴」。システムが吐き出す動作記録（ログ）を確認するときに使います。"
    },
    {
        id: "en_034",
        track: "it",
        category: "IT現場フレーズ",
        question: "「This password is invalid.」の意味はどれですか？",
        speechText: "This password is invalid.",
        choices: [
            "このパスワードは無効（誤り）です。",
            "このパスワードはとても安全です。",
            "このパスワードはすでに登録済みです。",
            "このパスワードは有効期限内です。"
        ],
        answer: 0,
        explanation: "valid は「有効な」、in- が付いて invalid は「無効な・正しくない」という意味になります。"
    },
    {
        id: "en_035",
        track: "it",
        category: "IT現場フレーズ",
        question: "「Let's troubleshoot the network issue.」の意味はどれですか？",
        speechText: "Let's troubleshoot the network issue.",
        choices: [
            "ネットワーク障害の原因調査と解決を行いましょう。",
            "ネットワーク契約を解約しましょう。",
            "ネットワークの速度を自慢しましょう。",
            "ネットワーク機器を新しく買いましょう。"
        ],
        answer: 0,
        explanation: "troubleshoot は「トラブルの原因を切り分けて解決する」という意味の動詞です。"
    },
    {
        id: "en_036",
        track: "it",
        category: "IT現場フレーズ",
        question: "「Could you share your screen?」の意味はどれですか？",
        speechText: "Could you share your screen?",
        choices: [
            "画面を共有していただけますか？",
            "画面の明るさを下げていただけますか？",
            "カメラをオンにしていただけますか？",
            "音声をミュートにしていただけますか？"
        ],
        answer: 0,
        explanation: "share は「共有する」、screen は「画面」。オンライン会議で最もよく使うフレーズのひとつです。"
    },
    {
        id: "en_037",
        track: "it",
        category: "IT現場フレーズ",
        question: "「I'll send you the meeting minutes later.」の意味はどれですか？",
        speechText: "I'll send you the meeting minutes later.",
        choices: [
            "あとで会議の議事録を送りますね。",
            "あとで会議の時間を1分延ばしますね。",
            "あとで会議室を予約しますね。",
            "あとで会議をキャンセルしますね。"
        ],
        answer: 0,
        explanation: "minutes は複数形で「議事録」という意味になります（時間の「分」とは別の重要なビジネス用法です）。"
    },
    {
        id: "en_038",
        track: "it",
        category: "IT現場フレーズ",
        question: "「The system is now up and running.」の意味はどれですか？",
        speechText: "The system is now up and running.",
        choices: [
            "システムは現在正常に稼働しています。",
            "システムは現在再起動を繰り返しています。",
            "システムは現在アップグレード待ちです。",
            "システムは現在電源が切れています。"
        ],
        answer: 0,
        explanation: "up and running は「立ち上がって順調に動いている（稼働中）」を表す定番のイディオムです。"
    },
    {
        id: "en_039",
        track: "it",
        category: "IT現場フレーズ",
        question: "「We received a feature request from a user.」の意味はどれですか？",
        speechText: "We received a feature request from a user.",
        choices: [
            "ユーザーから機能追加の要望を受け取りました。",
            "ユーザーから解約の連絡を受け取りました。",
            "ユーザーから請求書を受け取りました。",
            "ユーザーからパスワード変更の通知を受け取りました。"
        ],
        answer: 0,
        explanation: "receive は「受け取る」、feature request は「機能追加のリクエスト・要望」という意味です。"
    },
    {
        id: "en_040",
        track: "it",
        category: "IT現場フレーズ",
        question: "「Please update to the latest version.」の意味はどれですか？",
        speechText: "Please update to the latest version.",
        choices: [
            "最新バージョンにアップデートしてください。",
            "一番古いバージョンに戻してください。",
            "テストバージョンを削除してください。",
            "英語版に切り替えてください。"
        ],
        answer: 0,
        explanation: "latest は「最新の（late の最上級）」。アプリやOSの更新案内で頻出する表現です。"
    },

    // ===============================
    // 3. 日常・仕事会話フレーズ（20問）
    // ===============================
    {
        id: "en_041",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「Sounds good!」はどういうときに使いますか？",
        speechText: "Sounds good!",
        choices: [
            "「いいね！」「了解です！」と相手の提案に賛成するとき",
            "「聞こえにくいです」と音声トラブルを伝えるとき",
            "「お断りします」と丁寧に断るとき",
            "「もう一度言ってください」と聞き返すとき"
        ],
        answer: 0,
        explanation: "It sounds good. の省略形。「良さそうに聞こえる」→「いいね！」「それでOKです」という日常・仕事ともに超頻出の返事です。"
    },
    {
        id: "en_042",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「Let me check.」の意味はどれですか？",
        speechText: "Let me check.",
        choices: [
            "確認させてください（ちょっと確認しますね）。",
            "チェックリストを作ってください。",
            "お会計をお願いします。",
            "私に任せないでください。"
        ],
        answer: 0,
        explanation: "Let me + 動詞の原形 で「私に〜させてください」。即答できないときに「ちょっと確認しますね」と自然に言える便利フレーズです。"
    },
    {
        id: "en_043",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「I'll get back to you soon.」の意味はどれですか？",
        speechText: "I'll get back to you soon.",
        choices: [
            "すぐにお返事（折り返し連絡）しますね。",
            "すぐにあなたの席へ戻りますね。",
            "すぐにそのファイルを返却しますね。",
            "すぐに後ろを向きますね。"
        ],
        answer: 0,
        explanation: "get back to + 人 で「〜に折り返し連絡する・返事をする」。メールでも会話でもよく使われます。"
    },
    {
        id: "en_044",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「Thanks in advance.」の意味はどれですか？",
        speechText: "Thanks in advance.",
        choices: [
            "あらかじめありがとうございます（よろしくお願いいたします）。",
            "先日はありがとうございました。",
            "手伝ってくれて助かりました。",
            "感謝する必要はありません。"
        ],
        answer: 0,
        explanation: "in advance は「あらかじめ・事前に」。何かをお願いするメールやチャットの結びで「よろしくお願いします」のニュアンスで使います。"
    },
    {
        id: "en_045",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「Sorry for the delay.」の意味はどれですか？",
        speechText: "Sorry for the delay.",
        choices: [
            "遅くなってすみません（返信・対応が遅れて申し訳ありません）。",
            "早すぎてすみません。",
            "間違えてすみません。",
            "お邪魔してすみません。"
        ],
        answer: 0,
        explanation: "delay は「遅れ・遅延」。メールの返信や作業が少し遅れたときの定番のひと言です。"
    },
    {
        id: "en_046",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「That makes sense.」の意味はどれですか？",
        speechText: "That makes sense.",
        choices: [
            "なるほど、納得しました（筋が通っていますね）。",
            "それは少し変ですね。",
            "それはとても高価ですね。",
            "それは意味が分かりません。"
        ],
        answer: 0,
        explanation: "make sense で「意味をなす・理にかなっている」。相手の説明に「なるほど！納得！」と返すときの自然な表現です。"
    },
    {
        id: "en_047",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「Feel free to ask me anytime.」の意味はどれですか？",
        speechText: "Feel free to ask me anytime.",
        choices: [
            "いつでも気軽に聞いてくださいね。",
            "今は忙しいのであとで聞いてください。",
            "無料で質問できますよ。",
            "自分で調べてみてくださいね。"
        ],
        answer: 0,
        explanation: "Feel free to + 動詞 で「気軽に〜してください」。とても親切で柔らかい表現です。"
    },
    {
        id: "en_048",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「That works for me.」の意味はどれですか？",
        speechText: "That works for me.",
        choices: [
            "私はそれで大丈夫です（都合がいいです）。",
            "それは私のために働いています。",
            "それは私には難しすぎます。",
            "私はその仕事を引き受けられません。"
        ],
        answer: 0,
        explanation: "work は「機能する・うまくいく」。日程調整などで「その日時で大丈夫です！」と伝えるときの定番フレーズです。"
    },
    {
        id: "en_049",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「I'm on it.」の意味はどれですか？",
        speechText: "I'm on it.",
        choices: [
            "すぐに取りかかります（了解、今やっています）。",
            "私はその上に乗っています。",
            "私はそれを忘れていました。",
            "私はそれに反対です。"
        ],
        answer: 0,
        explanation: "be on it で「それに取り組んでいる・すぐ対応する」。依頼を受けたときに頼もしく返事できる短いフレーズです。"
    },
    {
        id: "en_050",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「Keep me posted.」の意味はどれですか？",
        speechText: "Keep me posted.",
        choices: [
            "また進捗を教えてくださいね。",
            "私に手紙を送ってくださいね。",
            "私をSNSで紹介してくださいね。",
            "私をここに残しておいてくださいね。"
        ],
        answer: 0,
        explanation: "keep + 人 + posted で「〜に最新情報を知らせ続ける」。「何か動きがあったら教えてね」という便利な表現です。"
    },
    {
        id: "en_051",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「Let's wrap up the meeting.」の意味はどれですか？",
        speechText: "Let's wrap up the meeting.",
        choices: [
            "そろそろ会議を締めくくりましょう。",
            "これから会議を始めましょう。",
            "会議をもう1時間延ばしましょう。",
            "会議の内容を録音しましょう。"
        ],
        answer: 0,
        explanation: "wrap up は「包み終える」→「（会議や仕事を）締めくくる・終わらせる」という意味の句動詞です。"
    },
    {
        id: "en_052",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「Good catch!」はどういうときに使いますか？",
        speechText: "Good catch!",
        choices: [
            "「よく気づいたね！」と相手のミス発見や指摘を褒めるとき",
            "「いい買い物したね！」と褒めるとき",
            "「急いで捕まえて！」と叫ぶとき",
            "「またあとで話そう！」と別れるとき"
        ],
        answer: 0,
        explanation: "catch は「見つける・気づく」。資料の誤字やバグを見つけてくれた同僚に「ナイス指摘！よく気づいたね！」と感謝を伝える表現です。"
    },
    {
        id: "en_053",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「No worries.」の意味はどれですか？",
        speechText: "No worries.",
        choices: [
            "大丈夫ですよ・気にしないでください。",
            "とても心配しています。",
            "問題が起きました。",
            "急いで対応してください。"
        ],
        answer: 0,
        explanation: "worry は「心配」。Thank you や Sorry に対するカジュアルで温かい返事（「どういたしまして」「気にしないで」）としてよく使われます。"
    },
    {
        id: "en_054",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「Take your time.」の意味はどれですか？",
        speechText: "Take your time.",
        choices: [
            "急がなくて大丈夫ですよ（ゆっくりどうぞ）。",
            "時間を計ってください。",
            "もう時間がありませんよ。",
            "私の時間を奪わないでください。"
        ],
        answer: 0,
        explanation: "直訳は「あなたの時間を使って」。相手が焦っているときに「ゆっくりでいいよ」と安心させる優しいフレーズです。"
    },
    {
        id: "en_055",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「I'll look into it.」の意味はどれですか？",
        speechText: "I'll look into it.",
        choices: [
            "それについて調べてみますね。",
            "それをじっと見つめますね。",
            "それを楽しみにしていますね。",
            "それをあと回しにしますね。"
        ],
        answer: 0,
        explanation: "look into は「〜の中をのぞき込む」→「詳しく調査する・確認する」という意味の重要句動詞です。"
    },
    {
        id: "en_056",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「Just a quick question.」の意味はどれですか？",
        speechText: "Just a quick question.",
        choices: [
            "ちょっと1つだけ質問いいですか？",
            "すぐに答えてください。",
            "とても難しい質問があります。",
            "質問はありません。"
        ],
        answer: 0,
        explanation: "quick は「ちょっとした・手早い」。チャットや会話の冒頭で気軽に質問を切り出すときの定番フレーズです。"
    },
    {
        id: "en_057",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「Could you clarify that?」の意味はどれですか？",
        speechText: "Could you clarify that?",
        choices: [
            "その点をもう少し詳しく説明していただけますか？",
            "その件はもう忘れていただけますか？",
            "その資料を削除していただけますか？",
            "その予定を確定していただけますか？"
        ],
        answer: 0,
        explanation: "clarify は「明確にする（clear の動詞形）」。曖昧な点を確認したいときに丁寧に使えるビジネス表現です。"
    },
    {
        id: "en_058",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「Let's touch base tomorrow.」の意味はどれですか？",
        speechText: "Let's touch base tomorrow.",
        choices: [
            "明日また軽く連絡を取り合いましょう（状況確認しましょう）。",
            "明日また野球をしましょう。",
            "明日また最初からやり直しましょう。",
            "明日またオフィスを掃除しましょう。"
        ],
        answer: 0,
        explanation: "touch base は野球の「ベースに触れる」が由来で、仕事では「ちょっと連絡を取る・進捗を共有する」という意味で使われます。"
    },
    {
        id: "en_059",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「Long story short, we finished on time.」の意味はどれですか？",
        speechText: "Long story short, we finished on time.",
        choices: [
            "手短に言うと、時間通りに終わりました。",
            "長い話になりますが、時間に遅れました。",
            "物語は短く、とても面白かったです。",
            "時間が足りなかったので途中で終わりました。"
        ],
        answer: 0,
        explanation: "Long story short は「長い話を短くすると」→「要するに・手短に言うと」。on time は「時間通りに」。"
    },
    {
        id: "en_060",
        track: "daily",
        category: "日常・仕事会話フレーズ",
        question: "「Could you share the file with me?」の意味はどれですか？",
        speechText: "Could you share the file with me?",
        choices: [
            "そのファイルを私にも共有していただけますか？",
            "そのファイルを印刷していただけますか？",
            "そのファイルの名前を変えていただけますか？",
            "そのファイルを圧縮していただけますか？"
        ],
        answer: 0,
        explanation: "share A with B で「AをBと共有する」。Cloud Drive などで資料を送ってもらうときの基本表現です。"
    },

    // ===============================
    // 4. 日常英会話・基本表現（20問）
    // ===============================
    {
        id: "en_061",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「How's it going?」はどういう意味のあいさつですか？",
        speechText: "How's it going?",
        choices: [
            "調子はどう？（元気？）",
            "どこへ行くところですか？",
            "どうやってそこへ行きますか？",
            "何時に出発しますか？"
        ],
        answer: 0,
        explanation: "How is it going? の短縮形で、「最近どう？」「調子はどう？」と親しい相手や同僚に気軽に聞く定番のあいさつです。"
    },
    {
        id: "en_062",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「I'm just looking, thank you.」はどんな場面で使いますか？",
        speechText: "I'm just looking, thank you.",
        choices: [
            "お店で店員に声をかけられたとき「見ているだけです、ありがとう」と伝えるとき",
            "探し物が見つかったときに店員へ報告するとき",
            "商品を試着したいと頼むとき",
            "お会計をお願いするとき"
        ],
        answer: 0,
        explanation: "just は「ただ〜だけ」。お店で May I help you?（何かお探しですか？）と聞かれたときに、丁寧に「見ているだけです」と返す定番表現です。"
    },
    {
        id: "en_063",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「Could you speak a little slower?」の意味はどれですか？",
        speechText: "Could you speak a little slower?",
        choices: [
            "もう少しゆっくり話していただけますか？",
            "もう少し大きな声で話していただけますか？",
            "もう少し短い言葉で話していただけますか？",
            "もう少し小さい声で話していただけますか？"
        ],
        answer: 0,
        explanation: "a little slower は「少しだけゆっくり」。英会話で相手の話すスピードが速いときにとても役立つ丁寧なお願い表現です。"
    },
    {
        id: "en_064",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「What do you mean by that?」の意味はどれですか？",
        speechText: "What do you mean by that?",
        choices: [
            "それはどういう意味ですか？",
            "それは誰が言ったのですか？",
            "それはいつ決まったのですか？",
            "それはどこで買ったのですか？"
        ],
        answer: 0,
        explanation: "mean は「〜を意味する」。相手の発言の意図や意味を聞き返したいときに使える自然な表現です。"
    },
    {
        id: "en_065",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「I'm looking forward to the weekend.」の意味はどれですか？",
        speechText: "I'm looking forward to the weekend.",
        choices: [
            "週末を楽しみにしています。",
            "週末の予定を忘れていました。",
            "週末は仕事で忙しくなりそうです。",
            "週末の天気を心配しています。"
        ],
        answer: 0,
        explanation: "look forward to + 名詞 / 動詞ing で「〜を楽しみにしている」。日常会話でもメールでも非常によく使われます。"
    },
    {
        id: "en_066",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「Excuse me, how do I get to the station?」の意味はどれですか？",
        speechText: "Excuse me, how do I get to the station?",
        choices: [
            "すみません、駅にはどうやって行けばいいですか？",
            "すみません、駅まであと何分かかりますか？",
            "すみません、次の電車は何時ですか？",
            "すみません、ここは駅ですか？"
        ],
        answer: 0,
        explanation: "how do I get to 〜? は「〜へはどうやって行きますか？」と道を尋ねるときの定番フレーズです。"
    },
    {
        id: "en_067",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「Can I have the check, please?」はどんな場面で使いますか？",
        speechText: "Can I have the check, please?",
        choices: [
            "レストランなどでお会計（伝票）をお願いするとき",
            "おすすめメニューを教えてほしいとき",
            "お水のおかわりをお願いするとき",
            "席を予約したいとき"
        ],
        answer: 0,
        explanation: "check（または bill）は「お会計・勘定書き」。食事が終わって支払いをしたいときに使う表現です。"
    },
    {
        id: "en_068",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「It's up to you.」の意味はどれですか？",
        speechText: "It's up to you.",
        choices: [
            "あなた次第です（お任せします）。",
            "あなたのおかげです。",
            "あなたの後ろにあります。",
            "あなたが正しいです。"
        ],
        answer: 0,
        explanation: "be up to + 人 で「〜次第である・〜が決めること」。ランチのお店選びなどで「任せるよ」と答えるときに使えます。"
    },
    {
        id: "en_069",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「I didn't catch that.」の意味はどれですか？",
        speechText: "I didn't catch that.",
        choices: [
            "すみません、今の言葉が聞き取れませんでした。",
            "ボールを受け取れませんでした。",
            "電車に間に合いませんでした。",
            "そのニュースを知りませんでした。"
        ],
        answer: 0,
        explanation: "catch には「（言葉を）聞き取る・理解する」という意味もあります。相手の話が聞き取れなかったときの自然な聞き返しです。"
    },
    {
        id: "en_070",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「I'm running late.」の意味はどれですか？",
        speechText: "I'm running late.",
        choices: [
            "少し遅れそうです（遅刻しそうです）。",
            "毎日ジョギングをしています。",
            "とても早く到着しました。",
            "今すぐ帰り支度をします。"
        ],
        answer: 0,
        explanation: "run late で「予定より遅れる」。待ち合わせに少し遅れそうなときに I'm running a few minutes late.（数分遅れます）のように使います。"
    },
    {
        id: "en_071",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「Thank you for having me.」はどんなときに使いますか？",
        speechText: "Thank you for having me.",
        choices: [
            "誰かの家や食事・集まりに招かれたあとのお礼として",
            "プレゼントを受け取ったときのお礼として",
            "荷物を運んでもらったときのお礼として",
            "道案内をしてもらったときのお礼として"
        ],
        answer: 0,
        explanation: "have + 人 には「（客として）招く・もてなす」という意味があり、「お招きいただきありがとうございます」という丁寧なお礼になります。"
    },
    {
        id: "en_072",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「It looks like it's going to rain.」の意味はどれですか？",
        speechText: "It looks like it's going to rain.",
        choices: [
            "雨が降りそうですね。",
            "さっき雨がやみましたね。",
            "とてもきれいな青空ですね。",
            "傘を忘れてしまいました。"
        ],
        answer: 0,
        explanation: "It looks like 〜 は「〜のようだ・〜になりそうだ」。天気の話題でよく使う便利な表現です。"
    },
    {
        id: "en_073",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「I'm not feeling well today.」の意味はどれですか？",
        speechText: "I'm not feeling well today.",
        choices: [
            "今日はあまり体調が良くありません。",
            "今日はとても気分がいいです。",
            "今日は食欲がすごいあります。",
            "今日はよく眠れました。"
        ],
        answer: 0,
        explanation: "feel well で「体調が良い・気分が良い」。I'm not feeling well. は具合が悪いことを伝えるときの定番表現です。"
    },
    {
        id: "en_074",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「Make yourself at home.」の意味はどれですか？",
        speechText: "Make yourself at home.",
        choices: [
            "どうぞ自分の家のようにくつろいでください。",
            "早く家に帰ってください。",
            "部屋の掃除を手伝ってください。",
            "家の鍵を閉めてください。"
        ],
        answer: 0,
        explanation: "自宅にいるような気分にさせる＝「どうぞ楽にしてください・おくつろぎください」というおもてなしのフレーズです。"
    },
    {
        id: "en_075",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「Let's call it a day.」の意味はどれですか？",
        speechText: "Let's call it a day.",
        choices: [
            "今日はこのくらいで終わりにしましょう。",
            "今日の日付を確認しましょう。",
            "明日もう一度電話しましょう。",
            "一日中がんばりましょう。"
        ],
        answer: 0,
        explanation: "call it a day は「今日の作業・勉強をここまでにする」という定番イディオムです。"
    },
    {
        id: "en_076",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「That reminds me...」はどういうときに使いますか？",
        speechText: "That reminds me...",
        choices: [
            "「そういえば思い出したんだけど…」と話を切り出すとき",
            "「それはもう忘れてください」と伝えるとき",
            "「とても懐かしい写真ですね」と褒めるとき",
            "「明日の朝起こしてください」と頼むとき"
        ],
        answer: 0,
        explanation: "remind は「思い出させる」。相手の言葉で別のことを思い出したときに「それで思い出したけど…」と自然に話題をつなげます。"
    },
    {
        id: "en_077",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「I'll take the same thing.」はどんな場面で使いますか？",
        speechText: "I'll take the same thing.",
        choices: [
            "カフェやレストランで「私も同じものをください」と注文するとき",
            "お店で返品をお願いするとき",
            "同じ道を通って帰るとき",
            "同じ映画を2回見るとき"
        ],
        answer: 0,
        explanation: "take は注文で「〜にする」の意味で使われます。前の人と同じメニューを頼むときにとても便利です。"
    },
    {
        id: "en_078",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「Take care!」はどういう意味のあいさつですか？",
        speechText: "Take care!",
        choices: [
            "気をつけてね！／じゃあまたね！（別れ際のあいさつ）",
            "しっかり見張っていてください！",
            "すぐに病院へ行ってください！",
            "荷物を大切に運んでください！"
        ],
        answer: 0,
        explanation: "別れ際に「体や安全に気をつけてね」「またね」と温かく送り出すときによく使う表現です。"
    },
    {
        id: "en_079",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「I'm used to waking up early.」の意味はどれですか？",
        speechText: "I'm used to waking up early.",
        choices: [
            "早起きには慣れています。",
            "以前はよく早起きしていました。",
            "早起きするのがとても苦手です。",
            "明日だけ早起きする予定です。"
        ],
        answer: 0,
        explanation: "be used to + 動詞ing / 名詞 で「〜に慣れている」。used to + 動詞の原形（以前は〜していた）との違いも重要な中学・高校英文法です。"
    },
    {
        id: "en_080",
        track: "daily",
        category: "日常英会話・基本表現",
        question: "「Have a great weekend!」の意味はどれですか？",
        speechText: "Have a great weekend!",
        choices: [
            "よい週末をお過ごしください！",
            "週末はどこへ旅行しますか？",
            "週末はとても楽しかったです！",
            "週末まで仕事を続けましょう！"
        ],
        answer: 0,
        explanation: "金曜日の帰り際などに「よい週末を！」と声をかける、日常・職場のどちらでも使える定番のあいさつです。"
    }
];
