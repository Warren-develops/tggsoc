
# The Green Garden Schools Online Classes

A modern, responsive, Zoom-inspired online classroom platform built for **The Green Garden Schools**, connecting **Parents**, **Learners (Grades 7, 8, and 9)**, and **Teachers** using:

- **HTML5**
- **Tailwind CSS**
- **Vanilla JavaScript**
- **Supabase** (Authentication, PostgreSQL, Realtime)
- **PeerJS** (WebRTC audio, video, and live classroom signaling)

---

## Portals & Access Rules

### 1. Parents Portal (`parents.html`)

- Parent registration and sign-in linked to Supabase Auth (`storageKey: 'tggsocauth'`).
- Modal-driven **Declare Learner** form for **Grades 7, 8, and 9**.
- Learner registration fields:
  - Full Name
  - Gender
  - Email
  - Grade
  - Admission Number
  - Password
- Full learner CRUD functionality:
  - Create
  - Read
  - Update
  - Delete
- **Class Attendance** view tracking when declared learners join and leave live classes.
- **Account Settings** view with modal profile editing.
- Navigation to the **Students Portal**.

### 2. Learners Portal (`learners.html`)

- Sign-in only (no self-registration).
- Authentication requires:
  - Email
  - Admission Number
  - Password created by a parent.
- Isolated learner experience with no links to other portals.
- Grade-filtered **Dashboard** and **Live Lessons**.
- **Read-Only Profile**.
- Fullscreen Zoom-style classroom featuring:
  - Auto-closing sidebar.
  - Left **Chat / People** tabbed panel.
  - **Teacher Spotlight** stage.
  - Participant **Pinning**.
  - Right **Emoji Reactions & Raise Hand** rail.
  - Automatic attendance logging.

### 3. Teachers Portal (`teachers.html`)

- Faculty sign-in and modal registration.
- Teacher identifier format: `#num,grade`.
- Registration fields:
  - **Grade:** 7, 8, 9.
  - **Stream:** East, West, South, North.
  - **Subjects (multi-select):**
    - Maths
    - CAS
    - English
    - Kiswahili
    - CRE
    - Science
    - SST
    - Pre-Tech

- **Dashboard**.
- Grade-wide **Students Directory**.
- **Faculty Settings**.
- **Start Live Class** functionality:
  - Automatically opens to **All Streams** for the selected grade.
  - Participant pinning.
  - Audio muting.
  - Participant removal and banning.
  - `.webm` screen recording.
  - Class-end synchronization.
- Quick navigation to the **Parents Portal**.

---

## Project Structure

```text
green-garden-online-classes/
│
├── supabase/
│   └── schema.sql
│       # PostgreSQL tables, indexes, RLS policies,
│       # and Realtime setup
│
├── parents.html
│   # Parents portal: Auth, Learner CRUD,
│   # Attendance log, Settings
│
├── learners.html
│   # Learners portal: Sign-in, Dashboard,
│   # Read-Only Profile, Fullscreen Classroom
│
├── teachers.html
│   # Teachers portal: Auth, Dashboard,
│   # Students Directory, Live Class Host
│
├── README.md
│   # Platform overview, setup steps,
│   # and testing guide
│
└── LICENSE
    # MIT License
```

---

## Setup & Deployment

### 1. Provision the Database

1. Open your Supabase project.
2. Navigate to the **SQL Editor**.
3. Open `supabase/schema.sql`.
4. Run the SQL script.

This creates the following database tables:

- `parents`
- `learners`
- `teachers`
- `classes`
- `class_attendance`

It also configures:

- Database indexes.
- Row Level Security (RLS) policies.
- Realtime publication.

### 2. Serve Over HTTP / HTTPS

Run a static server so browser APIs can operate correctly.

Supported options include:

**Using Node.js:**

```bash
npx serve .
```

**Using VS Code:**

Install and launch the **Live Server** extension.

HTTP/HTTPS hosting is required for browser media permissions and classroom functionality, including:

- `getUserMedia`
- `getDisplayMedia`
- Fullscreen API
- WebRTC / PeerJS

---

## Testing Checklist

### Parents Portal

- [ ] Sign up and sign in.
- [ ] Declare learners in Grades 7, 8, and 9 using the modal.
- [ ] Edit declared learners.
- [ ] Delete declared learners.
- [ ] Inspect class attendance logs.
- [ ] Verify only the Students Portal link is shown.

### Learners Portal

- [ ] Verify there is no self-registration.
- [ ] Verify no cross-portal links appear.
- [ ] Sign in using parent-declared credentials.
- [ ] Check the read-only profile.
- [ ] Join a live class.
- [ ] Confirm fullscreen mode.
- [ ] Confirm sidebar auto-collapse.
- [ ] Test teacher spotlight.
- [ ] Test participant pinning.
- [ ] Test classroom chat.
- [ ] Test emoji reactions.
- [ ] Test attendance tracking.

### Teachers Portal

- [ ] Register and sign in with subjects.
- [ ] Confirm **All Streams** is preselected when launching a live class.
- [ ] Test participant pinning.
- [ ] Test audio muting.
- [ ] Test removing and banning a learner.
- [ ] Test `.webm` recording and download.
- [ ] Test ending the class for everyone.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Portal structure |
| Tailwind CSS | Responsive styling |
| Vanilla JavaScript | Application logic |
| Supabase Auth | Authentication |
| PostgreSQL | Database |
| Supabase Realtime | Live data synchronization |
| PeerJS | WebRTC communication |
| WebRTC | Audio and video |
| Browser Media APIs | Screen sharing and recording |

---

**Project:** The Green Garden Schools Online Classes  
**License:** MIT  
**Platform:** Web-based online classroom
