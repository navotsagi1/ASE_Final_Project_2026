import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

import {
    createAnswerOption,
    createQuestion,
    getQuestions,
    deleteQuestion,
} from "../api/questionApi.js";


function AssessmentPage() {
    const { assessmentId } = useParams();
    const { currentUser } = useAuth();
    const navigate = useNavigate();

    const [questions, setQuestions] = useState([]);
    const [message, setMessage] = useState("");

    const [questionText, setQuestionText] = useState("");
    const [questionType, setQuestionType] =
        useState("multiple_choice");
    const [points, setPoints] = useState(1);


    useEffect(() => {
        async function loadQuestions() {
            try {
                const data = await getQuestions(assessmentId);
                setQuestions(data);
            } catch (error) {
                setMessage(error.message);
            }
        }

        loadQuestions();
    }, [assessmentId]);


    async function handleCreateQuestion(event) {
        event.preventDefault();

        if (!questionText.trim()) {
            setMessage("Question text is required.");
            return;
        }

        try {
            setMessage("");

            const question = await createQuestion(
                assessmentId,
                {
                    text: questionText.trim(),
                    question_type: questionType,
                    points: Number(points),
                    position: questions.length + 1,
                }
            );

            setQuestions((currentQuestions) => [
                ...currentQuestions,
                question,
            ]);

            setQuestionText("");
            setQuestionType("multiple_choice");
            setPoints(1);

            setMessage("Question created successfully.");
        } catch (error) {
            setMessage(error.message);
        }
    }


    async function handleAddOption(
        questionId,
        text,
        isCorrect
    ) {
        if (!text.trim()) {
            setMessage("Option text is required.");
            return;
        }

        const question = questions.find(
            (item) => item.id === questionId
        );

        try {
            const option = await createAnswerOption(
                questionId,
                {
                    text: text.trim(),
                    is_correct: isCorrect,
                    position: question.options.length + 1,
                }
            );

            setQuestions((currentQuestions) =>
                currentQuestions.map((item) =>
                    item.id === questionId
                        ? {
                              ...item,
                              options: [
                                  ...item.options,
                                  option,
                              ],
                          }
                        : item
                )
            );

            setMessage("Answer option added.");
        } catch (error) {
            setMessage(error.message);
        }
    }


    async function handleDeleteQuestion(questionId) {
        try {
            setMessage("");

            await deleteQuestion(questionId);

            setQuestions((currentQuestions) =>
                currentQuestions.filter(
                    (question) =>
                        question.id !== questionId
                )
            );

            setMessage(
                "Question deleted successfully."
            );
        } catch (error) {
            setMessage(error.message);
        }
    }


    if (!currentUser) {
        return <p>Loading...</p>;
    }


    return (
        <main>
            <header>
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                >
                    Back
                </button>

                <h1>Assessment</h1>
            </header>


            {currentUser.role === "teacher" && (
                <section>
                    <h2>Add Question</h2>

                    <form onSubmit={handleCreateQuestion}>
                        <div>
                            <label htmlFor="question-text">
                                Question
                            </label>

                            <textarea
                                id="question-text"
                                value={questionText}
                                onChange={(event) =>
                                    setQuestionText(
                                        event.target.value
                                    )
                                }
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="question-type">
                                Type
                            </label>

                            <select
                                id="question-type"
                                value={questionType}
                                onChange={(event) =>
                                    setQuestionType(
                                        event.target.value
                                    )
                                }
                            >
                                <option value="multiple_choice">
                                    Multiple choice
                                </option>

                                <option value="short_answer">
                                    Short answer
                                </option>
                            </select>
                        </div>

                        <div>
                            <label htmlFor="question-points">
                                Points
                            </label>

                            <input
                                id="question-points"
                                type="number"
                                min="1"
                                value={points}
                                onChange={(event) =>
                                    setPoints(
                                        event.target.value
                                    )
                                }
                                required
                            />
                        </div>

                        <button type="submit">
                            Add question
                        </button>
                    </form>
                </section>
            )}


            <section>
                <h2>Questions</h2>

                {questions.length === 0 ? (
                    <p>No questions yet.</p>
                ) : (
                    questions.map((question) => (
                        <QuestionCard
                            key={question.id}
                            question={question}
                            isTeacher={
                                currentUser.role === "teacher"
                            }
                            onAddOption={handleAddOption}
                            onDeleteQuestion={
                                handleDeleteQuestion
                            }
                        />
                    ))
                )}
            </section>


            {message && <p>{message}</p>}
        </main>
    );
}


function QuestionCard({
    question,
    isTeacher,
    onAddOption,
    onDeleteQuestion,
}) {
    const [optionText, setOptionText] =
        useState("");
    const [isCorrect, setIsCorrect] =
        useState(false);


    async function handleOptionSubmit(event) {
        event.preventDefault();

        await onAddOption(
            question.id,
            optionText,
            isCorrect
        );

        setOptionText("");
        setIsCorrect(false);
    }


    return (
        <article>
            <h3>
                {question.position}. {question.text}
            </h3>

            <p>
                {question.points} point
                {question.points !== 1 ? "s" : ""}
            </p>


            {isTeacher && (
                <button
                    type="button"
                    onClick={() =>
                        onDeleteQuestion(question.id)
                    }
                >
                    Delete question
                </button>
            )}


            {question.question_type ===
                "multiple_choice" && (
                <>
                    <ul>
                        {question.options.map(
                            (option) => (
                                <li key={option.id}>
                                    {option.text}

                                    {isTeacher &&
                                        option.is_correct && (
                                            <strong>
                                                {" "}
                                                (Correct)
                                            </strong>
                                        )}
                                </li>
                            )
                        )}
                    </ul>


                    {isTeacher && (
                        <form
                            onSubmit={
                                handleOptionSubmit
                            }
                        >
                            <input
                                type="text"
                                placeholder="Answer option"
                                value={optionText}
                                onChange={(event) =>
                                    setOptionText(
                                        event.target.value
                                    )
                                }
                                required
                            />

                            <label>
                                <input
                                    type="checkbox"
                                    checked={isCorrect}
                                    onChange={(event) =>
                                        setIsCorrect(
                                            event.target.checked
                                        )
                                    }
                                />

                                Correct answer
                            </label>

                            <button type="submit">
                                Add option
                            </button>
                        </form>
                    )}
                </>
            )}


            {question.question_type ===
                "short_answer" && (
                <p>Short-answer question</p>
            )}
        </article>
    );
}


export default AssessmentPage;