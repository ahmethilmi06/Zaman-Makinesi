/* Zaman Makinesi veri katmanı
   Yeni yıl: timelineData içine aynı şemada bir anahtar ekle.
   Milattan önce yıllar eksi anahtardır: "-44" demek MÖ 44. 0 yılı yoktur.
   Durak listesi anahtarlardan otomatik sıralanır.
   Uzak kayıt: TMData.api.endpoint = "/api/eras"
   Beklenen yanıt, buradaki yıl nesnesiyle aynı şekildedir.
   endpoint null iken arayüz yalnızca yerel kaydı kullanır. */
(function (root) {
  "use strict";

  var VERSION = "1.1.0";
  var MIN_Y = -3000;
  var MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var WEEKDAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  var SAMPLE = { y: 2005, m: 11, d: 29 };

  var ERAS = {
    ancient: {
      name: "Antik çağ",
      bg: "#14110c",
      ink: "#f3ead7",
      muted: "#cbbfa6",
      glow: "#c6a15a",
      grain: 0.26,
      line: "Haber bir tablette, bir elçide ya da bir duvarda yaşardı. Uzak, yürüyerek ölçülürdü."
    },
    manuscript: {
      name: "Kâğıt çağı",
      bg: "#16130e",
      ink: "#f6f1e6",
      muted: "#d2c6b2",
      glow: "#e0c39a",
      grain: 0.2,
      line: "Haber kâğıtta, fermanla ya da bir atlıyla gelirdi. Uzak, hâlâ bir yolculuktu."
    },
    vintage: {
      name: "Eski film",
      bg: "#12100c",
      ink: "#f6f0e4",
      muted: "#c9beae",
      glow: "#d4b483",
      grain: 0.22,
      line: "Radyo odanın en hızlı penceresiydi. Haber bir sesle, dünya bir gazete sütunuyla eve girerdi."
    },
    retro: {
      name: "Retro",
      bg: "#100e0c",
      ink: "#f7f1ea",
      muted: "#cfc0b2",
      glow: "#e2a36b",
      grain: 0.16,
      line: "Görüntü yeni yeni evin başköşesine oturuyordu. Çoğu şey hâlâ kâğıt, analog ve yavaştı."
    },
    analog: {
      name: "Analog",
      bg: "#110c0e",
      ink: "#f7f1f2",
      muted: "#d0c0c2",
      glow: "#e08b84",
      grain: 0.15,
      line: "Müzik kasete, film kiralamaya sığıyordu. Uzaktaki birine ya mektup giderdi ya sabit telefon."
    },
    "early-web": {
      name: "Erken internet",
      bg: "#070a12",
      ink: "#f3f5f8",
      muted: "#b7c0d4",
      glow: "#8eb6ff",
      grain: 0.11,
      line: "İnternet bir yerdeydi: masanın üstünde, bir sesin ardından. Cep henüz bütün dünya değildi."
    },
    social: {
      name: "Sosyal ağlar",
      bg: "#080912",
      ink: "#f4f5f8",
      muted: "#b9bdce",
      glow: "#a99bff",
      grain: 0.1,
      line: "Herkes bir profil edinmeye başlamıştı. Günlük hayat ilk kez kesintisiz yayınlanıyordu."
    },
    modern: {
      name: "Yakın dönem",
      bg: "#07080d",
      ink: "#f5f6f8",
      muted: "#b4bac8",
      glow: "#c5d2ff",
      grain: 0.08,
      line: "Bağlantı varsayılan oldu. Asıl fark, makinelerin de cümle kurmaya başlamasıydı."
    }
  };

  var present = {
    phone: { h: "Cebindeki cam", t: "Telefon yalnızca aramaz. Çeker, öder, çevirir, yol gösterir ve soru cevaplar." },
    internet: { h: "Altta akan zemin", t: "Bağlantı bir odaya girmek değil. Gün, fiberin ve mobil ağın üstünde yürür." },
    games: { h: "Kapanmayan dünyalar", t: "Oyun çoğu zaman sezonluk yaşar. Arkadaş listesi ve güncelleme, bitişten büyüktür." },
    cinema: { h: "Salon ve ev", t: "Film önce telefonda fragman, sonra salonda olay ya da aynı gece evde yayındır." },
    music: { h: "Tek parça", t: "Albüm durur. Karşılaşma ise çoğu kez bir akışta, kısa bir kesitte olur." },
    transport: { h: "Çağır ve bin", t: "Bilet, kapı ve rota telefonda. Hızlı tren, uçak ve elektrikli araç aynı haritanın katmanlarıdır." },
    social: { h: "Küçük stüdyo", t: "Sosyal medya bir site değil, refleks. Kısa video, grup ve sonsuz akış aynı ceptedir." },
    technology: { h: "Konuşan araçlar", t: "Yapay zekâ ayrı bir oda değil. Yazının, aramanın ve iş gününün içine karışmış durumda." }
  };

  function item(tag, title, text) {
    return { tag: tag, title: title, text: text };
  }

  function pair(h, t) {
    return { h: h, t: t };
  }

  var timelineData = {
    "-3000": {
      summary: "Yazı yeni yeni iz bırakır. Tekerlek ve tunç, aynı çağın eşiğindedir.",
      lede: "MÖ 3000 bir günün manşeti değil, bir çağın eşiğidir. Şehirler büyür, söz ilk kez kile geçer.",
      voice: "O eşiğe döndüğünde haber, yürüyen birinin ağzındaydı. Bir cümle, bir mühür kadar kalıcı olmaya başlıyordu.",
      dayTexture: "Seçtiğin gün, miladi takvimin bu yıla geri götürülmüş hâlidir. Onların ayı ve haftası başka sayılırdı. Bu oda, o sayımın içindeki hayatı anlatır.",
      intros: {
        world: "Mezopotamya'da şehirler, Mısır'da tek tahta yaklaşan bir ülke vardır. Yazı, hesabın ve hafızanın yeni kabıdır.",
        turkey: "Burası henüz Türkiye değildir. Troya'nın ilk tabakası bu çağda kurulur. Anadolu, köy ile kalenin arasında yaşar.",
        technology: "Tunç, tekerlek ve saban aynı eşikte dolaşır. Alet hâlâ elde biter, ama iş artık daha uzağa gider.",
        games: "Zarın atası aşık kemiğidir. Mısır'da senet tahtası, boş zamanın bilinen en eski düzenidir.",
        movies: "Film yoktur. Görüntü, mühür baskısı ve duvardaki bir figürdür. Hikâye ağızdan ağıza yürür.",
        music: "Ezgi sesle ve deriyle taşınır. Nota yazılmaz. Şarkı, törenin ve işin içindedir.",
        sports: "Stadyum ve olimpiyat yoktur. Yarış, avda, hasatta ve iki kişinin güreşinde kalır.",
        television: "Ekran yoktur. Kalabalık, avluda ve tapınağın önünde toplanır.",
        internet: "Ağ, kervan ve mühürdür. Obsidiyen ve tahıl, haberden daha eski bir bağ kurar.",
        thatDay: "Bu yıl bir eşiğin adıdır. Seçtiğin gün, o eşikten bir kesit."
      },
      artifacts: {
        phone: { title: "Koşucu haber", text: "Uzaktaki cümle, nefesi kesilen birinin ayağındadır. Cevap, günler sonra döner." },
        game: { title: "Aşık ve senet", text: "Kemik atılır, tahta üzerinde taş yürür. Skor tabelası yoktur, bahis vardır." },
        net: { title: "Mühür ve kervan", text: "Bir kil parça, sahibinin imzasıdır. Yol, malın ve sözün ağıdır." },
        console: { title: "Avlu", text: "Toplanılan yer bir salondaki kutu değil, evin ortasındaki açıklıktır." },
        film: { title: "Mühür baskısı", text: "Küçük bir silindir, kile bütün bir sahne basar. Perde, avuç içi kadardır." },
        sport: { title: "Güreş", text: "Kurallı bir şölen yoktur. Güç, iki bedenin arasında ölçülür." }
      },
      world: [
        item("Yazı", "Kil tablet", "Sümer'de hesap ve ad, kile çizilir. Hafıza ilk kez bir nesnenin içinde kalır."),
        item("Taht", "Erken Mısır", "Nil boyunca ayrı yönetimler tek bir taca yaklaşır. Bu, bir gün değil bir eşiktir."),
        item("Şehir", "Surların içi", "Uruk ve komşuları, köyden büyük bir kalabalığı aynı surda tutar. İş bölümü başlar.")
      ],
      turkey: [
        item("Eşik", "Troya I", "Çanakkale'deki ilk yerleşim tabakası bu çağa konur. Henüz destandaki savaş yoktur."),
        item("Maden", "Tunç", "Anadolu'da bakır ve kalay, taşın yanına geçer. Alet daha sert, sınır daha tartışmalıdır."),
        item("Yerleşim", "Köy ve tepe", "Burası bir ülke adıyla anılmaz. Vadi, maden ve su, asıl adreslerdir.")
      ],
      technology: [
        item("Taşıt", "Tekerlek", "Tekerlek bu çağın eşiğinde yayılır. Yük, sırtta değil dingilde de gider."),
        item("Maden", "Tunç", "Bakırın kalayla sertleşmesi, bıçağı ve saban ucunu değiştirir."),
        item("Yazı", "İlk işaretler", "İşaret henüz bir roman değildir. Çoğunlukla hesap, ad ve mal sayar.")
      ],
      games: [
        item("Tahta", "Senet", "Mısır'da bir tahta oyunudur. Taşlar yürür, kurallar mezara bile konur."),
        item("Şans", "Aşık kemiği", "Küçük bir kemik, zarın yerini tutar. Sonuç hızlı, itiraz gürültülüdür."),
        item("Çocuk", "Top ve ip", "Oyunun çoğu hâlâ bedendedir. Bahçe, ilk sahadır.")
      ],
      movies: [
        item("Baskı", "Silindir mühür", "Bir hikâye, kilin üstünde tekrar tekrar döner. Bu, çağın en küçük perdesidir."),
        item("Duvar", "Figür", "Büyük resim, saray ve tapınakta durur. Herkesin evinde bir sahne yoktur."),
        item("Ağız", "Anlatı", "Asıl film, ateşin başında anlatılır. Biten sahne, hatırlayanda kalır.")
      ],
      music: [
        item("Ses", "Tören ezgisi", "Şarkı bir işe, bir tanrıya ya da bir yasa bağlanır. Albüm yoktur."),
        item("Vuruş", "Deri", "Ritim elde ve gerilmiş deridedir. Melodi, nefesle taşınır."),
        item("Hafıza", "Nakarat", "Yazılı nota yoktur. Unutulmayan, tekrar edilendir.")
      ],
      sports: [
        item("Beden", "Güreş", "En eski yarışlardan biri iki kişiliktir. Seyirci, çemberin kendisidir."),
        item("Ayak", "Koşu", "Mesafe, haberin ve avın ölçüsüdür. Ayrı bir şampiyonluk yoktur."),
        item("Yokluk", "Stadyum yok", "Olimpiyat daha binlerce yıl sonradır. Bayram, yarışın yerine geçer.")
      ],
      television: [
        item("Kalabalık", "Avlu", "Ortak görüntü, herkesin aynı anda baktığı bir ateş ya da bir tören olur."),
        item("Ses", "Tellal", "Duyuru bir kişinin bağırışıdır. Kanal değişmez, kalabalık dağılır."),
        item("Gece", "Anlatıcı", "Akşam programı, birinin bildiği hikâyedir.")
      ],
      internet: [
        item("Yol", "Kervan", "Mal ve haber aynı patikada gider. Hız, devenin ve sandalın hızıdır."),
        item("İmza", "Mühür", "Bir mektubu kapatan şey, sahibinin küçük kabartmasıdır."),
        item("Hesap", "Tablet", "Borç ve ürün, kile yazılır. Arşiv, bir odadaki sepettir.")
      ],
      marks: [],
      comparison: {
        phone: pair("Koşan ağız", "Söz, ancak birinin yolu göze almasıyla gider. Cevap aynı gün dönmez."),
        internet: pair("Mühürlü ağ", "Bağlantı bir kervandır. İmza kilden, arşiv bir raftan ibarettir."),
        games: pair("Kemik ve tahta", "Oyun iki taş ve bir kemikle biter. Güncelleme diye bir şey yoktur."),
        cinema: pair("Mühürdeki sahne", "Görüntü küçük bir baskıda ya da bir duvarda durur. Karanlık salon yoktur."),
        music: pair("Yazılmamış ezgi", "Şarkı ancak söylenirse yaşar. Nota ve kayıt daha yoktur."),
        transport: pair("Tekerleğin eşiği", "Yol ayak ve hayvanladır. Tekerlek, yükü yeni yeni dingile alır."),
        social: pair("Avlu", "Herkesin gördüğü yer evin ortasıdır. Uzaktaki kalabalık ancak bir elçiyle duyulur."),
        technology: pair("Tunç ve yazı", "Yeni alet madendedir, yeni hafıza kildedir. İkisi de elde biter.")
      }
    },
    "-1274": {
      summary: "Hititler ile Mısır, Kadeş'te karşı karşıya gelir. Mektup kildedir, savaş arabadadır.",
      lede: "İki büyük krallık aynı ovada karşılaşır. Bu yılın adı, genellikle Kadeş'e yazılır.",
      voice: "O yıla döndüğünde bir savaşın sonucunu aynı akşam öğrenemezdin. Antlaşma bile yıllar sonra kile geçecekti.",
      dayTexture: "Gün ve hafta, bugünün takvimiyle okunur. Kadeş'in tam günü bilinmez. Yılın kendisi, iki imparatorluğun aynı ovada durduğu andır.",
      intros: {
        world: "II. Ramses ile Muvatalli'nin savaşı, genellikle MÖ 1274'e konur. İki taraf da kendisini kazanan ilan eder.",
        turkey: "Hitit ülkesinin kalbi Anadolu'dadır. Hattuşa bir başkent, Kadeş ise uzak bir cephedir.",
        technology: "Savaş arabası, çağın en hızlı makinesidir. Yazı hem çiviye hem hiyeroglife sığar.",
        games: "Sarayda tahta oyunları vardır. Asıl seyirlik ise tören ve arabadır.",
        movies: "Film yoktur. Zafer, tapınak duvarına oyulur. Resim, kralın istediği sonucu gösterir.",
        music: "Saray ezgisi ve ordu borusu ayrı işler görür. Şarkı, bir antlaşmanın parçası da olabilir.",
        sports: "Olimpiyat henüz yoktur. Yarış, arabada ve güreşte kalır.",
        television: "Ortak görüntü, bir duvar kabartmasıdır. Onu görmek için yola çıkmak gerekir.",
        internet: "Diplomasi tabletlerle yürür. Elçi, çağın yavaş ağıdır.",
        thatDay: "Bu yılın manşeti bir ovadaki karşılaşmadır. Seçtiğin gün, o yılın içinden bir kesittir."
      },
      artifacts: {
        phone: { title: "Elçi", text: "İki saray arasındaki cümle, mühürlü bir tableti taşıyan kişidedir." },
        game: { title: "Saray tahtası", text: "Taşlar bir ızgarada yürür. Oyun, bekleyişin içindedir." },
        net: { title: "Çivi yazılı mektup", text: "Dil bazen hititçe, bazen akadcadır. Arşiv, yanmış bir odada bile kalabilir." },
        console: { title: "Savaş arabası", text: "İki teker, iki at, bir sürücü. Çağın en gösterişli aletidir." },
        film: { title: "Tapınak duvarı", text: "Kral, sahneyi taşa seçtirir. Perde, bir mabedin yüzüdür." },
        sport: { title: "Araba yarışı", text: "Hız bir spor şöleninden çok bir savaş gösterisidir. Toz, tribünün yerini tutar." }
      },
      world: [
        item("Cephe", "Kadeş", "Genellikle bu yıla yazılan savaşta iki ordu birbirini yok sayacak kadar büyük anlatır."),
        item("Dil", "İki yazı", "Mısır hiyeroglifle, Hitit çiviyle konuşur. Aynı olay, iki duvarda başka görünür."),
        item("Deniz", "Doğu Akdeniz", "Kıbrıs'ın bakırı ve limanlar, savaşın yanındaki asıl bağdır.")
      ],
      turkey: [
        item("Başkent", "Hattuşa", "Hitit kralları Anadolu'nun ortasından yazar. Sur, bir arşivi de korur."),
        item("Sınır", "Vassallar", "Batı Anadolu ve Suriye, bağlı krallıklarla tutulur. Merkez uzaktır."),
        item("Sonra", "Çöküş daha gelmedi", "Saraylar bu yıl hâlâ ayaktadır. Büyük dağılma, sonraki yüzyılın eşiğindedir.")
      ],
      technology: [
        item("Hız", "Araba", "Hafif savaş arabası, çağın en ileri taşıtıdır. Bakımı bir zanaattır."),
        item("Maden", "Demirin eşiği", "Tunç hâlâ asıl metaldir. Demir, bir sır ve bir lüks gibi dolaşır."),
        item("Su", "Bent ve kanal", "Şehir, suyunu mühendislikle tutar. Bu, görünmeyen altyapıdır.")
      ],
      games: [
        item("Saray", "Tahta oyunu", "Uzun bekleyişlerde taş sürülür. Kurallar mezardan bile çıkar."),
        item("Şans", "Aşık", "Kemik, askerin de çocuğun da oyunudur."),
        item("Seyir", "Tören", "Asıl gösteri bir tahtada değil, kralın geçişindedir.")
      ],
      movies: [
        item("Propaganda", "Duvar", "Kadeş, Mısır tapınaklarında bir zafere dönüşür. Görüntü, sonucu seçer."),
        item("Mühür", "Küçük sahne", "Bir yüzük baskısı, sahibini kilometrelerce taşır."),
        item("Söz", "Destan yok henüz", "Homeros'un anlattığı savaş daha eskidir, destanın dili ise daha sonra toplanacaktır.")
      ],
      music: [
        item("Saray", "İlahi", "Ezgi, tanrı ve kral için sıralanır. Halkın şarkısı ayrıca, ağızda yaşar."),
        item("Ordu", "Boru ve davul", "Bir işaret, bin kişiyi aynı anda çevirir."),
        item("Misafir", "Elçinin önündeki çalgı", "Ağırlama, bir melodiyi de borç bilir.")
      ],
      sports: [
        item("Araba", "İki at", "Yarış ile savaş aynı aleti kullanır. Kazanan, tozu yutan değildir her zaman."),
        item("Güreş", "Çember", "Kurallı oyunlar vardır ama olimpiyat takvimi henüz başlamamıştır."),
        item("Av", "Kralın sporu", "Asıl gösteri bazen bir aslan kabartmasında kalır. Av, bir ilandır.")
      ],
      television: [
        item("Duvar", "Tek kanal", "Zafer sahnesini görmek için tapınağa gidilir. Yayın, taşın üstünde donmuştur."),
        item("Tellal", "Şehir duyurusu", "Haber, yüksek bir sesle pazara iner."),
        item("Gece", "Açık hikâye", "Işık biter, anlatı sürer. Ekran, ateştir.")
      ],
      internet: [
        item("Arşiv", "Tablet odası", "Antlaşmalar ve mektuplar raflarda durur. Yangın bile bazılarını saklar."),
        item("Elçi", "Yavaş ağ", "Bir cevap mevsim sürebilir. Diplomasi, sabırla ölçülür."),
        item("Dil", "Ortak akadca", "Farklı krallar, aynı yazışma dilinde buluşur. Bu, çağın ortak protokolüdür.")
      ],
      marks: [],
      comparison: {
        phone: pair("Mühürlü elçi", "Mesaj bir tablettir. Ulaşması, bir insanın yolu bitirmesine bağlıdır."),
        internet: pair("Tablet arşivi", "Ağ, sarayın yazışmasıdır. Herkesin bir sayfası yoktur."),
        games: pair("Saray tahtası", "Oyun bir ızgara ve birkaç taştır. Seyirci ise törendedir."),
        cinema: pair("Taşa oyulan zafer", "Görüntü kralın seçtiği sonuçtur. Herkes aynı haberi duvarda görür."),
        music: pair("İlahi ve boru", "Ezgi törendedir, işaret ordudadır. Kaydedilmez, tekrar edilir."),
        transport: pair("At ve araba", "En hızlı şey iki atın çektiği arabadır. Deniz, ayrıca bir yoldur."),
        social: pair("Pazar ve saray", "Kalabalık bir meydanda toplanır. Uzak akraba ancak elçiyle haberdar olur."),
        technology: pair("Araba ve çivi", "Hız tahtadadır, hafıza kildedir. Demir henüz her cepte değildir.")
      }
    },
    "-776": {
      summary: "Geleneksel sayım, ilk olimpiyatı bu yıla bağlar. Yunan alfabesi de bu çağın eşiğindedir.",
      lede: "Bir stadyumun başlangıcı, sonraki yüzyılların tuttuğu listeye göre bu yıldadır. O günün kendi ilanı elimizde değildir.",
      voice: "O yıla döndüğünde bir yarışı bütün şehirler aynı anda izlemezdi. Haberi, dönen bir yolcu getirirdi.",
      dayTexture: "776 sayısı gelenekseldir. Haftanın günü miladi takvimle okunur. Olympos'un kendi ayı başka bir çemberdi.",
      intros: {
        world: "Yunan şehirleri ayrı ayrı yaşar. Fenike alfabesi, Ege'de yeni bir yazıya dönüşmektedir.",
        turkey: "Frigya güçlenir, Gordion büyür. Batı kıyıdaki kentler ise Ege'nin iki yakasını aynı denizde tutar.",
        technology: "Demir artık daha yaygındır. Yazı, seslere ayrılmış harflerle sadeleşir.",
        games: "Zar, aşık ve tahta oyunları sürer. Asıl yeni seyir, dört yılda bir kurulacak yarıştır.",
        movies: "Destan ağızlardadır. İlyada'nın anlattığı savaş çok daha eskidir. Dilinin toplanması bu çağa yakındır.",
        music: "Lir ve aulos, şölenin aletleridir. Şarkı, bir ziyafetin hafızası olur.",
        sports: "Olimpiyatlar, sonraki listelere göre bu yıl başlar. Yarış kısa, ödül bir daldır.",
        television: "Ortak yayın, panayırdır. Şehirler aynı haberi farklı haftalarda duyar.",
        internet: "Koloni ve liman, Ege'yi bir ağa çevirir. Mektup artık alfabeyle de yazılabilir.",
        thatDay: "Bu yıl bir listenin ilk satırı olarak hatırlanır. Seçtiğin gün, o başlangıcın içindedir."
      },
      artifacts: {
        phone: { title: "Dönen yolcu", text: "Bir yarışın sonucu, gemisi olanın ya da yürüyenin ağzında şehre girer." },
        game: { title: "Aşık ve zar", text: "Şans küçük kemiklerde durur. Bahis, şölenin yan oyunudur." },
        net: { title: "Liman", text: "Ada ile kıyı, aynı haberin iki ucudur. Alfabe, sözü daha taşınır kılar." },
        console: { title: "Stadyum", text: "Koşu düz bir topraktadır. Tribün, bir yamaçtır." },
        film: { title: "Destan", text: "Görüntü yoktur, sahne ezberdedir. Aşık, akşamın perdesini kurar." },
        sport: { title: "Olimpiyat", text: "Geleneksel ilk oyunlar bu yıla yazılır. Kazanan, zeytin dalı ve bir isimdir." }
      },
      world: [
        item("Liste", "İlk olimpiyat", "Hippias ve sonrakiler ilk oyunları MÖ 776'ya bağlar. Bu bir gelenek, bir tutanaktır."),
        item("Yazı", "Yunan alfabesi", "Fenike harfleri seslere uyarlanır. Şiir, ilk kez bu sade işaretlerle de durabilir."),
        item("Şehir", "Polis", "Atina ve Sparta henüz bildiğimiz hikâyelerinin başındadır. Şehir, kendi yasasını konuşur.")
      ],
      turkey: [
        item("İç Anadolu", "Frigya", "Gordion bu çağda bir merkez gibi büyür. Midas'ın adı biraz daha sonra anlatılacaktır."),
        item("Kıyı", "İon kentleri", "Anadolu'nun batısı, Ege'nin karşı yakasıyla aynı dili konuşmaya başlar."),
        item("Demir", "Yaygın alet", "Tunç bitmez ama demir artık bir sır değildir. Köyün bıçağı değişir.")
      ],
      technology: [
        item("Harf", "Alfabe", "Her ses bir işarete yaklaşır. Yazmak, çivi yazısından daha az meslek ister."),
        item("Maden", "Demir", "Alet daha ulaşılır olur. Savaş ve tarım aynı metalde buluşur."),
        item("Gemi", "Uzun tekne", "Koloni kurmak, bir teknolojidir. Kıyı, haritayı büyütür.")
      ],
      games: [
        item("Şans", "Zar", "Küp biçimli şans, sofrada döner."),
        item("Tahta", "Petteia", "Şehir devletlerinin tahta oyunu, bir savaşın küçüğüdür."),
        item("Şölen", "Bilmece", "Oyun her zaman bir tahta değildir. Söz de yarışır.")
      ],
      movies: [
        item("Aşık", "Destan gecesi", "İlyada'nın dünyası çok eski, dili ise bu çağın toplanan hafızasıdır."),
        item("Koro", "İlk tiyatro değil", "Tragedyayı bildiğimiz haliyle daha sonra gelecektir. Şimdilik koro ve anlatı vardır."),
        item("Heykel", "Donmuş sahne", "Bronz bir beden, bir filmin tek karesi gibi durur.")
      ],
      music: [
        item("Lir", "Şölen", "Tel, bir ziyafetin ortasında anlatıyı taşır."),
        item("Aulos", "Nefes", "Çift kamış, yarışın ve törenin nefesidir."),
        item("Nakarat", "Şehir şarkısı", "Her kentin kendi ezgisi vardır. Radyo onları henüz birbirine karıştırmaz.")
      ],
      sports: [
        item("Olimpiya", "Stadion", "İlk listedeki yarış bir koşudur. Mesafe, stadyumun kendi boyudur."),
        item("Ödül", "Dal", "Para değil, dal ve şöhret. Şehir, kazananı kendi duvarında ağırlar."),
        item("Ateşkes", "Anlatılan ara", "Oyunlar sırasında savaşın durduğu, sonraki kaynakların cümlesidir. Uygulama her zaman o kadar temiz değildir.")
      ],
      television: [
        item("Panayır", "Ortak gün", "Uzak şehirler aynı yarışı görmek için yola çıkar. Yayın, yolculuğun kendisidir."),
        item("Ağız", "Dönen haber", "Sonucu görmeyen, duyan kişidir."),
        item("Akşam", "Aşık", "Günün özeti bir kişinin ezberindedir.")
      ],
      internet: [
        item("Koloni", "Deniz ağı", "Yeni kıyılar, ana şehrin haberini taşır. Ağ, demir atılan yerlerdir."),
        item("Harf", "Taşınan söz", "Alfabe, bir cümleyi daha çok kişinin yazmasına izin verir."),
        item("Misafir", "Xenia", "Yabancı ağırlamak, haberin de protokolüdür. Kapı, bir düğümdür.")
      ],
      marks: [],
      comparison: {
        phone: pair("Yolcunun ağzı", "Sonuç, ancak birisi dönünce duyulur. Aynı anda iki şehir bakmaz."),
        internet: pair("Liman ağı", "Bağlantı gemi ve misafirperverliktir. Yazı yeni yeni herkese yaklaşır."),
        games: pair("Zar ve tahta", "Şans sofradadır. Büyük seyir ise dört yılda bir kurulan koşudadır."),
        cinema: pair("Ezberdeki sahne", "Destan akşam anlatılır. Duvar resmi ve heykel, donmuş karelerdir."),
        music: pair("Lir", "Şarkı bir ziyafette çalınır. Onu eve götüren, hatırlayan kişidir."),
        transport: pair("Yelken ve sandal", "En uzak haber denizden gelir. Kara hâlâ bir yürüyüştür."),
        social: pair("Panayır", "Kalabalık belli bir yerde, belli bir yazda toplanır. Devamı yoktur."),
        technology: pair("Harf ve demir", "Yazı sadeleşir, alet yaygınlaşır. İkisi de elde kalır.")
      }
    },
    "-546": {
      summary: "Sarde genellikle bu yıl düşer. Lidya'nın parası biter, Anadolu bir imparatorluğun ucu olur.",
      lede: "Krezüs'ün adı zenginlikle, şehri ise bir kuşatmayla anılır. Tarih, düşüşü çoğunlukla MÖ 546'ya yazar.",
      voice: "O yıla döndüğünde bir madeni para avucunda durabilirdi. Bir imparatorluğun haberi ise hâlâ haftalar sürerdi.",
      dayTexture: "Sarde'in düştüğü gün kesin değildir. Seçtiğin tarih, miladi takvimin bu yıla bıraktığı bir gündür. Olay, yılın kendisindedir.",
      intros: {
        world: "Pers kralı Kyros batıya genişler. Lidya, Anadolu'daki son büyük yerli krallıklardan biri olarak anlatılır.",
        turkey: "Sarde başkenttir. Altın Pactolos'un hikâyesi, şehrin hafızasında akan sudur.",
        technology: "Altın ve gümüş sikke, Lidya'nın icadı olarak anlatılır. Elektrum daha eskidir, standart para bu çağın cüzdanıdır.",
        games: "Zar ve tahta sürer. Yeni oyuncak, üstü damgalı küçük bir madendir.",
        movies: "Resim, mezar duvarında ve kumaşta kalır. Hareketli görüntü yoktur.",
        music: "Frig ve Lidya makamlarının adı, sonraki Yunan teorisinde bile yaşayacaktır. Çalgı, ziyafettedir.",
        sports: "Olimpiyatlar sürer. Bu yılın Anadolu hafızası ise bir hipodromdan çok bir hazinedir.",
        television: "Şehir, kralın alayını seyrederek ortak görüntüyü kurar.",
        internet: "Kral yolu henüz Perslerin düzenleyeceği ağdır. Şimdilik haber, satraplığa giden bir elçidedir.",
        thatDay: "Yılın olayı bir başkentin el değiştirmesidir. Gün, o yılın içinden seçilmiş bir andır."
      },
      artifacts: {
        phone: { title: "Saray habercisi", text: "Krezüs'ün sonu, önce kendi şehrinde duyulur. Uzak tapınaklar bunu sonra konuşur." },
        game: { title: "Damgalı metal", text: "Para bir oyundur da. Avuçta şıngırdayan şey, değerin yeni hâlidir." },
        net: { title: "Sikke", text: "Ağırlığı belli maden, uzak pazarda sözün yerine geçer. Güven, damgadadır." },
        console: { title: "Sarde agorası", text: "Buluşma yeri, kralların hazinesinin aşağısındaki pazardır." },
        film: { title: "Mezar resmi", text: "Lidya tümülüslerinde sahne, toprağın altında durur. Perde, bir odanın duvarıdır." },
        sport: { title: "At", text: "Lidya ovaları atla anılır. Yarış, bir şehrin gösterişidir." }
      },
      world: [
        item("Genişleme", "Kyros", "Pers ordusu batıdaki zengin krallığa ulaşır. İmparatorluk, Ege'ye dayanır."),
        item("Kehanet", "Anlatılan hata", "Krezüs'ün yanlış okuduğu kehanet, sonraki yazarların sevdiği sahnedir. Bu bir ders hikâyesidir."),
        item("Para", "Standart", "Altın ve gümüş, ayrı ayrı basılır. Ticaret, külçe tartmaktan çıkmaya başlar.")
      ],
      turkey: [
        item("Başkent", "Sarde", "Düşüş genellikle MÖ 546'ya yazılır. Şehir yanmaz, el değiştirir."),
        item("Irmak", "Pactolos", "Altın taşıdığı anlatılan su, şehrin zenginliğini bir manzaraya bağlar."),
        item("Sonra", "Satraplık", "Anadolu, Perslerin batı ucu olmaya başlar. Yerel dil susmaz, vergi değişir.")
      ],
      technology: [
        item("Para", "Krezüs sikkesi", "Altın ve gümüş ayrı basılır. Damga, tartının yerini almaya başlar."),
        item("Yol", "Eşik", "Perslerin düzenleyeceği kral yolu bu fetihten sonra anlam kazanır. Şimdilik patika ve elçi vardır."),
        item("Maden", "Elektrumdan standarda", "Karışık metal daha eskidir. Bu çağ, ayarı belli paranın çağı olarak anlatılır.")
      ],
      games: [
        item("Şans", "Zar", "Küçük kemik ve küp, pazarın kenarında döner."),
        item("Avuç", "Yazı ve metal", "Paranın kendisi bir oyuna dönüşür. Hangi yüzün geldiği, küçük bir iddiadır."),
        item("Tahta", "Şehir oyunu", "Taşlar bir ızgarada savaşır. Büyük ordu, küçültülmüş hâldedir.")
      ],
      movies: [
        item("Duvar", "Mezar odası", "Tümülüsün içinde bir ziyafet sahnesi donmuş kalır."),
        item("Kumaş", "Alay", "Kralın geçişi, şehrin gördüğü en geniş görüntüdür. Tekrarı yoktur."),
        item("Söz", "Kehanet hikâyesi", "Krezüs'ün sonu, sonraki yazarlarda bir sahneye dönüşecektir. Bu yıl, olayın kendisidir.")
      ],
      music: [
        item("Makam", "Lidya ezgisi", "Bu toprakların müziği, sonraki Yunan teorisinde bile bir ad olarak kalır."),
        item("Ziyafet", "Çalgı", "Tel ve nefes, saray sofrasındadır. Halkın türküsü ayrıca, ağızda yaşar."),
        item("Tören", "Alay müziği", "Şehir bir geçidi ritimle karşılar. Nota defteri yoktur.")
      ],
      sports: [
        item("At", "Ova", "Lidya atla anılır. Hız, bir ovanın gösterişidir."),
        item("Olimpiyat", "Sürer", "Ege'nin dört yıllık yarışı bu çağda da vardır. Anadolu'nun manşeti ise Sarde'dir."),
        item("Av", "Kralın günü", "Av, bir spor sayfasından çok bir iktidar resmidir.")
      ],
      television: [
        item("Alay", "Tek gösteri", "Herkes aynı anda kralın geçişine bakar. Başka bir kanal yoktur."),
        item("Pazar", "Şehir ekranı", "Ortak hayat, agorada kurulur."),
        item("Gece", "Anlatıcı", "Günün sonucu, akşam sofrasında bir kişinin ağzındadır.")
      ],
      internet: [
        item("Damga", "Sikke", "Uzak pazar, ağırlığı belli metale güvenir. Bu, çağın ortak protokolüdür."),
        item("Elçi", "Saraydan saraya", "Kyros ile Lidya arasındaki söz, yürüyen bir insandadır."),
        item("Pazar", "Ege ve iç toprak", "Kıyı kentleri ile iç Anadolu, aynı parada buluşmaya başlar.")
      ],
      marks: [],
      comparison: {
        phone: pair("Saray habercisi", "Bir yıkımın haberi önce kendi şehrinde duyulur. Uzak tapınak günler sonra konuşur."),
        internet: pair("Damgalı güven", "Ağ, sikke ve elçidir. Bir metal parçası, uzak pazarda söz yerine geçer."),
        games: pair("Zar ve damga", "Şans küçük bir küptedir. Paranın kendisi de avuçta bir oyuna döner."),
        cinema: pair("Mezarın duvarı", "Sahne toprağın altında ya da bir alayın geçişindedir. Tekrar izlenmez."),
        music: pair("Ziyafet ezgisi", "Çalgı sofradadır. Bu toprakların makamı, sonraki kitaplarda bir ad olarak kalacaktır."),
        transport: pair("At ve patika", "En gösterişli hız attadır. Düzenli kral yolu, fetihten sonra anlam kazanır."),
        social: pair("Agora", "Kalabalık pazarın kendisidir. Herkesin bir sayfası değil, şehrin bir meydanı vardır."),
        technology: pair("Standart para", "Yeni icat, ayarı belli altın ve gümüştür. Değer, ilk kez cepte standartlaşır.")
      }
    },
    "-334": {
      summary: "İskender baharda boğazı geçer. Granikos, aynı yılın savaşıdır.",
      lede: "Bir ordu Anadolu'ya ayak basar. Gordiyon ve İssos daha ertesi yıldır. Bu yıl, geçişin yılıdır.",
      voice: "O yıla döndüğünde bir ordunun yaklaştığını ancak toz ve bir haberci haber verirdi. Harita, yürüyerek değişirdi.",
      dayTexture: "Boğazın geçildiği gün, kesin bir takvim satırı değildir. Bahar olduğu anlatılır. Seçtiğin tarih, miladi sayının bu yıla koyduğu bir gündür.",
      intros: {
        world: "İskender, Makedonya'dan Asya'ya geçer. Pers İmparatorluğu'nun batı kapısı açılır.",
        turkey: "Granikos Çanakkale yakınlarındadır. Anadolu, bir seferin ilk sahnesi olur.",
        technology: "Kuşatma kuleleri ve filolar, çağın ağır teknolojisidir. Asıl hız hâlâ attadır.",
        games: "Askerin zarı ve şehrin tahta oyunu sürer. Yeni seyir, ordunun geçişidir.",
        movies: "Büyük İskender portreleri daha sonra çoğalacaktır. Bu yılın görüntüsü, tozun içindeki bir geçittir.",
        music: "Marş, bir borunun işaretidir. Şehirler kendi ezgilerini ayrıca söyler.",
        sports: "Olimpiyat geleneği sürer. 334, dört yıllık döngünün oyun yılı olmak zorunda değildir. Bu yılın yarışı bir nehirdedir.",
        television: "Ortak görüntü, surlardan bakanların gördüğü ordudur.",
        internet: "İskender'in yanında yürüyen kâtipler, seferin günlüğünü tutar. Ağ, ordunun kendi arşividir.",
        thatDay: "Yılın olayı bir geçiştir. Gün, o baharın içinden bir kesittir."
      },
      artifacts: {
        phone: { title: "Öncü atlı", text: "İlk haber, ordunun önündeki süvaridedir. Şehir, tozu görmeden de duyabilir." },
        game: { title: "Askerin zarı", text: "Kamp ateşinde küçük bir şans döner. Büyük savaş, sabaha kalır." },
        net: { title: "Sefer günlüğü", text: "Kâtipler yürüyüşü yazar. Bir yıl sonra bu sayfalar başka bir ülkenin hafızası olacaktır." },
        console: { title: "Kuşatma düzeni", text: "Surun karşısına kurulan kule ve koçbaşı, çağın en büyük aletidir." },
        film: { title: "Geçit", text: "On binlerce kişinin aynı yoldan geçmesi, çağın en geniş sahnesidir. Tek karesi bir mühürde kalır." },
        sport: { title: "Granikos", text: "Aynı yıl, Çanakkale yakınında bir nehir geçişi savaş olur. Bu bir stadyum değil, bir cephedir." }
      },
      world: [
        item("Geçiş", "Hellespontos", "Ordu baharda boğazı geçer. Asya seferi bu eşikle başlar."),
        item("Savaş", "Granikos", "İlk büyük karşılaşma aynı yıl, Anadolu'nun kuzeybatısındadır."),
        item("Sonra", "Ertesi yıl", "Gordiyon düğümü ve İssos, 333'ün hikâyesidir. Bu oda onları aceleyle içeri almaz.")
      ],
      turkey: [
        item("Kapı", "Çanakkale", "Anadolu'ya giriş, bir boğazdan olur. Troya'nın tepeleri seferin ilk manzarasıdır."),
        item("Nehir", "Granikos", "Biga yakınlarındaki çarpışma, Perslerin batıdaki ilk yenilgisi olarak anlatılır."),
        item("Şehir", "Serbest bırakılanlar", "Bazı kentler kapıyı açar, bazıları sura güvenir. Sefer, bir haritayı tek tek değiştirir.")
      ],
      technology: [
        item("Kuşatma", "Kule", "Sur, artık aşılamaz sayılmaz. Mühendislik, sabırla kurulur."),
        item("Filo", "Ege", "Kara ordusunun yanında gemiler de yürür. İkmal, denizin işidir."),
        item("Yazı", "Günlük", "Sefer, yürürken belgelenir. Tarih, olayın yanında yazılmaya başlar.")
      ],
      games: [
        item("Kamp", "Zar", "Asker, beklerken şans oynar."),
        item("Şehir", "Tahta", "İşgalin arifesinde de bir tahta kurulur. Oyun, sıradan günü tutar."),
        item("Söz", "Bilmece", "Gordiyon'un düğümü daha ertesi yıldır. Bu yıl, düğümün adı henüz bir duraktır.")
      ],
      movies: [
        item("Toz", "Geçit töreni", "Asıl görüntü, yolda uzayan bir kolondur."),
        item("Mühür", "Küçük portre", "Kralın yüzü yüzüklerde dolaşmaya başlar. Dev heykel daha sonra gelecektir."),
        item("Sahne yok", "Tiyatro sürer", "Yunan tiyatrosu vardır, savaş filmi yoktur. Şehir, oyunu ayrıca oynar.")
      ],
      music: [
        item("İşaret", "Boru", "Bir ses, birliği çevirir. Bu, müziğin en sert hâlidir."),
        item("Şehir", "Kendi ezgisi", "Kapısını açan kent, kendi şarkısını susturmaz."),
        item("Gece", "Kamp", "Ateşin başında söylenen, bir marştan çok bir özlemdir.")
      ],
      sports: [
        item("Nehir", "Granikos", "Yılın en çok anlatılan yarışı bir stadyumda değil, bir kıyıda olur."),
        item("Beden", "Falanks", "Sıkışık düzen, bir takım sporunun askerî hâlidir."),
        item("Ege", "Eski oyunlar", "Olimpiyat geleneği bitmemiştir. Bu yılın manşeti yine de bir seferdir.")
      ],
      television: [
        item("Sur", "Bakanlar", "Şehir, yaklaşan orduyu duvardan seyreder. Başka bir yayın yoktur."),
        item("Tellal", "Kapı kararı", "Açmak ya da kapanmak, yüksek sesle duyurulur."),
        item("Gece", "Fısıltı", "Asıl tartışma, kapılar kapandıktan sonra evlerde kalır.")
      ],
      internet: [
        item("Günlük", "Yürüyen arşiv", "Olanlar, ordunun kâtiplerinde birikir. Merkez uzaktadır."),
        item("Elçi", "Şehirden şehre", "Bir sonraki kapı, bir öncekini duymuştur. Ağ, korku ve meraktır."),
        item("Dil", "Üç dil", "Yunanca, yerli diller ve imparatorluğun yazışması aynı ovada durur.")
      ],
      marks: [],
      comparison: {
        phone: pair("Öncü atlı", "İlk haber bir süvaridedir. Şehir, tozu görmeden de duyabilir."),
        internet: pair("Sefer günlüğü", "Kayıt yürürken tutulur. Herkesin bir sayfası yok, ordunun bir arşivi vardır."),
        games: pair("Kamp zarı", "Bekleyiş küçük bir şansla geçer. Büyük seyir, yolun kendisidir."),
        cinema: pair("Tozun içindeki geçit", "En geniş sahne, yolda uzayan bir kolondur. Tekrarı bir mühürde kalır."),
        music: pair("Boru", "Bir ses bin kişiyi çevirir. Şarkı, ateşin başında ayrıca söylenir."),
        transport: pair("Boğaz ve at", "Çağın eşik olayı bir boğazın geçilmesidir. En hızlı birlik süvaridir."),
        social: pair("Surun üstü", "Kalabalık aynı orduya bakar. Karar, kapıda verilir."),
        technology: pair("Kuşatma aleti", "Yeni güç, suru aşan kulededir. Haber hâlâ yürüyen bir günlükte kalır.")
      }
    },
    "-44": {
      summary: "15 Mart'ta Sezar öldürülür. Anadolu'nun batısı çoktan Roma'nın ilidir.",
      lede: "Bir cumhuriyet, bir bıçak darbesinde başka bir çağa eğilir. Haber, denizi ancak haftalar sonra geçer.",
      voice: "O güne döndüğünde bir suikastı aynı anda bütün dünya izlemezdi. Roma'da bağırılan cümle, Anadolu'ya bir gemiyle gelirdi.",
      dayTexture: "Roma takviminin mart idusu, bugünün 15 Mart'ına karşılık okunur. Haftanın günü ise miladi takvimin geriye yürütülmüş hâlidir.",
      intros: {
        world: "Sezar senatoda öldürülür. Cicero hâlâ hayattadır. Cumhuriyet, kendi dilinde çatırdar.",
        turkey: "Batı Anadolu bir Roma ilidir. Bergama'nın kütüphanesi, sayfanın bir adresi olarak anılır.",
        technology: "Julius takvimi daha yeni başlamıştır. Mühendisliğin görkemi su kemeri ve yoldadır.",
        games: "Zar, latrunculi ve aşık kemiği oynanır. Büyük seyir, sirkte ve arenadadır.",
        movies: "Film yoktur. Yüz, bir mermer büstte ve bir sikkededir. Tiyatro ise canlıdır.",
        music: "Lir, hydraulis ve ordu borusu aynı imparatorlukta ayrı işler görür.",
        sports: "Geleneksel sayımda bu yıl da bir olimpiyat yılına denk gelir. Roma'nın kendi yarışı ise arabadır.",
        television: "Ortak görüntü, forumdaki bir kalabalıktır. Tekrarı, birinin mektubunda kalır.",
        internet: "Roma yolları ve deniz posta, çağın ağıdır. Cicero'nun mektupları, bu ağın en canlı hâllerinden biri olacaktır.",
        thatDay: "Yılın kilit günü, Roma'da bir mart ortasıdır. Seçtiğin tarih o yılın neresine düşerse, oda ona göre durur."
      },
      artifacts: {
        phone: { title: "Mektup", text: "Papirüs rulo olur, mühürle kapanır. Bir cümle, bir geminin rotasına emanet edilir." },
        game: { title: "Latrunculi", text: "Taşlar bir ızgarada asker gibi dizilir. Roma'nın satranca en yakın oyunudur." },
        net: { title: "Yol ağı", text: "Taş kaplı yol, lejyonu ve postayı aynı hatta bindirir. Mil taşı, çağın kilometre tabelasıdır." },
        console: { title: "Forum", text: "Toplanılan yer bir ekran değil, şehrin açık salonudur. Bağırış, yayının kendisidir." },
        film: { title: "Büst", text: "Bir yüz, mermerde çoğaltılır. Hareket yoktur, tanınmak vardır." },
        sport: { title: "Circus", text: "Araba, dar bir dönüşte şehri ayağa kaldırır. Olimpiyat ise hâlâ Olympia'dadır." }
      },
      world: [
        item("Suikast", "İdes", "15 Mart. Sezar senatoda öldürülür. Roma takviminin idusu, bugünün 15 Mart'ıyla okunur."),
        item("Sonra", "İç savaş daha bitmedi", "Cumhuriyet kendi dilinde savunulur. Asıl imparatorluk düzeni bu yıl ilan edilmez."),
        item("Mısır", "Aynı harita", "Kleopatra ile Roma aynı siyasi hikâyededir. Haber, iki liman arasında gecikir.")
      ],
      turkey: [
        item("İl", "Asia", "Batı Anadolu, Roma'nın Asia ilidir. Vergi ve vali, şehrin yeni cümlesidir."),
        item("Sayfa", "Bergama", "Kütüphane ve deri sayfa, bu coğrafyanın kitabı olarak anılır. Parşömen, bir ihtiyatlı gelenektir."),
        item("Doğu", "Sınır", "Her yer il değildir. Krallıklar ve tampon topraklar, haritanın doğusunda durur.")
      ],
      technology: [
        item("Takvim", "Yeni sayım", "Sezar'ın takvimi bir yıl önce başlamıştır. 44, o düzenin ilk yıllarındandır."),
        item("Su", "Kemer", "Şehre su, kemerlerle iner. Mühendislik, görünmeden akan bir lükstür."),
        item("Yol", "Mil taşı", "Mesafe standartlaşır. Bir haberin süresi, taşların arasından tahmin edilir.")
      ],
      games: [
        item("Tahta", "Latrunculi", "İki ordu, küçük taşlarla bir ızgarada karşılaşır."),
        item("Şans", "Tali", "Aşık kemiği ve zar, han köşesinde de villada da döner."),
        item("Seyir", "Arena", "Gladyatör dövüşü bir oyundan çok bir gösteridir. Karar, kalabalıktadır.")
      ],
      movies: [
        item("Sahne", "Tiyatro", "Maske, ses ve koro vardır. Perde canlıdır, film değildir."),
        item("Yüz", "Büst", "Sezar'ın yüzü mermerde ve sikkede çoğalır. Hareket yoktur."),
        item("Mektup", "Anlatılan sahne", "Suikastı görmeyen, bir mektubun cümlesinden izler.")
      ],
      music: [
        item("Tel", "Lir", "Şiir, bir çalgının üstünde okunur. Nakarat ezberdedir."),
        item("Su", "Hydraulis", "Suyla çalışan org, çağın en karmaşık çalgılarındandır."),
        item("Ordu", "Boru", "Lejyon bir sesle döner. Bu, imparatorluğun ritmidir.")
      ],
      sports: [
        item("Araba", "Circus", "Dönüşler dardır, şehir ayaktadır. Roma'nın kendi stadyumu budur."),
        item("Olimpiyat", "Döngü", "Geleneksel dört yıllık sayım, bu yılı da bir oyun yılına denk getirir."),
        item("Beden", "Palaestra", "Güreş ve yağ, gençlerin okuludur. Spor, bir eğitimin parçasıdır.")
      ],
      television: [
        item("Forum", "Açık yayın", "Bir konuşmayı görmek için meydana inilir. Tekrar ancak anlatılır."),
        item("Arena", "Şehir randevusu", "Kalabalık aynı dövüşe bakar. Ertesi gün, iş bununla açılır."),
        item("Mektup", "Geç gelen bülten", "Roma'daki sahne, Anadolu'da bir tomar kâğıt olur.")
      ],
      internet: [
        item("Yol", "Mil taşı", "Taş kaplı ağ, postayı ve lejyonu aynı hızda düşünür."),
        item("Deniz", "Gemi postası", "Bir mektup, mevsimin rüzgârına kalır."),
        item("Sayfa", "Papirüs", "Rulo, çağın ekranıdır. Bergama'nın deri sayfası ise kâğıdın inatçı kardeşidir.")
      ],
      marks: [
        { month: 3, day: 15, title: "İdus Martiae", text: "Roma takviminde martın idusu. Sezar senatoda öldürülür. Bugünün 15 Mart'ı, o günün karşılığı olarak okunur." }
      ],
      comparison: {
        phone: pair("Mühürlü rulo", "Mesaj papirüstedir. Anadolu, Roma'daki bir çığlığı ancak gemiyle duyar."),
        internet: pair("Yol ve deniz", "Ağ, mil taşları ve limanlardır. Mektup, çağın en hızlı kişisel sayfasıdır."),
        games: pair("Tahta ve arena", "Evde latrunculi kurulur. Şehrin büyük oyunu ise sirkte ve arenada seyreder."),
        cinema: pair("Maske ve büst", "Tiyatro canlıdır, yüz mermerdedir. Karanlık salonda dönen bir şerit yoktur."),
        music: pair("Lir ve boru", "Şiir bir telle okunur, ordu bir boruyla döner. Kayıt yoktur."),
        transport: pair("Taş yol", "Mesafe mil taşıyla standartlaşır. En hızlı özel haber yine bir atlıdır."),
        social: pair("Forum", "Kalabalık meydana iner. Uzaktaki tanıdık, bir rulonun içindedir."),
        technology: pair("Takvim ve kemer", "Yeni sayım bir yıllıktır. Şehre su, taş kemerlerle iner.")
      }
    },
    330: {
      summary: "Konstantinopolis bu yıl adanır. Şehrin adı henüz İstanbul değildir.",
      lede: "Bir imparator, eski bir Yunan kentini yeni başkent ilan eder. 11 Mayıs, sonraki anlatıların tuttuğu gündür.",
      voice: "O yıla döndüğünde bir başkentin kurulduğunu ancak bir ferman ve bir yolcu haber verirdi. Şehir, henüz kendi surlarının içinde büyüyordu.",
      dayTexture: "11 Mayıs, şehrin adandığı gün olarak anlatılır. Haftanın adı miladi takvimle okunur. O yılın kendi çarşambası başka bir sayımın içindeydi.",
      intros: {
        world: "Roma'nın ağırlığı doğuya kayar. Konstantin, tek bir tanrıyı ve tek bir başkenti aynı hikâyede tutar.",
        turkey: "Burası Konstantinopolis'tir. İstanbul adı çok daha sonra söylenecektir. Boğaz, bir imparatorluğun yeni eşiğidir.",
        technology: "Sur, liman ve su yolu şehri ayakta tutar. Theodosius'un büyük surları daha sonraki yüzyıllardadır.",
        games: "Hipodrom, şehrin büyük oyunudur. Zar ve tahta ayrıca, evin içinde kalır.",
        movies: "Mozaik ve fildişi, donmuş sahnelerdir. Hareketli görüntü yoktur.",
        music: "İlahi, sarayın ve kilisenin ezgisidir. Sokak türküsü ayrıca, ağızda yaşar.",
        sports: "Araba yarışı hipodromdadır. Olimpiyat geleneği ise bu yüzyılda solmaya yakındır.",
        television: "Ortak görüntü, hipodromun kendisidir. Herkes aynı dönüşe bakar.",
        internet: "İmparatorluk postası ve deniz, haberin ağıdır. Ferman, mühürle yürür.",
        thatDay: "Yılın günü bir şehrin adanmasıdır. Seçtiğin tarih o yılın neresine düşerse, oda ona göre durur."
      },
      artifacts: {
        phone: { title: "Ferman", text: "İmparatorun sözü mühürlüdür. Bir şehir, bir kâğıtla başkent olur." },
        game: { title: "Hipodrom", text: "Atlar ve arabalar, şehrin ortasında döner. Bu, çağın en kalabalık oyunudur." },
        net: { title: "İmparatorluk postası", text: "Yol ve gemi, fermanı taşır. Cevap, mevsim sürebilir." },
        console: { title: "Hipodrom", text: "Toplanılan yer bir salon değil, iki yanı heykelli uzun bir alandır." },
        film: { title: "Mozaik", text: "Küçük taşlar bir yüzü ve bir sahneyi tutar. Işık, duvardan gelir." },
        sport: { title: "Araba yarışı", text: "Dört at, dar bir dönüş. Şehir bu tozu görmek için iner." }
      },
      world: [
        item("Başkent", "Yeni Roma", "Kent, 11 Mayıs'ta adanır diye anlatılır. Roma'nın adı doğuya taşınır."),
        item("İnanç", "Yeni düzen", "Hıristiyanlık imparatorluğun resmi yönüdür. Tartışma bitmiş değildir."),
        item("Sınır", "İki yakada Roma", "Batı henüz durur. Ağırlık, Boğaz'ın kıyısına kaymıştır.")
      ],
      turkey: [
        item("Ad", "Konstantinopolis", "Şehir Byzantion'un üstüne kurulur. İstanbul, ileride söylenecek addır."),
        item("Boğaz", "Eşik", "İki kıta, bir başkentin önündedir. Liman, şehrin asıl kapısıdır."),
        item("Sur", "İlk çevre", "Bu yılın suru, beşinci yüzyılın büyük duvarı değildir. Şehir henüz genişlemektedir.")
      ],
      technology: [
        item("Su", "Kemer ve sarnıç", "Kalabalık bir kenti ayakta tutan şey, görünmeyen sudur."),
        item("Liman", "Haliç", "Gemi, buğdayı ve haberi aynı kıyıya bırakır."),
        item("Yol", "Milliarium", "Mesafe hâlâ taşla sayılır. Başkent, yolların yeni sıfır noktası olur.")
      ],
      games: [
        item("Hipodrom", "Quadriga", "Dört atlı araba, şehrin takımı gibidir. Mavi ve yeşil daha sonra da bağıracaktır."),
        item("Zar", "Ev", "Küçük şans, sarayın dışında da döner."),
        item("Tahta", "Latrunculi", "Roma'nın tahta oyunu bu yüzyılda da kurulur.")
      ],
      movies: [
        item("Taş", "Mozaik", "Bir aziz ya da bir imparator, bin küçük taşta durur."),
        item("Fildişi", "Küçük sahne", "Konsül diptiği, avuç içindeki törendir."),
        item("Yok", "Perde yok", "Tiyatro solmuştur. Asıl görüntü, hipodromdadır.")
      ],
      music: [
        item("İlahi", "Saray", "Ezgi, yeni inancın diliyle söylenir."),
        item("Hipodrom", "Bağırış", "Takımların sesi, şehrin korosudur."),
        item("Sokak", "Ağız", "Nota defteri yaygın değildir. Şarkı, hatırlayanda kalır.")
      ],
      sports: [
        item("Araba", "Hipodrom", "Yılın sporu bir stadyumdan çok bir şehrin ortasıdır."),
        item("Olimpiyat", "Soluş", "Dört yıllık oyunlar bu çağda tükenmeye yakındır. 393'te yasaklanacaklardır."),
        item("Beden", "Saray", "Av ve güreş, imparatorun gösterisi olarak sürer.")
      ],
      television: [
        item("Hipodrom", "Tek yayın", "On binlerce kişi aynı dönüşe bakar. Tekrar ancak anlatılır."),
        item("Tören", "Adanma", "Şehrin kuruluşu, bir kalabalığın gördüğü geçittir."),
        item("Ferman", "Geç haber", "Uzak il, başkenti bir kâğıtla duyar.")
      ],
      internet: [
        item("Posta", "Cursus publicus", "İmparatorluğun resmi ağı, atlı ve konaktır."),
        item("Deniz", "Buğday", "Mısır'ın tahılı, başkentin nefesidir. Gemi gecikirse şehir konuşur."),
        item("Mühür", "Ferman", "Söz, balmumu ve bir yüzükle kapanır.")
      ],
      marks: [
        { month: 5, day: 11, title: "Adanma", text: "Konstantinopolis'in adandığı gün olarak anlatılır. Şehir, yeni bir Roma diye ilan edilir." }
      ],
      comparison: {
        phone: pair("Mühürlü ferman", "Bir şehir, imparatorun kâğıdıyla başkent olur. Cevap atlıyla döner."),
        internet: pair("Posta ve gemi", "Ağ, konaklar ve limanlardır. Tahıl ile haber aynı teknededir."),
        games: pair("Hipodrom", "Büyük oyun dört attır. Evde zar ve tahta ayrıca durur."),
        cinema: pair("Mozaik", "Sahne duvarda donmuştur. Işık, taşların arasından gelir."),
        music: pair("İlahi", "Ezgi saraydadır. Sokak, kendi şarkısını ezberler."),
        transport: pair("At ve yelken", "En hızlı resmi haber atlıdır. Şehri besleyen şey gemidir."),
        social: pair("Hipodrom", "Kalabalık aynı yarışa bakar. Uzak il, bir fermanla haberdar olur."),
        technology: pair("Sur, su, liman", "Yeni başkent bunlarsız durmaz. Büyük surlar ise daha sonra örülecektir.")
      }
    },
    622: {
      summary: "Hicret bu yıla yazılır. Yeni bir takvim, sonradan bu yılın içine kurulacaktır.",
      lede: "Bir topluluk Mekke'den Medine'ye geçer. Günün tek bir miladi satırı yoktur. Yılın kendisi bir başlangıçtır.",
      voice: "O yıla döndüğünde bir yolculuğun haberini ancak bir kervan getirirdi. Takvim, olayı daha sonra kendi sıfırına bağlayacaktı.",
      dayTexture: "Hicretin günü, üzerinde anlaşılmış tek bir miladi tarih değildir. Seçtiğin gün, o yılın içinden bir kesittir. Hafta, bugünün takvimiyle okunur.",
      intros: {
        world: "Arabistan'da yeni bir topluluk şehir değiştirir. Bu yürüyüş, sonraki yüzyılların takvim başlangıcı olacaktır.",
        turkey: "Anadolu bu yıl henüz o yürüyüşün uzağındadır. Burada Bizans vardır. Değişim, daha sonra bu topraklara gelecektir.",
        technology: "Deve, kuyu ve yıldız, yolculuğun aletleridir. Yazı, deri ve kemik üstünde de durur.",
        games: "Şiir yarışı ve zar, çölün ve şehrin oyunudur. Büyük seyir, bir panayırda kurulur.",
        movies: "Görüntü, şiirde ve nakışta kalır. Perde yoktur.",
        music: "Şiir yüksek sesle okunur. Çalgı, her mecliste aynı değildir.",
        sports: "At ve deve, mesafenin yarışıdır. Stadyum bu coğrafyanın aleti değildir.",
        television: "Ortak söz, bir şairin okuduğu kasidedir. Kalabalık, panayırda toplanır.",
        internet: "Kervan, haberin ve malın ağıdır. Hicret de bir yoldur.",
        thatDay: "Bu yıl bir takvimin eşiği olarak hatırlanır. Seçtiğin gün, o eşiğin içindedir."
      },
      artifacts: {
        phone: { title: "Kervan haberi", text: "Bir cümle, devenin yanında yürüyen kişinin ağzındadır." },
        game: { title: "Şiir yarışı", text: "Söz, bir panayırda ölçülür. En iyi beyit, şehrin hafızasına kalır." },
        net: { title: "Kervan yolu", text: "Mekke, Medine ve Şam aynı ağdadır. Mal ile haber birlikte gider." },
        console: { title: "Panayır", text: "Toplanılan yer Ukaz gibi bir alandır. Sahne, açık havadadır." },
        film: { title: "Kaside", text: "Görüntü yoktur, sahne ezberdedir. Bir şiir, bir filmin yerini tutar." },
        sport: { title: "At", text: "Mesafe, nalın hızıyla ölçülür. Ödül, şöhret ve bir bahistir." }
      },
      world: [
        item("Yürüyüş", "Hicret", "Topluluk bu yıl Medine'ye geçer. Tarihçiler günü tek bir miladi satırda kilitlemez."),
        item("Takvim", "Sonraki sıfır", "Hicri yılbaşı sonradan bu yılın içine konacaktır. 622, bir çağın adı olur."),
        item("Şehir", "Medine", "Yesrib, yeni bir toplum sözleşmesinin adresi olur. Bu, bir yolculuğun varışıdır.")
      ],
      turkey: [
        item("Uzak", "Bizans", "Anadolu bu yıl Konstantinopolis'e bakar. Hicret, henüz bu dağların haberi değildir."),
        item("Sınır", "Suriye kapısı", "Şam'a inen kervan, Anadolu'nun güney eşiğine yaklaşır."),
        item("Sonra", "Yüzyıllar var", "Bu toprakların o yürüyüşle tanışması, Malazgirt'ten de öncedir ama bu yıl değildir.")
      ],
      technology: [
        item("Yol", "Deve", "Çölün taşıtı, suyun hesabını bilen hayvandır."),
        item("Gökyüzü", "Yıldız", "Yön, takımyıldızla bulunur. Pusula daha sonra gelecektir."),
        item("Yazı", "Deri", "Söz, kemik, deri ve hafızada durur. Kâğıt bu coğrafyada henüz yaygın değildir.")
      ],
      games: [
        item("Söz", "Şiir", "Ukaz panayırında beyit yarışır. Oyun, bir dildir."),
        item("Şans", "Zar", "Küçük kemik, çadırın içinde de döner."),
        item("At", "Bahis", "Hız, bir iddianın bahanesi olur.")
      ],
      movies: [
        item("Ses", "Kaside", "Sahne, yüksek sesle kurulur ve biter."),
        item("Nakış", "Kumaş", "Desen, bir hikâyeyi iplikle tutar."),
        item("Yok", "Heykel yok", "Bu topluluğun görüntüsü heykel değildir. Söz, daha ağır basar.")
      ],
      music: [
        item("Okuma", "Şiir", "Ezgi ile söz birbirinden henüz ayrılmaz."),
        item("Meclis", "Ses", "Çalgı her sofrada yoktur. Ses, asıl alettir."),
        item("Panayır", "Hafıza", "Beğenilen beyit, şehrin şarkısı gibi dolaşır.")
      ],
      sports: [
        item("At", "Koşu", "Mesafe ve bahis, çölün yarışıdır."),
        item("Güreş", "Çadır", "İki kişi, bir çemberin içinde ölçülür."),
        item("Yok", "Stadyum yok", "Hipodrom bu coğrafyanın âdeti değildir.")
      ],
      television: [
        item("Panayır", "Ortak gün", "Uzak kabileler aynı şiiri duymak için bir araya gelir."),
        item("Mescit", "Yeni toplanma", "Medine'de topluluk, yeni bir odada buluşmaya başlar."),
        item("Kervan", "Geç bülten", "Mekke'deki cümle, Şam'a haftalar sonra varır.")
      ],
      internet: [
        item("Yol", "Kervan", "Baharat, deri ve haber aynı hatta gider."),
        item("Hafıza", "Hafız", "Yazılmayan söz, ezberde çoğalır. Bu, çağın yedeğidir."),
        item("Mektup", "Elçi", "Bir davet, güvenilen bir kişiyle yollanır.")
      ],
      marks: [],
      comparison: {
        phone: pair("Kervanın ağzı", "Haber, yürüyen birinin yanında gider. Aynı anda iki şehir duymaz."),
        internet: pair("Panayır ağı", "Bağlantı kervandır. Söz, hem deride hem hafızada durur."),
        games: pair("Şiir ve at", "En büyük yarış bir beyittir. Hız ise nalın altındadır."),
        cinema: pair("Kaside", "Sahne sesle kurulur. Duvar resmi bu topluluğun perdesi değildir."),
        music: pair("Okunan söz", "Ezgi ile şiir aynı nefestir. Kayıt, ezberdir."),
        transport: pair("Deve", "Çölün arabası hayvandır. Yön, yıldızla bulunur."),
        social: pair("Panayır", "Kalabalık belli bir mevsimde toplanır. Yeni topluluk Medine'de bir oda kurar."),
        technology: pair("Yıldız ve deri", "Yol gökyüzünden okunur. Yazı, taşınabilir bir deridedir.")
      }
    },
    1071: {
      summary: "26 Ağustos. Malazgirt'te Alparslan ile Romanos aynı ovadadır.",
      lede: "Bir öğleden sonra, Anadolu'nun kapısı diye anlatılacak savaş olur. Haber, iki başkente de geç varır.",
      voice: "O güne döndüğünde sonucu akşam gazetesinde okumazdın. Konstantinopolis, imparatorunun esir düştüğünü günler sonra duyardı.",
      dayTexture: "26 Ağustos, savaşın günü olarak tutulur. Seçtiğin tarih o günden önceyse, ordu henüz ovadadır. Sonraysa, haber yoldadır.",
      intros: {
        world: "Büyük Selçuklu ile Bizans, Van Gölü'nün kuzeyinde karşılaşır. Savaş kısadır, sonucu uzundur.",
        turkey: "Malazgirt bu topraklardadır. Anadolu'nun sonraki yüzyılları, bu ovaya bakılarak anlatılacaktır.",
        technology: "Atlı okçu, çağın hızlı teknolojisidir. Sur hâlâ kalındır, ama ova başka türlü tutulur.",
        games: "Ordugâhta zar, sarayda tahta vardır. Yılın seyri bir savaştır.",
        movies: "Minyatür daha sonra bu sahneyi çizecektir. Bu yıl, olayın kendisidir.",
        music: "Mehterin bildiğimiz düzeni daha sonradır. Bu yıl davul ve boru, iki ordunun da işaretidir.",
        sports: "At, bir spor değil bir savaş aletidir. Yarış, ovada kalır.",
        television: "Ortak görüntü yoktur. İki ordu birbirini görür, şehirler görmez.",
        internet: "Ulak, çağın ağıdır. Esir imparatorun haberi, bir atlıyla iner.",
        thatDay: "Yılın kilit günü 26 Ağustos'tur. Oda, seçtiğin tarihe göre savaşın öncesini ya da sonrasını taşır."
      },
      artifacts: {
        phone: { title: "Ulak", text: "Sonuç, köpüren bir atın üstündedir. Başkent, ovayı görmez." },
        game: { title: "Ordugâh zarı", text: "Asker beklerken küçük bir şans döner. Büyük oyun, sabahtadır." },
        net: { title: "Ulak zinciri", text: "Bir haber, değiştirilen atlarla iner. Yol, imparatorluğun siniridir." },
        console: { title: "Ova", text: "Saha bir stadyum değildir. İki ordu, açık arazide dizilir." },
        film: { title: "Sonraki minyatür", text: "Bu savaşın resmi, olan gün çizilmez. Hafıza önce sözdedir." },
        sport: { title: "Atlı ok", text: "Hız ve menzil, bu ordunun ustalığıdır. Tribün yoktur." }
      },
      world: [
        item("Ova", "Malazgirt", "26 Ağustos. Alparslan ile IV. Romanos karşılaşır. Savaş bir öğünden uzun sürmez."),
        item("Sonuç", "Esir imparator", "Romanos esir düşer. Konstantinopolis bunu hemen duymaz."),
        item("Kapı", "Anadolu", "Tek bir savaş bir ülkeyi bir günde değiştirmez. Yine de sonraki anlatı buradan başlar.")
      ],
      turkey: [
        item("Yer", "Malazgirt", "Ova, Van'ın kuzeyindedir. Bu, uzak bir cephe değil, bu toprakların içidir."),
        item("İki dil", "Aynı gün", "Sahada Türkçe, Rumca ve başka diller vardır. Sonrasında da öyle kalacaktır."),
        item("Şehir", "Surlar durur", "Konya, İznik ve Konstantinopolis o gün düşmez. Değişen, ovanın sahibidir.")
      ],
      technology: [
        item("Yay", "Atlı okçu", "Eğer ve bileşik yay, ovadaki asıl makinedir."),
        item("Sur", "Hâlâ kalın", "Şehirler taşla korunur. Ova ise atla tutulur."),
        item("Yol", "Ulak", "Haberin teknolojisi, yedek attır.")
      ],
      games: [
        item("Kamp", "Zar", "Gece, küçük bir şansla geçer."),
        item("Saray", "Tahta", "Bizans'ın tahta oyunu o hafta da kuruludur. Savaş, onu yarıda bırakır."),
        item("Seyir", "Yok", "Bu karşılaşmanın seyircisi iki ordudur.")
      ],
      movies: [
        item("Söz", "İlk anlatı", "Olan, önce ağza düşer. Minyatür yüzyıllar sonra gelecektir."),
        item("Mühür", "Ferman", "Zafer, bir yüzükle de duyurulur."),
        item("Yok", "Perde yok", "Ovada bir sahne vardır, karanlık bir salon yoktur.")
      ],
      music: [
        item("İşaret", "Davul ve boru", "Bir vuruş, bir hattı çevirir."),
        item("Sonra", "Mehter değil", "Bildigimiz mehter düzeni bu yılın adıyla anlatılmaz."),
        item("Akşam", "Ağıt ve türkü", "İki taraf da kendi ölülerini kendi dilinde anar.")
      ],
      sports: [
        item("At", "Savaş", "Yılın en hızlı yarışı bir stadyumda değildir."),
        item("Ok", "Menzil", "Uzaklık, bir yayın gerilmesidir."),
        item("Yok", "Şenlik ertelenir", "Hipodrom o hafta bu ovayı bilmez.")
      ],
      television: [
        item("Ova", "Görenler", "Savaşı yalnızca orada olan görür."),
        item("Ulak", "Geç yayın", "Başkent, sonucu bir atlıdan dinler."),
        item("Sonra", "Anlatı", "Ertesi yıllar, bu öğleden sonrayı büyüterek anlatacaktır.")
      ],
      internet: [
        item("At", "Ulak", "Zincir, haberin hızıdır."),
        item("Ferman", "Mühür", "Alparslan'ın sözü de Romanos'un sözü de kâğıtta yürür."),
        item("Dil", "Tercüman", "İki ordu, esir ve elçi üzerinden konuşur.")
      ],
      marks: [
        { month: 8, day: 26, title: "Malazgirt", text: "Alparslan ile IV. Romanos Malazgirt ovasında karşılaşır. Savaş kısadır." }
      ],
      comparison: {
        phone: pair("Ulak", "Sonuç, yedek atla iner. Başkent ovayı görmez."),
        internet: pair("At zinciri", "Ağ, değiştirilen atlardır. Ferman mühürle kapanır."),
        games: pair("Ordugâh zarı", "Küçük şans gecededir. Büyük karşılaşma bir ovadadır."),
        cinema: pair("Henüz minyatür yok", "Sahne önce söz olur. Resim, sonraki yüzyılların işidir."),
        music: pair("Davul", "Bir vuruş hattı çevirir. Mehterin bildiğimiz düzeni daha sonradır."),
        transport: pair("At", "En hızlı şey süvaridir. Şehirler hâlâ surun arkasındadır."),
        social: pair("İki ordu", "O günün kalabalığı bir stadyum değil, iki saftır."),
        technology: pair("Eğer ve yay", "Ovanın makinesi atlı okçudur. Sur, şehirde kalır.")
      }
    },
    1299: {
      summary: "Osmanlı'nın kuruluşu, sonraki anlatılarda bu yıla bağlanır. O günün bir fermanı yoktur.",
      lede: "Söğüt civarında küçük bir beylik, ileride bir imparatorluk diye hatırlanacaktır. 1299 bir eşiktir, bir tutanaktır.",
      voice: "O yıla döndüğünde bir devletin kurulduğunu ilan eden bir gazete yoktu. Sınır, bir uç beyinin at sürdüğü yerdi.",
      dayTexture: "Bu yıla kilitli tek bir kuruluş töreni bilinmez. Seçtiğin gün, o uçtaki hayatın içinden bir kesittir.",
      intros: {
        world: "Moğol fırtınası dinmiş, Anadolu beyliklere bölünmüştür. Bizans hâlâ Konstantinopolis'tedir, ama içi dardır.",
        turkey: "Osman Bey, Söğüt ve çevresinde anlatılır. Bilecik, Yenişehir ve İznik bu hikâyenin sonraki duraklarıdır.",
        technology: "Uçta teknoloji attır, yaydır, küçük bir kaledir. Barut bu topraklarda henüz belirleyici değildir.",
        games: "Cirit ve ok, hem talim hem oyundur. Zar, kışla kadar eski bir alışkanlıktır.",
        movies: "Destan ağızdadır. Bu yılın resmi, sonraki levhalarda çizilecektir.",
        music: "Kopuz ve türkü, obanın ezgisidir. Saray musikisi daha kurulmamıştır.",
        sports: "Cirit, bu coğrafyanın at üstü oyunudur. Hipodrom uzaktadır.",
        television: "Ortak görüntü, bir alayın köye girişidir.",
        internet: "Uç beyi, haberini atlıyla alır. Komşu tekke ve komşu hisar, ağın düğümleridir.",
        thatDay: "1299 bir geleneğin yılıdır. Oda, o uçtaki gündelik hayatı taşır."
      },
      artifacts: {
        phone: { title: "Uç ulak", text: "Komşu hisarın haberi, bir atlıyla gelir. Mühür küçüktür." },
        game: { title: "Cirit", text: "At üstünde değnek kapışılır. Talim ile oyun aynı ovadadır." },
        net: { title: "Uç yolu", text: "Han, tekke ve hisar, küçük bir haber ağı kurar." },
        console: { title: "Ova", text: "Toplanılan yer bir saray salonu değil, açık bir alandır." },
        film: { title: "Anlatı", text: "Kuruluş, sonraki yüzyılların ağzında sahne olacaktır. Bu yıl daha sadedir." },
        sport: { title: "Ok ve cirit", text: "Menzil ile çeviklik, beyliğin sporu sayılır." }
      },
      world: [
        item("Parça", "Beylikler", "Anadolu tek bir taht değildir. Her vadi kendi beyini tanır."),
        item("Doğu", "İlhanlı gölgesi", "Moğol hâkimiyeti resmen sürer. Uçta ise gündelik hayat daha yerlidir."),
        item("Batı", "Yorgun Bizans", "Konstantinopolis durur. Sınırdaki kaleler ise daha küçük hesaplar tutar.")
      ],
      turkey: [
        item("Gelenek", "1299", "Kuruluş, sonraki tarih anlatısında bu yıla yazılır. Çağdaş bir kuruluş fermanı elimizde değildir."),
        item("Yer", "Söğüt", "Osman Bey'in adı bu çevrede anlatılır. Şehirler henüz büyümemiştir."),
        item("Komşu", "Diğer beylikler", "Germiyan, Candar ve başkaları aynı haritadadır. Osmanlı, içlerinden biridir.")
      ],
      technology: [
        item("At", "Uç", "En işe yarar alet, dayanıklı bir attır."),
        item("Kale", "Küçük sur", "Tahta ve taş, bir geçidi tutar. Top daha sonra gelecektir."),
        item("Yay", "Talim", "Ok, hem avın hem sınırın aletidir.")
      ],
      games: [
        item("Cirit", "Ova", "Değnek, atın üstünde el değiştirir."),
        item("Ok", "Menzil", "Hedef, bir deri ya da bir destedir."),
        item("Zar", "Kış", "Uzun gecede küçük bir şans döner.")
      ],
      movies: [
        item("Ağız", "Destan", "Kuruluş hikâyesi henüz yazılmamıştır. Söz, obada dolaşır."),
        item("Sonra", "Levha", "Beyin resmi, sonraki çini ve minyatürdedir."),
        item("Yok", "Sahne yok", "Bu yılın görüntüsü bir alayın tozudur.")
      ],
      music: [
        item("Kopuz", "Oda", "Tel, küçük bir çalgıda gezilir."),
        item("Türkü", "Ova", "Şarkı bir sefere ya da bir ayrılığa bağlanır."),
        item("Yok", "Saray faslı yok", "Klasik musikinin bildiğimiz düzeni daha sonra kurulacaktır.")
      ],
      sports: [
        item("Cirit", "Bey sporu", "At üstü oyun, savaşın provaları gibidir."),
        item("Güreş", "Yağlı", "İki kişi, bir çemberde ölçülür. Bu âdet daha eskidir."),
        item("Av", "Sınır", "Av, hem geçim hem gösteridir.")
      ],
      television: [
        item("Alay", "Köy", "Bir beyin geçişi, o günün ortak görüntüsüdür."),
        item("Tekke", "Anlatı", "Akşam, bir hikâye ile kapanır."),
        item("Ulak", "Komşu", "Öteki hisar, olayı ertesi gün duyar.")
      ],
      internet: [
        item("Han", "Düğüm", "Yolcular, hem mal hem söz bırakır."),
        item("Atlı", "Uç postası", "Resmi bir imparatorluk postası değildir. Güvenilen kişi gider."),
        item("Ağız", "Oda", "Yazı azdır. Hafıza, yaşlıdadır.")
      ],
      marks: [],
      comparison: {
        phone: pair("Uç ulak", "Komşu hisar, bir atlıyla haberleşir. Mühür henüz küçüktür."),
        internet: pair("Han ve tekke", "Ağ, yol üstündeki duraklardır. Söz çoğu zaman yazılmaz."),
        games: pair("Cirit", "Büyük oyun at üstündedir. Kışın zar yeter."),
        cinema: pair("Henüz destan", "Kuruluş sahnesi sonraki yüzyıllarda anlatılacaktır. Bu yıl daha sakindir."),
        music: pair("Kopuz", "Ezgi obadadır. Saray faslı kurulmamıştır."),
        transport: pair("At", "Uçtaki mesafe nalla ölçülür. Deniz, bu beyliğin işi değildir."),
        social: pair("Alay", "Kalabalık, bir geçidi görmek için durur. Başka bir yayın yoktur."),
        technology: pair("Yay ve küçük kale", "Barut belirleyici değildir. Sınırı tutan şey at ve taştır.")
      }
    },
    1453: {
      summary: "29 Mayıs. Konstantinopolis alınır. Bir çağın kapısı bu salıya yazılır.",
      lede: "Toplar surda gedik açar. Şehir, aynı gün başka bir adın eşiğine gelir.",
      voice: "O sabaha döndüğünde sonucu bir çan ya da bir ezan haber verirdi. Avrupa, şehrin düştüğünü haftalar sonra konuşurdu.",
      dayTexture: "29 Mayıs salıya denk gelir. Öncesinde kuşatma sürmektedir. O gün, surun açıldığı gündür.",
      intros: {
        world: "Son Roma imparatoru şehirde ölür. II. Mehmed, 21 yaşındadır. Haber, İtalya'ya gemiyle iner.",
        turkey: "Şehir İstanbul olmaya başlar. Ayasofya aynı gün camiye çevrilir. İsimler, bir kuşakta değişecektir.",
        technology: "Şahi top, bu kuşatmanın makinesidir. Urban'ın döktüğü toplar, surun artık aşılamaz olmadığını gösterir.",
        games: "Ordugâhta zar sürer. Şehrin hipodromu ise o hafta yarışmaz.",
        movies: "Fetih, sonraki minyatürlerde bir sahne olacaktır. Bu sabah, dumanın kendisidir.",
        music: "Mehter kuşatmanın ritmidir. Şehrin içindeki ilahi, aynı sabah susar.",
        sports: "Bu yılın yarışı bir stadyumda değil, bir surun önündedir.",
        television: "Ortak görüntü, sura bakan iki kalabalıktır. Biri dışında, biri içindedir.",
        internet: "Tüccar mektubu, şehrin düştüğünü Avrupa'ya taşır. Bazı tekneler haberden hızlı kaçar.",
        thatDay: "Yılın günü 29 Mayıs'tır. Seçtiğin tarih kuşatmanın neresine düşerse, oda orada durur."
      },
      artifacts: {
        phone: { title: "Kaçan gemi", text: "Şehrin düştüğü, bazen bir tüccarın mektubundan önce bir teknenin varışıyla duyulur." },
        game: { title: "Ordugâh zarı", text: "Topun arasında küçük bir şans döner. Kimse bu oyunu anlatmaz." },
        net: { title: "Tüccar mektubu", text: "Venedik ve Ceneviz, aynı haberi ayrı gemilerle alır." },
        console: { title: "Şahi top", text: "Surun karşısına kurulan top, çağın en ağır aletidir." },
        film: { title: "Duman", text: "O sabahın görüntüsü bir gravürden önce dumandır. Minyatür sonra çizilir." },
        sport: { title: "Sur", text: "Gedik, bir yarışın çizgisi gibi anlatılacaktır. O gün bir savaştır." }
      },
      world: [
        item("Salı", "29 Mayıs", "Şehir düşer. XI. Konstantinos savaşta ölür. II. Mehmed içeri girer."),
        item("Son", "Roma'nın adı", "Batı, bunu bir çağın kapanışı diye okuyacaktır. Doğu, bir başkentin açılışı diye."),
        item("Deniz", "Zincir", "Haliç'in zinciri aşılır. Gemiler, karadan da yürütülür diye anlatılır.")
      ],
      turkey: [
        item("Şehir", "Ayasofya", "Aynı gün camiye çevrilir. Mozaikler zamanla örtülecektir."),
        item("Ad", "İstanbul", "Konstantinopolis bir günde silinmez. Yeni ad, ağızda yavaş yerleşir."),
        item("İnsan", "Yerinde kalanlar", "Şehir boşaltılmaz. Rumca, Ermenice ve sonra başka diller sokakta kalır.")
      ],
      technology: [
        item("Top", "Şahi", "Macar Urban'ın döktüğü toplar suru yorar. Bronz, bu kuşatmanın metalidir."),
        item("Gemi", "Karadan geçiş", "Haliç'e indirilen tekneler, kuşatmanın en çok anlatılan mühendisliğidir."),
        item("Sur", "Artık yetmez", "Bin yıllık duvar, barutun karşısında eski bir teknolojidir.")
      ],
      games: [
        item("Kamp", "Zar", "Uzun kuşatmada küçük oyunlar sürer."),
        item("Hipodrom", "Susar", "At meydanı o hafta yarış için değildir."),
        item("Sonra", "Saray", "Yeni sarayın oyunları daha kurulmamıştır. Bu yıl ordugâhtır.")
      ],
      movies: [
        item("Duman", "O sabah", "Gedikten girenlerin gördüğü, bir gravürden kalabalıktır."),
        item("Sonra", "Minyatür", "Nakkaş, bu günü yıllar sonra bir sayfaya sığdıracaktır."),
        item("Çan", "Son ses", "Şehrin kendi ilanı, susmadan önceki çandır.")
      ],
      music: [
        item("Mehter", "Kuşatma", "Davul, surun dışında günlerdir vurur."),
        item("İçeride", "İlahi", "Ayasofya'da okunan, o sabah son kez o düzendedir."),
        item("Sonra", "Ezan", "Öğlen, şehirde başka bir çağrı duyulur.")
      ],
      sports: [
        item("Sur", "Gedik", "Yılın mesafesi bir duvarın kalınlığıdır."),
        item("Deniz", "Zincir", "Haliç, bir yarış parkuru gibi aşılır."),
        item("Yok", "Şenlik yok", "Hipodrom bu bahar eğlence için açılmaz.")
      ],
      television: [
        item("İki yan", "Sur", "İçerdekiler ve dışardakiler aynı dumanı başka türlü görür."),
        item("Gemi", "Avrupa'ya yayın", "Haber, bir limana varan mektuptur."),
        item("Çan ve ezan", "Şehrin sesi", "O günün bülteni bir sestir.")
      ],
      internet: [
        item("Mektup", "Venedik", "Tüccar, sonucu kendi cumhuriyetine yazar."),
        item("Kaçak", "Tekne", "Bazı gemiler haberi insanından hızlı çıkarır."),
        item("Ferman", "Yeni sahip", "Şehrin yeni düzeni, bir mühürle yazılmaya başlanır.")
      ],
      marks: [
        { month: 5, day: 29, title: "Sur açılır", text: "Konstantinopolis alınır. XI. Konstantinos ölür, II. Mehmed şehre girer." }
      ],
      comparison: {
        phone: pair("Kaçan tekne", "Şehrin düştüğü, bir gemi ve bir mektupla Avrupa'ya varır."),
        internet: pair("Tüccar ağı", "Venedik ile Ceneviz aynı haberi ayrı rotalardan alır."),
        games: pair("Kuşatma zarı", "Uzun bekleyişte küçük oyun sürer. Hipodrom o hafta susar."),
        cinema: pair("Duman", "Sabahın görüntüsü sonradan minyatür olacaktır. O gün daha hamdır."),
        music: pair("Mehter ve çan", "Dışarıda davul, içeride ilahi vardır. Öğlen başka bir çağrı duyulur."),
        transport: pair("Top ve gemi", "Suru yoran şey bronzdur. Haliç'e tekne, karadan da iner."),
        social: pair("Sura bakanlar", "İki kalabalık aynı duvara bakar. Biri içeri girecektir."),
        technology: pair("Barut", "Bin yıllık sur, topun karşısında eski kalır.")
      }
    },
    1520: {
      summary: "30 Eylül. Kanuni tahta çıkar. Belgrad daha ertesi yıldır.",
      lede: "Bir padişah ölür, yirmi altı yaşında bir başkası İstanbul'a yürür. Bu yıl sefer değil, devir yılıdır.",
      voice: "O sonbahara döndüğünde tahtın değiştiğini eyaletler bir fermanla duyardı. Yeni seferler henüz yoldaydı.",
      dayTexture: "Selim'in ölümü eylülün sonunda anlatılır. Süleyman'ın cülusu 30 Eylül'e yazılır. Seçtiğin gün bu devrin neresindeyse, oda oradadır.",
      intros: {
        world: "Osmanlı, Akdeniz ile Orta Avrupa arasında zaten büyük bir devlettir. Bu yıl harita henüz Belgrad'ı almamıştır.",
        turkey: "İstanbul bir imparatorluk başkentidir. Topkapı'da tören vardır, sefer çadırı daha kurulmaz.",
        technology: "Tophane top döker, tersane gemi basar. Matbaa bu topraklarda henüz yaygın değildir.",
        games: "Sarayda satranç ve tavla vardır. Sokakta cirit ve güreş sürer.",
        movies: "Nakkaşın sayfası, çağın tek karesidir. Padişahın yüzü, bir minyatürde durur.",
        music: "Saray faslı kuruludur. Mesnevi ve türkü, başka odalarda söylenir.",
        sports: "Cirit, okçuluk ve güreş, şehrin seyirlikleridir. Bu yıl bir sefer yoktur.",
        television: "Cülus, şehrin ortak görüntüsüdür. Eyalet, bunu bir fermanla görür.",
        internet: "Menzil teşkilatı, imparatorluğun resmi ağıdır. Bir ferman, değiştirilen atlarla iner.",
        thatDay: "Yılın günü bir taht değişimidir. Seferler sonraki yılların odasıdır."
      },
      artifacts: {
        phone: { title: "Menzil fermanı", text: "Yeni padişahın adı, at değiştirerek eyaletlere iner." },
        game: { title: "Satranç", text: "Sarayda tahta kuruludur. Vezir, hem bir taş hem bir makamdır." },
        net: { title: "Menzilhane", text: "Her durakta taze at vardır. Haberin hızı, bu ağın sıhhatidir." },
        console: { title: "Tophane", text: "Bronz dökülür, namlu soğur. Çağın ağır aleti buradadır." },
        film: { title: "Minyatür", text: "Padişahın yüzü bir sayfada çoğalır. Hareket yoktur, tören vardır." },
        sport: { title: "Ok meydanı", text: "Menzil, bir yayla ölçülür. İstanbul'un okçuları bu yılı da boş geçirmez." }
      },
      world: [
        item("Taht", "30 Eylül", "Süleyman cülus eder. Babası Selim, ayın sonunda ölmüştür."),
        item("Henüz değil", "Belgrad", "Şehir 1521'de alınacaktır. Mohaç 1526'dadır. Bu oda onları aceleyle içeri almaz."),
        item("Akdeniz", "Donanma", "Tersane durur. Büyük deniz seferleri bu yılın manşeti değildir.")
      ],
      turkey: [
        item("Başkent", "İstanbul", "Topkapı, törenin adresidir. Şehir altmış yedi yıldır Osmanlı başkentidir."),
        item("Şehzade", "Manisa'dan", "Süleyman başkente yürür. Taht, boş kaldığı günlerde de uzakta bekletilmez."),
        item("Dil", "Aynı sokak", "Türkçe, Rumca, Ermenice ve Ladino aynı çarşıda durur.")
      ],
      technology: [
        item("Top", "Tophane", "Sur yıkan bronz, artık bir atölyenin rutinidir."),
        item("Gemi", "Tersane", "Kadırga, Akdeniz'in standart taşıtıdır."),
        item("Yazı", "Hat", "Matbaa sarayda yerleşmiş değildir. Kitap, elle çoğalır.")
      ],
      games: [
        item("Saray", "Satranç ve tavla", "İki tahta, iki ayrı sabırdır."),
        item("Sokak", "Cirit", "At üstü oyun, bayramda da talimde de vardır."),
        item("Zar", "Meyhane", "Küçük şans, limanın kenarında döner.")
      ],
      movies: [
        item("Nakkaş", "Sayfa", "Bir sefer ya da bir tören, sonradan bir minyatüre sığar. Bu yıl tören azdır."),
        item("Çini", "Duvar", "Sarayın görüntüsü, desendedir."),
        item("Yok", "Perde yok", "Ortaoyunu daha sonraki yüzyılların sahnesidir.")
      ],
      music: [
        item("Fasıl", "Saray", "Ney, ud ve hanende aynı odadadır."),
        item("Mehter", "Tören", "Cülus, davulla da duyulur."),
        item("Sokak", "Türkü", "Şehir, sarayın makamından başka da söyler.")
      ],
      sports: [
        item("Ok", "Okmeydanı", "Menzil, bir spor olarak ölçülür."),
        item("Güreş", "Yağ", "Pehlivan, bayramın figürüdür."),
        item("Cirit", "At", "Değnek, sarayın önündeki ovada da uçar.")
      ],
      television: [
        item("Cülus", "Şehir", "Herkes aynı alayı görür ya da görmüş komşusundan duyar."),
        item("Ferman", "Eyalet", "Uzak sancak, padişahı bir kâğıtla tanır."),
        item("Cami", "Hutbe", "Yeni ad, ilk kez hutbede okunur. Bu, çağın resmi bültenidir.")
      ],
      internet: [
        item("Menzil", "At ağı", "İmparatorluğun postası, durak durak iner."),
        item("Hat", "El yazması", "Bir kitap, aylarca çoğalır. Hız, parmak ucundadır."),
        item("Liman", "Tüccar", "Venedik balyosu, taht değişimini kendi senatosuna yazar.")
      ],
      marks: [
        { month: 9, day: 30, title: "Cülus", text: "Süleyman tahta çıkar. Belgrad, Rodos ve Mohaç daha sonraki yıllardadır." }
      ],
      comparison: {
        phone: pair("Menzil fermanı", "Yeni padişahın adı, at değiştirerek eyaletlere iner."),
        internet: pair("Menzilhane", "Ağ, taze atlı duraklardır. Kitap ise hâlâ elle çoğalır."),
        games: pair("Satranç ve cirit", "Sarayda tahta, sokakta at vardır. İkisi de bu yıl seferden öncedir."),
        cinema: pair("Minyatür", "Tören bir sayfaya sığar. Hareketli perde yoktur."),
        music: pair("Fasıl", "Sarayda ney ve ud durur. Mehter, cülusu ayrıca duyurur."),
        transport: pair("Kadırga ve at", "Deniz tersanededir, kara menzildedir. Demiryolu daha yoktur."),
        social: pair("Hutbe", "Yeni ad, camide okunur. Şehir alayı görür, eyalet fermanı."),
        technology: pair("Top ve hat", "Bronz bir atölyede dökülür. Söz, hattatın elinden çıkar.")
      }
    },
    1683: {
      summary: "12 Eylül. Viyana önünde kuşatma kırılır. Merzifonlu Kara Mustafa geri çekilir.",
      lede: "Bir ordu yaz boyu bir şehrin surundadır. Sonbahar, o surun açılmadığı gün olur.",
      voice: "O yaza döndüğünde Viyana'nın düşüp düşmediğini İstanbul haftalar sonra öğrenirdi. Bu kez öğrenilen, dönüştür.",
      dayTexture: "Kuşatma temmuzda başlar. 12 Eylül, Kahlenberg'deki savaştır. Seçtiğin gün bu yazın neresindeyse, oda orada durur.",
      intros: {
        world: "Osmanlı ordusu ikinci kez Viyana önündedir. Birincisi 1529'du. Bu kez şehir dayanır.",
        turkey: "İstanbul seferi uzaktan izler. Sadrazam ordunun başındadır. Dönüş, bir idamla da anılacaktır.",
        technology: "Top ve lağım, kuşatmanın mühendisliğidir. Avrupa'nın piyadesi de boş durmaz.",
        games: "Ordugâhta zar ve satranç vardır. Şehrin içinde başka bir oyun kurulmaz.",
        movies: "Bu bozgun, sonraki gravürlerde bir panik sahnesi olacaktır. Bu yıl, tozun kendisidir.",
        music: "Mehter surun dışında vurur. Şehir, kendi çanını saklar.",
        sports: "Bu yılın mesafesi bir surun altındaki lağımdır.",
        television: "İki sur, iki kalabalık. İstanbul, sonucu bir ulakla duyar.",
        internet: "Menzil, bozgunu da zaferi taşıdığı hızla taşır. Bu kez haber ağırdır.",
        thatDay: "Yılın günü 12 Eylül'dür. Yaz, o günden önce bir kuşatmadır."
      },
      artifacts: {
        phone: { title: "Ağır ulak", text: "Bozgun, İstanbul'a bir müjde gibi hızlı gitmez. Yine de atlıdır." },
        game: { title: "Ordugâh satrancı", text: "Vezir, hem çadırda bir taştır hem ordunun başıdır." },
        net: { title: "Menzil", text: "Viyana'dan İstanbul'a söz, durak durak iner." },
        console: { title: "Lağım", text: "Surun altını oyan tünel, kuşatmanın gizli aletidir." },
        film: { title: "Gravür", text: "Avrupa, bu günü bakır bir kalıba kazıyacaktır. O öğlen daha karmaşıktır." },
        sport: { title: "Tepe", text: "Kahlenberg'den inen hat, bir yarış değil bir taarruzdur." }
      },
      world: [
        item("Kuşatma", "Temmuz", "Ordu Viyana önüne gelir. Şehir 1529'daki gibi kapanır."),
        item("12 Eylül", "Kahlenberg", "Kuşatma kırılır. Kara Mustafa çekilir."),
        item("Sonra", "Geri çekiliş", "Bu bozgun, sonraki yıllarda Macaristan'daki toprakları da konuşturacaktır. Bu oda o sonbahardadır.")
      ],
      turkey: [
        item("İstanbul", "Bekleyen şehir", "Sefer uzaktadır. Çarşı, sonucu menzilin getireceği kâğıda bağlar."),
        item("Sadrazam", "Kara Mustafa", "Ordu onun adıyla anılır. Dönüşünde idam edilecektir. Bu, eylülün ertesi hesabıdır."),
        item("Yokluk", "Şehir durur", "İstanbul düşmez, büyümez. Değişen, uzak bir surdur.")
      ],
      technology: [
        item("Lağım", "Sur altı", "Barut, duvarın dibinde olduğu kadar altında da işler."),
        item("Top", "Ağır nakliye", "Kuşatma topunu Viyana'ya kadar götürmek, seferin yarısıdır."),
        item("Piyade", "Karşı düzen", "Avrupa ordusu bu yıl boş bir kale değildir. Mızrak ile tüfek aynı hatta durur.")
      ],
      games: [
        item("Çadır", "Satranç", "Uzun kuşatmada tahta kurulur."),
        item("Zar", "Gece", "Nöbetin kenarında küçük bir şans vardır."),
        item("Yok", "Şenlik yok", "Viyana'nın içi de dışı da oyun için toplanmaz.")
      ],
      movies: [
        item("Toz", "12 Eylül", "Tepeden inen hattın görüntüsü, gravürden önce tozdur."),
        item("Sonra", "Bakır baskı", "Avrupa bu bozgunu bir sayfada çoğaltacaktır."),
        item("İstanbul", "Görmeyen şehir", "Başkent, sahneyi yalnızca mektupta izler.")
      ],
      music: [
        item("Mehter", "Sur önü", "Davul, haftalarca aynı toprağı döver."),
        item("Çan", "İçeride", "Şehir, kendi saatini saklayarak yaşar."),
        item("Dönüş", "Sessiz alay", "Geri çekilen ordunun müziği, gidişindeki gibi değildir.")
      ],
      sports: [
        item("Tepe", "İniş", "Günün mesafesi bir yamaçtır."),
        item("Yok", "Meydan kapalı", "Okmeydanı bu haberi duyunca yarış düzenlemez."),
        item("At", "Çekilme", "En hızlı olan, bazen dönendir.")
      ],
      television: [
        item("İki sur", "Viyana", "İçerdekiler ve dışardakiler aynı duvara bakar."),
        item("Ulak", "İstanbul yayını", "Bozgun, bir fermanın soğuk cümlesidir."),
        item("Sonra", "Anlatı", "Bu eylül, iki tarafta da uzun yıllar anlatılacaktır.")
      ],
      internet: [
        item("Menzil", "Ağır haber", "Ağ zaferi de bozgunu da taşır. İkincisi daha yavaş hissedilir."),
        item("Elçi", "Avrupa", "Haberi yalnızca Osmanlı ulakı taşımaz. Karşı taraf da yazar."),
        item("Ferman", "İstanbul", "Sadrazamın adı, dönüşte başka bir cümleyle anılacaktır.")
      ],
      marks: [
        { month: 9, day: 12, title: "Kahlenberg", text: "Viyana kuşatması kırılır. Kara Mustafa çekilir. Şehir düşmez." }
      ],
      comparison: {
        phone: pair("Ağır ulak", "Bozgun İstanbul'a atlıyla iner. Müjde hızında değildir."),
        internet: pair("Menzil", "Ağ, duraklardır. Aynı hat, bu kez ağır bir cümle taşır."),
        games: pair("Çadır satrancı", "Kuşatma uzayınca tahta kurulur. Şehrin içi oyun kurmaz."),
        cinema: pair("Toz ve gravür", "Öğlen bir yamaçtır. Avrupa onu sonradan bakıra kazır."),
        music: pair("Mehter", "Davul surun dışında susar. Dönüşün alayı daha sessizdir."),
        transport: pair("Top nakli", "Kuşatmanın yarısı, ağır bronzu Viyana'ya kadar götürmektir."),
        social: pair("İki sur", "İki kalabalık aynı duvara bakar. İstanbul sahneyi mektupta görür."),
        technology: pair("Lağım ve tüfek", "Sur altı barutla oyulur. Karşı ordunun piyadesi de boş değildir.")
      }
    },
    1789: {
      summary: "14 Temmuz'da Bastille düşer. Aynı yıl İstanbul'da III. Selim tahta çıkar.",
      lede: "İki şehir, aynı yılda bir kapı açar. Biri bir hapishanenin, biri bir tahtın kapısıdır.",
      voice: "O yaza döndüğünde Paris'teki kalabalığı İstanbul ancak bir gemiyle duyardı. Kendi taht değişimini ise bir hutbede.",
      dayTexture: "7 Nisan'da Selim padişah olur. 14 Temmuz'da Bastille alınır. Seçtiğin gün bu ikisinin arasındaysa, iki haber de yoldadır.",
      intros: {
        world: "Paris'te bir hapishane basılır. Devrim, bir günün adı olmaktan çıkacaktır. Bu oda henüz temmuzdadır.",
        turkey: "I. Abdülhamid ilkbaharda ölür. III. Selim tahttadır. Nizam-ı Cedid daha sonraki yılların projesidir.",
        technology: "Basılı gazete Paris'te sokaktadır. Osmanlı'da matbaa vardır, ama bu hızda değildir.",
        games: "Paris'te kağıt oyunları, İstanbul'da tavla ve satranç durur. Yılın seyri bir kalabalıktır.",
        movies: "Gravür, Bastille'i ertesi hafta çoğaltır. Hareketli görüntü bir yüzyıl sonradır.",
        music: "Marseillaise daha yazılmamıştır. 1792'nin şarkısı bu odaya girmez. Bu yıl çan ve marştır.",
        sports: "Bu yılın yarışı bir stadyumda değil, bir kalabalığın bir kapıya koşusudur.",
        television: "Paris tek bir avluya bakar. İstanbul, cülusu görür ve Paris'i geç duyar.",
        internet: "Gazete ile gemi, iki ayrı ağdır. Biri saatliktir, biri mevsimlik.",
        thatDay: "Yılın iki günü vardır: 7 Nisan ve 14 Temmuz. Oda, seçtiğin tarihe göre birini öne alır."
      },
      artifacts: {
        phone: { title: "Gazete", text: "Paris'te bir sayfa, aynı hafta sokaktadır. İstanbul'a varması başka bir mevsimdir." },
        game: { title: "İskambil", text: "Kâğıt destesi, salonun oyunudur. Devrim haftasında da bir masa kuruludur." },
        net: { title: "Gemi postası", text: "Bir gazete tomarı, Marsilya'dan İstanbul'a denizle iner." },
        console: { title: "Matbaa", text: "Harf dizilir, pres iner. Çağın çoğaltma aleti budur." },
        film: { title: "Gravür", text: "Bastille'in kapısı, bakır bir kalıpta çoğalır. Herkes aynı sahneyi evinde tutabilir." },
        sport: { title: "Kalabalık", text: "14 Temmuz'un mesafesi, bir meydandan bir kapıya kadardır." }
      },
      world: [
        item("14 Temmuz", "Bastille", "Hapishane basılır. İçinde az kişi vardır. Sembol, sayıdan büyüktür."),
        item("Bildiri", "Ağustos daha gelmedi", "İnsan ve Yurttaş Hakları Bildirisi 26 Ağustos'tadır. Temmuz, kapının günüdür."),
        item("Şarkı", "Henüz değil", "Marseillaise 1792'de yazılacaktır. Bu yılın sesi daha dağınıktır.")
      ],
      turkey: [
        item("7 Nisan", "III. Selim", "Abdülhamid ölür, Selim tahta çıkar. Aynı yılın başka bir kapısıdır."),
        item("Sonra", "Nizam-ı Cedid", "Yeni ordu düzeni bu yıl ilan edilmez. Selim'in projesi daha önümüzdedir."),
        item("İstanbul", "Cülus", "Şehir kendi alayını görür. Paris'i bir gemiyle duyacaktır.")
      ],
      technology: [
        item("Pres", "Gazete", "Hareketli harf, bir olayı bin sayfaya böler."),
        item("Gemi", "Posta", "Akdeniz, iki başkent arasındaki yavaş teldir."),
        item("Yok", "Telgraf yok", "Anlık haber bu yüzyılın sonunda bile yeni olacaktır. 1789'da hız, pres ve rüzgârdır.")
      ],
      games: [
        item("Kâğıt", "İskambil", "Salonun destesi, politikanın yanındaki küçük savaştır."),
        item("İstanbul", "Tavla", "Pul, bir başka imparatorluğun akşamıdır."),
        item("Sokak", "Kalabalık", "O hafta en büyük oyun, bir kapının önündedir.")
      ],
      movies: [
        item("Gravür", "Bastille", "Kapı, bir hafta içinde Avrupa'nın bildiği resim olur."),
        item("Yok", "Film yok", "Lumière bir yüzyıl sonradır. Bu yıl kâğıt yeter."),
        item("Alay", "Cülus", "İstanbul'un görüntüsü bir geçittir, bir baskı değil.")
      ],
      music: [
        item("Marş", "Dağınık", "Devrimin marşı henüz yazılmamıştır. Sokak, bildiği şarkıyı bağırır."),
        item("İstanbul", "Fasıl", "Saray kendi odasında söyler. Paris'i duymaz."),
        item("Çan", "Şehir", "Bir gün, bir çanın sıklığıyla da anlatılır.")
      ],
      sports: [
        item("Kapı", "14 Temmuz", "Koşu, bir hapishanenin avlusuna doğrudur."),
        item("Yok", "Stadyum değil", "Ne Paris ne İstanbul o hafta bir yarış için toplanır."),
        item("At", "Ulak", "En hızlı beden, haberi taşıyan attır.")
      ],
      television: [
        item("Avlu", "Paris", "Kalabalık aynı kapıya bakar. Gravür, bunu ertesi gün eve sokar."),
        item("Alay", "İstanbul", "Cülus, şehrin kendi yayınıdır."),
        item("Gemi", "Gecikme", "İki yayın birbirini mevsim sonra görür.")
      ],
      internet: [
        item("Gazete", "Saatlik ağ", "Paris'in içinde haber basılır. Şehir, aynı sayfayı okur."),
        item("Deniz", "Mevsimlik ağ", "İstanbul, aynı sayfayı gemiyle alır."),
        item("Elçi", "Rapor", "Balyos, taht değişimini ve Bastille'i aynı yazıda üst üste bindirebilir.")
      ],
      marks: [
        { month: 4, day: 7, title: "III. Selim", text: "I. Abdülhamid ölür. III. Selim İstanbul'da tahta çıkar." },
        { month: 7, day: 14, title: "Bastille", text: "Paris'te hapishane basılır. İçinde az mahpus vardır. Kapı, bir sembol olur." }
      ],
      comparison: {
        phone: pair("Gazete", "Paris'te bir sayfa aynı hafta sokaktadır. İstanbul onu gemiyle okur."),
        internet: pair("Pres ve deniz", "Bir ağ saatliktir, diğeri mevsimlik. İkisi de kâğıt taşır."),
        games: pair("İskambil ve tavla", "İki şehir, iki masa. O haftanın büyük oyunu bir kapının önündedir."),
        cinema: pair("Gravür", "Bastille bir kalıpta çoğalır. Hareketli görüntü bir yüzyıl sonradır."),
        music: pair("Henüz marş yok", "Marseillaise 1792'dedir. Bu yıl sokak, bildiği şarkıyı bağırır."),
        transport: pair("Rüzgâr", "İki başkentin arası bir geminin süresidir. Telgraf yoktur."),
        social: pair("Avlu", "Paris aynı kapıya bakar. İstanbul kendi alayını görür."),
        technology: pair("Matbaa", "Harf dizilir, pres iner. Haber ilk kez bu hızla çoğalır.")
      }
    },
    1839: {
      summary: "3 Kasım. Gülhane Hatt-ı Şerifi okunur. Fotoğraf da bu yıl ilan edilir.",
      lede: "Bir imparatorluk kendi yasasını yüksek sesle okur. Aynı yıl, bir görüntü ilk kez kimyasal olarak sabitlenir.",
      voice: "O kışa döndüğünde bir fermanı meydanda dinlerdin. Paris'teki bir yüzün sabitleştiğini ise gazete yazardı.",
      dayTexture: "1 Temmuz'da II. Mahmud ölür, Abdülmecid tahta çıkar. 3 Kasım'da Tanzimat fermanı Gülhane'de okunur. Seçtiğin gün bu ikisinin neresindeyse, oda oradadır.",
      intros: {
        world: "Daguerre'nin yöntemi bu yıl açıklanır. Görüntü, elle çizilmeden de durabilir. Henüz bir saniyelik poz uzundur.",
        turkey: "Tanzimat, Gülhane Parkı'nda okunur. Can, mal, ırz ve vergi aynı metinde anılır. Uygulama, metinden yavaştır.",
        technology: "Buharlı gemi Osmanlı sularındadır. Telgraf hattı daha yoktur. İlk telgraf önümüzdeki yıllardadır.",
        games: "Gazete artık bir akşam oyunudur. Tavla ve satranç yerinde durur.",
        movies: "Fotoğraf, filmin büyükbabasıdır. Hareket yoktur. Bir yüz, dakikalarca donmak zorundadır.",
        music: "Saray faslı sürer. Kanto ve piyano, liman şehirlerine yeni girmeye başlar.",
        sports: "Cirit ve güreş durur. Modern kulüp sporu bu yılın âdeti değildir.",
        television: "Gülhane'de okunan metin, o günün ortak yayınıdır. Gazete, bunu tekrarlar.",
        internet: "Takvim-i Vekayi 1831'den beri çıkar. Resmi ağ, basılı sayfadır. Atlı hâlâ eyalete gider.",
        thatDay: "Yılın iki eşiği temmuzdaki taht ve kasımdaki fermandır. Fotoğraf, yılın sessiz üçüncü haberi olur."
      },
      artifacts: {
        phone: { title: "Gazete", text: "Takvim-i Vekayi ve özel gazeteler, fermanı meydandan sonra da okutur." },
        game: { title: "Tavla", text: "Pul, kahvede de konakta da şakırdar. Yeni çağ, bu sesi kesmez." },
        net: { title: "Resmi gazete", text: "Bir metin, basılıp dağıtılır. Bu, imparatorluğun en yeni ağıdır." },
        console: { title: "Daguerreotype", text: "Gümüş plaka, bir yüzü dakikalarca tutar. Hareket edersen silinirsin." },
        film: { title: "İlk fotoğraf", text: "19 Ağustos'ta yöntem kamuya açılır. Film değildir. Tek karedir." },
        sport: { title: "Güreş", text: "Pehlivan hâlâ bayramın figürüdür. Kulüp ve lig yoktur." }
      },
      world: [
        item("Işık", "Daguerre", "7 Ocak'ta yöntem akademiye anlatılır, 19 Ağustos'ta dünya ile paylaşılır."),
        item("Poz", "Dakikalar", "Bir portre için kıpırdamamak gerekir. Gülümseyen fotoğraf daha sonra gelecektir."),
        item("Buhar", "Gemi", "Okyanus, yelkenin yanında buharla da aşılmaya başlanır.")
      ],
      turkey: [
        item("1 Temmuz", "Abdülmecid", "II. Mahmud ölür. Oğlu tahta çıkar. Ferman, onun ilk yılında okunacaktır."),
        item("3 Kasım", "Gülhane", "Hatt-ı Şerif, parkta yüksek sesle okunur. Tanzimat'ın adı buradan kalır."),
        item("Sınır", "Metin ve hayat", "Ferman eşitlikten söz eder. Eyaletteki gün, metinden daha yavaş değişir.")
      ],
      technology: [
        item("Plaka", "Fotoğraf", "Görüntü, ressamın eli olmadan da saklanır. Işık, kimyayla durur."),
        item("Buhar", "Gemi", "Tersanede ve Boğaz'da bacalı tekne artık bir hayalet değildir."),
        item("Henüz değil", "Telgraf", "Anlık haber Osmanlı topraklarında bu yıl kurulmaz. İlk hatlar önümüzdedir.")
      ],
      games: [
        item("Kahve", "Tavla", "Yeni ferman, akşamki partiyi dağıtmaz."),
        item("Kâğıt", "İskambil", "Liman şehirlerinde deste yaygındır."),
        item("Gazete", "Yüksek ses", "Bir köşede gazete okunması, kahvenin yeni oyunudur.")
      ],
      movies: [
        item("Plaka", "Tek kare", "Daguerreotype bir film değildir. Hareket, düşmandır."),
        item("Gravür", "Hâlâ vardır", "Gazete, fotoğrafı henüz basamaz. Resim, kalemle çoğalır."),
        item("Yok", "Perde yok", "Lumière 1895'tedir. Bu yıl ışık, bir plakada durur.")
      ],
      music: [
        item("Fasıl", "Saray", "Ney ve ud, yeni fermanın yılında da çalar."),
        item("Piyano", "Eşik", "Liman konaklarına yeni bir tuşe girer. Her evde yoktur."),
        item("Sokak", "Türkü", "Taşra, kendi ezgisini gazeteye sormaz.")
      ],
      sports: [
        item("Güreş", "Bayram", "Pehlivan, meydanın eski figürüdür."),
        item("Cirit", "Ova", "At üstü oyun sürer. Şehir içinde azalmaktadır."),
        item("Yok", "Kulüp yok", "Futbol ve modern lig bu yüzyılın sonunda konuşulacaktır.")
      ],
      television: [
        item("Park", "Gülhane", "Ferman, bir kalabalığa okunur. Bu, günün yayınıdır."),
        item("Gazete", "Tekrar", "Aynı metin ertesi gün sütun olur."),
        item("Yok", "Telgraf yok", "Eyalet, meydanı aynı anda duymaz.")
      ],
      internet: [
        item("Vekayi", "Resmi sayfa", "Devletin gazetesi 1831'den beri vardır. Tanzimat, onun dilini büyütür."),
        item("At", "Menzil", "Basılı söz İstanbul'dadır. Dağa hâlâ atlı çıkar."),
        item("Gemi", "Avrupa gazetesi", "Paris'teki fotoğraf haberi, bir tomarla gelir.")
      ],
      marks: [
        { month: 7, day: 1, title: "Yeni padişah", text: "II. Mahmud ölür. Abdülmecid tahta çıkar." },
        { month: 8, day: 19, title: "Fotoğraf", text: "Daguerre'nin yöntemi kamuya açılır. Bir yüz, kimyasal olarak sabitlenebilir." },
        { month: 11, day: 3, title: "Gülhane", text: "Tanzimat Fermanı parkta okunur. Can, mal ve vergi aynı metinde anılır." }
      ],
      comparison: {
        phone: pair("Gazete", "Ferman önce meydanda okunur, sonra sütunda tekrarlanır."),
        internet: pair("Vekayi ve menzil", "Başkent basılıdır. Eyalet hâlâ atlıyla bağlanır."),
        games: pair("Tavla", "Yeni yasa, kahvedeki pulu susturmaz."),
        cinema: pair("Tek kare", "Fotoğraf bu yıl ilan edilir. Hareket daha yoktur. Poz, dakikalar sürer."),
        music: pair("Fasıl", "Saray çalar. Piyano, liman konağına yeni girer."),
        transport: pair("Buhar", "Bacalı gemi Boğaz'dadır. Telgraf hattı henüz çekilmemiştir."),
        social: pair("Gülhane", "Kalabalık aynı metni ayakta dinler. Gazete, bunu eve sokar."),
        technology: pair("Işık ve pres", "Görüntü kimyayla durur, söz harfle çoğalır. İkisi de bu yılın aletidir.")
      }
    },
    1876: {
      summary: "23 Aralık. Kanun-ı Esasi ilan edilir. Meclis daha ertesi yıl açılacaktır.",
      lede: "Bir imparatorluk kendi anayasasını yazar. Aynı yıl taht üç kez değişir. Metin, Aralık'ta okunur.",
      voice: "O kışa döndüğünde bir anayasayı gazetede okurdun. Telgraf, başlığı eyalete aynı gün yetiştirebilirdi.",
      dayTexture: "30 Mayıs'ta Abdülaziz tahttan indirilir. 31 Ağustos'ta II. Abdülhamid padişah olur. 23 Aralık'ta anayasa ilan edilir. Seçtiğin gün bu üç eşikten birinin yanındadır.",
      intros: {
        world: "Telgraf ve demiryolu artık bir ülkenin siniridir. Haber, atın hızından çıkmıştır.",
        turkey: "İlk Osmanlı anayasası bu yıl ilan edilir. Meclis-i Mebusan 1877'de toplanacaktır. Bu oda, metnin yılındadır.",
        technology: "Telgraf hattı şehri eyalete bağlar. Fotoğraf çoğalmıştır. Elektrik, sokakta henüz yaygın değildir.",
        games: "Kahve aynıdır. Gazete yüksek sesle okunur. Satranç, yeni mekteplerin de oyunudur.",
        movies: "Fotoğraf portresi sıradanlaşır. Hareketli görüntü yoktur. Sinema 1895'tedir.",
        music: "Kanto, tiyatro ve piyano şehirde vardır. Taşrada türkü durur. Fonograf daha yeni icat edilmiş, burada henüz ev aleti değildir.",
        sports: "Güreş ve okçuluk sürer. Modern jimnastik, mektep bahçesine girmeye başlar. Futbol kulüpleri sonraki on yıllardadır.",
        television: "Anayasanın ilanı, gazete ve telgrafın ortak yayınıdır.",
        internet: "Telgraf, çağın en hızlı ağıdır. Bir cümle, saatler içinde başka bir şehirdedir.",
        thatDay: "Yılın kilit günü 23 Aralık'tır. Meclisin açılışı bu odaya ait değildir."
      },
      artifacts: {
        phone: { title: "Telgraf", text: "Kısa bir cümle, tellerin üstünden gider. Haber artık yalnızca atlı değildir." },
        game: { title: "Satranç", text: "Mektep ve konak, aynı tahtayı kurar. Gazete, hamlelerin yanında okunur." },
        net: { title: "Telgraf hattı", text: "İstanbul ile eyalet, bir tel ile konuşur. Ağ, direk direk görünür." },
        console: { title: "Matbaa", text: "Anayasa, bir gece içinde çoğaltılabilir. Pres, çağın makinesidir." },
        film: { title: "Stüdyo portresi", text: "Bir yüz, artık dakikalar değil saniyeler ister. Yine de tek karedir." },
        sport: { title: "Güreş", text: "Pehlivan meydandadır. Lig tablosu diye bir şey yoktur." }
      },
      world: [
        item("Tel", "Saatlik haber", "Borsa, savaş ve taht, telgrafla birbirine değmektedir."),
        item("Ray", "Demiryolu", "Mesafe, bir lokomotifin saatine bağlanır. Her ülke aynı hatta değildir."),
        item("Portre", "Fotoğraf", "Bir yüz artık çoğaltılır. Hareketli görüntü ise henüz bir panayır hayalidir.")
      ],
      turkey: [
        item("Mayıs", "Tahttan iniş", "Abdülaziz 30 Mayıs'ta indirilir. Yaz, bir taht krizidir."),
        item("31 Ağustos", "II. Abdülhamid", "V. Murad kısa sürer. Abdülhamid padişah olur."),
        item("23 Aralık", "Kanun-ı Esasi", "İlk anayasa ilan edilir. Meclis 19 Mart 1877'de açılacaktır. Bu oda o güne girmez.")
      ],
      technology: [
        item("Tel", "Telgraf", "Bir cümle, saatler içinde başka bir vilayettedir."),
        item("Ray", "Tren", "Anadolu hattı henüz bütün ülkeyi sarmamıştır. Ama hız, atın tekelinde değildir."),
        item("Işık", "Portre", "Stüdyo fotoğrafı sıradanlaşır. Elektrikli sokak lambası ise yaygın değildir.")
      ],
      games: [
        item("Kahve", "Tavla ve kâğıt", "Anayasa gününde de pul şakırdar."),
        item("Mektep", "Satranç", "Yeni mektep, tahtayı dersin yanına koyar."),
        item("Gazete", "Yüksek ses", "Birinin okuması, kahvenin ortak oyunudur.")
      ],
      movies: [
        item("Portre", "Tek kare", "Poz kısalmıştır. Gülümseyen anlık fotoğraf hâlâ zordur."),
        item("Yok", "Sinema yok", "Lumière kardeşler 1895'tedir. Bu yıl perde yoktur."),
        item("Gazete", "Gravür", "Haberin resmi hâlâ kalemle çoğalır.")
      ],
      music: [
        item("Kanto", "Tiyatro", "Şehir, sahne arasında söylenen şarkıyı öğrenir."),
        item("Fasıl", "Konak", "Ud ve ney, anayasanın yılında da çalar."),
        item("Taşra", "Türkü", "Telgraf türküyü değiştirmez. Ezgi, ağızda kalır.")
      ],
      sports: [
        item("Güreş", "Meydan", "Pehlivan, bayramın eski figürüdür."),
        item("Jimnastik", "Mektep", "Beden terbiyesi, bahçeye inmeye başlar."),
        item("Henüz değil", "Kulüp", "Futbol kulüpleri sonraki on yıllarda kurulacaktır.")
      ],
      television: [
        item("Gazete", "Anayasa", "Metin, sütun sütun çoğalır. Bu, günün yayınıdır."),
        item("Telgraf", "Vilayet", "Başlık, aynı gün başka bir şehre yetişebilir."),
        item("Yok", "Meclis yok", "Kürsü 1877'de açılacaktır. Bu yıl metin vardır, oturum yoktur.")
      ],
      internet: [
        item("Tel", "En hızlı ağ", "Telgraf, imparatorluğun siniridir."),
        item("Basın", "Sayfa", "Gazete, telgrafın getirdiğini çoğaltır."),
        item("Ray", "Yavaş ağ", "Tren, insanı ve mektup torbasını birlikte taşır. Telden yavaştır, attan hızlıdır.")
      ],
      marks: [
        { month: 5, day: 30, title: "Tahttan iniş", text: "Abdülaziz indirilir. Yaz, bir taht krizi olarak açılır." },
        { month: 8, day: 31, title: "II. Abdülhamid", text: "V. Murad'ın kısa süren döneminden sonra II. Abdülhamid padişah olur." },
        { month: 12, day: 23, title: "Kanun-ı Esasi", text: "İlk Osmanlı anayasası ilan edilir. Meclis ertesi yıl, 19 Mart 1877'de toplanacaktır." }
      ],
      comparison: {
        phone: pair("Telgraf", "Kısa cümle, tellerin üstünden gider. Atlı, artık tek haber değildir."),
        internet: pair("Tel ve gazete", "Bir ağ saatliktir, diğeri basılıdır. İkisi birbirini besler."),
        games: pair("Kahve", "Tavla durur. Gazetenin yüksek sesle okunması, yeni ortak oyundur."),
        cinema: pair("Portre", "Fotoğraf sıradanlaşmıştır. Perde ve hareket daha yoktur."),
        music: pair("Kanto ve fasıl", "Şehirde sahne şarkısı vardır. Taşra kendi türküsünü söyler."),
        transport: pair("Tren", "Ray, atın tekelini bozar. Her vadiye henüz girmez."),
        social: pair("Gazete", "Aynı anayasayı aynı hafta okuyan bir şehir vardır. Meclis daha açılmamıştır."),
        technology: pair("Telgraf", "En yeni hız, bir telin üstündeki kıvılcımdır.")
      }
    },
    1950: {
      summary: "Radyo evin penceresi, gazete sabahın kendisi. Televizyon henüz misafir.",
      lede: "Haber bir günde değil, bir baskıda gelir. Dünya, hoparlörden ve kâğıdın mürekkebinden eve girer.",
      voice: "O yıla döndüğünde bir olayı görmek için ya radyoyu açardın ya ertesi günün gazetesini beklerdin.",
      dayTexture: "Sokak daha yavaş. Akşam haberi radyo tiyatrosunun yanına ilişir. Uzak savaş, evde bir ses olarak durur.",
      intros: {
        world: "Soğuk savaş sertleşir, Kore'de sıcak bir cephe açılır. Avrupa hâlâ yaralarını sayar.",
        turkey: "Çok partili siyaset sandıkta iktidarı değiştirir. Yeni hükümet, yeni bir on yılın kapısını aralar.",
        technology: "Jet ve televizyon dünyanın bir kısmında olağanlaşır. Çoğu evde asıl alet hâlâ radyodur.",
        games: "Video oyunu yoktur. Oyun; kutu, taş, bahçe ve langırttır.",
        movies: "Sinema, evde olmayan görüntünün tek büyük perdesidir. Yıldız sistemi zirvededir.",
        music: "Caz, crooner ve radyo. Şarkı, eve bir orkestranın misafirliği gibi girer.",
        sports: "Dünya Kupası bir ülkeyi yasa boğar. Gazeteler o maçı günlerce yazar.",
        television: "Türkiye'de yayın yok. Dünyanın bir kısmında televizyon oturma odasına yeni girer.",
        internet: "Ağ, kâğıt ve radyo dalgasıdır. Mektup hâlâ uzak akrabanın yüzüdür.",
        thatDay: "Seçtiğin gün, 1950'nin içinden bir kesit. Vitrin yılın sembollerini taşır."
      },
      artifacts: {
        phone: { title: "Santral telefonu", text: "Ahize ağırdır, hat operatörden geçer. Uzak şehirle konuşmak bir olaydır." },
        game: { title: "Kutu oyunları", text: "Satranç, dama, iskambil ve bahçede top. Skor tabelası yoktur, akşam vardır." },
        net: { title: "Radyo ve mektup", text: "Dünyanın ağı mürekkep ve kısa dalgadır. Cevap günler sonra gelir." },
        console: { title: "Langırt masası", text: "Elektronik konsol yok. Mahallede langırt, kahvede tavla vardır." },
        film: { title: "Sunset Boulevard", text: "Hollywood kendi hayaletini çeker. Salon, evin sahip olmadığı penceresidir." },
        sport: { title: "Maracanazo", text: "16 Temmuz. Uruguay, ev sahibi Brezilya'yı devirir. Stadyum susar." }
      },
      world: [
        item("Savaş", "Kore'de cephe", "25 Haziran'da savaş başlar. Soğuk savaş, haritada sıcak bir çizgiye döner."),
        item("Düzen", "İki blok", "Dünya, Washington ve Moskova arasında cümle kurmayı öğrenir. Tarafsızlık bile bir tavırdır."),
        item("Kuruluş", "Hindistan cumhuriyeti", "26 Ocak'ta Hindistan cumhuriyet olur. İmparatorluk haritası incelmeye devam eder.")
      ],
      turkey: [
        item("Sandık", "14 Mayıs", "Demokrat Parti seçimi kazanır. Celal Bayar cumhurbaşkanı, Adnan Menderes başbakan olur."),
        item("Radyo", "Evin merkezi", "Akşam haberi ve radyo tiyatrosu aynı hoparlörden gelir. Televizyon henüz evde değildir."),
        item("Sokak", "Şehir büyümeden", "Nüfusun çoğu kırsaldadır. İstanbul kalabalıktır ama bugünkü ülkenin minyatürü değildir.")
      ],
      technology: [
        item("Ses", "Radyo", "Lamba ve kısa dalga. Transistor henüz laboratuvardan yeni çıkmıştır, cep radyosu sonraki on yılın işidir."),
        item("Görüntü", "Televizyon", "ABD'de satışlar patlar. Türkiye'de ekran, sinema perdesidir."),
        item("Gök", "Jet çağı", "Yolcu uçağı hızlanır. Çoğu insan için uzak şehir hâlâ tren ve otobüstür.")
      ],
      games: [
        item("Ev", "Masa başı", "Oyun kutudadır. Bir akşamı bitirmek için fiş gerekmez."),
        item("Sokak", "Top ve ip", "Çocukluğun haritası sokağın kendisidir. Skor, ertesi gün unutulur."),
        item("Kahve", "Tavla ve iskambil", "Yetişkin oyunu, sohbetin bahanesi olarak masada durur.")
      ],
      movies: [
        item("Hollywood", "Sunset Boulevard", "Billy Wilder, şöhretin kendi enkazını seyrettirir."),
        item("Sahne", "All About Eve", "Tiyatro kulisinden bir iktidar hikâyesi. Oscar sezonunun sert filmidir."),
        item("Dünya", "Rashomon", "Kurosawa, aynı olayı dört kez anlatır. Hakikat tek perdeye sığmaz.")
      ],
      music: [
        item("Radyo", "Crooner'lar", "Sinatra ve Nat King Cole kuşağı. Şarkı, pürüzsüz bir ses olarak hatırlanır."),
        item("Gece", "Caz", "Kulüp ve plak. Türkiye'de caz dar bir çevrenin, radyo ise herkesin müzik odasıdır."),
        item("Salon", "Türk sanat müziği", "Radyo, gazeli ve şarkıyı eve taşır. Zeki Müren'in büyük şöhreti bu on yılda kurulur.")
      ],
      sports: [
        item("Kupa", "Maracanazo", "Ev sahibi Brezilya finalde yıkılır. Dünya Kupası bir ülkenin hafızasına kazınır."),
        item("Saha", "Mahalle maçı", "Türkiye'de ulusal profesyonel lig henüz yok. Futbol, yerel ve gazete haberidir."),
        item("Sayfa", "Spor basını", "Sonuç ertesi gün okunur. Canlı yayın, radyoda bile her maçın hakkı değildir.")
      ],
      television: [
        item("Yok", "Türkiye'de ekran yok", "TRT'ye daha on sekiz yıl vardır. Aile radyoda toplanır."),
        item("ABD", "Yeni ocak", "Televizyon satışı sıçrar. Milton Berle kuşağı, salonu ekrana çevirmiştir."),
        item("Perde", "Asıl görüntü sinemada", "Haber filmi, uzun filmin önünde oynar. Dünya, karanlık salonda hareket eder.")
      ],
      internet: [
        item("Kâğıt", "Mektup", "Uzakla konuşmanın sabrı vardır. Cevap, bir tren kadar yavaştır."),
        item("Ses", "Radyo saati", "Herkes aynı haberi, aşağı yukarı aynı anda duyar. Kişisel akış yoktur."),
        item("Sütun", "Gazete", "Kamuoyu, mürekkebin kuruduğu yerde oluşur. Ertesi gün düzeltme ayrı bir kutudur.")
      ],
      marks: [
        { month: 1, day: 26, title: "Hindistan cumhuriyeti", text: "Hindistan anayasası yürürlüğe girer ve ülke cumhuriyet olur." },
        { month: 5, day: 14, title: "Sandık", text: "Türkiye'de Demokrat Parti seçimi kazanır. İktidar el değiştirir." },
        { month: 6, day: 25, title: "Kore Savaşı", text: "Savaş başlar. Türkiye de sonraki aylarda bir tugay gönderecektir." },
        { month: 7, day: 16, title: "Maracanazo", text: "Dünya Kupası finalinde Uruguay, Brezilya'yı 2-1 yener." }
      ],
      comparison: {
        phone: pair("Santral", "Telefon evde varsa bile hat kıttır. Aramak bir randevudur."),
        internet: pair("Mürekkep ağı", "Mektup, gazete ve radyo. Anlık diye bir hız yoktur."),
        games: pair("Kutu ve sokak", "Elektronik oyun yok. Oyun, vakit ve insanla oynanır."),
        cinema: pair("Tek perde", "Film yalnızca salondadır. Eve götürülecek bir kaset yoktur."),
        music: pair("Radyo ve plak", "Şarkı yayın saatine bağlıdır. Çalma listesi, spikerin kendisidir."),
        transport: pair("Tren ve uzun yol", "Şehirlerarası yol uzundur. Uçak bir azınlığın işidir."),
        social: pair("Yüz yüze", "Kahve, komşu ve mektup. Profil yoktur, mahalle vardır."),
        technology: pair("Mekanik ev", "Buzdolabı bile yeni bir lükstür. Hesap, kâğıt üzerinde yapılır.")
      }
    },
    1960: {
      summary: "Transistor radyo kişisel olur. Türkiye'de bir devir, bir radyo anonsuyla kapanır.",
      lede: "Ses cebine yaklaşır, siyaset ise bir sabah değişir. Dünya gençleşiyor gibi görünür, sonra sertleşir.",
      voice: "O yıla döndüğünde haber hâlâ radyonun işiydi. Bir darbe bile önce ses olarak duyulurdu.",
      dayTexture: "Caddede transistor, evde hâlâ tek hoparlör. Siyaset kalın, eğlence yeni yeni renklenir.",
      intros: {
        world: "Afrika haritası değişir, bir U-2 uçağı diplomatik havayı bozar, Amerika yeni bir başkan seçer.",
        turkey: "27 Mayıs, çok partili on yılı kapatır. Radyo, sabahın ilk resmi cümlesini okur.",
        technology: "Lazer laboratuvarda doğar. Eve giren asıl nesne transistor radyodur.",
        games: "Salon oyunu hâlâ mekaniktir. Ekranda tenis topu ancak laboratuvar oyuncaklarıdır.",
        movies: "Hitchcock duşu, Fellini'nin gece yarısı ve Amerikan dairesi aynı yıla sığar.",
        music: "Elvis durur, twist başlar. Türkiye'de rock henüz fısıltıdır.",
        sports: "Olimpiyat Roma'dadır. Abebe Bikila maratonu yalın ayak koşar.",
        television: "Türkiye'de hâlâ yayın yok. Batı'da televizyon akşamın kendisidir.",
        internet: "Kişisel ağ, transistor radyonun istasyon düğmesidir.",
        thatDay: "Seçtiğin gün 1960'ın içindedir. Takvim aşağıda, vitrin yılın objelerinde."
      },
      artifacts: {
        phone: { title: "Ev telefonu", text: "Hattı olan evde ahize bir ayrıcalıktır. Çevirmek, beklemek ve bağırarak konuşmak dahildir." },
        game: { title: "Kutu ve bahçe", text: "Ticari video oyunu yoktur. Oyun hâlâ karton, top ve sokaktır." },
        net: { title: "Transistor radyo", text: "İstasyon cebine girer. Kişisel medyanın ilk hafif hali budur." },
        console: { title: "Pinball salonu", text: "Işıklı masa, jeton ve yay. Evde konsol için daha on yıl vardır." },
        film: { title: "Psycho", text: "Hitchcock, duş perdesinin arkasını bir daha eski hâline bırakmaz." },
        sport: { title: "Roma 1960", text: "Olimpiyat Akdeniz'dedir. Bikila, maratonu çıplak ayakla bitirir." }
      },
      world: [
        item("Afrika", "Rüzgâr değişir", "Macmillan 'değişim rüzgârı' der. Yıl, yeni bayraklarla dolar."),
        item("Gökyüzü", "U-2", "Mayısta bir Amerikan casus uçağı Sovyet topraklarında düşer. Zirve havası bozulur."),
        item("Sandık", "Kennedy", "8 Kasım. John F. Kennedy başkan seçilir. Televizyon, siyasetin yeni yüzüdür.")
      ],
      turkey: [
        item("Anons", "27 Mayıs", "Askerî müdahale yönetimi devralır. Demokrat Parti devri kapanır, Yassıada yargılamaları başlayacaktır."),
        item("Radyo", "İlk cümle", "Ülke haberi gazeteden önce radyodan duyar. Ekran henüz bu işe karışmaz."),
        item("Şehir", "Göçün eşiği", "Köyden kente akış hızlanır. Gecekondu, sonraki on yılın değil, bu yılların da kelimesidir.")
      ],
      technology: [
        item("Işık", "Lazer", "Theodore Maiman Mayıs'ta ilk lazeri çalıştırır. Evlere değil, geleceğe girer."),
        item("Cep", "Transistor", "Radyo küçülür ve ucuzlar. Müzik ve haber, ilk kez kişiyle birlikte yürür."),
        item("Hap", "Doğum kontrolü", "ABD'de hap onaylanır. Özel hayatın teknolojisi de siyaset olur.")
      ],
      games: [
        item("Salon", "Pinball", "Jetonlu makineler ışık ve yay ile çalışır. Skor, camın arkasındadır."),
        item("Ev", "Kutu oyunları", "Monopoly kuşağı ve iskambil. Ekran oyunu evde yoktur."),
        item("Deney", "Tennis for Two geride", "1958'deki osiloskop tenisi bir laboratuvar şakası olarak kalır. Pong daha gelmemiştir.")
      ],
      movies: [
        item("Gerilim", "Psycho", "Bir motel, bir duş, bir kesme. Seyirci bir daha aynı rahatlıkla oturmaz."),
        item("İtalya", "La Dolce Vita", "Fellini, Roma gecesini hem parıltı hem boşluk olarak çeker."),
        item("Amerika", "The Apartment", "Billy Wilder, ofis ve yalnızlığı aynı daireye koyar.")
      ],
      music: [
        item("Kral", "Elvis", "Askerlik dönüşü. Rock'n'roll artık skandal değil, endüstridir."),
        item("Dans", "The Twist", "Chubby Checker ile twist yılı. Dans, çift olmaktan çıkar, kendi etrafında döner."),
        item("Plak", "Türkiye'de radyo", "Aranjman dalgası henüz tam açılmamıştır. Şarkı, taş plak ve radyo programıdır.")
      ],
      sports: [
        item("Olimpiyat", "Roma", "Yaz Oyunları İtalya'dadır. Televizyon, dünyanın bir kısmına meşaleyi taşır."),
        item("Maraton", "Bikila", "Abebe Bikila gece maratonunu yalın ayak kazanır. Görüntü, yüzyılın spor karesi olur."),
        item("Lig", "Milli Lig genç", "Türkiye'de ulusal lig daha bir yaşındadır. Futbol, şehirlerin yeni ortak takvimi olur.")
      ],
      television: [
        item("TRT yok", "Radyo yeter", "İlk Türk televizyon yayınına sekiz yıl vardır. Aile hâlâ hoparlörün başındadır."),
        item("Batı", "Akşam programı", "Haber, varyete ve dizi aynı kutudadır. Kumanda henüz herkesin elinde değildir, kanal da azdır."),
        item("Siyaset", "Yüz ekranda", "Kennedy-Nixon tartışması televizyonda yapılır. Siyaset, sese ek olarak yüz de ister.")
      ],
      internet: [
        item("Cep", "Kişisel radyo", "İstasyon seçmek, bugünkü akışın çok uzak akrabasıdır."),
        item("Hat", "Mektup ve telefon", "Hız, telgrafın ayrıcalığıdır. Sıradan haber bekler."),
        item("Tek ses", "Ortak yayın", "Herkes aynı bülteni duyar. Yorum, kahvede yapılır.")
      ],
      marks: [
        { month: 5, day: 16, title: "Lazer", text: "İlk çalışan lazer, laboratuvarda ışığı tek renge indirir." },
        { month: 5, day: 27, title: "27 Mayıs", text: "Türkiye'de askerî müdahale olur. Yönetim el değiştirir." },
        { month: 11, day: 8, title: "Kennedy", text: "ABD başkanlık seçimini John F. Kennedy kazanır." }
      ],
      comparison: {
        phone: pair("Ahize", "Ev telefonu bir statüdür. Arama kısa tutulur, çünkü hat ve ücret kıttır."),
        internet: pair("Yayın", "Kişisel ağ radyodur. Yazışma mektuptur."),
        games: pair("Jeton", "Pinball ve kutu oyunları. Ekranda oyun, evin işi değildir."),
        cinema: pair("Büyük salon", "Film haftalarca afişte kalır. Eve film taşımanın yolu yoktur."),
        music: pair("Taş plak", "Şarkı radyoda rastlanır ya da plakta saklanır."),
        transport: pair("Otobüs ve tren", "Şehirlerarası otobüs büyür. Otomobil hâlâ gösteriştir."),
        social: pair("Kahve", "Sohbet yüz yüzedir. Fotoğraf filmde bekler, anında paylaşılmaz."),
        technology: pair("Transistor", "Küçülen radyo, yüzyılın ilk kişisel elektronik aletlerinden biridir.")
      }
    },
    1970: {
      summary: "Uzaydan ses gelir, evde tek kanallı siyah-beyaz vardır. Anadolu rock kulaktadır.",
      lede: "Dünya yörüngeden konuşur, salon ise tek kanala bakar. Müzik uzar, siyaset sıkışır.",
      voice: "O yıla döndüğünde bir haberi kaçırırsan tekrarını bekleyemezdin. Kanal tek, saat sınırlıydı.",
      dayTexture: "TRT'nin yayın saati evi toplar. Dışarıda uzun saç, içeride siyah-beyaz görüntü.",
      intros: {
        world: "Vietnam sürer, Apollo 13 döner, bir diz çöküş Avrupa'nın hafızasına işler.",
        turkey: "Demirel hükümeti, kampüs ve işçi hareketi. 12 Mart henüz gelmemiştir.",
        technology: "Jumbo jet göğü büyütür. Hesap makinesi hâlâ masanın iri aletidir.",
        games: "Pong iki yıl sonradır. 1970'te oyun salonu pinball ve langırttır.",
        movies: "Hollywood hem savaşla dalga geçer hem aşk filmi çeker.",
        music: "Beatles dağılır. Anadolu rock ve arabeskin eşiği aynı radyoda asılıdır.",
        sports: "Meksika'da Brezilya ve Pelé. Kupayı top değil, bir takımın neşesi kazanır.",
        television: "TRT tek kanaldır, saatler kısadır. Yayın bitince ekranda karınca kalır.",
        internet: "ARPANET bir yıl önce akademik olarak doğmuştur. Halkın ağı kaset ve telefondur.",
        thatDay: "Seçtiğin gün 1970'in odasındadır. Uzay haberi ile radyo aynı masada durabilir."
      },
      artifacts: {
        phone: { title: "Çevirmeli telefon", text: "Numara parmakla çevrilir. Şehirlerarası konuşmak, cümleleri kısaltır." },
        game: { title: "Pinball", text: "Evde video oyunu yok. Işık, yay ve jeton hâlâ salonun oyunudur." },
        net: { title: "Kaset", text: "Müzik elden ele geçer. Ağ, birinin çantasında taşınır." },
        console: { title: "Henüz yok", text: "Magnavox Odyssey 1972'de, Pong aynı yıl salonda. 1970 ekranı boştur." },
        film: { title: "M*A*S*H", text: "Savaş, kara mizahla anlatılır. Vietnam, perdede Kore üniforması giyer." },
        sport: { title: "Meksika 70", text: "Brezilya şampiyon olur. Pelé'nin son dünya kupası, rengin ilk büyük turnuvasıdır." }
      },
      world: [
        item("Uzay", "Apollo 13", "Nisan'da patlayan bir oksijen tankı, ay yolculuğunu kurtarma operasyonuna çevirir. Mürettebat döner."),
        item("Savaş", "Vietnam", "ABD içinde itiraz büyür. Televizyon, savaşı oturma odasına taşımıştır."),
        item("Avrupa", "Varşova'da diz çöküş", "7 Aralık. Willy Brandt, getto anıtında diz çöker. Jest, bir özür kadar konuşulur.")
      ],
      turkey: [
        item("Hükümet", "Demirel", "Adalet Partisi iktidardadır. 12 Mart muhtırası bir sonraki yılın baharındadır."),
        item("Kampüs", "Hareket", "Öğrenci eylemleri ve sokak gerilimi gündemin parçasıdır. Üniversite yalnızca ders değildir."),
        item("Şehir", "Göç", "İstanbul ve Ankara şişer. Apartman, yeni Türkiye'nin mimarisidir.")
      ],
      technology: [
        item("Gök", "Boeing 747", "Jumbo jet seferlere başlar. Okyanus aşırı yolculuk birden daha çok koltuk olur."),
        item("Uzay", "Apollo", "Ay artık bir haber değil, bir alışkanlık eşiğindedir. 13 numaralı uçuş bunu tersine çevirir."),
        item("Hesap", "Masaüstü alet", "Cep hesap makinesi bir yıl sonradır. Mühendis hâlâ cetvel ve büyük makine kullanır.")
      ],
      games: [
        item("Salon", "Pinball zirvesi", "Elektronik oyun evde yok. Jetonlu masa, gençliğin yarı karanlık odasıdır."),
        item("Ev", "Kutu ve tavla", "Akşam oyunu hâlâ ahşap ve kartondur."),
        item("Eşik", "Pong yok", "İki yıl sonra bir beyaz nokta ping pong olacaktır. 1970'te o nokta henüz yanmaz.")
      ],
      movies: [
        item("Savaş", "M*A*S*H", "Robert Altman, hastane çadırını bir alay gibi kurar."),
        item("Komutan", "Patton", "Bir generalin portresi. Amerika hem hayran kalır hem tartışır."),
        item("Aşk", "Love Story", "Melodram yılın gişesini tutar. Cümlesi, afişlerden eksilmez.")
      ],
      music: [
        item("Son", "Beatles dağılır", "Nisan'da grup biter. On yıl, dört kişilik bir odada kapanır."),
        item("Anadolu", "Rock", "Moğollar, Cem Karaca, Barış Manço. Gitar, türküyle aynı cümlede durur."),
        item("Eşik", "Arabesk", "Orhan Gencebay'ın sesi yükselir. Asıl patlama bir sonraki yıllardadır, kapı bu yıl aralıktır.")
      ],
      sports: [
        item("Kupa", "Meksika", "Brezilya, İtalya'yı finalde yener. Pelé kupayla veda eder."),
        item("Renk", "Canlı renk", "Bu kupa, renkli televizyonun küresel vitrinidir. Türkiye'de ekran çoğunlukla siyah-beyazdır."),
        item("Lig", "Tribün", "Futbol, şehirlerin pazar ritmidir. Avrupa kupaları henüz bir ulusal destan değildir.")
      ],
      television: [
        item("TRT", "Tek kanal", "Yayın saatleri kısadır. Haber, kültür programı ve yerli-yabancı dizi aynı ekrana sığar."),
        item("Karınca", "Yayın biter", "Gece, test deseni ve karıncayla kapanır. Sonsuz akış diye bir şey yoktur."),
        item("Renk", "Dünyada renk", "Batı renkli yayına geçmişken çoğu Türk evinde görüntü hâlâ gri tonlarladır.")
      ],
      internet: [
        item("Akademi", "ARPANET", "1969'da doğan ağ, üniversite ve ordunun işidir. Mahalle bilmez."),
        item("Kaset", "Elden ele", "Paylaşım fizikseldir. Bir albüm, birinin evinde kopyalanır."),
        item("Hat", "Pahalı konuşma", "Uzun mesafe telefon bir bütçe kalemidir. Laf uzamaz.")
      ],
      marks: [
        { month: 4, day: 11, title: "Apollo 13", text: "Uçuş başlar. İki gün sonra bir patlama, görevi kurtarmaya çevirir." },
        { month: 4, day: 17, title: "Eve dönüş", text: "Apollo 13 mürettebatı Pasifik'e iner." },
        { month: 6, day: 21, title: "Dünya Kupası", text: "Brezilya finalde İtalya'yı 4-1 yener." },
        { month: 12, day: 7, title: "Diz çöküş", text: "Willy Brandt, Varşova Gettosu anıtında diz çöker." }
      ],
      comparison: {
        phone: pair("Çevirmeli hat", "Numara parmakla döner. Meşgul çiti, beklemenin sesidir."),
        internet: pair("Kaset ağı", "Halk için internet yoktur. Müzik ve haber fiziksel taşınır."),
        games: pair("Jetonlu salon", "Evde konsol yok. Oyun dışarıda, makineli salondadır."),
        cinema: pair("Tek salon", "Film kaçarsa tekrar haftası beklenir. Video dükkânı yoktur."),
        music: pair("Uzunçalar", "Albüm bir yüzdür, şarkı atlanmaz. Radyo hâlâ keşfin yeridir."),
        transport: pair("Otobüs omurga", "Şehirlerarası otobüs Türkiye'nin yolu olur. Uçak pahalıdır."),
        social: pair("Apartman", "Komşu, sendika, kampüs. Duyuru duvara asılır."),
        technology: pair("Analog zirve", "Renkli TV ve jumbo jet dünyayı büyütür, evin aleti hâlâ basittir.")
      }
    },
    1980: {
      summary: "Kaset, video ve darbe. Eğlence de siyaset de bir anda başka bir şeye döner.",
      lede: "Müzik kulaklıkta yürür, film kiralanır. Ülkenin takvimi ise 12 Eylül'de ikiye ayrılır.",
      voice: "O yıla döndüğünde bir şarkıyı yanında taşıyabilirdin. Bir haberi ise yalnızca TRT'den duyardın.",
      dayTexture: "Walkman yeni, kanal tek, video kasedi mahallede el değiştirir. Siyasetin sesi kalındır.",
      intros: {
        world: "İran-Irak savaşı, Polonya'da Dayanışma, Amerika'da Reagan. Yıl, blokların sertleştiği bir eşiktir.",
        turkey: "24 Ocak kararları ve 12 Eylül. Ekonomi ve rejim aynı yıl içinde yer değiştirir.",
        technology: "Kişisel bilgisayar meraklı işidir. Evin yeni aletleri Walkman ve video kasetidir.",
        games: "Pac-Man doğar, Atari 2600 evlerdedir. Salon makineleri ışık kusar.",
        movies: "İmparatorluk geri döner, The Shining koridorda bekler.",
        music: "Ajda Eurovision sahnesindedir. Pop, diskonun ardından yeni bir cila arar.",
        sports: "Moskova Olimpiyatları boykotla yarım kalır. Lake Placid'de bir hokey maçı efsane olur.",
        television: "TRT tekeldir. Çanak ve özel kanal sonraki on yılın işidir.",
        internet: "Ağ akademiktir. Paylaşım, kaset ve video kiralama dükkânıdır.",
        thatDay: "1980'in günü hem bir şarkı hem bir karar olabilir. Takvim aşağıda ayrılır."
      },
      artifacts: {
        phone: { title: "Sabit hat", text: "Ahize hâlâ evin köşesindedir. Tuşlu telefon yeni, çevirmeli olan yaygındır." },
        game: { title: "Pac-Man", text: "Mayısta Japonya'da doğar. Sarı daire, yılın en tanınır yüzlerinden biri olur." },
        net: { title: "Video kaset", text: "Film eve gelir. Kiralanır, geri verilir, bazen kopyalanır." },
        console: { title: "Atari 2600", text: "Evde kartuş. Grafik kaba, heyecan gerçektir. Arcade salonu ise ayrı bir ülke." },
        film: { title: "The Empire Strikes Back", text: "İmparatorluk vurur. Bir cümle, sonraki yılların spoiler yasağını icat eder." },
        sport: { title: "Buzdaki mucize", text: "22 Şubat. ABD, Lake Placid'de Sovyet hokey takımını yener." }
      },
      world: [
        item("Savaş", "İran-Irak", "22 Eylül'de savaş başlar. On yıl sürecek bir cephe, yılın sonbaharında açılır."),
        item("Tersane", "Dayanışma", "Ağustosta Polonya'da grev ve sendika. Doğu bloku içinde bir çatlak sesi."),
        item("Batı", "Reagan", "Kasımda Ronald Reagan seçilir. Siyaset, ekranda daha sert bir tona geçer.")
      ],
      turkey: [
        item("Ekonomi", "24 Ocak", "Kararlar, piyaseye doğru keskin bir dönüştür. Fiyat ve ithalat rejimi değişir."),
        item("Rejim", "12 Eylül", "Askerî müdahale partileri kapatır. Sokağın siyaseti bir anda susar."),
        item("Ev", "Kaset kültürü", "Siyaset kalınlaşırken müzik kulaklığa çekilir. Özel alan, küçük bir teknolojiyle büyür.")
      ],
      technology: [
        item("Kulak", "Walkman", "Sony'nin aleti, müziği yürüyüşe çıkarır. Albüm artık otobüste de çalar."),
        item("Salon", "VHS", "Betamax ile savaş sürer. Video, sinemayı mahalle dükkânına indirir."),
        item("Meraklı", "Ev bilgisayarı", "Apple II vardır, IBM PC bir yıl sonradır. Çoğu ev için bilgisayar henüz bir işyeri eşyasıdır.")
      ],
      games: [
        item("Arcade", "Pac-Man", "Labirent, dört hayalet ve bir jeton. Yılın oyunu bir dairedir."),
        item("Ev", "Atari 2600", "Kartuş değişir, televizyon oyun olur. Grafik basittir, aile ekranı paylaşır."),
        item("Salon", "Space Invaders hâlâ", "1978'in işgalcileri salonlarda durur. Sıra, makinenin önündedir.")
      ],
      movies: [
        item("Uzay", "The Empire Strikes Back", "Devam filmi, ilkinden daha karanlık bir masal anlatır."),
        item("Koridor", "The Shining", "Kubrick bir oteli labirente çevirir. Kış, hiç bitmeyecek gibi durur."),
        item("Gülmek", "Airplane!", "Felaket filmleriyle alay, yılın en hafif iki saatidir.")
      ],
      music: [
        item("Sahne", "Ajda Pekkan", "Eurovision'da Pet'r Oil. Türkiye, Lahey'de bir pop yıldızıyla durur."),
        item("Pop", "Disko sonrası", "Michael Jackson'ın Off the Wall'u daha yeni. Pop, gece kulübünden radyoya taşınır."),
        item("Şehir", "Sezen Aksu", "Türkçe söz, yeni bir yakınlık kurar. Sonraki on yılın sesi bu yıllarda olgunlaşır.")
      ],
      sports: [
        item("Buz", "Miracle on Ice", "ABD amatörleri, Sovyet hokey takımını yener. Soğuk savaş bir maça sığar."),
        item("Boykot", "Moskova", "Olimpiyatlar eksik kalır. Türkiye de oyunlara gitmez."),
        item("Lig", "Tribün sürer", "Futbol, darbe yılında da oynanır. Stadyum, siyasetin sustuğu yerlerden biri gibi görünür, hiç de öyle değildir.")
      ],
      television: [
        item("Tekel", "TRT", "Tek kanal, resmi ses. Özel televizyon bir sonraki on yılın çatısına çıkacaktır."),
        item("Renk", "Yavaş renk", "Çoğu ekran siyah-beyazdır. Renk, on yıl içinde olağanlaşacak bir lükstür."),
        item("Akşam", "Tek seçenek", "Beğenmezsen kapatırsın. Başka kanala kaçmak diye bir refleks yoktur.")
      ],
      internet: [
        item("Kaset", "Kopya", "Çift kasetli teyp, dönemin paylaşım teknolojisidir."),
        item("Video", "Kiralama", "Film bir geceliğine eve gelir. Gecikme cezası, dönemin 'bildirim'idir."),
        item("Akademi", "Ağ görünmez", "İnternet halk için yoktur. Bilgi, ansiklopedi rafında durur.")
      ],
      marks: [
        { month: 1, day: 24, title: "24 Ocak", text: "Ekonomide köklü kararlar açıklanır. Kur ve fiyat rejimi değişir." },
        { month: 2, day: 22, title: "Buzdaki mucize", text: "Lake Placid'de ABD, Sovyetler Birliği hokey takımını yener." },
        { month: 9, day: 12, title: "12 Eylül", text: "Türkiye'de askerî müdahale olur. Siyasi parti faaliyeti durur." },
        { month: 9, day: 22, title: "İran-Irak", text: "İki ülke arasında savaş başlar." },
        { month: 12, day: 8, title: "Lennon", text: "John Lennon New York'ta öldürülür. Bir on yıl, bir apartman kapısında kapanır." }
      ],
      comparison: {
        phone: pair("Evin köşesi", "Telefon sabittir. Yetişmezsen meşgul çiti duyarsın, mesaj bırakamazsın."),
        internet: pair("Kaset postası", "Paylaşım elden ele yapılır. Küresel anlık ağ yoktur."),
        games: pair("Kartuş ve jeton", "Atari evde, Pac-Man salonda. Oyun bir oturuşta biter."),
        cinema: pair("Salon ya da video", "Film kiralanır. Yayın platformu yoktur, raf vardır."),
        music: pair("Walkman", "Albüm cebindedir. Karışık kaset, dönemin çalma listesidir."),
        transport: pair("Otobüs ve kaset", "Uzun yol, şehirlerarası otobüstür. Kulaklık, koltuğun yeni arkadaşıdır."),
        social: pair("Video partisi", "Arkadaşlık bir salonda, bir kasetin etrafında toplanır."),
        technology: pair("Analog cep", "Walkman kişiseldir, bilgisayar henüz ailenin eşyası değildir.")
      }
    },
    1990: {
      summary: "Uydu çanağı çatılarda. Duvarlar yıkılırken özel televizyon salona girer.",
      lede: "Dünya haritası yıl içinde değişir. Türkiye'de çatıya çanak çıkar, kumanda ilk kez seçenek tanır.",
      voice: "O yıla döndüğünde uzak bir kanalı izlemek için çatıya bir çanak bakardın. Web ise henüz halkın işi değildi.",
      dayTexture: "Duvarlar gazetede yıkılır, çatılarda çanak çoğalır. Bilgisayar ofistedir, eğlence yeni yeni ekrana dağılır.",
      intros: {
        world: "Mandela özgür, Almanya birleşir, Kuveyt işgal edilir. Yüzyıl erken kapanıyor gibi hissedilir.",
        turkey: "Özal yıllarının serbest piyasası, özel televizyon ve Körfez'in yarattığı gerilim aynı salondadır.",
        technology: "Windows 3.0 bilgisayara yüz verir. Web 1991'de halka açılacaktır, bu yıl henüz kapalıdır.",
        games: "Game Boy cebindedir. Super Mario, evin televizyonunu işgal eder.",
        movies: "Evde Tek Başına salonu doldurur, yerli sinema kendi dilini arar.",
        music: "Madonna'nın Vogue'u, Türkçe popun büyük sahne hazırlığı.",
        sports: "İtalya'da bir dünya kupası. Gazza'nın gözyaşı, turnuvanın yüzü olur.",
        television: "Star ve çanak. Tek kanal devri fiilen çatlar.",
        internet: "Faks, ansiklopedi CD'si değil, çanak ve camcorder. İnternet kafe daha yoktur.",
        thatDay: "1990'ın bir günü, hem bir duvarın hem bir çanağın yılına aittir."
      },
      artifacts: {
        phone: { title: "Tuşlu ev telefonu", text: "Kablosuz ahize yeni bir lükstür. Cep telefonu henüz çantada taşınan bir tuğladır ve nadirdir." },
        game: { title: "Game Boy", text: "Tetris tuğlaları yolculukta düşer. Oyun ilk kez gerçekten cebindedir." },
        net: { title: "Uydu çanağı", text: "Çatı, yeni antenle dolar. Başka ülkelerin kanalları salona iner." },
        console: { title: "Nintendo", text: "NES Türkiye'de de bilinir, Super Famicom Japonya'da yıl içinde çıkar. Mario hâlâ kraldır." },
        film: { title: "Home Alone", text: "Evde Tek Başına, çocuğu salona dolduran yılın komedisidir." },
        sport: { title: "İtalya 90", text: "Batı Almanya şampiyon olur. Turnuva, gözyaşı ve bir penaltı vuruşuyla hatırlanır." }
      },
      world: [
        item("Özgürlük", "Mandela", "11 Şubat'ta tahliye edilir. Yirmi yedi yılın ardından bir yürüyüş, dünyanın ortak görüntüsü olur."),
        item("Duvar", "Birleşme", "3 Ekim'de Almanya tek devlet olur. Soğuk savaşın sahnesi kapanır."),
        item("Körfez", "Kuveyt", "2 Ağustos'ta Irak Kuveyt'i işgal eder. Yeni dünya düzeni denen şey, bir çölle sınanır.")
      ],
      turkey: [
        item("Çatı", "Özel yayın", "Magic Box ve Star 1, uydu üzerinden salona girer. TRT ilk kez yalnız değildir."),
        item("Ekonomi", "Özal çizgisi", "Serbest piyasa ve büyük şehir tüketimi olağanlaşır. Vitrinler çoğalır."),
        item("Sınır", "Körfez gerilimi", "Savaş yaklaşırken ülke, hem ekonomi hem sınır haberiyle yaşar.")
      ],
      technology: [
        item("Masa", "Windows 3.0", "Mayısta çıkar. Bilgisayar, yazı ekranından pencereli bir masaya döner."),
        item("Disk", "CD", "Müzik ve yazılım parlar. Kaset ölmez, ama yeni ses bu disktir."),
        item("Web yok", "Henüz değil", "Tim Berners-Lee'nin ağı bir sonraki yıl dışarı açılır. 1990 ofisinde faks daha gerçektir.")
      ],
      games: [
        item("Cep", "Tetris", "Game Boy'un tuğlaları evrensel bir dil olur. Bir otobüs koltuğu yeter."),
        item("Ev", "Super Mario Bros. 3", "Bir tesisatçı, televizyonu renkli bir ülkeye çevirir."),
        item("Salon", "Arcade sürer", "Dövüş oyunlarının küresel patlaması kapıdadır. 1990 salonu hâlâ jetonla döner.")
      ],
      movies: [
        item("Komedi", "Home Alone", "Bir çocuk, evi kaleye çevirir. Yılın en çok tekrar edilen filmi olur."),
        item("Afiş", "Pretty Woman", "Bir peri masalı, 90'ların vitrin filmi gibi konuşulur."),
        item("Yerli", "Aşk Filmlerinin Unutulmaz Yönetmeni", "Ömer Kavur, sinemanın kendisine bakan sakin bir film yapar.")
      ],
      music: [
        item("Pist", "Vogue", "Madonna pozu bir dansa çevirir. Klip, şarkı kadar izlenir."),
        item("Ritim", "MC Hammer", "Bol pantolon, televizyonun ritim saatidir. Pop, görüntüyle birlikte satılır."),
        item("Türkçe", "Popun eşiği", "Sezen Aksu, Kayahan, Nilüfer. Gülümse albümü bir yıl sonradır; sahne bu yıl kurulur.")
      ],
      sports: [
        item("Kupa", "İtalya 90", "Batı Almanya, finalde Arjantin'i yener. Turnuva defansıyla da anılır."),
        item("Gözyaşı", "Gazza", "Paul Gascoigne'ın yarı final gözyaşı, kupadan uzun yaşar."),
        item("Ev", "Türkiye yok", "Milli takım turnuvada değildir. Ülke, televizyondan ve gazeteden bakar.")
      ],
      television: [
        item("Çanak", "İkinci ekran", "Özel kanal uyduyla gelir. Kumanda, ilk kez bir tercih aleti gibi hissedilir."),
        item("Tekel", "TRT durur", "Resmi ekran bitmez, yalnız kalır. Haberin tonu çoğalır."),
        item("Çatı", "Mahalle anteni", "Bir apartmanın çanağı, birkaç dairenin ortak kaçışıdır.")
      ],
      internet: [
        item("Faks", "Kâğıt hızı", "Acil belge, telefon hattından bir sayfa olarak düşer."),
        item("Çanak", "Başka ülkeler", "Dünyaya açılan pencere tarayıcı değil, uydu yayınındır."),
        item("Kamera", "Camcorder", "Aile görüntüsü kasete çekilir. Paylaşmak, kaseti birine vermektir.")
      ],
      marks: [
        { month: 2, day: 11, title: "Mandela", text: "Nelson Mandela 27 yılın ardından hapisten çıkar." },
        { month: 7, day: 8, title: "Final", text: "Dünya Kupası finalinde Batı Almanya, Arjantin'i 1-0 yener." },
        { month: 8, day: 2, title: "Kuveyt", text: "Irak, Kuveyt'i işgal eder." },
        { month: 10, day: 3, title: "Birleşme", text: "Almanya yeniden tek devlet olur." }
      ],
      comparison: {
        phone: pair("Evde ve nadir cep", "Cep telefonu bir çanta yüküdür. Asıl numara, evin numarasıdır."),
        internet: pair("Çanak ve faks", "Web halka açık değildir. Dünya, uydu ve faks ile genişler."),
        games: pair("Tuğla ve Mario", "Game Boy cebindedir. Kayıt pili bitince macera de sıfırlanır."),
        cinema: pair("Salon dolu", "Video da vardır ama büyük film hâlâ perde ister."),
        music: pair("Klip çağı", "Şarkı televizyonda da izlenir. CD parlar, kaset ölmez."),
        transport: pair("Otobüs hâlâ kral", "İç hat uçuşu büyür ama yolun omurgası karayoludur."),
        social: pair("Ortak çanak", "Heyecan bir kanalda birikir. Kişisel yayın yoktur."),
        technology: pair("Pencereli bilgisayar", "Windows 3.0 ofisi değiştirir. Ev hâlâ televizyon ve teyptir.")
      }
    },
    1995: {
      summary: "Windows 95, GSM ve ilk çevirmeli merak. Özel kanallar kumandayı ele geçirmiş.",
      lede: "Bilgisayar bir başlat düğmesi kazanır. Cep telefonu statü, televizyon ise artık çok kanallıdır.",
      voice: "O yıla döndüğünde internet bir yerde varsa çevir sesiyle açılırdı. Çoğu evde ise hiç yoktu.",
      dayTexture: "Kumanda kalabalıktır. GSM yeni, CD-ROM ansiklopedisi internetin provası gibi durur.",
      intros: {
        world: "Windows dünyaya bir düğme hediye eder. Bosna'da savaş, yıl sonunda bir masada durulur.",
        turkey: "Gümrük birliği kararı alınır, koalisyon siyaseti sürer. Cep telefonu ilk kez sokakta görünür.",
        technology: "Pentium, CD-ROM ve Başlat menüsü. Web tarayıcısı meraklıların penceresidir.",
        games: "PlayStation batıda raflardadır. Mortal Kombat kuşağı büyümüştür.",
        movies: "Oyuncaklar konuşur, ilk uzun metrajlı bilgisayar filmi budur.",
        music: "Oasis ve Coolio. Türkiye'de Tarkan zaten bir olaydır.",
        sports: "Kupa yılı değildir. Basketbol ve lig, ekranın sporudur.",
        television: "Reyting kelimesi gündelik olur. Özel kanallar salonu bölüşür.",
        internet: "Çevirmeli bağlantı azınlıktadır. Ansiklopedi hâlâ bir diskte gelir.",
        thatDay: "1995'te bir gün, hem bir televizyon kuşağı hem yavaş bir modem sesi olabilir."
      },
      artifacts: {
        phone: { title: "GSM telefon", text: "Turkcell ve Telsim bir yaşındadır. Telefon hâlâ büyük, sahip olmak hâlâ bir göstergedir." },
        game: { title: "PlayStation", text: "Batıda yeni konsol. Üç boyut, salonun ciddiye alındığı andır. Türkiye'de fiyatı yüksektir." },
        net: { title: "Çevirmeli modem", text: "İnternet varsa hat meşgul olur, ev telefonu susar. Çoğu kişi henüz bu sesi duymamıştır." },
        console: { title: "PlayStation", text: "Sony salona iner. Sega Saturn da vardır. Asıl kırılma, üç boyutun eve girmesidir." },
        film: { title: "Toy Story", text: "İlk uzun metrajlı bilgisayar animasyonu. Oyuncaklar, yılın sonunda konuşur." },
        sport: { title: "Lig ve NBA", text: "Dünya kupası yoktur. Akşam sporu, yerel lig ve ithal basketbol yayınıdır." }
      },
      world: [
        item("Masa", "Windows 95", "24 Ağustos. Başlat menüsü bir neslin bilgisayar kapısı olur. Kuyruklar, bir yazılım için kurulur."),
        item("Barış", "Dayton", "Kasım-aralık. Bosna savaşını bitiren görüşmeler Ohio'da yürür."),
        item("Şok", "Oklahoma", "19 Nisan. Bir federal binaya saldırı, Amerika'nın iç haberini değiştirir.")
      ],
      turkey: [
        item("Avrupa", "Gümrük birliği", "Martta karar alınır, yürürlük 1996'dadır. Vitrin malları ve rekabet aynı cümlede konuşulur."),
        item("Siyaset", "Koalisyon", "Tansu Çiller yılları. Hükümetler kırılgandır, ekonomi sık sık nefes daraltır."),
        item("Cep", "İlk GSM yılı dolmuştur", "1994'te açılan şebekede telefon, 1995'te sokakta daha görünür olur. Kontör kıttır.")
      ],
      technology: [
        item("Düğme", "Başlat menüsü", "Windows 95, bilgisayarı ofisten çıkarıp eve yaklaştırır."),
        item("Disk", "CD-ROM", "Ansiklopedi, oyun ve klip aynı parlak diskte. İnternet yavaşsa bilgi raftan gelir."),
        item("İşlemci", "Pentium", "Hız, reklamın kendisidir. Multimedya kelimesi ciddiye alınır.")
      ],
      games: [
        item("Salon", "PlayStation", "Üç boyutlu karakter eve girer. Yükleme ekranı, yeni bir sabır türüdür."),
        item("PC", "Doom kuşağı", "Birinci şahıs, koridor ve modem. Karşıdaki rakip bazen aynı evdedir, bazen şehir dışındadır."),
        item("Dövüş", "Mortal Kombat mirası", "Tartışma bitmez, konsol savaşları yeni nesille sürer. FIFA ve NBA da salonun dilidir.")
      ],
      movies: [
        item("Oyuncak", "Toy Story", "Pixar, uzun metrajı bilgisayarla yapar. Bir çocuk filmi, endüstrinin yönünü değiştirir."),
        item("Tarih", "Braveheart", "Geniş perde ve bir isyan. Oscar'a gidecek türden bir epik."),
        item("Karanlık", "Se7en", "Fincher, bir şehir yağmurunun altında suç sayar. Finali fısıltıyla anlatılır.")
      ],
      music: [
        item("Gitar", "Wonderwall", "Oasis, yılı bir nakarata bağlar. Britpop, tişörtlerde dolaşır."),
        item("Ritim", "Gangsta's Paradise", "Coolio'nun parçası hem radyoda hem bir filmin koridorunda çalar."),
        item("Pop", "Tarkan", "Aacayipsin bir yıl önce çıkmıştır. 1995'te o ses zaten stadyum ve radyo sesidir.")
      ],
      sports: [
        item("Ara yıl", "Kupa yok", "Ne dünya kupası ne Avrupa şampiyonası. Spor, ligin kendi takvimindedir."),
        item("Park", "NBA akşamı", "Jordan kuşağı televizyondadır. Yerel yayın, Amerikan gecesini Türkiye saatine taşır."),
        item("Saha", "Tribün", "Futbol tartışması pazar günü başlar, pazartesi işyerine girer. İnternet bunu henüz hızlandırmaz.")
      ],
      television: [
        item("Reyting", "Kelime yerleşir", "Show, ATV, Kanal D, Star. Haber kuşağı bir yarıştır."),
        item("Dizi", "İthal ve yerli", "Dublajlı dizi ile yerli komedi aynı akşamda karşılaşır."),
        item("Kumanda", "Evdeki asa", "Kanal çoktur. Aile içi iktidar, kumandayı kimde olduğuna bakar.")
      ],
      internet: [
        item("Ses", "Çevirmeli hat", "Bağlanınca ev telefonu kapanır. Sayfa, bir kahve içimi kadar sürebilir."),
        item("Azınlık", "Meraklılar", "Türkiye'de internet yeni ve dardır. Üniversite ve birkaç ev, geri kalan ülke televizyondadır."),
        item("Disk", "Encarta", "Bilgi, çevrimiçi değil, CD-ROM'dadır. Arama kutusu ilk kez evde ciddiye alınır.")
      ],
      marks: [
        { month: 3, day: 6, title: "Gümrük birliği", text: "Türkiye ile Avrupa Topluluğu arasında gümrük birliği kararı alınır. Yürürlük 1 Ocak 1996'dadır." },
        { month: 4, day: 19, title: "Oklahoma", text: "ABD'de bir federal binaya bomba yüklü saldırı olur." },
        { month: 8, day: 24, title: "Windows 95", text: "Yazılım satışa çıkar. Başlat menüsü, bilgisayarın yeni eşiği olur." },
        { month: 11, day: 22, title: "Toy Story", text: "ABD'de vizyona girer. Uzun metrajlı bilgisayar animasyonu bir salonu doldurur." }
      ],
      comparison: {
        phone: pair("İlk cep", "GSM vardır ama herkeste yoktur. Konuşma kısa, çünkü kontör pahalıdır."),
        internet: pair("Çevir sesi", "Bağlantı bir azınlığın merakıdır. Sayfalar ağır, resimler sabır ister."),
        games: pair("Üç boyut", "PlayStation yeni, PC'de koridor oyunları. Çok oyunculu, aynı odadaki ikinci bilgisayardır."),
        cinema: pair("Salon ve kaset", "Toy Story perde ister. Evde izlemek, VHS kiralamaktır."),
        music: pair("CD ve radyo", "Albüm diskte parlar. Klip, televizyonun müzik kanalında bulunur."),
        transport: pair("Otobüs ve kontör", "Yol uzun, telefon yolculukta lükstür. Bilet gişededir."),
        social: pair("Okul bahçesi", "Sohbet yüz yüzedir. Nick, yalnızca meraklıların forumundadır."),
        technology: pair("Başlat", "Ev bilgisayarı multimedya olur. Ağ ise henüz evin varsayılanı değildir.")
      }
    },
    2000: {
      summary: "İnternet kafe, Nokia ve çevir sesi. Galatasaray Avrupa'da, dosyalar yavaş iner.",
      lede: "Yeni binyıl sessizce başlar. Asıl gürültü, bir stadyumda ve bir internet kafenin fanındadır.",
      voice: "O yıla döndüğünde internete girmek bir fiildi. Bilgisayar açılır, hat çevrilir, dünya yavaş yavaş gelirdi.",
      dayTexture: "Kafe dumanı ve fan sesi. Cepte yılan oyunu. Akşam, özel kanalın yarışması.",
      intros: {
        world: "Y2K bir kıyamet olmaz. Dot-com balonu ise tam zirvesinde parlayıp çatlamaya başlar.",
        turkey: "Depremin ardından toparlanan ülke, koalisyon ve Avrupa adaylığıyla yeni bir krizin eşiğindedir.",
        technology: "Nokia 3310, MP3 ve DVD. Kameralı telefon henüz bir gösteridir.",
        games: "PlayStation 2 çıkar. The Sims ve Counter-Strike aynı yılın iki ayrı odasıdır.",
        movies: "Gladyatör arenaya döner. Yerli komedi de salon ister.",
        music: "Eminem ve Britney. Türkçe pop klipleri televizyonun ritim saatidir.",
        sports: "Galatasaray bir kupa kaldırır. Yazın Sidney, ekranın öteki ucundadır.",
        television: "Büyük ödüllü yarışma prime time'a oturur. Dizi düzeni kuruludur.",
        internet: "mIRC, e-posta zinciri ve kafe. Nick, gerçek addan önce gelir.",
        thatDay: "2000'in bir günü, hem bir kupa gecesi hem yavaş inen bir dosya olabilir."
      },
      artifacts: {
        phone: { title: "Nokia 3310", text: "Yıl içinde sembol olur. Dayanır, yılan oynatır, şarjı günlerce gider." },
        game: { title: "Counter-Strike", text: "Kafe masasında terörist ve özel harekât. Klavye kısayolu ezberdir." },
        net: { title: "İnternet kafe", text: "Saatlik ücret, fan sesi, paylaşılan klasör. Eve hat çekmek hâlâ herkesin işi değildir." },
        console: { title: "PlayStation 2", text: "Yıl içinde çıkar ve DVD oynatır. Önceki nesil bir anda eski görünür, fiyatı ise uzaktır." },
        film: { title: "Gladyatör", text: "Ridley Scott arenayı geri getirir. Yılın büyük perdesi budur." },
        sport: { title: "UEFA Kupası", text: "17 Mayıs. Galatasaray, Arsenal'i penaltılarla geçer." }
      },
      world: [
        item("Gece", "Y2K", "1 Ocak sessizdir. Korkulan çöküş olmaz, dünya bir sabaha normal uyanır."),
        item("Borsa", "Dot-com", "Martta NASDAQ zirve yapar, sonra inmeye başlar. Site kurmak bir süre sihir sayılır."),
        item("Kremlin", "Putin", "Vladimir Putin yıl içinde Rusya devlet başkanı seçilir. Yüzyıl, yeni bir yüzle konuşur.")
      ],
      turkey: [
        item("Koalisyon", "Ecevit hükümeti", "DSP-MHP-ANAP bir aradadır. 2001 krizine bir yıl vardır, çatlak sesler duyulur."),
        item("Avrupa", "Adaylık taze", "Helsinki zirvesinin ardından adaylık konuşulur. Vize ve uyum, sofranın kelimeleridir."),
        item("Deprem", "1999 hâlâ taze", "Marmara'nın yarası kapanmamıştır. Şehir, hem büyür hem tedbir konuşur.")
      ],
      technology: [
        item("Cep", "Nokia", "3310 ve kardeşleri. Değiştirilebilir kapak, bir kişilik ilanıdır."),
        item("Ses", "MP3 ve Winamp", "Şarkı klasör olur. Napster, endüstriyi korkutan bir paylaşım odasıdır."),
        item("Disk", "DVD", "Film daha nettir. Kaset ölmez, ama yeni dolap bu diske ayrılır.")
      ],
      games: [
        item("Kafe", "Counter-Strike", "Bir harita, bir bomba, beşe beş. Türkiye'nin oyun meydanı kafedir."),
        item("Ev", "The Sims", "Küçük insanlar, büyük saatler. Hayat simülasyonu yılın sürpriz dilidir."),
        item("Salon", "PS2", "Konsol hem oyun hem film oynatır. Lansman oyunlarından çok, vaadi konuşulur.")
      ],
      movies: [
        item("Arena", "Gladyatör", "Russell Crowe, yılın epik yüzü olur."),
        item("Ada", "Cast Away", "Bir adam, bir top ve çok fazla sessizlik. Yalnızlık gişede iş yapar."),
        item("Yerli", "Kahpe Bizans", "Komedi salonları doldurur. Tarih, gırgırın malzemesi olur.")
      ],
      music: [
        item("Öfke", "The Marshall Mathers LP", "Eminem, yılı sert bir ağızla böler. Klip tartışması da dahildir."),
        item("Pop", "Oops!... I Did It Again", "Britney Spears, bin yılın pop fabrikasını sürdürür."),
        item("Klip", "Türkçe pop", "Televizyon klipleri döner. Tarkan'ın küresel yankısı sürer, yeni albüm bir yıl sonradır.")
      ],
      sports: [
        item("Kupa", "Galatasaray", "UEFA Kupası penaltılarla gelir. Ağustosta Avrupa Süper Kupası'nda Real Madrid de yenilir."),
        item("Halka", "Sidney", "Olimpiyatlar Avustralya'dadır. Açılış, yeni yüzyılın renkli kartpostalındır."),
        item("Sokak", "Forma", "Kupa, bir şehirin yaz boyunca anlattığı hikâyedir. Stadyumdan kahveye iner.")
      ],
      television: [
        item("Yarışma", "Büyük ödül", "Telefonla yarışan izleyici, prime time'ın yeni oyuncusudur."),
        item("Dizi", "Haftalık randevu", "Yerli dizi düzeni kuruludur. Kaçırınca tekrar günü beklenir, platform yoktur."),
        item("Haber", "Çok kanal", "Aynı olay, birkaç stüdyoda birden anlatılır. Kumanda bir yorumdur.")
      ],
      internet: [
        item("Kafe", "Saatlik dünya", "Üyelik kartı, duman ve yavaş resim. İnternet bir mekândır."),
        item("Sohbet", "mIRC ve ICQ", "Nick ile girilir. Kim olduğu, yazdıkça anlaşılır."),
        item("Zincir", "E-posta", "Foward'lanan mesajlar, dönemin viralidir. Çoğu doğru değildir, hepsi iletilir.")
      ],
      marks: [
        { month: 1, day: 1, title: "Y2K", text: "Beklenen sayısal çöküş olmaz. Binyıl, sıradan bir sabahla başlar." },
        { month: 5, day: 17, title: "UEFA Kupası", text: "Galatasaray, Kopenhag'da Arsenal'i penaltılarla yener." },
        { month: 9, day: 15, title: "Sidney", text: "Yaz Olimpiyatları açılır." }
      ],
      comparison: {
        phone: pair("Yılanlı Nokia", "Telefon dayanıklıdır, interneti yoktur. Oyun, tek bir yılandır."),
        internet: pair("Kafe ve çevir", "Bağlanmak bir yere gitmektir. Dosya iner, sayfa bekletir."),
        games: pair("Kafe saati", "Counter-Strike ve PS2. Kayıt, disket ya da kartuştadır."),
        cinema: pair("Perde ve DVD", "Gladyatör salon ister. Evde izlemek, yeni yeni DVD'dir."),
        music: pair("Napster ve CD", "Şarkı hem diskte hem yasadışı klasördadır. Keşif, arkadaşın klasörüdür."),
        transport: pair("Gişe", "Bilet gişede alınır. Yol tarifi sorulur, harita kâğıttır."),
        social: pair("Nick", "Kimlik bir takma addır. Duvar, profil ve beğeni yoktur."),
        technology: pair("Ayrı aletler", "Müzik çalar, telefon ve bilgisayar üç ayrı nesnedir.")
      }
    },
    2005: {
      summary: "MSN açık, ADSL yeni yeni evlere giriyor. Cepte Nokia var; internet hâlâ oturulan bir yer.",
      lede: "Bağlantı bir sesle başlar, sohbet bir durum cümlesinde biter. Video inen bir dosyadır, haber büyük ölçüde televizyondadır.",
      voice: "O yıla döndüğünde internet henüz bugünkü haline dönüşmemişti. MSN açıktı; bir video çoğu zaman indirilen bir dosyaydı.",
      dayTexture: "Yeni lira ceplerde. Akşam dizisi saati ortaktır, gündüz ADSL'in ince uğultusu. Dünya geniş, cep hâlâ dardır.",
      intros: {
        world: "Bir kasırga, bir şehirde patlamalar ve yeni bir video sitesi. Haber ağırdır, paylaşım henüz anlık değildir.",
        turkey: "Altı sıfır silinir, Avrupa ile müzakere takvimi açılır. Sokak daha tüketici, akşam daha yerli dizidir.",
        technology: "İnce müzik çalar, sade telefon, masaüstü bilgisayar. Akıllı telefon diye bir alışkanlık yoktur.",
        games: "Kafeler okul çıkışı dolar. San Andreas'ın haritası, PS2'nin diski.",
        movies: "Seriler zirvededir. Kasımda yerli bir dram, uzun bir ömür başlatır.",
        music: "Pop, rock ve zil sesi aynı cebi paylaşır.",
        sports: "İstanbul bir final gecesine ev sahipliği yapar. Yılın sporu, bir stadyumun ışığıdır.",
        television: "Akşam yayını aileyi aynı koltuğa toplar. Dizi, ortak dilin kendisidir.",
        internet: "MSN durumu bir ruh hâlidir. Sözlük, forum ve blog; sosyal medya henüz bu isimle anılmaz.",
        thatDay: "Seçtiğin gün 2005'in içinden bir kesittir. Vitrin yılın sembollerini, bu oda takvimi taşır."
      },
      artifacts: {
        phone: { title: "Nokia 6230i", text: "İnce metal, küçük ekran, gerçek tuş. Şarj günlerce gider. İnternet ayrı bir iştir." },
        game: { title: "GTA San Andreas", text: "2004'te çıkar, 2005 boyunca kafelerin ve korsan disklerin ortak dünyası olur." },
        net: { title: "MSN Messenger", text: "Giriş sesi, durum cümlesi, sarı bir titreme. Arkadaş listesi, sosyal ağın kendisidir." },
        console: { title: "PlayStation 2", text: "DVD okur, salonun merkezidir. Xbox 360 ancak kasımda, hem de önce ABD'de duyulur." },
        film: { title: "Babam ve Oğlum", text: "Kasımda vizyona girer ve yıllarca ailenin ortak filmi olarak kalır." },
        sport: { title: "İstanbul finali", text: "25 Mayıs. Liverpool, Milan karşısında 3-0'dan döner ve penaltılarla kupayı alır." }
      },
      world: [
        item("Fırtına", "Katrina", "Ağustos. Kasırga New Orleans'ı suya gömer. Televizyon günlerce aynı kıyıyı gösterir."),
        item("Şehir", "Londra", "7 Temmuz. Şehir içi saldırılar ulaşımı durdurur. Haber bülteni öğlene kilitlenir."),
        item("Site", "YouTube", "Yıl içinde kurulur. Video, yavaş yavaş tarayıcıdan da geçecektir. Çoğu kişi henüz farkında değildir.")
      ],
      turkey: [
        item("Cep", "Yeni lira", "1 Ocak. Altı sıfır silinir. Market etiketi bir süre iki dili birden konuşur."),
        item("Masa", "3 Ekim", "Avrupa Birliği ile tam üyelik müzakereleri başlar. Haberlerde Brüksel, sofrada ihtiyatlı bir umut."),
        item("Sokak", "Taksit ve ADSL", "AVM, çekilen fotoğraf ve paylaşılan MP3 aynı yılın alışkanlığıdır. Tüketim daha görünürdür.")
      ],
      technology: [
        item("Tuş", "Nokia sürer", "6230i ve kardeşleri. Kamera mütevazı, radyo vardır, tuşlar gerçektir."),
        item("Kulak", "iPod", "Müzik cebine sığar. Nano sonbaharda incelir. Binlerce şarkı hâlâ bir kabloyla dolar."),
        item("Masa", "Windows XP", "Masaüstünün yüzü odur. ADSL modemi köşede yanar. Bilgisayar kapanınca internet de kapanır.")
      ],
      games: [
        item("Harita", "San Andreas", "Bir eyalet, bir bisiklet, bir radyo. Korsan disk, oyunun Türkiye'deki dağıtım ağıdır."),
        item("Masa", "PES ve FIFA", "Aynı kafede iki din. Klavye kısayolları, sahanın kuralları kadar ezberdir."),
        item("Dünya", "Warcraft", "World of Warcraft saatleri yutar. Türkiye'de asıl kalabalık hâlâ kafe sıralarındadır.")
      ],
      movies: [
        item("Aile", "Babam ve Oğlum", "Çağan Irmak'ın filmi kasımda çıkar. Birçok ev, onu yılın filmi ilan eder."),
        item("Büyü", "Ateş Kadehi", "Harry Potter kasımda yine salonları doldurur. Seri, artık bir sonbahar ritüelidir."),
        item("Uzay", "Sith'in İntikamı", "Mayısta Star Wars destanı bir üçlemeyi kapatır. Işın kılıcı, yazın afişidir.")
      ],
      music: [
        item("Nakarat", "Feel Good Inc", "Gorillaz, çizgi bir grupla radyoyu ele geçirir. Klip de şarkı kadar dolaşır."),
        item("Geri dönüş", "We Belong Together", "Mariah Carey yeniden her yerdedir. Balad, mağaza hoparlöründe durur."),
        item("Zil", "Yerli pop-rock", "maNga ve Gripin radyodadır. Favori parça, telefonun zil sesine kırpılır.")
      ],
      sports: [
        item("Gece", "İstanbul finali", "Şampiyonlar Ligi finali olimpiyat stadındadır. Şehir, bir maçı uzun yıllar anlatır."),
        item("Pist", "Alonso", "Fernando Alonso ilk Formula 1 şampiyonluğunu alır. Yarış, gece yayınında izlenir."),
        item("Lig", "Kendi ritmi", "Yılın yerli hafızası mayıstaki finaldir. Pazar ligi, kendi tartışmasını ayrıca yürütür.")
      ],
      television: [
        item("Gülmek", "Avrupa Yakası", "Durum komedisi, haftanın ortak cümlesi olur. Salon güler."),
        item("Gerilim", "Kurtlar Vadisi", "Dizi, haberden fazla konuşulur. Bir gece, ülkenin randevusudur."),
        item("Yarışma", "Telefon oyu", "Büyük ödül ve jüri. İzleyici, kumandanın yanında ahizeyi de tutar.")
      ],
      internet: [
        item("Liste", "MSN", "Çevrimiçi olanlar yeşildir. Durum cümlesi, bir duygu ilanıdır."),
        item("Meydan", "Sözlük ve forum", "Ekşi Sözlük ile forumlar kamuoyunun yan odasıdır. Giriş, çoğu zaman bir nick ile yapılır."),
        item("Hız", "ADSL ve kafe", "Kimi evde modem yanar, kimi hâlâ saat satın alır. İndirmek, yayın akışından yaygındır.")
      ],
      marks: [
        { month: 1, day: 1, title: "Yeni lira", text: "YTL tedavüle girer. Bir milyon lira, bir yeni lira olur." },
        { month: 2, day: 16, title: "Kyoto", text: "Kyoto Protokolü yürürlüğe girer. İklim, bir imzanın ardından daha yüksek sesle konuşulur." },
        { month: 5, day: 25, title: "İstanbul finali", text: "Liverpool, Milan'ı penaltılarla yener. Maç 3-0'dan döner." },
        { month: 7, day: 7, title: "Londra", text: "Londra'da eşzamanlı saldırılar olur." },
        { month: 10, day: 3, title: "Müzakere", text: "Türkiye, Avrupa Birliği ile tam üyelik müzakerelerine başlar." },
        { month: 11, day: 18, title: "Babam ve Oğlum", text: "Film vizyona girer." },
        { month: 11, day: 22, title: "Xbox 360", text: "ABD'de yeni nesil konsol satışa çıkar. Türkiye'de salon hâlâ PlayStation 2'dedir." }
      ],
      comparison: {
        phone: pair("Tuşlu Nokia", "Arar, mesaj atar, yılan oynatır. İnternet ayrı bir karardır, ekran küçüktür."),
        internet: pair("Oturulan ağ", "MSN, forum, sözlük. Bağlanmak bir eylemdir. Video çoğunlukla iner."),
        games: pair("Disk ve kafe", "PS2 diski, kafe saati, San Andreas. Güncelleme değil, biten oyun vardır."),
        cinema: pair("Salon şart", "Film salonda ya da DVD'dedir. Evde bir yayın rafı yoktur."),
        music: pair("MP3 ve zil", "Albüm CD'de, parça klasörde, favori şarkı telefonun zilindedir."),
        transport: pair("Sorulan yol", "Otobüs ve iç hat uçağı. Yol tarifi insandan alınır. Bilet gişede de durur."),
        social: pair("Durum cümlesi", "Sosyal medya bu adla yoktur. MSN durumu, blog ve forum o işi görür."),
        technology: pair("Masaüstü çağ", "Bilgisayar masada, telefon cebinde. İkisi ayrı dünyalardır.")
      }
    },
    2010: {
      summary: "Facebook herkesin adresidir. iPhone bir arzu, dizi ise akşamın planıdır.",
      lede: "Beğenmek bir refleks olur. Ekran hem cebin hem kanepenin merkezine kayar.",
      voice: "O yıla döndüğünde günün bir profilde dururdu. MSN kapanışa yakındı, duvar ise yeni mahalleydi.",
      dayTexture: "Bildirim henüz bu kadar sık değildir ama duvar her sabah bakılır. Akşam dizisi kaçmaz.",
      intros: {
        world: "Haiti sarsılır, bir platform Meksika Körfezi'nde patlar, yılın sonunda Tunus'ta bir kıvılcım çakar.",
        turkey: "Referandum, büyüme hikâyesi ve dizinin ihracat malı olmaya başlaması.",
        technology: "iPad ve iPhone 4. Android ucuzlar, akıllı telefon ilk kez genişler.",
        games: "Kafe sürer, ama ofis bilgisayarında artık bir tarla da vardır.",
        movies: "Inception bir rüya içinde döner. Sosyal ağın kendisi de filme çekilir.",
        music: "maNga Eurovision'da ikinci olur. Pop, hem sahnede hem YouTube'dadır.",
        sports: "Güney Afrika'da vuvuzela. İspanya, bir final vuruşuyla kupayı alır.",
        television: "Aşk-ı Memnu finali bir ülke olayı gibi izlenir. Ezel geceleri kilitler.",
        internet: "Facebook merkezdir. Instagram daha yeni doğmuştur, henüz mahalle değildir.",
        thatDay: "2010'un günü bir duvar paylaşımı ya da bir dizi gecesi olabilir."
      },
      artifacts: {
        phone: { title: "iPhone 4", text: "Cam ve çelik. Android ise fiyatı indirerek aynı arzuyu yaygınlaştırır." },
        game: { title: "FarmVille", text: "Tarla, ofis tarayıcısında büyür. Oyun, artık bir Facebook sekmesidir." },
        net: { title: "Facebook", text: "Duvar, etiket ve beğeni. Türkiye'de sosyal hayatın yeni adresi burasıdır." },
        console: { title: "Xbox 360 ve PS3", text: "Yüksek çözünürlük olağandır. Kinect, vücudu kumanda yapmayı dener." },
        film: { title: "Inception", text: "Bir rüya, başka bir rüyanın içine katlanır. Yazın konuşulan film budur." },
        sport: { title: "İspanya", text: "11 Temmuz. Iniesta'nın golü, bir dünya kupasını kapatır." }
      },
      world: [
        item("Enkaz", "Haiti", "12 Ocak. Deprem Port-au-Prince'i yıkar. Yardım, hem uçakla hem yayınla gelir."),
        item("Deniz", "Deepwater Horizon", "Nisan. Bir platform patlar, körfeze petrol yayılır. Canlı yayın, denizin rengini gösterir."),
        item("Kıvılcım", "Tunus", "Aralıkta bir intihar, bir ülkeyi sokağa döker. Asıl dalga 2011'de adlandırılacaktır.")
      ],
      turkey: [
        item("Sandık", "12 Eylül referandumu", "Anayasa değişiklik paketi oylanır. Ülke, kutuplu bir kampanya yazı geçirir."),
        item("Büyüme", "Vitrin", "Ekonomi hızlı konuşulur. AVM, konut ve tüketim, şehrin yeni grameridir."),
        item("Ekran", "Dizi ihracı", "Yerli dizi komşu ülkelerde izlenmeye başlar. İstanbul, bir plato şehri gibi anılır.")
      ],
      technology: [
        item("Kucak", "iPad", "Nisan'da çıkar. Bilgisayar ile telefon arasında yeni bir oturuş icat eder."),
        item("Cep", "Akıllı telefon", "iPhone 4 ve Android. 3G cebindedir. İnternet, evden çıkmıştır."),
        item("Site", "Instagram", "6 Ekim'de doğar. 2010'da henüz bir uygulamadır, bir çağ değil.")
      ],
      games: [
        item("Sekme", "FarmVille", "Ekin biçmek, iş gününün gizli aralığı olur."),
        item("Kafe", "FIFA ve savaş", "İnternet kafe hâlâ doludur. Call of Duty ve futbol, aynı koridorda bağırır."),
        item("Ev", "Red Dead ve Kinect", "Açık ülke at üstünde gezilir. Kinect ise salonda garip bir jimnastik denemesidir.")
      ],
      movies: [
        item("Rüya", "Inception", "Nolan, bir soygunu bilinç katmanlarına taşır."),
        item("Oyuncak", "Toy Story 3", "Bir kuşak vedalaşır. Açılış ve kapanış, çocukluğun iki ucudur."),
        item("Ağ", "The Social Network", "Facebook'un kuruluş kavgası, yılın en sert diyalog filmi olur.")
      ],
      music: [
        item("Sahne", "We Could Be the Same", "maNga Eurovision'da ikinci olur. Rock, bir ülke sıralamasında duyulur."),
        item("Pop", "Gaga ve Eminem", "Bad Romance hâlâ çalar, Recovery yazın albümüdür. Radyo yüksektir."),
        item("Balad", "Yeni pop", "Mustafa Ceceli ve benzeri sesler. YouTube, radyoya ortak olmaya başlar.")
      ],
      sports: [
        item("Kupa", "Güney Afrika", "İspanya şampiyon olur. Vuvuzela, turnuvanın istenmeyen enstrümanıdır."),
        item("Gol", "Iniesta", "Finalin tek golü, fazladan uzatmadadır. Bir nesil o anı tekrar izler."),
        item("Ev", "Türkiye yok", "Milli takım turnuvada değildir. Ülke, yine televizyondan bakar.")
      ],
      television: [
        item("Final", "Aşk-ı Memnu", "Final, ülkece konuşulur. Bir dizi gecesi, ertesi günün işyeridir."),
        item("Gece", "Ezel", "İntikam, haftanın kilit saatidir. Kaçıran, spoiler'dan korkar."),
        item("İhracat", "Dizi malı", "Bölümler sınırın ötesine satılır. Türkiye, ekranda daha büyük görünür.")
      ],
      internet: [
        item("Duvar", "Facebook", "Beğen, etiketle, yorum yap. Aile albümü herkese açıktır, bazen istemeden."),
        item("Hız", "Twitter", "Haber, 140 karakterde kırılır. Gazete hâlâ vardır, ama ilk cümle çoğu zaman burada okunur."),
        item("Video", "YouTube", "Şarkı ve klip artık aranır. MSN ise veda etmeye yakındır.")
      ],
      marks: [
        { month: 1, day: 12, title: "Haiti", text: "Deprem ülkeyi vurur." },
        { month: 4, day: 3, title: "iPad", text: "ABD'de satışa çıkar. Yeni bir ekran kategorisi başlar." },
        { month: 4, day: 20, title: "Deepwater Horizon", text: "Meksika Körfezi'nde platform patlar." },
        { month: 5, day: 29, title: "Eurovision", text: "maNga, Oslo'da ikincilik alır." },
        { month: 7, day: 11, title: "Final", text: "İspanya, Hollanda'yı uzatmada 1-0 yener." },
        { month: 9, day: 12, title: "Referandum", text: "Türkiye'de anayasa değişiklik paketi oylanır." },
        { month: 10, day: 6, title: "Instagram", text: "Uygulama kullanıma açılır." }
      ],
      comparison: {
        phone: pair("İlk akıllı genişleme", "Dokunmatik ciddiye alınır. Android ucuzlar, her cepte henüz yoktur."),
        internet: pair("Duvar", "Facebook merkezdir. YouTube açıktır. Bağlantı, evde ve 3G'de daha süreklidir."),
        games: pair("Kafe ve tarla", "Hem FIFA masası hem tarayıcı oyunu. Konsol yüksek çözünürlüktedir."),
        cinema: pair("Fragman internette", "Inception salonda izlenir. Evde yasal yayın yeni yeni konuşulur."),
        music: pair("Klip aranır", "Albüm durur, parça YouTube'da bulunur. Radyo hâlâ güçlüdür."),
        transport: pair("YHT yeni", "Ankara-Eskişehir hızlı treni bir yaşındadır. Uçak iç hatta sıradanlaşır."),
        social: pair("Beğeni", "Profil herkesindir. Kısa video henüz günün omurgası değildir."),
        technology: pair("Tablet doğar", "iPad üçüncü ekranı icat eder. Bulut kelimesi ciddiye alınmaya başlar.")
      }
    },
    2015: {
      summary: "WhatsApp ailenin yeni salonudur. Her şey bir ekranda, hızlı mobil internet kapıdadır.",
      lede: "Grup sessiz kalmaz. Haber bir ekran görüntüsü, şarkı bir hikâye, akşam ise hâlâ büyük ölçüde dizidir.",
      voice: "O yıla döndüğünde günün asıl meydanı bir mesaj grubuydu. 4.5G ihale edilmiş, henüz cebine tam girmemişti.",
      dayTexture: "Bildirim çoğalmıştır. Selfie sıradandır. Akşam dizisi ile Twitter aynı koltukta durur.",
      intros: {
        world: "Bir anlaşma, bir mülteci yazı ve kasımda Paris. Manşet ağırdır, telefon ise hiç susmaz.",
        turkey: "İki genel seçim. Sınırın ötesindeki savaş, şehirlerde daha görünür bir göç olarak durur.",
        technology: "iPhone 6s, akıllı saat ve 4.5G ihalesi. Erişim 2016'da açılacaktır.",
        games: "The Witcher 3 bir kıtayı açar. Cepte ise Clash of Clans sürer.",
        movies: "Yeni bir Star Wars, yılın sonunda salonu geri ister.",
        music: "Adele'in Hello'su. Türkiye'de pop yüksek, rap kulüplerde büyür.",
        sports: "Kupa yazı yoktur. Ekranda Avrupa geceleri ve basketbol vardır.",
        television: "Tarihî dizi, akşamın büyük formatıdır. Platformlar bir yıl sonra çoğalacaktır.",
        internet: "WhatsApp altyapıdır. Instagram vitrin, Twitter ise meydan.",
        thatDay: "2015'in bir günü, bir grup bildiriminden ya da bir seçim haberinden ibaret olabilir."
      },
      artifacts: {
        phone: { title: "iPhone 6s", text: "Büyük ekran olağandır. Android bayrak gemileri aynı vitrini paylaşır. Selfie kamerası ciddiye alınır." },
        game: { title: "The Witcher 3", text: "Mayısta bir kıta açılır. Yan görevler, ana hikâyeden uzun konuşulur." },
        net: { title: "WhatsApp", text: "Aile, sınıf ve iş aynı uygulamadadır. Gün, grupların içinde yürür." },
        console: { title: "PlayStation 4", text: "Yeni nesil yerleşmiştir. GTA V hâlâ masadadır, diskler incelir." },
        film: { title: "The Force Awakens", text: "Aralıkta Star Wars geri döner. Bilet, bir olay gibi alınır." },
        sport: { title: "Avrupa gecesi", text: "Milli takım hasreti ve kulüp geceleri. Büyük kupa yazı bir sonraki yıldadır." }
      },
      world: [
        item("Masa", "İran anlaşması", "Temmuzda nükleer müzakere bir metne bağlanır. Diplomasi, yılın nadir nefeslerindendir."),
        item("Yol", "Mülteci hareketi", "Yazın Avrupa, istasyonlarda ve sınırlarda bir yürüyüş görür. Fotoğraf, politikadır."),
        item("Gece", "Paris", "13 Kasım. Saldırılar şehri kilitler. Ertesi günün haberi, bir konser salonudur.")
      ],
      turkey: [
        item("Sandık", "İki seçim", "7 Haziran ve 1 Kasım. Bir yıl, iki genel seçimle ikiye bölünür."),
        item("Sınır", "Göç", "Suriye savaşının uzun gölgesi şehirlerde daha görünürdür. Mahalleler değişir."),
        item("İhale", "4.5G", "Ağustos ihalesi yapılır. Hızlı mobil internetin asıl açılışı 2016 baharındadır.")
      ],
      technology: [
        item("Cep", "Olgun akıllı telefon", "Telefon herkesin bilgisayarıdır. Powerbank, çantanın yeni zorunlu eşyasıdır."),
        item("Bilek", "Akıllı saat", "Apple Watch çıkar. Bilek, bildirimlerin yeni adresi olmayı dener."),
        item("Ağ", "İhale var, hız yolda", "4.5G konuşulur, sokak hâlâ büyük ölçüde 3G'dedir. Wi-Fi, evin asıl hızıdır.")
      ],
      games: [
        item("Kıta", "The Witcher 3", "Bir açık dünya, yan karakterleriyle hatırlanır. Saatler kendiliğinden gider."),
        item("Cep", "Clash of Clans", "Köy basmak, otobüs yolculuğunun oyunudur."),
        item("Salon", "GTA V sürer", "2013'ün oyunu hâlâ meydandadır. Yeni nesil, eski haritayı daha net gösterir.")
      ],
      movies: [
        item("Çöl", "Mad Max: Fury Road", "Bir kovalamaca, yılın en gürültülü eleştirmen zaferidir."),
        item("İçerisi", "Inside Out", "Pixar, duyguyu karaktere çevirir. Aile filmi, yetişkine de döner."),
        item("Güç", "The Force Awakens", "Aralıkta saga uyanır. Salon, fragmanın vaadini test eder.")
      ],
      music: [
        item("Mektup", "Hello", "Adele, bir piyano ile yılı böler. Klip, tek çekimde dolaşır."),
        item("Gece", "The Weeknd", "Can't Feel My Face yazın her yerdedir. Ritim, radyoyu karartır."),
        item("Pop", "Bangır Bangır", "Gülşen ve yılın Türkçe popu. Rap kulüpte büyür, liste hâlâ nakaratındır.")
      ],
      sports: [
        item("Ara", "Büyük yaz yok", "Ne dünya kupası ne Avrupa şampiyonası. 2016 hazırlığı vardır."),
        item("Gece", "Kulüp", "Şampiyonlar Ligi, haftanın ithal randevusudur. Yerel lig kendi kavgasını sürdürür."),
        item("File", "Voleybol", "Kadın voleybolu daha görünür olur. Salon sporları, futbolun gölgesinden biraz çıkar.")
      ],
      television: [
        item("Tarih", "Büyük dizi", "Diriliş Ertuğrul sürmektedir. Tarihî dizi, akşamın ana formatıdır."),
        item("Melodram", "Kara Sevda", "Yıl içinde başlar. Aşk dizisi, hem ülkede hem ihracatta konuşulur."),
        item("Eşik", "Platform kapıda", "Netflix Türkiye bir yıl sonra açılacaktır. 2015'te kral hâlâ lineer yayıncıdır.")
      ],
      internet: [
        item("Grup", "WhatsApp", "Aile sohbeti, sınıf grubu, iş duyurusu. Çıkmak, sosyal hayattan çıkmak gibi hissedilir."),
        item("Vitrin", "Instagram", "Filtre ve kare. Gün, gösterilecek bir kareye göre de yaşanır."),
        item("Meydan", "Twitter", "Haber ve kavga aynı zaman çizelgesindedir. Ekran görüntüsü, yeni alıntıdır.")
      ],
      marks: [
        { month: 5, day: 19, title: "The Witcher 3", text: "Oyun çıkar. Bir kıta, oyuncuların yazı olur." },
        { month: 6, day: 7, title: "Seçim", text: "Türkiye genel seçime gider." },
        { month: 11, day: 1, title: "İkinci seçim", text: "Yılın ikinci genel seçimi yapılır." },
        { month: 11, day: 13, title: "Paris", text: "Paris'te eşzamanlı saldırılar olur." },
        { month: 12, day: 18, title: "Star Wars", text: "The Force Awakens ABD'de vizyona girer." }
      ],
      comparison: {
        phone: pair("Her şeyin ekranı", "Telefon kamera, harita, banka ve grup sohbetidir. Başka alet azalmıştır."),
        internet: pair("Grup ve akış", "WhatsApp altyapı, Instagram vitrin, YouTube arşivdir. 4.5G kapıdadır."),
        games: pair("Açık dünya ve cep", "Witcher uzun, mobil oyun kısadır. İkisi de aynı günde oynanabilir."),
        cinema: pair("Fragman cepte", "Büyük film salonda olaydır. Yasal yayın platformu Türkiye'de yeni yeni konuşulur."),
        music: pair("Tekli çağ", "Albüm durur, parça listelerde dolaşır. Nakarat, bir hikâyeye sığacak kadar kısadır."),
        transport: pair("Online bilet", "YHT ağı genişler. Şehir içi için uygulamayla araç çağırmak yeni bir reflekstir."),
        social: pair("Grup", "Aile WhatsApp'tadır. Profil hâlâ vardır, ama günlük hayat mesajın içindedir."),
        technology: pair("Tek cam", "Bilgisayar işte durur, hayat telefona sığmıştır. Saat bunu bölüşmek ister.")
      }
    },
    2020: {
      summary: "Ev hem okul hem ofis hem sinema. Zoom, dizi ve boş tribünler.",
      lede: "Sokak zaman zaman susar, ekran susmaz. Aynı oda; sınıf, toplantı ve salon olur.",
      voice: "O yıla döndüğünde dışarı çıkmak bir karar, bağlanmak ise varsayılan hâle gelmişti. Tribünler boştu.",
      dayTexture: "Maske, ders linki, akşam dizisi. Haber bir sayıdır. Oyun, arkadaşın yerine geçer.",
      intros: {
        world: "Pandemi yılı. Şehirler kapanır, bilim yılın sonunda bir aşı umudu koyar masaya.",
        turkey: "İlk vaka martta açıklanır. Okul, ofis ve ziyaret eve çekilir.",
        technology: "Dizüstü bilgisayar yeniden kıymetlenir. QR ve temassız ödeme sıradanlaşır.",
        games: "Among Us bir salonu, Animal Crossing bir adayı, PS5 bir kuyruğu anlatır.",
        movies: "Salon kapanır. Tenet inat eder, asıl seyirci evindedir.",
        music: "Konser iptal olur. Şarkı, TikTok'un on beş saniyesinde ve bir albümün odasında yaşar.",
        sports: "Sezon durur, sonra sessiz salonlarda döner. Tezahürat, televizyonun içinden gelir.",
        television: "Platformlar akşamı böler. Dizi, bir günde bitirilecek bir şey olur.",
        internet: "Zoom bir fiildir. TikTok sokağın yeni hâli, WhatsApp ise hâlâ evin tesisatıdır.",
        thatDay: "2020'nin bir günü, bir vaka sayısı ya da bir toplantı linki olarak hatırlanabilir."
      },
      artifacts: {
        phone: { title: "Sürekli açık telefon", text: "Ders, market, haber ve yakınlar aynı cama sığar. Şarj, günün kaygısıdır." },
        game: { title: "Among Us", text: "Bir gemi, bir yalancı, bir bağırış. Karantina yazının sosyal oyunu olur." },
        net: { title: "Zoom", text: "Toplantı, ders ve bazen cenaze aynı ızgaradadır. 'Sesi aç' yılın cümlesidir." },
        console: { title: "PlayStation 5", text: "Kasımda çıkar ve hemen kaybolur. Stok, oyunun kendisi kadar konuşulur." },
        film: { title: "Tenet", text: "Nolan salonu açmaya çalışır. Çoğu izleyici, filmi daha sonra evde tamamlar." },
        sport: { title: "Boş tribün", text: "Maç vardır, ses yoktur. Spor, bir süre yalnızca yayın olarak yaşar." }
      },
      world: [
        item("Salgın", "Pandemi", "11 Mart'ta DSÖ pandemi ilan eder. Aynı gün Türkiye'de ilk vaka açıklanır."),
        item("Ev", "Kapanan şehirler", "Sokak seyrekleşir. Alkış, balkon, mesafe. Yıl, bir haritadan çok bir oda olarak hatırlanır."),
        item("Umut", "Aşı", "Yılın sonunda ilk onaylar gelir. Haber, ilk kez uzun bir süredir ileri bir tarih verir.")
      ],
      turkey: [
        item("Mart", "İlk vaka", "11 Mart. Takvim, o günden sonra başka türlü okunur."),
        item("Ev", "EBA ve ofis", "Ders ekrana taşınır, iş toplantısı da. Ev, günün bütün binalarını barındırır."),
        item("Sokak", "Kısıt", "Sokağa çıkmanın saatleri olur. Market sırası, yeni bir kamusal alandır.")
      ],
      technology: [
        item("Kamera", "Dizüstü geri döner", "Yıllardır ikincil kalan bilgisayar, dersin ve işin yüzü olur."),
        item("Ödeme", "Temassız", "Kart ve QR. Nakit, bir süreliğine şüpheli bir nesne gibi durur."),
        item("Konsol", "Kuyruk", "PS5 ve Xbox Series çıkar. Sahip olmak, bir stok bildirimine bağlıdır.")
      ],
      games: [
        item("Gemi", "Among Us", "Arkadaş grubu, bir sabotajın etrafında toplanır. Oyun, görüntülü sohbetin bahanesi olur."),
        item("Ada", "Animal Crossing", "Bir ada, dışarı çıkılamayan ayların bahçesi olur."),
        item("Taktik", "Valorant", "Nisan'da çıkar. Nişan, yılın yeni kafe oyunudur; kafe ise kapalıdır, ev açıktır.")
      ],
      movies: [
        item("İnat", "Tenet", "Zaman tersine akar, salon ise seyrektir. Film, yılın tartışılan çıkışıdır."),
        item("Ev", "Soul", "Pixar yıl sonunda platformda buluşur. Sinema, bir oturma odası aboneliğidir."),
        item("Bellek", "7. Koğuş", "2019'un yerli gişesi hâlâ konuşulur. Yeni yıl, salonda uzun süre kalamaz.")
      ],
      music: [
        item("Gece", "Blinding Lights", "The Weeknd'in parçası, boş sokakların da dolu mutfakların da sesidir."),
        item("Oda", "folklore", "Taylor Swift, bir albümü evden çıkarır. Büyük stüdyo şart olmaktan çıkar."),
        item("Akış", "Playlist", "Edis, Mabel Matiz, Ezhel. Şarkı konserde değil, kulaklıkta ve kısa videoda yaşar.")
      ],
      sports: [
        item("Durma", "Mart", "Ligler ve turnuvalar susar. Takvim, ilk kez bu kadar beyaz kalır."),
        item("Sessiz", "Boş salon", "Maçlar döner, tezahürat dönmez. Televizyon, tribünün yerini tutmaya çalışır."),
        item("Erteleme", "Euro 2020", "Turnuva bir yıl sonraya kalır. Adı 2020 kalır, yazı 2021 olur.")
      ],
      television: [
        item("Platform", "Bir gecede dizi", "Netflix ve yerli platformlar akşamı böler. Bölüm, haftalık randevu olmaktan çıkar."),
        item("Canlı", "Yayın evde", "Konser, düğün ve sabah programı aynı kameraya sığar."),
        item("Haber", "Sayı", "Akşam kuşağı bir tablo okur. Grafik, diziden çok izlenir.")
      ],
      internet: [
        item("Izgara", "Zoom", "Yüzler kutucuk olur. Arka plan, evin ne kadar gösterileceğine karar verir."),
        item("Sokak", "TikTok", "On beş saniye, mahallenin yeni hâli. Dans, evin koridoruna sığar."),
        item("Tesisat", "WhatsApp", "Eczane duyurusu, ders notu, aile kavgası. Grup, yılın altyapısıdır.")
      ],
      marks: [
        { month: 3, day: 11, title: "Pandemi", text: "DSÖ pandemi ilan eder. Türkiye'de ilk vaka aynı gün açıklanır." },
        { month: 11, day: 12, title: "PlayStation 5", text: "ABD'de satışa çıkar. Stok, haberin kendisi olur." }
      ],
      comparison: {
        phone: pair("Hayat desteği", "Telefon kimlik, ders, market ve yakınlık olur. Kapatmak, kaybolmaktır."),
        internet: pair("Evden her şey", "Zoom, yayın ve market. Bağlantı kopunca gün kopar."),
        games: pair("Birlikte evde", "Among Us ve çevrimiçi maç. Arkadaş, bir kulaklık mesafesindedir."),
        cinema: pair("Salon kapalı", "Film evde biter. Tenet, yılın inatçı istisnasıdır."),
        music: pair("Oda konseri", "Sahne susar. Albüm ve kısa video, müziğin iki ucudur."),
        transport: pair("Azalan yol", "Uçak ve otobüs seyrekleşir. İş yolu, koridordan mutfağa iner."),
        social: pair("Bildirim", "Grup, canlı yayın ve TikTok. Mesafe kapanmaz, ekran kapanmaz."),
        technology: pair("Kamera açık", "Dizüstü ve telefon, yılın iki yüzüdür. QR kapıda bekler.")
      }
    },
    2025: {
      summary: "Yapay zekâ artık bir araçtır. Kısa video, anlık mesaj ve sürekli açık bir dünya.",
      lede: "Soru, bir insana sorulmadan da cevap bulur. Gün hâlâ bir grupta yürür, ama taslaklar makinelerden de gelir.",
      voice: "O yıla döndüğünde yapay zekâ bir demo değil, ödevin ve ofisin sıradan aleti olmuştu.",
      dayTexture: "Akış kısadır, cevap çabuktur. Bilet telefonda, dizi platformda, haber ise hiç kapanmayan bir şerittedir.",
      intros: {
        world: "Manşetler savaş, seçim ve iklim arasında bölünür. Fark, hepsinin telefonda anlık gelmesidir.",
        turkey: "Gündelik sohbetin bir ucu fiyatlar, öbür ucu yeni dizidir. Dijital devlet işi sıradanlaşmıştır.",
        technology: "Yapay zekâ işletim sistemine karışır. Katlanabilir ekranlar vitrinde tek başına değildir.",
        games: "Taşınabilir konsolda yeni bir nesil konuşulur. Canlı servis oyunları takvimi tutar.",
        movies: "Salon yeniden olay ister. Minecraft ve Superman gibi filmler, perdeyi telefonun elinden almaya çalışır.",
        music: "Şarkı, kısa videonun kancasıyla dolaşır. Albüm, meraklısına kalır.",
        sports: "Futbol takvimi yazın da şişer. Genişletilmiş kulüpler turnuvası, sezonun nefesini daraltır.",
        television: "Akşam kararı bir kanalda değil, birkaç platformun ana sayfasında verilir.",
        internet: "WhatsApp hâlâ tesisattır. Üstüne kısa video ve yapay zekâ sohbeti eklenmiştir.",
        thatDay: "2025 yakın bir odadır. Seçtiğin gün, hâlâ hatıra ile haber arasında duruyor olabilir."
      },
      artifacts: {
        phone: { title: "Yapay zekâlı telefon", text: "Fotoğraf düzelir, metin taslak olur, asistan cebin içindedir. Cam hâlâ günün merkezidir." },
        game: { title: "Canlı servis", text: "Sezon, savaş bileti ve arkadaş listesi. Oyun bitmez, sürüm değiştirir." },
        net: { title: "Kısa video", text: "Reels, Shorts ve TikTok aynı refleksi paylaşır. Haber bile dikey kadraja sığar." },
        console: { title: "Yeni taşınabilir konsol", text: "El konsolu yılın oyuncak haberi olur. Evdeki kutu ise hâlâ güçlüdür, taşınan ise daha çok konuşulur." },
        film: { title: "Salon olayı", text: "Geniş kitleyi perdeye çeken filmler geri gelir. Evdeki yayın bitmez, sadece bir geceliğine ikinci plana düşer." },
        sport: { title: "Şişen takvim", text: "Yazın genişletilmiş kulüpler dünya kupası, futbolu tatil ettirmez." }
      },
      world: [
        item("Araç", "Yapay zekâ", "Sohbet eden modeller ödevde, ofiste ve haberde sıradanlaşır. Sihir, bir abonelik tarifesine iner."),
        item("İklim", "Hava, haber olur", "Aşırı sıcak ve sel, uzak bir belgesel değil, bir haftanın hava durumudur."),
        item("Manşet", "Aynı anda her şey", "Savaş, seçim ve pazarlık aynı şeritte akar. Dikkat, günün en kıt eşyasıdır.")
      ],
      turkey: [
        item("Sofra", "Fiyat", "Gündelik konuşmanın bir ucu etikettir. Kart ve taksit, nakit kadar doğaldır."),
        item("Ekran", "Dizi sürmekte", "Platform dizisi ile kanal dizisi aynı akşamı böler. İstanbul hâlâ bir plato gibi çalışır."),
        item("Devlet", "e-Devlet sıradan", "Randevu, belge ve kuyruk büyük ölçüde camdadır. Memuriyet, bir uygulama içine sığmıştır.")
      ],
      technology: [
        item("Model", "Günlük zekâ", "Metin, görüntü ve özet. Yapay zekâ ayrı bir site olmaktan çıkar, tuşların arkasına geçer."),
        item("Cam", "Katlanan ekran", "Katlanabilir telefon vitrinde çoğalır. Çoğu cep hâlâ tek parça camdır, ama şaşkınlık bitmiştir."),
        item("Hat", "Hız varsayılan", "Fiber ve güçlü mobil ağ, şehrin olağan zeminidir. Yavaşlık, bir arıza gibi hissedilir.")
      ],
      games: [
        item("El", "Yeni nesil elde", "Taşınabilir konsol yenilenir. Otobüste açılan dünya, evdeki kutuya yaklaşır."),
        item("Sezon", "Bitmeyen oyun", "Büyük stüdyolar sezon satar. Tek kişilik hikâye ise hâlâ vardır, daha sessiz raflarda."),
        item("Sohbet", "Ertelenen fragman", "Çıkmamış oyunlar da kültürün parçasıdır. Beklemek, oynamanın bir türü olur.")
      ],
      movies: [
        item("Olay", "Perde geri ister", "Kalabalık, bazı filmler için yeniden salona gider. Fragman haftalarca telefonda döner, bilet ise bir geceye aittir."),
        item("Oyun", "Minecraft filmi", "Bir oyun, geniş bir aileyi perdeye taşır. Tanıdık küpler, yılın kolay afişidir."),
        item("Pelerin", "Yeni Superman", "Çizgi roman yeniden yazın olayına döner. Kostüm, hem nostalji hem yeniden başlangıçtır.")
      ],
      music: [
        item("Kanca", "On beş saniye", "Şarkı, kısa videonun içinde keşfedilir. Nakarat, albümden önce dolaşır."),
        item("Sokak", "Rap ve pop", "İkisi de aynı akıştadır. Türkiye'de liste, hem melodi hem nakaratın altındaki sözle kurulur."),
        item("Stüdyo", "Makine de çalar", "Yapay zekâ üretimi tartışılır. İnsan sesi kıymetlenir, taklit ise ucuzlar.")
      ],
      sports: [
        item("Yaz", "Kulüpler kupası", "Genişletilmiş turnuva, futbol yazını da maça çevirir. Oyuncu takvimi şikâyet konusudur."),
        item("Salon", "EuroLeague akşamı", "Basketbol, futbolun yanında kendi gecesini korur. Yayın, her maçı yerel bir randevu yapar."),
        item("Görüntü", "Kadraj", "Gol, bir tekrar olmaktan önce bir kısa videodur. Spor, tribünden önce telefonda başlar.")
      ],
      television: [
        item("Sayfa", "Ana sayfa seçer", "Akşam, bir kanalın yayın akışı değil, birkaç platformun önerisidir."),
        item("Kanal", "Lineer sürer", "Haber ve gündüz kuşağı televizyonda kalır. Dizi ise giderek platforma kayar."),
        item("Parça", "Bölüm kısalır", "Dikkat dağınıktır. Dizi hem uzun sezon hem kısa kesit olarak yaşar.")
      ],
      internet: [
        item("Tesisat", "WhatsApp", "Grup hâlâ ailenin, sitenin ve işin altyapısıdır. Bu, 2015'ten beri değişmeyen reflekstir."),
        item("Akış", "Dikey video", "Haber, espri ve reklam aynı kadrajdadır. Kaydırmak, okumanın yerine geçer."),
        item("Sohbet", "Makineye soru", "Özel soru, bir insana değil bir modele de sorulur. Cevap çabuktur, kaynak ise ayrıca aranır.")
      ],
      marks: [],
      comparison: {
        phone: pair("Cepteki asistan", "Telefon çeker, öder, çevirir ve taslak yazar. Kapatmak, işi yarım bırakmaktır."),
        internet: pair("Zemin", "Bağlantı varsayılandır. Kısa video ve sohbet, günün iki yüzüdür."),
        games: pair("Sezonluk", "Oyunlar açık kalır. El konsolu ile ev konsolu aynı hesabı paylaşmaya başlar."),
        cinema: pair("İki perde", "Salon olay için, ev ise her akşam için vardır. İkisi de aynı fragmanı kullanır."),
        music: pair("Kanca", "Şarkı kısa kesitte dolaşır. Albüm, isteyenin işidir."),
        transport: pair("Cüzdan yok", "Bilet ve geçiş telefonda. Şehir içi çağırma, olağan bir fiildir."),
        social: pair("Küçük yayın", "Herkes bir kamera taşır. Grup ise hâlâ asıl özel hayattır."),
        technology: pair("Sıradan zekâ", "Yapay zekâ menünün içindedir. Şaşırmak, yerini alışkanlığa bırakır.")
      }
    }
  };

  var years = Object.keys(timelineData).map(Number).sort(function (a, b) { return a - b; });

  var api = {
    endpoint: null,
    fetchYear: function (year) {
      if (!api.endpoint) {
        return Promise.resolve(timelineData[year] || null);
      }
      var base = String(api.endpoint).replace(/\/$/, "");
      return fetch(base + "/" + year).then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      });
    }
  };

  function todayParts() {
    var n = new Date();
    return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() };
  }

  function civilDate(y, m, d) {
    var dt = new Date(0);
    dt.setFullYear(y, m - 1, d);
    return dt;
  }

  function daysInMonth(y, m) {
    var dt = new Date(0);
    dt.setFullYear(y, m, 0);
    return dt.getDate();
  }

  function adjacentYear(y, step) {
    var n = y + step;
    if (n === 0) return step > 0 ? 1 : -1;
    return n;
  }

  function clampDate(input) {
    var today = todayParts();
    var y = Math.round(Number(input && input.y));
    var m = Math.round(Number(input && input.m));
    var d = Math.round(Number(input && input.d));
    if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d) || m === 0 || d === 0) {
      return { y: SAMPLE.y, m: SAMPLE.m, d: SAMPLE.d };
    }
    if (y === 0) y = -1;
    if (y < MIN_Y) y = MIN_Y;
    if (y > today.y) y = today.y;
    if (m < 1) m = 1;
    if (m > 12) m = 12;
    if (y === today.y && m > today.m) m = today.m;
    var dim = daysInMonth(y, m);
    if (d < 1) d = 1;
    if (d > dim) d = dim;
    if (y === today.y && m === today.m && d > today.d) d = today.d;
    return { y: y, m: m, d: d };
  }

  function shiftYear(y, step) {
    if (y >= 1) return adjacentYear(y, step);
    var n = adjacentYear(y, step);
    var near = years.some(function (station) {
      return station < 0 && Math.abs(station - n) <= 15;
    });
    if (near && n >= MIN_Y && n < 0) return n;
    var pool = years.filter(function (station) {
      if (station >= 0) return false;
      return step < 0 ? station < y : station > y;
    });
    if (!pool.length) return step < 0 ? MIN_Y : 1;
    pool.sort(function (a, b) { return step < 0 ? b - a : a - b; });
    return pool[0];
  }

  function shift(date, part, dir) {
    var step = dir > 0 ? 1 : -1;
    if (part === "month") {
      var m = date.m + step;
      var y = date.y;
      if (m < 1) { m = 12; y = adjacentYear(y, -1); }
      if (m > 12) { m = 1; y = adjacentYear(y, 1); }
      return clampDate({ y: y, m: m, d: date.d });
    }
    if (part === "year") return clampDate({ y: shiftYear(date.y, step), m: date.m, d: date.d });
    var dt = civilDate(date.y, date.m, date.d);
    dt.setDate(dt.getDate() + step);
    if (dt.getFullYear() === 0) dt.setFullYear(step > 0 ? 1 : -1);
    return clampDate({ y: dt.getFullYear(), m: dt.getMonth() + 1, d: dt.getDate() });
  }

  function shiftYears(n) {
    var now = new Date();
    var dt = new Date(now.getFullYear() - n, now.getMonth(), now.getDate());
    return clampDate({ y: dt.getFullYear(), m: dt.getMonth() + 1, d: dt.getDate() });
  }

  function nearestYear(year) {
    var pool = years.filter(function (y) { return year < 0 ? y < 0 : y > 0; });
    if (!pool.length) pool = years.slice();
    var best = pool[0];
    var bestDist = Math.abs(best - year);
    for (var i = 1; i < pool.length; i++) {
      var y = pool[i];
      var dist = Math.abs(y - year);
      if (dist < bestDist || (dist === bestDist && y < best)) {
        best = y;
        bestDist = dist;
      }
    }
    return best;
  }

  function eraFor(year) {
    if (year < 1) return "ancient";
    if (year < 1900) return "manuscript";
    if (year <= 1950) return "vintage";
    if (year < 1980) return "retro";
    if (year < 2000) return "analog";
    if (year < 2010) return "early-web";
    if (year < 2020) return "social";
    return "modern";
  }

  function eraMeta(yearOrId) {
    if (typeof yearOrId === "number") return ERAS[eraFor(yearOrId)];
    return ERAS[yearOrId];
  }

  function yearLabel(year) {
    if (year < 0) return "MÖ " + (-year);
    return String(year);
  }

  function foldYearText(raw) {
    return String(raw || "").trim().toLocaleLowerCase("tr-TR")
      .replace(/ö/g, "o").replace(/ü/g, "u").replace(/ı/g, "i")
      .replace(/ş/g, "s").replace(/ç/g, "c").replace(/ğ/g, "g")
      .replace(/\s+/g, " ");
  }

  function parseYear(raw) {
    var folded = foldYearText(raw).replace(/\./g, "");
    if (!folded) return NaN;
    var bce = /milattan once/.test(folded) || /(^|[^a-z])mo([^a-z]|$)/.test(folded) || folded.indexOf("bce") !== -1 || /(^|[^a-z])bc([^a-z]|$)/.test(folded);
    var body = folded.replace(/milattan once/g, " ").replace(/bce/g, " ").replace(/mo/g, " ").replace(/bc/g, " ").replace(/\s/g, "");
    body = body.replace(/−/g, "-");
    if (body.charAt(0) === "-") {
      bce = true;
      body = body.slice(1);
    }
    if (!/^\d+$/.test(body)) return NaN;
    var n = Number(body);
    if (!n) return NaN;
    return bce ? -n : n;
  }

  function yearChoices(query, maxYear) {
    var q = String(query || "").trim();
    var list = [];
    function add(y) {
      if (!Number.isFinite(y) || y === 0 || y < MIN_Y || y > maxYear) return;
      if (list.some(function (opt) { return opt.value === y; })) return;
      list.push({ value: y, label: yearLabel(y) });
    }
    if (!q) {
      var y;
      for (y = maxYear; y >= 1; y--) list.push({ value: y, label: String(y) });
      years.filter(function (station) { return station < 0; }).sort(function (a, b) { return b - a; }).forEach(add);
      return list;
    }
    var parsed = parseYear(q);
    if (!Number.isNaN(parsed)) add(parsed);
    var digits = foldYearText(q).replace(/\./g, "").replace(/[^0-9]/g, "");
    if (digits) {
      var n = Number(digits);
      add(n);
      add(-n);
    }
    var folded = foldYearText(q).replace(/\./g, "");
    var wantAncient = folded.indexOf("mo") !== -1 || folded.indexOf("milattan") !== -1 || folded.indexOf("-") !== -1 || folded.indexOf("−") !== -1;
    if (wantAncient && !digits) {
      years.filter(function (station) { return station < 0; }).sort(function (a, b) { return b - a; }).forEach(add);
    }
    return list;
  }

  function weekday(date) {
    return WEEKDAYS[civilDate(date.y, date.m, date.d).getDay()];
  }

  function format(date) {
    return date.d + " " + MONTHS[date.m - 1] + " " + yearLabel(date.y);
  }

  function formatUpper(date) {
    return format(date).toLocaleUpperCase("tr-TR");
  }

  function formatMark(mark) {
    return mark.day + " " + MONTHS[mark.month - 1];
  }

  function yearSpan(fromY, toY) {
    if (fromY === toY) return 0;
    if ((fromY > 0 && toY > 0) || (fromY < 0 && toY < 0)) return toY - fromY;
    return toY - fromY - 1;
  }

  function ageOf(date) {
    var now = new Date();
    var yearsAgo = yearSpan(date.y, now.getFullYear());
    var before = (now.getMonth() + 1 < date.m) || (now.getMonth() + 1 === date.m && now.getDate() < date.d);
    if (before) yearsAgo -= 1;
    var label = "Bu yıl";
    if (yearsAgo > 1) label = yearsAgo + " yıl önce";
    else if (yearsAgo === 1) label = "1 yıl önce";
    else if (yearsAgo < 0) label = "Henüz gelmedi";
    return { years: yearsAgo, label: label };
  }

  function splitMarks(date, marks) {
    var exact = [];
    var past = [];
    var future = [];
    (marks || []).forEach(function (m) {
      if (m.month === date.m && m.day === date.d) exact.push(m);
      else if (m.month < date.m || (m.month === date.m && m.day < date.d)) past.push(m);
      else future.push(m);
    });
    past.sort(function (a, b) { return b.month - a.month || b.day - a.day; });
    future.sort(function (a, b) { return a.month - b.month || a.day - b.day; });
    return { exact: exact, past: past, future: future };
  }

  function resolve(date) {
    var safe = clampDate(date);
    var contentYear = nearestYear(safe.y);
    var entry = timelineData[contentYear];
    var exact = contentYear === safe.y;
    return {
      date: safe,
      contentYear: contentYear,
      entry: entry,
      era: eraFor(safe.y),
      exact: exact,
      marks: exact ? splitMarks(safe, entry.marks) : { exact: [], past: [], future: [] },
      age: ageOf(safe),
      gap: exact ? "" : yearLabel(safe.y) + " için ayrı bir oda henüz yok. Kayıtlar " + yearLabel(contentYear) + " durağından geliyor; odanın rengi ise " + yearLabel(safe.y) + " yılının havası."
    };
  }

  function quickDate(id) {
    if (id === "2000s") return clampDate({ y: 2005, m: 6, d: 15 });
    if (id === "2010s") return clampDate({ y: 2015, m: 6, d: 15 });
    if (id === "90s") return clampDate({ y: 1995, m: 6, d: 15 });
    if (id === "50") return shiftYears(50);
    if (id === "100") return shiftYears(100);
    if (id === "bce") return clampDate({ y: -44, m: 3, d: 15 });
    return clampDate(SAMPLE);
  }

  function randomDate() {
    var today = todayParts();
    if (Math.random() < 0.62) {
      var pool = years.filter(function (y) { return y <= today.y; });
      return clampDate({
        y: pool[Math.floor(Math.random() * pool.length)],
        m: 1 + Math.floor(Math.random() * 12),
        d: 1 + Math.floor(Math.random() * 28)
      });
    }
    var start = new Date(1950, 0, 1).getTime();
    var end = new Date(today.y, today.m - 1, today.d).getTime();
    var picked = new Date(start + Math.random() * (end - start));
    return clampDate({ y: picked.getFullYear(), m: picked.getMonth() + 1, d: picked.getDate() });
  }

  function narrate(raw) {
    var y = parseYear(raw);
    var nowY = new Date().getFullYear();
    if (Number.isNaN(y)) return ["Bir yıl yaz. Örneğin 2005 ya da MÖ 44."];
    if (y < MIN_Y) return ["Makine " + yearLabel(MIN_Y) + " yılından bugüne bakıyor."];
    if (y > nowY) return ["Bu yıl henüz gelmedi. Makine yalnızca geçmişe ve bugüne açılır."];
    var now = new Date();
    var sample = clampDate({ y: y, m: now.getMonth() + 1, d: now.getDate() });
    var age = ageOf(sample);
    var label = yearLabel(y);
    var lines = [];
    if (age.years <= 0) lines.push(label + " hâlâ bu yıl. Etrafındaki eşyalar henüz hatıra olmadı.");
    else if (age.years === 1) lines.push(label + " artık bir yıl önce.");
    else lines.push(label + " artık " + age.years + " yıl önce.");
    var era = eraMeta(y);
    lines.push(era.line);
    var station = nearestYear(y);
    var entry = timelineData[station];
    if (station === y && entry && entry.voice) lines.push(entry.voice);
    else if (entry) lines.push("Ayrıntılı durak " + yearLabel(station) + ". " + entry.summary);
    return lines;
  }

  root.TMData = {
    VERSION: VERSION,
    MIN_Y: MIN_Y,
    SAMPLE: SAMPLE,
    MONTHS: MONTHS,
    ERAS: ERAS,
    years: years,
    present: present,
    api: api,
    getYear: function (year) { return timelineData[year] || null; },
    nearestYear: nearestYear,
    yearLabel: yearLabel,
    parseYear: parseYear,
    yearChoices: yearChoices,
    resolve: resolve,
    eraFor: eraFor,
    eraMeta: eraMeta,
    clampDate: clampDate,
    shift: shift,
    daysInMonth: daysInMonth,
    quickDate: quickDate,
    randomDate: randomDate,
    narrate: narrate,
    format: format,
    formatUpper: formatUpper,
    formatMark: formatMark,
    weekday: weekday,
    ageOf: ageOf
  };
})(typeof window !== "undefined" ? window : globalThis);
