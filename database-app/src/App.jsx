import { useState, useEffect } from 'react';

// Keeping your original Google Web App URL structure
const SHEET_URL = "https://script.google.com/macros/s/AKfycbygjTqk0PCmqDzd0EbbrDi6dY0Ic6ufDT-H_-mdS2okduuXeHHK1t5auoygw0kpQ_CZ/exec";

function App() {
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    fetch(SHEET_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        console.log("API response:", data);
        if (!data.cards) throw new Error("No 'cards' field in response");
        
        // Mapping front -> question, back -> answer
        const formatted = data.cards.map((row, index) => ({
          id: row.id || `question-${index + 1}`,
          question: row.question,
          correctAnswer: row.answer,
        }));
        setQuizQuestions(formatted);
      })
      .catch((err) => {
        console.error("Error fetching quiz data:", err);
      });
  }, []);

  const currentQuestion = quizQuestions[current];

  // Simple validation to check if answers match (case-insensitive and trimmed)
  const isCorrect = 
    currentQuestion && 
    userAnswer.trim().toLowerCase() === currentQuestion.correctAnswer.trim().toLowerCase();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!userAnswer.trim() || isSubmitted) return;

    setIsSubmitted(true);
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    // If we are on the last question, clicking this button restarts the quiz
    if (current === quizQuestions.length - 1) {
      setScore(0); // Reset the score to 0
    }

    setIsSubmitted(false);
    setUserAnswer("");
    setCurrent((prev) => (prev + 1) % quizQuestions.length);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 font-sans text-slate-100">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-8">
        
        {/* Header & Score Tracker */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-extrabold text-indigo-400 tracking-wide">
            Google Sheets Quiz
          </h1>
          {quizQuestions.length > 0 && (
            <span className="bg-indigo-950 text-indigo-300 text-xs font-bold px-3 py-1.5 rounded-full border border-indigo-800">
              Score: {score} / {quizQuestions.length}
            </span>
          )}
        </div>

        {/* Quiz Interface */}
        {currentQuestion ? (
          <div className="space-y-6">
            
            {/* Question Card */}
            <div className="p-6 bg-slate-800/50 rounded-xl border border-slate-700/50 min-h-[120px] flex flex-col justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 mb-2 block">
                Question {current + 1} of {quizQuestions.length}
              </span>
              <p className="text-lg font-medium text-slate-200 flex-grow flex items-center">
                {currentQuestion.question}
              </p>
            </div>

            {/* Answer Input/Reveal Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Your Answer
                </label>
                <input
                  type="text"
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  disabled={isSubmitted}
                  placeholder="Type your answer here..."
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:opacity-60 transition duration-200"
                />
              </div>

              {/* Reveal Section after Submission */}
              {isSubmitted && (
                <div className={`p-4 rounded-xl border animate-fadeIn ${
                  isCorrect 
                    ? 'bg-emerald-950/40 border-emerald-800 text-emerald-200' 
                    : 'bg-rose-950/40 border-rose-800 text-rose-200'
                }`}>
                  <p className="font-bold text-sm uppercase tracking-wide mb-1">
                    {isCorrect ? "🎉 Correct!" : "❌ Incorrect"}
                  </p>
                  <p className="text-sm">
                    <span className="opacity-70">Correct answer:</span> <strong className="underline decoration-wavy">{currentQuestion.correctAnswer}</strong>
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              {!isSubmitted ? (
                <button
                  type="submit"
                  disabled={!userAnswer.trim()}
                  className="w-full bg-indigo-500 hover:bg-indigo-400 text-slate-950 font-bold py-3 px-6 rounded-xl shadow-lg shadow-indigo-500/10 transition duration-200 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none"
                >
                  Submit Answer
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 font-semibold py-3 px-6 rounded-xl transition duration-200 active:scale-[0.98]"
                >
                  {current === quizQuestions.length - 1 ? "Restart Quiz" : "Next Question"}
                </button>
              )}
            </form>

          </div>
        ) : (
          /* Loading State */
          <div className="min-h-[250px] flex items-center justify-center">
            <p className="text-indigo-400 animate-pulse font-medium">Loading Quiz Questions...</p>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;