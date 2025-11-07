"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight } from "lucide-react";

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

  useEffect(() => {
    // Get language from localStorage or default to 'en'
    const savedLanguage = localStorage.getItem("language") as Language;
    const currentLang =
      savedLanguage && (savedLanguage === "en" || savedLanguage === "id")
        ? savedLanguage
        : "en";
    setLanguage(currentLang);

    // Find material by ID
    const materialId = parseInt(params.id as string);
    const currentContent = content[currentLang];
    const foundMaterial = currentContent.materials.items.find(
      (item) => item.id === materialId
    );
    setMaterial(foundMaterial);

    // Create a custom event listener for language changes within the same page
    const handleLanguageChange = () => {
      const newLanguage = localStorage.getItem("language") as Language;
      if (newLanguage && (newLanguage === "en" || newLanguage === "id")) {
        setLanguage(newLanguage);
        const updatedContent = content[newLanguage];
        const updatedMaterial = updatedContent.materials.items.find(
          (item) => item.id === materialId
        );
        setMaterial(updatedMaterial);
      }
    };

    // Check for language changes periodically (every 500ms)
    const intervalId = setInterval(handleLanguageChange, 500);

    return () => clearInterval(intervalId);
  }, [params.id]);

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
            />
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
            onClick={() => router.push("/")}
            className="group flex items-center gap-3 text-white bg-slate-800 hover:bg-slate-700 px-6 py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">{content[language].backToHome}</span>
          </button>
        </div>
      </div>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto">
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
            <div className="flex justify-between items-center mt-16 pt-8 border-t border-slate-700">
              <div className="flex-1">
                {prevId && (
                  <button
                    onClick={() => router.push(`/materials/${prevId}`)}
                    className="group flex items-center gap-3 text-white bg-slate-800 hover:bg-slate-700 px-6 py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer"
                  >
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    <div className="text-left">
                      <div className="text-xs text-white/60 mb-1">
                        {content[language].previous}
                      </div>
                      <div className="font-medium text-sm">
                        {content[language].materials.items[prevId - 1].title}
                      </div>
                    </div>
                  </button>
                )}
              </div>

              <div className="flex-1 flex justify-end">
                {nextId && (
                  <button
                    onClick={() => router.push(`/materials/${nextId}`)}
                    className="group flex items-center gap-3 text-white bg-slate-800 hover:bg-slate-700 px-6 py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer"
                  >
                    <div className="text-right">
                      <div className="text-xs text-white/60 mb-1">
                        {content[language].next}
                      </div>
                      <div className="font-medium text-sm">
                        {content[language].materials.items[nextId - 1].title}
                      </div>
                    </div>
                    <ArrowLeft className="w-5 h-5 rotate-180 group-hover:translate-x-1 transition-transform" />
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
