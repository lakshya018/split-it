# Quick Start Guide

## First Time Setup

Since there's no authentication, you need to manually create users and groups before tracking expenses.

### Step 1: Create Users

1. Look at the left sidebar under "Users"
2. Click the blue **+** button next to "Users"
3. Enter a name (e.g., "Alice", "Bob", "Charlie")
4. Click "Add User"
5. Repeat for all people who will share expenses

**Tip**: Each user gets a random color for their avatar. These colors help identify users throughout the app.

### Step 2: Create a Group

1. In the left sidebar under "Groups"
2. Click the blue **+** button next to "Groups"
3. Enter a group name (e.g., "Roommates", "Trip to NYC")
4. Check the boxes for all members who belong to this group
5. Click "Create Group"

**Note**: You must create at least one user before creating a group.

## Adding Your First Expense

1. Select a group from the sidebar
2. Click the **"Add Expense"** button (top right)
3. Fill in the expense details:

### Expense Form Fields

#### Description & Amount
- **Description**: What was purchased (e.g., "Groceries", "Dinner at restaurant")
- **Amount**: Total cost of the expense

#### Paid By Section
- Shows who paid for this expense
- **Default**: First member pays the full amount
- **Add Multiple Payers**: Click "+ Add payer" to split payment between multiple people
- Each payer's amount is editable
- **Validation**: Total paid must equal the expense amount

#### Split Type (Choose one)

**1. Equal Split**
- Divides amount equally among all selected participants
- No manual input needed
- Default option

**2. Unequal Split**
- Enter a custom amount for each person
- **Validation**: Sum of all splits must equal total amount
- Use when people consumed different amounts

**3. Percentage Split**
- Enter a percentage (0-100) for each person
- **Validation**: Percentages must sum to exactly 100%
- Good for proportional splits (e.g., based on income)

**4. Shares Split**
- Enter shares/weights for each person (default: 1)
- Person with 2 shares pays twice as much as person with 1 share
- Useful for uneven consumption (e.g., "I ate twice as much pizza")

#### Split Between Section
- Check the boxes for people who participated in this expense
- Uncheck anyone who shouldn't pay
- If split type is not "Equal", enter values for each participant

### Real-Time Validation

The form validates as you type:
- **Warning messages** show remaining amounts to allocate
- **Error messages** show when totals don't match
- **Add Expense button** is disabled until everything is valid
- No annoying alert popups!

## Understanding Balances

After adding expenses, the balance summary shows:

### Individual Balances
- **Green "gets back $X"**: This person is owed money
- **Red "owes $X"**: This person needs to pay money
- **Gray "settled up"**: No money owed

### Suggested Settlements
The app calculates the minimum number of transactions needed to settle all debts.

**Example:**
- Alice paid $100 for dinner (split equally 3 ways)
- Bob paid $60 for drinks (split equally 3 ways)
- Charlie paid nothing

Instead of 6 transactions, the app suggests:
- "Charlie pays Alice $33.33"
- "Charlie pays Bob $20.00"

This minimizes the number of payments needed!

## Recording Settlements

When someone pays their debt:

1. Click **"Settle Up"** button
2. The app pre-fills a suggested settlement
3. Or manually select:
   - **From**: Person paying
   - **To**: Person receiving
   - **Amount**: How much
4. Click "Record Settlement"

**Important**: Recording a settlement adjusts all balances but doesn't delete expenses. The expense history remains intact.

## Example Workflow

### Scenario: Weekend Trip

1. **Create Users**: Alice, Bob, Charlie
2. **Create Group**: "Weekend Trip"
3. **Add Expenses**:
   - Alice pays $120 for hotel (split equally)
   - Bob pays $60 for gas (split equally)
   - Charlie pays $90 for groceries (split equally)
4. **View Balances**:
   - Alice: gets back $30
   - Bob: gets back $30  
   - Charlie: owes $60
5. **Settle Up**:
   - Record: Charlie pays $30 to Alice
   - Record: Charlie pays $30 to Bob
6. **All Settled!** Everyone shows "settled up"

## Tips & Tricks

### Multiple Payers
Use this when multiple people paid for one thing:
- Hotel charged to two credit cards
- Split the restaurant bill at payment time

### Percentage Split
Great for:
- Splitting based on income (higher earner pays more)
- Proportional rent splits based on room size

### Shares Split
Perfect for:
- Splitting food when people ate different amounts
- Utility bills based on usage

### Viewing History
- All expenses are listed below the balance summary
- Newest expenses appear first
- Each expense shows date, payers, and how it was split
- Click the × to delete an expense

## Data Persistence

- All data is saved automatically to your browser's localStorage
- Refresh the page - your data persists
- **Warning**: Clearing browser data will delete everything
- No cloud backup (it's a local-only app)

## Common Issues

### "No groups yet"
- You need to create at least one group first

### "No users available"
- You need to create users before creating a group

### Can't click "Add Expense"
- Make sure you've selected a group from the sidebar

### Button is disabled
- Check the validation messages
- Ensure all amounts match totals
- Fill in all required fields

### Numbers don't add up
- The app rounds to 2 decimal places
- In equal splits, any remainder goes to the first person

## Deleting Data

- **Delete a user**: Click × next to their name in sidebar
  - **Warning**: Removes them from all groups and deletes their expenses
- **Delete a group**: Click × next to group name
  - **Warning**: Deletes all expenses in that group
- **Delete an expense**: Hover over expense card, click ×

---

**Need more details?** Check DOCUMENTATION.md for technical architecture and algorithms.
