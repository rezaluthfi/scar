<div align="center">
  <img src="./public/icon.svg" alt="SCAR Logo" width="200"/>

# SCAR — Sumatra Carbon Assessment & Restoration

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Next.js Version](https://img.shields.io/badge/Next.js-16.0-black.svg)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org)
[![React](https://img.shields.io/badge/React-19.2-blue.svg)](https://react.dev)

</div>

**"AI-Powered Geospatial Analysis for Carbon Restoration Potential"**

SCAR is a comprehensive web platform for analyzing carbon restoration potential in Sumatra, Indonesia. Built with cutting-edge AI and geospatial technologies, it provides interactive visualization of Green Carbon (terrestrial forests) and Blue Carbon (coastal ecosystems) restoration opportunities, educational content, and data-driven insights for climate action.

## ✨ Key Features

### 🏠 **Landing Page with Enhanced Animations**

- **Floating Particles**: Dynamic animated particles in hero section
- **Geometric Shapes**: Rotating geometric shapes with smooth animations
- **Glowing Orbs**: Gradient orbs with pulsing effects
- **Responsive Design**: Optimized animations for all screen sizes
- **Performance Optimized**: GPU-accelerated animations with Framer Motion

### 📚 **Educational Content Platform**

- **Articles Section**: 3 comprehensive articles on carbon conditions, deforestation, and climate change
- **Materials Section**: Interactive educational resources and learning materials
- **Bilingual Support**: Full English and Indonesian language support
- **Rich Content**: Images, references, and detailed analysis
- **SEO Optimized**: Dynamic meta tags and structured content

### 🗺️ **Advanced Interactive Map**

- **GeoTIFF Processing**: Real-time processing of geospatial TIFF data
- **Multi-layer Visualization**: Green Carbon and Blue Carbon restoration layers
- **Province & Regency Data**: Detailed analysis at administrative levels
- **Heatmap Visualization**: Color-coded suitability scores and restoration potential
- **Tree Species Recommendations**: Location-specific planting suggestions

### 🤖 **AI-Powered Features**

- **Intelligent Chatbot**: Google Gemini-powered assistant for carbon restoration queries
- **Smart Recommendations**: AI-driven tree species selection based on environmental data
- **Data Analysis**: Automated insights from geospatial datasets

### 📊 **Comprehensive Analytics Dashboard**

- **Statistics Panel**: Interactive charts and restoration metrics
- **Suitability Analysis**: Score distributions and regional rankings
- **Restoration Insights**: 2025 restoration projects by ecosystem type
- **Export Capabilities**: PNG maps, GeoJSON data, and CSV reports

### 🎓 **Interactive Learning Experience**

- **Onboarding Tutorial**: 7-step guided tour for new users
- **Smart Detection**: Auto-advancing tutorial based on user actions
- **Spotlight System**: Highlighted UI elements with adaptive overlays
- **Persistence**: One-time tutorial with manual access option

### 🎯 **Data Export & Integration**

- **High-Quality Exports**: PNG map images and GeoJSON data downloads
- **Real-time Processing**: Live export status with toast notifications
- **GIS Compatible**: Standard formats for geographic information systems
- **API Ready**: RESTful endpoints for data integration

### 🌍 **SDGs Integration**

- **SDG Icons**: Visual representation of relevant Sustainable Development Goals
- **Climate Action**: SDG 13 (Climate Action) focus
- **Ocean Conservation**: SDG 14 (Life Below Water) integration
- **Biodiversity**: SDG 15 (Life on Land) ecosystem preservation

## 🏗️ Application Architecture

This project follows modern **Next.js App Router** architecture with a component-based structure, ensuring maintainable, scalable, and performant code.

```
scar/
├── public/                     # Static assets and data files
│   ├── data/                   # Geospatial data and GeoJSON files
│   │   ├── agam_prediction.tif # GeoTIFF prediction data
│   │   ├── agam_prediction_metadata.json
│   │   ├── indonesia_provinces_enriched.geojson
│   │   ├── indonesia_regencies_enriched.geojson
│   │   ├── trees.json          # Tree species database
│   │   ├── legend_classes.csv  # Map legend data
│   │   └── tiffs/              # Additional TIFF files
│   │
│   └── images/                 # Static images and icons
│       ├── articles/           # Article illustrations
│       ├── materi/             # Educational material images
│       └── sdgs/               # SDG icons (13, 14, 15)
│
├── scripts/                    # Data processing utilities
│   ├── processAgamTiffPrediction.js
│   ├── updateAgamMetadataFromCSV.js
│   └── enrichData.js          # GeoJSON enrichment script
│
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── globals.css       # Global styles and Tailwind directives
│   │   ├── layout.tsx        # Root layout component
│   │   ├── page.tsx          # Landing page with animations
│   │   ├── not-found.tsx     # Custom 404 page with particles
│   │   ├── icon.tsx          # Dynamic favicon generation
│   │   ├── apple-icon.tsx    # Apple touch icon generation
│   │   ├── api/              # API routes
│   │   │   └── chat.ts       # Chatbot API endpoint
│   │   ├── articles/         # Articles section
│   │   │   └── [id]/         # Dynamic article pages
│   │   │       └── page.tsx
│   │   ├── materials/        # Educational materials
│   │   │   └── [id]/         # Dynamic material pages
│   │   │       └── page.tsx
│   │   └── map/              # Interactive map page
│   │       └── page.tsx
│   │
│   ├── components/            # React components
│   │   ├── LandingPage.tsx    # 🏠 Main landing page with animations
│   │   ├── MapComponent.tsx   # 🗺️ Interactive map component
│   │   ├── StatisticsPanel.tsx # 📊 Analytics dashboard
│   │   ├── Chatbot.tsx        # 🤖 AI-powered assistant
│   │   ├── OnboardingTutorial.tsx # 🎓 Tutorial system
│   │   └── MapLoader.tsx      # ⏳ Loading component
│   │
│   ├── config/                # Configuration files
│   ├── types/                 # TypeScript type definitions
│   └── utils/                 # Utility functions
│       └── tiffReader.ts      # GeoTIFF processing utility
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

- **🏠 LandingPage**: Hero section with floating particles, geometric shapes, and glowing orbs animations
- **🗺️ MapComponent**: Core interactive map with GeoTIFF processing, layer switching, and data visualization
- **📊 StatisticsPanel**: Comprehensive analytics dashboard with charts and export functionality
- **🤖 Chatbot**: Google Gemini-powered AI assistant for carbon restoration queries
- **🎓 OnboardingTutorial**: Intelligent tutorial system with step-by-step user guidance
- **⏳ MapLoader**: Loading states and skeleton screens for better UX

## 🛠️ Technologies & Libraries

### Core Framework

- **Framework**: Next.js 16.0 (App Router)
- **Language**: TypeScript 5.x
- **UI Library**: React 19.2
- **Styling**: Tailwind CSS 4.x
- **Animations**: Framer Motion 12.23.24

### Mapping & Geospatial

- **Map Rendering**: `react-map-gl` (MapLibre GL wrapper)
- **Map Engine**: `maplibre-gl` 5.9.0
- **Geospatial Utils**: `geolib` 3.x
- **GeoTIFF Processing**: `geotiff` 2.1.4-beta.0
- **Data Format**: GeoJSON, TIFF, CSV

### Data Visualization

- **Charts**: `recharts` 3.x
- **Interactive Elements**: Custom chart components
- **Data Export**: Canvas API for PNG generation

### AI Integration

- **AI Engine**: `@google/generative-ai` (Google Gemini)
- **Markdown Rendering**: `react-markdown` 10.x
- **Conversational UI**: Custom chatbot interface

### UI/UX Enhancements

- **Icons**: `lucide-react` 0.5.x
- **Internationalization**: `next-intl` 4.x
- **Utilities**: `clsx` for conditional styling
- **Storage**: Browser localStorage API

### Development Tools

- **Linting**: ESLint 9.x
- **Type Checking**: TypeScript 5.x
- **CSS Processing**: PostCSS
- **Build Optimization**: Next.js built-in optimization

## 📋 Prerequisites

- **Node.js**: Version 18.x or newer
- **Package Manager**: npm, yarn, or pnpm
- **Web Browser**: Modern browser (Chrome, Firefox, Safari, Edge)
- **API Keys**: MapTiler API key for base map tiles

## 🔧 Setup & Installation

### 1. Clone Repository

```bash
git clone https://github.com/rezaluthfi/scar.git
cd scar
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

**To get a MapTiler API key:**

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

1. **🏠 Landing Page** → Experience animated hero section with floating particles
2. **📚 Explore Content** → Browse articles and educational materials
3. **🗺️ Interactive Map** → Navigate provinces on geospatial visualization
4. **📊 View Analytics** → Analyze restoration potential and statistics
5. **🤖 Ask AI** → Get insights from the intelligent chatbot
6. **📤 Export Data** → Download maps, data, and reports
7. **🔄 Reset & Explore** → Return to overview and continue exploration

### Content Sections:

#### 📝 **Articles**

- **Carbon Conditions**: In-depth analysis of Sumatra's carbon crisis
- **Deforestation**: Current challenges and impacts in Sumatra
- **Climate Change**: Regional and global implications

#### 📚 **Educational Materials**

- Interactive learning resources
- Carbon restoration methodologies
- Geospatial analysis techniques

#### 🗺️ **Map Features**

- Province and regency-level data
- Green/Blue carbon layer switching
- Heatmap visualization
- Tree species recommendations

### Tutorial Steps:

1. **🌍 Welcome**: Introduction to SCAR platform
2. **🏠 Landing Page**: Explore animated interface
3. **📚 Content**: Navigate articles and materials
4. **🗺️ Interactive Map**: Learn map navigation
5. **🌱 Carbon Layers**: Understand restoration types
6. **📊 Analytics**: Access detailed statistics
7. **💾 Export**: Download data and maps

## 📊 Data Structure

### GeoTIFF Processing:

```javascript
// TIFF file structure for prediction data
{
  width: 1024,
  height: 768,
  bands: 1,              // Single band for suitability scores
  dataType: 'float32',   // 32-bit floating point
  projection: 'EPSG:4326' // WGS84 coordinate system
}
```

### GeoJSON Properties:

```javascript
{
  "WADMPR": "Province Name",
  "WADMKC": "Regency Name",
  "carbon_stock": 12500,
  "green_carbon_suitability": 85,
  "blue_carbon_suitability": 72,
  "recommended_species": ["species_id_1", "species_id_2"],
  "restoration_potential": "high"
}
```

### Suitability Classification:

- **Very Low**: 0-20 (Yellow tones)
- **Low**: 20-40 (Light Green)
- **Medium**: 40-60 (Green)
- **High**: 60-80 (Dark Green)
- **Very High**: 80-100 (Deep Green/Blue)

## 🎨 Design Features

### Animation System:

- **Floating Particles**: 30+ small particles with varied trajectories
- **Geometric Shapes**: 8 rotating shapes (triangles, hexagons, diamonds, octagons)
- **Glowing Orbs**: 5 gradient orbs with pulsing animations
- **Hero Section Focus**: Animations contained within 100vh for performance

### Color Schemes:

- **Primary**: Emerald (#10b981) to Blue (#3b82f6) gradients
- **Carbon Layers**:
  - Green Carbon: Yellow → Green spectrum
  - Blue Carbon: Light Blue → Deep Blue spectrum
- **UI Accents**: Consistent emerald/blue theme throughout

### Interactive Elements:

- **Hover Effects**: Province highlighting and button animations
- **Click Feedback**: Smooth transitions and scale effects
- **Loading States**: Skeleton screens and shimmer effects
- **Toast Notifications**: Real-time feedback for user actions

### Accessibility:

- **High Contrast**: Clear color combinations for readability
- **Keyboard Navigation**: Full keyboard support
- **Screen Reader**: Descriptive labels and ARIA attributes
- **Responsive Design**: Mobile-first approach

## 🤝 Contributing

We welcome contributions from everyone!

### Development Workflow:

1. **Fork** this repository
2. **Create** a feature branch (`git checkout -b feat/amazing-feature`)
3. **Make** your changes and commit (`git commit -m 'feat: add amazing feature'`)
4. **Push** to your branch (`git push origin feat/amazing-feature`)
5. **Open** a Pull Request

### Code Standards:

- **TypeScript**: Strict type checking enabled
- **ESLint**: Code quality and consistency
- **Prettier**: Automatic code formatting
- **Conventional Commits**: Standardized commit messages

## 📝 Commit Messages

Use **conventional commits** format for clean and standardized commit messages:

```
feat: add interactive onboarding tutorial
fix: resolve province zoom issue for MultiPolygon geometries
docs: update README with tutorial documentation
refactor: improve map performance with optimized rendering
style: format code with Tailwind CSS conventions
perf: optimize data loading with client-side caching
```

### Commit Types:

- `feat`: New feature or enhancement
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

# Type checking
npm run type-check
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
- **Railway**: Modern app deployment platform
- **Docker**: Containerized deployment

**Required Environment Variables:**

- `NEXT_PUBLIC_MAPTILER_KEY`: MapTiler API key for base maps

## 📄 License

Distributed under the MIT License. See `LICENSE` file for more information.

## 📞 Contact

- **Developer**: Reza Luthfi Akbar
- **Email**: hello.rezaluthfi@gmail.com
- **GitHub**: [@rezaluthfi](https://github.com/rezaluthfi)
- **LinkedIn**: [Reza Luthfi Akbar](https://linkedin.com/in/reza-luthfi-akbar)
- **Issues**: [GitHub Issues](https://github.com/rezaluthfi/scar/issues)

## 🙏 Acknowledgments

- **Google AI** for Gemini API and AI capabilities
- **MapTiler** for providing high-quality base map tiles
- **MapLibre GL** for the excellent open-source mapping library
- **Next.js Team** for the amazing React framework
- **Tailwind CSS** for the utility-first CSS framework
- **Framer Motion** for smooth animations and interactions
- **Indonesian Government** for open geospatial data
- **ASEAN Geospatial Challenge 2026** for the inspiration

---

**SCAR — Sumatra Carbon Assessment & Restoration** - "AI-Powered Geospatial Analysis for Carbon Restoration Potential" 🌍🌱💚

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
