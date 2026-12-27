const inventory = [
  {
    name: 'Йеменский хамелеон', category: 'Ящерицы',
    description: 'Кто первым заметит хвост среди веток? Хамелеон умеет сворачивать его в спираль.',
  },
  {
    name: 'Бурый капуцин', category: 'Приматы',
    description: 'Видите два хохолка на голове? Похоже, кто-то забыл причесаться.',
  },
  {
    name: 'Енот-полоскун', category: 'Млекопитающие',
    description: 'У енота на передней лапке пять пальцев. Попробуйте разглядеть, как ловко он ими двигает.',
  },
  {
    name: 'Обыкновенная игрунка', category: 'Приматы',
    description: 'Что за белые кисточки по бокам головы? За них игрунку ещё называют белоухой мармозеткой.',
  },
  {
    name: 'Смарагдовый полоз', category: 'Змеи',
    description: 'Смарагд — старинное название изумруда. Догадаетесь, какого цвета этот полоз?',
  },
  {
    name: 'Королевская змея', category: 'Змеи',
    description: 'У королевских змей бывают разные узоры. На что похожи полоски у этой?',
  },
  {
    name: 'Тигровый питон', category: 'Змеи',
    description: 'У одного вида столько разных окрасов! Какой вам интереснее — светлый, альбинос или «грин»?',
  },
  {
    name: 'Удав', category: 'Змеи',
    description: 'Каким вы представляете удава? У удавов бывают и совсем светлые окрасы, например у альбиносов.',
  },
  {
    name: 'Бородатая агама', category: 'Ящерицы',
    description: 'Посмотрите под подбородок. Колючую «бороду» агама умеет раздувать.',
  },
  {
    name: 'Шлемоносный василиск', category: 'Ящерицы',
    description: 'Где у василиска шлем? Ищите гребень на затылке.',
  },
  {
    name: 'Королевский питон', category: 'Змеи',
    description: 'Если испугается, может свернуться в плотный шар и спрятать голову в середину.',
  },
  {
    name: 'Сетчатый питон', category: 'Змеи',
    description: 'Попробуйте проследить за узором от головы до хвоста. Видите, как линии складываются в сетку?',
  },
  {
    name: 'Варан Аргуса', category: 'Ящерицы',
    description: 'Сколько светлых пятнышек на спине удастся насчитать за десять секунд?',
  },
  {
    name: 'Зелёный питон', category: 'Змеи',
    description: 'На ветке этот питон свешивает кольца тела по обе стороны. А голову кладёт сверху.',
  },
  {
    name: 'Водяная агама', category: 'Ящерицы',
    description: 'Хвост у этой ящерицы длиннее туловища. В воде он помогает ей плыть.',
  },
  {
    name: 'Маисовый полоз', category: 'Змеи',
    description: 'У многих маисовых полозов на животе узор в клетку. Чем не шахматная доска?',
  },
  {
    name: 'Нильский крокодил', category: 'Крокодилы',
    description: 'Глаза и ноздри у крокодила сверху. Вот как он видит и дышит, почти целиком скрывшись под водой.',
  },
  {
    name: 'Геррозавр', category: 'Ящерицы',
    description: 'Присмотритесь к спине. Ровные ряды чешуек напоминают маленькие плитки.',
  },
  {
    name: 'Парусная агама', category: 'Ящерицы',
    description: 'Поищите «парус» у основания хвоста. У взрослых самцов он особенно заметен.',
  },
  {
    name: 'Колючехвостая игуана', category: 'Ящерицы',
    description: 'Взгляните на хвост. Колючие чешуйки на нём растут кольцами.',
  },
  {
    name: 'Обыкновенная игуана', category: 'Ящерицы',
    description: 'От затылка вдоль спины тянется гребень. Где зубцы самые длинные?',
  },
  {
    name: 'Анаконда', category: 'Змеи',
    description: 'Анаконда отлично плавает. Заметили, как высоко на голове у неё расположены глаза?',
  },
  {
    name: 'Жабовидная квакша', category: 'Земноводные',
    description: 'Обратите внимание на кончики пальцев. Широкие подушечки помогают квакше держаться на ветках.',
  },
  {
    name: 'Синеязыкий сцинк', category: 'Ящерицы',
    description: 'Успеете заметить синий язык? Сцинк показывает его, когда хочет отпугнуть противника.',
  },
  {
    name: 'Среднеазиатская черепаха', category: 'Черепахи',
    description: 'Посчитайте коготки на передней лапке. У этой черепахи их четыре.',
  },
  {
    name: 'Анолис-рыцарь', category: 'Ящерицы',
    description: 'Под горлом у анолиса есть складка кожи. Он умеет расправлять её словно маленький флажок.',
  },
  {
    name: 'Геккон-бананоед', category: 'Ящерицы',
    description: 'Видите «ресницы» над глазами? Это выросты кожи.',
  },
  {
    name: 'Капский варан', category: 'Ящерицы',
    description: 'Зачем варан то и дело высовывает язык? Так он собирает запахи.',
  },
  {
    name: 'Эублефар', category: 'Ящерицы',
    description: 'Попробуйте поймать момент, когда он моргнёт. У многих других гекконов подвижных век нет.',
  },
  {
    name: 'Тонкохвостый полоз', category: 'Змеи',
    description: 'Сравните рисунок посередине спины и у хвоста. Где узор начинает меняться?',
  },
  {
    name: 'Обыкновенный крылан', category: 'Рукокрылые',
    description: 'Присмотритесь к крылу. Под тонкой перепонкой можно разглядеть длинные пальцы.',
  },
  {
    name: 'Летучая лисица', category: 'Рукокрылые',
    description: 'На кого похожа её мордочка? Своё название эта родственница летучих мышей получила за сходство с лисой.',
  },
  {
    name: 'Сахарный поссум', category: 'Млекопитающие',
    description: 'Между передними и задними лапками есть перепонка. Она помогает планировать с дерева на дерево.',
  },
  {
    name: 'Красноухий тамарин', category: 'Приматы',
    description: 'Сначала найдите ушки среди пушистой шерсти. Какого цвета шерсть вокруг них?',
  },
  {
    name: 'Эдипов тамарин', category: 'Приматы',
    description: 'У этого тамарина пышная белая причёска. Посмотрите, как длинные пряди спускаются на плечи.',
  },
  {
    name: 'Ара', category: 'Птицы',
    description: 'При лазании по веткам ара помогает себе клювом. Получается почти третья лапа!',
  },
  {
    name: 'Какаду', category: 'Птицы',
    description: 'Хохолок у какаду умеет подниматься и складываться. Похож на маленький веер, правда?',
  },
]

// Only assigned exhibition media appear in the slider. Numbering follows
// the supplied files (the photo and video numbered 11 are different animals).
const gallery = [
  { species: 'Йеменский хамелеон', photo: '2', crop: '50% 30%' },
  { species: 'Обыкновенная игрунка', photo: 'frame11', video: 11, crop: '50% 13%' },
  { species: 'Зелёный питон', photo: '5' },
  { species: 'Ара', photo: 'frame10', video: 10 },
  { species: 'Удав', photo: '9', crop: '0% 50%' },
  { species: 'Нильский крокодил', label: 'Крокодил', photo: '4', video: 14, crop: '36% 50%' },
  { species: 'Летучая лисица', photo: '7', extraPhoto: '3', video: 18 },
  { species: 'Бурый капуцин', photo: 'frame15', video: 15, crop: '50% 24%' },
  { species: 'Какаду', photo: 'frame16', video: 16 },
  { species: 'Енот-полоскун', photo: 'frame17', video: 17 },
  { species: 'Обыкновенная игуана', photo: 'iguana' },
  { species: 'Геккон-бананоед', photo: 'frame20', video: 20, crop: '50% 44%' },
]

const still = id => 'assets/gallery/' + id + '.webp'
const movie = id => 'assets/figma/animal' + id + '.mp4'
export const animals = gallery.map(({ species, label, photo, extraPhoto, video, crop }) => {
  const entry = inventory.find(item => item.name === species)
  return {
    ...entry, name: label || entry.name, crop,
    photo: still(photo),
    extraPhoto: extraPhoto && still(extraPhoto),
    video: video && movie(video),
    videoPoster: video && still('frame' + video),
    galleryPath: photo.startsWith('frame') ? movie(video) : still(photo),
  }
})

// Posters are not separate photographs. Photo 8 is byte-identical to 5.
export const media = animals.flatMap(({ name, photo, extraPhoto, video, videoPoster, galleryPath }) => {
  const items = []
  if (galleryPath === photo) items.push({ name, path: photo })
  if (extraPhoto) items.push({ name, path: extraPhoto })
  if (video) items.push({ name, path: video, poster: videoPoster })
  return items
})
// The remaining files have no confirmed species match in the inventory.
media.push(
  { name: 'Змея', path: still(1) },
  { name: 'Ящерица', path: still(11) },
  { name: 'Ящерица', path: movie(13), poster: still('frame13') },
  { name: 'Тукан', path: still(6) },
  { name: 'Видеоподборка', path: movie(12), poster: still('frame12') },
  { name: 'Животные выставки', path: movie(19), poster: still('frame19') },
)
