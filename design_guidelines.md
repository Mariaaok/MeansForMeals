# Design Guidelines: Means for Meals

## Authentication & User Types

**Authentication Required**: Multi-user system with three distinct user types
- **Collaborating Company**: Creates food offers, manages donations
- **Social Organization**: Browses and captures food donations  
- **Partner Volunteer**: Accepts and completes delivery tasks

**Auth Implementation**:
- Email/password registration with user type selection during onboarding
- Include social login options (Apple Sign-In for iOS, Google Sign-In)
- Onboarding flow to collect: user type, organization name, contact info, location
- Profile verification badge for verified organizations

**Account Management**:
- Profile screen with editable organization details, contact info, location
- Log out option with confirmation
- Delete account nested under Settings > Account > Delete with double confirmation

## Navigation Architecture

**Root Navigation**: Tab Navigation (5 tabs)
- **Offers** (Browse available food donations)
- **My Activity** (My Donations for Companies, My Captures for Organizations, My Tasks for Volunteers)
- **Tasks** (Task assignment and logistics - visible to all user types)
- **Chat** (In-app messaging for coordination)
- **Profile** (User settings and account management)

**Navigation Stack per User Type**:
- Companies: Focus on creating offers and tracking donations
- Organizations: Focus on browsing and capturing offers
- Volunteers: Focus on task completion and delivery tracking

## Screen Specifications

### Offers Screen (All Users)
**Purpose**: Browse available food donations
**Layout**:
- Transparent header with search bar and filter button (right)
- Scrollable feed of offer cards
- Floating action button (FAB) for Companies to create new offer
- Top inset: headerHeight + Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

**Components**:
- Search bar in header for filtering by food type/description
- Filter chips below header (Food Type, Quantity, Distance)
- Offer cards with: photo, company name, food description, food type tag, quantity, pickup time, distance
- Empty state when no offers available

### My Activity Screen (Context-Aware)
**Purpose**: Track donations (Company), captures (Organization), or tasks (Volunteer)
**Layout**:
- Default navigation header with title "My Donations" / "My Captures" / "My Tasks"
- Scrollable list grouped by status
- Top inset: Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

**Components**:
- Status filter tabs: Active, Completed, Cancelled
- Activity cards showing offer details and current status
- Status badges: Available, Captured, In Transit, Delivered, Completed

### Offer Detail Screen (Modal)
**Purpose**: View complete offer information and take action
**Layout**:
- Full-screen modal with close button (top-left)
- Scrollable content area with hero image at top
- Fixed action button at bottom

**Components**:
- Large hero image (full-width)
- Company profile info (name, verification badge, rating)
- Food details: description, type, quantity, portion info
- Pickup details: address, time window, special instructions
- Map view showing pickup location
- Action button: "Capture Offer" (Organizations), "View Donations" (Companies), "Accept Task" (Volunteers)
- Chat button to message the company

### Capture Confirmation Screen (Organizations)
**Purpose**: Confirm donation capture and coordinate pickup
**Layout**:
- Default navigation header with "Confirm Capture" title
- Scrollable form with offer summary at top
- Submit and cancel buttons below form
- Top inset: Spacing.xl
- Bottom inset: insets.bottom + Spacing.xl

**Components**:
- Offer summary card (read-only)
- Pickup confirmation fields: expected pickup time, volunteer assignment option
- Contact information confirmation
- Notes/special requests text area
- "Confirm Capture" button (primary) and "Cancel" button (secondary)

### Create Offer Screen (Companies - Modal)
**Purpose**: Register new food donation
**Layout**:
- Modal presentation with close button (top-left) and "Post Offer" button (top-right)
- Scrollable form
- Top inset: Spacing.xl
- Bottom inset: insets.bottom + Spacing.xl

**Components**:
- Photo upload area with camera integration (tap to add photo)
- Food description text area
- Food type dropdown (Prepared Meals, Fresh Produce, Packaged Goods, Bakery, etc.)
- Quantity input (number and unit)
- Individual portions toggle (Yes/No)
- Pickup time selection (date and time picker)
- Pickup location with map preview
- Special instructions text area

### Tasks Screen (All Users)
**Purpose**: View and manage delivery tasks
**Layout**:
- Default navigation header with "Tasks" title and filter button (right)
- Scrollable list of task cards
- Top inset: Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

**Components**:
- Task filter tabs: Available, Assigned to Me, Completed
- Task cards with: pickup location, delivery location, estimated distance, time window, status
- "Accept Task" button for available tasks (Volunteers)
- Task status indicators: Available, Assigned, In Progress, Completed

### Task Detail Screen (Modal)
**Purpose**: View task logistics and update status
**Layout**:
- Full-screen modal with close button (top-left)
- Map view at top showing route
- Scrollable content below map
- Action buttons at bottom

**Components**:
- Interactive map showing pickup and delivery points with route
- Pickup details: address, contact, time window
- Delivery details: address, contact, time window
- Food details: type, quantity, special handling
- Status update buttons: "Start Pickup", "Confirm Pickup", "Start Delivery", "Complete Delivery"
- Chat button to contact company/organization

### Chat Screen
**Purpose**: Message coordination between users
**Layout**:
- Default navigation header with conversation list title
- Scrollable list of conversation cards
- Top inset: Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

**Components**:
- Conversation cards with: contact name, organization, last message preview, timestamp, unread badge
- Search bar for finding conversations
- Empty state when no messages

### Conversation Screen (Modal)
**Purpose**: Message thread with another user
**Layout**:
- Default navigation header with contact name and back button
- Scrollable message list
- Fixed input area at bottom
- Top inset: Spacing.xl
- Bottom inset: keyboard height or insets.bottom + Spacing.xl

**Components**:
- Message bubbles (left for received, right for sent)
- Timestamp labels
- Text input with send button
- Typing indicator

### Profile Screen
**Purpose**: Manage account and app settings
**Layout**:
- Transparent header
- Scrollable content area with profile card at top
- Top inset: headerHeight + Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

**Components**:
- Profile card: organization name, user type badge, verification status, contact info
- Settings sections: Account Info, Notification Preferences, Privacy, Help & Support
- Log out button
- App version number at bottom

## Design System

### Color Palette
**Primary**: Warm orange (#FF6B35) - representing food, warmth, community
**Secondary**: Fresh green (#4ECDC4) - representing sustainability, giving
**Accent**: Deep teal (#1A535C) - for important CTAs

**Semantic Colors**:
- Success: #4CAF50
- Warning: #FFA726
- Error: #EF5350
- Info: #29B6F6

**Neutrals**:
- Text Primary: #1A1A1A
- Text Secondary: #666666
- Background: #FFFFFF
- Surface: #F5F5F5
- Border: #E0E0E0

**Status Colors**:
- Available: #4CAF50
- Captured: #FF9800
- In Transit: #2196F3
- Delivered: #9C27B0
- Completed: #757575

### Typography
- **Headings**: System font (iOS: SF Pro, Android: Roboto), bold, 20-28pt
- **Body**: System font, regular, 16pt
- **Caption**: System font, regular, 14pt
- **Labels**: System font, medium, 14pt

### Component Design

**Offer Cards**:
- Rounded corners (12px border radius)
- Subtle drop shadow for elevation: shadowOffset {width: 0, height: 2}, shadowOpacity: 0.08, shadowRadius: 4
- Image aspect ratio: 16:9
- Card padding: Spacing.md
- Include: photo, company name, food type tag, quantity badge, distance indicator, pickup time

**Action Buttons**:
- Primary: Solid fill with primary color, white text, 48pt height, 12px border radius
- Secondary: Outlined border with primary color, primary text, 48pt height, 12px border radius
- All buttons have press state feedback with opacity change

**Floating Action Button (FAB)**:
- Circular, 56pt diameter
- Primary color background
- White icon (plus sign for create)
- Positioned: bottom-right, 16pt from screen edge (above tab bar)
- Drop shadow: shadowOffset {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2

**Status Badges**:
- Pill-shaped, small height (24pt)
- Background color matches status color with 20% opacity
- Text color matches status color at full opacity
- 8px border radius

**User Type Badges**:
- Company: Orange tag with company icon
- Organization: Green tag with heart icon
- Volunteer: Teal tag with hand icon

### Visual Assets

**Critical Assets**:
1. **User type icons**: Company (store/restaurant), Organization (heart/hands), Volunteer (person/hand-heart)
2. **Food type icons**: Prepared meals, fresh produce, packaged goods, bakery, dairy, frozen - use Feather icons
3. **Empty state illustrations**:
   - No offers available (simple illustration)
   - No tasks available (simple illustration)
   - No messages (simple illustration)
4. **Map markers**: Custom markers for pickup and delivery points

**Do NOT use**: Emojis anywhere in the app. Use standard Feather icons from @expo/vector-icons for all UI elements.

### Interaction Design

**Touchable Feedback**:
- All touchable elements have opacity change on press (activeOpacity: 0.7)
- FAB has slight scale animation on press
- Cards have subtle highlight on press

**Transitions**:
- Modal presentations: slide up from bottom
- Screen transitions: standard push/pop navigation
- Tab switches: no animation (instant)

**Loading States**:
- Skeleton screens for offer feed and lists
- Spinner overlay for submit actions
- Optimistic UI updates where appropriate

### Accessibility

- Minimum touch target size: 44pt × 44pt
- Color contrast ratios meet WCAG AA standards
- Support for dynamic type sizing
- Descriptive labels for all interactive elements
- VoiceOver/TalkBack support for screen readers
- Alternative text for all images