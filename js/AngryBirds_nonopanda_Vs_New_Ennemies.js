// ..................变量声明...................
var canvas = document.getElementById('canvas'),
    context = canvas.getContext('2d'),
    /*canvas2 = document.getElementById('canvas2'),
    context2 = canvas2.getContext('2d'),*/
    drawingSurfaceImageData,
    BG = 1,
    scoreTogold = 6,
    Stone_num = 1,
    stone_radius = 25,
    Flyer_num = 2,
    dragging = false,
    Isclick = false,
    loc,
    animateFram,
    lastTime,
    score = 0,//分数
    stage_score = 3,
    stage_clock = 10,
    stage =1,
    gold = 0,
    clock = 10,
    times = 0,
    direction = -1,//物体来回动的方向正负值
    launchball_direction,
    cos,//发射的球的sin()值
    sin,//发射的球的cos()值
    Islaunch = 0,
    flyer_radom = 200,
    launchBall_x,launchBall_y,
    launchBall_v = 300,
    launchBall_radius = 15,
    train_loc_x = 20,train_loc_v = 60,
    snow_loc_y = 0,snow_loc_v = 100,
    i = 1,
    words = ' ',
    fps,
    ppf,
    if_has_tips = false,
    if_has_Operations_guide = true,
    startwin = false,
    start = false,
    Isexploded = 0,
    Isbgm = true,
    Issound = true,
    Isclock = false,
    stone_w,stone_h,
    hit_denominator=0,hit_numerator=0, hitrate=0,
    hit_denominator_stage=0,hit_numerator_stage=0, hitrate_stage=0;
var spritesheet;

var flyers1 = new Image(),
    flyers2 = new Image(),
    flyers3 = new Image(),
    flyers4 = new Image(),
    flyers5 = new Image(),
    flyers6 = new Image();
    flyers1.src = "images/flyers&explode/flyer1.png";
    flyers2.src = "images/flyers&explode/flyer2.png";
    flyers3.src = "images/flyers&explode/flyer3.png";
    flyers4.src = "images/flyers&explode/flyer4.png";
    flyers5.src = "images/flyers&explode/flyer5.png";
    flyers6.src = "images/flyers&explode/flyer6.png";
var runInPlace = {
    lastAdvance: 0,
    PAGEFLIP_INTERVAL:80,
    execute: function(sprite, context, now){
        if(start)
        {  
            if(Flyer_num == 1) this.PAGEFLIP_INTERVAL = 80;
            if(Flyer_num == 2) this.PAGEFLIP_INTERVAL = 1;
            if(Flyer_num == 3) this.PAGEFLIP_INTERVAL = 80;
            time = now - this.lastAdvance;
            if(time > this.PAGEFLIP_INTERVAL){
                flyer.painter.advance();
                this.lastAdvance = now;
            }
        }
    }
}
var moveRightToLeft = {
    lastMove:0,
    execute:function(sprite, context, now){
        if(this.lastMove !== 0){
            if(sprite.left <= -210) direction = 1;
            if(sprite.left >= canvas.width) direction = -1;
            if(start)sprite.left += Math.floor(direction*sprite.velocityX * (now -this.lastMove) / 1000);
        }
        switch(Flyer_num){        
            case 1:spritesheet = direction==1?flyers2:flyers1;break;
            case 2:spritesheet = direction==1?flyers4:flyers3;break;
            case 3:spritesheet = direction==1?flyers6:flyers5;break;
        }
        this.lastMove = now;
    }
}
var flyersCells = [
    {left: 0    ,  top: 0,width: 270,height: 142},
    {left: 270*1,  top: 0,width: 270,height: 142},
    {left: 270*2,  top: 0,width: 270,height: 142},
    {left: 270*3,  top: 0,width: 270,height: 142},
    {left: 270*4,  top: 0,width: 270,height: 142},
    {left: 270*5,  top: 0,width: 270,height: 142},
    {left: 270*6,  top: 0,width: 270,height: 142},
    {left: 270*7,  top: 0,width: 270,height: 142},
    {left: 270*8,  top: 0,width: 270,height: 142},
    {left: 270*9,  top: 0,width: 270,height: 142},  
];
var flyersPainter = new SpriteSheetPainter(flyersCells);
var flyer = new Sprite('flyer', flyersPainter, [runInPlace, moveRightToLeft]);

var hitsheet = new Image();
var hit1 = new Image();
var hit_p1 = new Image();
var hit_p2 = new Image();
var hit_f1 = new Image();
var hit_f2 = new Image();
    hit1.src = "images/flyers&explode/explode.png";
    hit_p1.src = "images/flyers&explode/explode_p1.png";
    hit_p2.src = "images/flyers&explode/explode_p2.png";
    hit_f1.src = "images/flyers&explode/explode_f1.png";
    hit_f2.src = "images/flyers&explode/explode_f2.png";
var BlowUp = {
    lastAdvance: 0,
    PAGEFLIP_INTERVAL:100,
    execute: function(sprite, context, now){
        if(start)
        {  
            switch(Flyer_num){
                case 1:hitsheet = hit1;break;
                case 2:hitsheet = (direction==1)?hit_p1:hit_p2;break;
                case 3:hitsheet = (direction==1)?hit_f1:hit_f2;break;
            }           
            time = now - this.lastAdvance;
            if(time > this.PAGEFLIP_INTERVAL){
                hit.painter.advance(Isexploded);
                this.lastAdvance = now;
            }
        }
    }
}
var hitCells = [
    {left: 270*1,  top: 50,width: 270,height: 400},
    {left: 270*1,  top: 50,width: 270,height: 400},
    {left: 270*2,  top: 50,width: 270,height: 400},
    {left: 270*3,  top: 50,width: 270,height: 400},
    {left: 270*4,  top: 50,width: 270,height: 400},
    {left: 270*5,  top: 50,width: 270,height: 400},
    {left: 270*6,  top: 50,width: 270,height: 400},
    {left: 270*7,  top: 50,width: 270,height: 400},
    {left: 270*8,  top: 50,width: 270,height: 400},
    {left: 270*9,  top: 50,width: 270,height: 400},
    
];
var hitPainter = new HitPainter(hitCells);
var hit = new Sprite('hit', hitPainter, [BlowUp]);

var pandasheet = new Image() ;
    pandasheet.src = "images/animation/panda.png";
var Tremble = {
    lastAdvance: 0,
    PAGEFLIP_INTERVAL:30,
    execute: function(sprite, context, now){
        if(start)
        {  
            if(Isexploded) this.PAGEFLIP_INTERVAL = 30;
            else this.PAGEFLIP_INTERVAL = 100;
            time = now - this.lastAdvance;
            if(time > this.PAGEFLIP_INTERVAL){
                panda.painter.advance();
                this.lastAdvance = now;
            }
        }
    }
}
var pandaCells = [
    {left: 0,  top: 0,width: 200,height: 200},
    {left: 200,  top: 0,width: 200,height: 200},
    {left: 400,  top: 0,width: 200,height: 200},
    {left: 600,  top: 0,width: 200,height: 200},
];
var pandaPainter = new PandaPainter(pandaCells);
var panda = new Sprite('panda', pandaPainter, [Tremble]);

var panda2sheet = new Image() ;
    panda2sheet.src = "images/animation/panda2.png";
var Tremble = {
    lastAdvance: 0,
    PAGEFLIP_INTERVAL:30,
    execute: function(sprite, context, now){
        if(start)
        {  
            if(Isexploded) this.PAGEFLIP_INTERVAL = 30;
            else this.PAGEFLIP_INTERVAL = 100;
            time = now - this.lastAdvance;
            if(time > this.PAGEFLIP_INTERVAL){
                if(Stone_num<=3&&(Islaunch||dragging) || ( (loc.x >= 440 && loc.x <= 550 && loc.y >= 740 && loc.y <= 770)&& !dragging))panda2.painter.advance();
                this.lastAdvance = now;
            }
        }
    }
}
var panda2Cells = [
    {left: 0,  top: 0,width: 80,height: 100},
    {left: 80,  top: 0,width: 80,height: 100},
    {left: 160,  top: 0,width: 80,height: 100},
    {left: 240,  top: 0,width: 80,height: 100},
    {left: 320,  top: 0,width: 80,height: 100},
    {left: 400,  top: 0,width: 80,height: 100},
];
var panda2Painter = new Panda2Painter(panda2Cells);
var panda2 = new Sprite('panda2', panda2Painter, [Tremble]);

var birdsheet = new Image() ;
    birdsheet.src = "images/animation/bird.png";
var Circle = {
    lastAdvance: 0,
    PAGEFLIP_INTERVAL:100,
    execute: function(sprite, context, now){
        if(start)
        {  
            time = now - this.lastAdvance;
            if(time > this.PAGEFLIP_INTERVAL){
                if(Stone_num==4&&(Islaunch||dragging) || ( (loc.x >= 660 && loc.x <= 760 && loc.y >= 700 && loc.y <= 800)&& !dragging))bird.painter.advance();
                this.lastAdvance = now;
            }
        }
    }
}
var birdCells = [
    {left: 0,    top: 0,width: 100,height: 100},
    {left: 100,  top: 0,width: 100,height: 100},
    {left: 200,  top: 0,width: 100,height: 100},
    {left: 300,  top: 0,width: 100,height: 100},
    {left: 400,  top: 0,width: 100,height: 100},
    {left: 500,  top: 0,width: 100,height: 100},
    {left: 600,  top: 0,width: 100,height: 100},
];
var birdPainter = new BirdPainter(birdCells);
var bird = new Sprite('bird', birdPainter, [Circle]);

var bird2sheet = new Image() ;
    bird2sheet.src = "images/animation/bird2.png";
var Circle = {
    lastAdvance: 0,
    PAGEFLIP_INTERVAL:100,
    execute: function(sprite, context, now){
        if(start)
        {  
            time = now - this.lastAdvance;
            if(time > this.PAGEFLIP_INTERVAL){
                if(Stone_num==5&&(Islaunch||dragging) || ((loc.x >= 720 && loc.x <= 820 && loc.y >= 700 && loc.y <= 800)&& !dragging))bird2.painter.advance();
                this.lastAdvance = now;
            }
        }
    }
}
var bird2Cells = [
    {left: 0,    top: 0,width: 100,height: 100},
    {left: 100,  top: 0,width: 100,height: 100},
    {left: 200,  top: 0,width: 100,height: 100},
    {left: 300,  top: 0,width: 100,height: 100},
    {left: 400,  top: 0,width: 100,height: 100},
    {left: 500,  top: 0,width: 100,height: 100},
    {left: 600,  top: 0,width: 100,height: 100},
    {left: 700,  top: 0,width: 100,height: 100},
    {left: 800,  top: 0,width: 100,height: 100},
    {left: 900,  top: 0,width: 100,height: 100},
];
var bird2Painter = new Bird2Painter(bird2Cells);
var bird2 = new Sprite('bird2', bird2Painter, [Circle]);

/*var bird3sheet = new Image() ;
    bird3sheet.src = "bird3.png";
var Circle = {
    lastAdvance: 0,
    PAGEFLIP_INTERVAL:100,
    execute: function(sprite, context, now){
        if(start)
        {  
            time = now - this.lastAdvance;
            if(time > this.PAGEFLIP_INTERVAL){
                if(Stone_num==6&&(Islaunch||dragging) || ((loc.x >= 780 && loc.x <= 880 && loc.y >= 700 && loc.y <= 800)&& !dragging))bird3.painter.advance();
                this.lastAdvance = now;
            }
        }
    }
}
var bird3Cells = [
    {left: 0,    top: 0,width: 100,height: 100},
    {left: 100,  top: 0,width: 100,height: 100},
    {left: 200,  top: 0,width: 100,height: 100},
    {left: 300,  top: 0,width: 100,height: 100},
    {left: 400,  top: 0,width: 100,height: 100},
    {left: 500,  top: 0,width: 100,height: 100},
    {left: 600,  top: 0,width: 100,height: 100},
    {left: 700,  top: 0,width: 100,height: 100},
    {left: 800,  top: 0,width: 100,height: 100},
    {left: 900,  top: 0,width: 100,height: 100},
];
var bird3Painter = new Bird2Painter(bird3Cells);
var bird3 = new Sprite('bird3', bird3Painter, [Circle]);*/

var ballPainter = {
    paint: function (sprite, context){
        x = sprite.left-15;
        y = sprite.top-15;
        RADIUS = sprite.radius;
        context.save();
        context.drawImage(stone, x, y, stone_w, stone_h);
        context.restore();
    }
}
var ball = new Sprite('ball', ballPainter);
var start_png = new Image(),
    pause_png = new Image(),
    start_png2 = new Image(),
    pause_png2 = new Image(),
    bgm_png = new Image(),
    bgm_png2 = new Image(),
    bgm_png3 = new Image(),
    bgm_png4 = new Image(),
    sound_png = new Image(),
    sound_png2 = new Image(),
    sound_png3 = new Image(),
    sound_png4 = new Image(),
    refresh_png = new Image(),
    refresh_png2 = new Image(),
    gold_png = new Image(),
    gold_png2 = new Image(),
    goldButton = gold_png,
    score_png = new Image(),
    score_png2 = new Image(),
    score_png3 = new Image(),
    scoreButton = score_png,
    background_jpg0 = new Image(),
    background_jpg1 = new Image(),
    background_jpg2 = new Image(),
    background_jpg3 = new Image(),
    background_jpg4 = new Image(),
    background_Change_png = new Image(),
    background_Change_png2 = new Image(),
    buttonChangeBackground = background_Change_png,
    buttonImage = start_png,
    buttonBGM = bgm_png,
    buttonSound = sound_png,
    buttonRefresh = refresh_png,
    train_png = new Image(),
    snow_png = new Image(),
    catapult_png = new Image(),
    stone_png = new Image(),
    loveStone_png = new Image(),
    jewelStone_png = new Image(),
    bird1stone_png = new Image(),
    bird2stone_png = new Image(),
    bird21stone_png = new Image(),
    bird22stone_png = new Image(),
    stone = jewelStone_png,
    clock_png = new Image(),
    clock_png2 = new Image(),
    clock_png3 = new Image(),
    clock_png4 = new Image(),
    faidwindows_png = new Image(),
    buttonClock = clock_png,
    pay_png1 = new Image(),
    pay_png2 = new Image(),
    pay = pay_png1,
    restart_png1 = new Image(),
    restart_png2= new Image(),
    restart = restart_png1,
    cursor1 = new Image(),
    cursor2 = new Image(),
    cursor3 = new Image(),
    startwin_png = new Image(),
    startwin_start1_png = new Image(),
    startwin_start2_png = new Image(),
    Operations_guide_png = new Image(),
    startwin_start = startwin_start1_png,
    button_wav = new Audio(),
    catapult_wav = new Audio(),
    stonefly_wav = new Audio(),
    birdfly_wav = new Audio(),
    birdselect_wav = new Audio(),
    bird2fly_wav = new Audio(),
    bird2select_wav = new Audio(),
    train_wav = new Audio(),
    gold_wav = new Audio(),
    score_wav = new Audio(),
    goldclick_wav = new Audio(),
    scoreclick_wav = new Audio(),
    BGM_mp3 = new Audio(),
    BGM2_mp3 = new Audio(),
    countdown_wav = new Audio(),
    exploded_wav = new Audio(),
    background_change_wav = new Audio(),
    Noresponse_wav = new Audio();

Operations_guide_png.src = 'images/others/Operationsguide.png';//images/others/
cursor1.src = "images/cursor/cursor1.png";
cursor2.src = "images/cursor/cursor2.png";
cursor3.src = "images/cursor/cursor3.png";
bird1stone_png.src = 'images/buttons/bird1stone.png';
bird2stone_png.src = 'images/buttons/bird2stone.png';
bird21stone_png.src = 'images/buttons/bird21stone.png';
bird22stone_png.src = 'images/buttons/bird22stone.png';
start_png.src = 'images/buttons/start.png';
start_png2.src = 'images/buttons/start2.png';
pause_png.src = 'images/buttons/pause.png';
pause_png2.src = 'images/buttons/pause2.png';
bgm_png.src = 'images/buttons/BGM.png';
bgm_png2.src = 'images/buttons/BGM2.png';
bgm_png3.src = 'images/buttons/BGM3.png';
bgm_png4.src = 'images/buttons/BGM4.png';
sound_png.src = 'images/buttons/sound.png';
sound_png2.src = 'images/buttons/sound2.png';
sound_png3.src = 'images/buttons/sound3.png';
sound_png4.src = 'images/buttons/sound4.png';
refresh_png.src =  'images/buttons/refresh.png';
refresh_png2.src = 'images/buttons/refresh2.png';
gold_png.src = 'images/buttons/gold.png';
gold_png2.src = 'images/buttons/gold2.png';
score_png.src = 'images/buttons/score.png';
score_png2.src = 'images/buttons/score2.png';
score_png3.src = 'images/buttons/score3.png';
background_jpg0.src = 'images/backgrounds/background0.jpg';
background_jpg1.src = 'images/backgrounds/background1.jpg';
background_jpg2.src = 'images/backgrounds/background2.jpg';
background_jpg3.src = 'images/backgrounds/background3.jpg';
background_jpg4.src = 'images/backgrounds/background4.jpg';
background_Change_png.src = 'images/buttons/background_Change.png';
background_Change_png2.src = 'images/buttons/background_Change2.png';
train_png.src = 'images/others/train.png';
snow_png.src = 'images/others/snow.png';
catapult_png.src = 'images/others/catapult.png';
stone_png.src = 'images/others/stone.png';
loveStone_png.src = 'images/others/loveStone.png';
jewelStone_png.src = 'images/others/jewelStone.png';
clock_png.src = 'images/buttons/clock.png';
clock_png2.src = 'images/buttons/clock2.png';
clock_png3.src = 'images/buttons/clock3.png';
clock_png4.src = 'images/buttons/clock4.png';
faidwindows_png.src = 'images/others/fail.png';
pay_png1.src = 'images/buttons/pay1.png';
pay_png2.src = 'images/buttons/pay2.png';
restart_png1.src = 'images/buttons/restart1.png';
restart_png2.src = 'images/buttons/restart2.png';
startwin_png.src = 'images/others/startwin.png';
startwin_start1_png.src = "images/buttons/startwin_start1.png";
startwin_start2_png.src = "images/buttons/startwin_start2.png";
button_wav.src = 'sounds/按钮1.wav';
catapult_wav.src = 'sounds/弹弓.wav';
stonefly_wav.src = 'sounds/石头嗖.wav';
birdfly_wav.src = 'sounds/birdflying.wav';
birdselect_wav.src = 'sounds/birdselect.wav';
bird2fly_wav.src = 'sounds/bird2flying.wav';
bird2select_wav.src = 'sounds/bird2select.wav';
train_wav.src = 'sounds/高铁声.wav';
gold_wav.src = 'sounds/钱袋.wav';
score_wav.src = 'sounds/得分.wav';
exploded_wav.src = 'sounds/爆炸.wav';
goldclick_wav.src = 'sounds/金钱为0.wav';
scoreclick_wav.src = 'sounds/scoreclick.wav';
BGM_mp3.src = 'sounds/BGM.mp3';
BGM2_mp3.src = 'sounds/BGM2.mp3';
background_change_wav.src = 'sounds/background_change.wav';
countdown_wav.src = "sounds/countdown.wav";
Noresponse_wav.src = "sounds/Noresponse.wav";
// ..................函数定义...................

function Z(x, y){
    return Math.sqrt((y-650)*(y-650)+(x-600)*(x-600));
}
function drawStartwin(){
    if(!startwin){
        context.drawImage(startwin_png, 0, 0, 1200, 900);
        context.drawImage(startwin_start, 0, 0, 1200, 900);
    }
}
function drawCursor(){
    if(dragging) context.drawImage(cursor2, loc.x-5, loc.y-5, 50, 50);    
    else if(Isclick) context.drawImage(cursor3,loc.x, loc.y, 50, 50);
    else context.drawImage(cursor1, loc.x, loc.y, 50, 50);
}
function drawLine(x, y){
    context.strokeStyle = 'rgb(71, 63, 63)';
    context.lineWidth = 10;
    context.beginPath();
    context.moveTo(650, 650);
    context.lineTo(x, y);
    context.moveTo(544, 640);
    context.lineTo(x+1, y);
    context.stroke();
}
function drawLineAndStone(){
    if (dragging && loc.y >615) {
        drawLine(loc.x, loc.y);
        switch(Stone_num){
            case 1:stone = stone_png;stone_radius = 25;break;
            case 2:stone = loveStone_png;stone_radius = 25;break;
            case 3:stone = jewelStone_png;stone_radius = 25;break;
            case 4:stone = loc.x>600?bird1stone_png:bird2stone_png;stone_radius = 28;break;
            case 5:stone = loc.x>600?bird21stone_png:bird22stone_png;stone_radius = 28;break;
        }
        var sx = loc.x -15,
            sy = loc.y - 15;
        if(Stone_num == 4||Stone_num == 5){
            sx-=15;sy-=15;}
        context.drawImage(stone, sx, sy);
    }
    else drawLine(600, 650);
}
function drawLaunchBar(){
    context.drawImage(catapult_png, 530, 620, 140, 210);
}
function drawTips(){
    //context.clearRect(0, 0, canvas.width, canvas.height);
    context.font="800 40px arial";    
    context.fillStyle = 'black';    
    if(if_has_tips){        
        context.fillText(words, 150, 860);
        context.fillText('📱提示：', 10, 860);
    }
    else context.fillText('📴提示：', 10, 860);
}
function drawWords(){
    context.fillStyle = 'white';
    context.font="italic small-caps bold 60px arial";
    context.fillText(score.toFixed(0), 1080, 100);
    context.fillText(gold.toFixed(0), 880, 100);
    context.font="italic  bold 30px arial";    
    context.fillText("Total hit rate: %"+hitrate.toFixed(2),80, 200, 350, 80);
    context.fillText("Stage mode hit rate: %"+hitrate_stage.toFixed(2),780, 195, 400, 80);
    if(Isclock){
        context.font="italic small-caps bold 50px arial";
        if(clock!=-1) context.fillText(clock.toFixed(0), 685, 100);
        else context.fillText("Timeout!!", 450, 300);
        context.fillText("stage",480, 200, 180, 120);
        context.fillText(stage+":"+stage_score,640, 205, 150, 80);
    }
    else{
        context.font="italic small-caps bold 70px arial";
        context.fillText("Demo",530, 200, 180, 120);
    }
    drawTips();
}
function drawButtons(){
    context.drawImage(buttonClock, 600, 30, 80, 80);
    context.drawImage(scoreButton, 1000, 30, 80, 80);
    context.drawImage(goldButton, 800, 30, 80, 80);
    context.drawImage(buttonImage, 40, 30, 80, 80);
    context.drawImage(buttonBGM, 140, 30, 80, 80);
    context.drawImage(buttonSound, 240, 30, 80, 80);
    context.drawImage(buttonRefresh, 340, 30, 80, 80);    
}
function drawStones(){
    panda2.left = 350;
    panda2.top = 690;
    panda2.update(context, now);
    panda2.paint(context);
    
    bird.left = 630;
    bird.top = 700;
    bird.update(context, now);
    bird.paint(context);
    
    bird2.left = 720;
    bird2.top = 700;
    bird2.update(context, now);
    bird2.paint(context);
    
    context.drawImage(stone_png, 400+40, 750, 30, 30);
    context.drawImage(jewelStone_png, 440+40, 750, 30, 30);
    context.drawImage(loveStone_png, 480+40, 750, 30, 30);
}
function drawTrain(){
    if(start){
        train_loc_x += calculatePpf(train_loc_v, fps);
        train_loc_x = Math.round(train_loc_x);
    }
    else train_wav.pause();
        
    context.drawImage(train_png, train_loc_x-500, 640, 500, 30);
    if((train_loc_x-500)>canvas.width)
        train_loc_x = 0; 
    if(train_loc_x >= 20 && start)
        train_wav.play();
}
function drawSnow(){
    if(!Isclock){if(start)snow_loc_y += calculatePpf(snow_loc_v, fps);
    snow_loc_y = Math.round(snow_loc_y);
    context.save();
    context.translate(0, snow_loc_y);
    context.drawImage(snow_png, 0, -(i-1)*canvas.height, canvas.width, canvas.height);
    context.drawImage(snow_png, 0, -i*canvas.height, canvas.width, canvas.height);
    if(snow_loc_y >= i*canvas.height )
    { i++;    }
    context.restore();}
}
function drawPnada(){
    panda.left = 960;
    panda.top = 560;
    panda.update(context, now);
    panda.paint(context);
    context.drawImage(buttonChangeBackground, 1070, 710, 100, 80);
}
function drawBackground(){
    switch(BG)
    {
        case 0:context.drawImage(background_jpg0, 0, 0, canvas.width, canvas.height);break;
        case 1:context.drawImage(background_jpg1, 0, 0, canvas.width, canvas.height);break;
        case 2:context.drawImage(background_jpg2, 0, 0, canvas.width, canvas.height);break;
        case 3:context.drawImage(background_jpg3, 0, 0, canvas.width, canvas.height);break;
        case 4:context.drawImage(background_jpg4, 0, 0, canvas.width, canvas.height);break;
    }
}
function clear(){
    context.clearRect(0, 0, canvas.width, canvas.height);
}
function clockmode(t){
    if(t){
    if(times >= 983 && times <= 1022){
        if(start && !(clock == -1 && Islaunch))
        {
            clock--;
        }
        times = 0;
    }//该方法计时有误差，1秒可能值大约为0.988~1.022
//    console.log(times);
        if(clock <= 3){
            if(!start) countdown_wav.pause();
            else countdown_wav.play();
        }
    if(clock == -1 ){
        if(score < stage_score ){
            if(!Islaunch)start = false;
        }
        else {
            stage_clock += 2;
            clock = +stage_clock;
            stage++;
            score -= stage_score;
            stage_score += Math.round(Math.log(stage+Math.E));
            if(stage%3==0)BG++;if(BG==5)BG=0;
        }
    }
    }
}
function drawFlyerMove(){
    if(start && flyer.top <= flyer_radom&&!Isexploded){
        flyer.top+=15;
       /* if(flyer.left <= 0 || flyer.left >= canvas.width)*/
       /*     Flyer_num = Math.floor(Math.random()*3.99999);*/
    }
    flyer.update(context, now);
    flyer.paint(context);
}
function draw_launchballmove(){
    if(Islaunch){
        if(start){
            launchBall_x += launchball_direction*calculatePpf(launchBall_v, fps)*cos;
            launchBall_y -= calculatePpf(launchBall_v, fps)*sin;
        }
        
        context.strokeStyle = 'black';
        context.fillStyle = 'red';
        ball.left = launchBall_x;
        ball.top = launchBall_y;
        ball.radius = launchBall_radius;
        ball.paint(context);
        
        if(launchBall_y <= 100 || launchBall_x < 0 || launchBall_x > canvas.width){
            Islaunch = 0;
            launchBall_y = -100;
            hitrate = hit_numerator/hit_denominator*100;
            if(Isclock) hitrate_stage = hit_numerator_stage/hit_denominator_stage*100;
        }
        score_change();
    }
}
function score_change(){
    var s = score;
    var fh, fw;
        if(!start){exploded_wav.pause();}
        if( (launchBall_y-flyer.top-64)*(launchBall_y-flyer.top-64) + (launchBall_x-flyer.left-135)*(launchBall_x-flyer.left-135) <= (launchBall_radius+stone_radius)*(launchBall_radius+stone_radius) && start){
            score+=1;
            if(Isclock)flyer.velocityX += 2;
            exploded_wav.play();
            hit.top = flyer.top;
            hit.left = flyer.left;
            scoreButton = score_png3;
        }
        if(s == score && scoreButton == score_png3) {
            hit_numerator++;
            if(Isclock) hit_numerator_stage++;
            launchBall_y = -100;
            Isexploded = 40;
            if(direction == -1)flyer.left = -210;
            else flyer.left = canvas.width;
            flyer_radom = 62+Math.random()*400;
            flyer.top = -300;
            scoreButton = score_png;
        }   
}
function BGMandsound(){
    if(start){
        BGM_mp3.loop = true;
        BGM2_mp3.loop = true;
    }
    if(Isclock){if(start)BGM2_mp3.play();BGM_mp3.pause();}
        else {if(start)BGM_mp3.play();BGM2_mp3.pause();}
    if(Isbgm)
    {BGM_mp3.volume = 0.6;BGM2_mp3.volume = 0.6;}
    else
    {BGM_mp3.volume = 0;BGM2_mp3.volume = 0;}
    if(Issound){
          button_wav.volume = catapult_wav.volume 
        = stonefly_wav.volume = train_wav.volume 
        = gold_wav.volume = score_wav.volume 
        = goldclick_wav.volume = scoreclick_wav.volume 
        = countdown_wav.volume = birdselect_wav.volume
        = birdfly_wav.volume = exploded_wav.volume 
        = bird2select_wav.volume = bird2fly_wav.volume
        = background_change_wav.volume = 1;
    }
    else{
          button_wav.volume = catapult_wav.volume 
        = stonefly_wav.volume = train_wav.volume 
        = gold_wav.volume = score_wav.volume 
        = goldclick_wav.volume = scoreclick_wav.volume 
        = countdown_wav.volume = birdselect_wav.volume
        = birdfly_wav.volume = exploded_wav.volume 
        = bird2select_wav.volume = bird2fly_wav.volume 
        = background_change_wav.volume = 0;
    }
}
function drawhit(){
    if(Isexploded&&start){
        hit.update(context, now);
        hit.paint(context);
        Isexploded--;
        if(!Isexploded){
            Flyer_num = Math.floor(Math.random()*2.99999);            
            Flyer_num++;
        }
        
    }   
}
function failed_window(){
    if(clock == -1 &&  start == false)
    {
        context.drawImage(faidwindows_png, 0, 0, 1200, 900);
        context.drawImage(pay, 0, 0, 1200, 900);
        context.drawImage(restart, 0, 0, 1200, 900);
        context.fillStyle = 'black';
        context.fillText(Math.floor(stage/10)+1, 535, 405, 180, 120);
    }
    
}
function drawOperationsguide(){
    if(if_has_Operations_guide && startwin)
        context.drawImage(Operations_guide_png, 0, 0, 1200, 900);
}
// ..................借用已有函数..................
function windowToCanvas(x, y) {
    
    var bbox = canvas.getBoundingClientRect();
    return {
        x: x -35 - bbox.left * (canvas.width / bbox.width),
        y: y -35 - bbox.top * (canvas.height / bbox.height) 
    };
}
function calculateFps() {
    var now = new Date;
    fps = 1000 / (now - lastTime); // f=1/T
    fps = Math.round(fps);
    if(start)times += now - lastTime
    lastTime = now;
    return fps;
}
function calculatePpf(pps, fps) {
    return pps/fps;
}
function drawFrame(){
    now = new Date;
    fps = calculateFps();
    clockmode(Isclock);
    BGMandsound();
    clear();
    drawBackground();
    drawTrain();
    drawStones();
    drawWords();
    drawFlyerMove();
    draw_launchballmove();
    drawPnada();
    drawLaunchBar();
    drawLineAndStone();
    drawhit();
    drawButtons();
    drawSnow();
    drawOperationsguide();
    failed_window();
    drawStartwin();
    drawCursor();
}
function animate(time){
    animateFram = requestAnimationFrame(animate);
    drawFrame();
}
// ..................事件响应：控件..................
canvas.onmousedown = function (e) {
    loc = windowToCanvas(e.clientX, e.clientY);
    e.preventDefault();  if(startwin){  
        
    if(loc.x >= 40 && loc.x <= 120 && loc.y >= 30 && loc.y <= 110 ){
    button_wav.play();
        if(start){
            buttonImage = pause_png2;
            if(clock != -1) {start = false;if_has_Operations_guide = true}
        }
        else{
            buttonImage = start_png2;
            if(clock != -1) {start = true;if_has_Operations_guide = false}
        }
    } 
    else if(loc.x >= 140 && loc.x <= 220 && loc.y >= 30 && loc.y <= 110){
    button_wav.play();
        if(Isbgm){
            buttonBGM = bgm_png2;
            Isbgm = false;
        }
        else{
            buttonBGM = bgm_png4;
            Isbgm  = true;
        }
    } 
    else if(loc.x >= 240 && loc.x <= 320 && loc.y >= 30 && loc.y <= 110){
        if(Issound){
            button_wav.play();
            button_wav.volume = 1;
            buttonSound = sound_png2;
            Issound = false;
        }
        else{
            buttonSound = sound_png4;
            Issound  = true;
        }
    }
    else if(loc.x >= 340 && loc.x <= 420 && loc.y >= 30 && loc.y <= 110){
        button_wav.play();
        buttonRefresh = refresh_png2;        
        flyer_radom = 62+Math.random()*400;
        Flyer_num = Math.floor(Math.random()*2.99999);            
        Flyer_num++;
        direction = Math.round(Math.random())*(-2)+1;
        if(direction == -1)
            flyer.left = -210;
        else 
            flyer.left = canvas.width;
        flyer.top = -150;
    }
    else if(loc.x >= 600 && loc.x <= 680 && loc.y >= 30 && loc.y <= 110){
    button_wav.play();
        if(Isclock){
            buttonClock = clock_png4;
            Isclock = false;
        }
        else{
            buttonClock = clock_png2;
            Isclock  = true;
        }
    } 
    else if(loc.x >= 800 && loc.x <= 880 && loc.y >= 30 && loc.y <= 110){
        goldButton = gold_png2;
    } 
    else if(loc.x >= 1000 && loc.x <= 1080 && loc.y >= 30 && loc.y <= 110){
        scoreButton = score_png2;
    } 
    else if(loc.x >= 1080 && loc.x <= 1160 && loc.y >= 700 && loc.y <= 780){
        background_change_wav.play();
        buttonChangeBackground = background_Change_png2;
        BG++;
        if(BG==5)BG=0;
    }
    else if(loc.x >= 325 && loc.x <= 479 && loc.y >= 287+50 && loc.y <= 363+50 && start == false && clock == -1){
        if( gold >= Math.floor(stage/10)+1 ) gold_wav.play();
        else Noresponse_wav.play();
        pay = pay_png2;
    }
    else if(loc.x >= 376 && loc.x <= 595 && loc.y >= 410+50 && loc.y <= 464+50 && start == false && clock == -1){
        button_wav.play();
        restart = restart_png2;
    }
    else if(loc.x >= 565 && loc.x <= 635 && loc.y >= 615 && loc.y <= 685){
        catapult_wav.play();
        if(Stone_num == 4)birdselect_wav.play();
        if(Stone_num == 5)bird2select_wav.play();
        dragging = true;
    }
    else if(loc.x >= 660 && loc.x <= 760 && loc.y >= 700 && loc.y <= 800){
        birdselect_wav.play();
        Stone_num = 4;
    }
    else if(loc.x >= 720 && loc.x <= 820 && loc.y >= 700 && loc.y <= 800){
        bird2select_wav.play();
        Stone_num = 5;
    }
    else if(loc.x >= 440 && loc.x <= 470 && loc.y >= 740 && loc.y <=770){
        Stone_num = 1;
    }
    else if(loc.x >= 440+40 && loc.x <= 470+40 && loc.y >= 740 && loc.y <=770){
        Stone_num = 3;
    }
    else if(loc.x >= 440+80 && loc.x <= 470+80 && loc.y >= 740 && loc.y <=770){
        Stone_num = 2;
    }
    else if(loc.x >= 960 && loc.x <= 1080 && loc.y >= 550 && loc.y <= 753&&!dragging){
        button_wav.play();
        if(if_has_Operations_guide)if_has_Operations_guide = false;
        else if_has_Operations_guide = true;
    }
    }
    else{
        if(loc.x >= 620 && loc.x <= 830 && loc.y >= 530 && loc.y <= 620){
            button_wav.play();
            startwin_start = startwin_start2_png;
        }
    }
    Isclick = true;
};
canvas.onmousemove = function (e) {
        e.preventDefault();
        loc = windowToCanvas(e.clientX, e.clientY);
    if(startwin){
        if(loc.x >= 40 && loc.x <= 120 && loc.y >= 30 && loc.y <= 110 ){
            words = '🚩开始/暂停。';
        }
        else if(loc.x >= 140 && loc.x <= 220 && loc.y >= 30 && loc.y <= 110){
            words = '🎧静音/非静音（背景音乐）。';
        }
        else if(loc.x >= 240 && loc.x <= 320 && loc.y >= 30 && loc.y <= 110){
            words = '🔊静音/非静音（音效）。';
        }
        else if(loc.x >= 340 && loc.x <= 420 && loc.y >= 30 && loc.y <= 110){
            words = '🚀刷新飞行物位置。';
        }
        else if(loc.x >= 600 && loc.x <= 680 && loc.y >= 30 && loc.y <= 110){
            words = '⏱试玩模式/关卡模式。';
        }
        else if(loc.x >= 800 && loc.x <= 880 && loc.y >= 30 && loc.y <= 110){
            words = '💰金币，失败后支付一定金额可继续关卡。';
        }
        else if(loc.x >= 1000 && loc.x <= 1080 && loc.y >= 30 && loc.y <= 110){
            words = '👛盾币，通关的条件，可用6个盾币兑换1金币（点击）。';
        }
        else if(loc.x >= 1080 && loc.x <= 1160 && loc.y >= 700 && loc.y <= 780){
            words = '🎨背景切换，每三关也会自动切换。';
        }
        else if(loc.x >= 960 && loc.x <= 1080 && loc.y >= 550 && loc.y <= 753&&!dragging){
            if(flyer.left>600)words = '🐼不停颤抖的nonopanda,击中目标受到惊吓加速颤抖。';
            else words = '⭕点击它可以打开/关闭 对话窗口的操作指南与提示';
        }
        else if(loc.x >= 660 && loc.x <= 760 && loc.y >= 700 && loc.y <= 800&&!dragging){
            words = '😡怒鸟红red💢,比石子等更容易击中目标。';
        }
        else if(loc.x >= 720 && loc.x <= 820 && loc.y >= 700 && loc.y <= 800&&!dragging){
            words = '🌚炸弹黑Bomb💣,比石子等更容易击中目标。';
        }
        else if(loc.x >= 440 && loc.x <= 470 && loc.y >= 740 && loc.y <=770&&!dragging){
            words = '🌑普通石子。';   
        }
        else if(loc.x >= 480 && loc.x <= 470+40 && loc.y >= 740 && loc.y <=770&&!dragging){
            words = '💎钻石。';
        }
        else if(loc.x >= 520 && loc.x <= 470+80 && loc.y >= 740 && loc.y <=770&&!dragging){
            words = '💖红心。';
        }
        else if(loc.x >= 345 && loc.x <= 420 && loc.y >= 700 && loc.y <=770&&!dragging){
            words = '🎡触碰石子钻石红心或者拉动弹弓时，它才会动起来。';
        }
        else if(dragging){
            if(start){
            if(loc.x >= 0 && loc.x <= 1200 && loc.y >= 675 && loc.y <=880) words = '射速与拉动距离有关，石子射出屏幕后才能射出另一颗。';
            else words = '❌请在固定区域内进行射击。';            }
            else words = '❌请先点击开始，否则无法射击。'
        }
        else if(loc.x >= 520 && loc.x <= 665 && loc.y >= 640 && !dragging) 
            words= '🏹点击弹弓皮筋中心区域开始射击。';
        else if(loc.x >= train_loc_x-500 && loc.x <= train_loc_x && loc.y >= 635 && loc.y <=675&&!dragging){
            words = '🚅行进的高铁，关闭背景音后可以听到行进的呼啸声。';
        }
        else if(loc.x >= flyer.left+75 && loc.x <= flyer.left+180 && loc.y >= flyer.top+30 && loc.y <=flyer.top+110){
            switch(Flyer_num){
                case 1:words = '乘坐飞碟的👽，四处巡视，伺机破坏地球🌍。';break;
                case 2:words = '乘坐飞机的👽，四处巡视，伺机破坏地球🌍。';break;
                case 3:words = '乘坐热气球的👽，四处巡视，伺机破坏地球🌍。';break;
            }
        }
        else if(loc.x >= 80 && loc.x <=430 && loc.y >= 200-50 && loc.y <= 280-50){
            words = '🎯这是全局命中率，显而易见！';
        }
        else if(loc.x >= 780 && loc.x <=1180 && loc.y >=195-50  && loc.y <= 275-50){
            words = '🎯这是关卡命中率，显而易见！';
        }
        else if(loc.x >= 520 && loc.x <= 720 && loc.y >= 135 && loc.y <= 210){
            if(clock) words = '👓试玩模式，盾币在切换为关卡模式后自动兑换为金币。';
            else {
                if(loc.x >= 520 && loc.x <= 720 && loc.y >= 135 && loc.y <= 210){        
                }
            }
            }
        else if(loc.x >= 325 && loc.x <= 479 && loc.y >= 327 && loc.y <= 416 && start == false && clock == -1){
            words = '💍点击支付，金币不足则无法支付。';
        }
        else if(loc.x >= 376 && loc.x <= 595 && loc.y >= 450 && loc.y <= 524 && start == false && clock == -1){
            words = '💫点击重新开始。';
        }
        else if(loc.x >= 0 && loc.x <= 50 && loc.y >= 820 && loc.y <=860){  
            words = '📲关闭/开启 提示。';
        }
        else
            words = '👽飞行物速度随着击中个数不断增加,给射击增加了难度。';
        } 
};
canvas.onmouseup = function (e) {
//    restoreDrawingSurface();
    e.preventDefault(); // prevent selections
    loc = windowToCanvas(e.clientX, e.clientY);    if(startwin){  
    if(loc.y > 650 && !Islaunch && start && dragging){
        if(Stone_num == 4)birdfly_wav.play();
        else if(Stone_num == 5)bird2fly_wav.play();
        else stonefly_wav.play();
        Islaunch = 1;
        hit_denominator++;
        if(Isclock)hit_denominator_stage++;
        var k = Math.sqrt((loc.x-600)*(loc.x-600)+(loc.y-650)*(loc.y-650));
        if(k>250)k=250;
        launchBall_v  = 200+k*8;
        launchBall_x = loc.x;
        launchBall_y = loc.y;
        if(Stone_num==4 || Stone_num == 5){launchBall_x-=15;launchBall_y-=15;}
        sin = Math.abs((loc.y-650)/Z(loc.x, loc.y));
        cos = Math.abs((loc.x-600)/Z(loc.x, loc.y));
        stone_w = stone.width;
        stone_h = stone.height;
        if(loc.x>600)launchball_direction = -1;
        else if(loc.x <600)launchball_direction = 1;
        else launchball_direction = 0;
    }
    else if(loc.x >= 40 && loc.x <= 120 && loc.y >= 30 && loc.y <= 110 ){
        button_wav.play();
        if(!start ){
            buttonImage = start_png;
            
        }
        else{
            buttonImage = pause_png;
        }
    }
    else if(loc.x >= 140 && loc.x <= 220 && loc.y >= 30 && loc.y <= 110){
    button_wav.play();
        if(!Isbgm){
            buttonBGM = bgm_png3;
        }
        else{
            buttonBGM = bgm_png;
        }
    } 
    else if(loc.x >= 240 && loc.x <= 320 && loc.y >= 30 && loc.y <= 110){
    
        if(!Issound){
            buttonSound = sound_png3;
        }
        else{
            button_wav.volume = 1;
            button_wav.play();
            buttonSound = sound_png;
        }
    }
    else if(loc.x >= 340 && loc.x <= 420 && loc.y >= 30 && loc.y <= 110){
        button_wav.play();
        buttonRefresh = refresh_png;
    } 
    else if(loc.x >= 600 && loc.x <= 680 && loc.y >= 30 && loc.y <= 110){
    button_wav.play();
        if(!Isclock){
            buttonClock = clock_png;
        }
        else{
            buttonClock = clock_png3;
            times = 0;
            flyer.velocityX = 200;
            gold += Math.floor(score/scoreTogold);
            score = 0;
        }
    } 
    else if(loc.x >= 1000 && loc.x <= 1080 && loc.y >= 30 && loc.y <= 110){
        scoreclick_wav.play();
        scoreButton = score_png;
        if(score >= scoreTogold){
            score -= scoreTogold;
            gold++;
        }
    }
    else if(loc.x >= 800 && loc.x <= 880 && loc.y >= 30 && loc.y <= 110){
//        goldclick_wav.play();
        goldButton = gold_png;
//        gold = 0;
    }
     else if(loc.x >= 1080 && loc.x <= 1160 && loc.y >= 700 && loc.y <= 780){
        background_change_wav.play();
        buttonChangeBackground = background_Change_png;
    }
    else if(loc.x >= 325 && loc.x <= 479 && loc.y >= 327 && loc.y <= 416 && start == false && clock == -1){
        if( gold >= Math.floor(stage/10)+1 ){
            gold -= Math.floor(stage/10)+1;
            start = true;
            clock = stage_clock;
        }
        pay = pay_png1;
    }
    else if(loc.x >= 376 && loc.x <= 595 && loc.y >= 450 && loc.y <= 524 && start == false && clock == -1){
        restart = restart_png1;
        start = true;
        score = 0;//分数
        stage_score = 3;
        stage_clock = 10;
        gold += Math.floor(stage/10)+1;
        stage =1;
        clock = 10;
        Islaunch = 0;
        time = 10;
        flyer.velocityX = 200;
        hit_denominator_stage=0,hit_numerator_stage=0, hitrate_stage=0;
    }
    else if(loc.x >= 0 && loc.x <= 50 && loc.y >= 820 && loc.y <=860){  
        if(if_has_tips)if_has_tips = false;   
        else if_has_tips = true;
    }    
    }
    else{
        if(loc.x >= 620 && loc.x <= 830 && loc.y >= 530 && loc.y <= 620){
            button_wav.play();
            startwin_start = startwin_start1_png;
            startwin = true;
        }
    }
    dragging = Isclick = false;
    
};
// ..................初始化...................
loc = windowToCanvas(0, 0);
flyer.top = -300;
flyer.velocityX = 200;
lastTime =  new Date;
BG = Math.floor(Math.random()*5);
direction = Math.round(Math.random())*(-2)+1;
if(direction == -1)flyer.left = -210;
else flyer.left = canvas.width;
flyer_radom = 62+Math.random()*400;
animate();