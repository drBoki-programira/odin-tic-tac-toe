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
    let infoMessage = null
    let roundCounter = null

    const rng = (range) => Math.floor(Math.random() * range)

    const startMatch = function(p1, p2) {
        firstPlayer = p1
        secondPlayer = p2
        roundCounter = 1

        playerToMove = firstPlayer
        infoMessage = `A new game begins. Let's see what you got ${playerToMove.name}`

        displayControler.updateVisual(infoMessage)
        displayControler.updateVisual(`Round ${roundCounter}`, "r")
        displayControler.updateVisual(`${firstPlayer.name} (${firstPlayer.marker})`, `${firstPlayer.name}n`)
        displayControler.updateVisual(`${secondPlayer.name} (${secondPlayer.marker})`, `${secondPlayer.name}n`)
        displayControler.displayTiles()
        displayControler.toggleBoard(true)
    }

    const makeMove = function(pos) {
        const marker = playerToMove.marker
        const tileValue = gameboard.getState()[pos]

        if (!tileValue) {
            gameboard.updateState(pos, marker)
            displayControler.displayTiles()

            if (gameboard.someoneWon()) {
                infoMessage = `${playerToMove.name} has won this round!`
                playerToMove.updateScore()
                displayControler.updateVisual(playerToMove.getScore(), `${playerToMove.name}s`)
                displayControler.toggleBoard(false)
                displayControler.toggleButtons()
                gameboard.reset()
            }
            else if (gameboard.isFull()) {
                infoMessage = "It's a tie in this one."
                displayControler.toggleBoard(false)
                displayControler.toggleButtons()
                gameboard.reset()
            }
            else {
                if (playerToMove == firstPlayer) playerToMove = secondPlayer
                else playerToMove = firstPlayer
                const messages = [
                    `Let's see what you got ${playerToMove.name}!`,
                    `Oh, snap! ${playerToMove.name} show them how it's done.`,
                    `That whas a sick move! ${playerToMove.name} respond in kind!`,
                    `${playerToMove.name}'s turn. We are all eyes.`,
                    `Are you gonna take that ${playerToMove.name}? Have no mercy!`,
                    `Alright now it's on. ${playerToMove.name} go!`,
                    `Hmmm, better make this one count ${playerToMove.name}.`,
                ]
                infoMessage = messages[rng(messages.length)]
            }

            displayControler.updateVisual(infoMessage)
        }
    }

    const randomMoves = function() {
        const randomInt = rng(9)
        let randomInt2 = rng(9)

        while (randomInt == randomInt2) randomInt2 = rng(9)
        
        makeMove(randomInt)
        makeMove(randomInt2)
        displayControler.updateVisual(`You two are TOO good. Have to put in some spice. ${playerToMove.name} continue.`)
    }

    const nextRound = function() {
        roundCounter += 1
        const ties = roundCounter - firstPlayer.getScore() - secondPlayer.getScore()

        if (roundCounter % 2 == 0) {
            playerToMove = secondPlayer
            secondPlayer.marker = "X"
            firstPlayer.marker = "O"
        } else {
            playerToMove = firstPlayer
            firstPlayer.marker = "X"
            secondPlayer.marker = "O"
        }

        displayControler.updateVisual(`${firstPlayer.name} (${firstPlayer.marker})`, `${firstPlayer.name}n`)
        displayControler.updateVisual(`${secondPlayer.name} (${secondPlayer.marker})`, `${secondPlayer.name}n`)
        displayControler.toggleBoard(true)
        displayControler.displayTiles()
        displayControler.updateVisual(`Round ${roundCounter}`, "r")
        
        if (ties <= 2) {
            infoMessage = `New round starts. ${playerToMove.name} makes the first move.`
            displayControler.updateVisual(infoMessage)
        } else {
            randomMoves()
        }
    }

    const endGame = function() {
        if (firstPlayer.getScore() == secondPlayer.getScore()) {
            displayControler.updateVisual("What a game! Those moves were sick. The FUN won this game!")
        } else {

            if (firstPlayer.getScore() > secondPlayer.getScore()) {
                var winner = firstPlayer
            } else {var winner = secondPlayer}
            
            const messages = [
                `That was quite a ride. Congrats to the winner - ${winner.name}!`,
                `Damn those moves were awesome. You win this one ${winner.name}!`,
                `Game over! The winner is ${winner.name}. What a bloodbath!`
            ]
            displayControler.updateVisual(messages[rng(messages.length)])
        }
        displayControler.updateVisual("Game Over", "r")
    }

    return { makeMove, startMatch, nextRound, endGame }
} ()

const displayControler = function() {
    const startBtn = document.getElementById("start")
    const nextBtn = document.getElementById("next")
    const endBtn = document.getElementById("end")
    const dialog = document.querySelector("dialog")
    const form = document.querySelector("form")
    const boardDisplay = document.querySelector(".gameboard")
    const info = document.querySelector(".info")
    const round = document.querySelector(".round")
    const [p1, p2] = document.querySelectorAll(".player")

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

    const updateVisual = function(message, key) {
        const p1name = p1.getAttribute("name")
        const p2name = p2.getAttribute("name")

        switch (key) {
            case p1name + "n":
                p1.querySelector(".name").textContent = message
                break;
            case p2name + "n":
                p2.querySelector(".name").textContent = message
                break;
            case p1name + "s":
                p1.querySelector(".score").textContent = message
                break;
            case p2name + "s":
                p2.querySelector(".score").textContent = message
                break;
            case "r":
                round.textContent = message
                break;
            default:
                info.textContent = message
                break;
        }
    }

    const toggleBoard = function(toggleSwitch) {
        if (toggleSwitch) {
            boardDisplay.addEventListener("click", takePlayerInput)
        } else {
            boardDisplay.removeEventListener("click", takePlayerInput)
        }       
    }

    const toggleButtons = function() {
        nextBtn.disabled = false
        endBtn.disabled = false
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

            if (player1.name == player2.name) player2.name += "*"

            p1.setAttribute("name", player1.name)
            p2.setAttribute("name", player2.name)
            gameControler.startMatch(player1, player2)
            startBtn.disabled = true
            startBtn.style.disabled = true
        } else {
            dialog.close()
        }
    })

    nextBtn.addEventListener("click", function() {
        gameControler.nextRound()
        endBtn.disabled = true
        nextBtn.disabled = true
    })

    endBtn.addEventListener("click", function() {
        gameControler.endGame()
        startBtn.disabled = false
        endBtn.disabled = true
        nextBtn.disabled = true
    })

    endBtn.disabled = true
    nextBtn.disabled = true

    return { displayTiles, updateVisual, toggleBoard, toggleButtons }
} ()