/** Titles and descriptions for search engines and shared links, used by the pages and by the build. */
export const SITE_URL = "https://biio.dev";
export const BRAND = "BioDev";

export const PAGE_META = {
  home: {
    en: {
      title: "BioDev | Mahmood Faqe, Web & Mobile Developer",
      description:
        "BioDev is the work of Mahmood Faqe, University of Raparin: websites, web systems and iOS and Android apps for universities, research centres and businesses.",
    },
    ku: {
      title: "BioDev | مەحموود فەقێ، گەشەپێدەری وێب و مۆبایل",
      description:
        "BioDev کاری مەحموود فەقێیە لە زانکۆی ڕاپەڕین: ماڵپەڕ، سیستەمی وێب و ئەپی مۆبایل بۆ زانکۆ، سەنتەری توێژینەوە و کڕیاران، بە کوردی، ئینگلیزی و عەرەبی.",
    },
  },
  cv: {
    en: {
      title: "CV of Mahmood Khdir Faqe Rasul | BioDev",
      description:
        "Education, experience, skills and selected projects of Mahmood Khdir Faqe Rasul, biology student and web and mobile developer at the University of Raparin.",
    },
    ku: {
      title: "سی ڤیی مەحموود خدر فەقێ ڕەسوڵ | BioDev",
      description:
        "خوێندن، ئەزموون، شارەزایی و پڕۆژە دیارەکانی مەحموود خدر فەقێ ڕەسوڵ، خوێندکاری بایۆلۆجی و گەشەپێدەری وێب و مۆبایل لە زانکۆی ڕاپەڕین.",
    },
  },
};

export const withBrand = (title) => `${title} | ${BRAND}`;
