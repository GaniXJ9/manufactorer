// Same shape as manufacturer/v1/leads: locations include coordinates for the map.
const locations = {
  almaty: { city: "Алматы", address: "ул. Рыскулова, 103", lat: 43.2945, lon: 76.8925 },
  astana: { city: "Астана", address: "пр. Кабанбай батыра, 53", lat: 51.1055, lon: 71.4069 },
  shymkent: { city: "Шымкент", address: "ул. Байдибек би, 25", lat: 42.3417, lon: 69.5901 },
  karaganda: { city: "Караганда", address: "ул. Складская, 12", lat: 49.8047, lon: 73.1094 },
  aktobe: { city: "Актобе", address: "пр. Абилкайыр хана, 55", lat: 50.2839, lon: 57.167 },
  atyrau: { city: "Атырау", address: "ул. Сатпаева, 17", lat: 47.1088, lon: 51.8826 },
  taraz: { city: "Тараз", address: "пр. Толе би, 40", lat: 42.9002, lon: 71.3667 },
  kyzylorda: { city: "Кызылорда", address: "ул. Коркыт Ата, 22", lat: 44.8488, lon: 65.4823 },
  turkistan: { city: "Туркестан", address: "пр. Бекзата Саттарханова, 15", lat: 43.2973, lon: 68.2518 },
  pavlodar: { city: "Павлодар", address: "ул. Ломова, 60", lat: 52.2871, lon: 76.9674 },
  semey: { city: "Семей", address: "ул. Кабанбай батыра, 35", lat: 50.4111, lon: 80.2275 },
  oskemen: { city: "Усть-Каменогорск", address: "пр. Абая, 28", lat: 49.9483, lon: 82.6285 },
  kokshetau: { city: "Кокшетау", address: "ул. Ауэзова, 12", lat: 53.2833, lon: 69.3833 },
  kostanay: { city: "Костанай", address: "ул. Аль-Фараби, 90", lat: 53.2144, lon: 63.6246 },
  petropavl: { city: "Петропавловск", address: "ул. Жамбыла, 70", lat: 54.8753, lon: 69.1628 },
};

// The original 20 plus 50 additional shipments through shared road corridors.
const directions = [
  { from: "almaty", to: "astana", count: 8, finished: 2 },
  { from: "shymkent", to: "almaty", count: 5, finished: 1 },
  { from: "karaganda", to: "astana", count: 4, finished: 1 },
  { from: "aktobe", to: "atyrau", count: 2, finished: 1 },
  { from: "shymkent", to: "karaganda", count: 1, finished: 0 },
  { from: "almaty", to: "pavlodar", via: ["karaganda"], count: 8, finished: 1 },
  { from: "shymkent", to: "astana", via: ["karaganda"], count: 8, finished: 1 },
  { from: "taraz", to: "astana", via: ["karaganda"], count: 5, finished: 1 },
  { from: "kyzylorda", to: "astana", via: ["karaganda"], count: 5, finished: 1 },
  { from: "pavlodar", to: "almaty", via: ["karaganda"], count: 4, finished: 1 },
  { from: "semey", to: "astana", via: ["pavlodar"], count: 4, finished: 1 },
  { from: "oskemen", to: "karaganda", via: ["semey", "pavlodar"], count: 4, finished: 1 },
  { from: "turkistan", to: "almaty", via: ["shymkent", "taraz"], count: 4, finished: 1 },
  { from: "kokshetau", to: "karaganda", via: ["astana"], count: 4, finished: 1 },
  { from: "kostanay", to: "petropavl", count: 4, finished: 1 },
];
const customers = ["ТОО Торговый дом", "ТОО Стройматериалы", "ТОО АгроСнаб", "ТОО КазПром"];
const drivers = ["Иван Петров", "Алексей Иванов", "Дмитрий Смирнов", "Азамат Омаров", "Ерлан Садыков"];
const statuses = ["add_driver", "start_driver", "start_loading", "verification_loading", "start_unloading"];

function shipmentLocation(city, number, slot, isFinished) {
  const location = locations[city];
  return {
    ...location,
    address: `${location.address}, склад ${number}`,
    lat: Number((location.lat + ((number * 7 + slot * 13) % 211 - 105) * 0.00012).toFixed(6)),
    lon: Number((location.lon + ((number * 11 + slot * 17) % 211 - 105) * 0.00016).toFixed(6)),
    is_passed: isFinished,
  };
}

export const mockLeads = directions.flatMap(({ from, to, via = [], count, finished }, direction) =>
  Array.from({ length: count }, (_, index) => {
    const number = directions.slice(0, direction).reduce((sum, route) => sum + route.count, 0) + index + 1;
    const isFinished = index >= count - finished;
    const customer = (number - 1) % customers.length;
    return {
      id: `mock-lead-${number}`,
      num: 2000 + number,
      status: isFinished ? "finished" : statuses[(number - 1) % statuses.length],
      created_at: new Date(Date.UTC(2026, 11, 1, 4) + (number - 1) * 6 * 60 * 60 * 1000).toISOString(),
      customer: {
        id: `mock-customer-${customer + 1}`,
        company_name: customers[customer],
        name: customers[customer],
        person_fio: "Демо-контакт",
      },
      driver: { fio: drivers[(number - 1) % drivers.length] },
      from_location: shipmentLocation(from, number, 0, isFinished),
      to_location: shipmentLocation(to, number, via.length + 1, isFinished),
      waypoints: via.map((city, slot) => ({
        ...shipmentLocation(city, number, slot + 1, isFinished),
        id: `mock-waypoint-${number}-${slot + 1}`,
        type: "check_passes",
      })),
      point_schedules: [],
      cargos: [{ id: `mock-cargo-${number}`, name: "Строительные материалы", weight: 12000 + number * 100, volume: 60 }],
      price: 350000 + number * 15000,
      transportation_price: 300000 + number * 12000,
      currency: "KZT",
    };
  }),
);

export function getMockDashboardLeads(category) {
  const leads = mockLeads.filter((lead) => (lead.status === "finished") === (category === "finished"));
  return { leads, count: leads.length, loading: false, initialized: true, hasMore: false, error: false };
}
