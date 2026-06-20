let health = 15;
let armor = 2;
let ap = 3;
let startingAP = 3;
let activeProfile = "selene";
let rollHistory = [];

const championProfiles = {
  selene: {
    name: "Selene",
    icon: "☾",
    health: 15,
    armor: 2,
    ap: 3,
    attributes: {
      might: 1,
      speed: 4,
      resolve: 2,
      focus: 5,
      influence: 3
    },
    passiveTitle: "Passive — Calculated Future",
    passiveText: "Once per turn, after a D20 roll, you may increase or decrease the result by 1.",
    basic: "Basic Attack: 1 AP → 1 Damage",
    signatureName: "Command Reality",
    signatureAttribute: "focus",
    signatureDifficulty: 17,
    signatureCost: 2,
    signatureEffects: {
      success: "Success: Bend the outcome. Apply the listed Signature Ability effect.",
      nat20: "Nat 20: Perfect cast. Apply the bonus effect in addition to the success effect.",
      nat1: "Nat 1: Backlash. Exhaust 1 AP.",
      fail: "Fail: The Signature Ability does not resolve."
    }
  },
  mark: {
    name: "Mark",
    icon: "⚔",
    health: 18,
    armor: 2,
    ap: 2,
    attributes: {
      might: 5,
      speed: 2,
      resolve: 4,
      focus: 1,
      influence: 3
    },
    passiveTitle: "Passive — Berserker Spirit",
    passiveText: "When Mark is below half health, gain +1 AP and add +2 Might to all Might checks.",
    basic: "Basic Attack: 1 AP → 1 Damage",
    signatureName: "Rage Surge",
    signatureAttribute: "might",
    signatureDifficulty: 18,
    signatureCost: 2,
    signatureEffects: {
      success: "Success: Surge forward. Make 1 empowered Basic Attack this turn.",
      nat20: "Nat 20: Unleash Rage Surge. Make 1 empowered Basic Attack and gain +1 AP.",
      nat1: "Nat 1: Overextend. Exhaust 1 AP.",
      fail: "Fail: Rage Surge fizzles with no effect."
    }
  },
  custom: {
    name: "Custom Champion",
    icon: "♙",
    health: 20,
    armor: 0,
    ap: 6,
    attributes: {
      might: 3,
      speed: 3,
      resolve: 3,
      focus: 3,
      influence: 3
    },
    passiveTitle: "Passive — Custom",
    passiveText: "Use this slot for testing a custom Champion.",
    basic: "Basic Attack: 1 AP → 1 Damage",
    signatureName: "Signature Ability",
    signatureAttribute: "focus",
    signatureDifficulty: 17,
    signatureCost: 2,
    signatureEffects: {
      success: "Success: Apply your custom Signature Ability success effect.",
      nat20: "Nat 20: Apply your custom bonus effect.",
      nat1: "Nat 1: Exhaust 1 AP.",
      fail: "Fail: The Signature Ability does not resolve."
    }
  }
};

let attributes = { ...championProfiles.selene.attributes };

function setText(id, value) {
  document.getElementById(id).innerText = value;
}


function playAnimationById(id, className = "stat-pop", duration = 420) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
  setTimeout(() => el.classList.remove(className), duration);
}

function playAnimation(el, className = "pop-once", duration = 420) {
  if (!el) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
  setTimeout(() => el.classList.remove(className), duration);
}

function flashScreen(className, duration = 650) {
  document.body.classList.remove(className);
  void document.body.offsetWidth;
  document.body.classList.add(className);
  setTimeout(() => document.body.classList.remove(className), duration);
}

function getActiveProfile() {
  return championProfiles[activeProfile];
}

function loadChampionProfile() {
  activeProfile = document.getElementById("championSelect").value;
  resetGame();
}

function updateChampionInfo() {
  const profile = getActiveProfile();
  setText("championIcon", profile.icon);
  setText("championPassiveTitle", profile.passiveTitle);
  setText("championPassiveText", profile.passiveText);
  setText("championBasic", profile.basic);
  setText("signatureName", "Signature Ability — " + profile.signatureName);
  setText("signatureText", profile.signatureCost + " AP • " + capitalize(profile.signatureAttribute) + " " + profile.signatureDifficulty);
}

function updateDisplay() {
  setText("health", health);
  setText("armor", armor);
  setText("ap", ap);
  for (const attribute in attributes) {
    setText(attribute, attributes[attribute]);
  }

  updateChampionInfo();
}

function clearRoll() {
  // Roll results now appear in a pop-out window instead of taking tracker space.
}

function showRollModal({ title, total, formula, status = "ROLL RESULT", resultClass = "", effect = "", compactTotal = false }) {
  const modal = document.getElementById("rollModal");
  if (!modal) return;

  const statusBox = document.getElementById("rollModalStatus");
  const titleBox = document.getElementById("rollModalTitle");
  const totalBox = document.getElementById("rollModalTotal");
  const formulaBox = document.getElementById("rollModalFormula");
  const effectBox = document.getElementById("rollModalEffect");

  statusBox.className = "roll-modal-status " + resultClass;
  totalBox.className = "roll-modal-total " + resultClass + (compactTotal ? " compact-message" : "");
  statusBox.innerText = status;
  titleBox.innerText = title;
  totalBox.innerText = total;
  formulaBox.innerText = formula;
  if (effectBox) {
    effectBox.innerText = effect || "";
    effectBox.style.display = effect ? "block" : "none";
  }

  modal.classList.add("show");
  playAnimation(modal.querySelector(".roll-modal-card"), "modal-pop", 360);
}

function closeRollModal(event) {
  if (event && event.target && event.target.id !== "rollModal") return;
  const modal = document.getElementById("rollModal");
  if (modal) modal.classList.remove("show");
}

function changeHealth(amount) {
  health += amount;
  if (health < 0) health = 0;
  setText("health", health);
  playAnimationById("health", amount < 0 ? "damage-pop" : "heal-pop");
}

function changeArmor(amount) {
  armor += amount;
  if (armor < 0) armor = 0;
  setText("armor", armor);
  playAnimationById("armor", amount < 0 ? "damage-pop" : "shield-pop");
}

function changeAP(amount) {
  ap += amount;
  if (ap < 0) ap = 0;
  setText("ap", ap);
  playAnimationById("ap", amount < 0 ? "spend-pop" : "ap-pop");
}

function changeAttribute(attribute, amount) {
  attributes[attribute] += amount;
  if (attributes[attribute] < 0) attributes[attribute] = 0;
  setText(attribute, attributes[attribute]);
  playAnimationById(attribute, "stat-pop");
}

function capitalize(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function rollAttribute(attribute, difficulty = null, label = null, effects = null) {
  const roll = Math.floor(Math.random() * 20) + 1;
  const bonus = attributes[attribute];
  const total = roll + bonus;
  const name = label || capitalize(attribute);

  let status = "ROLL RESULT";
  let resultClass = "";
  let outcome = "roll";
  if (roll === 20) {
    resultClass = "nat20";
    status = "NAT 20!";
    outcome = "nat20";
  } else if (roll === 1) {
    resultClass = "nat1";
    status = "NAT 1!";
    outcome = "nat1";
  } else if (difficulty !== null && total >= difficulty) {
    resultClass = "success";
    status = "SUCCESS!";
    outcome = "success";
  } else if (difficulty !== null) {
    resultClass = "fail";
    status = "FAIL";
    outcome = "fail";
  }

  const formula = "d20 roll " + roll + " + " + capitalize(attribute) + " " + bonus + " = " + total + (difficulty ? " vs " + difficulty : "");
  const effect = effects ? (effects[outcome] || "") : "";
  showRollModal({
    title: name,
    total: total,
    formula,
    status,
    resultClass,
    effect
  });

  if (roll === 20) {
    flashScreen("nat20-flash");
  } else if (roll === 1) {
    flashScreen("nat1-flash");
  }

  addRollHistory(name + ": " + roll + " + " + bonus + " = " + total + (difficulty ? " vs " + difficulty : ""));
}

function rollSignature() {
  const profile = getActiveProfile();

  if (ap < profile.signatureCost) {
    showRollModal({
      title: profile.signatureName,
      total: "Not enough AP",
      formula: "Need " + profile.signatureCost + " AP",
      status: "CANNOT ROLL",
      resultClass: "fail",
      compactTotal: true
    });
    flashScreen("nat1-flash", 420);
    return;
  }

  ap -= profile.signatureCost;
  setText("ap", ap);
  playAnimationById("ap", "spend-pop");
  playAnimation(document.querySelector(".signature-card"), "signature-cast", 620);
  rollAttribute(profile.signatureAttribute, profile.signatureDifficulty, profile.signatureName, profile.signatureEffects);
}

function addRollHistory(entry) {
  // Tracker roll history was removed to optimize screen space.
  // Keep the latest entries in memory in case future pages need them.
  rollHistory.unshift(entry);
  rollHistory = rollHistory.slice(0, 3);
}

function nextTurn() {
  ap = startingAP;
  updateDisplay();
  playAnimationById("ap", "ap-refresh-pop");
  playAnimation(document.querySelector(".ap-refresh-btn"), "refresh-spin", 650);
}

function resetGame() {
  const profile = getActiveProfile();

  health = profile.health;
  armor = profile.armor;
  ap = profile.ap;
  startingAP = profile.ap;
  attributes = { ...profile.attributes };
  rollHistory = [];

  updateDisplay();
  clearRoll();
}

function newGame() {
  resetGame();
}

function toggleMenu(){
 const menu = document.getElementById("menuDropdown");
 const open = menu.style.display !== "block";
 menu.style.display = open ? "block" : "none";
 if (open) playAnimation(menu, "menu-open", 280);
}



const cardDatabase = [
  { name: "Arcane Surge", type: "Signature Technique", cost: "1 AP", attribute: "Focus 12", text: "Success: Gain +2 AP until end of turn. Nat 20: Gain +3 AP until end of turn and draw 1 card. Nat 1: Exhaust 1 AP." },
  { name: "Arcane Calculation", type: "Signature Technique", cost: "1 AP", attribute: "Focus 14", text: "Success: Look at the top 3 cards of your deck. Add 1 to your hand and put the rest on the bottom. Nat 20: Draw 2 cards and your next Technique costs 1 less AP. Nat 1: Exhaust 1 AP." },
  { name: "Foresight Mastery", type: "Signature Technique", cost: "2 AP", attribute: "Focus 15", text: "Success: Draw 1 card. Your next D20 roll this turn gains +3. Nat 20: Draw 2 cards and you may change one D20 result by +3 or -3. Nat 1: Exhaust 1 AP." },
  { name: "Berserker Rampage", type: "Signature Technique", cost: "3 AP", attribute: "Might 16", text: "Success: Make 2 Basic Attacks. The second attack gains +1 damage. Nat 20: Make 3 Basic Attacks and gain +1 AP. Nat 1: Take 2 damage." },
  { name: "Titan Strike", type: "Signature Technique", cost: "2 AP", attribute: "Might 14", text: "Success: Deal Basic Attack +2 damage. Nat 20: Deal Basic Attack +4 damage that cannot be reduced. Nat 1: Your Basic Attack deals -2 damage until end of next turn." },
  { name: "Unbreakable Will", type: "Signature Technique", cost: "1 AP", attribute: "Might 12", text: "Success: Gain +2 Armor until your next turn and your next Basic Attack gains +1 damage. Nat 20: Gain +3 Armor and make a Basic Attack for 0 AP. Nat 1: Armor is reduced to 0 until your next turn." },

  { name: "Archmage’s Staff", type: "Weapon", cost: "5 AP", attribute: "Legendary Weapon • +3 Focus", text: "When you succeed on a Focus Technique, your next Technique this turn costs 0 AP." },
  { name: "Spellweaver Wand", type: "Weapon", cost: "4 AP", attribute: "+2 Focus", text: "After you use a Signature Technique, draw 1 card." },
  { name: "Runebound Blade", type: "Weapon", cost: "3 AP", attribute: "+1 Basic • +1 Focus", text: "Once per turn, you may look at the top card of your deck." },
  { name: "Arcane Dagger", type: "Weapon", cost: "2 AP", attribute: "+1 Focus", text: "After you win a Focus check, draw 1 card then discard 1 card." },
  { name: "Bloodfang Blade", type: "Weapon", cost: "3 AP", attribute: "+1 Basic", text: "When you defeat an Ally with damage, restore 2 Health." },
  { name: "Titan Hammer", type: "Weapon", cost: "4 AP", attribute: "+2 Might", text: "Your Might Techniques deal +1 damage." },
  { name: "Warrior’s Gauntlets", type: "Weapon", cost: "2 AP", attribute: "+1 Might", text: "Once per turn, after you win a Might check, gain +1 AP." },
  { name: "Champion’s Greatblade", type: "Weapon", cost: "5 AP", attribute: "Legendary Weapon • +3 Basic", text: "After you succeed on a Might Technique, you may make one Basic Attack for 0 AP." },

  { name: "Guardian Plate", type: "Armor", cost: "3 AP", attribute: "+4 Armor", text: "Gain +4 Armor. Your Resolve rolls gain +1." },
  { name: "Mage Barrier Cloak", type: "Armor", cost: "3 AP", attribute: "+2 Armor", text: "Gain +2 Armor. Your Focus Techniques cost 1 less AP once per turn." },
  { name: "Berserker Armor", type: "Armor", cost: "4 AP", attribute: "+3 Armor", text: "Gain +3 Armor. When you lose Armor, your next Basic Attack gains +1 damage." },
  { name: "Royal Mantle", type: "Armor", cost: "3 AP", attribute: "+2 Armor • +1 Influence", text: "Gain +2 Armor and +1 Influence." },
  { name: "Immortal Aegis", type: "Armor", cost: "6 AP", attribute: "Legendary Armor • +6 Armor", text: "Gain +6 Armor. Once per game, ignore all damage from one attack." },

  { name: "Third Eye", type: "Relic", cost: "2 AP", attribute: "+1 Focus", text: "Your maximum hand size is increased by 1." },
  { name: "Archmage’s Tome", type: "Relic", cost: "5 AP", attribute: "Legendary Relic • +3 Focus", text: "At the start of your turn, draw 1 card." },
  { name: "Probability Engine", type: "Relic", cost: "5 AP", attribute: "Legendary Relic", text: "Before a roll, declare a number. If the d20 lands on that number, treat it as a Nat 20." },
  { name: "Mindblade Crystal", type: "Relic", cost: "3 AP", attribute: "+1 Focus", text: "Your Basic Attack gains +1 damage for every 2 cards in your hand." },
  { name: "Echo Crystal", type: "Relic", cost: "3 AP", attribute: "Universal", text: "Once per turn after rolling a Nat 20, draw 1 card." },
  { name: "Warrior’s Banner", type: "Relic", cost: "3 AP", attribute: "+1 Might", text: "Your Basic Attack damage cannot be reduced below 1." },
  { name: "Chrono Orb", type: "Relic", cost: "4 AP", attribute: "Universal", text: "Once per turn after rolling, add +2 to the result." },
  { name: "Crown of Command", type: "Relic", cost: "5 AP", attribute: "Legendary Relic • +3 Influence", text: "Your Allies gain +1 Health." },
  { name: "Soul Core", type: "Relic", cost: "6 AP", attribute: "Legendary Relic", text: "The first time each turn you spend your last AP, gain 1 AP." },

  { name: "Inspiring Bard", type: "Ally", cost: "2 AP", attribute: "Health 2", text: "Once per turn after a successful roll, gain 1 AP." },
  { name: "Royal Advisor", type: "Ally", cost: "3 AP", attribute: "Health 3", text: "Your Signature Technique difficulty is reduced by 1." },
  { name: "Scout", type: "Ally", cost: "1 AP", attribute: "Health 1", text: "Enter Play: Draw 1 card then discard 1 card." },
  { name: "Oracle", type: "Ally", cost: "3 AP", attribute: "Health 2", text: "At the start of your turn, look at the top 2 cards of your deck. You may reorder them." },
  { name: "Time Mage", type: "Ally", cost: "3 AP", attribute: "Health 2", text: "Once per turn, you may adjust one d20 roll by +1 or -1." },
  { name: "Shield Guardian", type: "Ally", cost: "2 AP", attribute: "Health 4", text: "The first time your Champion would take damage each turn, Shield Guardian takes 1 of that damage instead." },
  { name: "Battle Squire", type: "Ally", cost: "1 AP", attribute: "Health 2", text: "Enter Play: Your next Basic Attack this turn deals +1 damage." },
  { name: "Arcane Apprentice", type: "Ally", cost: "2 AP", attribute: "Health 2", text: "Once per turn after you succeed a Focus roll, draw 1 card then discard 1 card." },
  { name: "Banner Captain", type: "Ally", cost: "3 AP", attribute: "Health 3", text: "Your first Ally each turn costs 1 less AP." },
  { name: "Iron Defender", type: "Ally", cost: "3 AP", attribute: "Health 5", text: "When Iron Defender blocks, gain +1 Armor." },
  { name: "Shadow Duelist", type: "Ally", cost: "2 AP", attribute: "Health 2", text: "After winning a Speed roll, your next damage source gains +1 damage." },
  { name: "War Priest", type: "Ally", cost: "3 AP", attribute: "Health 3", text: "Enter Play: Restore 3 Health." },
  { name: "Rune Engineer", type: "Ally", cost: "2 AP", attribute: "Health 2", text: "Your Equipment costs 1 less AP once per turn." },
  { name: "Spell Knight", type: "Ally", cost: "4 AP", attribute: "Health 4", text: "When you use a Signature Technique successfully, deal 1 damage." },
  { name: "Royal Commander", type: "Ally", cost: "5 AP", attribute: "Health 5 • Influence Bonus", text: "If your Champion has Influence 5+, your Ally limit increases by 1." },
  { name: "Energy Familiar", type: "Ally", cost: "1 AP", attribute: "Health 1", text: "Your first Signature Technique each game costs 1 less AP." },
  { name: "Time Keeper", type: "Ally", cost: "3 AP", attribute: "Health 2", text: "Once per turn, reroll a d20. You must keep the second result." },
  { name: "Relic Hunter", type: "Ally", cost: "2 AP", attribute: "Health 3", text: "Enter Play: Look at the top 3 cards. Reveal a Relic and add it to your hand." },
  { name: "Veteran Trainer", type: "Ally", cost: "3 AP", attribute: "Health 3", text: "Your Champion gains +1 to their lowest Attribute." },
  { name: "Final Guardian", type: "Ally", cost: "6 AP", attribute: "Legendary Ally • Health 8", text: "Once per game, prevent your Champion from reaching 0 Health. Set them to 1 instead." },

  { name: "Mental Overload", type: "Technique", cost: "2 AP", attribute: "Focus", text: "Roll Focus. On success, exhaust 1 AP from an opponent or opposing card." },
  { name: "Perfect Calculation", type: "Technique", cost: "1 AP", attribute: "Focus", text: "Look at the top 3 cards of your deck. Put them back in any order." },
  { name: "Arcane Recovery", type: "Technique", cost: "1 AP", attribute: "Focus", text: "Recover 1 AP. If you succeeded a Focus roll this turn, draw 1 card." },
  { name: "Reality Shift", type: "Technique", cost: "2 AP", attribute: "Focus", text: "Change the result of your next d20 roll this turn by +2 or -2." },
  { name: "Focused Strike", type: "Technique", cost: "2 AP", attribute: "Focus", text: "Your next Basic Attack uses Focus instead of Might and gains +1 damage." },
  { name: "Power Strike", type: "Technique", cost: "2 AP", attribute: "Might", text: "Your next Basic Attack deals +2 damage." },
  { name: "Crushing Blow", type: "Technique", cost: "3 AP", attribute: "Might", text: "Deal 2 damage. If the target has Armor, remove 2 additional Armor." },
  { name: "Battle Rush", type: "Technique", cost: "1 AP", attribute: "Might", text: "After your next Basic Attack this turn, gain 1 AP if it dealt damage." },
  { name: "Adrenaline Surge", type: "Technique", cost: "1 AP", attribute: "Might", text: "Gain +1 Might until end of turn. If you are below half Health, gain +2 Might instead." },
  { name: "Heroic Slam", type: "Technique", cost: "3 AP", attribute: "Might", text: "Deal 3 damage. If you won a Might roll this turn, deal +1 damage." },
  { name: "Quick Recovery", type: "Technique", cost: "1 AP", attribute: "Universal", text: "Restore 2 Health." },
  { name: "Second Wind", type: "Technique", cost: "2 AP", attribute: "Universal", text: "Gain 2 AP. You can only play this if you have 0 AP." },
  { name: "Prepared Strike", type: "Technique", cost: "1 AP", attribute: "Universal", text: "Your next Basic Attack this turn gains +1 damage." },
  { name: "Combat Training", type: "Technique", cost: "2 AP", attribute: "Universal", text: "Choose an Attribute. Gain +1 to that Attribute until end of turn." },
  { name: "Tactical Advantage", type: "Technique", cost: "2 AP", attribute: "Universal", text: "Draw 1 card. Your next roll this turn gains +1." },
  { name: "Emergency Guard", type: "Technique", cost: "1 AP", attribute: "Universal", text: "Gain +2 Armor until your next turn." },
  { name: "Resource Surge", type: "Technique", cost: "2 AP", attribute: "Universal", text: "Gain +1 AP and draw 1 card." },
  { name: "Opening Move", type: "Technique", cost: "1 AP", attribute: "Universal", text: "Play only during your first turn. Draw 1 card or gain 1 AP." },
  { name: "Champion’s Resolve", type: "Technique", cost: "2 AP", attribute: "Universal", text: "Restore 2 Health and gain +1 to your next Resolve roll." },
  { name: "Final Stand", type: "Technique", cost: "3 AP", attribute: "Universal", text: "If you are at 5 or less Health, gain +3 Armor and your next attack gains +2 damage." },

  { name: "Counter Move", type: "Reaction", cost: "1 AP", attribute: "Universal", text: "After an opponent attacks, your next Basic Attack gains +1 damage." },
  { name: "Guard Stance", type: "Reaction", cost: "1 AP", attribute: "Resolve", text: "When you would take damage, gain +2 Armor first." },
  { name: "Last Second Dodge", type: "Reaction", cost: "2 AP", attribute: "Speed", text: "When you would take damage, roll Speed. On success, prevent 2 damage." },
  { name: "Interrupt Technique", type: "Reaction", cost: "2 AP", attribute: "Focus", text: "When an opponent plays a Technique, roll Focus. On success, increase its AP cost by 1." },
  { name: "Protective Barrier", type: "Reaction", cost: "2 AP", attribute: "Focus or Resolve", text: "Prevent 3 damage to your Champion or an Ally." },
  { name: "Perfect Counter", type: "Reaction", cost: "2 AP", attribute: "Resolve 14", text: "When attacked, roll Resolve 14. Success: Prevent the damage and deal 1 damage back. Nat 20: Deal 3 damage back. Nat 1: Exhaust 1 AP." },
  { name: "Reality Break", type: "Reaction", cost: "3 AP", attribute: "Focus 15", text: "When an opponent succeeds a roll, roll Focus 15. Success: Cancel that effect. Nat 20: Cancel it and draw 1 card. Nat 1: Exhaust 1 AP." }
];

let diceHistory = [];

function pageIds() {
  return ["trackerPage", "rulesPage", "cardDatabasePage", "championLibraryPage", "diceTrayPage", "deckBuilderPage", "soloAIPage", "balanceSimulatorPage"];
}

function showPage(pageId) {
  pageIds().forEach(id => {
    const page = document.getElementById(id);
    if (!page) return;
    if (id === pageId) {
      page.style.display = page.classList.contains("rules-page") && window.matchMedia("(orientation: landscape)").matches ? "grid" : "block";
      playAnimation(page, "page-enter", 360);
    } else {
      page.style.display = "none";
    }
  });
  document.getElementById("menuDropdown").style.display = "none";
}

function showTracker(){
  showPage("trackerPage");
}

function showRules(){
  showPage("rulesPage");
}

function showCardDatabase(){
  showPage("cardDatabasePage");
  renderCardDatabase();
}

function showChampionLibrary(){
  showPage("championLibraryPage");
  renderChampionLibrary();
}

function showDiceTray(){
  showPage("diceTrayPage");
}

function showDeckBuilder(){
  showPage("deckBuilderPage");
  renderDeckBuilderPool();
  renderCurrentDeck();
  validateDeck();
}

function showSoloAI(){
  showPage("soloAIPage");
  previewAIProfile();
}

function showBalanceSimulator(){
  showPage("balanceSimulatorPage");
  populateSimulatorCards();
  loadSimulatorCard();
}

function renderCardDatabase() {
  const list = document.getElementById("cardDatabaseList");
  if (!list) return;

  const search = (document.getElementById("cardSearch")?.value || "").toLowerCase();
  const filter = document.getElementById("cardTypeFilter")?.value || "all";

  const matches = cardDatabase.filter(card => {
    const text = (card.name + " " + card.type + " " + card.attribute + " " + card.text).toLowerCase();
    return (filter === "all" || card.type === filter) && text.includes(search);
  });

  list.innerHTML = matches.map(card => `
    <article class="database-card" onclick="selectCard('${card.name.replace(/'/g, "\\'")}')">
      <div class="card-thumb-wrap">${card.image ? `<img src="${card.image}" alt="${card.name} card image" />` : ""}</div>
      <div class="card-topline"><span>${card.cost}</span><b>${card.type}</b></div>
      <h3>${card.name}</h3>
      <small>${card.attribute}</small>
      <p>${card.text}</p>
    </article>
  `).join("") || `<p class="empty-state">No cards found.</p>`;
}

function selectCard(cardName) {
  const card = cardDatabase.find(item => item.name === cardName);
  const preview = document.getElementById("selectedCardView");
  if (!card || !preview) return;

  preview.innerHTML = `
    <div class="selected-card-layout text-only-card-layout">
      <div class="selected-card-details">
        <div class="card-topline"><span>${card.cost}</span><b>${card.type}</b></div>
        <h3>${card.name}</h3>
        <small>${card.attribute}</small>
        <p>${card.text}</p>
      </div>
    </div>
  `;
  preview.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderChampionLibrary() {
  const list = document.getElementById("championLibraryList");
  if (!list) return;

  list.innerHTML = Object.entries(championProfiles).map(([key, champ]) => `
    <article class="champion-library-card">
      <div class="library-champion-head">
        <span>${champ.icon}</span>
        <div><h3>${champ.name}</h3><small>${champ.signatureName}</small></div>
      </div>
      <div class="mini-stat-line"><b>Health</b><span>${champ.health}</span><b>Armor</b><span>${champ.armor}</span><b>AP</b><span>${champ.ap}</span></div>
      <div class="mini-attributes">
        <span>✊ ${champ.attributes.might}</span>
        <span>➤ ${champ.attributes.speed}</span>
        <span>⬟ ${champ.attributes.resolve}</span>
        <span>◉ ${champ.attributes.focus}</span>
        <span>♛ ${champ.attributes.influence}</span>
      </div>
      <strong>${champ.passiveTitle}</strong>
      <p>${champ.passiveText}</p>
      <button onclick="loadChampionFromLibrary('${key}')">Load Champion</button>
    </article>
  `).join("");
}

function loadChampionFromLibrary(profileKey) {
  activeProfile = profileKey;
  document.getElementById("championSelect").value = profileKey;
  resetGame();
  showTracker();
}

function rollDie(sides) {
  const roll = Math.floor(Math.random() * sides) + 1;
  const result = `D${sides}: ${roll}`;
  setText("diceResult", result);
  setText("diceFormula", `Rolled 1d${sides}`);
  showRollModal({
    title: `D${sides}`,
    total: roll,
    formula: `Rolled 1d${sides}`,
    status: "DICE ROLL",
    resultClass: sides === 20 && roll === 20 ? "nat20" : sides === 20 && roll === 1 ? "nat1" : ""
  });
  if (sides === 20 && roll === 20) flashScreen("nat20-flash");
  if (sides === 20 && roll === 1) flashScreen("nat1-flash");
  addDiceHistory(result);
}

function rollDiceTrayAttribute() {
  const attribute = document.getElementById("diceAttribute").value;
  const difficultyValue = document.getElementById("diceDifficulty").value;
  const difficulty = difficultyValue ? Number(difficultyValue) : null;
  const roll = Math.floor(Math.random() * 20) + 1;
  const bonus = attributes[attribute] || 0;
  const total = roll + bonus;
  let status = "";

  if (roll === 20) status = "NAT 20! ";
  else if (roll === 1) status = "NAT 1! ";
  else if (difficulty !== null) status = total >= difficulty ? "SUCCESS! " : "FAIL. ";

  const result = `${status}${capitalize(attribute)} Total: ${total}`;
  const formula = `d20 roll ${roll} + ${capitalize(attribute)} ${bonus} = ${total}${difficulty !== null ? " vs " + difficulty : ""}`;
  let resultClass = "";
  if (roll === 20) resultClass = "nat20";
  else if (roll === 1) resultClass = "nat1";
  else if (difficulty !== null) resultClass = total >= difficulty ? "success" : "fail";

  setText("diceResult", result);
  setText("diceFormula", formula);
  showRollModal({ title: capitalize(attribute), total, formula, status: status.trim() || "ROLL RESULT", resultClass });
  if (roll === 20) flashScreen("nat20-flash");
  if (roll === 1) flashScreen("nat1-flash");
  addDiceHistory(`${capitalize(attribute)}: ${roll} + ${bonus} = ${total}${difficulty !== null ? " vs " + difficulty : ""}`);
}

function addDiceHistory(entry) {
  diceHistory.unshift(entry);
  diceHistory = diceHistory.slice(0, 5);
  document.getElementById("diceHistory").innerHTML = diceHistory.join("<br>");
}


/* =========================
   Deck Builder + Opening Hand Tester
   ========================= */
let currentDeck = {};
let lastOpeningHand = [];

function getCardCopies(cardName) {
  return currentDeck[cardName] || 0;
}

function getDeckSize() {
  return Object.values(currentDeck).reduce((sum, count) => sum + count, 0);
}

function getDeckCardsExpanded() {
  const cards = [];
  Object.entries(currentDeck).forEach(([name, count]) => {
    const card = cardDatabase.find(c => c.name === name);
    for (let i = 0; i < count; i++) if (card) cards.push(card);
  });
  return cards;
}

function saveDeckBuilder() {
  const data = {
    name: document.getElementById("deckName")?.value || "",
    champion: document.getElementById("deckChampion")?.value || "selene",
    deck: currentDeck
  };
  localStorage.setItem("championsDeckBuilder", JSON.stringify(data));
}

function loadDeckBuilder() {
  try {
    const saved = JSON.parse(localStorage.getItem("championsDeckBuilder") || "null");
    if (!saved) return;
    currentDeck = saved.deck || {};
    if (document.getElementById("deckName")) document.getElementById("deckName").value = saved.name || "";
    if (document.getElementById("deckChampion")) document.getElementById("deckChampion").value = saved.champion || "selene";
  } catch (e) {
    currentDeck = {};
  }
}

function addCardToDeck(cardName) {
  const size = getDeckSize();
  if (size >= 50) return;
  currentDeck[cardName] = (currentDeck[cardName] || 0) + 1;
  saveDeckBuilder();
  renderDeckBuilderPool();
  renderCurrentDeck();
  validateDeck();
}

function removeCardFromDeck(cardName) {
  if (!currentDeck[cardName]) return;
  currentDeck[cardName] -= 1;
  if (currentDeck[cardName] <= 0) delete currentDeck[cardName];
  saveDeckBuilder();
  renderDeckBuilderPool();
  renderCurrentDeck();
  validateDeck();
}

function renderDeckBuilderPool() {
  const list = document.getElementById("deckBuilderPool");
  if (!list) return;
  const search = (document.getElementById("builderSearch")?.value || "").toLowerCase();
  const filter = document.getElementById("builderTypeFilter")?.value || "all";
  const matches = cardDatabase.filter(card => {
    const text = `${card.name} ${card.type} ${card.attribute} ${card.text}`.toLowerCase();
    return (filter === "all" || card.type === filter) && text.includes(search);
  });
  list.innerHTML = matches.map(card => `
    <article class="builder-row">
      <div>
        <strong>${card.name}</strong>
        <small>${card.cost} • ${card.type} • ${card.attribute}</small>
      </div>
      <div class="copy-controls">
        <button onclick="removeCardFromDeck('${card.name.replace(/'/g, "\\'")}')">−</button>
        <b>${getCardCopies(card.name)}</b>
        <button onclick="addCardToDeck('${card.name.replace(/'/g, "\\'")}')">+</button>
      </div>
    </article>
  `).join("") || `<p class="empty-state">No cards found.</p>`;
}

function renderCurrentDeck() {
  const list = document.getElementById("currentDeckList");
  const breakdown = document.getElementById("deckTypeBreakdown");
  const countBox = document.getElementById("deckCardCount");
  if (!list) return;

  const entries = Object.entries(currentDeck).sort((a,b) => a[0].localeCompare(b[0]));
  const size = getDeckSize();
  if (countBox) countBox.innerText = `${size} / 50`;

  const typeCounts = {};
  entries.forEach(([name, count]) => {
    const card = cardDatabase.find(c => c.name === name);
    if (!card) return;
    typeCounts[card.type] = (typeCounts[card.type] || 0) + count;
  });

  if (breakdown) {
    breakdown.innerHTML = Object.entries(typeCounts).map(([type, count]) => `<span><b>${type}</b> ${count}</span>`).join("") || "No cards added yet.";
  }

  list.innerHTML = entries.map(([name, count]) => {
    const card = cardDatabase.find(c => c.name === name);
    return `
      <article class="builder-row current-row">
        <div>
          <strong>${name}</strong>
          <small>${card ? `${card.cost} • ${card.type}` : "Unknown card"}</small>
        </div>
        <div class="copy-controls">
          <button onclick="removeCardFromDeck('${name.replace(/'/g, "\\'")}')">−</button>
          <b>${count}</b>
          <button onclick="addCardToDeck('${name.replace(/'/g, "\\'")}')">+</button>
        </div>
      </article>`;
  }).join("") || `<p class="empty-state">Your deck is empty.</p>`;
}

function validateDeck() {
  const box = document.getElementById("deckValidation");
  if (!box) return;
  const size = getDeckSize();
  const cards = getDeckCardsExpanded();
  const hasAlly = cards.some(c => c.type === "Ally");
  const hasReaction = cards.some(c => c.type === "Reaction");
  const hasEquipment = cards.some(c => ["Weapon", "Armor", "Relic"].includes(c.type));
  let message = "";
  box.className = "";
  if (size === 50 && hasAlly && hasReaction && hasEquipment) {
    message = "✓ Deck ready for testing.";
    box.classList.add("valid");
  } else {
    const notes = [];
    if (size < 50) notes.push(`${50 - size} cards needed`);
    if (size > 50) notes.push(`${size - 50} cards over`);
    if (!hasAlly) notes.push("add Allies");
    if (!hasReaction) notes.push("add Reactions");
    if (!hasEquipment) notes.push("add Equipment");
    message = "⚠ " + notes.join(" • ");
    box.classList.add("warning");
  }
  box.innerText = message;
}

function clearDeck() {
  currentDeck = {};
  lastOpeningHand = [];
  const hand = document.getElementById("openingHandResult");
  if (hand) hand.innerHTML = "No hand drawn yet.";
  saveDeckBuilder();
  renderDeckBuilderPool();
  renderCurrentDeck();
  validateDeck();
}

function fillSampleDeck() {
  currentDeck = {};
  const preferredTypes = ["Signature Technique", "Technique", "Ally", "Weapon", "Armor", "Relic", "Reaction"];
  preferredTypes.forEach(type => {
    cardDatabase.filter(c => c.type === type).slice(0, type === "Technique" ? 12 : 5).forEach(card => {
      if (getDeckSize() < 50) currentDeck[card.name] = (currentDeck[card.name] || 0) + 1;
    });
  });
  let i = 0;
  while (getDeckSize() < 50 && i < cardDatabase.length * 4) {
    const card = cardDatabase[i % cardDatabase.length];
    currentDeck[card.name] = (currentDeck[card.name] || 0) + 1;
    i++;
  }
  saveDeckBuilder();
  renderDeckBuilderPool();
  renderCurrentDeck();
  validateDeck();
}

function drawOpeningHand() {
  const handBox = document.getElementById("openingHandResult");
  if (!handBox) return;
  const deck = getDeckCardsExpanded();
  if (deck.length < 5) {
    handBox.innerHTML = `<p class="empty-state">Add at least 5 cards to test an opening hand.</p>`;
    return;
  }
  const shuffled = [...deck].sort(() => Math.random() - 0.5);
  lastOpeningHand = shuffled.slice(0, 5);
  const typeLine = lastOpeningHand.reduce((acc, card) => {
    acc[card.type] = (acc[card.type] || 0) + 1;
    return acc;
  }, {});
  handBox.innerHTML = `
    <div class="hand-summary">${Object.entries(typeLine).map(([t,c]) => `<span>${t}: ${c}</span>`).join("")}</div>
    ${lastOpeningHand.map(card => `
      <article class="database-card compact-card">
        <div class="card-topline"><span>${card.cost}</span><b>${card.type}</b></div>
        <h3>${card.name}</h3>
        <small>${card.attribute}</small>
        <p>${card.text}</p>
      </article>
    `).join("")}
  `;
}

function mulliganHand() {
  drawOpeningHand();
}


/* =========================
   Solo Opponent AI
   ========================= */
let soloAI = {
  active: false,
  profileKey: "mark",
  difficulty: "normal",
  health: 0,
  armor: 0,
  ap: 0,
  startingAP: 0,
  turn: 0,
  log: []
};

function getAIDifficultySettings() {
  const difficulty = document.getElementById("aiDifficulty")?.value || soloAI.difficulty || "normal";
  const settings = {
    easy: { name: "Easy", bonus: -1, aggression: 0.45, signatureChance: 0.25 },
    normal: { name: "Normal", bonus: 0, aggression: 0.65, signatureChance: 0.4 },
    champion: { name: "Champion", bonus: 1, aggression: 0.82, signatureChance: 0.55 }
  };
  return settings[difficulty] || settings.normal;
}

function previewAIProfile() {
  const profileKey = document.getElementById("aiOpponentSelect")?.value || soloAI.profileKey || "mark";
  const profile = championProfiles[profileKey] || championProfiles.mark;
  const settings = getAIDifficultySettings();

  setText("aiName", `${profile.icon} ${profile.name} AI`);
  setText("aiIcon", profile.icon);
  setText("aiPassive", `${settings.name} AI • ${profile.passiveTitle}: ${profile.passiveText}`);

  const plan = document.getElementById("aiPlanPreview");
  if (plan) {
    plan.innerHTML = `
      <div><b>Primary:</b> Spend AP aggressively when Health is high.</div>
      <div><b>Signature:</b> ${profile.signatureName} — ${profile.signatureCost} AP • ${capitalize(profile.signatureAttribute)} ${profile.signatureDifficulty}</div>
      <div><b>Fallback:</b> Basic Attack for 1 damage when AP is low.</div>
      <div><b>Difficulty Bonus:</b> ${settings.bonus >= 0 ? "+" : ""}${settings.bonus} to AI checks.</div>
    `;
  }

  if (!soloAI.active) {
    setText("aiHealth", profile.health);
    setText("aiArmor", profile.armor);
    setText("aiAP", profile.ap);
    setText("aiTurn", "0");
  }
}

function startSoloAI() {
  const profileKey = document.getElementById("aiOpponentSelect")?.value || "mark";
  const profile = championProfiles[profileKey] || championProfiles.mark;
  soloAI = {
    active: true,
    profileKey,
    difficulty: document.getElementById("aiDifficulty")?.value || "normal",
    health: profile.health,
    armor: profile.armor,
    ap: profile.ap,
    startingAP: profile.ap,
    turn: 0,
    log: []
  };
  addAILog(`Match started against ${profile.name} AI.`);
  updateAIDisplay();
}

function resetSoloAI() {
  soloAI.active = false;
  soloAI.log = [];
  const log = document.getElementById("aiBattleLog");
  if (log) log.innerHTML = "No AI actions yet.";
  previewAIProfile();
}

function updateAIDisplay() {
  const profile = championProfiles[soloAI.profileKey] || championProfiles.mark;
  setText("aiName", `${profile.icon} ${profile.name} AI`);
  setText("aiIcon", profile.icon);
  setText("aiHealth", soloAI.health);
  setText("aiArmor", soloAI.armor);
  setText("aiAP", soloAI.ap + " / " + soloAI.startingAP);
  setText("aiTurn", soloAI.turn);
  previewAIProfile();
}

function addAILog(entry) {
  soloAI.log.unshift(entry);
  soloAI.log = soloAI.log.slice(0, 10);
  const log = document.getElementById("aiBattleLog");
  if (log) log.innerHTML = soloAI.log.map(item => `<div>${item}</div>`).join("");
}

function damagePlayerFromAI(amount) {
  const beforeArmor = armor;
  let remaining = amount;
  if (armor > 0) {
    const absorbed = Math.min(armor, remaining);
    armor -= absorbed;
    remaining -= absorbed;
  }
  if (remaining > 0) health = Math.max(0, health - remaining);
  updateDisplay();
  return beforeArmor > 0 ? `${amount} damage (${beforeArmor - armor} absorbed by Armor)` : `${amount} damage`;
}

function runAISignature(profile, settings) {
  soloAI.ap -= profile.signatureCost;
  const attribute = profile.signatureAttribute;
  const bonus = (profile.attributes[attribute] || 0) + settings.bonus;
  const roll = Math.floor(Math.random() * 20) + 1;
  const total = roll + bonus;

  if (roll === 20) {
    const dmg = profile.name === "Mark" ? 4 : 3;
    const result = damagePlayerFromAI(dmg);
    addAILog(`Turn ${soloAI.turn}: NAT 20! ${profile.signatureName} rolled ${roll} + ${bonus} = ${total}. ${result}.`);
  } else if (roll === 1) {
    addAILog(`Turn ${soloAI.turn}: NAT 1! ${profile.signatureName} failed. AI exhausts momentum.`);
  } else if (total >= profile.signatureDifficulty) {
    const dmg = profile.name === "Mark" ? 3 : 2;
    const result = damagePlayerFromAI(dmg);
    addAILog(`Turn ${soloAI.turn}: ${profile.signatureName} succeeded with ${roll} + ${bonus} = ${total}. ${result}.`);
  } else {
    addAILog(`Turn ${soloAI.turn}: ${profile.signatureName} failed with ${roll} + ${bonus} = ${total}.`);
  }
}

function runAIBasicAttack() {
  soloAI.ap -= 1;
  const result = damagePlayerFromAI(1);
  addAILog(`Turn ${soloAI.turn}: AI uses Basic Attack. ${result}.`);
}

function runAIDefensiveMove() {
  soloAI.ap = Math.max(0, soloAI.ap - 1);
  soloAI.armor += 1;
  addAILog(`Turn ${soloAI.turn}: AI plays defensively and gains +1 Armor.`);
}

function runAITurn() {
  if (!soloAI.active) startSoloAI();
  const profile = championProfiles[soloAI.profileKey] || championProfiles.mark;
  const settings = getAIDifficultySettings();

  soloAI.turn += 1;
  soloAI.ap = soloAI.startingAP;

  if (soloAI.health <= 0) {
    addAILog(`AI Champion is defeated. Reset to test again.`);
    updateAIDisplay();
    return;
  }

  const canSignature = soloAI.ap >= profile.signatureCost;
  const wantsSignature = Math.random() < settings.signatureChance;
  const wantsAggression = Math.random() < settings.aggression;

  if (canSignature && wantsSignature) {
    runAISignature(profile, settings);
  } else if (soloAI.ap >= 1 && wantsAggression) {
    runAIBasicAttack();
  } else if (soloAI.ap >= 1) {
    runAIDefensiveMove();
  } else {
    addAILog(`Turn ${soloAI.turn}: AI has no AP to spend.`);
  }

  if (health <= 0) addAILog(`Your Champion reached 0 Health. AI wins this test.`);
  updateAIDisplay();
}

/* =========================
   Card Balance Simulator
   ========================= */
function extractDifficulty(card) {
  const combined = `${card.attribute || ""} ${card.text || ""}`;
  const match = combined.match(/(Might|Speed|Resolve|Focus|Influence)\s*(\d+)/i);
  return match ? { attribute: capitalize(match[1].toLowerCase()), difficulty: Number(match[2]) } : null;
}

function populateSimulatorCards() {
  const select = document.getElementById("simCardSelect");
  if (!select) return;
  const simCards = cardDatabase.filter(extractDifficulty);
  select.innerHTML = simCards.map(card => `<option value="${card.name}">${card.name}</option>`).join("");
}

function loadSimulatorCard() {
  const select = document.getElementById("simCardSelect");
  const preview = document.getElementById("simCardPreview");
  if (!select || !preview) return;
  const card = cardDatabase.find(c => c.name === select.value) || cardDatabase.find(extractDifficulty);
  if (!card) return;
  const extracted = extractDifficulty(card);
  if (extracted) document.getElementById("simDifficulty").value = extracted.difficulty;
  preview.innerHTML = `
    <div class="selected-card-layout text-only-card-layout">
      <div class="selected-card-details">
        <div class="card-topline"><span>${card.cost}</span><b>${card.type}</b></div>
        <h3>${card.name}</h3>
        <small>${card.attribute}</small>
        <p>${card.text}</p>
      </div>
    </div>
  `;
}

function runBalanceSimulation() {
  const runs = Math.max(20, Math.min(10000, Number(document.getElementById("simRuns")?.value || 1000)));
  const bonus = Number(document.getElementById("simBonus")?.value || 0);
  const difficulty = Number(document.getElementById("simDifficulty")?.value || 14);
  let success = 0;
  let nat20 = 0;
  let nat1 = 0;
  let totalSum = 0;

  for (let i = 0; i < runs; i++) {
    const roll = Math.floor(Math.random() * 20) + 1;
    const total = roll + bonus;
    totalSum += total;
    if (roll === 20) nat20++;
    if (roll === 1) nat1++;
    if (roll !== 1 && (roll === 20 || total >= difficulty)) success++;
  }

  const fail = runs - success;
  const pct = n => ((n / runs) * 100).toFixed(1) + "%";
  const results = document.getElementById("simResults");
  if (!results) return;
  results.innerHTML = `
    <article class="sim-stat success"><b>${pct(success)}</b><span>Success Rate</span></article>
    <article class="sim-stat nat20"><b>${pct(nat20)}</b><span>Nat 20 Rate</span></article>
    <article class="sim-stat nat1"><b>${pct(nat1)}</b><span>Nat 1 Rate</span></article>
    <article class="sim-stat fail"><b>${pct(fail)}</b><span>Fail Rate</span></article>
    <article class="sim-stat"><b>${(totalSum / runs).toFixed(1)}</b><span>Average Total</span></article>
    <article class="sim-stat"><b>${runs}</b><span>Runs</span></article>
  `;
}

window.onload = function() {
  document.getElementById("championSelect").value = activeProfile;
  resetGame();
  loadDeckBuilder();
  renderCardDatabase();
  renderChampionLibrary();
  renderDeckBuilderPool();
  renderCurrentDeck();
  populateSimulatorCards();
  previewAIProfile();
  showTracker();
};
