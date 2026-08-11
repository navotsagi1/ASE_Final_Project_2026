// +=============== Course Creation ===============+
export async function createCourse(courseData) {
    const response = await fetch("/api/courses", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(courseData),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Failed to create course");
    }

    return data;
}



// +=============== Get Courses ===============+
export async function getTeacherCourses() {
    const response = await fetch("/api/courses", {
        method: "GET",
        credentials: "include",
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error || "Failed to load courses"
        );
    }

    return data;
}