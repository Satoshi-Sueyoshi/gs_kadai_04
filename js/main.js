// --- 変数の準備 ---
var playerHP = 100;
var enemyHP = 100;
var winCount = 0;
var lossCount = 0;

// 音のデータの準備
var bgm = new Audio("audio/bgm.mp3");
bgm.loop = true; 
bgm.volume = 0.3; 

var guSe = new Audio("audio/gu.mp3");
var chokiSe = new Audio("audio/choki.mp3");
var paSe = new Audio("audio/pa.mp3");

var winSe = new Audio("audio/win.mp3");
var loseSe = new Audio("audio/lose.mp3");
var criticalSe = new Audio("audio/critical.mp3");
var drawSe = new Audio("audio/draw.mp3");

// BGMのON/OFFを切り替える関数
function toggleBgm() {
    var bgmBtn = document.getElementById("bgm_toggle_btn");
    
    if (bgm.paused) {
        bgm.play();
        bgmBtn.innerHTML = "🔊 BGM: ON";
        bgmBtn.style.backgroundColor = "#ff5555";
    } else {
        bgm.pause();
        bgmBtn.innerHTML = "🔇 BGM: OFF";
        bgmBtn.style.backgroundColor = "#333333";
    }
}

// --- バトルを実行するメインの関数 ---
function battle(playerHand) {
    if (playerHP <= 0 || enemyHP <= 0) return;

    var effectEmoji = "";
    var effectText = "";
    var effectClass = "";

    // エフェクトの切り替え
    if (playerHand === 0) {
        effectEmoji = "✊";
        effectText = "ガンガンたたきぃぃぃ！！";
        effectClass = "effect-gu";
        guSe.currentTime = 0; 
        guSe.play();
    } else if (playerHand === 1) {
        effectEmoji = "✌️";
        effectText = "チョキチョキはさみぃぃぃ！！";
        effectClass = "effect-choki";
        chokiSe.currentTime = 0; 
        chokiSe.play();
    } else {
        effectEmoji = "🖐️";
        effectText = "グルグルなげぇぇぇ！！";
        effectClass = "effect-pa";
        paSe.currentTime = 0; 
        paSe.play();
    }

    var effectBox = document.getElementById("effect_emoji");
    effectBox.innerHTML = effectEmoji;
    effectBox.className = "giant-emoji " + effectClass; 
    document.getElementById("effect_text").innerHTML = effectText;

    document.getElementById("main_zone").classList.add("hidden");
    document.getElementById("effect_zone").classList.remove("hidden");

    var mainImg = document.getElementById("main_battle_img");
    mainImg.className = "battle-image"; 

    // 1.2秒後に結果発表
    setTimeout(function() {
        document.getElementById("effect_zone").classList.add("hidden");
        document.getElementById("main_zone").classList.remove("hidden");

        var enemyHand = Math.floor(Math.random() * 3); 
        var damageChance = Math.floor(Math.random() * 5);
        var isCritical = (damageChance === 0);
        var damage = isCritical ? 50 : 20; 

        var resultText = "";
        var imgSrc = ""; 
        var imgEffect = ""; 

        var handNames = ["グー✊", "チョキ✌️", "パー🖐️"];
        var turnLog = ""; 

        // 勝敗判定
        if (playerHand === enemyHand) {
            imgSrc = "img/draw.jpg";
            resultText = "🔥 あいこ！もう一撃だ！ 🔥";
            drawSe.currentTime = 0;
            drawSe.play();
            
            turnLog = `あいこ (自分: ${handNames[playerHand]} vs ライバル: ${handNames[enemyHand]})`;
            
        } else if (
            (playerHand === 0 && enemyHand === 1) || 
            (playerHand === 1 && enemyHand === 2) || 
            (playerHand === 2 && enemyHand === 0)    
        ) {
            enemyHP -= damage;
            winCount++;
            if (isCritical) {
                imgSrc = "img/critical_win.jpg";
                resultText = "<span style='color:#ff3333;'>🌟 会心の一撃！" + damage + "の大ダメージ！ 🌟</span>";
                imgEffect = "effect-critical"; 
                criticalSe.currentTime = 0;
                criticalSe.play();
            } else {
                imgSrc = "img/win.jpg";
                resultText = "🌟 君の勝利！" + damage + "のダメージ！ 🌟";
                winSe.currentTime = 0;
                winSe.play();
            }
            
            turnLog = `勝ち！相手に${damage}ダメージ (自分: ${handNames[playerHand]} vs ライバル: ${handNames[enemyHand]})`;
            
        } else {
            playerHP -= damage;
            lossCount++;
            if (isCritical) {
                imgSrc = "img/critical_lose.jpg";
                resultText = "<span style='color:#ff3333;'>💀 痛恨の一撃！" + damage + "の大ダメージ！ 💀</span>";
                imgEffect = "effect-critical"; 
                criticalSe.currentTime = 0;
                criticalSe.play();
            } else {
                imgSrc = "img/lose.jpg";
                resultText = "💀 負けだ..." + damage + "のダメージ！ 💀";
                loseSe.currentTime = 0;
                loseSe.play();
            }
            
            turnLog = `負け...自分に${damage}ダメージ (自分: ${handNames[playerHand]} vs ライバル: ${handNames[enemyHand]})`;
        }

        // ターンごとの記録をセーブ
        saveHistory(turnLog);

        if (playerHP < 0) playerHP = 0;
        if (enemyHP < 0) enemyHP = 0;

        // ゲーム終了判定
        if (playerHP <= 0) {
            imgSrc = "img/defeat.jpg";
            resultText += "<br>💀 バトル終了...君は力尽きた 💀";
            imgEffect = "effect-defeat"; 
            showReset(); 
            stopBgmOnGameOver();

            saveHistory("💀 敗北... (相手の残りHP: " + enemyHP + ")");

        } else if (enemyHP <= 0) {
            imgSrc = "img/victory.jpg";
            resultText += "<br>🏆 完全勝利！森の王者は君だ！ 🏆";
            imgEffect = "effect-victory"; 
            showReset(); 
            stopBgmOnGameOver();

            saveHistory("🏆 完全勝利！ (自分の残りHP: " + playerHP + ")");
        }

        mainImg.src = imgSrc; 
        if (imgEffect !== "") {
            mainImg.classList.add(imgEffect); 
        }
        document.getElementById("result").innerHTML = resultText;
        
        updateStatus();

    }, 1200); 
}

// ゲーム終了時にBGMを止め、ボタンの表示もOFFに戻す
function stopBgmOnGameOver() {
    bgm.pause();
    var bgmBtn = document.getElementById("bgm_toggle_btn");
    bgmBtn.innerHTML = "🔇 BGM: OFF";
    bgmBtn.style.backgroundColor = "#333333";
}

// ステータスバーの更新
function updateStatus() {
    document.getElementById("player_hp").innerHTML = playerHP;
    document.getElementById("enemy_hp").innerHTML = enemyHP;
    document.getElementById("win_count").innerHTML = winCount;
    document.getElementById("loss_count").innerHTML = lossCount;

    document.getElementById("player_hp_bar").style.width = playerHP + "%";
    document.getElementById("enemy_hp_bar").style.width = enemyHP + "%";

    if (playerHP <= 30) {
        document.getElementById("player_hp_bar").style.backgroundColor = "#ff3333"; 
    } else {
        document.getElementById("player_hp_bar").style.backgroundColor = "#00ff00"; 
    }

    if (enemyHP <= 30) {
        document.getElementById("enemy_hp_bar").style.backgroundColor = "#ff3333"; 
    } else {
        document.getElementById("enemy_hp_bar").style.backgroundColor = "#00ff00"; 
    }
}

// ゲームをリセットする
function resetGame() {
    playerHP = 100;
    enemyHP = 100;
    updateStatus();
    
    document.getElementById("reset_btn").classList.add("hidden");
    document.getElementById("result").innerHTML = "わざを選んでバトル開始だ！";
    
    var mainImg = document.getElementById("main_battle_img");
    mainImg.src = "img/start.jpg";
    mainImg.className = "battle-image";

    bgm.currentTime = 0; 
}

function showReset() {
    document.getElementById("reset_btn").classList.remove("hidden");
}

updateStatus();

// =========================================
//   戦歴マネージャー（localStorage）
// =========================================

$(document).ready(function() {
    renderHistory();
});

function saveHistory(resultText) {
    let now = new Date();
    let timeStr = now.getFullYear() + "/" + (now.getMonth() + 1) + "/" + now.getDate() + " " + now.getHours() + ":" + String(now.getMinutes()).padStart(2, '0');
    
    let key = "battle_" + Date.now(); 
    let value = timeStr + " ＞ " + resultText;
    
    localStorage.setItem(key, value);
    renderHistory();
}

function renderHistory() {
    $("#history_list").empty(); 

    let keys = [];
    for (let i = 0; i < localStorage.length; i++) {
        keys.push(localStorage.key(i));
    }
    keys.sort().reverse();

    for (let i = 0; i < keys.length; i++) {
        let key = keys[i];
        
        if (key.startsWith("battle_")) {
            let value = localStorage.getItem(key);
            
            let html = `
                <li class="history-item">
                    <div style="flex-grow: 1;">
                        <p class="history-text">${value}</p>
                        <input type="text" class="history-memo" id="memo_${key}" placeholder="自分用のメモを残そう">
                    </div>
                    <div class="history-btn-group">
                        <button class="history-btn btn-update" onclick="updateHistory('${key}')">✏️ メモ更新</button>
                        <button class="history-btn btn-delete" onclick="deleteHistory('${key}')">🗑️ 削除</button>
                    </div>
                </li>
            `;
            $("#history_list").append(html); 
        }
    }
}

function deleteHistory(key) {
    localStorage.removeItem(key);
    renderHistory();
}

function updateHistory(key) {
    let currentVal = localStorage.getItem(key);
    let memoInput = $("#memo_" + key).val();
    
    if (memoInput !== "") {
        let baseText = currentVal.split(" / 📝メモ: ")[0];
        let newValue = baseText + " / 📝メモ: " + memoInput;
        
        localStorage.setItem(key, newValue);
        alert("戦歴にメモを保存しました！");
        renderHistory();
    } else {
        alert("メモを入力してください。");
    }
}

$("#clear_all_btn").on("click", function() {
    if (confirm("本当に全ての戦歴を消去しますか？")) {
        localStorage.clear();
        renderHistory();
    }
});