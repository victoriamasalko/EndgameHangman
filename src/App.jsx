import React from "react"
import { languages } from "./languages"
import clsx from "clsx"
import { getFarewellText, getRandomWord } from "./utils"
import Confetti from "react-confetti"
import Lottie from "lottie-react"
import PixelSkull from "./assets/pixelSkull.json";
const LottieComponent = Lottie.default || Lottie
export default function AssemblyEndgame() {
  //State values
  const [currentWord, setCurrentWord] = React.useState(() => getRandomWord()) // The word to guess, can be changed to any word
  const [guessedLetters, setGuessedLetters] = React.useState([]) // Array to store guessed letters

  //Derived values
  const wrongGuessesCount = guessedLetters.filter(letter => 
    !currentWord.includes(letter)).length // Count the number of wrong guesses
  const numGuessesLeft = languages.length - wrongGuessesCount
  const isGameLost = wrongGuessesCount >= languages.length

  const isGameWon= currentWord
  .split("")
  .every(letter => guessedLetters.includes(letter)) // Check if all letters in the currentWord have been guessed

  const isGameOver = isGameLost || isGameWon // Check if the game is over (either won or lost)

  const lastGuessedLetter = guessedLetters[guessedLetters.length - 1]
  const isLastGuessIncorrect = lastGuessedLetter && !currentWord.includes(lastGuessedLetter)
    console.log(isLastGuessIncorrect)

  //Static values
  function addGuessedLetter(letter) { // Add a guessed letter to the guessedLetters array
    if (!guessedLetters.includes(letter)) {
      setGuessedLetters(prevGuessedLetters => [...prevGuessedLetters, letter])
      console.log(guessedLetters)
    }
    else { // If the letter has already been guessed, alert the user
      alert("You already guessed that letter!")
    }
  }
  
  const lettersElement = currentWord.split("").map((letter, index) => {
      const isMissingLetter = isGameLost && !guessedLetters.includes(letter)
      const className = clsx({ missing: isMissingLetter})

      return (
        <span key={index} className={className}>
        {guessedLetters.includes(letter) || isGameLost 
        ? letter.toUpperCase() 
        : ""}
      </span>
    ) // Map the currentWord to span elements, showing the letter if it has been guessed or when the game is lost)
  })
     

  const alphabet = "abcdefghijklmnopqrstuvwxyz"
  const keyboardElements = alphabet.split("").map((letter) => {
  const className = clsx("key", { // Use clsx to conditionally apply classes based on guessed letters
        correct: guessedLetters.includes(letter) && currentWord.includes(letter),
        wrong: guessedLetters.includes(letter) && !currentWord.includes(letter)
    });

    return (
        <button
            key={letter}
            className={className}
            disabled={isGameOver}
            aria-disabled={guessedLetters.includes(letter)}
            aria-label ={`Letter ${letter}`}
            onClick={() => addGuessedLetter(letter)}
        >
            {letter.toUpperCase()}
        </button>
    );
  });

  const languageElements = languages.map((lang, index) => { // Map the languages array to span elements
        const styles = {
            backgroundColor: lang.backgroundColor,
            color: lang.color
        }
        const isLanguageLost = index < wrongGuessesCount;
        const className = clsx("chip",isLanguageLost && "lost")
        
        return (
            <span className={className} 
            style={styles}
            key={lang.name}
            >
                {lang.name}
            </span>
        )
    })

    const statusClassName = clsx("status", {
        won: isGameWon,
        lost: isGameLost,
        farewell: !isGameOver && isLastGuessIncorrect
    })

    function renderGameStatus() {
        if (!isGameOver && isLastGuessIncorrect) {
             return (
                <p className="farewell-message">
                    {getFarewellText(languages[wrongGuessesCount - 1].name)}
                </p>
             )
        }

        if (isGameWon) {
            return (
                <>
                    <Confetti/>
                    <h2>You win!</h2>
                    <p>Well done! 🎉</p>
                </>
            )
        } 
        if (isGameLost) {
            return (
                <>
                  <LottieComponent
                      animationData={PixelSkull}
                      loop={true}
                      style={{
                            width: 150,
                            height: 150,
                            margin: "0 auto"}}
                  />
                  <h2>Game over!</h2>
                  <p>You lose! Better start learning Assembly 😭</p>
                </>
            )
        }
        return null
    }

    function restartGame(){
      setCurrentWord(getRandomWord())
      setGuessedLetters([])
    }
        
    return(
        <main>
            <header>
                <h1>Assembly: Endgame</h1>
                <p>Guess the word in under 8 attempts to keep the programming world safe from Assembly!</p>
            </header>
            <section 
              aria-live="polite"
              role="status"
              className={statusClassName}
            >
              {renderGameStatus()}
            </section>
            <section className="languages"> 
              {languageElements}
            </section>
            <p className="guesses-left">
                Attempts Remaining: <strong>{numGuessesLeft}</strong>
            </p>
            <section 
                className="sr-only" 
                aria-live="polite" 
                role="status"
            >
               <p>
                    {currentWord.includes(lastGuessedLetter) ? 
                        `Correct! The letter ${lastGuessedLetter} is in the word.` : 
                        `Sorry, the letter ${lastGuessedLetter} is not in the word.`
                    }
                    You have {numGuessesLeft} {numGuessesLeft === 1 ? "attempt" : "attempts"} left.
                </p>
                <p>Current word: {currentWord.split("").map(letter => 
                guessedLetters.includes(letter) ? letter + "." : "blank.")
                .join(" ")}</p>
            
            </section>
            <section className="word">
              {lettersElement}
            </section>
            <section className="keyboard">
              {keyboardElements}
            </section>
            {isGameOver && <button className="new-game" onClick={restartGame}>New Game</button>}
        </main>
    )
}

