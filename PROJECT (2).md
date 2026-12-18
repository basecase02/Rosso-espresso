# Rosso Espresso: website prototype

A two-page, phone-first concept site for Rosso Espresso, 89 St Georges Terrace, Perth. French in character, red and black, premium, with a loyalty card at its centre.

**Status:** plan for review. Nothing is designed or built yet.
**Scope:** clickable prototype. No real accounts, payments or customer data.

| Page | File | Job |
|---|---|---|
| 1. Home | `index.html` | Make people want a coffee, show the menu, get them to the shop |
| 2. Loyalty | `fidelite.html` | Get people to join, then show their card |

Menu, story and visit details are sections of Home, not extra pages.

---

## 1. Who it is for

City workers on St Georges Terrace, on a phone, often walking, often before 9 am. They want three things:

1. Is it open, and where is it?
2. What can I get, and what does it cost?
3. How close am I to my free coffee?

Each must be answerable within one tap of opening the site.

## 2. Design direction: Paris, early 1970s

The Rosso logo is wide, rounded and engineered. It looks closer to French design of the Concorde and Citroën era than to an old bistro sign. So the site is a **sleek 1970s Paris espresso bar**: red lacquer, black, polished metal, large curved type.

This keeps it French without the clichés. **Do not use:** Eiffel Tower, berets, tricolour stripes, script fonts, cream paper textures, sepia.

Where the French feeling comes from:

- Short French headings with plain English beside them, so nobody gets lost
- Café habits: *la carte*, *le comptoir*, the numbered loyalty card, times written as 6h30
- Red lacquer and metal surfaces, as on an espresso machine

### Colour

| Name | Hex | Source | Use |
|---|---|---|---|
| Noir | `#222222` | Sampled from the logo file | Main dark background |
| Argent | `#C8C8C8` | Sampled from the logo file | Logo, secondary text on black, metal details |
| Rouge | `#B5121B` | **Proposed**, needs matching to Rosso's real red | Full-width sections, main buttons, stamps |
| Grenat | `#7A0C13` | Derived from Rouge | Shadow and depth on red |
| Blanc | `#F4F4F2` | Proposed | Main text on dark and red, light sections |

Red is used as **whole surfaces**, not small accents on black. Think of a red wall, then a black wall.

Contrast rules (WCAG AA needs 4.5:1 for normal text):

| Pair | Ratio | Verdict |
|---|---|---|
| Blanc on Noir | 14.5 | Use freely |
| Argent on Noir | 9.5 | Use freely |
| Blanc on Rouge | 6.2 | Use freely |
| Argent on Rouge | 4.1 | Large text only |
| Rouge on Noir | 2.3 | **Never for text or icons** |

### Type

| Role | Typeface | Why |
|---|---|---|
| Headlines, drink names | **Syne**, ExtraBold | Very wide, drawn for a Paris-area art centre; echoes the ROSSO lettering |
| Everything else | **Encode Sans**, Semi Condensed for prices | Narrow and clear; echoes the ESPRESSO line under the logo |

Both are free on Google Fonts and cover French accents. Body text is 17px on phones, never under 14px. Headlines are sentence case.

### Logo

Use the real logo unaltered, never retyped in another font. The current site has a white PNG; ask Rosso for a vector file.

---

## 3. What we take from the references

| Reference | Take | Change for Rosso |
|---|---|---|
| Pour / Play (grinder) | Beans falling from the top; product in the centre with the headline split around it | Beans fall into a red cup. Own words, own layout |
| Glacé (iced matcha) | Giant faded word behind the drink; one hero drink; small thumbnails to switch | Word is the drink's name. Swipe instead of click. Price and size shown with it |

We borrow how they move, not their artwork or copy.

### The signature moment

**The cup becomes the stamp.** Beans fall into a red cup in the hero. At the loyalty section the same cup turns to face you from above, becomes a red circle, and lands as the first stamp on the card. It ties the coffee to the loyalty card, and it is the one big effect on the site.

---

## 4. Phone-first rules

Design at **390 × 844** first, check at 360 wide, then expand to desktop. Desktop is the adaptation.

- **Bottom bar, always in thumb reach:** Menu, My card, Directions
- Tap targets at least 48px, with 8px between them
- Swipe for drinks, with visible thumbnails so swiping is never the only way
- No feature depends on hover
- No sideways page scroll; nothing hidden behind the notch or home bar
- Page scroll is never hijacked or slowed
- First view loads in under 2.5 seconds on 4G; under 1 MB before scrolling
- Images in AVIF or WebP at phone sizes; no autoplay video on phones
- Fewer falling beans on phones (about 14, against 40 on desktop)

---

## 5. Page 1: Home

```
PHONE                         DESKTOP
+--------------------+        +--------------------------------------+
| ROSSO       Open   |        | ROSSO       Menu  Card  Visit   Open |
|                    |        |                                      |
|  Un café,          |        |  Un café,     . beans .    s'il vous |
|    . beans .       |        |              [ RED CUP ]   plaît.    |
|   [ RED CUP ]      |        |                                      |
|  s'il vous plaît.  |        |  See the menu         Get your card  |
|                    |        +--------------------------------------+
| [ See the menu   ] |
| Menu | Card | Go   |
+--------------------+
```

### 5.1 Hero (red)
- Headline: **Un café, s'il vous plaît.**
- Line: *Espresso on St Georges Terrace from 6:30 am, Monday to Friday.*
- Buttons: **See the menu**, **Get your card**
- Live status in **Perth time**: "Open until 2 pm" or "Opens Monday 6:30 am"

### 5.2 La carte: the drink switcher (black)
The Glacé idea, made for a thumb.

```
+--------------------+
|  F l a t  W h i t  |  <- giant faded name, runs off the edges
|      [ DRINK ]     |  <- swipe left or right
|  Flat white        |
|  ( S ) ( R ) ( L ) |  <- tap a size
|  $5.00             |  <- price updates
|  [o] [o] [o] [o]   |  <- thumbnails
+--------------------+
```

- Five drinks: **Flat white, Long black, Mocha, Iced latte, Berry smoothie**
- On change: the old drink slides out, the new one slides in, the faded name moves behind it at a slower speed. About 450 ms
- The size selector only appears on drinks sold in three sizes

### 5.3 Full menu (light)
A plain, fast price list below the switcher. Real text, not an image. Categories stay pinned while scrolling.

### 5.4 Le café (red)
What is in the cup: direct-trade Brazilian speciality coffee from Guaxupé, Minas Gerais, blended with beans from Central America and India. Tastes of roasted almond and dark chocolate, low in acidity. Family-owned in the Perth CBD.

### 5.5 Loyalty teaser (black)
- The signature moment plays here
- Headline: **Seven coffees. The eighth is ours.**
- Button: **Get your card**, to page 2

### 5.6 Visit (light)
Address, hours, public holiday closure, map link, Instagram and Facebook. Keep-cup note: bring your own and save 50c.

---

## 6. Page 2: Loyalty (*La carte de fidélité*)

```
NEW VISITOR                   MEMBER
+--------------------+        +--------------------+
| Seven coffees.     |        | Bonjour, Camille   |
| The eighth is ours.|        | +----------------+ |
| +----------------+ |        | | ROSSO          | |
| | o o o o        | |        | | 1 2 3 4        | |
| | o o o FREE     | |        | | 5 o o FREE     | |
| +----------------+ |        | +----------------+ |
| First name         |        | 2 more to go       |
| Mobile             |        | [ Show my code   ] |
| [ Get my card    ] |        | History            |
+--------------------+        +--------------------+
```

### 6.1 Card options (proposed, Rosso to approve)

| Card | Who | How it works |
|---|---|---|
| **La Carte** | Everyone, free | Buy 7 coffees, the 8th is free |
| **L'Habitué** | Automatic after 5 full cards | Same, plus one free extra (oat milk, syrup and so on) per coffee |
| **Le Bureau** | Offices nearby | One shared card; the whole team's coffees fill it |

La Carte is the main offer and gets most of the page. The other two sit below it.

### 6.2 Suggested rules
- One stamp per coffee, any size
- Free coffee is any hot drink **up to regular**; extras and large are charged as the difference
- Stamps do not expire during the prototype; Rosso decides the real policy
- Keep-cup discount and stamps work together

**What it costs Rosso** (menu prices, flat white):

| Customer buys | Free coffee | Given away |
|---|---|---|
| 7 regular | Regular, $5.70 | 12.5% |
| 7 small | Regular, $5.70 | 14.0% |
| 7 small | Large, $6.70 (no cap) | 16.1% |

This is why the plan caps the free coffee at regular.

### 6.3 Screens to design
1. **Join:** first name and mobile only
2. **Card, empty:** "Your first stamp is waiting at the counter"
3. **Card, in progress:** stamps, and how many to go
4. **Show my code:** full-screen, high-contrast QR code for the barista to scan
5. **Stamp added:** red cup stamp lands with a small press
6. **Card full:** the card turns over to show the free coffee
7. **Redeemed:** a fresh card starts

The prototype includes a clearly marked **Demo: add a coffee** button, so all seven can be shown in a pitch. Sample data is stored only in that browser, and the QR code is a dummy.

---

## 7. Motion

| Where | What happens | Length |
|---|---|---|
| Hero, on load | Beans fall into the cup, once | 1.8 s |
| Drink switcher | Drink slides, name drifts behind | 450 ms |
| Loyalty teaser | Cup turns and becomes the stamp | Follows scroll |
| Stamp added | Stamp presses on, card dips slightly | 300 ms |
| Card full | Card flips | 700 ms |

Nothing else animates by itself. Headings do not fade in section by section. With reduced motion turned on, every effect is replaced by its final still image. Buttons work before animations finish.

## 8. Menu content

From Rosso's current website. **Confirm prices before showing the client.**

| Hot drinks | Small | Regular | Large |
|---|---|---|---|
| Flat white, cappuccino, latte | $5.00 | $5.70 | $6.70 |
| Long black | $4.80 | $5.80 | $6.30 |
| Mocha, chai latte, long macchiato | $5.80 | $6.30 | $7.30 |
| Hot chocolate | $5.30 | $5.80 | $6.80 |
| Espresso | $4.30 | | |
| Piccolo, short macchiato | $4.80 | | |

Extras, $1.00 each: decaf, lactose-free, soy, almond or oat milk, syrup.

| Cold drinks | Size | Price |
|---|---|---|
| Iced latte, iced mocha, iced tea | 500 ml | $9.50 |
| Smoothies: banana, berries, green, mango | 500 ml | $9.50 |
| Milkshakes: chocolate, vanilla, strawberry, caramel | 500 ml | $9.00 |
| Freshly squeezed juice | 500 ml | $9.50 |
| Still water | 600 ml | $3.50 |
| Sparkling water | 600 ml | $4.50 |
| Capi sparkling | 250 ml | $4.50 |
| Bottled soft drink | | $4.00 |

Spelling corrected from the current site: cappuccino, piccolo, macchiato.

## 9. Build

- Two HTML pages, one shared stylesheet, one script file
- GSAP with ScrollTrigger for the hero and cup-to-stamp; plain CSS for the rest
- Menu and prices in one data file, so a price changes in one place
- Marked "Concept prototype" in the footer and hidden from search engines

**Images needed:** five drinks on transparent backgrounds at the same angle and lighting, the red cup from the side and from above, and 6 to 8 single beans. Generate these for the prototype; photograph Rosso's real drinks for a live site.

## 10. Steps

1. Approve this file
2. Design both pages at phone size
3. Create the drink, cup and bean images
4. Build Home, then Loyalty
5. Adapt to desktop
6. Test on an iPhone and an Android phone

**Done when:** both pages work at 360px wide, all seven loyalty states can be shown, every price matches section 8, and reduced motion works.

## 11. Questions for Rosso

1. What is the exact red, and is there a vector logo?
2. Are the menu prices current?
3. Are the hours still Monday to Friday, 6:30 am to 2 pm? Older listings say 6 am to 4 pm.
4. Is there a loyalty scheme now, paper or app, and which till system is used?
5. Are the free-coffee cap, L'Habitué and Le Bureau acceptable?
6. Is there food to show? The online menu lists none.
7. Is there a phone number or email to publish? The site lists neither.

## 12. Sources

- Home, menu, story, FAQ and contact pages: https://rossoespresso.com.au/
- Logo and two design references supplied with the brief
- Not to be confused with Rosso Coffee in Melbourne, a separate listing with its own site and contact details
