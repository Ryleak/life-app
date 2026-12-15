/**
 * Besin rehberinin metinleri: besin türlerinin spordaki yeri ve bazı ürünlere özgü notlar.
 * Kişisel veri içermez; metinler kendi cümlelerimizdir.
 */

export const HEDEFLER = {
  yag: 'Yağ yakarken',
  kas: 'Kas kazanırken',
  kilo: 'Kilo alırken',
} as const;
export type Hedef = keyof typeof HEDEFLER;
export const PUANLAR = { cok: 'Çok uygun', olur: 'Ölçülü', az: 'Az ye' } as const;
export type Puan = keyof typeof PUANLAR;

interface Tur {
  ad: string;
  /** Bir porsiyon: gram ya da ml. Adetli ürün her zaman 1 adettir. */
  porsiyon: number;
  etki: string;
  zaman: readonly string[];
  hedef: Record<Hedef, readonly [Puan, string]>;
}

export const TURLER = {
  'yagsiz-protein': {
    ad: 'Yağsız et, tavuk ve balık',
    porsiyon: 150,
    etki: 'Kasın onarımı ve büyümesi için gereken amino asitleri verir. Karbonhidratı yok denecek kadar azdır; tek başına idman enerjisi sağlamaz.',
    zaman: [
      'Her ana öğünde: öğün başına 25–40 g protein hedefle.',
      'İdmandan 2–4 saat önceki ya da idmandan sonraki öğünde yanına karbonhidrat koy.',
    ],
    hedef: {
      yag: ['cok', 'Az kaloriyle çok protein verir ve tok tutar.'],
      kas: ['cok', 'Günlük protein hedefini doldurmanın en kolay yolu.'],
      kilo: ['cok', 'Protein için iyi ama kalorisi düşük; yanına pilav, makarna ve yağ ekle.'],
    },
  },
  'yagli-protein': {
    ad: 'Yağlı et ve balık',
    porsiyon: 150,
    etki: 'Proteini yüksektir ama kalorinin önemli kısmı yağdan gelir. Yağ midenin boşalmasını yavaşlatır.',
    zaman: [
      'İdmandan uzak öğünlerde rahat edersin.',
      'İdmandan hemen önce yeme; ağır hissettirebilir.',
    ],
    hedef: {
      yag: ['olur', 'Porsiyonu tart; yağsız olanı aynı proteini daha az kaloriyle verir.'],
      kas: ['cok', 'Protein kalitesi yüksek; yağını günün toplamına say.'],
      kilo: ['cok', 'Küçük hacimde hem protein hem kalori verir.'],
    },
  },
  sakatat: {
    ad: 'Sakatat',
    porsiyon: 100,
    etki: 'Protein kaynağıdır. Türüne göre demir, B12 ve A vitamini bakımından yoğundur.',
    zaman: ['Ana öğünde, haftada bir porsiyonu geçmeden. Spora özel bir saati yok.'],
    hedef: {
      yag: ['olur', 'Yağsız olanları uygundur; kızartma yerine ızgara ya da haşlama seç.'],
      kas: ['olur', 'Proteini işe yarar ama her günün kaynağı olmasın.'],
      kilo: ['olur', 'Çeşit olarak eklenebilir.'],
    },
  },
  'islenmis-et': {
    ad: 'İşlenmiş et ve hazır ürün',
    porsiyon: 50,
    etki: 'Protein verir ama tuzu, çoğunda yağı da yüksektir. Her gün yenen işlenmiş et bağırsak kanseri riskini artırır.',
    zaman: ['Arada bir. Spora göre ayarlanacak bir saati yok.'],
    hedef: {
      yag: ['az', 'Çoğunun kalorisi yoğun, tok tutması zayıf.'],
      kas: ['az', 'Aynı proteini taze et, yumurta ve baklagil daha iyi verir.'],
      kilo: ['az', 'Kaloriyi artırmanın daha sağlıklı yolları var.'],
    },
  },
  yumurta: {
    ad: 'Yumurta',
    porsiyon: 100,
    etki: 'Proteini kaliteli ve kolay sindirilir. Yağ ve vitaminlerin çoğu sarısındadır.',
    zaman: [
      'Kahvaltıda ya da idmandan sonraki öğünde.',
      'Tam yumurtayı idmandan önceki son bir saatte tercih etme; yağı mideyi yavaşlatır.',
    ],
    hedef: {
      yag: ['cok', 'Kaloriyi düşürmek için birkaç tam yumurtaya yumurta beyazı ekle.'],
      kas: ['cok', 'Her öğüne kolayca eklenen protein.'],
      kilo: ['cok', 'Peynir, ekmek ve zeytinyağıyla kalorisi kolay artar.'],
    },
  },
  sut: {
    ad: 'Süt ve yoğurt',
    porsiyon: 200,
    etki: 'Protein, kalsiyum ve sıvıyı birlikte verir. Süzme yoğurt ve skyr gibi koyu olanlarda protein daha yoğundur.',
    zaman: [
      'İdmandan sonra ya da ara öğünde.',
      'Yatmadan önce: sütün yavaş sindirilen proteini gece kas yapımını destekler.',
      'Laktoz dokunuyorsa laktozsuzunu seç, idmandan önce içme.',
    ],
    hedef: {
      yag: ['cok', 'Sade ve az yağlı olanı seç; meyveli ve şekerli olanlar tatlı sayılır.'],
      kas: ['cok', 'Kolay protein; meyve ve yulafla tam bir ara öğün olur.'],
      kilo: ['cok', 'Tam yağlısı, alması kolay kalori ve protein verir.'],
    },
  },
  'bitkisel-sut': {
    ad: 'Bitkisel süt',
    porsiyon: 200,
    etki: 'Proteini inek sütüne göre çok düşüktür; protein kaynağı sayma. Ambalajda kalsiyum eklenip eklenmediğine bak.',
    zaman: ['Süt yerine istediğin saatte; spora özel bir etkisi yok.'],
    hedef: {
      yag: ['olur', 'Şekersiz olanı seç.'],
      kas: ['olur', 'Proteini ayrıca al: whey, yumurta ya da baklagil ekle.'],
      kilo: ['olur', 'Kalorisi düşük; içeceğe fıstık ezmesi ve muz ekle.'],
    },
  },
  peynir: {
    ad: 'Peynir',
    porsiyon: 40,
    etki: 'Protein ve kalsiyum verir; tam yağlılarında kalorinin çoğu yağdandır. Tuzu yüksek olabilir.',
    zaman: ['Kahvaltıda ve ara öğünde.', 'İdmandan hemen önce değil: yağı sindirimi yavaşlatır.'],
    hedef: {
      yag: ['olur', 'Lor ve çökelek gibi az yağlıları rahat, tam yağlıları tartarak ye.'],
      kas: ['cok', 'Öğünün proteinini tamamlar.'],
      kilo: ['cok', 'Az hacimle kalori ekler.'],
    },
  },
  sporcu: {
    ad: 'Protein ürünleri',
    porsiyon: 30,
    etki: 'Yemekten alınamayan proteini tamamlar. Kendi başına kas yapmaz; günlük toplam yeterliyse ek faydası küçüktür.',
    zaman: [
      'İdmandan sonra ya da gün içinde proteinin eksik kaldığı öğünde.',
      'İdmandan hemen sonra içmek şart değil; günlük toplam daha önemli.',
    ],
    hedef: {
      yag: ['cok', 'Az kaloriyle protein verir. Barların şekerine ve kalorisine bak.'],
      kas: ['cok', 'Hedefe yemekle ulaşamadığın gün kullan.'],
      kilo: ['cok', 'Süt, yulaf, muz ve fıstık ezmesiyle içecek yap.'],
    },
  },
  tahil: {
    ad: 'Tahıl, ekmek ve makarna',
    porsiyon: 70,
    etki: 'Kasın yoğun çalışmada kullandığı glikojeni doldurur. Uzun ve çok setli idmanda işe yarar.',
    zaman: [
      'İdmandan 2–4 saat önceki ve idmandan sonraki öğünde.',
      'İdmana az kaldıysa tam tahıl yerine lifi az olanı seç; mide daha rahat eder.',
    ],
    hedef: {
      yag: ['olur', 'Yasak değil; pişirmeden önce tart. Tam tahıllı olanlar daha tok tutar.'],
      kas: ['cok', 'Setleri güçlü tamamlamak ve toparlanmak için ana enerji kaynağı.'],
      kilo: ['cok', 'Kaloriyi en kolay artıran grup; porsiyonu büyüt.'],
    },
  },
  hamur: {
    ad: 'Hamur işi ve hazır yemek',
    porsiyon: 100,
    etki: 'Çoğunda un ya da nişasta ile yağ bir arada olduğu için kalorisi yoğundur; lif ve proteini azdır.',
    zaman: ['Ara sıra. İdmandan önce ağır gelir.'],
    hedef: {
      yag: ['az', 'Az yiyerek doymak zor; günün kalorisini hızlı doldurur.'],
      kas: ['olur', 'Arada olur ama yanına protein ekle.'],
      kilo: ['olur', 'Kalori verir; her güne yayma.'],
    },
  },
  nisastali: {
    ad: 'Patates ve mısır',
    porsiyon: 250,
    etki: 'Karbonhidratla enerji, yanında potasyum ve lif verir. Pişirme şekli kaloriyi belirler.',
    zaman: [
      'İdmandan 2–4 saat önce ya da idmandan sonra, proteinle birlikte.',
      'Dinlenme günü porsiyonu küçültebilirsin.',
    ],
    hedef: {
      yag: ['cok', 'Haşlanmış ve fırında olanı tok tutar; kızartması tam tersi.'],
      kas: ['cok', 'İdman günlerinin iyi karbonhidratı.'],
      kilo: ['olur', 'Çok tok tuttuğu için püre yap, zeytinyağı ekle.'],
    },
  },
  baklagil: {
    ad: 'Baklagil',
    porsiyon: 60,
    etki: 'Aynı anda bitkisel protein, karbonhidrat ve bol lif verir.',
    zaman: [
      'İdmandan uzak ana öğünde.',
      'İdmandan önceki 3 saatte yeme: lifi gaz ve şişkinlik yapabilir.',
    ],
    hedef: {
      yag: ['cok', 'Lif ve protein birlikte tok tutar.'],
      kas: ['cok', 'Gün içinde tahılla birlikte yenince amino asitleri birbirini tamamlar.'],
      kilo: ['olur', 'Besleyici ama doyurucu; pilav ve zeytinyağıyla birlikte ye.'],
    },
  },
  sebze: {
    ad: 'Sebze',
    porsiyon: 200,
    etki: 'Enerjisi çok düşüktür; lif, vitamin, mineral ve su sağlar. Performansa doğrudan değil, genel sağlık ve tokluk üzerinden katkı verir.',
    zaman: [
      'Her ana öğünde tabağın yarısı.',
      'İdmandan önceki bir iki saatte çok lifli çiğ sebzeyi azalt.',
    ],
    hedef: {
      yag: ['cok', 'Az kaloriyle tabağı doldurur.'],
      kas: ['cok', 'Vitamin ve lif için her gün; kaloriyi başka yerden al.'],
      kilo: ['olur', 'Eksik etme ama mideyi doldurup asıl yemeği azaltmasın.'],
    },
  },
  aromatik: {
    ad: 'Baharat, sos ve tat verici',
    porsiyon: 5,
    etki: 'Küçük miktarda kullanıldığı için makro katkısı azdır. Yağ yaktırdığı söylenen baharatların etkisi kiloyu değiştirecek kadar büyük değildir.',
    zaman: [
      'Yemeğe tat vermek için istediğin zaman.',
      'Reflün varsa acı ve ekşi olanları akşam azalt.',
    ],
    hedef: {
      yag: ['olur', 'Baharat serbest; yağlı ve şekerli sosları kaşıkla ölç.'],
      kas: ['olur', 'Aynı yemeği farklı tatlarla yedirir, düzeni korumayı kolaylaştırır.'],
      kilo: ['olur', 'Yemeği lezzetli kılıp porsiyonu bitirmene yardım eder.'],
    },
  },
  meyve: {
    ad: 'Meyve',
    porsiyon: 150,
    etki: 'Kolay karbonhidrat, su, lif ve vitamin verir. Bütün meyvenin şekeri, miktarı abartılmadıkça yağlanma sebebi değildir.',
    zaman: [
      'İdmandan 30–60 dakika önce hafif enerji için.',
      'İdmandan sonra proteinle birlikte ya da gün içinde ara öğün olarak.',
    ],
    hedef: {
      yag: ['cok', 'Tatlı yerine ye; suyunu içmek yerine bütün hâlini seç.'],
      kas: ['cok', 'İdman çevresinde pratik karbonhidrat.'],
      kilo: ['olur', 'Yoğurt, yulaf ve kuruyemişle birleştir.'],
    },
  },
  'kuru-meyve': {
    ad: 'Kuru meyve',
    porsiyon: 30,
    etki: 'Suyu gittiği için şekeri ve kalorisi yoğundur; hızlı enerji verir.',
    zaman: ['İdmandan 30–60 dakika önce küçük bir avuç.', 'Uzun yürüyüş ve koşuda yanında taşı.'],
    hedef: {
      yag: ['olur', 'Küçük porsiyonu bile kalorili; tartarak ye.'],
      kas: ['olur', 'İdmandan önce pratik.'],
      kilo: ['cok', 'Az hacimle çok kalori verir.'],
    },
  },
  kuruyemis: {
    ad: 'Kuruyemiş ve tohum',
    porsiyon: 30,
    etki: 'Ağırlıkla yağ, yanında biraz protein ve lif verir. Protein kaynağı değil, yağ kaynağı say.',
    zaman: [
      'Ara öğünde ya da yemeğin üstünde.',
      'İdmandan hemen önce değil: yağı ve lifi yavaş sindirilir.',
    ],
    hedef: {
      yag: ['olur', 'Günde bir avuç (30 g) yeter; paketten yemek ölçüyü kaçırtır.'],
      kas: ['cok', 'Günlük yağ ihtiyacını sağlıklı biçimde karşılar.'],
      kilo: ['cok', 'Az hacimde en çok kaloriyi veren gruplardan.'],
    },
  },
  yag: {
    ad: 'Yağ ve yağlı besin',
    porsiyon: 10,
    etki: 'Hormon yapımı ve bazı vitaminlerin emilimi için gerekir. İdman sırasında hızlı enerji vermez.',
    zaman: ['İdmandan uzak öğünlerde.', 'İdmandan önceki öğünde az kullan; sindirimi yavaşlatır.'],
    hedef: {
      yag: ['olur', 'Sıfırlama ama ölç: bir yemek kaşığı sıvı yağ yaklaşık 90–120 kcal.'],
      kas: ['olur', 'Günlük kalorinin en az %20’si yağdan gelsin.'],
      kilo: ['cok', 'Yemeğe eklenen bir kaşık, doyurmadan kalori artırır.'],
    },
  },
  tatli: {
    ad: 'Şeker ve tatlı',
    porsiyon: 30,
    etki: 'Çoğu hızlı karbonhidrattır, bir kısmı yağlıdır. Uzun idman dışında besin katkısı azdır.',
    zaman: ['Yiyeceksen idmana yakın ya da yemeğin ardından küçük porsiyon.'],
    hedef: {
      yag: ['az', 'Tok tutmaz, kalori açığını kolayca kapatır.'],
      kas: ['olur', 'Kalorinin küçük bir kısmı olarak kalsın.'],
      kilo: ['olur', 'Kalori verir ama ana kaynak yapma.'],
    },
  },
  atistirmalik: {
    ad: 'Paketli atıştırmalık',
    porsiyon: 30,
    etki: 'Çoğu nişasta, yağ ve tuz ağırlıklıdır. Çok işlenmiş besinler fark etmeden fazla yemeye yol açabiliyor.',
    zaman: ['Arada, porsiyonu kâseye koyarak.'],
    hedef: {
      yag: ['az', 'Doymadan çok kalori alınır.'],
      kas: ['az', 'Protein katkısı düşük.'],
      kilo: ['olur', 'Kuruyemiş ve kuru meyve daha iyi seçim.'],
    },
  },
  icecek: {
    ad: 'Kalorisiz içecek',
    porsiyon: 250,
    etki: 'Sıvı ihtiyacını karşılar. Susuz kalmak gücü ve dayanıklılığı düşürür.',
    zaman: ['Gün boyu. İdmandan önceki iki saatte 400–500 ml, idman boyunca küçük yudumlar.'],
    hedef: {
      yag: ['cok', 'Şekerli içeceğin yerine geçince günlük kalori belirgin düşer.'],
      kas: ['cok', 'İdmana susuz girme.'],
      kilo: ['olur', 'Yemekten hemen önce çok içip iştahını kapatma.'],
    },
  },
  kafein: {
    ad: 'Kafeinli içecek',
    porsiyon: 200,
    etki: 'Kafein kuvvet ve dayanıklılığı bir miktar artırabilir. Çalışmalardaki etkili miktar kilogram başına 3–6 mg.',
    zaman: [
      'İdmandan yaklaşık 60 dakika önce.',
      'Akşam çalışıyorsan içme: yatmadan önceki 9 saatte içilen bir fincan kahve bile uykuyu kısaltabilir.',
    ],
    hedef: {
      yag: ['olur', 'Sade içilirse kalorisiz; yağ yakımına etkisi küçüktür.'],
      kas: ['olur', 'İdmanı güçlendirebilir ama uykundan çalıyorsa değmez.'],
      kilo: ['olur', 'Bazı kişilerde iştahı azaltır; yemekten önce içme.'],
    },
  },
  'sekerli-icecek': {
    ad: 'Kalorili içecek',
    porsiyon: 250,
    etki: 'Hızlı karbonhidrat verir. Bir saati geçen yoğun idmanda yararlı olabilir; kısa ağırlık idmanında gerekmez.',
    zaman: ['Yalnız uzun ve yoğun idman sırasında.', 'Susuzluğu gidermek için su iç.'],
    hedef: {
      yag: ['az', 'Sıvı kalori doyurmaz; ilk azaltılacak şey budur.'],
      kas: ['az', 'Meyvenin kendisi daha iyi seçim.'],
      kilo: ['olur', 'Süt ve meyveyle yapılan içecek daha besleyici.'],
    },
  },
} as const satisfies Record<string, Tur>;
export type TurKimligi = keyof typeof TURLER;

/** Yalnız o ürüne özgü bilgi; türün genel açıklamasına eklenir. */
export const URUN_NOTLARI: Record<string, readonly string[]> = {
  muz: [
    'Uzun bisiklet sürüşünde spor içeceği kadar iş gördü.',
    'İdmandan 30–60 dakika önce bir tane; sonrasında yoğurt ya da whey ile iyi gider.',
    'Olgunlaştıkça nişastası şekere döner; daha tatlı ve daha kolay sindirilir olur.',
  ],
  'tavuk-gogsu': [
    'Pişince su kaybeder: 150 g çiğ göğüs yaklaşık 110 g pişmiş eder.',
    'Derisiz, ızgara ya da fırında pişir; kızartmak kaloriyi belirgin artırır.',
  ],
  'hindi-gogsu': ['Tavuk göğsüyle birebir değiştirilebilir.'],
  yumurta: [
    'İdmandan sonra tam yumurta, aynı proteini veren yumurta beyazından daha çok kas yapımı uyardı; çalışma 10 kişilikti.',
    'Kolesterolün yüksekse ya da diyabetin varsa günlük sayıyı hekimine sor.',
  ],
  'yumurta-beyazi': [
    'Neredeyse saf protein. Pişirerek ye; çiği mikrop riski taşır ve daha kötü sindirilir.',
  ],
  somon: [
    'Omega-3 kaynağıdır; haftada iki balık öğününden biri olsun.',
    'Omega-3’ün kas kütlesini artırdığı kesin değil; yeme sebebin kalp sağlığı ve protein olsun.',
  ],
  sardalya: ['Küçük yağlı balık: omega-3 verir, cıvası büyük balıklara göre düşüktür.'],
  hamsi: ['Omega-3 ve protein kaynağı; tava yerine fırında pişir.'],
  uskumru: ['Omega-3 bakımından zengin yağlı balıktır.'],
  'ton-baligi': [
    'Suda konserve olanı az yağlı protein verir; yağda olanın yağını süz.',
    'Cıva nedeniyle her gün yerine haftada birkaç porsiyonla sınırla; hamilelikte hekime sor.',
  ],
  kiyma: ['Yağ oranı kasaba göre çok değişir. Az yağlı isteyip kalorisini düşürebilirsin.'],
  'dana-cigeri': ['A vitamini çok yoğundur; haftada bir porsiyonu geçme, hamilelikte yeme.'],
  'kuzu-cigeri': ['A vitamini çok yoğundur; haftada bir porsiyonu geçme, hamilelikte yeme.'],
  'tavuk-cigeri': ['A vitamini yoğundur; haftada bir porsiyonu geçme, hamilelikte yeme.'],
  patates: [
    'Aynı kalorideki 38 besin içinde en çok tok tutan haşlanmış patates çıktı.',
    'Kızartınca yağ çeker ve kolay fazla yenir.',
  ],
  'tatli-patates': [
    'Patatese yakın enerji verir; turuncu olanı beta karoten bakımından zengindir.',
  ],
  yulaf: [
    'İdmandan 2–3 saat önce süt ve meyveyle iyi bir öğündür.',
    'İçindeki beta-glukan lifi kolesterolü düşürmeye yardım eder.',
  ],
  pirinc: [
    'Lifi az olduğu için idmana yakın öğünde mideyi yormaz.',
    '70 g kuru pirinç pişince yaklaşık 200 g olur.',
  ],
  bulgur: ['Lifi ve proteini pirinçten belirgin fazladır; günlük pilav için iyi seçim.'],
  karabugday: ['Adına rağmen buğday değildir, glüten içermez. Lifi pirinçten yüksektir.'],
  makarna: ['Pişince ağırlığı iki kattan fazla artar; pişirmeden önce tart.'],
  'kirmizi-mercimek': ['Çabuk pişer. Üzerine limon sıkmak demirinin emilimini artırır.'],
  nohut: ['Islatma suyunu dökmek gazı azaltmaya yardım eder.'],
  edamame: ['Soya, bitkisel proteinler içinde amino asitleri en dengeli olanlardandır.'],
  elma: [
    'Uzun süreli takipte elma ve armudu artıranlar daha az kilo aldı; bu bir ilişki, kesin neden değil.',
  ],
  armut: [
    'Lifi yüksek. Uzun süreli takipte elma ve armudu artıranlar daha az kilo aldı; kesin neden değil.',
  ],
  cilek: ['Kalorisi en düşük meyvelerden; yoğurtla tatlı yerine geçer.'],
  'yaban-mersini': [
    'Uzun süreli takipte orman meyvesini artıranlar daha az kilo aldı; kesin neden değil.',
  ],
  greyfurt: [
    'Yağ yaktığı doğru değil.',
    'Bazı tansiyon, kolesterol ve başka ilaçların kandaki düzeyini değiştirir; ilaç kullanıyorsan eczacına sor.',
  ],
  karpuz: ['Çoğu sudur; sıcak havada sıvı almaya yardım eder.'],
  hurma: ['İki üç tanesi hızlı enerji verir; idmandan önce pratik.'],
  pancar: [
    'Nitrat içerir. Yorgunken yapılan tekrar sayısına küçük bir katkısı olabilir; çalışmalarda 2–3 saat önce alındı.',
    'İdrarı kızartması zararsızdır. Oksalatı yüksektir; böbrek taşı geçirdiysen sınırla.',
  ],
  ispanak: [
    'Folat ve nitrat içerir. Oksalatı yüksektir; böbrek taşı geçirdiysen sınırla.',
    'Kan sulandırıcı kullanıyorsan yediğin miktarı günden güne değiştirme.',
  ],
  brokoli: ['Az kaloriyle lif ve C vitamini verir. Buharda 4–5 dakika yeter.'],
  avokado: ['Yağ kaynağı say: yarım tanesi (75 g) yaklaşık 15 g yağ içerir.'],
  zeytinyagi: ['Yemeklik ana yağ olarak iyi seçim; çoğu doymamış yağdır.'],
  ceviz: ['Bitkisel omega-3 içerir ama balıktaki türün yerini tam tutmaz.'],
  'fistik-ezmesi': ['Yalnız fıstık içerenini al. Bir yemek kaşığı 100 kaloriye yakındır.'],
  'bitter-cikolata': ['Bir iki kare yeter; reflüyü artırabilir, akşam uykuyu etkileyebilir.'],
  bal: ['Şekere belirgin bir üstünlüğü yok. Bir yaşından küçük bebeğe verilmez.'],
  whey: [
    'Markadan markaya değişir; ambalajındaki değeri Diyet ekranından yazabilirsin.',
    'Laktoz dokunuyorsa izole olanı seç.',
  ],
  'suzme-yogurt': [
    'Suyu süzüldüğü için proteini yoğurdun iki katını geçer. Yatmadan önce iyi seçim.',
  ],
  lor: ['Az yağlı protein; ara öğüne uygun.'],
  kahve: [
    'Bir fincanda yaklaşık 80–100 mg kafein var; 75 kg biri için 3 mg/kg, iki fincandan biraz fazladır.',
  ],
  'yesil-cay': ['Yağ yakımına etkisi tartıda görülmeyecek kadar küçüktür.'],
  su: ['Günde kilogram başına yaklaşık 35 ml iyi bir başlangıçtır; idmanda ekle.'],
  'enerji-icecegi': ['Şeker ve kafein birlikte gelir. Akşam uykuyu bozar; çarpıntın varsa içme.'],
  'elma-sirkesi': [
    'Kilo verdirdiğine dair kanıt zayıf. Sulandırmadan içme; dişe ve yemek borusuna zarar verebilir.',
  ],
};
