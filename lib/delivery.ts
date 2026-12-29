/**
 * Delivery is Lagos-only. Lagos is split into small regions of neighbouring
 * areas: every area in a region is a short ride from the others, so one flat
 * estimated fee is fair for the whole region.
 *
 * Each area belongs to exactly one region. Edit fees and areas here: the
 * checkout reads them from this list.
 */

export const DELIVERY_STATE = 'Lagos'

export interface DeliveryRegion {
  id: string
  name: string
  /** Flat estimated delivery fee in Naira */
  fee: number
  areas: string[]
}

export const LAGOS_DELIVERY_REGIONS: DeliveryRegion[] = [
  // ─── Island ────────────────────────────────────────────────────────────────
  {
    id: 'lagos-island',
    name: 'Lagos Island – Obalende',
    fee: 4000,
    areas: ['Lagos Island', 'Marina', 'Broad Street', 'Idumota', 'Onikan', 'Obalende', 'Adeniji Adele'],
  },
  {
    id: 'ikoyi-vi',
    name: 'Ikoyi – VI – Lekki Phase 1',
    fee: 3500,
    areas: ['Ikoyi', 'Banana Island', 'Parkview', 'Victoria Island', 'Eko Atlantic', 'Oniru', 'Lekki Phase 1'],
  },
  {
    id: 'lekki',
    name: 'Lekki (Ikate – Chevron)',
    fee: 4500,
    areas: ['Ikate', 'Elegushi', 'Osapa London', 'Agungi', 'Jakande', 'Igbo Efon', 'Chevron', 'Ikota', 'VGC', 'Idado', 'Orchid Road', 'Lafiaji'],
  },
  {
    id: 'ajah',
    name: 'Ajah – Sangotedo',
    fee: 5500,
    areas: ['Ajah', 'Addo', 'Badore', 'Thomas Estate', 'Abraham Adesanya', 'Lekki Gardens', 'Ogombo', 'Sangotedo', 'Abijo'],
  },
  {
    id: 'awoyaya',
    name: 'Awoyaya – Lakowe',
    fee: 6500,
    areas: ['Awoyaya', 'Mayfair Gardens', 'Eputu', 'Lakowe', 'Bogije'],
  },

  // ─── Mainland ──────────────────────────────────────────────────────────────
  {
    id: 'yaba-surulere',
    name: 'Yaba – Surulere',
    fee: 4000,
    areas: ['Yaba', 'Akoka', 'Sabo', 'Alagomeji', 'Ebute Metta', 'Iwaya', 'Surulere', 'Ojuelegba', 'Aguda', 'Itire', 'Lawanson', 'Idi-Araba', 'Mushin'],
  },
  {
    id: 'ilupeju-palmgrove',
    name: 'Ilupeju – Palmgrove – Somolu',
    fee: 4000,
    areas: ['Ilupeju', 'Palmgrove', 'Onipanu', 'Fadeyi', 'Obanikoro', 'Somolu', 'Bariga'],
  },
  {
    id: 'gbagada-maryland',
    name: 'Gbagada – Maryland – Ketu',
    fee: 4000,
    areas: ['Gbagada', 'Ifako-Gbagada', 'Anthony', 'Maryland', 'Mende', 'Ogudu', 'Ojota', 'Ketu', 'Alapere', 'Mile 12'],
  },
  {
    id: 'ikeja',
    name: 'Ikeja – Ojodu – Magodo',
    fee: 4500,
    areas: ['Ikeja', 'Ikeja GRA', 'Allen', 'Opebi', 'Alausa', 'Oregun', 'Agidingbi', 'Ogba', 'Omole', 'Ojodu', 'Berger', 'Magodo', 'Isheri'],
  },
  {
    id: 'oshodi-isolo',
    name: 'Oshodi – Isolo',
    fee: 4500,
    areas: ['Oshodi', 'Mafoluku', 'Ajao Estate', 'Isolo', 'Okota', 'Ago Palace', 'Ejigbo', 'Ilasamaja'],
  },
  {
    id: 'agege',
    name: 'Agege – Abule Egba',
    fee: 5000,
    areas: ['Agege', 'Orile Agege', 'Iju', 'Ifako-Ijaiye', 'Abule Egba', 'Ijaiye', 'Ojokoro', 'Alagbado', 'Meiran'],
  },
  {
    id: 'egbeda-ipaja',
    name: 'Egbeda – Ipaja – Ikotun',
    fee: 5500,
    areas: ['Egbeda', 'Akowonjo', 'Idimu', 'Iyana Ipaja', 'Ipaja', 'Ayobo', 'Ikotun', 'Igando'],
  },
  {
    id: 'apapa',
    name: 'Apapa – Ijora',
    fee: 5000,
    areas: ['Apapa', 'Ijora', 'Costain', 'Orile Iganmu', 'Ajegunle', 'Olodi'],
  },
  {
    id: 'festac',
    name: 'Festac – Amuwo Odofin',
    fee: 5500,
    areas: ['Festac', 'Amuwo Odofin', 'Mile 2', 'Satellite Town', 'Abule Ado', 'Agboju', 'Kirikiri'],
  },
  {
    id: 'ojo',
    name: 'Ojo – Alaba',
    fee: 6500,
    areas: ['Ojo', 'Alaba', 'Okokomaiko', 'Iyana Iba', 'Igbo Elerin', 'Ijanikin'],
  },
  {
    id: 'ikorodu',
    name: 'Ikorodu',
    fee: 6500,
    areas: ['Ikorodu', 'Agric', 'Ogolonto', 'Owutu', 'Igbogbo', 'Ebute Ikorodu'],
  },
]

/** Every deliverable area, alphabetical, for the area dropdown */
export const LAGOS_AREAS = LAGOS_DELIVERY_REGIONS.flatMap((r) => r.areas).sort()

export interface DeliveryQuote {
  /** Region name shown in the order summary */
  label: string
  fee: number
}

/** Delivery quote for a Lagos area, or null until an area is chosen */
export function getDeliveryQuote(area: string | undefined): DeliveryQuote | null {
  if (!area) return null
  const region = LAGOS_DELIVERY_REGIONS.find((r) => r.areas.includes(area))
  return region ? { label: region.name, fee: region.fee } : null
}
