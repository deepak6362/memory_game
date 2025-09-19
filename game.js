const buttonColours = ["green","red","yellow","blue"];
let gamePattern = [];
let userClickedPattern = [];
let started=false;
let level=0;
let score=0;
let highScore=Number(localStorage.getItem("highScore"))||0;
let combo=0;
let sequenceSpeed=600;
let allowUserInput=false;
let inputTimer;
let countdownTimer;
let popupVisible = true;
let isPaused = false;
let sequenceIndex = 0;
let remainingTime = 0;

const sounds={};
buttonColours.forEach(c=>{
  const audio=new Audio(`sounds/${c}.mp3`);
  sounds[c]=audio;
});
sounds["wrong"]=new Audio("sounds/wrong.mp3");

document.addEventListener("keydown", startGameHandler);
document.addEventListener("touchstart", startGameHandler);

function startGameHandler(){
  if(popupVisible) return;
  if(!started) startGame();
}

document.querySelectorAll(".btn").forEach(btn=>{
  btn.addEventListener("click", handleClick);
  btn.addEventListener("touchstart", handleClick);
});

function handleClick(e){
  if(!allowUserInput) return;
  clearTimeout(inputTimer);
  clearInterval(countdownTimer);
  const color = e.target.id;
  userClickedPattern.push(color);
  flashButton(color);
  playSound(color);
  checkAnswer(userClickedPattern.length-1);
}

function startGame(){
 
   const scoreDisplay = document.getElementById("score-display");

  if (window.matchMedia("(max-width: 600px)").matches) {
    scoreDisplay.style.marginTop = "-11.5rem";  // For small screen
  } else {
    scoreDisplay.style.marginTop = "1rem";       // For large screen
  }
  level=0; score=0; combo=0;
  gamePattern=[]; userClickedPattern=[];
  started=true;
  isPaused = false;
  sequenceSpeed=getSpeed();
  document.getElementById("play-pause-btn").textContent = "⏸️ Pause";

  updateStatus(""); // नया गेम शुरू होते ही status clear
  updateComboDisplay();
  updateScoreDisplay();
  nextSequence();
}

function getSpeed(){
  const d=document.getElementById("difficulty").value;
  if(d==="easy") return 800;
  if(d==="hard") return 400;
  return 600;
}

document.getElementById("difficulty").addEventListener("change",()=>sequenceSpeed=getSpeed());

function nextSequence(){
  userClickedPattern=[];
  allowUserInput=false;
  level++;
  document.getElementById("level-title").textContent="Color Game - Level "+level;
  updateStatus(`Level ${level} in progress... Score: ${score}`);
  const rand=buttonColours[Math.floor(Math.random()*4)];
  gamePattern.push(rand);
  playSequence();
}

function playSequence(){
  sequenceIndex = 0;
  playSequenceStep();
}

function playSequenceStep(){
  if(sequenceIndex >= gamePattern.length){
    if(!isPaused){
      allowUserInput=true;
      startInputTimer();
    }
    return;
  }
  flashButton(gamePattern[sequenceIndex]);
  playSound(gamePattern[sequenceIndex]);
  sequenceIndex++;
  if(!isPaused){
    setTimeout(playSequenceStep, sequenceSpeed);
  }
}

function startInputTimer(){
  const limit=Math.max(3,8-(level*0.2)); 
  const display=document.getElementById("timer-display");
  remainingTime = limit;
  display.textContent=`Time: ${remainingTime.toFixed(1)}s`;

  clearTimeout(inputTimer);
  clearInterval(countdownTimer);

  countdownTimer=setInterval(()=>{
    if(!isPaused){
      remainingTime-=0.1;
      if(remainingTime<=0){
        remainingTime=0;
        clearInterval(countdownTimer);
        clearTimeout(inputTimer);
        gameOver("Time's up!");
      }
      display.textContent=`Time: ${remainingTime.toFixed(1)}s`;
    }
  },100);

  inputTimer=setTimeout(()=>{
    clearInterval(countdownTimer);
    gameOver("Time's up!");
  }, limit*1000);
}

function flashButton(color){
  const btn=document.getElementById(color);
  btn.classList.add("pressed");
  setTimeout(()=>btn.classList.remove("pressed"),300);
}

function playSound(name){
  if(sounds[name]){
    sounds[name].currentTime=0;
    sounds[name].play();
  }
}

function checkAnswer(curr){
  if(gamePattern[curr]===userClickedPattern[curr]){
    if(userClickedPattern.length===gamePattern.length){
      score += 10 + combo*2;
      combo++;
      updateStatus(`Correct! Score: ${score} | Combo: ${combo} 🔥`);
      updateComboDisplay(true);
      updateScoreDisplay();
      setTimeout(nextSequence,800);
    }
  } else gameOver("Game Over!");
}

function updateStatus(msg) {
  const statusBox = document.getElementById("game-status");

  if (msg && msg.trim() !== "") {
    statusBox.style.display = "block";   // हमेशा message दिखाओ
    statusBox.textContent = msg;
  } else {
    statusBox.style.display = "none";    // खाली हो तो hide
    statusBox.textContent = "";
  }
}

function updateComboDisplay(flash=false){
  const comboBox=document.getElementById("combo-display");
  comboBox.textContent=`Combo: ${combo} 🔥`;
  if(flash){
    comboBox.classList.remove("combo-flash");
    void comboBox.offsetWidth;
    comboBox.classList.add("combo-flash");
    const container=document.querySelector(".container");
    container.classList.remove("combo-pulse");
    void container.offsetWidth;
    container.classList.add("combo-pulse");
    setTimeout(()=>container.classList.remove("combo-pulse"),500);
  }
}

function updateScoreDisplay(){
  const scoreBox=document.getElementById("score-display");
  scoreBox.textContent=`Score: ${score} | High Score: ${highScore}`;
}

function updateHighScore(){
  if(score>highScore){
    highScore=score;
    localStorage.setItem("highScore",highScore);
    updateScoreDisplay();
  }
}

function gameOver(title){
  playSound("wrong");
  clearTimeout(inputTimer);
  clearInterval(countdownTimer);
  allowUserInput=false;

  document.body.classList.add("game-over");
  document.getElementById("level-title").textContent=`Ooh! - ${title} Press Any Key or Tap to Restart`;

  // Game Over message दिखेगा
  updateStatus(`Last Score: ${score} | Level: ${level} | High Score: ${highScore}`);
  updateHighScore();

  setTimeout(()=>document.body.classList.remove("game-over"),500);

  startOver(); 
}

function startOver(){
  started=false;
  level=0;
  combo=0;
  gamePattern=[];
  userClickedPattern=[];
  allowUserInput=false;

  document.getElementById("combo-display").textContent=`Combo: 0🔥`;
  document.getElementById("timer-display").textContent=`Time: 0.0s`;
  document.getElementById("score-display").textContent=`Score: 0 | High Score: ${highScore}`;

  // ❌ अब status को hide नहीं करेंगे
}

function showGameUI(){
  popupVisible = false;
  document.getElementById("how-to-play-popup").style.display = "none";
  document.getElementById("level-title").style.display = "block";
  document.querySelector(".controls").style.display = "block";
  document.getElementById("combo-display").style.display = "block";
  document.getElementById("timer-display").style.display = "block";
  document.querySelector(".container").style.display = "flex";
  document.getElementById("game-status").style.display = "none"; // शुरुआत में छुपा रहेगा
}

function togglePause(){
  if(!started) return;
  const btn = document.getElementById("play-pause-btn");
  if(isPaused){
    // Resume
    isPaused = false;
    btn.textContent = "⏸️ Pause";
    updateStatus(`Level ${level} in progress... Score: ${score}`);
    if(sequenceIndex < gamePattern.length){
      // Resume sequence
      playSequenceStep();
    } else if(!allowUserInput){
      // Sequence finished while paused, start timer now
      allowUserInput = true;
      startInputTimer();
    } else if(allowUserInput && remainingTime > 0){
      // Resume timer: set new timeout with remaining time
      inputTimer = setTimeout(()=>{
        clearInterval(countdownTimer);
        gameOver("Time's up!");
      }, remainingTime * 1000);
    }
  } else {
    // Pause
    isPaused = true;
    btn.textContent = "▶️ Play";
    updateStatus("Game Paused");
    // Clear the timeout to prevent it from firing
    clearTimeout(inputTimer);
  }
}

document.getElementById("play-pause-btn").addEventListener("click", togglePause);
document.getElementById("play-now").addEventListener("click", showGameUI);
document.getElementById("close-popup").addEventListener("click", showGameUI);
