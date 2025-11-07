"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, Calendar, Clock, Tag } from "lucide-react";

type Language = "en" | "id";

const content = {
  en: {
    articles: {
      items: [
        {
          id: 1,
          title:
            "Carbon Conditions in Sumatra: From Carbon Sink to Emission Source",
          subtitle: "In-Depth Analysis of Sumatra's Carbon Crisis",
          category: "Carbon",
          author: "SCAR Research Team",
          date: "November 7, 2025",
          readTime: "8 min read",
          image: "/images/articles/img-article-1.jpg",
          imageCredit: "Source: pinterest.com (Gunung Leuser National Park)",
          content: [
            "Sumatra is one of the regions with an important role in global carbon emission balance. Its tropical forest ecosystems and peatlands function as natural carbon sinks with enormous capacity. According to Choy and Onuma (2025), Indonesian peatlands store approximately 57 gigatons of carbon (GtC), making them one of the largest carbon reserves in the world. In South Sumatra, research by Suharnoto et al. (2022) found that underground carbon reserves in the Merang-Kepahyang peat ecosystem reach significant values that determine regional climate stability. This potential should make Sumatra an important bastion in climate change mitigation efforts.",
            "However, over the past two decades, Sumatra's position has shifted from an absorber to a source of carbon emissions. The conversion of tropical forests into plantations, settlements, and infrastructure has drastically reduced carbon stocks. Kotowska et al. (2015) showed that biomass loss in Sumatra's lowlands due to deforestation resulted in significant decreases in above- and below-ground carbon. In addition, peatland fires exacerbate the situation. The 1997 El Nino event released approximately 0.87–2.57 Gt C, most of which came from the peatlands of Sumatra and Kalimantan (Rieley & Page, 2008).",
            "This carbon crisis is not only ecological but also impacts Indonesia's national mitigation target achievement. A study by Brasika et al. (2025) revealed that emission uncertainties due to land cover changes in Indonesia remain high, making carbon data validation a major challenge in reporting Indonesia's NDC (Nationally Determined Contributions) globally. In Sumatra, peat degradation and primary forest loss cause a large 'carbon debt', a condition where the amount of carbon released far exceeds that reabsorbed by ecosystems.",
            "To address this crisis, policy and scientific measures need to be carried out in an integrated manner. Peat restoration, forest rehabilitation, and strengthening remote sensing-based monitoring are necessities. Spatial data and geo-informatics-based approaches, such as underground carbon stock mapping in Merang-Kepahyang or Sumatra peat restoration priorities (Terzano et al., 2023), and other regions can be a scientific foundation for targeted climate policies. If not addressed immediately, Sumatra, which was originally a global carbon balancer, will continue to be a major contributor to greenhouse gas emissions in the tropics.",
          ],
          references: [
            "Choy, Y. K., & Onuma, A. (2025). The Tropical Peatlands in Indonesia and Global Environmental Change: A Multi-Dimensional System-Based Analysis and Policy Implications. Regional Science and Environmental Economics, 2(3), 17.",
            "Suharnoto, Y., Setiawan, B. I., Pribadi, A., Muslihat, L., & Buchori, D. (2022). Assessments of Underground Carbon Stocks in Merang-Kepahyang Peatlands, South Sumatra, Indonesia. Sustainability, 14(9), 5473.",
            "Kotowska, M. M., Leuschner, C., Triadiati, T., Meriem, S., & Hertel, D. (2015). Quantifying above‐and belowground biomass carbon loss with forest conversion in tropical lowlands of Sumatra (Indonesia). Global change biology, 21(10), 3620-3634",
            "Rieley, J. O., & Page, S. E. (2008). Carbon budgets under different land uses on tropical peatland. In Proceedings of the 13th International Peat Congress (pp. 245-249).",
            "Brasika, I. B. M., Friedlingstein, P., Sitch, S., O'Sullivan, M., Duran-Rojas, M. C., Rosan, T. M., Goldewijk, K. K., Pongratz, J., Schwingshackl, C., Chini, L. P., & Hurtt, G. C. (2025). Uncertainties in carbon emissions from land use and land cover change in Indonesia. Biogeosciences, 22(14), 3547-3561.",
            "Terzano, D., Trezza, F. R., Rezende, M., Malatesta, L., Yan, S. L. S., Parish, F., Moss, P., Bresciani, F., Cooke, R., Dargusch, P., & Attorre, F. (2023). Prioritization of peatland restoration and conservation interventions in Sumatra, Kalimantan and Papua. Journal for Nature Conservation, 73, 126388.",
          ],
        },
        {
          id: 2,
          title: "Deforestation in Sumatra",
          subtitle: "Lorem ipsum dolor sit amet",
          category: "Deforestation",
          author: "SCAR Research Team",
          date: "January 10, 2025",
          readTime: "6 min read",
          image: null,
          imageCredit: null,
          content: [
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
            "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
            "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.",
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.",
          ],
          references: [],
        },
        {
          id: 3,
          title: "Climate Change Impact",
          subtitle: "Lorem ipsum dolor sit amet",
          category: "Climate Change",
          author: "SCAR Research Team",
          date: "January 5, 2025",
          readTime: "7 min read",
          image: null,
          imageCredit: null,
          content: [
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
            "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
            "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.",
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.",
          ],
          references: [],
        },
      ],
    },
    backToHome: "Back to Home",
    previous: "Previous",
    next: "Next",
    references: "References",
    notFound: "Article not found",
    notFoundDesc: "The article you're looking for doesn't exist.",
  },
  id: {
    articles: {
      items: [
        {
          id: 1,
          title:
            "Kondisi Karbon Pulau Sumatra: dari Penyimpan Menjadi Penyumbang Emisi",
          subtitle: "Analisis Mendalam Krisis Karbon di Pulau Sumatra",
          category: "Karbon",
          author: "Tim Riset SCAR",
          date: "7 November 2025",
          readTime: "8 menit baca",
          image: "/images/articles/img-article-1.jpg",
          imageCredit: "Sumber: pinterest.com (taman nasional gunung leuser)",
          content: [
            "Pulau Sumatra merupakan salah satu wilayah dengan peran penting dalam keseimbangan emisi karbon global. Ekosistem hutan tropis dan lahan gambutnya berfungsi sebagai penyimpan karbon alami dengan kapasitas yang sangat besar. Menurut Choy dan Onuma (2025), lahan gambut Indonesia menyimpan sekitar 57 gigaton karbon (GtC), menjadikannya salah satu cadangan karbon terbesar di dunia. Di wilayah Sumatra Selatan, penelitian oleh Suharnoto dkk. (2022) menemukan bahwa cadangan karbon bawah tanah di ekosistem gambut Merang-Kepahyang mencapai nilai signifikan yang menentukan stabilitas iklim regional. Potensi ini seharusnya menjadikan Sumatra sebagai benteng penting dalam upaya mitigasi perubahan iklim.",
            "Namun, dalam dua dekade terakhir, posisi Sumatra bergeser dari penyerap menjadi sumber emisi karbon. Konversi hutan tropis menjadi perkebunan, permukiman, dan infrastruktur menurunkan stok karbon secara drastis. Kotowska dkk. (2015) menunjukkan bahwa kehilangan biomassa di dataran rendah Sumatra akibat deforestasi menghasilkan penurunan karbon di atas dan bawah permukaan tanah secara signifikan. Selain itu, kebakaran lahan gambut memperparah situasi. Peristiwa El Nino 1997 melepaskan sekitar 0,87–2,57 Gt C, sebagian besar berasal dari lahan gambut Sumatra dan Kalimantan (Rieley & Page, 2008).",
            "Krisis karbon ini tidak hanya bersifat ekologis, tetapi juga berdampak pada pencapaian target mitigasi nasional Indonesia. Kajian Brasika dkk. (2025) mengungkap bahwa ketidakpastian emisi akibat perubahan tutupan lahan di Indonesia masih tinggi, menjadikan validasi data karbon sebagai tantangan utama dalam pelaporan NDC (Nationally Determined Contributions) Indonesia ke global. Di Sumatra, degradasi gambut dan hilangnya hutan primer menyebabkan 'utang karbon' yang besar, yakni kondisi di mana jumlah karbon yang dilepaskan jauh melebihi yang diserap kembali oleh ekosistem.",
            "Untuk mengatasi krisis ini, langkah kebijakan dan ilmiah perlu dilakukan secara terpadu. Restorasi gambut, rehabilitasi hutan, serta penguatan pemantauan berbasis penginderaan jauh menjadi keharusan. Pendekatan berbasis data spasial dan geo-informatika, seperti pemetaan stok karbon bawah tanah di Merang-Kepahyang atau prioritas restorasi gambut Sumatra (Terzano dkk., 2023), dan wilayah lainnya dapat menjadi fondasi ilmiah untuk kebijakan iklim yang tepat sasaran. Jika tidak ditangani segera, Sumatra yang semula menjadi penyeimbang karbon dunia justru akan terus menjadi penyumbang utama emisi gas rumah kaca di kawasan tropis.",
          ],
          references: [
            "Choy, Y. K., & Onuma, A. (2025). The Tropical Peatlands in Indonesia and Global Environmental Change: A Multi-Dimensional System-Based Analysis and Policy Implications. Regional Science and Environmental Economics, 2(3), 17.",
            "Suharnoto, Y., Setiawan, B. I., Pribadi, A., Muslihat, L., & Buchori, D. (2022). Assessments of Underground Carbon Stocks in Merang-Kepahyang Peatlands, South Sumatra, Indonesia. Sustainability, 14(9), 5473.",
            "Kotowska, M. M., Leuschner, C., Triadiati, T., Meriem, S., & Hertel, D. (2015). Quantifying above‐and belowground biomass carbon loss with forest conversion in tropical lowlands of Sumatra (Indonesia). Global change biology, 21(10), 3620-3634",
            "Rieley, J. O., & Page, S. E. (2008). Carbon budgets under different land uses on tropical peatland. In Proceedings of the 13th International Peat Congress (pp. 245-249).",
            "Brasika, I. B. M., Friedlingstein, P., Sitch, S., O'Sullivan, M., Duran-Rojas, M. C., Rosan, T. M., Goldewijk, K. K., Pongratz, J., Schwingshackl, C., Chini, L. P., & Hurtt, G. C. (2025). Uncertainties in carbon emissions from land use and land cover change in Indonesia. Biogeosciences, 22(14), 3547-3561.",
            "Terzano, D., Trezza, F. R., Rezende, M., Malatesta, L., Yan, S. L. S., Parish, F., Moss, P., Bresciani, F., Cooke, R., Dargusch, P., & Attorre, F. (2023). Prioritization of peatland restoration and conservation interventions in Sumatra, Kalimantan and Papua. Journal for Nature Conservation, 73, 126388.",
          ],
        },
        {
          id: 2,
          title: "Deforestasi di Sumatera",
          subtitle: "Lorem ipsum dolor sit amet",
          category: "Deforestasi",
          author: "Tim Riset SCAR",
          date: "10 Januari 2025",
          readTime: "6 menit baca",
          image: null,
          imageCredit: null,
          content: [
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
            "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
            "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.",
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.",
          ],
          references: [],
        },
        {
          id: 3,
          title: "Dampak Perubahan Iklim",
          subtitle: "Lorem ipsum dolor sit amet",
          category: "Perubahan Iklim",
          author: "Tim Riset SCAR",
          date: "5 Januari 2025",
          readTime: "7 menit baca",
          image: null,
          imageCredit: null,
          content: [
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
            "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
            "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.",
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.",
          ],
          references: [],
        },
      ],
    },
    backToHome: "Kembali ke Beranda",
    previous: "Sebelumnya",
    next: "Selanjutnya",
    references: "Referensi",
    notFound: "Artikel tidak ditemukan",
    notFoundDesc: "Artikel yang Anda cari tidak ada.",
  },
};

export default function ArticlePage() {
  const params = useParams();
  const router = useRouter();
  const [language, setLanguage] = useState<Language>("en");
  const [article, setArticle] = useState<any>(null);

  useEffect(() => {
    // Get language from localStorage or default to 'en'
    const savedLanguage = localStorage.getItem("language") as Language;
    const currentLang =
      savedLanguage && (savedLanguage === "en" || savedLanguage === "id")
        ? savedLanguage
        : "en";
    setLanguage(currentLang);

    // Find article by ID
    const articleId = parseInt(params.id as string);
    const currentContent = content[currentLang];
    const foundArticle = currentContent.articles.items.find(
      (item) => item.id === articleId
    );
    setArticle(foundArticle);

    // Create a custom event listener for language changes within the same page
    const handleLanguageChange = () => {
      const newLanguage = localStorage.getItem("language") as Language;
      if (newLanguage && (newLanguage === "en" || newLanguage === "id")) {
        setLanguage(newLanguage);
        const updatedContent = content[newLanguage];
        const updatedArticle = updatedContent.articles.items.find(
          (item) => item.id === articleId
        );
        setArticle(updatedArticle);
      }
    };

    // Check for language changes periodically (every 500ms)
    const intervalId = setInterval(handleLanguageChange, 500);

    return () => clearInterval(intervalId);
  }, [params.id]);

  if (!article) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">
            {content[language].notFound}
          </h1>
          <p className="text-white/60 mb-8">{content[language].notFoundDesc}</p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
          >
            {content[language].backToHome}
          </button>
        </div>
      </div>
    );
  }

  const totalArticles = content[language].articles.items.length;
  const currentId = article.id;
  const prevId = currentId > 1 ? currentId - 1 : null;
  const nextId = currentId < totalArticles ? currentId + 1 : null;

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
            {/* Article Header Image */}
            {article.image && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mb-8"
              >
                <img
                  src={article.image}
                  alt={`Ilustrasi ${article.title}`}
                  className="w-full max-w-4xl mx-auto rounded-lg shadow-2xl object-cover"
                />
                {article.imageCredit && (
                  <p className="text-white/50 text-sm text-center mt-2 italic">
                    {article.imageCredit}
                  </p>
                )}
              </motion.div>
            )}

            {/* Header Section */}
            <div className="mb-12">
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                {article.title}
              </h1>
              <p className="text-xl text-emerald-400 font-semibold mb-6">
                {article.subtitle}
              </p>

              {/* Article Meta */}
              <div className="flex flex-wrap items-center gap-4 text-white/60 text-sm">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  <span>{article.author}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4" />
                  <span className="bg-emerald-600/20 text-emerald-400 px-2 py-1 rounded-full text-xs font-medium">
                    {article.category}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{article.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{article.readTime}</span>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="prose prose-lg prose-invert max-w-none mb-12">
              {article.content.map((paragraph: string, index: number) => (
                <p
                  key={index}
                  className="text-white/80 leading-relaxed text-lg mb-6"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* References */}
            {article.references && article.references.length > 0 && (
              <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 mb-12">
                <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-emerald-400" />
                  {content[language].references}
                </h3>
                <ol className="space-y-3">
                  {article.references.map((ref: string, index: number) => (
                    <li
                      key={index}
                      className="text-white/70 text-sm leading-relaxed"
                    >
                      {ref}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center mt-16 pt-8 border-t border-slate-700">
              <div className="flex-1">
                {prevId && (
                  <button
                    onClick={() => router.push(`/articles/${prevId}`)}
                    className="group flex items-center gap-3 text-white bg-slate-800 hover:bg-slate-700 px-6 py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer"
                  >
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    <div className="text-left">
                      <div className="text-xs text-white/60 mb-1">
                        {content[language].previous}
                      </div>
                      <div className="font-medium text-sm">
                        {content[language].articles.items[prevId - 1].title}
                      </div>
                    </div>
                  </button>
                )}
              </div>

              <div className="flex-1 flex justify-end">
                {nextId && (
                  <button
                    onClick={() => router.push(`/articles/${nextId}`)}
                    className="group flex items-center gap-3 text-white bg-slate-800 hover:bg-slate-700 px-6 py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer"
                  >
                    <div className="text-right">
                      <div className="text-xs text-white/60 mb-1">
                        {content[language].next}
                      </div>
                      <div className="font-medium text-sm">
                        {content[language].articles.items[nextId - 1].title}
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
