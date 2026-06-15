-- DATABASE CREATION
CREATE DATABASE IF NOT EXISTS student_performance;
USE student_performance;

-- USERS (ADMIN / TEACHER)
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100),
    email VARCHAR(100) UNIQUE,
    password VARCHAR(255),
    role ENUM('ADMIN', 'TEACHER'),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- BRANCHES
CREATE TABLE branches (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL
);

-- STUDENTS
CREATE TABLE students (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100),
    registration_no VARCHAR(50) UNIQUE,
    branch_id INT,
    semester INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (branch_id) REFERENCES branches(id)
);

-- SUBJECTS
CREATE TABLE subjects (
    id INT PRIMARY KEY AUTO_INCREMENT,
    subject_code VARCHAR(20),
    subject_name VARCHAR(100),
    branch_id INT,
    semester INT,

    FOREIGN KEY (branch_id) REFERENCES branches(id)
);

-- SUBJECT - TEACHER
CREATE TABLE subject_teachers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    subject_id INT,
    teacher_id INT,

    FOREIGN KEY (subject_id) REFERENCES subjects(id),
    FOREIGN KEY (teacher_id) REFERENCES users(id)
);

-- COURSE OUTCOMES (CO)
CREATE TABLE course_outcomes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    subject_id INT,
    co_code VARCHAR(10),
    description TEXT,

    FOREIGN KEY (subject_id) REFERENCES subjects(id)
);

-- EXAMS (MIDSEM / QUIZ / ASSIGNMENT)
CREATE TABLE exams (
    id INT PRIMARY KEY AUTO_INCREMENT,
    subject_id INT,
    exam_type ENUM('MIDSEM', 'QUIZ', 'ASSIGNMENT'),
    total_marks INT,

    FOREIGN KEY (subject_id) REFERENCES subjects(id)
);

-- QUESTIONS (1a, 1b, etc.)
CREATE TABLE questions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    exam_id INT,
    question_code VARCHAR(10),
    max_marks FLOAT,
    co_id INT,

    FOREIGN KEY (exam_id) REFERENCES exams(id),
    FOREIGN KEY (co_id) REFERENCES course_outcomes(id)
);

-- MIDSEM MARKS (QUESTION LEVEL)
CREATE TABLE midsem_marks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT,
    question_id INT,
    marks_obtained FLOAT,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by INT,

    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (question_id) REFERENCES questions(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- QUIZ MARKS
CREATE TABLE quiz_marks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT,
    subject_id INT,
    co_id INT,
    marks_obtained FLOAT,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by INT,

    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (subject_id) REFERENCES subjects(id),
    FOREIGN KEY (co_id) REFERENCES course_outcomes(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- ASSIGNMENT MARKS
CREATE TABLE assignment_marks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT,
    subject_id INT,
    co_id INT,
    marks_obtained FLOAT,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by INT,

    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (subject_id) REFERENCES subjects(id),
    FOREIGN KEY (co_id) REFERENCES course_outcomes(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- ATTENDANCE
CREATE TABLE attendance (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT,
    subject_id INT,
    attendance_percentage FLOAT,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by INT,

    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (subject_id) REFERENCES subjects(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- ATTAINMENT LEVEL CRITERIA
CREATE TABLE attainment_levels (
    id INT PRIMARY KEY AUTO_INCREMENT,
    level INT,
    percentage_required FLOAT
);