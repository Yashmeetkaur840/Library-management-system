console.log("Library Management System is working!");

// Arrays and state
const books = [];
let editingBookId = null;

const students = [];
const issuedRecords = [];
let recordCounter = 1;

// Book DOM elements
const bookForm = document.getElementById("bookForm");
const submitBtn = bookForm.querySelector("button[type='submit']");
const bookIdInput = document.getElementById("bookId");
const bookNameInput = document.getElementById("bookName");
const authorInput = document.getElementById("author");
const categoryInput = document.getElementById("category");
const copiesInput = document.getElementById("copies");
const bookTableBody = document.getElementById("bookList");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const resetFilterBtn = document.getElementById("resetFilterBtn");

// Student & issue/return DOM elements
const studentForm = document.getElementById("studentForm");
const studentIdInput = document.getElementById("studentId");
const studentNameInput = document.getElementById("studentName");
const departmentInput = document.getElementById("department");
const studentTableBody = document.getElementById("studentList");

const issueForm = document.getElementById("issueForm");
const issueStudentIdInput = document.getElementById("issueStudentId");
const issueBookIdInput = document.getElementById("issueBookId");
const issuedTableBody = document.getElementById("issuedList");

// Dashboard & report DOM elements
const totalBooksEl = document.getElementById("totalBooksCount");
const totalStudentsEl = document.getElementById("totalStudentsCount");
const issuedBooksEl = document.getElementById("issuedBooksCount");
const availableBooksEl = document.getElementById("availableBooksCount");

const reportTitlesEl = document.getElementById("reportTitles");
const reportTotalCopiesEl = document.getElementById("reportTotalCopies");
const reportAvailableCopiesEl = document.getElementById("reportAvailableCopies");
const reportStudentsEl = document.getElementById("reportStudents");
const reportActiveIssuesEl = document.getElementById("reportActiveIssues");
const reportReturnedCountEl = document.getElementById("reportReturnedCount");

// Book functions
function isDuplicateBookId(idToCheck, ignoreId) {
    const normalizedId = idToCheck.trim().toLowerCase();
    for (let i = 0; i < books.length; i++) {
        if (ignoreId && books[i].id.trim().toLowerCase() === ignoreId.trim().toLowerCase()) {
            continue;
        }
        if (books[i].id.trim().toLowerCase() === normalizedId) {
            return true;
        }
    }
    return false;
}

function findBookIndexById(bookId) {
    const targetId = bookId.trim().toLowerCase();
    for (let i = 0; i < books.length; i++) {
        if (books[i].id.trim().toLowerCase() === targetId) {
            return i;
        }
    }
    return -1;
}

function updateCategoryDropdown() {
    const previousSelection = categoryFilter.value;
    categoryFilter.innerHTML = '<option value="All">All Categories</option>';

    const uniqueCategories = [];
    for (let i = 0; i < books.length; i++) {
        const currentCategory = books[i].category;
        let alreadyAdded = false;
        for (let j = 0; j < uniqueCategories.length; j++) {
            if (uniqueCategories[j].toLowerCase() === currentCategory.toLowerCase()) {
                alreadyAdded = true;
                break;
            }
        }
        if (!alreadyAdded) {
            uniqueCategories.push(currentCategory);
        }
    }

    for (let i = 0; i < uniqueCategories.length; i++) {
        const option = document.createElement("option");
        option.value = uniqueCategories[i];
        option.textContent = uniqueCategories[i];
        categoryFilter.appendChild(option);
    }

    if (previousSelection !== "") {
        categoryFilter.value = previousSelection;
        if (categoryFilter.value === "") {
            categoryFilter.value = "All";
        }
    }
}

function deleteBook(bookId) {
    const index = findBookIndexById(bookId);
    if (index === -1) {
        alert("Book not found.");
        return;
    }

    const confirmDelete = confirm("Are you sure you want to delete Book ID " + bookId + "?");
    if (!confirmDelete) {
        return;
    }

    books.splice(index, 1);
    if (editingBookId === bookId) {
        editingBookId = null;
        bookForm.reset();
        bookIdInput.disabled = false;
        submitBtn.textContent = "Add Book";
    }

    updateCategoryDropdown();
    renderBooks();
    alert("Book deleted successfully!");
}

function startEditBook(bookId) {
    const index = findBookIndexById(bookId);
    if (index === -1) {
        alert("Book not found.");
        return;
    }

    const bookToEdit = books[index];
    editingBookId = bookToEdit.id;

    bookIdInput.value = bookToEdit.id;
    bookIdInput.disabled = true;
    bookNameInput.value = bookToEdit.name;
    authorInput.value = bookToEdit.author;
    categoryInput.value = bookToEdit.category;
    copiesInput.value = bookToEdit.copies;

    submitBtn.textContent = "Update Book";
    bookNameInput.focus();
}

function renderBooks() {
    bookTableBody.innerHTML = "";

    const searchText = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;

    for (let i = 0; i < books.length; i++) {
        const book = books[i];

        const matchesCategory =
            selectedCategory === "All" ||
            book.category.toLowerCase() === selectedCategory.toLowerCase();

        const matchesSearch =
            searchText === "" ||
            book.id.toLowerCase().indexOf(searchText) !== -1 ||
            book.name.toLowerCase().indexOf(searchText) !== -1 ||
            book.author.toLowerCase().indexOf(searchText) !== -1;

        if (matchesCategory && matchesSearch) {
            const row = bookTableBody.insertRow();
            row.innerHTML =
                "<td>" + book.id + "</td>" +
                "<td>" + book.name + "</td>" +
                "<td>" + book.author + "</td>" +
                "<td>" + book.category + "</td>" +
                "<td>" + book.copies + "</td>" +
                "<td>" +
                "<button type='button' class='action-btn' onclick=\"startEditBook('" + book.id + "')\">Edit</button>" +
                "<button type='button' class='action-btn delete-btn' onclick=\"deleteBook('" + book.id + "')\">Delete</button>" +
                "</td>";
        }
    }

    updateDashboardAndReport();
}

function handleBookSubmit(event) {
    event.preventDefault();

    const bookId = bookIdInput.value.trim();
    const bookName = bookNameInput.value.trim();
    const author = authorInput.value.trim();
    const category = categoryInput.value.trim();
    const copies = Number(copiesInput.value);

    if (bookId === "" || bookName === "" || author === "" || category === "") {
        alert("Please fill in all fields.");
        return;
    }

    if (Number.isNaN(copies) || copies < 1) {
        alert("Please enter a valid number of copies (1 or more).");
        return;
    }

    if (editingBookId !== null) {
        const index = findBookIndexById(editingBookId);
        if (index !== -1) {
            books[index].name = bookName;
            books[index].author = author;
            books[index].category = category;
            books[index].copies = copies;
            books[index].available = copies > 0;
        }

        editingBookId = null;
        bookIdInput.disabled = false;
        submitBtn.textContent = "Add Book";
        bookForm.reset();
        updateCategoryDropdown();
        renderBooks();
        alert("Book updated successfully!");
        return;
    }

    if (isDuplicateBookId(bookId, null)) {
        alert("Book ID already exists!");
        return;
    }

    books.push({
        id: bookId,
        name: bookName,
        author: author,
        category: category,
        copies: copies,
        available: true
    });

    bookForm.reset();
    updateCategoryDropdown();
    renderBooks();
    alert("Book added successfully!");
}

function handleResetFilters() {
    searchInput.value = "";
    categoryFilter.value = "All";
    renderBooks();
}

// Student & issue/return functions
function findStudentIndexById(studentId) {
    const targetId = studentId.trim().toLowerCase();
    for (let i = 0; i < students.length; i++) {
        if (students[i].id.trim().toLowerCase() === targetId) {
            return i;
        }
    }
    return -1;
}

function renderStudents() {
    studentTableBody.innerHTML = "";

    for (let i = 0; i < students.length; i++) {
        const student = students[i];
        const row = studentTableBody.insertRow();
        row.innerHTML =
            "<td>" + student.id + "</td>" +
            "<td>" + student.name + "</td>" +
            "<td>" + student.department + "</td>" +
            "<td>" +
            "<button type='button' class='action-btn delete-btn' onclick=\"deleteStudent('" + student.id + "')\">Remove</button>" +
            "</td>";
    }

    updateDashboardAndReport();
}

function deleteStudent(studentId) {
    const index = findStudentIndexById(studentId);
    if (index === -1) {
        alert("Student not found.");
        return;
    }

    for (let i = 0; i < issuedRecords.length; i++) {
        if (
            issuedRecords[i].studentId.trim().toLowerCase() === studentId.trim().toLowerCase() &&
            issuedRecords[i].status === "Issued"
        ) {
            alert("Cannot remove student while a book is still issued to them.");
            return;
        }
    }

    students.splice(index, 1);
    renderStudents();
    alert("Student removed successfully!");
}

function handleAddStudent(event) {
    event.preventDefault();

    const studentId = studentIdInput.value.trim();
    const studentName = studentNameInput.value.trim();
    const department = departmentInput.value.trim();

    if (studentId === "" || studentName === "" || department === "") {
        alert("Please fill in all student fields.");
        return;
    }

    if (findStudentIndexById(studentId) !== -1) {
        alert("Student ID already exists!");
        return;
    }

    students.push({
        id: studentId,
        name: studentName,
        department: department
    });

    studentForm.reset();
    renderStudents();
    alert("Student added successfully!");
}

function renderIssuedRecords() {
    issuedTableBody.innerHTML = "";

    for (let i = 0; i < issuedRecords.length; i++) {
        const record = issuedRecords[i];
        let actionCell = "<span>Completed</span>";

        if (record.status === "Issued") {
            actionCell =
                "<button type='button' class='action-btn' onclick=\"returnBook(" + record.recordId + ")\">Return Book</button>";
        }

        const row = issuedTableBody.insertRow();
        row.innerHTML =
            "<td>" + record.recordId + "</td>" +
            "<td>" + record.studentId + "</td>" +
            "<td>" + record.bookId + "</td>" +
            "<td>" + record.bookName + "</td>" +
            "<td>" + record.status + "</td>" +
            "<td>" + actionCell + "</td>";
    }

    updateDashboardAndReport();
}

function handleIssueBook(event) {
    event.preventDefault();

    const studentId = issueStudentIdInput.value.trim();
    const bookId = issueBookIdInput.value.trim();

    const studentIndex = findStudentIndexById(studentId);
    if (studentIndex === -1) {
        alert("Student ID not found. Register the student first.");
        return;
    }

    const bookIndex = findBookIndexById(bookId);
    if (bookIndex === -1) {
        alert("Book ID not found in catalogue.");
        return;
    }

    const book = books[bookIndex];
    if (book.copies <= 0) {
        alert("No copies available for this book right now.");
        return;
    }

    book.copies = book.copies - 1;
    if (book.copies === 0) {
        book.available = false;
    }

    issuedRecords.push({
        recordId: recordCounter,
        studentId: students[studentIndex].id,
        bookId: book.id,
        bookName: book.name,
        status: "Issued"
    });

    recordCounter = recordCounter + 1;
    issueForm.reset();
    renderBooks();
    renderIssuedRecords();
    alert("Book issued successfully!");
}

function returnBook(recordId) {
    for (let i = 0; i < issuedRecords.length; i++) {
        if (issuedRecords[i].recordId === recordId && issuedRecords[i].status === "Issued") {
            issuedRecords[i].status = "Returned";

            const bookIndex = findBookIndexById(issuedRecords[i].bookId);
            if (bookIndex !== -1) {
                books[bookIndex].copies = books[bookIndex].copies + 1;
                books[bookIndex].available = true;
            }

            renderBooks();
            renderIssuedRecords();
            alert("Book returned successfully!");
            return;
        }
    }

    alert("Issued record not found.");
}

// Dashboard & report stats
function updateDashboardAndReport() {
    let availableCopies = 0;
    let activeIssuedCount = 0;
    let returnedCount = 0;

    for (let i = 0; i < books.length; i++) {
        const copies = Number(books[i].copies);
        if (!Number.isNaN(copies) && copies > 0) {
            availableCopies = availableCopies + copies;
        }
    }

    for (let i = 0; i < issuedRecords.length; i++) {
        if (issuedRecords[i].status === "Issued") {
            activeIssuedCount = activeIssuedCount + 1;
        } else if (issuedRecords[i].status === "Returned") {
            returnedCount = returnedCount + 1;
        }
    }

    const totalCopies = availableCopies + activeIssuedCount;

    if (totalBooksEl) {
        totalBooksEl.textContent = totalCopies;
    }
    if (totalStudentsEl) {
        totalStudentsEl.textContent = students.length;
    }
    if (issuedBooksEl) {
        issuedBooksEl.textContent = activeIssuedCount;
    }
    if (availableBooksEl) {
        availableBooksEl.textContent = availableCopies;
    }

    if (reportTitlesEl) {
        reportTitlesEl.textContent = books.length;
    }
    if (reportTotalCopiesEl) {
        reportTotalCopiesEl.textContent = totalCopies;
    }
    if (reportAvailableCopiesEl) {
        reportAvailableCopiesEl.textContent = availableCopies;
    }
    if (reportStudentsEl) {
        reportStudentsEl.textContent = students.length;
    }
    if (reportActiveIssuesEl) {
        reportActiveIssuesEl.textContent = activeIssuedCount;
    }
    if (reportReturnedCountEl) {
        reportReturnedCountEl.textContent = returnedCount;
    }
}

// Event listeners
bookForm.addEventListener("submit", handleBookSubmit);
searchInput.addEventListener("input", renderBooks);
categoryFilter.addEventListener("change", renderBooks);
resetFilterBtn.addEventListener("click", handleResetFilters);
studentForm.addEventListener("submit", handleAddStudent);
issueForm.addEventListener("submit", handleIssueBook);

updateDashboardAndReport();