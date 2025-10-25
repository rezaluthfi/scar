<div align="center">
  <img src="./public/icon.svg" alt="GeoAI Carbon Logo" width="200"/>
  
  # GeoAI System for Optimized Blue & Green Carbon Restoration
  
  [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
  [![Next.js Version](https://img.shields.io/badge/Next.js-15.1-black.svg)](https://nextjs.org)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org)
  [![React](https://img.shields.io/badge/React-19.0-blue.svg)](https://react.dev)
</div>

**"GeoAI System for Optimized Blue & Green Carbon Restoration"**

A web-based platform for analyzing carbon restoration potential across Indonesia using AI-powered geospatial technology. Built with Next.js and MapLibre GL, providing interactive visualization of Green Carbon (terrestrial forests) and Blue Carbon (coastal ecosystems) restoration opportunities.

## ✨ Key Features

- **Interactive Map Visualization**:
  - Explore all Indonesian provinces with rich carbon restoration data
  - Dynamic province selection with automatic zoom to bounds
  - Smooth animations and transitions for better UX
  - National-level data view without province selection
- **Dual Carbon Layer System**:
  - **Green Carbon**: Terrestrial forest restoration suitability analysis
  - **Blue Carbon**: Coastal and marine ecosystem restoration potential
  - Real-time layer switching with animated heatmap visualization
- **Comprehensive Analytics Dashboard**:
  - **Statistics Tab**: Interactive charts showing suitability score distributions, top-performing regions, and detailed analytics
  - **Temporal Data Tab**: 5-year carbon trend analysis (2021-2025) with historical data visualization
  - **Restoration Tab**: Current year (2025) restoration projects by ecosystem type
  - Export statistics, temporal data, and restoration metrics to JSON or CSV formats
- **Temporal Carbon Data Analysis**:
  - Track carbon stock trends over 5 years (2021-2025)
  - Visualize annual CO₂ sequestration rates
  - Monitor deforestation patterns and forest area changes
  - Interactive area, bar, and line charts for trend analysis
- **Restoration Project Insights**:
  - Distribution of restoration areas by ecosystem category (Mangrove, Peatland, Tropical Forest, Agroforestry)
  - Carbon potential estimation for each restoration type
  - Pie chart visualization for area distribution
  - Horizontal bar chart for carbon potential comparison
- **Interactive Onboarding Tutorial**:
  - 7-step guided tour for first-time users
  - Smart detection of user actions with auto-advance
  - Spotlight highlighting with adaptive overlay system
  - Fully localized in Indonesian language
  - localStorage-based persistence (shows only once)
  - Manual tutorial access for returning users
- **Data Export Capabilities**:
  - Export map view as high-quality PNG images
  - Download GeoJSON data for GIS applications
  - Real-time export status with toast notifications
- **Advanced Map Features**:
  - Province-level and regency-level data visualization
  - Heatmap intensity based on suitability scores
  - Interactive legends with color-coded classifications
  - Tree species recommendations popup for each location
  - Hover effects and province highlighting
- **Responsive Design**:
  - Modern, clean UI with gradient backgrounds
  - Smooth animations and transitions
  - Loading states with skeleton screens
  - Mobile-friendly interface
  - Custom scrollbar styling
- **Performance Optimized**:
  - Client-side rendering for interactive components
  - Efficient state management with React hooks
  - Optimized map rendering with MapLibre GL
  - Smart data loading and caching

## 🏗️ Application Architecture

This project follows modern **Next.js App Router** architecture with a component-based structure, ensuring maintainable, scalable, and performant code.

```
geoai-carbon/
├── public/                     # Static assets and data files
│   └── data/                   # GeoJSON and JSON data files
│       ├── indonesia_provinces_enriched.geojson
│       ├── indonesia_provinces_raw.geojson
│       ├── indonesia_regencies_enriched.geojson
│       ├── indonesia_regencies_raw.geojson
│       └── trees.json
│
├── scripts/                    # Utility scripts
│   └── enrichData.js          # Data enrichment script for GeoJSON
│
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── globals.css       # Global styles and Tailwind directives
│   │   ├── layout.tsx        # Root layout component
│   │   ├── page.tsx          # Main page (renders MapComponent)
│   │   ├── icon.tsx          # Dynamic favicon generation
│   │   └── apple-icon.tsx    # Apple touch icon generation
│   │
│   └── components/            # React components
│       ├── MapComponent.tsx           # 🗺️ Main interactive map component
│       ├── StatisticsPanel.tsx        # 📊 Statistics dashboard and charts
│       ├── TemporalDataPanel.tsx      # 📈 Temporal data & restoration analytics
│       └── OnboardingTutorial.tsx     # 🎓 Interactive tutorial system
│
├── eslint.config.mjs          # ESLint configuration
├── next.config.ts             # Next.js configuration
├── next-env.d.ts              # Next.js TypeScript declarations
├── postcss.config.mjs         # PostCSS configuration
├── tailwind.config.ts         # Tailwind CSS configuration
├── tsconfig.json              # TypeScript configuration
└── package.json               # Dependencies and scripts
```

### 📱 Component Breakdown

- **🗺️ MapComponent**: Core interactive map with province selection, layer switching, and data visualization
- **📊 StatisticsPanel**: Comprehensive analytics dashboard with suitability charts and export functionality
- **📈 TemporalDataPanel**: Temporal carbon data analysis (5-year trends) and restoration project insights (2025)
- **🎓 OnboardingTutorial**: Intelligent tutorial system with step-by-step user guidance

## 🛠️ Technologies & Libraries

- **Framework**: Next.js 15.1 (App Router)
- **Language**: TypeScript 5.x
- **UI Library**: React 19.0
- **Styling**: Tailwind CSS 4.0
- **Map Rendering**:
  - `react-map-gl` (MapLibre GL wrapper)
  - `maplibre-gl` (Map rendering engine)
- **Geospatial Utilities**:
  - `geolib` (Geographic calculations and bounds)
  - GeoJSON format for spatial data
- **Data Visualization**:
  - `recharts` (Interactive charts and graphs)
  - Custom chart components for temporal and restoration data
- **Icons**: Heroicons via inline SVG
- **Utilities**:
  - `clsx` for conditional class names
  - Built-in browser APIs (localStorage, Canvas API)
- **Development Tools**:
  - ESLint for code quality
  - TypeScript for type safety
  - PostCSS for CSS processing

## 📋 Prerequisites

- Node.js (version 18.x or newer)
- npm, yarn, or pnpm package manager
- Modern web browser (Chrome, Firefox, Safari, Edge)
- MapTiler API key (for base map tiles)

## 🔧 Setup & Installation

### 1. Clone Repository

```bash
git clone https://github.com/rezaluthfi/geoai-carbon.git
cd geoai-carbon
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_MAPTILER_KEY=your_maptiler_api_key_here
```

To get a MapTiler API key:

1. Visit [MapTiler Cloud](https://cloud.maptiler.com/)
2. Sign up for a free account
3. Create a new API key in your dashboard
4. Copy the key to your `.env.local` file

### 4. Run Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

### 5. Build for Production

```bash
npm run build
npm start
# or
yarn build
yarn start
# or
pnpm build
pnpm start
```

## 🎯 Application Flow

### User Journey:

1. **First Visit** → **Interactive Tutorial** (7 guided steps)
2. **Map Dashboard** → Browse provinces on interactive map
3. **Province Selection** → Click any province to view details
4. **Layer Selection** → Choose Green Carbon or Blue Carbon layer
5. **View Heatmap** → Visualize restoration suitability scores
6. **Statistics Panel** → Analyze detailed charts and rankings with 2 tabs:
   - **Restorasi 2025**: Current year restoration projects by ecosystem type
   - **Data Temporal**: 5-year carbon trends and historical analysis
7. **National Data View** → View Indonesia-wide aggregated data without selecting province
8. **Export Data** → Download maps (PNG) or data (GeoJSON)
9. **Reset View** → Return to national overview

### Tutorial Steps:

1. **🌍 Welcome**: Introduction to GeoAI System platform
2. **🗺️ Interactive Map**: Learn to select provinces
3. **🌱 Carbon Layers**: Understand Green vs Blue Carbon
4. **📊 View Statistics**: Access detailed analytics with temporal and restoration data
5. **📈 Statistics Panel**: Explore charts, temporal trends, restoration insights, and export options
6. **💾 Export Map**: Download map images (PNG) and province data (GeoJSON)
7. **🔄 Reset View**: Return to initial state

### Data Layers:

- **Province Layer**: Administrative boundaries with carbon stock data
- **Regency Layer**: District-level granular analysis
- **Heatmap Layer**: Color-coded suitability scores
- **Tree Species**: Location-specific planting recommendations

### Analytics Tabs:

- **Statistics Tab**: Suitability scores, class distribution, and top-performing regions
- **Restorasi 2025 Tab**:
  - Area distribution by ecosystem type (Mangrove, Peatland, Tropical Forest, Agroforestry)
  - Carbon potential estimation per category
  - Interactive pie and bar charts
- **Data Temporal Tab**:
  - 5-year carbon stock trends (2021-2025)
  - Annual CO₂ sequestration rates
  - Deforestation monitoring
  - Interactive area, bar, and line charts

## 📊 Data Structure

### GeoJSON Properties:

```javascript
{
  "WADMPR": "Province Name",           // Province name
  "carbon_stock": 12500,               // Carbon stock value
  "green_carbon_suitability": 85,      // Green carbon score (0-100)
  "blue_carbon_suitability": 72        // Blue carbon score (0-100)
}
```

### Suitability Score Classification:

- **Very Low**: 0-20 (Yellow)
- **Low**: 20-40 (Light Green)
- **Medium**: 40-60 (Green)
- **High**: 60-80 (Dark Green)
- **Very High**: 80-100 (Deep Green/Blue)

## 🎨 Design Features

- **Color Schemes**:
  - Green Carbon: Yellow → Green gradient
  - Blue Carbon: Light Blue → Deep Blue gradient
  - UI Accents: Green to Blue gradients
- **Interactive Elements**:
  - Hover effects on provinces
  - Click animations on buttons
  - Smooth transitions between states
  - Loading shimmer effects
- **Accessibility**:
  - High contrast color combinations
  - Clear visual hierarchy
  - Descriptive button labels
  - Keyboard navigation support

## 🤝 Contributing

We welcome contributions from everyone!

1. Fork this repository
2. Create a feature branch (`git checkout -b feat/amazing-feature`)
3. Make your changes and commit (`git commit -m 'feat: add amazing feature'`)
4. Push to your branch (`git push origin feat/amazing-feature`)
5. Open a Pull Request

## 📝 Commit Messages

Use _conventional commits_ format for clean and standardized commit messages:

```
feat: add interactive onboarding tutorial
fix: resolve province zoom issue for MultiPolygon geometries
docs: update README with tutorial documentation
refactor: improve map performance with optimized rendering
style: format code with Tailwind CSS conventions
perf: optimize data loading with client-side caching
```

### Commit Types:

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Build process or auxiliary tool changes

## 🧪 Testing

```bash
# Run linter
npm run lint

# Build the project (checks for TypeScript errors)
npm run build
```

## 🚀 Deployment

This application can be deployed to various platforms:

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Other Platforms

- **Netlify**: Connect your GitHub repository
- **AWS Amplify**: Deploy via AWS Console
- **Docker**: Use the included Dockerfile (if available)

Make sure to set the `NEXT_PUBLIC_MAPTILER_KEY` environment variable in your deployment platform.

## 📄 License

Distributed under the MIT License. See `LICENSE` file for more information.

## 📞 Contact

- **Developer**: Reza Luthfi Akbar
- **Email**: hello.rezaluthfi@gmail.com
- **GitHub**: [@rezaluthfi](https://github.com/rezaluthfi)
- **Issues**: [GitHub Issues](https://github.com/rezaluthfi/geoai-carbon/issues)

## 🙏 Acknowledgments

- **MapTiler** for providing base map tiles
- **MapLibre GL** for the excellent mapping library
- **Next.js Team** for the amazing framework
- **Tailwind CSS** for the utility-first CSS framework
- **Indonesian Government** for open geospatial data

---

**GeoAI System for Optimized Blue & Green Carbon Restoration** - "AI-Powered Geospatial Analysis for Carbon Restoration Potential" 🌍🌱💚

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
