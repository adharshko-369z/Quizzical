import { useState, } from "react"
import { decode } from "html-entities"
import { clsx } from "clsx"

function App() {
  const[questionBank , setQuestionBank] = useState([])
  const [userAnswers, setUserAnswers] = useState([])
 
  const score = questionBank.filter((item,index)=> item.answer === userAnswers[index]).length

  const isGameOver = userAnswers.length > 0
  
  async function startQuiz(){
    try{
      const response = await fetch('https://opentdb.com/api.php?amount=5&category=9&difficulty=easy&type=multiple')
      const data = await response.json()

      const questionsAndChoices = data.results.map(item=> {
        const multipleChoice =  [...item.incorrect_answers,item.correct_answer]
        
        for(let i = multipleChoice.length - 1 ; i > 0 ; i--){
          const j = Math.floor(Math.random() * (i + 1));
          [multipleChoice[i],multipleChoice[j]] = [multipleChoice[j],multipleChoice[i]] 
        }

          return{
              question : item.question,
              choices : multipleChoice,
              answer : item.correct_answer
            }  
            
        })
        setQuestionBank(questionsAndChoices)

    }catch(error){
      console.log(error)
    }
}

  function renderQuiz(array){
    const quizTemplate = array.map((item,index)=>{
      return (<div className="each-question" key={index}>
                <h2 className="question">{decode(item.question)}</h2>
                <div className="multipleChoice" >
                {item.choices.map(choice =>{
                  
                  const resultHighlights = clsx(
                    "normal",
                    isGameOver && 
                    userAnswers[index] === choice && 
                    userAnswers[index] !== questionBank[index].answer &&
                    "incorrect",
                    isGameOver && 
                    questionBank[index].answer === choice && 
                    "correct",
                  )

                  return(
                    <div key={index+choice}>
                      <input type="radio"
                        id={index+choice}
                        name={index+"choice"}
                        value={choice} 
                        disabled={isGameOver} 
                        required/>
                      <label htmlFor={index+choice}
                        className={clsx(resultHighlights,
                        isGameOver && 
                        questionBank[index].answer !== choice &&
                        'disabled-btn'
                        )}>
                        {decode(choice)}
                      </label>
                    </ div>
                  
                  )
                })}
                </div>
              </div>)
      })
      return quizTemplate
  }

  function getData(formData){
    const getDatas = questionBank.map( (item,index) =>{
        return formData.get(index+"choice")
    })
    
    return setUserAnswers(getDatas)
  }


  function resetGame(){
      return(
        setQuestionBank([]),
        setUserAnswers([])
      )
  }

  
  return (
    <>
     { questionBank.length === 0 && <section className="start-screen">
        <h1>Quizzical</h1>
        <p>Their is 5 Gk questions with 4 choices each and you get instant result</p>
        <button onClick={startQuiz}>Start quiz</button>
     </section> }
     { questionBank.length > 0  && <form action={getData}>
        {renderQuiz(questionBank)}
        {userAnswers.length === 0 && <button className="form-btn" type="submit">Check answers</button>}
     </form> }
     { userAnswers.length > 0 && <section className="result-and-playagain">
        <p>You scored {score}/{questionBank.length} correct answers</p>
        <button onClick={resetGame}>Play again</button>
     </section> }
    </>
  ) 
}

export default App

  