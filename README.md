The Green Garden Schools Online Classes

A modern, responsive, Zoom-inspired online classroom platform built for The Green Garden Schools, connecting Parents, Learners (Grades 7, 8, and 9), and Teachers using HTML5, Tailwind CSS, Vanilla JavaScript, Supabase (Authentication, PostgreSQL, Realtime), and PeerJS (WebRTC audio, video, and live classroom signaling).

Portals & Access Rules

Parents Portal (parents.html)

Parent registration and sign-in linked to Supabase Auth (storageKey: 'tggsocauth').

Modal-driven Declare Learner form for Grades 7, 8, and 9 (Full Name, Gender, Email, Grade, Admission Number, Password) with Edit and Delete CRUD actions.

Class Attendance view tracking when declared learners join and leave live classes.

Account Settings view with modal profile editing and navigation to the Students Portal.

Learners Portal (learners.html)

Sign-in only (no self-registration) using Email, Admission Number, and Password created by a parent.

Isolated learner experience with no links to other portals.

Grade-filtered Dashboard and Live Lessons, Read-Only Profile, and a Fullscreen Zoom-Style Classroom with auto-closing sidebar, left Chat / People tabbed panel, Teacher Spotlight stage with participant Pinning, right Emoji Reactions & Raise Hand rail, and automatic attendance logging.

Teachers Portal (teachers.html)

Faculty sign-in and modal registration with #num,grade identifier, Grade (7, 8, 9), Stream (East, West, South, North), and multi-select subjects (Maths, CAS, English, Kiswahili, CRE, Science, SST, Pre-Tech).

Dashboard, grade-wide Students Directory, Faculty Settings, and Start Live Class (automatically open to All Streams for the selected grade) featuring participant pinning, audio muting, removal/banning, .webm screen recording, and class-end synchronization.

Includes quick navigation to the Parents Portal.

Project Structure

green-garden-online-classes/
├── supabase/
│   └── schema.sql              # PostgreSQL tables, indexes, RLS policies, and Realtime setup
├── parents.html                # Parents portal: Auth, Learner CRUD, Attendance log, Settings
├── learners.html               # Learners portal: Sign-in, Dashboard, Read-Only Profile, Fullscreen Classroom
├── teachers.html               # Teachers portal: Auth, Dashboard, Students Directory, Live Class Host
├── README.md                   # Platform overview, setup steps, and testing guide
└── LICENSE                     # MIT License


Setup & Deployment

Provision the Database:

Open your Supabase project's SQL Editor and run supabase/schema.sql to create parents, learners, teachers, classes, and class_attendance along with indexes, RLS policies, and Realtime publication.

Serve Over HTTP / HTTPS:

Run a static server (such as npx serve . or VS Code Live Server) so browser media permissions (getUserMedia, getDisplayMedia), Fullscreen API, and WebRTC/PeerJS operate properly.

Testing Checklist

[ ] Parents Portal: Sign up/sign in, declare learners in Grades 7, 8, and 9 via modal, edit and delete learners, inspect class attendance logs, and verify only the Students Portal link is shown.

[ ] Learners Portal: Verify no self-registration or cross-portal links appear; sign in with parent-declared credentials; check read-only profile; join a live class and confirm fullscreen mode, sidebar auto-collapse, teacher spotlight, pinning, chat, reactions, and attendance tracking.

[ ] Teachers Portal: Register/sign in with subjects; confirm All Streams is preselected when launching a live class; test pinning, muting, removing/banning a learner, .webm recording download, and ending the class for everyone.
