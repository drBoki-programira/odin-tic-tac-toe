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
    let roundEnded = false
    let roundMessage = null

    const rng = (range) => Math.floor(Math.random() * range)

    const generateMessage = function(key) {
        const winner = firstPlayer.getScore() > secondPlayer.getScore() ? firstPlayer : secondPlayer
        const messages = {
            "start": [
                `A new game begins. Let's see what you got ${playerToMove.name}`,
            ],
            "move": [
                `Let's see what you got ${playerToMove.name}!`,
                `Oh, snap! ${playerToMove.name} show them how it's done.`,
                `That whas a sick move! ${playerToMove.name} respond in kind!`,
                `${playerToMove.name}'s turn. We are all eyes.`,
                `Are you gonna take that ${playerToMove.name}? Have no mercy!`,
                `Alright now it's on. ${playerToMove.name} go!`,
                `Hmmm, better make this one count ${playerToMove.name}.`,
            ],
            "tie-r": [
                "It's a tie in this one.",
                "So close, but no one get's a point in this one.",
                "No more moves to make. It's a tie!",
            ],
            "win-r": [
                `${playerToMove.name} has won this round!`,
                `Nice round! ${playerToMove.name} is the winner!`,
                `Daaamn, nice win ${playerToMove.name}`,
            ],
            "new-r": [
                `New round starts. ${playerToMove.name} makes the first move.`,
                `Let's beggin new round. ${playerToMove.name} starts first.`,
            ],
            "rng-m": [
                `You two are TOO good. Have to put in some spice. ${playerToMove.name} continue.`,
                `I got bored, so I made some moves for you. ${playerToMove.name} go next.`,
            ],
            "end-t": [
                "What a game! Those moves were sick. The FUN won this game!",
                "The game ended! The points are split! Congrats to everyone!",
            ],
            "end-w": [
                `That was quite a ride. Congrats to the winner - ${winner.name}!`,
                `Damn those moves were awesome. You win this one ${winner.name}!`,
                `Game over! The winner is ${winner.name}. What a bloodbath!`,
            ],
        }
        return messages[key][rng(messages[key].length)]
    }

    const startMatch = function(p1, p2) {
        firstPlayer = createPlayer(p1, "X")
        secondPlayer = createPlayer(p2, "O")
        roundCounter = 1

        playerToMove = firstPlayer
        infoMessage = generateMessage("start")
        roundMessage =  `Round ${roundCounter}`

        return [infoMessage, roundMessage, firstPlayer, secondPlayer]
    }

    const makeMove = function(pos) {
        const tileValue = gameboard.getState()[pos]

        if (!tileValue) {
            gameboard.updateState(pos, playerToMove.marker)

            if (gameboard.someoneWon()) {
                roundEnded = true
                infoMessage = generateMessage("win-r")
                playerToMove.updateScore()
            }
            else if (gameboard.isFull()) {
                roundEnded = true
                infoMessage = generateMessage("tie-r")
            }
            else {
                if (playerToMove == firstPlayer) playerToMove = secondPlayer
                else playerToMove = firstPlayer

                infoMessage = generateMessage("move")
            }

        return  [roundEnded, infoMessage, firstPlayer, secondPlayer]
        }
    }

    const randomMoves = function() {
        const randomInt = rng(9)
        let randomInt2 = rng(9)

        while (randomInt == randomInt2) randomInt2 = rng(9)
        
        makeMove(randomInt)
        makeMove(randomInt2)

        return generateMessage("rng-m")
    }

    const nextRound = function() {
        const ties = roundCounter - firstPlayer.getScore() - secondPlayer.getScore()
        const higherScore = firstPlayer.getScore() > secondPlayer.getScore() ? firstPlayer.getScore() : secondPlayer.getScore()

        roundEnded = false
        roundCounter += 1
        roundMessage = `Round ${roundCounter}`

        if (roundCounter % 2 == 0) {
            playerToMove = secondPlayer
            secondPlayer.marker = "X"
            firstPlayer.marker = "O"
        } else {
            playerToMove = firstPlayer
            firstPlayer.marker = "X"
            secondPlayer.marker = "O"
        }
        
        if (ties % 2 == 0 && ties - higherScore >= 2) {
            infoMessage = randomMoves()
        } else {
            infoMessage = generateMessage("new-r")
        }

        return [infoMessage, roundMessage, firstPlayer, secondPlayer]
    }

    const endGame = function() {
        roundEnded = false
        roundMessage = "Game Over"

        if (firstPlayer.getScore() == secondPlayer.getScore()) {
            infoMessage = generateMessage("end-t")
        } else {
            infoMessage = generateMessage("end-w")
        }

        return [infoMessage, roundMessage]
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

    const disableButtons = function(bool) {
        nextBtn.disabled = bool
        endBtn.disabled = bool
    }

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

    const displayPlayers = function(player1, player2) {
        const p1name = document.querySelector("#p1>.name")
        const p2name = document.querySelector("#p2>.name")

        p1name.innerHTML = `${player1.name} <div>= ${player1.marker} =</div>`
        p2name.innerHTML = `${player2.name} <div>= ${player2.marker} =</div>`
    }

    const displayScores = function(player1, player2) {
        const p1score = document.querySelector("#p1>.score")
        const p2score = document.querySelector("#p2>.score")

        p1score.innerText = player1.getScore()
        p2score.innerText = player2.getScore()
    }

    const displayRound = function(message) {
        const round = document.querySelector(".round")
        round.innerText = message
    }

    const displayInfo = function(message) {
        const info = document.querySelector(".info")
        info.innerText = message
    }

    const toggleBoard = function(toggleSwitch) {
        if (toggleSwitch) {
            boardDisplay.addEventListener("click", takePlayerInput)
        } else {
            boardDisplay.removeEventListener("click", takePlayerInput)
        }       
    }

    const takePlayerInput = function(event) {
        const idString = event.target.closest(".tile").id
        const position = parseInt(idString.split("-")[1])

        const [roundEnded, infoMessage, player1, player2] = gameControler.makeMove(position)

        if (infoMessage) displayInfo(infoMessage)
        displayTiles()

        if (roundEnded) {
            displayScores(player1, player2)
            disableButtons(false)
            toggleBoard(false)
            gameboard.reset()
        }
    }

    startBtn.addEventListener("click", function() {
        dialog.showModal()
    })

    dialog.addEventListener("close", function() {
        if (dialog.returnValue == "confirm") {
            const data = new FormData(form)
            const names = Object.fromEntries(data)

            const [infoMessage, roundMessage, player1, player2] = gameControler.startMatch(names.player1, names.player2)
            
            displayInfo(infoMessage)
            displayRound(roundMessage)
            displayPlayers(player1, player2)
            displayScores(player1, player2)
            displayTiles()
            toggleBoard(true)
            startBtn.disabled = true
            startBtn.style.disabled = true
        } else {
            dialog.close()
        }
    })

    nextBtn.addEventListener("click", function() {
        const [infoMessage, roundMessage, player1, player2] = gameControler.nextRound()
        displayInfo(infoMessage)
        displayRound(roundMessage)
        displayPlayers(player1, player2)
        toggleBoard(true)
        displayTiles()
        disableButtons(true)
    })

    endBtn.addEventListener("click", function() {
        const [infoMessage, roundMessage] = gameControler.endGame()
        displayInfo(infoMessage)
        displayRound(roundMessage)

        startBtn.disabled = false
        disableButtons(true)
    })

    disableButtons(true)
} ()