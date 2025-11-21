// Dark's Complete Idle Mining Game
// Requires p5.js and p5.play libraries
// Include p5.play via <script src="https://cdn.jsdelivr.net/npm/p5.play/lib/p5.play.min.js"></script>

let player;
let resources = 0;
let miningPower = 1;
let autoMinerPower = 0;
let autoMinerCount = 0;
let miningButton, menuButton, upgradeButton;
let upgradeMenu = false;
let mainMenu = true;
let miners = [];
let oreSprites = [];
let oreMachine;
let scrollOffset = 0;
let upgrades = [
  {name: "Increase Mining Power", cost: 50, effect: 1, bought: 0},
  {name: "Hire Auto Miner", cost: 100, effect: 1, bought: 0},
  {name: "Mega Miner", cost: 500, effect: 10, bought: 0},
  {name: "Mining Drill", cost: 200, effect: 2, bought: 0},
  {name: "Advanced Auto Miner", cost: 400, effect: 2, bought: 0},
  {name: "Ore Magnet", cost: 300, effect: 1, bought: 0},
  {name: "Mining Efficiency", cost: 600, effect: 5, bought: 0},
  {name: "Ore Storage", cost: 700, effect: 10, bought: 0},
  {name: "Super Drill", cost: 1200, effect: 15, bought: 0},
  {name: "Mining Robot", cost: 1500, effect: 20, bought: 0},
  {name: "Hyper Miner", cost: 2000, effect: 25, bought: 0},
  {name: "Quantum Extractor", cost: 5000, effect: 50, bought: 0},
  {name: "Nano Miner", cost: 8000, effect: 75, bought: 0}
];
let lastAutoMine = 0;

function setup() {
  createCanvas(900, 600);
  // Player sprite
  player = createSprite(width/2, height/2, 80, 80);
  player.shapeColor = color(100, 150, 255);

  // Ore machine
  oreMachine = createSprite(width - 150, height/2 + 100, 100, 100);
  oreMachine.shapeColor = color(150, 150, 0);

  // Mining button
  miningButton = createButton('Mine');
  miningButton.position(width/2 - 40, height - 100);
  miningButton.size(80, 50);
  miningButton.mousePressed(() => mine());

  // Menu buttons
  menuButton = createButton('Menu');
  menuButton.position(20, 20);
  menuButton.size(80, 40);
  menuButton.mousePressed(() => toggleMenu());

  upgradeButton = createButton('Upgrades');
  upgradeButton.position(120, 20);
  upgradeButton.size(100, 40);
  upgradeButton.mousePressed(() => toggleUpgradeMenu());
}

function draw() {
  background(50, 50, 70);

  drawGround();

  drawSprites();

  // Display resources
  fill(255);
  textSize(24);
  textAlign(LEFT);
  text("Ore: " + floor(resources), 20, 80);
  text("Mining Power: " + miningPower, 20, 110);
  text("Auto Miners: " + autoMinerCount + " (" + autoMinerPower + "/s)", 20, 140);

  // Auto-mining logic
  if (millis() - lastAutoMine > 1000) {
    for (let i = 0; i < autoMinerCount; i++) {
      spawnMiner();
    }
    lastAutoMine = millis();
  }

  // Update miners
  for (let i = miners.length-1; i >=0; i--) {
    let m = miners[i];
    let groundTargetY = height/2 + 150;
    if (!m.carryingOre) {
      m.position.x += (width/2 - m.position.x)*0.05;
      m.position.y += (groundTargetY - m.position.y)*0.05;
      if (dist(m.position.x, m.position.y, width/2, groundTargetY) < 5) {
        m.carryingOre = true;
      }
    } else {
      m.position.x += (oreMachine.position.x - m.position.x)*0.05;
      m.position.y += (oreMachine.position.y - m.position.y)*0.05;
      if (dist(m.position.x, m.position.y, oreMachine.position.x, oreMachine.position.y) < 5) {
        resources += miningPower;
        miners.splice(i,1);
      }
    }
  }

  // Display ores for clicking
  for (let i = oreSprites.length-1; i >=0; i--) {
    let ore = oreSprites[i];
    fill(200, 150, 50);
    noStroke();
    ellipse(ore.x, ore.y, 20, 20);
  }

  // Menu UI
  if (mainMenu) {
    fill(0, 200, 200, 180);
    rect(width/2-150, height/2-100, 300, 200, 10);
    fill(255);
    textAlign(CENTER);
    textSize(32);
    text("Welcome to Idle Mining!", width/2, height/2-50);
    textSize(20);
    text("Click 'Mine' to collect ore.", width/2, height/2);
    text("Use 'Upgrades' to improve mining.", width/2, height/2+30);
  }

  if (upgradeMenu) {
    drawUpgradeMenu();
  }
}

// ---- Ground Drawing ----
function drawGround() {
  let groundTop = height/2 + 50;
  let grassHeight = 50;
  let dirtHeight = 80;
  let stoneHeight = 120;

  // Grass
  for (let y = groundTop; y < groundTop + grassHeight; y++) {
    for (let x = 0; x < width; x++) {
      let c = color(80 + random(-10,10), 180 + random(-20,20), 80 + random(-10,10));
      stroke(c);
      point(x, y);
    }
  }
  // Grass blades
  stroke(60, 160, 60);
  for (let i = 0; i < 200; i++) {
    let x = random(width);
    let y = random(groundTop, groundTop + grassHeight);
    line(x, y, x + random(-2,2), y - random(5,12));
  }

  // Grass circles
  for (let i = 0; i < 30; i++) {
    let x = random(width);
    let y = random(groundTop, groundTop + grassHeight);
    fill(60, 120, 60, 200);
    noStroke();
    ellipse(x, y, random(5,15));
  }

  // Dirt
  let dirtTop = groundTop + grassHeight;
  for (let y = dirtTop; y < dirtTop + dirtHeight; y++) {
    for (let x = 0; x < width; x++) {
      let c = color(139 + random(-10,10), 69 + random(-10,10), 19 + random(-5,5));
      stroke(c);
      point(x, y);
    }
  }
  // Dirt circles
  for (let i = 0; i < 50; i++) {
    let x = random(width);
    let y = random(dirtTop, dirtTop + dirtHeight);
    fill(110, 50, 20, 200);
    noStroke();
    ellipse(x, y, random(5,15));
  }

  // Stone
  let stoneTop = dirtTop + dirtHeight;
  for (let y = stoneTop; y < stoneTop + stoneHeight; y++) {
    for (let x = 0; x < width; x++) {
      let c = color(180 + random(-10,10), 180 + random(-10,10), 180 + random(-10,10));
      stroke(c);
      point(x, y);
    }
  }
  // Stone circles
  for (let i = 0; i < 40; i++) {
    let x = random(width);
    let y = random(stoneTop, stoneTop + stoneHeight);
    fill(100 + random(-20,20));
    noStroke();
    ellipse(x, y, random(10,20));
  }
}

// ---- Miner spawning ----
function spawnMiner() {
  let miner = createSprite(100 + random(200), 400, 40, 40);
  miner.shapeColor = color(255, 100, 100);
  miner.carryingOre = false;
  miners.push(miner);
}

// ---- Ore spawning ----
function spawnOre() {
  let ore = {x: random(width/2-50,width/2+50), y: random(height/2+100,height/2+150)};
  oreSprites.push(ore);
}

// ---- Mining button ----
function mine() {
  resources += miningPower;
  spawnOre();
}

// ---- Menus ----
function toggleMenu() { mainMenu = !mainMenu; }
function toggleUpgradeMenu() { upgradeMenu = !upgradeMenu; }

// ---- Upgrade menu ----
function drawUpgradeMenu() {
  fill(30, 30, 60, 200);
  rect(width/2-250, 50, 500, 500, 10);
  fill(255);
  textSize(28);
  textAlign(CENTER);
  text("Upgrades", width/2, 90);

  push();
  translate(0, scrollOffset);
  for (let i = 0; i < upgrades.length; i++) {
    let y = 130 + i*80;
    let u = upgrades[i];
    fill(70, 70, 120);
    rect(width/2-200, y, 400, 60, 8);
    fill(255);
    text(u.name + " (Cost: " + u.cost + ")", width/2, y+35);
  }
  pop();
}

// Scroll upgrades
function mouseWheel(event) {
  if (upgradeMenu) {
    scrollOffset += event.delta;
    scrollOffset = constrain(scrollOffset, -80*(upgrades.length-5),0);
  }
}

// Click upgrades
function mousePressed() {
  if (upgradeMenu) {
    for (let i = 0; i < upgrades.length; i++) {
      let y = 130 + i*80 + scrollOffset;
      if (mouseX > width/2-200 && mouseX < width/2+200 &&
          mouseY > y && mouseY < y+60) {
        buyUpgrade(i);
      }
    }
  }
}

// ---- Buy upgrades ----
function buyUpgrade(index) {
  let u = upgrades[index];
  if (resources >= u.cost) {
    resources -= u.cost;
    u.bought += 1;
    if (index === 0) miningPower += u.effect;
    else if (index === 1) { autoMinerCount += 1; autoMinerPower += u.effect; }
    else if (index === 2) { miningPower += u.effect; autoMinerPower += u.effect; }
    else { miningPower += u.effect; autoMinerPower += u.effect; }
    u.cost = floor(u.cost * 1.5);
  }
}
