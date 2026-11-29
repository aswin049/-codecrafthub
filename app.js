const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;
const DATA_FILE = path.join(__dirname, "courses.json");

const ALLOWED_STATUSES = [
    "Not Started",
    "In Progress",
    "Completed"
];

// Middleware
app.use(cors());
app.use(express.json());

// Load courses from JSON file
function loadCourses() {
    if (!fs.existsSync(DATA_FILE)) {
        fs.writeFileSync(DATA_FILE, "[]", "utf8");
    }

    const data = fs.readFileSync(DATA_FILE, "utf8");
    const courses = JSON.parse(data);

    if (!Array.isArray(courses)) {
        throw new Error("Invalid course data file");
    }

    return courses;
}

// Save courses to JSON file
function saveCourses(courses) {
    fs.writeFileSync(
        DATA_FILE,
        JSON.stringify(courses, null, 2),
        "utf8"
    );
}

// Generate next course ID
function getNextId(courses) {
    return courses.length === 0
        ? 1
        : Math.max(...courses.map(c => c.id)) + 1;
}

// Validate date
function isValidDate(value) {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const date = new Date(value);

    return !isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
}

// Validate course fields
function validateCourse(data) {
    const errors = [];

    if (typeof data.name !== "string" || !data.name.trim()) {
        errors.push("Course name is required");
    }

    if (
        typeof data.description !== "string" ||
        !data.description.trim()
    ) {
        errors.push("Description is required");
    }

    if (!isValidDate(data.target_date)) {
        errors.push("Target date must be a valid YYYY-MM-DD date");
    }

    if (!ALLOWED_STATUSES.includes(data.status)) {
        errors.push(
            "Status must be Not Started, In Progress, or Completed"
        );
    }

    return errors;
}

// Welcome endpoint
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to CodeCraftHub API"
    });
});

// GET all courses
app.get("/api/courses", (req, res) => {
    const courses = loadCourses();

    res.status(200).json({
        success: true,
        count: courses.length,
        data: courses
    });
});
// GET course statistics
app.get("/api/courses/stats", (req, res) => {
    const courses = loadCourses();

    const stats = {
        total: courses.length,
        not_started: courses.filter(
            c => c.status === "Not Started"
        ).length,
        in_progress: courses.filter(
            c => c.status === "In Progress"
        ).length,
        completed: courses.filter(
            c => c.status === "Completed"
        ).length
    };

    res.status(200).json({
        success: true,
        data: stats
    });
});
// GET a specific course
app.get("/api/courses/:id", (req, res) => {
    const courses = loadCourses();

    const course = courses.find(
        c => c.id === Number(req.params.id)
    );

    if (!course) {
        return res.status(404).json({
            success: false,
            error: {
                message: "Course not found"
            }
        });
    }

    res.status(200).json({
        success: true,
        data: course
    });
});

// POST - Create a new course
app.post("/api/courses", (req, res) => {
    const data = req.body || {};
    const errors = validateCourse(data);

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            error: {
                message: "Course validation failed",
                details: errors
            }
        });
    }

    const courses = loadCourses();

    const newCourse = {
        id: getNextId(courses),
        name: data.name.trim(),
        description: data.description.trim(),
        target_date: data.target_date,
        status: data.status,
        created_at: new Date().toISOString()
    };

    courses.push(newCourse);
    saveCourses(courses);

    res.status(201).json({
        success: true,
        message: "Course added successfully",
        data: newCourse
    });
});

// PUT - Update an existing course
app.put("/api/courses/:id", (req, res) => {
    const courses = loadCourses();

    const index = courses.findIndex(
        c => c.id === Number(req.params.id)
    );

    if (index === -1) {
        return res.status(404).json({
            success: false,
            error: {
                message: "Course not found"
            }
        });
    }

    const data = req.body || {};
    const errors = validateCourse(data);

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            error: {
                message: "Course validation failed",
                details: errors
            }
        });
    }

    const updatedCourse = {
        id: courses[index].id,
        name: data.name.trim(),
        description: data.description.trim(),
        target_date: data.target_date,
        status: data.status,
        created_at: courses[index].created_at
    };

    courses[index] = updatedCourse;
    saveCourses(courses);

    res.status(200).json({
        success: true,
        message: "Course updated successfully",
        data: updatedCourse
    });
});

// DELETE - Remove a course
app.delete("/api/courses/:id", (req, res) => {
    const courses = loadCourses();

    const index = courses.findIndex(
        c => c.id === Number(req.params.id)
    );

    if (index === -1) {
        return res.status(404).json({
            success: false,
            error: {
                message: "Course not found"
            }
        });
    }

    const deletedCourse = courses.splice(index, 1)[0];

    saveCourses(courses);

    res.status(200).json({
        success: true,
        message: "Course deleted successfully",
        data: deletedCourse
    });
});

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: {
            message: "Route not found"
        }
    });
});

// Global error handler
app.use((error, req, res, next) => {
    console.error(error);

    const status = error.status === 400 ? 400 : 500;

    res.status(status).json({
        success: false,
        error: {
            message: status === 400
                ? "Invalid JSON request"
                : "Internal server or data file error"
        }
    });
});

// Initialize the data file and start server
try {
    loadCourses();

    app.listen(PORT, () => {
        console.log("========================================");
        console.log("CodeCraftHub API is starting...");
        console.log("========================================");
        console.log(`Data will be stored in: ${DATA_FILE}`);
        console.log(`API is available at: http://localhost:${PORT}`);
        console.log("========================================");
        console.log("Press CTRL+C to stop the server");
    });
} catch (error) {
    console.error("Unable to start server:", error.message);
    process.exit(1);
}