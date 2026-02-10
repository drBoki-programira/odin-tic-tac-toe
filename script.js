const gameboard = function() {
    const state = [["", "", ""], ["", "", ""], ["", "", ""]]

    const getState = () => state

    const updateState = function(position, marker) {
        const [row, column] = position.split("-")
        let rowNumber = 0  // row == "top"
        let columnNumber = 0  // column == "left"
        if (row == "mid") rowNumber = 1
        else if (row == "bot") rowNumber = 2
        if (column == "mid") columnNumber = 1
        else if (column == "right") columnNumber = 2

        state[rowNumber][columnNumber] = marker
    }

    const isFull = function() {
        const allRows = state.map((row) => row.every(Boolean))
        return allRows.every(Boolean)
    }

    const someoneWon = function() {
        return  (state[0][0] && state[0][0] === state[0][1] && state[0][1] === state[0][2]) ||
                (state[1][0] && state[1][0] === state[1][1] && state[1][1] === state[1][2]) ||
                (state[2][0] && state[2][0] === state[2][1] && state[2][1] === state[2][2]) ||
                (state[0][0] && state[0][0] === state[1][0] && state[1][0] === state[2][0]) ||
                (state[0][1] && state[0][1] === state[1][1] && state[1][1] === state[2][1]) ||
                (state[0][2] && state[0][2] === state[1][2] && state[1][2] === state[2][2]) ||
                (state[0][0] && state[0][0] === state[1][1] && state[1][1] === state[2][2]) ||
                (state[2][0] && state[2][0] === state[1][1] && state[1][1] === state[0][2])    
    }

    const reset = function() {
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                state[i][j] = ""
            }
        }
    }

    return { getState, updateState, isFull, someoneWon, reset }
}()

const createPlayer = function(name, marker) {
    let score = 0
    
    const updateScore = () => score++
    const getScore = () => score

    return { name, marker, updateScore, getScore }
}

const player1 = createPlayer("Bobi", "X")
const player2 = createPlayer("Gagic", "O")

const gameControler = function(board, p1, p2) {
    let playerToMove = p1

    const makeMove = function(pos) {
        board.updateState(pos, playerToMove.marker)
        let outcome = ""

        if (board.someoneWon()) {
            outcome = `${playerToMove.name} has won!`
            playerToMove.updateScore()
        }
        else if (board.isFull()) {
            outcome = "It's a tie."
        }
        else {
            if (playerToMove == p1) playerToMove = p2
            else playerToMove = p1
            outcome = `${playerToMove.name}'s move:`
        }

        return outcome
    }

    return { makeMove }
} (gameboard, player1, player2)

console.log(`${player1.name}'s move:`)

console.log(gameControler.makeMove("top-mid"))
console.log(gameControler.makeMove("bot-mid"))
console.log(gameControler.makeMove("top-left"))
console.log(gameControler.makeMove("bot-left"))
console.log(gameControler.makeMove("mid-left"))
console.log(gameControler.makeMove("mid-mid"))
console.log(gameControler.makeMove("bot-right"))
console.log(gameControler.makeMove("top-right"))
console.log(gameControler.makeMove("mid-right"))

gameboard.reset()
console.log(gameboard.getState())