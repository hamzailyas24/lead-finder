// Maps our business categories to OpenStreetMap tag queries used in Overpass.
// Each entry is a list of "key=value" tag filters (OR'd together).
export const CATEGORY_OSM_TAGS = {
  Restaurants: ['amenity=restaurant'],
  Cafes: ['amenity=cafe'],
  Clinics: ['amenity=clinic', 'healthcare=clinic'],
  Hospitals: ['amenity=hospital'],
  'Medical Centers': ['healthcare=centre', 'amenity=doctors'],
  'Dental Clinics': ['amenity=dentist'],
  Gyms: ['leisure=fitness_centre'],
  'Fitness Centers': ['leisure=fitness_centre', 'sport=fitness'],
  'Real Estate Agencies': ['office=estate_agent'],
  Hotels: ['tourism=hotel'],
  'Travel Agencies': ['office=travel_agent'],
  'Car Rental': ['amenity=car_rental'],
  'Car Wash': ['shop=car_wash', 'amenity=car_wash'],
  'Beauty Salons': ['shop=beauty'],
  Barbers: ['shop=hairdresser'],
  Spas: ['leisure=spa', 'shop=massage'],
  Schools: ['amenity=school'],
  Colleges: ['amenity=college'],
  Universities: ['amenity=university'],
  'Law Firms': ['office=lawyer'],
  'Construction Companies': ['office=construction_company', 'craft=builder'],
  'Maintenance Companies': ['craft=building_maintenance'],
  'Cleaning Companies': ['office=cleaning'],
  'Security Companies': ['office=security'],
  'Courier Companies': ['amenity=courier', 'office=logistics'],
  'Retail Shops': ['shop=yes', 'shop=general'],
  Supermarkets: ['shop=supermarket'],
  'Electronics Stores': ['shop=electronics'],
  'Furniture Stores': ['shop=furniture'],
  'Pet Shops': ['shop=pet'],
  Pharmacies: ['amenity=pharmacy'],
  Bakeries: ['shop=bakery'],
  'Jewelry Stores': ['shop=jewelry'],
  'Fashion Stores': ['shop=clothes', 'shop=boutique'],
  'Home Decor': ['shop=interior_decoration'],
  'Sports Stores': ['shop=sports'],
  'Logistics Companies': ['office=logistics', 'shop=logistics'],
  'Accounting Firms': ['office=accountant'],
  'Marketing Agencies': ['office=advertising_agency', 'office=marketing'],
  'Event Companies': ['office=event_management'],
  'Photography Studios': ['shop=photo', 'craft=photographer'],
  'Wedding Planners': ['office=wedding_planner'],
};

export function tagsForCategories(categories) {
  const tags = new Set();
  for (const cat of categories) {
    const list = CATEGORY_OSM_TAGS[cat];
    if (list) list.forEach((t) => tags.add(t));
  }
  return Array.from(tags);
}
