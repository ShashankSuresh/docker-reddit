
# Operative Tortoise - Social Media Platform

This repository contains a comprehensive social media platform with features similar to Reddit, including synthetic event tracking for AI agent training. The platform provides a full-featured social interaction system with posts, comments, communities, and real-time chat.

## Documentation

For comprehensive documentation about the platform, please refer to these (to-be-created) documents:

- **[Feature Overview](docs/project-feature-overview.md)** - Complete feature inventory and implementation status
- **[User Flow Documentation](docs/user-flow-documentation.md)** - Detailed user interaction flows and workflows
- **[Backend API Specification](docs/backend-api-specification.md)** - Complete API endpoint documentation
- **[Frontend Architecture Guide](docs/frontend-architecture-guide.md)** - Frontend components and structure
- **[Synthetic Event Tracking](docs/synthetic-event-tracking-spec.md)** - Event logging and tracking implementation

## Getting Started

### Prerequisites
- Docker and Docker Compose installed
- Node.js 18+ (for local development)
- Python 3.10+ (for local development)

### Quick Start
```bash
# Clone the repository
git clone <repository-url>
cd operative-tortoise-0005

# Start the application
docker-compose up --build

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Documentation: http://localhost:8000/docs
```

### Creating a User
After starting the application, navigate to `http://localhost:3000/register` to create a new user account. Once registered, you can log in with your new credentials.

### Docker Deployment

#### Docker Compose Configuration
The application uses Docker Compose for orchestrating both frontend and backend services. The configuration includes:

- **Frontend Service**: Next.js application running on port 3000
- **Backend Service**: FastAPI application running on port 8000
- **Environment Variables**: Configurable through the `docker-compose.yaml` file.
- **Networking**: Both services are connected on a shared bridge network.

#### Development Dockerfiles

**Backend Dockerfile**:
- Uses `python:3.10` base image.
- Installs dependencies from `requirements.txt`.
- Runs the server with `--reload` for hot-reloading during development.

**Frontend Dockerfile**:
- Uses `node:18-alpine` base image.
- Installs npm dependencies.
- Builds the Next.js application.
- Starts the application with `npm start`.

#### Environment Configuration
The following environment variables can be configured in the `docker-compose.yaml` file to customize the application's behavior.

```bash
# Backend environment variables
SECRET_KEY=dev_secret_key                     # Secret key for signing JWTs
ALGORITHM=HS256                               # Algorithm used for JWT signing
ACCESS_TOKEN_EXPIRE_MINUTES=30                # Lifespan of a user's access token in minutes
DATABASE_URL="sqlite:///data/app.db"          # Connection string for the database

# Frontend environment variables
NEXT_PUBLIC_API_URL=http://localhost:8000/api       # Full URL for the backend API endpoints
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000       # Base URL for the backend (e.g., for static assets)
```

#### Docker Commands
```bash
# Build and start in detached mode
docker-compose up --build -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild a specific service
docker-compose up --build -d backend

# Execute commands in a running container
docker-compose exec backend python -m pytest
docker-compose exec frontend npx eslint .
```

## Application Overview

This application is a feature-rich social media platform that mimics the core functionalities of Reddit. It allows users to create content, engage in discussions, and build communities around specific topics, providing a comprehensive environment for training and evaluating AI agents on complex social interactions.

### Core Social Features

#### Community & Feed Management
- **Community Creation**: Users can create their own communities (subreddits) with unique names and descriptions.
- **Community Membership**: Users can join, and leave communities to tailor their content experience.
- **Personalized Feeds**: The main homepage provides a custom feed that aggregates the top posts from all joined communities.
- **Dedicated Community Pages**: Each community has its own page (e.g., `/r/community_name`) that displays a feed of posts exclusive to that community.
- **Community Types**: Supports different community privacy settings, such as public (visible to all) and restricted (posting limited to members).

#### Content Creation & Interaction
- **Rich Content Posts**: Users can create various types of posts, including text-only, link-based, and posts with mock image or video uploads.
- **Voting System**: A robust upvote/downvote system for both posts and comments, which influences content visibility and ranking.
- **Detailed Post View**: A dedicated page for each post that shows its full content and a nested, threaded comment section.
- **Comment System**: Users can post top-level comments on posts or reply to other comments, creating deep conversation threads.
- **Real-time Updates**: The UI reflects new votes and comments without requiring a page refresh, powered by WebSockets.

#### User Profile Management
- **Public User Profiles**: Each user has a profile page (`/u/username`) that showcases their post and comment history.
- **User Settings**: A dedicated settings page where users can customize their profile information and application preferences.
- **Content Ownership**: Users have control over the content they create, with the ability to edit or delete their own posts and comments.

### Social & Communication Features

#### Real-time Chat System
- **Direct Messaging**: Users can initiate private, one-to-one conversations with other users for direct communication.
- **Community Chat Rooms**: Each community features a live chat room where members can engage in real-time, group discussions.
- **WebSocket-Powered**: The chat system is built on WebSockets to ensure low-latency message delivery and a seamless interactive experience.

#### Mock Notification System
- **Real-time Alerts**: The backend is equipped to simulate a notification system, providing alerts for events like replies to a user's comments or posts.
- **User Mentions**: The system can be extended to support notifications for when a user is mentioned in a post or comment.

#### Global Search Functionality
- **Cross-Platform Search**: A powerful search bar allows users to find content across the entire application.
- **Filtered Search**: Users can search for specific posts, comments, communities, or other users.
- **Content Discovery**: The search feature serves as a key tool for users to discover new communities and interesting discussions.

### Security & Privacy Features

#### Advanced Authentication
- **JWT-based Sessions**: User authentication is handled via secure, stateless JSON Web Tokens (JWT) that are sent with API requests.
- **Secure Password Storage**: All user passwords are securely hashed using a strong, one-way algorithm before being stored in the database.
- **Session Management**: The system provides clear login and logout flows, ensuring users can securely manage their sessions.

#### Privacy Controls
- **Content Control**: Users have direct control over the posts and comments they create.
- **Profile Management**: Users can manage the information displayed on their public profile through the settings page.

### UI/UX Features

#### Responsive Design
- **Cross-Device Compatibility**: The user interface is fully responsive and designed to work seamlessly across desktops, tablets, and mobile devices.
- **Modern UI Toolkit**: The frontend is built with Tailwind CSS, ensuring a modern, clean, and consistent look and feel.

#### Component-Based Architecture
- **Reusable Components**: The frontend is built using a component-based architecture (React/Next.js), promoting code reuse and maintainability.
- **UI Library**: Leverages `shadcn/ui` for a set of pre-built, accessible, and themeable UI components like modals, buttons, and forms.

#### Light & Dark Theme
- **Theme Toggling**: Users can switch between a light and dark theme to suit their visual preference.
- **Persistent Choice**: The selected theme is saved locally, so it persists across user sessions.
- **System Preference Detection**: The application can automatically detect and apply the user's operating system theme preference upon their first visit.

## Mock Data

The application comes pre-populated with comprehensive, realistic mock data generated by `backend/seed.py`:

### Users
- 20 procedurally generated users with random usernames.

### Content
- 10 procedurally generated communities.
- 100 posts with titles, content, and random images/videos.
- A variable number of comments (0-5) for each post.

## API Endpoints

The backend provides a RESTful API with the following resource categories:

- **Authentication**: `/api/auth` (login, register)
- **Posts**: `/api/posts`
- **Comments**: `/api/comments`
- **Votes**: `/api/votes`
- **Communities**: `/api/communities`
- **Users**: `/api/users`
- **Search**: `/api/search`
- **Chat**: `/api/chat` (WebSocket endpoints)
- **Notifications**: `/api/notifications`
- **Custom Feeds**: `/api/custom-feeds`
- **Synthetic (Event Tracking)**: `/api/synthetic`

A full, interactive API documentation is available via Swagger UI at `http://localhost:8000/docs`.

## Frontend Pages

### Public Pages
- `/` - Home page with a feed of posts.
- `/login` - Secure user login.
- `/register` - New user registration.

### Core Application Pages
- `/r/[community]` - Page for a specific community.
- `/r/[community]/comments/[postId]` - View a post and its comments.
- `/u/[username]` - User profile page.
- `/submit` - Page to create a new post.
- `/settings` - User settings and preferences.
- `/log-tracker` - A page to view synthetic events being logged.

### Real-time Pages
- `/r/[community]/chat` - Live chat for a community.
- `/u/[username]/message` - Direct messaging with a user.

## Event Tracking

Every user interaction is tracked for potential AI agent training via a `LoggingProvider`.

### Tracked Events
- **Page views**: Capturing navigation across the site.
- **Button clicks**: Logging all major interactive elements.
- **Form submissions**: Tracking user inputs.
- **API calls**: Monitoring frontend-to-backend communication.

These events can be viewed in real-time on the `/log-tracker` page.

## Architecture

- **Frontend**: Next.js, React, TypeScript, Tailwind CSS
- **Backend**: FastAPI, Python 3.10, SQLAlchemy ORM
- **Database**: SQLite for simplicity and portability.
- **Authentication**: JWT-based session management.
- **Real-time**: WebSockets for chat and live updates.

## Development Features

- **Hot Reload**: Both frontend and backend automatically reload on code changes.
- **Mock Data Seeding**: A script to populate the database with realistic data.
- **API Documentation**: Auto-generated, interactive Swagger UI.
- **Type Safety**: TypeScript on the frontend for robust code.

## Future Scope

The following is a list of potential features and enhancements that could be implemented to further enrich the platform:

- **Advanced User Profiles**:
  - **Profile Pictures & Bios**: Allow users to upload profile pictures/avatars and write a short biography.
  - **User Following System**: Implement the ability for users to follow each other, creating a personalized feed of content from followed users.

- **Community Moderation Tools**:
  - **Moderator Roles**: Introduce moderator roles within communities, granting them privileges to manage content and members.
  - **Content Removal**: Allow moderators to remove posts and comments that violate community guidelines.
  - **User Banning**: Enable moderators to temporarily or permanently ban users from their communities.


- **Full-Featured Notification Center**:
  - **Notification Inbox**: Develop a dedicated page or dropdown to view all notifications.
  - **Read/Unread Status**: Track the read/unread state of notifications.
  - **Expanded Notification Types**: Add more notification triggers, such as when a user starts following you, when your post gets an award, or on your account anniversary ("Cake Day").

This application serves as a complete, functional social media platform, making it an ideal environment for testing and training AI agents on complex user interactions.