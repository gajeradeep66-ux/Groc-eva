const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');
const connectDB = require('./config/database');

dotenv.config();

connectDB();

// 100% Pure Vegetarian Catalogue - 5 products per category (40 Default Products)
const productsData = [
  // Fruits
  {
    name: 'Royal Gala Apples',
    detail: '100% Pure Vegetarian Royal Gala Apples sourced fresh from organic orchards.',
    description: 'Crisp, sweet, and juicy fresh red Gala apples.',
    price: 2.99,
    category: 'Fruits',
    stock: 50,
    imageUrl: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Cavendish Bananas',
    detail: '100% Pure Vegetarian Cavendish Bananas sourced fresh from organic farms.',
    description: 'Naturally sweet and energetic fresh yellow bananas.',
    price: 1.49,
    category: 'Fruits',
    stock: 60,
    imageUrl: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Valencia Sun Oranges',
    detail: '100% Pure Vegetarian Valencia Sun Oranges sourced fresh from organic farms.',
    description: 'Juicy, Vitamin C rich fresh oranges.',
    price: 3.49,
    category: 'Fruits',
    stock: 45,
    imageUrl: 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Organic Blueberries',
    detail: '100% Pure Vegetarian Organic Blueberries sourced fresh from organic farms.',
    description: 'Antioxidant rich fresh organic blueberries.',
    price: 4.29,
    category: 'Fruits',
    stock: 30,
    imageUrl: 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Fresh Alphonso Mangoes',
    detail: '100% Pure Vegetarian Fresh Alphonso Mangoes sourced fresh from organic farms.',
    description: 'King of fruits - delicious, aromatic sweet mangoes.',
    price: 4.99,
    category: 'Fruits',
    stock: 40,
    imageUrl: 'https://5.imimg.com/data5/SN/LK/MY-11767472/alphonso-mango.jpg'
  },
  {
    name: 'Fresh Strawberries',
    detail: '100% Pure Vegetarian Fresh Strawberries sourced fresh from organic farms.',
    description: 'Sweet, juicy, and ruby-red fresh strawberries.',
    price: 3.99,
    category: 'Fruits',
    stock: 45,
    imageUrl: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Organic Avocados',
    detail: '100% Pure Vegetarian Organic Hass Avocados sourced fresh from organic farms.',
    description: 'Creamy Hass avocados rich in healthy fats.',
    price: 4.49,
    category: 'Fruits',
    stock: 40,
    imageUrl: 'https://lushful.org/files/121.1%20Avocado.png'
  },
  {
    name: 'Green Seedless Grapes',
    detail: '100% Pure Vegetarian Green Seedless Grapes sourced fresh from organic farms.',
    description: 'Sweet, crisp and refreshing green grapes.',
    price: 3.29,
    category: 'Fruits',
    stock: 50,
    imageUrl: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Golden Pineapple',
    detail: '100% Pure Vegetarian Golden Pineapple sourced fresh from organic farms.',
    description: 'Tropical sweet golden ripe pineapple.',
    price: 3.99,
    category: 'Fruits',
    stock: 35,
    imageUrl: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Sweet Pomegranate',
    detail: '100% Pure Vegetarian Sweet Pomegranate sourced fresh from organic farms.',
    description: 'Juicy ruby arils packed with antioxidants.',
    price: 4.19,
    category: 'Fruits',
    stock: 30,
    imageUrl: 'https://timesofindia.indiatimes.com/photo/msid-124315927/124315927.jpg?resizemode=4'
  },

  // Vegetables
  {
    name: 'Hydroponic Baby Spinach',
    detail: '100% Pure Vegetarian Hydroponic Baby Spinach sourced fresh from organic farms.',
    description: 'Tender, nutrient-dense hydroponic spinach leaves.',
    price: 1.99,
    category: 'Vegetables',
    stock: 50,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSRjET3TlGib8LXvs47tDUu9fpr_0xO_5fRlYfVcNa6Jm0eeweQW6HfWRQg&s=10'
  },
  {
    name: 'Organic Vine Tomatoes',
    detail: '100% Pure Vegetarian Organic Vine Tomatoes sourced fresh from organic farms.',
    description: 'Plump, red, farm-ripe vine tomatoes.',
    price: 2.49,
    category: 'Vegetables',
    stock: 55,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTIa43J54qgRJvCoLr1uqqWp1L4T2l5vW6DmbVse_Y8ROHDMO_ltPv3p38&s=10'
  },
  {
    name: 'English Cucumbers',
    detail: '100% Pure Vegetarian English Cucumbers sourced fresh from organic farms.',
    description: 'Crisp and hydrating garden fresh cucumbers.',
    price: 1.29,
    category: 'Vegetables',
    stock: 65,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSQHXgTdh7aT9Bjo9dPbDeDUrOafbb179Jii_oIG-X1MA&s=10'
  },
  {
    name: 'Crunchy Carrots',
    detail: '100% Pure Vegetarian Crunchy Carrots sourced fresh from organic farms.',
    description: 'Sweet, crunchy organic orange carrots.',
    price: 1.79,
    category: 'Vegetables',
    stock: 70,
    imageUrl: 'https://kcallife.com/blog/wp-content/uploads/2024/07/10-benefits-of-carrots.webp'
  },
  {
    name: 'Broccoli Florets',
    detail: '100% Pure Vegetarian Broccoli Florets sourced fresh from organic farms.',
    description: 'Fresh green broccoli crowns rich in fiber.',
    price: 2.99,
    category: 'Vegetables',
    stock: 40,
    imageUrl: 'https://www.greendna.in/cdn/shop/products/brocoli44_b6fb2ffa-ffed-47b2-9276-002a6cc76312_940x.jpg?v=1595081087'
  },
  {
    name: 'Red Bell Peppers',
    detail: '100% Pure Vegetarian Red Bell Peppers sourced fresh from organic farms.',
    description: 'Sweet, crunchy fresh red bell peppers.',
    price: 2.79,
    category: 'Vegetables',
    stock: 50,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSIFTvt7ILKhPrdipc35cHSyauMmNKvb-1AQxuL6GNHcQ&s=10'
  },
  {
    name: 'Organic Sweet Potatoes',
    detail: '100% Pure Vegetarian Organic Sweet Potatoes sourced fresh from organic farms.',
    description: 'Nutritious orange sweet potatoes rich in Vitamin A.',
    price: 2.29,
    category: 'Vegetables',
    stock: 60,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBmkf75bEstuZJUNTm1llE3usIwGTwFMTB6KVNH3KSpnQaMDV5_o271Ok&s=10'
  },
  {
    name: 'Fresh Garlic Cloves',
    detail: '100% Pure Vegetarian Fresh Garlic Cloves sourced fresh from organic farms.',
    description: 'Aromatic garlic bulbs perfect for culinary seasoning.',
    price: 1.49,
    category: 'Vegetables',
    stock: 75,
    imageUrl: 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Organic Red Onions',
    detail: '100% Pure Vegetarian Organic Red Onions sourced fresh from organic farms.',
    description: 'Flavorful red onions essential for daily cooking.',
    price: 1.99,
    category: 'Vegetables',
    stock: 80,
    imageUrl: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Garden Fresh Zucchini',
    detail: '100% Pure Vegetarian Garden Fresh Zucchini sourced fresh from organic farms.',
    description: 'Tender, crisp green zucchini squash.',
    price: 2.19,
    category: 'Vegetables',
    stock: 45,
    imageUrl: 'https://cpimg.tistatic.com/01672063/b/4/Garden-Fresh-Zucchini.jpg'
  },

  // Dairy
  {
    name: 'Whole Organic Milk',
    detail: '100% Pure Vegetarian Whole Organic Milk sourced fresh from local dairy farms.',
    description: 'Pure, pasteurized farm fresh whole milk.',
    price: 3.89,
    category: 'Dairy',
    stock: 50,
    imageUrl: 'https://www.newenglanddairy.com/wp-content/uploads/milk-glass-our-from-half-gallon.png'
  },
  {
    name: 'Greek Style Plain Yogurt',
    detail: '100% Pure Vegetarian Greek Style Plain Yogurt sourced fresh from local dairy farms.',
    description: 'Thick, creamy probiotic plain Greek yogurt.',
    price: 4.49,
    category: 'Dairy',
    stock: 45,
    imageUrl: 'https://www.allrecipes.com/thmb/TBbIxT6WVhEsgvvMCThqscLPpgE=/1500x0/filters:no_upscale():max_bytes(150000):strip_icc()/GettyImages-1200111030-2000-df8d76b53f0b4284a7c38208069ab5e2.jpg'
  },
  {
    name: 'Artisanal Cheddar Cheese',
    detail: '100% Pure Vegetarian Artisanal Cheddar Cheese sourced fresh from local dairy farms.',
    description: 'Rich and aged natural cheddar cheese block.',
    price: 4.99,
    category: 'Dairy',
    stock: 35,
    imageUrl: 'https://www.artisanalcheese.com/cdn/shop/products/Single_Cheese_Cheddar_2_year_01.jpg?v=1746035849'
  },
  {
    name: 'Unsalted Grass-Fed Butter',
    detail: '100% Pure Vegetarian Unsalted Grass-Fed Butter sourced fresh from local dairy farms.',
    description: 'Creamy unsalted butter made from grass-fed cow milk.',
    price: 3.99,
    category: 'Dairy',
    stock: 40,
    imageUrl: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Paneer Cottage Cheese Block',
    detail: '100% Pure Vegetarian Paneer Cottage Cheese Block sourced fresh from local dairy farms.',
    description: 'Fresh, soft vegetarian paneer for cooking.',
    price: 4.19,
    category: 'Dairy',
    stock: 50,
    imageUrl: 'https://www.between2kitchens.com/wp-content/uploads/2021/07/Paneer-cubes-on-cutting-board-edited-19-of-1.jpg'
  },
  {
    name: 'Almond Milk Unsweetened',
    detail: '100% Pure Vegetarian Almond Milk Unsweetened plant-based dairy alternative.',
    description: 'Smooth, dairy-free unsweetened almond milk.',
    price: 3.49,
    category: 'Dairy',
    stock: 50,
    imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Mozzarella Cheese Shredded',
    detail: '100% Pure Vegetarian Mozzarella Cheese Shredded sourced fresh from local dairy.',
    description: 'Melt-in-mouth shredded mozzarella cheese for pizza and pasta.',
    price: 4.29,
    category: 'Dairy',
    stock: 40,
    imageUrl: 'https://tiimg.tistatic.com/fp/1/003/599/shredded-mozzarella-cheese-590.jpg'
  },
  {
    name: 'Heavy Whipping Cream',
    detail: '100% Pure Vegetarian Heavy Whipping Cream sourced fresh from local dairy.',
    description: 'Rich, high-fat heavy cream for desserts and cooking.',
    price: 3.79,
    category: 'Dairy',
    stock: 35,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRXmwRrXBjHGzd46JfibQBYSkeQRxTWFWnG3VY5GvSJzc4l4p04oTUiAAs&s=10'
  },
  {
    name: 'Organic Sour Cream',
    detail: '100% Pure Vegetarian Organic Sour Cream sourced fresh from local dairy.',
    description: 'Tangy and smooth cultured organic sour cream.',
    price: 2.99,
    category: 'Dairy',
    stock: 45,
    imageUrl: 'https://images.squarespace-cdn.com/content/v1/5893e5fc6b8f5b15d0e7b5b4/57ec8111-fcef-464e-9e32-487f3d1b9f7d/2.png'
  },
  {
    name: 'Fresh Cow Ghee (Pure)',
    detail: '100% Pure Vegetarian Fresh Cow Ghee made from pure milk fat.',
    description: 'Traditional aromatic clarified cow butter ghee.',
    price: 8.99,
    category: 'Dairy',
    stock: 30,
    imageUrl: 'https://tiimg.tistatic.com/fp/1/005/491/pure-and-fresh-cow-ghee-490.jpg'
  },

  // Bakery
  {
    name: 'Artisan Sourdough Loaf',
    detail: '100% Pure Vegetarian Artisan Sourdough Loaf baked fresh daily.',
    description: 'Traditional slow-fermented crusty sourdough bread.',
    price: 4.49,
    category: 'Bakery',
    stock: 30,
    imageUrl: 'https://images.unsplash.com/photo-1585478259715-876a6a81fc08?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Butter Croissants (4-Pack)',
    detail: '100% Pure Vegetarian Butter Croissants baked fresh daily.',
    description: 'Flaky, buttery French style bakery croissants.',
    price: 4.99,
    category: 'Bakery',
    stock: 35,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSxyNRPkpIaX-DjUgCLKUGBUgp2xllv26VLZcnCZG2yCNXozzX5_4VD9wcW&s=10'
  },
  {
    name: 'Whole Wheat Bread',
    detail: '100% Pure Vegetarian Whole Wheat Bread baked fresh daily.',
    description: 'Soft whole grain bread high in natural fiber.',
    price: 2.99,
    category: 'Bakery',
    stock: 50,
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Sesame Seed Bagels',
    detail: '100% Pure Vegetarian Sesame Seed Bagels baked fresh daily.',
    description: 'Chewy bakery bagels topped with toasted sesame seeds.',
    price: 3.79,
    category: 'Bakery',
    stock: 40,
    imageUrl: 'https://homegrownhappiness.com/wp-content/uploads/2024/11/homemade-sesame-bagels-1.jpg'
  },
  {
    name: 'Blueberry Muffins (4-Pack)',
    detail: '100% Pure Vegetarian Blueberry Muffins baked fresh daily.',
    description: 'Moist bakery muffins packed with fresh blueberries.',
    price: 4.29,
    category: 'Bakery',
    stock: 25,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTeu-p17RKJU8rfWaUfn7ALHRh_bu6nEU7h2GO-kz9jO6kSLDtGHEV70BY&s=10'
  },
  {
    name: 'Chocolate Chip Cookies (6-Pack)',
    detail: '100% Pure Vegetarian Chocolate Chip Cookies baked fresh daily.',
    description: 'Crispy edges and soft center chocolate chip cookies.',
    price: 3.99,
    category: 'Bakery',
    stock: 45,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSd6If_aCwJgiutTR8WWGAgIVFz-sFTXGTY8v9LVLfgjuQy3FjHH7zA-i73&s=10'
  },
  {
    name: 'Cinnamon Swirl Rolls (2-Pack)',
    detail: '100% Pure Vegetarian Cinnamon Swirl Rolls baked fresh daily.',
    description: 'Gooey cinnamon rolls iced with vanilla glaze.',
    price: 4.49,
    category: 'Bakery',
    stock: 30,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTzVw6W5s-0fDxD_YkGApyzFUPCKPb2G85Wj8RCb3V-fjEuTwNDGM1FxCE&s=10'
  },
  {
    name: 'Garlic French Baguette',
    detail: '100% Pure Vegetarian Garlic French Baguette baked fresh daily.',
    description: 'Crusty French baguette infused with garlic butter.',
    price: 3.29,
    category: 'Bakery',
    stock: 40,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR0scb4J1wKcDeMsi_6gjXRpIEhUVXVUDAaXdycOOypr9eiL6Z3C2e1uTs&s=10'
  },
  {
    name: 'Multigrain Dinner Rolls',
    detail: '100% Pure Vegetarian Multigrain Dinner Rolls baked fresh daily.',
    description: 'Soft dinner rolls loaded with 7 whole grains.',
    price: 3.49,
    category: 'Bakery',
    stock: 50,
    imageUrl: 'https://moorlandseater.com/wp-content/uploads/2024/08/Multigrain-Seeded-Bread-Rolls-moorlands-eater-DSC04761.jpg'
  },
  {
    name: 'Banana Walnut Loaf',
    detail: '100% Pure Vegetarian Banana Walnut Loaf baked fresh daily.',
    description: 'Moist banana cake loaf with crunchy walnuts.',
    price: 4.99,
    category: 'Bakery',
    stock: 25,
    imageUrl: 'https://nourishplate.com/wp-content/uploads/2018/06/Banana-and-Walnut-Cake5.jpg'
  },

  // Grains
  {
    name: 'Organic Quinoa',
    detail: '100% Pure Vegetarian Organic Quinoa sourced from premium crops.',
    description: 'High-protein organic white quinoa grains.',
    price: 4.99,
    category: 'Grains',
    stock: 45,
    imageUrl: 'https://www.kisaantrade.com/public/uploads/all/GrbxoGrHFfvkPowe3jLlst9fuL1zupXQWjW8i4OL.png'
  },
  {
    name: 'Basmati White Rice',
    detail: '100% Pure Vegetarian Basmati White Rice sourced from premium crops.',
    description: 'Long-grain aromatic premium basmati rice.',
    price: 5.49,
    category: 'Grains',
    stock: 60,
    imageUrl: 'https://thecowboysfarm.com/cdn/shop/files/wb.jpg?v=1746708986'
  },
  {
    name: 'Whole Rolled Oats',
    detail: '100% Pure Vegetarian Whole Rolled Oats sourced from premium crops.',
    description: 'Heart-healthy 100% natural rolled oats.',
    price: 2.99,
    category: 'Grains',
    stock: 55,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRDZ5sKsWQXmFHb3MBlGI8mtuHBOyUcqGRKeQ_2A4a1vgLOFr6jgf5r83bV&s=10'
  },
  {
    name: 'Garbanzo Chickpeas',
    detail: '100% Pure Vegetarian Garbanzo Chickpeas sourced from premium crops.',
    description: 'Protein rich organic chickpeas for cooking & salad.',
    price: 1.89,
    category: 'Grains',
    stock: 70,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZMdCAjV6KUvCVsGrnXQkM0fCiRIqdikydfaXljekv1qrxN5qdVEKXSUM&s=10'
  },
  {
    name: 'Red Split Lentils',
    detail: '100% Pure Vegetarian Red Split Lentils sourced from premium crops.',
    description: 'Quick-cooking nutritious red split lentils.',
    price: 2.19,
    category: 'Grains',
    stock: 65,
    imageUrl: 'https://5.imimg.com/data5/SELLER/Default/2023/4/298218552/JB/WN/IS/109200036/brown-lentil-split.jpg'
  },
  {
    name: 'Organic Brown Jasmine Rice',
    detail: '100% Pure Vegetarian Organic Brown Jasmine Rice sourced from premium crops.',
    description: 'Nutty, whole grain brown jasmine rice.',
    price: 4.99,
    category: 'Grains',
    stock: 50,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQI6woXgeuptNDEC56FaUFRUCBP5m10WNeF-l_Mi_SQW0pmuXplwfvYlWc&s=10'
  },
  {
    name: 'Whole Wheat Couscous',
    detail: '100% Pure Vegetarian Whole Wheat Couscous sourced from premium crops.',
    description: 'Quick-steaming durum wheat semolina couscous.',
    price: 3.29,
    category: 'Grains',
    stock: 45,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuMeduTQEovY74bvr8Pks1MvgxOIUbeO84sXSBp8Htm07daZL8tFgZ6fds&s=10'
  },
  {
    name: 'Steel Cut Oats',
    detail: '100% Pure Vegetarian Steel Cut Oats sourced from premium crops.',
    description: 'Coarsely chopped whole oat groats for hearty breakfast porridge.',
    price: 3.49,
    category: 'Grains',
    stock: 55,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/9/9b/Bowl_of_dry_steel-cut_oats_with_full_spoon.jpeg'
  },
  {
    name: 'Black Turtle Beans',
    detail: '100% Pure Vegetarian Black Turtle Beans sourced from premium crops.',
    description: 'Fiber-packed organic black beans for soups and burritos.',
    price: 2.49,
    category: 'Grains',
    stock: 65,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRn8IH76xvM3B2vX-Z1TwlcuEqKrWkPlp2P2_-qe_nmxwyMtVRzqBgAW4c&s=10'
  },
  {
    name: 'Yellow Moong Dal (Split)',
    detail: '100% Pure Vegetarian Yellow Moong Dal (Split) sourced from premium crops.',
    description: 'Easy-to-digest split yellow mung lentil.',
    price: 2.79,
    category: 'Grains',
    stock: 60,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSjFCSeUh66v7xM9OKWBFfbhcClbbi1JSk-4vNptUkhbgU0kAAOynPxNEPF&s=10'
  },

  // Snacks
  {
    name: 'Roasted Salted Almonds',
    detail: '100% Pure Vegetarian Roasted Salted Almonds packaged fresh.',
    description: 'Crunchy oven-roasted almonds seasoned with sea salt.',
    price: 5.99,
    category: 'Snacks',
    stock: 40,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcStGorlZK6oyjPYsa3jGnUVIi6xVOs31gzHH0ilTr059OLQEzT45Ib9ff8&s=10'
  },
  {
    name: 'Raw Cashew Nuts',
    detail: '100% Pure Vegetarian Raw Cashew Nuts packaged fresh.',
    description: 'Premium quality raw whole cashew nuts.',
    price: 6.49,
    category: 'Snacks',
    stock: 35,
    imageUrl: 'https://m.media-amazon.com/images/I/61pJXOJTKWL._AC_UF894,1000_QL80_.jpg'
  },
  {
    name: 'Healthy Trail Mix',
    detail: '100% Pure Vegetarian Healthy Trail Mix packaged fresh.',
    description: 'Nutritious blend of almonds, cashews, raisins, & seeds.',
    price: 4.99,
    category: 'Snacks',
    stock: 50,
    imageUrl: 'https://static.toiimg.com/thumb/93132700.cms?imgsize=103342&width=800&height=800'
  },
  {
    name: 'Dark Chocolate 70%',
    detail: '100% Pure Vegetarian Dark Chocolate 70% cocoa.',
    description: 'Rich dark chocolate bar made with organic cocoa.',
    price: 3.29,
    category: 'Snacks',
    stock: 60,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZms81jhKiC0l6-o29wtfWJATm-HMYWsrYXdwuL3YJsvX2sihQTlphVG4&s=10'
  },
  {
    name: 'Sea Salt Potato Chips',
    detail: '100% Pure Vegetarian Sea Salt Potato Chips.',
    description: 'Crispy kettle-cooked potato chips with sea salt.',
    price: 2.79,
    category: 'Snacks',
    stock: 75,
    imageUrl: 'https://ganguram.com/cdn/shop/files/salted-potato-chips-1_37e0e47f-a4fd-482f-afea-fa834645167e.jpg?v=1756974100&width=480'
  },
  {
    name: 'Roasted Pistachios (Salted)',
    detail: '100% Pure Vegetarian Roasted Pistachios (Salted) packaged fresh.',
    description: 'In-shell dry roasted pistachios with sea salt.',
    price: 6.99,
    category: 'Snacks',
    stock: 35,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQTTO0-oJ3dEtbOD2SymuBEQSxx3Ps2acHfrzorVBzzkSG65WXKaeRwqA4&s=10'
  },
  {
    name: 'Organic Dried Mango Slices',
    detail: '100% Pure Vegetarian Organic Dried Mango Slices packaged fresh.',
    description: 'Chewy naturally sweet dried mango strips without added sugar.',
    price: 4.49,
    category: 'Snacks',
    stock: 40,
    imageUrl: 'https://www.spicebloom.co.nz/cdn/shop/files/organic-dried-mango-slices-naturally-sweet-chewy-spicebloom-nz-6830241.png?v=1772544789'
  },
  {
    name: 'Pretzel Crisps (Sea Salt)',
    detail: '100% Pure Vegetarian Pretzel Crisps (Sea Salt) packaged fresh.',
    description: 'Flat-baked crunchy pretzel snacks.',
    price: 2.99,
    category: 'Snacks',
    stock: 60,
    imageUrl: 'https://m.media-amazon.com/images/I/81cPa2XvCtL.jpg'
  },
  {
    name: 'Organic Popcorn Butter Flavor',
    detail: '100% Pure Vegetarian Organic Popcorn Butter Flavor packaged fresh.',
    description: 'Air-popped organic corn with rich vegetarian butter.',
    price: 2.49,
    category: 'Snacks',
    stock: 70,
    imageUrl: 'https://images.albertsons-media.com/is/image/ABS/970476139-C1N1?$ng-ecom-pdp-desktop$&defaultImage=Not_Available'
  },
  {
    name: 'Mixed Berry Granola Bar',
    detail: '100% Pure Vegetarian Mixed Berry Granola Bar packaged fresh.',
    description: 'Whole grain oat bar packed with cranberries and blueberries.',
    price: 3.19,
    category: 'Snacks',
    stock: 50,
    imageUrl: 'https://m.media-amazon.com/images/I/81m-z7Xt79L._AC_UF350,350_QL80_.jpg'
  },

  // Cooking Essentials
  {
    name: 'Extra Virgin Olive Oil',
    detail: '100% Pure Vegetarian Extra Virgin Olive Oil cold pressed.',
    description: 'First cold pressed extra virgin olive oil.',
    price: 8.99,
    category: 'Cooking Essentials',
    stock: 30,
    imageUrl: 'https://www.greendna.in/cdn/shop/products/oliveoil5_1200x1200.jpg?v=1627216046'
  },
  {
    name: 'Pink Himalayan Sea Salt',
    detail: '100% Pure Vegetarian Pink Himalayan Sea Salt.',
    description: '100% natural unrefined pink rock salt.',
    price: 2.99,
    category: 'Cooking Essentials',
    stock: 65,
    imageUrl: 'https://saltopiasalts.com/cdn/shop/files/PINK_HIM_FINE.jpg?v=1768943877'
  },
  {
    name: 'Raw Organic Honey',
    detail: '100% Pure Vegetarian Raw Organic Honey.',
    description: 'Unfiltered, pure wild bee honey jar.',
    price: 7.49,
    category: 'Cooking Essentials',
    stock: 40,
    imageUrl: 'https://5.imimg.com/data5/ANDROID/Default/2020/12/HO/RM/RL/9140838/product-jpeg-500x500.jpg'
  },
  {
    name: 'Whole Black Peppercorns',
    detail: '100% Pure Vegetarian Whole Black Peppercorns.',
    description: 'Aromatic and spicy whole black pepper spice.',
    price: 3.29,
    category: 'Cooking Essentials',
    stock: 50,
    imageUrl: 'https://static.wixstatic.com/media/2b4861_5c24fe5d5cd54a30bf17080a2ade0a1a~mv2.png/v1/fill/w_480,h_480,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/2b4861_5c24fe5d5cd54a30bf17080a2ade0a1a~mv2.png'
  },
  {
    name: 'Cold Pressed Coconut Oil',
    detail: '100% Pure Vegetarian Cold Pressed Coconut Oil.',
    description: 'Pure virgin unrefined coconut cooking oil.',
    price: 6.49,
    category: 'Cooking Essentials',
    stock: 35,
    imageUrl: 'https://www.greendna.in/cdn/shop/products/coconut-oil_11_1200x1200.jpg?v=1593247466'
  },
  {
    name: 'Organic Apple Cider Vinegar',
    detail: '100% Pure Vegetarian Organic Apple Cider Vinegar raw with mother.',
    description: 'Unfiltered organic raw apple cider vinegar.',
    price: 4.49,
    category: 'Cooking Essentials',
    stock: 40,
    imageUrl: 'https://justorganik.com/wp-content/uploads/2024/04/1-acv.jpg'
  },
  {
    name: 'Pure Sesame Oil (Toasted)',
    detail: '100% Pure Vegetarian Pure Sesame Oil (Toasted) pressed fresh.',
    description: 'Rich aromatic toasted sesame oil for Asian cooking.',
    price: 5.99,
    category: 'Cooking Essentials',
    stock: 35,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQzyTjabqbnd1fmLu4wzXv95htBd0d4bM-OfzzTZiDiv-ITA8iM89M5hM8&s=10'
  },
  {
    name: 'Organic Turmeric Powder',
    detail: '100% Pure Vegetarian Organic Turmeric Powder ground from fresh roots.',
    description: 'Vibrant golden turmeric spice rich in curcumin.',
    price: 3.49,
    category: 'Cooking Essentials',
    stock: 60,
    imageUrl: 'https://m.media-amazon.com/images/I/71Oa6UKlnQL._AC_UF350,350_QL80_.jpg'
  },
  {
    name: 'Organic Cumin Seeds',
    detail: '100% Pure Vegetarian Organic Cumin Seeds whole spice.',
    description: 'Earthy aromatic whole cumin seeds for tempering.',
    price: 2.89,
    category: 'Cooking Essentials',
    stock: 55,
    imageUrl: 'https://www.greendna.in/cdn/shop/products/cumin1_1000x.jpg?v=1561041488'
  },
  {
    name: 'Organic Brown Sugar',
    detail: '100% Pure Vegetarian Organic Brown Sugar unrefined.',
    description: 'Moist unrefined cane sugar with natural molasses flavor.',
    price: 2.99,
    category: 'Cooking Essentials',
    stock: 65,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRnQmee09R9Jl7wVKRty-33NNpK2ullGd5ZjHICLIs_B_rx3sivch9oyvf9&s=10'
  },

  // Beverages
  {
    name: 'Sparkling Mineral Water',
    detail: '100% Pure Vegetarian Sparkling Mineral Water.',
    description: 'Refreshing naturally carbonated mineral water.',
    price: 1.99,
    category: 'Beverages',
    stock: 80,
    imageUrl: 'https://m.media-amazon.com/images/I/71KD-4zFo-L._AC_UF894,1000_QL80_.jpg'
  },
  {
    name: 'Cold Pressed Orange Juice',
    detail: '100% Pure Vegetarian Cold Pressed Orange Juice.',
    description: '100% fresh squeezed orange juice, no added sugar.',
    price: 3.99,
    category: 'Beverages',
    stock: 40,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSTmvKrHIECcnqb6ukbJcRHt8vD2j5hlsErdosXd764LRRHAEjrr1YCOMY&s=10'
  },
  {
    name: 'Organic Green Tea Bags',
    detail: '100% Pure Vegetarian Organic Green Tea Bags.',
    description: 'Calming and antioxidant-rich organic green tea.',
    price: 3.49,
    category: 'Beverages',
    stock: 55,
    imageUrl: 'https://organicindia.com/cdn/shop/files/TGTClassic_front.png?v=1765866321'
  },
  {
    name: 'Organic Coconut Water',
    detail: '100% Pure Vegetarian Organic Coconut Water.',
    description: 'Hydrating natural electrolyte coconut water.',
    price: 2.79,
    category: 'Beverages',
    stock: 60,
    imageUrl: 'https://5.imimg.com/data5/SELLER/Default/2023/5/310423979/KC/OP/YY/185379607/organic-coconut-water.JPG'
  },
  {
    name: 'Cold Brew Iced Coffee',
    detail: '100% Pure Vegetarian Cold Brew Iced Coffee.',
    description: 'Smooth 16-hour steep cold brew iced coffee drink.',
    price: 3.49,
    category: 'Beverages',
    stock: 45,
    imageUrl: 'https://cdn.loveandlemons.com/wp-content/uploads/2025/05/how-to-make-iced-coffee-at-home.jpg'
  },
  {
    name: 'Matcha Green Tea Powder',
    detail: '100% Pure Vegetarian Matcha Green Tea Powder ceremonial grade.',
    description: 'Premium Japanese ceremonial grade green tea matcha.',
    price: 8.99,
    category: 'Beverages',
    stock: 30,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQu0k39D8mTMhtT7ZYcnk7_NXB5pLbbxdaQaUKA8DnVA&s'
  },
  {
    name: 'Organic Apple Juice',
    detail: '100% Pure Vegetarian Organic Apple Juice 100% pure juice.',
    description: 'Crisp and sweet 100% organic apple juice.',
    price: 3.79,
    category: 'Beverages',
    stock: 45,
    imageUrl: 'https://i0.wp.com/tonsvalley.shop/wp-content/uploads/2024/08/Bottle-3.png?fit=1254%2C1254&ssl=1'
  },
  {
    name: 'Lemon Ginger Herbal Tea',
    detail: '100% Pure Vegetarian Lemon Ginger Herbal Tea caffeine-free.',
    description: 'Zesty lemon and warming ginger herbal infusion tea.',
    price: 3.49,
    category: 'Beverages',
    stock: 50,
    imageUrl: 'https://twiningsindia.com/cdn/shop/files/Lemon-_-Ginger_1500x.jpg?v=1777617633'
  },
  {
    name: 'Kombucha Ginger Lemon',
    detail: '100% Pure Vegetarian Kombucha Ginger Lemon probiotic beverage.',
    description: 'Fermented sparkling probiotic tea with ginger and lemon.',
    price: 3.99,
    category: 'Beverages',
    stock: 40,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/40332693_4-tetley-kombucha-ginger-lemon-fermented-sparkling-drink.jpg'
  },
  {
    name: 'Pure Almond Milk Chocolate',
    detail: '100% Pure Vegetarian Pure Almond Milk Chocolate plant-based drink.',
    description: 'Rich chocolate flavored creamy almond milk.',
    price: 3.49,
    category: 'Beverages',
    stock: 50,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR24WFGgIIKcWq0dkQyyFWkqJVC78_KAuquBfzN8bkfyA&s=10'
  }
];

const importData = async () => {
    try {
        console.log('Syncing MongoDB database seed products...');

        // Ensure default admin user exists from env variables
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@groceva.com';
        const adminPassword = process.env.ADMIN_PASSWORD || 'admin#4545';

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(adminPassword, salt);

        await User.findOneAndUpdate(
            { email: adminEmail },
            {
                name: 'Admin User',
                email: adminEmail,
                password: hashedPassword,
                role: 'admin'
            },
            { upsert: true, returnDocument: 'after' }
        );

        console.log(`Updating ${productsData.length} products in MongoDB with seed data...`);

        for (const item of productsData) {
            await Product.updateOne(
                { name: item.name },
                { $set: item },
                { upsert: true }
            );
        }

        const totalCount = await Product.countDocuments();
        console.log(`✅ Seed Success: MongoDB updated! Total products: ${totalCount}`);
        process.exit();
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
};

importData();