/* IBU WAR STITCH — data katalog */
const IWS = {
  whatsapp: '6281234567890', // Ganti dengan nomor WhatsApp toko
  instagram: 'https://instagram.com/ibuw_stitch',
  email: 'hello@ibuw_stitch.com',
  address: 'Jl. Baru Sepakat Dusun, Rokan Hilir / Riau',
  hours: 'Senin – Sabtu, 09.00 – 18.00 WIB',

  colors: {
    cream:    { name: 'Krem',           hex: '#EFE6D6' },
    beige:    { name: 'Krem Pasir',     hex: '#D8C3A5' },
    black:    { name: 'Hitam',          hex: '#222222' },
    white:    { name: 'Putih',          hex: '#FFFFFF' },
    navy:     { name: 'Biru Navy',      hex: '#263B57' },
    olive:    { name: 'Zaitun',         hex: '#6B7352' },
    sage:     { name: 'Hijau Lumut',    hex: '#9DAF97' },
    maroon:   { name: 'Merah Marun',    hex: '#6E3038' },
    champagne:{ name: 'Sampanye',       hex: '#DCC9A6' },
    pink:     { name: 'Merah Muda Debu',hex: '#D9ACAE' },
    emerald:  { name: 'Hijau Zamrud',   hex: '#2F6B57' },
    grey:     { name: 'Abu-abu',        hex: '#8C8A86' },
    brown:    { name: 'Coklat',         hex: '#7A5A43' },
    blue:     { name: 'Biru',           hex: '#5C7FA3' },
    rust:     { name: 'Coklat Kemerahan',hex: '#A65C3E' },
    indigo:   { name: 'Biru Indigo',    hex: '#33415C' },
    sand:     { name: 'Pasir',          hex: '#C7B399' }
  },

  products: [
    /* Pria */
    {
      id: 'pria-kemeja-casual', collection: 'pria', category: 'Kemeja',
      name: 'Kemeja Casual Savana', price: 289000, badge: 'Terlaris',
      image: 'assets/images/men-kemeja-cream.jpg',
      gallery: ['assets/images/men-kemeja-cream.jpg','assets/images/men-kemeja-santai.jpg','assets/images/gallery-seam.jpg'],
      colors: ['cream','olive','navy'], sizes: ['S','M','L','XL','XXL'],
      description: 'Kemeja lengan panjang dengan potongan rapi dan jatuh kain yang nyaman. Mudah dipadukan dengan celana bahan untuk tampilan harian yang elegan.',
      material: 'Katun twill premium 180 GSM',
      stitching: 'Jahitan rantai ganda, kerah presisi, kancing mutiara'
    },
    {
      id: 'pria-kemeja-formal', collection: 'pria', category: 'Kemeja',
      name: 'Kemeja Formal Signature', price: 349000, badge: 'Baru',
      image: 'assets/images/men-kemeja-formal.jpg',
      gallery: ['assets/images/men-kemeja-formal.jpg','assets/images/men-celana-bahan-hitam.jpg','assets/images/about-stitching.jpg'],
      colors: ['black','navy','white'], sizes: ['S','M','L','XL','XXL'],
      description: 'Kemeja formal dengan siluet tajam dan detail jahitan bersih. Dipasangkan dengan celana bahan untuk penampilan profesional yang tetap ringan.',
      material: 'Katun poplin / campuran oxford',
      stitching: 'Jahitan ganda, plakat tersembunyi, finishing setrika'
    },
    {
      id: 'pria-kaos-oversize', collection: 'pria', category: 'Kemeja',
      name: 'Kemeja Hitam Essential', price: 179000, badge: 'Sedang Tren',
      image: 'assets/images/men-kemeja-black.jpg',
      gallery: ['assets/images/men-kemeja-black.jpg','assets/images/men-kemeja-formal.jpg','assets/images/gallery-seam.jpg'],
      colors: ['black','cream','grey'], sizes: ['S','M','L','XL','XXL'],
      description: 'Kemeja hitam lengan panjang dengan potongan bersih dan kesan maskulin. Pilihan sederhana yang selalu pas untuk berbagai kesempatan.',
      material: 'Katun combed twill 180 GSM',
      stitching: 'Kerah terstruktur, overlock rapi, jahitan bahu penguat'
    },
    {
      id: 'pria-hoodie', collection: 'pria', category: 'Jubah',
      name: 'Jubah Putih Classic', price: 329000, badge: '',
      image: 'assets/images/men-jubah-putih.jpg',
      gallery: ['assets/images/men-jubah-putih.jpg','assets/images/men-jubah-relaxed.jpg','assets/images/gallery-fabric.jpg'],
      colors: ['white','cream','beige'], sizes: ['S','M','L','XL','XXL'],
      description: 'Jubah putih klasik dengan potongan longgar dan jatuh kain yang tenang. Nyaman dipakai seharian serta tetap terlihat rapi dan berwibawa.',
      material: 'Campuran katun premium / linen ringan',
      stitching: 'Jahitan samping rapi, hem stabil, finishing bersih'
    },
    {
      id: 'pria-celana-panjang', collection: 'pria', category: 'Celana Bahan',
      name: 'Celana Bahan Formal Hitam', price: 299000, badge: '',
      image: 'assets/images/men-celana-bahan-hitam.jpg',
      gallery: ['assets/images/men-celana-bahan-hitam.jpg','assets/images/men-kemeja-formal.jpg','assets/images/gallery-seam.jpg'],
      colors: ['black','brown','cream'], sizes: ['S','M','L','XL','XXL'],
      description: 'Celana bahan dengan potongan slim namun tetap nyaman. Dipadukan dengan kemeja putih menghasilkan siluet formal yang rapi dan modern.',
      material: 'Katun regang twill',
      stitching: 'Ritsleting YKK, jahitan samping ganda, hem rapi'
    },
    {
      id: 'pria-celana-cargo', collection: 'pria', category: 'Jubah',
      name: 'Jubah Premium Kaffiyeh', price: 319000, badge: 'Populer',
      image: 'assets/images/men-jubah-premium.jpg',
      gallery: ['assets/images/men-jubah-premium.jpg','assets/images/men-jubah-modern.jpg','assets/images/gallery-workshop.jpg'],
      colors: ['black','grey','cream'], sizes: ['S','M','L','XL','XXL'],
      description: 'Jubah dengan kesan premium dan detail kaffiyeh yang kuat. Potongan longgar memberi kenyamanan sekaligus penampilan yang berkarakter.',
      material: 'Campuran katun premium',
      stitching: 'Jahitan presisi, hem rapi, finishing eksklusif'
    },
    {
      id: 'pria-jaket-fashion', collection: 'pria', category: 'Jubah',
      name: 'Jubah Modern Elegan', price: 459000, badge: 'Terbatas',
      image: 'assets/images/men-jubah-modern.jpg',
      gallery: ['assets/images/men-jubah-modern.jpg','assets/images/men-jubah-premium.jpg','assets/images/gallery-seam.jpg'],
      colors: ['white','cream','navy'], sizes: ['S','M','L','XL','XXL'],
      description: 'Jubah modern dengan garis sederhana dan detail yang bersih. Memberikan tampilan elegan tanpa berlebihan, cocok untuk acara maupun harian.',
      material: 'Campuran linen katun',
      stitching: 'Finishing bersih, jahitan ganda, hem stabil'
    },
    {
      id: 'pria-streetwear', collection: 'pria', category: 'Celana Bahan',
      name: 'Celana Bahan Beige', price: 389000, badge: 'Baru',
      image: 'assets/images/men-celana-bahan-beige.jpg',
      gallery: ['assets/images/men-celana-bahan-beige.jpg','assets/images/men-kemeja-cream.jpg','assets/images/gallery-fabric.jpg'],
      colors: ['beige','sand','cream'], sizes: ['S','M','L','XL','XXL'],
      description: 'Celana bahan warna krem pasir dengan potongan yang flattering dan permukaan kain yang rapi. Pas dipadukan dengan kemeja putih atau krem.',
      material: 'Katun twill / campuran linen',
      stitching: 'Ritsleting tersembunyi, pinggang kuat, jahitan rapi'
    },
    {
      id: 'pria-kemeja-linen', collection: 'pria', category: 'Kemeja',
      name: 'Kemeja Linen Santai', price: 279000, badge: '',
      image: 'assets/images/men-kemeja-santai.jpg',
      gallery: ['assets/images/men-kemeja-santai.jpg','assets/images/men-kemeja-cream.jpg','assets/images/gallery-seam.jpg'],
      colors: ['white','sage','sand'], sizes: ['S','M','L','XL','XXL'],
      description: 'Kemeja linen dengan tekstur alami dan tampilan santai. Pilihan tepat untuk cuaca hangat dan gaya effortless bersama celana bahan.',
      material: 'Campuran linen katun',
      stitching: 'Kerah santai, jahitan tipis, kancing kayu'
    },
    {
      id: 'pria-jaket-denim', collection: 'pria', category: 'Jubah',
      name: 'Jubah Santai', price: 429000, badge: '',
      image: 'assets/images/men-jubah-relaxed.jpg',
      gallery: ['assets/images/men-jubah-relaxed.jpg','assets/images/men-jubah-putih.jpg','assets/images/gallery-workshop.jpg'],
      colors: ['white','cream','sage'], sizes: ['S','M','L','XL','XXL'],
      description: 'Jubah dengan potongan lebih santai dan kesan natural. Tetap rapi, mudah digerakkan, dan nyaman untuk aktivitas sehari-hari.',
      material: 'Campuran katun lembut',
      stitching: 'Hem santai, jahitan samping rapi, finishing lembut'
    },
    {
      id: 'pria-celana-bahan-01', collection: 'pria', category: 'Celana Bahan',
      name: 'Celana Bahan Khaki', price: 319000, badge: 'Baru',
      image: 'assets/images/men-celana-bahan-01.jpg',
      gallery: ['assets/images/men-celana-bahan-01.jpg','assets/images/men-celana-bahan-02.jpg','assets/images/gallery-seam.jpg'],
      colors: ['beige','sand','olive'], sizes: ['S','M','L','XL','XXL'],
      description: 'Celana bahan pria warna khaki dengan potongan rapi dan jatuh kain yang nyaman. Mudah dipadukan dengan kemeja putih untuk tampilan formal maupun santai.',
      material: 'Katun twill / campuran linen',
      stitching: 'Pinggang kuat, ritsleting halus, jahitan ganda',
      short: 'Warna khaki yang hangat dan serasi dipadukan.'
    },
    {
      id: 'pria-celana-bahan-02', collection: 'pria', category: 'Celana Bahan',
      name: 'Celana Bahan Abu', price: 299000, badge: '',
      image: 'assets/images/men-celana-bahan-02.jpg',
      gallery: ['assets/images/men-celana-bahan-02.jpg','assets/images/men-celana-bahan-03.jpg','assets/images/gallery-fabric.jpg'],
      colors: ['grey','black','cream'], sizes: ['S','M','L','XL','XXL'],
      description: 'Celana bahan abu dengan siluet bersih dan permukaan kain yang rapi. Pilihan fleksibel untuk bekerja, acara, atau penggunaan sehari-hari.',
      material: 'Katun twill regang',
      stitching: 'Ritsleting YKK, jahitan samping ganda, hem stabil',
      short: 'Siluet bersih yang mudah dipadukan.'
    },
    {
      id: 'pria-celana-bahan-03', collection: 'pria', category: 'Celana Bahan',
      name: 'Celana Bahan Coklat', price: 329000, badge: 'Populer',
      image: 'assets/images/men-celana-bahan-03.jpg',
      gallery: ['assets/images/men-celana-bahan-03.jpg','assets/images/men-celana-bahan-04.jpg','assets/images/gallery-seam.jpg'],
      colors: ['brown','black','cream'], sizes: ['S','M','L','XL','XXL'],
      description: 'Celana bahan coklat tua dengan kesan hangat dan berkelas. Potongan yang rapi memberi tampilan maskulin tanpa terasa kaku.',
      material: 'Katun twill premium',
      stitching: 'Pinggang kuat, jahitan presisi, finishing setrika',
      short: 'Hangat, berkelas, dan tetap nyaman.'
    },
    {
      id: 'pria-celana-bahan-04', collection: 'pria', category: 'Celana Bahan',
      name: 'Celana Bahan Olive', price: 309000, badge: '',
      image: 'assets/images/men-celana-bahan-04.jpg',
      gallery: ['assets/images/men-celana-bahan-04.jpg','assets/images/men-celana-bahan-01.jpg','assets/images/gallery-fabric.jpg'],
      colors: ['olive','beige','navy'], sizes: ['S','M','L','XL','XXL'],
      description: 'Celana bahan warna olive dengan karakter natural dan potongan yang rapi. Cocok dipasangkan dengan kemeja krem atau putih.',
      material: 'Campuran katun linen',
      stitching: 'Jahitan ganda, pinggang kuat, hem rapi',
      short: 'Karakter natural dengan potongan rapi.'
    },
    {
      id: 'pria-celana-bahan-05', collection: 'pria', category: 'Celana Bahan',
      name: 'Celana Bahan Hitam', price: 289000, badge: 'Terlaris',
      image: 'assets/images/men-celana-bahan-05.jpg',
      gallery: ['assets/images/men-celana-bahan-05.jpg','assets/images/men-celana-bahan-06.jpg','assets/images/gallery-seam.jpg'],
      colors: ['black','navy','grey'], sizes: ['S','M','L','XL','XXL'],
      description: 'Celana bahan hitam klasik yang selalu relevan. Potongan rapi dan kain yang jatuh membuatnya pas untuk formal maupun harian.',
      material: 'Katun twill 180 GSM',
      stitching: 'Ritsleting halus, jahitan ganda, hem presisi',
      short: 'Klasik, rapi, dan selalu pas.'
    },
    {
      id: 'pria-celana-bahan-06', collection: 'pria', category: 'Celana Bahan',
      name: 'Celana Bahan Grafit', price: 319000, badge: '',
      image: 'assets/images/men-celana-bahan-06.jpg',
      gallery: ['assets/images/men-celana-bahan-06.jpg','assets/images/men-celana-bahan-05.jpg','assets/images/gallery-workshop.jpg'],
      colors: ['grey','navy','black'], sizes: ['S','M','L','XL','XXL'],
      description: 'Celana bahan grafit dengan warna gelap yang elegan dan jatuh kain yang stabil. Memberikan siluet rapi untuk berbagai kesempatan.',
      material: 'Campuran katun premium',
      stitching: 'Pinggang kuat, jahitan samping ganda, finishing bersih',
      short: 'Gelap elegan dengan jatuh kain stabil.'
    },
    {
      id: 'pria-celana-bahan-07', collection: 'pria', category: 'Celana Bahan',
      name: 'Celana Bahan Krem', price: 339000, badge: 'Baru',
      image: 'assets/images/men-celana-bahan-07.jpg',
      gallery: ['assets/images/men-celana-bahan-07.jpg','assets/images/men-celana-bahan-01.jpg','assets/images/gallery-fabric.jpg'],
      colors: ['cream','beige','sand'], sizes: ['S','M','L','XL','XXL'],
      description: 'Celana bahan krem natural dengan tampilan lembut dan bersih. Serasi dipadukan dengan kemeja putih, krem, atau warna bumi lainnya.',
      material: 'Katun twill / campuran linen',
      stitching: 'Ritsleting tersembunyi, pinggang kuat, hem rapi',
      short: 'Krem natural yang lembut dan bersih.'
    },

    /* Wanita */
    {
      id: 'wanita-dress-casual', collection: 'wanita', category: 'Gamis',
      name: 'Gamis Krem Aira', price: 329000, badge: 'Terlaris',
      image: 'assets/images/women-gamis-cream.jpg',
      gallery: ['assets/images/women-gamis-cream.jpg','assets/images/women-gamis-duo.jpg','assets/images/gallery-seam.jpg'],
      colors: ['cream','beige','pink'], sizes: ['XS','S','M','L','XL','XXL'],
      description: 'Gamis dengan siluet longgar dan warna krem yang menenangkan. Mudah dipakai untuk brunch, jalan-jalan, atau bekerja.',
      material: 'Katun rayon ringan',
      stitching: 'Jahitan samping rapi, hem melingkar, finishing bersih',
      short: 'Siluet longgar, ringan, dan anggun untuk aktivitas harian.'
    },
    {
      id: 'wanita-dress-formal', collection: 'wanita', category: 'Gamis',
      name: 'Gamis Elegan Serene', price: 489000, badge: 'Terbatas',
      image: 'assets/images/women-gamis-abu.jpg',
      gallery: ['assets/images/women-gamis-abu.jpg','assets/images/women-gamis-coklat.jpg','assets/images/about-stitching.jpg'],
      colors: ['black','champagne','emerald'], sizes: ['XS','S','M','L','XL','XXL'],
      description: 'Gamis elegan untuk acara spesial. Potongan yang memanjangkan siluet dengan detail finishing eksklusif.',
      material: 'Satin premium / lapisan chiffon',
      stitching: 'Ritsleting tersembunyi, jahitan ganda, hem finishing tangan',
      short: 'Anggun dan menjadi pusat perhatian di acara spesial.'
    },
    {
      id: 'wanita-blouse', collection: 'wanita', category: 'Gamis',
      name: 'Gamis Coklat Zahra', price: 229000, badge: '',
      image: 'assets/images/women-gamis-coklat.jpg',
      gallery: ['assets/images/women-gamis-coklat.jpg','assets/images/women-gamis-abu.jpg','assets/images/gallery-seam.jpg'],
      colors: ['brown','cream','olive'], sizes: ['XS','S','M','L','XL','XXL'],
      description: 'Gamis warna coklat dengan jatuh kain yang lembut dan kerah rapi. Pilihan hangat dan kalem untuk keseharian.',
      material: 'Crepe premium',
      stitching: 'Jahitan samping rapi, detail list, hem stabil',
      short: 'Hangat, kalem, dan nyaman seharian.'
    },
    {
      id: 'wanita-tunik', collection: 'wanita', category: 'Gamis',
      name: 'Gamis Duo Harmoni', price: 289000, badge: 'Populer',
      image: 'assets/images/women-gamis-duo.jpg',
      gallery: ['assets/images/women-gamis-duo.jpg','assets/images/women-gamis-cream.jpg','assets/images/gallery-fabric.jpg'],
      colors: ['cream','sage','beige'], sizes: ['XS','S','M','L','XL','XXL'],
      description: 'Gamis serasi untuk dikenakan berdua, dengan potongan longgar dan detail feminin yang tetap sopan.',
      material: 'Katun rayon premium',
      stitching: 'Jahitan ganda, hem stabil, finishing rapi',
      short: 'Serasi dikenakan berdua maupun sendiri.'
    },
    {
      id: 'wanita-gamis', collection: 'wanita', category: 'Kebaya',
      name: 'Kebaya Jawa Klasik', price: 379000, badge: 'Terlaris',
      image: 'assets/images/women-kebaya-jawa.jpg',
      gallery: ['assets/images/women-kebaya-jawa.jpg','assets/images/women-kebaya-tradisional.jpg','assets/images/gallery-seam.jpg'],
      colors: ['cream','black','champagne'], sizes: ['XS','S','M','L','XL','XXL'],
      description: 'Kebaya Jawa klasik dengan detail bordir halus dan potongan anggun. Warisan budaya yang tetap terasa relevan hari ini.',
      material: 'Katun brokat / renda premium',
      stitching: 'Bordir halus, jahitan tangan, finishing presisi',
      short: 'Klasik, anggun, dan penuh karakter budaya.'
    },
    {
      id: 'wanita-kemeja', collection: 'wanita', category: 'Kebaya',
      name: 'Kebaya Tradisional', price: 259000, badge: '',
      image: 'assets/images/women-kebaya-tradisional.jpg',
      gallery: ['assets/images/women-kebaya-tradisional.jpg','assets/images/women-kebaya-renda.jpg','assets/images/about-stitching.jpg'],
      colors: ['cream','maroon','navy'], sizes: ['XS','S','M','L','XL','XXL'],
      description: 'Kebaya tradisional dengan garis elegan dan sentuhan masa kini. Cocok untuk acara keluarga maupun momen spesial.',
      material: 'Katun batik / brokat',
      stitching: 'Plakat rapi, kancing konsisten, hem stabil',
      short: 'Busana warisan dengan sentuhan masa kini.'
    },
    {
      id: 'wanita-outerwear', collection: 'wanita', category: 'Kebaya',
      name: 'Kebaya Renda Putih', price: 399000, badge: 'Baru',
      image: 'assets/images/women-kebaya-renda.jpg',
      gallery: ['assets/images/women-kebaya-renda.jpg','assets/images/women-kebaya-jawa.jpg','assets/images/gallery-fabric.jpg'],
      colors: ['white','cream','sage'], sizes: ['XS','S','M','L','XL','XXL'],
      description: 'Kebaya renda putih yang ringan dan feminin. Detail renda memberi kesan lembut tanpa mengurangi kesan anggun.',
      material: 'Renda katun / voile',
      stitching: 'Renda terpasang rapi, jahitan halus, finishing bersih',
      short: 'Ringan, feminin, dan elegan.'
    },
    {
      id: 'wanita-setelan', collection: 'wanita', category: 'Celana Kulot',
      name: 'Kulot Hitam Elegan', price: 429000, badge: 'Sedang Tren',
      image: 'assets/images/women-kulot-hitam.jpg',
      gallery: ['assets/images/women-kulot-hitam.jpg','assets/images/women-kulot-studio.jpg','assets/images/gallery-seam.jpg'],
      colors: ['black','cream','beige'], sizes: ['XS','S','M','L','XL','XXL'],
      description: 'Celana kain kulot dengan potongan gombrong yang jatuh bebas. Nyaman dipakai dan tetap terlihat rapi.',
      material: 'Katun twill / campuran linen',
      stitching: 'Pinggang kuat, jahitan ganda, hem rapi',
      short: 'Potongan gombrong yang jatuh dan nyaman.'
    },
    {
      id: 'wanita-rok-celana', collection: 'wanita', category: 'Celana Kulot',
      name: 'Kulot Studio', price: 279000, badge: '',
      image: 'assets/images/women-kulot-studio.jpg',
      gallery: ['assets/images/women-kulot-studio.jpg','assets/images/women-kulot-tangga.jpg','assets/images/gallery-fabric.jpg'],
      colors: ['beige','sage','navy'], sizes: ['XS','S','M','L','XL','XXL'],
      description: 'Kulot longgar dengan lipatan rapi dan kain yang tidak kaku. Mudah dipadukan dengan kemeja atau kebaya.',
      material: 'Katun twill ringan',
      stitching: 'Ritsleting tersembunyi, lipatan rapi, hem stabil',
      short: 'Kulot longgar untuk gaya kontemporer.'
    },
    {
      id: 'wanita-dress-hijab', collection: 'wanita', category: 'Celana Kulot',
      name: 'Kulot Tangga', price: 349000, badge: 'Populer',
      image: 'assets/images/women-kulot-tangga.jpg',
      gallery: ['assets/images/women-kulot-tangga.jpg','assets/images/women-kulot-hitam.jpg','assets/images/gallery-workshop.jpg'],
      colors: ['grey','navy','cream'], sizes: ['XS','S','M','L','XL','XXL'],
      description: 'Kulot berpotongan lebar dengan siluet elegan dan jatuh kain yang mengalir. Pilihan praktis untuk tampilan sehari-hari.',
      material: 'Campuran katun premium',
      stitching: 'Jahitan samping rapi, pinggang kuat, finishing bersih',
      short: 'Siluet lebar yang elegan dan mudah dipadukan.'
    },
    {
      id: 'wanita-rok-putih', collection: 'wanita', category: 'Rok Cewek',
      name: 'Rok Plisket Putih', price: 259000, badge: 'Terlaris',
      image: 'assets/images/women-rok-putih.jpg',
      gallery: ['assets/images/women-rok-putih.jpg','assets/images/women-rok-pleated.jpg','assets/images/gallery-seam.jpg'],
      colors: ['white','navy','cream'], sizes: ['XS','S','M','L','XL','XXL'],
      description: 'Rok plisket putih dengan lipatan rapi dan jatuh kain yang ringan. Mudah dipadukan dengan blouse atau kemeja untuk tampilan yang rapi dan feminin.',
      material: 'Katun voile / poliester ringan',
      stitching: 'Lipatan plisket presisi, pinggang kuat, hem rapi',
      short: 'Lipatan rapi, ringan, dan mudah dipadukan.'
    },
    {
      id: 'wanita-rok-pleated', collection: 'wanita', category: 'Rok Cewek',
      name: 'Rok Lipat Taman', price: 239000, badge: '',
      image: 'assets/images/women-rok-pleated.jpg',
      gallery: ['assets/images/women-rok-pleated.jpg','assets/images/women-rok-putih.jpg','assets/images/gallery-fabric.jpg'],
      colors: ['cream','sage','beige'], sizes: ['XS','S','M','L','XL','XXL'],
      description: 'Rok lipat dengan motif lembut dan potongan midi yang anggun. Nyaman untuk jalan-jalan, brunch, atau acara santai.',
      material: 'Katun motif premium',
      stitching: 'Lipatan stabil, jahitan samping rapi, finishing bersih',
      short: 'Anggun dan nyaman untuk aktivitas harian.'
    },
    {
      id: 'wanita-rok-merah', collection: 'wanita', category: 'Rok Cewek',
      name: 'Rok Panjang Merah', price: 319000, badge: 'Baru',
      image: 'assets/images/women-rok-merah.jpg',
      gallery: ['assets/images/women-rok-merah.jpg','assets/images/women-rok-putih.jpg','assets/images/gallery-seam.jpg'],
      colors: ['maroon','rust','black'], sizes: ['XS','S','M','L','XL','XXL'],
      description: 'Rok panjang warna merah dengan siluet mengalir dan potongan yang memanjangkan tubuh. Pilihan berani yang tetap terasa elegan.',
      material: 'Katun rayon / satin ringan',
      stitching: 'Jahitan samping rapi, hem melingkar, finishing tangan',
      short: 'Siluet panjang yang berani dan elegan.'
    },
    {
      id: 'wanita-gamis-melayu-bunga', collection: 'wanita', category: 'Gamis Melayu',
      name: 'Gamis Melayu Bunga', price: 369000, badge: 'Paling Diminati',
      image: 'assets/images/women-gamis-melayu-bunga.jpg',
      gallery: ['assets/images/women-gamis-melayu-bunga.jpg','assets/images/women-gamis-melayu-taman.jpg','assets/images/gallery-seam.jpg'],
      colors: ['cream','pink','sage'], sizes: ['XS','S','M','L','XL','XXL'],
      description: 'Gamis dengan sentuhan baju kurung Melayu dan motif bunga yang lembut. Dipakai bersama hijab, menghadirkan tampilan tradisional yang tetap segar.',
      material: 'Katun batik / voile premium',
      stitching: 'Jahitan kurung rapi, detail list bordir, hem stabil',
      short: 'Sentuhan Melayu dengan motif bunga yang lembut.'
    },
    {
      id: 'wanita-gamis-melayu-taman', collection: 'wanita', category: 'Gamis Melayu',
      name: 'Gamis Melayu Taman', price: 299000, badge: 'Populer',
      image: 'assets/images/women-gamis-melayu-taman.jpg',
      gallery: ['assets/images/women-gamis-melayu-taman.jpg','assets/images/women-gamis-melayu-bunga.jpg','assets/images/gallery-fabric.jpg'],
      colors: ['emerald','cream','champagne'], sizes: ['XS','S','M','L','XL','XXL'],
      description: 'Gamis Melayu warna-warni dengan potongan longgar dan hijab serasi. Terinspirasi busana tradisional Malaysia yang ceria dan anggun.',
      material: 'Katun satin / brokat ringan',
      stitching: 'Plakat rapi, bordir tipis, finishing bersih',
      short: 'Ceria, anggun, dan khas Melayu.'
    },
    {
      id: 'wanita-gamis-melayu-burgundy', collection: 'wanita', category: 'Gamis Melayu',
      name: 'Gamis Melayu Burgundy', price: 429000, badge: 'Eksklusif',
      image: 'assets/images/women-gamis-melayu-burgundy.jpg',
      gallery: ['assets/images/women-gamis-melayu-burgundy.jpg','assets/images/women-gamis-melayu-bunga.jpg','assets/images/about-stitching.jpg'],
      colors: ['maroon','cream','navy'], sizes: ['XS','S','M','L','XL','XXL'],
      description: 'Gamis Melayu burgundy untuk acara spesial. Kombinasi hijab dan detail tradisional menghasilkan kesan elegan yang mendalam.',
      material: 'Satin premium / lapisan chiffon',
      stitching: 'Bordir eksklusif, jahitan ganda, finishing tangan',
      short: 'Elegan dan berkesan untuk momen spesial.'
    }
  ],

  seragam: [
    {
      id: 'seragam-sma-indonesia-1', collection: 'seragam', category: 'Seragam SMA Indonesia',
      name: 'Seragam SMA Indonesia', badge: 'Terlaris',
      image: 'assets/images/seragam-sma-indonesia-1.jpg',
      gallery: ['assets/images/seragam-sma-indonesia-1.jpg','assets/images/seragam-sma-indonesia-2.jpg','assets/images/gallery-seam.jpg'],
      colors: ['navy','white','grey'],
      description: 'Seragam SMA Indonesia dengan kemeja putih dan bawahan biru dongker yang rapi. Potongan nyaman untuk belajar dan kegiatan sekolah seharian.',
      material: 'Katun twill 180 GSM',
      stitching: 'Jahitan ganda, kerah presisi, kancing konsisten',
      short: 'Seragam SMA khas Indonesia yang rapi.'
    },
    {
      id: 'seragam-sma-indonesia-2', collection: 'seragam', category: 'Seragam SMA Indonesia',
      name: 'Seragam SMA Harian', badge: '',
      image: 'assets/images/seragam-sma-indonesia-2.jpg',
      gallery: ['assets/images/seragam-sma-indonesia-2.jpg','assets/images/seragam-sma-indonesia-1.jpg','assets/images/gallery-fabric.jpg'],
      colors: ['white','navy','black'],
      description: 'Set seragam SMA harian dengan warna serasi dan finishing bersih. Mudah dipadukan untuk kegiatan kelas maupun upacara.',
      material: 'Katun poplin / twill',
      stitching: 'Plakat rapi, jahitan bahu penguat, hem stabil',
      short: 'Praktis untuk kegiatan sekolah.'
    },
    {
      id: 'seragam-smp-indonesia-1', collection: 'seragam', category: 'Seragam SMP Indonesia',
      name: 'Seragam SMP Indonesia', badge: 'Populer',
      image: 'assets/images/seragam-smp-indonesia-1.jpg',
      gallery: ['assets/images/seragam-smp-indonesia-1.jpg','assets/images/seragam-smp-indonesia-2.jpg','assets/images/gallery-seam.jpg'],
      colors: ['navy','white','grey'],
      description: 'Seragam SMP Indonesia dengan potongan rapi dan bahan ringan. Nyaman dipakai untuk belajar di kelas maupun ekstrakurikuler.',
      material: 'Katun twill ringan',
      stitching: 'Jahitan samping ganda, kerah rapi, kancing kuat',
      short: 'Nyaman dan rapi untuk pelajar.'
    },
    {
      id: 'seragam-smp-indonesia-2', collection: 'seragam', category: 'Seragam SMP Indonesia',
      name: 'Seragam SMP Serasi', badge: '',
      image: 'assets/images/seragam-smp-indonesia-2.jpg',
      gallery: ['assets/images/seragam-smp-indonesia-2.jpg','assets/images/seragam-smp-indonesia-1.jpg','assets/images/gallery-fabric.jpg'],
      colors: ['white','navy','blue'],
      description: 'Seragam SMP dengan kombinasi atasan putih dan bawahan biru yang serasi. Desain sederhana sesuai seragam sekolah Indonesia.',
      material: 'Katun poplin',
      stitching: 'Lipatan rapi, pinggang kuat, hem stabil',
      short: 'Kombinasi putih dan biru yang serasi.'
    },
    {
      id: 'seragam-sd-indonesia-1', collection: 'seragam', category: 'Seragam SD Indonesia',
      name: 'Seragam SD Indonesia', badge: 'Favorit',
      image: 'assets/images/seragam-sd-indonesia-1.jpg',
      gallery: ['assets/images/seragam-sd-indonesia-1.jpg','assets/images/seragam-sd-indonesia-2.jpg','assets/images/gallery-seam.jpg'],
      colors: ['blue','white','navy'],
      description: 'Seragam SD Indonesia dengan warna cerah dan potongan yang mudah digerakkan. Bahan lembut dan nyaman untuk anak seharian.',
      material: 'Katun lembut 160 GSM',
      stitching: 'Jahitan lembut, kancing aman, hem rapi',
      short: 'Ceria dan nyaman untuk si kecil.'
    },
    {
      id: 'seragam-sd-indonesia-2', collection: 'seragam', category: 'Seragam SD Indonesia',
      name: 'Seragam SD Upacara', badge: '',
      image: 'assets/images/seragam-sd-indonesia-2.jpg',
      gallery: ['assets/images/seragam-sd-indonesia-2.jpg','assets/images/seragam-sd-indonesia-1.jpg','assets/images/gallery-fabric.jpg'],
      colors: ['white','navy','blue'],
      description: 'Seragam SD untuk upacara bendera dan momen sekolah. Warna serasi dengan detail jahitan yang rapi.',
      material: 'Katun twill / poplin',
      stitching: 'Kerah presisi, jahitan ganda, finishing bersih',
      short: 'Rapi untuk upacara sekolah.'
    },
    {
      id: 'guru-indonesia-1', collection: 'seragam', category: 'Baju Guru Indonesia',
      name: 'Baju Guru Wanita Indonesia', badge: 'Terlaris',
      image: 'assets/images/guru-indonesia-1.jpg',
      gallery: ['assets/images/guru-indonesia-1.jpg','assets/images/guru-indonesia-2.jpg','assets/images/gallery-seam.jpg'],
      colors: ['white','black','beige'],
      description: 'Busana guru wanita dengan potongan formal dan warna kalem. Nyaman dipakai saat mengajar di kelas maupun rapat sekolah.',
      material: 'Katun poplin / campuran wol',
      stitching: 'Jahitan ganda, kerah terstruktur, finishing presisi',
      short: 'Formal dan nyaman untuk mengajar.'
    },
    {
      id: 'guru-indonesia-2', collection: 'seragam', category: 'Baju Guru Indonesia',
      name: 'Baju Guru Pria Indonesia', badge: '',
      image: 'assets/images/guru-indonesia-2.jpg',
      gallery: ['assets/images/guru-indonesia-2.jpg','assets/images/guru-indonesia-1.jpg','assets/images/gallery-fabric.jpg'],
      colors: ['white','navy','black'],
      description: 'Baju guru pria dengan siluet rapi dan warna formal. Cocok untuk kegiatan belajar mengajar dan acara sekolah.',
      material: 'Katun twill / campuran poliester',
      stitching: 'Bahu terstruktur, jahitan bersih, kancing konsisten',
      short: 'Rapi dan berwibawa di kelas.'
    },
    {
      id: 'pns-indonesia-wanita', collection: 'seragam', category: 'Baju PNS Indonesia',
      name: 'Baju PNS Wanita', badge: 'Populer',
      image: 'assets/images/pns-indonesia-wanita.jpg',
      gallery: ['assets/images/pns-indonesia-wanita.jpg','assets/images/pns-indonesia-pria.jpg','assets/images/gallery-seam.jpg'],
      colors: ['navy','white','cream'],
      description: 'Seragam PNS wanita dengan blazer dan kemeja rapi. Memberikan penampilan profesional, sopan, dan nyaman untuk bekerja.',
      material: 'Katun poplin / campuran wol',
      stitching: 'Jahitan ganda, kerah presisi, finishing setrika',
      short: 'Profesional dan sopan untuk dinas.'
    },
    {
      id: 'pns-indonesia-pria', collection: 'seragam', category: 'Baju PNS Indonesia',
      name: 'Baju PNS Pria', badge: '',
      image: 'assets/images/pns-indonesia-pria.jpg',
      gallery: ['assets/images/pns-indonesia-pria.jpg','assets/images/pns-indonesia-wanita.jpg','assets/images/gallery-fabric.jpg'],
      colors: ['white','navy','black'],
      description: 'Baju PNS pria dengan kemeja formal dan potongan rapi. Sesuai untuk aktivitas kantor dan pelayanan masyarakat.',
      material: 'Katun poplin premium',
      stitching: 'Plakat rapi, jahitan ganda, kancing konsisten',
      short: 'Formal dan rapi untuk dinas.'
    },
    {
      id: 'pegawai-indonesia-wanita', collection: 'seragam', category: 'Baju Pegawai Indonesia',
      name: 'Baju Pegawai Wanita', badge: 'Terlaris',
      image: 'assets/images/pegawai-indonesia-wanita.jpg',
      gallery: ['assets/images/pegawai-indonesia-wanita.jpg','assets/images/pegawai-pria.jpg','assets/images/gallery-seam.jpg'],
      colors: ['beige','white','navy'],
      description: 'Seragam pegawai wanita dengan blazer warna kalem dan potongan modern. Nyaman dipakai seharian di kantor.',
      material: 'Campuran katun / poliester',
      stitching: 'Jahitan ganda, bahu presisi, finishing bersih',
      short: 'Elegan dan nyaman di kantor.'
    },
    {
      id: 'pegawai-pria', collection: 'seragam', category: 'Baju Pegawai Indonesia',
      name: 'Baju Pegawai Pria', badge: '',
      image: 'assets/images/pegawai-pria.jpg',
      gallery: ['assets/images/pegawai-pria.jpg','assets/images/pegawai-indonesia-wanita.jpg','assets/images/gallery-fabric.jpg'],
      colors: ['navy','black','white'],
      description: 'Seragam pegawai pria dengan setelan rapi dan dasi serasi. Cocok untuk aktivitas kantor dan acara resmi.',
      material: 'Campuran wol / katun twill',
      stitching: 'Jahitan ganda, kerah presisi, hem stabil',
      short: 'Rapi untuk kerja dan acara resmi.'
    },
    {
      id: 'baju-muslim-wanita', collection: 'seragam', category: 'Baju Muslim',
      name: 'Baju Muslim Wanita', badge: 'Eksklusif',
      image: 'assets/images/women-gamis-cream.jpg',
      gallery: ['assets/images/women-gamis-cream.jpg','assets/images/women-gamis-abu.jpg','assets/images/gallery-seam.jpg'],
      colors: ['cream','beige','pink'],
      description: 'Baju muslim wanita dengan gamis longgar dan hijab serasi. Potongan sopan, ringan, dan nyaman untuk keseharian maupun acara.',
      material: 'Katun rayon ringan',
      stitching: 'Jahitan samping rapi, hem melingkar, finishing bersih',
      short: 'Sopan, ringan, dan anggun.'
    },
    {
      id: 'baju-muslim-pria', collection: 'seragam', category: 'Baju Muslim',
      name: 'Baju Muslim Pria', badge: '',
      image: 'assets/images/men-jubah-putih.jpg',
      gallery: ['assets/images/men-jubah-putih.jpg','assets/images/men-jubah-premium.jpg','assets/images/gallery-fabric.jpg'],
      colors: ['white','cream','sage'],
      description: 'Baju muslim pria dengan jubah longgar dan potongan rapi. Nyaman dipakai untuk ibadah maupun acara keagamaan.',
      material: 'Campuran katun / linen ringan',
      stitching: 'Jahitan samping rapi, hem stabil, finishing bersih',
      short: 'Rapi dan nyaman untuk ibadah.'
    }
  ],

  family: [
    {
      id: 'melayu-couple', collection: 'melayu', category: 'Keluarga Melayu',
      name: 'Keluarga Harmoni Melayu', price: 385000, pricePackage: 1450000, packageLabel: '2 potong (Keluarga)', badge: 'Paling Diminati',
      image: 'assets/images/melayu-family-couple.jpg',
      gallery: ['assets/images/melayu-family-couple.jpg','assets/images/melayu-couple.jpg','assets/images/gallery-seam.jpg'],
      colors: ['sage','maroon','navy','champagne','cream'],
      sizes: { 'Ayah': ['S','M','L','XL','XXL'], 'Ibu': ['XS','S','M','L','XL','XXL'] },
      description: 'Baju Melayu pria dan baju kurung wanita dengan warna serta motif senada. Dirancang agar keluarga tampil serasi di setiap momen spesial.',
      material: 'Campuran songket dan satin dengan lapisan premium',
      stitching: 'Bordir tangan, jahitan eksklusif, finishing presisi',
      includes: ['Baju Melayu pria','Baju Kurung wanita','Warna senada','Opsional samping dan songkok'],
      note: 'Foto menampilkan keluarga lengkap mengenakan busana Melayu.'
    },
    {
      id: 'melayu-family-set', collection: 'melayu', category: 'Set Keluarga Melayu',
      name: 'Keluarga Serasi Lengkap', price: 350000, pricePackage: 1890000, packageLabel: '4 potong (Keluarga)', badge: 'Favorit Keluarga',
      image: 'assets/images/melayu-family-set.jpg',
      gallery: ['assets/images/melayu-family-set.jpg','assets/images/melayu-family-set.jpg','assets/images/melayu-family-set.jpg'],
      colors: ['sage','maroon','navy','champagne','pink','cream','emerald'],
      sizes: { 'Ayah': ['S','M','L','XL','XXL'], 'Ibu': ['XS','S','M','L','XL','XXL'], 'Anak Laki-laki': ['2T','4T','6T','8T','10T','12T'], 'Anak Perempuan': ['2T','4T','6T','8T','10T','12T'] },
      description: 'Satu paket lengkap untuk ayah, ibu, anak laki-laki, dan anak perempuan. Warna senada dengan detail bordir yang menyatu.',
      material: 'Songket katun premium dan satin',
      stitching: 'Jahitan keluarga serasi, bordir terkoordinasi, finishing per anggota',
      includes: ['Baju Melayu ayah','Baju Kurung ibu','Baju Melayu anak','Baju Kurung anak'],
      note: 'Foto menampilkan keluarga lengkap dengan busana Melayu penuh.'
    },
    {
      id: 'melayu-modern', collection: 'melayu', category: 'Melayu Modern',
      name: 'Melayu Modern Minimalis', price: 410000, pricePackage: 2150000, packageLabel: '4 potong (Keluarga)', badge: 'Baru',
      image: 'assets/images/melayu-modern.jpg',
      gallery: ['assets/images/melayu-modern.jpg','assets/images/melayu-lady.jpg','assets/images/melayu-couple.jpg'],
      colors: ['cream','sage','champagne','emerald','navy'],
      sizes: { 'Ayah': ['S','M','L','XL','XXL'], 'Ibu': ['XS','S','M','L','XL','XXL'], 'Anak Laki-laki': ['2T','4T','6T','8T','10T','12T'], 'Anak Perempuan': ['2T','4T','6T','8T','10T','12T'] },
      description: 'Model Melayu modern dengan potongan minimalis dan kombinasi warna elegan. Detail bordir dan motif Melayu tetap dijaga.',
      material: 'Campuran linen songket modern',
      stitching: 'Finishing bersih, bordir tipis, motif Melayu kontemporer',
      includes: ['Potongan minimalis','Kombinasi warna elegan','Detail bordir','Motif Melayu modern'],
      note: 'Foto menampilkan keluarga dalam balutan busana Melayu modern lengkap.'
    },
    {
      id: 'melayu-premium', collection: 'melayu', category: 'Melayu Eksklusif',
      name: 'Melayu Premium Eksklusif', price: 560000, pricePackage: 2950000, packageLabel: '4 potong (Keluarga)', badge: 'Eksklusif',
      image: 'assets/images/melayu-premium.jpg',
      gallery: ['assets/images/melayu-premium.jpg','assets/images/melayu-tambahan-01.jpg','assets/images/melayu-tambahan-02.jpg','assets/images/about-stitching.jpg'],
      colors: ['champagne','emerald','navy','maroon','cream'],
      sizes: { 'Ayah': ['S','M','L','XL','XXL'], 'Ibu': ['XS','S','M','L','XL','XXL'], 'Anak Laki-laki': ['2T','4T','6T','8T','10T','12T'], 'Anak Perempuan': ['2T','4T','6T','8T','10T','12T'] },
      description: 'Koleksi tertinggi dengan kain berkualitas, detail jahitan eksklusif, dan desain sesuai permintaan keluarga.',
      material: 'Songket tenun asli / satin impor premium',
      stitching: 'Finishing tangan, bordir premium, jahitan eksklusif',
      includes: ['Kain berkualitas tinggi','Detail eksklusif','Desain sesuai permintaan','Prioritas produksi'],
      note: 'Foto menampilkan busana Melayu lengkap dengan detail premium.'
    }
  ],

  gallery: [
    { image:'assets/images/melayu-family-set.jpg', title:'Set Keluarga Melayu', type:'melayu' },
    { image:'assets/images/men-kemeja-cream.jpg', title:'Fashion Pria — Kemeja', type:'pria' },
    { image:'assets/images/women-gamis-cream.jpg', title:'Fashion Wanita — Gamis', type:'wanita' },
    { image:'assets/images/gallery-sewing.jpg', title:'Proses Menjahit', type:'proses' },
    { image:'assets/images/melayu-family-couple.jpg', title:'Keluarga Melayu', type:'melayu' },
    { image:'assets/images/gallery-seam.jpg', title:'Detail Hasil Jahitan', type:'detail' },
    { image:'assets/images/men-jubah-putih.jpg', title:'Jubah Pria', type:'pria' },
    { image:'assets/images/men-celana-bahan-01.jpg', title:'Celana Bahan Khaki', type:'pria' },
    { image:'assets/images/men-celana-bahan-02.jpg', title:'Celana Bahan Abu', type:'pria' },
    { image:'assets/images/men-celana-bahan-03.jpg', title:'Celana Bahan Coklat', type:'pria' },
    { image:'assets/images/men-celana-bahan-04.jpg', title:'Celana Bahan Olive', type:'pria' },
    { image:'assets/images/men-celana-bahan-05.jpg', title:'Celana Bahan Hitam', type:'pria' },
    { image:'assets/images/men-celana-bahan-06.jpg', title:'Celana Bahan Grafit', type:'pria' },
    { image:'assets/images/men-celana-bahan-07.jpg', title:'Celana Bahan Krem', type:'pria' },
    { image:'assets/images/women-kebaya-jawa.jpg', title:'Kebaya Jawa', type:'wanita' },
    { image:'assets/images/melayu-premium.jpg', title:'Melayu Premium', type:'melayu' },
    { image:'assets/images/melayu-tambahan-01.jpg', title:'Busana Melayu Eksklusif', type:'melayu' },
    { image:'assets/images/melayu-tambahan-02.jpg', title:'Detail Busana Melayu', type:'melayu' },
    { image:'assets/images/gallery-workshop.jpg', title:'Proses Produksi', type:'proses' },
    { image:'assets/images/women-kulot-hitam.jpg', title:'Kulot Hitam', type:'wanita' },
    { image:'assets/images/women-rok-putih.jpg', title:'Rok Cewek Plisket', type:'wanita' },
    { image:'assets/images/women-gamis-melayu-bunga.jpg', title:'Gamis Melayu Bunga', type:'wanita' },
    { image:'assets/images/seragam-sma-indonesia-1.jpg', title:'Seragam SMA Indonesia', type:'seragam' },
    { image:'assets/images/pns-indonesia-wanita.jpg', title:'Baju PNS Indonesia', type:'seragam' },
    { image:'assets/images/women-gamis-cream.jpg', title:'Baju Muslim', type:'seragam' },
    { image:'assets/images/gallery-fabric.jpg', title:'Pilihan Kain', type:'detail' }
  ],

  allProducts(){ return [...this.products, ...this.seragam, ...this.family]; },
  find(id){ return this.allProducts().find(p => p.id === id); },
  formatPrice(n){ return 'Rp ' + n.toLocaleString('id-ID'); },
  waLink(message){
    return 'https://wa.me/' + this.whatsapp + '?text=' + encodeURIComponent(message);
  }
};
