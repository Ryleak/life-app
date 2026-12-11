import type { Alet } from './tarif';

interface Pisen {
  ad: string;
  ogun: string;
  porsiyon: number;
  alet?: Alet | undefined;
  malzemeler: { urun: string | null }[];
  adimlar: string[];
}

/** Bundan çok adımlı tarif hazırlığı ve pişme ölçüsünü kendisi anlatır. */
const KISA = 4;
const KUMES = /^(tavuk|hindi-gogsu|butun-tavuk)/;
const BALIK = /^(mezgit|somon|levrek|cipura|hamsi)$/;
const KIYMA = /kiyma$/;
const SEBZE =
  /^(domates|biber|kapya-biber|dolmalik-biber|kabak|brokoli|karnabahar|lahana|kirmizi-lahana|havuc|patates|tatli-patates|patlican|taze-fasulye|pirasa|ispanak|yesillik|marul|roka|salatalik|kuskonmaz)$/;
const TAHIL = /^(pirinc|siyah-pirinc|bulgur|karabugday|kinoa|kirmizi-mercimek|yesil-mercimek)$/;
const MAKARNA = /makarna$|^eriste$/;

const bakan = (t: Pisen) => {
  const metin = [t.ad, ...t.adimlar].join(' ').toLocaleLowerCase('tr');
  return {
    metin,
    var_: (d: RegExp) => t.malzemeler.some((m) => m.urun !== null && d.test(m.urun)),
    airfryer: t.alet === 'airfryer' || metin.includes('airfryer'),
    firin: t.alet === 'firin' || metin.includes('fırın') || /tepsi/.test(metin),
  };
};

/** Kısa yazılmış tarifte pişirmeden önce yapılacaklar. */
export function hazirlik(t: Pisen): string[] {
  if (t.adimlar.length > KISA) return [];
  const { metin, var_, airfryer, firin } = bakan(t);
  const l: string[] = [];
  if (var_(KUMES))
    l.push(
      'Eti kâğıt havluyla kurula; ıslak et kızarmaz. Değdiği tahta ve bıçağı sıcak, köpüklü suyla yıka.',
    );
  if (var_(BALIK)) l.push('Balık donmuşsa dolapta çözdür, iki yüzünü kâğıt havluyla kurula.');
  if (var_(/^karides$/)) l.push('Karidesi çözdür, süz, iyice kurula.');
  if (var_(SEBZE)) l.push('Sebzeleri yıka ve süz; eş boyda doğra ki aynı anda pişsin.');
  if (var_(TAHIL)) l.push('Tahılı ya da bakliyatı suyu berraklaşana kadar yıka.');
  if (var_(MAKARNA))
    l.push('Makarnayı haşlayacaksan 100 gramına 1 litre su kaynat, tuzu kaynayınca at.');
  if (airfryer) l.push("Airfryer'ı yazan derecede 3 dakika boş çalıştırıp ısıt.");
  else if (firin && /derece|fırınla/.test(metin))
    l.push('Fırını 10 dakika önceden, yazan dereceye ısıt. Tepsiye pişirme kâğıdı ser.');
  else if (metin.includes('tava')) l.push('Tavayı malzemeyi koymadan önce 2 dakika ısıt.');
  return l;
}

/** Pişip pişmediğini anlamak ve saklamak için kısa bilgiler. */
export function pufNoktalari(t: Pisen): string[] {
  if (t.adimlar.length > KISA) return [];
  const { metin, var_, airfryer, firin } = bakan(t);
  const l: string[] = [];
  if (var_(KUMES))
    l.push(
      'Tavuk ya da hindi: en kalın yerini kes, içi bembeyaz ve suyu berrak olmalı. Termometreyle 74 derece.',
    );
  if (var_(KIYMA)) l.push('Kıyma: içinde pembelik kalmamalı.');
  if (var_(BALIK)) l.push('Balık: çatalla yaprak yaprak ayrılıyorsa hazırdır; fazlası kurutur.');
  if (var_(/^karides$/)) l.push('Karides: pembe ve mat olunca hemen al.');
  if (airfryer)
    l.push('Sepete tek sıra diz, üst üste gelmesin; yarısında bir kez salla ya da çevir.');
  else if (firin) l.push('Orta rafta pişir; her fırın farklıdır, son 5 dakikada bak.');
  if (t.ogun === 'corba') l.push('Çorba koyulaştıysa sıcak suyla aç; soğuk su tadını bozar.');
  if (t.ogun === 'salata' && !metin.includes('derece'))
    l.push('Sosunu yemeden hemen önce koy; bekleyen salata sulanır.');
  if (var_(/^kabartma-tozu$/)) l.push('Ortasına batırdığın kürdan kuru çıkıyorsa pişmiştir.');
  if (t.porsiyon > 1 && (t.ogun === 'ana' || t.ogun === 'corba'))
    l.push('Kalanını soğuyunca, en geç 2 saat içinde dolaba koy; 2 gün içinde ye.');
  return l;
}
