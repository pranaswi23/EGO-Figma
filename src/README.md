# Epic Global - Omnichannel Management System

A comprehensive inventory management and marketplace integration platform for e-commerce sellers operating across multiple channels including Amazon, eBay, Walmart, Coupang, and more.

## 🚀 Features

### Core Functionality
- **Multi-Marketplace Integration**: Connect and sync inventory across Amazon, eBay, Walmart, Coupang, Lazada, Shopee
- **Real-time Inventory Management**: Track stock levels across all warehouses and marketplaces
- **Purchase Order System**: AI-assisted PO generation with approval workflows
- **Warehouse Management**: Multi-warehouse support with virtual allocation
- **Brand Management**: Manage multiple brands with EIN tracking
- **Financial Tracking**: QuickBooks-like accounting integration
- **Analytics & Reporting**: Comprehensive dashboards and custom report builder

### Advanced Features
- **AI Demand Forecasting**: Predictive analytics for inventory planning
- **Automated PO Creation**: AI creates POs when products hit reorder points (human approval required)
- **Multi-Tenant Architecture**: SaaS-ready with organization isolation
- **Advertising Console**: Manage advertising campaigns across marketplaces
- **Order Management**: Centralized order processing and fulfillment
- **A+ Content Manager**: Manage enhanced product descriptions
- **Translation Manager**: Multi-language product listing support
- **Document Center**: Centralized document management
- **CRM Module**: Customer relationship management

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Backend**: Supabase (Auth, Database, Edge Functions)
- **Charts**: Recharts
- **Icons**: Lucide React
- **Animation**: Motion (Framer Motion)
- **Forms**: React Hook Form + Zod

## 📦 Project Structure

```
epic-global-inventory/
├── components/           # React components
│   ├── ui/              # shadcn/ui components
│   ├── figma/           # Figma integration components
│   └── *.tsx            # Feature components
├── contexts/            # React contexts
├── utils/               # Utility functions
│   ├── supabase/        # Supabase configuration
│   └── *.ts             # Helper functions
├── supabase/           # Supabase backend
│   └── functions/       # Edge functions
├── styles/             # Global CSS
└── App.tsx             # Main application entry
```

## 🚦 Getting Started

### Prerequisites

- Node.js 18+ 
- npm, yarn, or pnpm
- Supabase account (or Firebase/AWS if migrating)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/epic-global-inventory.git
cd epic-global-inventory
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
```

3. Set up environment variables:
```bash
# Create .env file
cp .env.example .env

# Add your credentials
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_AMAZON_CLIENT_ID=your_amazon_client_id
VITE_AMAZON_CLIENT_SECRET=your_amazon_client_secret
# Add other marketplace credentials
```

4. Run the development server:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

5. Open [http://localhost:5173](http://localhost:5173) in your browser

## 🔐 Authentication

The system supports:
- Google OAuth
- Email/Password authentication
- Multi-tenant organization management

## 🌐 Marketplace Integration

### Supported Marketplaces
- ✅ Amazon (SP-API integration in progress)
- ⏳ eBay (Coming soon)
- ⏳ Walmart (Coming soon)
- ⏳ Coupang (Coming soon)
- ⏳ Lazada (Coming soon)
- ⏳ Shopee (Coming soon)

### Setting Up Amazon SP-API
1. Register as Amazon SP-API developer
2. Create an app in Seller Central
3. Get your Client ID and Client Secret
4. Add credentials to environment variables
5. Use OAuth flow in Marketplace Connections page

See [AMAZON_SPAPI_SETUP_COMPLETE_GUIDE.md](./AMAZON_SPAPI_SETUP_COMPLETE_GUIDE.md) for detailed instructions.

## 📊 Key Features Overview

### Purchase Order System
- Create POs manually or via AI recommendations
- Approval workflow with multiple approval levels
- Track PO status from creation to receipt
- Email notifications to suppliers
- Integration with inventory management

### AI Features
- **Demand Forecasting**: Predict future inventory needs
- **Auto PO Creation**: AI creates POs when stock is low (requires human approval)
- **Reorder Point Optimization**: Smart reorder point calculations

### Multi-Tenant Architecture
- Organization-based data isolation
- Team member management with role-based permissions
- Shared marketplace connections per organization
- No data leakage between organizations

## 🚀 Deployment

### Deploy to Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Deploy to Netlify
```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy
netlify deploy --prod
```

### Manual Deployment
1. Build the project:
```bash
npm run build
```

2. Deploy the `dist` folder to your hosting provider

## 🔧 Configuration

### Database Setup
Currently using Supabase. To migrate to another backend:
1. See [Firebase migration guide](./docs/firebase-migration.md)
2. See [AWS migration guide](./docs/aws-migration.md)
3. See [Custom backend guide](./docs/custom-backend.md)

### Environment Variables
Required environment variables:
```env
# Backend
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

# Amazon SP-API
VITE_AMAZON_CLIENT_ID=
VITE_AMAZON_CLIENT_SECRET=
VITE_AMAZON_REDIRECT_URI=

# eBay (Coming soon)
VITE_EBAY_CLIENT_ID=
VITE_EBAY_CLIENT_SECRET=

# Walmart (Coming soon)
VITE_WALMART_CLIENT_ID=
VITE_WALMART_CLIENT_SECRET=
```

## 📚 Documentation

- [Navigation Guide](./NAVIGATION_GUIDE.md)
- [Amazon OAuth Setup](./AMAZON_OAUTH_QUICK_CHECKLIST.md)
- [Multi-Tenant Architecture](./MULTI_TENANT_ARCHITECTURE.md)
- [Automated PO System](./AUTOMATED_PO_SYSTEM_GUIDE.md)
- [AI Demand Forecasting](./AI_DEMAND_FORECASTING_GUIDE.md)
- [Marketplace Connections](./MARKETPLACE_OAUTH_GUIDE.md)

## 🤝 Contributing

This is a private project. For team members:
1. Create a feature branch
2. Make your changes
3. Submit a pull request
4. Wait for code review

## 📝 License

UNLICENSED - Private proprietary software

## 🐛 Known Issues

- Amazon SP-API integration is 70% complete (OAuth flow implemented, inventory sync in progress)
- Currently using mock data for inventory (migration to real database in progress)
- eBay, Walmart, Coupang integrations are planned but not yet implemented

## 🔮 Roadmap

### Q1 2024
- [ ] Complete Amazon SP-API integration
- [ ] Implement real database schema
- [ ] Add eBay integration
- [ ] Add Walmart integration

### Q2 2024
- [ ] Add Coupang integration
- [ ] Implement Lazada integration
- [ ] Add Shopee integration
- [ ] Mobile app (React Native)

### Q3 2024
- [ ] Advanced analytics dashboard
- [ ] Machine learning for demand forecasting
- [ ] Automated pricing optimization
- [ ] Multi-currency support enhancements

## 📞 Support

For support, email support@epicglobal.com or join our Slack channel.

## 👥 Team

- Project Lead: [Your Name]
- Backend Developer: [Name]
- Frontend Developer: [Name]
- DevOps Engineer: [Name]

---

**Built with ❤️ for global e-commerce sellers**
