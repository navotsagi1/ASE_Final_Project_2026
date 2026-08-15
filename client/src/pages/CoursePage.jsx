import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";
import {
    createAssessment,
    getAssessments,
} from "../api/assessmentApi.js";


function CoursePage() {
    const { courseId } = useParams();
    const { currentUser } = useAuth();
    const navigate = useNavigate();

    const [assessments, setAssessments] = useState([]);
    const [message, setMessage] = useState("");

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [assessmentType, setAssessmentType] =
        useState("assignment");
    const [maxScore, setMaxScore] = useState(100);


    useEffect(() => {
        async function loadAssessments() {
            try {
                const data = await getAssessments(courseId);
                setAssessments(data);
            } catch (error) {
                setMessage(error.message);
            }
        }

        loadAssessments();
    }, [courseId]);


    async function handleCreateAssessment(event) {
        event.preventDefault();

        if (!title.trim()) {
            setMessage("Assessment title is required.");
            return;
        }

        try {
            setMessage("");

            const assessment = await createAssessment(
                courseId,
                {
                    title: title.trim(),
                    description: description.trim(),
                    assessment_type: assessmentType,
                    max_score: Number(maxScore),
                }
            );

            setAssessments((currentAssessments) => [
                assessment,
                ...currentAssessments,
            ]);

            setTitle("");
            setDescription("");
            setAssessmentType("assignment");
            setMaxScore(100);

            setMessage(
                `Assessment "${assessment.title}" created successfully.`
            );
        } catch (error) {
            setMessage(error.message);
        }
    }


    return (
        <main>
            <header>
                <button
                    type="button"
                    onClick={() =>
                        navigate(
                            currentUser.role === "teacher"
                                ? "/teacher"
                                : "/student"
                        )
                    }
                >
                    Back to dashboard
                </button>

                <h1>Course</h1>
            </header>


            {currentUser.role === "teacher" && (
                <section>
                    <h2>Create Assessment</h2>

                    <form onSubmit={handleCreateAssessment}>
                        <div>
                            <label htmlFor="assessment-title">
                                Title
                            </label>

                            <input
                                id="assessment-title"
                                type="text"
                                value={title}
                                onChange={(event) =>
                                    setTitle(event.target.value)
                                }
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="assessment-description">
                                Description
                            </label>

                            <textarea
                                id="assessment-description"
                                value={description}
                                onChange={(event) =>
                                    setDescription(
                                        event.target.value
                                    )
                                }
                            />
                        </div>

                        <div>
                            <label htmlFor="assessment-type">
                                Type
                            </label>

                            <select
                                id="assessment-type"
                                value={assessmentType}
                                onChange={(event) =>
                                    setAssessmentType(
                                        event.target.value
                                    )
                                }
                            >
                                <option value="assignment">
                                    Assignment
                                </option>

                                <option value="quiz">
                                    Quiz
                                </option>

                                <option value="exam">
                                    Exam
                                </option>
                            </select>
                        </div>

                        <div>
                            <label htmlFor="max-score">
                                Maximum score
                            </label>

                            <input
                                id="max-score"
                                type="number"
                                min="1"
                                value={maxScore}
                                onChange={(event) =>
                                    setMaxScore(
                                        event.target.value
                                    )
                                }
                                required
                            />
                        </div>

                        <button type="submit">
                            Create assessment
                        </button>
                    </form>
                </section>
            )}


            <section>
                <h2>Assessments</h2>

                {assessments.length === 0 ? (
                    <p>No assessments available.</p>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Type</th>
                                <th>Max Score</th>
                                <th>Due Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {assessments.map((assessment) => (
                                <tr key={assessment.id}>
                                    <td>
                                        {assessment.title}
                                    </td>

                                    <td>
                                        {
                                            assessment.assessment_type
                                        }
                                    </td>

                                    <td>
                                        {assessment.max_score}
                                    </td>

                                    <td>
                                        {assessment.due_at
                                            ? new Date(
                                                  assessment.due_at
                                              ).toLocaleDateString()
                                            : "—"}
                                    </td>

                                    <td>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(
                                                    `/assessments/${assessment.id}`
                                                )
                                            }
                                        >
                                            Open
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>


            {message && <p>{message}</p>}
        </main>
    );
}


export default CoursePage;