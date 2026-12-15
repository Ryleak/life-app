/**
 * Genel bilgi rehberi: spor, beslenme, nefes ve tahlil hazırlığı. Kişisel veri içermez.
 * Metinler makalelerden kopyalanmadı; bulgular kendi cümlelerimizle özetlendi.
 */

export interface BilgiBolumu {
  baslik: string;
  /** Yapılacaklar ya da açıklamalar; her biri tek fikir. */
  maddeler: readonly string[];
}

export interface BilgiKonusu {
  id: string;
  ad: string;
  ozet: string;
  bolumler: readonly BilgiBolumu[];
  /** KAYNAKLAR içindeki kimlikler. */
  kaynaklar: readonly string[];
}

export interface Kaynak {
  id: string;
  atif: string;
  bulgu: string;
}

export const KAYNAKLAR: readonly Kaynak[] = [
  {
    id: 'pelland2026',
    atif: 'Pelland ve ark. (2026), Sports Medicine',
    bulgu:
      'Haftalık set sayısı arttıkça kas büyümesi artıyor ama her ek setin katkısı giderek azalıyor. Hacim eşitlendiğinde haftada kaç kez çalışıldığının etkisi küçük.',
  },
  {
    id: 'robinson2024',
    atif: 'Robinson ve ark. (2024), Sports Medicine',
    bulgu:
      'Set tükenişe yaklaştıkça kas büyümesi artıyor; güç kazancı ise tükenişe ne kadar yaklaşıldığına pek bağlı değil.',
  },
  {
    id: 'kubo2019',
    atif: 'Kubo, Ikebukuro ve Yata (2019), Eur J Appl Physiol',
    bulgu:
      'Tam derinlikte squat, yarım squata göre kalçayı ve iç bacağı belirgin şekilde daha fazla büyüttü; ön bacakta fark çıkmadı. Rectus femoris iki grupta da büyümedi.',
  },
  {
    id: 'maeo2021',
    atif: 'Maeo ve ark. (2021), Med Sci Sports Exerc',
    bulgu:
      'Oturarak yapılan leg curl, yatarak yapılana göre arka bacağı daha çok büyüttü; kalça bükülü olunca arka bacak daha uzun boyda çalışıyor.',
  },
  {
    id: 'maeo2023',
    atif: 'Maeo ve ark. (2023), Eur J Sport Sci',
    bulgu:
      'Kol baş üstündeyken yapılan triceps uzatması, kol gövde yanındayken yapılan pushdowna göre tricepsi daha çok büyüttü.',
  },
  {
    id: 'plotkin2023',
    atif: 'Plotkin ve ark. (2023), Front Physiol',
    bulgu:
      'Hip thrust ve squat kalçayı benzer oranda büyüttü; squat ayrıca ön ve iç bacağı da büyüttü.',
  },
  {
    id: 'wolf2023',
    atif: 'Wolf ve ark. (2023), Int J Strength Cond',
    bulgu:
      'Tam ve kısmi hareket genişliği arasında belirgin üstünlük çıkmadı; kasın gerilmiş olduğu bölümde çalışmanın avantajlı olabileceğine dair işaretler var.',
  },
  {
    id: 'singer2024',
    atif: 'Singer ve ark. (2024), Front Sports Act Living',
    bulgu:
      'Setler arası 60 saniyeden uzun dinlenme kas büyümesi için biraz daha iyi; 90 saniyenin ötesinde belirgin ek fayda görülmedi.',
  },
  {
    id: 'barakat2020',
    atif: 'Barakat ve ark. (2020), Strength Cond J',
    bulgu:
      'Antrenmanlı kişiler de aynı anda yağ verip kas kazanabiliyor; yüksek protein, ilerleyen ağırlık antrenmanı, ılımlı kalori açığı ve yeterli uyku şart.',
  },
  {
    id: 'murphy2022',
    atif: 'Murphy ve Koehler (2022), Scand J Med Sci Sports',
    bulgu:
      'Kalori açığı büyüdükçe kas kazancı azalıyor; günde yaklaşık 500 kcal açıkta kazanç neredeyse sıfıra iniyor. Güç kazancı açıktan daha az etkileniyor.',
  },
  {
    id: 'whittaker2021',
    atif: 'Whittaker ve Wu (2021), J Steroid Biochem Mol Biol',
    bulgu:
      'Düşük yağlı beslenme, erkeklerde testosteronu daha yüksek yağlı beslenmeye göre bir miktar düşürdü.',
  },
  {
    id: 'morton2018',
    atif: 'Morton ve ark. (2018), Br J Sports Med',
    bulgu:
      'Ağırlık antrenmanıyla birlikte proteini artırmak kas kazancını artırıyor; fayda günde yaklaşık 1,6 g/kg civarında düzleşiyor, üst güven sınırı 2,2 g/kg.',
  },
  {
    id: 'trommelen2023',
    atif: 'Trommelen ve ark. (2023), Cell Rep Med',
    bulgu:
      'Tek öğünde 100 g protein, 25 g’a göre daha büyük ve saatlerce süren bir kas yapımı yanıtı oluşturdu. "Bir öğünde en çok 30 g kullanılır" inancı doğru değil.',
  },
  {
    id: 'henselmans2022',
    atif: 'Henselmans ve ark. (2022), Nutrients',
    bulgu:
      'Çalışmaların çoğunda karbonhidrat miktarı ağırlık antrenmanı performansını belirgin etkilemedi; çok yüksek hacimli seanslarda etkisi olabilir.',
  },
  {
    id: 'nedeltcheva2010',
    atif: 'Nedeltcheva ve ark. (2010), Ann Intern Med',
    bulgu:
      'Aynı kalori açığında 5,5 saat uyuyanlar 8,5 saat uyuyanlar kadar kilo verdi ama verdikleri kilonun çok daha azı yağ, çok daha fazlası yağsız kütleydi.',
  },
  {
    id: 'lamon2021',
    atif: 'Lamon ve ark. (2021), Physiol Rep',
    bulgu:
      'Tek gece uykusuzluk, yemekten sonraki kas protein yapımını yaklaşık %18 düşürdü; kortizol yükseldi, testosteron düştü.',
  },
  {
    id: 'schumann2022',
    atif: 'Schumann ve ark. (2022), Sports Medicine',
    bulgu:
      'Ağırlık antrenmanına dayanıklılık antrenmanı eklemek kas büyümesini ve en yüksek kuvveti belirgin baltalamadı; patlayıcı güç ise etkilendi.',
  },
  {
    id: 'hackett2013',
    atif: 'Hackett ve Chow (2013), J Strength Cond Res',
    bulgu:
      'Nefesi tutarak kaldırmak (Valsalva) karın içi basıncı en çok yükseltti; nefes vererek kaldırmak daha düşük basınç oluşturdu.',
  },
  {
    id: 'illi2012',
    atif: 'Illi ve ark. (2012), Sports Medicine',
    bulgu: 'Solunum kaslarını çalıştırmak dayanıklılık performansını artırdı.',
  },
  {
    id: 'weitzberg2002',
    atif: 'Weitzberg ve Lundberg (2002), Am J Respir Crit Care Med',
    bulgu: 'Mırıldanırken burundaki nitrik oksit, sessiz nefes vermeye göre yaklaşık 15 kat arttı.',
  },
  {
    id: 'eherer2012',
    atif: 'Eherer ve ark. (2012), Am J Gastroenterol',
    bulgu:
      'Düzenli diyafram nefesi çalışması reflü hastalarında yemek borusuna kaçan asidi azalttı ve yaşam kalitesini artırdı.',
  },
  {
    id: 'ramezani2019',
    atif: 'Ramezani Ahmadi ve ark. (2019), Clin Nutr',
    bulgu: 'Glutamin takviyesi kas kütlesine ve kas performansına anlamlı katkı sağlamadı.',
  },
  {
    id: 'schoenfeld2013',
    atif: 'Schoenfeld, Aragon ve Krieger (2013), J Int Soc Sports Nutr',
    bulgu:
      'Toplam protein eşitlenince idman çevresinde protein almanın kas ve kuvvete ayrı bir etkisi kalmadı; belirleyici olan günlük toplam.',
  },
  {
    id: 'kerksick2017',
    atif: 'Kerksick ve ark. (2017), J Int Soc Sports Nutr',
    bulgu:
      'Uzman kurul görüşü: 3–4 saatte bir 20–40 g (0,25–0,40 g/kg) kaliteli protein. Bir saati geçen yoğun egzersizde saatte 30–60 g karbonhidrat.',
  },
  {
    id: 'king2022',
    atif: 'King ve ark. (2022), Sports Medicine',
    bulgu:
      'Karbonhidrat almak toplam iş hacmini artırdı; fayda 45 dakikadan uzun idmanda ve uzun açlıktan sonra belirgindi.',
  },
  {
    id: 'helms2023',
    atif: 'Helms ve ark. (2023), Sports Medicine - Open',
    bulgu:
      '8 haftayı tamamlayan 17 kişide hızlı kilo almak en çok yağı artırdı, kas kalınlığında açık bir ek kazanç görülmedi. Küçük bir çalışma.',
  },
  {
    id: 'iraki2019',
    atif: 'Iraki ve ark. (2019), Sports',
    bulgu:
      'Kas kazanma dönemi için derleme: ihtiyacın yaklaşık %10–20 üstünde kalori; deneyimli sporcu alt sınıra yakın kalsın.',
  },
  {
    id: 'leidy2015',
    atif: 'Leidy ve ark. (2015), Am J Clin Nutr',
    bulgu:
      'Günde 1,2–1,6 g/kg protein ve öğün başına yaklaşık 25–30 g, iştah ve kilo denetimine yardım ediyor; etki orta düzeyde.',
  },
  {
    id: 'westerterp2004',
    atif: 'Westerterp (2004), Nutrition & Metabolism',
    bulgu:
      'Sindirim sırasında harcanan enerji: proteinde kalorisinin %20–30’u, karbonhidratta %5–10’u, yağda %0–3’ü.',
  },
  {
    id: 'gardner2018',
    atif: 'Gardner ve ark. (2018), JAMA',
    bulgu:
      '609 kişi, 12 ay: sağlıklı az yağlı ve az karbonhidratlı beslenme arasında kilo kaybı bakımından anlamlı fark çıkmadı.',
  },
  {
    id: 'hall2019',
    atif: 'Hall ve ark. (2019), Cell Metabolism',
    bulgu:
      '20 kişi çok işlenmiş yiyeceklerle günde yaklaşık 500 kcal fazla yedi ve iki haftada 0,9 kg aldı; işlenmemişlerle aynı kadar verdi.',
  },
  {
    id: 'holt1995',
    atif: 'Holt ve ark. (1995), Eur J Clin Nutr',
    bulgu:
      'Aynı kalorideki 38 besinden en tok tutan haşlanmış patates, en az tok tutan kruvasandı. Küçük gruplarla yapıldı.',
  },
  {
    id: 'bertoia2015',
    atif: 'Bertoia ve ark. (2015), PLoS Medicine',
    bulgu:
      '133 bin kişilik uzun süreli takip: meyve ve nişastasız sebzeyi artıranlar daha az kilo aldı; mısır, bezelye ve patateste tersi görüldü. Gözlemdir, neden göstermez.',
  },
  {
    id: 'kim2016',
    atif: 'Kim ve ark. (2016), Am J Clin Nutr',
    bulgu:
      '21 deneyin birleşimi: günde bir porsiyon baklagil 6 haftada ortalama 0,34 kg kayıp sağladı; etki küçük.',
  },
  {
    id: 'nishi2021',
    atif: 'Nishi ve ark. (2021), Obesity Reviews',
    bulgu: 'Deneylerde kuruyemiş yemek vücut ağırlığını anlamlı biçimde artırmadı.',
  },
  {
    id: 'reynolds2019',
    atif: 'Reynolds ve ark. (2019), Lancet',
    bulgu: 'En düşük hastalık riski günde 25–29 g lif alanlarda görüldü.',
  },
  {
    id: 'nieman2012',
    atif: 'Nieman ve ark. (2012), PLoS ONE',
    bulgu:
      '14 bisikletçide 75 km boyunca muz, spor içeceğiyle aynı performansı verdi. Araştırmayı bir muz şirketi destekledi.',
  },
  {
    id: 'vanvliet2017',
    atif: 'van Vliet ve ark. (2017), Am J Clin Nutr',
    bulgu:
      'İdmandan sonra tam yumurta, aynı proteini veren yumurta beyazından daha çok kas yapımı uyardı. 10 kişi, kısa süreli ölçüm.',
  },
  {
    id: 'hevia2021',
    atif: 'Hevia-Larraín ve ark. (2021), Sports Medicine',
    bulgu:
      'Protein 1,6 g/kg’a eşitlenince 12 haftada vegan ve karışık beslenenler benzer kas ve kuvvet kazandı.',
  },
  {
    id: 'guest2021',
    atif: 'Guest ve ark. (2021), J Int Soc Sports Nutr',
    bulgu:
      'Kafein 3–6 mg/kg performansı artırıyor; en sık kullanılan zaman egzersizden 60 dakika önce.',
  },
  {
    id: 'gardiner2023',
    atif: 'Gardiner ve ark. (2023), Sleep Medicine Reviews',
    bulgu:
      '24 çalışmanın birleşimi: kafein toplam uykuyu yaklaşık 45 dakika kısaltıyor; bir fincan kahveyi yatmadan yaklaşık 9 saat önce kesmek öneriliyor.',
  },
];

export const BILGI_KONULARI: readonly BilgiKonusu[] = [
  {
    id: 'kas-buyutme',
    ad: 'Kas büyütmenin temelleri',
    ozet: 'Set sayısı, tükenişe yakınlık, ilerleme ve hafif hafta',
    kaynaklar: ['pelland2026', 'robinson2024', 'singer2024'],
    bolumler: [
      {
        baslik: 'Yap',
        maddeler: [
          'Her kası haftada en az 2 kez çalıştır; haftalık seti iki seansa bölmek her seansı daha verimli yapar.',
          'Kas başına haftada 10–20 doğrudan set iyi bir başlangıç aralığıdır. Yeni başlıyorsan alt uçtan başla.',
          'Çok eklemli hareketlerde yardımcı kaslar için seti yarım say: bench press triceps için yarım set sayılır.',
          'Setleri 0–3 tekrar kala bitir (RIR 0–3). Ağır squat ve deadliftte 1–3, makine ve tek eklemlilerde 0–1.',
          'Çift ilerleme kullan: bütün setlerde tekrar aralığının üstüne çıkınca ağırlığı en küçük adımla artır, aralığın altından yeniden başla.',
          'Ağır çok eklemlilerde setler arası 2–3 dk, tek eklemlilerde 60–90 sn dinlen.',
          '5–7 haftada bir ya da performans iki hafta üst üste düşünce bir hafta set sayısını yarıya indir.',
        ],
      },
      {
        baslik: 'Yapma',
        maddeler: [
          'Her seti tükenişe kadar zorlama; ağır çok eklemlilerde bu sakatlık riskini ve toparlanma süresini artırır, ek kazanç getirmez.',
          'Seti yarıda bırakacak kadar kısa dinlenme yapma; 60 saniyenin altı kas büyümesi için biraz daha zayıf.',
          'Programı her hafta değiştirme; ilerlemeyi ancak aynı hareketleri tekrarlayınca görebilirsin.',
        ],
      },
    ],
  },
  {
    id: 'hareket-secimi',
    ad: 'Hareket seçimi ve form',
    ozet: 'Derinlik, gerilmiş konum, tempo ve hangi hareket neden',
    kaynaklar: ['kubo2019', 'maeo2021', 'maeo2023', 'plotkin2023', 'wolf2023'],
    bolumler: [
      {
        baslik: 'Genel kurallar',
        maddeler: [
          'Hareketi tam genişlikte yap; özellikle kasın en gerildiği alt bölümü kısaltma.',
          'İnişi 2–3 sn kontrollü yap, çıkışı güçlü ama kontrollü yap. Altta seken hareket yükü tendona aktarır.',
          'Önce zayıf tarafla başla, güçlü taraf aynı tekrarı yapsın.',
          'Ağırlığı ancak form bozulmadan artır; son tekrar ilk tekrar gibi görünmeli.',
        ],
      },
      {
        baslik: 'Hangi hareket neden',
        maddeler: [
          'Squat: tam derinlik kalçayı ve iç bacağı yarım squattan çok daha fazla büyütür. Dizlerin ayak ucunu geçmesi doğaldır.',
          'Leg extension: squat ön bacağın rectus femoris başını büyütmez; bu baş için tek eklemli hareket gerekir.',
          'Leg curl: oturarak yapılanı tercih et; kalça bükülüyken arka bacak daha uzun boyda çalışır ve daha çok büyür.',
          'Hip thrust ve squat: kalçayı benzer büyütürler; squat ön ve iç bacağı da çalıştırır, ikisi birbirini tamamlar.',
          'Triceps: baş üstü uzatma, uzun başı gerilmiş konumda çalıştırdığı için pushdowndan daha etkilidir; ikisini birlikte kullan.',
          'Biceps: eğimli sehpada curl, kollar gövde gerisinde kaldığı için biceps uzun başını gerilmiş konumda yükler.',
          'Baldır: altta 1–2 sn dur; Aşil tendonunun yay gibi geri tepmesi azalır, iş kasa kalır.',
          'Romanian deadlift: kalçayı geriye iterek in, bel düz; arka bacakta gerilme hissedince dur.',
        ],
      },
    ],
  },
  {
    id: 'kardiyo',
    ad: 'Kardiyo ve ağırlık birlikte',
    ozet: 'Yürüyüş kası yemez; sıra ve süre önemli',
    kaynaklar: ['schumann2022'],
    bolumler: [
      {
        baslik: 'Yap',
        maddeler: [
          'Kardiyoyu ağırlıktan sonra ya da ayrı bir günde yap.',
          'Yağ yakımı için en düşük çakışmalı kardiyo yürüyüştür; eğimli yürüyüş ve günde 8.000+ adım iyi bir hedeftir.',
          'Konuşabildiğin ama şarkı söyleyemediğin tempo (bölge 2) uzun süre sürdürülebilir.',
        ],
      },
      {
        baslik: 'Yapma',
        maddeler: [
          'Bacak gününden hemen önce uzun koşu ya da ağır bisiklet yapma; bacak performansını düşürür.',
          'Kalori açığını yalnız kardiyoyla büyütme; açık büyüdükçe kas kaybı riski artar.',
        ],
      },
    ],
  },
  {
    id: 'rekompozisyon',
    ad: 'Yağ verip kas kazanmak',
    ozet: 'Kalori açığı ne kadar olmalı, nasıl takip edilir',
    kaynaklar: ['barakat2020', 'murphy2022', 'nedeltcheva2010'],
    bolumler: [
      {
        baslik: 'Kurallar',
        maddeler: [
          'Kalori açığı günde 300–500 kcal olsun. Daha büyük açık daha hızlı kilo verdirir ama kas kazancını durdurur.',
          'Hedef: haftada vücut ağırlığının %0,5–0,7’si kadar kayıp. 80 kg için haftada 0,4–0,55 kg.',
          'Proteini yüksek tut, ağırlık antrenmanında ilerlemeye devam et, 7,5 saatten az uyuma.',
          'Ağırlıklarını koruyabiliyor ya da artırabiliyorsan kas kaybetmiyorsun demektir.',
        ],
      },
      {
        baslik: 'Takip',
        maddeler: [
          'Her sabah tuvaletten sonra, aç tartıl; tek günü değil haftalık ortalamayı karşılaştır.',
          'Haftada bir bel çevresini göbek hizasından ölç.',
          'Haftalık ortalama hedeften hızlı düşüyorsa günde 150–200 kcal ekle; iki hafta hiç düşmüyorsa 150 kcal azalt.',
          'Vücut analizi cihazları (BIA) kası sudan tahmin eder; su içimine göre oynar. Hep aynı saatte, aç ve idmandan önce ölç; tek ölçüme değil gidişe bak.',
        ],
      },
    ],
  },
  {
    id: 'beslenme',
    ad: 'Protein, karbonhidrat ve yağ',
    ozet: 'Ne kadar, ne zaman ve neden',
    kaynaklar: ['morton2018', 'trommelen2023', 'henselmans2022', 'whittaker2021'],
    bolumler: [
      {
        baslik: 'Protein',
        maddeler: [
          'Günde kilogram başına 1,6–2,2 g. Kalori açığındayken üst uca yakın dur.',
          'Günlük toplam, öğün sayısından önemlidir. Bir öğünde 30 g’dan fazlası da kullanılır; 3–5 öğüne bölmek pratik olduğu için önerilir.',
          'Yatmadan önceki öğünde protein almak gece boyunca kas yapımını destekler.',
        ],
      },
      {
        baslik: 'Karbonhidrat',
        maddeler: [
          'Karbonhidratın ağırlık performansına etkisi çoğu durumda küçüktür; miktarı kalori hedefine göre ayarla.',
          'Karbonhidratın büyük kısmını idmandan önceki ve sonraki öğünlere koy; dinlenme günü azaltılabilir.',
        ],
      },
      {
        baslik: 'Yağ',
        maddeler: [
          'Yağı toplam kalorinin %20’sinin altına indirme; çok düşük yağlı beslenme testosteronu düşürebilir.',
          'Zeytinyağı, yağlı balık, ceviz ve avokado gibi kaynakları tercih et.',
        ],
      },
      {
        baslik: 'Su',
        maddeler: [
          'Günde kilogram başına yaklaşık 35 ml, idmanda ayrıca 0,5–1 L.',
          'İdrarın açık sarıysa yeterli içiyorsun. Az su içmek bazı tahlil sonuçlarını da yalancı yüksek gösterir.',
        ],
      },
    ],
  },
  {
    id: 'yag-yakimi',
    ad: 'Yağ yakmak için beslenme',
    ozet: 'Hangi besin, ne kadar, hangi öğünde',
    kaynaklar: [
      'gardner2018',
      'leidy2015',
      'westerterp2004',
      'hall2019',
      'holt1995',
      'bertoia2015',
      'kim2016',
      'nishi2021',
      'reynolds2019',
    ],
    bolumler: [
      {
        baslik: 'Asıl kural',
        maddeler: [
          'Yağı tek bir besin yakmaz; harcadığından az kalori almak yaktırır. Günde 300–500 kcal açık yeterli.',
          'Az yağlı ya da az karbonhidratlı beslenmek arasında belirgin fark yok; sürdürebildiğini seç.',
          'Önemli olan saat değil toplam: akşam yenen yemek kendiliğinden yağa dönüşmez.',
          'Greyfurt, sirke, yeşil çay ve acı biberin etkisi tartıda fark yaratacak kadar büyük değil.',
        ],
      },
      {
        baslik: 'Tabağı böyle kur',
        maddeler: [
          'Yarısı sebze, dörtte biri yağsız protein, dörtte biri tahıl ya da patates.',
          'Her ana öğünde 25–40 g protein: 120–150 g çiğ tavuk, hindi ya da balık.',
          'Proteinin sindirimi karbonhidrat ve yağdan daha çok enerji harcar, üstelik tok tutar.',
          'Günde en az 25 g lif: sebze, meyve, baklagil ve tam tahıl.',
        ],
      },
      {
        baslik: 'En işe yarayanlar',
        maddeler: [
          'Protein: tavuk ve hindi göğsü, beyaz balık, ton balığı, yumurta beyazı, lor, skyr.',
          'Karbonhidrat: haşlanmış patates, yulaf, bulgur, baklagil.',
          'Meyve: çilek ve orman meyveleri, elma, armut, portakal.',
          'Yağ: günde bir avuç kuruyemiş ve ölçülmüş zeytinyağı.',
        ],
      },
      {
        baslik: 'Önce bunları azalt',
        maddeler: [
          'Şekerli içecek ve meyve suyu: doyurmadan kalori verir.',
          'Cips, bisküvi, hamur işi ve paketli tatlı: fark etmeden fazla yenir.',
          'Göz kararı dökülen yağ, sos ve paketten yenen kuruyemiş.',
        ],
      },
    ],
  },
  {
    id: 'kas-kazanma',
    ad: 'Kas kazanmak için beslenme',
    ozet: 'Protein, karbonhidrat ve kalori nasıl ayarlanır',
    kaynaklar: ['morton2018', 'kerksick2017', 'king2022', 'hevia2021', 'vanvliet2017'],
    bolumler: [
      {
        baslik: 'Üç şart',
        maddeler: [
          'İlerleyen ağırlık antrenmanı: besin tek başına kas yapmaz.',
          'Günde kilogram başına 1,6–2,2 g protein. 75 kg için 120–165 g.',
          'Yeterli kalori ve 7–9 saat uyku.',
        ],
      },
      {
        baslik: '30 g protein veren miktarlar',
        maddeler: [
          'Tavuk göğsü: 135 g çiğ.',
          'Somon: 150 g çiğ. Ton balığı: 120 g süzülmüş.',
          'Yumurta: 5 adet; ya da 2 yumurta ve 165 g yumurta beyazı.',
          'Süzme yoğurt: 330 g. Lor: 215 g.',
          'Kuru mercimek: 125 g. Bu çok büyük bir porsiyon; yarısını ye, kalanını yoğurt ya da yumurtayla tamamla.',
        ],
      },
      {
        baslik: 'Karbonhidrat ve yağ',
        maddeler: [
          'Karbonhidrat uzun idmanda daha çok set ve tekrar yapmana yardım eder; özellikle aç geldiysen.',
          'Pirinç, makarna, patates, yulaf, ekmek ve muz idman öğünlerinin temel kaynaklarıdır.',
          'Yağı kalorinin %20’sinin altına düşürme.',
        ],
      },
      {
        baslik: 'Bitkisel besleniyorsan',
        maddeler: [
          'Toplam protein yeterliyse kas kazancı benzer olabiliyor.',
          'Baklagil, soya ve tahılı gün içinde birleştir. Hiç hayvansal yemiyorsan B12 takviyesi gerekir.',
        ],
      },
    ],
  },
  {
    id: 'kilo-alma',
    ad: 'Sağlıklı kilo almak',
    ozet: 'Yağlanmadan, yavaş ve düzenli',
    kaynaklar: ['helms2023', 'iraki2019', 'morton2018'],
    bolumler: [
      {
        baslik: 'Ne kadar fazla',
        maddeler: [
          'İhtiyacının yaklaşık %10 üstünden başla; çoğu kişi için günde 200–300 kcal.',
          'Haftada vücut ağırlığının %0,25–0,5’i kadar artış hedefle: 70 kg için 175–350 g.',
          'Daha hızlı almak en çok yağı artırır.',
          'Ağırlık çalışmadan alınan kilonun çoğu yağ olur.',
        ],
      },
      {
        baslik: 'İştahın azsa',
        maddeler: [
          'Öğün sayısını 4–5’e çıkar; birini içecek yap.',
          'İçecek örneği: 300 ml süt, 1 muz, 50 g yulaf, 20 g fıstık ezmesi. Yaklaşık 600 kcal ve 22 g protein.',
          'Yemeğe bir yemek kaşığı zeytinyağı eklemek yaklaşık 90–120 kcal demektir.',
          'Suyu yemekten hemen önce değil, öğün aralarında iç.',
        ],
      },
      {
        baslik: 'Kalorisi yoğun iyi seçimler',
        maddeler: [
          'Kuruyemiş ve ezmeleri, tahin, zeytinyağı, avokado.',
          'Pirinç, makarna, kuru meyve, hurma.',
          'Tam yağlı süt ve yoğurt, peynir, somon, tam yumurta.',
        ],
      },
      {
        baslik: 'Ne zaman hekime',
        maddeler: [
          'İstemeden kilo veriyorsan ya da düzenli yediğin hâlde alamıyorsan hekime görün.',
        ],
      },
    ],
  },
  {
    id: 'ogun-zamani',
    ad: 'Ne zaman ne yenir',
    ozet: 'İdmandan önce, sonra ve gece',
    kaynaklar: [
      'schoenfeld2013',
      'kerksick2017',
      'king2022',
      'trommelen2023',
      'nieman2012',
      'guest2021',
      'gardiner2023',
    ],
    bolumler: [
      {
        baslik: 'Önem sırası',
        maddeler: [
          'Önce günlük kalori ve protein, sonra öğünlere dağılım, en son saat.',
          'İdmandan sonraki ilk yarım saatte protein almak şart değil; öncesinde yediysen acele etme.',
        ],
      },
      {
        baslik: 'İdmandan 2–4 saat önce',
        maddeler: [
          'Protein ve karbonhidrat birlikte: tavuk ve pilav, yumurta ve ekmek, yoğurt ve yulaf.',
          'Yağı ve lifi az tut: kızartma, baklagil ve çok çiğ sebze mideyi rahatsız edebilir.',
        ],
      },
      {
        baslik: 'İdmandan 30–60 dakika önce',
        maddeler: [
          'Yalnız acıktıysan hafif karbonhidrat: muz, iki üç hurma ya da bir dilim ekmek ve bal.',
          'Kahve içeceksen bu saatte; akşam idmanında atla.',
        ],
      },
      {
        baslik: 'İdman sırasında',
        maddeler: [
          'Bir saate kadar su yeter. Daha uzun ve yoğunsa saatte 30–60 g karbonhidrat düşün.',
        ],
      },
      {
        baslik: 'İdmandan sonra',
        maddeler: [
          'İki saat içinde normal bir öğün: 25–40 g protein, yanında karbonhidrat ve sebze.',
          'Aynı gün ikinci idman yoksa karbonhidratı aceleyle yüklemek gerekmez.',
        ],
      },
      {
        baslik: 'Akşam idmanı ve gece',
        maddeler: [
          'Geç bitiyorsa hafif ve az yağlı ye: whey ve muz ya da yoğurt ve meyve.',
          'Reflün varsa yatmadan önceki 2–3 saatte büyük ve yağlı öğün yeme.',
          'Dinlenme günü proteini aynı tut; karbonhidratı biraz azaltabilirsin.',
        ],
      },
    ],
  },
  {
    id: 'uyku',
    ad: 'Uyku',
    ozet: 'Kas, yağ ve hormonlar için neden şart',
    kaynaklar: ['lamon2021', 'nedeltcheva2010'],
    bolumler: [
      {
        baslik: 'Neden önemli',
        maddeler: [
          'Tek gece uykusuzluk bile kas yapımını düşürür, stres hormonunu artırır, testosteronu düşürür.',
          'Kalori açığında az uyuyan, verdiği kilonun daha büyük kısmını kastan verir.',
        ],
      },
      {
        baslik: 'Yap',
        maddeler: [
          'Kalori açığındayken 7,5–8,5 saat hedefle.',
          'Her gün aynı saatte yat ve kalk; hafta sonu da.',
          'Son büyük öğünü yatmadan 2–3 saat önce bitir; kafeini öğleden sonra bırak.',
          'Yatak odası serin, karanlık ve sessiz olsun.',
        ],
      },
    ],
  },
  {
    id: 'nefes',
    ad: 'Diyafram ve nefes',
    ozet: 'Diyafram nasıl çalışır, ağırlıkta ve reflüde nefes',
    kaynaklar: ['hackett2013', 'eherer2012', 'illi2012', 'weitzberg2002'],
    bolumler: [
      {
        baslik: 'Diyafram nasıl çalışır',
        maddeler: [
          'Diyafram, göğüs ile karın boşluğunu ayıran kubbe şeklinde bir kastır. Nefes alırken kasılıp aşağı iner; akciğerler dolar, karın ve bel her yönden genişler.',
          'Nefes verirken gevşeyip yukarı çıkar.',
          'Yemek borusu mideye diyaframdaki bir açıklıktan geçer. Diyafram bu noktayı dışarıdan saran bir kas halkası gibi çalışır; bu yüzden diyafram nefesi mide ağzının kapanmasına yardım eder.',
          'Göğüsten, omuzları kaldırarak nefes almak diyaframı az kullanır; boyun ve omuz kaslarını yorar.',
        ],
      },
      {
        baslik: '360° diyafram nefesi',
        maddeler: [
          'Bir elini göğsüne, diğerini yan kaburgalarına koy.',
          'Burundan 4 sn al: göğüs ve omuz kalkmasın; karın, yanlar ve bel her yöne genişlesin.',
          'Dudakları büzüp 6 sn yavaşça ver; karın kendiliğinden içeri gelsin.',
          'Günde 2 kez 5 dk. Uygulamanın Nefes ekranında sayaçla yapabilirsin.',
        ],
      },
      {
        baslik: 'Ağırlık kaldırırken',
        maddeler: [
          'İnişten önce burundan nefesin yaklaşık %75’ini al ve karnı her yöne sertleştir.',
          'İnişte nefesi tut, gövde sabit kalsın; boğazı sıkıp yüzü kızartacak kadar ıkınma.',
          'Zorlanılan noktayı geçerken dudak arasından kontrollü "tıssss" diye ver.',
          'Nefesi tamamen tutmak (Valsalva) gövdeyi en iyi sabitler ama kan basıncını ve mideye binen basıncı da en çok artırır. Tansiyon, reflü ya da fıtık sorunun varsa ağır setlerde nefesi uzun tutma ve hekimine danış.',
        ],
      },
      {
        baslik: 'Reflüsü olanlar için',
        maddeler: [
          'Büyük öğünden sonra 2–3 saat ağır squat, deadlift, karın hareketi ve baş aşağı pozisyon yapma.',
          'Yatarak yapılan hareketler yerine dik ya da eğimli oturarak yapılanları seç.',
          'Düzenli diyafram nefesi çalışması reflü yakınmalarını azaltabilir.',
          'Nane, çikolata, kola, soğan, acı ve yağlı soslar sık tetikleyicilerdir.',
        ],
      },
      {
        baslik: 'Mırıldanma (humming)',
        maddeler: [
          'Ağız kapalı, burundan al; "hmmmm" diye mırıldanarak 6 sn ver.',
          'Mırıldanmak burundaki nitrik oksidi kat kat artırır; sakinleştirici bir nefes rutinidir.',
        ],
      },
    ],
  },
  {
    id: 'takviyeler',
    ad: 'Takviyeler',
    ozet: 'Kanıtı güçlü olanlar ve gereksizler',
    kaynaklar: ['ramezani2019', 'morton2018'],
    bolumler: [
      {
        baslik: 'Kanıtı güçlü',
        maddeler: [
          'Kreatin monohidrat: günde 3–5 g, saat fark etmez, her gün. Kreatinin tahlil değerini bir miktar yükseltebilir; tahlil öncesi hekimine söyle.',
          'Protein tozu: bir yiyecektir; günlük protein hedefini tamamlamak için kullanılır. Süt şikâyetin varsa izole whey laktozu çok azdır.',
          'Kafein: idmandan 30–60 dk önce; uykuyu bozmayacak saatte.',
        ],
      },
      {
        baslik: 'Eksiklik varsa',
        maddeler: [
          'D vitamini: tahlilde 30 ng/mL altındaysa hekiminin önerdiği dozda; 8–12 hafta sonra kontrol ettir.',
          'B12 ve demir: yalnız tahlilde eksiklik varsa. Gereksiz demir zararlı olabilir.',
          'Omega-3: haftada 1–2 kez yağlı balık yemiyorsan.',
        ],
      },
      {
        baslik: 'Gereksiz',
        maddeler: [
          'Glutamin: kas kütlesine ve performansa katkısı gösterilmedi.',
          'BCAA: günlük protein yeterliyse ek fayda yok.',
          '"Testosteron artırıcı" bitkisel karışımlar: sağlıklı erkekte anlamlı etkisi yok.',
        ],
      },
    ],
  },
  {
    id: 'tahlil-hazirlik',
    ad: 'Tahlil öncesi ve spor',
    ozet: 'Spor yapanın tahlili neden yanıltıcı çıkabilir',
    kaynaklar: [],
    bolumler: [
      {
        baslik: 'Tahlilden önce',
        maddeler: [
          '8–12 saat aç ol; su içebilirsin.',
          'Tahlilden önceki 48–72 saat ağır ya da alışılmamış idman yapma.',
          'Hormon tahlillerini (testosteron, kortizol) sabah 7–10 arası, iyi uyumuş olarak ver.',
          'Önceki gün bol su iç; az su içmek hemoglobin, hematokrit, total protein ve ürede yalancı yükseklik yapar.',
          'Kullandığın bütün ilaç ve takviyeleri hekimine ve laboratuvara söyle.',
        ],
      },
      {
        baslik: 'Spor yapanlarda sık yanılgılar',
        maddeler: [
          'AST, ALT ve CK ağır idmandan sonra kastan yükselir; karaciğer sorunu sanılabilir. GGT kastan etkilenmez, ayırmaya yarar.',
          'Kreatinin, kas kütlesi fazla olanlarda ve kreatin kullananlarda böbrek sağlamken de yüksek çıkabilir; şüphede sistatin C istenir.',
          'Ferritin iltihapta ve yoğun idmandan sonra yalancı yüksek çıkabilir.',
          'Uzun ve sert kalori açığı serbest T3’ü ve testosteronu düşürebilir.',
        ],
      },
      {
        baslik: 'Yılda bir baktırılması önerilenler',
        maddeler: [
          'Hemogram, açlık şekeri ve HbA1c, lipid profili, ALT/AST, kreatinin, TSH, B12, D vitamini, ferritin, CRP.',
          'Ağır antrenman yapıyorsan ayrıca: GGT, CK, testosteron ve SHBG, sistatin C (kreatin kullanıyorsan).',
          'Tahliller ekranı son bir yılda bakılmamış olanları gösterir.',
        ],
      },
      {
        baslik: 'Besin intolerans testleri',
        maddeler: [
          'Kandaki IgG’ye bakan "440 besin" türü testler çoğunlukla o besinle karşılaşmış olmayı gösterir; alerji dernekleri bu testleri intolerans teşhisi için önermez.',
          'Sonuca göre geniş besin grubu kesmeden önce hekime danış; şikâyetin varsa yemek günlüğü tutup tek tek dene.',
          'Süt şikâyetinde çoğu zaman sorun laktozdur; hidrojen nefes testiyle anlaşılır.',
        ],
      },
    ],
  },
];

export const bilgiKonusu = (id: string) => BILGI_KONULARI.find((k) => k.id === id);
export const kaynakBul = (id: string) => KAYNAKLAR.find((k) => k.id === id);
