/**
 * 서울어린이대공원 AI 폭염안전 맞춤 동선 최적화 - 단일 파일 번들
 * (데이터 포함, 외부 파일/의존성 전혀 없음. 이 파일 하나만 프로젝트에 넣으면 됩니다.)
 *
 * 사용법:
 *   import { findParkRoute } from './park_route_bundle.js';
 *   const result = findParkRoute('N01', 'N25', 'heat_safety', { age: 6, weightKg: 22 });
 *   console.log(result);
 *
 * node_id 목록은 파일 하단 PARK_NODES 주석 참고, 또는 getAllNodes() 호출.
 */

const PARK_NODES = [
  {
    "node_id": "N01",
    "name": "정문(고객안내센터)",
    "node_type": "시설",
    "category": "gate",
    "latitude": 37.549097,
    "longitude": 127.076521,
    "shade_indoor": "실내"
  },
  {
    "node_id": "N02",
    "name": "환경연못",
    "node_type": "경유지",
    "category": "waypoint",
    "latitude": 37.54961,
    "longitude": 127.076827,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N03",
    "name": "음악분수",
    "node_type": "시설",
    "category": "attraction",
    "latitude": 37.549578,
    "longitude": 127.078219,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N04",
    "name": "꿈마루",
    "node_type": "시설",
    "category": "facility",
    "latitude": 37.549257,
    "longitude": 127.079294,
    "shade_indoor": "실내"
  },
  {
    "node_id": "N05",
    "name": "생태연못",
    "node_type": "시설",
    "category": "attraction",
    "latitude": 37.548077,
    "longitude": 127.078591,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N06",
    "name": "물놀이장",
    "node_type": "시설",
    "category": "attraction",
    "latitude": 37.547734,
    "longitude": 127.080164,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N07",
    "name": "꿈틀꿈틀놀이터",
    "node_type": "시설",
    "category": "playground",
    "latitude": 37.548094,
    "longitude": 127.080164,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N08",
    "name": "어린이정원",
    "node_type": "시설",
    "category": "attraction",
    "latitude": 37.54815,
    "longitude": 127.077856,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N09",
    "name": "서울상상나라",
    "node_type": "시설",
    "category": "facility",
    "latitude": 37.550752,
    "longitude": 127.07753,
    "shade_indoor": "실내"
  },
  {
    "node_id": "N10",
    "name": "키즈오토파크",
    "node_type": "시설",
    "category": "facility",
    "latitude": 37.551627,
    "longitude": 127.078482,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N11",
    "name": "맘껏놀이터",
    "node_type": "시설",
    "category": "playground",
    "latitude": 37.550788,
    "longitude": 127.080846,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N12",
    "name": "식물원",
    "node_type": "시설",
    "category": "facility",
    "latitude": 37.548643,
    "longitude": 127.081047,
    "shade_indoor": "실내"
  },
  {
    "node_id": "N13",
    "name": "식물원카페테리아",
    "node_type": "시설",
    "category": "food",
    "latitude": 37.548296,
    "longitude": 127.081522,
    "shade_indoor": "실내"
  },
  {
    "node_id": "N14",
    "name": "열대동물관",
    "node_type": "시설",
    "category": "zoo",
    "latitude": 37.549355,
    "longitude": 127.081733,
    "shade_indoor": "실내"
  },
  {
    "node_id": "N15",
    "name": "꼬마동물마을",
    "node_type": "시설",
    "category": "zoo",
    "latitude": 37.548904,
    "longitude": 127.081761,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N16",
    "name": "원숭이마을",
    "node_type": "시설",
    "category": "zoo",
    "latitude": 37.548669,
    "longitude": 127.082224,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N17",
    "name": "물새장",
    "node_type": "시설",
    "category": "zoo",
    "latitude": 37.549363,
    "longitude": 127.082316,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N18",
    "name": "맹수마을",
    "node_type": "시설",
    "category": "zoo",
    "latitude": 37.54884,
    "longitude": 127.083135,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N19",
    "name": "바다동물관",
    "node_type": "시설",
    "category": "zoo",
    "latitude": 37.547327,
    "longitude": 127.082823,
    "shade_indoor": "실내"
  },
  {
    "node_id": "N20",
    "name": "초식동물마을",
    "node_type": "시설",
    "category": "zoo",
    "latitude": 37.547915,
    "longitude": 127.082569,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N21",
    "name": "어린이숲체험장",
    "node_type": "시설",
    "category": "facility",
    "latitude": 37.547578,
    "longitude": 127.083423,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N22",
    "name": "구의문카페테리아",
    "node_type": "시설",
    "category": "food",
    "latitude": 37.546866,
    "longitude": 127.084372,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N23",
    "name": "팔각당",
    "node_type": "시설",
    "category": "facility",
    "latitude": 37.549926,
    "longitude": 127.082475,
    "shade_indoor": "실내"
  },
  {
    "node_id": "N24",
    "name": "무지개분수",
    "node_type": "시설",
    "category": "attraction",
    "latitude": 37.55074,
    "longitude": 127.085214,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N25",
    "name": "놀이동산",
    "node_type": "시설",
    "category": "attraction",
    "latitude": 37.550984,
    "longitude": 127.083834,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N26",
    "name": "능동숲속의무대",
    "node_type": "시설",
    "category": "facility",
    "latitude": 37.54886,
    "longitude": 127.080063,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N27",
    "name": "남문화장실",
    "node_type": "편의시설",
    "category": "restroom",
    "latitude": 37.5471,
    "longitude": 127.0782,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N28",
    "name": "능동문화장실",
    "node_type": "편의시설",
    "category": "restroom",
    "latitude": 37.5518,
    "longitude": 127.0768,
    "shade_indoor": "실외"
  },
  {
    "node_id": "N29",
    "name": "버섯화장실",
    "node_type": "편의시설",
    "category": "restroom",
    "latitude": 37.5499,
    "longitude": 127.0798,
    "shade_indoor": "실외"
  }
];

const PARK_EDGES = [
  {
    "edge_id": "E01",
    "from_node": "N01",
    "to_node": "N02",
    "distance_m": 72.6,
    "slope_category": "완만"
  },
  {
    "edge_id": "E02",
    "from_node": "N02",
    "to_node": "N03",
    "distance_m": 141.2,
    "slope_category": "완만"
  },
  {
    "edge_id": "E03",
    "from_node": "N03",
    "to_node": "N04",
    "distance_m": 116.5,
    "slope_category": "완만"
  },
  {
    "edge_id": "E04",
    "from_node": "N04",
    "to_node": "N26",
    "distance_m": 93.0,
    "slope_category": "완만"
  },
  {
    "edge_id": "E05",
    "from_node": "N04",
    "to_node": "N05",
    "distance_m": 166.9,
    "slope_category": "완만"
  },
  {
    "edge_id": "E06",
    "from_node": "N05",
    "to_node": "N06",
    "distance_m": 165.4,
    "slope_category": "완만"
  },
  {
    "edge_id": "E07",
    "from_node": "N06",
    "to_node": "N07",
    "distance_m": 46.0,
    "slope_category": "완만"
  },
  {
    "edge_id": "E08",
    "from_node": "N07",
    "to_node": "N08",
    "distance_m": 234.1,
    "slope_category": "완만"
  },
  {
    "edge_id": "E09",
    "from_node": "N03",
    "to_node": "N09",
    "distance_m": 165.6,
    "slope_category": "보통"
  },
  {
    "edge_id": "E10",
    "from_node": "N09",
    "to_node": "N10",
    "distance_m": 147.8,
    "slope_category": "보통"
  },
  {
    "edge_id": "E11",
    "from_node": "N09",
    "to_node": "N28",
    "distance_m": 153.1,
    "slope_category": "보통"
  },
  {
    "edge_id": "E12",
    "from_node": "N04",
    "to_node": "N12",
    "distance_m": 194.3,
    "slope_category": "완만"
  },
  {
    "edge_id": "E13",
    "from_node": "N12",
    "to_node": "N13",
    "distance_m": 65.5,
    "slope_category": "완만"
  },
  {
    "edge_id": "E14",
    "from_node": "N12",
    "to_node": "N14",
    "distance_m": 114.6,
    "slope_category": "완만"
  },
  {
    "edge_id": "E15",
    "from_node": "N14",
    "to_node": "N15",
    "distance_m": 57.7,
    "slope_category": "완만"
  },
  {
    "edge_id": "E16",
    "from_node": "N15",
    "to_node": "N16",
    "distance_m": 55.7,
    "slope_category": "완만"
  },
  {
    "edge_id": "E17",
    "from_node": "N16",
    "to_node": "N17",
    "distance_m": 89.2,
    "slope_category": "완만"
  },
  {
    "edge_id": "E18",
    "from_node": "N17",
    "to_node": "N18",
    "distance_m": 106.6,
    "slope_category": "완만"
  },
  {
    "edge_id": "E19",
    "from_node": "N18",
    "to_node": "N19",
    "distance_m": 196.0,
    "slope_category": "완만"
  },
  {
    "edge_id": "E20",
    "from_node": "N19",
    "to_node": "N20",
    "distance_m": 79.5,
    "slope_category": "완만"
  },
  {
    "edge_id": "E21",
    "from_node": "N20",
    "to_node": "N21",
    "distance_m": 96.7,
    "slope_category": "완만"
  },
  {
    "edge_id": "E22",
    "from_node": "N21",
    "to_node": "N22",
    "distance_m": 132.5,
    "slope_category": "완만"
  },
  {
    "edge_id": "E23",
    "from_node": "N18",
    "to_node": "N23",
    "distance_m": 154.2,
    "slope_category": "완만"
  },
  {
    "edge_id": "E24",
    "from_node": "N23",
    "to_node": "N24",
    "distance_m": 296.6,
    "slope_category": "완만"
  },
  {
    "edge_id": "E25",
    "from_node": "N24",
    "to_node": "N25",
    "distance_m": 143.3,
    "slope_category": "완만"
  },
  {
    "edge_id": "E26",
    "from_node": "N25",
    "to_node": "N11",
    "distance_m": 304.0,
    "slope_category": "완만"
  },
  {
    "edge_id": "E27",
    "from_node": "N11",
    "to_node": "N26",
    "distance_m": 259.0,
    "slope_category": "완만"
  },
  {
    "edge_id": "E28",
    "from_node": "N05",
    "to_node": "N27",
    "distance_m": 131.1,
    "slope_category": "보통"
  },
  {
    "edge_id": "E29",
    "from_node": "N23",
    "to_node": "N29",
    "distance_m": 271.2,
    "slope_category": "완만"
  },
  {
    "edge_id": "E30",
    "from_node": "N04",
    "to_node": "N29",
    "distance_m": 96.9,
    "slope_category": "완만"
  },
  {
    "edge_id": "E31",
    "from_node": "N05",
    "to_node": "N07",
    "distance_m": 159.5,
    "slope_category": "완만"
  },
  {
    "edge_id": "E32",
    "from_node": "N05",
    "to_node": "N08",
    "distance_m": 75.1,
    "slope_category": "완만"
  },
  {
    "edge_id": "E33",
    "from_node": "N06",
    "to_node": "N12",
    "distance_m": 146.7,
    "slope_category": "완만"
  },
  {
    "edge_id": "E34",
    "from_node": "N06",
    "to_node": "N13",
    "distance_m": 155.3,
    "slope_category": "완만"
  },
  {
    "edge_id": "E35",
    "from_node": "N06",
    "to_node": "N26",
    "distance_m": 144.3,
    "slope_category": "완만"
  },
  {
    "edge_id": "E36",
    "from_node": "N07",
    "to_node": "N12",
    "distance_m": 113.8,
    "slope_category": "완만"
  },
  {
    "edge_id": "E37",
    "from_node": "N07",
    "to_node": "N13",
    "distance_m": 140.1,
    "slope_category": "완만"
  },
  {
    "edge_id": "E38",
    "from_node": "N07",
    "to_node": "N26",
    "distance_m": 98.5,
    "slope_category": "완만"
  },
  {
    "edge_id": "E39",
    "from_node": "N08",
    "to_node": "N27",
    "distance_m": 138.7,
    "slope_category": "완만"
  },
  {
    "edge_id": "E40",
    "from_node": "N11",
    "to_node": "N29",
    "distance_m": 155.4,
    "slope_category": "완만"
  },
  {
    "edge_id": "E41",
    "from_node": "N12",
    "to_node": "N15",
    "distance_m": 79.7,
    "slope_category": "완만"
  },
  {
    "edge_id": "E42",
    "from_node": "N12",
    "to_node": "N16",
    "distance_m": 119.4,
    "slope_category": "완만"
  },
  {
    "edge_id": "E43",
    "from_node": "N12",
    "to_node": "N17",
    "distance_m": 158.2,
    "slope_category": "완만"
  },
  {
    "edge_id": "E44",
    "from_node": "N12",
    "to_node": "N26",
    "distance_m": 103.5,
    "slope_category": "완만"
  },
  {
    "edge_id": "E45",
    "from_node": "N13",
    "to_node": "N14",
    "distance_m": 137.1,
    "slope_category": "완만"
  },
  {
    "edge_id": "E46",
    "from_node": "N13",
    "to_node": "N15",
    "distance_m": 81.4,
    "slope_category": "완만"
  },
  {
    "edge_id": "E47",
    "from_node": "N13",
    "to_node": "N16",
    "distance_m": 85.7,
    "slope_category": "완만"
  },
  {
    "edge_id": "E48",
    "from_node": "N13",
    "to_node": "N17",
    "distance_m": 158.4,
    "slope_category": "완만"
  },
  {
    "edge_id": "E49",
    "from_node": "N13",
    "to_node": "N20",
    "distance_m": 116.8,
    "slope_category": "완만"
  },
  {
    "edge_id": "E50",
    "from_node": "N14",
    "to_node": "N16",
    "distance_m": 100.9,
    "slope_category": "완만"
  },
  {
    "edge_id": "E51",
    "from_node": "N14",
    "to_node": "N17",
    "distance_m": 59.1,
    "slope_category": "완만"
  },
  {
    "edge_id": "E52",
    "from_node": "N14",
    "to_node": "N18",
    "distance_m": 156.7,
    "slope_category": "완만"
  },
  {
    "edge_id": "E53",
    "from_node": "N14",
    "to_node": "N23",
    "distance_m": 104.8,
    "slope_category": "완만"
  },
  {
    "edge_id": "E54",
    "from_node": "N15",
    "to_node": "N17",
    "distance_m": 81.3,
    "slope_category": "완만"
  },
  {
    "edge_id": "E55",
    "from_node": "N15",
    "to_node": "N18",
    "distance_m": 139.5,
    "slope_category": "완만"
  },
  {
    "edge_id": "E56",
    "from_node": "N15",
    "to_node": "N20",
    "distance_m": 150.7,
    "slope_category": "완만"
  },
  {
    "edge_id": "E57",
    "from_node": "N15",
    "to_node": "N23",
    "distance_m": 149.4,
    "slope_category": "완만"
  },
  {
    "edge_id": "E58",
    "from_node": "N16",
    "to_node": "N18",
    "distance_m": 94.9,
    "slope_category": "완만"
  },
  {
    "edge_id": "E59",
    "from_node": "N16",
    "to_node": "N20",
    "distance_m": 102.6,
    "slope_category": "완만"
  },
  {
    "edge_id": "E60",
    "from_node": "N17",
    "to_node": "N23",
    "distance_m": 73.8,
    "slope_category": "완만"
  },
  {
    "edge_id": "E61",
    "from_node": "N18",
    "to_node": "N20",
    "distance_m": 131.5,
    "slope_category": "완만"
  },
  {
    "edge_id": "E62",
    "from_node": "N19",
    "to_node": "N21",
    "distance_m": 68.8,
    "slope_category": "완만"
  },
  {
    "edge_id": "E63",
    "from_node": "N26",
    "to_node": "N29",
    "distance_m": 135.6,
    "slope_category": "완만"
  }
];

const PARK_AMENITIES = [
  {
    "amenity_id": 1,
    "name": "고객안내센터 화장실",
    "category": "화장실",
    "source_type": "부속시설",
    "parent_location_id": 1.0,
    "latitude": 37.549097,
    "longitude": 127.076521,
    "coord_source": "parent_facility_coord",
    "confidence": "높음"
  },
  {
    "amenity_id": 2,
    "name": "맘껏놀이터 화장실",
    "category": "화장실",
    "source_type": "부속시설",
    "parent_location_id": 22.0,
    "latitude": 37.550788,
    "longitude": 127.080846,
    "coord_source": "parent_facility_coord",
    "confidence": "높음"
  },
  {
    "amenity_id": 3,
    "name": "능동숲속의무대 화장실",
    "category": "화장실",
    "source_type": "부속시설",
    "parent_location_id": 4.0,
    "latitude": 37.54886,
    "longitude": 127.080063,
    "coord_source": "parent_facility_coord",
    "confidence": "중간"
  },
  {
    "amenity_id": 4,
    "name": "서울상상나라 화장실",
    "category": "화장실",
    "source_type": "부속시설",
    "parent_location_id": 24.0,
    "latitude": 37.550752,
    "longitude": 127.07753,
    "coord_source": "parent_facility_coord",
    "confidence": "중간"
  },
  {
    "amenity_id": 5,
    "name": "팔각당 화장실",
    "category": "화장실",
    "source_type": "부속시설",
    "parent_location_id": 19.0,
    "latitude": 37.549926,
    "longitude": 127.082475,
    "coord_source": "parent_facility_coord",
    "confidence": "중간"
  },
  {
    "amenity_id": 6,
    "name": "모험의나라 화장실",
    "category": "화장실",
    "source_type": "부속시설",
    "parent_location_id": 21.0,
    "latitude": 37.550984,
    "longitude": 127.083834,
    "coord_source": "parent_facility_coord",
    "confidence": "중간"
  },
  {
    "amenity_id": 7,
    "name": "남문화장실",
    "category": "화장실",
    "source_type": "부속시설",
    "parent_location_id": null,
    "latitude": 37.5471,
    "longitude": 127.0782,
    "coord_source": "estimated_from_official_map",
    "confidence": "낮음(추정)"
  },
  {
    "amenity_id": 8,
    "name": "능동문화장실",
    "category": "화장실",
    "source_type": "부속시설",
    "parent_location_id": null,
    "latitude": 37.5518,
    "longitude": 127.0768,
    "coord_source": "estimated_from_official_map",
    "confidence": "낮음(추정)"
  },
  {
    "amenity_id": 9,
    "name": "버섯화장실",
    "category": "화장실",
    "source_type": "부속시설",
    "parent_location_id": null,
    "latitude": 37.5499,
    "longitude": 127.0798,
    "coord_source": "estimated_from_official_map",
    "confidence": "낮음(추정)"
  }
];

const SLOPE_FACTOR = { "완만": 1.0, "보통": 1.3, "가파름": 1.6 };

const DEFAULT_PROFILE = {
  age: 8,
  weightKg: 25,
  heatSensitivity: 1.0,
  withInfant: false,
};

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const p1 = toRad(lat1), p2 = toRad(lat2);
  const dphi = toRad(lat2 - lat1);
  const dlambda = toRad(lon2 - lon1);
  const a =
    Math.sin(dphi / 2) ** 2 +
    Math.cos(p1) * Math.cos(p2) * Math.sin(dlambda / 2) ** 2;
  return R * 2 * Math.asin(Math.sqrt(a));
}

class ParkRouteOptimizer {
  constructor(nodes, edges, amenities) {
    this.nodes = Object.fromEntries(nodes.map((n) => [n.node_id, n]));
    this.edges = edges;
    this.amenities = amenities;
  }

  _nearestAmenity(lat, lon) {
    let best = null;
    let bestDist = Infinity;
    for (const a of this.amenities) {
      const d = haversine(lat, lon, a.latitude, a.longitude);
      if (d < bestDist) {
        bestDist = d;
        best = a;
      }
    }
    return { name: best.name, distance: bestDist };
  }

  _edgeCost(edge, mode, profile, heatIndex) {
    const a = this.nodes[edge.from_node];
    const b = this.nodes[edge.to_node];
    const dist = edge.distance_m;
    const slopeF = SLOPE_FACTOR[edge.slope_category] ?? 1.0;

    const outdoor =
      a.shade_indoor === "실내" && b.shade_indoor === "실내" ? 0 : 1;

    const ageCalSensitivity = Math.max(0.5, (10 - profile.age) / 6);
    const calorie =
      0.035 * profile.weightKg * (dist / 1000) * slopeF * 60 * ageCalSensitivity;

    const heatSens = profile.heatSensitivity ?? 1.0;
    const sunExposure = outdoor * dist * heatSens;
    const heatEffect = outdoor * heatIndex * (dist / 100) * heatSens;
    const slopeCost = (slopeF - 1) * dist;

    const midLat = (a.latitude + b.latitude) / 2;
    const midLon = (a.longitude + b.longitude) / 2;
    const { distance: amenityDist } = this._nearestAmenity(midLat, midLon);
    const amenityMult = profile.withInfant ? 2.5 : 1.0;
    const amenityAccess = amenityDist * amenityMult;

    const congestion = 40;

    const w =
      mode === "heat_safety"
        ? { sun: 4.0, heat: 4.0, cal: 0.3, slope: 0.3, dist: 0.5, cong: 0.3, amenity: 0.5 }
        : { sun: 0.3, heat: 0.3, cal: 0.5, slope: 0.5, dist: 2.0, cong: 1.5, amenity: 1.0 };

    const total =
      w.sun * sunExposure +
      w.heat * heatEffect +
      w.cal * calorie +
      w.slope * slopeCost +
      w.dist * dist +
      w.cong * congestion +
      w.amenity * amenityAccess;

    return { cost: total, dist, calorie, outdoor };
  }

  _buildAdjacency(mode, profile, heatIndex) {
    const adj = {};
    for (const edge of this.edges) {
      const { cost, dist, calorie, outdoor } = this._edgeCost(edge, mode, profile, heatIndex);
      const a = edge.from_node, b = edge.to_node;
      adj[a] ??= [];
      adj[b] ??= [];
      adj[a].push({ to: b, cost, dist, calorie, outdoor });
      adj[b].push({ to: a, cost, dist, calorie, outdoor });
    }
    return adj;
  }

  _dijkstra(adj, origin, dest) {
    const distCost = { [origin]: 0 };
    const prev = {};
    const visited = new Set();
    const queue = new Set(Object.keys(adj));
    if (!(origin in adj)) return null;

    while (queue.size) {
      let u = null;
      let best = Infinity;
      for (const n of queue) {
        if (n in distCost && distCost[n] < best) {
          best = distCost[n];
          u = n;
        }
      }
      if (u === null) break;
      queue.delete(u);
      visited.add(u);
      if (u === dest) break;

      for (const edge of adj[u] || []) {
        if (visited.has(edge.to)) continue;
        const alt = distCost[u] + edge.cost;
        if (!(edge.to in distCost) || alt < distCost[edge.to]) {
          distCost[edge.to] = alt;
          prev[edge.to] = { node: u, edge };
        }
      }
    }

    if (!(dest in prev) && origin !== dest) return null;

    const pathIds = [dest];
    const pathEdges = [];
    let cur = dest;
    while (cur !== origin) {
      const p = prev[cur];
      if (!p) return null;
      pathEdges.unshift(p.edge);
      cur = p.node;
      pathIds.unshift(cur);
    }
    return { pathIds, pathEdges };
  }

  findRoute(originId, destId, mode = "normal", userProfile = {}, heatIndex = 33) {
    const profile = { ...DEFAULT_PROFILE, ...userProfile };

    if (!(originId in this.nodes) || !(destId in this.nodes)) {
      const bad = !(originId in this.nodes) ? originId : destId;
      return { error: `존재하지 않는 노드입니다: ${bad}` };
    }

    if (originId === destId) {
      return {
        pathIds: [originId],
        pathNames: [this.nodes[originId].name],
        distanceM: 0,
        caloriesKcal: 0,
        outdoorRatio: 0,
        nearestAmenity: null,
      };
    }

    const adj = this._buildAdjacency(mode, profile, heatIndex);
    const result = this._dijkstra(adj, originId, destId);
    if (!result) return { error: "두 지점 사이에 연결된 경로가 없습니다." };

    const { pathIds, pathEdges } = result;
    const distanceM = pathEdges.reduce((s, e) => s + e.dist, 0);
    const caloriesKcal = pathEdges.reduce((s, e) => s + e.calorie, 0);
    const outdoorDist = pathEdges.reduce((s, e) => s + e.outdoor * e.dist, 0);
    const outdoorRatio = distanceM > 0 ? outdoorDist / distanceM : 0;

    let nearestAmenity = null;
    if (profile.withInfant) {
      const last = this.nodes[destId];
      const { name, distance } = this._nearestAmenity(last.latitude, last.longitude);
      nearestAmenity = { name, distanceM: Math.round(distance * 10) / 10 };
    }

    return {
      pathIds,
      pathNames: pathIds.map((id) => this.nodes[id].name),
      distanceM: Math.round(distanceM * 10) / 10,
      caloriesKcal: Math.round(caloriesKcal * 10) / 10,
      outdoorRatio: Math.round(outdoorRatio * 1000) / 1000,
      nearestAmenity,
    };
  }
}

// 모듈 내부에서 바로 쓸 수 있는 싱글턴 인스턴스
const _optimizer = new ParkRouteOptimizer(PARK_NODES, PARK_EDGES, PARK_AMENITIES);

/**
 * 두 시설 간 최적 경로를 계산합니다.
 * @param {string} originId - 출발 node_id (예: "N01")
 * @param {string} destId - 도착 node_id (예: "N25")
 * @param {'normal'|'heat_safety'} mode - 일반모드 또는 폭염안전모드
 * @param {object} userProfile - { age, weightKg, heatSensitivity, withInfant }
 * @param {number} heatIndex - 오늘의 체감온도 (기본 33)
 * @returns {object} { pathIds, pathNames, distanceM, caloriesKcal, outdoorRatio, nearestAmenity }
 */
export function findParkRoute(originId, destId, mode = "normal", userProfile = {}, heatIndex = 33) {
  return _optimizer.findRoute(originId, destId, mode, userProfile, heatIndex);
}

/** 전체 노드(시설) 목록을 반환합니다. (node_id, name, category 등) */
export function getAllNodes() {
  return PARK_NODES;
}

export { ParkRouteOptimizer, PARK_NODES, PARK_EDGES, PARK_AMENITIES };
