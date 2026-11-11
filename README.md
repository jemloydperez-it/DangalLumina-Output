## My system: <DangalLumina: Academic Honors Evaluator>

**Developer:** <Jemloyd Perez> (BSIT 3B)

### The problem in my own words
The LCC Registrar has difficulty computing students' General Weighted Average (GWA) manually and determining who qualifies for Latin honors before graduation. Students may discover too late that a low grade disqualifies them from receiving honors. DangalLumina will automate GWA computation, evaluate honors eligibility, and provide clear reasons when a student does not qualify.

### Roles
| Role | What they can do |
| --- | --- |
| <Role 1> Registrar | Manage student records, add, view, update, and delete grades, and manage honors criteria. View students' GWA and honors eligibility. |
| <Role 2> Student | Log in and view only their own grades, GWA, and Latin honors eligibility. Cannot edit grades or student records. |

### Resources (my database tables)
| Resource | Fields |
| --- | --- |
| <Students> | student_id, student_number, first_name, last_name, email, password, role |
| <Grades> | grade_id, student_id, subject, units, grade |
| <Honors Criteria> | criteria_id, honor_name, minimum_gwa, maximum_gwa, lowest_grade_allowed |

### Key feature
The system automatically calculates each student's General Weighted Average (GWA) using the subject units and grades, then determines the Latin honor they qualify for based on the registered honors criteria. It also identifies and displays the reason for disqualification, such as having a grade lower than the minimum allowed. These computations and eligibility checks must be enforced in PHP to prevent students from manipulating results through the React frontend.

### Rules (who can do what)
- <Only the Registrar can create, view, update, and delete student records, grades, and honors criteria.>
- <Students can only view their own grades, computed GWA, and honors eligibility; they cannot modify their grades or other students' records.>
- <The system must calculate GWA based on subject units and grades and verify honors eligibility using the Registrar's criteria through PHP API validation.>
