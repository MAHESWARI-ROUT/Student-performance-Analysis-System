USE student_performance;

-- BRANCH
INSERT INTO branches (name) VALUES ('CSE'), ('ECE');

-- USERS
INSERT INTO users (name, email, password, role) VALUES
('Admin', 'admin@test.com', 'admin123', 'ADMIN'),
('Teacher1', 'teacher@test.com', 'teacher123', 'TEACHER');

-- SUBJECT
INSERT INTO subjects (subject_code, subject_name, branch_id, semester)
VALUES ('CS101', 'Data Structures', 1, 3);

-- COURSE OUTCOMES
INSERT INTO course_outcomes (subject_id, co_code, description) VALUES
(1, 'CO1', 'Basics'),
(1, 'CO2', 'Intermediate'),
(1, 'CO3', 'Advanced');

-- ATTAINMENT LEVELS
INSERT INTO attainment_levels (level, percentage_required) VALUES
(1, 60),
(2, 65),
(3, 70);