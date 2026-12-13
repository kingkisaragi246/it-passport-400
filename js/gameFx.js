// ===============================
// Game FX Engine（効果音・紙吹雪・コンボ演出）
// 外部音声ファイル不要の Web Audio API シンセサイザー + Canvas Confetti
// ===============================

const GAME_FX_MUTE_KEY = "itpassport400_se_muted";

const GameFX = (() => {
    let audioCtx = null;

    function getAudioContext() {
        if (typeof window === "undefined") return null;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        if (!audioCtx) {
            audioCtx = new AudioCtx();
        }
        if (audioCtx.state === "suspended") {
            audioCtx.resume().catch(() => {});
        }
        return audioCtx;
    }

    function isMuted() {
        try {
            return localStorage.getItem(GAME_FX_MUTE_KEY) === "1";
        } catch {
            return false;
        }
    }

    function setMuted(muted) {
        try {
            localStorage.setItem(GAME_FX_MUTE_KEY, muted ? "1" : "0");
        } catch {
            // ignore
        }
    }

    function toggleMute() {
        const next = !isMuted();
        setMuted(next);
        if (!next) {
            playClick();
        }
        return next;
    }

    function playTone(freq, duration, type = "sine", startOffset = 0, volume = 0.14) {
        if (isMuted()) return;
        const ctx = getAudioContext();
        if (!ctx) return;

        try {
            const now = ctx.currentTime + startOffset;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(now);
            osc.stop(now + duration + 0.02);
        } catch {
            // ignore audio errors
        }
    }

    function playClick() {
        playTone(660, 0.06, "triangle", 0, 0.08);
    }

    // コンボ数に応じて音階が上昇する正解サウンド（ペンタトニックスケール）
    const SCALE_FREQS = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

    function playCorrect(combo = 1) {
        if (isMuted()) return;
        const idx = Math.min(Math.max(combo - 1, 0), SCALE_FREQS.length - 1);
        const baseFreq = SCALE_FREQS[idx];
        playTone(baseFreq, 0.14, "triangle", 0, 0.15);
        playTone(baseFreq * 1.25, 0.18, "sine", 0.07, 0.12);

        if (combo > 0 && combo % 5 === 0) {
            // 5コンボ節目の追加キラキラ音
            playTone(baseFreq * 1.5, 0.24, "sine", 0.14, 0.13);
        }
    }

    function playWrong() {
        if (isMuted()) return;
        playTone(220, 0.16, "sawtooth", 0, 0.07);
        playTone(175, 0.22, "sawtooth", 0.1, 0.06);
    }

    function playFanfare() {
        if (isMuted()) return;
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((f, i) => {
            playTone(f, 0.22, "triangle", i * 0.09, 0.14);
        });
        playTone(1046.5, 0.45, "sine", 0.36, 0.16);
    }

    // 画面上を舞う軽量紙吹雪
    function launchConfetti(pieceCount = 65) {
        if (typeof document === "undefined") return;

        const canvas = document.createElement("canvas");
        canvas.style.position = "fixed";
        canvas.style.inset = "0";
        canvas.style.width = "100%";
        canvas.style.height = "100%";
        canvas.style.pointerEvents = "none";
        canvas.style.zIndex = "9999";
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        document.body.appendChild(canvas);

        const ctx = canvas.getContext("2d");
        const colors = ["#ff5252", "#ffca28", "#66bb6a", "#42a5f5", "#ab47bc", "#26c6da"];
        const pieces = Array.from({ length: pieceCount }, () => ({
            x: Math.random() * canvas.width,
            y: -20 - Math.random() * 120,
            w: 7 + Math.random() * 6,
            h: 4 + Math.random() * 5,
            vx: (Math.random() - 0.5) * 4,
            vy: 3 + Math.random() * 4.5,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.2,
            color: colors[Math.floor(Math.random() * colors.length)]
        }));

        let frame = 0;
        const maxFrames = 140;

        function tick() {
            frame++;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const alpha = frame > maxFrames - 30 ? Math.max(0, (maxFrames - frame) / 30) : 1;
            ctx.globalAlpha = alpha;

            pieces.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.08;
                p.rot += p.vRot;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                ctx.restore();
            });

            if (frame < maxFrames) {
                requestAnimationFrame(tick);
            } else {
                canvas.remove();
            }
        }

        requestAnimationFrame(tick);
    }

    // フローティング演出テキスト（+3 COMBO! / ⚡ LIGHTNING! など）
    function showFloatingBadge(text, variant = "combo") {
        if (typeof document === "undefined" || !text) return;

        const el = document.createElement("div");
        el.className = `gameFloatingBadge gameFloatingBadge_${variant}`;
        el.textContent = text;
        el.style.position = "fixed";
        el.style.left = "50%";
        el.style.top = "22%";
        el.style.transform = "translate(-50%, 0) scale(0.85)";
        el.style.zIndex = "9998";
        el.style.pointerEvents = "none";
        el.style.padding = "8px 18px";
        el.style.borderRadius = "999px";
        el.style.fontWeight = "800";
        el.style.fontSize = "16px";
        el.style.letterSpacing = "0.03em";
        el.style.boxShadow = "0 8px 20px rgba(0,0,0,0.18)";
        el.style.transition = "transform 0.55s cubic-bezier(.2,.8,.2,1), opacity 0.55s ease";
        el.style.opacity = "1";

        if (variant === "speed") {
            el.style.background = "linear-gradient(135deg, #ffb300, #ff6f00)";
            el.style.color = "#fff";
        } else if (variant === "clear") {
            el.style.background = "linear-gradient(135deg, #2e7d32, #66bb6a)";
            el.style.color = "#fff";
        } else {
            el.style.background = "linear-gradient(135deg, #ff5722, #ff9800)";
            el.style.color = "#fff";
        }

        document.body.appendChild(el);

        requestAnimationFrame(() => {
            el.style.transform = "translate(-50%, -36px) scale(1.06)";
            setTimeout(() => {
                el.style.opacity = "0";
            }, 350);
            setTimeout(() => {
                el.remove();
            }, 900);
        });
    }

    return {
        isMuted,
        setMuted,
        toggleMute,
        playClick,
        playCorrect,
        playWrong,
        playFanfare,
        launchConfetti,
        showFloatingBadge
    };
})();
