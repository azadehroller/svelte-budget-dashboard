# Budget Dashboard

A comprehensive personal finance management application built with SvelteKit, TypeScript, and Tailwind CSS. Track your income, expenses, and budgets with beautiful data visualizations and responsive design.

## Features

### 🏠 Dashboard Overview
- Real-time financial metrics (balance, income, expenses, savings rate)
- Interactive charts for expense categories, income vs expenses, and balance trends
- Recent transactions summary
- Budget progress overview

### 💳 Transaction Management
- Add, edit, and delete transactions
- Support for both income and expense transactions
- Category-based organization with custom icons and colors
- Advanced filtering and search functionality
- Mobile-friendly transaction list

### 🎯 Budget Tracking
- Create custom budgets by category
- Visual progress tracking with color-coded indicators
- Over-budget alerts and notifications
- Weekly, monthly, and yearly budget periods
- Budget performance analytics

### 📊 Data Visualization
- Interactive donut charts for expense breakdown
- Line charts for balance trends over time
- Bar charts for income vs expenses comparison
- Category usage analytics

### 🎨 User Experience
- Dark/light mode theme switching
- Fully responsive design for mobile and desktop
- Intuitive navigation with sidebar menu
- Professional UI with Tailwind CSS
- Smooth animations and transitions

## Tech Stack

- **Frontend Framework**: SvelteKit 2.x
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Charts**: Chart.js with chartjs-adapter-date-fns
- **Icons**: Lucide Svelte
- **State Management**: Svelte stores
- **Build Tool**: Vite

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd budget-dashboard
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built application will be in the `build` directory.

## Project Structure

```
src/
├── lib/
│   ├── components/          # Reusable UI components
│   │   ├── charts/         # Chart components (DonutChart, LineChart, etc.)
│   │   ├── DashboardLayout.svelte
│   │   ├── Header.svelte
│   │   ├── MetricCard.svelte
│   │   └── Sidebar.svelte
│   ├── stores/             # Svelte stores for state management
│   │   ├── auth.ts         # Authentication state
│   │   ├── budgets.ts      # Budget management
│   │   ├── theme.ts        # Theme switching
│   │   └── transactions.ts # Transaction management
│   ├── types/              # TypeScript type definitions
│   │   └── index.ts
│   └── utils/              # Utility functions
│       ├── chartHelpers.ts # Chart data transformation
│       └── formatters.ts   # Number and date formatting
├── routes/                 # SvelteKit routes
│   ├── analytics/          # Analytics page
│   ├── budgets/           # Budget management pages
│   ├── categories/        # Category overview
│   ├── settings/          # Application settings
│   ├── transactions/      # Transaction management
│   └── +layout.svelte     # Root layout
├── app.css               # Global styles and Tailwind imports
└── app.html             # HTML template
```

## Features in Detail

### State Management
The application uses Svelte stores for reactive state management:

- `authStore`: User authentication and profile data
- `transactionStore`: Transaction CRUD operations with derived metrics
- `budgetStore`: Budget management with spending calculations
- `themeStore`: Dark/light mode persistence

### Data Models
TypeScript interfaces ensure type safety:

```typescript
interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  category: TransactionCategory;
  date: Date;
  userId: string;
}

interface Budget {
  id: string;
  name: string;
  category: string;
  totalAmount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  startDate: Date;
  endDate: Date;
  userId: string;
  color: string;
}
```

### Design System
The application follows a consistent design system with:

- **Colors**: Primary blue (#2563eb), Success green (#10b981), Warning orange (#f59e0b), Danger red (#ef4444)
- **Typography**: Inter font family with consistent sizing
- **Components**: Reusable card, button, and form components
- **Dark Mode**: Full dark mode support with system preference detection

### Chart Components
Reusable chart components built on Chart.js:

- `BaseChart`: Generic chart wrapper with common configurations
- `DonutChart`: Category breakdowns with center text
- `LineChart`: Trend analysis with smooth curves
- `BarChart`: Comparative data visualization

## Sample Data

The application includes sample transactions and budgets for demonstration:

- **Transactions**: Mix of income (salary, freelance) and expenses across categories
- **Budgets**: Pre-configured budgets for food, transportation, and entertainment
- **Categories**: 11+ predefined categories with custom icons and colors

## Browser Support

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Future Enhancements

Potential features for future versions:

- [ ] Multi-currency support
- [ ] Recurring transactions
- [ ] Bank account integration
- [ ] Investment tracking
- [ ] Goal setting and tracking
- [ ] Financial reports and exports
- [ ] Notification system
- [ ] Data backup and sync
- [ ] Mobile app (React Native/Flutter)
- [ ] Multi-user support with authentication

---

Built with ❤️ using SvelteKit, TypeScript, and Tailwind CSS.
