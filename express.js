import express from "express";

const app = express();
const PORT = 5000;

// Middleware to log every request
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// Middleware to parse JSON data
app.use(express.json());

// Initial employee records
let employees = [
    {
        id: 1,
        name: "Anil Kumar",
        department: "HR",
        designation: "Manager",
        salary: 55000,
        leavesLeft: 12
    },
    {
        id: 2,
        name: "Pooja Sharma",
        department: "IT",
        designation: "Developer",
        salary: 60000,
        leavesLeft: 8
    },
    {
        id: 3,
        name: "Rahul Verma",
        department: "IT",
        designation: "Tester",
        salary: 45000,
        leavesLeft: 0
    }
];

// Q1. HTML Responses

// GET /
app.get("/", (req, res) => {
    res.status(200).send(`
        <h1>Welcome to ABC Company</h1>
        <p>Employee Directory Application</p>
    `);
});

// GET /contact
app.get("/contact", (req, res) => {
    res.status(200).send(`
        <h1>Contact Us</h1>
        <p>Company: ABC Company</p>
        <p>Address: New Delhi, India</p>
        <p>Working Hours: 9 AM to 5 PM</p>
    `);
});

// Q2. JSON Responses

// GET all employees or filter by department
app.get("/employees", (req, res) => {
    const department = req.query.department;

    if (department) {
        const filteredEmployees = employees.filter(
            emp => emp.department.toLowerCase() === department.toLowerCase()
        );

        return res.status(200).json(filteredEmployees);
    }

    res.status(200).json(employees);
});

// GET employee by ID
app.get("/employees/:id", (req, res) => {
    const id = Number(req.params.id);

    const employee = employees.find(emp => emp.id === id);

    if (!employee) {
        return res.status(404).json({
            message: "Employee not found"
        });
    }

    res.status(200).json(employee);
});

// Q3. Add, Update and Delete Employees

// POST - Add employee
app.post("/employees", (req, res) => {
    const {
        id,
        name,
        department,
        designation,
        salary,
        leavesLeft
    } = req.body;

    // Check missing fields
    if (
        id === undefined ||
        !name ||
        !department ||
        !designation ||
        salary === undefined ||
        leavesLeft === undefined
    ) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    // Check salary
    if (typeof salary !== "number" || salary <= 0) {
        return res.status(400).json({
            message: "Salary must be a positive number"
        });
    }

    // Check duplicate ID
    if (employees.some(emp => emp.id === Number(id))) {
        return res.status(409).json({
            message: "Employee ID already exists"
        });
    }

    const newEmployee = {
        id: Number(id),
        name,
        department,
        designation,
        salary,
        leavesLeft
    };

    employees.push(newEmployee);

    res.status(201).json({
        message: "Employee added successfully",
        employee: newEmployee
    });
});

// PUT - Update employee
app.put("/employees/:id", (req, res) => {
    const id = Number(req.params.id);

    const employee = employees.find(emp => emp.id === id);

    if (!employee) {
        return res.status(404).json({
            message: "Employee not found"
        });
    }

    const { id: ignoredId, ...updates } = req.body;

    Object.assign(employee, updates);

    res.status(200).json({
        message: "Employee updated successfully",
        employee
    });
});

// DELETE - Delete employee
app.delete("/employees/:id", (req, res) => {
    const id = Number(req.params.id);

    const index = employees.findIndex(emp => emp.id === id);

    if (index === -1) {
        return res.status(404).json({
            message: "Employee not found"
        });
    }

    const deletedEmployee = employees.splice(index, 1)[0];

    res.status(200).json({
        message: "Employee deleted successfully",
        employee: deletedEmployee
    });
});

// Q4. Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Error handling middleware
app.use((err, req, res, next) => {

    // Invalid JSON error
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Invalid JSON format"
        });
    }

    // Other server errors
    res.status(500).json({
        message: "Internal Server Error"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(
        `Express Server running at http://localhost:${PORT}`
    );
});