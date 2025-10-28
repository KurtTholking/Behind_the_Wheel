# Overview

This is a React Native web application built with Expo that implements a Behind-the-Wheel Practice Log for tracking driving practice hours. The app helps users log and track their 30 hours of required practice driving, including the mandatory 10 hours of nighttime practice, across 10 different skill categories.

The application features:
- User authentication with login screen
- Progress overview dashboard with circular progress indicators for total hours, day hours, and night hours
- 10 practice session categories based on Texas TDLR requirements
- Modal-based hour logging system with +/- buttons for 15-minute increments
- Tappable session cards to view detailed practice history
- Individual log entry tracking with timestamps
- Real-time progress tracking and validation
- Automatic data persistence using localStorage
- Completion badge when requirements are met (30 total hours, 10 night hours)
- Custom steering wheel logo branding

# Recent Changes

**October 28, 2025**: Fixed iOS black screen issue
- Updated root layout to properly use Expo SplashScreen API
- Splash screen now stays visible while fonts load, preventing black screen
- Added error handling for splash screen operations to avoid unhandled promise warnings
- Added font loading error logging for better observability
- App now properly displays splash screen on iOS until fully initialized

**October 26, 2025**: Fixed mobile compatibility warnings and errors
- Replaced deprecated SafeAreaView from react-native with SafeAreaView from react-native-safe-area-context
- Installed AsyncStorage for mobile data persistence (@react-native-async-storage/async-storage)
- Created cross-platform storage abstraction supporting both web (localStorage) and mobile (AsyncStorage)
- Updated all data persistence to use async/await pattern for mobile compatibility
- Fixed localStorage errors on mobile by detecting platform and using appropriate storage API
- App now fully works on both web and iOS mobile builds

**October 19, 2025**: Fixed iOS build configuration for mobile deployment
- Updated AppDelegate.swift to Expo SDK 54 modern pattern
- Removed deprecated reactNativeFactory and reactNativeDelegate references
- Cleaned iOS build artifacts for fresh EAS builds
- Verified iOS configuration works with EAS Build for mobile preview
- App now supports both web (Replit) and mobile (iOS via EAS) deployments

**October 19, 2025**: Added name collection and display
- Sign-up form now collects first and last name
- Account menu displays user's full name above email address
- Test account updated with name: John Doe (john.doe@example.com / Pass1234)
- User data (name + email) stored in localStorage for persistence
- Name fields required during sign-up with validation

**October 19, 2025**: Made total hours progress indicator 50% larger (150px vs 100px)
- Total hours circle now more prominent than day/night hours indicators
- Dynamic sizing system allows flexible indicator sizes

**October 19, 2025**: Added account menu in header
- Replaced logout button with account menu icon (person-circle)
- Account menu displays user's email address
- Menu includes Settings option (placeholder functionality)
- Menu includes Logout option with red text styling
- Dropdown menu positioned in top-right corner with shadow

**October 19, 2025**: Updated authentication to use email addresses
- Changed username field to email with proper validation
- Added test account: john.doe@example.com / Pass1234
- Email format validation using regex pattern
- Updated login error messages to specify invalid credentials

**October 19, 2025**: Added sign up option and social login buttons
- Added toggle between "Log In" and "Sign Up" modes on authentication screen
- Integrated Apple login button with Apple icon
- Integrated Google login button with Google icon
- Social login buttons display informational alert (OAuth setup required for full functionality)
- "Don't have an account?" / "Already have an account?" toggle link

**October 19, 2025**: Added entry history tracking and viewing
- Updated data model to store individual log entries with timestamps instead of just totals
- Made session cards tappable to view practice history
- Created history modal showing all entries for each session with dates and times
- Added automatic migration from old data format to new entry-based format
- Display entry count on each session card
- History shows day/night hours with sun/moon icons for each entry
- Empty state message when no entries exist for a session

**October 19, 2025**: Added login screen and custom branding
- Implemented login screen with username/password authentication
- Login state persists across sessions using localStorage
- Added logout button in header (replaces user icon when logged in)
- Integrated custom steering wheel logo (btw-logo.jpg) throughout the app
- Login form includes input validation and error messaging

**October 19, 2025**: Added time increment controls
- Replaced text input with +/- increment buttons for easier time entry
- Each click adds or removes 15 minutes (0.25 hours)
- Time displays in user-friendly format (e.g., "1 hr 30 min")
- Minus button disabled when time is zero

**October 18, 2025**: Complete rebuild of the app
- Redesigned home screen to match Texas TDLR Behind-the-Wheel Practice Log requirements
- Implemented 10 practice session categories with recommended hours
- Created progress overview with circular indicators showing total/day/night hours
- Added modal interface for logging practice hours
- Implemented localStorage persistence for saving logged hours across sessions
- Configured build workflow using Expo export and serve on port 5000
- Set up static web hosting for optimal Replit deployment

# User Preferences

Preferred communication style: Simple, everyday language

# Project Architecture

## Frontend Architecture

**Framework**: Expo 54 with React Native 0.81.4 and React 19.1.0

The application uses Expo's file-based routing system (`expo-router`) for navigation:
- Main screen: `/app/(tabs)/index.tsx` - Driving Practice Log interface
- Explore screen: `/app/(tabs)/explore.tsx` - Default Expo template screen
- Tab navigation managed via `app/(tabs)/_layout.tsx`

**State Management**:
- Local component state using React hooks (useState, useEffect)
- Authentication state:
  - isLoggedIn state persisted to localStorage
  - Email and password inputs with validation
  - Email format validation using regex
  - Test account credentials: john.doe@example.com / Pass1234
  - Conditional rendering based on login status
- Practice session data structure:
  - 10 predefined sessions with recommended hours
  - Tracks day hours and night hours separately per session
  - Real-time calculation of total hours, day hours, and night hours
- localStorage persistence: All logged hours and authentication state automatically saved to browser storage and restored on page load

**UI Component Pattern**:
- Custom styled components using React Native StyleSheet
- Modal-based hour logging interface
- Circular progress indicators for visual tracking
- Color scheme: Blue (#2563eb) for primary elements, Orange (#f59e0b) for day hours
- SafeAreaView for proper mobile display
- ScrollView for content overflow handling

## Practice Sessions

Based on Texas TDLR requirements, 10 practice categories totaling 30 recommended hours:

1. Getting Ready, Starting, Placing Vehicle in Motion, and Stopping (2 hours)
2. Moving, Stopping, Steering, Knowing Where You Are (3 hours)
3. Backing (1 hour)
4. Turning, Lane Position, and Visual Skills (4 hours)
5. Searching Intended Path of Travel (3 hours)
6. Parking (1 hour)
7. Turnabouts (2 hours)
8. Multiple Lane Roadways (4 hours)
9. City Driving (5 hours)
10. Expressway/Freeway Driving (5 hours)

## Build & Deployment

**Build Process**:
- Uses Metro bundler (configured in app.json)
- Static output generation with `npx expo export --platform web`
- Output directory: `dist/`
- Optimized for web deployment

**Development Workflow**:
- **Workflow Name**: Web Server
- **Command**: `npm run web:serve` (serves static dist folder on port 5000)
- **Port**: 5000 (required for Replit environment)
- **Server**: Uses `serve` package for static file hosting

**Why Static Build**:
- Expo's Metro dev server doesn't support custom port configuration
- Replit requires port 5000 for web access (only non-firewalled port)
- Static build with `serve` provides reliable port binding

## Cross-Platform Support

**Primary Target**: Web (React Native Web)

**Web Configuration** (app.json):
- Bundler: Metro (not webpack)
- Output: Static
- Favicon: Custom favicon in assets

**Icons**: Using @expo/vector-icons (Ionicons) for UI elements

## Data Model

**LogEntry Interface**:
```typescript
{
  id: string
  date: string (ISO timestamp)
  dayHours: number
  nightHours: number
}
```

**PracticeSession Interface**:
```typescript
{
  id: number
  title: string
  recommendedHours: number
  entries: LogEntry[]
}
```

**Data Structure**:
- Each practice session contains an array of log entries
- Each entry tracks date/time, day hours, and night hours separately
- Total hours are calculated dynamically from entries
- Automatic migration from old format (dayHours/nightHours) to new format (entries array)

**Validation Rules**:
- Only 1 hour per day counts toward the 30-hour requirement (per TDLR rules)
- Minimum 10 night hours required for provisional license eligibility
- Displays completion badge when both requirements met

## External Dependencies

### Core Framework
- **expo** (~54.0.9): Core Expo platform
- **expo-router** (~6.0.7): File-based navigation
- **react**: 19.1.0
- **react-native**: 0.81.4
- **react-native-web**: ^0.21.0

### UI Components
- **@expo/vector-icons** (~15.0.2): Ionicons for icons
- **react-native-safe-area-context** (~5.6.0): Safe area handling

### Navigation
- **@react-navigation/native** (~7.1.6): Navigation framework
- **@react-navigation/bottom-tabs** (~7.3.10): Bottom tab navigator

### Development & Build
- **serve** (^14.2.5): Static file server for production web builds
- **typescript** (~5.9.2): Type safety

## Notable Features

- **User authentication**: Login screen with email/password validation and persistent login state
  - Email format validation
  - Test account: john.doe@example.com / Pass1234
- **Custom branding**: Steering wheel logo displayed on login screen and main header
- **Entry history tracking**: Individual log entries with timestamps for each practice session
- **Tappable session cards**: Click any session to view complete history of all logged entries
- **History modal**: Detailed view showing date, time, and hours for each entry with sun/moon icons
- **Data persistence**: All logged hours and login state automatically saved to browser localStorage and restored on reload
- **Auto-calculated totals**: Real-time updates of total/day/night hours across all sessions
- **Completion tracking**: Visual badge when 30 hours total + 10 night hours achieved
- **Modal input**: Clean interface for logging hours without cluttering main screen
- **Progress visualization**: Circular progress indicators matching Texas TDLR design guidelines
- **Decimal precision**: Supports fractional hours (e.g., 0.5 hours)
- **Logout functionality**: Easy logout button in header to switch users
- **Data migration**: Automatic conversion from old data format to new entry-based system

## Development Notes

**To rebuild after code changes**:
1. Run `npx expo export --platform web` to rebuild dist folder
2. Restart the "Web Server" workflow

**Data Storage**:
- Currently uses browser localStorage for persistence
- Data is stored locally in the user's browser
- To clear all data, users can clear browser data for the site
- For multi-device sync, consider upgrading to Replit Database or cloud storage

**Future enhancements**:
- Date tracking for each practice session
- Adult supervisor signature/initials field
- Data export/import for backup (JSON or CSV)
- PDF export of completed log matching TDLR format
- Email/print functionality
- Multi-device sync via cloud database
- Integration with Texas DPS systems
