import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

import {
    createAnswerOption,
    createQuestion,
    deleteQuestion,
    getQuestions,
} from "../api/questionApi.js";

import {
    getAssessmentSubmissions,
    getMySubmission,
    submitAssessment,
} from "../api/submissionApi.js";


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

    const [answers, setAnswers] = useState({});
    const [submissionResult, setSubmissionResult] =
        useState(null);

    const [submissions, setSubmissions] = useState([]);


    useEffect(() => {
        async function loadAssessmentData() {
            try {
                setMessage("");

                const questionData =
                    await getQuestions(assessmentId);

                setQuestions(questionData);

                if (currentUser?.role === "student") {
                    const submissionData =
                        await getMySubmission(assessmentId);

                    if (submissionData.submitted) {
                        const savedSubmission =
                            submissionData.submission;

                        const savedAnswers = {};

                        savedSubmission.answers.forEach(
                            (answer) => {
                                savedAnswers[
                                    answer.question_id
                                ] = {
                                    question_id:
                                        answer.question_id,
                                    selected_option_id:
                                        answer.selected_option_id,
                                    text_answer:
                                        answer.text_answer,
                                };
                            }
                        );

                        setAnswers(savedAnswers);
                        setSubmissionResult(
                            savedSubmission
                        );
                    }
                }

                if (currentUser?.role === "teacher") {
                    const submissionData =
                        await getAssessmentSubmissions(
                            assessmentId
                        );

                    setSubmissions(submissionData);
                }
            } catch (error) {
                setMessage(error.message);
            }
        }

        if (currentUser) {
            loadAssessmentData();
        }
    }, [assessmentId, currentUser]);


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

            setMessage(
                "Question created successfully."
            );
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
            setMessage("");

            const option = await createAnswerOption(
                questionId,
                {
                    text: text.trim(),
                    is_correct: isCorrect,
                    position:
                        question.options.length + 1,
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


    function handleMultipleChoiceAnswer(
        questionId,
        optionId
    ) {
        setAnswers((currentAnswers) => ({
            ...currentAnswers,

            [questionId]: {
                question_id: questionId,
                selected_option_id: optionId,
            },
        }));
    }


    function handleShortAnswer(
        questionId,
        text
    ) {
        setAnswers((currentAnswers) => ({
            ...currentAnswers,

            [questionId]: {
                question_id: questionId,
                text_answer: text,
            },
        }));
    }


    async function handleSubmitAssessment(event) {
        event.preventDefault();

        if (Object.keys(answers).length !== questions.length) {
            setMessage(
                "Please answer every question before submitting."
            );
            return;
        }

        try {
            setMessage("");

            const result = await submitAssessment(
                assessmentId,
                Object.values(answers)
            );

            setSubmissionResult(result);

            setMessage(
                "Assessment submitted successfully."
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
                ) : currentUser.role === "student" ? (
                    <form
                        onSubmit={handleSubmitAssessment}
                    >
                        {questions.map((question) => (
                            <StudentQuestion
                                key={question.id}
                                question={question}
                                answer={
                                    answers[question.id]
                                }
                                onMultipleChoice={
                                    handleMultipleChoiceAnswer
                                }
                                onShortAnswer={
                                    handleShortAnswer
                                }
                                disabled={
                                    submissionResult !== null
                                }
                            />
                        ))}

                        {!submissionResult && (
                            <button type="submit">
                                Submit Assessment
                            </button>
                        )}
                    </form>
                ) : (
                    questions.map((question) => (
                        <QuestionCard
                            key={question.id}
                            question={question}
                            onAddOption={handleAddOption}
                            onDeleteQuestion={
                                handleDeleteQuestion
                            }
                        />
                    ))
                )}
            </section>


            {currentUser.role === "student" &&
                submissionResult && (
                    <section>
                        <h2>Submission</h2>

                        <p>
                            Submitted successfully.
                        </p>

                        <p>
                            Score:{" "}
                            {submissionResult.score}
                        </p>

                        <p>
                            Short-answer questions may
                            still require teacher grading.
                        </p>

                        {submissionResult.submitted_at && (
                            <p>
                                Submitted:{" "}
                                {new Date(
                                    submissionResult.submitted_at
                                ).toLocaleString()}
                            </p>
                        )}
                    </section>
                )}


            {currentUser.role === "teacher" && (
                <section>
                    <h2>Submissions</h2>

                    {submissions.length === 0 ? (
                        <p>No submissions yet.</p>
                    ) : (
                        <table>
                            <thead>
                                <tr>
                                    <th>Student</th>
                                    <th>Email</th>
                                    <th>Score</th>
                                    <th>Submitted</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {submissions.map(
                                    (submission) => (
                                        <tr
                                            key={
                                                submission.id
                                            }
                                        >
                                            <td>
                                                {
                                                    submission
                                                        .student
                                                        .full_name
                                                }
                                            </td>

                                            <td>
                                                {
                                                    submission
                                                        .student
                                                        .email
                                                }
                                            </td>

                                            <td>
                                                {
                                                    submission.score
                                                }
                                            </td>

                                            <td>
                                                {submission
                                                    .submitted_at
                                                    ? new Date(
                                                          submission.submitted_at
                                                      ).toLocaleString()
                                                    : "—"}
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        navigate(
                                                            `/submissions/${submission.id}`
                                                        )
                                                    }
                                                >
                                                    Open
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </table>
                    )}
                </section>
            )}


            {message && <p>{message}</p>}
        </main>
    );
}


function StudentQuestion({
    question,
    answer,
    onMultipleChoice,
    onShortAnswer,
    disabled,
}) {
    return (
        <article>
            <h3>
                {question.position}. {question.text}
            </h3>

            <p>
                {question.points} point
                {question.points !== 1 ? "s" : ""}
            </p>


            {question.question_type ===
                "multiple_choice" && (
                <div>
                    {question.options.map((option) => (
                        <label key={option.id}>
                            <input
                                type="radio"
                                name={`question-${question.id}`}
                                value={option.id}
                                checked={
                                    answer?.selected_option_id ===
                                    option.id
                                }
                                onChange={() =>
                                    onMultipleChoice(
                                        question.id,
                                        option.id
                                    )
                                }
                                disabled={disabled}
                            />

                            {option.text}
                        </label>
                    ))}
                </div>
            )}


            {question.question_type ===
                "short_answer" && (
                <textarea
                    value={
                        answer?.text_answer || ""
                    }
                    onChange={(event) =>
                        onShortAnswer(
                            question.id,
                            event.target.value
                        )
                    }
                    disabled={disabled}
                    placeholder="Enter your answer"
                />
            )}
        </article>
    );
}


function QuestionCard({
    question,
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

            <button
                type="button"
                onClick={() =>
                    onDeleteQuestion(question.id)
                }
            >
                Delete question
            </button>


            {question.question_type ===
                "multiple_choice" && (
                <>
                    <ul>
                        {question.options.map(
                            (option) => (
                                <li key={option.id}>
                                    {option.text}

                                    {option.is_correct && (
                                        <strong>
                                            {" "}
                                            (Correct)
                                        </strong>
                                    )}
                                </li>
                            )
                        )}
                    </ul>

                    <form
                        onSubmit={handleOptionSubmit}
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