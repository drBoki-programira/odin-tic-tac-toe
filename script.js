const gameboard = function() {
    const state = ["", "", "", "", "", "", "", "", ""]

    const getState = () => state

    const updateState = function(position, marker) {
        state[position] = marker
    }

    const isFull = function() {
        return state.every(Boolean)
    }

    const someoneWon = function() {
        return  (state[0] && state[0] === state[1] && state[1] === state[2]) ||
                (state[3] && state[3] === state[4] && state[4] === state[5]) ||
                (state[6] && state[6] === state[7] && state[7] === state[8]) ||
                (state[0] && state[0] === state[3] && state[3] === state[6]) ||
                (state[1] && state[1] === state[4] && state[4] === state[7]) ||
                (state[2] && state[2] === state[5] && state[5] === state[8]) ||
                (state[0] && state[0] === state[4] && state[4] === state[8]) ||
                (state[2] && state[2] === state[4] && state[4] === state[6])    
    }

    const reset = function() {
        for (let i = 0; i < 9; i++) {
            state[i] = ""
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

const gameControler = function() {
    let playerToMove = null
    let firstPlayer = null
    let secondPlayer = null
    let infoMessage = ""
    const infoSelector = ".info"

    const startMatch = function(p1, p2) {
        firstPlayer = p1
        secondPlayer = p2

        playerToMove = firstPlayer
        infoMessage = `Match begins. ${playerToMove.name}'s move:`

        displayControler.updateVisual(infoSelector, infoMessage)
        displayControler.updateVisual("#X>.name", firstPlayer.name)
        displayControler.updateVisual("#O>.name", secondPlayer.name)
        displayControler.displayTiles()
        displayControler.toggleBoard(true)
    }

    const makeMove = function(pos) {
        let marker = playerToMove.marker
        const tileValue = gameboard.getState()[pos]

        if (!tileValue) {
            gameboard.updateState(pos, marker)
            displayControler.displayTiles()

            if (gameboard.someoneWon()) {
                infoMessage = `${playerToMove.name} has won!`
                playerToMove.updateScore()
                displayControler.updateVisual(`#${marker}>.score`, playerToMove.getScore())
                displayControler.toggleBoard(false)
                gameboard.reset()
            }
            else if (gameboard.isFull()) {
                infoMessage = "It's a tie."
                displayControler.toggleBoard(false)
                gameboard.reset()
            }
            else {
                if (playerToMove == firstPlayer) playerToMove = secondPlayer
                else playerToMove = firstPlayer
                infoMessage = `${playerToMove.name}'s move:`
            }

            displayControler.updateVisual(infoSelector, infoMessage)
        }
    }

    return { makeMove, startMatch }
} ()

const displayControler = function() {
    const startBtn = document.getElementById("start")
    const nextBtn = document.getElementById("next")
    const dialog = document.querySelector("dialog")
    const form = document.querySelector("form")
    const boardDisplay = document.querySelector(".gameboard")

    const displayTiles = function() {
        boardDisplay.innerHTML = ""

        for (const [index, value] of gameboard.getState().entries()) {
            const tile = document.createElement("button")
            const idPosition = `pos-${index}`

            tile.setAttribute("class", "tile")
            tile.setAttribute("id", idPosition)
            tile.innerText = value

            boardDisplay.appendChild(tile)
        }
    }

    const takePlayerInput = function(event) {
        const idString = event.target.closest(".tile").id
        const position = parseInt(idString.split("-")[1])

        gameControler.makeMove(position)
    }

    const updateVisual = function(selector, message) {
        const element = document.querySelector(selector)
        element.textContent = message
    }

    const toggleBoard = function(toggleSwitch) {
        if (toggleSwitch) {
            boardDisplay.addEventListener("click", takePlayerInput)
        } else {
            boardDisplay.removeEventListener("click", takePlayerInput)
        }       
    }

    startBtn.addEventListener("click", function() {
        dialog.showModal()
    })

    dialog.addEventListener("close", function() {
        if (dialog.returnValue == "confirm") {
            const data = new FormData(form)
            const names = Object.fromEntries(data)
            const player1 = createPlayer(names.player1, "X")
            const player2 = createPlayer(names.player2, "O")
            gameControler.startMatch(player1, player2)
        }
    })

    nextBtn.addEventListener("click", function() {
        displayTiles()
        toggleBoard(true)
    })

    return { displayTiles, updateVisual, toggleBoard }
} ()