// Canonical menu — the SINGLE source of truth for dishes, prices, and option groups.
// Imported by BOTH sides:
//   - storefront: src/data/menu.js re-exports this file (Vite bundles it)
//   - create-checkout Edge Function: server-side pricing (client prices are never trusted)
// Keep this a plain data+pure-function ES module (no imports) so Vite and Deno both load it.
//
// Dish:         { id, price, image, nameEn, nameZh, descEn, descZh, optionGroups? }
// Option group: { id, nameEn, nameZh, type: 'single' | 'multi', required?, default?, choices }
//   - single: `default` is a choice id; required singles therefore always resolve
//   - multi:  `default` is an array of choice ids; `required` means "pick at least one"
// Choice:       { id, nameEn, nameZh, delta? }   delta = price adjustment in dollars
//
// Prices are the 直营 (direct/website) prices from the Drive 菜品定价 sheet.
// 图片: 4 张江西/台牛为旧图,其余暂用占位 —— 12 张新产品图待上传后统一切换(见 IMAGES-TODO)。
// Option sets (辣度/面型/忌口/加料) mirror the Drive 菜品定价 sheet columns
// 「Modifier Group 1-4」 — that sheet is the single source of truth; see MODIFIERS below.

const menu = [
  {
    id: 1,
    category: 'noodle',
    price: 16.99,
    image: '/images/Golden%20Curry%20Beef%20Noodle.png',
    nameEn: 'Golden Curry Beef Noodle',
    nameZh: '天津黄汤牛肉拉面',
    shortZh: '黄汤拉面',
    shortEn: 'Curry Beef Noodle',
    descEn: 'Hand-pulled noodles in golden curry-spiced beef bone broth with tender brisket, scallion, cilantro and a fried egg.',
    descZh: '天津卫黄汤拉面，咖喱味慢熬的牛骨浓汤，配软烂牛腩、葱和香菜与煎蛋。',
  },
  {
    id: 2,
    category: 'noodle',
    price: 16.99,
    image: '/images/Taiwanese%20Beef%20Noodle.png',
    nameEn: 'Taiwanese Beef Noodle',
    nameZh: '台式牛肉面',
    shortZh: '台式牛肉面',
    shortEn: 'TW Beef Noodle',
    descEn: 'Slow-braised beef brisket in a tomato, apple and spice broth built on beef tallow, with fresh noodles, a fried egg, scallion and cilantro.',
    descZh: '台式慢炖牛腩面，牛油炒香、番茄苹果与八角桂皮吊出的醇厚汤头，配新鲜面条与煎蛋，撒葱和香菜。',
  },
  {
    id: 3,
    category: 'ricenoodle',
    price: 16.99,
    image: '/images/Authentic%20Jiangxi%20Fried%20Rice%20Noodle.png',
    nameEn: 'Authentic Jiangxi Fried Rice Noodle',
    nameZh: '招牌江西炒粉',
    shortZh: '炒粉',
    shortEn: 'Fried Rice Noodle',
    descEn: 'Wok-tossed Jiangxi rice noodles with egg, pork, cabbage, baby bok choy and crisp pickled greens — smoky, savory street-food style.',
    descZh: '江西街头味的大火猛炒米粉，配鸡蛋、猪肉丝、包菜、小油菜与爽口小咸菜，锅气十足、咸香够味。',
  },
  {
    id: 4,
    category: 'ricenoodle',
    price: 12.99,
    image: '/images/Jiangxi%20Garden%20Mushroom%20Rice%20Noodle%20Soup.png',
    nameEn: 'Jiangxi Pork Bone & Mushroom Rice Noodle Soup',
    nameZh: '江西三鲜脊骨泡粉',
    shortZh: '三鲜脊骨泡粉',
    shortEn: 'Pork Bone & Mushroom',
    descEn: 'Silky rice noodles and a slow-braised pork spine bone in slow-simmered pork bone broth, with soybeans, wood ear, shiitake and crisp pickled greens, finished with scallion and cilantro. Clean and comforting.',
    descZh: '猪骨清汤慢煨的招牌泡粉，配黄豆、木耳、香菇三鲜，撒葱和香菜，另配爽口小咸菜，以及原汤猪脊骨。汤清味鲜，不辣不腻。',
  },
  {
    id: 5,
    category: 'ricenoodle',
    price: 16.99,
    image: '/images/Jiangxi%20Spicy%20Beef%20Rice%20Noodle%20Soup.png',
    nameEn: 'Jiangxi Spicy Beef Rice Noodle Soup',
    nameZh: '江西香辣牛肉泡粉',
    shortZh: '香辣泡粉',
    shortEn: 'Spicy Beef',
    descEn: 'Rice noodles in clear pork bone broth, topped with chili-simmered beef in fragrant red oil, with soybeans, scallion, cilantro and crisp pickled greens.',
    descZh: '猪骨清汤打底，铺上小火慢煨的红油香辣牛肉块，配黄豆、葱、香菜与爽口小咸菜，鲜辣入味，江西招牌。',
  },
  {
    id: 27,
    category: 'ricenoodle',
    price: 16.99,
    image: '/images/jiangxi-fried-rice-cakes.png',
    nameEn: 'Authentic Jiangxi Fried Rice Cakes',
    nameZh: '招牌江西炒年糕',
    shortZh: '炒年糕',
    shortEn: 'Fried Rice Cakes',
    descEn: 'Chewy sliced rice cakes wok-tossed with egg, pork, cabbage, baby bok choy and crisp pickled greens — smoky, savory street-food style.',
    descZh: '江西街头味的大火猛炒年糕，软糯弹牙的年糕片，配鸡蛋、猪肉丝、包菜、小油菜与爽口小咸菜，锅气十足、咸香够味。',
  },
  {
    id: 28,
    category: 'ricenoodle',
    price: 16.99,
    image: '/images/jiangxi-spicy-beef-tripe-rice-noodle.png',
    nameEn: 'Jiangxi Spicy Beef Tripe Rice Noodle Soup',
    nameZh: '江西香辣牛杂泡粉',
    shortZh: '香辣牛杂泡粉',
    shortEn: 'Spicy Beef Tripe',
    descEn: 'Rice noodles in clear pork bone broth with chili-braised beef tripe and shank in red oil, with soybeans, scallion, cilantro and crisp pickled greens.',
    descZh: '猪骨清汤打底，铺上红油慢煨的牛肚与牛腱，配黄豆、葱、香菜与爽口小咸菜，鲜辣够味，越嚼越香。',
  },
  {
    id: 29,
    category: 'ricenoodle',
    price: 16.99,
    image: '/images/jiangxi-spicy-beef-and-tripe-rice-noodle.png',
    nameEn: 'Jiangxi Spicy Beef & Tripe Combo Rice Noodle Soup',
    nameZh: '江西香辣牛肉牛杂双拼泡粉',
    shortZh: '牛肉牛杂双拼',
    shortEn: 'Beef & Tripe Combo',
    descEn: 'Rice noodles in pork bone broth with chili-braised brisket, tripe and shank in red oil, with soybeans, scallion, cilantro and crisp pickled greens.',
    descZh: '猪骨清汤打底，牛腩、牛肚、牛腱三样一次吃齐，红油慢煨，配黄豆、葱、香菜与爽口小咸菜，鲜辣够味。',
  },
  // 台北夜市卤肉饭(id 6)2026-10 从网站下架 —— 只是不在网上卖,
  // Drive 的菜品定价表和外卖平台菜单不动。要恢复的话连同 202 套餐、
  // ADDONS.braisedPork 和 MODIFIERS[6] 一起放回来,id 6 别给别的菜用。

  // ── 小菜 Sides (single-order) ──
  {
    id: 7,
    category: 'side',
    price: 2.5,
    image: '/images/Scallion%20Oil%20Fried%20Egg.png',
    nameEn: 'Scallion Oil Fried Egg',
    nameZh: '葱油煎蛋',
    descEn: 'Crispy-edged fried egg finished with fragrant scallion oil. Great on any noodle or rice bowl.',
    descZh: '现煎葱油煎蛋，边缘焦香、蛋心饱满，配面配饭都好吃。',
  },
  {
    id: 23,
    category: 'side',
    price: 2.5,
    image: '/images/flatbread2.png',
    nameEn: 'Sesame Paste Flatbread',
    nameZh: '麻酱烧饼',
    descEn: 'Charcoal-style baked flatbread layered with sesame paste and crusted in toasted sesame — crisp outside, soft and layered inside.',
    descZh: '现烤麻酱烧饼，层层刷满芝麻酱，表面一层白芝麻烤到焦香，外脆内软，配汤配面都合适。',
  },
  {
    id: 8,
    category: 'side',
    price: 2,
    image: '/images/Tea%20Egg.png',
    nameEn: 'Tea Egg',
    nameZh: '茶叶蛋',
    descEn: 'Tea egg steeped in black tea, star anise and cinnamon.',
    descZh: '红茶与八角桂皮慢卤、过夜浸味的茶叶蛋，整颗带壳，剥开满是纹路清香。',
  },

  {
    id: 25,
    category: 'side',
    price: 11.99,
    image: '/images/Butter-Roasted%20Corn%20Ribs%20%E7%84%A6%E9%A6%99%E9%BB%84%E6%B2%B9%E7%8E%89%E7%B1%B3%E6%8E%92.png',
    nameEn: 'Butter-Roasted Corn Ribs',
    nameZh: '焦香黄油玉米排',
    descEn: 'Sweet corn cut into ribs, roasted till the edges char and caramelize, then brushed with butter and herbs.',
    descZh: '甜玉米竖切成条，高温烤到边缘焦糖化、微微卷起，刷上化开的黄油再撒一把香草，好拿好啃，外焦里爆汁。',
  },
  {
    id: 26,
    category: 'side',
    price: 11.99,
    image: '/images/Spicy%20Butter%20Corn%20Ribs%20%E9%A6%99%E8%BE%A3%E9%BB%84%E6%B2%B9%E7%8E%89%E7%B1%B3%E6%8E%92.png',
    nameEn: 'Spicy Butter Corn Ribs',
    nameZh: '香辣黄油玉米排',
    descEn: 'Sweet corn ribs roasted till the edges char, brushed with butter and finished with a dusting of ground chili.',
    descZh: '甜玉米竖切成条，烤到边缘焦糖化微微卷起，刷上化开的黄油，再撒一层辣椒面。奶香打底，辣得香而不冲。',
  },

  {
    id: 34,
    category: 'side',
    price: 13.99,
    image: '/images/soy-braised-beef.png',
    nameEn: 'Chili Garlic Soy-Braised Beef',
    nameZh: '酱牛肉',
    descEn: 'Beef slow-braised in soy and spices, sliced thick and finished with chili oil, garlic and scallion.',
    descZh: '酱香慢卤的牛肉切厚片，浇一勺蒜香红油，撒青椒葱段，咸香带劲，越嚼越有味。',
  },
  {
    id: 35,
    category: 'side',
    price: 8.99,
    image: '/images/popcorn-chicken.png',
    nameEn: 'Popcorn Chicken',
    nameZh: '盐酥鸡',
    descEn: 'Taiwanese-style fried chicken bites, crisp outside and juicy inside. Fried in shared oil.',
    descZh: '台式盐酥鸡，腌入味后裹粉现炸，外壳酥脆、里头多汁。与其它油炸食品共用油锅。',
  },
  {
    id: 36,
    category: 'side',
    price: 6.99,
    image: '/images/beef-potstickers.png',
    nameEn: 'Crispy Lace Beef Potstickers (6 pcs)',
    nameZh: '冰花牛肉煎饺（6只）',
    descEn: 'Juicy beef dumplings pan-fried on a golden lace crust — crisp on the bottom, tender on top. Six per order.',
    descZh: '金黄冰花脆底，饺皮软弹，牛肉馅汁水足，外脆里嫩最过瘾。一份六只。',
  },

  // ── 饮料 Drinks (single-order) ──
  {
    id: 9,
    category: 'drink',
    price: 2.5,
    image: '/images/Coke.png',
    nameEn: 'Coke',
    nameZh: '可乐',
    descEn: 'Canned Coca-Cola.',
    descZh: '罐装可乐。',
  },
  {
    id: 10,
    category: 'drink',
    price: 2.5,
    image: '/images/Diet%20Coke.png',
    nameEn: 'Diet Coke',
    nameZh: 'Diet可乐',
    descEn: 'Canned Diet Coke.',
    descZh: '罐装健怡可乐。',
  },
  {
    id: 11,
    category: 'drink',
    price: 2.5,
    image: '/images/Sprite.png',
    nameEn: 'Sprite',
    nameZh: '雪碧',
    descEn: 'Canned Sprite.',
    descZh: '罐装雪碧。',
  },
  {
    id: 20,
    category: 'drink',
    price: 2,
    image: '/images/Bottled%20Water.png',
    nameEn: 'Bottled Water',
    nameZh: '矿泉水',
    descEn: 'Bottled water.',
    descZh: '瓶装水。',
  },

  {
    id: 37,
    category: 'drink',
    price: 3.5,
    image: '/images/walovi-herbal-tea.png',
    nameEn: 'Walovi Herbal Tea',
    nameZh: '王老吉',
    descEn: 'Canned Walovi herbal tea — lightly sweet, served chilled.',
    descZh: '罐装王老吉凉茶，清甜微苦，冰镇更解腻。',
  },

  // ── 汤 Soups ──
  {
    id: 21,
    category: 'soup',
    price: 23.99,
    image: '/images/Tianjin%20Lamb%20Offal%20Soup%20w_%20Chinese%20Flatbread.png',
    nameEn: 'Tianjin Lamb & Offal Soup w/ Chinese Flatbread',
    nameZh: '天津羊杂汤（含烧饼）',
    shortZh: '羊杂汤',
    shortEn: 'Lamb & Offal Soup',
    descEn: 'Milky lamb bone broth with lamb and offal, finished with cilantro, scallion and white pepper. Served with a sesame paste flatbread.',
    descZh: '天津街头老味羊杂汤，羊骨慢熬至奶白，羊肚、羊肝、羊肺切片入汤，撒葱和香菜、白胡椒，汤浓味厚，另配一个现烤麻酱烧饼。',
  },

  // ── 兰州牛肉拉面 ──
  {
    id: 22,
    category: 'noodle',
    price: 16.99,
    image: '/images/Lanzhou%20Beef%20Noodle%20Soup.png',
    nameEn: 'Lanzhou Beef Noodle Soup',
    nameZh: '兰州牛肉拉面',
    shortZh: '兰州拉面',
    shortEn: 'Lanzhou Beef',
    descEn: 'Hand-pulled noodles in clear beef bone broth with sliced beef, daikon, scallion, cilantro and chili oil.',
    descZh: '兰州清汤牛肉面，牛骨慢熬的清亮汤头，配手拉面条、薄切牛肉、白萝卜、葱和香菜，淋一勺油泼辣子。',
  },

  // ── 武汉热干面 ──
  {
    id: 24,
    category: 'noodle',
    price: 11.99,
    image: '/images/Wuhan%20Hot-Dry%20Sesame%20Noodles%20%E6%AD%A6%E6%B1%89%E7%83%AD%E5%B9%B2%E9%9D%A2.png',
    nameEn: 'Wuhan Hot-Dry Sesame Noodles',
    nameZh: '武汉热干面',
    shortZh: '热干面',
    shortEn: 'Hot-Dry Noodles',
    descEn: "Wuhan's iconic noodles tossed in nutty sesame paste with pickled long beans, mustard stem and scallion. Served dry, no broth. Contains peanut, soybeans, wheat and sesame.",
    descZh: '武汉人的早午晚餐顶配。碱水面掸得根根爽利，拌上浓香芝麻酱，配酸豆角、榨菜和葱花，干拌不带汤，越拌越香。含花生、大豆、小麦、芝麻。',
  },

  // ── 襄阳 / 武汉 ──
  {
    id: 30,
    category: 'noodle',
    price: 16.99,
    image: '/images/xiangyang-spicy-beef-noodle.png',
    nameEn: 'Xiangyang Spicy Beef Noodle Soup',
    nameZh: '襄阳香辣牛肉面',
    shortZh: '襄阳牛肉面',
    shortEn: 'Xiangyang Beef',
    descEn: 'Chewy alkaline wheat noodles in fiery beef-tallow chili broth with braised beef, kelp knots, tofu puffs, scallion and cilantro. Hubei\u2019s breakfast bowl.',
    descZh: '襄阳人早上就吃这一碗。牛油红汤够辣够劲，碱水面筋道弹牙，配卤牛肉、海带结、豆腐泡，撒葱和香菜，一口下去人就醒了。',
  },
  {
    id: 31,
    category: 'noodle',
    price: 16.99,
    image: '/images/xiangyang-spicy-beef-tripe-noodle.png',
    nameEn: 'Xiangyang Spicy Beef Tripe Noodle Soup',
    nameZh: '襄阳香辣牛杂面',
    shortZh: '襄阳牛杂面',
    shortEn: 'Xiangyang Tripe',
    descEn: 'Chewy alkaline wheat noodles in fiery beef-tallow chili broth with braised tripe, kelp knots, tofu puffs, scallion and cilantro. Hubei\u2019s breakfast bowl.',
    descZh: '襄阳人早上就吃这一碗。牛油红汤够辣够劲，碱水面筋道弹牙，配软糯牛杂、海带结、豆腐泡，撒葱和香菜，越嚼越香。',
  },
  {
    id: 32,
    category: 'noodle',
    price: 16.99,
    image: '/images/wuhan-braised-beef-fried-noodle.png',
    nameEn: 'Wuhan Braised Beef Stir-Fried Noodle',
    nameZh: '武汉卤牛肉炒面',
    shortZh: '卤牛肉炒面',
    shortEn: 'Braised Beef Fried Noodle',
    descEn: 'Thick wheat noodles wok-fried with soy-braised beef, bean sprouts, greens and scallion, topped with a fried egg. Served dry, no broth.',
    descZh: '武汉风味大火炒面，粗圆面裹足酱汁，配卤到入味的牛肉片、豆芽、青菜和葱花，盖一颗现煎荷包蛋，干炒不带汤。',
  },
  {
    id: 33,
    category: 'noodle',
    price: 13.99,
    image: '/images/cold-noodle-bowl.png',
    nameEn: 'Fresh Cold Noodle Bowl',
    nameZh: '低卡凉面',
    shortZh: '凉面',
    shortEn: 'Cold Noodle',
    descEn: 'Chilled noodles tossed in savory sauce with luncheon meat, cucumber, carrot, peanuts, bean sprouts, scallion and cilantro. Crisp and refreshing.',
    descZh: '凉面拌上酱汁，配低钠午餐肉、黄瓜丝、胡萝卜丝、花生、豆芽，撒葱和香菜，清爽脆口，不腻不重。',
  },

  // ── 双人套餐 Combo for Two ──
  {
    id: 201,
    category: 'combo2',
    price: 32.99,
    image: '/images/Jiangxi%20Garden%20Mushroom%20Rice%20Noodle%20Soup.png',
    images: ['/images/Jiangxi%20Garden%20Mushroom%20Rice%20Noodle%20Soup.png', '/images/Jiangxi%20Spicy%20Beef%20Rice%20Noodle%20Soup.png'],
    nameEn: 'Jiangxi Brothers Combo for Two (Incl. 2 Drinks)',
    nameZh: '① 江西兄弟套餐（含饮料×2）',
    descEn: 'For two: Pork Bone & Mushroom and Spicy Beef rice noodle soups, plus 2 drinks — save $1.99.',
    descZh: '双人份：江西三鲜脊骨泡粉 + 江西香辣牛肉泡粉，一清一辣，另配自选饮料两份，省 $1.99。',
  },
  // 台北姐妹花套餐(id 202)随卤肉饭一起下架 —— 套餐里有一半做不了。
  {
    id: 203,
    category: 'combo2',
    price: 34.99,
    image: '/images/Authentic%20Jiangxi%20Fried%20Rice%20Noodle.png',
    images: ['/images/Authentic%20Jiangxi%20Fried%20Rice%20Noodle.png', '/images/Jiangxi%20Spicy%20Beef%20Rice%20Noodle%20Soup.png'],
    nameEn: 'Jiangxi Double Combo for Two (Incl. 2 Drinks)',
    nameZh: '② 赣味双拼套餐（含饮料×2）',
    descEn: 'For two: Jiangxi Fried Rice Noodle & Spicy Beef Rice Noodle Soup, plus 2 drinks — save $3.99.',
    descZh: '双人份：招牌江西炒粉 + 江西香辣牛肉泡粉，一炒一泡，另配自选饮料两份，省 $3.99。',
  },
  {
    id: 204,
    category: 'combo2',
    price: 34.99,
    image: '/images/Authentic%20Jiangxi%20Fried%20Rice%20Noodle.png',
    images: ['/images/Authentic%20Jiangxi%20Fried%20Rice%20Noodle.png', '/images/Golden%20Curry%20Beef%20Noodle.png'],
    nameEn: 'Coast to Coast Combo for Two (Incl. 2 Drinks)',
    nameZh: '③ 走南闯北套餐（含饮料×2）',
    descEn: 'For two: Jiangxi Fried Rice Noodle & Golden Curry Beef Noodle, plus 2 drinks — save $3.99.',
    descZh: '双人份：招牌江西炒粉 + 天津黄汤牛肉拉面，南炒北汤，另配自选饮料两份，省 $3.99。',
  },
  {
    id: 205,
    category: 'combo2',
    price: 35.99,
    image: '/images/Taiwanese%20Beef%20Noodle.png',
    images: ['/images/Taiwanese%20Beef%20Noodle.png', '/images/Jiangxi%20Spicy%20Beef%20Rice%20Noodle%20Soup.png'],
    nameEn: 'Twin Beef Combo for Two (Incl. 2 Drinks)',
    nameZh: '④ 海峡双牛套餐（含饮料×2）',
    descEn: 'For two: Taiwanese Beef Noodle & Jiangxi Spicy Beef Rice Noodle Soup, plus 2 drinks — save $2.99.',
    descZh: '双人份：台式牛肉面 + 江西香辣牛肉泡粉，两碗牛肉各有风味，另配自选饮料两份，省 $2.99。',
  },
  {
    id: 206,
    category: 'combo2',
    price: 35.99,
    image: '/images/Jiangxi%20Spicy%20Beef%20Rice%20Noodle%20Soup.png',
    images: ['/images/Jiangxi%20Spicy%20Beef%20Rice%20Noodle%20Soup.png', '/images/Golden%20Curry%20Beef%20Noodle.png'],
    nameEn: 'Beef Duo · Rice Noodle & Wheat Noodle (Incl. 2 Drinks)',
    nameZh: '⑤ 粉面双牛套餐（含饮料×2）',
    descEn: 'For two: Spicy Beef Rice Noodle Soup & Golden Curry Beef Noodle — one rice noodle, one wheat, plus 2 drinks — save $2.99.',
    descZh: '双人份：江西香辣牛肉泡粉 + 天津黄汤牛肉拉面，一粉一面两碗牛肉，另配自选饮料两份，省 $2.99。',
  },
]

// Menu sections for the storefront — ordered; dishes group by `dish.category`.
// Presentational only (create-checkout ignores this).
export const categories = [
  {
    id: 'ricenoodle', nameZh: '粉', nameEn: 'Rice Noodles',
    taglineZh: '爽滑米粉，鲜香入味', taglineEn: 'Silky rice noodles, fragrant and flavorful',
  },
  {
    id: 'noodle', nameZh: '面', nameEn: 'Noodles',
    taglineZh: '劲道面条，汤醇味浓', taglineEn: 'Springy noodles in rich, savory broth',
  },
  {
    id: 'rice', nameZh: '饭', nameEn: 'Rice Bowls',
    taglineZh: '卤香浇饭，扎实满足', taglineEn: 'Savory braise over rice, hearty and filling',
  },
  {
    id: 'soup', nameZh: '汤', nameEn: 'Soups',
    taglineZh: '慢熬老汤，暖身暖胃', taglineEn: 'Slow-simmered broths, warming and rich',
  },
  {
    // 小菜不写导语 —— 菜名本身已经说清楚了,再加一句是凑字数。
    // tagline 留空,MenuSection 会整行不渲染。
    id: 'side', nameZh: '小菜', nameEn: 'Sides',
    taglineZh: '', taglineEn: '',
  },
  {
    id: 'combo2', nameZh: '双人套餐', nameEn: 'Combo for Two',
    taglineZh: '两份主食 + 两份饮料', taglineEn: 'Two mains and two drinks',
  },
  {
    id: 'drink', nameZh: '饮料', nameEn: 'Drinks',
    taglineZh: '罐装饮料与瓶装水', taglineEn: 'Canned drinks and bottled water',
  },
]

// Resolve a customer's selections against a dish's option groups.
// selections: { [groupId]: choiceId (single) | choiceId[] (multi) }
// Returns { deltaCents, optionsZh, optionsEn, normalized } where `normalized` fills in
// defaults, drops unknown ids, and sorts multi selections — a canonical form usable as
// a cart-line identity and as the payload sent to the server.
// Throws on a missing required group so the server rejects malformed orders.
export function resolveSelections(dish, selections = {}) {
  const optionsZh = []
  const optionsEn = []
  const normalized = {}
  let deltaCents = 0

  for (const g of dish.optionGroups ?? []) {
    // 条件显示的组(套餐饮料)在条件不成立时整组跳过。
    // 不跳的话单点也会带上一杯「可乐」—— 客人没付钱,小票上却写着,厨房照发。
    if (g.showWhen) {
      const dep = dish.optionGroups.find((x) => x.id === g.showWhen.group)
      const depValue = selections[g.showWhen.group] ?? dep?.default
      if (depValue === g.showWhen.not) continue
    }
    if (g.type === 'single') {
      const chosenId = selections[g.id] ?? g.default
      const c = g.choices.find((x) => x.id === chosenId)
      if (!c) {
        if (g.required) throw new Error(`missing required option: ${g.id}`)
        continue
      }
      normalized[g.id] = c.id
      deltaCents += Math.round((c.delta ?? 0) * 100)
      optionsZh.push(c.nameZh)
      optionsEn.push(c.nameEn)
    } else {
      const ids = selections[g.id] ?? g.default ?? []
      const chosen = g.choices.filter((x) => ids.includes(x.id))
      if (g.required && chosen.length === 0) throw new Error(`missing required option: ${g.id}`)
      if (chosen.length === 0) continue
      normalized[g.id] = chosen.map((c) => c.id).sort()
      for (const c of chosen) {
        deltaCents += Math.round((c.delta ?? 0) * 100)
        optionsZh.push(c.nameZh)
        optionsEn.push(c.nameEn)
      }
    }
  }

  return { deltaCents, optionsZh, optionsEn, normalized }
}

// ── Modifier Groups ──────────────────────────────────────────────────────────
// 1:1 with the Drive「菜品定价」表 K–N 列（Modifier Group 1 辣度 / 2 忌口 / 3 面型 /
// 4 Add on）。改选项 = 先改那张表，再改这里。加料不单独上架，是加入购物车时勾选的。
const SPICE = {
  none:    { id: 'none',    nameEn: 'Not Spicy',     nameZh: '不辣' },
  mild:    { id: 'mild',    nameEn: 'Mild',          nameZh: '小辣' },
  regular: { id: 'regular', nameEn: 'Regular Spicy', nameZh: '正常辣' },
  extra:   { id: 'extra',   nameEn: 'Extra Spicy',   nameZh: '加辣' },
  jiangxi: { id: 'jiangxi', nameEn: 'Jiangxi Hot',    nameZh: '江西辣' },
}
const NOODLE = [
  { id: 'thick', nameEn: 'Thick Round Noodles', nameZh: '粗面' },
  { id: 'wide',  nameEn: 'Wide Flat Noodles',   nameZh: '宽面' },
  { id: 'udon',  nameEn: 'Udon Noodles',        nameZh: '乌冬面' },
]
// 油度 —— 襄阳牛油红汤专用。平台菜单把它放在「面型」那一列的位置。
const OIL = [
  { id: 'less',    nameEn: 'Less Oil', nameZh: '少油' },
  { id: 'regular', nameEn: 'Regular',  nameZh: '正常' },
]
const REMOVE = {
  scallion: { id: 'no-scallion', nameEn: 'No Scallion',           nameZh: '不要葱' },
  cilantro: { id: 'no-cilantro', nameEn: 'No Cilantro',           nameZh: '不要香菜' },
  pickle:   { id: 'no-pickle',   nameEn: 'No Pickled Vegetables', nameZh: '不要咸菜' },
  woodear:  { id: 'no-woodear',  nameEn: 'No Wood Ear Mushroom',  nameZh: '不要木耳' },
  soybean:  { id: 'no-soybean',  nameEn: 'No Soybeans',           nameZh: '不要黄豆' },
  shiitake: { id: 'no-shiitake', nameEn: 'No Shiitake Mushroom',  nameZh: '不要香菇' },
  egg:      { id: 'no-egg',      nameEn: 'No Braised Egg',        nameZh: '不要卤蛋' },
}
const ADDONS = {
  riceNoodles:    { id: 'add-ricenoodles',    nameEn: 'Extra Rice Noodles', nameZh: '加粉',     delta: 2.5 },
  noodles:        { id: 'add-noodles',        nameEn: 'Extra Noodles',      nameZh: '加面',     delta: 3.5 },
  rice:           { id: 'add-rice',           nameEn: 'Extra Rice',         nameZh: '加饭',     delta: 2.5 },
  gardenMushroom: { id: 'add-gardenmushroom', nameEn: 'Extra Garden Mushroom (Wood Ear, Shiitake & Soybean)', nameZh: '加三鲜', delta: 2.5 },
  shreddedPork:   { id: 'add-shreddedpork',   nameEn: 'Extra Shredded Pork', nameZh: '加额外肉丝', delta: 2.5 },
  beefBrisket:    { id: 'add-beefbrisket',    nameEn: 'Extra Beef',         nameZh: '加牛肉',   delta: 4.5 },
  egg:            { id: 'add-egg',            nameEn: 'Extra Egg',          nameZh: '加鸡蛋',   delta: 1.5 },
  pickledBeans:   { id: 'add-pickledbeans',   nameEn: 'Extra Pickled Long Beans',   nameZh: '加额外酸豆角', delta: 1.99 },
  mustardStem:    { id: 'add-mustardstem',    nameEn: 'Extra Pickled Mustard Stem', nameZh: '加额外榨菜',   delta: 1.99 },
  scallionEgg:    { id: 'add-scallionegg',    nameEn: 'Scallion Oil Fried Egg',     nameZh: '葱油煎蛋',     delta: 2.5 },
  vegetables:     { id: 'add-vegetables',     nameEn: 'Extra Vegetables',   nameZh: '加蔬菜',   delta: 2 },
  hamSausage:     { id: 'add-hamsausage',     nameEn: 'Extra Ham Sausage',  nameZh: '加火腿肠', delta: 3 },
  tofuKnots:      { id: 'add-tofuknots',      nameEn: 'Extra Tofu Knots',   nameZh: '加豆腐结', delta: 3 },
  beefBalls:      { id: 'add-beefballs',      nameEn: 'Extra Beef Balls',   nameZh: '加牛肉丸', delta: 4.5 },
  beefTripe:      { id: 'add-beeftripe',      nameEn: 'Extra Beef Tripe',   nameZh: '加额外牛杂',     delta: 4.5 },
  beefAndTripe:   { id: 'add-beefandtripe',   nameEn: 'Extra Beef & Tripe', nameZh: '加额外牛肉牛杂', delta: 4.5 },
  tofuPuffs:      { id: 'add-tofupuffs',      nameEn: 'Extra Tofu Puffs',   nameZh: '加额外豆腐泡',   delta: 3.5 },
  kelpKnots:      { id: 'add-kelpknots',      nameEn: 'Extra Kelp Knots',   nameZh: '加额外海带结',   delta: 3.5 },
  teaEgg:         { id: 'add-teaegg',         nameEn: 'Tea Egg',            nameZh: '茶叶蛋',         delta: 2 },
}

// ── 套餐 Make it a Combo ───────────────────────────────────────────────────
// 套餐 = 主食 + 一份加料 + 一份饮料。加价统一：豆腐结 +$3 / 牛肉丸 +$4 / 全家福 +$7 /
// 火腿肠 +$3（仅炒粉）。`alaCarte` 是同样内容分开单点的合计加价（加料原价 + 饮料$2.50），
// 前端用它做划线原价与「省 $X」徽章 —— 每档固定省 $2.50 / $3.00。
// 改价请先改 Drive「菜品定价」表，再改这里。
const COMBO_NONE = { id: 'combo-none', nameEn: 'À la carte', nameZh: '单点' }
const COMBO = {
  ham:    { id: 'combo-ham',    nameEn: 'Combo · Ham Sausage + Drink', nameZh: '套餐 · 火腿肠+饮料',              itemEn: 'Ham Sausage', itemZh: '火腿肠',        delta: 4, alaCarte: 5.5 },
  tofu:   { id: 'combo-tofu',   nameEn: 'Combo · Tofu Knots + Drink',  nameZh: '套餐 · 豆腐结+饮料',              itemEn: 'Tofu Knots',  itemZh: '豆腐结',        delta: 4, alaCarte: 5.5 },
  balls:  { id: 'combo-balls',  nameEn: 'Combo · Beef Balls + Drink',  nameZh: '套餐 · 牛肉丸+饮料',              itemEn: 'Beef Balls',  itemZh: '牛肉丸',        delta: 5.5, alaCarte: 7   },
  deluxe: { id: 'combo-deluxe', nameEn: 'Combo · Deluxe (Tofu Knots & Beef Balls) + Drink', nameZh: '套餐 · 全家福（豆腐结+牛肉丸）+饮料', itemEn: 'Tofu Knots + Beef Balls', itemZh: '豆腐结+牛肉丸', delta: 8.5, alaCarte: 10 },
}
// true = 打开选项框时默认选中套餐（快餐业惯例，客单价更高）；false = 默认单点。
// 现为 false：默认单点，套餐由客人主动选 —— 不替客人做加价决定。
export const COMBO_DEFAULT_ON = false

// 套餐饮料只放 $2.50 这一档 —— 套餐加价是按 $2.50 的饮料算的,
// 把 $3.50 的王老吉放进来,客人每选一次就少赚 $1。王老吉单点。
const COMBO_DRINK = [
  { id: 'water', nameEn: 'Bottled Water', nameZh: '矿泉水' },
  { id: 'coke',  nameEn: 'Coke',          nameZh: '可乐' },
  { id: 'diet',  nameEn: 'Diet Coke',     nameZh: 'Diet可乐' },
  { id: 'sprite',nameEn: 'Sprite',        nameZh: '雪碧' },
]

// dish id -> { spice: [choices, defaultId], noodle: defaultId, remove: [...], addon: [...] }
const MODIFIERS = {
  // ── 单品 ──
  1: { spice: [['none', 'extra'], 'none'],                      noodle: 'thick', remove: ['scallion', 'cilantro'],                                  combo: ['tofu', 'balls', 'deluxe'], addon: ['noodles', 'beefBrisket', 'egg', 'vegetables', 'hamSausage', 'tofuKnots', 'beefBalls'] },
  2: { spice: [['none', 'extra'], 'none'],                      noodle: 'thick', remove: ['scallion', 'cilantro'],                                  combo: ['tofu', 'balls', 'deluxe'], addon: ['noodles', 'beefBrisket', 'egg', 'vegetables', 'hamSausage', 'tofuKnots', 'beefBalls'] },
  3: { spice: [['none', 'mild', 'regular', 'extra'], 'regular'],                 remove: ['pickle'],                                                          combo: ['ham'],                     addon: ['riceNoodles', 'shreddedPork', 'egg', 'vegetables', 'hamSausage', 'tofuKnots', 'beefBalls'] },
  4: { spice: [['none', 'extra'], 'none'],                                       remove: ['scallion', 'cilantro', 'pickle', 'woodear', 'soybean', 'shiitake'], combo: ['tofu', 'balls', 'deluxe'], addon: ['riceNoodles', 'gardenMushroom', 'egg', 'vegetables', 'hamSausage', 'tofuKnots', 'beefBalls'] },
  5: { spice: [['mild', 'regular', 'extra'], 'regular'],                         remove: ['scallion', 'cilantro', 'pickle'],                                  combo: ['tofu', 'balls', 'deluxe'], addon: ['riceNoodles', 'beefBrisket', 'egg', 'vegetables', 'hamSausage', 'tofuKnots', 'beefBalls'] },
  22:{ spice: [['none', 'extra'], 'none'],                     noodle: 'thick', remove: ['scallion', 'cilantro'],                                  combo: ['tofu', 'balls', 'deluxe'], addon: ['noodles', 'beefBrisket', 'egg', 'vegetables', 'hamSausage', 'tofuKnots', 'beefBalls'] },
  // 炒年糕:与炒粉同一套,只是没有「加粉」。
  27:{ spice: [['none', 'mild', 'regular', 'extra', 'jiangxi'], 'regular'],         remove: ['pickle'],                         combo: ['ham'],                     addon: ['shreddedPork', 'egg', 'vegetables', 'hamSausage', 'tofuKnots', 'beefBalls'] },
  28:{ spice: [['mild', 'regular', 'extra'], 'regular'],                            remove: ['scallion', 'cilantro', 'pickle'], combo: ['tofu', 'balls', 'deluxe'], addon: ['riceNoodles', 'beefTripe', 'vegetables', 'tofuKnots', 'beefBalls'] },
  29:{ spice: [['mild', 'regular', 'extra'], 'regular'],                            remove: ['scallion', 'cilantro', 'pickle'], combo: ['tofu', 'balls', 'deluxe'], addon: ['riceNoodles', 'beefAndTripe', 'vegetables', 'tofuKnots', 'beefBalls'] },
  // 襄阳:碱水面固定,不选面型;改成选油度。
  30:{ spice: [['mild', 'regular', 'extra'], 'regular'],           oil: 'regular',  remove: ['scallion', 'cilantro'],           combo: ['tofu', 'balls', 'deluxe'], addon: ['noodles', 'beefBrisket', 'vegetables', 'tofuPuffs', 'kelpKnots', 'tofuKnots', 'beefBalls'] },
  31:{ spice: [['mild', 'regular', 'extra'], 'regular'],           oil: 'regular',  remove: ['scallion', 'cilantro'],           combo: ['tofu', 'balls', 'deluxe'], addon: ['noodles', 'beefTripe', 'vegetables', 'tofuPuffs', 'kelpKnots', 'tofuKnots', 'beefBalls'] },
  // 卤牛肉炒面:干炒不带汤,没有面型也没有套餐。
  32:{ spice: [['none', 'mild', 'regular', 'extra'], 'regular'],                    remove: ['scallion'],                       addon: ['beefBrisket', 'vegetables', 'scallionEgg'] },
  // 凉面:冷食,没有不辣档。
  33:{ spice: [['mild', 'regular'], 'regular'],                                     remove: ['scallion', 'cilantro'],           addon: ['teaEgg', 'scallionEgg'] },
  // 热干面:干拌不带汤,所以没有「面型」(就是碱水面)也没有套餐。
  24:{ spice: [['none', 'mild', 'regular', 'extra'], 'regular'],                   remove: ['scallion'],                                            addon: ['pickledBeans', 'mustardStem', 'scallionEgg'] },
  21:{ spice: [['none', 'extra'], 'none'],                                       remove: ['scallion', 'cilantro'],                                            combo: ['tofu', 'balls', 'deluxe'], addon: ['egg', 'vegetables', 'hamSausage', 'tofuKnots', 'beefBalls'] },
}

// 双人套餐：两份主食，辣度/面型每份各选一次，饮料两份。
// 202(台北姐妹花)随卤肉饭一起下架,这里也必须拿掉 —— 留着的话 MODIFIERS[6]
// 已经不存在,下面这个循环会在加载菜单时就抛 TypeError,整个点餐页白屏。
const COMBO2_BASE = { 201: [4, 5], 203: [3, 5], 204: [3, 1], 205: [2, 5], 206: [5, 1] }
for (const [comboId, bases] of Object.entries(COMBO2_BASE)) {
  const [a, b] = bases.map((id) => MODIFIERS[id])
  // 下架某道主食却忘了改这里 —— 与其白屏,不如跳过这个套餐并留一条日志。
  if (!a || !b) { console.warn(`combo ${comboId} 引用了不存在的主食,已跳过`); continue }
  MODIFIERS[comboId] = {
    spice: a.spice ?? b.spice,
    noodle: a.noodle ?? b.noodle,
    oil: a.oil ?? b.oil,
    remove: [...new Set([...(a.remove ?? []), ...(b.remove ?? [])])],
    addon: ['egg', 'vegetables', 'hamSausage', 'tofuKnots', 'beefBalls'],
    drinks: 2,
  }
}

for (const dish of menu) {
  const m = MODIFIERS[dish.id]
  if (!m) continue
  const groups = []
  if (m.combo) {
    groups.push({
      id: 'combo', type: 'single', required: true,
      default: COMBO_DEFAULT_ON ? COMBO[m.combo[0]].id : COMBO_NONE.id,
      nameEn: 'Make it a Combo', nameZh: '配成套餐',
      style: 'combo',
      choices: [COMBO_NONE, ...m.combo.map((k) => COMBO[k])],
    })
  }
  if (m.spice) {
    groups.push({
      id: 'spice', type: 'single', required: true, default: m.spice[1],
      nameEn: 'Spice level', nameZh: '辣度',
      choices: m.spice[0].map(k => SPICE[k]),
    })
  }
  if (m.noodle) {
    groups.push({
      id: 'noodle', type: 'single', required: true, default: m.noodle,
      nameEn: 'Noodle type', nameZh: '面型',
      choices: NOODLE,
    })
  }
  if (m.oil) {
    groups.push({
      id: 'oil', type: 'single', required: true, default: m.oil,
      nameEn: 'Oil level', nameZh: '油度',
      choices: OIL,
    })
  }
  if (m.remove) {
    groups.push({
      id: 'remove', type: 'multi', default: [],
      nameEn: 'Leave out', nameZh: '不要放',
      choices: m.remove.map(k => REMOVE[k]),
    })
  }
  groups.push({
    id: 'addon', type: 'multi', default: [],
    nameEn: 'Add-ons', nameZh: '加料',
    choices: m.addon.map(k => ADDONS[k]),
  })
  if (m.combo) {
    groups.push({
      id: 'drink1', type: 'single', required: true, default: 'coke',
      nameEn: 'Combo drink', nameZh: '套餐饮料',
      showWhen: { group: 'combo', not: COMBO_NONE.id },
      choices: COMBO_DRINK,
    })
  }
  for (let i = 0; i < (m.drinks ?? 0); i++) {
    const n = m.drinks > 1 ? ` ${i + 1}` : ''
    groups.push({
      id: `drink${i + 1}`, type: 'single', required: true, default: 'coke',
      nameEn: `Combo drink${n}`, nameZh: `套餐饮料${m.drinks > 1 ? ` ${i + 1}` : ''}`,
      choices: COMBO_DRINK,
    })
  }
  dish.optionGroups = groups
}

export default menu
