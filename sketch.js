let seaweeds = [];
let bubbles = [];
let crocodiles = [];
const colors = ['#9b5de5', '#f15bb5', '#fee440', '#00bbf9', '#00f5d4'];

function setup() {
  let canvas = createCanvas(windowWidth, windowHeight);
  canvas.parent('p5-container'); // 將畫布放入指定的 div 中
  // 產生 80 條水草物件
  for (let i = 0; i < 80; i++) {
    seaweeds.push(new Seaweed());
  }
  // 產生 2 隻鱷魚
  for (let i = 0; i < 2; i++) {
    crocodiles.push(new Crocodile());
  }
}

function draw() {
  // 使用 clear() 清除畫布，使其變為透明。
  // 背景色改由 index.html 中的 CSS `background-color: rgba(255, 112, 67, 0.3)` 提供。
  // 這樣可以避免動畫產生殘影，同時讓後方的 iframe 可見。
  clear();
  // blendMode(BLEND); // 在此情境下，此行可省略，因為 blend 是預設模式

  for (let weed of seaweeds) {
    weed.display();
  }

  for (let croc of crocodiles) {
    croc.update();
    croc.display();
  }

  // 隨機產生水泡 (約 3% 機率)
  if (random(1) < 0.03) {
    bubbles.push(new Bubble());
  }

  // 更新並顯示所有水泡
  for (let i = bubbles.length - 1; i >= 0; i--) {
    let b = bubbles[i];
    b.update();
    b.display();
    if (b.finished) {
      bubbles.splice(i, 1);
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight); // 調整畫布大小
  // 重置水草以適應新視窗寬度
  seaweeds = [];
  for (let i = 0; i < 80; i++) {
    seaweeds.push(new Seaweed());
  }
  crocodiles = [];
  // 產生 2 隻鱷魚
  for (let i = 0; i < 2; i++) {
    crocodiles.push(new Crocodile());
  }
}

class Seaweed {
  // ... Seaweed 類別的其餘程式碼不變 ...
  constructor() {
    this.x = random(width); // 位置：視窗左邊到右邊
    this.c = color(random(colors)); // 將亂數抽出的顏色轉為物件
    this.c.setAlpha(150); // 設定透明度 (0-255)，150 約為半透明，產生重疊效果
    this.w = random(40, 50); // 粗細：40~50
    this.hPercent = random(0.20, 0.45); // 高度：視窗高度的 20%~45%
    this.speed = random(0.002, 0.01); // 搖晃速度：變慢一點，比較像在水裡
    this.noiseOffset = random(1000); // 讓每條水草的擺動起始點不同
    this.noiseStep = random(0.03, 0.08); // 搖晃頻率：每一條水草的彎曲密度不同
  }

  display() {
    noFill();
    stroke(this.c);
    strokeWeight(this.w);

    beginShape();
    let numPoints = 20;
    let h = height * this.hPercent; // 計算實際高度
    let spacing = h / numPoints;

    for (let i = 0; i < numPoints; i++) {
      let y = height - (i * spacing);
      
      // 使用物件獨立的 speed 和 noiseOffset
      let noiseVal = noise(i * this.noiseStep, frameCount * this.speed + this.noiseOffset);
      let xOffset = map(noiseVal, 0, 1, -80, 80) * (i / numPoints);
      
      let px = this.x + xOffset;
      
      curveVertex(px, y);
      
      if (i === 0 || i === numPoints - 1) {
        curveVertex(px, y);
      }
    }
    endShape();
  }
}

class Bubble {
  constructor() {
    this.x = random(width);
    this.y = height + random(10, 50); // 從視窗底部下方開始
    this.d = random(10, 25); // 水泡大小
    this.speed = random(1, 3); // 上升速度
    this.popY = random(height * 0.1, height * 0.8); // 設定隨機的破掉高度
    this.popping = false; // 是否正在破掉
    this.popTimer = 10; // 破掉動畫持續時間
    this.finished = false; // 是否結束
  }

  update() {
    if (!this.popping) {
      this.y -= this.speed;
      // 加入些微的左右搖晃
      this.x += sin(frameCount * 0.05 + this.y * 0.01) * 0.5;

      // 到達破掉高度
      if (this.y < this.popY) {
        this.popping = true;
      }
    } else {
      this.popTimer--;
      if (this.popTimer <= 0) {
        this.finished = true;
      }
    }
  }

  display() {
    if (this.popping) {
      // 破掉的效果：畫一個變大的空心圓
      noFill();
      stroke(255);
      strokeWeight(2);
      circle(this.x, this.y, this.d + (10 - this.popTimer) * 2);
    } else {
      noStroke();
      fill(255, 127); // 白色，透明度 0.5 (127/255)
      circle(this.x, this.y, this.d);
      
      fill(255, 204); // 左上角亮點，白色，透明度 0.8 (204/255)
      circle(this.x - this.d * 0.25, this.y - this.d * 0.25, this.d * 0.3);
    }
  }
}

class Crocodile {
  constructor() {
    this.x = random(-200, width + 200); // 隨機初始 X 位置，讓牠們分開
    this.y = random(height * 0.2, height * 0.8);
    this.speed = random(2, 4); // 每一隻速度不同
    this.dir = random() > 0.5 ? 1 : -1; // 1: 向右, -1: 向左，隨機方向
    this.animOffset = random(1000); // 動作不同步
  }

  update() {
    this.x += this.speed * this.dir;

    // 超出畫面時折返，並隨機改變深度與速度
    if (this.x > width + 200) {
      this.dir = -1;
      this.y = random(height * 0.2, height * 0.8);
      this.speed = random(2, 4);
    } else if (this.x < -200) {
      this.dir = 1;
      this.y = random(height * 0.2, height * 0.8);
      this.speed = random(2, 4);
    }
  }

  display() {
    push();
    translate(this.x, this.y);
    scale(this.dir, 1); // 根據方向翻轉

    // 身體微微浮動，模擬游泳
    translate(0, sin(frameCount * 0.05 + this.animOffset) * 5);

    noStroke();
    
    // 背鰭/尖刺 (看起來更具攻擊性)
    fill(20, 60, 20); 
    for(let i = -70; i < 30; i+=15) {
      triangle(i, -15, i+5, -35, i+15, -15);
    }

    fill(34, 100, 34); // 深綠色，更有野性

    // 尾巴 (加入擺動動畫)
    beginShape();
    vertex(-60, 0);
    vertex(-160, sin(frameCount * 0.15 + this.animOffset) * 25); // 尾巴更長更靈活
    vertex(-60, 30);
    endShape(CLOSE);

    // 身體與頭部
    ellipse(0, 0, 150, 50); // 身體
    ellipse(60, -5, 90, 35); // 頭部更長

    // 眼睛 - 兇猛的眼神
    fill(255, 215, 0); // 金黃色眼睛
    circle(65, -15, 12);
    fill(0);
    ellipse(65, -15, 3, 10); // 蛇眼豎瞳

    // 眉骨 (遮住上半部，營造憤怒感)
    fill(20, 60, 20);
    arc(65, -17, 16, 10, PI, 0);

    // 牙齒 - 滿嘴尖牙
    fill(240);
    for(let i=45; i<95; i+=7) {
       triangle(i, 5, i+3, 12, i+6, 5); // 上排
       triangle(i+3, 12, i+6, 5, i+9, 12); // 下排
    }

    pop();
  }
}
