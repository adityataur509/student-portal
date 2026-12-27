const form = document.getElementById("studentForm");
const tableBody = document.getElementById("studentTable");
const message = document.getElementById("message");
const searchInput = document.getElementById("search");
const totalStudentsEl = document.getElementById("totalStudents");
const totalCoursesEl = document.getElementById("totalCourses");

// Database मधून यादी आणून table मध्ये दाखवणे
function loadStudents() {
    fetch("/api/students?action=list")
        .then(res => res.json())
        .then(students => {
            tableBody.innerHTML = "";
            students.forEach(s => {
                tableBody.innerHTML += `
                    <tr>
                        <td>${s.id}</td>
                        <td>${s.name}</td>
                        <td>${s.email}</td>
                        <td>${s.course}</td>
                        <td>${s.phone ?? ""}</td>
                        <td><button class="delete-btn" onclick="deleteStudent(${s.id})">Delete</button></td>
                    </tr>`;
            });
            updateStats();
            applySearch();
        })
        .catch(() => {
            message.style.color = "red";
            message.textContent = "Could not load students. Please try again.";
        });
}

// Form submit: नवीन विद्यार्थी add करणे
form.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const course = document.getElementById("course").value.trim();
    const phone = document.getElementById("phone").value.trim();

    // Validation: रिकामे field अडवणे
    if (name === "" || email === "" || course === "") {
        message.style.color = "red";
        message.textContent = "Please fill in name, email and course.";
        return;
    }

    fetch("/api/students?action=add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, course, phone })
    })
        .then(res => res.json())
        .then(result => {
            if (result.success) {
                message.style.color = "green";
                message.textContent = "Student added successfully.";
                form.reset();
                loadStudents();
            } else {
                message.style.color = "red";
                message.textContent = result.error || "Could not add student.";
            }
        })
        .catch(() => {
            message.style.color = "red";
            message.textContent = "Server error. Please try again.";
        });
});

// विद्यार्थी delete करणे
function deleteStudent(id) {
    if (!confirm("Do you want to delete this student?")) return;

    fetch("/api/students?action=delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
    })
        .then(res => res.json())
        .then(() => loadStudents());
}

// Search: टाइप करताच यादी फिल्टर करणे
function applySearch() {
    const keyword = searchInput.value.trim().toLowerCase();
    tableBody.querySelectorAll("tr").forEach(row => {
        const name = row.cells[1].textContent.toLowerCase();
        const course = row.cells[3].textContent.toLowerCase();
        row.style.display = (name.includes(keyword) || course.includes(keyword)) ? "" : "none";
    });
}
searchInput.addEventListener("input", applySearch);

// Live statistics: total students आणि unique courses
function updateStats() {
    const rows = tableBody.querySelectorAll("tr");
    const courses = new Set();
    rows.forEach(row => courses.add(row.cells[3].textContent.trim()));
    totalStudentsEl.textContent = rows.length;
    totalCoursesEl.textContent = courses.size;
}

// पेज उघडल्यावर यादी दाखवा
loadStudents();