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
  level=0; score=0; combo=0;
  gamePattern=[]; userClickedPattern=[];
  started=true;
  sequenceSpeed=getSpeed();
  updateStatus("Get Ready!");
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
  document.getElementById("level-title").textContent="Color Pulse Challenge - Level "+level;
  updateStatus(`Level ${level} in progress... Score: ${score}`);
  const rand=buttonColours[Math.floor(Math.random()*4)];
  gamePattern.push(rand);
  playSequence();
}

function playSequence(){
  let i=0;
  const interval=setInterval(()=>{
    flashButton(gamePattern[i]);
    playSound(gamePattern[i]);
    i++;
    if(i>=gamePattern.length){
      clearInterval(interval);
      allowUserInput=true;
      startInputTimer();
    }
  }, sequenceSpeed);
}

function startInputTimer(){
  const limit=Math.max(3,8-(level*0.2)); 
  const display=document.getElementById("timer-display");
  let remaining=limit;
  display.textContent=`Time: ${remaining.toFixed(1)}s`;

  countdownTimer=setInterval(()=>{
    remaining-=0.1;
    if(remaining<=0){
      remaining=0;
      clearInterval(countdownTimer);
    }
    display.textContent=`Time: ${remaining.toFixed(1)}s`;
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

function updateStatus(msg){
  document.getElementById("game-status").textContent = msg;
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
  document.getElementById("level-title").textContent=`Color Pulse Challenge - ${title} Press Any Key or Tap to Restart`;
  updateStatus(`Final Score: ${score} | Level: ${level} | High Score: ${highScore}`);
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
  document.getElementById("combo-display").textContent=`Combo: 0 🔥`;
  document.getElementById("timer-display").textContent=`Time: 0.0s`;
  document.getElementById("score-display").textContent=`Score: 0 | High Score: ${highScore}`;
}

function showGameUI(){
  popupVisible = false;
  document.getElementById("how-to-play-popup").style.display = "none";
  document.getElementById("level-title").style.display = "block";
  document.querySelector(".controls").style.display = "block";
  document.getElementById("combo-display").style.display = "block";
  document.getElementById("timer-display").style.display = "block";
  document.querySelector(".container").style.display = "flex";
  document.getElementById("game-status").style.display = "block";
}

document.getElementById("play-now").addEventListener("click", showGameUI);
document.getElementById("close-popup").addEventListener("click", showGameUI);
