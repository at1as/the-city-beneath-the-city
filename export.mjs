import { groundPlan } from './src/walk/eastPlan.js'
import { alignment } from './src/walk/evidence.js'
import { views, streetTour, streetRefs } from './src/walk/streetPlan.js'
import { writeFileSync } from 'node:fs'
import {
  edges,
  stations,
  bona,
  victoria,
  palais,
  armes,
  atrium,
  vestibuleA,
  gare,
  gallery,
  plaza,
  chinatown,
  start,
  door,
} from './src/walk/network.js'
import { itinerary } from './src/walk/navigation.js'
import { lonLat, planFor, registration } from './src/walk/survey.js'
function westernReferences(e) {
  const pvm =
    'https://static1.squarespace.com/static/5cf5699b1358200001f8af64/t/6a3571bf2b25a6001ebe6f6c/1781887423120/PVM%2B-%2BFR%2B%289%29.pdf#page=4'
  const hall =
    'https://cms-assets.cominar.com/cominar-website-api-assets/cms/p-k5hBVbJq2DkMn1hGXaBA/GC-Repertoires-Aout25-NUM.pdf'
  const eastOfPvm = ['eaton', 'shop', 'passage'].includes(e.kind)
  const insideStation = ['station', 'market'].includes(e.kind)
  const seconds = {
    eaton: 2251,
    shop: 2251,
    passage: e.a.z < 181 ? 2220 : e.a.z < 212 ? 2180 : 2118,
    pvm: e.a.z < 310 ? 2090 : 1956,
    hotel: 1874,
    market: e.a.z < 440 ? 1845 : 1820,
    station: 1646,
  }
  return {
    plan_reference: eastOfPvm ? registration.mcgill.source : insideStation ? hall : pvm,
    photo_reference:
      insideStation || e.kind === 'hotel'
        ? 'https://macm.org/app/uploads/2024/03/Ligne-orange-BonaventureEng.pdf#page=12'
        : 'https://macm.org/app/uploads/2024/03/Ligne-verte-McGillENG.pdf#page=12',
    walk_reference: 'https://www.youtube.com/watch?v=1WGtg72nclg&t=' + seconds[e.kind] + 's',
    ...(e.kind === 'station'
      ? { hall_plan: 'https://ocpm.qc.ca/sites/default/files/pdf/P76/7a8a.pdf#page=18' }
      : {}),
  }
}
function distances(t) {
  const { metres, runs } = alignment(t)
  return {
    metres: +t.length.toFixed(2),
    plan_m: +metres.Plan.toFixed(2),
    views_m: +metres.Footage.toFixed(2),
    inferred_m: +metres.Reconstructed.toFixed(2),
    outdoor_m: +runs
      .filter((r) => r.outside)
      .reduce((sum, r) => sum + r.to - r.from, 0)
      .toFixed(2),
    inferred_sections: runs
      .filter((r) => r.source === 'Reconstructed')
      .map((r) => ({ place: r.name, from_m: +r.from.toFixed(2), to_m: +r.to.toFixed(2) })),
  }
}
const collection = {
  type: 'FeatureCollection',
  name: 'RÉSO Montréal · modelled walks',
  attribution:
    'Adapted Ville de Montréal, Géobase – noeuds, CC BY 4.0. STM plan references on each indoor segment. Model estimates, unsuitable for navigation.',
  walks: [
    [start, gallery],
    [gallery, gare],
    [gare, bona],
    [bona, victoria],
    [victoria, palais],
    [palais, armes],
    [armes, atrium],
    [atrium, plaza],
    [atrium, chinatown],
    [door, chinatown],
    [start, plaza],
    [start, chinatown],
  ].map(([from, n]) => ({
    from: from === atrium ? 'Guy-Favreau · Atrium' : (from.mark ?? 'Galerie PVM'),
    to: n === atrium ? 'Guy-Favreau · Atrium' : n === gallery ? 'Galerie PVM' : n.mark,
    ...distances(itinerary(from, n)),
  })),
  features: [
    ...edges.map((e) => ({
      type: 'Feature',
      id: e.id,
      properties: {
        name: e.section.name,
        notes: e.section.notes,
        source:
          registration[planFor(e)]?.source ||
          'https://www.donneesquebec.ca/recherche/dataset/vmtl-geobase-noeud',
        ...(e.id < gare.id ? westernReferences(e) : {}),
        ...(e.kind === 'link' ? { archive_reference: 'https://vimeo.com/29730812' } : {}),
        ...(e.id >= gare.id && e.id < bona.id
          ? {
              plan_reference:
                e.kind === 'station'
                  ? 'https://cms-assets.cominar.com/cominar-website-api-assets/cms/p-k5hBVbJq2DkMn1hGXaBA/GC-Repertoires-Aout25-NUM.pdf'
                  : e.kind === 'stationLink'
                    ? 'https://rem.info/sites/default/files/Stations_du_reseau/Gare_Centrale/Gare_Centrale-Cartes_acces/FR/Fiche_Carte_Gare_Centrale_WEB_FR.pdf'
                    : e.kind === 'galleryB'
                      ? 'https://placebonaventure.com/wp-content/uploads/sites/4/2014/07/plan_des_portails.pdf'
                      : 'https://placebonaventure.com/fr/wp-content/uploads/pdfs/pdf_header_fr.pdf?x99800=#page=7',
              walk_reference: ['galleryB', 'ascentB'].includes(e.kind)
                ? 'https://www.youtube.com/watch?v=1WGtg72nclg&t=1292s'
                : 'https://www.youtube.com/watch?v=ZRKO_R8sHQU&t=682s',
            }
          : {}),
        ...(e.id >= bona.id && e.id < vestibuleA.id
          ? {
              plan_reference:
                e.kind === 'galleryB'
                  ? 'https://placebonaventure.com/wp-content/uploads/sites/4/2014/07/plan_des_portails.pdf'
                  : 'https://sigma.iimas.unam.mx/laura/PastCourses/math363-w16/pdf/363/parcours-souterrain_feb2016.pdf#page=5'.replace(
                      '#page=5',
                      e.a.x < -51 ? '#page=5' : '#page=6',
                    ),
              walk_reference: 'https://www.youtube.com/watch?v=1WGtg72nclg&t=847s'.replace(
                '847s',
                (e.kind === 'galleryB'
                  ? 1277
                  : e.kind === 'eastHall'
                    ? 1237
                    : e.kind === 'eastBend'
                      ? 1215
                      : e.kind === 'windowStair'
                        ? 1197
                        : e.a.x < -51 || e.kind === 'lowerTurn'
                          ? 1157
                          : e.a.x < 60
                            ? 1067
                            : e.kind === 'courtyard'
                              ? 1027
                              : e.kind === 'skylight'
                                ? 987
                                : e.kind === 'atriumStair'
                                  ? 947
                                  : e.kind === 'citeDoors'
                                    ? 927
                                    : e.kind === 'mosaic'
                                      ? 912
                                      : 847) + 's',
              ),
              ...(['eastBend', 'windowStair', 'lowerStair', 'lowerTurn'].includes(e.kind)
                ? {
                    level_reference:
                      'https://www.openstreetmap.org/way/' +
                      {
                        eastBend: 1319307857,
                        windowStair: 1319307855,
                        lowerStair: 1319307840,
                        lowerTurn: 1319307838,
                      }[e.kind],
                    uncertainty:
                      'Landing dimensions are approximate. Bearing and level order follow the photos and film.',
                  }
                : {}),
              ...(e.a.x > 99 && e.a.x < 194
                ? { station_walk: 'https://www.youtube.com/watch?v=sUckZSv8caQ&t=239s' }
                : {}),
              ...(e.a.x < -51
                ? {
                    photo_reference:
                      'https://tokyoexcess.blogspot.com/2026/11/my-visit-to-montreals-reso-or.html',
                  }
                : e.kind === 'mosaic'
                  ? {
                      photo_reference:
                        'https://montrealinpictures.com/blog/2012/02/27/project-365-day-58/',
                    }
                  : {}),
            }
          : {}),
        ...((e.id >= vestibuleA.id && e.id < palais.id && e.kind !== 'metro') || e.b === victoria
          ? {
              plan_reference:
                e.kind === 'riopelle' || e.kind === 'palLift' || e.kind === 'palTop'
                  ? 'https://congresmtl.com/pdf/Plan_Niveau_1_Palais_Montreal_DET_FR.pdf'
                  : e.id < victoria.id
                    ? registration.square.source
                    : e.kind === 'citron' || e.kind === 'palSteps'
                      ? 'https://sigma.iimas.unam.mx/laura/PastCourses/math363-w16/pdf/363/parcours-souterrain_feb2016.pdf#page=8'
                      : 'https://sigma.iimas.unam.mx/laura/PastCourses/math363-w16/pdf/363/parcours-souterrain_feb2016.pdf#page=7',
              walk_reference:
                'https://www.youtube.com/watch?v=JbOc0n4TvKw&t=' +
                {
                  metro: 981,
                  stmStair: 974,
                  cdpRamp: 967,
                  cdpWhite: e.a.x < 239 ? 947 : 932,
                  cdpBlue: 921,
                  rotunda: 900,
                  cdpEast: 871,
                  cdpDay: 845,
                  cdpHall: 815,
                  cdpJunction: 790,
                  palSteps: 769,
                  citron: 759,
                  palLift: 735,
                  palTop: 730,
                  riopelle: 718,
                }[e.kind] +
                's',
              ...((e.kind === 'cdpRamp' || e.kind === 'cdpWhite') && e.a.x < 239
                ? {
                    level_reference: 'https://www.openstreetmap.org/way/1319982853',
                    uncertainty:
                      'Straight ramp visible in film. Model extends up to 1.81 m outside the drawn STM corner.',
                  }
                : {}),
              ...(e.id < victoria.id
                ? { station_walk: 'https://www.youtube.com/watch?v=1WGtg72nclg&t=849s' }
                : {
                    photo_reference:
                      'https://mesquartiers.wordpress.com/2016/02/17/montreal-souterrain/',
                  }),
              ...(e.kind === 'rotunda'
                ? { second_walk: 'https://www.youtube.com/watch?v=sUckZSv8caQ&t=193s' }
                : {}),
            }
          : {}),
        ...(e.id >= palais.id && e.id < armes.id
          ? {
              plan_reference: 'https://congresmtl.com/pdf/Plan_Niveau_1_Palais_Montreal_DET_FR.pdf',
              ...(e.kind === 'garden'
                ? { photo_reference: 'https://ccxa.ca/fr/projets/nature-legere/' }
                : e.a.x > 640
                  ? { photo_reference: 'https://www.railfans.ca/metro/content/stations/place-d-armes' }
                  : {}),
              walk_reference:
                'https://www.youtube.com/watch?v=vDgMu6u6eps&t=' +
                {
                  riopelle: 102,
                  garden: 167,
                  foyer: 207,
                  tickets: 262,
                  galerie: 297,
                  portal: 327,
                  seuil: 352,
                  palier: 357,
                  sortie: 362,
                  marche: 362,
                  fare: 362,
                }[e.kind] +
                's',
              reverse_walk:
                'https://www.youtube.com/watch?v=JbOc0n4TvKw&t=' +
                (e.a.x < 550 ? 509 : e.a.x < 620 ? 489 : e.a.x < 640 ? 469 : 449) +
                's',
            }
          : {}),
        ...(e.kind === 'exit'
          ? {
              plan_reference: e.a.x < 667 ? groundPlan : registration.armes.source,
              ...(e.a.x < 667
                ? {
                    method:
                      'BGIS ground floor, p. 2. Aisle between grid rows v=330 and 347, past the angled end of 015. Fit to six STM controls. Finishes estimated.',
                    junction_view: 'https://www.youtube.com/watch?v=vDgMu6u6eps&t=590s',
                    orientation_plan: streetRefs.plan,
                  }
                : {
                    photo_reference:
                      'https://ocpm.qc.ca/sites/default/files/pdf/P119/7-6_estelle_mi.pdf#page=8',
                    street_view: views[6].url,
                  }),
            }
          : {}),
        ...(e.kind === 'outside' || e.kind === 'street'
          ? {
              street_view:
                views[e.a.x < 727 ? 0 : e.a.x < 729 ? 1 : e.a.x < 747 ? 2 : e.a.x < 780 ? 3 : 4].url,
              ...(e.b === chinatown ? { end_view: views[5].url } : {}),
              photo_reference: streetRefs.photo,
              walk_reference:
                streetRefs.summer +
                (e.a.x < 729 ? 202 : e.a.x < 747 ? 191 : e.a.x < 776 ? 454 : 484) +
                's',
              reverse_walk: streetTour,
            }
          : {}),
        ...(e.id >= armes.id && e.id < atrium.id
          ? {
              plan_reference:
                'https://sigma.iimas.unam.mx/laura/PastCourses/math363-w16/pdf/363/parcours-souterrain_feb2016.pdf#page=8',
              photo_reference:
                'https://tokyoexcess.blogspot.com/2026/11/my-visit-to-montreals-reso-or.html',
              walk_reference:
                e.kind === 'guyAtrium'
                  ? 'https://www.youtube.com/watch?v=JbOc0n4TvKw&t=309s'
                  : 'https://www.youtube.com/watch?v=vDgMu6u6eps&t=' +
                    {
                      palier: 369,
                      viaductLift: 389,
                      viaduct: 409,
                      coteSteps: 474,
                      coteTurn: 489,
                      cote: 499,
                      coteDoor: 519,
                      guyBase: 539,
                      guyLift: 559,
                      guyTop: 579,
                      guy: 589,
                    }[e.kind] +
                    's',
              reverse_walk:
                'https://www.youtube.com/watch?v=JbOc0n4TvKw&t=' +
                (e.a.z > 581 ? 389 : e.a.z > 563 ? 369 : e.a.z > 505 ? 349 : 319) +
                's',
            }
          : {}),
        ...(e.id >= atrium.id && e.id < plaza.id
          ? {
              plan_reference:
                e.a.z > 330
                  ? 'https://sigma.iimas.unam.mx/laura/PastCourses/math363-w16/pdf/363/parcours-souterrain_feb2016.pdf#page=8'
                  : 'https://www.ccmm.ca/~/media/Files/PDF-Section/2021/jaime-travailler-au-centre-ville/Complexe_Desjardins_2021.pdf?la=en#page=4',
              photo_reference:
                'https://tokyoexcess.blogspot.com/2026/11/my-visit-to-montreals-reso-or.html',
              walk_reference:
                e.a.z > 329.2
                  ? 'https://www.youtube.com/watch?v=JbOc0n4TvKw&t=' +
                    { guyAtrium: 309, northGallery: 301, northBank: 276, northLobby: 266, link: 246 }[
                      e.kind
                    ] +
                    's'
                  : e.kind === 'plaza'
                    ? 'https://www.youtube.com/watch?v=JbOc0n4TvKw&t=171s'
                    : 'https://www.youtube.com/watch?v=Ee2oujB5L8A&t=' +
                      { desEntry: 814, desBank: 809, desGallery: e.a.z > 297 ? 804 : 774 }[e.kind] +
                      's',
              ...(['desEntry', 'desBank'].includes(e.kind)
                ? {
                    level_reference: 'https://www.openstreetmap.org/way/1340158376',
                    photo_detail:
                      'Stop 9, IMG_8736. Glass lift, flanking lightboxes, clear left aisle. Dimensions approximate.',
                  }
                : {}),
            }
          : {}),
        environment: planFor(e) ? 'indoor' : 'outdoor',
        alignment: e.section.confidence,
        from: e.a.id,
        to: e.b.id,
        metres: +e.length.toFixed(2),
        plan_metres: +e.d.toFixed(2),
        estimated_rise_m: +e.rise.toFixed(2),
      },
      geometry: { type: 'LineString', coordinates: [lonLat(e.a), lonLat(e.b)] },
    })),
    ...[...stations, gallery, atrium].map((n) => ({
      type: 'Feature',
      properties: {
        node: n.id,
        name: n === atrium ? 'Guy-Favreau · Atrium' : n === gallery ? 'Galerie PVM' : n.mark,
      },
      geometry: { type: 'Point', coordinates: lonLat(n) },
    })),
  ],
}
writeFileSync(
  process.argv[2] || 'dist/Montreal-RESO.geojson',
  JSON.stringify(collection, null, 2) + '\n',
)
console.table(collection.walks.map(({ inferred_sections, ...summary }) => summary))
console.log('Outside', itinerary(door, chinatown).length.toFixed(1), 'm')
