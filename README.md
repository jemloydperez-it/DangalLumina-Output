## My system: DangalLumina: Academic Honors Evaluator

## **Developer:** Jemloyd Perez (BSIT 3B)

### The problem in my own words
The LCC Registrar has difficulty computing students' General Weighted Average (GWA) manually and determining who qualifies for Latin honors before graduation. Students may discover too late that a low grade disqualifies them from receiving honors. DangalLumina will automate GWA computation, evaluate honors eligibility, and provide clear reasons when a student does not qualify.

### Roles
| Role | What they can do |
| --- | --- |
|  Registrar | Manage student records, add, view, update, and delete grades, and manage honors criteria. View students' GWA and honors eligibility. |
| Student | Log in and view only their own grades, GWA, and Latin honors eligibility. Cannot edit grades or student records. |

The Registrar signs in with the fixed `registrar@lcc.edu` account and the demo password `password123`. The password is stored as a hash in local or server configuration, not as plaintext. For local setup, copy `api/config.local.example.php` to `api/config.local.php`; its demo hash accepts that password. Replace the demo hash before deploying. The seeded students can log in using their email addresses (`student1@example.com`, `student2@example.com`, `student3@example.com`) and the demo password `password123`.

### Resources (my database tables)
| Resource | Fields |
| --- | --- |
| Students | student_id, student_number, first_name, last_name, email, password, role |
| Grades | grade_id, student_id, subject, units, grade |
| Honors Criteria | criteria_id, honor_name, minimum_gwa, maximum_gwa, lowest_grade_allowed |

### Key feature
The system automatically calculates each student's General Weighted Average (GWA) using the subject units and grades, then determines the Latin honor they qualify for based on the registered honors criteria. A subject grade above 2.0 disqualifies a student from all Latin honors. The system also identifies and displays the reason for disqualification. These computations and eligibility checks must be enforced in PHP to prevent students from manipulating results through the React frontend.

### Rules (who can do what)
- Only the Registrar can create, view, update, and delete student records, grades, and honors criteria.
- Students can only view their own grades, computed GWA, and honors eligibility; they cannot modify their grades or other students' records.
- The system must calculate GWA based on subject units and grades and verify honors eligibility using the Registrar's criteria through PHP API validation.

### Deployment
The frontend calls the API through `/api`. The Vercel rewrite in `frontend/vercel.json` forwards those requests to the PHP API hosted on InfinityFree; keep its destination aligned with the deployed backend URL. The backend's `frontend_origin` must exactly match the Vercel site origin, without a trailing slash.
