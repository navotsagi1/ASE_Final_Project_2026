import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    getSubmission,
    gradeSubmission,
} from "../api/submissionApi.js";


function SubmissionPage() {
    const { submissionId } = useParams();
    const navigate = useNavigate();

    const [submission, setSubmission] = useState(null);
    const [grades, setGrades] = useState({});
    const [message, setMessage] = useState("");


    useEffect(() => {
        async function loadSubmission() {
            try {
                const data = await getSubmission(
                    submissionId
                );

                setSubmission(data);

                const initialGrades = {};

                data.answers.forEach((answer) => {
                    if (
                        answer.question_type ===
                        "short_answer"
                    ) {
                        initialGrades[answer.id] =
                            answer.awarded_points ?? "";
                    }
                });

                setGrades(initialGrades);
            } catch (error) {
                setMessage(error.message);
            }
        }

        loadSubmission();
    }, [submissionId]);


    function handleGradeChange(answerId, value) {
        setGrades((currentGrades) => ({
            ...currentGrades,
            [answerId]: value,
        }));
    }


    async function handleSaveGrades(event) {
        event.preventDefault();

        try {
            setMessage("");

            const gradeData = Object.entries(
                grades
            ).map(([answerId, awardedPoints]) => ({
                answer_id: Number(answerId),
                awarded_points: Number(awardedPoints),
            }));

            const result = await gradeSubmission(
                submissionId,
                gradeData
            );

            setSubmission((currentSubmission) => ({
                ...currentSubmission,
                score: result.score,
            }));

            setMessage(
                "Grades saved successfully."
            );
        } catch (error) {
            setMessage(error.message);
        }
    }


    if (!submission) {
        return (
            <main>
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                >
                    Back
                </button>

                {message ? (
                    <p>{message}</p>
                ) : (
                    <p>Loading...</p>
                )}
            </main>
        );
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

                <h1>Submission</h1>

                <p>
                    Student:{" "}
                    {submission.student.full_name}
                </p>

                <p>
                    Email: {submission.student.email}
                </p>

                <p>
                    Current score: {submission.score}
                </p>
            </header>


            <form onSubmit={handleSaveGrades}>
                {submission.answers.map((answer) => (
                    <article key={answer.id}>
                        <h3>
                            {answer.question_text}
                        </h3>

                        <p>
                            Maximum points:{" "}
                            {answer.max_points}
                        </p>


                        {answer.question_type ===
                            "multiple_choice" && (
                            <>
                                <p>
                                    Selected answer:{" "}
                                    {
                                        answer.selected_option_text
                                    }
                                </p>

                                <p>
                                    Awarded points:{" "}
                                    {
                                        answer.awarded_points
                                    }
                                </p>
                            </>
                        )}


                        {answer.question_type ===
                            "short_answer" && (
                            <>
                                <p>
                                    Student answer:
                                </p>

                                <p>
                                    {answer.text_answer}
                                </p>

                                <label>
                                    Awarded points

                                    <input
                                        type="number"
                                        min="0"
                                        max={
                                            answer.max_points
                                        }
                                        value={
                                            grades[
                                                answer.id
                                            ] ?? ""
                                        }
                                        onChange={(event) =>
                                            handleGradeChange(
                                                answer.id,
                                                event.target.value
                                            )
                                        }
                                        required
                                    />
                                </label>
                            </>
                        )}
                    </article>
                ))}

                <button type="submit">
                    Save Grades
                </button>
            </form>


            {message && <p>{message}</p>}
        </main>
    );
}


export default SubmissionPage;