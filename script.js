const ASSETS = {
    egg: "./assets/egg_pixel_art_1778242259715.png",
    baby: "./assets/baby_pixel_art_1778242272095.png",
    adult: "./assets/adult_pixel_art_1778242286324.png",
    poop: "./assets/poop_pixel_art_1778242301090.png"
};

const EVOLUTION_DEX = [
    { id: 'baby_normal', name: 'スライムベビー', base: 'baby', filter: '' },
    { id: 'baby_fire', name: 'ファイアスライム', base: 'baby', filter: 'hue-rotate(330deg) saturate(2)' },
    { id: 'baby_water', name: 'アクアスライム', base: 'baby', filter: 'hue-rotate(200deg)' },
    { id: 'baby_nature', name: 'リーフスライム', base: 'baby', filter: 'hue-rotate(90deg)' },
    { id: 'baby_dark', name: 'ダークスライム', base: 'baby', filter: 'grayscale(100%) brightness(0.5)' },
    { id: 'baby_light', name: 'ホーリーフレア', base: 'baby', filter: 'brightness(2) drop-shadow(0 0 5px white)' },
    { id: 'baby_sick', name: 'ゲホゲホベビー', base: 'baby', filter: 'sepia(1) hue-rotate(60deg) saturate(2)' },
    { id: 'baby_fat', name: 'ぽっちゃりベビー', base: 'baby', filter: 'scale(1.2)' },
    { id: 'baby_gold', name: 'ゴールデンスライム', base: 'baby', filter: 'sepia(1) saturate(5) hue-rotate(10deg)' },
    { id: 'baby_alien', name: 'エイリアンベビー', base: 'baby', filter: 'invert(1) hue-rotate(180deg)' },

    { id: 'adult_normal', name: 'レッドドラゴン', base: 'adult', filter: '' },
    { id: 'adult_blue', name: 'ブルードラゴン', base: 'adult', filter: 'hue-rotate(220deg)' },
    { id: 'adult_green', name: 'グリーンドラゴン', base: 'adult', filter: 'hue-rotate(120deg)' },
    { id: 'adult_dark', name: 'シャドウドラゴン', base: 'adult', filter: 'grayscale(100%) brightness(0.4)' },
    { id: 'adult_light', name: 'パラディンドラゴン', base: 'adult', filter: 'brightness(1.5) drop-shadow(0 0 10px white)' },
    { id: 'adult_gold', name: 'エンペラードラゴン', base: 'adult', filter: 'sepia(1) saturate(5) hue-rotate(15deg)' },
    { id: 'adult_toxic', name: 'ポイズンドラゴン', base: 'adult', filter: 'sepia(1) hue-rotate(280deg) saturate(3)' },
    { id: 'adult_crystal', name: 'クリスタルドラゴン', base: 'adult', filter: 'saturate(0.2) brightness(1.8) drop-shadow(0 0 15px cyan)' },
    { id: 'adult_fat', name: 'メタボドラゴン', base: 'adult', filter: 'scale(1.3)' },
    { id: 'adult_zombie', name: 'ゾンビドラゴン', base: 'adult', filter: 'hue-rotate(100deg) brightness(0.6) saturate(0.5)' },
    
    { id: 'adult_ninja', name: 'ニンジャドラゴン', base: 'adult', filter: 'grayscale(1) contrast(2)' },
    { id: 'adult_mech', name: 'メカドラゴン', base: 'adult', filter: 'sepia(0.5) hue-rotate(180deg) contrast(1.5)' },
    { id: 'adult_rainbow', name: 'レインボードラゴン', base: 'adult', filter: 'saturate(3) hue-rotate(45deg)' },
    { id: 'adult_magma', name: 'マグマドラゴン', base: 'adult', filter: 'saturate(3) brightness(0.8) contrast(1.5)' },
    { id: 'adult_ice', name: 'アイスドラゴン', base: 'adult', filter: 'hue-rotate(200deg) brightness(1.5)' },
    { id: 'adult_electric', name: 'サンダードラゴン', base: 'adult', filter: 'hue-rotate(60deg) saturate(3) brightness(1.2)' },
    { id: 'adult_fairy', name: 'フェアリードラゴン', base: 'adult', filter: 'hue-rotate(280deg) brightness(1.2) drop-shadow(0 0 8px pink)' },
    { id: 'adult_ghost', name: 'ゴーストドラゴン', base: 'adult', filter: 'opacity(0.6) grayscale(1)' },
    { id: 'adult_poop', name: 'ウンチバケモノ', base: 'poop', filter: 'scale(2.5)' },
    { id: 'adult_god', name: 'ゴッドドラゴン', base: 'adult', filter: 'sepia(1) saturate(5) hue-rotate(10deg) drop-shadow(0 0 20px yellow) scale(1.2)' }
];

let state = {
    hunger: 100, happiness: 100, health: 100, age: 0, weight: 10,
    isSleeping: false, poops: 0, weather: 'clear', umbrella: false,
    stageId: 'egg', ailments: [], 
    history: { totalHunger: 0, totalHappiness: 0, sickCount: 0, ticks: 0, mgPlays: 0 }
};

let gameInterval = null;
let isMinigameActive = false;
let audioCtx;
let bgmInterval = null;
let isBgmOn = true;

const notes = [
    {f: 261.63, d: 0.2}, {f: 329.63, d: 0.2}, {f: 392.00, d: 0.2}, {f: 523.25, d: 0.4},
    {f: 392.00, d: 0.2}, {f: 329.63, d: 0.2}, {f: 261.63, d: 0.4}
];
let noteIndex = 0;

function initAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
}

function playTone(freq, type, duration, vol=0.05) {
    if (!audioCtx || !isBgmOn) return;
    try {
        const osc = audioCtx.createOscillator(); const gain = audioCtx.createGain();
        osc.type = type; osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(vol, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(); osc.stop(audioCtx.currentTime + duration);
    } catch(e) {}
}

function playSFX(type) {
    if (!audioCtx) return;
    if (type === 'action') playTone(600, 'square', 0.1, 0.1);
    if (type === 'error') playTone(150, 'sawtooth', 0.3, 0.1);
    if (type === 'success') { playTone(400, 'square', 0.1, 0.1); setTimeout(() => playTone(600, 'square', 0.2, 0.1), 100); }
    if (type === 'evolve') { playTone(440, 'square', 0.2, 0.1); setTimeout(() => playTone(554, 'square', 0.2, 0.1), 200); setTimeout(() => playTone(659, 'square', 0.4, 0.1), 400); }
    if (type === 'event') playTone(880, 'sine', 0.3, 0.1);
}

function toggleBGM() {
    isBgmOn = !isBgmOn;
    document.getElementById('btn-bgm').innerText = `BGM: ${isBgmOn ? 'ON' : 'OFF'}`;
    if (!isBgmOn && bgmInterval) { clearInterval(bgmInterval); bgmInterval = null; }
    else if (isBgmOn && !bgmInterval) startBGM();
}

function startBGM() {
    if (bgmInterval) clearInterval(bgmInterval);
    bgmInterval = setInterval(() => {
        if (!isBgmOn) return;
        const note = notes[noteIndex]; playTone(note.f, 'square', note.d, 0.02);
        noteIndex = (noteIndex + 1) % notes.length;
    }, 400);
}

function logMsg(text, type='system') {
    const container = document.getElementById('log-container');
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    const time = new Date().toLocaleTimeString('ja-JP', { hour12: false });
    entry.innerHTML = `<span style="color:#888;">[${time}]</span> ${text}`;
    container.prepend(entry);
    if (container.children.length > 50) container.removeChild(container.lastChild);
}

function getEvolutionInfo(id) {
    if (id === 'egg') return { name: 'タマゴ', base: 'egg', filter: '' };
    return EVOLUTION_DEX.find(e => e.id === id) || EVOLUTION_DEX[0];
}

function addAilment(type) {
    if (!state.ailments.includes(type)) {
        state.ailments.push(type);
        if(type === 'sick') state.history.sickCount++;
        playSFX('error');
    }
}

function removeAilment(type) {
    state.ailments = state.ailments.filter(a => a !== type);
}

function updateAlerts() {
    const container = document.getElementById('alerts-container');
    container.innerHTML = '';
    const addAlert = (text, typeClass) => {
        const d = document.createElement('div');
        d.className = `alert-box ${typeClass}`; d.innerHTML = `<span class="blink-text">${text}</span>`;
        container.appendChild(d);
    };

    if (state.weather === 'rain') {
        if (state.umbrella) addAlert('☂️ 傘使用中 (雨)', 'info');
        else addAlert('🌧️ 雨が降っています', 'info');
    }
    if (state.hunger === 0 || state.happiness === 0) addAlert('🔔 呼び出しサイン', 'info');

    if (state.ailments.includes('sick')) addAlert('⚠️ 病気発生中！', 'danger');
    if (state.ailments.includes('cold')) addAlert('🥶 風邪をひいている！', 'danger');
    if (state.ailments.includes('injured')) addAlert('🩹 ケガをしています！', 'danger');
    if (state.ailments.includes('lonely')) addAlert('🥺 寂しがっています...', 'warning');
    if (state.ailments.includes('sleepy')) addAlert('🥱 睡眠不足です', 'warning');
}

let lastCommandHash = "";

function updateCommands() {
    const hash = `${state.isSleeping}-${state.weather}-${state.umbrella}-${state.ailments.join(',')}-${state.poops > 0}`;
    if (lastCommandHash === hash) return;
    lastCommandHash = hash;

    const grid = document.getElementById('command-grid');
    grid.innerHTML = '';
    const addCmd = (id, icon, label, onClick) => {
        const btn = document.createElement('button'); btn.className = 'cmd-btn'; btn.id = id;
        btn.innerHTML = `<span class="icon">${icon}</span><span class="label">${label}</span>`;
        btn.onclick = onClick; grid.appendChild(btn);
    };

    if (state.isSleeping) {
        addCmd('cmd-wake', '☀️', '起床', () => {
            state.isSleeping = false;
            removeAilment('sleepy');
            logMsg('起床しました。', 'system'); playSFX('action'); updateUI();
        });
        addCmd('cmd-blanket', '🛌', '布団をかける', () => {
            logMsg('布団をかけ直しました。ぐっすりです。', 'action'); playSFX('action');
            state.health = Math.min(100, state.health + 5);
        });
        return;
    }

    addCmd('cmd-feed-meal', '🍚', 'ごはん', feedMeal);
    addCmd('cmd-feed-snack', '🍬', 'おやつ', feedSnack);
    addCmd('cmd-play', '🎮', '遊ぶ', openMinigameMenu);
    
    if (state.poops > 0) addCmd('cmd-clean', '🧹', '掃除', cleanPoop);
    else addCmd('cmd-bath', '🛁', 'お風呂', takeBath);

    addCmd('cmd-sleep', '🛏️', '睡眠', () => {
        state.isSleeping = true;
        logMsg('睡眠を開始しました。', 'system'); playSFX('action'); updateUI();
    });

    // Contextual Commands
    if (state.weather === 'rain' && !state.umbrella) {
        addCmd('cmd-umbrella', '☂️', '傘をさす', () => {
            state.umbrella = true; logMsg('傘をさして雨をしのぎました。', 'action'); playSFX('action'); updateUI();
        });
    }

    if (state.ailments.includes('sick')) addCmd('cmd-heal-sick', '💊', '風邪薬', () => healAilment('sick', '風邪薬を飲んで病気が治りました！'));
    if (state.ailments.includes('cold')) addCmd('cmd-heal-cold', '🍵', '温かいお茶', () => healAilment('cold', '温かいお茶で風邪が治りました！'));
    if (state.ailments.includes('injured')) addCmd('cmd-heal-inj', '🩹', '包帯', () => healAilment('injured', '包帯を巻いてケガが治りました！'));
    if (state.ailments.includes('lonely')) addCmd('cmd-pet', '👋', 'なでる', () => {
        removeAilment('lonely'); state.happiness = Math.min(100, state.happiness + 30);
        logMsg('なでなでしました。寂しさが解消されました！', 'action'); playSFX('success'); updateUI();
    });

    addCmd('cmd-train', '💪', 'トレーニング', train);
    addCmd('cmd-talk', '💬', 'おしゃべり', talk);
}

function feedMeal() {
    state.hunger = Math.min(100, state.hunger + 30); state.weight += 1;
    logMsg('ごはんを与えました。', 'action'); playSFX('success'); updateUI();
}
function feedSnack() {
    state.happiness = Math.min(100, state.happiness + 20); state.weight += 2;
    logMsg('おやつを与えました。', 'action'); playSFX('success');
    if (Math.random() < 0.1) { addAilment('sick'); logMsg('与えすぎで病気になりました。', 'warning'); }
    updateUI();
}
function cleanPoop() {
    state.poops = 0; drawPoops(); logMsg('掃除をしました。', 'action'); playSFX('action'); updateUI();
}
function takeBath() {
    state.happiness = Math.min(100, state.happiness + 10);
    state.health = Math.min(100, state.health + 10);
    logMsg('お風呂に入ってスッキリしました！', 'action'); playSFX('success'); updateUI();
}
function train() {
    if (state.hunger < 20 || state.health < 30) { logMsg('疲れていてトレーニングできません。', 'warning'); playSFX('error'); return; }
    state.hunger = Math.max(0, state.hunger - 20); state.weight = Math.max(1, state.weight - 3);
    logMsg('ハードなトレーニングをしました！体重が落ちました。', 'action'); playSFX('success');
    if (Math.random() < 0.1) { addAilment('injured'); logMsg('トレーニング中にケガをしてしまった！', 'danger'); }
    updateUI();
}
function talk() {
    state.happiness = Math.min(100, state.happiness + 15);
    removeAilment('lonely');
    const lines = ['「キュゥ...」', '「グルルル！」', '「ピポパポ」', '嬉しそうにしている！', '不思議な踊りを踊った。'];
    logMsg(`話しかけた： ${lines[Math.floor(Math.random()*lines.length)]}`, 'action');
    playSFX('action'); updateUI();
}
function healAilment(type, msg) {
    removeAilment(type); state.health = Math.min(100, state.health + 50);
    logMsg(msg, 'action'); playSFX('success'); updateUI();
}

function updateUI() {
    document.getElementById('bar-hunger').style.width = `${state.hunger}%`;
    document.getElementById('bar-happiness').style.width = `${state.happiness}%`;
    document.getElementById('bar-health').style.width = `${state.health}%`;
    
    document.getElementById('val-age').innerText = Math.floor(state.age);
    document.getElementById('val-weight').innerText = state.weight;
    document.getElementById('val-stage').innerText = getEvolutionInfo(state.stageId).name;

    document.getElementById('sick-overlay').style.display = (state.ailments.includes('sick') || state.ailments.includes('cold')) ? 'block' : 'none';
    document.getElementById('rain-overlay').style.display = state.weather === 'rain' ? 'block' : 'none';
    document.getElementById('sleep-overlay').style.display = state.isSleeping ? 'block' : 'none';
    
    const env = document.getElementById('screen-environment');
    if (state.isSleeping) env.classList.add('night'); else env.classList.remove('night');

    updateAlerts();
    updateCommands();
}

function drawPoops() {
    const container = document.getElementById('poop-container'); container.innerHTML = '';
    for(let i=0; i<state.poops; i++) {
        const img = document.createElement('img'); img.src = ASSETS.poop;
        img.className = 'poop-item'; img.style.left = `${10 + (i * 20)}%`;
        container.appendChild(img);
    }
}

function updateSprite() {
    const sprite = document.getElementById('pet-sprite');
    const info = getEvolutionInfo(state.stageId);
    sprite.src = ASSETS[info.base];
    let filt = info.filter;
    if (state.weather === 'rain' && state.umbrella) filt += ' drop-shadow(0 -15px 0 blue)'; // Fake umbrella
    sprite.style.filter = filt;
    if(info.filter.includes('scale')) sprite.style.transform = 'translateY(-10px) ' + info.filter.match(/scale\([^)]+\)/)[0];
    else sprite.style.transform = '';
}

function determineEvolution(stageType) {
    const avgCare = (state.history.totalHunger + state.history.totalHappiness) / (state.history.ticks * 2);
    if (stageType === 'baby') {
        if (state.weight > 30) return 'baby_fat';
        if (state.history.sickCount > 1) return 'baby_sick';
        if (state.history.mgPlays > 5) return 'baby_fire';
        if (state.history.totalHappiness / state.history.ticks > 80) return 'baby_light';
        if (state.history.totalHunger / state.history.ticks < 30) return 'baby_dark';
        if (Math.random() < 0.1) return 'baby_alien';
        return 'baby_normal';
    } else if (stageType === 'adult') {
        if (state.poops > 10) return 'adult_poop';
        if (state.weight > 80) return 'adult_fat';
        if (state.history.sickCount > 4) return 'adult_zombie';
        if (state.history.sickCount > 2) return 'adult_toxic';
        if (avgCare > 90 && state.weight > 40) return 'adult_god';
        if (avgCare > 85) return 'adult_light';
        if (avgCare < 30) return 'adult_dark';
        if (state.history.mgPlays > 15) return 'adult_ninja';
        
        const r = Math.random();
        if (r < 0.1) return 'adult_mech'; if (r < 0.2) return 'adult_rainbow';
        if (r < 0.3) return 'adult_crystal'; if (r < 0.4) return 'adult_ice';
        if (r < 0.5) return 'adult_electric'; if (r < 0.6) return 'adult_fairy';
        if (r < 0.7) return 'adult_ghost'; if (r < 0.8) return 'adult_magma';
        if (r < 0.9) return 'adult_blue'; return 'adult_green';
    }
}

function evolve(newStageType) {
    const newId = determineEvolution(newStageType);
    state.stageId = newId; const info = getEvolutionInfo(newId);
    updateSprite(); playSFX('evolve'); logMsg(`★ ${info.name} に進化しました！`, 'action');
    const sprite = document.getElementById('pet-sprite');
    sprite.animate([
        { transform: 'translateY(0) scale(1)', filter: 'brightness(2)' },
        { transform: 'translateY(-50px) scale(1.5)', filter: 'brightness(3)' },
        { transform: 'translateY(0) scale(1)', filter: info.filter }
    ], { duration: 1000, iterations: 1 });
}

function triggerRandomEvent() {
    const r = Math.random();
    if (r < 0.05) {
        if (state.weather === 'clear') {
            state.weather = 'rain'; state.umbrella = false;
            state.happiness = Math.max(0, state.happiness - 10);
            logMsg('急に雨が降ってきた！', 'event');
        } else {
            state.weather = 'clear'; state.umbrella = false;
            logMsg('雨が止んで晴れた！', 'event');
        }
        playSFX('event'); updateSprite();
    } else if (r < 0.08 && !state.isSleeping) {
        logMsg('謎のアイテムを拾い食いした！', 'event'); state.weight += 5;
        if (Math.random() < 0.5) { addAilment('sick'); }
        playSFX('event');
    } else if (r < 0.11 && !state.isSleeping) {
        logMsg('宝物を発見した！ごきげんMAX！', 'event'); state.happiness = 100; playSFX('success');
    } else if (r < 0.14 && !state.isSleeping) {
        logMsg('突然運動会が始まった！', 'event');
        state.weight = Math.max(1, state.weight - 5); state.hunger = Math.max(0, state.hunger - 20);
        playSFX('action');
    }
}

function tick() {
    if (isMinigameActive) return;
    state.history.ticks++;
    state.history.totalHunger += state.hunger; state.history.totalHappiness += state.happiness;

    if (!state.isSleeping) {
        let decayMult = state.ailments.length > 0 ? 1 + (state.ailments.length * 0.5) : 1;
        if (state.weather === 'rain' && !state.umbrella) decayMult += 0.5;
        
        state.hunger = Math.max(0, state.hunger - (1 * decayMult));
        state.happiness = Math.max(0, state.happiness - (1 * decayMult));

        if (Math.random() < 0.05 && state.hunger > 20 && state.poops < 5) {
            state.poops++; drawPoops(); logMsg('排泄物をしました。掃除が必要です。', 'warning'); playSFX('error');
        }
        if ((state.hunger === 0 || state.poops >= 3) && !state.ailments.includes('sick') && Math.random() < 0.2) {
            addAilment('sick'); logMsg('病気になってしまいました！治療してください。', 'danger');
        }
        if (state.weather === 'rain' && !state.umbrella && Math.random() < 0.1) {
            addAilment('cold'); logMsg('雨に濡れて風邪をひいた！', 'danger');
        }
        if (state.happiness < 30 && Math.random() < 0.05) {
            addAilment('lonely'); logMsg('寂しがっています...', 'warning');
        }
        
        triggerRandomEvent();

        if (state.history.ticks % 20 === 0) { 
            state.age += 1;
            if (state.age === 3 && state.stageId === 'egg') evolve('baby');
            else if (state.age === 10 && state.stageId.startsWith('baby')) evolve('adult');
        }
    }
    updateUI();
}

function openMinigameMenu() {
    if (state.isSleeping || state.ailments.includes('sick') || state.ailments.includes('cold') || state.ailments.includes('injured')) {
        logMsg('今は遊べる状態ではありません！', 'warning'); playSFX('error'); return;
    }
    document.getElementById('minigame-menu').style.display = 'flex';
}
document.getElementById('btn-mg-cancel').addEventListener('click', () => document.getElementById('minigame-menu').style.display = 'none');
document.querySelectorAll('.mg-select-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.getElementById('minigame-menu').style.display = 'none';
        const type = e.target.getAttribute('data-mg');
        if (type === 'jump') startMinigameJump(); else if (type === 'catch') startMinigameCatch();
    });
});

function startMinigameJump() {
    state.history.mgPlays++; isMinigameActive = true;
    document.getElementById('minigame-overlay').style.display = 'flex';
    document.getElementById('mg-title').innerText = "ジャンプゲーム"; document.getElementById('mg-instruction').innerText = "クリックでジャンプ！";
    playSFX('action'); let score = 0; const scoreDisplay = document.getElementById('mg-score'); scoreDisplay.innerText = `Score: 0`;
    const area = document.getElementById('mg-area'); area.innerHTML = '<div id="mg-player"></div>';
    const newPlayer = document.getElementById('mg-player'); const obs = document.createElement('div'); obs.className = 'mg-obstacle'; area.appendChild(obs);
    let isJumping = false; let obstaclePos = 100; let playerY = 20;
    
    area.onclick = () => {
        if (isJumping) return;
        isJumping = true; playSFX('action'); let up = 0;
        const jumpInt = setInterval(() => {
            if (up < 20) playerY += 5; else if (up < 40) playerY -= 5;
            else { clearInterval(jumpInt); isJumping = false; playerY = 20; }
            newPlayer.style.bottom = `${playerY}px`; up++;
        }, 15);
    };

    const mgLoop = setInterval(() => {
        obstaclePos -= 1.5;
        if (obstaclePos < -10) { obstaclePos = 100; score++; scoreDisplay.innerText = `Score: ${score}`; if (score >= 3) endMinigame(true, mgLoop, area); }
        obs.style.left = `${obstaclePos}%`;
        if (obstaclePos > 5 && obstaclePos < 15 && playerY < 60) endMinigame(false, mgLoop, area);
    }, 50);
}

function startMinigameCatch() {
    state.history.mgPlays++; isMinigameActive = true;
    document.getElementById('minigame-overlay').style.display = 'flex';
    document.getElementById('mg-title').innerText = "キャッチゲーム"; document.getElementById('mg-instruction').innerText = "左右クリックで移動！";
    playSFX('action'); let score = 0; const scoreDisplay = document.getElementById('mg-score'); scoreDisplay.innerText = `Score: 0`;
    const area = document.getElementById('mg-area'); area.innerHTML = '<div id="mg-player" style="bottom: 0;"></div>';
    const player = document.getElementById('mg-player'); let playerX = 50; player.style.left = `calc(${playerX}% - 20px)`;
    
    area.onclick = (e) => {
        const rect = area.getBoundingClientRect(); const clickX = e.clientX - rect.left;
        if (clickX < rect.width / 2) playerX = Math.max(10, playerX - 20); else playerX = Math.min(90, playerX + 20);
        player.style.left = `calc(${playerX}% - 20px)`; playSFX('action');
    };

    let itemY = 0; let itemX = Math.floor(Math.random() * 80) + 10;
    const item = document.createElement('div'); item.className = 'mg-falling'; area.appendChild(item);

    const mgLoop = setInterval(() => {
        itemY += 5;
        if (itemY > 100) endMinigame(false, mgLoop, area);
        else {
            item.style.top = `${itemY}%`; item.style.left = `${itemX}%`;
            if (itemY > 80 && Math.abs(itemX - playerX) < 15) {
                score++; scoreDisplay.innerText = `Score: ${score}`; playSFX('success');
                if (score >= 5) endMinigame(true, mgLoop, area);
                else { itemY = 0; itemX = Math.floor(Math.random() * 80) + 10; }
            }
        }
    }, 50);
}

function endMinigame(success, loop, area) {
    clearInterval(loop); area.onclick = null; isMinigameActive = false; document.getElementById('minigame-overlay').style.display = 'none';
    if (success) {
        state.happiness = Math.min(100, state.happiness + 30); state.weight = Math.max(1, state.weight - 2);
        logMsg('ミニゲーム大成功！ごきげん回復！', 'action'); playSFX('success');
    } else {
        state.happiness = Math.max(0, state.happiness - 10); logMsg('ミニゲーム失敗...', 'warning'); playSFX('error');
    }
    updateUI();
}

document.getElementById('btn-tutorial').addEventListener('click', () => document.getElementById('tutorial-modal').style.display = 'flex');
document.getElementById('btn-close-tutorial').addEventListener('click', () => document.getElementById('tutorial-modal').style.display = 'none');

document.getElementById('btn-start-game').addEventListener('click', () => {
    initAudio(); document.getElementById('start-screen').classList.remove('active');
    document.getElementById('game-container').style.display = 'grid';
    logMsg('育成システム V3 を初期化しました。状況に応じてコマンドが変化します。', 'system');
    updateSprite(); updateUI(); startBGM();
    gameInterval = setInterval(tick, 1000);
});
document.getElementById('btn-bgm').addEventListener('click', toggleBGM);
