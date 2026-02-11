// Türkiye İl ve İlçe Verileri
const turkeyLocations = {
  "Adana": {
    lat: 37.0,
    lng: 35.3213,
    districts: ["Seyhan", "Çukurova", "Yüreğir", "Sarıçam", "Ceyhan", "Kozan", "İmamoğlu", "Karaisalı", "Aladağ", "Feke", "Pozantı", "Saimbeyli", "Tufanbeyli", "Yumurtalık", "Karataş"]
  },
  "Adıyaman": {
    lat: 37.7648,
    lng: 38.2786,
    districts: ["Merkez", "Besni", "Kahta", "Gölbaşı", "Gerger", "Çelikhan", "Samsat", "Sincik", "Tut"]
  },
  "Afyonkarahisar": {
    lat: 38.7507,
    lng: 30.5567,
    districts: ["Merkez", "Sandıklı", "Dinar", "Bolvadin", "Emirdağ", "Çay", "Sultandağı", "İhsaniye", "Sinanpaşa", "Şuhut", "Başmakçı", "Bayat", "İscehisar", "Çobanlar", "Dazkırı", "Evciler", "Hocalar", "Kızılören"]
  },
  "Ağrı": {
    lat: 39.7191,
    lng: 43.0503,
    districts: ["Merkez", "Doğubayazıt", "Patnos", "Eleşkirt", "Diyadin", "Tutak", "Hamur", "Taşlıçay"]
  },
  "Amasya": {
    lat: 40.6499,
    lng: 35.8353,
    districts: ["Merkez", "Merzifon", "Suluova", "Taşova", "Göynücek", "Gümüşhacıköy", "Hamamözü"]
  },
  "Ankara": {
    lat: 39.9334,
    lng: 32.8597,
    districts: ["Çankaya", "Keçiören", "Mamak", "Etimesgut", "Sincan", "Yenimahalle", "Altındağ", "Pursaklar", "Gölbaşı", "Polatlı", "Çubuk", "Beypazarı", "Haymana", "Şereflikoçhisar", "Kızılcahamam", "Nallıhan", "Akyurt", "Elmadağ", "Kalecik", "Kazan", "Bala", "Ayaş", "Güdül", "Evren", "Çamlıdere"]
  },
  "Antalya": {
    lat: 36.8969,
    lng: 30.7133,
    districts: ["Muratpaşa", "Konyaaltı", "Kepez", "Aksu", "Döşemealtı", "Alanya", "Manavgat", "Serik", "Kumluca", "Kaş", "Kemer", "Finike", "Gazipaşa", "Demre", "Elmalı", "Korkuteli", "Akseki", "Gündoğmuş", "İbradı"]
  },
  "Artvin": {
    lat: 41.1828,
    lng: 41.8183,
    districts: ["Merkez", "Hopa", "Borçka", "Arhavi", "Şavşat", "Yusufeli", "Ardanuç", "Murgul"]
  },
  "Aydın": {
    lat: 37.8560,
    lng: 27.8416,
    districts: ["Efeler", "Nazilli", "Söke", "Kuşadası", "Didim", "Çine", "Germencik", "İncirliova", "Bozdoğan", "Sultanhisar", "Buharkent", "Karacasu", "Karpuzlu", "Koçarlı", "Köşk", "Yenipazar", "Kuyucak"]
  },
  "Balıkesir": {
    lat: 39.6484,
    lng: 27.8826,
    districts: ["Altıeylül", "Karesi", "Bandırma", "Edremit", "Gönen", "Burhaniye", "Ayvalık", "Bigadiç", "Susurluk", "Erdek", "Havran", "Dursunbey", "İvrindi", "Sındırgı", "Manyas", "Savaştepe", "Kepsut", "Balya", "Marmara"]
  },
  "Bilecik": {
    lat: 40.0567,
    lng: 30.0665,
    districts: ["Merkez", "Bozüyük", "Söğüt", "Osmaneli", "Pazaryeri", "Gölpazarı", "İnhisar", "Yenipazar"]
  },
  "Bingöl": {
    lat: 38.8854,
    lng: 40.4980,
    districts: ["Merkez", "Genç", "Solhan", "Karlıova", "Adaklı", "Kiğı", "Yayladere", "Yedisu"]
  },
  "Bitlis": {
    lat: 38.4006,
    lng: 42.1095,
    districts: ["Merkez", "Tatvan", "Ahlat", "Güroymak", "Adilcevaz", "Hizan", "Mutki"]
  },
  "Bolu": {
    lat: 40.7360,
    lng: 31.6061,
    districts: ["Merkez", "Gerede", "Mudurnu", "Göynük", "Mengen", "Seben", "Kıbrıscık", "Dörtdivan", "Yeniçağa"]
  },
  "Burdur": {
    lat: 37.7203,
    lng: 30.2906,
    districts: ["Merkez", "Bucak", "Gölhisar", "Yeşilova", "Ağlasun", "Çavdır", "Tefenni", "Altınyayla", "Çeltikçi", "Karamanlı", "Kemer"]
  },
  "Bursa": {
    lat: 40.1885,
    lng: 29.0610,
    districts: ["Osmangazi", "Nilüfer", "Yıldırım", "İnegöl", "Gemlik", "Mudanya", "Mustafakemalpaşa", "Karacabey", "Orhangazi", "Gürsu", "Kestel", "İznik", "Yenişehir", "Orhaneli", "Keles", "Büyükorhan", "Harmancık"]
  },
  "Çanakkale": {
    lat: 40.1553,
    lng: 26.4142,
    districts: ["Merkez", "Biga", "Çan", "Gelibolu", "Ezine", "Ayvacık", "Bayramiç", "Lapseki", "Yenice", "Eceabat", "Gökçeada", "Bozcaada"]
  },
  "Çankırı": {
    lat: 40.6013,
    lng: 33.6134,
    districts: ["Merkez", "Çerkeş", "Ilgaz", "Kurşunlu", "Şabanözü", "Yapraklı", "Orta", "Atkaracalar", "Bayramören", "Eldivan", "Kızılırmak", "Korgun"]
  },
  "Çorum": {
    lat: 40.5506,
    lng: 34.9556,
    districts: ["Merkez", "Sungurlu", "Osmancık", "Alaca", "İskilip", "Bayat", "Kargı", "Mecitözü", "Ortaköy", "Dodurga", "Laçin", "Oğuzlar", "Uğurludağ", "Boğazkale"]
  },
  "Denizli": {
    lat: 37.7765,
    lng: 29.0864,
    districts: ["Merkezefendi", "Pamukkale", "Çivril", "Acıpayam", "Tavas", "Buldan", "Sarayköy", "Çal", "Honaz", "Güney", "Kale", "Çardak", "Babadağ", "Bekilli", "Bozkurt", "Baklan", "Beyağaç", "Serinhisar"]
  },
  "Diyarbakır": {
    lat: 37.9144,
    lng: 40.2306,
    districts: ["Bağlar", "Kayapınar", "Sur", "Yenişehir", "Bismil", "Ergani", "Çınar", "Silvan", "Lice", "Kulp", "Dicle", "Hani", "Hazro", "Eğil", "Kocaköy", "Çermik", "Çüngüş"]
  },
  "Edirne": {
    lat: 41.6818,
    lng: 26.5623,
    districts: ["Merkez", "Keşan", "Uzunköprü", "İpsala", "Havsa", "Enez", "Meriç", "Süloğlu", "Lalapaşa"]
  },
  "Elazığ": {
    lat: 38.6810,
    lng: 39.2264,
    districts: ["Merkez", "Kovancılar", "Karakoçan", "Palu", "Baskil", "Sivrice", "Maden", "Arıcak", "Keban", "Ağın", "Alacakaya"]
  },
  "Erzincan": {
    lat: 39.7500,
    lng: 39.5000,
    districts: ["Merkez", "Tercan", "Üzümlü", "Refahiye", "Çayırlı", "Kemah", "İliç", "Kemaliye", "Otlukbeli"]
  },
  "Erzurum": {
    lat: 39.9043,
    lng: 41.2679,
    districts: ["Yakutiye", "Palandöken", "Aziziye", "Oltu", "Horasan", "Pasinler", "Hınıs", "Karayazı", "Tekman", "Aşkale", "İspir", "Tortum", "Şenkaya", "Narman", "Olur", "Çat", "Karaçoban", "Köprüköy", "Pazaryolu", "Uzundere"]
  },
  "Eskişehir": {
    lat: 39.7767,
    lng: 30.5206,
    districts: ["Odunpazarı", "Tepebaşı", "Sivrihisar", "Çifteler", "Mahmudiye", "Alpu", "Beylikova", "İnönü", "Sarıcakaya", "Seyitgazi", "Günyüzü", "Han", "Mihalgazi", "Mihalıççık"]
  },
  "Gaziantep": {
    lat: 37.0662,
    lng: 37.3833,
    districts: ["Şahinbey", "Şehitkamil", "Nizip", "İslahiye", "Nurdağı", "Oğuzeli", "Araban", "Yavuzeli", "Karkamış"]
  },
  "Giresun": {
    lat: 40.9128,
    lng: 38.3895,
    districts: ["Merkez", "Bulancak", "Görele", "Espiye", "Tirebolu", "Keşap", "Piraziz", "Dereli", "Eynesil", "Şebinkarahisar", "Alucra", "Güce", "Yağlıdere", "Çamoluk", "Çanakçı", "Doğankent"]
  },
  "Gümüşhane": {
    lat: 40.4386,
    lng: 39.5086,
    districts: ["Merkez", "Kelkit", "Şiran", "Torul", "Kürtün", "Köse"]
  },
  "Hakkari": {
    lat: 37.5833,
    lng: 43.7333,
    districts: ["Merkez", "Yüksekova", "Şemdinli", "Çukurca", "Derecik"]
  },
  "Hatay": {
    lat: 36.4018,
    lng: 36.3498,
    districts: ["Antakya", "Defne", "İskenderun", "Dörtyol", "Samandağ", "Kırıkhan", "Reyhanlı", "Altınözü", "Arsuz", "Belen", "Erzin", "Hassa", "Kumlu", "Payas", "Yayladağı"]
  },
  "Isparta": {
    lat: 37.7648,
    lng: 30.5566,
    districts: ["Merkez", "Yalvaç", "Eğirdir", "Şarkikaraağaç", "Gelendost", "Senirkent", "Keçiborlu", "Uluborlu", "Sütçüler", "Aksu", "Gönen", "Atabey", "Yenişarbademli"]
  },
  "Mersin": {
    lat: 36.8121,
    lng: 34.6415,
    districts: ["Akdeniz", "Mezitli", "Toroslar", "Yenişehir", "Tarsus", "Silifke", "Erdemli", "Anamur", "Mut", "Gülnar", "Aydıncık", "Bozyazı", "Çamlıyayla"]
  },
  "İstanbul": {
    lat: 41.0082,
    lng: 28.9784,
    districts: ["Kadıköy", "Beşiktaş", "Üsküdar", "Bakırköy", "Şişli", "Beyoğlu", "Fatih", "Ataşehir", "Maltepe", "Kartal", "Pendik", "Tuzla", "Ümraniye", "Sancaktepe", "Sultanbeyli", "Çekmeköy", "Beykoz", "Adalar", "Sarıyer", "Eyüpsultan", "Kağıthane", "Gaziosmanpaşa", "Bayrampaşa", "Esenler", "Güngören", "Bağcılar", "Bahçelievler", "Küçükçekmece", "Başakşehir", "Avcılar", "Esenyurt", "Beylikdüzü", "Büyükçekmece", "Arnavutköy", "Çatalca", "Silivri", "Sultanahmet", "Zeytinburnu", "Sultangazi"]
  },
  "İzmir": {
    lat: 38.4237,
    lng: 27.1428,
    districts: ["Konak", "Karşıyaka", "Bornova", "Buca", "Bayraklı", "Çiğli", "Gaziemir", "Karabağlar", "Narlıdere", "Balçova", "Güzelbahçe", "Urla", "Çeşme", "Seferihisar", "Menderes", "Torbalı", "Ödemiş", "Bergama", "Aliağa", "Tire", "Kemalpaşa", "Menemen", "Foça", "Dikili", "Kiraz", "Bayındır", "Selçuk", "Beydağ", "Karaburun", "Kınık"]
  },
  "Kars": {
    lat: 40.6167,
    lng: 43.1000,
    districts: ["Merkez", "Sarıkamış", "Kağızman", "Digor", "Selim", "Arpaçay", "Susuz", "Akyaka"]
  },
  "Kastamonu": {
    lat: 41.3887,
    lng: 33.7827,
    districts: ["Merkez", "Tosya", "Taşköprü", "İnebolu", "Araç", "Daday", "Cide", "Çatalzeytin", "Devrekani", "İhsangazi", "Küre", "Abana", "Azdavay", "Doğanyurt", "Hanönü", "Pınarbaşı", "Seydiler", "Şenpazar"]
  },
  "Kayseri": {
    lat: 38.7312,
    lng: 35.4787,
    districts: ["Melikgazi", "Kocasinan", "Talas", "Develi", "Yahyalı", "Bünyan", "Pınarbaşı", "Sarıoğlan", "Tomarza", "İncesu", "Yeşilhisar", "Felahiye", "Akkışla", "Hacılar", "Özvatan", "Sarız"]
  },
  "Kırklareli": {
    lat: 41.7333,
    lng: 27.2167,
    districts: ["Merkez", "Lüleburgaz", "Babaeski", "Vize", "Pınarhisar", "Demirköy", "Kofçaz", "Pehlivanköy"]
  },
  "Kırşehir": {
    lat: 39.1425,
    lng: 34.1709,
    districts: ["Merkez", "Kaman", "Mucur", "Çiçekdağı", "Akpınar", "Akçakent", "Boztepe"]
  },
  "Kocaeli": {
    lat: 40.8533,
    lng: 29.8815,
    districts: ["İzmit", "Gebze", "Darıca", "Körfez", "Derince", "Gölcük", "Çayırova", "Dilovası", "Başiskele", "Kartepe", "Kandıra", "Karamürsel"]
  },
  "Konya": {
    lat: 37.8667,
    lng: 32.4833,
    districts: ["Selçuklu", "Meram", "Karatay", "Ereğli", "Akşehir", "Beyşehir", "Seydişehir", "Cihanbeyli", "Kulu", "Çumra", "Ilgın", "Kadınhanı", "Sarayönü", "Bozkır", "Doğanhisar", "Hüyük", "Karapınar", "Yunak", "Altınekin", "Derebucak", "Derbent", "Emirgazi", "Güneysınır", "Hadim", "Halkapınar", "Taşkent", "Tuzlukçu", "Yalıhüyük", "Ahırlı", "Çeltik"]
  },
  "Kütahya": {
    lat: 39.4167,
    lng: 29.9833,
    districts: ["Merkez", "Tavşanlı", "Simav", "Gediz", "Emet", "Domaniç", "Altıntaş", "Aslanapa", "Çavdarhisar", "Dumlupınar", "Hisarcık", "Pazarlar", "Şaphane"]
  },
  "Malatya": {
    lat: 38.3552,
    lng: 38.3095,
    districts: ["Battalgazi", "Yeşilyurt", "Doğanşehir", "Akçadağ", "Darende", "Hekimhan", "Arguvan", "Arapgir", "Yazıhan", "Pütürge", "Kuluncak", "Kale", "Doğanyol"]
  },
  "Manisa": {
    lat: 38.6191,
    lng: 27.4289,
    districts: ["Şehzadeler", "Yunusemre", "Turgutlu", "Akhisar", "Salihli", "Soma", "Alaşehir", "Saruhanlı", "Kırkağaç", "Demirci", "Gördes", "Sarıgöl", "Köprübaşı", "Selendi", "Ahmetli", "Gölmarmara", "Kula"]
  },
  "Kahramanmaraş": {
    lat: 37.5858,
    lng: 36.9371,
    districts: ["Dulkadiroğlu", "Onikişubat", "Elbistan", "Afşin", "Göksun", "Türkoğlu", "Pazarcık", "Andırın", "Çağlayancerit", "Ekinözü", "Nurhak"]
  },
  "Mardin": {
    lat: 37.3212,
    lng: 40.7245,
    districts: ["Artuklu", "Kızıltepe", "Nusaybin", "Midyat", "Derik", "Mazıdağı", "Ömerli", "Dargeçit", "Savur", "Yeşilli"]
  },
  "Muğla": {
    lat: 37.2153,
    lng: 28.3636,
    districts: ["Menteşe", "Bodrum", "Fethiye", "Milas", "Marmaris", "Dalaman", "Ortaca", "Datça", "Köyceğiz", "Yatağan", "Kavaklıdere", "Ula", "Seydikemer"]
  },
  "Muş": {
    lat: 38.7432,
    lng: 41.5064,
    districts: ["Merkez", "Bulanık", "Malazgirt", "Varto", "Hasköy", "Korkut"]
  },
  "Nevşehir": {
    lat: 38.6939,
    lng: 34.6857,
    districts: ["Merkez", "Ürgüp", "Avanos", "Gülşehir", "Hacıbektaş", "Kozaklı", "Derinkuyu", "Acıgöl"]
  },
  "Niğde": {
    lat: 37.9667,
    lng: 34.6833,
    districts: ["Merkez", "Bor", "Çamardı", "Ulukışla", "Altunhisar", "Çiftlik"]
  },
  "Ordu": {
    lat: 40.9839,
    lng: 37.8764,
    districts: ["Altınordu", "Ünye", "Fatsa", "Perşembe", "Ulubey", "Akkuş", "Aybastı", "Çamaş", "Çatalpınar", "Çaybaşı", "Gölköy", "Gülyalı", "Gürgentepe", "İkizce", "Kabadüz", "Kabataş", "Korgan", "Kumru", "Mesudiye"]
  },
  "Rize": {
    lat: 41.0201,
    lng: 40.5234,
    districts: ["Merkez", "Çamlıhemşin", "Ardeşen", "Pazar", "Fındıklı", "Çayeli", "Derepazarı", "Güneysu", "Hemşin", "İkizdere", "İyidere", "Kalkandere"]
  },
  "Sakarya": {
    lat: 40.6940,
    lng: 30.4358,
    districts: ["Adapazarı", "Serdivan", "Erenler", "Arifiye", "Hendek", "Akyazı", "Geyve", "Sapanca", "Karasu", "Kocaali", "Söğütlü", "Ferizli", "Kaynarca", "Pamukova", "Taraklı", "Karapürçek"]
  },
  "Samsun": {
    lat: 41.2928,
    lng: 36.3313,
    districts: ["Atakum", "İlkadım", "Canik", "Tekkeköy", "Bafra", "Çarşamba", "Terme", "Vezirköprü", "Havza", "Ladik", "Kavak", "Alaçam", "Yakakent", "Asarcık", "Ayvacık", "Salıpazarı", "19 Mayıs"]
  },
  "Siirt": {
    lat: 37.9333,
    lng: 41.9500,
    districts: ["Merkez", "Kurtalan", "Baykan", "Pervari", "Şirvan", "Eruh", "Tillo"]
  },
  "Sinop": {
    lat: 42.0231,
    lng: 35.1531,
    districts: ["Merkez", "Boyabat", "Gerze", "Ayancık", "Türkeli", "Durağan", "Erfelek", "Dikmen", "Saraydüzü"]
  },
  "Sivas": {
    lat: 39.7477,
    lng: 37.0179,
    districts: ["Merkez", "Şarkışla", "Suşehri", "Zara", "Gemerek", "Kangal", "Divriği", "Gürün", "Yıldızeli", "Hafik", "İmranlı", "Koyulhisar", "Akıncılar", "Altınyayla", "Doğanşar", "Gölova", "Ulaş"]
  },
  "Tekirdağ": {
    lat: 40.9781,
    lng: 27.5126,
    districts: ["Süleymanpaşa", "Çorlu", "Çerkezköy", "Kapaklı", "Ergene", "Hayrabolu", "Saray", "Malkara", "Muratlı", "Şarköy", "Marmaraereğlisi"]
  },
  "Tokat": {
    lat: 40.3167,
    lng: 36.5500,
    districts: ["Merkez", "Erbaa", "Turhal", "Niksar", "Zile", "Reşadiye", "Almus", "Artova", "Başçiftlik", "Pazar", "Sulusaray", "Yeşilyurt"]
  },
  "Trabzon": {
    lat: 41.0015,
    lng: 39.7178,
    districts: ["Ortahisar", "Akçaabat", "Yomra", "Arsin", "Of", "Araklı", "Sürmene", "Çaykara", "Maçka", "Tonya", "Vakfıkebir", "Beşikdüzü", "Çarşıbaşı", "Dernekpazarı", "Düzköy", "Hayrat", "Köprübaşı", "Şalpazarı"]
  },
  "Tunceli": {
    lat: 39.1079,
    lng: 39.5401,
    districts: ["Merkez", "Pertek", "Çemişgezek", "Hozat", "Nazımiye", "Ovacık", "Pülümür", "Mazgirt"]
  },
  "Şanlıurfa": {
    lat: 37.1591,
    lng: 38.7969,
    districts: ["Eyyübiye", "Haliliye", "Karaköprü", "Siverek", "Viranşehir", "Suruç", "Akçakale", "Birecik", "Ceylanpınar", "Harran", "Hilvan", "Bozova", "Halfeti"]
  },
  "Uşak": {
    lat: 38.6823,
    lng: 29.4082,
    districts: ["Merkez", "Banaz", "Eşme", "Sivaslı", "Ulubey", "Karahallı"]
  },
  "Van": {
    lat: 38.4891,
    lng: 43.4089,
    districts: ["İpekyolu", "Tuşba", "Edremit", "Erciş", "Özalp", "Başkale", "Çaldıran", "Gevaş", "Gürpınar", "Muradiye", "Saray", "Çatak", "Bahçesaray"]
  },
  "Yozgat": {
    lat: 39.8181,
    lng: 34.8147,
    districts: ["Merkez", "Sorgun", "Akdağmadeni", "Yerköy", "Boğazlıyan", "Çayıralan", "Sarıkaya", "Şefaatli", "Çandır", "Çekerek", "Kadışehri", "Saraykent", "Yenifakılı", "Aydıncık"]
  },
  "Zonguldak": {
    lat: 41.4564,
    lng: 31.7987,
    districts: ["Merkez", "Ereğli", "Çaycuma", "Devrek", "Alaplı", "Gökçebey", "Kilimli", "Kozlu"]
  },
  "Aksaray": {
    lat: 38.3687,
    lng: 34.0370,
    districts: ["Merkez", "Ağaçören", "Eskil", "Gülağaç", "Güzelyurt", "Ortaköy", "Sarıyahşi", "Sultanhanı"]
  },
  "Bayburt": {
    lat: 40.2552,
    lng: 40.2249,
    districts: ["Merkez", "Aydıntepe", "Demirözü"]
  },
  "Karaman": {
    lat: 37.1759,
    lng: 33.2287,
    districts: ["Merkez", "Ermenek", "Sarıveliler", "Ayrancı", "Başyayla", "Kazımkarabekir"]
  },
  "Kırıkkale": {
    lat: 39.8468,
    lng: 33.5153,
    districts: ["Merkez", "Yahşihan", "Keskin", "Delice", "Sulakyurt", "Bahşili", "Balışeyh", "Çelebi", "Karakeçili"]
  },
  "Batman": {
    lat: 37.8812,
    lng: 41.1351,
    districts: ["Merkez", "Kozluk", "Sason", "Beşiri", "Gercüş", "Hasankeyf"]
  },
  "Şırnak": {
    lat: 37.4187,
    lng: 42.4918,
    districts: ["Merkez", "Cizre", "Silopi", "İdil", "Uludere", "Beytüşşebap", "Güçlükonak"]
  },
  "Bartın": {
    lat: 41.6344,
    lng: 32.3375,
    districts: ["Merkez", "Amasra", "Kurucaşile", "Ulus"]
  },
  "Ardahan": {
    lat: 41.1105,
    lng: 42.7022,
    districts: ["Merkez", "Göle", "Çıldır", "Hanak", "Posof", "Damal"]
  },
  "Iğdır": {
    lat: 39.9167,
    lng: 44.0500,
    districts: ["Merkez", "Tuzluca", "Aralık", "Karakoyunlu"]
  },
  "Yalova": {
    lat: 40.6500,
    lng: 29.2667,
    districts: ["Merkez", "Çınarcık", "Altınova", "Çiftlikköy", "Armutlu", "Termal"]
  },
  "Karabük": {
    lat: 41.2061,
    lng: 32.6204,
    districts: ["Merkez", "Safranbolu", "Eskipazar", "Yenice", "Ovacık", "Eflani"]
  },
  "Kilis": {
    lat: 36.7184,
    lng: 37.1212,
    districts: ["Merkez", "Musabeyli", "Elbeyli", "Polateli"]
  },
  "Osmaniye": {
    lat: 37.0746,
    lng: 36.2464,
    districts: ["Merkez", "Kadirli", "Düziçi", "Bahçe", "Hasanbeyli", "Sumbas", "Toprakkale"]
  },
  "Düzce": {
    lat: 40.8438,
    lng: 31.1565,
    districts: ["Merkez", "Akçakoca", "Cumayeri", "Çilimli", "Gölyaka", "Gümüşova", "Kaynaşlı", "Yığılca"]
  }
};

export const getCities = () => {
  return Object.keys(turkeyLocations).sort((a, b) => a.localeCompare(b, 'tr'));
};

export const getDistricts = (city) => {
  if (!city || !turkeyLocations[city]) return [];
  return turkeyLocations[city].districts.sort((a, b) => a.localeCompare(b, 'tr'));
};

export const getCityCoordinates = (city) => {
  if (!city || !turkeyLocations[city]) return null;
  return {
    latitude: turkeyLocations[city].lat,
    longitude: turkeyLocations[city].lng,
  };
};

export default turkeyLocations;

