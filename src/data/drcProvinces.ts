import type {Province} from '../types/tumaini';

export interface ProvinceInfo {
  name: Province;
  capital: string;
  /** Official territories in the province (145 across the 25 provinces; Kinshasa uses 24 urban communes). */
  territories: string[];
  /** Combined searchable list of urban communes/cities and all official territories. */
  communes: string[];
  mapPos: {x: number; y: number};
}

export const DRC_PROVINCES: ProvinceInfo[] = [
  {
    name: 'Kinshasa',
    capital: 'Kinshasa',
    territories: [],
    communes: [
      'Gombe',
      'Limete',
      'Ngaliema',
      'Bandalungwa',
      'Kalamu',
      'Matete',
      'Masina',
      'Lemba',
      'Barumbu',
      'Bumbu',
      'Kasa-Vubu',
      'Kimbanseke',
      'Kinshasa',
      'Kintambo',
      'Kisenso',
      'Lingwala',
      'Makala',
      'Maluku',
      'Mont-Ngafula',
      'Ndjili',
      'Ngaba',
      'Ngiri-Ngiri',
      'Nsele',
      'Selembao',
    ],
    mapPos: {x: 88, y: 146},
  },
  {
    name: 'Kongo-Central',
    capital: 'Matadi',
    territories: [
      'Kasangulu',
      'Kimvula',
      'Lukula',
      'Luozi',
      'Madimba',
      'Mbanza-Ngungu',
      'Moanda',
      'Seke-Banza',
      'Songololo',
      'Tshela',
    ],
    communes: [
      'Matadi',
      'Boma',
      'Muanda',
      'Kisantu',
      'Kasangulu',
      'Kimvula',
      'Lukula',
      'Luozi',
      'Madimba',
      'Mbanza-Ngungu',
      'Moanda',
      'Seke-Banza',
      'Songololo',
      'Tshela',
    ],
    mapPos: {x: 54, y: 162},
  },
  {
    name: 'Kwango',
    capital: 'Kenge',
    territories: ['Feshi', 'Kahemba', 'Kasongo-Lunda', 'Kenge', 'Popokabaka'],
    communes: ['Kenge', 'Feshi', 'Kahemba', 'Kasongo-Lunda', 'Popokabaka'],
    mapPos: {x: 112, y: 168},
  },
  {
    name: 'Kwilu',
    capital: 'Bandundu',
    territories: ['Bagata', 'Bulungu', 'Gungu', 'Idiofa', 'Masi-Manimba'],
    communes: ['Bandundu', 'Kikwit', 'Bagata', 'Bulungu', 'Gungu', 'Idiofa', 'Masi-Manimba'],
    mapPos: {x: 126, y: 146},
  },
  {
    name: 'Mai-Ndombe',
    capital: 'Inongo',
    territories: ['Bolobo', 'Inongo', 'Kiri', 'Kutu', 'Kwamouth', 'Mushie', 'Oshwe', 'Yumbi'],
    communes: ['Inongo', 'Nioki', 'Bolobo', 'Kiri', 'Kutu', 'Kwamouth', 'Mushie', 'Oshwe', 'Yumbi'],
    mapPos: {x: 124, y: 112},
  },
  {
    name: 'Équateur',
    capital: 'Mbandaka',
    territories: ['Basankusu', 'Bikoro', 'Bolomba', 'Bomongo', 'Ingende', 'Lukolela', 'Makanza'],
    communes: ['Mbandaka', 'Basankusu', 'Bikoro', 'Bolomba', 'Bomongo', 'Ingende', 'Lukolela', 'Makanza'],
    mapPos: {x: 132, y: 74},
  },
  {
    name: 'Sud-Ubangi',
    capital: 'Gemena',
    territories: ['Budjala', 'Gemena', 'Kungu', 'Libenge'],
    communes: ['Gemena', 'Zongo', 'Budjala', 'Kungu', 'Libenge'],
    mapPos: {x: 146, y: 40},
  },
  {
    name: 'Nord-Ubangi',
    capital: 'Gbadolite',
    territories: ['Bosobolo', 'Businga', 'Mobayi-Mbongo', 'Yakoma'],
    communes: ['Gbadolite', 'Bosobolo', 'Businga', 'Mobayi-Mbongo', 'Yakoma'],
    mapPos: {x: 178, y: 30},
  },
  {
    name: 'Mongala',
    capital: 'Lisala',
    territories: ['Bongandanga', 'Bumba', 'Lisala'],
    communes: ['Lisala', 'Bongandanga', 'Bumba'],
    mapPos: {x: 184, y: 54},
  },
  {
    name: 'Tshuapa',
    capital: 'Boende',
    territories: ['Befale', 'Boende', 'Bokungu', 'Djolu', 'Ikela', 'Monkoto'],
    communes: ['Boende', 'Befale', 'Bokungu', 'Djolu', 'Ikela', 'Monkoto'],
    mapPos: {x: 182, y: 92},
  },
  {
    name: 'Bas-Uele',
    capital: 'Buta',
    territories: ['Aketi', 'Ango', 'Bambesa', 'Bondo', 'Buta', 'Poko'],
    communes: ['Buta', 'Aketi', 'Ango', 'Bambesa', 'Bondo', 'Poko'],
    mapPos: {x: 222, y: 36},
  },
  {
    name: 'Haut-Uele',
    capital: 'Isiro',
    territories: ['Dungu', 'Faradje', 'Niangara', 'Rungu', 'Wamba', 'Watsa'],
    communes: ['Isiro', 'Dungu', 'Faradje', 'Niangara', 'Rungu', 'Wamba', 'Watsa'],
    mapPos: {x: 264, y: 38},
  },
  {
    name: 'Ituri',
    capital: 'Bunia',
    territories: ['Aru', 'Djugu', 'Irumu', 'Mahagi', 'Mambasa'],
    communes: ['Bunia', 'Aru', 'Djugu', 'Irumu', 'Mahagi', 'Mambasa'],
    mapPos: {x: 288, y: 66},
  },
  {
    name: 'Tshopo',
    capital: 'Kisangani',
    territories: ['Bafwasende', 'Banalia', 'Basoko', 'Isangi', 'Opala', 'Ubundu', 'Yahuma'],
    communes: [
      'Makiso',
      'Mangobo',
      'Kabondo',
      'Tshopo',
      'Lubunga',
      'Bafwasende',
      'Banalia',
      'Basoko',
      'Isangi',
      'Opala',
      'Ubundu',
      'Yahuma',
    ],
    mapPos: {x: 228, y: 74},
  },
  {
    name: 'Nord-Kivu',
    capital: 'Goma',
    territories: ['Beni', 'Lubero', 'Masisi', 'Nyiragongo', 'Rutshuru', 'Walikale'],
    communes: ['Goma', 'Karisimbi', 'Butembo', 'Beni', 'Lubero', 'Masisi', 'Nyiragongo', 'Rutshuru', 'Walikale'],
    mapPos: {x: 284, y: 102},
  },
  {
    name: 'Sud-Kivu',
    capital: 'Bukavu',
    territories: ['Fizi', 'Idjwi', 'Kabare', 'Kalehe', 'Mwenga', 'Shabunda', 'Uvira', 'Walungu'],
    communes: ['Ibanda', 'Kadutu', 'Bagira', 'Baraka', 'Fizi', 'Idjwi', 'Kabare', 'Kalehe', 'Mwenga', 'Shabunda', 'Uvira', 'Walungu'],
    mapPos: {x: 278, y: 132},
  },
  {
    name: 'Maniema',
    capital: 'Kindu',
    territories: ['Kabambare', 'Kailo', 'Kasongo', 'Kibombo', 'Lubutu', 'Pangi', 'Punia'],
    communes: ['Kindu', 'Kalima', 'Kabambare', 'Kailo', 'Kasongo', 'Kibombo', 'Lubutu', 'Pangi', 'Punia'],
    mapPos: {x: 238, y: 124},
  },
  {
    name: 'Sankuru',
    capital: 'Lusambo',
    territories: ['Katako-Kombe', 'Kole', 'Lodja', 'Lomela', 'Lubefu', 'Lusambo'],
    communes: ['Lusambo', 'Katako-Kombe', 'Kole', 'Lodja', 'Lomela', 'Lubefu'],
    mapPos: {x: 192, y: 128},
  },
  {
    name: 'Kasaï',
    capital: 'Tshikapa',
    territories: ['Dekese', 'Ilebo', 'Luebo', 'Mweka', 'Tshikapa'],
    communes: ['Tshikapa', 'Dekese', 'Ilebo', 'Luebo', 'Mweka'],
    mapPos: {x: 158, y: 152},
  },
  {
    name: 'Kasaï-Central',
    capital: 'Kananga',
    territories: ['Demba', 'Dibaya', 'Dimbelenge', 'Kazumba', 'Luiza'],
    communes: ['Kananga', 'Katoka', 'Ndesha', 'Lukonga', 'Nganza', 'Demba', 'Dibaya', 'Dimbelenge', 'Kazumba', 'Luiza'],
    mapPos: {x: 184, y: 162},
  },
  {
    name: 'Kasaï-Oriental',
    capital: 'Mbuji-Mayi',
    territories: ['Kabeya-Kamwanga', 'Katanda', 'Lupatapata', 'Miabi', 'Tshilenge'],
    communes: [
      'Diulu',
      'Bipemba',
      'Dibindi',
      'Kanshi',
      'Muya',
      'Kabeya-Kamwanga',
      'Katanda',
      'Lupatapata',
      'Miabi',
      'Tshilenge',
    ],
    mapPos: {x: 204, y: 158},
  },
  {
    name: 'Lomami',
    capital: 'Kabinda',
    territories: ['Kabinda', 'Kamiji', 'Lubao', 'Luilu', 'Ngandajika'],
    communes: ['Kabinda', 'Mwene-Ditu', 'Kamiji', 'Lubao', 'Luilu', 'Ngandajika'],
    mapPos: {x: 222, y: 166},
  },
  {
    name: 'Tanganyika',
    capital: 'Kalemie',
    territories: ['Kabalo', 'Kalemie', 'Kongolo', 'Manono', 'Moba', 'Nyunzu'],
    communes: ['Kalemie', 'Kabalo', 'Kongolo', 'Manono', 'Moba', 'Nyunzu'],
    mapPos: {x: 274, y: 166},
  },
  {
    name: 'Haut-Lomami',
    capital: 'Kamina',
    territories: ['Bukama', 'Kabongo', 'Kamina', 'Kaniama', 'Malemba-Nkulu'],
    communes: ['Kamina', 'Bukama', 'Kabongo', 'Kaniama', 'Malemba-Nkulu'],
    mapPos: {x: 236, y: 190},
  },
  {
    name: 'Lualaba',
    capital: 'Kolwezi',
    territories: ['Dilolo', 'Kapanga', 'Lubudi', 'Mutshatsha', 'Sandoa'],
    communes: ['Kolwezi', 'Manika', 'Dilala', 'Fungurume', 'Dilolo', 'Kapanga', 'Lubudi', 'Mutshatsha', 'Sandoa'],
    mapPos: {x: 214, y: 210},
  },
  {
    name: 'Haut-Katanga',
    capital: 'Lubumbashi',
    territories: ['Kambove', 'Kasenga', 'Kipushi', 'Mitwaba', 'Pweto', 'Sakania'],
    communes: [
      'Kenya',
      'Katuba',
      'Centre-Ville',
      'Kampemba',
      'Kamalondo',
      'Ruashi',
      'Annexe',
      'Likasi',
      'Kambove',
      'Kasenga',
      'Kipushi',
      'Mitwaba',
      'Pweto',
      'Sakania',
    ],
    mapPos: {x: 258, y: 214},
  },
];

export const TOTAL_DRC_TERRITORIES = DRC_PROVINCES.reduce(
  (sum, p) => sum + p.territories.length,
  0,
);

export const PROVINCE_NAMES: Province[] = DRC_PROVINCES.map((p) => p.name);

export const PROVINCE_MAP: Record<Province, ProvinceInfo> = DRC_PROVINCES.reduce(
  (acc, item) => {
    acc[item.name] = item;
    return acc;
  },
  {} as Record<Province, ProvinceInfo>,
);

export function getProvinceInfo(name: Province): ProvinceInfo {
  return PROVINCE_MAP[name] ?? DRC_PROVINCES[0];
}
