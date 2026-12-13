//board
let tileSize = 32;
let rows = 20;
let columns = 16;

let board;
let boardWidth = tileSize * columns; // 32 * 16
let boardHeight = tileSize * rows; // 32 * 20
let context;

//ship
let shipWidth = tileSize * 2;
let shipHeight = tileSize;
let shipX = tileSize * columns / 2 - tileSize;
let shipY = tileSize * rows - tileSize * 2;

let ship = {
    x : shipX,
    y : shipY,
    width : shipWidth,
    height : shipHeight
}

let shipImg;

let shipNormalImg;
let shipLeftImg;
let shipRightImg;

let shipVelocityX = tileSize; //ship moving speed

//aliens
let alienArray = [];
let aliensWidth = tileSize*2;
let aliensHeight = tileSize;
let alienX = tileSize;
let alienY = tileSize;
let alienImg;
let alien2Img;

let alienRows = 2;
let alienColumns = 3;
let alienCount = 0; //number of aliens of defeat
let alienVelocityX = 1; //alien moving speed

//bullets
let bulletArray = [];
let bulletVelocityY = -10; //bullet moving speed

//sounds
let shootSound;
let fallSound;

let score = 0;
let gameOver = false;

window.onload = function () {
    board = document.getElementById("board");
    board.width = boardWidth;
    board.height = boardHeight;
    context = board.getContext("2d"); //used for drawing on the board

    //draw initial ship
    /*
    context.fillStyle = "green";
    context.fillRect(ship.x, ship.y, ship.width, ship.height);
    */

    //load images
    shipImg = new Image();
    shipImg.src = "./ship.png";
    shipImg.onload = function() {
        context.drawImage(shipImg, ship.x, ship.y, ship.width, ship.height);
    }
    shipNormalImg = shipImg;

    shipLeftImg = new Image();
    shipLeftImg.src = "./ship-left.png";

    shipRightImg = new Image();
    shipRightImg.src = "./ship-right.png";
    

    alienImg = new Image();
    alienImg.src = "./alien1.png";

    alien2Img = new Image();
    alien2Img.src = "./alien2.png";
    createAliens();

    shootSound = new Audio("./shoot.wav");
    fallSound = new Audio("./fall.wav");

    requestAnimationFrame(update);
    document.addEventListener("keydown", moveShip);
    document.addEventListener("keydown", shoot);
    document.addEventListener("keyup", stopShip);
}

function update() {
    requestAnimationFrame(update);

    if (gameOver) {
        return;
    }

    context.clearRect(0, 0, board.width, board.height);

    //ship
    context.drawImage(shipImg, ship.x, ship.y, ship.width, ship.height)

    //alien
    for (let i = 0; i < alienArray.length; i++) {
        let alien = alienArray[i];
        if (alien.alive) {
            alien.x += alienVelocityX;

            //if alien touches the borders
            if (alien.x + alien.width >= board.width || alien.x <= 0) {
                alienVelocityX *= -1;
                alien.x += alienVelocityX*2;

                //move all aliens up by one row
                for (let j = 0; j < alienArray.length; j++) {
                    alienArray[j].y += aliensHeight;
                }
            } 
            context.drawImage(alien.img, alien.x, alien.y, alien.width, alien.height);
        
        
        
            if (alien.y >= ship.y) {
                if (!gameOver) {
                    fallSound.currentTime = 0;
                    fallSound.play();
                }
                gameOver = true;
            }
        }
    }

    //bullets
    for (let i = 0; i < bulletArray.length; i++) {
        let bullet = bulletArray[i];
        bullet.y += bulletVelocityY;
        context.fillStyle="White";
        context.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);

        // bullet collision with aliens
        for (let j = 0; j < alienArray.length; j++) {
            let alien = alienArray[j];
            if (!bullet.used && alien.alive && detectCollision(bullet, alien)) {
                bullet.used = true;
                alien.health--;
                if (alien.health==0) {
                    alien.alive = false;
                    alienCount--;
                    score +=100;
                }
            }
        }
    }

    //clear bullets
    while (bulletArray.length > 0 && (bulletArray[0].used || bulletArray[0].y < 0)) {
        bulletArray.shift(); //remove the firs element of the array
    }

    //next level
    if (alienCount ==0) {
        //increase the number of aliens in the columns and rows by 1
        alienColumns = Math.min(alienColumns + 1, columns/2 -2); //cap at 16/2 -2 = 6
        alienRows = Math.min(alienRows + 1, rows-4); //cap at 16-4 = 12
        alienVelocityX += 0.2; //increase the alin movement speed
        alienArray = [];
        bulletArray = [];
        createAliens();
    }

    //score
    context.fillStyle="white";
    context.font="16px courier";
    context.fillText(score, 5, 20);

    if (gameOver) {
        context.fillText("Game Over: Press 'R' to Restart", boardWidth/7, boardHeight/2);
    }

}

function moveShip(e) {
    if (gameOver) {
        if (e.code == "KeyR") {
            //reset
            ship.x = ship.X;
            shipImg = shipNormalImg;
            alienArray = [];
            bulletArray = [];
            alienColumns = 3;
            alienRows = 2;
            alienVelocityX = 1;
            score = 0;
            gameOver = false;
            createAliens();
        }
        return;
    }

    if (e.code == "ArrowLeft" && ship.x - shipVelocityX >= 0) {
        ship.x -= shipVelocityX; //move left one tile
        shipImg = shipLeftImg;
    }
    else if (e.code == "ArrowRight" && ship.x + shipVelocityX + ship.width <= board.width) {
        ship.x += shipVelocityX; //move right one tile
        shipImg = shipRightImg;
    }
}

function stopShip(e) {
    if (e.code =="ArrowLeft" || e.code == "ArrowRight") {
        shipImg = shipNormalImg;
    }
}


function createAliens() {
    for (let c = 0; c < alienColumns; c++) {
        for (let r = 0; r < alienRows; r++) {
            let isStrong = Math.random() < 0.3; //30% chance of the stronge aliens
            let alien = {
                img : isStrong ? alien2Img : alienImg,
                x : alienX + c*aliensWidth,
                y : alienY + r*aliensHeight,
                width : aliensWidth,
                height : aliensHeight,
                alive : true,
                health : isStrong ? 2 : 1
            }

            alienArray.push(alien);
        }
    }
    alienCount = alienArray.length;

}

function shoot(e) {
    if (gameOver) {
        return;
    }

    if (e.code == "Space"){
        //shoot
        let bullet = {
            x : ship.x +shipWidth*15/32,
            y : ship.y,
            width : tileSize/8,
            height : tileSize/2,
            used : false
        }
        bulletArray.push(bullet);
        shootSound.currentTime = 0;
        shootSound.play();
    }
}

function detectCollision(a, b) {
    return a.x < b.x + b.width && //a's top left corner doesn't reach b's top right corner
           a.x + a.width > b.x && //a's top right corner passes b's top left corner
           a.y < b.y + b.height && //a's top right corner passes b's top left corner
           a.y + a.height > b.y;  //a's top right corner passes b's top left corner

}