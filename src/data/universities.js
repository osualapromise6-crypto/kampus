// Campus anchors. Coordinates are approximate real-world lat/lng.
export const UNIVERSITIES = [
  { id: 'oau', name: 'Obafemi Awolowo University', short: 'OAU', city: 'Ile-Ife', state: 'Osun', lat: 7.5181, lng: 4.5284, students: 35000 },
  { id: 'unilag', name: 'University of Lagos', short: 'UNILAG', city: 'Akoka, Lagos', state: 'Lagos', lat: 6.5158, lng: 3.3898, students: 57000 },
  { id: 'ui', name: 'University of Ibadan', short: 'UI', city: 'Ibadan', state: 'Oyo', lat: 7.4433, lng: 3.8969, students: 33000 },
  { id: 'unn', name: 'University of Nigeria, Nsukka', short: 'UNN', city: 'Nsukka', state: 'Enugu', lat: 6.8664, lng: 7.4056, students: 36000 },
  { id: 'abu', name: 'Ahmadu Bello University', short: 'ABU', city: 'Zaria', state: 'Kaduna', lat: 11.1497, lng: 7.6494, students: 48000 },
  { id: 'futa', name: 'Federal University of Technology, Akure', short: 'FUTA', city: 'Akure', state: 'Ondo', lat: 7.3009, lng: 5.1355, students: 22000 },
  { id: 'covenant', name: 'Covenant University', short: 'CU', city: 'Ota', state: 'Ogun', lat: 6.6718, lng: 3.1583, students: 9000 },
  { id: 'uniben', name: 'University of Benin', short: 'UNIBEN', city: 'Benin City', state: 'Edo', lat: 6.3986, lng: 5.6145, students: 40000 },
];

export const uniById = (id) => UNIVERSITIES.find((u) => u.id === id);
