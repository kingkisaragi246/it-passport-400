// ===============================
// 毎日のタイピング練習データ（全60問）
// 3ジャンル × 各20問：
//  1. IT英単語
//  2. IT現場フレーズ
//  3. 日常英語フレーズ
// ※ text は半角英小文字と半角スペースのみで構成
// ===============================

const TYPING_DAILY_CATEGORIES = [
    "IT英単語",
    "IT現場フレーズ",
    "日常英語フレーズ"
];

const typingDailyQuestions = [
    // ===============================
    // 1. IT英単語（20問）
    // ===============================
    {
        id: "tp_001",
        category: "IT英単語",
        text: "firewall",
        meaning: "ファイアウォール（不正アクセスを防ぐ防火壁）",
        hint: "fire（火）+ wall（壁）"
    },
    {
        id: "tp_002",
        category: "IT英単語",
        text: "database",
        meaning: "データベース（整理されたデータの集合）",
        hint: "data + base（土台・拠点）"
    },
    {
        id: "tp_003",
        category: "IT英単語",
        text: "algorithm",
        meaning: "アルゴリズム（問題解決の手順・計算方法）",
        hint: "プログラミングの基本手順"
    },
    {
        id: "tp_004",
        category: "IT英単語",
        text: "encryption",
        meaning: "暗号化（データを第三者に読めない形に変換すること）",
        hint: "encrypt（暗号化する）の名詞形"
    },
    {
        id: "tp_005",
        category: "IT英単語",
        text: "authentication",
        meaning: "認証（本人や正当性を確認すること）",
        hint: "MFAのAにあたる単語"
    },
    {
        id: "tp_006",
        category: "IT英単語",
        text: "bandwidth",
        meaning: "帯域幅（ネットワークで一度に送れるデータ量）",
        hint: "band（帯）+ width（幅）"
    },
    {
        id: "tp_007",
        category: "IT英単語",
        text: "architecture",
        meaning: "アーキテクチャ（システム全体の設計構造）",
        hint: "元は「建築様式」の意味"
    },
    {
        id: "tp_008",
        category: "IT英単語",
        text: "vulnerability",
        meaning: "脆弱性（セキュリティ上の弱点）",
        hint: "vulnerable（傷つきやすい）の名詞形"
    },
    {
        id: "tp_009",
        category: "IT英単語",
        text: "backup",
        meaning: "バックアップ（予備データの複製・保管）",
        hint: "back + up"
    },
    {
        id: "tp_010",
        category: "IT英単語",
        text: "interface",
        meaning: "インタフェース（機器や人をつなぐ接点）",
        hint: "API / UI の I にあたる単語"
    },
    {
        id: "tp_011",
        category: "IT英単語",
        text: "protocol",
        meaning: "プロトコル（通信の約束事・規約）",
        hint: "HTTP / TCP の P"
    },
    {
        id: "tp_012",
        category: "IT英単語",
        text: "deployment",
        meaning: "デプロイ（システムを本番環境に配置・公開すること）",
        hint: "deploy の名詞形"
    },
    {
        id: "tp_013",
        category: "IT英単語",
        text: "repository",
        meaning: "リポジトリ（コードやデータを保管する貯蔵庫）",
        hint: "GitHub でよく使う単語"
    },
    {
        id: "tp_014",
        category: "IT英単語",
        text: "availability",
        meaning: "可用性（システムが止まらず使える状態であること）",
        hint: "情報セキュリティ3要素 CIA の A"
    },
    {
        id: "tp_015",
        category: "IT英単語",
        text: "integrity",
        meaning: "完全性（データが改ざんされず正確であること）",
        hint: "情報セキュリティ3要素 CIA の I"
    },
    {
        id: "tp_016",
        category: "IT英単語",
        text: "confidentiality",
        meaning: "機密性（許可された人だけが情報を見られること）",
        hint: "情報セキュリティ3要素 CIA の C"
    },
    {
        id: "tp_017",
        category: "IT英単語",
        text: "virtualization",
        meaning: "仮想化（1台の物理マシンを論理的に複数に見せる技術）",
        hint: "virtual（仮想の）+ ization"
    },
    {
        id: "tp_018",
        category: "IT英単語",
        text: "maintenance",
        meaning: "メンテナンス（保守・点検作業）",
        hint: "e と a の綴りに注意"
    },
    {
        id: "tp_019",
        category: "IT英単語",
        text: "compliance",
        meaning: "コンプライアンス（法令や社内ルールの遵守）",
        hint: "comply（従う）の名詞形"
    },
    {
        id: "tp_020",
        category: "IT英単語",
        text: "scalability",
        meaning: "拡張性（負荷に応じてシステム規模を柔軟に伸ばせる性質）",
        hint: "scale（規模）+ ability（能力）"
    },

    // ===============================
    // 2. IT現場フレーズ（20問）
    // ===============================
    {
        id: "tp_021",
        category: "IT現場フレーズ",
        text: "check the error log",
        meaning: "エラーログを確認する",
        hint: "不具合調査の第一歩"
    },
    {
        id: "tp_022",
        category: "IT現場フレーズ",
        text: "deploy to production",
        meaning: "本番環境へデプロイ（反映）する",
        hint: "production は「本番環境」"
    },
    {
        id: "tp_023",
        category: "IT現場フレーズ",
        text: "clear browser cache",
        meaning: "ブラウザのキャッシュを消去する",
        hint: "表示が更新されないときの定番対応"
    },
    {
        id: "tp_024",
        category: "IT現場フレーズ",
        text: "review pull request",
        meaning: "プルリクエストをレビューする",
        hint: "コード変更の確認依頼"
    },
    {
        id: "tp_025",
        category: "IT現場フレーズ",
        text: "fix the bug soon",
        meaning: "そのバグをすぐ修正する",
        hint: "fix = 修正する"
    },
    {
        id: "tp_026",
        category: "IT現場フレーズ",
        text: "share your screen",
        meaning: "画面を共有する",
        hint: "オンライン会議の定番"
    },
    {
        id: "tp_027",
        category: "IT現場フレーズ",
        text: "back up your data",
        meaning: "データのバックアップを取る",
        hint: "更新前に行う大事な作業"
    },
    {
        id: "tp_028",
        category: "IT現場フレーズ",
        text: "update to latest",
        meaning: "最新版へアップデートする",
        hint: "latest = 最新の"
    },
    {
        id: "tp_029",
        category: "IT現場フレーズ",
        text: "find the root cause",
        meaning: "根本原因を見つける",
        hint: "root（根）+ cause（原因）"
    },
    {
        id: "tp_030",
        category: "IT現場フレーズ",
        text: "reset the password",
        meaning: "パスワードをリセットする",
        hint: "ログインできないときの対応"
    },
    {
        id: "tp_031",
        category: "IT現場フレーズ",
        text: "restart the server",
        meaning: "サーバーを再起動する",
        hint: "re + start"
    },
    {
        id: "tp_032",
        category: "IT現場フレーズ",
        text: "run unit tests",
        meaning: "単体テストを実行する",
        hint: "unit test = 単体テスト"
    },
    {
        id: "tp_033",
        category: "IT現場フレーズ",
        text: "send meeting minutes",
        meaning: "会議の議事録を送る",
        hint: "minutes（複数形）= 議事録"
    },
    {
        id: "tp_034",
        category: "IT現場フレーズ",
        text: "out of scope",
        meaning: "対象範囲外",
        hint: "scope = 範囲"
    },
    {
        id: "tp_035",
        category: "IT現場フレーズ",
        text: "up and running",
        meaning: "正常に稼働している",
        hint: "サーバー立ち上げ完了の表現"
    },
    {
        id: "tp_036",
        category: "IT現場フレーズ",
        text: "check network status",
        meaning: "ネットワーク状態を確認する",
        hint: "通信トラブル時の切り分け"
    },
    {
        id: "tp_037",
        category: "IT現場フレーズ",
        text: "push to main branch",
        meaning: "main ブランチへプッシュする",
        hint: "Git の公開手順"
    },
    {
        id: "tp_038",
        category: "IT現場フレーズ",
        text: "save the file",
        meaning: "ファイルを保存する",
        hint: "基本操作の英語表現"
    },
    {
        id: "tp_039",
        category: "IT現場フレーズ",
        text: "merge the changes",
        meaning: "変更を統合（マージ）する",
        hint: "merge = 統合する"
    },
    {
        id: "tp_040",
        category: "IT現場フレーズ",
        text: "access is denied",
        meaning: "アクセスが拒否されている",
        hint: "権限不足のエラー表示"
    },

    // ===============================
    // 3. 日常英語フレーズ（20問）
    // ===============================
    {
        id: "tp_041",
        category: "日常英語フレーズ",
        text: "sounds good to me",
        meaning: "私には良さそうに思えます（それで賛成です）",
        hint: "相手の提案への同意"
    },
    {
        id: "tp_042",
        category: "日常英語フレーズ",
        text: "let me check",
        meaning: "確認させてください",
        hint: "即答できないときのひと言"
    },
    {
        id: "tp_043",
        category: "日常英語フレーズ",
        text: "thanks in advance",
        meaning: "あらかじめありがとうございます（よろしくお願いします）",
        hint: "依頼メールの結び表現"
    },
    {
        id: "tp_044",
        category: "日常英語フレーズ",
        text: "sorry for the delay",
        meaning: "遅くなってすみません",
        hint: "delay = 遅れ"
    },
    {
        id: "tp_045",
        category: "日常英語フレーズ",
        text: "that makes sense",
        meaning: "なるほど、納得しました",
        hint: "make sense = 筋が通っている"
    },
    {
        id: "tp_046",
        category: "日常英語フレーズ",
        text: "take your time",
        meaning: "急がなくて大丈夫ですよ（ゆっくりどうぞ）",
        hint: "相手を安心させる表現"
    },
    {
        id: "tp_047",
        category: "日常英語フレーズ",
        text: "no worries at all",
        meaning: "まったく気にしないでください",
        hint: "優しい返事の定番"
    },
    {
        id: "tp_048",
        category: "日常英語フレーズ",
        text: "keep me posted",
        meaning: "また進捗を教えてください",
        hint: "最新情報の共有を頼むとき"
    },
    {
        id: "tp_049",
        category: "日常英語フレーズ",
        text: "just a quick question",
        meaning: "ちょっと1つだけ質問いいですか",
        hint: "質問を切り出す定番フレーズ"
    },
    {
        id: "tp_050",
        category: "日常英語フレーズ",
        text: "have a great weekend",
        meaning: "よい週末をお過ごしください",
        hint: "金曜日のあいさつ"
    },
    {
        id: "tp_051",
        category: "日常英語フレーズ",
        text: "how is it going",
        meaning: "調子はどうですか",
        hint: "カジュアルな挨拶"
    },
    {
        id: "tp_052",
        category: "日常英語フレーズ",
        text: "it is up to you",
        meaning: "あなた次第です（お任せします）",
        hint: "up to + 人"
    },
    {
        id: "tp_053",
        category: "日常英語フレーズ",
        text: "i am running late",
        meaning: "少し遅れそうです",
        hint: "待ち合わせ前の連絡"
    },
    {
        id: "tp_054",
        category: "日常英語フレーズ",
        text: "let us call it a day",
        meaning: "今日はこのくらいで終わりにしましょう",
        hint: "作業や勉強を切り上げるとき"
    },
    {
        id: "tp_055",
        category: "日常英語フレーズ",
        text: "make yourself at home",
        meaning: "どうぞくつろいでください",
        hint: "おもてなしの表現"
    },
    {
        id: "tp_056",
        category: "日常英語フレーズ",
        text: "feel free to ask",
        meaning: "気軽に聞いてくださいね",
        hint: "feel free to + 動詞"
    },
    {
        id: "tp_057",
        category: "日常英語フレーズ",
        text: "that works for me",
        meaning: "私はそれで都合がいいです",
        hint: "日程調整の返事"
    },
    {
        id: "tp_058",
        category: "日常英語フレーズ",
        text: "i will look into it",
        meaning: "それについて調べてみますね",
        hint: "look into = 調査する"
    },
    {
        id: "tp_059",
        category: "日常英語フレーズ",
        text: "could you speak slower",
        meaning: "もう少しゆっくり話していただけますか",
        hint: "英語が速いときの頼み方"
    },
    {
        id: "tp_060",
        category: "日常英語フレーズ",
        text: "see you next time",
        meaning: "また次回お会いしましょう",
        hint: "別れ際のあいさつ"
    }
];
