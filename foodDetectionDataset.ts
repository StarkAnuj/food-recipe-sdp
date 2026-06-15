
export interface FoodCategoryDefinition {
  category: string;
  items: string[];
  modifiers: string[];
  typicalStates: string[];
  typicalPackaging: string[];
}

export const CATEGORY_DEFINITIONS: FoodCategoryDefinition[] = [
  {
    category: 'Fruits',
    items: [
      'Apple', 'Banana', 'Orange', 'Lemon', 'Lime',
      'Grapes', 'Strawberry', 'Blueberry', 'Mango', 'Pineapple'
    ],
    modifiers: ['Fresh', 'Frozen', 'Dried', 'Canned', 'Organic'],
    typicalStates: ['fresh', 'sliced', 'diced', 'frozen', 'dried'],
    typicalPackaging: ['loose', 'bagged', 'clamshell', 'canned', 'frozen bag'],
  },
  {
    category: 'Vegetables',
    items: [
      'Tomato', 'Onion', 'Garlic', 'Potato', 'Carrot',
      'Bell Pepper', 'Cucumber', 'Zucchini', 'Eggplant', 'Broccoli'
    ],
    modifiers: ['Fresh', 'Frozen', 'Chopped', 'Diced', 'Sliced'],
    typicalStates: ['fresh', 'chopped', 'sliced', 'diced', 'frozen'],
    typicalPackaging: ['loose', 'bagged', 'tray', 'frozen bag'],
  },
  {
    category: 'Leafy Greens',
    items: [
      'Spinach', 'Kale', 'Lettuce', 'Arugula', 'Cabbage',
      'Bok Choy', 'Romaine', 'Swiss Chard', 'Collard Greens', 'Mustard Greens'
    ],
    modifiers: ['Fresh', 'Baby', 'Washed', 'Chopped', 'Frozen'],
    typicalStates: ['fresh', 'chopped', 'washed', 'frozen'],
    typicalPackaging: ['bagged', 'bunched', 'clamshell', 'frozen bag'],
  },
  {
    category: 'Eggs & Alternatives',
    items: ['Chicken Egg', 'Duck Egg', 'Quail Egg', 'Egg Whites', 'Egg Substitute'],
    modifiers: ['Fresh', 'Organic', 'Large', 'Cage-Free', 'Pasteurized'],
    typicalStates: ['whole', 'liquid', 'whites', 'yolks'],
    typicalPackaging: ['carton', 'tray', 'bottle'],
  },
  {
    category: 'Mushrooms',
    items: ['Button Mushroom', 'Cremini', 'Portobello', 'Shiitake', 'Oyster Mushroom'],
    modifiers: ['Fresh', 'Dried', 'Sliced', 'Organic', 'Wild'],
    typicalStates: ['fresh', 'dried', 'sliced', 'whole'],
    typicalPackaging: ['clamshell', 'loose', 'tray'],
  },
  {
    category: 'Seeds',
    items: ['Chia Seeds', 'Flax Seeds', 'Hemp Hearts', 'Pumpkin Seeds', 'Sunflower Seeds'],
    modifiers: ['Raw', 'Roasted', 'Organic', 'Salted'],
    typicalStates: ['whole', 'ground', 'roasted'],
    typicalPackaging: ['bag', 'jar', 'pouch'],
  },
  {
    category: 'Plant Proteins',
    items: ['Tofu', 'Tempeh', 'Seitan', 'Edamame', 'TVP'],
    modifiers: ['Firm', 'Extra Firm', 'Silken', 'Smoked', 'Marinated'],
    typicalStates: ['block', 'crumbled', 'sliced'],
    typicalPackaging: ['vacuum pack', 'tub', 'box'],
  },
  {
    category: 'Alternative Sweeteners',
    items: ['Agave Nectar', 'Molasses', 'Stevia', 'Monk Fruit', 'Coconut Sugar'],
    modifiers: ['Raw', 'Pure', 'Organic', 'Dark', 'Light'],
    typicalStates: ['liquid', 'granulated', 'powdered'],
    typicalPackaging: ['bottle', 'jar', 'bag'],
  },
  {
    category: 'Spreads',
    items: ['Peanut Butter', 'Almond Butter', 'Hazelnut Spread', 'Fruit Jam', 'Marmalade'],
    modifiers: ['Creamy', 'Crunchy', 'Natural', 'Organic', 'Sugar-Free'],
    typicalStates: ['spreadable', 'thick'],
    typicalPackaging: ['jar', 'tub', 'squeeze bottle'],
  },
  {
    category: 'Vinegars',
    items: ['Balsamic Vinegar', 'Apple Cider Vinegar', 'Rice Vinegar', 'White Vinegar', 'Red Wine Vinegar'],
    modifiers: ['Aged', 'Organic', 'Unfiltered'],
    typicalStates: ['liquid'],
    typicalPackaging: ['bottle', 'jug'],
  },
  {
    category: 'Specialty Flours',
    items: ['Almond Flour', 'Coconut Flour', 'Chickpea Flour', 'Oat Flour', 'Rice Flour'],
    modifiers: ['Fine', 'Organic', 'Gluten-Free'],
    typicalStates: ['powdered'],
    typicalPackaging: ['bag', 'box'],
  },
  {
    category: 'Thickeners',
    items: ['Tapioca Starch', 'Xanthan Gum', 'Gelatin', 'Pectin', 'Cream of Tartar'],
    modifiers: ['Pure', 'Organic', 'Vegan'],
    typicalStates: ['powdered', 'granules'],
    typicalPackaging: ['jar', 'box', 'packet'],
  },
  {
    category: 'Stocks & Broths',
    items: ['Chicken Stock', 'Beef Broth', 'Vegetable Broth', 'Bone Broth', 'Dashi'],
    modifiers: ['Low Sodium', 'Organic', 'Concentrated'],
    typicalStates: ['liquid', 'paste', 'cube'],
    typicalPackaging: ['carton', 'can', 'jar'],
  },
  {
    category: 'Canned Vegetables',
    items: ['Canned Corn', 'Canned Peas', 'Canned Green Beans', 'Canned Beets', 'Canned Mushrooms'],
    modifiers: ['Sliced', 'Diced', 'Whole', 'Organic'],
    typicalStates: ['canned', 'sliced', 'diced'],
    typicalPackaging: ['can', 'jar'],
  },
  {
    category: 'Canned Fruits',
    items: ['Canned Peaches', 'Canned Pineapple', 'Canned Pears', 'Canned Mandarin', 'Canned Cherries'],
    modifiers: ['In Syrup', 'In Juice', 'Sliced', 'Diced'],
    typicalStates: ['canned', 'sliced', 'diced'],
    typicalPackaging: ['can', 'jar'],
  },
  {
    category: 'Fermented Foods',
    items: ['Kimchi', 'Sauerkraut', 'Miso Paste', 'Natto', 'Pickled Ginger'],
    modifiers: ['Spicy', 'Traditional', 'Organic', 'Raw'],
    typicalStates: ['fresh', 'fermented'],
    typicalPackaging: ['jar', 'tub', 'vacuum pack'],
  },
  {
    category: 'International Noodles',
    items: ['Ramen', 'Udon', 'Soba', 'Rice Vermicelli', 'Glass Noodles'],
    modifiers: ['Dry', 'Fresh', 'Instant', 'Organic'],
    typicalStates: ['dry', 'fresh'],
    typicalPackaging: ['bag', 'box', 'tray'],
  },
  {
    category: 'Deli Meats',
    items: ['Salami', 'Pepperoni', 'Roast Beef Deli', 'Turkey Deli', 'Bologna'],
    modifiers: ['Sliced', 'Smoked', 'Shaved', 'Organic'],
    typicalStates: ['sliced', 'shaved'],
    typicalPackaging: ['vacuum pack', 'tray'],
  },
  {
    category: 'Cereals',
    items: ['Corn Flakes', 'Granola', 'Muesli', 'Bran Flakes', 'Oatmeal'],
    modifiers: ['Whole Grain', 'Sugar-Free', 'Organic'],
    typicalStates: ['dry', 'toasted'],
    typicalPackaging: ['box', 'bag'],
  },
  {
    category: 'Baking Chocolate',
    items: ['Dark Chocolate', 'Milk Chocolate', 'White Chocolate', 'Cocoa Nibs', 'Chocolate Chips'],
    modifiers: ['Unsweetened', 'Semisweet', '70% Cocoa', 'Organic'],
    typicalStates: ['bar', 'chips', 'powdered'],
    typicalPackaging: ['wrapper', 'bag', 'box'],
  },
  {
    category: 'Root Vegetables',
    items: ['Sweet Potato', 'Radish', 'Turnip', 'Beetroot', 'Parsnip'],
    modifiers: ['Fresh', 'Organic', 'Large'],
    typicalStates: ['fresh', 'whole', 'sliced'],
    typicalPackaging: ['loose', 'bag'],
  },
  {
    category: 'Winter Squashes',
    items: ['Butternut Squash', 'Pumpkin', 'Spaghetti Squash', 'Acorn Squash', 'Kabocha'],
    modifiers: ['Fresh', 'Organic', 'Whole'],
    typicalStates: ['fresh', 'whole', 'cubed'],
    typicalPackaging: ['loose', 'tray'],
  },
  {
    category: 'Chilies',
    items: ['Jalapeño', 'Habanero', 'Serrano', 'Poblano', 'Thai Chili'],
    modifiers: ['Fresh', 'Dried', 'Smoked', 'Spicy'],
    typicalStates: ['fresh', 'dried', 'whole'],
    typicalPackaging: ['loose', 'clamshell', 'bag'],
  },
  {
    category: 'Alliums',
    items: ['Leeks', 'Shallots', 'Scallions', 'Pearl Onions', 'Red Onion'],
    modifiers: ['Fresh', 'Organic', 'Bunched'],
    typicalStates: ['fresh', 'whole', 'chopped'],
    typicalPackaging: ['loose', 'bag', 'bunched'],
  },
  {
    category: 'Stone Fruits',
    items: ['Peach', 'Nectarine', 'Plum', 'Cherry', 'Apricot'],
    modifiers: ['Fresh', 'Ripe', 'Organic'],
    typicalStates: ['fresh', 'whole', 'sliced'],
    typicalPackaging: ['loose', 'bag', 'clamshell'],
  },
  {
    category: 'Berries',
    items: ['Raspberry', 'Blackberry', 'Cranberry', 'Gooseberry', 'Elderberry'],
    modifiers: ['Fresh', 'Frozen', 'Organic'],
    typicalStates: ['fresh', 'frozen'],
    typicalPackaging: ['clamshell', 'bag'],
  },
  {
    category: 'Citrus',
    items: ['Grapefruit', 'Pomelo', 'Kumquat', 'Tangerine', 'Clementine'],
    modifiers: ['Fresh', 'Seedless', 'Organic'],
    typicalStates: ['fresh', 'whole'],
    typicalPackaging: ['loose', 'bag'],
  },
  {
    category: 'Melons',
    items: ['Watermelon', 'Cantaloupe', 'Honeydew', 'Galia Melon', 'Canary Melon'],
    modifiers: ['Fresh', 'Seedless', 'Organic'],
    typicalStates: ['fresh', 'whole', 'sliced', 'diced'],
    typicalPackaging: ['loose', 'tray'],
  },
  {
    category: 'Tropical Fruits',
    items: ['Dragon Fruit', 'Passion Fruit', 'Guava', 'Lychee', 'Kiwi'],
    modifiers: ['Fresh', 'Ripe', 'Organic'],
    typicalStates: ['fresh', 'whole', 'sliced'],
    typicalPackaging: ['loose', 'clamshell'],
  },
  {
    category: 'Microgreens',
    items: ['Alfalfa Sprouts', 'Bean Sprouts', 'Broccoli Sprouts', 'Pea Shoots', 'Radish Sprouts'],
    modifiers: ['Fresh', 'Organic', 'Washed'],
    typicalStates: ['fresh'],
    typicalPackaging: ['clamshell', 'bag'],
  },
  {
    category: 'Prepared Pastes',
    items: ['Tomato Paste', 'Curry Paste', 'Harissa', 'Wasabi', 'Anchovy Paste'],
    modifiers: ['Spicy', 'Mild', 'Organic'],
    typicalStates: ['thick', 'paste'],
    typicalPackaging: ['jar', 'tin', 'tub'],
  },
  {
    category: 'Baking Extras',
    items: ['Raisins', 'Dried Cranberries', 'Shredded Coconut', 'Sprinkles', 'Food Coloring'],
    modifiers: ['Unsweetened', 'Toasted', 'Organic'],
    typicalStates: ['dry', 'shredded', 'liquid'],
    typicalPackaging: ['bag', 'box', 'bottle'],
  },
  {
    category: 'Cooking Liquids',
    items: ['Marsala Wine', 'Cooking Sherry', 'Mirin', 'Shaoxing Wine', 'Coconut Milk'],
    modifiers: ['Organic', 'Full Fat', 'Low Fat'],
    typicalStates: ['liquid'],
    typicalPackaging: ['bottle', 'can', 'carton'],
  },
  {
    category: 'Herbs',
    items: [
      'Basil', 'Cilantro', 'Parsley', 'Mint', 'Dill',
      'Rosemary', 'Thyme', 'Oregano', 'Chives', 'Sage'
    ],
    modifiers: ['Fresh', 'Dried', 'Chopped', 'Organic'],
    typicalStates: ['fresh', 'dried', 'chopped'],
    typicalPackaging: ['bunched', 'clamshell', 'jar', 'bagged'],
  },
  {
    category: 'Meat',
    items: [
      'Beef', 'Pork', 'Lamb', 'Sausage', 'Bacon',
      'Ham', 'Prosciutto', 'Ground Beef', 'Ground Pork', 'Brisket'
    ],
    modifiers: ['Fresh', 'Frozen', 'Ground', 'Smoked', 'Sliced'],
    typicalStates: ['fresh', 'frozen', 'sliced', 'ground', 'smoked'],
    typicalPackaging: ['tray', 'vacuum pack', 'butcher paper', 'frozen pack'],
  },
  {
    category: 'Poultry',
    items: [
      'Chicken Breast', 'Chicken Thigh', 'Chicken Wing', 'Chicken Drumstick', 'Whole Chicken',
      'Turkey Breast', 'Ground Turkey', 'Duck Breast', 'Quail', 'Chicken Liver'
    ],
    modifiers: ['Fresh', 'Frozen', 'Ground', 'Smoked', 'Sliced'],
    typicalStates: ['fresh', 'frozen', 'sliced', 'ground', 'smoked'],
    typicalPackaging: ['tray', 'vacuum pack', 'butcher paper', 'frozen pack'],
  },
  {
    category: 'Seafood',
    items: [
      'Salmon', 'Tuna', 'Shrimp', 'Cod', 'Tilapia',
      'Sardines', 'Mussels', 'Scallops', 'Crab', 'Squid'
    ],
    modifiers: ['Fresh', 'Frozen', 'Smoked', 'Canned', 'Cooked'],
    typicalStates: ['fresh', 'frozen', 'smoked', 'canned', 'cooked'],
    typicalPackaging: ['tray', 'vacuum pack', 'frozen bag', 'can'],
  },
  {
    category: 'Dairy',
    items: [
      'Milk', 'Yogurt', 'Butter', 'Cheddar Cheese', 'Mozzarella',
      'Parmesan', 'Cream', 'Sour Cream', 'Cottage Cheese', 'Cream Cheese'
    ],
    modifiers: ['Whole', 'Low Fat', 'Skim', 'Cultured', 'Shredded'],
    typicalStates: ['fresh', 'chilled', 'cultured', 'shredded'],
    typicalPackaging: ['carton', 'bottle', 'tub', 'block', 'bag'],
  },
  {
    category: 'Grains',
    items: [
      'Rice', 'Pasta', 'Bread', 'Flour', 'Oats',
      'Quinoa', 'Couscous', 'Cornmeal', 'Tortilla', 'Barley'
    ],
    modifiers: ['Whole Grain', 'White', 'Brown', 'Cooked', 'Dry'],
    typicalStates: ['dry', 'cooked', 'toasted'],
    typicalPackaging: ['bag', 'box', 'sack', 'loaf'],
  },
  {
    category: 'Legumes',
    items: [
      'Chickpeas', 'Lentils', 'Black Beans', 'Kidney Beans', 'Pinto Beans',
      'White Beans', 'Split Peas', 'Soybeans', 'Green Peas', 'Black Eyed Peas'
    ],
    modifiers: ['Dried', 'Cooked', 'Canned', 'Soaked'],
    typicalStates: ['dry', 'cooked', 'canned', 'soaked'],
    typicalPackaging: ['bag', 'can', 'jar'],
  },
  {
    category: 'Bakery',
    items: [
      'Baguette', 'Pita', 'Naan', 'Bagel', 'Croissant',
      'Muffin', 'Brioche', 'Sourdough', 'Wrap', 'Crackers'
    ],
    modifiers: ['Fresh', 'Toasted', 'Frozen', 'Whole Wheat'],
    typicalStates: ['fresh', 'toasted', 'frozen'],
    typicalPackaging: ['bag', 'box', 'wrapper'],
  },
  {
    category: 'Spices',
    items: [
      'Cumin', 'Turmeric', 'Paprika', 'Chili Powder', 'Black Pepper',
      'Cinnamon', 'Coriander', 'Cardamom', 'Nutmeg', 'Garam Masala'
    ],
    modifiers: ['Ground', 'Whole', 'Smoked'],
    typicalStates: ['ground', 'whole', 'powdered'],
    typicalPackaging: ['jar', 'pouch', 'tin'],
  },
  {
    category: 'Oils',
    items: [
      'Olive Oil', 'Vegetable Oil', 'Canola Oil', 'Sesame Oil', 'Coconut Oil',
      'Avocado Oil', 'Sunflower Oil', 'Peanut Oil', 'Ghee', 'Butter Oil'
    ],
    modifiers: ['Extra Virgin', 'Cold Pressed', 'Light'],
    typicalStates: ['liquid', 'solid'],
    typicalPackaging: ['bottle', 'jar', 'tin'],
  },
  {
    category: 'Sauces',
    items: [
      'Soy Sauce', 'Tomato Sauce', 'Hot Sauce', 'Vinegar', 'Mayonnaise',
      'Mustard', 'Ketchup', 'Fish Sauce', 'Worcestershire', 'Barbecue Sauce'
    ],
    modifiers: ['Spicy', 'Low Sodium', 'Sweet'],
    typicalStates: ['liquid', 'thick'],
    typicalPackaging: ['bottle', 'jar', 'sachet'],
  },
  {
    category: 'Nuts',
    items: [
      'Almonds', 'Walnuts', 'Cashews', 'Pistachios', 'Pecans',
      'Hazelnuts', 'Macadamia', 'Pine Nuts', 'Brazil Nuts', 'Peanuts'
    ],
    modifiers: ['Raw', 'Roasted', 'Salted'],
    typicalStates: ['whole', 'chopped', 'roasted'],
    typicalPackaging: ['bag', 'jar', 'pouch'],
  },
  {
    category: 'Snacks',
    items: [
      'Potato Chips', 'Pretzels', 'Popcorn', 'Granola Bar', 'Rice Cake',
      'Trail Mix', 'Chocolate Bar', 'Protein Bar', 'Dried Fruit Mix', 'Corn Chips'
    ],
    modifiers: ['Baked', 'Spicy', 'Family Size'],
    typicalStates: ['dry', 'crunchy'],
    typicalPackaging: ['bag', 'box', 'wrapper'],
  },
  {
    category: 'Pantry Staples',
    items: [
      'Sugar', 'Salt', 'Baking Powder', 'Baking Soda', 'Honey',
      'Maple Syrup', 'Cocoa Powder', 'Cornstarch', 'Yeast', 'Stock Cubes'
    ],
    modifiers: ['Refined', 'Unrefined', 'Organic', 'Fortified'],
    typicalStates: ['powdered', 'granulated', 'liquid'],
    typicalPackaging: ['box', 'bag', 'jar', 'packet'],
  },
  {
    category: 'Beverages',
    items: [
      'Milk Tea', 'Coffee', 'Green Tea', 'Orange Juice', 'Apple Juice',
      'Soda', 'Sparkling Water', 'Sports Drink', 'Iced Tea', 'Kombucha'
    ],
    modifiers: ['Unsweetened', 'Sweetened', 'Diet', 'Sparkling', 'Chilled'],
    typicalStates: ['liquid', 'carbonated', 'chilled'],
    typicalPackaging: ['bottle', 'can', 'carton'],
  },
  {
    category: 'Condiments',
    items: [
      'Salsa', 'Relish', 'Pickles', 'Chutney', 'Pesto',
      'Tahini', 'Hummus', 'Aioli', 'Sriracha', 'Chili Paste'
    ],
    modifiers: ['Spicy', 'Smoky', 'Low Sodium', 'Garlic', 'Mild'],
    typicalStates: ['thick', 'spreadable'],
    typicalPackaging: ['jar', 'tub', 'bottle'],
  },
  {
    category: 'Frozen Foods',
    items: [
      'Frozen Pizza', 'Frozen Vegetables', 'Frozen Berries', 'Frozen Dumplings', 'Frozen Fries',
      'Frozen Waffles', 'Frozen Nuggets', 'Frozen Fish Sticks', 'Frozen Stir Fry Mix', 'Frozen Yogurt'
    ],
    modifiers: ['Frozen', 'Family Size', 'Ready to Cook', 'Pre-seasoned', 'Quick Heat'],
    typicalStates: ['frozen'],
    typicalPackaging: ['box', 'bag'],
  },
];

const CATEGORY_EXPIRY_DAYS: Record<string, number> = {
  'Fruits': 7,
  'Vegetables': 7,
  'Leafy Greens': 4,
  'Eggs & Alternatives': 21,
  'Mushrooms': 5,
  'Seeds': 180,
  'Plant Proteins': 7,
  'Alternative Sweeteners': 365,
  'Spreads': 90,
  'Vinegars': 730,
  'Specialty Flours': 180,
  'Thickeners': 365,
  'Stocks & Broths': 5,
  'Canned Vegetables': 540,
  'Canned Fruits': 540,
  'Fermented Foods': 30,
  'International Noodles': 270,
  'Deli Meats': 5,
  'Cereals': 240,
  'Baking Chocolate': 365,
  'Root Vegetables': 14,
  'Winter Squashes': 30,
  'Chilies': 7,
  'Alliums': 14,
  'Stone Fruits': 5,
  'Berries': 4,
  'Citrus': 14,
  'Melons': 7,
  'Tropical Fruits': 6,
  'Microgreens': 3,
  'Prepared Pastes': 21,
  'Baking Extras': 270,
  'Cooking Liquids': 180,
  'Herbs': 5,
  'Meat': 3,
  'Poultry': 2,
  'Seafood': 2,
  'Dairy': 10,
  'Grains': 365,
  'Legumes': 365,
  'Bakery': 5,
  'Spices': 365,
  'Oils': 365,
  'Sauces': 180,
  'Nuts': 180,
  'Snacks': 120,
  'Pantry Staples': 365,
  'Beverages': 30,
  'Condiments': 180,
  'Frozen Foods': 180,
};

const normalize = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ');

const CATEGORY_ALIAS_TO_DATASET: Record<string, string> = {
  'fruit': 'Fruits',
  'fruits': 'Fruits',
  'vegetable': 'Vegetables',
  'vegetables': 'Vegetables',
  'leafy green': 'Leafy Greens',
  'leafy greens': 'Leafy Greens',
  'egg': 'Eggs & Alternatives',
  'eggs': 'Eggs & Alternatives',
  'mushroom': 'Mushrooms',
  'mushrooms': 'Mushrooms',
  'seed': 'Seeds',
  'seeds': 'Seeds',
  'plant protein': 'Plant Proteins',
  'plant proteins': 'Plant Proteins',
  'herb': 'Herbs',
  'herbs': 'Herbs',
  'meat': 'Meat',
  'poultry': 'Poultry',
  'seafood': 'Seafood',
  'dairy': 'Dairy',
  'grain': 'Grains',
  'grains': 'Grains',
  'legume': 'Legumes',
  'legumes': 'Legumes',
  'bakery': 'Bakery',
  'spice': 'Spices',
  'spices': 'Spices',
  'oil': 'Oils',
  'oils': 'Oils',
  'sauce': 'Sauces',
  'sauces': 'Sauces',
  'nut': 'Nuts',
  'nuts': 'Nuts',
  'snack': 'Snacks',
  'snacks': 'Snacks',
  'pantry': 'Pantry Staples',
  'pantry staple': 'Pantry Staples',
  'pantry staples': 'Pantry Staples',
  'beverage': 'Beverages',
  'beverages': 'Beverages',
  'drink': 'Beverages',
  'drinks': 'Beverages',
  'condiment': 'Condiments',
  'condiments': 'Condiments',
  'frozen food': 'Frozen Foods',
  'frozen foods': 'Frozen Foods',
};

const singularize = (value: string): string => {
  if (value.endsWith('ies') && value.length > 3) {
    return `${value.slice(0, -3)}y`;
  }
  if (value.endsWith('es') && value.length > 3) {
    return value.slice(0, -2);
  }
  if (value.endsWith('s') && value.length > 2) {
    return value.slice(0, -1);
  }
  return value;
};

const getNameCandidates = (ingredientName: string): string[] => {
  const base = normalize(ingredientName);
  const singular = singularize(base);
  const withoutDescriptors = base
    .replace(/\b(fresh|raw|ripe|chopped|diced|sliced|frozen|organic)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const singularWithoutDescriptors = singularize(withoutDescriptors);

  return Array.from(new Set([base, singular, withoutDescriptors, singularWithoutDescriptors].filter(Boolean)));
};

export const INGREDIENT_EXPIRY_DAYS: Record<string, number> = CATEGORY_DEFINITIONS.reduce(
  (acc, definition) => {
    const shelfLifeDays = CATEGORY_EXPIRY_DAYS[definition.category] ?? 7;
    definition.items.forEach((item) => {
      acc[normalize(item)] = shelfLifeDays;
    });
    return acc;
  },
  {} as Record<string, number>
);

const INGREDIENT_KEYS = Object.keys(INGREDIENT_EXPIRY_DAYS);

const findFuzzyIngredientMatch = (candidates: string[]): string | null => {
  let bestMatch: { key: string; score: number } | null = null;

  for (const candidate of candidates) {
    for (const key of INGREDIENT_KEYS) {
      let score = 0;

      if (candidate === key) {
        score = 100 + key.length;
      } else if (` ${candidate} `.includes(` ${key} `)) {
        score = 60 + key.length;
      } else if (` ${key} `.includes(` ${candidate} `)) {
        score = 35 + candidate.length;
      }

      if (!bestMatch || score > bestMatch.score) {
        bestMatch = score > 0 ? { key, score } : bestMatch;
      }
    }
  }

  return bestMatch?.key ?? null;
};

const resolveCategoryName = (category?: string): string | null => {
  if (!category) return null;
  const normalizedCategory = normalize(category);

  const directMatch = Object.keys(CATEGORY_EXPIRY_DAYS).find(
    (datasetCategory) => normalize(datasetCategory) === normalizedCategory
  );
  if (directMatch) {
    return directMatch;
  }

  if (CATEGORY_ALIAS_TO_DATASET[normalizedCategory]) {
    return CATEGORY_ALIAS_TO_DATASET[normalizedCategory];
  }

  return null;
};

export const getIngredientShelfLifeDays = (ingredientName: string, category?: string): number => {
  const candidates = getNameCandidates(ingredientName);

  for (const candidate of candidates) {
    const fromItemMap = INGREDIENT_EXPIRY_DAYS[candidate];
    if (typeof fromItemMap === 'number') {
      return fromItemMap;
    }
  }

  const fuzzyMatchKey = findFuzzyIngredientMatch(candidates);
  if (fuzzyMatchKey) {
    return INGREDIENT_EXPIRY_DAYS[fuzzyMatchKey];
  }

  const resolvedCategory = resolveCategoryName(category);
  if (resolvedCategory && typeof CATEGORY_EXPIRY_DAYS[resolvedCategory] === 'number') {
    return CATEGORY_EXPIRY_DAYS[resolvedCategory];
  }

  return 7;
};

const toIsoDate = (value: Date): string => {
  const year = value.getFullYear();
  const month = `${value.getMonth() + 1}`.padStart(2, '0');
  const day = `${value.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getIngredientExpiryDate = (
  ingredientName: string,
  addedDate?: string,
  category?: string
): string => {
  const shelfLifeDays = getIngredientShelfLifeDays(ingredientName, category);
  const baseDate = addedDate ? new Date(addedDate) : new Date();

  if (Number.isNaN(baseDate.getTime())) {
    const fallback = new Date();
    fallback.setDate(fallback.getDate() + shelfLifeDays);
    return toIsoDate(fallback);
  }

  baseDate.setDate(baseDate.getDate() + shelfLifeDays);
  return toIsoDate(baseDate);
};
