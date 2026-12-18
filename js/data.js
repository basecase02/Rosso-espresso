/*
  Rosso Espresso: shop details, menu and prices.
  Every price on the site is read from this file, so a price changes in one place.
  Prices are from rossoespresso.com.au and still need confirming with Rosso.
*/
window.ROSSO = {
  shop: {
    name: 'Rosso Espresso',
    street: '89 St Georges Terrace',
    city: 'Perth WA 6000',
    directions: 'https://www.google.com/maps/dir/?api=1&destination=Rosso+Espresso%2C+89+St+Georges+Terrace%2C+Perth+WA+6000',
    instagram: 'https://www.instagram.com/rosso_espresso/',
    facebook: 'https://www.facebook.com/RossoEspresso/',
    timeZone: 'Australia/Perth',
    // Trading hours in minutes after midnight, Perth time (390 = 6:30 am, 840 = 2 pm).
    // To confirm with Rosso: older listings say 6 am to 4 pm.
    hours: { days: [1, 2, 3, 4, 5], open: 390, close: 840 },
    // WA public holidays, when the shop is closed. Check against the WA Government list each year.
    holidays: [
      '2026-01-01', '2026-01-26', '2026-03-02', '2026-04-03', '2026-04-06', '2026-04-27',
      '2026-06-01', '2026-09-28', '2026-12-25', '2026-12-28',
      '2027-01-01', '2027-01-26', '2027-03-01', '2027-03-26', '2027-03-29', '2027-04-26',
      '2027-06-07', '2027-09-27', '2027-12-27', '2027-12-28'
    ],
    keepCupSaving: 0.5
  },

  menu: {
    hot: {
      fr: 'Le chaud',
      en: 'Hot drinks',
      sizes: ['Small', 'Regular', 'Large'],
      items: [
        { id: 'milk', names: ['Flat white', 'Cappuccino', 'Latte'], prices: [5.0, 5.7, 6.7] },
        { id: 'long-black', names: ['Long black'], prices: [4.8, 5.8, 6.3] },
        { id: 'mocha-chai', names: ['Mocha', 'Chai latte', 'Long macchiato'], prices: [5.8, 6.3, 7.3] },
        { id: 'hot-chocolate', names: ['Hot chocolate'], prices: [5.3, 5.8, 6.8] }
      ]
    },
    short: {
      fr: 'Le court',
      en: 'Short and strong, one size',
      items: [
        { id: 'espresso', names: ['Espresso'], price: 4.3 },
        { id: 'piccolo', names: ['Piccolo', 'Short macchiato'], price: 4.8 }
      ]
    },
    cold: {
      fr: 'Le froid',
      en: 'Cold drinks',
      items: [
        { id: 'iced', names: ['Iced latte', 'Iced mocha', 'Iced tea'], size: '500 ml', price: 9.5 },
        { id: 'smoothies', names: ['Smoothies'], options: ['banana', 'berries', 'green', 'mango'], size: '500 ml', price: 9.5 },
        { id: 'milkshakes', names: ['Milkshakes'], options: ['chocolate', 'vanilla', 'strawberry', 'caramel'], size: '500 ml', price: 9.0 },
        { id: 'juice', names: ['Freshly squeezed juice'], size: '500 ml', price: 9.5 },
        { id: 'still', names: ['Still water'], size: '600 ml', price: 3.5 },
        { id: 'sparkling', names: ['Sparkling water'], size: '600 ml', price: 4.5 },
        { id: 'capi', names: ['Capi sparkling'], size: '250 ml', price: 4.5 },
        { id: 'soft', names: ['Bottled soft drink'], size: '', price: 4.0 }
      ]
    },
    extras: {
      fr: 'Les extras',
      en: 'Extras',
      price: 1.0,
      items: ['Decaf', 'Lactose-free milk', 'Soy milk', 'Almond milk', 'Oat milk', 'Syrup']
    }
  },

  // The five drinks in the switcher. "menu" points at the menu item that holds the price.
  drinks: [
    {
      id: 'flat-white', menu: 'milk', name: 'Flat white', fr: 'Le flat white',
      note: 'A double shot under fine, silky milk.',
      img: 'assets/drinks/flat-white.webp', alt: 'A flat white with a latte-art heart, in a red cup on a silver saucer'
    },
    {
      id: 'long-black', menu: 'long-black', name: 'Long black', fr: 'Le long black',
      note: 'Double shot over hot water, crema on top.',
      img: 'assets/drinks/long-black.webp', alt: 'A long black with golden crema, in a red cup on a silver saucer'
    },
    {
      id: 'mocha', menu: 'mocha-chai', name: 'Mocha', fr: 'Le moka',
      note: 'Espresso, dark chocolate, steamed milk.',
      img: 'assets/drinks/mocha.webp', alt: 'A mocha in a glass mug, chocolate at the bottom and cocoa-dusted foam on top'
    },
    {
      id: 'iced-latte', menu: 'iced', name: 'Iced latte', fr: 'Le latte glacé',
      note: 'Espresso poured over ice and cold milk.',
      img: 'assets/drinks/iced-latte.webp', alt: 'An iced latte in a tall glass, espresso swirling into milk and ice'
    },
    {
      id: 'berry-smoothie', menu: 'smoothies', name: 'Berry smoothie', fr: 'Le smoothie aux fruits rouges',
      note: 'Mixed berries, blended cold to order.',
      img: 'assets/drinks/berry-smoothie.webp', alt: 'A berry smoothie in a tall glass, topped with berries and mint'
    }
  ],

  loyalty: {
    stamps: 7,        // coffees to fill a card; the next one is free
    habitue: 5,       // full cards before L'Habitué
    freeUpTo: 'regular'
  }
};
