# Splitwise Clone - Expense Tracking Application

A fully functional expense tracking web application built with React, featuring real-time validation, multiple split types, and intelligent balance calculations.

## Features

### Core Functionality

#### 1. User Management
- Create, edit, and delete users
- Each user has a unique color-coded avatar
- No authentication required

#### 2. Group Management
- Create groups with selected members
- View group details and member count
- Delete groups (removes associated expenses and settlements)

#### 3. Expense Tracking
Complete expense management with multiple split types:

**Split Types:**
- **Equal Split**: Amount divided equally among participants
- **Unequal Split**: Custom amounts per participant with real-time validation
- **Percentage Split**: Split by percentage (must sum to 100%)
- **Share-based Split**: Weighted shares (e.g., 1x, 2x, 3x)

**Multi-Payer Support:**
- Multiple users can pay for a single expense
- Each payer contributes a custom amount
- Real-time validation ensures paid amounts equal total expense

**Real-Time Validation:**
- Amount must be > 0
- At least one payer required
- At least one participant required
- No negative values allowed
- Live indicators for remaining amounts
- Inline error messages (no alerts)
- Add Expense button disabled until all validations pass

#### 4. Balance Calculations
- Accurate per-user balance calculation
- Positive balance = user gets money back
- Negative balance = user owes money
- Floating-point precision handling (rounded to 2 decimals)
- Splitwise-style transaction minimization algorithm

#### 5. Settlements
- Record settlements between users
- Suggested settlements based on current balances
- Full and partial settlement support
- Automatic balance adjustment after settlement

#### 6. Persistence
- All data stored in localStorage
- Automatic sync on every change
- State restored exactly on page refresh

## Architecture

### Data Models

```javascript
User {
  id: string,
  name: string,
  color: string
}

Group {
  id: string,
  name: string,
  memberIds: string[]
}

Expense {
  id: string,
  groupId: string,
  description: string,
  amount: number,
  paidBy: [{ userId: string, amount: number }],
  splitType: "equal" | "unequal" | "percentage" | "shares",
  splits: [{ userId: string, value: number }],
  date: string
}

Settlement {
  id: string,
  groupId: string,
  from: string,
  to: string,
  amount: number,
  date: string
}
```

### Project Structure

```
src/
├── components/
│   ├── Modal.jsx              # Reusable modal component
│   ├── UserModal.jsx          # User creation modal
│   ├── GroupModal.jsx         # Group creation modal
│   ├── ExpenseModal.jsx       # Complex expense form with validation
│   ├── SettlementModal.jsx    # Settlement recording modal
│   ├── Sidebar.jsx            # Left sidebar with groups and users
│   ├── BalanceSummary.jsx     # Balance cards and settlement suggestions
│   └── ExpenseList.jsx        # List of all expenses
├── context/
│   └── AppContext.jsx         # Centralized state management
├── utils/
│   ├── calculations.js        # Core calculation logic
│   ├── storage.js            # localStorage persistence
│   └── colors.js             # User color utilities
├── App.jsx                    # Main app component
└── main.jsx                   # Entry point
```

### Key Algorithms

#### Balance Calculation
```javascript
// For each expense:
// 1. Calculate what each participant owes based on split type
// 2. Subtract owed amounts from each participant's balance
// 3. Add paid amounts to each payer's balance
// 4. Process settlements to adjust balances
```

#### Transaction Minimization (Greedy Algorithm)
```javascript
// Simplified debt resolution:
// 1. Separate users into creditors (positive balance) and debtors (negative)
// 2. Sort both by amount (largest first)
// 3. Match largest creditor with largest debtor
// 4. Create transaction for minimum of both amounts
// 5. Repeat until all balanced
```

#### Real-Time Validation
```javascript
// Validates on every input change:
// - Amount validations
// - Payer sum validation
// - Split sum validation (type-dependent)
// - Returns { isValid: boolean, errors: {} }
```

## Design System

### Color Palette
- Primary: #3b82f6 (Blue)
- Success: #10b981 (Green)
- Danger: #ef4444 (Red)
- Warning: #f59e0b (Amber)
- Neutral: #6b7280 (Gray)

### Typography
- Font: System font stack (Inter, SF Pro, Roboto)
- Headings: 600 weight
- Body: 400 weight
- Numbers: 600-700 weight

### Component Patterns
- Cards: 8-12px border radius, soft shadows
- Inputs: 8px border radius, focus states with blue accent
- Buttons: Rounded, clear hierarchy (primary/secondary/danger)
- Transitions: 150-250ms for all interactions

### Layout
- **Desktop**: Sidebar (280px) + Main content area
- **Mobile**: Responsive with collapsible sidebar
- Clean whitespace and clear visual hierarchy

## Running the Application

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Usage Guide

### Getting Started

1. **Create Users**
   - Click "+" next to "Users" in sidebar
   - Enter user names (avatars auto-generated)

2. **Create a Group**
   - Click "+" next to "Groups" in sidebar
   - Select members from user list

3. **Add an Expense**
   - Click "Add Expense" button
   - Fill in description and amount
   - Configure payers (can be multiple)
   - Select split type and participants
   - Real-time validation ensures correctness

4. **View Balances**
   - See individual balances per user
   - View suggested settlements to minimize transactions

5. **Record Settlements**
   - Click "Settle Up" button
   - Select or use suggested settlement
   - Records payment and adjusts balances

## Technical Highlights

### Expense Calculation
- Handles all split types with proper rounding
- Floating-point precision managed with `round()` helper
- Equal split distributes remainder to first participant

### Validation Architecture
- Live validation on every keystroke
- Visual feedback (colors, messages)
- Disabled submit until valid
- Type-specific validation rules

### State Management
- React Context API for global state
- Automatic localStorage sync
- No external state libraries needed

### Performance
- Optimized re-renders with proper React patterns
- Efficient balance calculations
- Minimal component re-renders

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## Future Enhancements

Potential features (not currently implemented):
- Export data to CSV/JSON
- Dark mode
- Expense categories
- Recurring expenses
- Multi-currency support
- Expense editing
- Search and filters

## License

MIT

---

Built with React + Vite. No backend, no authentication, pure client-side application.
