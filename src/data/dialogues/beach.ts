import type { SceneDialoguePack } from './types';

export const beachDialogues: SceneDialoguePack = {
  sceneId: 'beach',
  sceneEntry: {
    cat: [
      'Meong! Pasirnya anget, tapi berani nyipratin air ke gue? Lu gue cakar!',
      'Payung pantai itu resmi milikku. Yang lain berjemur di luar aja.',
    ],
    duck: [
      'KWEK!! AKHIRNYA KETEMU LAUT! Bebek bukan cuma buat debug kode lu!',
      'Di pantai gini baru berasa kelasnya, gak cuma dikurung di desktop!',
    ],
    shiba: [
      'Guk guk! Pasir luas buat gali lubang, bukan buat kubur bug lu yang numpuk!',
      'Ada perahu layar tuh! Ayo lari, jangan cuma duduk megang mouse!',
    ],
    fox: [
      'Hup! Pohon kelapa tinggi juga, tapi gampang buat gue panjat.',
      'Angin lautnya kenceng banget, buluku kusut tapi tetep lebih cakep dari kalian.',
    ],
    crab: [
      'KLIP KLAP!! AKU PULANG KAMPUNG!! Minggir kalian para turis!',
      'Pasir pantai adalah wilayah kekuasaanku, yang macem-macem gua capit!',
    ],
    slime: [
      'Bloop! Jangan sampai gue kecampur air laut, nanti jadi agar-agar rasa garam!',
      'Ngadem di bawah payung dulu sebelum meleleh gara-gara matahari.',
    ],
    bird: [
      'Cuit! Burung camar di langit pantai mukanya tengil semua!',
      'Dari atas dermaga, air lautnya biru banget, bikin males pulang.',
    ],
    dragon: [
      'Groar! Berjemur di pantai buat nge-charge energi, bukan buat kerja!',
      'Istana pasir itu benteng naga! Yang nendang bolanya ke situ berurusan sama gue!',
    ],
  },
  idle: [
    'Air kelapanya mana woi? Haus kena angin pantai dari tadi!',
    'Pakai sunscreen gih, entar kulit pixel lu belang kayak kode legacy.',
    'Suara ombak bikin ngantuk, jauh lebih enak daripada suara meeting.',
    'Liat perahu layar di kejauhan, enak kali ya kabur naik itu.',
    'Pasirnya masuk ke mana-mana nih, nyebelin tapi seru.',
    'Liburan gini masih buka laptop? Hidup lu sedih banget sih.',
    'Bikin istana pasir gede, biar ada properti yang gak perlu nyicil.',
    'Mataharinya terik banget, serasa dipanggang di server produksi.',
    'Handuk pantai udah digelar, tinggal nunggu yang traktir es kelapa.',
    'Papan seluncur itu cuma buat properti foto doang kan? Gak ada yang bisa main.',
    'Angin laut sepoi-sepoi, cocok banget buat lupa sama tanggungan.',
    'Hari ini jadwalnya cuma satu: gak mau diganggu siapapun!',
  ],
  sceneComments: [
    'Ombaknya seger, gak kayak timeline lu yang isinya drama!',
    'Awas istana pasirnya ketendang bola atau gua omelin!',
    'Enak berjemur di atas handuk sambil ngeliatin orang lain kepanasan.',
    'Ada perahu layar lewat, sayangnya kita gak diajak naik.',
  ],
  speciesIdle: {
    cat: [
      'Meong... pantai ini asik selama gak ada bocil yang nyipratin air laut.',
      'Pasir hangat se-luas ini rasanya kayak litter box VIP buatku.',
      'Teduhan di bawah payung pantai resmi dikuasai kucing.',
      'Ada bau ikan bakar gak di sekitar sini? Jangan cuma bau sunscreen.',
    ],
    duck: [
      'Kwek! Di deket air gini kepercayaan diriku naik 500%!',
      'Kwek kwek! Ombaknya ngajak main, gak kayak lu yang mager terus!',
      'Kalau kecebur laut aku otomatis ngapung, lu yang tenggelam duluan!',
      'Mana pelampungnya? Oh iya, aku sendiri emang bentuknya pelampung!',
    ],
    shiba: [
      'Guk! Gue baru aja gali lubang imajiner buat ngubur semua tugas lu!',
      'Bola pantai atau bola merah, yang penting lempar sekarang!',
      'Guk! Ombak dateng, lari mundur... eh kejar lagi!',
      'Ayo lomba lari di pasir, yang paling lambat bayarin es kelapa!',
    ],
    fox: [
      'Daun kelapa di atas adem banget buat mantau pantai sambil gibah.',
      'Angin laut bikin ekorku berkibar keren, gak kusut kayak rambut lu.',
      'Awas kejatuhan kelapa dari atas, kepalamu gak sekeras batoknya.',
      'Dari dermaga kayu, mercusuar di seberang kelihatan estetik banget.',
    ],
    crab: [
      'Klip klap! Di sini gue jalan miring dikagumin, bukan diketawain!',
      'Istana pasir itu karya arsitektur paling sah di pantai ini.',
      'Pasir + ombak + capit = liburan tanpa beban!',
      'Jangan asal injak pasir, warnaku hampir sama kayak payung pantai!',
    ],
    slime: [
      'Bloop... panas banget, kalau aku meleleh di pasir tanggung jawab lu ya!',
      'Untung ada payung pantai buat ngadem sebelum nguap.',
      'Bloop bloop! Ombaknya dingin, pas buat nurunin tensi.',
      'Pasir nempel di badanku kayak gula tabur di donat kampung.',
    ],
    bird: [
      'Cuit! Burung camar di atas sana sombong banget gak mau nyapa!',
      'Terbang di atas ombak itu kebebasan, gak usah bayar tiket pesawat.',
      'Cuit cuit~ dari atas, handuk pantai itu kelihatan kecil banget.',
      'Hati-hati naruh snack di pasir, entar disamber burung camar beneran!',
    ],
    dragon: [
      'Groar! Papan seluncur kuning itu cocok buat naga kece kayak aku!',
      'Aku penjaga resmi istana pasir, berani nyenggol gue sembur!',
      'Berjemur bikin sisikku makin kinclong, beda sama muka lu yang kusam.',
      'Taklukkan ombak pakai sayap mini, siapa takut!',
    ],
  },
  banterPairs: [
    ['Eh, lu udah pakai sunscreen belum?', 'Gak perlu, kulit pixel tahan UV, gak kayak lu yang gampang gosong.'],
    ['Awas bola hampir kena istana pasir!', 'JANGAN! Itu satu-satunya properti yang kita punya!'],
    ['Mau naik perahu layar itu gak?', 'Ayo! Tapi siapa yang nyetir? Lu aja gak bisa nyetir hidup sendiri.'],
    ['Panas banget anjir, ngadem yuk.', 'Gas di bawah payung, sekalian ngeluh soal cuaca!'],
    ['Si Kepiting sombong amat di sini.', 'Biarin, lagi balik ke kampung halamannya dia.'],
    ['Siapa yang taruh papan seluncur di pasir?', 'Gaya-gayaan doang paling, dipake berdiri aja belum tentu bisa.'],
    ['Air lautnya seger gak?', 'Seger sih, tapi asin banget kalau ketelan kayak realita hidup.'],
    ['Enaknya liburan tanpa laptop!', 'Diem mulut lu, entar bos tau-tau nyalain Focus Mode di pantai!'],
  ],
  banterThirdLine: [
    'Es kelapa satu lagi kek, seret nih!',
    'Wkwk awas pasir masuk mata, pedih anjir!',
    'Liburan terbaik, minimal sampai tab ini ditutup!',
    'Kepiting tolong jangan nyubit jempol kaki gue woi!',
  ],
  interactions: {
    whipped: [
      'ADUH! Mulut gua penuh pasir anjir!!',
      'Orang lagi liburan di pantai masih aja dipecut, gak punya akhlak!',
      'SPLASH! Hampir kecebur ke laut gara-gara lu!',
      'Woi berhenti mecut di pantai, berasa budak bajak laut!',
    ],
    dragged: [
      'Woi jangan lempar ke laut, gue gak bawa baju ganti!',
      'Mau dipindah ke handuk atau mau lu jemur sampai gosong?!',
      'Pelan-pelan napa megangnya!',
    ],
    thrown: [
      'TERBANG DI ATAS OMBAK ANJIR!!',
      'WEEEE~ mendarat di pasir, gak sakit tapi malu!',
      'Lu kira gua bola voli pantai apa?!',
    ],
    petted: [
      'Dielus sambil kena angin pantai... boleh juga lu.',
      'Makasih! Sekalian bersihin pasir di kepalaku dong.',
      'Mood liburan langsung naik lagi!',
    ],
    ball: ['Main voli pantai yuk!', 'Oper bolanya, jangan kecebur ke laut!', 'GOOOL pantai!'],
    laser: ['Pantulan matahari apa titik laser iseng lu nih?!', 'Sini lu titik merah!'],
    snack: ['Cemilan pantai! Cepet makan sebelum disamber camar!', 'Nyam! Segar banget!'],
    trampoline: ['BOING! Kelihatan pulau seberang dari atas sini!', 'Loncat tinggi kayak lumba-lumba!'],
    box: ['Kardus pinggir pantai berasa villa mahal!', 'Ngadem di kardus, di luar panasnya gak ngotak.'],
    wheel: ['Lari pagi di pantai biar kelihatan atletis!', 'Cardio dulu sebelum makan snack!'],
    boombox: ['Putar musik pantai yang asik dong!', 'Joget summer di atas pasir, bodo amat sama kerjaan!'],
    scratcher: ['Main bulu kayak lagi di beach club!', 'Tangkap sebelum kebawa angin laut!'],
    beanbag: ['Beanbag di pantai? Udah berasa sultan resort!', 'Rebahan santai dengerin suara ombak~'],
    bowl: ['Mangkuk penuh terus, gak kena harga turis!', 'Nyam, sikat habis!'],
    focus: [
      'Work from beach? Ngapain ke pantai kalau ujungnya tetep ngoding anjir?!',
      'Fokus bentar deh, abis itu berenang beneran!',
      'Laptop lu awas kemasukan pasir, entar nangis!',
    ],
    sleep: [
      'Zzz... suara ombak... gak ada meeting...',
      'Zzz... mimpi es kelapa gratis...',
      'Zzz... berjemur tanpa gosong...',
    ],
  },
  speciesReactions: {
    crab: {
      petted: ['Klip klap~ akhirnya ada yang hormat sama tuan rumah pantai!'],
      whipped: ['KLIP KLAP ANJIR! Cangkangku keras, tangan lu yang bakal kapalan!'],
    },
    duck: {
      whipped: ['KWEK! Lempar ke laut aja sekalian biar gua berenang kabur dari lu!'],
    },
  },
  comicWords: ['SPLASH!', 'BONK!', 'SURF!', 'ANJIR!', 'PLAK!'],
};
