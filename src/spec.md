# High-Precision Calculator

## Current State

This is a new Caffeine project with no existing application code. The frontend structure exists with:
- React + TypeScript setup
- shadcn/ui components available
- Internet Identity authentication infrastructure
- No App.tsx component yet
- No backend code

## Requested Changes (Diff)

### Add

- Backend calculator API with high-precision arithmetic operations (add, subtract, multiply, divide, power, square root, modulo)
- Frontend calculator interface with:
  - Display showing current input/result
  - Number buttons (0-9)
  - Decimal point button
  - Operation buttons (+, -, ×, ÷, ^, √, %)
  - Clear (C) and All Clear (AC) buttons
  - Equals button to compute results
  - Instant calculation display (shows result as you type)
- Responsive design that works on desktop and mobile
- Clean, modern UI with clear visual hierarchy

### Modify

None (new project)

### Remove

None (new project)

## Implementation Plan

1. **Backend (Motoko)**
   - Create calculator service with functions for:
     - Basic arithmetic: add, subtract, multiply, divide
     - Advanced operations: power, square root, modulo
     - Input validation and error handling for edge cases (division by zero, invalid inputs)
   - Use Float type for high-precision calculations

2. **Frontend (React + TypeScript)**
   - Create App.tsx with calculator UI
   - Implement calculator logic:
     - State management for current input, operation, previous value
     - Real-time calculation display
     - Operation chaining support
     - Keyboard input support
   - Connect to backend API for server-side calculations
   - Use shadcn/ui Button and Card components for clean interface
   - Implement responsive grid layout for calculator buttons
   - Add error handling and display for invalid operations

## UX Notes

- Calculator should respond instantly to user input
- Results display updates in real-time as user types
- Clear visual distinction between number buttons, operation buttons, and action buttons
- Large, touch-friendly buttons for mobile use
- Display should be prominent and easy to read
- Show helpful error messages for invalid operations (e.g., "Cannot divide by zero")
- Support both mouse clicks and keyboard input for better accessibility
