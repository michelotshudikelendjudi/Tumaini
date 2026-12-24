import type {Province} from '../types/tumaini';

export interface ProvinceInfo {
  name: Province;
  capital: string;
  communes: string[];
  mapPos: {x: number; y: number};
}

export const DRC_PROVINCES: ProvinceInfo[] = [
  {
    name: 'Kinshasa',
    capital: 'Kinshasa',
    communes: ['Gombe', 'Limete', 'Ngaliema', 'Bandalungwa', 'Kalamu', 'Matete', 'Masina', 'Lemba'],
    mapPos: {x: 88, y: 146},
  },
  {
    name: 'Kongo-Central',
    capital: 'Matadi',
    communes: ['Matadi', 'Boma', 'Muanda', 'Mbanza-Ngungu', 'Kisantu', 'Kasangulu'],
    mapPos: {x: 54, y: 162},
  },
  {
    name: 'Kwango',
    capital: 'Kenge',
    communes: ['Kenge', 'Kasongo-Lunda', 'Popokabaka', 'Feshi'],
    mapPos: {x: 112, y: 168},
  },
  {
    name: 'Kwilu',
    capital: 'Bandundu',
    communes: ['Bandundu', 'Kikwit', 'Idiofa', 'Bulungu', 'Gungu'],
    mapPos: {x: 126, y: 146},
  },
  {
    name: 'Mai-Ndombe',
    capital: 'Inongo',
    communes: ['Inongo', 'Nioki', 'Kutu', 'Oshwe', 'Mushie'],
    mapPos: {x: 124, y: 112},
  },
  {
    name: 'Équateur',
    capital: 'Mbandaka',
    communes: ['Mbandaka', 'Basankusu', 'Bikoro', 'Lukolela'],
    mapPos: {x: 132, y: 74},
  },
  {
    name: 'Sud-Ubangi',
    capital: 'Gemena',
    communes: ['Gemena', 'Zongo', 'Libenge', 'Budjala'],
    mapPos: {x: 146, y: 40},
  },
  {
    name: 'Nord-Ubangi',
    capital: 'Gbadolite',
    communes: ['Gbadolite', 'Mobayi-Mbongo', 'Bosobolo', 'Yakoma'],
    mapPos: {x: 178, y: 30},
  },
  {
    name: 'Mongala',
    capital: 'Lisala',
    communes: ['Lisala', 'Bumba', 'Bongandanga'],
    mapPos: {x: 184, y: 54},
  },
  {
    name: 'Tshuapa',
    capital: 'Boende',
    communes: ['Boende', 'Ikela', 'Monkoto', 'Bokungu'],
    mapPos: {x: 182, y: 92},
  },
  {
    name: 'Bas-Uele',
    capital: 'Buta',
    communes: ['Buta', 'Bondo', 'Aketi', 'Bambesa'],
    mapPos: {x: 222, y: 36},
  },
  {
    name: 'Haut-Uele',
    capital: 'Isiro',
    communes: ['Isiro', 'Watsa', 'Dungu', 'Faradje'],
    mapPos: {x: 264, y: 38},
  },
  {
    name: 'Ituri',
    capital: 'Bunia',
    communes: ['Bunia', 'Mahagi', 'Aru', 'Mambasa'],
    mapPos: {x: 288, y: 66},
  },
  {
    name: 'Tshopo',
    capital: 'Kisangani',
    communes: ['Makiso', 'Mangobo', 'Kabondo', 'Tshopo', 'Lubunga', 'Isangi'],
    mapPos: {x: 228, y: 74},
  },
  {
    name: 'Nord-Kivu',
    capital: 'Goma',
    communes: ['Goma', 'Karisimbi', 'Butembo', 'Beni', 'Rutshuru'],
    mapPos: {x: 284, y: 102},
  },
  {
    name: 'Sud-Kivu',
    capital: 'Bukavu',
    communes: ['Ibanda', 'Kadutu', 'Bagira', 'Uvira', 'Baraka'],
    mapPos: {x: 278, y: 132},
  },
  {
    name: 'Maniema',
    capital: 'Kindu',
    communes: ['Kindu', 'Kasongo', 'Kalima', 'Punia'],
    mapPos: {x: 238, y: 124},
  },
  {
    name: 'Sankuru',
    capital: 'Lusambo',
    communes: ['Lusambo', 'Lodja', 'Katako-Kombe', 'Kole'],
    mapPos: {x: 192, y: 128},
  },
  {
    name: 'Kasaï',
    capital: 'Tshikapa',
    communes: ['Tshikapa', 'Ilebo', 'Mweka', 'Luebo'],
    mapPos: {x: 158, y: 152},
  },
  {
    name: 'Kasaï-Central',
    capital: 'Kananga',
    communes: ['Kananga', 'Katoka', 'Ndesha', 'Lukonga', 'Nganza'],
    mapPos: {x: 184, y: 162},
  },
  {
    name: 'Kasaï-Oriental',
    capital: 'Mbuji-Mayi',
    communes: ['Diulu', 'Bipemba', 'Dibindi', 'Kanshi', 'Muya', 'Tshilenge'],
    mapPos: {x: 204, y: 158},
  },
  {
    name: 'Lomami',
    capital: 'Kabinda',
    communes: ['Kabinda', 'Mwene-Ditu', 'Ngandajika', 'Lubao'],
    mapPos: {x: 222, y: 166},
  },
  {
    name: 'Tanganyika',
    capital: 'Kalemie',
    communes: ['Kalemie', 'Kongolo', 'Nyunzu', 'Moba', 'Manono'],
    mapPos: {x: 274, y: 166},
  },
  {
    name: 'Haut-Lomami',
    capital: 'Kamina',
    communes: ['Kamina', 'Bukama', 'Kabongo', 'Malemba-Nkulu'],
    mapPos: {x: 236, y: 190},
  },
  {
    name: 'Lualaba',
    capital: 'Kolwezi',
    communes: ['Kolwezi', 'Manika', 'Dilala', 'Fungurume', 'Kasaji'],
    mapPos: {x: 214, y: 210},
  },
  {
    name: 'Haut-Katanga',
    capital: 'Lubumbashi',
    communes: ['Kenya', 'Katuba', 'Centre-Ville', 'Kampemba', 'Kamalondo', 'Ruashi', 'Likasi', 'Kipushi'],
    mapPos: {x: 258, y: 214},
  },
];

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
