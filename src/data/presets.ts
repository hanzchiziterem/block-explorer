import type { PresetDestination } from '../types/geospatial';

/**
 * Curated urban geography editorial records for the five preset destinations.
 * Coordinates are intentionally omitted here and always resolved dynamically
 * through the Google Geocoding API v4 service.
 */
export const PRESET_DESTINATIONS: PresetDestination[] = [
  {
    id: 'buenos-aires',
    name: 'Buenos Aires',
    country: 'Argentina',
    countryCode: 'AR',
    geocodeQuery: 'Buenos Aires, Argentina',
    defaultZoom: 14,
    editorialHeadline: 'The "Paris of South America" Grid',
    editorialDescription:
      'Buenos Aires is defined by its strict Spanish colonial grid structure (known as "Dámero") and grand European-style avenues.',
    urbanPlanningInsight:
      'Avenida 9 de Julio, slicing through the city center, is one of the widest avenues in the world at 140 meters. It represents the grand scale of late 19th-century Parisian urban planning adapted for South America.',
    designHighlights: [
      'Colonial Grid pattern (Dámero)',
      'Avenida 9 de Julio (140m wide)',
      'Classic Parisian architecture influence',
    ],
    localInsight: {
      morphology: 'Orthogonal Spanish Colonial Dámero (~110m × 110m manzanas)',
      primaryAxis: 'Avenida 9 de Julio, Avenida de Mayo & Diagonal Norte',
      urbanEra: '1580 Law of the Indies Grid · 1880s–1930s Haussmannian Expansion',
      keyObservation:
        'Mandated chamfered corners (ochavas) bevel every central intersection, opening sightlines and turning street junctions into subtle octagonal micro-plazas.',
    },
  },
  {
    id: 'shibuya',
    name: 'Shibuya',
    country: 'Japan',
    countryCode: 'JP',
    geocodeQuery: 'Shibuya, Tokyo, Japan',
    defaultZoom: 15,
    editorialHeadline: 'Vertical Transit-Oriented Valley',
    editorialDescription:
      'Seated inside a bowl-shaped valley carved by the Shibuya and Uda rivers, Shibuya pairs hyper-dense rail interchanges with steeply radiating commercial hill streets.',
    urbanPlanningInsight:
      'Shibuya Scramble Crossing operates as a synchronized pedestrian valve directly linked to Shibuya Station’s rail headways, moving up to 3,000 pedestrians per signal cycle across five intersecting diagonal vectors.',
    designHighlights: [
      'Topographical valley bowl with radiating hill streets',
      'Multi-level rail-to-retail transit architecture',
      'High-density vertical zoning around Shibuya Scramble',
    ],
    localInsight: {
      morphology: 'Topographical Basin · Radial Station-Centric Commercial Fabric',
      primaryAxis: 'Dogenzaka, Center Gai, Miyamasuzaka & Meiji-dori',
      urbanEra: 'Post-War Rail Terminal · 2012–2027 Multi-Tower Urban Core Redevelopment',
      keyObservation:
        'Vertical pedestrian "Urban Cores" weave escalators, subterranean concourses, and elevated sky decks to bridge the valley’s steep grade changes without interrupting arterial traffic.',
    },
  },
  {
    id: 'copacabana',
    name: 'Copacabana',
    country: 'Brazil',
    countryCode: 'BR',
    geocodeQuery: 'Copacabana, Rio de Janeiro, Brazil',
    defaultZoom: 15,
    editorialHeadline: 'The Atlantic Crescent & Wave Promenade',
    editorialDescription:
      'Compressed between sheer granite morros and a four-kilometer Atlantic arc, Copacabana forms one of the highest-density mid-century modernist coastal strips in the Americas.',
    urbanPlanningInsight:
      'Avenida Atlântica’s black-and-white Portuguese stone (pedra portuguesa) wave mosaic—reimagined by landscape architect Roberto Burle Marx in 1970—unifies the 4 km oceanfront as an active civic carpet.',
    designHighlights: [
      '4 km curved coastal boulevard (Avenida Atlântica)',
      'Burle Marx wave-pattern Portuguese stone promenade',
      'Continuous Art Deco & modernist residential wall',
    ],
    localInsight: {
      morphology: 'Linear Coastal Grid Framed by Granite Massifs & Atlantic Cove',
      primaryAxis: 'Avenida Atlântica & Avenida Nossa Senhora de Copacabana',
      urbanEra: '1892 Tunnel Connection · 1940s–1970s High-Density Beachfront Boom',
      keyObservation:
        'Consistent 12-story shoreline zoning envelopes formed a continuous coastal cornice while perpendicular cross-streets act as wind corridors channeling Atlantic air inland.',
    },
  },
  {
    id: 'cologne',
    name: 'Cologne',
    country: 'Germany',
    countryCode: 'DE',
    geocodeQuery: 'Cologne, Germany',
    defaultZoom: 14,
    editorialHeadline: 'Roman Castrum to Concentric Rhine Rings',
    editorialDescription:
      'Cologne’s historic core still preserves the street alignment of 50 AD Roman Colonia Claudia Ara Agrippinensium, encircled by sweeping 19th-century boulevards along the Rhine.',
    urbanPlanningInsight:
      'Following the demolition of Cologne’s medieval walls in 1881, urban planner Josef Stübben laid out the Kölner Ringe—a 6 km semicircular boulevard system later complemented by two concentric park belts (Grüngürtel).',
    designHighlights: [
      'Roman orthogonal core (Hohe Straße & Schildergasse)',
      'Josef Stübben’s semicircular Kölner Ringe boulevards',
      'Concentric Inner & Outer Grüngürtel green belts',
    ],
    localInsight: {
      morphology: 'Concentric Radiocentric Rings Anchored to the Left Bank of the Rhine',
      primaryAxis: 'Hohe Straße (Roman Cardo), Schildergasse & Kölner Ringe',
      urbanEra: '50 AD Roman Foundation · 1881 Neustadt · Post-1945 Reconstruction',
      keyObservation:
        'Strict inner-city sightline protection preserves the 157-meter twin spires of Cologne Cathedral as the unmistakable vertical datum across the Rhine floodplain.',
    },
  },
  {
    id: 'lima',
    name: 'Lima',
    country: 'Peru',
    countryCode: 'PE',
    geocodeQuery: 'Lima, Peru',
    defaultZoom: 14,
    editorialHeadline: 'Pacific Cliff Terraces & Viceregal Damero',
    editorialDescription:
      'Founded in 1535 in the arid Rímac River valley, Lima combines a 117-block Spanish colonial checkerboard ("Damero de Pizarro") with dramatic coastal cliffs rising above the Pacific.',
    urbanPlanningInsight:
      'Unlike lowland port capitals, Lima’s coastal districts perch atop the elevated Costa Verde marine cliffs, linked to the oceanfront via carved ravine descents (bajadas) and continuous cliff-top malecón parks.',
    designHighlights: [
      'Damero de Pizarro 117-block viceregal grid',
      'Costa Verde elevated cliff-top Malecón park belt',
      'Enclosed carved cedar balconies (Balcones de Lima)',
    ],
    localInsight: {
      morphology: 'Viceregal Grid Core · Coastal Alluvial Fan & Elevated Marine Plateaus',
      primaryAxis: 'Jirón de la Unión, Avenida Arequipa & Malecón de Miraflores',
      urbanEra: '1535 Viceregal Capital · 20th-Century Coastal Boulevard Expansion',
      keyObservation:
        'Adapted to an almost rainless desert-maritime climate, historic adobe casonas and enclosed latticework balconies modulate coastal humidity while filtering diffused Pacific garúa light.',
    },
  },
];

export const DEFAULT_PRESET_ID = PRESET_DESTINATIONS[0].id;

export function findPresetById(id: string | null | undefined): PresetDestination | undefined {
  if (!id) return undefined;
  return PRESET_DESTINATIONS.find((preset) => preset.id === id);
}

export function matchPresetByQueryOrAddress(
  query: string,
  formattedAddress: string,
): PresetDestination | undefined {
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedAddr = formattedAddress.trim().toLowerCase();

  return PRESET_DESTINATIONS.find((preset) => {
    const presetName = preset.name.toLowerCase();
    const presetQuery = preset.geocodeQuery.toLowerCase();
    return (
      normalizedQuery === presetName ||
      normalizedQuery === presetQuery ||
      normalizedQuery === `${presetName}, ${preset.country.toLowerCase()}` ||
      normalizedQuery === `${presetName} ${preset.countryCode.toLowerCase()}` ||
      (normalizedQuery.includes(presetName) && normalizedAddr.includes(preset.country.toLowerCase()))
    );
  });
}
