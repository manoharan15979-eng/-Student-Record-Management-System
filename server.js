
const fs = require("fs");
const readline = require("readline");

// Terminal input
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const path = require("path");
const FILE = path.join(__dirname, "students.json");
// Get user input
function ask(question) {
    return new Promise(resolve => {
        rl.question(question, answer => {
            resolve(answer.trim());
        });
    });
}

// Load student records
function loadStudents() {
    try {
        if (!fs.existsSync(FILE)) {
            fs.writeFileSync(FILE, "[]");
        }

        const data = fs.readFileSync(FILE, "utf8");

        return data.trim() ? JSON.parse(data) : [];

    } catch (error) {
        console.log("Error loading student records:", error.message);
        return null;
    }
}

// Save student records
function saveStudents(students) {
    fs.writeFileSync(FILE, JSON.stringify(students, null, 4));
}

// Add student
async function addStudent() {
    const students = loadStudents();

    if (students === null) return;

    console.log("\n--- ADD STUDENT ---");

    const id = await ask("Enter Student ID: ");

    if (!id) {
        console.log("Student ID cannot be empty!");
        return;
    }

    if (students.some(s => s.id === id)) {
        console.log("Student ID already exists!");
        return;
    }

    const name = await ask("Enter Name: ");
    const ageInput = await ask("Enter Age: ");
    const department = await ask("Enter Department: ");
    const email = await ask("Enter Email: ");
    const phone = await ask("Enter Phone: ");

    const age = Number(ageInput);

    if (!name || !department || !email || !phone) {
        console.log("All fields are required!");
        return;
    }

    if (!Number.isInteger(age) || age <= 0) {
        console.log("Invalid age!");
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        console.log("Invalid email address!");
        return;
    }

    if (!/^\d{10,15}$/.test(phone)) {
        console.log("Enter a valid phone number!");
        return;
    }

    students.push({
        id,
        name,
        age,
        department,
        email,
        phone
    });

    saveStudents(students);

    console.log("\nStudent added successfully!");
}

// View all students
function viewStudents() {
    const students = loadStudents();

    if (students === null) return;

    console.log("\n--- ALL STUDENTS ---");

    if (students.length === 0) {
        console.log("No student records found!");
        return;
    }

    console.table(students);

    console.log("Total Students:", students.length);
}

// Search student
async function searchStudent() {
    const students = loadStudents();

    if (students === null) return;

    console.log("\n--- SEARCH STUDENT ---");

    const id = await ask("Enter Student ID: ");

    const student = students.find(s => s.id === id);

    if (!student) {
        console.log("Student not found!");
        return;
    }

    console.log("\nStudent Details:");
    console.table([student]);
}

// Update student
async function updateStudent() {
    const students = loadStudents();

    if (students === null) return;

    console.log("\n--- UPDATE STUDENT ---");

    const id = await ask("Enter Student ID: ");

    const student = students.find(s => s.id === id);

    if (!student) {
        console.log("Student not found!");
        return;
    }

    console.log("\nPress Enter to keep the old value.");

    const name = await ask(`Name (${student.name}): `);
    const ageInput = await ask(`Age (${student.age}): `);
    const department = await ask(`Department (${student.department}): `);
    const email = await ask(`Email (${student.email}): `);
    const phone = await ask(`Phone (${student.phone}): `);

    const newAge = ageInput ? Number(ageInput) : student.age;
    const newEmail = email || student.email;
    const newPhone = phone || student.phone;

    if (!Number.isInteger(newAge) || newAge <= 0) {
        console.log("Invalid age!");
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
        console.log("Invalid email!");
        return;
    }

    if (!/^\d{10,15}$/.test(newPhone)) {
        console.log("Invalid phone number!");
        return;
    }

    student.name = name || student.name;
    student.age = newAge;
    student.department = department || student.department;
    student.email = newEmail;
    student.phone = newPhone;

    saveStudents(students);

    console.log("\nStudent updated successfully!");
}

// Delete student
async function deleteStudent() {
    const students = loadStudents();

    if (students === null) return;

    console.log("\n--- DELETE STUDENT ---");

    const id = await ask("Enter Student ID: ");

    const index = students.findIndex(s => s.id === id);

    if (index === -1) {
        console.log("Student not found!");
        return;
    }

    console.table([students[index]]);

    const confirm = await ask("Are you sure you want to delete? (yes/no): ");

    if (confirm.toLowerCase() === "yes") {
        students.splice(index, 1);

        saveStudents(students);

        console.log("\nStudent deleted successfully!");
    } else {
        console.log("\nDeletion cancelled!");
    }
}

// Main menu
async function main() {
    console.log("\n========================================");
    console.log("      STUDENT RECORD MANAGEMENT SYSTEM");
    console.log("========================================");

    while (true) {
        console.log("\n1. Add Student");
        console.log("2. View All Students");
        console.log("3. Search Student");
        console.log("4. Update Student");
        console.log("5. Delete Student");
        console.log("6. Exit");

        const choice = await ask("\nEnter your choice: ");

        switch (choice) {
            case "1":
                await addStudent();
                break;

            case "2":
                viewStudents();
                break;

            case "3":
                await searchStudent();
                break;

            case "4":
                await updateStudent();
                break;

            case "5":
                await deleteStudent();
                break;

            case "6":
                console.log("\nExiting Student Management System...");
                rl.close();
                return;

            default:
                console.log("\nInvalid choice! Please enter 1 to 6.");
        }
    }
}

// Start application
main();
