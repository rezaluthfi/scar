"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import LoadingSpinner from "@/components/LoadingSpinner";

// Shimmer Loading Component for Materials
const MaterialShimmer = () => (
  <div className="min-h-screen bg-slate-900">
    {/* Header Shimmer */}
    <div className="relative h-96 bg-slate-800 animate-pulse">
      <div className="absolute inset-0 bg-linear-to-t from-slate-900 via-slate-900/50 to-transparent"></div>
      <div className="absolute bottom-8 left-8 right-8">
        <div className="h-4 bg-slate-700 rounded w-24 mb-4"></div>
        <div className="h-8 bg-slate-700 rounded w-3/4 mb-2"></div>
        <div className="h-6 bg-slate-700 rounded w-1/2"></div>
      </div>
    </div>

    {/* Content Shimmer */}
    <div className="max-w-4xl mx-auto px-8 py-12">
      {/* Material content shimmer */}
      <div className="space-y-8">
        <div className="space-y-6">
          <div className="h-4 bg-slate-700 rounded w-full"></div>
          <div className="h-4 bg-slate-700 rounded w-11/12"></div>
          <div className="h-4 bg-slate-700 rounded w-full"></div>
          <div className="h-4 bg-slate-700 rounded w-4/5"></div>
        </div>

        {/* Image placeholder */}
        <div className="h-64 bg-slate-700 rounded-lg animate-pulse"></div>

        <div className="space-y-6">
          <div className="h-4 bg-slate-700 rounded w-full"></div>
          <div className="h-4 bg-slate-700 rounded w-10/12"></div>
          <div className="h-4 bg-slate-700 rounded w-full"></div>
          <div className="h-4 bg-slate-700 rounded w-3/4"></div>
        </div>
      </div>
    </div>
  </div>
);

type Language = "en" | "id";

const content = {
  en: {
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
          imageCredit: "Source: freepik.com (beautiful landscape)",
        },
        {
          id: 2,
          title: "Learn About Restoration",
          subtitle: "Restoration for the Future",
          content: [
            "Restoration or ecosystem recovery is the effort to help nature repair itself. Essentially, ecosystems have a natural ability to regenerate. Even without active human intervention, a degraded forest can recover over time. However, passive restoration only succeeds when human disturbances—such as logging, encroachment, or land-use conversion—are absent. Active restoration involves replanting vegetation and applying scientific techniques to accelerate natural succession. The core principle is simple: restoration aims to return degraded ecosystems to a healthy, functional state.",
            "When ecosystems recover, the resulting environmental quality improves. Wildlife can occupy suitable habitats, reducing potential human–wildlife conflict. The risk of zoonotic disease spread also decreases because disease-carrying organisms remain in their natural habitats. In other words, healthy ecosystems are critical not only for biodiversity but also for human health and safety.",
            "Without restoration, environmental degradation continues and its impacts widen. Lost vegetation can no longer hold water and soil, increasing susceptibility to floods, landslides, and soil degradation. Biodiversity declines as habitats become unable to support plants and animals. These changes also affect the climate and raise carbon emissions to the atmosphere. In the long term, these damages directly impact human well-being, from reduced clean water supplies and lost food and medicine sources to increased vulnerability to environmental disasters. Let's optimize restoration potential through collaboration and concrete action.",
          ],
          image: "/images/materi/img-materi-2.jpg",
          imagePosition: 1, // after first paragraph
          imageCredit: "Source: freepik.com (tree stumps surrounded)",
        },
        {
          id: 3,
          title: "Learn About SDGs",
          subtitle: "Sustainable Development Goals (SDGs)",
          content: [
            "Sustainable Development Goals (SDGs) are the global development agenda launched by the United Nations to promote human well-being while preserving the environment. The SDGs guide countries toward equitable, inclusive, and sustainable development through cross-sector and international cooperation. This agenda informs policy and action so that economic progress, social stability, and environmental protection advance together for current and future generations.",
            "17 SDG goals include targets such as No Poverty, Zero Hunger, Good Health and Well-being, Quality Education, Gender Equality, Clean Water and Sanitation, Affordable Clean Energy, Decent Work and Economic Growth, Industry/Innovation/Infrastructure, Reduced Inequalities, Sustainable Cities and Communities, Responsible Consumption and Production, Climate Action, Life Below Water, Life on Land, Peace/Justice/Strong Institutions, and Partnerships for the Goals.",
            "Achieving the SDGs requires integrated action across sectors and scales — from local restoration and conservation to national policy and international collaboration. SCAR contributes to several SDGs by providing spatial data, carbon assessments, and restoration guidance that help align environmental management with sustainable development objectives.",
          ],
          image: "/images/materi/img-materi-3.jpg",
          imagePosition: 1,
          imageCredit: null,
        },
      ],
    },
    backToHome: "Back to Home",
    previous: "Previous",
    next: "Next",
    notFound: "Material not found",
    notFoundDesc: "The material you're looking for doesn't exist.",
  },
  id: {
    materials: {
      title: "Materi Edukasi",
      description:
        "Kuasi konsep fundamental tentang karbon, restorasi ekosistem, dan pembangunan berkelanjutan melalui materi pembelajaran komprehensif kami.",
      items: [
        {
          id: 1,
          title: "Pelajari Tentang Karbon",
          subtitle: "Memahami Karbon Secara Mendalam",
          content: [
            "Karbon merupakan unsur yang telah ada sejak awal mula pembentukan Bumi. Karbon terdapat pada setiap materi hidup maupun mati yang berada di udara dalam wujud gas karbondioksida. Karbon telah menjadi elemen fundamental dalam regulasi iklim bumi yang beredar melalui siklus biogeokimia yang kompleks. Keseimbangan siklusnya sangat sensitif terhadap gangguan aktivitas manusia. Oleh karena itu, proses sekuestrasi karbon menjadi sangat penting sebagai penyangga untuk mengurangi akumulasi karbon di atmosfer.",
            "Sekuestrasi karbon merupakan proses penyerapan dan penyimpanan karbon dari atmosfer ke dalam reservoir alami, seperti biomassa tumbuhan, tanah, lahan basah, dan sedimen laut. Vegetasi menangkap karbon dioksida melalui proses fotosintesis dan mengubahnya menjadi materi organik yang tersimpan dalam jaringan tumbuhan dan dialirkan ke dalam tanah melalui proses dekomposisi. Wilayah hutan tropis, gambut, dan mangrove memiliki kapasitas sekuestrasi yang sangat tinggi karena kemampuan menyimpan karbon dalam jangka waktu panjang. Namun, kapasitas tersebut dapat menurun secara signifikan akibat degradasi dan alih fungsi lahan vegetasi.",
            "Kategori penyimpanan karbon pada ekosistem diklasifikasikan menjadi Green Carbon dan Blue Carbon yang didasarkan pada domain ekologis tempat karbon diisolasi. Green Carbon terakumulasi di ekosistem daratan, seperti hutan dan lahan gambut. Sebaliknya, Blue Carbon diikat dalam ekosistem pesisir, seperti mangrove dan padang lamun. Seluruh cadangan karbon yang tersimpan dalam biomassa maupun sedimen dari kedua domain ekologis tersebut dikuantifikasi sebagai stok karbon (carbon stock). Sejatinya hutan, tanah, laut dan atmosfer semuanya menyimpan karbon yang berpindah secara dinamis diantara tempat-tempat penyimpanan tersebut sepanjang waktu.",
          ],
          image: "/images/materi/img-materi-1.jpg",
          imagePosition: 2, // setelah paragraf kedua
          imageCredit: "Sumber: freepik.com (beautiful landscape)",
        },
        {
          id: 2,
          title: "Pelajari Tentang Restorasi",
          subtitle: "Restorasi untuk Masa Depan",
          content: [
            "Restorasi atau pemulihan ekosistem adalah upaya untuk membantu alam memperbaiki diri. Pada dasarnya, ekosistem memiliki kemampuan alami untuk beregenerasi. Tanpa intervensi sekalipun, hutan yang rusak sebenarnya dapat pulih kembali. Namun, proses pemulihan secara alami (restorasi pasif) hanya dapat berlangsung jika tidak ada gangguan manusia, seperti penebangan, perambahan lahan, atau perubahan fungsi kawasan hutan. Sementara itu, restorasi aktif dilakukan melalui penanaman kembali vegetasi serta penerapan berbagai kajian ilmiah dan teknik penanaman untuk mempercepat proses suksesi alami. Prinsip dasarnya sederhana, yaitu restorasi bertujuan mengembalikan kondisi ekosistem yang terdegradasi agar kembali sehat dan berfungsi kembali seperti awal.",
            "Ketika ekosistem pulih, kualitas lingkungan yang dihasilkan juga meningkat. Satwa liar dapat hidup di habitat yang sesuai sehingga mengurangi potensi konflik dengan manusia. Selain itu, risiko muncul dan menyebarnya penyakit zoonosis juga menurun karena organisme pembawa penyakit tetap berada di habitat alaminya. Dengan kata lain, ekosistem yang sehat bukan hanya penting bagi keanekaragaman hayati, tetapi juga bagi kesehatan dan keselamatan manusia.",
            "Tanpa adanya restorasi, kerusakan lingkungan akan berlangsung secara terus-menerus dan membawa dampak yang semakin luas. Vegetasi yang hilang tidak dapat lagi menahan air dan tanah sehingga rawan memicu banjir, longsor, dan penurunan kualitas tanah. Keanekaragaman hayati akan terus menurun karena habitat alami tidak lagi mampu mendukung kehidupan satwa dan tumbuhan. Perubahannya juga memengaruhi iklim dan meningkatkan emisi karbon ke atmosfer. Dalam jangka panjang, kerusakan tersebut berpengaruh langsung pada kualitas hidup manusia, mulai dari berkurangnya sumber air bersih, hilangnya sumber pangan dan obat-obatan alami hingga meningkatnya kerentanan terhadap bencana lingkungan. Mari kita optimalkan potensi restorasi dengan kolaborasi dan tindakan nyata.",
          ],
          image: "/images/materi/img-materi-2.jpg",
          imagePosition: 1,
          imageCredit: "Sumber: freepik.com (tree stumps surrounded)",
        },
        {
          id: 3,
          title: "Pelajari Tentang SDGs",
          subtitle: "Sustainable Development Goals (SDGs)",
          content: [
            "Sustainable Development Goals (SDGs) merupakan agenda pembangunan global yang dicanangkan oleh Perserikatan Bangsa-Bangsa untuk mendorong terciptanya kesejahteraan manusia sekaligus menjaga kelestarian lingkungan. SDGs bertujuan untuk mengarahkan negara-negara di dunia menuju pembangunan yang berkeadilan, inklusif, dan berkelanjutan melalui kerja sama lintas sektor dan lintas negara. Agenda ini menjadi panduan dalam pengambilan kebijakan dan tindakan agar kemajuan ekonomi, stabilitas sosial, dan perlindungan lingkungan dapat berjalan seimbang untuk generasi sekarang maupun yang akan datang.",
            "17 Tujuan SDGs meliputi upaya seperti Tanpa Kemiskinan, Tanpa Kelaparan, Kesehatan dan Kesejahteraan, Pendidikan Berkualitas, Kesetaraan Gender, Air Bersih dan Sanitasi Layak, Energi Bersih dan Terjangkau, Pekerjaan Layak dan Pertumbuhan Ekonomi, Industri/Inovasi/Infrastruktur, Berkurangnya Kesenjangan, Kota dan Permukiman Berkelanjutan, Konsumsi dan Produksi Berkelanjutan, Penanganan Perubahan Iklim, Ekosistem Laut, Ekosistem Daratan, Perdamaian/Keadilan/Institusi Kuat, dan Kemitraan untuk Tujuan Bersama.",
            "Pencapaian SDGs membutuhkan aksi terintegrasi di berbagai sektor dan skala—dari restorasi dan konservasi lokal hingga kebijakan nasional dan kerja sama internasional. SCAR berkontribusi pada beberapa SDGs dengan menyediakan data spasial, penilaian karbon, dan panduan restorasi yang membantu menyelaraskan pengelolaan lingkungan dengan tujuan pembangunan berkelanjutan.",
          ],
          image: "/images/materi/img-materi-3.jpg",
          imagePosition: 1,
          imageCredit: null,
        },
      ],
    },
    backToHome: "Kembali ke Beranda",
    previous: "Sebelumnya",
    next: "Selanjutnya",
    notFound: "Materi tidak ditemukan",
    notFoundDesc: "Materi yang Anda cari tidak ada.",
  },
};

export default function MaterialPage() {
  const params = useParams();
  const router = useRouter();
  const [language, setLanguage] = useState<Language>("en");
  const [material, setMaterial] = useState<any>(null);
  // Track initial load so we don't flash 'not found' before lookup completes
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    // Robust language detection with fallback
    const getPreferredLanguage = (): Language => {
      try {
        const saved = localStorage.getItem("language") as Language | null;
        if (saved === "en" || saved === "id") return saved;
      } catch (e) {
        /* ignore */
      }
      // Fallback to browser locale
      if (typeof navigator !== "undefined") {
        return navigator.language &&
          navigator.language.toLowerCase().startsWith("id")
          ? "id"
          : "en";
      }
      return "en";
    };

    const currentLang = getPreferredLanguage();
    setLanguage(currentLang);

    // Find material by ID
    const materialId = parseInt(params.id as string);
    const currentContent = content[currentLang];
    const foundMaterial = currentContent.materials.items.find(
      (item) => item.id === materialId
    );
    setMaterial(foundMaterial);
    setIsInitializing(false); // finished initial lookup

    // Handler to update language when storage changes (from other tabs)
    const onStorage = (e: StorageEvent) => {
      if (e.key === "language") {
        const newLang = (e.newValue as Language) || getPreferredLanguage();
        if (newLang === "en" || newLang === "id") {
          setLanguage(newLang);
          const updatedContent = content[newLang];
          const updatedMaterial = updatedContent.materials.items.find(
            (item) => item.id === materialId
          );
          setMaterial(updatedMaterial);
        }
      }
    };

    // Also listen for navigation/popstate in case language was set just before a navigation
    const onPopState = () => {
      const newLang = getPreferredLanguage();
      if (newLang !== language) {
        setLanguage(newLang);
        const updatedContent = content[newLang];
        const updatedMaterial = updatedContent.materials.items.find(
          (item) => item.id === materialId
        );
        setMaterial(updatedMaterial);
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("popstate", onPopState);
    };
  }, [params.id]);

  // While initializing, render loading spinner
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-900">
        <LoadingSpinner text="Loading material..." />
      </div>
    );
  }

  if (!material) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">
            {content[language].notFound}
          </h1>
          <p className="text-white/60 mb-8">{content[language].notFoundDesc}</p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            {content[language].backToHome}
          </button>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    const paragraphs = material.content;
    const imagePosition = material.imagePosition;

    return paragraphs.map((paragraph: string, index: number) => (
      <div key={index}>
        <p className="text-white/80 leading-relaxed text-lg mb-6">
          {paragraph}
        </p>
        {imagePosition === index + 1 && material.image && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="my-8"
          >
            <img
              src={material.image}
              alt={`Ilustrasi ${material.title}`}
              className="w-full max-w-2xl mx-auto rounded-lg shadow-2xl object-cover"
              onError={(e) => {
                // hide broken image so the layout/placeholder remains visible
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
            {material.imageCredit && (
              <div
                className={
                  "text-sm text-white/60 mt-2 " +
                  (material.id === 1 || material.id === 2 ? "text-center" : "")
                }
              >
                {material.imageCredit}
              </div>
            )}
          </motion.div>
        )}
      </div>
    ));
  };

  const totalMaterials = content[language].materials.items.length;
  const currentId = material.id;
  const prevId = currentId > 1 ? currentId - 1 : null;
  const nextId = currentId < totalMaterials ? currentId + 1 : null;

  return (
    <div className="h-screen bg-slate-900 flex flex-col overflow-hidden">
      {/* Header - Fixed */}
      <div className="bg-slate-800 border-b border-slate-700 shrink-0">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <button
            onClick={() => {
              // Mark that we're returning from material page
              sessionStorage.setItem("returning_from_material", "true");
              router.push("/");
            }}
            className="group flex items-center gap-3 text-white bg-slate-800 hover:bg-slate-700 px-6 py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">{content[language].backToHome}</span>
          </button>
        </div>
      </div>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Header Section */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 bg-blue-500/10 text-blue-400 px-4 py-2 rounded-full text-sm font-medium mb-4">
                <BookOpen className="w-4 h-4" />
                {material.title}
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                {material.subtitle}
              </h1>
            </div>

            {/* Content */}
            <div className="prose prose-lg prose-invert max-w-none">
              {renderContent()}
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center mt-16 pt-8 border-t border-slate-700 gap-4">
              <div className="flex-1 min-w-0">
                {prevId && (
                  <button
                    onClick={() => router.push(`/materials/${prevId}`)}
                    className="group flex items-center gap-3 text-white bg-slate-800 hover:bg-slate-700 px-6 py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer w-full"
                  >
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform shrink-0" />
                    <div className="text-left min-w-0 flex-1">
                      <div className="text-xs text-white/60 mb-1">
                        {content[language].previous}
                      </div>
                      <div className="font-medium text-sm truncate">
                        {content[language].materials.items[prevId - 1].title}
                      </div>
                    </div>
                  </button>
                )}
              </div>

              <div className="flex-1 min-w-0 flex justify-end">
                {nextId && (
                  <button
                    onClick={() => router.push(`/materials/${nextId}`)}
                    className="group flex items-center gap-3 text-white bg-slate-800 hover:bg-slate-700 px-6 py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer w-full"
                  >
                    <div className="text-right min-w-0 flex-1">
                      <div className="text-xs text-white/60 mb-1">
                        {content[language].next}
                      </div>
                      <div className="font-medium text-sm truncate">
                        {content[language].materials.items[nextId - 1].title}
                      </div>
                    </div>
                    <ArrowLeft className="w-5 h-5 rotate-180 group-hover:translate-x-1 transition-transform shrink-0" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
