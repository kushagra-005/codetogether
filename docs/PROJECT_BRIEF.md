# PROJECT: CODETOGETHER — THE ULTIMATE COLLABORATIVE CODING PLATFORM

## 1. Your role and objective

Act as a senior full-stack software engineer, system architect, UI/UX designer, database engineer, cybersecurity engineer and DevOps engineer.

Build a complete, modern, visually extraordinary, production-quality full-stack web application called **CodeTogether**.

CodeTogether is an all-in-one collaborative development platform where developers, students, teams and interviewers can write, execute, debug, review, learn and collaborate on code in real time.

The platform should combine the best concepts of:

- VS Code
- GitHub
- Replit
- Discord
- LeetCode
- Google Docs
- Notion
- Microsoft Teams

However, it must have its own unique design language, branding, identity and functionality. Do not simply clone any existing application.

This project will be used as a flagship software engineering portfolio project, so it must demonstrate strong frontend development, backend development, database design, API integration, real-time communication, authentication, security, artificial intelligence, software architecture and deployment skills.

Do not create just a frontend prototype. Build a genuinely functional full-stack application.

---

## 2. Technology stack

Use the following technology stack unless there is a strong technical reason to modify it.

### Frontend

- React.js
- Vite
- TypeScript
- Tailwind CSS
- Framer Motion
- React Router
- Zustand or React Context API
- TanStack Query
- Monaco Editor
- Lucide React icons
- Recharts
- React Hook Form
- Zod validation
- dnd-kit for drag-and-drop functionality

### Backend

- Node.js
- Express.js
- TypeScript
- REST APIs
- Socket.IO
- Middleware-based architecture
- Zod for server-side validation
- Swagger/OpenAPI documentation

### Database and storage

- PostgreSQL
- Supabase for hosted database, authentication and storage
- Prisma ORM or an appropriate typed PostgreSQL data-access layer
- Database migrations
- Database indexes
- Relational database design
- Optional Redis for caching, rate limiting and presence management

### Authentication

- Supabase Auth or an equivalent secure authentication solution
- Email and password authentication
- Google OAuth
- GitHub OAuth
- Secure session management
- Role-based access control

### Real-time collaboration

- Socket.IO
- WebSockets
- Yjs CRDT for conflict-free collaborative editing
- Real-time presence awareness
- Cursor synchronization

### External integrations

- GitHub API
- Judge0 or another isolated code execution service
- Gemini API or OpenAI API for AI coding assistance
- Nodemailer or Resend for emails
- WebRTC for optional audio/video communication
- Cloudinary or Supabase Storage for file uploads

### Development and deployment

- Git and GitHub
- ESLint
- Prettier
- Vitest
- Supertest
- Playwright
- Docker
- Docker Compose
- GitHub Actions
- Vercel for frontend deployment
- Render or an equivalent persistent Node.js hosting provider for backend deployment

Keep Redis, Docker-based deployment and other advanced infrastructure optional for local development whenever possible.

Use mutually compatible stable dependency versions. Do not unnecessarily introduce multiple libraries that solve the same problem.

---

## 3. Branding and visual identity

Application name: **CodeTogether**

Tagline: **Code alone. Build together. Create anything.**

Alternative slogan: **Where developers connect, collaborate and create.**

Create a unique custom logo using SVG that represents coding, collaboration and connectivity.

The application should look like a premium futuristic developer SaaS platform.

### Design requirements

- Default premium dark theme
- Fully functional light theme
- Multiple editor themes
- Deep black and charcoal backgrounds
- Electric violet and cyan accent colors
- Subtle gradients
- Glassmorphism where appropriate
- Modern typography
- Smooth micro-interactions
- Animated buttons
- Beautiful hover effects
- Interactive cards
- Responsive layouts
- Custom scrollbars
- Animated loading indicators
- Skeleton loaders
- Professional empty states
- Toast notifications
- Smooth page transitions
- Resizable panels
- Collapsible sidebars
- Accessible focus indicators

Use modern developer-oriented fonts such as JetBrains Mono for code and Inter or an equivalent font for the interface.

Avoid excessive gradients, unnecessary animations and generic AI-generated dashboard layouts.

Maintain strong visual hierarchy, readability and accessibility.

The desktop experience should feel like a professional IDE. Mobile and tablet versions should provide usable responsive layouts.

---

## 4. Landing page

Build a spectacular public landing page.

Include:

- Animated hero section
- Interactive background inspired by code and connected nodes
- Large animated heading
- Typing animation
- Interactive collaborative editor demonstration
- Simulated live developer cursors clearly labeled as a demonstration
- Animated feature cards
- Product workflow explanation
- Supported programming languages
- Technology stack showcase
- Collaboration demonstration
- AI assistant demonstration
- Coding challenge preview
- Developer community section
- Frequently asked questions
- Call-to-action buttons
- Login and signup buttons
- Professional footer
- GitHub repository link
- Documentation link
- Privacy policy
- Terms of service

Add subtle scroll-triggered animations, floating interface elements and polished transitions.

Do not use fake customer testimonials, fake user counts or fabricated statistics.

---

## 5. Authentication and account management

Implement a complete authentication system.

Features:

- Email signup
- Email login
- Google login
- GitHub login
- Email verification
- Forgot password
- Reset password
- Logout
- Persistent authentication sessions
- Protected routes
- Secure account settings
- Username availability checking
- Profile picture upload
- Change password
- Account deletion
- Account data export
- Session management where supported
- Optional multi-factor authentication

Create a user onboarding process where users can select:

- Programming languages
- Skill level
- Areas of interest
- Preferred editor theme
- Development goals
- Whether they are a student, developer, interviewer or mentor

Implement clear validation and helpful error messages.

Never expose private credentials or authentication secrets.

---

## 6. User dashboard

Create a personalized developer dashboard.

Include:

- Welcome message
- Recently opened coding rooms
- Recent projects
- Favorite projects
- Shared projects
- Pending invitations
- Online friends
- Recent notifications
- Continue coding section
- Coding activity heatmap
- Programming language usage
- Coding challenge progress
- Personal achievements
- Upcoming interviews
- Team activity
- Weekly coding goals
- Quick actions

Quick actions should include:

- Create coding room
- Join coding room
- Create project
- Import GitHub repository
- Start coding challenge
- Open AI assistant
- Invite developer

Use actual database-backed statistics rather than fabricated values.

Include search, filters and sorting.

---

## 7. Real-time collaborative coding rooms

This is the core feature of the platform.

Users should be able to create coding rooms and invite other developers.

Support:

- Public rooms
- Private rooms
- Invite-only rooms
- Password-protected rooms
- Temporary coding rooms
- Persistent coding rooms
- Read-only rooms
- Interview rooms
- Educational rooms

Each room should have:

- Unique room ID
- Shareable invitation URL
- Room name
- Description
- Owner
- Members
- Programming language
- Creation date
- Last activity
- Room permissions

Implement the following collaboration features:

- Multiple users editing the same file simultaneously
- Real-time code synchronization
- Conflict-free editing using Yjs
- Individual cursor colors
- Usernames displayed above cursors
- Real-time text selection highlighting
- Online and offline user indicators
- Typing indicators
- Join and leave notifications
- Active file indicators
- Follow another developer's cursor
- Presenter mode
- Read-only spectator mode
- Room locking
- Member removal
- Ownership transfer
- Member permission management

Ensure that two users editing different or overlapping sections of the same document do not overwrite each other's work.

Support reconnection and document resynchronization after temporary network failures.

Persist collaborative documents using a reliable database-backed persistence strategy.

---

## 8. Professional browser-based IDE

Build a complete IDE-inspired coding environment using Monaco Editor.

The workspace should include:

- Left sidebar
- File explorer
- Main code editor
- Editor tabs
- Bottom output panel
- Problems panel
- Right collaboration sidebar
- Optional AI assistant sidebar
- Status bar
- Top navigation and toolbar

### Editor features

- Syntax highlighting
- Line numbers
- IntelliSense where language support permits
- Code autocomplete
- Automatic indentation
- Bracket matching
- Code folding
- Minimap
- Multiple cursors
- Find and replace
- Go to line
- Word wrapping
- Font size adjustment
- Tab size adjustment
- Line highlighting
- Undo and redo
- Code formatting for supported languages
- Keyboard shortcuts
- Fullscreen mode
- Distraction-free coding mode
- Split editor view
- Multiple editor themes
- Custom user preferences
- Automatic saving
- Manual saving
- Unsaved changes indicators

Support multiple languages through the editor and execution service, including:

- C
- C++
- Java
- Python
- JavaScript
- TypeScript
- HTML
- CSS
- SQL
- JSON
- Markdown
- Go
- Rust
- PHP
- Bash

Clearly distinguish languages supported for editing from languages supported for execution.

Implement a command palette similar to professional IDEs.

The command palette should support:

- Opening files
- Switching themes
- Running code
- Searching commands
- Creating files
- Opening settings
- Toggling panels
- Navigating between application sections

Support common keyboard shortcuts on both macOS and Windows.

---

## 9. File and project management

Implement a virtual filesystem for projects.

Features:

- Create files
- Create folders
- Rename files and folders
- Delete files and folders
- Duplicate files
- Move files between folders
- Drag-and-drop organization
- Nested directory structure
- Multiple open editor tabs
- Recently opened files
- Search files by name
- Search text across files
- File icons based on extension
- File upload
- Project ZIP import
- Project ZIP export
- Download individual files
- Upload starter templates
- Restore recently deleted files
- Project duplication
- Project archiving
- Project ownership transfer

Provide starter project templates for:

- HTML, CSS and JavaScript website
- React application
- Node.js application
- C++ program
- Java program
- Python program
- Data structures practice
- Empty project

Implement file size limits, storage quotas, secure filename handling and protection against archive extraction vulnerabilities.

---

## 10. Secure code execution engine

Implement a Run Code feature that executes supported programming languages through an isolated code execution service such as Judge0.

Features:

- Programming language selection
- Runtime selection where available
- Custom standard input
- Standard output
- Standard error
- Compilation error display
- Runtime error display
- Execution status
- Execution time
- Memory usage when reported by the execution provider
- Multiple test cases
- Expected output comparison
- Execution history
- Clear output button
- Copy output button
- Download output
- Stop or cancel execution when the provider supports it
- Execution timeout handling

Implement execution states:

- Queued
- Compiling
- Running
- Accepted
- Wrong answer
- Compilation error
- Runtime error
- Time limit exceeded
- Memory limit exceeded
- Service unavailable

### Critical security requirements

Never execute arbitrary user-submitted code directly inside the Express backend or on the host operating system.

Do not use unrestricted eval, child processes, shell commands or host terminals for user-submitted code.

Use an appropriately isolated execution provider with enforced CPU, memory, time and output limits.

Prevent unauthorized network access and filesystem access through execution environments.

Rate-limit execution requests.

Do not implement a real unrestricted host terminal.

If a terminal-like interface is provided, make it a safe virtual console with clearly defined commands.

If code execution credentials are unavailable, provide a clearly labeled demo mode and explain how to configure the real execution provider.

Never fabricate successful execution results.

---

## 11. Live web development preview

Allow users to preview HTML, CSS and JavaScript projects inside the browser.

Features:

- Live website preview
- Automatic refresh
- Manual refresh
- Responsive preview
- Desktop preview
- Tablet preview
- Mobile preview
- Custom viewport size
- Fullscreen preview
- JavaScript console output
- Preview error messages
- Resizable preview panel

Run untrusted preview code in a properly sandboxed iframe on an isolated origin where appropriate.

Prevent preview code from accessing authentication tokens, parent application data or privileged browser capabilities.

Do not weaken sandbox settings merely to make previews easier.

---

## 12. AI coding assistant

Build an integrated AI assistant inside the coding workspace.

Give the assistant a unique name, such as **CodeMate AI**.

Integrate Gemini or OpenAI through a secure backend service.

### AI capabilities

- Explain selected code
- Explain entire files
- Find potential bugs
- Suggest bug fixes
- Generate code
- Generate functions
- Generate comments
- Explain compiler errors
- Explain runtime errors
- Suggest performance improvements
- Refactor code
- Convert code between languages
- Generate test cases
- Generate documentation
- Generate README files
- Explain data structures
- Explain algorithms
- Analyze time and space complexity
- Suggest alternative approaches
- Generate commit messages
- Review code changes
- Provide coding challenge hints
- Analyze relevant project files

### AI interface

- Streaming responses
- Conversation history
- Markdown rendering
- Syntax-highlighted code blocks
- Copy code button
- Insert code into editor button
- Replace selected code button
- Regenerate response
- Cancel generation
- Clear conversation
- Conversation search
- Context selection

Before applying AI-generated changes, show a diff preview and allow the user to accept or reject changes.

Do not automatically overwrite source files.

Allow users to choose which files are sent to the AI provider.

Exclude credentials, environment files, private keys and other sensitive content from AI requests by default.

Store API keys only on the backend.

Implement request limits, token budgets, graceful error handling and usage tracking.

Treat AI output as untrusted content.

Clearly label AI suggestions as suggestions rather than guaranteed correct solutions.

---

## 13. GitHub integration

Build a meaningful GitHub integration.

Features:

- Connect GitHub account
- Display GitHub profile
- Fetch accessible repositories
- Search repositories
- Display repository metadata
- Display repository languages
- Import repository files
- Import selected branches
- Browse repository folders
- View commit history
- View contributors
- View repository issues
- View pull requests
- Display commit activity
- Compare local project changes with imported files
- Generate commit messages using AI
- Export changes to GitHub
- Create commits with explicit user approval
- Create branches with explicit user approval
- Create pull requests with explicit user approval
- Disconnect GitHub integration

Use least-privilege permissions.

Protect GitHub tokens and never expose them in frontend responses.

Respect API rate limits and repository access permissions.

Never automatically push to GitHub or modify repositories without explicit user action.

Handle GitHub conflicts, expired tokens and network failures gracefully.

---

## 14. Version control and code history

Create an internal project version history system.

Features:

- Automatic code snapshots
- Manual snapshots
- Named checkpoints
- Snapshot timestamps
- Author information
- Change descriptions
- Side-by-side code comparison
- Inline diff viewer
- Highlight added lines
- Highlight removed lines
- Restore previous versions
- Compare two versions
- Project activity timeline
- File-specific version history
- Code review history

Restoring previous versions must create a new recoverable version instead of silently destroying newer work.

Do not claim the internal snapshot system is full Git unless actual Git functionality has been implemented.

---

## 15. Real-time communication system

Build a communication system integrated into coding rooms.

Features:

- Group chat
- Private direct messages
- Room-specific channels
- Message replies
- Mentions
- Emoji reactions
- Code snippet sharing
- Syntax-highlighted messages
- File sharing
- Message editing
- Message deletion
- Message search
- Pinned messages
- Unread message counts
- Typing indicators
- Online status
- Read receipts
- Message timestamps
- Notification preferences

Persist messages in the database.

Implement pagination for long conversations.

Sanitize user-generated content to prevent cross-site scripting.

Include reporting, blocking and moderation capabilities.

---

## 16. Audio, video and screen sharing

Implement an optional communication module using WebRTC.

Features:

- Audio calls
- Video calls
- Microphone mute
- Camera toggle
- Screen sharing
- Call participant list
- Join and leave indicators
- Device selection
- Connection status
- Call duration
- Picture-in-picture where supported

Use Socket.IO for signaling.

Support STUN/TURN configuration.

Require explicit user permission before accessing microphones, cameras or screens.

Provide graceful fallback when browser permissions, TURN infrastructure or network conditions prevent calls.

Start with peer-to-peer calls or small rooms. Do not claim large-scale conferencing support without appropriate media infrastructure.

---

## 17. Collaborative whiteboard

Create a real-time whiteboard for brainstorming, explaining algorithms and designing systems.

Features:

- Freehand drawing
- Pen tool
- Eraser
- Lines
- Arrows
- Rectangles
- Circles
- Text boxes
- Sticky notes
- Color picker
- Stroke width
- Undo and redo
- Zoom
- Pan
- Grid background
- Drag and resize shapes
- Real-time synchronized drawings
- Live user cursors
- Save whiteboard
- Export as PNG
- Export as SVG where supported
- Clear whiteboard with confirmation

Provide optional templates for:

- System architecture
- Database ER diagrams
- Flowcharts
- Data structures
- Algorithm planning
- Brainstorming

Use a suitable Canvas or SVG-based implementation.

---

## 18. Coding challenges and practice arena

Build a coding practice section inspired by competitive programming platforms.

### Challenge categories

- Arrays
- Strings
- Linked lists
- Stacks
- Queues
- Trees
- Graphs
- Searching
- Sorting
- Recursion
- Dynamic programming
- Mathematics
- SQL
- JavaScript
- Object-oriented programming

### Challenge features

- Easy, medium and hard difficulty levels
- Problem statements
- Input and output descriptions
- Constraints
- Examples
- Starter code
- Public test cases
- Hidden test cases
- Custom test cases
- Run code
- Submit solution
- Submission history
- Execution time
- Memory usage
- Accepted and rejected submissions
- AI-generated hints
- Editorial explanations
- Bookmarks
- Tags
- Search and filters
- Progress tracking

Evaluate submissions through the secure execution service.

Keep hidden test cases inaccessible to unauthorized frontend clients.

Include an original, meaningful set of coding problems in the seed database.

Do not copy proprietary problem statements from existing coding platforms.

---

## 19. Competitive coding battles

Create a multiplayer coding competition module.

Features:

- One-versus-one coding battles
- Private competitions
- Public competitions
- Timed contests
- Challenge selection
- Room-based matchmaking
- Countdown timers
- Live submission status
- Scoreboards
- Leaderboards
- Tournament history
- Participant statistics
- Contest creation
- Contest invitations
- Host controls

Use server-authoritative timers and scoring.

Do not trust scores or completion times submitted by clients.

Prevent users from accessing hidden test cases or unauthorized opponent solutions.

---

## 20. Interview preparation and live interview rooms

Create a dedicated technical interview module.

Support:

- Mock coding interviews
- Interviewer and candidate roles
- Private interview links
- Scheduled interviews
- Shared coding editor
- Interview question selection
- Coding timer
- Custom test cases
- Interviewer notes
- Candidate notes
- Whiteboard
- Audio and video calls
- Screen sharing
- Interview feedback
- Evaluation criteria
- Interview history
- Exportable feedback reports

Interviewer-only notes must remain private.

AI assistance should be explicitly configurable by the interviewer.

Clearly show whether AI assistance is allowed during an interview.

Do not implement covert monitoring or recording.

---

## 21. Developer profiles and community

Create public developer profiles with user-controlled privacy settings.

Include:

- Profile picture
- Username
- Biography
- Programming languages
- Skills
- GitHub link
- Portfolio link
- Social links
- Public projects
- Completed challenges
- Achievement badges
- Contribution heatmap
- Coding statistics
- Followers
- Following
- Developer availability

Community features:

- Developer discovery
- Search by skills
- Friend requests
- Follow developers
- Project discovery
- Public project showcase
- Project likes
- Project bookmarks
- Project comments
- Collaboration requests
- Community discussions
- Looking-for-teammates posts

Include privacy controls, moderation tools, reporting and blocking.

---

## 22. Teams and organizations

Allow users to create development teams.

Features:

- Create organization
- Create team
- Invite members
- Remove members
- Team projects
- Team coding rooms
- Team communication channels
- Shared whiteboards
- Team announcements
- Team activity feed
- Team analytics

Support roles such as:

- Organization owner
- Organization administrator
- Team leader
- Developer
- Viewer

Implement authorization on the backend for every protected operation.

Never rely only on frontend visibility to enforce permissions.

---

## 23. Task management and project planning

Add a lightweight project management system.

Features:

- Kanban board
- Drag-and-drop tasks
- To-do column
- In-progress column
- Code review column
- Completed column
- Task priorities
- Task assignments
- Due dates
- Labels
- Subtasks
- Task comments
- Attachments
- Search
- Filters
- Calendar view
- Project progress percentage
- Task activity history

Allow tasks to be linked to project files, coding rooms or GitHub issues.

---

## 24. Code review system

Create a collaborative code review feature.

Include:

- Request code review
- Assign reviewers
- View file differences
- Comment on specific lines
- Reply to review comments
- Resolve discussions
- Approve changes
- Request changes
- Review status tracking
- Review history
- AI-assisted review suggestions
- Notifications for review requests

Do not automatically merge or publish changes.

---

## 25. Gamification system

Make learning and collaboration more engaging.

Features:

- Experience points
- Developer levels
- Daily challenges
- Weekly goals
- Achievement badges
- Coding streaks
- Challenge completion statistics
- Personal milestones
- Optional leaderboards

Example achievements:

- First Hello World
- First Collaboration
- First GitHub Import
- Bug Hunter
- Algorithm Master
- Team Player
- Seven-Day Coding Streak
- Code Reviewer
- Problem Solver
- Open Source Explorer

Award achievements using verified server-side events.

Avoid arbitrary scoring or achievements that can be easily manipulated through client requests.

---

## 26. Notifications and email system

Implement a centralized notification center.

Notifications should include:

- Room invitations
- Team invitations
- Friend requests
- New messages
- Mentions
- Code review requests
- Task assignments
- Upcoming interviews
- Challenge achievements
- Project updates
- GitHub integration errors

Support:

- Read and unread status
- Mark all as read
- Delete notifications
- Notification filters
- Real-time in-app notifications
- Optional browser notifications
- Email notifications
- Notification preferences
- Email unsubscribe settings

Request browser notification permission only after an intentional user action.

---

## 27. Developer analytics dashboard

Build interactive analytics using Recharts.

Include:

- Daily coding activity
- Weekly coding activity
- Monthly coding activity
- Programming language distribution
- Number of projects
- Number of collaborations
- Completed coding challenges
- Accepted submission percentage
- Challenge difficulty distribution
- Code execution statistics
- Collaboration history
- Project completion statistics
- Personal achievements

Provide date filters and meaningful empty states.

Calculate analytics from actual application events.

Avoid invasive tracking. Allow users to control the visibility of their activity.

---

## 28. Global search

Create a universal search system.

Allow users to search:

- Projects
- Files
- Coding rooms
- Developers
- Teams
- Coding challenges
- Messages
- Tasks
- Documentation
- Application settings

Implement:

- Search suggestions
- Keyboard navigation
- Debounced requests
- Recent searches
- Search result categories
- Highlighted matching terms
- Pagination
- Appropriate database indexes

Never return private content belonging to users without permission to access it.

---

## 29. Settings and customization

Create a comprehensive settings area.

Include:

- Account settings
- Profile settings
- Privacy settings
- Security settings
- Notification preferences
- Editor settings
- Theme settings
- Font settings
- Keyboard shortcuts
- Language preferences
- Connected accounts
- GitHub integration settings
- AI assistant preferences
- Accessibility settings
- Data export
- Delete account

Persist user settings across sessions and devices.

---

## 30. Administrative dashboard

Build a protected administrative dashboard.

Include:

- User management
- Room management
- Project management
- Public content moderation
- Reported content
- Account restrictions
- Coding challenge management
- Contest management
- Platform usage statistics
- Code execution usage
- AI API usage
- Error monitoring
- Audit logs
- System health information

Implement carefully scoped administrative permissions.

Log important administrative actions.

Administrators must not receive unrestricted access to private user files or messages merely because they have an administrative role.

---

## 31. Database design

Design a properly normalized relational database.

Create appropriate tables or equivalent models for:

- Users
- Profiles
- User preferences
- Organizations
- Teams
- Team members
- Projects
- Project members
- Files
- File versions
- Project snapshots
- Rooms
- Room members
- Room invitations
- Collaborative documents
- Chat channels
- Messages
- Message reactions
- Whiteboards
- Whiteboard snapshots
- Tasks
- Task comments
- Notifications
- Coding challenges
- Test cases
- Code submissions
- Execution records
- Contests
- Contest participants
- Interviews
- Interview feedback
- Friend requests
- Followers
- Achievements
- User achievements
- AI conversations
- AI messages
- GitHub integrations
- Code reviews
- Review comments
- Bookmarks
- Reports
- Audit logs
- Activity events

Define:

- Primary keys
- Foreign keys
- Unique constraints
- Composite keys where appropriate
- Database relationships
- Cascading behaviors
- Indexes
- Creation timestamps
- Update timestamps
- Soft deletion where useful

Use database transactions for operations requiring atomicity.

Implement authorization policies and row-level security where applicable.

Generate an ER diagram and include it in the project documentation.

Avoid duplicate sources of truth for authentication and user identities.

---

## 32. Backend architecture

Use a clean modular backend structure.

Organize backend code into:

- Routes
- Controllers
- Services
- Repositories or database access modules
- Middleware
- Validation schemas
- Socket handlers
- Authentication modules
- Configuration
- Utilities
- Integrations
- Error handlers
- Tests

Implement:

- Consistent API response structures
- Centralized error handling
- Correct HTTP status codes
- Request validation
- Authentication middleware
- Authorization middleware
- Rate limiting
- Pagination
- Filtering
- Sorting
- Logging
- Health check endpoint
- API versioning
- Request IDs

Create complete Swagger/OpenAPI documentation.

Use asynchronous programming correctly.

Avoid unnecessary microservices. Begin with a clean modular monolith that can be extended later.

---

## 33. Security requirements

Security must be treated as a core feature.

Implement appropriate protections against:

- Cross-site scripting
- SQL injection
- Cross-site request forgery where applicable
- Broken access control
- Insecure direct object references
- Brute-force authentication attempts
- Unauthorized room access
- Unauthorized project access
- Malicious file uploads
- Path traversal
- Archive extraction attacks
- Server-side request forgery
- Sensitive information exposure
- Abuse of AI and execution APIs

Use:

- HTTPS in production
- Secure headers
- Helmet
- Strict CORS configuration
- Input validation
- Output sanitization
- Rate limiting
- Secure authentication cookies or appropriately protected tokens
- Environment variables
- Secret management
- Content Security Policy
- Secure file handling
- Parameterized queries or a safe ORM
- Dependency security scanning

Validate authorization for both HTTP requests and WebSocket events.

Never trust room IDs, user IDs, roles or permissions supplied by clients without server-side verification.

Never expose private API keys.

Never commit real credentials.

Provide a complete `.env.example` file containing placeholder values only.

---

## 34. Performance and reliability

Implement:

- Lazy loading
- Route-based code splitting
- Efficient editor loading
- Debounced search
- Optimistic updates where appropriate
- Database indexing
- Pagination
- Query caching
- Efficient WebSocket messages
- Reconnection handling
- Autosave batching
- Loading states
- Error boundaries
- Retry mechanisms
- Request cancellation
- Duplicate request prevention
- Graceful integration failures
- Database connection management

Ensure the application remains usable when optional integrations are unavailable.

Do not make unsupported claims about performance or scalability.

Measure important operations and document actual results where practical.

---

## 35. Accessibility and responsive design

Ensure:

- Keyboard-accessible controls
- Proper semantic HTML
- Appropriate ARIA labels
- Screen reader support
- Visible focus states
- Sufficient color contrast
- Reduced-motion preference support
- Accessible form validation
- Responsive typography
- Mobile navigation
- Tablet layouts
- Desktop layouts

Do not make essential functionality dependent on hover interactions.

---

## 36. Progressive Web App and offline experience

Where practical, implement:

- Installable PWA
- Application manifest
- App icons
- Service worker
- Offline application shell
- Local draft saving
- Network connection indicators
- Draft recovery
- Reconnection synchronization

Do not cache sensitive authenticated responses indiscriminately.

Clearly indicate when collaborative editing, code execution or other online features are unavailable.

Never silently lose offline edits.

---

## 37. Unique flagship features

Implement the following features to differentiate CodeTogether from ordinary student coding projects.

### A. Ghost Mode

Allow authorized spectators to observe a coding session in read-only mode without distracting editors.

The presence of spectators must be visible to participants.

### B. Code Replay

Record authorized document-editing events and allow users to replay how a solution or project evolved over time.

Include:

- Timeline slider
- Play and pause
- Playback speed
- Author highlighting
- Version markers
- Jump to significant changes

Make recording transparent and configurable.

### C. Developer Time Machine

Allow users to browse project history visually, compare snapshots and restore previous states safely.

### D. AI Code Mentor

Create a learning mode where the AI provides progressive hints instead of immediately revealing the complete solution.

### E. Explain My Code Mode

Generate beginner-friendly explanations for selected code, including:

- Line-by-line explanation
- Variable behavior
- Algorithm explanation
- Time complexity
- Space complexity
- Relevant edge cases

### F. Focus Rooms

Create distraction-free group coding rooms with:

- Pomodoro timers
- Shared session goals
- Optional ambient interface animations
- Progress indicators
- Break reminders

### G. Code Heatmap

Visualize which files and sections receive the most editing activity using recorded edit events.

### H. Project Architecture Visualizer

Generate an interactive visual graph showing relationships between project files, imports and modules.

Support languages incrementally and clearly identify unsupported dependency types.

### I. Smart Bug Board

Allow developers to convert errors into trackable bug reports containing:

- Error messages
- Relevant files
- Reproduction steps
- Assigned developers
- Suggested fixes
- Resolution status

### J. Coding Passport

Create a shareable, privacy-controlled developer achievement page containing:

- Public projects
- Verified challenge completions
- Skills
- Achievements
- Collaboration activity

### K. Interactive Learning Rooms

Allow mentors to explain code using synchronized cursors, whiteboards, presenter mode and read-only student access.

### L. Code Snippet Library

Allow users to save reusable code snippets with language tags, descriptions, search, collections, favorites and sharing permissions.

---

## 38. Project folder structure

Use a maintainable monorepo structure similar to:

```text
CodeTogether/
├── apps/
│   ├── web/
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   ├── features/
│   │   │   ├── hooks/
│   │   │   ├── layouts/
│   │   │   ├── services/
│   │   │   ├── stores/
│   │   │   ├── types/
│   │   │   ├── utils/
│   │   │   └── styles/
│   │   └── public/
│   └── server/
│       ├── src/
│       │   ├── routes/
│       │   ├── controllers/
│       │   ├── services/
│       │   ├── middleware/
│       │   ├── sockets/
│       │   ├── integrations/
│       │   ├── repositories/
│       │   ├── config/
│       │   └── utils/
│       └── tests/
├── packages/
│   ├── shared/
│   ├── database/
│   └── ui/
├── docs/
├── tests/
├── scripts/
├── .github/
│   └── workflows/
├── docker-compose.yml
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── LICENSE
```

Adjust the structure where technically necessary, but maintain separation of concerns and reusable components.

---

## 39. Testing requirements

Implement meaningful automated tests.

### Unit tests

- Utility functions
- Input validation
- Permission logic
- Challenge scoring
- File management logic
- Analytics calculations

### Integration tests

- Authentication
- Project creation
- Room creation
- Invitations
- Database operations
- API authorization
- Chat persistence
- Code execution requests
- File version restoration

### End-to-end tests

- User registration and login
- Create coding room
- Join room from another session
- Edit code simultaneously using two browser contexts
- Verify document synchronization
- Reconnect after disconnection
- Send real-time messages
- Create and edit files
- Execute code using a configured provider
- Submit coding challenge
- Restore a previous version
- Verify that unauthorized users cannot access private projects

Test both successful workflows and failure cases.

Do not report tests as passing unless they have actually been executed successfully.

---

## 40. DevOps and deployment

Provide:

- Development scripts
- Production build scripts
- Environment validation
- Database migration commands
- Seed scripts
- Dockerfiles
- Docker Compose configuration
- GitHub Actions CI workflow
- Automated linting
- Automated type checking
- Automated testing
- Build verification
- Deployment instructions
- Health check endpoints
- Production configuration guide

Document how to deploy:

- Frontend to Vercel
- Backend to Render or another persistent Node.js host
- PostgreSQL database through Supabase
- Storage through Supabase
- Optional Redis
- Optional external execution provider
- Optional TURN infrastructure

Ensure the WebSocket backend is deployed to a hosting environment supporting persistent connections.

Do not deploy services, create paid resources or make external purchases without explicit approval.

---

## 41. Documentation requirements

Create a professional README suitable for a flagship GitHub portfolio project.

Include:

- Project title and logo
- Project description
- Problem statement
- Objectives
- Feature overview
- Technology stack
- Screenshots of the actual application
- System architecture diagram
- Database ER diagram
- User flow diagrams
- API documentation
- Installation instructions
- Environment variable documentation
- Local development instructions
- Test instructions
- Deployment instructions
- Security considerations
- Known limitations
- Future improvements
- Contribution guidelines
- License information

Also create:

- `ARCHITECTURE.md`
- `DATABASE.md`
- `API.md`
- `SECURITY.md`
- `DEPLOYMENT.md`
- `CONTRIBUTING.md`
- `PROJECT_STATUS.md`
- `LEARNING_GUIDE.md`

The learning guide must explain the project in beginner-friendly language, including how React, APIs, databases, authentication, Socket.IO, Yjs, AI integration and code execution work together.

Explain important architectural decisions so that I can confidently discuss this project during technical interviews.

---

## 42. Demo and seed data

Provide realistic seed data for local development.

Include:

- Demo developer accounts
- Sample projects
- Sample coding rooms
- Original coding challenges
- Sample teams
- Sample tasks
- Sample whiteboards
- Sample messages
- Sample achievements

Use clearly identified demonstration data.

Do not include insecure default accounts in production.

Provide a convenient local demo experience without requiring every external API key immediately.

Any simulated integrations must be explicitly labeled as demo or unavailable modes.

---

## 43. Implementation roadmap

Do not attempt to generate every module superficially in a single pass.

Build the application in clearly structured phases.

### Phase 1 — Foundation

- Inspect existing repository
- Establish architecture
- Initialize monorepo
- Configure TypeScript
- Configure frontend and backend
- Configure database
- Create environment validation
- Create design system
- Build landing page
- Implement authentication
- Build dashboard

### Phase 2 — Core coding platform

- Project management
- Virtual filesystem
- Monaco Editor
- Editor tabs
- Editor settings
- Autosave
- Secure code execution integration
- Web development preview

### Phase 3 — Real-time collaboration

- Coding rooms
- Invitations
- Room permissions
- Socket.IO
- Yjs synchronization
- Live cursors
- Presence indicators
- Real-time chat
- Reconnection handling

### Phase 4 — Developer integrations

- AI coding assistant
- GitHub integration
- Code history
- Snapshot system
- Diff viewer
- Code review

### Phase 5 — Learning and communication

- Coding challenges
- Multiplayer contests
- Interview rooms
- Collaborative whiteboard
- Optional WebRTC calls
- Focus rooms

### Phase 6 — Community and productivity

- Developer profiles
- Friends and followers
- Teams and organizations
- Task management
- Notifications
- Global search
- Analytics
- Gamification

### Phase 7 — Flagship features

- Code Replay
- Developer Time Machine
- AI Code Mentor
- Coding Passport
- Code Heatmap
- Architecture Visualizer
- Smart Bug Board
- Snippet Library
- Learning Rooms

### Phase 8 — Production readiness

- Administrative dashboard
- Security audit
- Accessibility improvements
- Responsive design verification
- Performance optimization
- Automated tests
- Docker configuration
- CI/CD
- Documentation
- Deployment configuration

Complete and verify each phase before moving to the next.

Prioritize the core collaborative coding experience over adding decorative or secondary modules.

---

## 44. Mandatory implementation rules

Follow these rules throughout development.

1. Inspect the current repository before modifying files.
2. Preserve existing useful code.
3. Do not delete unrelated user files.
4. Create a detailed implementation plan.
5. Create `PROJECT_STATUS.md` containing every feature and its implementation status.
6. Maintain the status file after completing each module.
7. Implement actual functionality instead of placeholder interfaces.
8. Do not create buttons that do nothing.
9. Do not hardcode fake API responses and present them as real.
10. Use reusable components.
11. Follow clean coding practices.
12. Avoid excessively large components.
13. Keep business logic separate from UI components.
14. Use strongly typed interfaces.
15. Implement proper loading, success and error states.
16. Handle edge cases.
17. Use responsive layouts.
18. Implement backend authorization.
19. Keep sensitive information secure.
20. Write meaningful comments for complex logic.
21. Explain difficult architectural decisions.
22. Test functionality after each major phase.
23. Run linting, type checking, tests and production builds.
24. Fix encountered errors before claiming completion.
25. Never hide known bugs or limitations.
26. Never invent integration credentials.
27. Never falsely report successful tests.
28. Avoid introducing unnecessary paid services.
29. Prefer free or locally configurable development alternatives.
30. Do not perform destructive Git operations.
31. Do not push code to remote repositories without approval.
32. Do not deploy externally without approval.
33. Keep setup compatible with macOS ARM64, Windows and Linux where possible.
34. Provide understandable code that a computer science student can learn from.
35. Make sensible implementation decisions independently unless credentials, costs, irreversible actions or essential requirements require my input.

When external credentials are missing, implement the integration interface, configuration instructions, graceful error states and a clearly labeled development mode where practical.

Do not stop building unrelated functionality because one integration requires credentials.

If the implementation cannot be completed within a single session, leave the repository in a working state and record exactly what is complete, incomplete, blocked and next in `PROJECT_STATUS.md`.

---

## 45. Acceptance criteria

The core application must demonstrate the following complete workflow:

1. A new developer creates an account.
2. The developer logs in.
3. The developer creates a project.
4. The developer creates files and folders.
5. The developer opens the code editor.
6. The developer creates a collaborative coding room.
7. Another developer joins through an invitation link.
8. Both developers edit the same file simultaneously.
9. Their code and cursors synchronize correctly.
10. They communicate through real-time chat.
11. They execute code through the configured isolated execution provider.
12. They receive actual output and errors.
13. Their project is saved persistently.
14. They can reopen the project later.
15. They can compare and restore previous versions.
16. They can request AI coding assistance when configured.
17. Unauthorized users cannot access the private project.
18. The application works after restarting the local development environment.
19. Automated tests verify critical functionality.
20. The repository includes complete setup and architecture documentation.

Only mark a feature as complete when its relevant functionality has been implemented and verified.

---

## 46. Final deliverables

Produce the following:

- Complete working frontend
- Complete working backend
- Database schema
- Database migrations
- Seed data
- Real-time collaboration system
- Authentication system
- Secure code execution integration
- AI assistant integration
- GitHub integration
- Responsive UI
- Automated tests
- Docker configuration
- CI/CD configuration
- Architecture documentation
- API documentation
- Database ER diagram
- Professional README
- Environment configuration template
- Deployment instructions
- Learning guide
- Feature completion tracker

At the end of each implementation session, provide:

- Features implemented
- Important files created or modified
- Commands executed
- Test and build results
- Known issues
- Missing credentials
- Remaining features
- Exact instructions to run the application locally

The final application should look polished enough to showcase on my resume, GitHub profile, portfolio website and during technical interviews.

Make the design extraordinary, the architecture understandable, the functionality genuine and the code maintainable.

Start by inspecting the repository, creating the implementation plan and feature tracker, and then immediately begin implementing Phase 1.

Do not simply return a plan or describe what you would build.

Actually create the project files, implement the application, execute available verification commands and continue through the implementation phases as far as the current environment allows.