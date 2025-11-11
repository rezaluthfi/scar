<div align="center">
  <img src="./public/icon.svg" alt="SCAR Logo" width="200"/>

# SCAR — Sumatra Carbon Assessment & Restoration

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Next.js Version](https://img.shields.io/badge/Next.js-16.0-black.svg)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org)
[![React](https://img.shields.io/badge/React-19.2-blue.svg)](https://react.dev)

</div>

**"AI-Powered Geospatial Analysis Platform for Sumatra Carbon Assessment & Restoration"**

SCAR is a comprehensive web platform for analyzing carbon stocks and restoration potential in Sumatra Island, Indonesia. Built with cutting-edge AI and geospatial technologies, this platform provides interactive visualization of green carbon (terrestrial forests) and blue carbon (coastal ecosystems) data, educational content, article management system, and data-driven insights for climate action.

## ✨ Key Features

### 🏠 **Landing Page with Stunning Animations**

- **Floating Particles**: Dynamic animated particles in hero section
- **Geometric Shapes**: Rotating geometric shapes with smooth animations
- **Glowing Orbs**: Gradient orbs with pulsing effects
- **Responsive Design**: Optimized animations for all screen sizes
- **Performance Optimized**: GPU-accelerated animations with Framer Motion

### 🗺️ **Advanced Interactive Map**

- **Multi-layer Visualization**:
  - **Carbon Stock Layer**: Provincial average carbon stock display (26-56 TonC/Ha)
  - **Green Carbon Layer**: Terrestrial carbon heatmap visualization (forests)
  - **Blue Carbon Layer**: Coastal carbon heatmap visualization (mangroves, seagrass)
- **Province & Regency Data**: Detailed analysis for 10 provinces and 154 regencies/cities
- **Agam Regency (Case Study)**:
  - Restoration suitability raster overlay
  - GeoTIFF-based tree species prediction
  - Click-to-query for location-specific tree recommendations
- **Province Selection**: Automatic zoom and highlight for selected provinces
- **Regency Search**: Regency search with auto-complete
- **Fullscreen Mode**: Full-screen mode for in-depth analysis

### 📊 **Statistics & Analytics Panel**

- **Land Cover Analysis**:
  - Interactive pie chart with 9 land cover categories (ESA 2021)
  - Detailed percentages per category (forest, cropland, mangrove, etc.)
- **Province Ranking**: Province ranking based on average carbon stock
- **Deforestation Trends**: Sumatra deforestation trend chart 2020-2024
- **Top 10 Regencies**: Regencies with highest suitability scores

### 🤖 **AI Chatbot Powered by Google Gemini**

- **Intelligent Assistant**: Chatbot powered by Google Gemini 2.5 Flash
- **Context-Aware**: Understands platform context and carbon data
- **Bilingual Support**: Supports Indonesian and English
- **Real-time Responses**: Fast responses to user queries
- **Feature Explanation**: Explains platform features and carbon data

### 📚 **Content Management System (CMS)**

- **Admin Dashboard**: Complete dashboard for article management
- **CRUD Operations**: Create, Read, Update, Delete articles
- **Rich Text Editor**: Content editor with markdown support
- **Category Management**: Article organization by category
- **Analytics Dashboard**: Article statistics (total, per category, per author)
- **Authentication**: Login system with Supabase Authentication
- **Protected Routes**: Middleware for admin route protection

### 📰 **Articles & Educational Materials**

- **Dynamic Articles**: Dynamic article system stored in database
- **Rich Content**: Articles with images, categories, and estimated read time
- **Filtering**: Filter articles by category
- **SEO Friendly**: Dynamic meta tags for each article
- **Responsive Layout**: Optimal display on all devices
- **Educational Materials**: Educational content pages about carbon and restoration

### 🎓 **Interactive Onboarding Tutorial**

- **8-Step Guided Tour**: Step-by-step guidance for new users
- **Smart Auto-Advance**: Tutorial automatically advances when user performs action
- **Bilingual Tutorial**: Available in Indonesian and English
- **Spotlight System**: Highlight UI elements with adaptive overlay
- **Skip & Resume**: Options to skip or repeat tutorial
- **Persistent Settings**: Tutorial appears only once per user

### 🌐 **Internationalization (i18n)**

- **Dual Language**: Full support for Indonesian and English
- **Dynamic Switching**: Change language without page reload
- **Consistent Translation**: All UI components fully translated
- **localStorage Persistence**: Language preference saved automatically

### 🔐 **Authentication & Authorization**

- **Supabase Auth**: Authentication system with Supabase
- **Login System**: Login page with error validation
- **Protected Routes**: Middleware for admin route protection
- **Session Management**: Automatic session refresh
- **Logout Confirmation**: Logout confirmation dialog with animations

### 📤 **Data Export**

- **PNG Export**: Export map view as high-quality PNG image
- **Share Functionality**: Share button with copy link to clipboard
- **Download Status**: Download status notifications with toast messages

### 🎨 **Design System & UX**

- **Framer Motion**: Smooth animations throughout the app
- **Tailwind CSS v4**: Utility-first CSS with PostCSS
- **Lucide Icons**: Consistent and modern icon library
- **Loading States**: Skeleton screens and loading spinners
- **Toast Notifications**: Visual feedback for user actions
- **Responsive Design**: Mobile-first approach for all devices

### 🌍 **SDGs Integration (Sustainable Development Goals)**

- **SDG 13 (Climate Action)**: Carbon stock monitoring and analysis
- **SDG 14 (Life Below Water)**: Blue carbon ecosystem conservation
- **SDG 15 (Life on Land)**: Terrestrial ecosystem restoration
- **Visual Representation**: SDG icons and descriptions on landing page

## 🏗️ Application Architecture

This project uses modern **Next.js App Router** architecture with component-based structure, ensuring maintainable, scalable, and high-performance code.

```
scar/
├── public/                     # Static assets and data files
│   ├── data/                   # Geospatial data and GeoJSON
│   │   ├── agam_boundary.geojson
│   │   ├── agam_prediction.tif # Agam tree species prediction GeoTIFF
│   │   ├── agam_prediction_metadata.json
│   │   ├── agam_restoration.geojson
│   │   ├── indonesia_provinces_enriched.geojson
│   │   ├── indonesia_regencies_enriched.geojson
│   │   ├── trees.json          # Tree species database
│   │   ├── legend_classes.csv  # Map legend data
│   │   ├── ESA_LandCover_Sumatra_Provinsi_2021.csv
│   │   ├── original_kmz/       # Source KMZ files (TCS Blue/Green per province)
│   │   ├── provinces/          # GeoJSON data per province
│   │   ├── regencies/          # GeoJSON data per regency
│   │   └── tiffs/              # Additional TIFF files
│   │
│   └── images/                 # Static images and icons
│       ├── articles/           # Article illustrations
│       ├── materi/             # Educational material images
│       └── sdgs/               # SDG icons (13, 14, 15)
│
├── scripts/                    # Data processing utilities
│   ├── processAgamTiffPrediction.js    # Process Agam TIFF
│   ├── updateAgamMetadataFromCSV.js    # Update metadata from CSV
│   ├── convertAgamKmzToGeoJSON.js      # Convert KMZ to GeoJSON
│   ├── extractAgamBoundary.js          # Extract Agam boundary
│   ├── processAllProvinces.js          # Process all provinces
│   ├── updateSumateraCarbonData.js     # Update carbon data
│   ├── updateProvinceGreenBlueCarbon.js
│   ├── updateRegencyRealData.js
│   └── enrichData.js                   # GeoJSON enrichment
│
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── globals.css        # Global styles & Tailwind
│   │   ├── layout.tsx         # Root layout with Chatbot
│   │   ├── page.tsx           # Landing page
│   │   ├── loading.tsx        # Global loading component
│   │   ├── not-found.tsx      # Custom 404 page
│   │   ├── icon.tsx           # Dynamic favicon
│   │   ├── apple-icon.tsx     # Apple touch icon
│   │   │
│   │   ├── api/               # API Routes
│   │   │   ├── chat/
│   │   │   │   └── route.ts   # Gemini chatbot API
│   │   │   └── articles/
│   │   │       ├── route.ts   # CRUD articles (GET, POST)
│   │   │       ├── [id]/route.ts  # Single article (GET, PUT, DELETE)
│   │   │       └── stats/route.ts # Article statistics
│   │   │
│   │   ├── map/
│   │   │   └── page.tsx       # Interactive map page
│   │   │
│   │   ├── articles/
│   │   │   ├── page.tsx       # Articles list
│   │   │   └── [id]/page.tsx  # Dynamic article detail
│   │   │
│   │   ├── materials/
│   │   │   └── [id]/page.tsx  # Dynamic educational materials
│   │   │
│   │   ├── login/
│   │   │   └── page.tsx       # Admin login page
│   │   │
│   │   ├── admin/
│   │   │   └── page.tsx       # Admin dashboard (full-featured)
│   │   │
│   │   └── scar-admin/
│   │       └── page.tsx       # Alternative admin dashboard
│   │
│   ├── components/             # React Components
│   │   ├── LandingPage.tsx    # 🏠 Landing page with animations
│   │   ├── MapComponent.tsx   # 🗺️ Main interactive map component
│   │   ├── MapLoader.tsx      # ⏳ Loading state for map
│   │   ├── StatisticsPanel.tsx # 📊 Analytics & statistics panel
│   │   ├── Chatbot.tsx        # 🤖 AI chatbot interface
│   │   ├── ChatbotWrapper.tsx # Wrapper with conditional render
│   │   ├── OnboardingTutorial.tsx # 🎓 Interactive tutorial system
│   │   ├── ArticleDetail.tsx  # 📰 Article detail component
│   │   └── LoadingSpinner.tsx # Reusable loading spinner
│   │
│   ├── utils/                  # Utility functions
│   │   ├── tiffReader.ts      # 📊 GeoTIFF reader class
│   │   ├── supabase.ts        # Supabase client (browser)
│   │   └── server-supabase.ts # Supabase client (server)
│   │
│   ├── config/                 # Configuration files
│   └── types/                  # TypeScript type definitions
│
├── middleware.ts               # Next.js middleware (auth protection)
├── eslint.config.mjs          # ESLint configuration
├── next.config.ts             # Next.js configuration
├── postcss.config.mjs         # PostCSS configuration
├── tailwind.config.ts         # Tailwind CSS configuration (v4)
├── tsconfig.json              # TypeScript configuration
└── package.json               # Dependencies & scripts
```

### 📱 Main Components Breakdown

- **🏠 LandingPage**: Hero section with floating particles, geometric shapes, and glowing orbs
- **🗺️ MapComponent**: Core interactive map with GeoTIFF processing, layer switching, and data visualization
- **📊 StatisticsPanel**: Analytics dashboard with charts and export functionality
- **🤖 Chatbot**: AI assistant with Google Gemini for carbon queries
- **🎓 OnboardingTutorial**: Tutorial system with step-by-step guidance
- **📰 ArticleDetail**: Article display with markdown rendering
- **⏳ MapLoader**: Loading states and skeleton screens

### 🔄 Data Flow

1. **Static Data**: GeoJSON and TIFF files in `/public/data`
2. **Database**: Supabase for articles and authentication
3. **API Routes**: Next.js API routes for CRUD operations
4. **Client State**: React hooks for state management
5. **External API**: Google Gemini for AI chatbot

## 🛠️ Technologies & Libraries

### Core Framework

- **Framework**: Next.js 16.0 (App Router)
- **Language**: TypeScript 5.x
- **UI Library**: React 19.2
- **Styling**: Tailwind CSS 4.x (PostCSS)
- **Animations**: Framer Motion 12.23.24

### Mapping & Geospatial

- **Map Rendering**: `react-map-gl` 8.x (MapLibre GL wrapper)
- **Map Engine**: `maplibre-gl` 5.9.0
- **Geospatial Utils**: `geolib` 3.x (coordinate calculations)
- **GeoTIFF Processing**: `geotiff` 2.1.4-beta.0
- **Data Formats**: GeoJSON, TIFF, KMZ, CSV

### Database & Backend

- **Database**: Supabase (PostgreSQL)
- **Authentication**: `@supabase/ssr` 0.7.0
- **Auth Client**: `@supabase/supabase-js` 2.81.0
- **Middleware**: Next.js middleware for route protection

### Data Visualization

- **Charts Library**: `recharts` 3.4.1
- **Chart Types**: Pie Chart, Bar Chart, Line Chart
- **Interactive Elements**: Tooltips, legends, custom styling

### AI Integration

- **AI Engine**: `@google/generative-ai` 0.24.1 (Google Gemini 2.5 Flash)
- **Markdown Rendering**: `react-markdown` 10.1.0
- **Conversational UI**: Custom chatbot interface with streaming

### UI/UX Components

- **Icons**: `lucide-react` 0.552.0
- **Internationalization**: `next-intl` 4.4.0
- **Notifications**: Custom toast system
- **Loading States**: Skeleton screens and spinners

### Development Tools

- **Linting**: ESLint 9.x
- **Type Checking**: TypeScript 5.x strict mode
- **CSS Processing**: PostCSS + Tailwind v4
- **Build**: Next.js built-in optimization

### Data Processing Scripts (DevDependencies)

- **KMZ Processing**: `adm-zip` 0.5.16
- **XML Parsing**: `@xmldom/xmldom` 0.8.11
- **GeoJSON Conversion**: `@tmcw/togeojson` 7.1.2
- **TIFF Processing**: `geotiff` (server-side)

## 📋 Prerequisites

- **Node.js**: Version 18.x or newer
- **Package Manager**: npm, yarn, or pnpm
- **Web Browser**: Modern browser (Chrome, Firefox, Safari, Edge)
- **API Keys**:
  - MapTiler API key (for base map tiles)
  - Google Gemini API key (for AI chatbot)
  - Supabase Project credentials (for database & auth)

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

Create a `.env.local` file in the root directory with the following content:

```env
# MapTiler API Key (for base map tiles)
NEXT_PUBLIC_MAPTILER_KEY=your_maptiler_api_key_here

# Google Gemini API Key (for AI chatbot)
GEMINI_API_KEY=your_gemini_api_key_here

# Supabase Credentials (for database & authentication)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**How to get API Keys:**

#### MapTiler API Key:

1. Visit [MapTiler Cloud](https://cloud.maptiler.com/)
2. Sign up for a free account
3. Create a new API key in dashboard
4. Copy the key to `.env.local`

#### Google Gemini API Key:

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Login with your Google account
3. Click "Create API Key"
4. Copy the key to `.env.local`

#### Supabase Project:

1. Visit [Supabase](https://supabase.com/)
2. Create a new project
3. In Project Settings > API, copy:
   - Project URL
   - anon/public key
4. Paste into `.env.local`

### 4. Setup Supabase Database

Create the `articles` table in Supabase with the following schema:

```sql
create table articles (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  slug text unique not null,
  content text not null,
  author text default 'Admin',
  featured_image text,
  category text,
  published_date date,
  read_time integer,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table articles enable row level security;

-- Policy for read (public access)
create policy "Allow public read access"
on articles for select
to public
using (true);

-- Policy for insert/update/delete (authenticated users only)
create policy "Allow authenticated users to insert"
on articles for insert
to authenticated
with check (true);

create policy "Allow authenticated users to update"
on articles for update
to authenticated
using (true);

create policy "Allow authenticated users to delete"
on articles for delete
to authenticated
using (true);
```

### 5. Run Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

### 6. Build for Production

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

## 🎯 User Journey & Application Flow

### User Journey:

1. **🏠 Landing Page** → Explore hero section with particle animations
2. **📚 Browse Content** → View articles and educational materials
3. **🗺️ Interactive Map** → Navigate Sumatra province map
   - Select carbon layer (Carbon Stock / Green / Blue)
   - Click province for details
   - View regency statistics
4. **📊 Analyze Data** → Open statistics panel for in-depth analysis
5. **🤖 Ask AI** → Ask about carbon and platform features
6. **🎓 Tutorial** → Follow onboarding tutorial (first-time users)
7. **🔐 Admin Access** → Login for article management (admin only)

### Content Sections:

#### 📰 **Articles (Dynamic)**

- Articles stored in Supabase database
- Can be created, edited, and deleted via admin dashboard
- Filter by category
- SEO-friendly with dynamic meta tags

#### 📚 **Educational Materials**

- Educational content about carbon and restoration
- Rich content with images and markdown

#### 🗺️ **Interactive Map Features**

- **3 Carbon Layers**:
  - Average Carbon Stock (26-56 TonC/Ha)
  - Green Carbon (terrestrial heatmap)
  - Blue Carbon (coastal heatmap)
- **Province Selection**: Click province to zoom & highlight
- **Statistics Panel**: Land cover analysis per province
- **Agam Regency Case Study**:
  - Restoration suitability overlay
  - Click-to-query tree species prediction
  - Real geospatial data

### Tutorial Steps (8 Steps):

1. **🌍 Welcome**: Intro to SCAR platform
2. **🗺️ Map Navigation**: How to navigate the map
3. **🌱 Layer Selection**: Choose carbon data type
4. **📍 Province Selection**: Click province for details
5. **📊 Statistics Panel**: Open analytics panel
6. **📈 Data Analysis**: Explore charts and metrics
7. **🔄 Reset View**: Return to Sumatra map
8. **🛠️ Toolbar Features**: Search, language, fullscreen, settings

## 📊 Data Structure & Processing

### GeoJSON Properties (Province):

```javascript
{
  "type": "Feature",
  "properties": {
    "PROVINSI": "Aceh",
    "carbon_stock": 56.41,      // TonC/Ha (provincial average)
    "green_carbon": 45.2,       // Green carbon value
    "blue_carbon": 11.21,       // Blue carbon value
    "population": 5371532,
    "area_km2": 57956.0
  },
  "geometry": { ... }
}
```

### GeoJSON Properties (Regency):

```javascript
{
  "type": "Feature",
  "properties": {
    "WADMPR": "Aceh",
    "WADMKC": "Kabupaten Aceh Besar",
    "green_score": 0.85,        // Green carbon suitability score (0-1)
    "blue_score": 0.72,         // Blue carbon suitability score (0-1)
    "carbon_stock": 48.5,       // TonC/Ha
    "land_cover": {             // Land cover distribution
      "tree_cover": 45.2,
      "shrubland": 12.3,
      "grassland": 8.5,
      // ... 9 categories total
    }
  },
  "geometry": { ... }
}
```

### GeoTIFF Structure (Agam Prediction):

```javascript
{
  "filename": "agam_prediction.tif",
  "width": 1024,               // Pixel width
  "height": 768,               // Pixel height
  "bands": 1,                  // Single band (class values)
  "dataType": "uint8",         // 8-bit unsigned integer
  "projection": "EPSG:4326",   // WGS84 coordinate system
  "bbox": {                    // Bounding box
    "west": 100.123,
    "south": -0.456,
    "east": 100.789,
    "north": -0.012
  },
  "classes": {                 // Class mapping
    "1": {
      "name": "Mahoni",
      "scientificName": "Swietenia macrophylla",
      "description": "Suitable for lowland areas",
      "color": "#2E7D32"
    },
    // ... other classes
  }
}
```

### Land Cover Classification (9 Categories - ESA 2021):

1. **Tree Cover**: Tree cover (forests)
2. **Shrubland**: Shrubland
3. **Grassland**: Grassland
4. **Cropland**: Agricultural land
5. **Built-up**: Built-up areas
6. **Bare/Sparse Vegetation**: Open land
7. **Snow and Ice**: Snow and ice (not present in Sumatra)
8. **Permanent Water Bodies**: Permanent water bodies
9. **Herbaceous Wetland**: Wetlands (including mangroves)

### Carbon Stock Classification:

- **Very Low**: 20-30 TonC/Ha (Red - #DC2626)
- **Low**: 30-38 TonC/Ha (Orange - #F59E0B)
- **Medium**: 38-45 TonC/Ha (Yellow - #EAB308)
- **Good**: 45-50 TonC/Ha (Light Green - #84CC16)
- **High**: 50+ TonC/Ha (Green - #22C55E)

### Suitability Score Classification (Green/Blue Carbon):

- **Low**: 0-0.4 (Light yellow)
- **Medium**: 0.4-0.7 (Light green)
- **High**: 0.7-1.0 (Dark green/Dark blue)

## 🚀 Deployment

This platform can be deployed to various hosting platforms:

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

**Environment Variables on Vercel:**

- `NEXT_PUBLIC_MAPTILER_KEY`
- `GEMINI_API_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Netlify

1. Connect repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `.next`
4. Add environment variables

### Railway / AWS Amplify / Other Platforms

Follow each platform's documentation for Next.js deployment.

## 🧪 Testing & Development

```bash
# Run linter
npm run lint

# Build project (checks TypeScript errors)
npm run build

# Run development server
npm run dev
```

## 🔒 Authentication & Admin Access

### Default Admin Setup:

1. Create user in Supabase Authentication dashboard
2. Login using the created email and password
3. Access admin dashboard at `/admin` or `/scar-admin`

### Protected Routes:

- `/admin` - Main admin dashboard (full-featured)
- `/scar-admin` - Alternative admin dashboard
- `/login` - Login page

### Middleware Protection:

```typescript
// middleware.ts protects the following routes:
- /admin/*
- /scar-admin/*
- POST /api/articles
- PUT /api/articles/:id
- DELETE /api/articles/:id
```

## 📚 Utility Scripts

### Data Processing Scripts:

```bash
# Process Agam TIFF prediction
node scripts/processAgamTiffPrediction.js

# Update Agam metadata from CSV
node scripts/updateAgamMetadataFromCSV.js

# Convert KMZ to GeoJSON
node scripts/convertAgamKmzToGeoJSON.js

# Process all provinces
node scripts/processAllProvinces.js

# Update carbon data
node scripts/updateSumateraCarbonData.js

# Update regency data
node scripts/updateRegencyRealData.js
```

### Data Sources:

- **Province GeoJSON**: `public/data/indonesia_provinces_enriched.geojson`
- **Regency GeoJSON**: `public/data/indonesia_regencies_enriched.geojson`
- **Agam TIFF**: `public/data/agam_prediction.tif`
- **Land Cover CSV**: `public/data/ESA_LandCover_Sumatra_Provinsi_2021.csv`
- **Tree Database**: `public/data/trees.json`

## 🤝 Contributing

Contributions from everyone are welcome!

### Development Workflow:

1. **Fork** this repository
2. **Create** feature branch (`git checkout -b feat/amazing-feature`)
3. **Commit** changes (`git commit -m 'feat: add amazing feature'`)
4. **Push** to branch (`git push origin feat/amazing-feature`)
5. **Open** Pull Request

### Code Standards:

- **TypeScript**: Strict type checking enabled
- **ESLint**: Code quality and consistency
- **Conventional Commits**: Standard commit message format
- **Component Structure**: Functional components with hooks
- **File Naming**: PascalCase for components, camelCase for utils

## 📝 Commit Message Convention

Use **conventional commits** format for clean commit messages:

```
feat: add tree species prediction feature
fix: fix province zoom for MultiPolygon
docs: update README with complete documentation
refactor: improve map rendering performance
style: format code with Tailwind conventions
perf: optimize data loading with caching
test: add tests for API routes
chore: update dependencies
```

### Commit Types:

- `feat`: New feature or enhancement
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Build process or tool changes

## 📄 License

Distributed under the MIT License. See `LICENSE` file for more information.

## 📞 Contact

- **Developer**: Reza Luthfi Akbar and Gamascar Team
- **Email**: hello.rezaluthfi@gmail.com
- **GitHub**: [@rezaluthfi](https://github.com/rezaluthfi)
- **LinkedIn**: [Reza Luthfi Akbar](https://linkedin.com/in/rezaluthfi)
- **Issues**: [GitHub Issues](https://github.com/rezaluthfi/scar/issues)

## 🙏 Acknowledgments

- **Google AI** for Gemini API and AI capabilities
- **MapTiler** for providing high-quality base map tiles
- **MapLibre GL** for open-source mapping library
- **Next.js Team** for amazing React framework
- **Tailwind CSS** for utility-first CSS framework
- **Framer Motion** for smooth animations
- **Supabase** for database and authentication platform
- **Recharts** for data visualization library
- **Indonesian Government** for open geospatial data
- **ESA (European Space Agency)** for land cover data 2021
- **ASEAN Geospatial Challenge 2026** for project inspiration

## 🌟 Features Summary

| Feature                   | Status      | Technology         |
| ------------------------- | ----------- | ------------------ |
| Interactive Map           | ✅ Complete | MapLibre GL        |
| Multi-layer Visualization | ✅ Complete | GeoJSON + Heatmap  |
| GeoTIFF Processing        | ✅ Complete | geotiff.js         |
| AI Chatbot                | ✅ Complete | Google Gemini      |
| Admin Dashboard           | ✅ Complete | Next.js + Supabase |
| Authentication            | ✅ Complete | Supabase Auth      |
| Statistics Panel          | ✅ Complete | Recharts           |
| Onboarding Tutorial       | ✅ Complete | Framer Motion      |
| PNG Export                | ✅ Complete | Canvas API         |
| Internationalization      | ✅ Complete | next-intl          |
| Responsive Design         | ✅ Complete | Tailwind CSS       |

## 📈 Project Stats

- **Total Lines of Code**: ~15,000+
- **Components**: 10+ React components
- **API Routes**: 5 API endpoints
- **Data Files**: 200+ GeoJSON files
- **Provinces Covered**: 10 Sumatra provinces
- **Regencies Covered**: 154 regencies/cities
- **Languages**: Indonesian & English
- **Dependencies**: 20+ production packages

---

<div align="center">

**SCAR — Sumatra Carbon Assessment & Restoration**

_"AI-Powered Geospatial Analysis Platform for Carbon Assessment & Restoration"_ 🌍🌱💚

Made with ❤️ by Gamascar Team

[Website](https://scar.vercel.app) • [Documentation](https://github.com/rezaluthfi/scar) • [Report Bug](https://github.com/rezaluthfi/scar/issues) • [Request Feature](https://github.com/rezaluthfi/scar/issues)

</div>
