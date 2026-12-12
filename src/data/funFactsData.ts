export type FunFactAnimal =
  | 'rusa'
  | 'kelinci'
  | 'kucing'
  | 'kambing'
  | 'gajah'
  | 'jerapah'
  | 'beruang'
  | 'panda'
  | 'kuda_nil'
  | 'kebersihan'
  | 'makan_sehat';
export type FunFactSpeaker = 'guru' | 'zookeeper';

export interface FunFactSpeakerMeta {
  id: FunFactSpeaker;
  name: string;
  roleTitle: string;
  avatarSrc: string;
  accentBg: string;
  accentBorder: string;
  accentBadge: string;
  buttonBg: string;
}

export const FUN_FACT_SPEAKERS: Record<FunFactSpeaker, FunFactSpeakerMeta> = {
  guru: {
    id: 'guru',
    name: 'Bu Guru',
    roleTitle: 'Pengetahuan Umum',
    avatarSrc: '/assets/ui/avatar-guru.png',
    accentBg: 'bg-emerald-50',
    accentBorder: 'border-emerald-400',
    accentBadge: 'bg-emerald-600 text-white',
    buttonBg: 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-[0_4px_0_#047857]',
  },
  zookeeper: {
    id: 'zookeeper',
    name: 'Pak Naedie',
    roleTitle: 'Fakta Unik & Manfaat',
    avatarSrc: '/assets/ui/avatar-zookeeper.png',
    accentBg: 'bg-amber-50',
    accentBorder: 'border-amber-400',
    accentBadge: 'bg-amber-500 text-white',
    buttonBg: 'bg-amber-400 hover:bg-amber-300 text-amber-950 shadow-[0_4px_0_#d97706]',
  },
};

export const ANIMAL_LABELS: Record<FunFactAnimal, string> = {
  rusa: 'Tentang Rusa',
  kelinci: 'Tentang Kelinci',
  kucing: 'Tentang Kucing',
  kambing: 'Tentang Kambing',
  gajah: 'Tentang Gajah',
  jerapah: 'Tentang Jerapah',
  beruang: 'Tentang Beruang',
  panda: 'Tentang Panda',
  kuda_nil: 'Tentang Kuda Nil',
  kebersihan: 'Kebersihan & Keselamatan',
  makan_sehat: 'Makanan Sehat & Bergizi',
};

export const FUN_FACTS_BY_ANIMAL: Record<
  FunFactAnimal,
  Record<FunFactSpeaker, string[]>
> = {
  rusa: {
    guru: [
      'Rusa sangat suka makan rumput hijau, daun muda, dan buah-buahan segar seperti apel yang manis!',
      'Rusa memiliki kaki yang ramping dan kuat, sehingga bisa berlari kencang dan melompat lincah di hutan.',
      'Pendengaran dan penciuman rusa sangat tajam, lho! Telinganya bisa bergerak memutar untuk mendengar suara dari berbagai arah.',
      'Anak rusa yang baru lahir biasanya punya bintik-bintik putih lucu di tubuhnya agar bisa bersembunyi di antara bayangan daun.',
    ],
    zookeeper: [
      'Tahukah kamu? Tanduk rusa jantan disebut ranggah, dan tanduk ini bisa rontok lalu tumbuh baru lagi lebih besar setiap tahun!',
      'Rusa sangat bermanfaat bagi hutan! Saat memakan buah dan berjalan jauh, rusa ikut membantu menyebarkan biji tanaman baru.',
      'Saat baru tumbuh, tanduk rusa dilapisi kulit berbulu lembut bernama velvet yang membantu mengalirkan nutrisi pertumbuhan.',
      'Ketika rusa memakan semak dan rumput yang terlalu rimbun, hutan tetap terjaga rapi sehingga tumbuhan kecil mendapat sinar matahari.',
    ],
  },
  kelinci: {
    guru: [
      'Kelinci suka sekali makan sayuran segar seperti wortel, kangkung, dan rumput jerami yang renyah!',
      'Kelinci bergerak dengan cara melompat menggunakan kaki belakangnya yang panjang dan sangat kuat.',
      'Di alam bebas, kelinci suka menggali terowongan tanah yang hangat dan nyaman untuk beristirahat bersama keluarganya.',
      'Gigi depan kelinci terus tumbuh sepanjang hidupnya, lho! Karena itu kelinci rajin mengunyah wortel dan rumput berserat agar giginya tetap rapi.',
    ],
    zookeeper: [
      'Telinga panjang kelinci bukan hanya untuk mendengar suara bahaya, tapi juga berfungsi melepas panas sebagai pengatur suhu tubuhnya!',
      'Posisi mata kelinci ada di sisi kanan dan kiri kepala, sehingga kelinci bisa melihat hampir ke segala arah tanpa perlu menoleh!',
      'Kelinci punya manfaat hebat bagi alam! Terowongan yang digalinya membantu tanah menjadi gembur dan penuh udara bagi akar tumbuhan.',
      'Kotoran kelinci ternyata kaya nutrisi alami dan sangat bermanfaat menjadi pupuk penyubur tanaman di kebun dan hutan.',
    ],
  },
  kucing: {
    guru: [
      'Kucing sangat suka makan ikan segar yang kaya gizi agar tubuhnya sehat, kuat, dan bulunya tetap berkilau!',
      'Kucing memiliki kumis panjang yang peka di pipinya untuk membantu menjaga keseimbangan dan merasakan benda di sekitarnya.',
      'Kucing rajin membersihkan bulunya sendiri dengan lidahnya yang sedikit kasar agar tubuhnya selalu bersih dan nyaman.',
      'Bantalan empuk di telapak kaki kucing membuat langkahnya sangat lembut dan tidak berisik saat berjalan atau melompat.',
    ],
    zookeeper: [
      'Tahukah kamu? Kucing bisa melompat sangat tinggi karena otot kaki belakangnya lentur dan kuat!',
      'Saat merasa senang dan disayang, kucing mengeluarkan suara getaran lembut seperti "purr... purr..." dari tenggorokannya.',
      'Mata kucing bisa melihat dengan jelas di tempat yang agak gelap, sehingga kucing tetap lincah berjalan saat senja.',
      'Kucing senang tidur siang sekitar 12 sampai 16 jam sehari untuk menyimpan tenaga agar bersemangat saat bermain!',
    ],
  },
  kambing: {
    guru: [
      'Kambing adalah hewan pemakan tumbuhan yang suka makan rumput hijau segar, daun-daunan muda, dan ranting lembut!',
      'Kambing menyapa teman-temannya dengan suara khas yang ramah berbunyi "mbeek... mbeek...!"',
      'Bayi kambing disebut cempe. Tak lama setelah lahir, cempe sudah bisa berdiri dan berjalan lincah di samping induknya!',
      'Kambing memiliki kuku kaki yang kuat dan terbelah dua, sehingga tidak mudah terpeleset saat berjalan di tanah atau batu.',
    ],
    zookeeper: [
      'Tahukah kamu? Kambing sangat pandai memanjat tempat tinggi dan menjaga keseimbangan di bebatuan atau bukit kecil!',
      'Susu kambing sangat bergizi dan mengandung banyak vitamin baik yang membantu anak-anak tumbuh sehat dan kuat!',
      'Pupil mata kambing berbentuk persegi panjang mendatar, sehingga kambing bisa melihat luas ke kanan dan kiri dengan jelas.',
      'Di taman dan kebun, kambing suka membantu memangkas rumput liar yang terlalu tinggi agar lingkungan tetap rapi!',
    ],
  },
  gajah: {
    guru: [
      'Gajah adalah hewan darat paling besar di dunia, namun sifatnya penyayang dan suka hidup rukun bersama keluarganya!',
      'Gajah sangat menyukai makanan tumbuhan yang manis dan segar seperti buah pepaya, pisang, tebu, dan dedaunan hijau.',
      'Bayi gajah selalu berjalan dekat di samping induknya dan sering memegang ekor ibunya dengan belalai agar tidak terpisah atau tersesat!',
      'Belalai gajah yang panjang sangat hebat! Belalai digunakan untuk bernapas, mencium bau, mengambil buah pepaya, dan menyemprotkan air saat mandi.',
    ],
    zookeeper: [
      'Tahukah kamu? Telinga gajah yang sangat lebar berguna untuk mendengar suara dari jauh sekaligus dikibaskan sebagai kipas pendingin tubuh!',
      'Gajah memiliki ingatan yang luar biasa tajam! Ibu gajah bisa mengingat tempat sumber air, pohon buah manis, dan semua anggota keluarganya.',
      'Kaki gajah punya bantalan empuk di telapaknya sehingga hewan sebesar gajah tetap bisa melangkah dengan tenang dan lembut.',
      'Saat cuaca panas, gajah suka menyemprotkan air atau lumpur ke punggungnya memakai belalai agar kulitnya tetap sejuk dan terlindungi!',
    ],
  },
  jerapah: {
    guru: [
      'Jerapah adalah hewan darat tertinggi di dunia! Lehernya yang sangat panjang memudahkan jerapah meraih daun muda di puncak pohon akasia yang tinggi.',
      'Jerapah tinggal di padang sabana yang luas dan hangat. Makanan favoritnya adalah ranting dan daun akasia yang segar serta banyak mengandung air!',
      'Saat ingin menunduk minum air di telaga sabana, jerapah melakukan gerakan unik: merentangkan kedua kaki depannya lebar-lebar agar kepalanya sampai ke air!',
      'Bayi jerapah lahir sudah tinggi dan gagah, lho! Hanya dalam waktu singkat setelah lahir, bayi jerapah sudah bisa berdiri tegak dan berjalan di dekat ibunya.',
    ],
    zookeeper: [
      'Tahukah kamu? Motif totol cokelat di tubuh setiap jerapah itu unik dan berbeda-beda seperti sidik jari manusia—tidak ada dua jerapah yang sama persis!',
      'Lidah jerapah sangat panjang, bisa mencapai hampir setengah meter, dan warnanya ungu gelap agar tidak mudah terbakar sinar matahari saat memetik daun akasia!',
      'Meski pohon akasia punya ranting berduri, bibir dan lidah jerapah sangat lentur dan tebal sehingga bisa memetik daun segar dengan lincah tanpa terluka!',
      'Di atas kepala jerapah ada sepasang tanduk kecil berbulu lembut bernama ossicone, dan jerapah biasanya hanya tidur sebentar sambil berdiri agar tetap waspada.',
    ],
  },
  beruang: {
    guru: [
      'Beruang sangat suka makan madu manis, buah beri hutan, dan ikan segar agar tubuhnya selalu kuat dan berenergi!',
      'Saat musim dingin yang sangat dingin tiba, beruang suka tidur panjang dan hangat di dalam goa batu yang disebut hibernasi!',
      'Beruang memiliki bulu cokelat yang tebal dan lembut untuk melindungi tubuhnya dari udara dingin di hutan dan pegunungan.',
      'Ingat ya, anak hebat! Listrik dan pagar listrik sangat berbahaya. Kita harus selalu menjauhi kabel, stopkontak, dan pagar bertanda bahaya listrik!',
    ],
    zookeeper: [
      'Tahukah kamu? Penciuman hidung beruang luar biasa tajam! Beruang bisa mencium aroma harum madu manis dari jarak yang sangat jauh!',
      'Meski tubuh beruang terlihat besar dan gemuk, ternyata beruang sangat pandai memanjat pohon tinggi untuk mencari sarang madu dan buah-buahan!',
      'Sebelum tidur panjang di dalam goa saat musim dingin, beruang rajin mengumpulkan banyak makanan manis dan buah beri supaya tidak lapar.',
      'Bulu beruang yang lebat juga membantu melindunginya dari sengatan lebah kecil, tapi beruang tetap harus hati-hati dan menjauhi pagar listrik berbahaya!',
    ],
  },
  panda: {
    guru: [
      'Panda sangat suka makan batang dan daun bambu yang segar! Hampir seluruh makanan panda setiap hari adalah bambu.',
      'Panda memiliki bulu hitam dan putih yang sangat lucu dan tebal untuk menjaga tubuhnya tetap hangat di hutan bambu yang sejuk.',
      'Bayi panda lahir berukuran sangat kecil dan berwarna merah muda, lalu setelah beberapa minggu mulai tumbuh bulu hitam-putihnya!',
      'Setelah kenyang makan bambu dan bermain, bayi panda suka beristirahat dan tidur siang yang nyenyak di kandang bambu yang nyaman.',
    ],
    zookeeper: [
      'Tahukah kamu? Panda punya "ibu jari tambahan" khusus di telapak tangannya yang membantunya menggenggam batang bambu dengan erat!',
      'Panda bisa menghabiskan waktu lebih dari 10 jam sehari hanya untuk mengunyah batang bambu segar agar tenaganya selalu penuh!',
      'Warna hitam di sekitar mata, telinga, dan tubuh panda membantunya menyamar dengan bayangan pohon dan bebatuan di hutan bambu.',
      'Meski tubuhnya terlihat bulat dan santai, panda ternyata jago memanjat pohon dan juga bisa berenang dengan lincah, lho!',
    ],
  },
  kuda_nil: {
    guru: [
      'Kuda nil suka sekali berendam di dalam kolam atau sungai yang sejuk sepanjang siang agar kulitnya tetap lembap dan tidak kepanasan!',
      'Kuda nil adalah hewan pemakan tumbuhan yang gemar makan rumput hijau dan buah segar yang kaya air seperti buah semangka manis!',
      'Mata, hidung, dan telinga kuda nil berada di bagian atas kepalanya, sehingga kuda nil tetap bisa melihat dan bernapas saat berendam di air!',
      'Saat bermain di dekat sungai atau rawa, kita harus selalu berhati-hati dan menjauhi hewan liar berbahaya seperti buaya yang bersembunyi di lumpur.',
    ],
    zookeeper: [
      'Tahukah kamu? Kuda nil mengeluarkan cairan alami berwarna agak merah muda di kulitnya yang berfungsi seperti tabir surya pelindung dari sinar matahari!',
      'Meski tubuh kuda nil sangat besar dan gemuk, di dalam air kuda nil bisa berjalan cepat di dasar kolam dan menahan napas beberapa menit!',
      'Buah semangka sangat cocok untuk kuda nil yang kepanasan karena sebagian besar isi semangka adalah air segar yang menyegarkan tubuh!',
      'Mulut kuda nil bisa terbuka sangat lebar! Itu berguna saat kuda nil menguap atau melahap buah semangka dan rerumputan segar.',
    ],
  },
  kebersihan: {
    guru: [
      'Jangan membuang botol plastik sembarangan ya! Sampah plastik sulit hancur dan bisa berbahaya jika tertelan hewan di taman atau sungai.',
      'Daun-daun kering yang disapu bersih bisa dikumpulkan menjadi kompos alami yang menyuburkan tanaman dan bunga di taman.',
      'Kulit pisang yang dibuang sembarangan sangat licin! Membuangnya ke tempat sampah membuat kita dan teman-teman tidak terpeleset.',
      'Saat berjalan atau bermain di taman, selalu lihat ke depan dan perhatikan lubang saluran air atau selokan rusak agar tidak terperosok.',
    ],
    zookeeper: [
      'Tahukah kamu? Botol plastik bekas bisa didaur ulang menjadi pot bunga cantik, tempat pensil, atau benda baru yang berguna!',
      'Di dalam kompos dari daun kering, cacing tanah baik ikut menggemburkan tanah supaya pohon-pohon di taman tumbuh subur dan rindang.',
      'Membuang kulit pisang ke tempat sampah membuat taman bebas dari lalat nakal sehingga udara tetap bersih, segar, dan sehat.',
      'Saluran air yang bersih tanpa sumbatan sampah membantu air hujan mengalir lancar sehingga taman bebas banjir!',
    ],
  },
  makan_sehat: {
    guru: [
      'Telur rebus dan daging ayam kaya akan protein yang membantu otot dan tubuh anak-anak tumbuh kuat serta cerdas!',
      'Sayur bayam berwarna hijau segar mengandung banyak zat besi dan vitamin agar tubuh tetap berenergi saat bermain dan belajar!',
      'Buah jeruk manis kaya akan vitamin C yang membantu menjaga daya tahan tubuh supaya tidak mudah sakit!',
      'Minum susu secara teratur membantu tulang dan gigi kita tumbuh kuat, sehat, dan tinggi!',
    ],
    zookeeper: [
      'Jangan pernah jajan makanan terbuka yang dihinggapi lalat ya! Kaki lalat bisa membawa kuman kotor yang membuat perut sakit.',
      'Sebelum makan telur, ayam, bayam, jeruk, dan minum susu, biasakan selalu mencuci tangan dengan sabun dan air mengalir!',
      'Makanan bergizi seimbang seperti lauk pauk, sayur hijau, buah segar, dan susu bikin badan kembali bertenaga setelah berpetualang!',
      'Setelah selesai istirahat dan makan sehat, jangan lupa buang bekas kemasan ke tempat sampah agar taman tetap bersih!',
    ],
  },
};
