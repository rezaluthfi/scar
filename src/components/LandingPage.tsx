"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Bot } from "lucide-react";

const MapComponent = dynamic(() => import("./MapComponent"), { ssr: false });

type Language = "en" | "id";

const content = {
  en: {
    title: "SCAR (Sumatra Carbon Assessment & Restoration)",
    subtitle:
      "Carbon Stock Modeling & Restoration Potential Recommendations Platform for Sumatra",
    tagline: "Empowering Climate Action through Data-Driven Insights",
    description:
      "SCAR is a geospatial intelligence platform that integrates Artificial Intelligence (AI) with multi-source geospatial data to model green and blue carbon stocks, predict restoration potential, and optimize tree-species selection at the regency level across Sumatra.",
    mission: {
      title: "Our Mission",
      text: "To be the leading geospatial platform that facilitates increased restoration potential and climate adaptation capabilities through open, accessible AI-based carbon stock modeling.",
    },
    featuresTitle: "Our Features",
    features: [
      {
        title: "Interactive Map",
        desc: "Navigate visual maps of carbon distribution (green & blue carbon) across Sumatra provinces with zoom controls and detailed data layers.",
      },
      {
        title: "AI Chatbot Assistant",
        desc: "Provides instant, data-driven answers and basic insights about the site via an AI-powered chatbot.",
      },
      {
        title: "Carbon Stock Data",
        desc: "Contains estimated totals of stored carbon distribution used as primary inputs for spatial analysis and modeling.",
      },
      {
        title: "Tree Recommendations",
        desc: "Delivers AI-optimized species recommendations based on environmental conditions and carbon stock data for each location.",
      },
      {
        title: "Statistics data",
        desc: "Shows in-depth data statistics about carbon stocks, demographics, and environmental metrics to support analysis.",
      },
      {
        title: "Export Map Image",
        desc: "Users can download high-quality PNG images of the map view including all active layers.",
      },
    ],
    stats: [
      { value: "154", label: "Regencies Covered" },
      { value: "10", label: "Provinces" },
      { value: "6", label: "Key Features" },
    ],
    about: {
      title: "About This Platform",
      paragraphs: [
        "SCAR (Sumatra Carbon Assessment & Restoration) is a geospatial intelligence platform developed to support climate action implementation and to contribute toward the Sustainable Development Goals (SDGs).",
        "SCAR leverages Artificial Intelligence (AI) and a comprehensive collection of geospatial datasets to provide actionable insights for carbon stock management and forest restoration planning.",
        "SCAR integrates multi-source data to produce accurate Carbon Stock assessments, focusing on green carbon (terrestrial forests) and blue carbon (coastal and wetland ecosystems) across Sumatra's diverse landscapes.",
      ],
    },
    sdgs: {
      title: "Contributing to UN Sustainable Development Goals",
      description:
        "SCAR directly supports three key UN Sustainable Development Goals through comprehensive climate action, marine conservation, and terrestrial ecosystem restoration.",
      goals: [
        {
          number: 13,
          title: "Climate Action",
          description:
            "Take urgent action to combat climate change and its impacts through carbon stock monitoring and climate adaptation strategies.",
          detailedDescription:
            "SCAR contributes to SDG 13 by providing comprehensive carbon stock monitoring across Sumatra's diverse ecosystems. The platform enables evidence-based climate action through real-time data visualization, carbon sequestration assessment, and climate adaptation planning. By quantifying both green and blue carbon stocks, SCAR empowers stakeholders to make informed decisions in climate mitigation strategies and helps track progress toward national and international climate commitments.",
        },
        {
          number: 14,
          title: "Life Below Water",
          description:
            "Conserve and sustainably use oceans, seas, and marine resources by assessing blue carbon in coastal and wetland ecosystems.",
          detailedDescription:
            "Through blue carbon assessment, SCAR supports SDG 14 by mapping and monitoring carbon stocks in coastal ecosystems including mangroves, seagrass beds, and tidal marshes. These coastal 'blue carbon' ecosystems are among the most efficient carbon sinks on Earth. The platform provides critical data for marine spatial planning, coastal zone management, and the conservation of marine biodiversity, ensuring sustainable use of ocean resources while protecting vital carbon reservoirs.",
        },
        {
          number: 15,
          title: "Life on Land",
          description:
            "Protect, restore, and promote sustainable use of terrestrial ecosystems through forest carbon assessment and restoration planning.",
          detailedDescription:
            "SCAR advances SDG 15 by providing detailed assessments of terrestrial carbon stocks across Sumatra's forests and identifying priority areas for restoration. The platform supports sustainable forest management, biodiversity conservation, and land degradation neutrality through AI-powered tree species recommendations and restoration potential mapping. By integrating multi-source geospatial data, SCAR helps stakeholders implement effective conservation strategies and monitor the health of terrestrial ecosystems.",
        },
      ],
    },
    materials: {
      title: "Educational Materials",
      description:
        "Master fundamental concepts about carbon, ecosystem restoration, and sustainable development through our comprehensive learning materials.",
      items: [
        {
          id: 1,
          title: "Learn About Carbon",
          subtitle: "Understanding Carbon in Depth",
          content: [
            "Carbon is an element that has existed since the beginning of Earth's formation. Carbon exists in every living and non-living matter in the air as carbon dioxide gas. Carbon has become a fundamental element in Earth's climate regulation that circulates through complex biogeochemical cycles. The balance of its cycle is very sensitive to disturbances from human activities. Therefore, the carbon sequestration process becomes very important as a buffer to reduce carbon accumulation in the atmosphere.",
            "Carbon sequestration is the process of absorbing and storing carbon from the atmosphere into natural reservoirs, such as plant biomass, soil, wetlands, and marine sediments. Vegetation captures carbon dioxide through photosynthesis and converts it into organic matter stored in plant tissues and transferred to the soil through decomposition processes. Tropical forest areas, peatlands, and mangroves have very high sequestration capacity because of their ability to store carbon for long periods. However, this capacity can decrease significantly due to vegetation land degradation and land use change.",
            "Carbon storage categories in ecosystems are classified into Green Carbon and Blue Carbon based on the ecological domain where carbon is isolated. Green Carbon accumulates in terrestrial ecosystems, such as forests and peatlands. Conversely, Blue Carbon is bound in coastal ecosystems, such as mangroves and seagrass beds. All carbon reserves stored in biomass or sediments from both ecological domains are quantified as carbon stock. In essence, forests, soil, oceans and atmosphere all store carbon that moves dynamically between these storage places over time.",
          ],
          image: "/images/materi/img-materi-1.jpg",
          imagePosition: 2, // setelah paragraf kedua
        },
        {
          id: 2,
          title: "Learn About Restoration",
          subtitle: "Lorem ipsum dolor sit amet",
          content: [
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
            "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
            "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.",
          ],
          image: null,
          imagePosition: null,
        },
        {
          id: 3,
          title: "Learn About SDGs",
          subtitle: "Lorem ipsum dolor sit amet",
          content: [
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
            "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
            "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.",
          ],
          image: null,
          imagePosition: null,
        },
      ],
    },
    articles: {
      title: "Latest Articles",
      description:
        "Read our latest research and insights about carbon, deforestation, and climate change in Sumatra.",
      items: [
        {
          id: 1,
          title:
            "Carbon Conditions in Sumatra: From Carbon Sink to Emission Source",
          subtitle: "In-Depth Analysis of Sumatra's Carbon Crisis",
          category: "Carbon",
          excerpt:
            "Sumatra plays a crucial role in global carbon balance. Its tropical forests and peatlands serve as natural carbon sinks with enormous capacity...",
          image: "/images/articles/img-article-1.jpg",
          imageCredit: "Source: pinterest.com (Gunung Leuser National Park)",
          date: "2025-11-07",
          readTime: "8 min read",
        },
        {
          id: 2,
          title: "Deforestation in Sumatra",
          subtitle: "Lorem ipsum dolor sit amet",
          category: "Deforestation",
          excerpt:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua...",
          image: null,
          imageCredit: null,
          date: "2025-01-10",
          readTime: "6 min read",
        },
        {
          id: 3,
          title: "Climate Change Impact",
          subtitle: "Lorem ipsum dolor sit amet",
          category: "Climate Change",
          excerpt:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua...",
          image: null,
          imageCredit: null,
          date: "2025-01-05",
          readTime: "7 min read",
        },
      ],
    },
    cta: "Explore the Map",
    ctaSecondary: "Try Demo",
    tryMap: "Try the Interactive Map",
    tryMapDesc: "Explore real carbon stock data across Sumatera provinces",
    languageLabel: "Language",
    footer: {
      about: {
        title: "SCAR (Sumatra Carbon Assessment & Restoration)",
        text: "Advanced geospatial platform for carbon stock analysis and forest restoration planning across Sumatera.",
      },
      quickLinks: {
        title: "Quick Links",
        links: [
          { text: "Interactive Map", href: "#map" },
          { text: "Data Sources", href: "#sources" },
          { text: "Methodology", href: "#methodology" },
        ],
      },
      dataSources: {
        title: "Data Sources",
        sources: [
          "BPS (Statistics Indonesia)",
          "Kemendagri RI",
          "Ministry of Environment",
          "Sentinel 2A - European Space Agency",
        ],
      },
      contact: {
        title: "Contact",
        email: "scar.id@gmail.com",
        location:
          "Bulaksumur, Caturtunggal, Depok, Sleman Regency, Special Region of Yogyakarta 55281",
      },
      copyright:
        "© 2025 SCAR (Sumatra Carbon Assessment & Restoration). All rights reserved.",
      disclaimer:
        "This platform is provided for research and planning purposes. Data accuracy is continuously validated against official sources.",
    },
  },
  id: {
    title: "SCAR (Sumatra Carbon Assessment & Restoration)",
    subtitle:
      "Platform Pemodelan Stok Karbon & Rekomendasi Potensi Restorasi Pulau Sumatera",
    tagline: "Memberdayakan Aksi Iklim melalui Wawasan Berbasis Data",
    description:
      "Platform kecerdasan geospasial yang mengintegrasikan model Artificial Intelligence (AI) dengan data geospasial untuk Pemodelan Stok Karbon (Green & Blue), prediksi potensi restorasi, dan optimalisasi pemilihan spesies pohon di tingkat kabupaten guna mitigasi perubahan iklim di Sumatera.",
    mission: {
      title: "Misi Kami",
      text: "Menjadi platform geospasial terkemuka yang memfasilitasi peningkatan kapabilitas potensi Restorasi dan Adaptasi Iklim melalui Pemodelan Cadangan Karbon berbasis Kecerdasan Buatan (AI) yang terbuka dan mudah diakses.",
    },
    featuresTitle: "Fitur Kami",
    features: [
      {
        title: "Interactive Map",
        desc: "Menavigasi visual peta distribusi karbon (blue and green carbon) di seluruh provinsi di Pulau Sumatera dengan kontrol zoom dan lapisan layer data terperinci.",
      },
      {
        title: "AI Chatbot Assistant",
        desc: "Menyediakan jawaban instan dan dasar wawasan terkait website berbasis data melalui chatbot yang didukung teknologi AI.",
      },
      {
        title: "Carbon Stock Data",
        desc: "Berisi total estimasi distribusi cadangan karbon yang tersimpan dan digunakan sebagai input utama untuk analisis spasial dan pemodelan.",
      },
      {
        title: "Tree Recommendations",
        desc: "Memberikan rekomendasi spesies atau jenis pohon yang dioptimalkan oleh AI berdasarkan kondisi lingkungan dan data stok karbon di suatu lokasi.",
      },
      {
        title: "Statistics data",
        desc: "Menampilkan statistik data mendalam tentang data stok karbon, demografi, dan metrik lingkungan untuk mendukung analisis.",
      },
      {
        title: "Export Map Image",
        desc: "Pengguna dapat mengunduh gambar peta PNG berkualitas tinggi dari tampilan peta, termasuk semua lapisan yang aktif.",
      },
    ],
    stats: [
      { value: "154", label: "Kabupaten/Kota" },
      { value: "10", label: "Provinsi" },
      { value: "6", label: "Fitur Unggulan" },
    ],
    about: {
      title: "Tentang Platform Ini",
      paragraphs: [
        "SCAR (Sumatra Carbon Assessment & Restoration) merupakan platform kecerdasan geospasial yang dikembangkan untuk mendukung implementasi aksi iklim dan mencapai point Sustainable Development Goals (SDGs).",
        "SCAR memanfaatkan teknologi Kecerdasan Buatan (AI) dan himpunan data geospasial yang komprehensif untuk menyediakan wawasan yang dapat ditindaklanjuti (actionable insights) dalam pengelolaan stok karbon dan restorasi hutan.",
        "SCAR mengintegrasikan data multi source guna menghasilkan penilaian Cadangan Karbon yang akurat. SCAR berfokus pada Karbon Hijau (hutan darat) dan Karbon Biru (ekosistem pesisir dan lahan basah) di seluruh keragaman bentang alam Pulau Sumatera.",
      ],
    },
    sdgs: {
      title: "Berkontribusi pada Tujuan Pembangunan Berkelanjutan PBB",
      description:
        "SCAR secara langsung mendukung tiga Tujuan Pembangunan Berkelanjutan PBB melalui aksi iklim komprehensif, konservasi laut, dan restorasi ekosistem darat.",
      goals: [
        {
          number: 13,
          title: "Aksi Iklim",
          description:
            "Mengambil tindakan mendesak untuk memerangi perubahan iklim dan dampaknya melalui pemantauan stok karbon dan strategi adaptasi iklim.",
          detailedDescription:
            "SCAR berkontribusi pada SDG 13 dengan menyediakan pemantauan stok karbon komprehensif di berbagai ekosistem Sumatera. Platform ini memungkinkan aksi iklim berbasis bukti melalui visualisasi data real-time, penilaian penyerapan karbon, dan perencanaan adaptasi iklim. Dengan mengkuantifikasi stok karbon hijau dan biru, SCAR memberdayakan pemangku kepentingan untuk membuat keputusan yang tepat dalam strategi mitigasi iklim dan membantu melacak kemajuan menuju komitmen iklim nasional dan internasional.",
        },
        {
          number: 14,
          title: "Kehidupan di Bawah Air",
          description:
            "Melestarikan dan menggunakan secara berkelanjutan samudra, laut, dan sumber daya kelautan melalui penilaian karbon biru di ekosistem pesisir dan lahan basah.",
          detailedDescription:
            "Melalui penilaian karbon biru, SCAR mendukung SDG 14 dengan memetakan dan memantau stok karbon di ekosistem pesisir termasuk mangrove, padang lamun, dan rawa pasang surut. Ekosistem pesisir 'karbon biru' ini merupakan penyerap karbon paling efisien di Bumi. Platform ini menyediakan data kritis untuk perencanaan tata ruang laut, pengelolaan zona pesisir, dan konservasi keanekaragaman hayati laut, memastikan pemanfaatan berkelanjutan sumber daya laut sambil melindungi reservoir karbon vital.",
        },
        {
          number: 15,
          title: "Kehidupan di Darat",
          description:
            "Melindungi, memulihkan, dan mempromosikan penggunaan berkelanjutan ekosistem darat melalui penilaian karbon hutan dan perencanaan restorasi.",
          detailedDescription:
            "SCAR memajukan SDG 15 dengan menyediakan penilaian terperinci stok karbon terestrial di hutan Sumatera dan mengidentifikasi area prioritas untuk restorasi. Platform ini mendukung pengelolaan hutan berkelanjutan, konservasi keanekaragaman hayati, dan netralitas degradasi lahan melalui rekomendasi spesies pohon berbasis AI dan pemetaan potensi restorasi. Dengan mengintegrasikan data geospasial multi-sumber, SCAR membantu pemangku kepentingan menerapkan strategi konservasi efektif dan memantau kesehatan ekosistem darat.",
        },
      ],
    },
    materials: {
      title: "Materi Edukasi",
      description:
        "Kuasi konsep-konsep fundamental tentang karbon, restorasi ekosistem, dan pembangunan berkelanjutan melalui materi pembelajaran komprehensif kami.",
      items: [
        {
          id: 1,
          title: "Pelajari Tentang Karbon",
          subtitle: "Mengenal Lebih Dalam Karbon",
          content: [
            "Karbon merupakan unsur yang telah ada sejak awal mula pembentukan Bumi. Karbon terdapat pada setiap materi hidup maupun mati yang berada di udara dalam wujud gas karbondioksida. Karbon telah menjadi elemen fundamental dalam regulasi iklim bumi yang beredar melalui siklus biogeokimia yang kompleks. Keseimbangan siklusnya sangat sensitif terhadap gangguan aktivitas manusia. Oleh karena itu, proses sekuestrasi karbon menjadi sangat penting sebagai penyangga untuk mengurangi akumulasi karbon di atmosfer.",
            "Sekuestrasi karbon merupakan proses penyerapan dan penyimpanan karbon dari atmosfer ke dalam reservoir alami, seperti biomassa tumbuhan, tanah, lahan basah, dan sedimen laut. Vegetasi menangkap karbon dioksida melalui proses fotosintesis dan mengubahnya menjadi materi organik yang tersimpan dalam jaringan tumbuhan dan dialirkan ke dalam tanah melalui proses dekomposisi. Wilayah hutan tropis, gambut, dan mangrove memiliki kapasitas sekuestrasi yang sangat tinggi karena kemampuan menyimpan karbon dalam jangka waktu panjang. Namun, kapasitas tersebut dapat menurun secara signifikan akibat degradasi dan alih fungsi lahan vegetasi.",
            "Kategori penyimpanan karbon pada ekosistem diklasifikasikan menjadi Green Carbon dan Blue Carbon yang didasarkan pada domain ekologis tempat karbon diisolasi. Green Carbon terakumulasi di ekosistem daratan, seperti hutan dan lahan gambut. Sebaliknya, Blue Carbon diikat dalam ekosistem pesisir, seperti mangrove dan padang lamun. Seluruh cadangan karbon yang tersimpan dalam biomassa maupun sedimen dari kedua domain ekologis tersebut dikuantifikasi sebagai stok karbon (carbon stock). Sejatinya hutan, tanah, laut dan atmosfer semuanya menyimpan karbon yang berpindah secara dinamis diantara tempat-tempat penyimpanan tersebut sepanjang waktu.",
          ],
          image: "/images/materi/img-materi-1.jpg",
          imagePosition: 2, // setelah paragraf kedua
        },
        {
          id: 2,
          title: "Pelajari Tentang Restorasi",
          subtitle: "Lorem ipsum dolor sit amet",
          content: [
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
            "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
            "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.",
          ],
          image: null,
          imagePosition: null,
        },
        {
          id: 3,
          title: "Pelajari Tentang SDGs",
          subtitle: "Lorem ipsum dolor sit amet",
          content: [
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
            "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
            "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.",
          ],
          image: null,
          imagePosition: null,
        },
      ],
    },
    articles: {
      title: "Artikel Terbaru",
      description:
        "Baca riset dan wawasan terbaru kami tentang karbon, deforestasi, dan perubahan iklim di Sumatera.",
      items: [
        {
          id: 1,
          title:
            "Kondisi Karbon Pulau Sumatra: dari Penyimpan Menjadi Penyumbang Emisi",
          subtitle: "Analisis Mendalam Krisis Karbon di Pulau Sumatra",
          category: "Karbon",
          excerpt:
            "Pulau Sumatra merupakan salah satu wilayah dengan peran penting dalam keseimbangan emisi karbon global. Ekosistem hutan tropis dan lahan gambutnya berfungsi sebagai penyimpan karbon alami dengan kapasitas yang sangat besar...",
          image: "/images/articles/img-article-1.jpg",
          imageCredit: "Sumber: pinterest.com (taman nasional gunung leuser)",
          date: "2025-11-07",
          readTime: "8 menit baca",
        },
        {
          id: 2,
          title: "Deforestasi di Sumatera",
          subtitle: "Lorem ipsum dolor sit amet",
          category: "Deforestasi",
          excerpt:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua...",
          image: null,
          imageCredit: null,
          date: "2025-01-10",
          readTime: "6 menit baca",
        },
        {
          id: 3,
          title: "Dampak Perubahan Iklim",
          subtitle: "Lorem ipsum dolor sit amet",
          category: "Perubahan Iklim",
          excerpt:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua...",
          image: null,
          imageCredit: null,
          date: "2025-01-05",
          readTime: "7 menit baca",
        },
      ],
    },
    cta: "Jelajahi Peta",
    ctaSecondary: "Coba Demo",
    tryMap: "Coba Peta Interaktif",
    tryMapDesc: "Jelajahi data stok karbon riil di seluruh provinsi Sumatera",
    languageLabel: "Bahasa",
    footer: {
      about: {
        title: "SCAR (Sumatra Carbon Assessment & Restoration)",
        text: "Platform geospasial canggih untuk analisis stok karbon dan perencanaan restorasi hutan di seluruh Sumatera.",
      },
      quickLinks: {
        title: "Tautan Cepat",
        links: [
          { text: "Peta Interaktif", href: "#map" },
          { text: "Sumber Data", href: "#sources" },
          { text: "Metodologi", href: "#methodology" },
        ],
      },
      dataSources: {
        title: "Sumber Data",
        sources: [
          "BPS (Badan Pusat Statistik)",
          "Kemendagri RI",
          "Kementerian Lingkungan Hidup",
          "Sentinel 2A - European Space Agency",
        ],
      },
      contact: {
        title: "Kontak",
        email: "scar.id@gmail.com",
        location:
          "Bulaksumur, Caturtunggal, Depok, Kab. Sleman, Daerah Istimewa Yogyakarta 55281",
      },
      copyright:
        "© 2025 SCAR (Sumatra Carbon Assessment & Restoration). Hak cipta dilindungi.",
      disclaimer:
        "Platform ini disediakan untuk tujuan penelitian dan perencanaan. Akurasi data terus divalidasi terhadap sumber resmi.",
    },
  },
};

// Icon components
const icons = {
  map: (
    <svg
      className="w-12 h-12"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
      />
    </svg>
  ),
  chatbot: <Bot className="w-12 h-12" />,
  tree: (
    <svg
      className="w-12 h-12"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
      />
    </svg>
  ),
  analytics: (
    <svg
      className="w-12 h-12"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
      />
    </svg>
  ),
  heatmap: (
    <svg
      className="w-12 h-12"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M4 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3zM14 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1h-4a1 1 0 01-1-1v-3z"
      />
    </svg>
  ),
  carbon: (
    <svg
      className="w-12 h-12"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),
  download: (
    <svg
      className="w-12 h-12"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    </svg>
  ),
};

const LandingPage: React.FC = () => {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>("en");
  const [mounted, setMounted] = useState<boolean>(false);
  const [selectedSDG, setSelectedSDG] = useState<number | null>(null);
  const [particles, setParticles] = useState<
    Array<{
      id: number;
      x: number;
      y: number;
      size: number;
      color: string;
      duration: number;
      delay: number;
    }>
  >([]);
  const [shapes, setShapes] = useState<
    Array<{
      id: number;
      x: number;
      y: number;
      size: number;
      color: string;
      shape: number;
      rotationDuration: number;
      moveDuration: number;
      delay: number;
    }>
  >([]);
  const [orbs, setOrbs] = useState<
    Array<{
      id: number;
      x: number;
      y: number;
      size: number;
      duration: number;
      delay: number;
    }>
  >([]);
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0.8]);
  const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);

  const currentContent = content[language];
  // Extract expansion inside parentheses from title, fallback to subtitle
  const _expMatch = currentContent.title.match(/\((.*)\)/);
  const expansion = _expMatch ? _expMatch[1] : currentContent.subtitle;

  const handleEnterMap = () => {
    router.push("/map");
  };

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem("language", lang);
    console.log("Language changed to:", lang);
  };

  const handleScrollToMap = () => {
    const mapSection = document.getElementById("map-preview");
    if (mapSection) {
      mapSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleMaterialClick = (id: number) => {
    // Navigate to material page
    router.push(`/materials/${id}`);
  };

  const handleArticleClick = (id: number) => {
    // Navigate to article page
    router.push(`/articles/${id}`);
  };

  const getFeatureIcon = (index: number) => {
    // Order should match currentContent.features:
    // 0: Interactive Map, 1: AI Chatbot Assistant, 2: Carbon Stock Data,
    // 3: Tree Recommendations, 4: Statistics data, 5: Export Map Image
    const iconList = [
      icons.map,
      icons.chatbot,
      icons.carbon,
      icons.tree,
      icons.analytics,
      icons.download,
    ];

    // Fallback to map icon if index out of range
    return iconList[index] ?? icons.map;
  };

  // Prevent hydration mismatch: only render motion-related content after client mount
  useEffect(() => {
    setMounted(true);
  }, []);

  // Initialize animated particles on client side
  useEffect(() => {
    const newParticles = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 1.5 + 0.5,
      color:
        i % 4 === 0
          ? "emerald"
          : i % 4 === 1
          ? "blue"
          : i % 4 === 2
          ? "cyan"
          : "teal",
      duration: Math.random() * 15 + 10,
      delay: Math.random() * 5,
    }));
    setParticles(newParticles);

    const newShapes = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 20 + 10,
      color: i % 3 === 0 ? "emerald" : i % 3 === 1 ? "blue" : "cyan",
      shape: i % 4,
      rotationDuration: Math.random() * 20 + 15,
      moveDuration: Math.random() * 25 + 20,
      delay: Math.random() * 5,
    }));
    setShapes(newShapes);

    const newOrbs = Array.from({ length: 5 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 40 + 20,
      duration: Math.random() * 30 + 25,
      delay: Math.random() * 10,
    }));
    setOrbs(newOrbs);
  }, []);

  if (!mounted) {
    // Render a minimal placeholder until client hydration to avoid SSR/CSR markup mismatch
    return <div style={{ minHeight: "100vh", background: "transparent" }} />;
  }

  // Scroll animation wrapper component
  const ScrollReveal = ({
    children,
    delay = 0,
  }: {
    children: React.ReactNode;
    delay?: number;
  }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });

    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 40 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.6, delay, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-50 bg-linear-to-br from-slate-900 via-blue-950 to-emerald-950 overflow-auto custom-scrollbar"
      suppressHydrationWarning
    >
      {/* Animated Background Particles */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        suppressHydrationWarning
      >
        <motion.div
          className="absolute w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"
          animate={{
            x: [-50, 0, -50],
            y: [-50, 0, -50],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ top: "-12rem", left: "-12rem", opacity }}
        />
        <motion.div
          className="absolute w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl"
          animate={{
            x: [0, 30, 0],
            y: [0, -30, 0],
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ top: "33%", right: "-12rem", opacity }}
        />
        <motion.div
          className="absolute w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"
          animate={{
            x: [0, -20, 0],
            y: [0, 20, 0],
            scale: [1, 1.12, 1],
          }}
          transition={{
            duration: 22,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ top: "66%", left: "25%", opacity }}
        />
        <motion.div
          className="absolute w-96 h-96 bg-teal-500/10 rounded-full blur-3xl"
          animate={{
            x: [0, 25, 0],
            y: [0, -25, 0],
            scale: [1, 1.08, 1],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ bottom: "-12rem", right: "25%", opacity }}
        />
      </div>

      {/* Enhanced Floating Particles - Hero Section Only */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ height: "100vh" }}
      >
        {/* Small floating particles */}
        {particles.map((particle) => (
          <motion.div
            key={`particle-${particle.id}`}
            className={`absolute rounded-full bg-${particle.color}-400/20`}
            style={{
              width: `${particle.size}px`,
              height: `${particle.size}px`,
            }}
            animate={{
              x: [0, Math.random() * 200 - 100, 0],
              y: [0, Math.random() * 200 - 100, 0],
              opacity: [0, 0.6, 0],
              scale: [0.5, 1, 0.5],
            }}
            transition={{
              duration: particle.duration,
              repeat: Infinity,
              ease: "easeInOut",
              delay: particle.delay,
            }}
            initial={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
            }}
          />
        ))}

        {/* Geometric shapes */}
        {shapes.map((shape) => (
          <motion.div
            key={`shape-${shape.id}`}
            className={`absolute bg-${shape.color}-500/10 border border-${shape.color}-400/20`}
            style={{
              width: `${shape.size}px`,
              height: `${shape.size}px`,
              clipPath:
                shape.shape === 0
                  ? "polygon(50% 0%, 0% 100%, 100% 100%)"
                  : shape.shape === 1
                  ? "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)"
                  : shape.shape === 2
                  ? "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)"
                  : "polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)",
            }}
            animate={{
              rotate: [0, 360],
              x: [0, Math.random() * 200 - 100, 0],
              y: [0, Math.random() * 200 - 100, 0],
            }}
            transition={{
              rotate: {
                duration: shape.rotationDuration,
                repeat: Infinity,
                ease: "linear",
              },
              x: {
                duration: shape.moveDuration,
                repeat: Infinity,
                ease: "easeInOut",
              },
              y: {
                duration: shape.moveDuration,
                repeat: Infinity,
                ease: "easeInOut",
                delay: shape.delay,
              },
            }}
            initial={{
              left: `${shape.x}%`,
              top: `${shape.y}%`,
            }}
          />
        ))}

        {/* Floating orbs with glow */}
        {orbs.map((orb) => (
          <motion.div
            key={`orb-${orb.id}`}
            className="absolute rounded-full bg-linear-to-r from-emerald-400/20 to-blue-400/20 blur-sm"
            style={{
              width: `${orb.size}px`,
              height: `${orb.size}px`,
            }}
            animate={{
              x: [0, Math.random() * 300 - 150, 0],
              y: [0, Math.random() * 300 - 150, 0],
              scale: [0.8, 1.2, 0.8],
              opacity: [0.3, 0.7, 0.3],
            }}
            transition={{
              duration: orb.duration,
              repeat: Infinity,
              ease: "easeInOut",
              delay: orb.delay,
            }}
            initial={{
              left: `${orb.x}%`,
              top: `${orb.y}%`,
            }}
          />
        ))}
      </div>

      {/* Language Selector */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="absolute top-6 right-6 z-50"
      >
        <div className="flex items-center gap-3 bg-white/5 backdrop-blur-xl rounded-full px-4 py-2 border border-white/10 shadow-lg">
          <span className="text-white/70 text-sm font-medium">
            {currentContent.languageLabel}:
          </span>
          <button
            onClick={() => handleLanguageChange("en")}
            className={`px-3 py-1 rounded-full text-sm font-semibold transition-all duration-300 cursor-pointer ${
              language === "en"
                ? "bg-linear-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/50"
                : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            EN
          </button>
          <button
            onClick={() => handleLanguageChange("id")}
            className={`px-3 py-1 rounded-full text-sm font-semibold transition-all duration-300 cursor-pointer ${
              language === "id"
                ? "bg-linear-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/50"
                : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            ID
          </button>
        </div>
      </motion.div>

      {/* Main Content Container */}
      <div className="relative z-10 px-6 py-12">
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
            style={{ opacity, scale }}
            className="text-center mb-12"
          >
            {/* Logo/Icon */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                delay: 0.3,
                duration: 0.6,
                ease: "easeOut",
              }}
              className="mb-8 flex justify-center"
            >
              <div className="relative">
                <motion.div
                  className="absolute inset-0 bg-cyan-400/20 blur-2xl rounded-full"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
                <div className="relative bg-linear-to-br from-blue-500/20 to-emerald-500/20 backdrop-blur-xl p-6 rounded-3xl border-2 border-white/20 shadow-2xl">
                  <svg
                    className="w-20 h-20 text-cyan-300"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
            </motion.div>

            <div className="mb-4">
              <h1 className="text-7xl md:text-9xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-blue-400 via-cyan-300 to-emerald-400 tracking-tight leading-tight">
                SCAR
              </h1>
              <p className="text-2xl md:text-3xl text-blue-100 font-bold mt-4 tracking-wide">
                ({expansion})
              </p>
            </div>
            <p className="text-base md:text-lg text-white/80 max-w-3xl mx-auto leading-relaxed mb-8">
              {currentContent.description}
            </p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <motion.button
                whileHover={{ scale: 1.08, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleEnterMap}
                className="group relative inline-flex items-center gap-3 bg-linear-to-r from-blue-500 via-blue-500 to-cyan-500 text-white px-12 py-5 rounded-full text-lg font-bold shadow-2xl shadow-blue-500/50 hover:shadow-cyan-400/70 transition-all duration-300 overflow-hidden border-2 border-transparent hover:border-cyan-300/50 cursor-pointer"
              >
                <span className="absolute inset-0 bg-linear-to-r from-cyan-400 via-cyan-400 to-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                <span className="relative z-10 group-hover:scale-105 transition-transform duration-300">
                  {currentContent.cta}
                </span>
                <svg
                  className="relative z-10 w-6 h-6 group-hover:translate-x-2 group-hover:scale-110 transition-all duration-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
                {/* Shine effect on hover */}
                <span className="absolute inset-0 bg-linear-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleScrollToMap}
                className="group inline-flex items-center gap-2 bg-white/10 backdrop-blur-lg text-white px-8 py-5 rounded-full text-lg font-semibold border-2 border-white/20 hover:border-cyan-300/50 hover:bg-white/20 transition-all duration-300 cursor-pointer"
              >
                <span className="group-hover:scale-105 transition-transform duration-300">
                  {currentContent.ctaSecondary}
                </span>
                <svg
                  className="w-5 h-5 group-hover:translate-y-1 transition-transform duration-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 14l-7 7m0 0l-7-7m7 7V3"
                  />
                </svg>
              </motion.button>
            </motion.div>
          </motion.div>

          {/* Stats Section */}
          <ScrollReveal delay={0.1}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-16 max-w-4xl mx-auto">
              {currentContent.stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.5 + index * 0.1,
                    duration: 0.5,
                    ease: "easeOut",
                  }}
                  whileHover={{
                    y: -5,
                    transition: { duration: 0.2 },
                  }}
                  className="relative group"
                >
                  <div className="absolute inset-0 bg-linear-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl blur-lg group-hover:blur-xl transition-all duration-300"></div>
                  <div className="relative bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10 text-center hover:border-cyan-400/30 transition-all duration-300">
                    <motion.div
                      className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-linear-to-r from-blue-400 to-cyan-400 mb-2"
                      whileHover={{
                        scale: 1.05,
                        transition: { duration: 0.2 },
                      }}
                    >
                      {stat.value}
                    </motion.div>
                    <div className="text-sm text-blue-200">{stat.label}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </ScrollReveal>

          {/* Map Preview Section */}
          <ScrollReveal delay={0.2}>
            <div id="map-preview" className="mb-24">
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
                  {currentContent.tryMap}
                </h2>
                <p className="text-white/70 text-base md:text-lg">
                  {currentContent.tryMapDesc}
                </p>
              </div>
              <div
                className="relative rounded-2xl border-4 border-white/30 shadow-2xl overflow-hidden bg-slate-900/50 backdrop-blur-sm flex items-center justify-center"
                style={{ height: "700px" }}
              >
                <div className="w-full h-full rounded-xl overflow-hidden flex items-center justify-center">
                  <div className="scale-[0.82]">
                    <MapComponent />
                  </div>
                </div>
                {/* Fullscreen Button */}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleEnterMap}
                  className="absolute bottom-4 right-4 z-1000 bg-white/90 hover:bg-white text-slate-900 p-3 rounded-lg shadow-lg backdrop-blur-sm border border-white/20 transition-all duration-300 group"
                  title={
                    language === "en" ? "Open Full Map" : "Buka Peta Penuh"
                  }
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
                    />
                  </svg>
                </motion.button>
              </div>
            </div>
          </ScrollReveal>

          {/* Mission Section */}
          <ScrollReveal delay={0.1}>
            <div className="bg-linear-to-br from-blue-500/10 to-emerald-500/10 backdrop-blur-xl rounded-3xl p-8 md:p-12 border border-white/10 mb-24">
              <p className="text-cyan-300 text-sm font-semibold mb-2 text-center uppercase tracking-wide">
                {currentContent.tagline}
              </p>
              <h2 className="text-3xl font-bold text-white mb-4 text-center">
                {currentContent.mission.title}
              </h2>
              <p className="text-white/80 text-center leading-relaxed text-base md:text-lg max-w-4xl mx-auto">
                {currentContent.mission.text}
              </p>
            </div>
          </ScrollReveal>

          {/* Features Grid */}
          <ScrollReveal delay={0.2}>
            <div className="mb-24">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <svg
                      className="w-4 h-4 text-blue-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold text-white">
                    {currentContent.featuresTitle}
                  </h2>
                </div>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentContent.features.map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{
                      delay: index * 0.1,
                      duration: 0.5,
                      ease: "easeOut",
                    }}
                    whileHover={{
                      y: -8,
                      transition: { duration: 0.2 },
                    }}
                    className="relative group h-full"
                  >
                    <div className="absolute inset-0 bg-linear-to-br from-blue-500/20 to-emerald-500/20 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                    <div className="relative bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10 hover:border-cyan-400/30 transition-all duration-300 h-full flex flex-col min-h-[200px]">
                      <motion.div
                        className="text-cyan-300 mb-4"
                        whileHover={{
                          scale: 1.1,
                          y: -2,
                          transition: { duration: 0.2 },
                        }}
                      >
                        {getFeatureIcon(index)}
                      </motion.div>
                      <h3 className="text-lg font-bold text-white mb-3">
                        {feature.title}
                      </h3>
                      <p className="text-white/70 text-sm leading-relaxed grow">
                        {feature.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* About Section */}
          <ScrollReveal delay={0.1}>
            <div className="bg-linear-to-br from-emerald-500/10 to-blue-500/10 backdrop-blur-xl rounded-3xl p-8 md:p-12 border border-white/10 mb-24">
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <svg
                      className="w-4 h-4 text-emerald-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <h2 className="text-3xl font-bold text-white">
                    {currentContent.about.title}
                  </h2>
                </div>
              </div>
              <div className="space-y-4 max-w-4xl mx-auto">
                {currentContent.about.paragraphs.map((paragraph, index) => (
                  <p
                    key={index}
                    className="text-white/80 leading-relaxed text-sm md:text-base"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* SDGs Section */}
          <ScrollReveal delay={0.1}>
            <div className="mb-24">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center">
                    <svg
                      className="w-4 h-4 text-cyan-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold text-white">
                    {currentContent.sdgs.title}
                  </h2>
                </div>
                <p className="text-white/70 text-base md:text-lg max-w-3xl mx-auto">
                  {currentContent.sdgs.description}
                </p>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                {currentContent.sdgs.goals.map((goal, index) => (
                  <motion.div
                    key={goal.number}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -8, scale: 1.02 }}
                    onClick={() => setSelectedSDG(goal.number)}
                    className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden group hover:border-cyan-400/30 transition-all duration-300 cursor-pointer"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={`/images/sdgs/sdg-${goal.number}.png`}
                        alt={`SDG ${goal.number}: ${goal.title}`}
                        className="w-full h-full object-contain p-4 transform group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center font-bold text-white text-lg">
                          {goal.number}
                        </div>
                        <h3 className="text-xl font-bold text-white">
                          {goal.title}
                        </h3>
                      </div>
                      <p className="text-white/70 text-sm leading-relaxed mb-3">
                        {goal.description}
                      </p>
                      <div className="flex items-center gap-2 text-cyan-400 text-sm font-semibold group-hover:gap-3 transition-all">
                        <span>Learn More</span>
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* SDG Modal */}
          {selectedSDG && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedSDG(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-100 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-linear-to-br from-slate-900 to-slate-800 rounded-3xl max-w-4xl w-full max-h-[90vh] border-2 border-cyan-400/30 shadow-2xl"
              >
                {/* Close button */}
                <button
                  onClick={() => setSelectedSDG(null)}
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>

                <div className="p-8 pt-12 pb-12 overflow-y-auto max-h-[calc(90vh-4rem)] custom-scrollbar">
                  {/* SDG Image */}
                  <div className="mb-8 flex justify-center">
                    <img
                      src={`/images/sdgs/sdg-${selectedSDG}.png`}
                      alt={`SDG ${selectedSDG}`}
                      className="max-w-md w-full h-auto rounded-2xl shadow-2xl"
                    />
                  </div>

                  {/* SDG Content */}
                  {currentContent.sdgs.goals
                    .filter((g) => g.number === selectedSDG)
                    .map((goal) => (
                      <div key={goal.number}>
                        <div className="flex items-center gap-4 mb-6">
                          <div className="w-16 h-16 rounded-full bg-linear-to-br from-cyan-400 to-blue-500 flex items-center justify-center font-bold text-white text-2xl shadow-lg">
                            {goal.number}
                          </div>
                          <div>
                            <h3 className="text-3xl font-bold text-white mb-1">
                              {goal.title}
                            </h3>
                            <p className="text-cyan-400 text-sm font-semibold">
                              UN Sustainable Development Goal
                            </p>
                          </div>
                        </div>

                        <div className="space-y-6">
                          <div>
                            <h4 className="text-lg font-semibold text-white mb-3">
                              Overview
                            </h4>
                            <p className="text-white/80 leading-relaxed">
                              {goal.description}
                            </p>
                          </div>

                          <div>
                            <h4 className="text-lg font-semibold text-white mb-3">
                              How SCAR Contributes
                            </h4>
                            <p className="text-white/80 leading-relaxed">
                              {goal.detailedDescription}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* Educational Materials Section */}
          <ScrollReveal delay={0.1}>
            <div className="mb-24">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <svg
                      className="w-4 h-4 text-blue-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                      />
                    </svg>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold text-white">
                    {currentContent.materials.title}
                  </h2>
                </div>
                <p className="text-white/70 text-base md:text-lg max-w-3xl mx-auto">
                  {currentContent.materials.description}
                </p>
              </div>
              <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
                {currentContent.materials.items.map((material, index) => (
                  <motion.div
                    key={`material-${material.id}`}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -8, scale: 1.02 }}
                    onClick={() => handleMaterialClick(material.id)}
                    className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden group hover:border-blue-400/30 transition-all duration-300 cursor-pointer"
                  >
                    {/* Material Image */}
                    <div className="relative h-48 overflow-hidden">
                      {material.image ? (
                        <img
                          src={material.image}
                          alt={`Ilustrasi ${material.title}`}
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-linear-to-br from-blue-400/20 to-blue-500/20 flex items-center justify-center">
                          <svg
                            className="w-16 h-16 text-blue-400/60"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.5}
                              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                            />
                          </svg>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-linear-to-t from-slate-900 via-slate-900/50 to-transparent"></div>
                      <div className="absolute top-4 left-4">
                        <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-400 to-blue-500 flex items-center justify-center font-bold text-white text-lg shadow-lg">
                          {material.id}
                        </div>
                      </div>
                      {/* Type Badge */}
                      <div className="absolute top-4 right-4">
                        <div className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/90 text-white">
                          Educational Material
                        </div>
                      </div>
                    </div>

                    {/* Material Content */}
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-300 transition-colors">
                        {material.title}
                      </h3>
                      <p className="text-blue-400 text-sm font-semibold mb-3">
                        {material.subtitle}
                      </p>
                      <p className="text-white/70 text-sm leading-relaxed mb-4 line-clamp-3">
                        {material.content[0]}
                      </p>

                      {/* Read More Button */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-blue-400 text-sm font-semibold group-hover:gap-3 transition-all">
                          <span>Read Full Material</span>
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 5l7 7-7 7"
                            />
                          </svg>
                        </div>
                        <div className="text-white/50 text-xs">
                          {material.content.length} sections
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* Articles Section */}
          <ScrollReveal delay={0.1}>
            <div className="mb-24">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <svg
                      className="w-4 h-4 text-emerald-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                      />
                    </svg>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold text-white">
                    {currentContent.articles.title}
                  </h2>
                </div>
                <p className="text-white/70 text-base md:text-lg max-w-3xl mx-auto">
                  {currentContent.articles.description}
                </p>
              </div>
              <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
                {currentContent.articles.items.map((article, index) => (
                  <motion.div
                    key={`article-${article.id}`}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -8, scale: 1.02 }}
                    onClick={() => handleArticleClick(article.id)}
                    className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden group hover:border-emerald-400/30 transition-all duration-300 cursor-pointer"
                  >
                    {/* Article Image */}
                    <div className="relative h-48 overflow-hidden">
                      {article.image ? (
                        <img
                          src={article.image}
                          alt={`Ilustrasi ${article.title}`}
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-linear-to-br from-emerald-400/20 to-emerald-500/20 flex items-center justify-center">
                          <svg
                            className="w-16 h-16 text-emerald-400/60"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.5}
                              d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                            />
                          </svg>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-linear-to-t from-slate-900 via-slate-900/50 to-transparent"></div>
                      <div className="absolute top-4 left-4">
                        <div className="w-10 h-10 rounded-full bg-linear-to-br from-emerald-400 to-emerald-500 flex items-center justify-center font-bold text-white text-lg shadow-lg">
                          {article.id}
                        </div>
                      </div>
                      {/* Category Badge */}
                      <div className="absolute top-4 right-4">
                        <div className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/90 text-white">
                          {article.category}
                        </div>
                      </div>
                    </div>

                    {/* Article Content */}
                    <div className="p-6">
                      <div className="flex items-center gap-2 text-white/50 text-xs mb-3">
                        <span>{article.date}</span>
                        <span>•</span>
                        <span>{article.readTime}</span>
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2 group-hover:text-emerald-300 transition-colors">
                        {article.title}
                      </h3>
                      <p className="text-emerald-400 text-sm font-semibold mb-3">
                        {article.subtitle}
                      </p>
                      <p className="text-white/70 text-sm leading-relaxed mb-4 line-clamp-3">
                        {article.excerpt}
                      </p>

                      {/* Read More Button */}
                      <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold group-hover:gap-3 transition-all">
                        <span>Read Full Article</span>
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* Comprehensive Footer */}
          <ScrollReveal delay={0.1}>
            <footer className="border-t border-white/10 pt-12 pb-8">
              <div className="grid md:grid-cols-4 gap-8 mb-8">
                {/* About Column */}
                <div>
                  <h3 className="text-white font-bold text-lg mb-3">
                    {currentContent.footer.about.title}
                  </h3>
                  <p className="text-white/70 text-sm leading-relaxed">
                    {currentContent.footer.about.text}
                  </p>
                </div>

                {/* Quick Links Column */}
                <div>
                  <h3 className="text-white font-bold text-lg mb-3">
                    {currentContent.footer.quickLinks.title}
                  </h3>
                  <ul className="space-y-2">
                    {currentContent.footer.quickLinks.links.map(
                      (link, index) => (
                        <li key={index}>
                          <a
                            href={link.href}
                            className="text-white/70 text-sm hover:text-cyan-300 transition-colors"
                          >
                            {link.text}
                          </a>
                        </li>
                      )
                    )}
                  </ul>
                </div>

                {/* Data Sources Column */}
                <div>
                  <h3 className="text-white font-bold text-lg mb-3">
                    {currentContent.footer.dataSources.title}
                  </h3>
                  <ul className="space-y-2">
                    {currentContent.footer.dataSources.sources.map(
                      (source, index) => (
                        <li key={index} className="text-white/70 text-sm">
                          {source}
                        </li>
                      )
                    )}
                  </ul>
                </div>

                {/* Contact Column */}
                <div>
                  <h3 className="text-white font-bold text-lg mb-3">
                    {currentContent.footer.contact.title}
                  </h3>
                  <div className="space-y-2">
                    <p className="text-white/70 text-sm">
                      {currentContent.footer.contact.email}
                    </p>
                    <p className="text-white/70 text-sm">
                      {currentContent.footer.contact.location}
                    </p>
                  </div>
                </div>
              </div>

              {/* Disclaimer */}
              <div className="bg-white/5 rounded-xl p-4 mb-6">
                <p className="text-white/60 text-xs leading-relaxed text-center">
                  {currentContent.footer.disclaimer}
                </p>
              </div>

              {/* Copyright */}
              <div className="text-center">
                <p className="text-white/50 text-sm">
                  {currentContent.footer.copyright}
                </p>
              </div>
            </footer>
          </ScrollReveal>
        </div>
      </div>

      {/* Custom Scrollbar Styles */}
      <style jsx global>{`
        /* Custom Scrollbar for Landing Page */
        .custom-scrollbar::-webkit-scrollbar {
          width: 12px;
        }

        .custom-scrollbar::-webkit-scrollbar-track {
          background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
          border-radius: 10px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #3b82f6 0%, #06b6d4 100%);
          border-radius: 10px;
          border: 2px solid #1e293b;
          transition: all 0.3s ease;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, #2563eb 0%, #0891b2 100%);
          border: 1px solid #1e293b;
          box-shadow: 0 0 10px rgba(59, 130, 246, 0.5);
        }

        .custom-scrollbar::-webkit-scrollbar-thumb:active {
          background: linear-gradient(180deg, #1d4ed8 0%, #0e7490 100%);
          box-shadow: 0 0 15px rgba(6, 182, 212, 0.7);
        }

        /* Firefox scrollbar */
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #3b82f6 #1e293b;
        }
      `}</style>
    </motion.div>
  );
};

export default LandingPage;
