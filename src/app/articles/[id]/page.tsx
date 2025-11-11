"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, Calendar, Clock, Tag } from "lucide-react";
import LoadingSpinner from "@/components/LoadingSpinner";

type Language = "en" | "id";

interface DatabaseArticle {
  id: string;
  slug: string;
  title: string;
  content: string;
  author: string;
  featured_image?: string;
  category?: string;
  published_date?: string;
  read_time?: number;
  created_at: string;
}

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
          title:
            "Dynamics of Deforestation in Indonesia: Trends, Causes, and Ecological Implications",
          subtitle:
            "Comprehensive Analysis of Indonesia's Deforestation Crisis",
          category: "Deforestation",
          author: "SCAR Research Team",
          date: "November 8, 2025",
          readTime: "10 min read",
          image: "/images/articles/img-article-2.jpg",
          imageCredit: "Source: freepik.com (tree stumps surrounded)",
          content: [
            "Changes in forest cover in Indonesia show a significant decline over the past two decades. According to Global Forest Watch analysis (University of Maryland / WRI), from 2001 to 2024 Indonesia lost approximately 32 million hectares of tree cover (≈20% of 2000 cover) with about 1.0 Gt CO₂e emissions from primary forest loss in recent years. National statistical data also records net deforestation in various provinces throughout the last decade showing a declining rate in recent years but still indicating regional deforestation hotspots.",
            "The main causes of deforestation in Indonesia are multiple and interrelated, such as conversion of forests for large-scale plantations (especially palm oil and pulp-paper industry), mining (including nickel), logging, and fires as well as small to medium-scale land-use change. Empirical studies examining land-use change patterns and spatial causes found that plantation expansion and mining infrastructure development are dominant contributors to selective deforestation events, while fires mainly worsen damage in peatlands and during El Niño conditions.",
            "The ecological and climate impacts of deforestation are enormous, namely loss of habitat for endemic species (including orangutans, Sumatran tigers, and mangrove ecosystems), degradation of water and soil quality, and large-scale carbon release especially from peatland conversion which proportionally contributes high emissions per hectare. Landscape restoration studies and scientific reviews confirm that forest degradation and fragmentation accelerate biodiversity decline and reduce ecosystem functions important for climate resilience and local community ecosystem services.",
            "Official reports from the Ministry of Environment and Forestry (KLHK) and national policy documents show efforts to reduce the rate of forest cover loss and achieve FOLU Net Sink targets. However, challenges remain significant namely calculation accuracy (differences in forest/cover class definitions), permit violations, illegal land-use change, and the need for policy synergy in mining and agribusiness sectors. For long-term effectiveness, a combination of strengthened satellite-based/ground-truth monitoring, supply chain transparency for commodities, and economic incentive mechanisms for conservation is required.",
          ],
          references: [
            "Global Forest Watch. (2023). Indonesia Deforestation Rates & Statistics. Www.globalforestwatch.org. https://www.globalforestwatch.org/dashboards/country/IDN/",
            "Indonesia, B.-S. (2024, January 15). Deforestation Rate (Netto) in Indonesia, Inside and Outside Forest Area 2013-2022 (Ha/year) - Statistical Data. Www.bps.go.id. https://www.bps.go.id/en/statistics-table/1/MjA4MSMx/deforestation-rate--netto--in-indonesia--inside-and-outside-forest-area-2013-2022--ha-year-.html",
            "Indrajaya, Y., Yuwati, T. W., Lestari, S., Winarno, B., Narendra, B. H., Nugroho, H. Y. S. H., Rachmanadi, D., Pratiwi, Turjaman, M., Adi, R. N., Savitri, E., Putra, P. B., Santosa, P. B., Nugroho, N. P., Cahyono, S. A., Wahyuningtyas, R. S., Prayudyaningsih, R., Halwany, W., Siarudin, M., & Widiyanto, A. (2022). Tropical Forest Landscape Restoration in Indonesia: A Review. Land, 11(3), 328. https://doi.org/10.3390/land11030328",
            "Perdinan, Tjahjono, R. E. P., Infrawan, D. Y. D., Aprilia, S., Adi, R. F., Basit, R. A., Wibowo, A., Kardono, & Wijanarko, K. (2023). Translation of International Frameworks and National Policies on Climate Change, Land Degradation, and Biodiversity to Develop Integrated Risk Assessment for Watershed Management in Indonesia. Watershed Ecology and the Environment. https://doi.org/10.1016/j.wsee.2023.10.001",
          ],
        },
        {
          id: 3,
          title:
            "Indonesia's Vulnerability to Climate Change: Threats and Mitigation Strategies",
          subtitle:
            "Comprehensive Analysis of Climate Change Impacts and Adaptation Measures",
          category: "Climate Change",
          author: "SCAR Research Team",
          date: "November 10, 2025",
          readTime: "9 min read",
          image: "/images/articles/img-article-3.jpg",
          imageCredit: "Source: freepik.com",
          content: [
            "Climate change has become a multidimensional challenge for Indonesia with far-reaching consequences from upstream to downstream sectors. As a tropical archipelagic country with diverse ecosystems and a large population, Indonesia faces high vulnerability to global climate conditions. Increasing average temperatures, changing rainfall patterns, and increased frequency of extreme weather events such as floods and droughts have become increasingly evident impacts.",
            "Global climate change poses serious threats to various important sectors in Indonesia. In the agricultural sector, uncertainty in seasonal patterns disrupts planting cycles that can trigger crop failures and directly impact food security and farmers' livelihoods. In coastal areas, rising sea levels due to global ice melting, which is further exacerbated by land subsidence, especially in major cities like Jakarta and Semarang. In addition, marine ecosystems are experiencing significant pressure. Increasing sea surface temperatures have triggered widespread coral bleaching phenomena that threaten marine biodiversity and reduce the potential of national fisheries resources. With the complexity of the impacts occurring, Indonesia requires more planned, integrated, and sustainable climate change adaptation and mitigation strategies. Strengthening the capacity of government, private sector, and society becomes key in reducing risks and ensuring national development continues without sacrificing the environment.",
            "To curb the rate of climate change, various efforts need to be carried out consistently. Ecosystem restoration such as forest rehabilitation, mangrove replanting, and protection of watersheds plays an important role in increasing carbon absorption and maintaining environmental balance. In addition, the transition to renewable energy, such as solar, wind, and geothermal power, becomes a strategic step to reduce dependence on fossil fuels. In the urban sector, the application of environmentally friendly transportation, recycling-based waste management, and reduction of single-use plastic use also help reduce greenhouse gas emissions. At the individual level, lifestyle changes such as energy saving, consumption of sustainable local products, and more environmentally conscious eating patterns also make significant contributions. All these efforts will only be effective if supported by strong policies, continuous public education, and broad collaboration between parties.",
          ],
          references: [
            "Aldrian, E., Pengkajian, B., & Teknologi, P. (2011). Adaptasi dan Mitigasi Perubahan Iklim di Indonesia.",
            "Muh Aris Marfai. (2017). Pemodelan Spasial Bahaya Banjir Rob Berdasarkan Skenario Perubahan Iklim Dan Dampaknya Di Pesisir Pekalongan. INA-Rxiv (OSF Preprints). https://doi.org/10.31227/osf.io/wzter",
            "Handoko, E. Y., Yuwono, & Ariani, R. (2020). Analisis Kenaikan Muka Air Laut Indonesia Tahun 1993-2018 Menggunakan Data Altimetri. Geoid, 15(1), 58. https://doi.org/10.12962/j24423998.v15i1.3958",
            "Surmaini, E., Supriatin, L. S., & Sarvina, Y. (2023). Dampak Perubahan Iklim pada Sektor Prioritas. Teknologi Dan Kearifan Lokal Untuk Adaptasi Perubahan Iklim. https://doi.org/10.55981/brin.901.c716",
          ],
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
          title:
            "Dinamika Deforestasi di Indonesia: Tren, Penyebab, dan Implikasi Ekologis",
          subtitle: "Analisis Komprehensif Krisis Deforestasi Indonesia",
          category: "Deforestasi",
          author: "Tim Riset SCAR",
          date: "8 November 2025",
          readTime: "10 menit baca",
          image: "/images/articles/img-article-2.jpg",
          imageCredit: "Sumber: freepik.com (tree stumps surrounded)",
          content: [
            "Perubahan tutupan hutan di Indonesia menunjukkan penurunan yang signifikan selama dua dekade terakhir. Menurut analisis Global Forest Watch (University of Maryland / WRI), dari tahun 2001 hingga 2024 Indonesia kehilangan sekitar 32 juta hektar tutupan pohon (≈20% dari tutupan tahun 2000) dengan emisi sekitar 1.0 Gt CO₂e dari kehilangan hutan primer dalam beberapa tahun terakhir. Data statistik nasional juga mencatat deforestasi netto di berbagai provinsi sepanjang dekade terakhir menunjukkan penurunan laju dalam beberapa tahun terakhir namun masih menunjukkan hotspot deforestasi regional.",
            "Penyebab utama deforestasi di Indonesia bersifat multipel dan saling terkait, seperti konversi hutan untuk perkebunan skala besar (terutama kelapa sawit dan pulp-kertas), pertambangan (termasuk nikel), penebangan kayu, dan kebakaran serta perubahan penggunaan lahan skala kecil hingga menengah. Kajian empiris yang meneliti pola perubahan penggunaan lahan dan penyebab spasial menemukan bahwa ekspansi perkebunan dan pengembangan infrastruktur pertambangan merupakan kontributor dominan terhadap kejadian deforestasi selektif, sementara kebakaran terutama memperburuk kerusakan di lahan gambut dan selama kondisi El Niño.",
            "Dampak ekologis dan iklim dari deforestasi sangat besar, yaitu kehilangan habitat bagi spesies endemik (termasuk orangutan, harimau sumatra, dan ekosistem mangrove), degradasi kualitas air dan tanah, serta pelepasan karbon berskala besar terutama dari konversi lahan gambut yang secara proporsional berkontribusi tinggi emisi per hektar. Kajian restorasi lanskap dan tinjauan ilmiah mengkonfirmasi bahwa degradasi hutan dan fragmentasi mempercepat penurunan keanekaragaman hayati dan mengurangi fungsi ekosistem penting untuk ketahanan iklim dan jasa ekosistem masyarakat lokal.",
            "Laporan resmi dari Kementerian Lingkungan Hidup dan Kehutanan (KLHK) dan dokumen kebijakan nasional menunjukkan upaya untuk mengurangi laju kehilangan tutupan hutan dan mencapai target FOLU Net Sink. Namun tantangan tetap signifikan yaitu akurasi perhitungan (perbedaan definisi kelas hutan/tutupan), pelanggaran izin, perubahan penggunaan lahan ilegal, dan kebutuhan sinergi kebijakan di sektor pertambangan dan agribisnis. Untuk efektivitas jangka panjang, diperlukan kombinasi penguatan pemantauan berbasis satelit/ground-truth, transparansi rantai pasok komoditas, dan mekanisme insentif ekonomi untuk konservasi.",
          ],
          references: [
            "Global Forest Watch. (2023). Indonesia Deforestation Rates & Statistics. Www.globalforestwatch.org. https://www.globalforestwatch.org/dashboards/country/IDN/",
            "Indonesia, B.-S. (2024, January 15). Deforestation Rate (Netto) in Indonesia, Inside and Outside Forest Area 2013-2022 (Ha/year) - Statistical Data. Www.bps.go.id. https://www.bps.go.id/en/statistics-table/1/MjA4MSMx/deforestation-rate--netto--in-indonesia--inside-and-outside-forest-area-2013-2022--ha-year-.html",
            "Indrajaya, Y., Yuwati, T. W., Lestari, S., Winarno, B., Narendra, B. H., Nugroho, H. Y. S. H., Rachmanadi, D., Pratiwi, Turjaman, M., Adi, R. N., Savitri, E., Putra, P. B., Santosa, P. B., Nugroho, N. P., Cahyono, S. A., Wahyuningtyas, R. S., Prayudyaningsih, R., Halwany, W., Siarudin, M., & Widiyanto, A. (2022). Tropical Forest Landscape Restoration in Indonesia: A Review. Land, 11(3), 328. https://doi.org/10.3390/land11030328",
            "Perdinan, Tjahjono, R. E. P., Infrawan, D. Y. D., Aprilia, S., Adi, R. F., Basit, R. A., Wibowo, A., Kardono, & Wijanarko, K. (2023). Translation of International Frameworks and National Policies on Climate Change, Land Degradation, and Biodiversity to Develop Integrated Risk Assessment for Watershed Management in Indonesia. Watershed Ecology and the Environment. https://doi.org/10.1016/j.wsee.2023.10.001",
          ],
        },
        {
          id: 3,
          title:
            "Kerentanan Indonesia terhadap Perubahan Iklim: Ancaman dan Strategi Mitigasi",
          subtitle:
            "Analisis Komprehensif Dampak Perubahan Iklim dan Langkah Adaptasi",
          category: "Perubahan Iklim",
          author: "Tim Riset SCAR",
          date: "10 November 2025",
          readTime: "9 menit baca",
          image: "/images/articles/img-article-3.jpg",
          imageCredit: "Sumber: freepik.com",
          content: [
            "Perubahan iklim telah menjadi tantangan multidimensi bagi Indonesia dengan konsekuensi yang meluas mulai dari sektor hulu hingga hilir. Sebagai negara kepulauan tropis yang memiliki keragaman ekosistem dan jumlah penduduk yang besar, Indonesia menghadapi kerentanan tinggi terhadap perubahan kondisi iklim global. Peningkatan suhu rata-rata, perubahan pola curah hujan, dan peningkatan frekuensi kejadian cuaca ekstrem seperti banjir dan kekeringan menjadi dampak yang kian nyata.",
            "Perubahan iklim global memberikan ancaman serius bagi berbagai sektor penting di Indonesia. Pada sektor pertanian, ketidakpastian pola musim mengakibatkan terganggunya siklus tanam yang berpotensi memicu gagal panen dan berdampak langsung terhadap ketahanan pangan serta sumber penghasilan petani. Di wilayah pesisir, kenaikan muka air laut akibat pencairan es global yang semakin diperburuk oleh penurunan permukaan tanah (land subsidence), terutama di kota-kota besar seperti Jakarta dan Semarang. Selain itu, ekosistem laut turut mengalami tekanan signifikan. Peningkatan suhu permukaan laut telah memicu fenomena pemutihan karang (coral bleaching) secara luas yang mengancam keanekaragaman hayati laut dan menurunkan potensi sumber daya perikanan nasional. Dengan kompleksitas dampak yang terjadi, Indonesia memerlukan strategi adaptasi dan mitigasi perubahan iklim yang lebih terencana, terintegrasi, dan berkelanjutan. Penguatan kapasitas pemerintah, sektor swasta, dan masyarakat menjadi kunci dalam mengurangi risiko dan memastikan pembangunan nasional tetap berlanjut tanpa mengorbankan lingkungan.",
            "Untuk menekan laju perubahan iklim, berbagai upaya perlu dilakukan secara konsisten. Restorasi ekosistem seperti rehabilitasi hutan, penanaman kembali mangrove, dan perlindungan daerah aliran sungai memiliki peran penting dalam meningkatkan penyerapan karbon dan menjaga keseimbangan lingkungan. Selain itu, peralihan menuju energi terbarukan, seperti tenaga surya, angin, dan panas bumi menjadi langkah strategis untuk mengurangi ketergantungan pada bahan bakar fosil. Di sektor perkotaan, penerapan transportasi ramah lingkungan, pengelolaan sampah berbasis daur ulang, dan pengurangan penggunaan plastik sekali pakai turut membantu menurunkan emisi gas rumah kaca. Pada tingkat individu, perubahan gaya hidup seperti penghematan energi, konsumsi produk lokal berkelanjutan, dan pola makan yang lebih sadar lingkungan juga memberikan kontribusi signifikan. Keseluruhan upaya tersebut hanya akan efektif apabila didukung oleh kebijakan yang kuat, edukasi publik yang berkelanjutan, dan kolaborasi antar pihak secara luas.",
          ],
          references: [
            "Aldrian, E., Pengkajian, B., & Teknologi, P. (2011). Adaptasi dan Mitigasi Perubahan Iklim di Indonesia.",
            "Muh Aris Marfai. (2017). Pemodelan Spasial Bahaya Banjir Rob Berdasarkan Skenario Perubahan Iklim Dan Dampaknya Di Pesisir Pekalongan. INA-Rxiv (OSF Preprints). https://doi.org/10.31227/osf.io/wzter",
            "Handoko, E. Y., Yuwono, & Ariani, R. (2020). Analisis Kenaikan Muka Air Laut Indonesia Tahun 1993-2018 Menggunakan Data Altimetri. Geoid, 15(1), 58. https://doi.org/10.12962/j24423998.v15i1.3958",
            "Surmaini, E., Supriatin, L. S., & Sarvina, Y. (2023). Dampak Perubahan Iklim pada Sektor Prioritas. Teknologi Dan Kearifan Lokal Untuk Adaptasi Perubahan Iklim. https://doi.org/10.55981/brin.901.c716",
          ],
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
  const [dbArticle, setDbArticle] = useState<DatabaseArticle | null>(null);
  const [isFromDatabase, setIsFromDatabase] = useState(false);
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

    // Fetch database article function (supports both UUID and slug)
    const fetchDatabaseArticle = async (idOrSlug: string) => {
      try {
        // Check if it's a UUID (contains hyphens and specific format)
        const isUUID =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            idOrSlug
          );

        let response;
        if (isUUID) {
          // Query by ID
          response = await fetch(`/api/articles/${idOrSlug}`);
        } else {
          // Query by slug - fetch all articles and find by slug
          const allArticlesResponse = await fetch("/api/articles");
          if (allArticlesResponse.ok) {
            const allArticles = await allArticlesResponse.json();
            const articleBySlug = allArticles.find(
              (a: DatabaseArticle) => a.slug === idOrSlug
            );
            if (articleBySlug) {
              setDbArticle(articleBySlug);
              setIsFromDatabase(true);
              setIsInitializing(false);
              return;
            }
          }
          // If not found by slug, set to null
          setDbArticle(null);
          setIsFromDatabase(true);
          setIsInitializing(false);
          return;
        }

        if (response.ok) {
          const data = await response.json();
          setDbArticle(data);
          setIsFromDatabase(true);
        } else {
          setDbArticle(null);
          setIsFromDatabase(true);
        }
      } catch (error) {
        console.error("Error fetching article:", error);
        setDbArticle(null);
        setIsFromDatabase(true);
      } finally {
        setIsInitializing(false);
      }
    };

    // Check if ID is numeric (dummy article) or UUID (database article)
    const articleId = params.id as string;
    const isNumeric = /^\d+$/.test(articleId);

    if (isNumeric) {
      // Handle dummy article
      const numericId = parseInt(articleId);
      const currentContent = content[currentLang];
      const foundArticle = currentContent.articles.items.find(
        (item) => item.id === numericId
      );
      setArticle(foundArticle);
      setIsFromDatabase(false);
      setIsInitializing(false);
    } else {
      // Handle database article
      fetchDatabaseArticle(articleId);
    }

    // Handler to update language when storage changes (from other tabs)
    const onStorage = (e: StorageEvent) => {
      if (e.key === "language" && isNumeric) {
        const newLang = (e.newValue as Language) || getPreferredLanguage();
        if (newLang === "en" || newLang === "id") {
          setLanguage(newLang);
          const updatedContent = content[newLang];
          const updatedArticle = updatedContent.articles.items.find(
            (item) => item.id === parseInt(articleId)
          );
          setArticle(updatedArticle);
        }
      }
    };

    // Also listen for navigation/popstate in case language was set just before a navigation
    const onPopState = () => {
      if (isNumeric) {
        const newLang = getPreferredLanguage();
        if (newLang !== language) {
          setLanguage(newLang);
          const updatedContent = content[newLang];
          const updatedArticle = updatedContent.articles.items.find(
            (item) => item.id === parseInt(articleId)
          );
          setArticle(updatedArticle);
        }
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("popstate", onPopState);
    };
  }, [params.id]);

  // While we're initializing, don't render NotFound or the full page
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-900">
        <LoadingSpinner text="Loading article..." />
      </div>
    );
  }

  // Check if article not found (both database and dummy)
  if (!article && !dbArticle) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">
            {content[language].notFound}
          </h1>
          <p className="text-white/60 mb-8">{content[language].notFoundDesc}</p>
          <button
            onClick={() => router.push("/articles")}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
          >
            {language === "en" ? "Back to Articles" : "Kembali ke Artikel"}
          </button>
        </div>
      </div>
    );
  }

  // Render database article
  if (isFromDatabase && dbArticle) {
    return (
      <div className="h-screen bg-slate-900 flex flex-col overflow-hidden">
        {/* Header - Fixed */}
        <div className="bg-slate-800 border-b border-slate-700 shrink-0">
          <div className="max-w-4xl mx-auto px-6 py-4">
            <button
              onClick={() => router.push("/articles")}
              className="group flex items-center gap-3 text-white bg-slate-800 hover:bg-slate-700 px-6 py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              <span className="font-medium">
                {language === "en" ? "Back to Articles" : "Kembali ke Artikel"}
              </span>
            </button>
          </div>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="max-w-4xl mx-auto px-6 py-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* Article Header Image */}
              {dbArticle.featured_image && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mb-8"
                >
                  <img
                    src={dbArticle.featured_image}
                    alt={dbArticle.title}
                    className="w-full max-w-4xl mx-auto rounded-lg shadow-2xl object-cover"
                  />
                </motion.div>
              )}

              {/* Header Section */}
              <div className="mb-12">
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
                  {dbArticle.title}
                </h1>

                {/* Article Meta */}
                <div className="flex flex-wrap items-center gap-4 text-white/60 text-sm">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    <span>{dbArticle.author}</span>
                  </div>
                  {dbArticle.category && (
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4" />
                      <span className="bg-emerald-600/20 text-emerald-400 px-2 py-1 rounded-full text-xs font-medium">
                        {dbArticle.category}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {dbArticle.published_date
                        ? new Date(dbArticle.published_date).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )
                        : new Date(dbArticle.created_at).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )}
                    </span>
                  </div>
                  {dbArticle.read_time && (
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>{dbArticle.read_time} min read</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Article Content */}
              <div className="prose prose-lg prose-invert max-w-none mb-12">
                <div className="text-white/80 leading-relaxed text-lg whitespace-pre-wrap">
                  {dbArticle.content}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  // Render dummy article (existing code)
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
            onClick={() => {
              // Mark that we're returning from article page
              sessionStorage.setItem("returning_from_article", "true");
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
            <div className="flex justify-between items-center mt-16 pt-8 border-t border-slate-700 gap-4">
              <div className="flex-1 min-w-0">
                {prevId && (
                  <button
                    onClick={() => router.push(`/articles/${prevId}`)}
                    className="group flex items-center gap-3 text-white bg-slate-800 hover:bg-slate-700 px-6 py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer w-full"
                  >
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform shrink-0" />
                    <div className="text-left min-w-0 flex-1">
                      <div className="text-xs text-white/60 mb-1">
                        {content[language].previous}
                      </div>
                      <div className="font-medium text-sm truncate">
                        {content[language].articles.items[prevId - 1].title}
                      </div>
                    </div>
                  </button>
                )}
              </div>

              <div className="flex-1 min-w-0 flex justify-end">
                {nextId && (
                  <button
                    onClick={() => router.push(`/articles/${nextId}`)}
                    className="group flex items-center gap-3 text-white bg-slate-800 hover:bg-slate-700 px-6 py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer w-full"
                  >
                    <div className="text-right min-w-0 flex-1">
                      <div className="text-xs text-white/60 mb-1">
                        {content[language].next}
                      </div>
                      <div className="font-medium text-sm truncate">
                        {content[language].articles.items[nextId - 1].title}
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
