const gameboard = function(){
    let board = ["", "", "", "", "", "", "", "", ""]; 
    

    const getBoard = () => {
        return board;
    };

    const setCell = function(index, symbol){
        if(board[index]===""){
            board[index] = symbol;
            console.log(`gameboard.setCell(${index}, "${symbol}") ->`, board.slice());
        };
    };

    const resetBoard = () => {
        board.fill("");
        console.log('gameboard.resetBoard() ->', board.slice());
    };
    return {getBoard, setCell, resetBoard};
    
}();

     
 
 const player = function(name, symbol){
    return {name, symbol};
 };
   
    const gameController = function(){  
        const player1 = player("Player 1", "X");
        const player2 = player("Player 2", "O");

          let gameOver = false;
       
        let currentPlayer = player1;

        const getCurrentPlayer = () => currentPlayer; {
        };
       

        const switchPlayer = () => {
            currentPlayer = currentPlayer === player1 ? player2 : player1;
        };
            
        const winningCombos = [
          [0,1,2], [3,4,5], [6,7,8],
          [0,3,6], [1,4,7], [2,5,8],
          [0,4,8], [2,4,6]
           ];

           const checkWin = () => {
            const board = gameboard.getBoard();
             
            return winningCombos.some(combo => 
                combo.every(index => board[index] === currentPlayer.symbol)
            );
                };

                const checkDraw = () => {
                    const board = gameboard.getBoard();
                    return board.every(cell => cell !== "");
                };

        const playRound = (index) => {
            if (gameOver) return {status: 'game-over'};
            const board = gameboard.getBoard();
            if (board[index] !== "") return {status: 'occupied'};

            gameboard.setCell(index, currentPlayer.symbol);

            if (checkWin()){
                gameOver = true;
                return {status: 'win', player: currentPlayer};
            }

            if (checkDraw()){
                gameOver = true;
                return {status: 'draw'};
            }

            switchPlayer();
            return {status: 'continue', nextPlayer: currentPlayer};
        };

        const reset = () => {
            gameboard.resetBoard();
            currentPlayer = player1;
            gameOver = false;
        };

        return {getCurrentPlayer, switchPlayer, checkWin, checkDraw, playRound, reset};
    }();

    // Display controller: render board, messages, and attach UI handlers
    const displayController = (function(){
        const boardEl = document.getElementById('board');
        const cells = boardEl.querySelectorAll('.cell');
        const messageEl = document.getElementById('message');
        const startBtn = document.getElementById('start-btn');
        const restartBtn = document.getElementById('restart-btn');
        const p1Input = document.getElementById('player1-name');
        const p2Input = document.getElementById('player2-name');

        function render(){
            const b = gameboard.getBoard();
            cells.forEach((cell, i) => {
                cell.textContent = b[i];
            });
        }

        function setMessage(text){
            messageEl.textContent = text;
        }

        function onCellClick(e){
            const index = Number(e.currentTarget.dataset.index);
            const result = gameController.playRound(index);
            render();
            if (result.status === 'win'){
                setMessage(result.player.name + ' wins!');
            } else if (result.status === 'draw'){
                setMessage('Draw');
            } else if (result.status === 'occupied'){
                // do nothing or notify
                // setMessage('Cell already occupied');
            } else if (result.status === 'game-over'){
                // ignore
            } else {
                setMessage(gameController.getCurrentPlayer().name + "'s turn");
            }
        }

        function attach(){
            cells.forEach(cell => {
                cell.addEventListener('click', onCellClick);
            });

            startBtn.addEventListener('click', () => {
                const p1 = p1Input.value.trim() || 'Player 1';
                const p2 = p2Input.value.trim() || 'Player 2';
                // update player names in controller objects if present
                // (controller keeps player objects closed over; we can expose a reset that uses inputs)
                displayController.reset();
                // set message to current player's turn
                setMessage(gameController.getCurrentPlayer().name + "'s turn");
            });

            restartBtn.addEventListener('click', () => {
                displayController.reset();
                setMessage('Game reset. Press Start to begin');
            });
        }

        function reset(){
            gameController.reset();
            render();
        }

        // initialize
        if (boardEl){
            attach();
            render();
        }

        return {render, setMessage, reset};
    })();

    // Expose simple helpers for console testing
    window.playRound = function(index){
        const res = gameController.playRound(index);
        displayController.render();
        return res;
    };

    window.resetGame = function(){
        displayController.reset();
    };