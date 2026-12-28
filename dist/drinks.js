(() => {
  const drinks = [
    {
      id: 'drink-alice-kyteler', name: 'Alice Kyteler', source: 'https://www.timisoaratastingtour.ro/bauturi/alice-kyteler',
      lat: 45.758415, lng: 21.2293848, address: 'Piața Unirii 9, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.758415,21.2293848', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=Alice+Kyteler+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Witch Tonic', description: 'Un cocktail pe bază de gin, cu note delicate de migdale, pentru o combinație aromată, fresh și ușor misterioasă.',
      image: 'images/alice-kyteler.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/89515MT9_1537.jpg', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-atelier-d-experience', name: 'Atelier D experience', source: 'https://www.timisoaratastingtour.ro/bauturi/atelier-d-experience',
      lat: 45.7551228, lng: 21.227984, address: 'Strada Dimitrie Cantemir 1, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.7551228,21.227984', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=Atelier+d%27experience+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Bega Breeze', description: 'Gin, aloe vera și violete într-un cocktail fresh, floral și delicat, cu un aer de vară și o culoare care face jumătate din treabă.',
      image: 'images/atelier-d-experience.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/38699MT9_2528.jpg', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-ayahuasca', name: 'Ayahuasca', source: 'https://www.timisoaratastingtour.ro/bauturi/ayahuasca',
      lat: 45.7578621, lng: 21.2254455, address: 'Strada Gheorghe Lazăr 8, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.7578621,21.2254455', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=Ayahuasca+Coffee+%26+Piscobar+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Cocktail Peruvian Pisco', description: 'Un cocktail cu Pisco, spiritul emblematic al Peruului, cu un profil fresh și aromat, perfect pentru cei care vor să descopere o altă față a cocktailurilor clasice.',
      image: 'images/ayahuasca.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/61337MT9_3433.jpg', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-baroque', name: 'Baroque', source: 'https://www.timisoaratastingtour.ro/bauturi/baroque',
      lat: 45.7575303, lng: 21.2299777, address: 'Piața Unirii 14, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.7575303,21.2299777', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=Baroque+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Gin Ruby Brew', description: 'Gin și cold brew într-un mix neașteptat, cu note de cafea și un profil intens, dar echilibrat.',
      image: 'images/baroque.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/73510MT9_9837.jpg', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-bereta', name: 'Bereta', source: 'https://www.timisoaratastingtour.ro/bauturi/bereta',
      lat: 45.7579584, lng: 21.2261448, address: 'Strada Mărășești 12, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.7579584,21.2261448', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=Bereta+Taproom%26Bottleshop+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Smoothie Sour 200 ml', description: 'O bere sour cu textură catifelată și note fructate, gândită pentru cei care preferă berile cu personalitate și un profil mai fresh.',
      image: 'images/bereta.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/16506MT9_3038.jpg', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-darc-atelier', name: 'D`arc Atelier', source: 'https://www.timisoaratastingtour.ro/bauturi/d-arc-atelier',
      lat: 45.7583425, lng: 21.2280373, address: 'Piața Unirii 5, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.7583425,21.2280373', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=D%27arc+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Velvet Strawberry Colada', description: 'Un cocktail cu lichior Bumbu, suc de ananas, sweet & sour și piure de căpșuni. Fructat și fresh, cu un echilibru între dulceața ananasului și căpșunilor și nota ușor acidulată a mixului.',
      image: 'images/darc-atelier.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/69860MT9_2810.jpg', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-hype', name: 'Hype', source: 'https://www.timisoaratastingtour.ro/bauturi/hype',
      lat: 45.7576618, lng: 21.2272643, address: 'Strada Gheorghe Lazăr 4, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.7576618,21.2272643', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=Hype+Culture+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Hype Velvet Monkey', description: 'Poți alege una dintre cele două variante ale cocktailului: varianta cu alcool sau varianta N.A., fără alcool. Două versiuni ale aceleiași combinații, în funcție de ce preferi.',
      image: 'images/hype.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/11404MT9_2110.jpg', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-irish-pub', name: 'Irish Pub', source: 'https://www.timisoaratastingtour.ro/bauturi/irish-pub',
      lat: 45.7568376, lng: 21.2305884, address: 'Strada General Traian Doda 1, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.7568376,21.2305884', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=Irish+Public+House+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Shot Irish Spirit', description: 'Un shot cu personalitate, inspirat de spiritul irlandez și făcut pentru cei care vor să înceapă experiența cu ceva scurt și intens.',
      image: 'images/irish-pub.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/51540MT8_5058.jpg', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-le-dome', name: 'Le Dome', source: 'https://www.timisoaratastingtour.ro/bauturi/le-dome',
      lat: 45.7584064, lng: 21.2298855, address: 'Piața Unirii 11, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.7584064,21.2298855', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=Le+Dome+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Kir Royal / Cinderella', description: 'Ai de ales între două variante: Kir Royal, varianta cu alcool, sau Cinderella, varianta fără alcool. Două cocktailuri diferite, pentru aceeași idee de răsfăț la pahar.',
      image: 'images/le-dome.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/17991MT9_0986.jpg', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-matcha-ty', name: 'Matcha Ty', source: 'https://www.timisoaratastingtour.ro/bauturi/matcha-ty',
      lat: 45.7563924, lng: 21.2307433, address: 'Strada Eugeniu de Savoya 1, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.7563924,21.2307433', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=MatchaTy+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Crushed Lychee Matcha', description: 'Matcha cu note delicate de lychee, într-o combinație fresh și fructată, care echilibrează gustul vegetal al matcha-ului cu dulceața aromată a fructului.',
      image: 'images/matcha-ty.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/55686MT9_9076.jpg', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-nava-pelican', name: 'Nava Pelican', source: 'https://www.timisoaratastingtour.ro/bauturi/nava-pelican',
      lat: 45.7488589, lng: 21.224838, address: 'Podul Mihai Viteazu, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.7488589,21.224838', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=Pelican+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Shot Brain Damage', description: 'Un shot cu lichior de piersici, Baileys și sirop de grenadine, cu un profil dulce, cremos și fructat.',
      image: 'images/nava-pelican.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/92401MT9_3017.jpg', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-reciproc', name: 'Reciproc', source: 'https://www.timisoaratastingtour.ro/bauturi/reciproc',
      lat: 45.7574398, lng: 21.2333753, address: 'Piața Ionel I. C. Brătianu, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.7574398,21.2333753', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=Reciproc+Caf%C3%A9+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Tap Beer Independent', description: 'Poți alege una dintre cele trei variante: Pils, Weiss sau Helles, fiecare cu propriul profil de gust, de la caracterul mai fresh și ușor amar al unui Pils până la notele mai blânde și maltate ale unui Helles.',
      image: 'images/reciproc.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/90MT8_3402.jpg', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-stage-pub', name: 'Stage Pub', source: 'https://www.timisoaratastingtour.ro/bauturi/stage-pub',
      lat: 45.7563182, lng: 21.2286793, address: 'Strada Florimund Mercy 3, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.7563182,21.2286793', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=Stage+Pub+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Honey Berry Fizz', description: 'Un cocktail cu Jack Daniel’s Honey, cu note dulci și fructate, completate de o doză de prospețime și un finish ușor acidulat. O combinație echilibrată între caracterul whiskey-ului și aromele de fructe de pădure.',
      image: 'images/stage-pub.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/12594MT9_2375.jpg', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-storia', name: 'Storia', source: 'https://www.timisoaratastingtour.ro/bauturi/storia',
      lat: 45.7566508, lng: 21.2282289, address: 'Strada Eugeniu de Savoya 11, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.7566508,21.2282289', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=STORIA+Dance+Bar+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Rum & Mango', description: 'Un cocktail cu Bacardi alb și sirop de mango, cu un profil fructat și dulce, echilibrat de caracterul discret al romului. Simplu, fresh și ușor de savurat.',
      image: 'images/storia.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/3662file_0000000082d0820a806b343f58f476de.png', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-charlatans-pub', name: 'The Charlatan`s Pub', source: 'https://www.timisoaratastingtour.ro/bauturi/the-charlatan-s-pub',
      lat: 45.7585581, lng: 21.2271803, address: 'Strada Emanoil Ungureanu 15, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.7585581,21.2271803', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=The+Charlatan%27s+Pub+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'JACK PINE-APPLE', description: 'Jack Apple, suc de lămâie, suc de ananas, apă tonică și frunză de busuioc. Un cocktail fresh, cu note fructate și o ușoară aciditate, completat de aroma subtilă de busuioc.',
      image: 'images/charlatans-pub.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/74430Screenshot-2025-09-16-105126.jpg', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-toffee-coffee', name: 'Toffee Coffee', source: 'https://www.timisoaratastingtour.ro/bauturi/toffee-coffee',
      lat: 45.7569211, lng: 21.2298873, address: 'Strada Episcop Augustin Pacha 8, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.7569211,21.2298873', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=Toffee+Coffee+TM+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Açai Smoothie', description: 'Un smoothie fresh și fructat, cu textura cremoasă specifică açaiului și un gust natural, ușor acrișor. O băutură răcoritoare, potrivită pentru cei care preferă combinațiile cu fructe.',
      image: 'images/toffee-coffee.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/80594WhatsApp-Image-2026-09-19-at-14.27.24.jpeg', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-tucano-venezuela', name: 'Tucano Coffee Venezuela Iullius Town', source: 'https://www.timisoaratastingtour.ro/bauturi/tucano-coffee-venezuela-iullius-town',
      lat: 45.7658308, lng: 21.2292203, address: 'Strada Aristide Demetriade 1, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.7658308,21.2292203', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=Tucano+Coffee+Venezuela+Iullius+Town+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Aqua Mango Matcha', description: 'Matcha preparată cu Aqua Carpatica Flavours cu aromă de mango, o combinație fresh și fructată, în care gustul vegetal al matcha-ului este completat de aroma dulce și tropicală a mango-ului.',
      image: 'images/tucano-venezuela.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/61267MT9_5702.jpg', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-tucano-mexico', name: 'Tucano Coffee Mexico Piața Unirii', source: 'https://www.timisoaratastingtour.ro/bauturi/tucano-coffee-mexico-piata-unirii',
      lat: 45.756735, lng: 21.2272694, address: 'Strada Emanoil Ungureanu 2, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.756735,21.2272694', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=Tucano+Coffee+Mexico+Piata+Unirii+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Ice Latte + Carrot Cake', description: 'Combinația dintre un ice latte rece și cremos și o felie de carrot cake cu aromă de scorțișoară și textură fragedă. Un duo echilibrat între cafea, condimente calde și dulceață.',
      image: 'images/tucano-mexico.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/6624MT9_1636.jpg', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-wizards', name: 'Wizards', source: 'https://www.timisoaratastingtour.ro/bauturi/wizards',
      lat: 45.7543334, lng: 21.2282649, address: 'Strada János Bolyai, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.7543334,21.2282649', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=Wizards+Pub+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Peach Ring Margarita', description: 'O margarita cu un twist fructat, inspirată de gustul dulce și ușor acrișor al bomboanelor Peach Ring. O variantă jucăușă a unui cocktail clasic, cu un profil fresh și dulce-acrișor.',
      image: 'images/wizards.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/37171MT9_0193.jpg', category: 'bauturi', type: 'drink'
    },
    {
      id: 'drink-zai-miniature', name: 'Zai Miniature', source: 'https://www.timisoaratastingtour.ro/bauturi/zai-miniature',
      lat: 45.7584072, lng: 21.2296875, address: 'Piața Unirii 11, Timișoara',
      navigation: 'https://www.google.com/maps/search/?api=1&query=45.7584072,21.2296875', coordinateSource: 'https://www.google.com/maps/search/?api=1&query=zai+mini-a-ture+Timisoara', coordinateMethod: 'google-maps-place',
      dish: 'Mezcalita a la Zai', description: 'Mezcal infuzat cu ananas și castravete, îndulcit cu sirop de miere și echilibrat cu suc de lime. Un cocktail cu note afumate, fructate și fresh, în care dulceața și aciditatea se completează foarte bine.',
      image: 'images/zai-miniature.webp', imageSource: 'https://www.timisoaratastingtour.ro/imagini/1200x1200/26400MT9_1220--1-.jpg', category: 'bauturi', type: 'drink'
    }
  ];

  window.RESTAURANTS = [...(window.RESTAURANTS || []), ...drinks];
  window.FOOD_CATEGORIES = [...(window.FOOD_CATEGORIES || []), { id: 'bauturi', label: 'Băuturi' }];
})();
