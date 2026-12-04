## My system: DangalLumina: Academic Honors Evaluator

## **Developer:** Jemloyd Perez (BSIT 3B)

### The problem in my own words
The LCC Registrar has difficulty computing students' General Weighted Average (GWA) manually and determining who qualifies for Latin honors before graduation. Students may discover too late that a low grade disqualifies them from receiving honors. DangalLumina will automate GWA computation, evaluate honors eligibility, and provide clear reasons when a student does not qualify.

### Roles
| Role | What they can do |
| --- | --- |
|  Registrar | Manage student records and their active status, add, view, update, and delete grades, and edit or delete honors criteria. View students' GWA and honors eligibility. |
| Student | Log in and view only their own grades, GWA, and Latin honors eligibility while their account is active. Cannot edit grades or student records. |

The Registrar signs in with the fixed `registrar@lcc.edu` account and the demo password `password123`. The password is stored as a hash in local or server configuration, not as plaintext. For local setup, copy `api/config.local.example.php` to `api/config.local.php`; its demo hash accepts that password. Replace the demo hash before deploying. Students create their own accounts with their student number, name, email, and a password they choose (at least 8 characters). If the Registrar has already added their student record, they must enter matching details to set their password. The Registrar can activate or deactivate each student account; inactive students cannot log in or continue using an existing session. Honors criteria can be edited or deleted but not added from the dashboard. Existing databases must be updated with `ALTER TABLE students ADD COLUMN IF NOT EXISTS is_active TINYINT(1) NOT NULL DEFAULT 1;`.

### Resources (my database tables)
| Resource | Fields |
| --- | --- |
| Students | student_id, student_number, first_name, last_name, email, password, role, is_active |
| Grades | grade_id, student_id, subject, units, grade |
| Honors Criteria | criteria_id, honor_name, minimum_gwa, maximum_gwa, lowest_grade_allowed |

### Key feature
The system automatically calculates each student's General Weighted Average (GWA) using the subject units and grades, then determines the Latin honor they qualify for based on the registered honors criteria. It also identifies and displays the reason for disqualification, such as having a grade lower than the minimum allowed. These computations and eligibility checks must be enforced in PHP to prevent students from manipulating results through the React frontend.

### Rules (who can do what)
- Only the Registrar can manage student account status, student records, grades, and existing honors criteria.
- Active students can only view their own grades, computed GWA, and honors eligibility; they cannot modify their grades or other students' records.
- The system must calculate GWA based on subject units and grades and verify honors eligibility using the Registrar's criteria through PHP API validation.
