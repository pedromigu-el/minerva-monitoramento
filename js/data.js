const MINERVA_HQ = {
  name: 'Minerva Matriz',
  address: 'Rua Niterói, São Caetano do Sul - SP',
  lat: -23.6159,
  lng: -46.5714
};

const VEHICLE_SPECS = {
  model: 'Fiat Strada Endurance Cabine Plus 1.3 MT 2027',
  urban: { ethanol: 9.2, gasoline: 13.05 },     // 9,1-9,3 | 13,0-13,1 km/l
  highway: { ethanol: 10.05, gasoline: 14.45 }   // 10,0-10,1 | 14,2-14,7 km/l
};

const COMPANIES_KEY = 'minerva_companies_v1';

const DEFAULT_COMPANIES = [
  {
    id: 'comp-1',
    name: 'Metalúrgica Paulista S.A.',
    city: 'São Paulo - SP',
    lat: -23.5505,
    lng: -46.6333,
    machines: [
      {
        id: 'maq-1',
        name: 'Prensa Hidráulica PH-400',
        sector: 'Estamparia Pesada',
        sensors: [
          { id: 's-1', name: 'Termopar Óleo', type: 'Temperatura', unit: '°C', value: 78.4, min: 30, max: 85, crit: 90 },
          { id: 's-2', name: 'Fim de Curso Superior', type: 'NA (Normalmente Aberto)', unit: 'Estado', value: 1, min: 0, max: 1, crit: 2 },
          { id: 's-3', name: 'Sensor Indutivo Cilindro', type: 'Indutivo', unit: 'mm', value: 12.2, min: 5, max: 15, crit: 18 }
        ]
      },
      {
        id: 'maq-2',
        name: 'Torno CNC Romi-80',
        sector: 'Usinagem',
        sensors: [
          { id: 's-4', name: 'Encoder Eixo X', type: 'Posicionamento', unit: 'mm', value: 245.1, min: 0, max: 300, crit: 320 },
          { id: 's-5', name: 'Sensor PNP Porta', type: 'PNP', unit: 'V', value: 24.0, min: 20, max: 26, crit: 28 }
        ]
      }
    ]
  },
  {
    id: 'comp-2',
    name: 'AgroTech Campinas Ltda.',
    city: 'Campinas - SP',
    lat: -22.9099,
    lng: -47.0626,
    machines: [
      {
        id: 'maq-3',
        name: 'Extrusora de Grãos EX-20',
        sector: 'Processamento',
        sensors: [
          { id: 's-6', name: 'Temperatura Barril', type: 'Temperatura', unit: '°C', value: 93.2, min: 40, max: 85, crit: 90 },
          { id: 's-7', name: 'Nível Silo Entrada', type: 'Capacitivo', unit: '%', value: 68.0, min: 20, max: 90, crit: 95 },
          { id: 's-8', name: 'Segurança Tampa', type: 'NF (Normalmente Fechado)', unit: 'Estado', value: 1, min: 0, max: 1, crit: 2 }
        ]
      }
    ]
  },
  {
    id: 'comp-3',
    name: 'SulComponentes Automotivos',
    city: 'Curitiba - PR',
    lat: -25.4284,
    lng: -49.2733,
    machines: [
      {
        id: 'maq-4',
        name: 'Robô de Solda Kuka-R6',
        sector: 'Montagem Chassi',
        sensors: [
          { id: 's-9', name: 'Sensor NPN Garra', type: 'NPN', unit: 'V', value: 23.8, min: 20, max: 26, crit: 28 },
          { id: 's-10', name: 'Temperatura Tocha', type: 'Temperatura', unit: '°C', value: 86.5, min: 30, max: 85, crit: 92 }
        ]
      }
    ]
  },
  {
    id: 'comp-4',
    name: 'MinasPlast Embalagens',
    city: 'Belo Horizonte - MG',
    lat: -19.9167,
    lng: -43.9345,
    machines: [
      {
        id: 'maq-5',
        name: 'Injetora Plástica INJ-500',
        sector: 'Injeção',
        sensors: [
          { id: 's-11', name: 'Temperatura Molde', type: 'Temperatura', unit: '°C', value: 64.0, min: 30, max: 80, crit: 88 },
          { id: 's-12', name: 'Posição Rosca', type: 'Posicionamento', unit: 'mm', value: 112.4, min: 10, max: 150, crit: 160 }
        ]
      }
    ]
  },
  {
    id: 'comp-5',
    name: 'RioNaval Manutenção',
    city: 'Rio de Janeiro - RJ',
    lat: -22.9068,
    lng: -43.1729,
    machines: [
      {
        id: 'maq-6',
        name: 'Compressor Industrial CP-90',
        sector: 'Utilidades',
        sensors: [
          { id: 's-13', name: 'Temperatura Cabeçote', type: 'Temperatura', unit: '°C', value: 71.2, min: 25, max: 85, crit: 95 },
          { id: 's-14', name: 'Sensor Indutivo Rotação', type: 'Indutivo', unit: 'RPM', value: 1750, min: 1000, max: 2000, crit: 2200 }
        ]
      }
    ]
  }
];

function loadCompanies() {
  const raw = localStorage.getItem(COMPANIES_KEY);
  if (!raw) {
    localStorage.setItem(COMPANIES_KEY, JSON.stringify(DEFAULT_COMPANIES));
    return JSON.parse(JSON.stringify(DEFAULT_COMPANIES));
  }
  return JSON.parse(raw);
}

function saveCompanies(companies) {
  localStorage.setItem(COMPANIES_KEY, JSON.stringify(companies));
}
